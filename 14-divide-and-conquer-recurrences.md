---
title: "第 14 讲　分治递推"
lecture: 14
part: "三、求和、递推与计数"
tags:
  - 离散数学
  - MIT-6042J
  - 求和、递推与计数
  - 递推
  - 算法分析
aliases:
  - "分治递推"
  - "L14"
  - "主定理"
  - "Master Theorem"
  - "Akra-Bazzi"
  - "递归树"
---

# 第 14 讲　分治递推

> 对应原课：[MIT OCW 视频](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-14-divide-and-conquer-recurrences/) · 官方教材：[第 10 章 递推](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap10/) · 前置：[第 12 讲](12-sums-and-closed-forms.md)、[第 13 讲](13-estimating-sums-and-asymptotics.md)

归并排序将长度为 $n$ 的数组一分为二并线性合并，代价满足 $T(n) = 2T(n/2) + n$；Strassen 矩阵乘法把一次矩阵乘法拆成 $7$ 次半规模乘法加二次项加减，满足 $T(n) = 7T(n/2) + n^2$；最坏情况线性时间选择算法（中位数的中位数）则产生不等分的双分支递推 $T(n) = T(\lfloor n/5 \rfloor) + T(\lceil 7n/10 \rceil) + n$。分治递推按比例缩小问题规模，其渐近增长率取决于「每层拆分工作」与「子问题数量膨胀」之间的拉锯。怎样在不逐项展开的前提下，快速且严格地求出等分、不等分乃至带取整与对数驱动项的递推量级？

## 递归树与主定理（Master Theorem）

先分析标准的等分递推

$$
T(n) = a T(n/b) + f(n),
$$

其中 $a \ge 1$、$b > 1$ 为常数，$f(n) = \Theta(n^d)$（$d \ge 0$）。为先看清结构，暂设 $n = b^h$（$h = \log_b n$）且基础规模 $T(1) = \Theta(1)$。把递归展开成一棵深度为 $h$ 的满 $a$ 叉树：第 $i$ 层（$0 \le i \le h - 1$）共有 $a^i$ 个非叶节点，每个节点的子问题规模为 $n / b^i$，本层非递归工作为 $\Theta\bigl((n / b^i)^d\bigr)$，因此第 $i$ 层的总工作量为

$$
a^i \cdot \Theta\!\left(\frac{n^d}{b^{id}}\right) = \Theta\!\left(n^d \left(\frac{a}{b^d}\right)^i\right).
$$

最底层（第 $h$ 层）有 $a^h = a^{\log_b n} = n^{\log_b a}$ 个叶子，每个叶子花费 $\Theta(1)$，叶层总代价为 $\Theta(n^{\log_b a})$。

将所有非叶层与叶层相加，总代价受公比 $r = \frac{a}{b^d}$ 的等比级数 $\sum_{i=0}^{h-1} r^i$ 支配。比较 $a$ 与 $b^d$（等价于比较叶层指数 $\log_b a$ 与驱动项指数 $d$），立刻分出三种截然不同的主导模式：

| 情形 | 层成本趋势 | 主导部分 | 渐近解 | 典型算法示例 |
| --- | --- | --- | --- | --- |
| $a < b^d$（$\log_b a < d$） | 按公比 $r < 1$ 几何递减 | 靠近根的层 | $\Theta(n^d)$ | 规模折半的线性剪枝：$T(n) = T(n/2) + n \implies \Theta(n)$ |
| $a = b^d$（$\log_b a = d$） | 各层同阶 $\Theta(n^d)$ | 全部 $\log_b n$ 层均摊 | $\Theta(n^d \log n)$ | 二分查找 $T(n/2)+1$；归并排序 $2T(n/2)+n$ |
| $a > b^d$（$\log_b a > d$） | 按公比 $r > 1$ 几何递增 | 靠近叶的层 | $\Theta(n^{\log_b a})$ | Karatsuba $3T(n/2)+n$；Strassen $7T(n/2)+n^2$ |

在情形一，等比级数收敛到常数 $\frac{1}{1-r}$，整棵树的代价与根节点单层工作 $\Theta(n^d)$ 同阶。在情形二，$h$ 个非叶层各自贡献 $\Theta(n^d)$，叶层也是 $\Theta(n^{\log_b a}) = \Theta(n^d)$，合计 $\Theta(n^d \log n)$。在情形三，等比级数由末项主导：

$$
n^d \cdot \frac{(a / b^d)^h - 1}{(a / b^d) - 1} = \Theta\!\left(n^d \cdot \frac{a^h}{n^d}\right) = \Theta(a^h) = \Theta(n^{\log_b a}),
$$

恰好与叶层代价同阶。

不过，这个基础版主定理有三处明显局限：它要求子问题全部等分、未处理实际整数输入中的 $\lfloor \cdot \rfloor$ 与 $\lceil \cdot \rceil$ 取整，也无法处理驱动项与 $n^{\log_b a}$ 仅差对数因子（如 $T(n) = 2T(n/2) + \frac{n}{\ln n}$）的情形。

## Akra–Bazzi 定理：统一处理不等分、取整与一般驱动项

1998 年由 Akra 与 Bazzi 证明的定理统一解决了上述三类问题。考虑定义在 $x \ge 0$ 上的分治递推：存在阈值常数 $x_0 > 0$，使对 $0 \le x \le x_0$ 有 $T(x) = \Theta(1)$（取正值），而对一切 $x > x_0$ 满足

$$
T(x) = \sum_{i=1}^{k} a_i T\bigl(b_i x + h_i(x)\bigr) + g(x).
$$

**定理（Akra–Bazzi 定理）。** 设上述递推满足以下正则条件：

1. $k \ge 1$ 为整数，对每个 $i = 1, \ldots, k$，常数 $a_i > 0$ 且 $0 < b_i < 1$；
2. 扰动项满足 $|h_i(x)| = O(x / \log^2 x)$（特别地，任何有界取整误差 $|\lfloor b_i x \rfloor - b_i x| < 1$ 或 $|\lceil b_i x \rceil - b_i x| < 1$ 都自动满足该条件）；
3. $g(x)$ 非负且满足多项式增长条件（存在常数 $c_1, c_2 > 0$，使对充分大的 $x$ 和所有 $u \in [\min_i b_i \cdot x,\, x]$ 有 $c_1 g(x) \le g(u) \le c_2 g(x)$；常见的 $x^d$、$x^d \log^m x$、$x / \ln x$ 等均满足，而 $2^x$ 不满足）。

令 $p \in \mathbb{R}$ 为方程

$$
\sum_{i=1}^{k} a_i b_i^p = 1
$$

的**唯一实根**。则

$$
T(x) = \Theta\!\left(x^p\left(1 + \int_{1}^{x} \frac{g(u)}{u^{p+1}}\,du\right)\right).
$$

（若 $g(u)$ 在 $u = 1$ 处无定义，例如 $u / \ln u$，只需把积分下限改为某个常数 $x_1 > 1$；更改有限下限只使积分变动一个常数，不影响括号内的 $\Theta$ 量级。）

**为什么 $p$ 必然存在且唯一？** 记 $F(p) = \sum_{i=1}^{k} a_i b_i^p$。因为每个 $a_i > 0$ 且 $0 < b_i < 1$，所以 $F(p)$ 在 $\mathbb{R}$ 上连续且严格单调递减；当 $p \to -\infty$ 时 $F(p) \to +\infty$，当 $p \to +\infty$ 时 $F(p) \to 0$。由介值定理，$F(p) = 1$ 恰有一个实根。

**作为特例回收主定理。** 取 $k = 1$，$a_1 = a$，$b_1 = 1/b$，$g(u) = u^d$。方程 $a (1/b)^p = 1$ 立即给出 $p = \log_b a$。代入积分 $\int_{1}^{x} u^{d - p - 1}\,du$：

- 若 $d < p$（即 $a > b^d$）：积分等于 $\frac{1 - x^{d-p}}{p - d} = \Theta(1)$，故 $T(x) = \Theta(x^p) = \Theta(x^{\log_b a})$；
- 若 $d = p$（即 $a = b^d$）：积分等于 $\ln x$，故 $T(x) = \Theta(x^d \ln x)$；
- 若 $d > p$（即 $a < b^d$）：积分等于 $\frac{x^{d-p} - 1}{d - p} = \Theta(x^{d-p})$，故 $T(x) = \Theta(x^p \cdot x^{d-p}) = \Theta(x^d)$。

更重要的是，它立即顺带证明了在 $T(n) = a T(\lfloor n/b \rfloor) + f(n)$ 中取整号完全不改变渐近阶。

**应用一：中位数的中位数（Median-of-Medians）。** 该确定性线性选择算法的运行时间满足

$$
T(n) = T(\lfloor n/5 \rfloor) + T(\lceil 7n/10 \rceil) + n.
$$

这里 $a_1 = a_2 = 1$，$b_1 = 1/5$，$b_2 = 7/10$，取整误差 $|h_i(n)| < 1 = O(n/\log^2 n)$，$g(n) = n$。检验特征方程在 $p = 1$ 处的取值：

$$
F(1) = \frac{1}{5} + \frac{7}{10} = \frac{9}{10} < 1, \qquad F(0) = 1 + 1 = 2 > 1.
$$

由于 $F$ 严格递减，唯一根满足 $0 < p < 1$（数值解 $p \approx 0.8398$）。这里甚至不需要算出 $p$ 的具体值：只要 $p < 1$，就有 $1 - p > 0$，积分立刻算出

$$
\int_{1}^{x} \frac{u}{u^{p+1}}\,du = \int_{1}^{x} u^{-p}\,du = \frac{x^{1-p} - 1}{1 - p} = \Theta(x^{1-p}).
$$

乘以 $x^p$ 后指数 $p$ 恰好抵消：$T(x) = \Theta(x^p \cdot x^{1-p}) = \Theta(x)$。这就证明了最坏情况的线性复杂度。

**应用二：主定理失效的对数间隙。** 考虑 $T(n) = 2T(n/2) + \frac{n}{\ln n}$（$n \ge 2$）。主定理失效，因为 $\frac{n}{\ln n}$ 比 $n^{\log_2 2} = n$ 仅低一个对数因子而非多项式因子 $n^{\varepsilon}$。用 Akra–Bazzi 定理，由 $2(1/2)^p = 1$ 得 $p = 1$，取积分下限 $2$：

$$
\int_{2}^{x} \frac{u / \ln u}{u^2}\,du = \int_{2}^{x} \frac{du}{u \ln u} = \bigl[\ln\ln u\bigr]_{2}^{x} = \ln\ln x - \ln\ln 2 = \Theta(\log\log x).
$$

因此 $T(n) = \Theta(n \log\log n)$。

## 完整例题　用递归树严格夹逼不等分递推

考虑实数规模的不等分递推：$T(x) = T(x/3) + T(2x/3) + x$（$x > 1$），且当 $x \le 1$ 时 $T(x) = 1$。先不借助 Akra–Bazzi 定理，直接用递归树给出自洽的双边夹逼证明，再与定理结果互验。

设输入规模为 $n > 1$，按递归展开建树：规模大于 $1$ 的节点分裂为左右两个子节点，规模分别为 $x/3$ 与 $2x/3$，自身产生非叶工作 $x$；规模不大于 $1$ 的节点不再分裂，成为叶子，代价为 $1$。

```mermaid
flowchart TD
    R["n（第 0 层，总和 n）"] --> L1["n/3"]
    R --> R1["2n/3"]
    L1 --> L2["n/9（最先触底：log₃ n 层）"]
    L1 --> M2["2n/9"]
    R1 --> M3["2n/9"]
    R1 --> R2["4n/9（最晚触底：log(3/2) n 层）"]
```

**第一步：规模守恒不变量。** 每次把一个规模为 $x$ 的节点替换成规模为 $x/3$ 与 $2x/3$ 的两个子节点，子节点的规模之和仍是 $x$。沿整棵树逐步展开，只要某一层尚无路径提前终止，该层所有节点的规模之和恒等于 $n$；若有部分路径已终止为叶子，剩余非叶节点的规模之和严格小于 $n$。更进一步，整棵树**所有叶子的规模之和也恒等于 $n$**。

**第二步：下界——控制「完整层」的个数。** 从根出发沿最左分支下降，第 $i$ 层规模最小的节点为 $n / 3^i$。只要 $n / 3^i > 1$（即 $i < \log_3 n$），第 $i$ 层就没有任何节点提前变成叶子，因此第 $0, 1, \ldots, \lfloor \log_3 n \rfloor - 1$ 层全部完整，每层非叶工作恰为 $n$。由此立即得下界：

$$
T(n) \ge n \lfloor \log_3 n \rfloor = \Omega(n \log n).
$$

**第三步：上界——控制「最长路径」的深度。** 从根出发沿最右分支下降，第 $i$ 层规模最大的节点为 $n (2/3)^i$。当 $i \ge \lceil \log_{3/2} n \rceil$ 时，$n(2/3)^i \le 1$，所有路径必定已经停止。因此整棵树至多有 $\lceil \log_{3/2} n \rceil$ 个非叶层，每层非叶工作不超过 $n$，所有非叶节点的总工作至多为 $n \lceil \log_{3/2} n \rceil$。

**第四步：控制叶层总代价。** 每个叶子的父节点规模必大于 $1$，而子节点规模至少是父节点的 $1/3$，因此每个叶子的规模落在区间 $(1/3, 1]$ 内。设叶子总数为 $L$，结合所有叶子规模之和等于 $n$ 的不变量：

$$
L \cdot \frac{1}{3} < \sum_{\text{叶子 } v} \text{size}(v) = n \implies L < 3n.
$$

每个叶子代价为 $1$，故全部叶子的总代价小于 $3n$。

合并第三、四步得到上界 $T(n) \le n \lceil \log_{3/2} n \rceil + 3n = O(n \log n)$，与第二步的下界合起来确立 $T(n) = \Theta(n \log n)$。

**用 Akra–Bazzi 定理互验。** 方程 $(1/3)^p + (2/3)^p = 1$ 一眼可见唯一实根为 $p = 1$。代入公式得

$$
T(n) = \Theta\!\left(n\left(1 + \int_{1}^{n} \frac{u}{u^2}\,du\right)\right) = \Theta\bigl(n(1 + \ln n)\bigr) = \Theta(n\log n),
$$

与直接递归树分析完全一致。

## 代入法与加强归纳假设的技巧

当递推形式不标准，或者需要写出带具体常数的非渐近不等式时，最可靠的通用武器是**代入法（substitution method）**：先猜测上界形式（显式写出待定常数），再用强归纳法逐项代回递推验证。

如[第 13 讲](13-estimating-sums-and-asymptotics.md)陷阱二所警告的，归纳假设中绝不能保留 $O(\cdot)$。此外，初学者在代入法中最常碰到的障碍是**归纳假设不够强，差一个低阶项无法闭合**。

以递推 $T(n) = 2 T(\lfloor n/2 \rfloor) + 1$（$n \ge 2$）、$T(1) = 1$ 为例，目标是证明 $T(n) = O(n)$。

**失败的尝试：直接猜 $T(n) \le C n$。** 对 $n \ge 2$ 代入归纳假设，得

$$
T(n) \le 2 C \lfloor n/2 \rfloor + 1 \le C n + 1.
$$

尽管 $+1$ 与 $Cn$ 相比微不足道，不等式 $Cn + 1 \le Cn$ 永远不可能成立，无论把常数 $C$ 调得多大都无济于事。

**成功的修正：减去一个低阶项，加强假设为 $T(n) \le C n - 1$。** 乍看之下这显得反直觉——把目标界变紧了，怎么反而更容易证？原因在于变紧之后的归纳假设给右边带入了**更强的已知条件**。

**归纳步骤（$n \ge 2$）。** 假设对所有 $1 \le k < n$ 均有 $T(k) \le Ck - 1$。利用 $\lfloor n/2 \rfloor \le n/2$（此处 $C > 0$）：

$$
T(n) \le 2\bigl(C \lfloor n/2 \rfloor - 1\bigr) + 1 \le 2\left(\frac{Cn}{2} - 1\right) + 1 = C n - 2 + 1 = C n - 1.
$$

减去常数的两倍 $-2$ 恰好把递推多出的 $+1$ 吃掉，还稳稳留出 $-1$ 使归纳精准闭合。**基础情形（$n = 1$）：** 需要 $T(1) = 1 \le C \cdot 1 - 1$，只需选取 $C = 2$。

由此严格证明了对所有正整数 $n \ge 1$ 都有 $T(n) \le 2n - 1$（事实上当 $n = 2^h$ 时精确值正是 $2n - 1$），从而 $T(n) = O(n)$。经验法则是：**当代入结果比目标界多出一个低阶项 $q(n)$ 时，就在归纳假设中主动减去 $d \cdot q(n)$（选定合适常数 $d > 0$），让递归分支把它放大后抵消原式的额外项。**

> [!IMPORTANT]
> **本讲核心与高频避坑：** 等分分治看主定理，不等分、带取整或对数间隙统一交给 Akra–Bazzi 定理（先解 $\sum a_i b_i^p=1$，再算积分）。手写代入法归纳证明上界时，若差一个低阶正余项无法闭合，把猜测**减去一个低阶项**（如 $Cn-1$）通常能立刻闭合。

## 本讲练习

1. **递归树精确求和**　设 $T(n) = 4 T(n/2) + n^2$，$T(1) = 1$，其中 $n = 2^h$（$h \ge 0$）。用递归树求出 $T(n)$ 的精确闭式（把叶层代价也计入），并给出 $n \ge 2$ 时的 $\Theta$ 量级。
2. **Akra–Bazzi 定理实战**　利用 Akra–Bazzi 定理分别求下列两个递推的 $\Theta$ 渐近解（假设小规模基础代价为正整数常数）：
   （a）$T(n) = 2 T(\lfloor n/4 \rfloor) + 3 T(\lceil n/6 \rceil) + n$；
   （b）$T(n) = 2 T(n/2) + n \ln n$（$n \ge 2$）。
3. **代入法与加强假设**　设 $T(n) = 3 T(n/2) + n$，$T(1) = 1$（$n = 2^h$，$h \ge 0$）。通过猜测形如 $T(n) \le C n^{\log_2 3} - d n$ 的加强假设，用代入法严格证明 $T(n) = O(n^{\log_2 3})$；再说明若递推改为带向下取整的 $T(n) = 3 T(\lfloor n/2 \rfloor) + n$（对所有整数 $n \ge 2$），归纳假设还需如何微调。

## 参考解答

<details>
<summary>展开第 1 题解答</summary>

递归树共有 $h = \log_2 n$ 个非叶层（第 $0$ 层至第 $h - 1$ 层）与 $1$ 个叶层（第 $h$ 层）。第 $i$ 层（$0 \le i \le h - 1$）有 $4^i$ 个节点，每个节点的规模为 $n / 2^i$，本层额外工作为 $(n / 2^i)^2 = n^2 / 4^i$，因此第 $i$ 层总工作恰好为

$$
4^i \cdot \frac{n^2}{4^i} = n^2.
$$

第 $h$ 层共有 $4^h = (2^h)^2 = n^2$ 个叶子，每个叶子代价为 $T(1) = 1$，故叶层代价也是 $n^2$。合计 $h$ 个非叶层加 $1$ 个叶层，精确闭式为

$$
T(n) = h n^2 + n^2 = n^2(1 + \log_2 n).
$$

对 $n \ge 2$，有 $T(n) = \Theta(n^2 \log n)$。（检验：$h = 0$ 得 $1$；$h = 1$ 得 $4 \cdot 1 + 4 = 8 = 4(1+1)$。）

</details>

<details>
<summary>展开第 2 题解答</summary>

**（a）** 这里 $a_1 = 2, b_1 = 1/4$，$a_2 = 3, b_2 = 1/6$，取整误差有界，满足 $|h_i(n)| < 1 = O(n/\log^2 n)$，$g(n) = n$。解特征方程

$$
2\left(\frac{1}{4}\right)^p + 3\left(\frac{1}{6}\right)^p = 1.
$$

代入 $p = 1$，左侧为 $\frac{2}{4} + \frac{3}{6} = \frac{1}{2} + \frac{1}{2} = 1$，由唯一性知 $p = 1$。代入 Akra–Bazzi 公式：

$$
T(n) = \Theta\!\left(n\left(1 + \int_{1}^{n} \frac{u}{u^2}\,du\right)\right) = \Theta\bigl(n(1 + \ln n)\bigr) = \Theta(n\log n).
$$

**（b）** 这里 $a_1 = 2, b_1 = 1/2$，特征方程 $2(1/2)^p = 1$ 给出 $p = 1$，$g(u) = u\ln u$ 满足多项式增长条件。计算积分：

$$
\int_{1}^{x} \frac{u \ln u}{u^2}\,du = \int_{1}^{x} \frac{\ln u}{u}\,du = \left[\frac{1}{2}(\ln u)^2\right]_{1}^{x} = \frac{1}{2}(\ln x)^2.
$$

因此 $T(n) = \Theta\!\left(n\bigl(1 + \frac{1}{2}(\ln n)^2\bigr)\right) = \Theta(n\log^2 n)$。

</details>

<details>
<summary>展开第 3 题解答</summary>

记 $\alpha = \log_2 3$，则 $2^{\alpha} = 3$。

对 $n = 2^h$，猜想 $T(n) \le C n^{\alpha} - d n$（$C, d > 0$ 待定）。对 $n = 2^h \ge 2$，代入归纳假设：

$$
T(n) \le 3\bigl(C (n/2)^{\alpha} - d (n/2)\bigr) + n = 3 C \cdot \frac{n^{\alpha}}{3} - \frac{3}{2} d n + n = C n^{\alpha} - d n - \left(\frac{d}{2} - 1\right)n.
$$

只要取 $d \ge 2$，就有 $-\left(\frac{d}{2} - 1\right)n \le 0$，归纳步骤闭合。再检验基础情形 $n = 1$：要求 $T(1) = 1 \le C \cdot 1^{\alpha} - d \cdot 1$。取 $d = 2$、$C = 3$，基础情形恰好取等号，从而对一切 $n = 2^h$ 证明了 $T(n) \le 3 n^{\log_2 3} - 2n$（实际上直接验算可知此处等号恒成立），故 $T(n) = O(n^{\log_2 3})$。

**带向下取整时的微调。** 若递推改为 $T(n) = 3 T(\lfloor n/2 \rfloor) + n$（对所有整数 $n \ge 2$），在负项 $-d \lfloor n/2 \rfloor$ 上不能用 $\lfloor n/2 \rfloor \le n/2$（符号相反会放大方向出错），只能用下界 $\lfloor n/2 \rfloor \ge \frac{n - 1}{2}$，这会多出一个正的常数余项 $+\frac{3}{2} d$。为此再多减一个常数 $b > 0$，将归纳假设加强为 $T(n) \le C n^{\alpha} - d n - b$：

$$
T(n) \le 3\left(C\left(\frac{n}{2}\right)^{\alpha} - d \cdot \frac{n - 1}{2} - b\right) + n = C n^{\alpha} - d n - b + \left(1 - \frac{d}{2}\right)n + \left(\frac{3}{2}d - 2b\right).
$$

选取 $d = 2$、$b = 2$，则后两项之和为 $0 + (3 - 4) = -1 < 0$；再选 $C = 5$ 使基础情形 $T(1) = 1 \le 5 - 2 - 2 = 1$ 成立，即证对所有整数 $n \ge 1$ 有 $T(n) \le 5 n^{\log_2 3} - 2n - 2 = O(n^{\log_2 3})$。

</details>

---

[← 上一讲：估和与渐近记号](13-estimating-sums-and-asymptotics.md) · [返回目录](README.md) · [下一讲：常系数线性递推 →](15-linear-recurrences.md)
