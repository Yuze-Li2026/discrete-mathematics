---
title: "MIT 6.042J Discrete Mathematics — Study Notes"
tags:
  - discrete-mathematics
  - MIT-6042J
  - MOC
aliases:
  - "MIT 6.042J"
  - "Mathematics for Computer Science"
---

# MIT 6.042J Discrete Mathematics

> **English** · [中文完整目录](README.zh-CN.md) · [Online Reader (GitHub Pages)](https://yuze-li2026.github.io/discrete-mathematics/)

[![Online Reader](https://img.shields.io/badge/Online%20Reader-GitHub%20Pages%20(KaTeX)-0f766e.svg)](https://yuze-li2026.github.io/discrete-mathematics/)
[![CI](https://github.com/Yuze-Li2026/discrete-mathematics/actions/workflows/ci.yml/badge.svg)](https://github.com/Yuze-Li2026/discrete-mathematics/actions/workflows/ci.yml)
[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-1b3b6f.svg)](LICENSE.md)

25 self-contained Chinese study lectures with English filenames and a zero-CDN interactive reader following **MIT 6.042J / 18.062J: Mathematics for Computer Science (Fall 2010)** — covering proofs, number theory, graph theory, recurrences, counting, and discrete probability, with 77 solved exercises, a theorem cheatsheet, a bilingual glossary, and Python numerical verifiers.

Read directly in your browser at **https://yuze-li2026.github.io/discrete-mathematics/**.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/mit-6042j-map-dark.svg" />
  <img src="assets/mit-6042j-map.svg" alt="MIT 6.042J 4-Module Course Map" width="100%" />
</picture>

## Contents (25 Lectures)

### Part I · Proofs & Number Theory

| # | Lecture | File |
| --- | --- | --- |
| 01 | [Propositions, Quantifiers & Proofs](01-propositions-quantifiers-and-proofs.md) | `01-propositions-quantifiers-and-proofs.md` |
| 02 | [Ordinary Induction & Well-Ordering](02-ordinary-induction.md) | `02-ordinary-induction.md` |
| 03 | [Strong/Structural Induction & Invariants](03-strong-structural-induction-and-invariants.md) | `03-strong-structural-induction-and-invariants.md` |
| 04 | [Divisibility, GCD & Euclidean Algorithm](04-divisibility-gcd-and-euclidean-algorithm.md) | `04-divisibility-gcd-and-euclidean-algorithm.md` |
| 05 | [Modular Arithmetic, Euler's Theorem & RSA](05-modular-arithmetic-and-rsa.md) | `05-modular-arithmetic-and-rsa.md` |

### Part II · Graph Theory & Algorithms

| # | Lecture | File |
| --- | --- | --- |
| 06 | [Graph Theory & Coloring](06-graph-theory-and-coloring.md) | `06-graph-theory-and-coloring.md` |
| 07 | [Bipartite Matching & Stable Marriage](07-matching-and-stable-marriage.md) | `07-matching-and-stable-marriage.md` |
| 08 | [Connectivity, Trees & Minimum Spanning Trees](08-connectivity-trees-and-mst.md) | `08-connectivity-trees-and-mst.md` |
| 09 | [Communication Networks & Benes Routing](09-communication-networks.md) | `09-communication-networks.md` |
| 10 | [Euler/Hamilton Paths, Digraphs & Planarity](10-euler-hamilton-digraphs-and-planarity.md) | `10-euler-hamilton-digraphs-and-planarity.md` |
| 11 | [Relations, Partial Orders & Scheduling](11-relations-partial-orders-and-scheduling.md) | `11-relations-partial-orders-and-scheduling.md` |

### Part III · Sums, Recurrences & Counting

| # | Lecture | File |
| --- | --- | --- |
| 12 | [Finite Sums & Closed Forms](12-sums-and-closed-forms.md) | `12-sums-and-closed-forms.md` |
| 13 | [Estimating Sums & Asymptotics](13-estimating-sums-and-asymptotics.md) | `13-estimating-sums-and-asymptotics.md` |
| 14 | [Divide-and-Conquer Recurrences & Akra-Bazzi](14-divide-and-conquer-recurrences.md) | `14-divide-and-conquer-recurrences.md` |
| 15 | [Linear Recurrences](15-linear-recurrences.md) | `15-linear-recurrences.md` |
| 16 | [Counting Rules I: Bijections & Product Rules](16-counting-rules-i.md) | `16-counting-rules-i.md` |
| 17 | [Counting Rules II: Pigeonhole, Inclusion-Exclusion & Generating Functions](17-counting-rules-ii.md) | `17-counting-rules-ii.md` |

### Part IV · Discrete Probability

| # | Lecture | File |
| --- | --- | --- |
| 18 | [Probability Spaces & Tree Method](18-probability-spaces.md) | `18-probability-spaces.md` |
| 19 | [Conditional Probability & Bayes' Rule](19-conditional-probability-and-bayes.md) | `19-conditional-probability-and-bayes.md` |
| 20 | [Independence & Mutual Independence](20-independence.md) | `20-independence.md` |
| 21 | [Random Variables & Distributions](21-random-variables-and-distributions.md) | `21-random-variables-and-distributions.md` |
| 22 | [Expectation & Indicator Variables](22-expectation-and-indicators.md) | `22-expectation-and-indicators.md` |
| 23 | [Expectation Applications, Variance & Standard Deviation](23-variance-and-standard-deviation.md) | `23-variance-and-standard-deviation.md` |
| 24 | [Deviation & Tail Bounds (Markov / Chebyshev / Chernoff)](24-deviation-and-tail-bounds.md) | `24-deviation-and-tail-bounds.md` |
| 25 | [Random Walks, Gambler's Ruin & PageRank](25-random-walks-and-gamblers-ruin.md) | `25-random-walks-and-gamblers-ruin.md` |

## Appendices & Verification

- [Formula & Theorem Cheatsheet](CHEATSHEET.md)
- [Bilingual Glossary & Notation](GLOSSARY.md)
- Lint all Markdown, YAML frontmatter, LaTeX, Mermaid diagrams, and relative links, and run the numerical verification suite:

```bash
python tools/check_docs.py
python tools/verify_math.py
```

## Related Repositories

| Stage | Repository | Focus |
| --- | --- | --- |
| Discrete Math | [discrete-mathematics](https://github.com/Yuze-Li2026/discrete-mathematics) | MIT 6.042J (Fall 2010) — 25 lectures, 77 exercises, cheatsheet & Python verifiers |
| Linear Algebra | [linear-algebra-map](https://github.com/Yuze-Li2026/linear-algebra-map) | MIT 18.06 — 30 concepts, 66-edge prerequisite DAG & Obsidian vault |
| Algorithms & DS | [algorithm-atlas](https://github.com/Yuze-Li2026/algorithm-atlas) | Interactive algorithm atlas — 12 branches, 135 DSA topics & spaced repetition |
| Statistical ML | [stat-learning-numpy](https://github.com/Yuze-Li2026/stat-learning-numpy) | Li Hang (2nd Ed.) — 19 pure-NumPy implementations, 59 plots & tests |
| ML & LLM | [machine-learning-dojo](https://github.com/Yuze-Li2026/machine-learning-dojo) | 15 pure-NumPy units from linear regression to Micro-GPT (Pyodide) |

## License

Lecture notes are licensed under **CC BY-NC-SA 4.0**. See [LICENSE.md](LICENSE.md) for MIT OCW attribution.
