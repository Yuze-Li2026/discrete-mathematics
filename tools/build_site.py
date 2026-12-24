#!/usr/bin/env python3
"""Build a zero-dependency, KaTeX + Mermaid online academic reader for MIT 6.042J notes.

Automatically discovers all lecture Markdown files (`NN *.md`), `CHEATSHEET.md`,
and `GLOSSARY.md` at repository root — adding Lecture 26+ requires zero code changes.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from pathlib import Path
from typing import Any, Dict, List, Tuple

ROOT = Path(__file__).resolve().parent.parent

PART_EN_MAP = {
    "一、证明与数论": "Part I · Proofs & Number Theory",
    "二、图论与算法": "Part II · Graph Theory & Algorithms",
    "三、求和、递推与计数": "Part III · Sums, Recurrences & Counting",
    "四、离散概率": "Part IV · Discrete Probability",
}


def parse_frontmatter(text: str) -> Tuple[Dict[str, Any], str]:
    text = text.replace("\r\n", "\n")
    if not text.startswith("---\n"):
        return {}, text
    end = text.find("\n---\n", 4)
    if end == -1:
        return {}, text
    fm_raw = text[4:end]
    body = text[end + 5 :].lstrip("\n")
    meta: Dict[str, Any] = {}
    cur_list_key: str | None = None
    for line in fm_raw.splitlines():
        if not line.strip():
            continue
        if line.startswith("  - ") or line.startswith("- "):
            if cur_list_key:
                val = line.split("- ", 1)[1].strip().strip('"').strip("'")
                meta.setdefault(cur_list_key, []).append(val)
            continue
        if ":" in line:
            k, v = line.split(":", 1)
            k = k.strip()
            v = v.strip()
            if not v:
                meta[k] = []
                cur_list_key = k
            else:
                cur_list_key = None
                if v.startswith('"') and v.endswith('"'):
                    v = v[1:-1]
                elif v.startswith("'") and v.endswith("'"):
                    v = v[1:-1]
                elif v.isdigit():
                    v = int(v)
                meta[k] = v
    return meta, body


def extract_headings(body: str) -> List[Dict[str, Any]]:
    headings: List[Dict[str, Any]] = []
    in_code = False
    for line in body.splitlines():
        s = line.strip()
        if s.startswith("```"):
            in_code = not in_code
            continue
        if in_code:
            continue
        m = re.match(r"^(#{2,3})\s+(.+)$", line)
        if m:
            level = len(m.group(1))
            raw_title = re.sub(r"`([^`]+)`", r"\1", m.group(2).strip())
            headings.append({"level": level, "text": raw_title})
    return headings


def discover_documents() -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    lectures: List[Dict[str, Any]] = []
    references: List[Dict[str, Any]] = []

    for path in sorted(ROOT.glob("*.md")):
        name = path.name
        if name in ("README.md", "README.en.md", "LICENSE.md"):
            continue
        text = path.read_text(encoding="utf-8")
        meta, body = parse_frontmatter(text)
        m = re.match(r"^(\d{2})\s+(.+)\.md$", name)
        if m:
            num = int(m.group(1))
            short_title = m.group(2)
            part = str(meta.get("part", "扩展讲次"))
            slug = f"lecture-{num:02d}"
            lectures.append(
                {
                    "slug": slug,
                    "filename": name,
                    "kind": "lecture",
                    "lecture": num,
                    "title": str(meta.get("title", short_title)),
                    "shortTitle": short_title,
                    "part": part,
                    "partEn": PART_EN_MAP.get(part, part),
                    "tags": meta.get("tags", []),
                    "aliases": meta.get("aliases", []),
                    "headings": extract_headings(body),
                    "mermaidCount": body.count("```mermaid"),
                    "exerciseCount": len(re.findall(r"^<details>$", body, re.M)),
                    "body": body,
                }
            )
        elif name in ("CHEATSHEET.md", "GLOSSARY.md"):
            slug = name[:-3].lower()
            references.append(
                {
                    "slug": slug,
                    "filename": name,
                    "kind": "reference",
                    "lecture": None,
                    "title": str(meta.get("title", name[:-3])),
                    "shortTitle": "全书公式速查表" if slug == "cheatsheet" else "中英文术语与符号表",
                    "shortTitleEn": "Theorem & Formula Cheatsheet" if slug == "cheatsheet" else "Bilingual Glossary & Notation",
                    "part": "速查与工具",
                    "partEn": "Reference & Tools",
                    "tags": meta.get("tags", []),
                    "aliases": meta.get("aliases", []),
                    "headings": extract_headings(body),
                    "mermaidCount": body.count("```mermaid"),
                    "exerciseCount": 0,
                    "body": body,
                }
            )

    lectures.sort(key=lambda d: d["lecture"])
    return lectures, references


FAVICON_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect x="2" y="2" width="60" height="60" rx="12" fill="#1b3b6f"/>
  <text x="32" y="46" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="38" fill="#fcfbf9">∀</text>
</svg>
"""

INDEX_HTML = """<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
  <title>MIT 6.042J Discrete Mathematics — Interactive Academic Reader</title>
  <meta name="description" content="Complete MIT 6.042J / 18.062J Mathematics for Computer Science (Fall 2010) 25-lecture Chinese study notes with KaTeX math, Mermaid proofs, collapsible exercise solutions, cheatsheet, and bilingual glossary." />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="MIT 6.042J Discrete Mathematics — Interactive Academic Reader" />
  <meta property="og:description" content="25 lectures covering Proofs & Number Theory, Graph Theory, Recurrences & Counting, and Discrete Probability with live KaTeX math and full-text search." />
  <meta property="og:url" content="https://yuze-li2026.github.io/discrete-mathematics/" />
  <link rel="canonical" href="https://yuze-li2026.github.io/discrete-mathematics/" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/katex.min.css" crossorigin="anonymous" />
  <link rel="stylesheet" href="./styles.css" />
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": "MIT 6.042J Discrete Mathematics — Chinese Study Notes & Reader",
    "description": "Self-contained 25-lecture study notes for MIT 6.042J Mathematics for Computer Science (Fall 2010), with proofs, worked examples, exercises, formula cheatsheet, and bilingual glossary.",
    "url": "https://yuze-li2026.github.io/discrete-mathematics/",
    "isAccessibleForFree": true,
    "inLanguage": ["zh-CN", "en"],
    "license": "https://creativecommons.org/licenses/by-nc-sa/4.0/",
    "provider": { "@type": "Person", "name": "Yuze Li", "url": "https://yuze-li2026.github.io/" },
    "codeRepository": "https://github.com/Yuze-Li2026/discrete-mathematics"
  }
  </script>
</head>
<body>
  <header class="topbar">
    <div class="topbar-left">
      <button id="menu-btn" class="icon-btn" type="button" aria-label="Toggle navigation">☰</button>
      <a class="brand" href="#/overview">
        <span class="brand-mark">∀</span>
        <span class="brand-text">
          <strong>MIT 6.042J</strong>
          <small data-i18n="subtitle">离散数学讲义</small>
        </span>
      </a>
      <nav class="eco-crumbs" aria-label="Curriculum ecosystem">
        <a href="https://yuze-li2026.github.io/" target="_blank" rel="noopener">Yuze Li Hub</a>
        <span>/</span>
        <a href="https://yuze-li2026.github.io/linear-algebra-map/" target="_blank" rel="noopener">18.06 Linear Algebra</a>
        <span>/</span>
        <a href="https://yuze-li2026.github.io/machine-learning-dojo/" target="_blank" rel="noopener">ML Dojo</a>
      </nav>
    </div>
    <div class="topbar-right">
      <div class="search-wrap">
        <input id="search-input" type="search" autocomplete="off" placeholder="搜索讲次、定理、公式、术语… (/)" />
        <div id="search-results" class="search-results" hidden></div>
      </div>
      <button id="lang-btn" class="pill-btn" type="button" title="Switch UI language">EN</button>
      <button id="theme-btn" class="icon-btn" type="button" title="Toggle theme">◐</button>
      <a class="pill-btn" href="https://github.com/Yuze-Li2026/discrete-mathematics" target="_blank" rel="noopener">GitHub</a>
    </div>
  </header>

  <div class="layout">
    <aside id="sidebar" class="sidebar" aria-label="Course navigation">
      <div class="progress-box">
        <div class="progress-row">
          <span data-i18n="progressLabel">学习进度</span>
          <strong id="progress-text">0 / 25</strong>
        </div>
        <div class="progress-bar"><div id="progress-fill" class="progress-fill"></div></div>
      </div>
      <nav id="nav-tree" class="nav-tree"></nav>
    </aside>

    <main id="content" class="content" tabindex="-1">
      <div class="loading">Loading MIT 6.042J textbook…</div>
    </main>

    <aside id="toc-rail" class="toc-rail" aria-label="On this page">
      <div class="toc-title" data-i18n="tocTitle">本页目录</div>
      <nav id="toc-nav" class="toc-nav"></nav>
    </aside>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/marked@15.0.7/marked.min.js" crossorigin="anonymous"></script>
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/katex.min.js" crossorigin="anonymous"></script>
  <script src="https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js" crossorigin="anonymous"></script>
  <script type="module" src="./app.js"></script>
</body>
</html>
"""

STYLES_CSS = """:root {
  --bg: #fcfbf9;
  --surface: #ffffff;
  --subtle: #f4f1ea;
  --border: #e4dfd5;
  --ink: #14181f;
  --ink-2: #4b5563;
  --ink-3: #6b7280;
  --accent: #1b3b6f;
  --accent-soft: #eaf0f8;
  --teal: #0f766e;
  --teal-soft: #e6f4f1;
  --terra: #9a3412;
  --terra-soft: #fdf0eb;
  --code-bg: #f6f4ef;
  --shadow: 0 1px 3px rgba(20, 24, 31, 0.06);
  --font-serif: Georgia, 'Noto Serif SC', 'Songti SC', serif;
  --font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

[data-theme="dark"] {
  --bg: #0d1117;
  --surface: #161b22;
  --subtle: #1c222b;
  --border: #30363d;
  --ink: #e6edf3;
  --ink-2: #9da7b3;
  --ink-3: #7d8590;
  --accent: #6ba3ff;
  --accent-soft: rgba(107, 163, 255, 0.14);
  --teal: #34d399;
  --teal-soft: rgba(52, 211, 153, 0.14);
  --terra: #f59e0b;
  --terra-soft: rgba(245, 158, 11, 0.14);
  --code-bg: #1c222b;
  --shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 15.5px;
  line-height: 1.75;
}

a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }

.topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  height: 56px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.topbar-left, .topbar-right { display: flex; align-items: center; gap: 10px; min-width: 0; }

.brand { display: flex; align-items: center; gap: 10px; color: var(--ink); text-decoration: none !important; }
.brand-mark {
  width: 32px; height: 32px; border-radius: 8px;
  background: var(--accent); color: #fcfbf9;
  display: inline-flex; align-items: center; justify-content: center;
  font-family: var(--font-serif); font-weight: 700; font-size: 19px;
  flex-shrink: 0;
}
[data-theme="dark"] .brand-mark { color: #0d1117; }
.brand-text { display: flex; flex-direction: column; line-height: 1.15; }
.brand-text strong { font-size: 14.5px; letter-spacing: 0.01em; }
.brand-text small { font-size: 11.5px; color: var(--ink-3); }

.eco-crumbs {
  display: flex; align-items: center; gap: 6px;
  margin-left: 12px; padding-left: 12px;
  border-left: 1px solid var(--border);
  font-size: 12.5px; color: var(--ink-3);
  white-space: nowrap;
}
.eco-crumbs a { color: var(--ink-2); }
.eco-crumbs a:hover { color: var(--accent); }

.search-wrap { position: relative; width: 260px; }
.search-wrap input {
  width: 100%;
  padding: 6px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--subtle);
  color: var(--ink);
  font-size: 13.5px;
  outline: none;
}
.search-wrap input:focus { border-color: var(--accent); background: var(--surface); }

.search-results {
  position: absolute; top: calc(100% + 6px); right: 0; width: 380px; max-width: 90vw;
  max-height: 420px; overflow-y: auto;
  background: var(--surface); border: 1px solid var(--border); border-radius: 10px;
  box-shadow: 0 12px 32px rgba(0,0,0,0.16);
  padding: 6px;
  z-index: 60;
}
.search-hit {
  display: block; padding: 8px 10px; border-radius: 7px; color: var(--ink);
  text-decoration: none !important;
}
.search-hit:hover { background: var(--subtle); }
.search-hit-title { font-weight: 600; font-size: 13.5px; color: var(--accent); }
.search-hit-meta { font-size: 11.5px; color: var(--ink-3); }
.search-hit-snip { font-size: 12.5px; color: var(--ink-2); margin-top: 2px; }

.icon-btn, .pill-btn {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--ink);
  border-radius: 7px;
  cursor: pointer;
  font-size: 13px;
  height: 32px;
  display: inline-flex; align-items: center; justify-content: center;
  padding: 0 10px;
  text-decoration: none !important;
}
.icon-btn { width: 32px; padding: 0; font-size: 15px; }
.icon-btn:hover, .pill-btn:hover { background: var(--subtle); border-color: var(--accent); color: var(--accent); }
#menu-btn { display: none; }

.layout {
  max-width: 1460px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr) 230px;
  min-height: calc(100vh - 56px);
}

.sidebar {
  border-right: 1px solid var(--border);
  background: var(--surface);
  padding: 16px 12px 32px;
  position: sticky;
  top: 56px;
  height: calc(100vh - 56px);
  overflow-y: auto;
}

.progress-box {
  background: var(--subtle);
  border: 1px solid var(--border);
  border-radius: 9px;
  padding: 10px 12px;
  margin-bottom: 14px;
}
.progress-row { display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 6px; color: var(--ink-2); }
.progress-row strong { color: var(--teal); }
.progress-bar { height: 6px; border-radius: 99px; background: var(--border); overflow: hidden; }
.progress-fill { height: 100%; background: var(--teal); width: 0%; transition: width 0.25s ease; }

.nav-group { margin-bottom: 14px; }
.nav-group-title {
  font-size: 11.5px; font-weight: 700; letter-spacing: 0.03em;
  color: var(--ink-3); padding: 4px 8px; text-transform: uppercase;
}
.nav-item {
  display: flex; align-items: center; gap: 7px;
  padding: 6px 8px; border-radius: 7px;
  font-size: 13.2px; color: var(--ink-2);
  text-decoration: none !important;
  line-height: 1.35;
}
.nav-item:hover { background: var(--subtle); color: var(--ink); }
.nav-item.active { background: var(--accent-soft); color: var(--accent); font-weight: 600; }
.nav-num {
  font-family: var(--font-mono); font-size: 11.5px; color: var(--ink-3);
  width: 22px; flex-shrink: 0;
}
.nav-item.active .nav-num { color: var(--accent); }
.nav-done { margin-left: auto; color: var(--teal); font-size: 12px; font-weight: 700; }

.content {
  padding: 28px 44px 72px;
  max-width: 900px;
  width: 100%;
  margin: 0 auto;
  min-width: 0;
}

.toc-rail {
  border-left: 1px solid var(--border);
  padding: 20px 16px;
  position: sticky;
  top: 56px;
  height: calc(100vh - 56px);
  overflow-y: auto;
}
.toc-title { font-size: 11.5px; font-weight: 700; color: var(--ink-3); margin-bottom: 10px; letter-spacing: 0.04em; text-transform: uppercase; }
.toc-link {
  display: block; font-size: 12.6px; color: var(--ink-2);
  padding: 3px 0 3px 8px; border-left: 2px solid transparent;
  line-height: 1.4;
}
.toc-link.l3 { padding-left: 18px; font-size: 12px; color: var(--ink-3); }
.toc-link:hover, .toc-link.active { color: var(--accent); border-left-color: var(--accent); text-decoration: none; }

/* Overview Page */
.hero {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 26px 28px;
  box-shadow: var(--shadow);
  margin-bottom: 24px;
}
.hero-kicker {
  font-family: var(--font-mono); font-size: 12px; color: var(--teal);
  letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 6px;
}
.hero h1 { font-family: var(--font-serif); font-size: 28px; margin: 0 0 10px; line-height: 1.25; }
.hero p { margin: 0 0 16px; color: var(--ink-2); }
.hero-stats { display: flex; flex-wrap: wrap; gap: 10px; }
.stat-chip {
  background: var(--subtle); border: 1px solid var(--border);
  border-radius: 7px; padding: 5px 11px; font-size: 12.8px; color: var(--ink);
}
.stat-chip strong { color: var(--accent); font-family: var(--font-mono); }

.map-card {
  background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
  padding: 16px; margin-bottom: 24px; box-shadow: var(--shadow);
}
.map-card img { width: 100%; height: auto; display: block; border-radius: 6px; }

.module-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.module-card {
  background: var(--surface); border: 1px solid var(--border); border-radius: 10px;
  padding: 18px 20px; box-shadow: var(--shadow);
}
.module-card h3 { margin: 0 0 4px; font-size: 16px; color: var(--accent); }
.module-card .sub { font-size: 12px; color: var(--ink-3); margin-bottom: 10px; }
.module-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 5px; }
.module-list a {
  display: flex; align-items: center; gap: 8px; font-size: 13.8px; color: var(--ink);
  padding: 4px 6px; border-radius: 6px;
}
.module-list a:hover { background: var(--subtle); text-decoration: none; color: var(--accent); }
.module-list .idx { font-family: var(--font-mono); font-size: 12px; color: var(--ink-3); }

/* Article Typography */
.doc-toolbar {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 10px; padding-bottom: 14px; margin-bottom: 20px;
  border-bottom: 1px solid var(--border);
}
.doc-badge {
  font-family: var(--font-mono); font-size: 12px;
  background: var(--accent-soft); color: var(--accent);
  padding: 3px 9px; border-radius: 6px;
}
.doc-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.action-btn {
  border: 1px solid var(--border); background: var(--surface); color: var(--ink);
  border-radius: 7px; padding: 5px 11px; font-size: 12.8px; cursor: pointer;
}
.action-btn:hover { border-color: var(--accent); color: var(--accent); }
.action-btn.done { background: var(--teal-soft); border-color: var(--teal); color: var(--teal); font-weight: 600; }

.markdown-body h1 { font-family: var(--font-serif); font-size: 27px; margin: 0 0 14px; line-height: 1.3; }
.markdown-body h2 {
  font-family: var(--font-serif); font-size: 20px; margin: 34px 0 12px;
  padding-bottom: 6px; border-bottom: 1px solid var(--border);
}
.markdown-body h3 { font-size: 16.5px; margin: 22px 0 8px; color: var(--accent); }
.markdown-body p { margin: 0 0 14px; }
.markdown-body ul, .markdown-body ol { padding-left: 22px; margin: 0 0 14px; }
.markdown-body li { margin-bottom: 5px; }
.markdown-body code {
  font-family: var(--font-mono); font-size: 0.88em;
  background: var(--code-bg); padding: 2px 5px; border-radius: 4px;
}
.markdown-body pre {
  background: var(--code-bg); border: 1px solid var(--border); border-radius: 8px;
  padding: 14px 16px; overflow-x: auto; line-height: 1.5;
}
.markdown-body pre code { background: none; padding: 0; }
.markdown-body blockquote {
  margin: 14px 0; padding: 10px 16px;
  border-left: 3px solid var(--accent);
  background: var(--subtle); border-radius: 0 8px 8px 0;
  color: var(--ink-2);
}
.markdown-body blockquote p:last-child { margin-bottom: 0; }

.callout {
  margin: 16px 0; padding: 12px 16px; border-radius: 8px;
  border-left: 4px solid var(--accent); background: var(--accent-soft);
}
.callout-title { font-weight: 700; font-size: 13px; letter-spacing: 0.03em; margin-bottom: 4px; text-transform: uppercase; color: var(--accent); }
.callout.tip, .callout.note { border-left-color: var(--teal); background: var(--teal-soft); }
.callout.tip .callout-title, .callout.note .callout-title { color: var(--teal); }
.callout.warning, .callout.caution, .callout.important { border-left-color: var(--terra); background: var(--terra-soft); }
.callout.warning .callout-title, .callout.caution .callout-title, .callout.important .callout-title { color: var(--terra); }

.markdown-body table {
  width: 100%; border-collapse: collapse; margin: 16px 0;
  font-size: 14px; display: block; overflow-x: auto;
}
.markdown-body th, .markdown-body td {
  border: 1px solid var(--border); padding: 8px 11px; text-align: left;
}
.markdown-body th { background: var(--subtle); font-weight: 600; }

.markdown-body details {
  border: 1px solid var(--border); border-radius: 8px;
  background: var(--surface); padding: 10px 14px; margin: 10px 0;
}
.markdown-body details summary {
  cursor: pointer; font-weight: 600; color: var(--accent);
}
.markdown-body details[open] summary { margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px dashed var(--border); }

.math-block { overflow-x: auto; padding: 8px 0; margin: 12px 0; text-align: center; }
.mermaid-box {
  margin: 18px 0; padding: 14px; border: 1px solid var(--border); border-radius: 10px;
  background: var(--surface); overflow-x: auto; text-align: center;
}

.doc-footer {
  margin-top: 40px; padding-top: 20px; border-top: 1px solid var(--border);
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
}
.pager-card {
  display: block; padding: 12px 16px; border: 1px solid var(--border);
  border-radius: 9px; background: var(--surface); text-decoration: none !important;
}
.pager-card:hover { border-color: var(--accent); background: var(--subtle); }
.pager-card small { display: block; font-size: 11.5px; color: var(--ink-3); }
.pager-card strong { font-size: 14px; color: var(--ink); }
.pager-card.next { text-align: right; }

.loading { padding: 48px 0; text-align: center; color: var(--ink-3); }

@media (max-width: 1140px) {
  .layout { grid-template-columns: 260px minmax(0, 1fr); }
  .toc-rail { display: none; }
  .eco-crumbs { display: none; }
}
@media (max-width: 820px) {
  #menu-btn { display: inline-flex; }
  .layout { grid-template-columns: 1fr; }
  .sidebar {
    position: fixed; left: 0; top: 56px; bottom: 0; width: 280px; z-index: 50;
    transform: translateX(-100%); transition: transform 0.2s ease; box-shadow: 4px 0 24px rgba(0,0,0,0.2);
  }
  .sidebar.open { transform: translateX(0); }
  .content { padding: 20px 18px 56px; }
  .module-grid { grid-template-columns: 1fr; }
  .search-wrap { width: 160px; }
}
"""

APP_JS = """const STORAGE_DONE = 'dm6042_done_v1';
const STORAGE_THEME = 'dm6042_theme_v1';
const STORAGE_LANG = 'dm6042_lang_v1';

const I18N = {
  zh: {
    subtitle: '离散数学讲义',
    progressLabel: '学习进度',
    tocTitle: '本页目录',
    searchPlaceholder: '搜索讲次、定理、公式、术语… (/)',
    overview: '课程总览',
    references: '速查与工具',
    markDone: '标记已学完',
    markedDone: '✓ 已学完',
    expandAll: '展开全部解答',
    collapseAll: '折叠全部解答',
    prev: '上一讲',
    next: '下一讲',
    backOverview: '返回课程总览',
    editOnGithub: 'GitHub 源文件',
    heroTitle: 'MIT 6.042J 计算机科学数学 · 在线讲义',
    heroDesc: '完整覆盖 MIT 6.042J / 18.062J（Fall 2010）25 讲证明、数论、图论、递推、计数与离散概率，内置实时 KaTeX 排版、Mermaid 图示、折叠习题解答与全文搜索。',
    lecturesStat: '讲完整讲义',
    mermaidStat: '张逻辑与图论图示',
    exercisesStat: '道折叠练习解答',
    langNote: '',
  },
  en: {
    subtitle: 'Discrete Mathematics',
    progressLabel: 'Progress',
    tocTitle: 'On This Page',
    searchPlaceholder: 'Search lectures, theorems, terms… (/)',
    overview: 'Course Overview',
    references: 'Reference & Tools',
    markDone: 'Mark Completed',
    markedDone: '✓ Completed',
    expandAll: 'Expand Solutions',
    collapseAll: 'Collapse Solutions',
    prev: 'Previous Lecture',
    next: 'Next Lecture',
    backOverview: 'Course Overview',
    editOnGithub: 'View on GitHub',
    heroTitle: 'MIT 6.042J Mathematics for Computer Science — Interactive Reader',
    heroDesc: 'Self-contained 25-lecture Chinese study notes for MIT 6.042J (Fall 2010) covering Proofs & Number Theory, Graph Theory, Recurrences & Counting, and Discrete Probability, rendered live with KaTeX, Mermaid diagrams, and full-text search.',
    lecturesStat: 'Lectures',
    mermaidStat: 'Mermaid Diagrams',
    exercisesStat: 'Solved Exercises',
    langNote: 'Note: Navigation and UI controls are in English; lecture prose is written in Chinese alongside bilingual terms and MIT OCW links.',
  },
};

let book = null;
let allDocs = [];
let bySlug = new Map();
let byFile = new Map();
let doneSet = new Set(JSON.parse(localStorage.getItem(STORAGE_DONE) || '[]'));
let lang = localStorage.getItem(STORAGE_LANG) || 'zh';
let theme = localStorage.getItem(STORAGE_THEME) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

function t(k) { return (I18N[lang] || I18N.zh)[k] || k; }

function applyTheme() {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_THEME, theme);
  if (window.mermaid) {
    mermaid.initialize({ startOnLoad: false, theme: theme === 'dark' ? 'dark' : 'neutral', securityLevel: 'loose' });
  }
}

function applyLang() {
  localStorage.setItem(STORAGE_LANG, lang);
  document.getElementById('lang-btn').textContent = lang === 'zh' ? 'EN' : '中';
  document.getElementById('search-input').placeholder = t('searchPlaceholder');
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
}

function updateProgress() {
  const total = book.lectures.length;
  const done = book.lectures.filter((d) => doneSet.has(d.slug)).length;
  document.getElementById('progress-text').textContent = `${done} / ${total}`;
  document.getElementById('progress-fill').style.width = `${total ? Math.round((done / total) * 100) : 0}%`;
}

function renderSidebar(activeSlug) {
  const nav = document.getElementById('nav-tree');
  const groups = new Map();
  for (const lec of book.lectures) {
    const key = lang === 'en' ? lec.partEn : lec.part;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(lec);
  }

  let html = `<div class="nav-group"><a class="nav-item ${activeSlug === 'overview' ? 'active' : ''}" href="#/overview"><span class="nav-num">00</span><span>${t('overview')}</span></a></div>`;

  for (const [partName, items] of groups) {
    html += `<div class="nav-group"><div class="nav-group-title">${escapeHtml(partName)}</div>`;
    for (const d of items) {
      const isDone = doneSet.has(d.slug);
      html += `<a class="nav-item ${activeSlug === d.slug ? 'active' : ''}" href="#/doc/${d.slug}">
        <span class="nav-num">${String(d.lecture).padStart(2, '0')}</span>
        <span>${escapeHtml(d.shortTitle)}</span>
        ${isDone ? '<span class="nav-done">✓</span>' : ''}
      </a>`;
    }
    html += `</div>`;
  }

  html += `<div class="nav-group"><div class="nav-group-title">${t('references')}</div>`;
  for (const r of book.references) {
    const label = lang === 'en' ? r.shortTitleEn : r.shortTitle;
    html += `<a class="nav-item ${activeSlug === r.slug ? 'active' : ''}" href="#/doc/${r.slug}">
      <span class="nav-num">★</span>
      <span>${escapeHtml(label)}</span>
    </a>`;
  }
  html += `</div>`;
  nav.innerHTML = html;
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderMarkdown(md) {
  const tokens = [];
  const put = (html) => {
    const id = `@@TOK${tokens.length}@@`;
    tokens.push(html);
    return id;
  };

  // 1. Protect fenced code blocks (capture mermaid separately)
  let s = md.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, langTag, code) => {
    if (langTag.trim().toLowerCase() === 'mermaid') {
      return put(`<div class="mermaid-box"><div class="mermaid">${escapeHtml(code.trim())}</div></div>`);
    }
    return put(`<pre><code class="lang-${escapeHtml(langTag)}">${escapeHtml(code)}</code></pre>`);
  });

  // 2. Protect inline code
  s = s.replace(/`([^`\n]+)`/g, (_, code) => put(`<code>${escapeHtml(code)}</code>`));

  // 3. Protect display math $$...$$
  s = s.replace(/\$\$\n([\s\S]*?)\n\$\$/g, (_, tex) => {
    try {
      return put(`<div class="math-block">${katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false })}</div>`);
    } catch {
      return put(`<pre>${escapeHtml(tex)}</pre>`);
    }
  });

  // 4. Protect inline math $...$
  s = s.replace(/(?<!\\)\$([^$\n]+?)\$/g, (_, tex) => {
    try {
      return put(katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false }));
    } catch {
      return put(`<code>${escapeHtml(tex)}</code>`);
    }
  });

  let html = marked.parse(s, { gfm: true, breaks: false });

  // Restore tokens
  html = html.replace(/@@TOK(\d+)@@/g, (_, idx) => tokens[Number(idx)] ?? '');

  // Transform GitHub callouts inside blockquotes
  const wrap = document.createElement('div');
  wrap.innerHTML = html;

  wrap.querySelectorAll('blockquote').forEach((bq) => {
    const firstP = bq.querySelector('p');
    if (!firstP) return;
    const m = firstP.innerHTML.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:<br\s*\/?>|\s*\n|\s+)?([\s\S]*)$/i);
    if (m) {
      const kind = m[1].toLowerCase();
      firstP.innerHTML = m[2];
      const box = document.createElement('div');
      box.className = `callout ${kind}`;
      box.innerHTML = `<div class="callout-title">${kind}</div>${bq.innerHTML}`;
      bq.replaceWith(box);
    }
  });

  // Rewrite internal markdown links to SPA routes
  wrap.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href') || '';
    if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('#')) {
      if (href.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
      return;
    }
    const decoded = decodeURIComponent(href.split('#')[0]);
    if (decoded === 'README.md') {
      a.setAttribute('href', '#/overview');
    } else if (byFile.has(decoded)) {
      a.setAttribute('href', `#/doc/${byFile.get(decoded).slug}`);
    }
  });

  // Assign deterministic heading IDs for TOC
  let hid = 0;
  const tocItems = [];
  wrap.querySelectorAll('h2, h3').forEach((h) => {
    const id = `sec-${++hid}`;
    h.id = id;
    tocItems.push({ id, level: h.tagName === 'H3' ? 3 : 2, text: h.textContent.trim() });
  });

  return { html: wrap.innerHTML, tocItems };
}

async function runMermaid() {
  if (!window.mermaid) return;
  const nodes = [...document.querySelectorAll('.mermaid')];
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const src = el.textContent;
    try {
      const { svg } = await mermaid.render(`mmd_${Date.now()}_${i}`, src);
      el.innerHTML = svg;
    } catch {
      el.innerHTML = `<pre>${escapeHtml(src)}</pre>`;
    }
  }
}

function renderOverview() {
  renderSidebar('overview');
  document.getElementById('toc-nav').innerHTML = '';
  const groups = new Map();
  for (const lec of book.lectures) {
    if (!groups.has(lec.part)) groups.set(lec.part, { partEn: lec.partEn, items: [] });
    groups.get(lec.part).items.push(lec);
  }

  let cardsHtml = '';
  for (const [partZh, g] of groups) {
    const heading = lang === 'en' ? g.partEn : partZh;
    const sub = lang === 'en' ? partZh : g.partEn;
    cardsHtml += `<section class="module-card">
      <h3>${escapeHtml(heading)}</h3>
      <div class="sub">${escapeHtml(sub)}</div>
      <ul class="module-list">
        ${g.items.map((d) => `<li><a href="#/doc/${d.slug}"><span class="idx">${String(d.lecture).padStart(2, '0')}</span><span>${escapeHtml(d.shortTitle)}</span>${doneSet.has(d.slug) ? '<span class="nav-done">✓</span>' : ''}</a></li>`).join('')}
      </ul>
    </section>`;
  }

  document.getElementById('content').innerHTML = `
    <section class="hero">
      <div class="hero-kicker">MIT OCW 6.042J / 18.062J · Fall 2010 · Open Study Notes</div>
      <h1>${t('heroTitle')}</h1>
      <p>${t('heroDesc')}</p>
      ${t('langNote') ? `<p style="font-size:13px;color:var(--teal);margin-bottom:14px;">${t('langNote')}</p>` : ''}
      <div class="hero-stats">
        <span class="stat-chip"><strong>${book.lectures.length}</strong> ${t('lecturesStat')}</span>
        <span class="stat-chip"><strong>${book.stats.mermaidTotal}</strong> ${t('mermaidStat')}</span>
        <span class="stat-chip"><strong>${book.stats.exerciseTotal}</strong> ${t('exercisesStat')}</span>
        <a class="stat-chip" href="#/doc/cheatsheet"><strong>CHEATSHEET</strong> →</a>
        <a class="stat-chip" href="#/doc/glossary"><strong>GLOSSARY</strong> →</a>
      </div>
    </section>
    <div class="map-card">
      <img src="./assets/mit-6042j-map.svg" alt="MIT 6.042J 4-Module Course Map" />
    </div>
    <div class="module-grid">${cardsHtml}</div>
  `;
  document.title = 'MIT 6.042J Discrete Mathematics — Interactive Academic Reader';
}

async function renderDoc(slug) {
  const doc = bySlug.get(slug);
  if (!doc) { renderOverview(); return; }
  renderSidebar(slug);

  const { html, tocItems } = renderMarkdown(doc.body);
  const isLecture = doc.kind === 'lecture';
  const isDone = doneSet.has(doc.slug);
  const idx = book.lectures.findIndex((d) => d.slug === slug);
  const prevDoc = idx > 0 ? book.lectures[idx - 1] : null;
  const nextDoc = idx >= 0 && idx < book.lectures.length - 1 ? book.lectures[idx + 1] : null;
  const ghUrl = `https://github.com/Yuze-Li2026/discrete-mathematics/blob/main/${encodeURIComponent(doc.filename)}`;

  document.getElementById('content').innerHTML = `
    <div class="doc-toolbar">
      <span class="doc-badge">${escapeHtml(lang === 'en' ? doc.partEn : doc.part)}</span>
      <div class="doc-actions">
        ${doc.exerciseCount > 0 ? `<button id="toggle-sol-btn" class="action-btn" type="button">${t('expandAll')}</button>` : ''}
        ${isLecture ? `<button id="done-btn" class="action-btn ${isDone ? 'done' : ''}" type="button">${isDone ? t('markedDone') : t('markDone')}</button>` : ''}
        <a class="action-btn" href="${ghUrl}" target="_blank" rel="noopener">${t('editOnGithub')}</a>
      </div>
    </div>
    <article class="markdown-body">${html}</article>
    <nav class="doc-footer">
      ${prevDoc ? `<a class="pager-card" href="#/doc/${prevDoc.slug}"><small>← ${t('prev')}</small><strong>${String(prevDoc.lecture).padStart(2, '0')} · ${escapeHtml(prevDoc.shortTitle)}</strong></a>` : `<a class="pager-card" href="#/overview"><small>←</small><strong>${t('backOverview')}</strong></a>`}
      ${nextDoc ? `<a class="pager-card next" href="#/doc/${nextDoc.slug}"><small>${t('next')} →</small><strong>${String(nextDoc.lecture).padStart(2, '0')} · ${escapeHtml(nextDoc.shortTitle)}</strong></a>` : `<a class="pager-card next" href="#/doc/cheatsheet"><small>${t('references')} →</small><strong>CHEATSHEET</strong></a>`}
    </nav>
  `;

  document.getElementById('toc-nav').innerHTML = tocItems
    .map((it) => `<a class="toc-link l${it.level}" href="javascript:void(0)" data-target="${it.id}">${escapeHtml(it.text)}</a>`)
    .join('');

  document.querySelectorAll('.toc-link').forEach((link) => {
    link.addEventListener('click', () => {
      document.getElementById(link.dataset.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  const doneBtn = document.getElementById('done-btn');
  if (doneBtn) {
    doneBtn.addEventListener('click', () => {
      if (doneSet.has(doc.slug)) doneSet.delete(doc.slug);
      else doneSet.add(doc.slug);
      localStorage.setItem(STORAGE_DONE, JSON.stringify([...doneSet]));
      doneBtn.classList.toggle('done', doneSet.has(doc.slug));
      doneBtn.textContent = doneSet.has(doc.slug) ? t('markedDone') : t('markDone');
      updateProgress();
      renderSidebar(doc.slug);
    });
  }

  const solBtn = document.getElementById('toggle-sol-btn');
  if (solBtn) {
    let expanded = false;
    solBtn.addEventListener('click', () => {
      expanded = !expanded;
      document.querySelectorAll('.markdown-body details').forEach((el) => { el.open = expanded; });
      solBtn.textContent = expanded ? t('collapseAll') : t('expandAll');
    });
  }

  document.title = `${doc.title} · MIT 6.042J`;
  window.scrollTo({ top: 0, behavior: 'instant' });
  await runMermaid();
}

function handleRoute() {
  const hash = location.hash || '#/overview';
  document.getElementById('sidebar').classList.remove('open');
  const m = hash.match(/^#\/doc\/([a-z0-9-]+)$/);
  if (m) renderDoc(m[1]);
  else renderOverview();
}

function setupSearch() {
  const input = document.getElementById('search-input');
  const box = document.getElementById('search-results');

  const run = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { box.hidden = true; return; }
    const hits = [];
    for (const d of allDocs) {
      const hayTitle = `${d.title} ${d.shortTitle} ${(d.tags || []).join(' ')} ${(d.aliases || []).join(' ')}`.toLowerCase();
      const idxBody = d.body.toLowerCase().indexOf(q);
      if (hayTitle.includes(q) || idxBody !== -1) {
        let snip = '';
        if (idxBody !== -1) {
          const start = Math.max(0, idxBody - 36);
          snip = d.body.slice(start, start + 110).replace(/[#*`$\n]+/g, ' ').trim();
        }
        hits.push({ doc: d, score: hayTitle.includes(q) ? 2 : 1, snip });
      }
    }
    hits.sort((a, b) => b.score - a.score);
    if (!hits.length) {
      box.innerHTML = `<div class="search-hit"><div class="search-hit-meta">No matches</div></div>`;
    } else {
      box.innerHTML = hits.slice(0, 12).map(({ doc, snip }) => `
        <a class="search-hit" href="#/doc/${doc.slug}">
          <div class="search-hit-title">${escapeHtml(doc.title)}</div>
          <div class="search-hit-meta">${escapeHtml(lang === 'en' ? doc.partEn : doc.part)}</div>
          ${snip ? `<div class="search-hit-snip">…${escapeHtml(snip)}…</div>` : ''}
        </a>
      `).join('');
    }
    box.hidden = false;
  };

  input.addEventListener('input', run);
  box.addEventListener('click', () => { box.hidden = true; input.value = ''; });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrap')) box.hidden = true;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== input) {
      e.preventDefault();
      input.focus();
    } else if (e.key === 'Escape') {
      box.hidden = true;
      input.blur();
    }
  });
}

async function init() {
  applyTheme();
  applyLang();

  const res = await fetch('./data/book.json');
  book = await res.json();
  allDocs = [...book.lectures, ...book.references];
  for (const d of allDocs) {
    bySlug.set(d.slug, d);
    byFile.set(d.filename, d);
  }

  updateProgress();
  setupSearch();

  document.getElementById('menu-btn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });
  document.getElementById('theme-btn').addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    handleRoute();
  });
  document.getElementById('lang-btn').addEventListener('click', () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    applyLang();
    handleRoute();
  });

  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

init().catch((err) => {
  document.getElementById('content').innerHTML = `<div class="loading">Failed to load book data: ${escapeHtml(err.message)}</div>`;
});
"""


def build_llms_txt(lectures: List[Dict[str, Any]]) -> str:
    lines = [
        "# MIT 6.042J Discrete Mathematics — Chinese Study Notes & Online Reader",
        "",
        "> Complete self-contained 25-lecture study notes for MIT 6.042J / 18.062J Mathematics for Computer Science (Fall 2010), with proofs, worked examples, Mermaid diagrams, collapsible exercise solutions, cheatsheet, bilingual glossary, and automated Python verifiers.",
        "",
        "- Online Academic Reader (GitHub Pages): https://yuze-li2026.github.io/discrete-mathematics/",
        "- GitHub Repository: https://github.com/Yuze-Li2026/discrete-mathematics",
        "- Portfolio Hub: https://yuze-li2026.github.io/",
        "- License: CC BY-NC-SA 4.0 (MIT OCW 6.042J Fall 2010 adaptation)",
        "",
        "## Lectures",
    ]
    for d in lectures:
        lines.append(f"- Lecture {d['lecture']:02d} ({d['partEn']}): {d['title']} -> https://yuze-li2026.github.io/discrete-mathematics/#/doc/{d['slug']}")
    lines += [
        "",
        "## Reference Companions",
        "- Formula & Theorem Cheatsheet: https://yuze-li2026.github.io/discrete-mathematics/#/doc/cheatsheet",
        "- Bilingual Glossary & Notation: https://yuze-li2026.github.io/discrete-mathematics/#/doc/glossary",
        "",
    ]
    return "\n".join(lines)


def build_site(out_dir: Path) -> None:
    lectures, references = discover_documents()
    if not lectures:
        raise RuntimeError("No lecture markdown files found at repository root.")

    if out_dir.exists():
        shutil.rmtree(out_dir)
    (out_dir / "data").mkdir(parents=True, exist_ok=True)
    (out_dir / "assets").mkdir(parents=True, exist_ok=True)

    payload = {
        "lectures": lectures,
        "references": references,
        "stats": {
            "lectureCount": len(lectures),
            "referenceCount": len(references),
            "mermaidTotal": sum(d["mermaidCount"] for d in lectures + references),
            "exerciseTotal": sum(d["exerciseCount"] for d in lectures),
        },
    }
    (out_dir / "data" / "book.json").write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    (out_dir / "index.html").write_text(INDEX_HTML, encoding="utf-8")
    (out_dir / "styles.css").write_text(STYLES_CSS, encoding="utf-8")
    (out_dir / "app.js").write_text(APP_JS, encoding="utf-8")
    (out_dir / "favicon.svg").write_text(FAVICON_SVG, encoding="utf-8")
    (out_dir / "llms.txt").write_text(build_llms_txt(lectures), encoding="utf-8")
    (out_dir / ".nojekyll").write_text("", encoding="utf-8")

    svg_src = ROOT / "assets" / "mit-6042j-map.svg"
    if svg_src.exists():
        shutil.copy2(svg_src, out_dir / "assets" / svg_src.name)

    print(
        f"[build_site] Built {out_dir} | lectures={len(lectures)} | refs={len(references)} "
        f"| mermaid={payload['stats']['mermaidTotal']} | exercises={payload['stats']['exerciseTotal']}"
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Build MIT 6.042J static academic reader")
    parser.add_argument("--out", type=Path, default=ROOT / "_site", help="Output directory")
    args = parser.parse_args()
    build_site(args.out.resolve())
    return 0


if __name__ == "__main__":
    sys.exit(main())
