---
title: "第 24 讲　偏差与尾概率"
lecture: 24
part: "四、离散概率"
tags:
  - 离散数学
  - MIT-6042J
  - 离散概率
  - 概率论
  - 尾概率
aliases:
  - "偏差与尾概率"
  - "L24"
  - "Markov"
  - "Chebyshev"
  - "Chernoff"
  - "弱大数定律"
---

# 第 24 讲　偏差与尾概率

> 对应原课：[MIT OCW 视频](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-24-large-deviations/) · 官方教材：[第 19 章 偏差](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap19/) · 前置：[第 20 讲](20-independence.md)、[第 22 讲](22-expectation-and-indicators.md)、[第 23 讲](23-variance-and-standard-deviation.md)

一台服务集群处理 $200$ 次请求，平均只失败 $2$ 次；一次抽样民调的样本比例在期望上精确等于真实支持率。但均值本身并不能回答工程与统计中最要紧的问题：**实际观测值大幅偏离均值的概率有多大？** 当随机变量由大量可能相关的分量组成时，求出精确分布往往既昂贵又不可行。**尾概率不等式**把我们手头已有的部分信息——非负性与均值、方差、或相互独立性——直接转化为严格的概率上界。

## 马尔可夫不等式（Markov's Inequality）

如果除了「非负」和「均值有限」之外一无所知，能给出的最强一般性上界就是马尔可夫不等式。

**定理（马尔可夫不等式）。** 设随机变量 $X$ 只取非负值（$X\ge 0$）且 $\mathbb{E}[X] < \infty$，则对任意常数 $a>0$，

$$
\Pr(X\ge a)\le\frac{\mathbb{E}[X]}{a}.
$$

**证明。** 定义指示变量 $I=\mathbf{1}_{\{X\ge a\}}$。逐点比较 $X(\omega)$ 与 $aI(\omega)$：

- 若 $X(\omega)\ge a$，则 $aI(\omega)=a\le X(\omega)$；
- 若 $0\le X(\omega) < a$，则 $aI(\omega)=0\le X(\omega)$。

因此对所有基本结果恒有 $X\ge a\,\mathbf{1}_{\{X\ge a\}}$。对两侧取期望并由期望的单调性与线性性质，得

$$
\mathbb{E}[X]\ge a\,\mathbb{E}[\mathbf{1}_{\{X\ge a\}}]=a\,\Pr(X\ge a).
$$

两边同除以 $a>0$ 即证。

**紧致性与前提边界。** 马尔可夫不等式虽然只按 $1/a$ 缓慢衰减，但在仅知非负与均值时已经不可改进：设 $X$ 以概率 $p$ 取 $a$、以概率 $1-p$ 取 $0$，则 $\mathbb{E}[X]=pa$，此时 $\Pr(X\ge a)=p=\mathbb{E}[X]/a$，等号严格成立。另一方面，条件 $X\ge 0$ 不可或缺：若 $X$ 等概率取 $-10$ 与 $10$，则 $\mathbb{E}[X]=0$，而 $\Pr(X\ge 1)=1/2>0/1$，不等式立刻失效。还要注意，当阈值 $a\le\mathbb{E}[X]$ 时，右端 $\mathbb{E}[X]/a\ge 1$，只给出平凡上界。

## 切比雪夫不等式（Chebyshev's Inequality）与弱大数定律

如果进一步知道方差，就可以对非负变量 $(X-\mu)^2$ 应用马尔可夫不等式，把衰减速度从 $1/t$ 提升到 $1/t^2$，同时不再要求 $X\ge 0$。

**定理（切比雪夫不等式）。** 设随机变量 $X$ 具有有限均值 $\mu=\mathbb{E}[X]$ 与有限方差 $\operatorname{Var}(X)$，则对任意 $t>0$，

$$
\Pr\bigl(\lvert X-\mu\rvert\ge t\bigr)\le\frac{\operatorname{Var}(X)}{t^2}.
$$

**证明。** 因为 $t>0$，事件 $\lvert X-\mu\rvert\ge t$ 等价于 $(X-\mu)^2\ge t^2$。令非负随机变量 $Y=(X-\mu)^2$，其期望为 $\mathbb{E}[Y]=\operatorname{Var}(X)$。对 $Y$ 与阈值 $t^2>0$ 应用马尔可夫不等式，立即得到

$$
\Pr\bigl(\lvert X-\mu\rvert\ge t\bigr)=\Pr\bigl((X-\mu)^2\ge t^2\bigr)\le\frac{\mathbb{E}[(X-\mu)^2]}{t^2}=\frac{\operatorname{Var}(X)}{t^2}.
$$

若标准差 $\sigma=\sqrt{\operatorname{Var}(X)}>0$，取 $t=c\sigma$（$c>0$）可得无量纲形式：

$$
\Pr\bigl(\lvert X-\mu\rvert\ge c\sigma\bigr)\le\frac{1}{c^2}.
$$

无论分布形状如何，至少 $3/4$ 的概率质量落在 $\mu\pm 2\sigma$ 内，至少 $8/9$ 落在 $\mu\pm 3\sigma$ 内。

**定理（弱大数定律）。** 设 $X_1,\ldots,X_n$ 是**两两独立**的随机变量，具有相同的均值 $\mu$ 与相同的有限方差 $\sigma^2$，记样本均值为 $\bar{X}_n=\frac{1}{n}\sum_{i=1}^n X_i$。则对任意精度 $\varepsilon>0$，

$$
\Pr\bigl(\lvert \bar{X}_n-\mu\rvert\ge\varepsilon\bigr)\le\frac{\sigma^2}{n\varepsilon^2}\xrightarrow[n\to\infty]{}0.
$$

**证明。** 由期望线性得 $\mathbb{E}[\bar{X}_n]=\frac{1}{n}\sum_{i=1}^n\mu=\mu$。由两两独立时的方差可加性与仿射缩放（[第 23 讲](23-variance-and-standard-deviation.md)），

$$
\operatorname{Var}(\bar{X}_n)=\frac{1}{n^2}\sum_{i=1}^n\operatorname{Var}(X_i)=\frac{n\sigma^2}{n^2}=\frac{\sigma^2}{n}.
$$

对 $\bar{X}_n$ 应用切比雪夫不等式即得上界 $\frac{\sigma^2}{n\varepsilon^2}$，当 $n\to\infty$ 时趋于 $0$。

**经典应用：民调样本量估计。** 设全国选民中支持某法案的未知比例为 $p\in[0,1]$。随机独立地（有放回）抽取 $n$ 名受访者，令 $X_i\in\{0,1\}$ 指示第 $i$ 人支持，用样本比例 $\hat{p}=\frac{1}{n}\sum_{i=1}^n X_i$ 估计 $p$。目标是保证误差不超过 $\pm 4\%$ 且置信度不低于 $95\%$，即

$$
\Pr\bigl(\lvert \hat{p}-p\rvert\ge 0.04\bigr)\le 0.05.
$$

表面上看 $\operatorname{Var}(X_i)=p(1-p)$ 依赖未知的 $p$，但对任意 $p\in[0,1]$ 恒有最坏情况上界：

$$
p(1-p)=\frac{1}{4}-\left(p-\frac{1}{2}\right)^2\le\frac{1}{4}.
$$

因此 $\operatorname{Var}(\hat{p})=\frac{p(1-p)}{n}\le\frac{1}{4n}$。代入切比雪夫不等式，只需让

$$
\frac{1}{4n\cdot 0.04^2}\le 0.05\iff n\ge\frac{1}{4\cdot 0.0016\cdot 0.05}=\frac{1}{0.00032}=3125.
$$

只要抽样 $3125$ 人即可满足要求。值得注意的是，这一样本量只取决于容许误差和置信度，**与总体人口是十万还是十亿毫无关系**。

## 切尔诺夫界（Chernoff Bound）：相互独立和的指数衰减

切比雪夫只用到两两独立性，给出的尾概率衰减只有平方倒数级别。当 $X=\sum_{i=1}^n X_i$ 是**相互独立**随机变量之和时，可以对指数函数 $e^{sX}$ 应用马尔可夫不等式，获得**指数级衰减**的上界。

对任意参数 $s>0$，函数 $x\mapsto e^{sx}$ 严格递增且恒正，因此事件 $X\ge a$ 等价于 $e^{sX}\ge e^{sa}$。对 $e^{sX}$ 使用马尔可夫不等式，得到通用的 **Cramér–Chernoff 上界**：

$$
\Pr(X\ge a)=\Pr(e^{sX}\ge e^{sa})\le e^{-sa}\,\mathbb{E}[e^{sX}] \qquad (\forall s>0).
$$

若 $X_1,\ldots,X_n$ **相互独立**，则 $e^{sX_1},\ldots,e^{sX_n}$ 也相互独立，乘积法则（[第 22 讲](22-expectation-and-indicators.md)）把指数矩完全拆开：

$$
\mathbb{E}[e^{sX}]=\mathbb{E}\!\left[\prod_{i=1}^n e^{sX_i}\right]=\prod_{i=1}^n \mathbb{E}[e^{sX_i}].
$$

这里必须依赖完整的**相互独立性**，仅仅两两独立无法保证乘积的期望等于期望的乘积。最后挑选最优的 $s>0$ 压低右端即可。

对于相互独立的 $0$-$1$ 指示变量之和，可以把上述优化做成通用定理。

**定理（独立 $0$-$1$ 变量之和的乘性切尔诺夫界）。** 设 $X_1,\ldots,X_n\in\{0,1\}$ 相互独立，$\Pr(X_i=1)=p_i$，令 $X=\sum_{i=1}^n X_i$ 且 $\mu=\mathbb{E}[X]=\sum_{i=1}^n p_i>0$。则对任意 $\delta>0$，

$$
\Pr\bigl(X\ge (1+\delta)\mu\bigr)\le\left(\frac{e^{\delta}}{(1+\delta)^{1+\delta}}\right)^{\mu}\le\exp\!\left(-\frac{\delta^2\mu}{2+\delta}\right).
$$

特别地，当 $0 < \delta\le 1$ 时有 $2+\delta\le 3$，从而简化为 $\Pr\bigl(X\ge (1+\delta)\mu\bigr)\le e^{-\delta^2\mu/3}$。对下尾，取 $s < 0$ 同理可得：对任意 $0 < \delta < 1$，

$$
\Pr\bigl(X\le (1-\delta)\mu\bigr)\le\left(\frac{e^{-\delta}}{(1-\delta)^{1-\delta}}\right)^{\mu}\le\exp\!\left(-\frac{\delta^2\mu}{2}\right).
$$

**上尾定理的证明。** 对任意 $s>0$，逐项利用初等不等式 $1+u\le e^u$（对一切实数 $u$ 成立）：

$$
\mathbb{E}[e^{sX_i}]=(1-p_i)+p_i e^s=1+p_i(e^s-1)\le e^{p_i(e^s-1)}.
$$

利用相互独立性把 $n$ 项相乘，指数相加即得

$$
\mathbb{E}[e^{sX}]=\prod_{i=1}^n \mathbb{E}[e^{sX_i}]\le\exp\!\left((e^s-1)\sum_{i=1}^n p_i\right)=e^{\mu(e^s-1)}.
$$

代入 Cramér–Chernoff 上界并令 $a=(1+\delta)\mu$：

$$
\Pr\bigl(X\ge (1+\delta)\mu\bigr)\le\exp\!\Bigl(\mu\bigl(e^s-1-s(1+\delta)\bigr)\Bigr).
$$

对 $s>0$ 最小化 $f(s)=e^s-1-s(1+\delta)$：令 $f'(s)=e^s-(1+\delta)=0$，得驻点 $s=\ln(1+\delta)>0$（且 $f''(s)=e^s>0$，确为最小值）。代回即得第一个不等式：

$$
\Pr\bigl(X\ge (1+\delta)\mu\bigr)\le\exp\!\Bigl(\mu\bigl(\delta-(1+\delta)\ln(1+\delta)\bigr)\Bigr)=\left(\frac{e^{\delta}}{(1+\delta)^{1+\delta}}\right)^{\mu}.
$$

为证第二个不等式，只需证明对一切 $\delta>0$ 成立 $h(\delta)=(1+\delta)\ln(1+\delta)-\delta-\frac{\delta^2}{2+\delta}>0$。直接求导（注意到 $\frac{\delta^2}{2+\delta}$ 的导数为 $\frac{\delta^2+4\delta}{(2+\delta)^2}=1-\frac{4}{(2+\delta)^2}$）：

$$
h'(\delta)=\ln(1+\delta)-1+\frac{4}{(2+\delta)^2}, \qquad h''(\delta)=\frac{1}{1+\delta}-\frac{8}{(2+\delta)^3}=\frac{\delta^3+6\delta^2+4\delta}{(1+\delta)(2+\delta)^3}>0.
$$

因为 $h(0)=0$ 且 $h'(0)=0$，由 $h''(\delta)>0$ 立即推出对一切 $\delta>0$ 有 $h'(\delta)>0$ 与 $h(\delta)>0$，证毕。

## 完整例题　三把尺子量同一事件：信息越强，上界越紧

面对一个尾概率估计问题，可按手里掌握的分布信息强弱逐级选用上界：

```mermaid
flowchart TD
    Q1["已知随机变量非负且有均值？"] -->|"仅知此项"| M["Markov 不等式：O(1/a) 衰减（允许任意相关）"]
    Q1 -->|"还知方差或两两独立"| C["Chebyshev 不等式：O(1/t^2) 衰减"]
    C -->|"若为相互独立的 0-1 变量之和"| CH["Chernoff 界：指数级衰减 exp(-c δ² μ)"]
```

将三大尾界的前提条件、衰减速度与适用场景并列对照：

| 工具 | 前提条件 | 衰减速度 | 典型形式 |
| --- | --- | --- | --- |
| Markov 不等式 | $X\ge 0$，均值有限，$a>0$ | 线性倒数 $O(1/a)$ | $\Pr(X\ge a)\le\mathbb{E}[X]/a$ |
| Chebyshev 不等式 | 方差有限（求和只需两两独立），$t>0$ | 平方倒数 $O(1/t^2)$ | $\Pr(\lvert X-\mu\rvert\ge t)\le\operatorname{Var}(X)/t^2$ |
| Chernoff 方法 | 指数矩有限（求和需相互独立），$s>0$ | 指数衰减 $e^{-\Omega(\delta^2\mu)}$ | $\Pr(X\ge a)\le e^{-sa}\mathbb{E}[e^{sX}]$ |

下面在两个具体场景中并排运行三把尺子。

**场景一：抛 $100$ 次独立公平硬币，估计 $\Pr(X\ge 65)$。** 此时 $X\sim\operatorname{Bin}(100,1/2)$，$\mu=50$，$\operatorname{Var}(X)=25$。

- **Markov 上界。** 只用非负与均值：$\Pr(X\ge 65)\le\frac{50}{65}=\frac{10}{13}\approx 0.7692$。
- **Chebyshev 上界。** 事件 $X\ge 65$ 蕴含 $\lvert X-50\rvert\ge 15$，故 $\Pr(X\ge 65)\le\frac{25}{15^2}=\frac{1}{9}\approx 0.1111$。
- **Chernoff 上界（精确指数矩优化）。** 由相互独立性，$\mathbb{E}[e^{sX}]=\bigl(\frac{1+e^s}{2}\bigr)^{100}$。对 $e^{-65s}\bigl(\frac{1+e^s}{2}\bigr)^{100}$ 取对数并求导令为零：$\frac{100e^s}{1+e^s}=65$，解得 $e^s=\frac{65}{35}=\frac{13}{7}$。代入得

$$
\Pr(X\ge 65)\le\left(\frac{1+13/7}{2}\right)^{100}\left(\frac{7}{13}\right)^{65}=\left(\frac{10}{7}\right)^{100}\left(\frac{7}{13}\right)^{65}\approx 0.01036.
$$

对照精确二项尾概率 $\sum_{k=65}^{100}\binom{100}{k}2^{-100}\approx 0.00176$：Markov 宽松到近 $0.77$，Chebyshev 压低到 $0.111$，Chernoff 一步压到 $0.0104$（比 Chebyshev 紧一个数量级）。补充一点细微观察：若此处直接套用乘性公式（$\delta=0.3,\ \mu=50$），得 $(e^{0.3}/1.3^{1.3})^{50}\approx 0.128$，反而略弱于精确指数矩优化；原因在于 $p=1/2$ 较大时，放缩 $1+p(e^s-1)\le e^{p(e^s-1)}$ 损失了系数。当 $n$ 更大（如第 3 题 $n=1000$）或 $p$ 很小（如下方场景二）时，乘性公式的指数威力会彻底胜出。

**场景二：$200$ 次服务请求，单次失败率 $p=0.01$，估计 $\Pr(X\ge 10)$。** 令 $X$ 为总失败次数，按手头掌握的独立性假设分级选用上界：

1. **只知道单次边缘失败率为 $1\%$（允许共同故障或级联宕机）。** 期望线性依然成立，$\mathbb{E}[X]=200\times 0.01=2$。Markov 给出 $\Pr(X\ge 10)\le\frac{2}{10}=0.2$。哪怕所有故障高度关联，这一保证依然有效。
2. **已知各次请求失败两两独立。** 方差可直接相加：$\operatorname{Var}(X)=200\times 0.01\times 0.99=1.98$。事件 $X\ge 10$ 蕴含 $\lvert X-2\rvert\ge 8$，Chebyshev 给出 $\Pr(X\ge 10)\le\frac{1.98}{8^2}=\frac{99}{3200}\approx 0.03094$。
3. **已知各次请求失败相互独立。** 指数矩分解为 $\mathbb{E}[e^{sX}]=(0.99+0.01e^s)^{200}$。取简洁参数 $s=\ln 5$（接近最优值 $e^s=99/19\approx 5.21$），得到

$$
\Pr(X\ge 10)\le\frac{(0.99+0.05)^{200}}{5^{10}}=\frac{1.04^{200}}{5^{10}}\approx 0.000261.
$$

此时直接套用乘性切尔诺夫界（$\mu=2,\ \delta=4$）也能给出 $(e^4/5^5)^2\approx 0.000305$，非常接近（精确二项尾概率约为 $4.01\times 10^{-5}$）。一旦怀疑系统存在机房断电这类共同故障，就不能套用 Chernoff 上界，而应退回到前提更弱、但依然可靠的 Chebyshev 或 Markov 上界。

> [!IMPORTANT]
> **本讲核心与高频避坑：** 三大尾界按「假设强度 $\to$ 衰减速度」阶梯递增：Markov 仅需 $X\ge 0$ 与均值（$O(1/a)$），Chebyshev 需方差或两两独立（$O(1/t^2)$），Chernoff 需**相互独立**之和（指数级衰减）。套用前先逐条核对前提——负值会让 Markov 失效，共享故障会让 Chernoff 失效。

## 本讲练习

1. **Markov 与 Chebyshev 对比**　已知非负延迟变量 $L$ 的均值为 $3$、方差为 $4$。分别用 Markov 和 Chebyshev 给出 $\Pr(L\ge 11)$ 的上界，并指出哪个更紧。
2. **民调样本量**　一项民调希望以至少 $95\%$ 的置信度，将未知支持率 $p\in[0,1]$ 的估计误差控制在 $\pm 3\%$ 以内，即 $\Pr(\lvert\hat{p}-p\rvert\ge 0.03)\le 0.05$。仅用切比雪夫不等式，至少需要独立抽样多少名受访者？
3. **二项尾界的量级差距**　设 $X\sim\operatorname{Bin}(1000,1/2)$。分别用 Chebyshev 不等式与乘性 Chernoff 界（取 $\delta=0.2$，分别算出精确形式 $\bigl(e^{\delta}/(1+\delta)^{1+\delta}\bigr)^{\mu}$、简化形式 $\exp\bigl(-\frac{\delta^2\mu}{2+\delta}\bigr)$ 与 $\exp(-\delta^2\mu/3)$）给出 $\Pr(X\ge 600)$ 的上界，比较两种方法的量级差距。

## 参考解答

<details>
<summary>展开第 1 题解答</summary>

因为 $L\ge 0$ 且 $\mathbb{E}[L]=3$，Markov 不等式给出

$$
\Pr(L\ge 11)\le\frac{3}{11}\approx 0.2727.
$$

事件 $L\ge 11$ 蕴含 $\lvert L-3\rvert\ge 8$，Chebyshev 不等式给出

$$
\Pr(L\ge 11)\le\Pr(\lvert L-3\rvert\ge 8)\le\frac{4}{8^2}=\frac{1}{16}=0.0625.
$$

因为 $1/16 < 3/11$，本题中 Chebyshev 的上界更紧（紧了超过 $4$ 倍）。

</details>

<details>
<summary>展开第 2 题解答</summary>

设抽样 $n$ 名受访者，$\hat{p}=\frac{1}{n}\sum_{i=1}^n X_i$，其中 $X_i\sim\operatorname{Bernoulli}(p)$ 相互独立（两两独立即可）。对一切 $p\in[0,1]$ 有 $\operatorname{Var}(X_i)=p(1-p)\le 1/4$，因此 $\operatorname{Var}(\hat{p})\le\frac{1}{4n}$。由 Chebyshev 不等式，

$$
\Pr\bigl(\lvert\hat{p}-p\rvert\ge 0.03\bigr)\le\frac{1}{4n\cdot 0.03^2}=\frac{1}{0.0036n}.
$$

令 $\frac{1}{0.0036n}\le 0.05$，解得

$$
n\ge\frac{1}{0.0036\times 0.05}=\frac{50000}{9}\approx 5555.56.
$$

向上取整，至少需要独立抽样 $5556$ 名受访者。

</details>

<details>
<summary>展开第 3 题解答</summary>

这里 $\mu=\mathbb{E}[X]=500$，$\operatorname{Var}(X)=1000\cdot\frac{1}{2}\cdot\frac{1}{2}=250$，事件 $X\ge 600$ 对应偏离 $100$，即相对偏离 $\delta=100/500=0.2$。

- **Chebyshev 上界。** 事件 $X\ge 600$ 蕴含 $\lvert X-500\rvert\ge 100$，故 $\Pr(X\ge 600)\le\frac{250}{100^2}=\frac{1}{40}=0.025$。
- **乘性 Chernoff 上界。** 代入 $\mu=500,\ \delta=0.2$：
  1. 精确形式：$\bigl(\frac{e^{0.2}}{1.2^{1.2}}\bigr)^{500}\approx 8.33\times 10^{-5}$；
  2. $\exp\bigl(-\frac{\delta^2\mu}{2+\delta}\bigr)=\exp\bigl(-\frac{0.04\times 500}{2.2}\bigr)=e^{-100/11}\approx 1.13\times 10^{-4}$；
  3. 粗略简化形式：$\exp(-\delta^2\mu/3)=e^{-20/3}\approx 1.27\times 10^{-3}$。

即使只用乘性 Chernoff 界，其精确形式也比 Chebyshev 的 $0.025$ 紧了约 $300$ 倍（两个半数量级）；若进一步直接优化二项分布的精确指数矩 $\mathbb{E}[e^{sX}]=\bigl(\frac{1+e^s}{2}\bigr)^{1000}$（取 $e^s=600/400=3/2$），还能得到 $(5/4)^{1000}(2/3)^{600}\approx 1.80\times 10^{-9}$，比 Chebyshev 紧了超过七个数量级。

</details>

---

[← 上一讲：期望的应用、方差与标准差](23-variance-and-standard-deviation.md) · [返回目录](README.md) · [下一讲：随机游走与赌徒破产 →](25-random-walks-and-gamblers-ruin.md)
