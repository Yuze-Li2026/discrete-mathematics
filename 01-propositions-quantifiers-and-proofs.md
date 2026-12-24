---
title: "第 1 讲　命题、量词与证明"
lecture: 1
part: "一、证明与数论"
tags:
  - 离散数学
  - MIT-6042J
  - 证明与数论
  - 逻辑
  - 证明方法
aliases:
  - "命题、量词与证明"
  - "L01"
  - "命题逻辑"
  - "反证法"
  - "德摩根律"
---

# 第 1 讲　命题、量词与证明

> 对应原课：[MIT OCW 视频](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-1-introduction-and-proofs/) · 官方教材：[第 1 章 命题](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap01/)、[第 2 章 证明方法](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap02/) · 前置：无

安排期末考试时，两句听起来相近的需求背后藏着截然不同的数学命题。第一句说「每门课都能安排在某个可用时段」，记课程集合为 $C$、时段集合为 $T$、$A(c,t)$ 表示课程 $c$ 允许排在时段 $t$，它只要求

$$
\forall c\in C\,\exists t\in T,\ A(c,t).
$$

第二句说「存在一份全局排考方案，使得任意两门有共同考生的课程都不在同一时段」。记 $K(c_1,c_2)$ 表示课程 $c_1,c_2$ 有冲突，它要求找到一个函数 $f:C\to T$，满足

$$
\exists f:C\to T,\ \forall c_1,c_2\in C\,\bigl(K(c_1,c_2)\implies f(c_1)\ne f(c_2)\bigr).
$$

前一句对单门课各自给出一个可行时段，彼此互不干涉；后一句则要求先固定一份全局分配 $f$，再经受所有冲突对的检验。把自然语言改写成带量词与蕴含的公式，是写清「对谁成立」「假设是什么」「必须推出什么」的第一步。

## 命题、蕴含与逻辑等价

**命题（proposition）**是可以明确判定真（T）或假（F）的陈述句。「$17$ 是素数」与「$2+2=5$」都是命题，而「$x>3$」在未指定 $x$ 时不是命题。用基本逻辑联结词否定 $\neg$、合取 $\land$（与）、析取 $\lor$（或）、蕴含 $\implies$（若……则……）和双条件 $\iff$（当且仅当），可以把简单命题组合成复合命题。

在所有联结词中，蕴含 $P\implies Q$ 最容易被日常语言误导。它的真值表与三个相关变体对照如下。

| $P$ | $Q$ | 原命题 $P\implies Q$ | 逆否命题 $\neg Q\implies \neg P$ | 逆命题 $Q\implies P$ | 否命题 $\neg P\implies \neg Q$ | 双条件 $P\iff Q$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| T | T | T | T | T | T | T |
| T | F | F | F | T | T | F |
| F | T | T | T | F | F | F |
| F | F | T | T | T | T | T |

**空真（vacuous truth）。** 当 $P$ 为假时，无论 $Q$ 是真是假，$P\implies Q$ 一律为真。例如「若 $1+1=3$，则 $2026$ 是奇数」在逻辑上为真。蕴含只承诺「在 $P$ 成立的前提下，$Q$ 不得失效」；当 $P$ 根本未发生时，这项承诺从未被违背。因此，$P\implies Q$ 与 $\neg P\lor Q$ 逻辑等价，它的否定是

$$
\neg(P\implies Q) \iff (P\land \neg Q).
$$

也就是说，推翻 $P\implies Q$ 唯一的方式是找到使 $P$ 为真而 $Q$ 为假的情形。

**四种变体的等价关系。** 对照上表各列，原命题 $P\implies Q$ 与**逆否命题（contrapositive）** $\neg Q\implies \neg P$ 具有完全相同的真值列，因此逻辑等价。**逆命题（converse）** $Q\implies P$ 与**否命题（inverse）** $\neg P\implies \neg Q$ 彼此等价，但二者都不等价于原命题。**双条件（biconditional）** $P\iff Q$ 在 $P,Q$ 同真或同假时为真，等价于 $(P\implies Q)\land(Q\implies P)$，所以证明「当且仅当」必须分别完成两个方向的证明。

**德·摩根律（De Morgan's laws）。** 对任意命题 $P,Q$，用真值表可直接验证以下两条基本等价式：

$$
\neg(P\land Q)\iff (\neg P\lor \neg Q), \qquad \neg(P\lor Q)\iff (\neg P\land \neg Q).
$$

在化简否定命题时，这两条规则负责把否定号推入括号内部，同时将「与」和「或」互换。

```mermaid
flowchart LR
    P["原命题：P => Q"] <-->|"逻辑等价"| CP["逆否命题：not Q => not P"]
    CV["逆命题：Q => P"] <-->|"逻辑等价"| INV["否命题：not P => not Q"]
    P -.-|"不等价"| CV
    CP -.-|"不等价"| INV
```

## 量词、论域与否定规则

含有自由变量的陈述 $P(x)$ 称为**谓词（predicate）**。选定**论域（domain of discourse）** $D$ 后，加上量词才能构成真假确定的命题：

- **全称量词（universal quantifier）：** $\forall x\in D,\ P(x)$ 表示「对 $D$ 中的每一个 $x$，$P(x)$ 都成立」。
- **存在量词（existential quantifier）：** $\exists x\in D,\ P(x)$ 表示「$D$ 中至少存在一个 $x$，使 $P(x)$ 成立」。

改变论域会改变命题的真假。例如 $\exists x\in D,\ x^2=2$ 在实数域 $D=\mathbb{R}$ 上为真，但在有理数域 $D=\mathbb{Q}$ 上为假。因此写量词前必须明确论域。

**量词顺序不可任意交换。** 在整数论域 $\mathbb{Z}$ 上比较以下两句：

- $\forall x\in\mathbb{Z}\,\exists y\in\mathbb{Z},\ (y>x)$ 为**真**。对任给的整数 $x$，取 $y=x+1$ 即可满足 $y>x$；这里的见证 $y$ 允许依赖 $x$。
- $\exists y\in\mathbb{Z}\,\forall x\in\mathbb{Z},\ (y>x)$ 为**假**。它要求先固定一个对所有 $x$ 都适用的整数 $y$，但无论选定哪一个 $y$，只要取 $x=y$ 就得到 $y>y$ 不成立。

**量词的否定规则。** 否定带量词的命题时，把否定号跨过量词推向内部，每跨过一个量词就把 $\forall$ 与 $\exists$ 互换：

$$
\neg\bigl(\forall x\in D,\ P(x)\bigr)\iff \exists x\in D,\ \neg P(x), \qquad \neg\bigl(\exists x\in D,\ P(x)\bigr)\iff \forall x\in D,\ \neg P(x).
$$

嵌套量词逐层推进即可，例如 $\neg\bigl(\forall x\,\exists y\,R(x,y)\bigr)\iff \exists x\,\forall y\,\neg R(x,y)$。

在动手写证明之前，先按题面结构确定自己必须交出的证据。

| 题面结构 | 写法 | 要交出的证据 |
| --- | --- | --- |
| 任意对象都有性质 | $\forall x\in D,\ P(x)$ | 任取一个无额外假设的 $x\in D$，推出 $P(x)$ |
| 存在对象具有性质 | $\exists x\in D,\ P(x)$ | 构造具体见证 $x_0\in D$ 并验证 $P(x_0)$，或证其不存在会导出矛盾 |
| 推翻全称命题 | $\neg(\forall x\in D,\ P(x))$ | 给出一个具体反例 $x_0\in D$，验证 $\neg P(x_0)$ |
| 条件蕴含 | $P\implies Q$ | 假设 $P$ 成立，推出 $Q$（或证逆否命题 $\neg Q\implies \neg P$） |
| 双向等价 | $P\iff Q$ | 分别证明 $P\implies Q$ 与 $Q\implies P$ |
| 集合相等 | $A=B$ | 用双包含分别证明 $A\subseteq B$ 与 $B\subseteq A$ |

## 五种核心证明策略

**直接证明（direct proof）。** 证明 $P\implies Q$ 时，直接假设 $P$ 成立，利用定义、公理和已证定理逐步推演至 $Q$。例如要证「两个奇数之和为偶数」，设两奇数为 $2a+1$ 与 $2b+1$（$a,b\in\mathbb{Z}$），则它们的和为 $2(a+b+1)$，因为 $a+b+1\in\mathbb{Z}$，故和为偶数。

**逆否证明（proof by contrapositive）。** 当直接从 $P$ 出发难以展开代数形式，而 $\neg Q$ 的结构很清晰时，改为证明等价命题 $\neg Q\implies \neg P$。

**例 1。** 证明：对任意整数 $n$，若 $n^2$ 为偶数，则 $n$ 为偶数。

**证明。** 改证逆否命题「若 $n$ 不是偶数，则 $n^2$ 不是偶数」。在整数集中，不是偶数即奇数，于是存在整数 $k$ 使 $n=2k+1$。计算平方得

$$
n^2=(2k+1)^2=4k^2+4k+1=2(2k^2+2k)+1.
$$

因为 $2k^2+2k\in\mathbb{Z}$，所以 $n^2$ 为奇数，即不是偶数。由逆否等价，原命题成立。$\square$

这个证明之所以顺畅，是因为整数的「非偶即奇」让 $\neg Q$ 具备了精确的代数表达 $2k+1$。

**反证法（proof by contradiction）。** 要证命题 $S$ 为真，先假设 $\neg S$ 为真（若 $S$ 是 $P\implies Q$，即假设 $P\land \neg Q$），再由此推出一个明显不可能成立的矛盾（形如 $R\land\neg R$）。因为有效推理不能由真前提导出假结论，假设 $\neg S$ 必为假，从而 $S$ 必为真。

**定理（$\sqrt{2}$ 的无理性）。** $\sqrt{2}$ 不是有理数。

**证明。** 反设 $\sqrt{2}\in\mathbb{Q}$。按有理数定义，存在整数 $a,b$（$b\ne 0$）使 $\sqrt{2}=a/b$。约去分子分母的最大公约数，可假定 $a/b$ 已化为既约分数，即 $a$ 与 $b$ 没有大于 $1$ 的公因数（特别地，$a$ 与 $b$ 不能同时为偶数）。两边平方并乘以 $b^2$，得

$$
a^2=2b^2.
$$

由于 $b^2\in\mathbb{Z}$，$a^2$ 为偶数。由例 1 可知 $a$ 必为偶数，记 $a=2k$（$k\in\mathbb{Z}$）。代回上式得

$$
4k^2=2b^2 \implies b^2=2k^2.
$$

因此 $b^2$ 为偶数，再次由例 1 得 $b$ 为偶数。于是 $2$ 同时整除 $a$ 和 $b$，与「$a$ 与 $b$ 无大于 $1$ 的公因数」矛盾。故假设不成立，$\sqrt{2}$ 是无理数。$\square$

（这里用到了「有理数总能写成既约分数」的事实；[第 2 讲](02-ordinary-induction.md)的良序原理将把这一步直接化为取最小正分母，从而不依赖任何预先的约分性质。）

**分类讨论（proof by cases）。** 把论域划分为若干个互不遗漏的情形，在每种情形下分别证明目标成立。整数证明中常按奇偶性或除以 $m$ 的余数分类；在存在性证明中，分类讨论甚至能在不知道「究竟哪一类成立」时完成非构造性证明。

**例 2（非构造性存在证明）。** 证明：存在无理数 $a,b$，使得 $a^b$ 为有理数。

**证明。** 考虑实数 $x=\sqrt{2}^{\sqrt{2}}$。实数要么是有理数，要么是无理数，两种情形覆盖全部可能：

**情形 1：$x$ 是有理数。** 取 $a=\sqrt{2}$、$b=\sqrt{2}$。已知 $\sqrt{2}$ 是无理数，而 $a^b=x\in\mathbb{Q}$，满足要求。

**情形 2：$x$ 是无理数。** 取 $a=\sqrt{2}^{\sqrt{2}}$、$b=\sqrt{2}$。此时 $a,b$ 均为无理数，而

$$
a^b=\bigl(\sqrt{2}^{\sqrt{2}}\bigr)^{\sqrt{2}}=\sqrt{2}^{\sqrt{2}\cdot\sqrt{2}}=\sqrt{2}^2=2\in\mathbb{Q}.
$$

无论哪种情形发生，都存在满足条件的无理数对 $(a,b)$。$\square$

这个证明没有判定 $\sqrt{2}^{\sqrt{2}}$ 本身是否是有理数（事实上由盖尔丰德–施耐德定理它是无理数），却无懈可击地证明了存在性。

**双包含与反例。** 证明集合等式 $A=B$ 的标准做法是**元素追踪（element chasing）**：先任取 $x\in A$ 推出 $x\in B$（证 $A\subseteq B$），再任取 $x\in B$ 推出 $x\in A$（证 $B\subseteq A$）。相反，要否证一个全称断言 $\forall x\in D,\ P(x)$，无需分析所有元素，只需交出一个具体反例 $x_0\in D$ 并验证 $\neg P(x_0)$。

## 完整例题　集合恒等式与逆否证明

**问题一（集合德·摩根律）。** 对任意集合 $A,B,C$，证明

$$
A\setminus(B\cup C)=(A\setminus B)\cap(A\setminus C).
$$

**证明。** 按双包含拆成两个方向。

- **证 $A\setminus(B\cup C)\subseteq(A\setminus B)\cap(A\setminus C)$。** 任取 $x\in A\setminus(B\cup C)$。由差集定义，$x\in A$ 且 $x\notin B\cup C$。由并集定义与德·摩根律，$\neg(x\in B\lor x\in C)\iff (x\notin B\land x\notin C)$。结合 $x\in A$，可得 $x\in A\land x\notin B$（即 $x\in A\setminus B$）以及 $x\in A\land x\notin C$（即 $x\in A\setminus C$），故 $x\in (A\setminus B)\cap(A\setminus C)$。
- **证 $(A\setminus B)\cap(A\setminus C)\subseteq A\setminus(B\cup C)$。** 任取 $x\in (A\setminus B)\cap(A\setminus C)$。由交集和差集定义，同时有 $x\in A$、$x\notin B$ 与 $x\notin C$。由 $x\notin B\land x\notin C$ 及德·摩根律，得 $x\notin B\cup C$。再与 $x\in A$ 合并，得 $x\in A\setminus(B\cup C)$。

两个方向的包含均成立，因此两集合相等。$\square$

**问题二（平方数的模 $4$ 余数与两平方和的限制）。** 对任意整数 $n$，证明 $n^2$ 除以 $4$ 的余数只能是 $0$ 或 $1$（即 $n^2\equiv 0$ 或 $1\pmod 4$）；由此证明：形如 $4k+3$（$k\in\mathbb{Z}$）的整数都不可能写成两个整数的平方和。

**证明。** 先证前半部分，按 $n$ 的奇偶性分类：

- 若 $n$ 为偶数，设 $n=2m$（$m\in\mathbb{Z}$），则 $n^2=4m^2$，除以 $4$ 余 $0$。
- 若 $n$ 为奇数，设 $n=2m+1$（$m\in\mathbb{Z}$），则 $n^2=4m^2+4m+1=4(m^2+m)+1$，除以 $4$ 余 $1$。

两种情形穷尽全部整数，因此任何整数的平方除以 $4$ 只能余 $0$ 或 $1$。

再证后半部分。取逆否思路（亦等价于反证法）：假设某整数 $N$ 可写成两个整数的平方和 $N=x^2+y^2$（$x,y\in\mathbb{Z}$）。按 $x^2$ 与 $y^2$ 各自除以 $4$ 的余数组合讨论，所有四种情形如下：

| $x^2\bmod 4$ | $y^2\bmod 4$ | $(x^2+y^2)\bmod 4$ |
| :---: | :---: | :---: |
| $0$ | $0$ | $0$ |
| $0$ | $1$ | $1$ |
| $1$ | $0$ | $1$ |
| $1$ | $1$ | $2$ |

无论哪一种情形，$x^2+y^2$ 除以 $4$ 的余数只能是 $0,1,2$，绝不可能是 $3$，故 $N$ 不可能形如 $4k+3$。由逆否等价，任何形如 $4k+3$ 的整数都不能表为两整数的平方和。$\square$

## 常见无效推理与反例诊断

写证明与读证明时，有三类错误出现频率最高，必须能一眼定位。

**肯定后件（affirming the consequent）。** 考虑推论：「如果 $4\mid n$，那么 $2\mid n$；已知 $2\mid n$；所以 $4\mid n$。」这里错把原命题 $P\implies Q$ 当成了逆命题 $Q\implies P$。取反例 $n=6$，满足 $2\mid 6$ 却有 $4\nmid 6$，一步即可证伪。从同一条前提真正能合法推出的，是它的逆否命题：「若 $2\nmid n$（即 $n$ 为奇数），则 $4\nmid n$。」

**循环论证（circular reasoning）。** 在尚未证明结论 $Q$ 时，就把 $Q$ 当作推导起点。例如要证对所有实数 $a,b$ 有 $a^2+b^2\ge 2ab$，如果这样写：「假设 $a^2+b^2\ge 2ab$，移项得 $a^2-2ab+b^2\ge 0$，即 $(a-b)^2\ge 0$，这显然成立，所以原式成立」，这就是典型错误——由「$Q\implies\text{真}$」推不出 $Q$ 为真（假命题也能推出真命题，例如 $-1=1\implies (-1)^2=1^2$）。合法的写法必须把箭头倒过来：从已知事实 $(a-b)^2\ge 0$ 出发，展开得 $a^2-2ab+b^2\ge 0$，移项得 $a^2+b^2\ge 2ab$，或在每一步明确验证可逆性 $\iff$。

**套用带隐藏前提的运算规则（$1=-1$ 伪证明）。** 检查下面这串看似无懈可击的等式：

$$
1 = \sqrt{1} = \sqrt{(-1)(-1)} = \sqrt{-1}\cdot\sqrt{-1} = (\sqrt{-1})^2 = -1.
$$

出错的精确位置在第三个等号 $\sqrt{(-1)(-1)}=\sqrt{-1}\cdot\sqrt{-1}$。恒等式 $\sqrt{ab}=\sqrt{a}\sqrt{b}$ 并非无条件成立：在实数范围内它要求 $a\ge 0$ 且 $b\ge 0$；即便扩充到复数主值平方根，当 $a,b$ 同为负实数时该恒等式依然失效。每一条代数恒等式背后都有适用域，越界使用就会把真前提变成荒谬结论。

> [!IMPORTANT]
> **本讲核心与高频避坑：** 写证明前先锁定论域与量词顺序（$\forall x\,\exists y$ 与 $\exists y\,\forall x$ 不可互换）。$P\implies Q$ 只等价于逆否命题 $\neg Q\implies\neg P$，绝不等价于逆命题 $Q\implies P$；遇到「当且仅当」或集合等式，务必分双向完成证明。

## 本讲练习

1. **量词与否定**　设 $R$ 为请求集合，$S$ 为服务器集合。令 $O(s)$ 表示「服务器 $s$ 在线」，$C(r,s)$ 表示「服务器 $s$ 能处理请求 $r$」。把「每个请求至少有一台在线服务器能处理」写成带量词的逻辑公式，写出其否定公式，并用自然语言准确叙述该否定。
2. **双向证明**　对任意整数 $n$，证明：$n$ 为奇数当且仅当 $n^2-1$ 是 $8$ 的倍数（即 $n^2\equiv 1\pmod 8$）。
3. **反证法与伪证明诊断**　(a) 用反证法证明 $\log_2 3$ 是无理数。(b) 找出下面「证明 $2=1$」的推导中出错的精确一步：设非零实数 $a=b$，两边同乘 $a$ 得 $a^2=ab$，两边同减 $b^2$ 得 $a^2-b^2=ab-b^2$，因式分解得 $(a+b)(a-b)=b(a-b)$，两边同除以 $a-b$ 得 $a+b=b$，代回 $a=b$ 得 $2b=b$，最后同除以非零的 $b$ 得 $2=1$。

## 参考解答

<details>
<summary>展开第 1 题解答</summary>

原命题写为

$$
\forall r\in R\,\exists s\in S,\ \bigl(O(s)\land C(r,s)\bigr).
$$

逐层应用量词否定规则与德·摩根律 $\neg(P\land Q)\iff(\neg P\lor\neg Q)$，得其否定为

$$
\exists r\in R\,\forall s\in S,\ \bigl(\neg O(s)\lor\neg C(r,s)\bigr).
$$

用自然语言叙述：存在至少一个请求，对它而言，每一台服务器要么不在线，要么无法处理该请求（或者两者同时发生）。

</details>

<details>
<summary>展开第 2 题解答</summary>

拆成两个方向证明。

**充分性（$n$ 为奇数 $\implies 8\mid(n^2-1)$）。** 设 $n=2k+1$（$k\in\mathbb{Z}$），则

$$
n^2-1=(2k+1)^2-1=4k^2+4k=4k(k+1).
$$

因为 $k$ 与 $k+1$ 是两个相邻整数，必有一个为偶数，所以 $2\mid k(k+1)$，从而 $8\mid 4k(k+1)=n^2-1$。

**必要性（$8\mid(n^2-1)\implies n$ 为奇数）。** 若 $8\mid(n^2-1)$，则存在整数 $q$ 使 $n^2=8q+1=2(4q)+1$，故 $n^2$ 为奇数。改用逆否命题：若 $n$ 为偶数，则 $n=2m$，于是 $n^2=4m^2$ 为偶数，与 $n^2$ 为奇数矛盾。因此 $n$ 必为奇数。

</details>

<details>
<summary>展开第 3 题解答</summary>

(a) 反设 $\log_2 3\in\mathbb{Q}$。因为 $2^1=2 < 3$，所以 $\log_2 3>1>0$，从而存在正整数 $a,b\in\mathbb{Z}_{>0}$ 使得 $\log_2 3 = a/b$。按对数定义改写为 $2^{a/b}=3$，两边同取 $b$ 次幂得

$$
2^a = 3^b.
$$

因为 $a\ge 1$，左端 $2^a$ 是偶数；而右端 $3^b$ 是若干个奇数的乘积，必为奇数。偶数不可能等于奇数，矛盾。故 $\log_2 3$ 是无理数。

(b) 错在「两边同除以 $a-b$」这一步。题设 $a=b$ 意味着 $a-b=0$，而实数乘法消去律 $x\cdot c=y\cdot c\implies x=y$ 要求公因子 $c\ne 0$。除以零属于非法操作，使得此后的结论全部失效。

</details>

---

[返回目录](README.md) · [下一讲：普通归纳法 →](02-ordinary-induction.md)
