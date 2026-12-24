---
title: "术语对照与符号约定"
tags:
  - 离散数学
  - MIT-6042J
  - 术语表
aliases:
  - "Glossary"
  - "术语表"
  - "符号约定"
---

# 术语对照与符号约定

本文档汇总全书 25 讲的中英文核心术语译名与统一数学符号约定，便于对照 MIT 6.042J 英文原版视频与教材阅读。

## 一、全书符号约定

| 符号 | 含义与约定 | 首次出现 |
| --- | --- | --- |
| $\mathbb{N}$ | 自然数集合 $\{0,1,2,\ldots\}$（**包含 $0$**） | [第 02 讲](02-ordinary-induction.md) |
| $\mathbb{Z},\ \mathbb{Z}_{>0}$ | 整数集合、正整数集合 $\{1,2,3,\ldots\}$ | [第 01 讲](01-propositions-quantifiers-and-proofs.md) |
| $a \mid b,\ a \nmid b$ | $a$ 整除 $b$、$a$ 不整除 $b$ | [第 04 讲](04-divisibility-gcd-and-euclidean-algorithm.md) |
| $a \bmod b$ | 带余除法余数 $r \in \{0,1,\ldots,b-1\}$（$b > 0$） | [第 04 讲](04-divisibility-gcd-and-euclidean-algorithm.md) |
| $a \equiv b \pmod{m}$ | 模 $m$ 同余，即 $m \mid (a-b)$ | [第 05 讲](05-modular-arithmetic-and-rsa.md) |
| $\mathbb{Z}_m^*,\ \varphi(m)$ | 模 $m$ 可逆剩余类集合及其大小（欧拉函数） | [第 05 讲](05-modular-arithmetic-and-rsa.md) |
| $\deg(v),\ \Delta(G),\ \chi(G)$ | 顶点度、最大度、色数 | [第 06 讲](06-graph-theory-and-coloring.md) |
| $N_G(S),\ A \oplus B$ | 顶点子集 $S$ 的邻居集、集合对称差 $(A\setminus B)\cup(B\setminus A)$ | [第 07 讲](07-matching-and-stable-marriage.md) |
| $H_n$ | 第 $n$ 个调和数 $\sum_{k=1}^{n}\frac{1}{k}$ | [第 12 讲](12-sums-and-closed-forms.md) |
| $\ln n,\ \log_2 n,\ \log n$ | 自然对数、以 $2$ 为底的对数、渐近记号中忽略底数的对数 | [第 13 讲](13-estimating-sums-and-asymptotics.md) |
| $f \sim g$ | 渐近等价，即 $\lim_{n\to\infty} f(n)/g(n) = 1$ | [第 13 讲](13-estimating-sums-and-asymptotics.md) |
| $[z^n]\,A(z)$ | 形式幂级数（生成函数）$A(z)$ 中 $z^n$ 项的系数 | [第 17 讲](17-counting-rules-ii.md) |
| $\mathcal{P}(S)$ | 集合 $S$ 的幂集 | [第 16 讲](16-counting-rules-i.md) |
| $\Pr(A),\ \Pr(A \mid B)$ | 事件概率、给定 $B$ 下 $A$ 的条件概率 | [第 18 讲](18-probability-spaces.md) |
| $\mathbf{1}_A$ | 事件 $A$ 的指示随机变量（发生取 $1$，否则取 $0$） | [第 21 讲](21-random-variables-and-distributions.md) |
| $\operatorname{Geom}(p)$ | 首次成功所需**总试验次数**，取值为 $1,2,3,\ldots$ | [第 21 讲](21-random-variables-and-distributions.md) |
| $\mathbb{E}[X],\ \operatorname{Var}(X),\ \operatorname{Cov}(X,Y)$ | 期望、方差、协方差 | [第 22 讲](22-expectation-and-indicators.md) |

## 二、中英核心术语对照

### 证明与数论（第 01–05 讲）

| 中文译名 | 英文原词 | 所在讲次 |
| --- | --- | --- |
| 命题 / 谓词 / 论域 | proposition / predicate / domain of discourse | [第 01 讲](01-propositions-quantifiers-and-proofs.md) |
| 蕴含 / 空真 / 逆否命题 | implication / vacuous truth / contrapositive | [第 01 讲](01-propositions-quantifiers-and-proofs.md) |
| 反证法 / 分类讨论 | proof by contradiction / proof by cases | [第 01 讲](01-propositions-quantifiers-and-proofs.md) |
| 良序原理 | Well-Ordering Principle (WOP) | [第 02 讲](02-ordinary-induction.md) |
| 强归纳 / 结构归纳 | strong induction / structural induction | [第 03 讲](03-strong-structural-induction-and-invariants.md) |
| 状态机 / 保留不变量 / 变体函数 | state machine / preserved invariant / variant | [第 03 讲](03-strong-structural-induction-and-invariants.md) |
| 带余除法定理 / 贝祖等式 | Division Algorithm / Bézout's identity | [第 04 讲](04-divisibility-gcd-and-euclidean-algorithm.md) |
| 扩展欧几里得表 | Pulverizer | [第 04 讲](04-divisibility-gcd-and-euclidean-algorithm.md) |
| 欧几里得引理 / 算术基本定理 | Euclid's lemma / Fundamental Theorem of Arithmetic | [第 04 讲](04-divisibility-gcd-and-euclidean-algorithm.md) |
| 模逆元 / 重复平方求幂 | modular inverse / repeated squaring | [第 05 讲](05-modular-arithmetic-and-rsa.md) |
| 欧拉定理 / 费马小定理 / 中国剩余定理 | Euler's theorem / Fermat's little theorem / CRT | [第 05 讲](05-modular-arithmetic-and-rsa.md) |

### 图论与算法（第 06–11 讲）

| 中文译名 | 英文原词 | 所在讲次 |
| --- | --- | --- |
| 握手定理 / 独立集 / 团 / 色数 | Handshaking Lemma / independent set / clique / chromatic number | [第 06 讲](06-graph-theory-and-coloring.md) |
| 图同构 / 结构不变量 / 二分图 | graph isomorphism / structural invariant / bipartite graph | [第 06 讲](06-graph-theory-and-coloring.md) |
| 匹配 / 完美匹配 / 增广路 | matching / perfect matching / augmenting path | [第 07 讲](07-matching-and-stable-marriage.md) |
| 阻挡对 / 延迟接受算法 | rogue pair (blocking pair) / Deferred Acceptance (Gale–Shapley) | [第 07 讲](07-matching-and-stable-marriage.md) |
| 游走 / 简单路径 / 割点 / 桥 | walk / simple path / cut-vertex / bridge (cut-edge) | [第 08 讲](08-connectivity-trees-and-mst.md) |
| 最小生成树 / 割性质 / 安全边 | minimum spanning tree (MST) / Cut Property / safe edge | [第 08 讲](08-connectivity-trees-and-mst.md) |
| 置换路由 / 拥塞 / 蝶形网络 / Beneš 网络 | permutation routing / congestion / butterfly / Beneš network | [第 09 讲](09-communication-networks.md) |
| 欧拉回路 / 哈密顿路径 / 竞赛图 | Euler tour / Hamiltonian path / tournament | [第 10 讲](10-euler-hamilton-digraphs-and-planarity.md) |
| 平面图 / 欧拉公式 / 邻接矩阵 | planar graph / Euler's formula / adjacency matrix | [第 10 讲](10-euler-hamilton-digraphs-and-planarity.md) |
| 等价关系 / 偏序 / 哈斯图 / 拓扑排序 | equivalence relation / partial order / Hasse diagram / topological sort | [第 11 讲](11-relations-partial-orders-and-scheduling.md) |
| 链 / 反链 / 关键路径 | chain / antichain / critical path | [第 11 讲](11-relations-partial-orders-and-scheduling.md) |

### 求和、递推与计数（第 12–17 讲）

| 中文译名 | 英文原词 | 所在讲次 |
| --- | --- | --- |
| 扰动法 / 望远镜求和 / 叠书问题 | perturbation method / telescoping sum / book stacking | [第 12 讲](12-sums-and-closed-forms.md) |
| 积分估和法 / 斯特林公式 / 渐近记号 | integral method / Stirling's formula / asymptotic notation | [第 13 讲](13-estimating-sums-and-asymptotics.md) |
| 递归树 / 主定理 / Akra–Bazzi 定理 / 代入法 | recursion tree / Master Theorem / Akra–Bazzi / substitution method | [第 14 讲](14-divide-and-conquer-recurrences.md) |
| 特征方程 / 齐次通解 / 特解 / 共振 | characteristic equation / homogeneous / particular solution / resonance | [第 15 讲](15-linear-recurrences.md) |
| 双射法则 / 除法法则 / 隔板法 | Bijection Rule / Division Rule / stars and bars | [第 16 讲](16-counting-rules-i.md) |
| 抽屉原理 / 容斥原理 / 错位排列 / 双计数 | Pigeonhole / Inclusion–Exclusion / derangement / double counting | [第 17 讲](17-counting-rules-ii.md) |
| 普通生成函数 / 可数集 / 对角线法 | ordinary generating function (OGF) / countable / diagonalization | [第 17 讲](17-counting-rules-ii.md) |

### 离散概率（第 18–25 讲）

| 中文译名 | 英文原词 | 所在讲次 |
| --- | --- | --- |
| 样本空间 / 并集上界 / 四步概率树法 | sample space / Union Bound / Four-Step Method | [第 18 讲](18-probability-spaces.md) |
| 非传递骰子 | non-transitive dice | [第 18 讲](18-probability-spaces.md) |
| 条件概率 / 全概率公式 / 贝叶斯公式 | conditional probability / Law of Total Probability / Bayes' Rule | [第 19 讲](19-conditional-probability-and-bayes.md) |
| 基础率谬误 / 检察官谬误 | base-rate fallacy / prosecutor's fallacy | [第 19 讲](19-conditional-probability-and-bayes.md) |
| 两两独立 / 相互独立 / 条件独立 | pairwise / mutual / conditional independence | [第 20 讲](20-independence.md) |
| 概率质量函数 / 累积分布函数 / 无记忆性 | PMF / CDF / memorylessness | [第 21 讲](21-random-variables-and-distributions.md) |
| 期望线性性 / 全期望公式 / 集卡问题 | linearity of expectation / total expectation / coupon collector | [第 22 讲](22-expectation-and-indicators.md) |
| 方差 / 标准差 / 协方差 / 尾概率期望公式 | variance / standard deviation / covariance / tail-sum formula | [第 23 讲](23-variance-and-standard-deviation.md) |
| 马尔可夫 / 切比雪夫 / 切尔诺夫界 / 弱大数定律 | Markov / Chebyshev / Chernoff bound / Weak Law of Large Numbers | [第 24 讲](24-deviation-and-tail-bounds.md) |
| 赌徒破产 / 吸收边界 / 平稳分布 / 阻尼因子 | gambler's ruin / absorbing boundary / stationary distribution / damping | [第 25 讲](25-random-walks-and-gamblers-ruin.md) |

---

[返回目录](README.md) · [全书定理速查](CHEATSHEET.md)
