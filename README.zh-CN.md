---
title: "离散数学 · MIT 6.042J 中文讲义"
tags:
  - 离散数学
  - MIT-6042J
  - MOC
aliases:
  - "离散数学首页"
  - "MIT 6.042J"
  - "课程目录"
  - "MOC"
---

# 离散数学 · MIT 6.042J 中文讲义

> [English](README.md) · **中文** · [在线交互式讲义阅读器 (GitHub Pages)](https://yuze-li2026.github.io/discrete-mathematics/)

[![Online Reader](https://img.shields.io/badge/Online%20Reader-GitHub%20Pages%20(KaTeX)-0f766e.svg)](https://yuze-li2026.github.io/discrete-mathematics/)
[![CI](https://github.com/Yuze-Li2026/discrete-mathematics/actions/workflows/ci.yml/badge.svg)](https://github.com/Yuze-Li2026/discrete-mathematics/actions/workflows/ci.yml)
[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-1b3b6f.svg)](LICENSE.md)
[![Lectures: 25](https://img.shields.io/badge/MIT%206.042J-25%20Lectures-9a3412.svg)](#课程目录)

基于 MIT OpenCourseWare《计算机科学数学》（6.042J / 18.062J，2010 年秋季）整理的中文自学讲义，完整覆盖原课全部 25 讲，并将官方教材中的状态机、生成函数与无限集合并入对应讲次。全书围绕**证明与数论**、**图论与算法**、**求和、递推与计数**以及**离散概率**四大模块展开。支持零安装[在线 KaTeX + Mermaid 阅读器](https://yuze-li2026.github.io/discrete-mathematics/)（含全文搜索、目录导航、进度追踪与一键展开练习解答）。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/mit-6042j-map-dark.svg" />
  <img src="assets/mit-6042j-map.svg" alt="MIT 6.042J 4-Module Course Map" width="100%" />
</picture>

## 阅读与自学方式

每讲为独立的自包含 Markdown 文档，按「动机与问题建模 $\to$ 核心定义与严密证明 $\to$ 完整演算例题与常见陷阱 $\to$ 渐进练习与折叠解答」组织，文首附有 MIT OCW 视频与教材直达链接，文末附有跨讲导航。数学公式采用标准 LaTeX 语法（行内 `$...$`、行间 `$$...$$`），图论与递推等章节配有 GitHub 原生 Mermaid 图示，适合在 GitHub、Obsidian、Typora、VS Code 中直接阅读。

**配套速查与校验工具：**

- [全书核心定理与公式速查](CHEATSHEET.md)：一页浓缩 25 讲高频定理、分布矩表、尾界公式与常见陷阱；
- [术语对照与符号约定](GLOSSARY.md)：中英文术语对照与全书统一符号表，便于配合英文原课使用；
- [docs/math 本地校验脚本](tools/check_docs.py) 与 [数值演算复核脚本](tools/verify_math.py)：执行 `python tools/check_docs.py` 与 `python tools/verify_math.py` 可一键检验全部链接、公式渲染规范与核心数值例题。

**知识主线与模块衔接：** 四大模块并非彼此孤立，而是层层复用——第 1–3 讲建立的良序原理、归纳法与状态机不变量贯穿全书；第 4–5 讲的欧几里得算法与模算术通向 RSA；第 6 讲的二分图二着色直接驱动第 9 讲 Beneš 网络的无拥塞路由，第 6 讲与第 8 讲的树和握手定理共同推导出第 10 讲平面图欧拉公式与 6 着色；第 12–15 讲的调和数、积分估和与线性递推，又成为第 22 讲集卡问题与第 25 讲赌徒破产的直接工具。

```mermaid
flowchart LR
    subgraph P1["一、证明与数论（01–05）"]
        L13["01–03 逻辑、归纳、良序与状态机"] --> L45["04–05 欧几里得、贝祖与 RSA"]
    end
    subgraph P2["二、图论与算法（06–11）"]
        L68["06–08 着色、匹配、树与 MST"] --> L911["09–11 网络、平面图与偏序调度"]
    end
    subgraph P3["三、求和、递推与计数（12–17）"]
        L1215["12–15 调和数、渐近、Akra-Bazzi 与线性递推"] --> L1617["16–17 计数法则、生成函数与不可数集"]
    end
    subgraph P4["四、离散概率（18–25）"]
        L1821["18–21 概率空间、贝叶斯、独立性与分布"] --> L2225["22–25 期望、方差、Chernoff 与 PageRank"]
    end
    L13 --> L68
    L13 --> L1215
    L68 -->|"握手定理与二着色"| L2225
    L1215 -->|"调和数与线性递推"| L2225
    L1617 --> L1821
```

**建议学习节奏：** 按讲次顺序通读推导，遇到「完整例题」先遮住步骤自己演算，再独立完成「本讲练习」（每讲 3–4 题，覆盖计算、证明与反例诊断）并核对「参考解答」；每学完 2–3 讲，可结合下方折叠区中的 MIT 官方习题课、作业与历年试卷做综合检验。

## 课程目录

### 一、证明与数论

| 讲次与主题 | 核心内容与关键定理 |
| --- | --- |
| [第 01 讲　命题、量词与证明](01-propositions-quantifiers-and-proofs.md) | 蕴含与空真、德·摩根律、量词顺序与否定、五种证明策略、$\sqrt{2}$ 无理性、无效推理诊断 |
| [第 02 讲　普通归纳法](02-ordinary-induction.md) | 普通归纳模板、加强归纳假设（L 形骨牌密铺）、良序原理与等价性、「所有马同色」断点分析 |
| [第 03 讲　强归纳、结构归纳与不变量](03-strong-structural-induction-and-invariants.md) | 强归纳与多基础情形、拆石堆游戏、结构归纳（满二叉树与匹配括号）、状态机不变量与终止性 |
| [第 04 讲　整除、最大公约数与欧几里得算法](04-divisibility-gcd-and-euclidean-algorithm.md) | 带余除法定理、欧几里得算法两步减半、贝祖等式与 Pulverizer、水桶量水、算术基本定理、线性同余 |
| [第 05 讲　同余、模逆元与 RSA](05-modular-arithmetic-and-rsa.md) | 模算术与一般消去律、欧拉函数与欧拉定理双射证明、费马小定理、二元中国剩余定理、RSA 与平方求幂 |

### 二、图论与算法

| 讲次与主题 | 核心内容与关键定理 |
| --- | --- |
| [第 06 讲　图论与着色](06-graph-theory-and-coloring.md) | 冲突建模、握手定理、常见图类与图同构、色数上下界、贪心着色与 Brooks 定理、二分图无奇环判据 |
| [第 07 讲　匹配与稳定匹配](07-matching-and-stable-marriage.md) | Hall 婚姻定理完整证明与度受限推论、Berge 增广路定理、Gale–Shapley 稳定性与单方最优性、稳定室友反例 |
| [第 08 讲　连通性、树与最小生成树](08-connectivity-trees-and-mst.md) | 游走与路径、割点与桥、树的五条等价刻画、割性质与安全边、Kruskal / Prim 算法、MST 与最短路径树辨析 |
| [第 09 讲　通信网络](09-communication-networks.md) | 置换路由与四大性能指标、完全二叉树、二维网格、蝶形网络 $\Theta(\sqrt{N})$ 拥塞证明、Beneš 网络无拥塞二着色证明 |
| [第 10 讲　欧拉回路、哈密顿路径与有向图](10-euler-hamilton-digraphs-and-planarity.md) | 欧拉回路构造证明、哈密顿路径障碍、竞赛图与鸡王定理、邻接矩阵幂与 BFS、平面图欧拉公式与 6 着色 |
| [第 11 讲　关系、偏序与任务调度](11-relations-partial-orders-and-scheduling.md) | 等价关系与划分、偏序与哈斯图、DAG 拓扑排序、Mirsky 最长链定理、Erdős–Szekeres 定理、Brent 并行调度界 |

### 三、求和、递推与计数

| 讲次与主题 | 核心内容与关键定理 |
| --- | --- |
| [第 12 讲　有限和与精确计算](12-sums-and-closed-forms.md) | 扰动法与等比级数、望远镜求和与幂和、求导法、双重和换序、叠书问题与调和数 $H_n$ |
| [第 13 讲　估和与渐近记号](13-estimating-sums-and-asymptotics.md) | 积分估和法（递增与递减）、调和数分块与欧拉常数、斯特林公式与罗宾斯界、六大渐近记号与常见陷阱 |
| [第 14 讲　分治递推](14-divide-and-conquer-recurrences.md) | 递归树与主定理、Akra–Bazzi 定理（不等分、取整与对数间隙）、中位数的中位数、代入法与加强假设技巧 |
| [第 15 讲　常系数线性递推](15-linear-recurrences.md) | 齐次特征方程与重根、斐波那契比内公式、非齐次特解猜想表、共振规则与代换本质 |
| [第 16 讲　计数法则一](16-counting-rules-i.md) | 双射法则、广义乘法与除法法则、四类核心模型、隔板法双射证明、禁止相邻选座、扑克牌型重复计数诊断 |
| [第 17 讲　计数法则二](17-counting-rules-ii.md) | 广义抽屉原理与 $R(3,3)=6$、容斥原理与错排、二项式定理与双计数；补充阅读：生成函数与 Cantor 对角线法 |

### 四、离散概率

| 讲次与主题 | 核心内容与关键定理 |
| --- | --- |
| [第 18 讲　从随机实验到概率空间](18-probability-spaces.md) | 离散概率公理、等可能误区、容斥与并集上界（Boole 不等式）、四步概率树法、有放回与无放回、非传递骰子 |
| [第 19 讲　条件概率、全概率和贝叶斯公式](19-conditional-probability-and-bayes.md) | 条件概率与一般乘法法则、检察官谬误、全概率与贝叶斯公式、基础率谬误、三门问题生成机制与两孩悖论 |
| [第 20 讲　独立性](20-independence.md) | 独立与互斥辨析、两两独立与相互独立（双方向反例）、条件独立辨析、生日悖论与哈希碰撞指数界 |
| [第 21 讲　随机变量与分布](21-random-variables-and-distributions.md) | PMF / CDF 与指示变量、伯努利 / 二项 / 均匀 / 几何（无记忆性）/ 超几何与泊松极限、联合与边缘分布 |
| [第 22 讲　期望与指示变量](22-expectation-and-indicators.md) | 期望线性性严格证明、乘积法则反例、指示变量法（逆序对与投球入盒）、全期望公式（`HH` 等待）、集卡问题 |
| [第 23 讲　期望的应用、方差与标准差](23-variance-and-standard-deviation.md) | 尾概率求期望、非线性期望陷阱（$\mathbb{E}[1/X]$）、方差与协方差、两两独立方差可加性、几何方差与帽子问题方差 |
| [第 24 讲　偏差与尾概率](24-deviation-and-tail-bounds.md) | 马尔可夫不等式、切比雪夫不等式、弱大数定律与民调样本量、乘性切尔诺夫界严格推导、三大尾界横向对照 |
| [第 25 讲　随机游走与赌徒破产](25-random-walks-and-gamblers-ruin.md) | 必然吸收与有限期望时间、公平游走与平方标度律、有偏赌徒破产与赌场优势放大、图上随机游走、平稳分布与 PageRank |

## 官方资料

[课程主页][ocw] · [视频总览][videos] · [完整讲义 PDF][notes] · [官方离线包][download]

<details>
<summary>逐讲视频与教材</summary>

### 视频与讲次

| 讲次 | MIT OCW 视频 |
| ---: | --- |
| 1 | [绪论与证明][L01] |
| 2 | [归纳法][L02] |
| 3 | [强归纳法][L03] |
| 4 | [数论 I][L04] |
| 5 | [数论 II][L05] |
| 6 | [图论与着色][L06] |
| 7 | [匹配问题][L07] |
| 8 | [最小生成树][L08] |
| 9 | [通信网络][L09] |
| 10 | [欧拉回路与有向图][L10] |
| 11 | [关系、偏序与调度][L11] |
| 12 | [求和][L12] |
| 13 | [求和与渐近分析][L13] |
| 14 | [分治递推][L14] |
| 15 | [线性递推][L15] |
| 16 | [计数法则 I][L16] |
| 17 | [计数法则 II][L17] |
| 18 | [概率导论][L18] |
| 19 | [条件概率][L19] |
| 20 | [独立性][L20] |
| 21 | [随机变量][L21] |
| 22 | [期望 I][L22] |
| 23 | [期望 II][L23] |
| 24 | [大偏差][L24] |
| 25 | [随机游走][L25] |

图论与着色还可直接查看英文讲稿。[第 6 讲英文讲稿][L06T]

### 官方教材

下表的页码是纸面印刷页码，章节资源页可打开各章的 PDF。官方合订本保存了目录顺序和原始页码。[教材合订本 PDF][notes] · [官方阅读页][readings]

| 章节 | 起始页 | 章节 | 起始页 |
| --- | ---: | --- | ---: |
| [1　命题][C01] | 5 | [11　计数法则][C11] | 313 |
| [2　证明方法][C02] | 23 | [12　生成函数][C12] | 355 |
| [3　归纳法][C03] | 43 | [13　无限集合][C13] | 379 |
| [4　数论][C04] | 81 | [14　事件与概率空间][C14] | 391 |
| [5　图论][C05] | 121 | [15　条件概率][C15] | 417 |
| [6　有向图][C06] | 189 | [16　独立性][C16] | 431 |
| [7　关系与偏序][C07] | 213 | [17　随机变量与分布][C17] | 445 |
| 8　状态机（占位页） | 237 | [18　期望][C18] | 467 |
| [9　求和与渐近分析][C09] | 243 | [19　偏差][C19] | 497 |
| [10　递推][C10] | 283 | [20　随机游走][C20] | 533 |

</details>

<details>
<summary>作业与习题课</summary>

### 官方作业与选题建议

作业编号和讲次是两套编号。下表按题面归纳了练习主题。想快速检验掌握程度，每套先做右栏的一题，再用同时期习题课的官方讲解补薄弱点。[官方作业列表][assignments]

| 作业 | 主要内容 | 优先尝试 |
| --- | --- | --- |
| [1][P01] | 命题、量词、真值表、逻辑表达与逆否证明 | 第 5 题，写出完整的逆否方向 |
| [2][P02] | 归纳、递推式、状态变化与不变量 | 第 4 题，定位归纳论证不能启动的位置 |
| [3][P03] | 最大公约数、模运算、二次剩余与素数 | 第 3 题，比较素数模下平方同余的两种可能 |
| [4][P04] | 匹配、度、图同构、着色与稳定性 | 第 4 题，用着色证明检查归纳步骤 |
| [5][P05] | 树、连通性、哈密顿环和邻接矩阵 | 第 5 题，练习从邻接矩阵读图 |
| [6][P06] | 等价关系、函数性质、偏序与路由网络 | 第 3 题，用偏序思路分析序列 |
| [7][P07] | 有限和、积分估和、函数增长和阶乘 | 第 5 题，比较函数的渐近量级 |
| [8][P08] | 分治递推、归纳上界、线性递推 | 第 1 题，先逐层拆开再判断主导项 |
| [9][P09] | 抽屉原理、组合计数与组合证明 | 第 4 题，给恒等式两边同一个计数解释 |
| [10][P10] | 概率空间、骰子比较、条件概率 | 第 3 题，用基本结果解释概率比较 |
| [11][P11] | 条件概率、碰撞、两两与相互独立 | 第 5 题，用定义逐项判断独立性 |
| [12][P12] | 期望、全期望、指示变量和投球入盒 | 第 6 题，先算空盒期望，再控制最大负载 |

### 官方习题课

每次习题课都有题目和包含解法的讲解。题目与讲解在各自的资源页可下载。表中编号采用 OCW 的习题课顺序。例如习题课 10 讲 Beneš 网络，对应第 9 讲的网络主题。[官方习题课列表][recitations]

| 次序 | 中文主题 | 题目 | 含解讲解 |
| ---: | --- | --- | --- |
| 1 | 逻辑、蕴含的证明 | [题目][R01] | [讲解][S01] |
| 2 | 归纳法 | [题目][R02] | [讲解][S02] |
| 3 | 状态机 | [题目][R03] | [讲解][S03] |
| 4 | 最大公约数 | [题目][R04] | [讲解][S04] |
| 5 | 幂运算、模算术、RSA | [题目][R05] | [讲解][S05] |
| 6 | 图论基础 | [题目][R06] | [讲解][S06] |
| 7 | 稳定婚配问题 | [题目][R07] | [讲解][S07] |
| 8 | 逐步构造的证明错误、生长算法 | [题目][R08] | [讲解][S08] |
| 9 | 旅行商问题 | [题目][R09] | [讲解][S09] |
| 10 | 两种网络的分析、Beneš 网络路由 | [题目][R10] | [讲解][S10] |
| 11 | 等价关系、链与拓扑排序 | [题目][R11] | [讲解][S11] |
| 12 | L 形叠放问题、双重求和 | [题目][R12] | [讲解][S12] |
| 13 | 渐近记号、渐近等价 | [题目][R13] | [讲解][S13] |
| 14 | 猜特解、线性递推 | [题目][R14] | [讲解][S14] |
| 15 | 计数问题、抽屉原理 | [题目][R15] | [讲解][S15] |
| 16 | 组合证明与进阶计数 | [题目][R16] | [讲解][S16] |
| 17 | 概率、三门问题 | [题目][R17] | [讲解][S17] |
| 18 | 全概率公式 | [题目][R18] | [讲解][S18] |
| 19 | 贝叶斯公式 | [题目][R19] | [讲解][S19] |
| 20 | 概率的解释 | [题目][R20] | [讲解][S20] |
| 21 | 条件期望、全期望 | [题目][R21] | [讲解][S21] |
| 22 | 随机变量函数的期望、方差性质 | [题目][R22] | [讲解][S22] |
| 23 | 概率定理与应用 | [题目][R23] | [讲解][S23] |

</details>

<details>
<summary>历年试卷与参考答案</summary>

### 试卷与复习顺序

学完第 14 讲后，可用期中练习热身，再用 2010 年期中原卷做一次 2 小时模拟。全课程结束后，先用有官方解答的往年期末卷定位薄弱主题，再将 2010 年期末卷作为 3 小时综合检验。OCW 的 2010 年期末卷仅公布题面。[考试资料页][exams] · [课程大纲][syllabus]

| 试卷 | 题面 | 官方解答 |
| --- | --- | --- |
| 2010 期中练习 | [练习题][E01] | [解答][E02] |
| 2010 期中 | [试卷][E03] | [解答][E04] |
| 2004 期末 | [试卷][E05] | [解答][E06] |
| 2006 期末 | [试卷][E07] | [解答][E08] |
| 2008 期末 | [试卷][E09] | [解答][E10] |
| 2010 期末 | [试卷][E11] | 未公布 |

**查错方法**　对每道错题写下一句可复用的条件检查。例如匹配题先明确目标是覆盖还是稳定，计数题先检查每个对象被计了几次，概率题先检查条件事件与独立假设，归纳题先检查第一步能否接上已知情形。

</details>

## 关联开源 CS & AI 自学体系

以下开源项目共同构成从**数学基础 → 算法与数据结构 → 统计学习 → 现代机器学习与大模型核心**的完整自学路径：

| 学习阶段 | 开源仓库 | 核心内容与形态 |
| --- | --- | --- |
| 数学基础 | [discrete-mathematics](https://github.com/Yuze-Li2026/discrete-mathematics) | MIT 6.042J 离散数学 25 讲中文讲义、速查表、习题与 Python 校验脚本 |
| 数学基础 | [linear-algebra-map](https://github.com/Yuze-Li2026/linear-algebra-map) | MIT 18.06（Gilbert Strang）线性代数 30 篇 Obsidian 知识图谱与前置依赖有向图 |
| 算法与数据结构 | [algorithm-atlas](https://github.com/Yuze-Li2026/algorithm-atlas) | DivCon 交互式算法学习图谱（12 分支、135 知识点、间隔复习、Web / Android / Windows） |
| 统计学习 | [stat-learning-numpy](https://github.com/Yuze-Li2026/stat-learning-numpy) | 李航《统计学习方法》（第 2 版）19 章纯 NumPy 从零复现、推导笔记与测试套件 |
| 现代 ML 与 LLM | [machine-learning-dojo](https://github.com/Yuze-Li2026/machine-learning-dojo) | 15 个递进式纯 NumPy 实操单元（线性回归至 Micro-GPT）与 Pyodide 在线计算可视化 |

## 许可与署名

中文讲义沿用 **CC BY-NC-SA 4.0**。课程出处、原作者署名和使用条件见[许可与署名](LICENSE.md)。

[C01]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap01/
[C02]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap02/
[C03]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap03/
[C04]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap04/
[C05]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap05/
[C06]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap06/
[C07]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap07/
[C09]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap09/
[C10]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap10/
[C11]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap11/
[C12]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap12/
[C13]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap13/
[C14]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap14/
[C15]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap15/
[C16]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap16/
[C17]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap17/
[C18]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap18/
[C19]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap19/
[C20]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_chap20/
[E01]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_mid_practice/
[E02]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_mid_pctce_sol/
[E03]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_midterm/
[E04]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_midterm_sol/
[E05]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_final_2004/
[E06]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_fnl_2004_sol/
[E07]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_final_2006/
[E08]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_fnl_2006_sol/
[E09]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_final_2008/
[E10]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_fnl_2008_sol/
[E11]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_final/
[L01]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-1-introduction-and-proofs/
[L02]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-2-induction/
[L03]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-3-strong-induction/
[L04]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-4-number-theory-i/
[L05]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-5-number-theory-ii/
[L06]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-6-graph-theory-and-coloring/
[L06T]: https://live.ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/1ccaf180bcd244fddd32e60789fa922f_h9wxtqoa1jY.pdf
[L07]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-7-matching-problems/
[L08]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-8-graph-theory-ii-minimum-spanning-trees/
[L09]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-9-communication-networks/
[L10]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-10-graph-theory-iii/
[L11]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-11-relations-partial-orders-and-scheduling/
[L12]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-12-sums/
[L13]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-13-sums-and-asymptotics/
[L14]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-14-divide-and-conquer-recurrences/
[L15]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-15-linear-recurrences/
[L16]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-16-counting-rules-i/
[L17]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-17-counting-rules-ii/
[L18]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-18-probability-introduction/
[L19]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-19-conditional-probability/
[L20]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-20-independence/
[L21]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-21-random-variables/
[L22]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-22-expectation-i/
[L23]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-23-expectation-ii/
[L24]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-24-large-deviations/
[L25]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/lecture-25-random-walks/
[P01]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_assn01/
[P02]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_assn02/
[P03]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_assn03/
[P04]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_assn04/
[P05]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_assn05/
[P06]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_assn06/
[P07]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_assn07/
[P08]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_assn08/
[P09]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_assn09/
[P10]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_assn10/
[P11]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_assn11/
[P12]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_assn12/
[R01]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec01/
[R02]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec02/
[R03]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec03/
[R04]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec04/
[R05]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec05/
[R06]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec06/
[R07]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec07/
[R08]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec08/
[R09]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec09/
[R10]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec10/
[R11]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec11/
[R12]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec12/
[R13]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec13/
[R14]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec14/
[R15]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec15/
[R16]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec16/
[R17]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec17/
[R18]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec18/
[R19]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec19/
[R20]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec20/
[R21]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec21/
[R22]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec22/
[R23]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec23/
[S01]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec01_sol/
[S02]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec02_sol/
[S03]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec03_sol/
[S04]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec04_sol/
[S05]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec05_sol/
[S06]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec06_sol/
[S07]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec07_sol/
[S08]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec08_sol/
[S09]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec09_sol/
[S10]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec10_sol/
[S11]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec11_sol/
[S12]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec12_sol/
[S13]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec13_sol/
[S14]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec14_sol/
[S15]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec15_sol/
[S16]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec16_sol/
[S17]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec17_sol/
[S18]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec18_sol/
[S19]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec19_sol/
[S20]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec20_sol/
[S21]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec21_sol/
[S22]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec22_sol/
[S23]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/resources/mit6_042jf10_rec23_sol/
[assignments]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/pages/assignments/
[download]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/download/
[exams]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/pages/exams/
[notes]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/93cad640cf3ed0b23ef70688f452d4d5_MIT6_042JF10_notes.pdf
[ocw]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/
[readings]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/pages/readings/
[recitations]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/pages/recitations/
[syllabus]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/pages/syllabus/
[videos]: https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/video_galleries/video-lectures/
