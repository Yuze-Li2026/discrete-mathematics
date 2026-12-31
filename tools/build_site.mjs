#!/usr/bin/env node
/**
 * Zero-CDN static academic book builder for MIT 6.042J Discrete Mathematics notes.
 * Pre-renders Markdown + KaTeX to HTML at build time and bundles local KaTeX CSS/fonts
 * & Mermaid into `_site/vendor/` so the site renders instantaneously offline or behind
 * any network (zero external CDN dependencies).
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const katex = require('katex');
const { marked } = require('marked');

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const outArgIdx = process.argv.indexOf('--out');
const OUT_DIR = resolve(ROOT, outArgIdx !== -1 && process.argv[outArgIdx + 1] ? process.argv[outArgIdx + 1] : '_site');

const PART_EN = {
  '一、证明与数论': 'Part I · Proofs & Number Theory',
  '二、图论与算法': 'Part II · Graph Theory & Algorithms',
  '三、求和、递推与计数': 'Part III · Sums, Recurrences & Counting',
  '四、离散概率': 'Part IV · Discrete Probability',
};

const LECTURE_EN = {
  1: 'Propositions, Quantifiers & Proofs',
  2: 'Ordinary Induction & Well-Ordering',
  3: 'Strong/Structural Induction & Invariants',
  4: 'Divisibility, GCD & Euclidean Algorithm',
  5: "Modular Arithmetic, Euler's Theorem & RSA",
  6: 'Graph Theory & Coloring',
  7: 'Bipartite Matching & Stable Marriage',
  8: 'Connectivity, Trees & MST',
  9: 'Communication Networks & Benes Routing',
  10: 'Euler/Hamilton Paths, Digraphs & Planarity',
  11: 'Relations, Partial Orders & Scheduling',
  12: 'Finite Sums & Closed Forms',
  13: 'Estimating Sums & Asymptotics',
  14: 'Divide-and-Conquer Recurrences',
  15: 'Linear Recurrences',
  16: 'Counting Rules I',
  17: 'Counting Rules II & Generating Functions',
  18: 'Probability Spaces',
  19: "Conditional Probability & Bayes' Rule",
  20: 'Independence',
  21: 'Random Variables & Distributions',
  22: 'Expectation & Indicators',
  23: 'Variance & Standard Deviation',
  24: 'Deviation & Tail Bounds',
  25: "Random Walks & Gambler's Ruin",
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function parseFrontmatter(raw) {
  const text = raw.replace(/\r\n/g, '\n');
  if (!text.startsWith('---\n')) return { meta: {}, body: text };
  const end = text.indexOf('\n---\n', 4);
  if (end === -1) return { meta: {}, body: text };
  const fm = text.slice(4, end);
  const body = text.slice(end + 5).replace(/^\n+/, '');
  const meta = {};
  let listKey = null;
  for (const line of fm.split('\n')) {
    if (!line.trim()) continue;
    if (line.startsWith('  - ') || line.startsWith('- ')) {
      if (listKey) {
        const v = line.split('- ').slice(1).join('- ').trim().replace(/^["']|["']$/g, '');
        (meta[listKey] ||= []).push(v);
      }
      continue;
    }
    const idx = line.indexOf(':');
    if (idx !== -1) {
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim();
      if (!v) {
        meta[k] = [];
        listKey = k;
      } else {
        listKey = null;
        meta[k] = /^\d+$/.test(v) ? Number(v) : v.replace(/^["']|["']$/g, '');
      }
    }
  }
  return { meta, body };
}

function preRenderMarkdown(md, fileToSlug) {
  const tokens = [];
  const put = (html) => {
    const id = `@@T${tokens.length}@@`;
    tokens.push(html);
    return id;
  };

  // 1. Protect fenced code blocks (Mermaid rendered client-side from local vendor/mermaid.min.js)
  let s = md.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    if (lang.trim().toLowerCase() === 'mermaid') {
      return put(`<figure class="diagram-plate"><div class="mermaid">${esc(code.trim())}</div></figure>`);
    }
    return put(`<pre><code>${esc(code)}</code></pre>`);
  });

  // 2. Protect inline code
  s = s.replace(/`([^`\n]+)`/g, (_, code) => put(`<code>${esc(code)}</code>`));

  // 3. Pre-render display math $$...$$ via KaTeX
  s = s.replace(/\$\$\n([\s\S]*?)\n\$\$/g, (_, tex) => {
    const html = katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false, strict: false });
    return put(`<div class="math-display">${html}</div>`);
  });

  // 4. Pre-render inline math $...$ via KaTeX
  s = s.replace(/(?<!\\)\$([^$\n]+?)\$/g, (_, tex) => {
    const html = katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false, strict: false });
    return put(html);
  });

  let html = marked.parse(s, { gfm: true, breaks: false });
  html = html.replace(/@@T(\d+)@@/g, (_, i) => tokens[Number(i)] ?? '');

  // Transform GitHub callouts (> [!NOTE] etc.) cleanly
  html = html.replace(
    /<blockquote>\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:<br\s*\/?>|\s*\n|\s+)?([\s\S]*?)<\/blockquote>/gi,
    (_, kind, rest) => {
      const k = kind.toLowerCase();
      return `<aside class="callout ${k}"><div class="callout-label">${kind.toUpperCase()}</div><p>${rest}</aside>`;
    }
  );

  // Rewrite internal .md links to SPA routes
  html = html.replace(/href="([^"]+)"/g, (full, href) => {
    if (href.startsWith('http://') || href.startsWith('https://')) {
      return `href="${href}" target="_blank" rel="noopener"`;
    }
    if (href.startsWith('#')) return full;
    const decoded = decodeURIComponent(href.split('#')[0]);
    if (decoded === 'README.md') return 'href="#/contents"';
    if (fileToSlug.has(decoded)) return `href="#/doc/${fileToSlug.get(decoded)}"`;
    return full;
  });

  // Strip trailing redundant Markdown nav footer (reader renders its own <nav class="pager">)
  html = html.replace(/<hr>\s*<p>(?:[^<]|<(?!\/p>))*href="#\/contents"(?:[^<]|<(?!\/p>))*<\/p>\s*$/i, '');

  // Inject deterministic heading IDs and extract TOC
  const toc = [];
  let hid = 0;
  html = html.replace(/<(h[23])>([\s\S]*?)<\/\1>/g, (_, tag, inner) => {
    const id = `s-${++hid}`;
    const plain = inner.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    toc.push({ id, level: tag === 'h3' ? 3 : 2, text: plain });
    return `<${tag} id="${id}">${inner}</${tag}>`;
  });

  return { html, toc };
}

function discoverDocs() {
  const files = readdirSync(ROOT).filter((f) => f.endsWith('.md')).sort();
  const rawLectures = [];
  const rawRefs = [];
  const fileToSlug = new Map();

  for (const name of files) {
    if (name === 'README.md' || name === 'README.en.md' || name === 'README.zh-CN.md' || name === 'LICENSE.md') continue;
    const { meta, body } = parseFrontmatter(readFileSync(join(ROOT, name), 'utf8'));
    const m = name.match(/^(\d{2})[- ](.+)\.md$/);
    if (m) {
      const num = Number(m[1]);
      const slug = `lecture-${m[1]}`;
      fileToSlug.set(name, slug);
      const rawTitle = String(meta.title || m[2]).replace(/^第\s*\d+\s*讲[：:\s　]*/, '').trim();
      rawLectures.push({ slug, filename: name, lecture: num, shortTitle: rawTitle || m[2], meta, body });
    } else if (['CHEATSHEET.md', 'GLOSSARY.md', 'STUDY_GUIDE.md'].includes(name)) {
      const slug = name.slice(0, -3).toLowerCase().replace(/_/g, '-');
      fileToSlug.set(name, slug);
      rawRefs.push({ slug, filename: name, meta, body });
    }
  }
  rawLectures.sort((a, b) => a.lecture - b.lecture);

  const lectures = rawLectures.map((d) => {
    const { html, toc } = preRenderMarkdown(d.body, fileToSlug);
    const part = String(d.meta.part || '扩展讲次');
    const shortEn = LECTURE_EN[d.lecture] || d.shortTitle;
    const plainText = d.body.replace(/```[\s\S]*?```/g, ' ').replace(/[#*`>$_|\\[\]()]/g, ' ').replace(/\s+/g, ' ').trim();
    return {
      slug: d.slug,
      filename: d.filename,
      kind: 'lecture',
      lecture: d.lecture,
      title: String(d.meta.title || d.shortTitle),
      titleEn: `Lecture ${String(d.lecture).padStart(2, '0')} · ${shortEn}`,
      shortTitle: d.shortTitle,
      shortTitleEn: shortEn,
      part,
      partEn: PART_EN[part] || part,
      tags: d.meta.tags || [],
      aliases: d.meta.aliases || [],
      exerciseCount: (d.body.match(/^<details>$/gm) || []).length,
      toc,
      searchText: `${shortEn} ${plainText}`,
      html,
    };
  });

  const references = rawRefs.map((d) => {
    const { html, toc } = preRenderMarkdown(d.body, fileToSlug);
    const shortEn = d.slug === 'study-guide' ? 'Study & Assessment Guide' : (d.slug === 'cheatsheet' ? 'Theorem Cheatsheet' : 'Bilingual Glossary');
    const plainText = d.body.replace(/```[\s\S]*?```/g, ' ').replace(/[#*`>$_|\\[\]()]/g, ' ').replace(/\s+/g, ' ').trim();
    return {
      slug: d.slug,
      filename: d.filename,
      kind: 'reference',
      lecture: null,
      title: String(d.meta.title || d.slug),
      titleEn: shortEn,
      shortTitle: d.slug === 'study-guide' ? '学习路径与验收' : (d.slug === 'cheatsheet' ? '公式与定理速查' : '中英文术语与符号'),
      shortTitleEn: shortEn,
      part: '附录',
      partEn: 'Appendices',
      tags: d.meta.tags || [],
      aliases: d.meta.aliases || [],
      exerciseCount: 0,
      toc,
      searchText: `${shortEn} ${plainText}`,
      html,
    };
  });

  return { lectures, references };
}

function copyVendorAssets(outDir) {
  const katexDist = dirname(require.resolve('katex/dist/katex.min.css'));
  const katexDst = join(outDir, 'vendor', 'katex');
  const fontsDst = join(katexDst, 'fonts');
  mkdirSync(fontsDst, { recursive: true });
  copyFileSync(join(katexDist, 'katex.min.css'), join(katexDst, 'katex.min.css'));
  copyFileSync(join(katexDist, '..', 'LICENSE'), join(katexDst, 'LICENSE.txt'));
  copyFileSync(join(ROOT, 'tools', 'KaTeX-FONT-LICENSE.txt'), join(fontsDst, 'OFL.txt'));
  for (const f of readdirSync(join(katexDist, 'fonts'))) {
    if (f.endsWith('.woff2')) copyFileSync(join(katexDist, 'fonts', f), join(fontsDst, f));
  }

  try {
    const mermaidMin = require.resolve('mermaid/dist/mermaid.min.js');
    copyFileSync(mermaidMin, join(outDir, 'vendor', 'mermaid.min.js'));
    copyFileSync(join(dirname(mermaidMin), '..', 'LICENSE'), join(outDir, 'vendor', 'mermaid-LICENSE.txt'));
  } catch {
    console.warn('[warn] mermaid/dist/mermaid.min.js not found; Mermaid blocks will show source text.');
  }
}

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect x="2" y="2" width="60" height="60" rx="12" fill="#1b365d"/>
  <text x="32" y="45" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="38" fill="#faf9f5">∀</text>
</svg>
`;

const INDEX_HTML = `<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
  <title>MIT 6.042J · Discrete Mathematics</title>
  <meta name="description" content="Unofficial Chinese self-study notes and assessment guide following MIT OCW 6.042J (Fall 2010). AI-assisted learning material." />
  <link rel="canonical" href="https://yuze-li2026.github.io/discrete-mathematics/" />
  <link rel="stylesheet" href="./vendor/katex/katex.min.css" />
  <link rel="stylesheet" href="./styles.css?v=6" />
</head>
<body>
  <header class="topbar">
    <div class="topbar-left">
      <button id="menu-btn" class="text-btn menu-btn" type="button" aria-label="Contents" aria-controls="sidebar" aria-expanded="false">☰</button>
      <a class="book-title" href="#/contents">
        <span class="book-num">MIT 6.042J</span>
        <span data-i18n="bookName">Discrete Mathematics</span>
      </a>
    </div>
    <div class="topbar-right">
      <button id="search-open" class="text-btn" type="button" data-i18n="searchBtn">Search</button>
      <span class="dot">·</span>
      <button id="lang-btn" class="text-btn" type="button">中文</button>
      <span class="dot">·</span>
      <button id="theme-btn" class="text-btn" type="button" aria-label="Theme">◐</button>
      <span class="dot">·</span>
      <a class="text-link" href="https://github.com/Yuze-Li2026/discrete-mathematics" target="_blank" rel="noopener">GitHub</a>
    </div>
  </header>

  <div class="shell">
    <aside id="sidebar" class="sidebar" aria-label="Table of contents">
      <div class="side-meta">
        <span data-i18n="contentsLabel">Contents</span>
        <span id="progress-text" class="mono">0 / 25</span>
      </div>
      <nav id="nav-tree"></nav>
      <a class="mobile-repository" href="https://github.com/Yuze-Li2026/discrete-mathematics" target="_blank" rel="noopener">GitHub ↗</a>
    </aside>

    <main id="content" class="content" tabindex="-1"></main>

    <aside class="toc-rail" aria-label="On this page">
      <div class="toc-head" data-i18n="tocTitle">On This Page</div>
      <nav id="toc-nav"></nav>
    </aside>
  </div>

  <dialog id="search-modal" class="search-modal">
    <div class="search-head">
      <input id="search-input" type="search" autocomplete="off" placeholder="Search lectures, theorems, terms…" />
      <form method="dialog"><button class="text-btn" aria-label="Close">✕</button></form>
    </div>
    <div id="search-results" class="search-results"></div>
  </dialog>

  <script type="module" src="./app.js?v=6"></script>
</body>
</html>
`;

const STYLES_CSS = `:root {
  color-scheme: light;
  --bg: #faf9f5;
  --surface: #ffffff;
  --tint: #f3f0e8;
  --rule: #e4dfd4;
  --ink: #1a1917;
  --ink-2: #57534e;
  --ink-3: #857f76;
  --accent: #1b365d;
  --burgundy: #7c2d12;
  --font-serif: "Iowan Old Style", "Palatino Linotype", Georgia, "Songti SC", "Noto Serif SC", serif;
  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
[data-theme="dark"] {
  color-scheme: dark;
  --bg: #111317;
  --surface: #161920;
  --tint: #1b202a;
  --rule: #252b36;
  --ink: #e6e4de;
  --ink-2: #9ca3af;
  --ink-3: #6b7280;
  --accent: #7ea8e8;
  --burgundy: #e09f6d;
}

* { box-sizing: border-box; scrollbar-width: thin; scrollbar-color: var(--rule) transparent; }
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--rule); border-radius: 99px; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  border-top: 2px solid var(--accent);
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 15.5px;
  line-height: 1.82;
  -webkit-font-smoothing: antialiased;
}
a {
  color: var(--accent);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
  text-decoration-color: color-mix(in srgb, currentColor 30%, transparent);
}
a:hover { text-decoration-color: currentColor; }
.mono { font-family: var(--font-mono); font-size: 12px; color: var(--ink-3); }

.topbar {
  position: sticky; top: 0; z-index: 30;
  height: 52px; padding: 0 24px;
  background: var(--bg);
  border-bottom: 1px solid var(--rule);
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
}
.topbar-left, .topbar-right { display: flex; align-items: center; gap: 10px; }
.book-title {
  font-family: var(--font-serif); font-size: 16px; color: var(--ink);
  text-decoration: none; display: inline-flex; align-items: baseline; gap: 8px;
}
.book-num { font-weight: 600; letter-spacing: 0.01em; }
.book-sep { color: var(--ink-3); }
.dot { color: var(--ink-3); opacity: 0.55; }
.text-btn, .text-link {
  background: none; border: none; padding: 0; font: inherit; font-size: 13.5px;
  color: var(--ink-2); cursor: pointer; text-decoration: none;
}
.text-btn:hover, .text-link:hover { color: var(--ink); }
.menu-btn { display: none; }

.shell {
  max-width: 1320px; margin: 0 auto;
  display: grid; grid-template-columns: 256px minmax(0, 1fr) 210px;
  min-height: calc(100vh - 54px);
}

.sidebar {
  border-right: 1px solid var(--rule);
  padding: 20px 14px 40px;
  position: sticky; top: 52px; height: calc(100vh - 52px); overflow-y: auto;
}
.side-meta {
  display: flex; justify-content: space-between; align-items: baseline;
  padding: 0 8px 10px; margin-bottom: 12px; border-bottom: 1px solid var(--rule);
  font-size: 12px; color: var(--ink-3); letter-spacing: 0.04em; text-transform: uppercase;
}
.nav-group { margin-bottom: 16px; }
.nav-group-label {
  font-size: 11.5px; font-weight: 600; color: var(--ink-3);
  padding: 4px 8px; letter-spacing: 0.02em;
}
.nav-link {
  display: flex; align-items: baseline; gap: 8px;
  padding: 5px 8px; border-radius: 5px; font-size: 13.4px;
  color: var(--ink-2); text-decoration: none; line-height: 1.45;
}
.nav-link:hover { color: var(--ink); background: var(--tint); }
.nav-link.active { color: var(--accent); font-weight: 600; background: var(--tint); }
.nav-idx { font-family: var(--font-mono); font-size: 11.5px; color: var(--ink-3); width: 20px; flex-shrink: 0; }
.nav-check { margin-left: auto; color: var(--accent); font-size: 11.5px; }

.content {
  max-width: 780px; width: 100%; margin: 0 auto;
  padding: 36px 42px 84px; min-width: 0;
}

.toc-rail {
  border-left: 1px solid var(--rule);
  padding: 24px 16px;
  position: sticky; top: 52px; height: calc(100vh - 52px); overflow-y: auto;
}
.toc-head { font-size: 11.5px; color: var(--ink-3); letter-spacing: 0.04em; text-transform: uppercase; margin-bottom: 10px; }
.toc-a {
  display: block; font-size: 12.6px; color: var(--ink-2); text-decoration: none;
  padding: 3px 0 3px 8px; border-left: 1.5px solid transparent; line-height: 1.45;
}
.toc-a.l3 { padding-left: 18px; font-size: 12px; color: var(--ink-3); }
.toc-a:hover { color: var(--accent); border-left-color: var(--accent); }

/* Book Cover / Contents */
.cover-head { padding-bottom: 24px; margin-bottom: 28px; border-bottom: 1px solid var(--rule); }
.cover-head h1 { font-family: var(--font-serif); font-size: 30px; font-weight: 600; margin: 0 0 8px; line-height: 1.25; }
.cover-head p { margin: 0 0 14px; color: var(--ink-2); font-size: 15px; }
.cover-links { display: flex; gap: 14px; flex-wrap: wrap; font-size: 14px; }

.plate-wrap {
  background: var(--bg); border: 1px solid var(--rule); border-radius: 6px;
  padding: 12px; margin-bottom: 32px;
}
.plate-wrap img { width: 100%; height: auto; display: block; }

.part-block { margin-bottom: 28px; }
.part-block h2 {
  font-family: var(--font-serif); font-size: 18px; font-weight: 600;
  margin: 0 0 10px; padding-bottom: 6px; border-bottom: 1px solid var(--rule);
}
.part-en { font-family: var(--font-sans); font-size: 12.5px; font-weight: 400; color: var(--ink-3); margin-left: 8px; }
.toc-list { list-style: none; margin: 0; padding: 0; }
.toc-list li { border-bottom: 1px solid color-mix(in srgb, var(--rule) 55%, transparent); }
.toc-list a {
  display: flex; align-items: baseline; gap: 12px; padding: 8px 4px;
  color: var(--ink); text-decoration: none;
}
.toc-list a:hover { color: var(--accent); }
.toc-list .num { font-family: var(--font-mono); font-size: 12.5px; color: var(--ink-3); width: 24px; }

/* Article Typography (LaTeX Monograph + Booktabs) */
.doc-bar {
  display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 10px;
  padding-bottom: 12px; margin-bottom: 22px; border-bottom: 1px solid var(--rule);
  font-size: 13px; color: var(--ink-3);
}
.doc-bar-actions { display: flex; gap: 14px; flex-wrap: wrap; }
.doc-bar-actions button, .doc-bar-actions a {
  background: none; border: none; padding: 0; font: inherit; color: var(--ink-2); cursor: pointer; text-decoration: none;
}
.doc-bar-actions button:hover, .doc-bar-actions a:hover { color: var(--accent); }
.doc-bar-actions button.done { color: var(--accent); font-weight: 600; }

.prose h1 { font-family: var(--font-serif); font-size: 28px; font-weight: 600; margin: 0 0 16px; line-height: 1.3; }
.prose h2 {
  font-family: var(--font-serif); font-size: 20px; font-weight: 600;
  margin: 36px 0 12px; padding-bottom: 6px; border-bottom: 1px solid var(--rule);
}
.prose h3 { font-family: var(--font-serif); font-size: 16.8px; font-weight: 600; margin: 24px 0 8px; color: var(--accent); }
.prose p { margin: 0 0 15px; }
.prose ul, .prose ol { padding-left: 22px; margin: 0 0 15px; }
.prose li { margin-bottom: 5px; }
.prose code { font-family: var(--font-mono); font-size: 0.87em; background: var(--tint); padding: 1.5px 5px; border-radius: 3px; }
.prose pre { background: var(--tint); border: 1px solid var(--rule); border-radius: 5px; padding: 14px 16px; overflow-x: auto; line-height: 1.55; }
.prose pre code { background: none; padding: 0; }
.prose blockquote {
  margin: 16px 0; padding: 8px 16px; border-left: 2px solid var(--rule); color: var(--ink-2);
}
.prose blockquote p:last-child { margin-bottom: 0; }

/* Understated Academic Callouts */
.callout {
  margin: 18px 0; padding: 12px 16px; background: var(--tint);
  border-left: 2.5px solid var(--accent);
}
.callout.warning, .callout.caution, .callout.important { border-left-color: var(--burgundy); }
.callout-label {
  font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.06em;
  color: var(--accent); margin-bottom: 4px;
}
.callout.warning .callout-label, .callout.caution .callout-label, .callout.important .callout-label { color: var(--burgundy); }
.callout p:last-child { margin-bottom: 0; }

/* Classic LaTeX booktabs Tables (horizontal rules only, zero vertical borders) */
.prose table {
  width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14.2px;
  border-top: 1.5px solid var(--ink); border-bottom: 1.5px solid var(--ink);
  display: block; overflow-x: auto;
}
.prose thead th {
  border-bottom: 1px solid var(--ink); padding: 8px 12px; font-weight: 600; text-align: left;
  background: transparent;
}
.prose td { padding: 7px 12px; border-bottom: 1px solid color-mix(in srgb, var(--rule) 55%, transparent); }
.prose tbody tr:last-child td { border-bottom: none; }

.prose details {
  margin: 12px 0; padding: 8px 14px; border-left: 2px solid var(--rule); background: var(--tint);
}
.prose details summary { cursor: pointer; font-weight: 500; color: var(--accent); }
.prose details[open] summary { margin-bottom: 10px; }

.math-display { overflow-x: auto; padding: 8px 0; margin: 14px 0; text-align: center; }
.katex { font-size: 1.03em; }

.diagram-plate {
  margin: 20px 0; padding: 16px; border: 1px solid var(--rule); border-radius: 6px;
  background: var(--surface); overflow-x: auto; text-align: center;
}

.pager {
  margin-top: 44px; padding-top: 20px; border-top: 1px solid var(--rule);
  display: flex; justify-content: space-between; gap: 16px; font-size: 14px;
}
.pager a { text-decoration: none; color: var(--ink); }
.pager a:hover { color: var(--accent); }
.pager small { display: block; font-size: 12px; color: var(--ink-3); }

/* Search Modal */
.search-modal {
  border: 1px solid var(--rule); border-radius: 8px; padding: 0;
  background: var(--surface); color: var(--ink);
  width: min(580px, 92vw); max-height: 76vh; overflow: hidden;
}
.search-modal::backdrop { background: rgba(15, 18, 24, 0.5); }
.search-head { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--rule); }
.search-head input {
  flex: 1; border: none; outline: none; background: transparent; color: var(--ink); font-size: 15px;
}
.search-results { max-height: calc(76vh - 54px); overflow-y: auto; padding: 6px; }
.hit { display: block; padding: 9px 12px; border-radius: 5px; text-decoration: none; color: var(--ink); }
.hit:hover { background: var(--tint); }
.hit-title { font-weight: 600; font-size: 14px; color: var(--accent); }
.hit-snip { font-size: 12.6px; color: var(--ink-2); margin-top: 2px; }

@media (max-width: 1100px) {
  .shell { grid-template-columns: 240px minmax(0, 1fr); }
  .toc-rail { display: none; }
}
@media (max-width: 800px) {
  .menu-btn { display: inline; }
  .shell { grid-template-columns: 1fr; }
  .sidebar {
    position: fixed; left: 0; top: 52px; bottom: 0; width: 268px; z-index: 40;
    background: var(--bg); transform: translateX(-100%); transition: transform 0.2s ease;
  }
  .sidebar.open { transform: translateX(0); }
  .content { padding: 24px 20px 64px; }
}

/* Reader system: quiet academic typography, explicit navigation, accessible contrast. */
:root {
  --bg:#f8f7f3; --surface:#fffefa; --tint:#edf1f3; --rule:#dce1e3;
  --ink:#162b42; --ink-2:#42566a; --ink-3:#5c6b78; --accent:#315d87;
  --header-h:64px;
}
[data-theme="dark"] {
  --bg:#111821; --surface:#171f29; --tint:#202d3b; --rule:#35414f;
  --ink:#e7edf3; --ink-2:#b6c4d2; --ink-3:#9caebe; --accent:#a5c8e7; --burgundy:#f0ab86;
}
body { border-top:0; font-size:16px; line-height:1.75; }
.topbar { height:var(--header-h); padding-inline:28px; background:var(--surface); }
.topbar-left, .topbar-right { gap:12px; min-width:0; }
.book-title { color:var(--ink); font-family:var(--font-sans); font-weight:700; font-size:17px; letter-spacing:-.02em; white-space:nowrap; flex-direction:row-reverse; gap:10px; }
.book-num { color:var(--ink-3); font-weight:500; font-size:11.5px; letter-spacing:.03em; }
.book-sep,.topbar-right>.dot { display:none; }
.text-btn,.text-link { color:var(--ink-2); padding:5px 10px; min-height:36px; border:1px solid var(--rule); border-radius:6px; display:inline-flex; align-items:center; justify-content:center; font-weight:600; line-height:1.3; }
.text-btn:hover,.text-link:hover { background:var(--tint); color:var(--ink); }
#search-open { min-width:140px; justify-content:space-between; background:var(--bg); }
#search-open::after { content:"/"; font-family:var(--font-mono); font-size:12px; color:var(--ink-3); border:1px solid var(--rule); border-radius:4px; padding:1px 5px; margin-left:14px; }
:focus-visible { outline:2px solid var(--accent); outline-offset:3px; }
.shell { max-width:1480px; grid-template-columns:270px minmax(0,1fr) 230px; min-height:calc(100dvh - var(--header-h)); }
.sidebar { top:var(--header-h); height:calc(100dvh - var(--header-h)); padding:20px 14px 40px 20px; background:var(--bg); }
.side-meta { padding:4px 10px 13px; font-weight:700; font-size:12px; color:var(--ink-2); }
.nav-group { margin-bottom:20px; }
.nav-group-label { font-size:12px; font-weight:700; color:var(--ink-2); letter-spacing:.02em; margin-bottom:4px; }
.nav-link { padding:8px 10px; font-size:13.8px; line-height:1.45; border-left:2px solid transparent; border-radius:4px; }
.nav-link.active { color:var(--accent); background:var(--tint); border-left-color:var(--accent); }
.nav-idx { font-size:12px; color:var(--ink-3); }
.content { padding:38px clamp(24px,4vw,64px) 88px; max-width:none; background:var(--surface); }
.prose, .doc-bar, .pager { max-width:790px; margin-inline:auto; }
.toc-rail { background:var(--bg); top:var(--header-h); height:calc(100dvh - var(--header-h)); padding:25px 18px; }
.toc-head { font-size:12px; color:var(--ink-2); font-weight:700; letter-spacing:.04em; margin-bottom:14px; }
.toc-a { padding:7px 8px; font-size:13px; color:var(--ink-2); line-height:1.5; border-left:2px solid var(--rule); }
.toc-a.l3 { font-size:12.5px; color:var(--ink-3); }
.rail-note { color:var(--ink-3); font-size:12px; margin:16px 0; }
.rail-link { display:block; color:var(--accent); margin:10px 0; font-size:13px; text-decoration:underline; text-decoration-color:currentColor; }
.toc-button { border:0; background:none; font:inherit; text-align:left; width:100%; cursor:pointer; color:var(--ink-2); }
.cover-head { padding:0 0 30px; margin:0 0 32px; border-bottom:1px solid var(--rule); }
.cover-eyebrow { color:var(--accent); text-transform:uppercase; font-size:12px; font-weight:700; letter-spacing:.095em; margin-bottom:12px; }
.cover-head h1 { font-family:var(--font-serif); font-weight:600; font-size:clamp(32px,3.4vw,43px); line-height:1.22; letter-spacing:-.025em; margin:0 0 15px; max-width:20ch; }
.cover-head p { font-size:16px; color:var(--ink-2); line-height:1.65; max-width:62ch; margin:0 0 20px; }
.cover-links { gap:10px; align-items:center; }
.cover-links a { font-weight:650; color:var(--accent); padding:9px 13px; border:1px solid var(--rule); border-radius:6px; text-decoration:none; line-height:1.4; }
.cover-links a:hover { background:var(--tint); }
.cover-links a:first-child { background:var(--accent); color:var(--surface); border-color:var(--accent); }
.cover-links a:first-child:hover { filter:brightness(.92); }
.cover-section-title { margin:0 0 14px; font-size:13px; font-weight:700; color:var(--ink-3); text-transform:uppercase; letter-spacing:.08em; }
.course-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:26px 32px; }
.part-block { margin:0; padding-top:15px; border-top:2px solid var(--rule); scroll-margin-top:calc(var(--header-h) + 16px); }
.part-block h2 { font-family:var(--font-serif); font-size:19px; font-weight:600; line-height:1.35; letter-spacing:-.02em; border:0; padding:0; margin:0 0 10px; }
.part-en { display:block; color:var(--ink-3); margin:4px 0 0; font-size:12px; font-weight:500; line-height:1.4; }
.toc-list li { border-color:var(--rule); }
.toc-list a { line-height:1.45; font-size:14.5px; gap:9px; padding:10px 3px; }
.toc-list a:hover { background:var(--tint); }
.toc-list .num { flex:0 0 24px; font-size:12px; }
.doc-bar { border-color:var(--rule); margin-block:0 28px; color:var(--ink-3); font-size:13px; }
.doc-bar-actions button,.doc-bar-actions a { border:1px solid var(--rule); border-radius:5px; padding:5px 8px; color:var(--accent); font-weight:600; }
.doc-bar-actions { gap:8px; }
.prose { line-height:1.85; color:var(--ink); overflow-wrap:anywhere; }
.prose h1 { font-family:var(--font-serif); font-size:clamp(27px,2.6vw,35px); font-weight:600; letter-spacing:-.03em; line-height:1.36; }
.prose h2 { font-family:var(--font-serif); font-weight:600; font-size:22px; margin-top:40px; }
.prose h3 { font-family:var(--font-sans); font-size:17.5px; font-weight:700; }
.prose h2,.prose h3 { scroll-margin-top:calc(var(--header-h) + 18px); }
.prose p { margin-bottom:17px; }
.prose a { text-decoration-color:currentColor; text-underline-offset:3px; }
.prose blockquote { background:var(--tint); border-color:var(--accent); border-radius:0 5px 5px 0; }
.prose pre,.prose details { border-color:var(--rule); }
.prose table { font-size:14px; }
.math-display { max-width:100%; overflow-x:auto; min-width:0; overscroll-behavior-inline:contain; }
.math-display > .katex-display { width:max-content; min-width:100%; margin:0; }
.math-display[tabindex]:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
@media (min-width:801px) { .menu-btn { display:none; } }
.search-modal { border-radius:10px; }
.search-head { padding:14px 18px; }
.hit { padding:12px; border-bottom:1px solid var(--rule); }
.mobile-repository { display:none; }
@media (max-width:1250px) { .shell { grid-template-columns:250px minmax(0,1fr) 205px; } .content { padding-inline:34px; } }
@media (max-width:1100px) { .shell { grid-template-columns:240px minmax(0,1fr); } .content { padding-inline:36px; } }
@media (max-width:800px) {
  :root { --header-h:60px; }
  .shell { display:block; }
  .topbar { padding:0 14px; gap:8px; }
  .topbar-left,.topbar-right { gap:6px; }
  .menu-btn { display:inline-flex; width:36px; padding:0; flex:0 0 36px; }
  .book-title { font-size:15px; white-space:nowrap; max-width:100%; }
  .book-num { display:none; }
  .topbar-right .text-link { display:none; }
  #search-open { min-width:0; padding-inline:8px; }
  #search-open::after { display:none; }
  #theme-btn,#lang-btn { padding-inline:8px; }
  .sidebar { top:var(--header-h); bottom:0; height:calc(100dvh - var(--header-h)); padding:15px 13px; width:min(310px,88vw); border-right:1px solid var(--rule); box-shadow:10px 0 28px rgba(15,26,38,.12); }
  .mobile-repository { display:block; padding:8px 12px; }
  .content { padding:26px 18px 60px; }
  .cover-head { margin-bottom:24px; padding-bottom:24px; }
  .cover-head h1 { font-size:32px; max-width:none; }
  .cover-head p { font-size:15px; }
  .cover-links a { font-size:13.5px; padding:8px 10px; }
  .course-grid { grid-template-columns:minmax(0,1fr); gap:24px; }
  .part-block h2 { font-size:17px; }
  .prose h1 { font-size:28px; }
  .prose h2 { font-size:21px; }
  .doc-bar { margin-bottom:20px; gap:6px; }
  .doc-bar-actions { gap:6px; }
}
@media (max-width:370px) {
  .topbar { padding-inline:10px; }
  .book-title { font-size:13px; }
  .topbar-left,.topbar-right { gap:4px; }
  .text-btn { padding-inline:6px; font-size:12px; }
}
@media (prefers-reduced-motion:reduce) { html {scroll-behavior:auto;} .sidebar { transition:none; } }
`;

const APP_JS = readFileSync(join(ROOT, 'tools', 'app-client.js'), 'utf8');

function buildLlms(lectures) {
  const lines = [
    '# MIT 6.042J Discrete Mathematics — Chinese Study Notes & Online Reader',
    '',
    '- Online Reader: https://yuze-li2026.github.io/discrete-mathematics/',
    '- Repository: https://github.com/Yuze-Li2026/discrete-mathematics',
    '- License: CC BY-NC-SA 4.0',
    '',
    '## Lectures',
    ...lectures.map((d) => `- Lecture ${String(d.lecture).padStart(2, '0')} (${d.partEn}): ${d.title}`),
  ];
  return lines.join('\n') + '\n';
}

const { lectures, references } = discoverDocs();
if (existsSync(OUT_DIR)) rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(join(OUT_DIR, 'data', 'docs'), { recursive: true });
mkdirSync(join(OUT_DIR, 'assets'), { recursive: true });

copyVendorAssets(OUT_DIR);

const allDocs = [...lectures, ...references];
if (!references.some(d => d.slug === 'study-guide')) {
  throw new Error('Required study guide missing from reader');
}
for (const doc of allDocs) {
  if (!/^[a-z0-9-]+$/.test(doc.slug)) {
    throw new Error(`Invalid SPA route slug: ${doc.slug}`);
  }
}
const katexErrors = allDocs.reduce((n, d) => n + (d.html.match(/katex-error/g) || []).length, 0);
if (katexErrors > 0) {
  console.error(`[build_site] Found ${katexErrors} KaTeX render errors!`);
  process.exit(1);
}

for (const d of allDocs) {
  writeFileSync(join(OUT_DIR, 'data', 'docs', `${d.slug}.json`), JSON.stringify({ html: d.html }));
}
const stripHtml = ({ html: _html, ...meta }) => meta;
writeFileSync(
  join(OUT_DIR, 'data', 'index.json'),
  JSON.stringify({ lectures: lectures.map(stripHtml), references: references.map(stripHtml) }),
);
writeFileSync(join(OUT_DIR, 'index.html'), INDEX_HTML);
writeFileSync(join(OUT_DIR, 'styles.css'), STYLES_CSS);
writeFileSync(join(OUT_DIR, 'app.js'), APP_JS);
writeFileSync(join(OUT_DIR, 'favicon.svg'), FAVICON_SVG);
writeFileSync(join(OUT_DIR, 'llms.txt'), buildLlms(lectures));
writeFileSync(join(OUT_DIR, '.nojekyll'), '');

for (const svgFile of ['mit-6042j-map.svg', 'mit-6042j-map-dark.svg']) {
  const svgSrc = join(ROOT, 'assets', svgFile);
  if (existsSync(svgSrc)) copyFileSync(svgSrc, join(OUT_DIR, 'assets', svgFile));
}

const katexHits = allDocs.reduce((n, d) => n + (d.html.match(/katex-html/g) || []).length, 0);
console.log(`[build_site] Zero-CDN lazy-chunk book built -> ${OUT_DIR} | lectures=${lectures.length} | refs=${references.length} | KaTeX=${katexHits} (0 errors)`);
