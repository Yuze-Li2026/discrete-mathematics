---
title: "全书核心定理与公式速查"
tags:
  - 离散数学
  - MIT-6042J
  - 速查表
aliases:
  - "Cheatsheet"
  - "定理速查"
  - "公式速查"
---

# 全书核心定理与公式速查

按四大模块浓缩全书 25 讲的最高频定理、前提条件、核心公式与常见陷阱，适合复习自检与考前速览。点击模块标题或讲次链接可直接跳转至完整证明与例题。

---

## 一、证明与数论（[第 01 讲](01-propositions-quantifiers-and-proofs.md)–[第 05 讲](05-modular-arithmetic-and-rsa.md)）

- **逻辑等价与量词否定（第 01 讲）：** $P\implies Q$ 等价于 $\neg Q\implies \neg P$ 及 $\neg P\lor Q$；$\neg(\forall x\,P(x))\iff \exists x\,\neg P(x)$，$\neg(\exists x\,P(x))\iff \forall x\,\neg P(x)$。
- **归纳与良序（第 02–03 讲）：**
  - 归纳假设卡住时，优先尝试**加强归纳假设**（如 L 形骨牌密铺）；
  - 递推依赖前 $r$ 项时，检查基础情形是否覆盖首 $r$ 项；
  - 状态机完全正确性 $=$ **保留不变量**（部分正确性）$+$ **严格递减非负整数变体**（终止性）。
- **整除与贝祖等式（第 04 讲）：**
  - 带余除法：$a=qb+r$（$0\le r < b$）存在唯一；$\gcd(a,b)=\gcd(b,a\bmod b)$，两步减半故步数 $O(\log b)$。
  - **贝祖等式：** $\gcd(a,b)$ 是 $\{sa+tb : s,t\in\mathbb{Z}\}$ 中最小正整数。
  - **线性同余可解性：** $ax\equiv b\pmod{m}$ 有解 $\iff g=\gcd(a,m)\mid b$；有解时在模 $m$ 下恰有 $g$ 个互不等价解。
- **同余与 RSA（第 05 讲）：**
  - 一般消去律：$ac\equiv bc\pmod{m}\iff a\equiv b\pmod{m/\gcd(c,m)}$。
  - **欧拉定理：** $\gcd(a,m)=1 \implies a^{\varphi(m)}\equiv 1\pmod{m}$；素数特例为**费马小定理** $a^{p-1}\equiv 1\pmod{p}$（$p\nmid a$）。
  - **RSA：** $N=pq$，$\varphi(N)=(p-1)(q-1)$，$ed\equiv 1\pmod{\varphi(N)}$，对**一切** $m\in\{0,\ldots,N-1\}$ 有 $m^{ed}\equiv m\pmod{N}$。

---

## 二、图论与算法（[第 06 讲](06-graph-theory-and-coloring.md)–[第 11 讲](11-relations-partial-orders-and-scheduling.md)）

- **握手与着色（第 06 讲）：** $\sum_{v\in V}\deg(v)=2|E|$；贪心着色给 $\chi(G)\le \Delta(G)+1$；有限无向图可二着色（二分图）$\iff$ 不含奇环。
- **匹配与稳定匹配（第 07 讲）：**
  - **Hall 定理：** 二分图存在覆盖 $L$ 的匹配 $\iff \forall S\subseteq L,\ |N(S)|\ge |S|$。
  - **Berge 定理：** 匹配 $M$ 最大 $\iff$ 不存在 $M$-增广路。
  - **Gale–Shapley：** 必在 $\le n^2$ 次提议内终止，输出**提议方最优、接收方最差**的稳定匹配。
- **树与最小生成树（第 08 讲）：** $n$ 顶点有限树等价于连通无环 / 任意两点唯一简单路径 / 连通且 $n-1$ 条边 / 无环且 $n-1$ 条边。**割性质：** 跨安全割的最轻边必属于某棵 MST（Kruskal 与 Prim 均由此保证正确）。
- **通信网络性能对照（第 09 讲，$N=2^k$）：**

| 网络拓扑 | 交换结点数 | 直径 | 最大开关规模 | 拥塞 |
| --- | --- | --- | --- | --- |
| 完全二叉树 | $2N-1$ | $2\log_2 N+2$ | $3\times 3$ | $N$ |
| 二维网格 | $N^2$ | $2N$ | $2\times 2$ | $2$ |
| 蝶形网络 | $N(\log_2 N+1)$ | $\log_2 N+2$ | $2\times 2$ | $2^{\lfloor k/2\rfloor}$ |
| Beneš 网络 | $N(2\log_2 N+1)$ | $2\log_2 N+2$ | $2\times 2$ | $1$ |

- **遍历与平面图（第 10 讲）：** 连通无向图有欧拉回路 $\iff$ 全偶度；有限竞赛图必有有向哈密顿路径；$(M^k)_{ij}$ 计长为 $k$ 的有向游走数。连通平面图满足**欧拉公式** $v-e+f=2$，简单平面图（$v\ge 3$）满足 $e\le 3v-6$（无三角形则 $e\le 2v-4$），必含度 $\le 5$ 顶点故 $\chi(G)\le 6$。
- **偏序与调度（第 11 讲）：** 有限非空 DAG 必有拓扑序；**Mirsky 定理：** 无限处理器最少轮数 $=$ 最长链顶点数 $T_\infty$；**链–反链引理：** 必有大小 $\ge n/T_\infty$ 的反链；**Brent 贪心界：** $p$ 台处理器满足 $\max(T_1/p, T_\infty)\le T_p\le \lfloor(T_1-T_\infty)/p\rfloor+T_\infty < T_1/p+T_\infty$。

---

## 三、求和、递推与计数（[第 12 讲](12-sums-and-closed-forms.md)–[第 17 讲](17-counting-rules-ii.md)）

- **常用和式与估计（第 12–13 讲）：**
  - $\sum_{k=0}^{n-1}r^k=\frac{1-r^n}{1-r}$（$r\ne 1$）；$\sum_{k=1}^{\infty}k x^k=\frac{x}{(1-x)^2}$（$|x| < 1$）。
  - 递减函数积分估和：$\int_1^{n+1} f(x)\,dx\le \sum_{k=1}^n f(k)\le f(1)+\int_1^n f(x)\,dx$。
  - **调和数：** $\ln(n+1)\le H_n\le 1+\ln n$，$H_n=\ln n+\gamma+O(1/n)\sim\ln n$。
  - **斯特林公式：** $n!\sim\sqrt{2\pi n}(n/e)^n$，$\ln(n!)\sim n\ln n$。
**分治递推（[第 14 讲](14-divide-and-conquer-recurrences.md)，Akra–Bazzi 定理）：** 对 $T(x)=\sum_{i=1}^k a_i T(b_i x+h_i(x))+g(x)$，解 $\sum a_i b_i^p=1$ 得

$$
T(x)=\Theta\!\left(x^p\left(1+\int_1^x \frac{g(u)}{u^{p+1}}\,du\right)\right).
$$

- **常系数线性递推（第 15 讲）：** 通解 $=$ 齐次通解 $a_n^{(h)}$ $+$ 特解 $a_n^{(p)}$；$m$ 重特征根 $r$ 对应 $(A_0+\cdots+A_{m-1}n^{m-1})r^n$；强迫项与特征根重合（重数 $s$）时，特解猜想乘以 $n^s$；**务必合并通解后再代初值**。
- **计数与生成函数（第 16–17 讲）：**
  - 除法法则要求每个目标对象被计数**完全相同的 $k$ 次**；
  - 隔板法：$x_1+\cdots+x_k=n$ 非负整数解数为 $\binom{n+k-1}{k-1}$；
  - 容斥原理与错排：$D_n=n!\sum_{k=0}^n\frac{(-1)^k}{k!}\sim \frac{n!}{e}$；
  - 广义二项展开：$\frac{1}{(1-z)^k}=\sum_{n\ge 0}\binom{n+k-1}{k-1}z^n$；
  - Cantor 对角线法：$\lvert\mathcal{P}(S)\rvert > \lvert S\rvert$，$\mathbb{Z},\mathbb{Z}^2,\mathbb{Q},\{0,1\}^*$ 可数，$\{0,1\}^{\mathbb{N}}$ 不可数。

---

## 四、离散概率（[第 18 讲](18-probability-spaces.md)–[第 25 讲](25-random-walks-and-gamblers-ruin.md)）

- **概率基础与贝叶斯（第 18–20 讲）：**
  - **并集上界（无需独立）：** $\Pr(\bigcup_i A_i)\le \sum_i\Pr(A_i)$。
  - **全概率与贝叶斯：** $\Pr(H_j\mid E)=\frac{\Pr(E\mid H_j)\Pr(H_j)}{\sum_i\Pr(E\mid H_i)\Pr(H_i)}$（警惕基础率谬误与检察官谬误）。
  - **独立性辨析：** 正概率互斥事件必然**不独立**；两两独立 $\not\implies$ 相互独立；独立与条件独立互不蕴含。
  - **生日碰撞上界：** $\Pr(\text{无碰撞})=\prod_{j=0}^{n-1}(1-j/d)\le \exp\bigl(-\frac{n(n-1)}{2d}\bigr)$，阈值 $n\approx \sqrt{2d\ln 2}$。
- **核心离散分布与矩（第 21–23 讲）：**

| 分布 | 概率质量函数 $p_X(k)$ | 期望 $\mathbb{E}[X]$ | 方差 $\operatorname{Var}(X)$ |
| --- | --- | --- | --- |
| $\operatorname{Bernoulli}(p)$ | $p^k(1-p)^{1-k}\ (k\in\{0,1\})$ | $p$ | $p(1-p)$ |
| $\operatorname{Bin}(n,p)$ | $\binom{n}{k}p^k(1-p)^{n-k}\ (0\le k\le n)$ | $np$ | $np(1-p)$ |
| 离散均匀 $\{1,\ldots,m\}$ | $1/m$ | $(m+1)/2$ | $(m^2-1)/12$ |
| $\operatorname{Geom}(p)$ | $(1-p)^{k-1}p\ (k\ge 1)$ | $1/p$ | $(1-p)/p^2$ |

- **期望与方差法则（第 22–23 讲）：**
  - **期望线性（无需独立）：** $\mathbb{E}[\sum a_i X_i]=\sum a_i\mathbb{E}[X_i]$；非负整数变量 $\mathbb{E}[X]=\sum_{k\ge 0}\Pr(X>k)$。
  - **一般方差和：** $\operatorname{Var}(\sum X_i)=\sum \operatorname{Var}(X_i)+2\sum_{i < j}\operatorname{Cov}(X_i,X_j)$；**两两独立**即可使协方差全为零。
  - 典型结论：帽子问题 $\mathbb{E}=1,\ \operatorname{Var}=1$（$n\ge 2$）；集卡问题 $\mathbb{E}[T]=nH_n\sim n\ln n$。
- **三大尾界（第 24 讲）：**
  - **Markov（$X\ge 0$）：** $\Pr(X\ge a)\le \mathbb{E}[X]/a$；
  - **Chebyshev（仅需方差 / 两两独立）：** $\Pr(\lvert X-\mu\rvert\ge t)\le \operatorname{Var}(X)/t^2$；
**乘性 Chernoff 界（[第 24 讲](24-deviation-and-tail-bounds.md)，相互独立 $0$-$1$ 和，$\mu=\mathbb{E}[X]$）：**

$$
\Pr\bigl(X\ge (1+\delta)\mu\bigr)\le \left(\frac{e^\delta}{(1+\delta)^{1+\delta}}\right)^\mu \le \exp\!\left(-\frac{\delta^2\mu}{2+\delta}\right)\quad (\delta > 0).
$$

- **随机游走与 PageRank（第 25 讲）：**
  - 公平赌徒破产（$p=1/2$）：$u_i=\frac{i}{N}$，$t_i=i(N-i)$；
  - 有偏赌徒破产（$p\ne q,\ r=q/p$）：$u_i=\frac{1-r^i}{1-r^N}$，$t_i=\frac{i-N u_i}{q-p}$；
  - 连通无向图简单随机游走平稳分布：$\pi(v)=\frac{\deg(v)}{2|E|}$；PageRank 引入阻尼因子 $d\in(0,1)$ 消除悬空节点、黑洞子图与周期性，确保唯一平稳分布。

---

[返回目录](README.md) · [术语与符号表](GLOSSARY.md)
