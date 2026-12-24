---
title: "Discrete Mathematics — MIT 6.042J Chinese Study Notes"
tags:
  - discrete-mathematics
  - MIT-6042J
  - MOC
aliases:
  - "MIT 6.042J English Overview"
---

# Discrete Mathematics — MIT 6.042J (Fall 2010) Chinese Study Notes

> [中文完整目录](README.md) · **English Overview** · [Online Interactive Reader (GitHub Pages)](https://yuze-li2026.github.io/discrete-mathematics/)

[![Online Reader](https://img.shields.io/badge/Online%20Reader-GitHub%20Pages%20(KaTeX)-0f766e.svg)](https://yuze-li2026.github.io/discrete-mathematics/)
[![CI](https://github.com/Yuze-Li2026/discrete-mathematics/actions/workflows/ci.yml/badge.svg)](https://github.com/Yuze-Li2026/discrete-mathematics/actions/workflows/ci.yml)
[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-1b3b6f.svg)](LICENSE.md)

Complete, self-contained Chinese self-study lecture notes and exercises for **MIT 6.042J / 18.062J: Mathematics for Computer Science (Fall 2010)**, covering all **25 lectures** with proofs, worked examples, common pitfalls, collapsible exercise solutions, Mermaid diagrams, and MIT OCW lecture links. Read directly in your browser via the zero-install [Online KaTeX & Mermaid Reader](https://yuze-li2026.github.io/discrete-mathematics/).

![MIT 6.042J 4-Module Course Map](assets/mit-6042j-map.svg)

## Four Core Modules (25 Lectures)

1. **Proofs & Number Theory (Lectures 01–05)**: Propositional Logic, Quantifiers, Induction, Strong & Structural Induction, State Machine Invariants, Divisibility, Euclidean Algorithm, Bezout's Identity, Modular Arithmetic, and RSA Cryptography.
2. **Graph Theory & Algorithms (Lectures 06–11)**: Graph Coloring, Bipartite Matching & Stable Marriage (Gale-Shapley), Connectivity, Trees & MST, Communication Networks (Benes Network), Planar Graphs & Euler's Formula, Partial Orders & Scheduling.
3. **Sums, Recurrences & Counting (Lectures 12–17)**: Harmonic Numbers, Asymptotics, Master Theorem & Akra-Bazzi, Linear Recurrences, Counting Rules, Generating Functions, and Uncountable Sets.
4. **Discrete Probability (Lectures 18–25)**: Probability Spaces, Conditional Probability & Bayes' Rule, Independence, Random Variables & Distributions, Expectation, Linearity & Indicator Variables, Variance, Markov/Chebyshev/Chernoff Bounds, Random Walks & Gambler's Ruin.

## Companion Tools

- [Formula & Theorem Cheatsheet](CHEATSHEET.md)
- [Bilingual Glossary & Notation Guide](GLOSSARY.md)
- Automated Markdown/LaTeX/Mermaid linter & numerical math verifier:

```bash
python tools/check_docs.py
python tools/verify_math.py
```

## Related Open-Source CS & AI Self-Study Projects

Part of an interconnected open-source Computer Science & AI self-study curriculum:

| Stage | Repository | Topic & Format |
| --- | --- | --- |
| Math Foundation | [discrete-mathematics](https://github.com/Yuze-Li2026/discrete-mathematics) | MIT 6.042J (Fall 2010) 25-lecture Chinese notes, exercises, cheatsheet & Python verifier |
| Math Foundation | [linear-algebra-map](https://github.com/Yuze-Li2026/linear-algebra-map) | MIT 18.06 (Gilbert Strang) 30-concept Obsidian knowledge graph & prerequisite DAG |
| Algorithms & DS | [algorithm-atlas](https://github.com/Yuze-Li2026/algorithm-atlas) | DivCon interactive algorithm atlas (12 branches, 135 topics, spaced repetition, Web/Android/Windows) |
| Statistical ML | [stat-learning-numpy](https://github.com/Yuze-Li2026/stat-learning-numpy) | Pure-NumPy from-scratch implementations of Li Hang's *Statistical Learning Method* (19 chapters) |
| Modern ML & LLM | [machine-learning-dojo](https://github.com/Yuze-Li2026/machine-learning-dojo) | 15 interactive pure-NumPy ML & Transformer/Micro-GPT units with live computation visualizations |

## License

Chinese notes follow **CC BY-NC-SA 4.0**. See [LICENSE.md](LICENSE.md) for MIT OCW attribution and terms.
