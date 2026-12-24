---
title: "第 22 讲　期望与指示变量"
lecture: 22
part: "四、离散概率"
tags:
  - 离散数学
  - MIT-6042J
  - 离散概率
  - 概率论
  - 期望
aliases:
  - "期望与指示变量"
  - "L22"
  - "期望"
  - "指示变量"
  - "全期望"
  - "集卡问题"
  - "Coupon Collector"
---

# 第 22 讲　期望与指示变量

> 对应原课：[MIT OCW 视频](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-22-expectation-i/) · 官方教材：[第 18 章 期望](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap18/) · 前置：[第 12 讲](12-sums-and-closed-forms.md)、[第 13 讲](13-estimating-sums-and-asymptotics.md)、[第 21 讲](21-random-variables-and-distributions.md)

$n$ 个人把帽子抛向空中，再各自随机捡回一顶，假设所有 $n!$ 种分配方式等可能出现。平均会有多少人拿回自己的帽子？如果先求「恰有 $k$ 人拿回自己帽子」的完整概率分布，需要动用[第 17 讲](17-counting-rules-ii.md)的容斥原理与错排计数，再按定义把每个取值加权求和。但只要换个视角，答案其实对任意 $n\ge 1$ 恒等于 $1$，而且证明只有三行。这一工具就是**期望线性**与**指示变量**。

## 期望的定义与线性性质

设离散概率空间 $(\Omega,\Pr)$ 上的随机变量 $X:\Omega\to\mathbb{R}$ 满足绝对收敛条件 $\sum_{\omega\in\Omega}\lvert X(\omega)\rvert\Pr(\omega) < \infty$。$X$ 的**期望**（或均值）定义为按基本结果加权的平均：

$$
\mathbb{E}[X]=\sum_{\omega\in\Omega}X(\omega)\Pr(\omega).
$$

把所有满足 $X(\omega)=x$ 的基本结果合并到一起，即可得到按取值书写的等价定义：

$$
\mathbb{E}[X]=\sum_{x\in\operatorname{range}(X)}x\sum_{\omega:\,X(\omega)=x}\Pr(\omega)=\sum_{x}x\,\Pr(X=x).
$$

同样地，对任意函数 $g:\mathbb{R}\to\mathbb{R}$，只要 $\sum_x \lvert g(x)\rvert\Pr(X=x) < \infty$，就有

$$
\mathbb{E}[g(X)]=\sum_{\omega\in\Omega}g(X(\omega))\Pr(\omega)=\sum_{x}g(x)\Pr(X=x).
$$

计算 $\mathbb{E}[X^2]$、$\mathbb{E}[1/X]$ 或 $\mathbb{E}[e^{sX}]$ 时，无需先求出 $g(X)$ 的概率质量函数，直接沿用 $X$ 的分布加权即可。

按基本结果 $\omega\in\Omega$ 写出的定义有一个决定性优势：**期望线性**的证明只需要展开一次求和，完全不依赖随机变量之间的独立性。

**定理（期望的线性性质）。** 设 $X,Y$ 是同一概率空间上期望有限的随机变量，$a,b\in\mathbb{R}$ 为常数，则

$$
\mathbb{E}[aX+bY]=a\mathbb{E}[X]+b\mathbb{E}[Y].
$$

**证明。** 按基本结果直接展开并拆分求和（绝对收敛保证拆项合法）：

$$
\begin{aligned}
\mathbb{E}[aX+bY]
&=\sum_{\omega\in\Omega}\bigl(aX(\omega)+bY(\omega)\bigr)\Pr(\omega) \\
&=a\sum_{\omega\in\Omega}X(\omega)\Pr(\omega)+b\sum_{\omega\in\Omega}Y(\omega)\Pr(\omega) \\
&=a\mathbb{E}[X]+b\mathbb{E}[Y].
\end{aligned}
$$

对有限个期望有限的随机变量 $X_1,\ldots,X_n$，由数学归纳法立即得到 $\mathbb{E}\!\left[\sum_{i=1}^n X_i\right]=\sum_{i=1}^n \mathbb{E}[X_i]$。整个推导没有出现任何联合分布或独立性假设，无论 $X_1,\ldots,X_n$ 如何纠缠相关，和的期望永远等于期望的和。

与加法形成鲜明对照的是**乘积法则**：只有当 $X$ 与 $Y$ 相互独立（且各自期望有限）时，才一般地成立 $\mathbb{E}[XY]=\mathbb{E}[X]\mathbb{E}[Y]$。证明只需把联合概率拆成乘积：

$$
\mathbb{E}[XY]=\sum_{x,y}xy\,\Pr(X=x,Y=y)=\sum_{x,y}xy\,\Pr(X=x)\Pr(Y=y)=\left(\sum_x x\,\Pr(X=x)\right)\left(\sum_y y\,\Pr(Y=y)\right)=\mathbb{E}[X]\mathbb{E}[Y].
$$

一旦失去独立性，乘积法则就会失效。取一次公平抛硬币，$X\in\{0,1\}$ 等概率取值，并令 $Y=X$。此时 $XY=X^2=X$，因此 $\mathbb{E}[XY]=\mathbb{E}[X]=1/2$，而 $\mathbb{E}[X]\mathbb{E}[Y]=(1/2)(1/2)=1/4$，两者并不相等。牢记这一边界：**期望对加法无条件线性，对乘法需要独立性**。

## 指示变量法：把复杂计数拆成 0-1 之和

对任意事件 $E\subseteq\Omega$，定义它的**指示变量** $I_E:\Omega\to\{0,1\}$：

$$
I_E(\omega)=\begin{cases}
1, & \omega\in E, \\
0, & \omega\notin E.
\end{cases}
$$

指示变量的期望就是对应事件的概率：

$$
\mathbb{E}[I_E]=1\cdot\Pr(E)+0\cdot\Pr(\overline{E})=\Pr(E).
$$

若随机变量 $X$ 统计一族候选事件 $E_1,\ldots,E_m$ 中发生了多少个，就可以写成 $X=\sum_{j=1}^m I_{E_j}$。借助期望线性，

$$
\mathbb{E}[X]=\sum_{j=1}^m \mathbb{E}[I_{E_j}]=\sum_{j=1}^m \Pr(E_j).
$$

这一模板把「求复杂随机变量的整个分布」降维成了「只求单个候选事件的边缘概率」。

**回到开头的帽子错配问题。** 对 $n\ge 1$ 个人，令 $I_i$ 指示第 $i$ 个人拿回了自己的帽子，拿回自己帽子的总人数为 $X=\sum_{i=1}^n I_i$。固定第 $i$ 个人拿到自己帽子，其余 $n-1$ 顶帽子有 $(n-1)!$ 种分法，故 $\Pr(I_i=1)=\frac{(n-1)!}{n!}=\frac{1}{n}$。由期望线性，

$$
\mathbb{E}[X]=\sum_{i=1}^n \mathbb{E}[I_i]=\sum_{i=1}^n \frac{1}{n}=1.
$$

不同人拿回自己帽子的事件彼此相关（例如已有 $n-1$ 人拿回自己帽子时，最后一人必然也拿回自己的帽子），但这毫不影响期望的计算。

**例一：二项分布的期望。** 设 $X\sim\operatorname{Bin}(n,p)$ 表示 $n$ 次独立试验中成功的次数。令 $I_i$ 指示第 $i$ 次试验成功，则 $X=\sum_{i=1}^n I_i$ 且 $\mathbb{E}[I_i]=p$，立即得 $\mathbb{E}[X]=np$。直接计算 $\sum_{k=0}^n k\binom{n}{k}p^k(1-p)^{n-k}$ 需要组合恒等式，指示变量一行解决，而且即使各次试验不独立，只要每次成功率都是 $p$，平均成功次数依然是 $np$。

**例二：球入盒中的非空盒数。** 将 $m$ 个球各自独立且均匀地投入 $b$ 个盒子（$b\ge 1,\ m\ge 0$），求非空盒子数 $X$ 的期望。令 $I_j$ 指示第 $j$ 个盒子非空，则 $X=\sum_{j=1}^b I_j$。第 $j$ 个盒子保持为空，当且仅当全部 $m$ 个球都避开它，概率为 $(1-1/b)^m$。因此 $\Pr(I_j=1)=1-(1-1/b)^m$，故

$$
\mathbb{E}[X]=b\left(1-\left(1-\frac{1}{b}\right)^m\right).
$$

取 $b=m=3$ 代入检验：$\mathbb{E}[X]=3\bigl(1-(2/3)^3\bigr)=3\cdot\frac{19}{27}=\frac{19}{9}\approx 2.111$。各盒是否非空显然相关（总球数固定为 $m$），推导全程只用了边缘概率与期望线性。

## 完整例题一　随机排列中的逆序对数

将 $1,2,\ldots,n$ 等概率随机排列（$n\ge 2$）。若两个数 $i < j$ 在排列中满足 $j$ 出现在 $i$ 之前，称 $(j,i)$ 为一个**逆序对**。求逆序对总数 $X$ 的期望。

对每一对满足 $1\le i < j\le n$ 的无序下标对，定义指示变量

$$
I_{ij}=\begin{cases}
1, & \text{排列中 } j \text{ 出现在 } i \text{ 之前}, \\
0, & \text{排列中 } i \text{ 出现在 } j \text{ 之前}.
\end{cases}
$$

于是逆序对总数 $X=\sum_{1\le i < j\le n} I_{ij}$。

**计算单个边缘概率。** 固定任意一对 $i < j$。把任意排列中 $i$ 与 $j$ 的位置互换，就建立了「$j$ 在 $i$ 之前」的排列与「$i$ 在 $j$ 之前」的排列之间的一一对应。因为所有 $n!$ 种排列等可能，两种情况各占一半，所以 $\Pr(I_{ij}=1)=1/2$。

**线性求和。** 满足 $1\le i < j\le n$ 的数对共有 $\binom{n}{2}=\frac{n(n-1)}{2}$ 对，由期望线性得

$$
\mathbb{E}[X]=\sum_{1\le i < j\le n}\mathbb{E}[I_{ij}]=\frac{1}{2}\binom{n}{2}=\frac{n(n-1)}{4}.
$$

这一结果直接给出了**插入排序的平均交换次数**：每当插入排序将当前元素向左移动时，每跨越一个比它大的前序元素就消除恰好一个逆序对，因此整个算法执行的相邻交换总次数精确等于初始排列的逆序对数。随机输入下，插入排序平均需要 $\frac{n(n-1)}{4}=\Theta(n^2)$ 次交换。

注意这些指示变量并不相互独立：例如 $I_{23}=1$（$3$ 在 $2$ 之前）与 $I_{12}=1$（$2$ 在 $1$ 之前）同时发生时，必然迫使 $I_{13}=1$（$3$ 在 $1$ 之前）。这种依赖对均值毫无影响，但会在[第 23 讲](23-variance-and-standard-deviation.md)计算方差时通过协方差显现出来。

## 条件期望与全期望公式

除了把随机变量拆成指示变量之和，另一条化繁为简的主线是**按第一步结果分情况讨论**。

设事件 $A$ 满足 $\Pr(A)>0$，在已知 $A$ 发生的条件下，$X$ 的**条件期望**定义为按条件分布加权的平均：

$$
\mathbb{E}[X\mid A]=\sum_{x}x\,\Pr(X=x\mid A).
$$

条件期望与普通期望具有完全相同的线性性质：$\mathbb{E}[aX+bY\mid A]=a\mathbb{E}[X\mid A]+b\mathbb{E}[Y\mid A]$。

**定理（全期望公式）。** 设事件 $H_1,H_2,\ldots$ 构成样本空间 $\Omega$ 的一个划分（两两互斥且并集为 $\Omega$），每个 $\Pr(H_i)>0$，且 $\mathbb{E}[\lvert X\rvert] < \infty$，则

$$
\mathbb{E}[X]=\sum_{i}\Pr(H_i)\,\mathbb{E}[X\mid H_i].
$$

**证明。** 由全概率公式 $\Pr(X=x)=\sum_i \Pr(H_i)\Pr(X=x\mid H_i)$，代入期望定义并交换绝对收敛的双重求和顺序：

$$
\mathbb{E}[X]=\sum_{x}x\sum_{i}\Pr(H_i)\Pr(X=x\mid H_i)=\sum_{i}\Pr(H_i)\sum_{x}x\,\Pr(X=x\mid H_i)=\sum_{i}\Pr(H_i)\,\mathbb{E}[X\mid H_i].
$$

**例一：几何分布的期望。** 设 $G\sim\operatorname{Geom}(p)$（$0 < p\le 1$）表示每次独立成功率为 $p$ 的重复试验中首次成功的序号。按第一次试验成功（$S$）或失败（$F$）划分样本空间：

- 若首次成功（概率 $p$），共需 $1$ 次试验，即 $\mathbb{E}[G\mid S]=1$；
- 若首次失败（概率 $1-p$），已经消耗了 $1$ 次试验，而后续试验相互独立且与初始状态完全同分布，故 $\mathbb{E}[G\mid F]=1+\mathbb{E}[G]$。

在使用全期望公式消元之前，必须先确认 $\mathbb{E}[G] < \infty$，否则方程 $\infty=1+(1-p)\infty$ 无法两边相减。当 $p=1$ 时 $G\equiv 1$ 平凡成立；当 $0 < p < 1$ 时，定义级数 $\sum_{k=1}^{\infty}k(1-p)^{k-1}p$ 的相邻项比值 $\frac{k+1}{k}(1-p)\to 1-p < 1$，由比值判别法可知其收敛（用[第 12 讲](12-sums-and-closed-forms.md)的等比级数求导也可直接算出该级数等于 $1/p$）。有限性确认后，第一步条件化的方程立即生效：

$$
\mathbb{E}[G]=p\cdot 1+(1-p)\bigl(1+\mathbb{E}[G]\bigr)=1+(1-p)\mathbb{E}[G]\implies p\,\mathbb{E}[G]=1\implies \mathbb{E}[G]=\frac{1}{p}.
$$

**例二：等待连续两次正面（`HH`）的期望抛掷次数。** 独立抛掷公平硬币，令 $T$ 为首次连续出现两次正面（`HH`）所需的总抛掷次数，记 $E=\mathbb{E}[T]$。

先验证 $E < \infty$：将抛掷序列按每 $2$ 次切分成互不重叠的区块，每个区块独立地以 $1/4$ 的概率恰好为 `HH`。因此 $T$ 至多不超过首次出现 `HH` 区块所需区块数的 $2$ 倍，即 $E\le 2\cdot\frac{1}{1/4}=8 < \infty$。

再按开头的抛掷模式把样本空间划分为三个两两互斥的事件：`T`（概率 $1/2$）、`HT`（概率 $1/4$）和 `HH`（概率 $1/4$）。

- 开头为 `T`：消耗 $1$ 次抛掷，对凑出 `HH` 毫无帮助，相当于从头再来，故 $\mathbb{E}[T\mid\mathrm{T}]=1+E$；
- 开头为 `HT`：消耗 $2$ 次抛掷，末尾的 `T` 同样打断了连续正面，只能从头再来，故 $\mathbb{E}[T\mid\mathrm{HT}]=2+E$；
- 开头为 `HH`：恰好 $2$ 次抛掷即告完成，故 $\mathbb{E}[T\mid\mathrm{HH}]=2$。

由全期望公式列出方程：

$$
E=\frac{1}{2}(1+E)+\frac{1}{4}(2+E)+\frac{1}{4}(2)=\frac{3}{2}+\frac{3}{4}E.
$$

移项解得 $\frac{1}{4}E=\frac{3}{2}$，即 $E=6$。值得注意的是，如果把目标换成同样长度为 $2$ 的模式 `HT`（任意连续两次中 `HH` 与 `HT` 的出现概率同为 $1/4$），期望抛掷次数却只需要 $4$ 次。两者为何相差整整 $2$ 次，留作本讲第 2 题深入剖析。

## 完整例题二　集卡问题（Coupon Collector Problem）

某种商品的每个包装盒内都独立且等概率地附赠 $n$ 种不同卡片之一（$n\ge 1$）。为了集齐全部 $n$ 种卡片，平均需要购买多少盒商品？

设 $T$ 为集齐全部 $n$ 种卡片所需的总盒数。直接分析 $T$ 的分布非常繁琐，但按「进度阶段」拆解后结构立刻清晰：令 $T_k$（$k=1,2,\ldots,n$）表示在已经拥有 $k-1$ 种不同卡片的前提下，为了抽到第 $k$ 种新卡片而**额外**购买的盒数。于是总盒数恰好是各阶段等待时间之和：

$$
T=T_1+T_2+\cdots+T_n.
$$

**识别每个阶段的分布。**

- 第 $1$ 阶段：手里还没有卡片，第一盒必然是新卡片，故 $T_1=1$（即 $\operatorname{Geom}(1)$）。
- 第 $k$ 阶段：手里已有 $k-1$ 种不同卡片，尚未见过的卡片还有 $n-k+1$ 种。此后每一盒都独立地以概率 $p_k=\frac{n-k+1}{n}$ 抽到新卡片，因此 $T_k\sim\operatorname{Geom}\!\left(\frac{n-k+1}{n}\right)$，其期望为 $\mathbb{E}[T_k]=\frac{1}{p_k}=\frac{n}{n-k+1}$。

**用期望线性汇总。** 令 $j=n-k+1$ 倒序重排求和指标，得到

$$
\mathbb{E}[T]=\sum_{k=1}^n \mathbb{E}[T_k]=\sum_{k=1}^n \frac{n}{n-k+1}=n\sum_{j=1}^n \frac{1}{j}=nH_n,
$$

其中 $H_n=\sum_{j=1}^n\frac{1}{j}$ 是第 $n$ 个调和数。由[第 13 讲](13-estimating-sums-and-asymptotics.md)的调和数渐近估计 $H_n=\ln n+\gamma+O(1/n)$（欧拉常数 $\gamma\approx 0.5772$），可得

$$
\mathbb{E}[T]=n\ln n+\gamma n+O(1)\sim n\ln n.
$$

下表对比了几个典型规模的精确期望与渐近近似：

| 卡片种类 $n$ | 精确期望 $nH_n$ | 近似值 | 主项 $n\ln n$ | $n(\ln n+\gamma)$ |
| --- | --- | --- | --- | --- |
| $5$ | $137/12$ | $11.42$ | $8.05$ | $10.93$ |
| $10$ | $7381/252$ | $29.29$ | $23.03$ | $28.80$ |
| $52$ | $52H_{52}$ | $235.98$ | $205.46$ | $235.48$ |

分解式 $T=T_1+\cdots+T_n$ 也揭示了集卡过程「前快后慢」的本质：集齐前一半卡片（$k\le n/2$）时每步成功率都至少为 $1/2$，平均仅需约 $n\ln 2\approx 0.693n$ 盒；而仅等待最后一张缺失的卡片（$k=n$）时，单这一阶段的期望成本就高达 $n$ 盒。

> [!IMPORTANT]
> **本讲核心与高频避坑：** 期望线性性 $\mathbb{E}[\sum a_i X_i]=\sum a_i\mathbb{E}[X_i]$ **完全不要求随机变量独立**，配合指示变量可绕开复杂分布直取均值（如帽子问题、逆序对、集卡问题）。相反，乘积法则 $\mathbb{E}[XY]=\mathbb{E}[X]\mathbb{E}[Y]$ 依赖独立性，绝不可盲用。

## 本讲练习

1. **帽子错配与局部子集**　五张写有不同姓名的卡片等概率随机发给五个人，每人一张，求拿到自己卡片的人数期望。更一般地，若有 $n$ 个人随机分配 $n$ 张卡片，只统计前 $k$ 个人（$1\le k\le n$）中拿到自己卡片的人数 $Y$，求 $\mathbb{E}[Y]$。
2. **等待 `HT` 的期望抛掷次数**　不断独立抛掷公平硬币，求首次连续出现「正反」（`HT`）所需的期望抛掷次数。结合条件期望方程，解释为何等待 `HT` 只要 $4$ 次，而等待 `HH` 需要 $6$ 次。
3. **集卡问题的中途目标**　共有 $n$ 种不同的卡片，每次独立等概率抽到其中一种。求集齐至少 $k$ 种不同卡片（$1\le k\le n$）所需的期望抽取次数。当 $n=10,\ k=5$ 时，算出精确分数与小数近似。

## 参考解答

<details>
<summary>展开第 1 题解答</summary>

令 $I_i$ 指示第 $i$ 人拿到自己的卡片。五人情形下，每人收到自己卡片的边缘概率均为 $\frac{4!}{5!}=\frac{1}{5}$，由期望线性得 $\mathbb{E}\!\left[\sum_{i=1}^5 I_i\right]=5\cdot\frac{1}{5}=1$。一般情形下，$Y=\sum_{i=1}^k I_i$，每个 $\mathbb{E}[I_i]=\frac{1}{n}$，故 $\mathbb{E}[Y]=\frac{k}{n}$。尽管不同人拿到自己卡片的事件彼此相关，期望线性仍直接适用。

</details>

<details>
<summary>展开第 2 题解答</summary>

记 $T$ 为首次出现 `HT` 的抛掷次数，$E=\mathbb{E}[T]$。与 `HH` 同理，每 $2$ 次抛掷构成一个独立区块，出现 `HT` 的概率为 $1/4$，故 $E\le 8 < \infty$。另记 $E_{\mathrm{H}}=\mathbb{E}[T_{\text{剩余}}\mid\text{刚抛出 }\mathrm{H}]$ 表示在已经有一个 `H` 的状态下，还需额外抛掷多少次才能完成 `HT`。

- 从头开始时，首次抛出 `T`（概率 $1/2$）回到起点，抛出 `H`（概率 $1/2$）进入已有 `H` 的状态，故 $E=\frac{1}{2}(1+E)+\frac{1}{2}(1+E_{\mathrm{H}})$，化简得 $E=2+E_{\mathrm{H}}$。
- 已有 `H` 时，下一次抛出 `T`（概率 $1/2$）立即以 $1$ 步完成；抛出 `H`（概率 $1/2$）虽未完成，但**刚刚抛出的 `H` 可以继续充当新前缀**，状态保持在「已有 `H`」而非退回起点，故 $E_{\mathrm{H}}=\frac{1}{2}\cdot 1+\frac{1}{2}(1+E_{\mathrm{H}})$，解得 $E_{\mathrm{H}}=2$。

代入得 $E=2+2=4$（也可理解为：先等第一个 `H` 需 $\operatorname{Geom}(1/2)$ 平均 $2$ 次，随后只要等第一个 `T` 就必然在最后两步形成 `HT`，又需 $\operatorname{Geom}(1/2)$ 平均 $2$ 次，合计 $4$ 次）。对比 `HH`：等待 `HH` 时，在已有 `H` 后若抛出 `T`，前缀彻底清零并浪费两步；而等待 `HT` 时，在已有 `H` 后若抛出 `H`，前缀毫发无损，重启损失更小，因而平均少用 $2$ 次抛掷。

</details>

<details>
<summary>展开第 3 题解答</summary>

沿用集卡问题的阶段分解，集齐前 $k$ 种不同卡片所需的总次数为 $T^{(k)}=T_1+T_2+\cdots+T_k$，其中 $T_j\sim\operatorname{Geom}\!\left(\frac{n-j+1}{n}\right)$。由期望线性得

$$
\mathbb{E}[T^{(k)}]=\sum_{j=1}^k \frac{n}{n-j+1}=n\left(\frac{1}{n}+\frac{1}{n-1}+\cdots+\frac{1}{n-k+1}\right)=n(H_n-H_{n-k}),
$$

其中约定 $H_0=0$。当 $n=10,\ k=5$ 时，

$$
\mathbb{E}[T^{(5)}]=10\left(\frac{1}{10}+\frac{1}{9}+\frac{1}{8}+\frac{1}{7}+\frac{1}{6}\right)=1+\frac{10}{9}+\frac{5}{4}+\frac{10}{7}+\frac{5}{3}=\frac{1627}{252}\approx 6.4563.
$$

集齐前一半卡片（$5$ 种）平均不到 $6.5$ 次，而集齐全部 $10$ 种需要 $29.29$ 次，再次印证了后半程的等待成本远高于前半程。

</details>

---

[← 上一讲：随机变量与分布](21-random-variables-and-distributions.md) · [返回目录](README.md) · [下一讲：期望的应用、方差与标准差 →](23-variance-and-standard-deviation.md)
