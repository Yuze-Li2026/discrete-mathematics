---
title: "第 13 讲　估和与渐近记号"
lecture: 13
part: "三、求和、递推与计数"
tags:
  - 离散数学
  - MIT-6042J
  - 求和、递推与计数
  - 渐近分析
  - 求和
aliases:
  - "估和与渐近记号"
  - "L13"
  - "积分估和"
  - "斯特林公式"
  - "Stirling"
  - "渐近记号"
---

# 第 13 讲　估和与渐近记号

> 对应原课：[MIT OCW 视频](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-13-sums-and-asymptotics/) · 官方教材：[第 9 章 求和与渐近分析](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap09/) · 前置：[第 12 讲](12-sums-and-closed-forms.md)

[第 12 讲](12-sums-and-closed-forms.md)的叠书问题留下了调和数 $H_n = \sum_{k=1}^{n} \frac{1}{k}$，而组合计数与排序下界里频繁出现阶乘 $n! = \prod_{k=1}^{n} k$。这类表达式都没有简洁的初等闭式。面对无法精确收口的和与积，计算思维转向两个具体问题：怎样用解析工具把它们夹在足够紧的上下界之间，以及怎样用一套无歧义的渐近记号精确描述增长量级。

## 积分估和法（Integral Method）

将离散求和 $\sum_{k=1}^{n} f(k)$ 看成 $n$ 个底边宽为 $1$、高为 $f(k)$ 的矩形面积之和，把这些矩形与曲线 $y = f(x)$ 下方的积分面积作逐段比较，就能立刻得到上下界。函数的单调方向决定了矩形是「落在曲线上方」还是「落在曲线下方」。

**情形一：$f$ 在 $[1, \infty)$ 上非负且单调递减。** 对每个整数 $k \ge 1$，区间 $[k, k+1]$ 上恒有 $f(k) \ge f(x)$，积分得 $f(k) \ge \int_{k}^{k+1} f(x)\,dx$。对 $k = 1, \ldots, n$ 求和，得到下界 $\sum_{k=1}^{n} f(k) \ge \int_{1}^{n+1} f(x)\,dx$。另一方面，对每个 $k \ge 2$，区间 $[k-1, k]$ 上恒有 $f(x) \ge f(k)$，积分得 $f(k) \le \int_{k-1}^{k} f(x)\,dx$。单独保留首项 $f(1)$，把 $k = 2, \ldots, n$ 相加，得到上界。合并为

$$
\int_{1}^{n+1} f(x)\,dx \le \sum_{k=1}^{n} f(k) \le f(1) + \int_{1}^{n} f(x)\,dx.
$$

**情形二：$f$ 在 $[1, \infty)$ 上非负且单调递增。** 此时不等号方向全部反转。在 $[k-1, k]$（$k \ge 2$）上有 $f(k) \ge \int_{k-1}^{k} f(x)\,dx$，单独保留 $f(1)$ 得下界；在 $[k, k+1]$ 上有 $f(k) \le \int_{k}^{k+1} f(x)\,dx$，对 $k = 1, \ldots, n-1$ 求和并加上 $f(n)$（或直接对 $k = 1, \ldots, n$ 求和），得到两条紧上界：

$$
f(1) + \int_{1}^{n} f(x)\,dx \le \sum_{k=1}^{n} f(k) \le f(n) + \int_{1}^{n} f(x)\,dx \le \int_{1}^{n+1} f(x)\,dx.
$$

若 $f$ 在 $[0, \infty)$ 上非负单调递增，把 $f(1) \ge \int_{0}^{1} f(x)\,dx$ 并入左端，还可简写为 $\int_{0}^{n} f(x)\,dx \le \sum_{k=1}^{n} f(k) \le \int_{1}^{n+1} f(x)\,dx$。注意上界与下界之间至多只差一个端点值 $|f(n) - f(1)|$：只要端点项远小于积分主项，积分法就会把和式的高阶主项连同系数一并锁定。

### 应用一：调和数 $H_n$

取递减函数 $f(x) = \frac{1}{x}$，直接代入情形一：

$$
\ln(n + 1) = \int_{1}^{n+1} \frac{dx}{x} \le H_n \le 1 + \int_{1}^{n} \frac{dx}{x} = 1 + \ln n.
$$

夹逼立即带来三条结论：第一，$H_n \to \infty$，因此[第 12 讲](12-sums-and-closed-forms.md)中叠书伸出的距离 $\frac{1}{2}H_n$ 可以超过任意给定的长度；要伸出 $10$ 本书的长度（$H_n \ge 20$），至少需要 $n \ge e^{19} \approx 1.78 \times 10^8$ 本书。第二，$H_n = \ln n + O(1)$，实际上差值 $H_n - \ln n$ 收敛于欧拉常数 $\gamma \approx 0.5772$。第三，两边同除以 $\ln n$ 并令 $n \to \infty$，得到渐近等价 $H_n \sim \ln n$。

**不用微积分的倍增分块法。** 若只需要粗略量级 $H_n = \Theta(\log n)$，可将指标按 $2$ 的幂次分组。对每个整数 $j \ge 0$，区块 $[2^j, 2^{j+1}-1]$ 恰含 $2^j$ 项，块内每项满足 $\frac{1}{2^{j+1}} < \frac{1}{k} \le \frac{1}{2^j}$，于是每个完整区块的和落在区间 $\left(\frac{1}{2}, 1\right]$ 内。前 $n$ 项包含 $\lfloor \log_2 n \rfloor$ 个完整区块（当 $n \ge 2$ 时，从 $j = 0$ 到 $\lfloor \log_2 n \rfloor - 1$）以及至多一个不完整尾块，故

$$
\frac{1}{2}\lfloor \log_2 n \rfloor < H_n \le \lfloor \log_2 n \rfloor + 1,
$$

不用任何积分便确立了 $H_n = \Theta(\log n)$。

### 应用二：阶乘与斯特林公式

遇到连乘积 $n! = \prod_{k=1}^{n} k$，标准动作是先取自然对数化积为和：

$$
\ln(n!) = \sum_{k=1}^{n} \ln k.
$$

函数 $f(x) = \ln x$ 在 $[1, \infty)$ 上非负且单调递增，$f(1) = 0$，且 $\int_{1}^{n} \ln x\,dx = [x\ln x - x]_{1}^{n} = n\ln n - n + 1$。代入情形二的双边不等式，对所有 $n \ge 1$ 有

$$
n\ln n - n + 1 \le \ln(n!) \le n\ln n - n + 1 + \ln n.
$$

由此立刻看出 $\ln(n!) = n\ln n - n + O(\ln n)$，从而 $\ln(n!) \sim n\ln n$。把不等式三边同时取指数（以 $e$ 为底），得到初等却十分有用的阶乘夹逼：

$$
e\left(\frac{n}{e}\right)^n \le n! \le e n \left(\frac{n}{e}\right)^n \qquad (n \ge 1).
$$

上界与下界只差一个因子 $n$，而更精细的欧拉—麦克劳林展开把中间因子精确到了 $\sqrt{2\pi n}$，这就是**斯特林公式（Stirling's formula）**：

$$
n! \sim \sqrt{2\pi n}\left(\frac{n}{e}\right)^n.
$$

在需要显式误差控制的证明里（如分析二项式系数中心项或熵界），还可以使用对一切 $n \ge 1$ 均成立的罗宾斯（Robbins）双边严格界：

$$
\sqrt{2\pi n}\left(\frac{n}{e}\right)^n e^{\frac{1}{12n+1}} < n! < \sqrt{2\pi n}\left(\frac{n}{e}\right)^n e^{\frac{1}{12n}}.
$$

即便在 $n = 10$ 时，上下界的比值也仅相差不到 $10^{-3}$，精度极高。

## 渐近记号体系：$O, \Omega, \Theta, o, \omega, \sim$

比较算法运行时间或组合计数规模时，往往关注 $n$ 充分大后的长期行为。以下约定函数 $f, g : \mathbb{N} \to \mathbb{R}$ **最终为正**（即存在 $N$ 使对所有 $n \ge N$ 均有 $f(n) > 0$ 且 $g(n) > 0$；对一般实函数只需将 $f(n), g(n)$ 换成绝对值）。六种核心渐近记号的严格定义、极限判据与直觉类比汇总如下：

| 记号 | 严格定义 | 极限判据（当 $\lim_{n\to\infty}\frac{f(n)}{g(n)}$ 存在时） | 直观类比 |
| --- | --- | --- | --- |
| $f = O(g)$ | 存在 $C > 0, n_0$，使对所有 $n \ge n_0$ 有 $f(n) \le C g(n)$ | $\lim_{n\to\infty} \frac{f(n)}{g(n)} < \infty$ | $\le$（忽略常数因子） |
| $f = \Omega(g)$ | 存在 $c > 0, n_0$，使对所有 $n \ge n_0$ 有 $f(n) \ge c g(n)$ | $\lim_{n\to\infty} \frac{f(n)}{g(n)} > 0$ | $\ge$（忽略常数因子） |
| $f = \Theta(g)$ | 同时满足 $f = O(g)$ 与 $f = \Omega(g)$ | $0 < \lim_{n\to\infty} \frac{f(n)}{g(n)} < \infty$ | $=$（同阶） |
| $f = o(g)$ | 对任意 $\varepsilon > 0$ 存在 $n_0$，使 $n \ge n_0$ 时 $f(n) \le \varepsilon g(n)$ | $\lim_{n\to\infty} \frac{f(n)}{g(n)} = 0$ | $<$（严格低阶） |
| $f = \omega(g)$ | 对任意 $M > 0$ 存在 $n_0$，使 $n \ge n_0$ 时 $f(n) \ge M g(n)$ | $\lim_{n\to\infty} \frac{f(n)}{g(n)} = \infty$ | $>$（严格高阶） |
| $f \sim g$ | 对任意 $\varepsilon > 0$ 存在 $n_0$，使 $n \ge n_0$ 时 $(1-\varepsilon)g(n) \le f(n) \le (1+\varepsilon)g(n)$ | $\lim_{n\to\infty} \frac{f(n)}{g(n)} = 1$ | 渐近相等（保留主项系数） |

当比值 $\frac{f(n)}{g(n)}$ 振荡而不存在极限时，必须回到严格定义（或使用 $\limsup$ 与 $\liminf$）。例如 $f(n) = 2 + (-1)^n$ 与 $g(n) = 1$，比值在 $1$ 与 $3$ 之间交替，极限不存在，但恒有 $1 \le f(n) \le 3$，故 $f = \Theta(1)$ 依然成立。

**常见增长速率层级。** 用 $f \ll g$ 表示 $f = o(g)$，对任意固定常数 $\varepsilon \in (0, 1)$ 有如下严格递增链条：

$$
1 \ll \log\log n \ll \log n \ll n^{\varepsilon} \ll n \ll n\log n \ll n^2 \ll 2^n \ll n! \ll n^n.
$$

由换底公式 $\log_a n = \frac{\ln n}{\ln a}$，不同固定底数的对数仅差一个正常数因子，因此写 $\Theta(\log n)$ 或 $O(n\log n)$ 时可以不标底数。但在两种场合**绝对不能省去底数**：一是渐近等价 $\sim$（$H_n \sim \ln n$，而不是 $\log_2 n$）；二是对数出现在指数位置时，例如 $2^{\log_2 n} = n$，而 $2^{\ln n} = n^{\ln 2} \approx n^{0.693} = o(n)$。

## 完整例题　估计带取整的嵌套循环

考虑如下嵌套循环：外层变量 $k$ 从 $1$ 遍历到 $n$，内层执行 $\lfloor n/k \rfloor$ 次单位操作（埃拉托斯特尼筛法与枚举约数对时均会出现这种结构）。总操作次数为

$$
T(n) = \sum_{k=1}^{n} \left\lfloor \frac{n}{k} \right\rfloor.
$$

**第一步：快速锁定 $\Theta$ 量级。** 上界直接去掉取整号：因为对一切实数有 $\lfloor x \rfloor \le x$，故

$$
T(n) \le \sum_{k=1}^{n} \frac{n}{k} = n H_n.
$$

下界利用每一项均满足 $x = \frac{n}{k} \ge 1$。对任意实数 $x \ge 1$，都有 $\lfloor x \rfloor \ge \frac{x}{2}$：若 $1 \le x < 2$，则 $\lfloor x \rfloor = 1 > \frac{x}{2}$；若 $x \ge 2$，则 $\lfloor x \rfloor > x - 1 \ge \frac{x}{2}$。于是

$$
T(n) \ge \sum_{k=1}^{n} \frac{n}{2k} = \frac{1}{2} n H_n.
$$

结合 $H_n = \Theta(\log n)$，上下界仅差常数因子 $2$，立刻得到 $T(n) = \Theta(n\log n)$。

**第二步：收紧到主项系数与误差阶。** 若想保留精确主项系数，改用更紧的取整不等式 $x - 1 < \lfloor x \rfloor \le x$。每项因取整损失的量严格小于 $1$，累计 $n$ 项总损失小于 $n$：

$$
n H_n - n < T(n) \le n H_n.
$$

代入调和数的积分界 $\ln(n+1) \le H_n \le 1 + \ln n$，得到对所有 $n \ge 1$ 成立的显式夹逼：

$$
n\ln(n + 1) - n < T(n) \le n\ln n + n.
$$

由此证明 $T(n) = n\ln n + O(n)$，从而有更强的渐近等价 $T(n) \sim n\ln n$。实际分析中应按需求选择精度：区分算法复杂度类别时，第一步的常数因子放缩最快也最不容易出错；需要比较同阶算法的常数开销时，再用第二步的线性误差估计。

## 渐近记号的常见陷阱

**陷阱一：指数上的常数倍数不能吸收进 $O$。** 虽然 $2^{n+1} = 2 \cdot 2^n = O(2^n)$（指数上的加性常数转化为外层乘性常数），但 $2^{2n} = 4^n \ne O(2^n)$，因为比值 $\frac{4^n}{2^n} = 2^n \to \infty$。更一般地，指数上乘以常数 $c > 1$ 会把函数抬升到 $c$ 次幂，彻底改变增长阶。

**陷阱二：在归纳法中偷偷把随 $n$ 增长的常数藏进 $O$ 记号。** 下面是一段臭名昭著的「伪证明」，声称 $\sum_{k=1}^{n} k = O(n)$：

> 基础情形 $n = 1$：$1 = O(1)$。归纳步骤：假设 $\sum_{k=1}^{n-1} k = O(n-1) = O(n)$，则 $\sum_{k=1}^{n} k = \sum_{k=1}^{n-1} k + n = O(n) + O(n) = O(n)$。

这显然荒谬——精确和是 $\frac{n(n+1)}{2} = \Theta(n^2)$。漏洞在于 $O(n)$ 要求存在一个**与 $n$ 无关的固定常数 $C$** 使得对一切 $n \ge n_0$ 有 $f(n) \le Cn$。如果显式写出常数 $C$，归纳假设给出 $\sum_{k=1}^{n-1} k \le C(n-1)$，加上第 $n$ 项后得到

$$
\sum_{k=1}^{n} k \le C(n - 1) + n = C n + (n - C),
$$

一旦 $n > C$，右侧就严格超过 $Cn$。把多出的 $+n$ 并入 $O(n)$ 相当于在每一步都把常数 $C$ 替换为 $C + 1$，经过 $n$ 步后所谓「常数」其实涨到了 $n$。铁律是：**只要在归纳证明中证渐近界，必须先固定显式常数 $C$，绝不在归纳假设里保留裸露的 $O(\cdot)$。**

**陷阱三：混淆同阶 $\Theta$ 与渐近等价 $\sim$。** 函数 $2n$ 满足 $2n = \Theta(n)$，但 $2n \not\sim n$，因为比值恒为 $2 \ne 1$。更隐蔽的错误是误以为「$f \sim g \implies e^f \sim e^g$」：取 $f(n) = n + 1$ 与 $g(n) = n$，显然 $f \sim g$，但 $\frac{e^{n+1}}{e^n} = e \ne 1$，故 $e^f \not\sim e^g$。指数放大了加性低阶项，只有当 $f(n) - g(n) \to 0$ 时才能推出 $e^f \sim e^g$。

> [!WARNING]
> **本讲核心与高频避坑：** 积分估和法先看函数单调方向（递减与递增的端点项落位相反）。渐近分析三大雷区：(1) 指数里的常数因子不能丢（$2^{2n}\ne O(2^n)$）；(2) 归纳假设中绝不能留隐藏的 $O(\cdot)$；(3) $\Theta$ 忽略常数系数，$\sim$ 要求比值极限严格为 $1$。

## 本讲练习

1. **无微积分的上下界**　不使用斯特林公式或微积分，直接证明 $\sum_{k=1}^{n} \log_2 k = \Theta(n\log n)$。
2. **积分估和**　用积分估和法分别求出以下两个和式的渐近等价式（$\sim$）与同阶记号（$\Theta$）：
   （a）$\sum_{k=1}^{n} k^p$（其中 $p > 0$ 为固定实常数）；（b）$\sum_{k=1}^{n} \frac{1}{\sqrt{k}}$。
3. **渐近关系辨析**　判断下列三个命题的真假，真则给出严格证明，假则说明理由：
   （a）$n^{\log_2 n} = O(2^{\sqrt{n}})$；（b）$\ln(n!) = \Theta(n\log n)$；（c）$3n^2 + 100n \sim n^2$。

## 参考解答

<details>
<summary>展开第 1 题解答</summary>

记 $S(n) = \sum_{k=1}^{n} \log_2 k$（$n \ge 2$）。**上界：** 共 $n$ 项，每项不超过 $\log_2 n$，故 $S(n) \le n \log_2 n$。**下界：** 丢弃前半部分，仅保留下标从 $\lceil n/2 \rceil$ 到 $n$ 的项。这部分共有 $n - \lceil n/2 \rceil + 1 \ge \frac{n}{2}$ 项，且每项不小于 $\log_2(n/2) = \log_2 n - 1$。当 $n \ge 4$ 时，有 $\log_2 n \ge 2$，从而 $\log_2 n - 1 \ge \frac{1}{2}\log_2 n$。于是对一切 $n \ge 4$，

$$
S(n) \ge \frac{n}{2} \cdot \frac{1}{2}\log_2 n = \frac{1}{4} n \log_2 n.
$$

结合上下界，$\frac{1}{4} n\log_2 n \le S(n) \le n\log_2 n$ 对所有 $n \ge 4$ 成立，故 $S(n) = \Theta(n\log n)$。

</details>

<details>
<summary>展开第 2 题解答</summary>

**（a）** 函数 $f(x) = x^p$（$p > 0$）在 $[1, \infty)$ 上非负且单调递增，其积分为 $\int_{1}^{n} x^p\,dx = \frac{n^{p+1} - 1}{p + 1}$。由单调递增积分界：

$$
1 + \frac{n^{p+1} - 1}{p + 1} \le \sum_{k=1}^{n} k^p \le n^p + \frac{n^{p+1} - 1}{p + 1}.
$$

三边同除以 $\frac{n^{p+1}}{p+1}$，左侧为 $1 + \frac{p}{n^{p+1}} \to 1$，右侧为 $1 + \frac{p+1}{n} - \frac{1}{n^{p+1}} \to 1$。由夹逼定理，

$$
\sum_{k=1}^{n} k^p \sim \frac{n^{p+1}}{p + 1}, \qquad \sum_{k=1}^{n} k^p = \Theta(n^{p+1}).
$$

**（b）** 函数 $f(x) = x^{-1/2}$ 在 $[1, \infty)$ 上非负且单调递减，$\int_{1}^{t} x^{-1/2}\,dx = 2\sqrt{t} - 2$。由单调递减积分界：

$$
2\sqrt{n + 1} - 2 \le \sum_{k=1}^{n} \frac{1}{\sqrt{k}} \le 1 + (2\sqrt{n} - 2) = 2\sqrt{n} - 1.
$$

三边同除以 $2\sqrt{n}$，左右两端极限均为 $1$，故

$$
\sum_{k=1}^{n} \frac{1}{\sqrt{k}} \sim 2\sqrt{n}, \qquad \sum_{k=1}^{n} \frac{1}{\sqrt{k}} = \Theta(\sqrt{n}).
$$

</details>

<details>
<summary>展开第 3 题解答</summary>

**（a）真。** 令 $u = \log_2 n$，则 $n = 2^u$，且 $n^{\log_2 n} = 2^{u^2}$，$2^{\sqrt{n}} = 2^{2^{u/2}}$。取以 $2$ 为底的对数差值：

$$
\log_2 \frac{n^{\log_2 n}}{2^{\sqrt{n}}} = u^2 - 2^{u/2}.
$$

当 $n \to \infty$ 时 $u \to \infty$，指数函数 $2^{u/2}$ 远超多项式 $u^2$，故 $u^2 - 2^{u/2} \to -\infty$，于是 $\frac{n^{\log_2 n}}{2^{\sqrt{n}}} = 2^{u^2 - 2^{u/2}} \to 0$。这不仅证明了 $n^{\log_2 n} = O(2^{\sqrt{n}})$，甚至满足更强的 $n^{\log_2 n} = o(2^{\sqrt{n}})$。

**（b）真。** 前文积分界已证 $n\ln n - n + 1 \le \ln(n!) \le n\ln n - n + 1 + \ln n$，故 $\lim_{n\to\infty} \frac{\ln(n!)}{n\ln n} = 1$，从而 $\ln(n!) = \Theta(n\ln n)$。对任意固定底数，对数只差常数因子，因此 $\ln(n!) = \Theta(n\log n)$。

**（c）假。** 计算比值极限：

$$
\lim_{n\to\infty} \frac{3n^2 + 100n}{n^2} = 3 \ne 1.
$$

正确写法是 $3n^2 + 100n = \Theta(n^2)$ 且 $3n^2 + 100n \sim 3n^2$。

</details>

---

[← 上一讲：有限和与精确计算](12-sums-and-closed-forms.md) · [返回目录](README.md) · [下一讲：分治递推 →](14-divide-and-conquer-recurrences.md)
