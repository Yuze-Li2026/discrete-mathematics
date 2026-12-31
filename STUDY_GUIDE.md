---
title: "学习路径与验收"
tags:
  - discrete-mathematics
  - self-study
---

# 学习路径与验收

本路径面向准备学习算法、机器学习与计算机系统的本科生。无需先学完微积分；需要基础代数，能阅读数学符号并编写简单程序。原版 MIT 6.042J 是主教材，本仓库为中文辅助材料，而不是 MIT 官方课程，也不提供学分或成绩证明。

## 主线

原课程讲次采用 [MIT 6.042J Fall 2010 的日历](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/pages/calendar/)。原教材、课堂习题和作业从[阅读页](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/pages/readings/)、[习题课](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/pages/recitations/)与[作业页](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/pages/assignments/)进入。下列验收是本项目建议，不是 MIT 官方评分规则。

| 阶段 | 本地章节 | 原课题目 | 必须能独立完成 |
| --- | --- | --- | --- |
| 证明与整数 | [01](01-propositions-quantifiers-and-proofs.md)–[05](05-modular-arithmetic-and-rsa.md) | 作业 1–3 | 量词否定、直接证明、逆否、归纳、不变量、欧几里得算法及其正确性 |
| 图与调度 | [06](06-graph-theory-and-coloring.md)–[11](11-relations-partial-orders-and-scheduling.md) | 作业 4–6 | 二分图判据、生成树性质、最小生成树交换论证、偏序与拓扑序 |
| 算法分析与计数 | [12](12-sums-and-closed-forms.md)–[17](17-counting-rules-ii.md) | 作业 7–9 | 渐近上下界、递推求解、组合证明、容斥与计数建模 |
| 概率 | [18](18-probability-spaces.md)–[25](25-random-walks-and-gamblers-ruin.md) | 作业 10–12，再补 24–25 讲及对应习题课 | 条件概率、独立性、线性期望、方差、尾界、吸收随机游走的递推 |

## 每阶段验收

1. 阅读原版定义与定理，写下量词、条件和结论；合上资料重建至少一项核心证明。
2. 先独立做本仓库练习，再对照解答。遇到错误时记录反例或遗漏条件，并重新证明。
3. 至少独立完成对应官方作业中的证明题和计算题；先保存自己的解答，再查看资料（有官方答案时）。无官方答案的题目不可仅凭 AI 评价标记通过。
4. 用小规模穷举复核能编码的数学性质，说明为何有限测试不能替代普遍证明。

阶段通过条件：能在没有笔记、AI 或代码生成器的情况下解释定义、完成未见过的同类题、证明正确性，并能指出一个错误推论的反例。失败就回到具体章节重做，而不是把阅读进度算成掌握。

## 综合检验与迁移

- 使用 [MIT 历年试卷及可用解答](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/pages/exams/) 闭卷自测。先做期中练习，再做 2004、2006 或 2008 年的一份期末试卷；保留另一份作为延迟复测。2010 年期末没有官方公开解答，不把未经复核的评分写成结果。
- 迁移练习：证明二分查找不变量；证明 BFS 无权最短路；建立随机碰撞的指示变量模型。每项先推导，再写程序和小型测试。
- 下一步：[MIT 6.006 Introduction to Algorithms, Spring 2020](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/) 的 Problem Set 0 是适合的先修诊断。需要概率统计的方向还应继续连续概率、统计推断和线性代数，不由本仓库替代。

## 记录与来源

每次学习只记录真实完成的事项，建议保存在自己的私人笔记。记录字段：章节、原版资料定位、独立题目、初次错误、修正依据、复测日期和结果。没有预填的成绩或作品。

本仓库的讲义整理、部分讲解、示例、代码和维护可能使用 AI；本次路径与内容审查由 AI 辅助。原版课程和教材是权威参考，不代表 MIT 认可该项目。源材料有冲突时先查原版并保留勘误；新增证明必须说明适用条件。自动检查只覆盖结构与有限数值案例，未进行全书逐条人工证明审定。
