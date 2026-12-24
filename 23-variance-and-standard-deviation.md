---
title: "第 23 讲　期望的应用、方差与标准差"
lecture: 23
part: "四、离散概率"
tags:
  - 离散数学
  - MIT-6042J
  - 离散概率
  - 概率论
  - 方差
aliases:
  - "期望的应用、方差与标准差"
  - "L23"
  - "方差"
  - "标准差"
  - "协方差"
  - "帽子问题"
---

# 第 23 讲　期望的应用、方差与标准差

> 对应原课：[MIT OCW 视频](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-23-expectation-ii/) · 官方教材：[第 18 章 期望](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap18/) · 前置：[第 20 讲](20-independence.md)、[第 21 讲](21-random-variables-and-distributions.md)、[第 22 讲](22-expectation-and-indicators.md)

两套服务器计费方案有着完全相同的平均开销：方案甲每次恒定花费 $2$ 元，方案乙以各占一半的概率花费 $0$ 元或 $4$ 元。只看期望，两者都是 $2$ 元，完全分辨不出风险的差异。另一方面，即便只关心平均值本身，把「先算期望」和「做非线性运算」随手调换顺序——例如误以为 $\mathbb{E}[1/X]=1/\mathbb{E}[X]$——也会得出系统性错误。为了补齐期望的这两块盲区，需要两件工具：用**尾概率**稳健地计算非负整数期望，以及用**方差、标准差与协方差**刻画波动与相关性。

## 尾概率求期望与期望的常见陷阱

对取值在非负整数 $\{0,1,2,\ldots\}$ 上的随机变量，经常更容易写出「超过某阈值」的尾概率 $\Pr(X>k)$，而不是逐点写出 $\Pr(X=k)$。下面这条恒等式直接把尾概率之和转化为期望。

**定理（尾概率期望公式）。** 若随机变量 $X$ 只取非负整数值 $\{0,1,2,\ldots\}$，则

$$
\mathbb{E}[X]=\sum_{k=0}^{\infty}\Pr(X>k)=\sum_{m=1}^{\infty}\Pr(X\ge m),
$$

当级数发散时两侧同为 $+\infty$。

**证明。** 对任意非负整数 $m$，恰有 $k=0,1,\ldots,m-1$ 这 $m$ 个下标满足 $m>k$，因此对每个基本结果 $\omega$ 恒有 $X(\omega)=\sum_{k=0}^{\infty}\mathbf{1}_{\{X>k\}}(\omega)$。将期望按取值展开成非负项的双重求和（非负项级数可无条件交换求和次序，且无需预先假设期望有限）：

$$
\mathbb{E}[X]
=\sum_{m=1}^{\infty}m\,\Pr(X=m)
=\sum_{m=1}^{\infty}\sum_{k=0}^{m-1}\Pr(X=m)
=\sum_{k=0}^{\infty}\sum_{m=k+1}^{\infty}\Pr(X=m)
=\sum_{k=0}^{\infty}\Pr(X>k).
$$

**立即应用：几何分布与平均故障时间。** 设 $G\sim\operatorname{Geom}(p)$（$0 < p\le 1$）是每次独立成功率为 $p$ 的试验中首次成功的序号。事件 $\{G>k\}$ 等价于前 $k$ 次试验全部失败，因此 $\Pr(G>k)=(1-p)^k$。代入尾概率公式，无需级数求导，也无需先验地验证有限性，一行即得

$$
\mathbb{E}[G]=\sum_{k=0}^{\infty}(1-p)^k=\frac{1}{1-(1-p)}=\frac{1}{p}.
$$

在可靠性分析中，若一台设备每小时独立地以概率 $p$ 发生故障，则**平均无故障时间（MTTF）**为 $1/p$ 小时。例如 $p=1/5$ 时，首次故障平均发生在第 $5$ 小时，故障前平均正常运行 $4$ 小时。

**期望的非线性陷阱。** 期望对线性组合保持不变，但对一般函数 $g$，通常 $\mathbb{E}[g(X)]\ne g(\mathbb{E}[X])$，对商也通常 $\mathbb{E}[X/Y]\ne \mathbb{E}[X]/\mathbb{E}[Y]$。

取一个最简例子：设传输速率 $X$（单位：MB/s）等概率取 $1$ 或 $3$，需要传送一份大小为 $1\text{ MB}$ 的文件。平均传输速率是 $\mathbb{E}[X]=\frac{1+3}{2}=2\text{ MB/s}$，但传输时间 $1/X$ 的期望并不是 $1/2\text{ s}$，而是

$$
\mathbb{E}\!\left[\frac{1}{X}\right]=\frac{1}{2}\cdot\frac{1}{1}+\frac{1}{2}\cdot\frac{1}{3}=\frac{2}{3}\text{ s}>\frac{1}{2}\text{ s}.
$$

对应的有效吞吐率是调和平均 $\frac{1}{\mathbb{E}[1/X]}=\frac{3}{2}\text{ MB/s}$，严格低于算术平均 $2\text{ MB/s}$。这并非巧合。对任意取值严格为正、期望 $\mu=\mathbb{E}[X]$ 有限的随机变量 $X$，若 $\mathbb{E}[1/X]=\infty$ 则 $\mathbb{E}[1/X]>1/\mu$ 平凡成立；若 $\mathbb{E}[1/X] < \infty$，对恒等式

$$
\frac{1}{X}-\frac{1}{\mu}+\frac{X-\mu}{\mu^2}=\frac{(X-\mu)^2}{\mu^2 X}\ge 0
$$

两侧同时取期望（中间一项的期望 $\mathbb{E}[X-\mu]/\mu^2=0$），即得

$$
\mathbb{E}\!\left[\frac{1}{X}\right]-\frac{1}{\mathbb{E}[X]}=\mathbb{E}\!\left[\frac{(X-\mu)^2}{\mu^2 X}\right]\ge 0.
$$

只要 $X$ 不是常数，右侧严格大于零：速率波动本身就会拉长平均耗时。

## 方差、标准差与协方差

为了衡量随机变量围绕均值 $\mu=\mathbb{E}[X]$ 的离散程度，不能直接取 $\mathbb{E}[X-\mu]$，因为正负偏差相消恒得 $0$。最自然且代数性质最好的度量是对偏差取平方再求平均。

设 $X$ 满足二阶矩有限（$\mathbb{E}[X^2] < \infty$），记 $\mu=\mathbb{E}[X]$。定义 $X$ 的**方差**与**标准差**为

$$
\operatorname{Var}(X)=\mathbb{E}\bigl[(X-\mu)^2\bigr], \qquad \sigma_X=\sqrt{\operatorname{Var}(X)}.
$$

方差具有平方量纲，开根号后的标准差 $\sigma_X$ 恢复到与 $X$ 相同的量纲。回到开头两套计费方案：方案甲恒为 $2$，故 $\operatorname{Var}(X_{\text{甲}})=0$；方案乙等概率取 $0$ 或 $4$，故 $\operatorname{Var}(X_{\text{乙}})=\frac{1}{2}(0-2)^2+\frac{1}{2}(4-2)^2=4$，标准差为 $2$ 元。

实际计算方差时，以下两条性质最为常用。

**展开公式。** 利用期望线性展开平方，得

$$
\operatorname{Var}(X)=\mathbb{E}[X^2-2\mu X+\mu^2]=\mathbb{E}[X^2]-2\mu\mathbb{E}[X]+\mu^2=\mathbb{E}[X^2]-\bigl(\mathbb{E}[X]\bigr)^2.
$$

**仿射变换。** 对任意常数 $a,b\in\mathbb{R}$，平移 $b$ 不改变偏差，缩放 $a$ 使平方偏差放大 $a^2$ 倍：

$$
\operatorname{Var}(aX+b)=\mathbb{E}\bigl[\bigl((aX+b)-(a\mu+b)\bigr)^2\bigr]=\mathbb{E}\bigl[a^2(X-\mu)^2\bigr]=a^2\operatorname{Var}(X).
$$

相应地，$\sigma_{aX+b}=\lvert a\rvert\sigma_X$。注意与期望不同，方差对常数乘法是二次的而非线性的，且两个随机变量之和的方差也不再无条件等于方差之和。

设 $X,Y$ 二阶矩有限，均值分别为 $\mu_X,\mu_Y$。定义它们的**协方差**为

$$
\operatorname{Cov}(X,Y)=\mathbb{E}\bigl[(X-\mu_X)(Y-\mu_Y)\bigr]=\mathbb{E}[XY]-\mathbb{E}[X]\mathbb{E}[Y].
$$

当 $X$ 与 $Y$ 倾向于同时高于均值或同时低于均值时，$(X-\mu_X)(Y-\mu_Y)$ 多为正，协方差为正；若此消彼长，协方差为负；特殊地，$\operatorname{Cov}(X,X)=\operatorname{Var}(X)$。

**定理（随机变量之和的方差公式）。** 若 $X_1,\ldots,X_n$ 二阶矩有限，则

$$
\operatorname{Var}\!\left(\sum_{i=1}^n X_i\right)=\sum_{i=1}^n \operatorname{Var}(X_i)+2\sum_{1\le i < j\le n}\operatorname{Cov}(X_i,X_j).
$$

**证明。** 令去中心化变量 $Z_i=X_i-\mathbb{E}[X_i]$，则 $\sum_{i=1}^n X_i-\mathbb{E}\!\left[\sum_{i=1}^n X_i\right]=\sum_{i=1}^n Z_i$。展开平方并应用期望线性：

$$
\operatorname{Var}\!\left(\sum_{i=1}^n X_i\right)=\mathbb{E}\!\left[\left(\sum_{i=1}^n Z_i\right)^2\right]=\sum_{i=1}^n \mathbb{E}[Z_i^2]+2\sum_{1\le i < j\le n}\mathbb{E}[Z_i Z_j]=\sum_{i=1}^n \operatorname{Var}(X_i)+2\sum_{1\le i < j\le n}\operatorname{Cov}(X_i,X_j).
$$

**推论（两两独立时的方差可加性）。** 若 $X_1,\ldots,X_n$ **两两独立**（无需更强的相互独立）且二阶矩有限，则对任意 $i < j$ 均有 $\mathbb{E}[X_i X_j]=\mathbb{E}[X_i]\mathbb{E}[X_j]$，故 $\operatorname{Cov}(X_i,X_j)=0$，从而

$$
\operatorname{Var}\!\left(\sum_{i=1}^n X_i\right)=\sum_{i=1}^n \operatorname{Var}(X_i).
$$

请注意逻辑方向：独立能推出协方差为零，但**协方差为零不能反推出独立**（见本讲第 2 题）。

## 常见分布的期望与方差

运用上述工具，可以逐一导出离散概率中最核心的四种分布的方差。

**伯努利分布 $\operatorname{Bernoulli}(p)$。** $I\in\{0,1\}$ 满足 $I^2=I$，因此 $\mathbb{E}[I^2]=\mathbb{E}[I]=p$，故

$$
\operatorname{Var}(I)=p-p^2=p(1-p).
$$

当 $p=1/2$ 时方差取最大值 $1/4$；当 $p$ 趋近 $0$ 或 $1$ 时结果几乎确定，方差趋近 $0$。

**二项分布 $\operatorname{Bin}(n,p)$。** 写成 $n$ 个相互独立（从而两两独立）的 $\operatorname{Bernoulli}(p)$ 变量之和 $X=\sum_{i=1}^n I_i$，由方差可加性立即得到

$$
\operatorname{Var}(X)=\sum_{i=1}^n \operatorname{Var}(I_i)=np(1-p), \qquad \sigma_X=\sqrt{np(1-p)}.
$$

随着试验次数 $n$ 增长，均值按 $n$ 线性增长，标准差只按 $\sqrt{n}$ 增长，相对波动 $\sigma_X/\mathbb{E}[X]=\Theta(1/\sqrt{n})$ 逐渐收窄。

**离散均匀分布 $\{1,2,\ldots,m\}$。** 均值 $\mathbb{E}[U]=\frac{m+1}{2}$，二阶矩 $\mathbb{E}[U^2]=\frac{1}{m}\sum_{k=1}^m k^2=\frac{(m+1)(2m+1)}{6}$，于是

$$
\operatorname{Var}(U)=\frac{(m+1)(2m+1)}{6}-\frac{(m+1)^2}{4}=\frac{(m+1)\bigl(2(2m+1)-3(m+1)\bigr)}{12}=\frac{m^2-1}{12}.
$$

例如掷一颗均匀六面骰子（$m=6$），均值为 $7/2$，方差为 $35/12\approx 2.917$。

**几何分布 $\operatorname{Geom}(p)$（$0 < p\le 1$）。** 用第一步条件化求二阶矩 $\mathbb{E}[G^2]$。当 $p=1$ 时 $G\equiv 1$，方差为 $0$。当 $0 < p < 1$ 时，级数 $\sum_{k=1}^{\infty}k^2(1-p)^{k-1}p$ 的相邻项比值趋于 $1-p < 1$，故 $\mathbb{E}[G^2] < \infty$。按第一次试验成功（$S$，概率 $p$）或失败（$F$，概率 $1-p$）划分：

- 若首次成功，$G^2=1$；
- 若首次失败，$G=1+G'$，其中剩余试验次数 $G'\sim\operatorname{Geom}(p)$，故 $\mathbb{E}[G^2\mid F]=\mathbb{E}[(1+G')^2]=1+2\mathbb{E}[G]+\mathbb{E}[G^2]$。

由全期望公式与 $\mathbb{E}[G]=1/p$，得

$$
\mathbb{E}[G^2]=p\cdot 1+(1-p)\left(1+\frac{2}{p}+\mathbb{E}[G^2]\right)=1+\frac{2(1-p)}{p}+(1-p)\mathbb{E}[G^2].
$$

移项化简得 $p\,\mathbb{E}[G^2]=\frac{2-p}{p}$，即 $\mathbb{E}[G^2]=\frac{2-p}{p^2}$，从而

$$
\operatorname{Var}(G)=\frac{2-p}{p^2}-\left(\frac{1}{p}\right)^2=\frac{1-p}{p^2}.
$$

当 $p=1/5$ 时，$\mathbb{E}[G]=5$，$\operatorname{Var}(G)=\frac{4/5}{1/25}=20$，标准差为 $\sqrt{20}\approx 4.47$，几乎与均值相当。

| 分布 | 参数范围 | 期望 $\mathbb{E}[X]$ | 方差 $\operatorname{Var}(X)$ |
| --- | --- | --- | --- |
| $\operatorname{Bernoulli}(p)$ | $0\le p\le 1$ | $p$ | $p(1-p)$ |
| $\operatorname{Bin}(n,p)$ | $n\ge 1,\ 0\le p\le 1$ | $np$ | $np(1-p)$ |
| 离散均匀 $\{1,\ldots,m\}$ | $m\ge 1$ | $(m+1)/2$ | $(m^2-1)/12$ |
| $\operatorname{Geom}(p)$ | $0 < p\le 1$ | $1/p$ | $(1-p)/p^2$ |

## 完整例题一　成本同步涨跌时相关性如何放大方差

设系统连续执行两次任务，各自成本记为 $X$ 与 $Y$。从单次来看，两者的边缘分布完全一致：各以 $1/2$ 的概率取 $0$ 或 $4$，因此 $\mathbb{E}[X]=\mathbb{E}[Y]=2$，$\operatorname{Var}(X)=\operatorname{Var}(Y)=4$。无论两次成本如何关联，总成本 $S=X+Y$ 的均值始终是 $\mathbb{E}[S]=4$，但总方差随关联方式剧烈变化。

**情形一：两次成本独立。** 协方差 $\operatorname{Cov}(X,Y)=0$，因此

$$
\operatorname{Var}(S)=\operatorname{Var}(X)+\operatorname{Var}(Y)=4+4=8, \qquad \sigma_S=2\sqrt{2}\approx 2.83.
$$

**情形二：共用同一个开关（完全正相关）。** 开关关闭时两次成本均为 $0$，开启时均为 $4$，即 $X=Y$。总成本 $S=2X$ 等概率取 $0$ 或 $8$。直接按定义计算：

$$
\operatorname{Var}(S)=\frac{1}{2}(0-4)^2+\frac{1}{2}(8-4)^2=16, \qquad \sigma_S=4.
$$

用协方差公式核查：因为 $X=Y$，有 $\operatorname{Cov}(X,Y)=\operatorname{Var}(X)=4$，所以 $\operatorname{Var}(S)=4+4+2\cdot 4=16$。边缘分布丝毫未变，完全同步却让总方差翻了一倍。

**情形三：互补对冲（完全负相关）。** 若由同一个开关决定把高成本分摊到哪一次，即 $Y=4-X$，则 $\operatorname{Cov}(X,Y)=\operatorname{Cov}(X,4-X)=-\operatorname{Var}(X)=-4$，于是 $\operatorname{Var}(S)=4+4+2(-4)=0$，总成本恒定为 $4$。

在评估由多项随机代价组成的系统或算法时，仅靠单次边缘分布只能确定总均值；要评估波动风险，必须查清各项之间是独立、同向联动还是负向对冲。

## 完整例题二　帽子错配问题的方差为何恒为 1

回到[第 22 讲](22-expectation-and-indicators.md)的帽子错配问题：$n\ge 2$ 个人将帽子随机重排，令 $X=\sum_{i=1}^n I_i$ 为拿回自己帽子的人数，其中 $I_i$ 指示第 $i$ 人拿回自己的帽子。[第 22 讲](22-expectation-and-indicators.md)已经证明对任意 $n\ge 1$ 都有 $\mathbb{E}[X]=1$。下面计算 $\operatorname{Var}(X)$。

**单个指示变量的方差。** 每个 $I_i\sim\operatorname{Bernoulli}(1/n)$，因此

$$
\operatorname{Var}(I_i)=\frac{1}{n}\left(1-\frac{1}{n}\right)=\frac{n-1}{n^2}.
$$

**不同人之间的协方差。** 任取两个不同的人 $i\ne j$。乘积 $I_i I_j=1$ 当且仅当第 $i$ 人与第 $j$ 人同时拿回自己的帽子。固定这两个人的帽子后，其余 $n-2$ 顶帽子有 $(n-2)!$ 种分法，故

$$
\mathbb{E}[I_i I_j]=\Pr(I_i=1,I_j=1)=\frac{(n-2)!}{n!}=\frac{1}{n(n-1)}.
$$

由此算得两两协方差：

$$
\operatorname{Cov}(I_i,I_j)=\mathbb{E}[I_i I_j]-\mathbb{E}[I_i]\mathbb{E}[I_j]=\frac{1}{n(n-1)}-\frac{1}{n^2}=\frac{n-(n-1)}{n^2(n-1)}=\frac{1}{n^2(n-1)}>0.
$$

协方差为正符合直觉：已知第 $i$ 人拿回了自己的帽子后，干扰第 $j$ 人的错误帽子少了一顶，第 $j$ 人拿回自己帽子的概率从 $\frac{1}{n}$ 微升至 $\frac{1}{n-1}$。

**汇总总方差。** 公式中有 $n$ 个单变量方差项，以及 $\binom{n}{2}=\frac{n(n-1)}{2}$ 个无序对（乘以系数 $2$ 后共 $n(n-1)$ 项协方差）：

$$
\operatorname{Var}(X)=\sum_{i=1}^n \operatorname{Var}(I_i)+2\sum_{1\le i < j\le n}\operatorname{Cov}(I_i,I_j)=n\cdot\frac{n-1}{n^2}+n(n-1)\cdot\frac{1}{n^2(n-1)}=\left(1-\frac{1}{n}\right)+\frac{1}{n}=1.
$$

分子分母里的 $n$ 再次彻底消去：只要 $n\ge 2$，无论人数是 $2$ 人还是 $10000$ 人，拿回自己帽子的人数不仅均值恒为 $1$，方差也恒为 $1$（仅在 $n=1$ 时 $X\equiv 1$，方差为 $0$）。取 $n=2$ 迅速验算：两人换帽要么全中（$X=2$）要么全错（$X=0$），各占 $1/2$，均值 $1$，方差 $\frac{1}{2}(0-1)^2+\frac{1}{2}(2-1)^2=1$，完全吻合。

> [!WARNING]
> **本讲核心与高频避坑：** 均值只看中心，方差才刻画波动；且一般情况下 $\mathbb{E}[g(X)]\ne g(\mathbb{E}[X])$（例如 $\mathbb{E}[1/X]\ne 1/\mathbb{E}[X]$）。算随机变量之和的方差时，**两两独立**即可令协方差全为零并直接相加；一旦存在正/负相关，必须显式补齐 $2\sum_{i < j}\operatorname{Cov}(X_i,X_j)$。

## 本讲练习

1. **指示变量与协方差**　抛 $n\ge 2$ 次独立公平硬币，令 $X$ 是相邻两次均为正面的对数（即满足第 $i$ 次与第 $i+1$ 次都为正面的下标 $i\in\{1,\ldots,n-1\}$ 的个数）。求 $\mathbb{E}[X]$ 和 $\operatorname{Var}(X)$。
2. **协方差为零不等于独立**　设随机变量 $X$ 在 $\{-1,0,1\}$ 上等概率取值，令 $Y=X^2$。证明 $\operatorname{Cov}(X,Y)=0$，并说明为何 $X$ 与 $Y$ 不独立。
3. **无放回抽样的负协方差**　从集合 $\{1,2,3,4\}$ 中不放回地等可能依次抽出两个数，记为 $X_1,X_2$，总和为 $S=X_1+X_2$。先用直接列举所有结果的方法求出 $\mathbb{E}[S]$ 与 $\operatorname{Var}(S)$，再用协方差公式核验，并与「有放回抽样两次」时的总和方差比较。

## 参考解答

<details>
<summary>展开第 1 题解答</summary>

对 $i=1,\ldots,n-1$，令 $I_i$ 指示第 $i$ 次与第 $i+1$ 次都抛出正面，则 $X=\sum_{i=1}^{n-1}I_i$。每个 $I_i\sim\operatorname{Bernoulli}(1/4)$，故 $\mathbb{E}[I_i]=1/4$，$\operatorname{Var}(I_i)=\frac{1}{4}\cdot\frac{3}{4}=\frac{3}{16}$，由期望线性立得

$$
\mathbb{E}[X]=\frac{n-1}{4}.
$$

计算方差时，按下标距离 $\lvert i-j\rvert$ 分两类考察协方差：

- 当 $\lvert i-j\rvert\ge 2$ 时，$I_i$ 与 $I_j$ 涉及的硬币完全不相交，两者独立，故 $\operatorname{Cov}(I_i,I_j)=0$；
- 当 $j=i+1$（$i=1,\ldots,n-2$，共 $n-2$ 对相邻指标）时，$I_i I_{i+1}=1$ 当且仅当第 $i,i+1,i+2$ 次连续为正面，概率为 $1/8$，因此 $\operatorname{Cov}(I_i,I_{i+1})=\frac{1}{8}-\frac{1}{4}\cdot\frac{1}{4}=\frac{1}{16}$。

代入求和方差公式，得

$$
\operatorname{Var}(X)=(n-1)\cdot\frac{3}{16}+2(n-2)\cdot\frac{1}{16}=\frac{5n-7}{16}.
$$

代入 $n=2$ 检验：$X\sim\operatorname{Bernoulli}(1/4)$，公式给出 $(10-7)/16=3/16$，正确；代入 $n=3$ 检验：$X$ 在 $8$ 种等可能结果中取 $0$（$5$ 次）、$1$（$2$ 次）、$2$（$1$ 次），均值 $1/2$，方差 $\frac{5\cdot(1/4)+2\cdot(1/4)+1\cdot(9/4)}{8}=\frac{16}{32}=\frac{1}{2}$，公式给出 $(15-7)/16=1/2$，完全吻合。

</details>

<details>
<summary>展开第 2 题解答</summary>

由对称性，$\mathbb{E}[X]=\frac{-1+0+1}{3}=0$。又 $Y=X^2$ 满足 $XY=X^3=X$（对 $x\in\{-1,0,1\}$ 恒有 $x^3=x$），所以 $\mathbb{E}[XY]=\mathbb{E}[X]=0$。由此得

$$
\operatorname{Cov}(X,Y)=\mathbb{E}[XY]-\mathbb{E}[X]\mathbb{E}[Y]=0-0\cdot\frac{2}{3}=0.
$$

但 $X$ 与 $Y$ 显然不独立：例如 $\Pr(X=0)=1/3$，$\Pr(Y=1)=2/3$，两者乘积为 $2/9\ne 0$，而 $\Pr(X=0,Y=1)=0$。协方差只捕捉线性相关性，无法察觉 $Y=X^2$ 这种对称的非线性依赖。

</details>

<details>
<summary>展开第 3 题解答</summary>

**直接列举。** 有序不放回抽取共有 $4\times 3=12$ 种等可能结果 $(X_1,X_2)$，总和 $S$ 的分布为：$S=3$（$(1,2),(2,1)$，共 $2$ 次），$S=4$（$(1,3),(3,1)$，共 $2$ 次），$S=5$（$(1,4),(4,1),(2,3),(3,2)$，共 $4$ 次），$S=6$（$(2,4),(4,2)$，共 $2$ 次），$S=7$（$(3,4),(4,3)$，共 $2$ 次）。由对称性 $\mathbb{E}[S]=5$，方差为

$$
\operatorname{Var}(S)=\frac{2\cdot(-2)^2+2\cdot(-1)^2+4\cdot 0^2+2\cdot 1^2+2\cdot 2^2}{12}=\frac{20}{12}=\frac{5}{3}.
$$

**协方差核验。** 边缘上 $X_1$ 与 $X_2$ 都在 $\{1,2,3,4\}$ 上均匀分布，各自均值 $5/2$，方差 $\frac{4^2-1}{12}=\frac{5}{4}$。对所有 $12$ 个有序不同数对求乘积之和：

$$
\sum_{x\ne y}xy=\left(\sum_{x=1}^4 x\right)^2-\sum_{x=1}^4 x^2=10^2-30=70,
$$

故 $\mathbb{E}[X_1 X_2]=\frac{70}{12}=\frac{35}{6}$，协方差为

$$
\operatorname{Cov}(X_1,X_2)=\frac{35}{6}-\left(\frac{5}{2}\right)^2=\frac{70-75}{12}=-\frac{5}{12}.
$$

代入公式得 $\operatorname{Var}(S)=\frac{5}{4}+\frac{5}{4}+2\left(-\frac{5}{12}\right)=\frac{5}{2}-\frac{5}{6}=\frac{5}{3}$，与直接列举一致。若改为有放回独立抽样两次，则协方差为 $0$，总和方差为 $\frac{5}{4}+\frac{5}{4}=\frac{5}{2}$。不放回抽样中，第一次抽到大数会迫使剩余候选偏向小数，产生负协方差，从而显著压低总和的方差。

</details>

---

[← 上一讲：期望与指示变量](22-expectation-and-indicators.md) · [返回目录](README.md) · [下一讲：偏差与尾概率 →](24-deviation-and-tail-bounds.md)
