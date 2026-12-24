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
    if (name === 'README.md' || name === 'README.en.md' || name === 'LICENSE.md') continue;
    const { meta, body } = parseFrontmatter(readFileSync(join(ROOT, name), 'utf8'));
    const m = name.match(/^(\d{2})\s+(.+)\.md$/);
    if (m) {
      const num = Number(m[1]);
      const slug = `lecture-${m[1]}`;
      fileToSlug.set(name, slug);
      rawLectures.push({ slug, filename: name, lecture: num, shortTitle: m[2], meta, body });
    } else if (name === 'CHEATSHEET.md' || name === 'GLOSSARY.md') {
      const slug = name.slice(0, -3).toLowerCase();
      fileToSlug.set(name, slug);
      rawRefs.push({ slug, filename: name, meta, body });
    }
  }
  rawLectures.sort((a, b) => a.lecture - b.lecture);

  const lectures = rawLectures.map((d) => {
    const { html, toc } = preRenderMarkdown(d.body, fileToSlug);
    const part = String(d.meta.part || '扩展讲次');
    const plainText = d.body.replace(/```[\s\S]*?```/g, ' ').replace(/[#*`>$_|\\[\]()]/g, ' ').replace(/\s+/g, ' ').trim();
    return {
      slug: d.slug,
      filename: d.filename,
      kind: 'lecture',
      lecture: d.lecture,
      title: String(d.meta.title || d.shortTitle),
      shortTitle: d.shortTitle,
      part,
      partEn: PART_EN[part] || part,
      tags: d.meta.tags || [],
      aliases: d.meta.aliases || [],
      exerciseCount: (d.body.match(/^<details>$/gm) || []).length,
      toc,
      searchText: plainText,
      html,
    };
  });

  const references = rawRefs.map((d) => {
    const { html, toc } = preRenderMarkdown(d.body, fileToSlug);
    const plainText = d.body.replace(/```[\s\S]*?```/g, ' ').replace(/[#*`>$_|\\[\]()]/g, ' ').replace(/\s+/g, ' ').trim();
    return {
      slug: d.slug,
      filename: d.filename,
      kind: 'reference',
      lecture: null,
      title: String(d.meta.title || d.slug),
      shortTitle: d.slug === 'cheatsheet' ? '公式与定理速查' : '中英文术语与符号',
      shortTitleEn: d.slug === 'cheatsheet' ? 'Theorem Cheatsheet' : 'Bilingual Glossary',
      part: '附录',
      partEn: 'Appendices',
      tags: d.meta.tags || [],
      aliases: d.meta.aliases || [],
      exerciseCount: 0,
      toc,
      searchText: plainText,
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
  for (const f of readdirSync(join(katexDist, 'fonts'))) {
    if (f.endsWith('.woff2')) copyFileSync(join(katexDist, 'fonts', f), join(fontsDst, f));
  }

  try {
    const mermaidMin = require.resolve('mermaid/dist/mermaid.min.js');
    copyFileSync(mermaidMin, join(outDir, 'vendor', 'mermaid.min.js'));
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
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
  <title>MIT 6.042J · Discrete Mathematics</title>
  <meta name="description" content="Complete 25-lecture Chinese study notes for MIT 6.042J Mathematics for Computer Science (Fall 2010), pre-rendered with KaTeX math, Mermaid diagrams, cheatsheet, and glossary." />
  <link rel="canonical" href="https://yuze-li2026.github.io/discrete-mathematics/" />
  <link rel="stylesheet" href="./vendor/katex/katex.min.css" />
  <link rel="stylesheet" href="./styles.css?v=2" />
</head>
<body>
  <header class="topbar">
    <div class="topbar-left">
      <button id="menu-btn" class="text-btn menu-btn" type="button" aria-label="Contents">目录</button>
      <a class="book-title" href="#/contents">
        <span class="book-num">MIT 6.042J</span>
        <span class="book-sep">·</span>
        <span data-i18n="bookName">计算机科学数学</span>
      </a>
    </div>
    <div class="topbar-right">
      <button id="search-open" class="text-btn" type="button" data-i18n="searchBtn">搜索</button>
      <span class="dot">·</span>
      <button id="lang-btn" class="text-btn" type="button">EN</button>
      <span class="dot">·</span>
      <button id="theme-btn" class="text-btn" type="button" aria-label="Theme">◐</button>
      <span class="dot">·</span>
      <a class="text-link" href="https://github.com/Yuze-Li2026/discrete-mathematics" target="_blank" rel="noopener">GitHub</a>
    </div>
  </header>

  <div class="shell">
    <aside id="sidebar" class="sidebar" aria-label="Table of contents">
      <div class="side-meta">
        <span data-i18n="contentsLabel">目录</span>
        <span id="progress-text" class="mono">0 / 25</span>
      </div>
      <nav id="nav-tree"></nav>
    </aside>

    <main id="content" class="content" tabindex="-1"></main>

    <aside class="toc-rail" aria-label="On this page">
      <div class="toc-head" data-i18n="tocTitle">本节纲要</div>
      <nav id="toc-nav"></nav>
    </aside>
  </div>

  <dialog id="search-modal" class="search-modal">
    <div class="search-head">
      <input id="search-input" type="search" autocomplete="off" placeholder="搜索讲次、定理、术语或关键词…" />
      <form method="dialog"><button class="text-btn" aria-label="Close">✕</button></form>
    </div>
    <div id="search-results" class="search-results"></div>
  </dialog>

  <script defer src="./vendor/mermaid.min.js"></script>
  <script type="module" src="./app.js?v=2"></script>
</body>
</html>
`;

const STYLES_CSS = `:root {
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
  --bg: #121418;
  --surface: #181b21;
  --tint: #1b1f27;
  --rule: #282d37;
  --ink: #e7e5e0;
  --ink-2: #a8a39b;
  --ink-3: #78736b;
  --accent: #8fb4e8;
  --burgundy: #e09f6d;
}

* { box-sizing: border-box; }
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
  background: #faf9f5; border: 1px solid var(--rule); border-radius: 6px;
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
`;

const APP_JS = `const K_DONE = 'dm6042_done_v1';
const K_THEME = 'dm6042_theme_v1';
const K_LANG = 'dm6042_lang_v1';

const I18N = {
  zh: {
    bookName: '计算机科学数学',
    searchBtn: '搜索',
    contentsLabel: '目录',
    tocTitle: '本节纲要',
    coverTitle: 'MIT 6.042J · 计算机科学数学',
    coverDesc: 'MIT 6.042J / 18.062J（Fall 2010）25 讲中文学习讲义，配套公式速查与双语术语表。',
    startRead: '从第 01 讲开始 →',
    cheatsheet: '公式速查表',
    glossary: '术语与符号',
    appendices: '附录',
    expandAll: '展开解答',
    collapseAll: '折叠解答',
    markDone: '标记已读',
    markedDone: '✓ 已读',
    source: 'GitHub',
    prev: '上一讲',
    next: '下一讲',
    contents: '目录',
    searchPh: '搜索讲次、定理、术语或正文…',
    noMatch: '无匹配结果',
  },
  en: {
    bookName: 'Discrete Mathematics',
    searchBtn: 'Search',
    contentsLabel: 'Contents',
    tocTitle: 'On This Page',
    coverTitle: 'MIT 6.042J · Mathematics for Computer Science',
    coverDesc: '25 Chinese self-study lectures following MIT 6.042J (Fall 2010), with theorem cheatsheet and bilingual glossary.',
    startRead: 'Start Lecture 01 →',
    cheatsheet: 'Cheatsheet',
    glossary: 'Glossary',
    appendices: 'Appendices',
    expandAll: 'Expand Solutions',
    collapseAll: 'Collapse Solutions',
    markDone: 'Mark Read',
    markedDone: '✓ Read',
    source: 'GitHub',
    prev: 'Previous',
    next: 'Next',
    contents: 'Contents',
    searchPh: 'Search lectures, theorems, terms…',
    noMatch: 'No matches',
  },
};

let book = null;
let allDocs = [];
let bySlug = new Map();
let doneSet = new Set(JSON.parse(localStorage.getItem(K_DONE) || '[]'));
let lang = localStorage.getItem(K_LANG) || 'zh';
let theme = localStorage.getItem(K_THEME) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

const t = (k) => (I18N[lang] || I18N.zh)[k] || k;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function applyTheme() {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(K_THEME, theme);
  if (window.mermaid) {
    mermaid.initialize({ startOnLoad: false, theme: theme === 'dark' ? 'dark' : 'neutral', securityLevel: 'loose' });
  }
}

function applyLang() {
  localStorage.setItem(K_LANG, lang);
  document.getElementById('lang-btn').textContent = lang === 'zh' ? 'EN' : '中文';
  document.getElementById('search-input').placeholder = t('searchPh');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
}

function updateProgress() {
  const done = book.lectures.filter((d) => doneSet.has(d.slug)).length;
  document.getElementById('progress-text').textContent = \`\${done} / \${book.lectures.length}\`;
}

function renderSidebar(activeSlug) {
  const groups = new Map();
  for (const d of book.lectures) {
    const key = lang === 'en' ? d.partEn : d.part;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(d);
  }
  let html = \`<div class="nav-group"><a class="nav-link \${activeSlug === 'contents' ? 'active' : ''}" href="#/contents"><span class="nav-idx">00</span><span>\${t('contents')}</span></a></div>\`;
  for (const [partName, items] of groups) {
    html += \`<div class="nav-group"><div class="nav-group-label">\${esc(partName)}</div>\`;
    for (const d of items) {
      html += \`<a class="nav-link \${activeSlug === d.slug ? 'active' : ''}" href="#/doc/\${d.slug}">
        <span class="nav-idx">\${String(d.lecture).padStart(2, '0')}</span>
        <span>\${esc(d.shortTitle)}</span>
        \${doneSet.has(d.slug) ? '<span class="nav-check">✓</span>' : ''}
      </a>\`;
    }
    html += '</div>';
  }
  html += \`<div class="nav-group"><div class="nav-group-label">\${t('appendices')}</div>\`;
  for (const r of book.references) {
    html += \`<a class="nav-link \${activeSlug === r.slug ? 'active' : ''}" href="#/doc/\${r.slug}">
      <span class="nav-idx">§</span>
      <span>\${esc(lang === 'en' ? r.shortTitleEn : r.shortTitle)}</span>
    </a>\`;
  }
  html += '</div>';
  document.getElementById('nav-tree').innerHTML = html;
}

function renderContents() {
  renderSidebar('contents');
  document.getElementById('toc-nav').innerHTML = '';
  const groups = new Map();
  for (const d of book.lectures) {
    if (!groups.has(d.part)) groups.set(d.part, { partEn: d.partEn, items: [] });
    groups.get(d.part).items.push(d);
  }
  let partsHtml = '';
  for (const [partZh, g] of groups) {
    const head = lang === 'en' ? g.partEn : partZh;
    const sub = lang === 'en' ? partZh : g.partEn;
    partsHtml += \`<section class="part-block">
      <h2>\${esc(head)}<span class="part-en">\${esc(sub)}</span></h2>
      <ul class="toc-list">
        \${g.items.map((d) => \`<li><a href="#/doc/\${d.slug}"><span class="num">\${String(d.lecture).padStart(2, '0')}</span><span>\${esc(d.shortTitle)}</span>\${doneSet.has(d.slug) ? '<span class="nav-check">✓</span>' : ''}</a></li>\`).join('')}
      </ul>
    </section>\`;
  }
  document.getElementById('content').innerHTML = \`
    <header class="cover-head">
      <h1>\${t('coverTitle')}</h1>
      <p>\${t('coverDesc')}</p>
      <div class="cover-links">
        <a href="#/doc/lecture-01">\${t('startRead')}</a>
        <a href="#/doc/cheatsheet">\${t('cheatsheet')}</a>
        <a href="#/doc/glossary">\${t('glossary')}</a>
      </div>
    </header>
    <div class="plate-wrap"><img src="./assets/mit-6042j-map.svg" alt="MIT 6.042J Course Map" /></div>
    \${partsHtml}
  \`;
  document.title = 'MIT 6.042J · Discrete Mathematics';
}

async function renderMermaidBlocks() {
  if (!window.mermaid) return;
  mermaid.initialize({ startOnLoad: false, theme: theme === 'dark' ? 'dark' : 'neutral', securityLevel: 'loose' });
  const nodes = [...document.querySelectorAll('.mermaid')];
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const src = el.textContent;
    try {
      const { svg } = await mermaid.render(\`mmd_\${Date.now()}_\${i}\`, src);
      el.innerHTML = svg;
    } catch {}
  }
}

async function renderDoc(slug) {
  const doc = bySlug.get(slug);
  if (!doc) { renderContents(); return; }
  renderSidebar(slug);

  const idx = book.lectures.findIndex((d) => d.slug === slug);
  const prev = idx > 0 ? book.lectures[idx - 1] : null;
  const next = idx >= 0 && idx < book.lectures.length - 1 ? book.lectures[idx + 1] : null;
  const isDone = doneSet.has(doc.slug);
  const ghUrl = \`https://github.com/Yuze-Li2026/discrete-mathematics/blob/main/\${encodeURIComponent(doc.filename)}\`;

  document.getElementById('content').innerHTML = \`
    <div class="doc-bar">
      <span>\${esc(lang === 'en' ? doc.partEn : doc.part)}</span>
      <div class="doc-bar-actions">
        \${doc.exerciseCount > 0 ? \`<button id="sol-btn" type="button">\${t('expandAll')}</button>\` : ''}
        \${doc.kind === 'lecture' ? \`<button id="done-btn" class="\${isDone ? 'done' : ''}" type="button">\${isDone ? t('markedDone') : t('markDone')}</button>\` : ''}
        <a href="\${ghUrl}" target="_blank" rel="noopener">\${t('source')} ↗</a>
      </div>
    </div>
    <article class="prose">\${doc.html}</article>
    <nav class="pager">
      \${prev ? \`<a href="#/doc/\${prev.slug}"><small>← \${t('prev')}</small>\${String(prev.lecture).padStart(2, '0')} · \${esc(prev.shortTitle)}</a>\` : \`<a href="#/contents"><small>←</small>\${t('contents')}</a>\`}
      \${next ? \`<a href="#/doc/\${next.slug}" style="text-align:right;"><small>\${t('next')} →</small>\${String(next.lecture).padStart(2, '0')} · \${esc(next.shortTitle)}</a>\` : \`<a href="#/doc/cheatsheet" style="text-align:right;"><small>\${t('appendices')} →</small>\${t('cheatsheet')}</a>\`}
    </nav>
  \`;

  document.getElementById('toc-nav').innerHTML = doc.toc
    .map((h) => \`<a class="toc-a l\${h.level}" href="javascript:void(0)" data-id="\${h.id}">\${esc(h.text)}</a>\`)
    .join('');
  document.querySelectorAll('.toc-a').forEach((a) => {
    a.addEventListener('click', () => document.getElementById(a.dataset.id)?.scrollIntoView({ behavior: 'smooth' }));
  });

  const doneBtn = document.getElementById('done-btn');
  if (doneBtn) {
    doneBtn.addEventListener('click', () => {
      if (doneSet.has(doc.slug)) doneSet.delete(doc.slug);
      else doneSet.add(doc.slug);
      localStorage.setItem(K_DONE, JSON.stringify([...doneSet]));
      doneBtn.classList.toggle('done', doneSet.has(doc.slug));
      doneBtn.textContent = doneSet.has(doc.slug) ? t('markedDone') : t('markDone');
      updateProgress();
      renderSidebar(doc.slug);
    });
  }

  const solBtn = document.getElementById('sol-btn');
  if (solBtn) {
    let open = false;
    solBtn.addEventListener('click', () => {
      open = !open;
      document.querySelectorAll('.prose details').forEach((el) => { el.open = open; });
      solBtn.textContent = open ? t('collapseAll') : t('expandAll');
    });
  }

  document.title = \`\${doc.title} · MIT 6.042J\`;
  window.scrollTo({ top: 0, behavior: 'instant' });
  await renderMermaidBlocks();
}

function route() {
  document.getElementById('sidebar').classList.remove('open');
  const m = (location.hash || '#/contents').match(/^#\\/doc\\/([a-z0-9-]+)$/);
  if (m) renderDoc(m[1]);
  else renderContents();
}

function setupSearch() {
  const modal = document.getElementById('search-modal');
  const input = document.getElementById('search-input');
  const box = document.getElementById('search-results');

  const openSearch = () => { modal.showModal(); input.focus(); input.select(); run(); };
  const run = () => {
    const q = input.value.trim().toLowerCase();
    const hits = [];
    for (const d of allDocs) {
      if (!q) { hits.push({ d, snip: '' }); continue; }
      const hTitle = \`\${d.title} \${d.shortTitle} \${(d.tags || []).join(' ')} \${(d.aliases || []).join(' ')}\`.toLowerCase();
      const idx = d.searchText.toLowerCase().indexOf(q);
      if (hTitle.includes(q) || idx !== -1) {
        const snip = idx !== -1 ? d.searchText.slice(Math.max(0, idx - 32), idx + 90) : '';
        hits.push({ d, snip, score: hTitle.includes(q) ? 2 : 1 });
      }
    }
    hits.sort((a, b) => (b.score || 0) - (a.score || 0));
    box.innerHTML = hits.length
      ? hits.slice(0, 14).map(({ d, snip }) => \`<a class="hit" href="#/doc/\${d.slug}"><div class="hit-title">\${esc(d.title)}</div>\${snip ? \`<div class="hit-snip">…\${esc(snip)}…</div>\` : ''}</a>\`).join('')
      : \`<div class="hit"><div class="hit-snip">\${t('noMatch')}</div></div>\`;
  };

  document.getElementById('search-open').addEventListener('click', openSearch);
  input.addEventListener('input', run);
  box.addEventListener('click', () => modal.close());
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !modal.open && document.activeElement.tagName !== 'INPUT') {
      e.preventDefault();
      openSearch();
    }
  });
}

async function init() {
  applyTheme();
  applyLang();
  const res = await fetch('./data/book.json?v=2');
  book = await res.json();
  allDocs = [...book.lectures, ...book.references];
  for (const d of allDocs) bySlug.set(d.slug, d);

  updateProgress();
  setupSearch();
  document.getElementById('menu-btn').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));
  document.getElementById('theme-btn').addEventListener('click', () => { theme = theme === 'dark' ? 'light' : 'dark'; applyTheme(); route(); });
  document.getElementById('lang-btn').addEventListener('click', () => { lang = lang === 'zh' ? 'en' : 'zh'; applyLang(); route(); });
  window.addEventListener('hashchange', route);
  route();
}

init();
`;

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
mkdirSync(join(OUT_DIR, 'data'), { recursive: true });
mkdirSync(join(OUT_DIR, 'assets'), { recursive: true });

copyVendorAssets(OUT_DIR);
writeFileSync(join(OUT_DIR, 'data', 'book.json'), JSON.stringify({ lectures, references }));
writeFileSync(join(OUT_DIR, 'index.html'), INDEX_HTML);
writeFileSync(join(OUT_DIR, 'styles.css'), STYLES_CSS);
writeFileSync(join(OUT_DIR, 'app.js'), APP_JS);
writeFileSync(join(OUT_DIR, 'favicon.svg'), FAVICON_SVG);
writeFileSync(join(OUT_DIR, 'llms.txt'), buildLlms(lectures));
writeFileSync(join(OUT_DIR, '.nojekyll'), '');

const svgSrc = join(ROOT, 'assets', 'mit-6042j-map.svg');
if (existsSync(svgSrc)) copyFileSync(svgSrc, join(OUT_DIR, 'assets', 'mit-6042j-map.svg'));

const katexHits = lectures.reduce((n, d) => n + (d.html.match(/class="katex"/g) || []).length, 0);
console.log(`[build_site] Zero-CDN book built -> ${OUT_DIR} | lectures=${lectures.length} | refs=${references.length} | pre-rendered KaTeX formulas=${katexHits}`);
