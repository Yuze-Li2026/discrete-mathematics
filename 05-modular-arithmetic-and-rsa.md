---
title: "第 5 讲　同余、模逆元与 RSA"
lecture: 5
part: "一、证明与数论"
tags:
  - 离散数学
  - MIT-6042J
  - 证明与数论
  - 数论
  - 密码学
aliases:
  - "同余、模逆元与 RSA"
  - "L05"
  - "同余"
  - "欧拉定理"
  - "费马小定理"
  - "CRT"
  - "RSA"
---

# 第 5 讲　同余、模逆元与 RSA

> 对应原课：[MIT OCW 视频](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-5-number-theory-ii/) · 官方教材：[第 4 章 数论](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap04/) · 前置：[第 4 讲](04-divisibility-gcd-and-euclidean-algorithm.md)（贝祖等式与互素）

爱丽丝想通过一条全程被窃听的公开信道给鲍勃发送机密消息，但两人此前从未见过面，也没有事先约定过共享密钥。传统对称加密要求收发双方先秘密交换同一把钥匙，在开放网络里难以解决「密钥分发」难题。公钥密码学换了一种思路：鲍勃公开一把**只负责上锁的公钥**，任何人都能用它把明文锁成密文，但只有掌握对应**私钥**的鲍勃才能在合理时间内解开。支撑 RSA 公钥密码系统的数学引擎，正是模算术与欧拉定理。

## 同余关系、消去律与模逆元

设正整数 $m\ge 1$（称为**模数**）。对整数 $a,b\in\mathbb{Z}$，若 $m\mid(a-b)$，则称 $a$ 与 $b$ **模 $m$ 同余（congruent modulo $m$）**，记作

$$
a\equiv b\pmod m.
$$

等价地说，$a$ 与 $b$ 除以 $m$ 有相同的余数，即 $(a\bmod m)=(b\bmod m)$。同余关系满足自反性（$a\equiv a$）、对称性（$a\equiv b\implies b\equiv a$）和传递性（$a\equiv b\land b\equiv c\implies a\equiv c$）。

**与四则运算的相容性。** 若 $a\equiv a'\pmod m$ 且 $b\equiv b'\pmod m$，则

$$
a\pm b\equiv a'\pm b'\pmod m, \qquad ab\equiv a'b'\pmod m,
$$

且对任意非负整数 $k\in\mathbb{N}$，有 $a^k\equiv (a')^k\pmod m$。其中乘法相容性的验证只需一行：

$$
ab-a'b'=(a-a')b+a'(b-b'),
$$

因 $m$ 分别整除 $a-a'$ 与 $b-b'$，故 $m$ 整除它们的线性组合 $ab-a'b'$；幂次相容性则由对 $k$ 做普通归纳立得。这一性质允许我们在连加、连乘和求幂的**每一步中间结果**上随时取模，把数值压在 $[0,m-1]$ 之内。

**除法不能照搬：模逆元与一般消去律。** 在普通实数里，非零因子可以两边直接消去；在模算术中却不一定成立。例如 $2\cdot 1\equiv 2\cdot 4\pmod 6$ 为真，但把 $2$ 消去后得到 $1\equiv 4\pmod 6$ 为假。能否消去乘因子，取决于它与模数的最大公约数。

**定理（模逆元存在与唯一性）。** 设 $m\ge 1$，整数 $a$ 在模 $m$ 下存在**乘法逆元**（即存在整数 $x$ 使 $ax\equiv 1\pmod m$），**当且仅当** $\gcd(a,m)=1$。当逆元存在时，它在模 $m$ 意义下唯一。

**证明。** $ax\equiv 1\pmod m$ 等价于存在整数 $y$ 使 $ax+my=1$。由[第 4 讲](04-divisibility-gcd-and-euclidean-algorithm.md)的贝祖定理，整数线性组合 $ax+my$ 能取到 $1$ 当且仅当 $\gcd(a,m)\mid 1$，即 $\gcd(a,m)=1$。若 $x_1,x_2$ 都是 $a$ 的模 $m$ 逆元，则

$$
x_1\equiv x_1(ax_2)=(x_1a)x_2\equiv x_2\pmod m,
$$

故逆元在模 $m$ 下唯一。$\square$

例如模 $26$ 下，$\gcd(7,26)=1$；计算 $7\cdot 15=105=4\cdot 26+1\equiv 1\pmod{26}$，可知 $15$ 是 $7$ 模 $26$ 的唯一逆元。

**定理（一般消去律）。** 设 $m\ge 1$，$g=\gcd(c,m)$。对任意整数 $a,b$，有

$$
ac\equiv bc\pmod m \iff a\equiv b\pmod{m/g}.
$$

**证明。** $ac\equiv bc\pmod m$ 等价于 $m\mid c(a-b)$，两边约去公因子 $g$ 后等价于 $(m/g)\mid(c/g)(a-b)$。因为 $\gcd(c/g,\ m/g)=1$，由[第 4 讲](04-divisibility-gcd-and-euclidean-algorithm.md)的互素整除引理，这当且仅当 $(m/g)\mid(a-b)$，即 $a\equiv b\pmod{m/g}$。$\square$

特别地，当 $\gcd(c,m)=1$ 时，$m/g=m$，可以直接两边消去 $c$ 而保持模数不变；当 $g>1$ 时，消去 $c$ 的代价是**模数必须同步除以 $g$**。回头看前面的反例：$2\cdot 1\equiv 2\cdot 4\pmod 6$ 消去 $2$ 后，模数 $6$ 除以 $\gcd(2,6)=2$ 变为 $3$，得到完全正确的同余式 $1\equiv 4\pmod 3$。

## 欧拉函数、欧拉定理与费马小定理

对整数 $m\ge 2$，收集 $\{1,2,\ldots,m-1\}$ 中所有与 $m$ 互素的整数（即模 $m$ 下的全部可逆代表元），记为集合

$$
\mathbb{Z}_m^*=\{k\in\{1,2,\ldots,m-1\} : \gcd(k,m)=1\}.
$$

**欧拉函数（Euler's totient function）** $\varphi(m)$ 定义为 $\mathbb{Z}_m^*$ 的元素个数 $\varphi(m)=\lvert\mathbb{Z}_m^*\rvert$（并约定 $\varphi(1)=1$）。

**定理（欧拉定理，Euler's Theorem）。** 对任意整数 $m\ge 2$ 与任意满足 $\gcd(a,m)=1$ 的整数 $a$，都有

$$
a^{\varphi(m)}\equiv 1\pmod m.
$$

**证明（双射法）。** 定义映射 $f:\mathbb{Z}_m^*\to\mathbb{Z}_m^*$ 为 $f(k)=(ak)\bmod m$。分四步验证：

1. **良定义性（像落回 $\mathbb{Z}_m^*$）。** 任取 $k\in\mathbb{Z}_m^*$，已知 $\gcd(a,m)=1$ 且 $\gcd(k,m)=1$。若存在素数 $p$ 同时整除 $ak$ 与 $m$，由欧几里得引理必有 $p\mid a$ 或 $p\mid k$，与两者皆与 $m$ 互素矛盾。故 $\gcd(ak,m)=1$。由余数约简引理，$\gcd(f(k),m)=\gcd(ak,m)=1$，因此 $f(k)\in\{1,\ldots,m-1\}$ 且与 $m$ 互素，即 $f(k)\in\mathbb{Z}_m^*$。
2. **单射性。** 若 $f(k_1)=f(k_2)$，则 $ak_1\equiv ak_2\pmod m$。由于 $\gcd(a,m)=1$，由消去律得 $k_1\equiv k_2\pmod m$。又 $k_1,k_2\in\{1,\ldots,m-1\}$，故 $k_1=k_2$。
3. **满射性（置换）。** $f$ 是有限集合 $\mathbb{Z}_m^*$ 到自身的单射，像集与定义域大小相等，因此 $f$ 必为双射。也就是说，当 $k$ 遍历 $\mathbb{Z}_m^*$ 时，$f(k)$ 恰好把 $\mathbb{Z}_m^*$ 中的元素重新排列了一遍。
**4. 乘积消去。** 将 $\mathbb{Z}_m^*$ 中全部 $\varphi(m)$ 个元素相乘，记 $P=\prod_{k\in\mathbb{Z}_m^*} k$。由于 $\{f(k) : k\in\mathbb{Z}_m^*\}=\mathbb{Z}_m^*$ 且 $f(k)\equiv ak\pmod m$，有

$$
a^{\varphi(m)}P=\prod_{k\in\mathbb{Z}_m^*}(ak)\equiv \prod_{k\in\mathbb{Z}_m^*} f(k)=\prod_{k\in\mathbb{Z}_m^*} k=P\pmod m.
$$

同第 1 步的欧几里得引理论证，因为 $P$ 的每个因子 $k$ 都与 $m$ 互素，所以 $\gcd(P,m)=1$。两边消去 $P$，立得 $a^{\varphi(m)}\equiv 1\pmod m$。$\square$

**推论（费马小定理，Fermat's Little Theorem）。** 设 $p$ 为素数。因为 $\{1,2,\ldots,p-1\}$ 中每个数都与 $p$ 互素，故 $\varphi(p)=p-1$。于是对任意满足 $p\nmid a$ 的整数 $a$，都有

$$
a^{p-1}\equiv 1\pmod p.
$$

进一步地，对**任意**整数 $a$（无论是否被 $p$ 整除），都有 $a^p\equiv a\pmod p$：当 $p\nmid a$ 时给上式同乘 $a$ 即可；当 $p\mid a$ 时两边皆同余于 $0$。

**欧拉函数的两类基本公式。**

- **素数幂 $\varphi(p^k)=p^k-p^{k-1}$（$p$ 为素数，$k\ge 1$）：** 在 $\{1,2,\ldots,p^k\}$ 中，与 $p^k$ 不互素的数恰好是 $p$ 的倍数（$p,2p,\ldots,p^{k-1}\cdot p$），共有 $p^{k-1}$ 个，减去即得 $p^k-p^{k-1}$。
- **两不同素数之积 $\varphi(pq)=(p-1)(q-1)$（$p\ne q$ 为素数）：** 在 $\{1,2,\ldots,pq\}$ 这 $pq$ 个整数中，$p$ 的倍数有 $q$ 个（$p,2p,\ldots,qp$），$q$ 的倍数有 $p$ 个（$q,2q,\ldots,pq$），两者恰好重叠在唯一的公共倍数 $pq$ 上。剔除这些与 $pq$ 有公因子的数后，剩余个数为 $pq-q-p+1=(p-1)(q-1)$。

**定理（二元中国剩余定理，Chinese Remainder Theorem，简称 CRT）。** 设正整数 $m,n\ge 1$ 满足 $\gcd(m,n)=1$。对任意整数 $a,b$，同余方程组

$$
x\equiv a\pmod m, \qquad x\equiv b\pmod n
$$

在模 $mn$ 下存在**唯一**解。

**证明。**

**存在性。** 因 $\gcd(m,n)=1$，由贝祖等式存在整数 $s,t$ 使得 $sm+tn=1$。构造

$$
x_0=b\cdot sm + a\cdot tn.
$$

对模 $m$ 取余：$sm\equiv 0\pmod m$ 且 $tn=1-sm\equiv 1\pmod m$，故 $x_0\equiv a\pmod m$。对模 $n$ 取余：$tn\equiv 0\pmod n$ 且 $sm=1-tn\equiv 1\pmod n$，故 $x_0\equiv b\pmod n$。

**唯一性。** 若 $x_1,x_2$ 均为方程组的解，则 $m\mid(x_1-x_2)$ 且 $n\mid(x_1-x_2)$。写 $x_1-x_2=mk$，于是 $n\mid mk$。因 $\gcd(m,n)=1$，由互素整除引理得 $n\mid k$，故 $mn\mid(x_1-x_2)$，即 $x_1\equiv x_2\pmod{mn}$。$\square$

顺带一提，把 $\mathbb{Z}_{mn}^*$ 中的元素映射到 $\mathbb{Z}_m^*\times\mathbb{Z}_n^*$（$x\mapsto(x\bmod m,\ x\bmod n)$），由二元中国剩余定理可知这是一个双射，从而直接推出欧拉函数的积性：当 $\gcd(m,n)=1$ 时，$\varphi(mn)=\varphi(m)\varphi(n)$。

## RSA 公钥密码系统的构造与完整正确性证明

有了 $\varphi(pq)=(p-1)(q-1)$、模逆元和费马小定理，RSA 系统的构造只需三步：

1. **密钥生成（鲍勃执行）：**
   - 秘密选取两个互不相同的大素数 $p\ne q$，计算模数 $N=pq$ 与 $\varphi(N)=(p-1)(q-1)$；
   - 选取满足 $1 < e < \varphi(N)$ 且 $\gcd(e,\varphi(N))=1$ 的整数 $e$ 作为**加密指数**；
   - 用扩展欧几里得算法求出 $e$ 在模 $\varphi(N)$ 下的逆元 $d\in\{1,\ldots,\varphi(N)-1\}$，满足 $ed\equiv 1\pmod{\varphi(N)}$，作为**解密指数**；
   - 公开**公钥 $(e,N)$**，严格保密**私钥 $d$**（以及 $p,q,\varphi(N)$）。
2. **加密（爱丽丝执行）：** 将明文编码为整数 $m\in\{0,1,\ldots,N-1\}$，计算密文 $c=m^e\bmod N$。
3. **解密（鲍勃执行）：** 收到密文 $c$ 后，计算 $c^d\bmod N=(m^e)^d\bmod N=m^{ed}\bmod N$。

**定理（RSA 解密正确性，覆盖全部明文）。** 设 $p,q$ 是互不相同的素数，$N=pq$，且正整数 $e,d$ 满足 $ed\equiv 1\pmod{(p-1)(q-1)}$。对**所有**明文 $m\in\{0,1,\ldots,N-1\}$（包括与 $N$ 不互素的情形，即 $p\mid m$ 或 $q\mid m$），都有

$$
m^{ed}\bmod N=m.
$$

**证明。** 注意这里**不能**只套用欧拉定理：欧拉定理要求 $\gcd(m,N)=1$，而当 $m$ 是 $p$ 或 $q$ 的倍数时该条件并不满足。下面通过分别模 $p$ 与模 $q$ 给出覆盖全部 $m\in\mathbb{Z}$ 的完整证明。

因为 $ed\equiv 1\pmod{(p-1)(q-1)}$ 且 $e,d\ge 1$，存在非负整数 $r\ge 0$ 使得

$$
ed=1+r(p-1)(q-1).
$$

先证对任意整数 $m$ 都有 $m^{ed}\equiv m\pmod p$，按 $p$ 是否整除 $m$ 分两种情形：

**情形 1（$p\mid m$）：** 此时 $m\equiv 0\pmod p$。因为 $ed\ge 1$，故 $m^{ed}\equiv 0^{ed}=0\equiv m\pmod p$。

**情形 2（$p\nmid m$）：** 由费马小定理，有 $m^{p-1}\equiv 1\pmod p$。于是

$$
m^{ed}=m^{1+r(p-1)(q-1)}=m\cdot\bigl(m^{p-1}\bigr)^{r(q-1)}\equiv m\cdot 1^{r(q-1)}=m\pmod p.
$$

完全对称地，把 $p$ 与 $q$ 互换，同样对任意整数 $m$ 得到 $m^{ed}\equiv m\pmod q$。

因此，$p\mid(m^{ed}-m)$ 且 $q\mid(m^{ed}-m)$。由于 $p$ 与 $q$ 是两个不同素数，$\gcd(p,q)=1$，由互素整除引理（或二元中国剩余定理的唯一性）可得 $pq\mid(m^{ed}-m)$，即

$$
m^{ed}\equiv m\pmod N.
$$

最后，因为明文满足 $0\le m < N$，取模 $N$ 的标准余数必精确还原为 $m$，即 $c^d\bmod N=m^{ed}\bmod N=m$。$\square$

```mermaid
flowchart LR
    KG["密钥生成：选素数 p, q，算 N = pq 与 phi(N) = (p-1)(q-1)"] -->|"选 e 与 phi(N) 互素，求 ed = 1 mod phi(N)"| KEY["公开公钥 (e, N)，保密私钥 d"]
    M["明文 m"] -->|"爱丽丝用公钥加密：c = m^e mod N"| C["密文 c"]
    C -->|"鲍勃用私钥解密：c^d mod N"| M2["还原明文 m"]
    KEY -.->|"提供 (e, N)"| M
    KEY -.->|"提供 d"| C
```

**安全性与工程注记。** RSA 实用性的根源在于计算难度的不对称：已知 $(e,N)$ 或 $(d,N)$ 时，借助下一节的重复平方求幂，加密与解密只需 $O(\log N)$ 次模乘，在数千比特规模下只需毫秒级；而窃听者只知道公开的 $(e,N)$，一种恢复私钥的方法是先求出 $\varphi(N)=(p-1)(q-1)$，在已知 $N=pq$ 时知道 $\varphi(N)$ 与直接把 $N$ 分解出素因子 $p,q$ 难度等价（因为 $p+q=N-\varphi(N)+1$，解二次方程立得 $p,q$），但这只是说明分解足以求出私钥，并不证明恢复私钥或反演 RSA 与整数分解在一般情形下等价。此外，此处展示的「教科书 RSA」是确定性的（相同明文总产生相同密文）且保持乘法结构（$(m_1m_2)^e\equiv m_1^em_2^e\pmod N$），实际应用需使用经过审查的标准协议和库，例如 [RFC 8017 的 RSAES-OAEP](https://www.rfc-editor.org/rfc/rfc8017.html#section-7.1)，其安全性依赖参数与实现条件；不能直接使用本讲的教科书算法加密真实数据。

## 完整例题　手算 RSA 与重复平方求幂

**例题一（手算完整 RSA 加解密）。** 取两个小素数 $p=5,\ q=11$，完整演练一次密钥生成、加密和解密。

1. **密钥生成。** $N=5\cdot 11=55$，$\varphi(N)=(5-1)(11-1)=40$。选公开指数 $e=3$，验证 $\gcd(3,40)=1$。求 $3d\equiv 1\pmod{40}$：由 $40=13\cdot 3+1$ 得 $(-13)\cdot 3+40=1$，故取最小正代表元 $d=(-13)\bmod 40=27$。立即验算：$3\cdot 27=81=2\cdot 40+1\equiv 1\pmod{40}$。公钥为 $(3,55)$，私钥为 $d=27$。
2. **加密明文 $m=7$。** 计算 $c=7^3\bmod 55=343\bmod 55=13$（因 $6\cdot 55=330$，$343-330=13$）。
**3. 解密密文 $c=13$。** 计算 $13^{27}\bmod 55$。把指数 $27$ 写成二进制：$27=16+8+2+1=(11011)_2$。依次反复平方并对 $55$ 取余：

- $13^1\equiv 13\pmod{55}$；
- $13^2=169=3\cdot 55+4\equiv 4\pmod{55}$；
- $13^4\equiv 4^2=16\pmod{55}$；
- $13^8\equiv 16^2=256=4\cdot 55+36\equiv 36\pmod{55}$；
- $13^{16}\equiv 36^2=1296=23\cdot 55+31\equiv 31\pmod{55}$。

把对应二进制位为 $1$ 的幂次逐个相乘并随时取模：

$$
13^{27}=13^{16}\cdot 13^8\cdot 13^2\cdot 13^1\equiv 31\cdot 36\cdot 4\cdot 13\pmod{55}.
$$

逐步化简：$31\cdot 36=1116=20\cdot 55+16\equiv 16$；$16\cdot 4=64\equiv 9$；$9\cdot 13=117=2\cdot 55+7\equiv 7\pmod{55}$。解密精确还原出明文 $m=7$。

**例题二（重复平方求幂表）。** 计算 $3^{13}\bmod 17$。

若按定义连乘 $12$ 次，遇上几百位的大指数根本无法完成。**重复平方求幂（repeated squaring）**把指数 $e$ 写成二进制，通过反复平方生成 $a^{2^0},a^{2^1},a^{2^2},\ldots\pmod m$，再把对应二进制位为 $1$ 的项乘起来。

这里 $13=8+4+1=(1101)_2$，逐行追踪如下：

| 幂次 $2^i$ | $13$ 的二进制位 | $3^{2^i}\bmod 17$ 的递推计算 | 是否参与乘积 |
| :---: | :---: | --- | :---: |
| $1$ | $1$ | $3^1\equiv 3\pmod{17}$ | 是 |
| $2$ | $0$ | $3^2\equiv 9\pmod{17}$ | 否 |
| $4$ | $1$ | $3^4\equiv 9^2=81=4\cdot 17+13\equiv 13\pmod{17}$ | 是 |
| $8$ | $1$ | $3^8\equiv 13^2=169=9\cdot 17+16\equiv 16\pmod{17}$ | 是 |

将选中行相乘并随时取模（注意到 $16\equiv -1\pmod{17}$ 可进一步简化手算）：

$$
3^{13}=3^8\cdot 3^4\cdot 3^1\equiv 16\cdot 13\cdot 3\equiv (-1)\cdot 39=-39\equiv 12\pmod{17}.
$$

计算 $a^e\bmod m$（$e\ge 1$）时，重复平方只需 $\lfloor\log_2 e\rfloor$ 次平方运算与至多 $\lfloor\log_2 e\rfloor$ 次乘法运算，总模乘次数为 $O(\log e)$；且每步乘法前先取余，保证所有中间乘积严格小于 $m^2$，绝不会出现天文数字溢出。

## 模运算常见误区检查

做模算术推导或编程实现时，先核对以下四条易错边界：

- **求出逆元必须回代验算。** 扩展欧几里得表的正负号极易抄错，求出 $x$ 后立刻验证 $ax\bmod m=1$。
- **消去不互素的公因子必须同步改模数。** 由 $ac\equiv bc\pmod m$ 消去 $c$ 得到的是 $a\equiv b\pmod{m/\gcd(c,m)}$；若原题要求在模 $m$ 下列出全部解，别忘了把模 $m/g$ 的解扩展回模 $m$ 下的 $g$ 个剩余类。
- **使用欧拉定理或费马小定理前先验前提。** 欧拉定理要求 $\gcd(a,m)=1$；费马小定理要求 $p$ 是**素数**且 $p\nmid a$。底数与模数有公因子时强行套用会得出错误结果（例如 $\gcd(2,6)=2\ne 1$，而 $2^{\varphi(6)}=2^2=4\not\equiv 1\pmod 6$）。
- **指数降幂的模数是 $\varphi(m)$，绝不是 $m$。** 当 $\gcd(a,m)=1$ 时，由 $a^{\varphi(m)}\equiv 1\pmod m$ 可把指数 $k$ 化简为 $k\bmod\varphi(m)$，但**不能**把指数按 $m$ 取余。例如模 $5$ 下 $\varphi(5)=4$，$2^4\equiv 1\pmod 5$，所以 $2^5=2^{4+1}\equiv 2^1=2\pmod 5$，而不是 $2^0=1$。

> [!WARNING]
> **本讲核心与高频避坑：** 模算术中最常见的三类错法：(1) 未验证 $\gcd(c,m)=1$ 就直接消去因子 $c$；(2) 使用欧拉定理 $a^{\varphi(m)}\equiv 1\pmod m$ 前忘了检查底数与模数互素；(3) 化简大指数时把指数对模数 $m$ 取余，而不是对 $\varphi(m)$ 取余。

## 本讲练习

1. **线性同余**　解同余方程 $21x\equiv 15\pmod{30}$，列出模 $30$ 下的全部互不等价解。
2. **欧拉定理降幂**　利用欧拉定理计算 $7^{2026}\bmod 15$。
3. **中国剩余定理与 RSA 参数检验**　(a) 求同余方程组 $x\equiv 2\pmod 5$ 与 $x\equiv 3\pmod 7$ 在模 $35$ 下的唯一解。(b) 在 RSA 中取 $p=5,\ q=11$，若有人误选公开指数 $e=4$，这套参数为何无法正常工作？请用具体明文举例说明。

## 参考解答

<details>
<summary>展开第 1 题解答</summary>

$g=\gcd(21,30)=3$，且 $3\mid 15$，故方程在模 $30$ 下有 $3$ 个互不等价解。将系数、右端与模数同时除以 $3$，原方程等价于

$$
7x\equiv 5\pmod{10}.
$$

因为 $7\cdot 3=21\equiv 1\pmod{10}$，两边同乘 $3$ 得 $x\equiv 15\equiv 5\pmod{10}$。将通解 $x=5+10t$（$t\in\mathbb{Z}$）还原到模 $30$ 的代表元 $\{0,1,\ldots,29\}$ 中，取 $t=0,1,2$ 得到全部 $3$ 个解：

$$
x\equiv 5,\ 15,\ 25\pmod{30}.
$$

验算：$21\cdot 5=105\equiv 15$，$21\cdot 15=315\equiv 15$，$21\cdot 25=525\equiv 15\pmod{30}$。

</details>

<details>
<summary>展开第 2 题解答</summary>

先检查互素条件与计算 $\varphi(15)$：$\gcd(7,15)=1$，且 $15=3\cdot 5$ 为两个不同素数之积，故

$$
\varphi(15)=(3-1)(5-1)=8.
$$

由欧拉定理，$7^8\equiv 1\pmod{15}$。将指数 $2026$ 对 $8$ 做带余除法：$2026=253\cdot 8+2$。于是

$$
7^{2026}=\bigl(7^8\bigr)^{253}\cdot 7^2\equiv 1^{253}\cdot 49=49=3\cdot 15+4\equiv 4\pmod{15}.
$$

故 $7^{2026}\bmod 15=4$。

</details>

<details>
<summary>展开第 3 题解答</summary>

(a) 因为 $\gcd(5,7)=1$，由二元中国剩余定理，方程组在模 $35$ 下有唯一解。先求 $5$ 与 $7$ 的贝祖等式：$3\cdot 5+(-2)\cdot 7=1$。套用构造公式：

$$
x_0=3\cdot(3\cdot 5)+2\cdot((-2)\cdot 7)=45-28=17.
$$

验算：$17\bmod 5=2$，$17\bmod 7=3$，且 $0\le 17 < 35$，故唯一解为 $x\equiv 17\pmod{35}$。

(b) 当 $p=5,\ q=11$ 时，$N=55$，$\varphi(N)=4\cdot 10=40$。选 $e=4$ 违背了 $\gcd(e,\varphi(N))=1$ 的核心要求（$\gcd(4,40)=4\ne 1$）：

一方面，同余方程 $4d\equiv 1\pmod{40}$ 无解（$4\nmid 1$），根本不存在合法的私钥指数 $d$。

另一方面，加密映射 $m\mapsto m^4\bmod 55$ 本身不再是单射，信息在加密时已经不可逆地丢失。例如取两个不同明文 $m_1=2$ 与 $m_2=53\equiv -2\pmod{55}$，它们加密后得到完全相同的密文：

$$
2^4\bmod 55=16, \qquad 53^4\equiv(-2)^4=16\pmod{55}
$$

（类似地，$m=1$ 与 $m=54$ 都会加密为 $1$）。即使拥有无限算力，也无法仅凭密文 $16$ 唯一还原出原始明文。

</details>

---

[← 上一讲：整除、最大公约数与欧几里得算法](04-divisibility-gcd-and-euclidean-algorithm.md) · [返回目录](README.md) · [下一讲：图论与着色 →](06-graph-theory-and-coloring.md)
