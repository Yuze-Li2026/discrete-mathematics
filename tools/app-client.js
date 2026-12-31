const K_DONE = 'dm6042_done_v2';
const K_THEME = 'dm6042_theme_v3';
const K_LANG = 'dm6042_lang_v2';

function safeGet(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}
function safeSet(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

const I18N = {
  en: {
    bookName: 'Discrete Mathematics',
    sourceEyebrow: 'Mathematics for Computer Science · MIT OCW',
    moduleTitle: 'Course modules',
    guideRail: 'Study resources',
    officialCourse: 'Original MIT OCW course',
    searchBtn: 'Search',
    contentsLabel: 'Contents',
    tocTitle: 'On This Page',
    coverTitle: 'Discrete Mathematics',
    studyGuide: 'Study and assessment guide',
    coverDesc: 'Unofficial, AI-assisted Chinese notes following MIT OCW 6.042J (Fall 2010). Use the original course as the primary source.',
    startRead: 'Start Lecture 01 →',
    cheatsheet: 'Cheatsheet',
    glossary: 'Glossary',
    appendices: 'Appendices',
    markDone: 'Mark Read',
    markedDone: '✓ Read',
    source: 'Markdown',
    prev: 'Previous',
    next: 'Next',
    contents: 'Contents',
    searchPh: 'Search lectures, theorems, terms…',
    noMatch: 'No matches',
    loading: 'Loading lecture…',
  },
  zh: {
    bookName: '离散数学',
    sourceEyebrow: 'MIT OCW · 计算机科学数学',
    moduleTitle: '课程模块',
    guideRail: '原始资料',
    officialCourse: 'MIT OCW 原课程',
    searchBtn: '搜索',
    contentsLabel: '目录',
    tocTitle: '本节纲要',
    coverTitle: '离散数学自学讲义',
    studyGuide: '学习路径与验收',
    coverDesc: '按 MIT OCW 6.042J（2010 年秋季）组织的非官方中文自学资料，有 AI 辅助。以原课程为主教材。',
    startRead: '从第 01 讲开始 →',
    cheatsheet: '公式速查表',
    glossary: '术语与符号',
    appendices: '附录',
    markDone: '标记已读',
    markedDone: '✓ 已读',
    source: 'Markdown',
    prev: '上一讲',
    next: '下一讲',
    contents: '目录',
    searchPh: '搜索讲次、定理、术语或正文…',
    noMatch: '无匹配结果',
    loading: '正在加载讲义…',
  },
};

let book = null;
let allDocs = [];
const bySlug = new Map();
const htmlCache = new Map();
let mermaidPromise = null;
let renderSeq = 0;

let doneSet;
try { doneSet = new Set(JSON.parse(safeGet(K_DONE, '[]'))); } catch { doneSet = new Set(); }
let lang = safeGet(K_LANG, 'en');
let theme = safeGet(K_THEME, 'light');

const t = (k) => (I18N[lang] || I18N.en)[k] || k;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const docShort = (d) => (lang === 'en' ? (d.shortTitleEn || d.shortTitle) : d.shortTitle);
const docTitle = (d) => (lang === 'en' ? (d.titleEn || d.title) : d.title);

function applyTheme() {
  document.documentElement.setAttribute('data-theme', theme);
  safeSet(K_THEME, theme);
  if (window.mermaid) {
    window.mermaid.initialize({ startOnLoad: false, theme: theme === 'dark' ? 'dark' : 'neutral', securityLevel: 'strict' });
  }
}

function applyLang() {
  safeSet(K_LANG, lang);
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.getElementById('lang-btn').textContent = lang === 'en' ? '中文' : 'EN';
  document.getElementById('search-input').placeholder = t('searchPh');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
}

function updateProgress() {
  const done = book.lectures.filter((d) => doneSet.has(d.slug)).length;
  document.getElementById('progress-text').textContent = `${done} / ${book.lectures.length}`;
}

function ensureMermaid() {
  if (window.mermaid) return Promise.resolve(window.mermaid);
  if (mermaidPromise) return mermaidPromise;
  mermaidPromise = new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = './vendor/mermaid.min.js';
    s.onload = () => resolve(window.mermaid || null);
    s.onerror = () => resolve(null);
    document.head.appendChild(s);
  });
  return mermaidPromise;
}

async function loadDocHtml(slug) {
  if (htmlCache.has(slug)) return htmlCache.get(slug);
  const res = await fetch(`./data/docs/${slug}.json?v=6`);
  const payload = await res.json();
  htmlCache.set(slug, payload.html || '');
  return payload.html || '';
}

function renderSidebar(activeSlug) {
  const groups = new Map();
  for (const d of book.lectures) {
    const key = lang === 'en' ? d.partEn : d.part;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(d);
  }
  let html = `<div class="nav-group"><a class="nav-link ${activeSlug === 'contents' ? 'active' : ''}" href="#/contents"><span class="nav-idx">00</span><span>${t('contents')}</span></a><a class="nav-link ${activeSlug === 'study-guide' ? 'active' : ''}" href="#/doc/study-guide"><span class="nav-idx">§</span><span>${t('studyGuide')}</span></a></div>`;
  for (const [partName, items] of groups) {
    html += `<div class="nav-group"><div class="nav-group-label">${esc(partName)}</div>`;
    for (const d of items) {
      html += `<a class="nav-link ${activeSlug === d.slug ? 'active' : ''}" href="#/doc/${d.slug}">
        <span class="nav-idx">${String(d.lecture).padStart(2, '0')}</span>
        <span>${esc(docShort(d))}</span>
        ${doneSet.has(d.slug) ? '<span class="nav-check">✓</span>' : ''}
      </a>`;
    }
    html += '</div>';
  }
  html += `<div class="nav-group"><div class="nav-group-label">${t('appendices')}</div>`;
  for (const r of book.references.filter(r => r.slug !== 'study-guide')) {
    html += `<a class="nav-link ${activeSlug === r.slug ? 'active' : ''}" href="#/doc/${r.slug}">
      <span class="nav-idx">§</span>
      <span>${esc(docShort(r))}</span>
    </a>`;
  }
  html += '</div>';
  document.getElementById('nav-tree').innerHTML = html;
}

function renderContents() {
  renderSidebar('contents');
  const railTitle = document.querySelector('.toc-head');
  railTitle.textContent = t('moduleTitle');
  const groups = new Map();
  for (const d of book.lectures) {
    if (!groups.has(d.part)) groups.set(d.part, { partEn: d.partEn, items: [] });
    groups.get(d.part).items.push(d);
  }
  let partsHtml = '', railHtml = '', sectionIndex = 0;
  for (const [partZh, g] of groups) {
    const head = lang === 'en' ? g.partEn : partZh;
    const sub = lang === 'en' ? partZh : g.partEn;
    const sectionId = `part-${++sectionIndex}`;
    railHtml += `<button class="toc-a toc-button" data-part="${sectionId}" type="button">${esc(head)}</button>`;
    partsHtml += `<section class="part-block" id="${sectionId}">
      <h2>${esc(head)}<span class="part-en">${esc(sub)}</span></h2>
      <ul class="toc-list">
        ${g.items.map((d) => `<li><a href="#/doc/${d.slug}"><span class="num">${String(d.lecture).padStart(2, '0')}</span><span>${esc(docShort(d))}</span>${doneSet.has(d.slug) ? '<span class="nav-check">✓</span>' : ''}</a></li>`).join('')}
      </ul>
    </section>`;
  }
  document.getElementById('content').innerHTML = `
    <header class="cover-head">
      <div class="cover-eyebrow">${t('sourceEyebrow')}</div>
      <h1>${t('coverTitle')}</h1>
      <p>${t('coverDesc')}</p>
      <div class="cover-links">
        <a href="#/doc/study-guide">${t('studyGuide')}</a>
        <a href="#/doc/lecture-01">${t('startRead')}</a>
        <a href="#/doc/cheatsheet">${t('cheatsheet')}</a>
        <a href="#/doc/glossary">${t('glossary')}</a>
      </div>
    </header>
    <p class="cover-section-title">${t('moduleTitle')}</p>
    <div class="course-grid">${partsHtml}</div>
  `;
  document.getElementById('toc-nav').innerHTML = railHtml + `<p class="rail-note">${t('guideRail')}</p><a class="rail-link" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">${t('officialCourse')} ↗</a><a class="rail-link" href="#/doc/study-guide">${t('studyGuide')}</a>`;
  document.querySelectorAll('[data-part]').forEach(a => a.addEventListener('click', () => document.getElementById(a.dataset.part)?.scrollIntoView()));
  document.title = 'Discrete Mathematics · Self-study notes';
}

async function renderMermaidBlocks() {
  const nodes = [...document.querySelectorAll('div.mermaid')];
  if (!nodes.length) return;
  const mmd = await ensureMermaid();
  if (!mmd) return;
  mmd.initialize({ startOnLoad: false, theme: theme === 'dark' ? 'dark' : 'neutral', securityLevel: 'strict' });
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const src = el.dataset.mermaidSrc || el.textContent;
    el.dataset.mermaidSrc = src;
    try {
      const { svg } = await mmd.render(`mmd_${Date.now()}_${i}`, src);
      el.innerHTML = svg;
    } catch {}
  }
}

async function renderDoc(slug) {
  const doc = bySlug.get(slug);
  if (!doc) { renderContents(); return; }
  const seq = ++renderSeq;
  document.querySelector('.toc-head').textContent = t('tocTitle');
  renderSidebar(slug);

  const idx = book.lectures.findIndex((d) => d.slug === slug);
  const prev = idx > 0 ? book.lectures[idx - 1] : null;
  const next = idx >= 0 && idx < book.lectures.length - 1 ? book.lectures[idx + 1] : null;
  const isDone = doneSet.has(doc.slug);
  const ghUrl = `https://github.com/Yuze-Li2026/discrete-mathematics/blob/main/${encodeURIComponent(doc.filename)}`;

  if (!htmlCache.has(slug)) {
    document.getElementById('content').innerHTML = `<p class="mono" style="padding:28px 0;">${t('loading')}</p>`;
  }
  const html = await loadDocHtml(slug);
  if (seq !== renderSeq) return;

  document.getElementById('content').innerHTML = `
    <div class="doc-bar">
      <span>${esc(lang === 'en' ? doc.partEn : doc.part)}</span>
      <div class="doc-bar-actions">
        ${doc.kind === 'lecture' ? `<button id="done-btn" class="${isDone ? 'done' : ''}" type="button">${isDone ? t('markedDone') : t('markDone')}</button>` : ''}
        <a href="${ghUrl}" target="_blank" rel="noopener">${t('source')} ↗</a>
      </div>
    </div>
    <article class="prose">${html}</article>
    <nav class="pager">
      ${prev ? `<a href="#/doc/${prev.slug}"><small>← ${t('prev')}</small>${String(prev.lecture).padStart(2, '0')} · ${esc(docShort(prev))}</a>` : `<a href="#/contents"><small>←</small>${t('contents')}</a>`}
      ${next ? `<a href="#/doc/${next.slug}" style="text-align:right;"><small>${t('next')} →</small>${String(next.lecture).padStart(2, '0')} · ${esc(docShort(next))}</a>` : `<a href="#/doc/cheatsheet" style="text-align:right;"><small>${t('appendices')} →</small>${t('cheatsheet')}</a>`}
    </nav>
  `;

  document.getElementById('toc-nav').innerHTML = doc.toc
    .map((h) => `<a class="toc-a l${h.level}" href="javascript:void(0)" data-id="${h.id}">${esc(h.text)}</a>`)
    .join('');
  document.querySelectorAll('.toc-a').forEach((a) => {
    a.addEventListener('click', () => document.getElementById(a.dataset.id)?.scrollIntoView({ behavior: 'smooth' }));
  });

  const doneBtn = document.getElementById('done-btn');
  if (doneBtn) {
    doneBtn.addEventListener('click', () => {
      if (doneSet.has(doc.slug)) doneSet.delete(doc.slug);
      else doneSet.add(doc.slug);
      safeSet(K_DONE, JSON.stringify([...doneSet]));
      doneBtn.classList.toggle('done', doneSet.has(doc.slug));
      doneBtn.textContent = doneSet.has(doc.slug) ? t('markedDone') : t('markDone');
      updateProgress();
      renderSidebar(doc.slug);
    });
  }

  document.title = `${docTitle(doc)} · MIT 6.042J`;
  window.scrollTo({ top: 0, behavior: 'instant' });
  updateMathScroll();
  document.fonts?.ready.then(updateMathScroll);
  await renderMermaidBlocks();
}

function updateMathScroll() {
  document.querySelectorAll('.math-display').forEach(el => {
    if (el.scrollWidth > el.clientWidth + 1) {
      el.tabIndex = 0;
      el.setAttribute('role', 'region');
      el.setAttribute('aria-label', lang === 'zh' ? '可横向滚动的公式' : 'Horizontally scrollable equation');
    } else {
      el.removeAttribute('tabindex');
      el.removeAttribute('role');
      el.removeAttribute('aria-label');
    }
  });
}

function route() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('menu-btn').setAttribute('aria-expanded', 'false');
  const m = (location.hash || '#/contents').match(/^#\/doc\/([a-z0-9-]+)$/);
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
      const hTitle = `${d.title} ${d.titleEn || ''} ${d.shortTitle} ${d.shortTitleEn || ''} ${(d.tags || []).join(' ')} ${(d.aliases || []).join(' ')}`.toLowerCase();
      const idx = d.searchText.toLowerCase().indexOf(q);
      if (hTitle.includes(q) || idx !== -1) {
        const snip = idx !== -1 ? d.searchText.slice(Math.max(0, idx - 32), idx + 90) : '';
        hits.push({ d, snip, score: hTitle.includes(q) ? 2 : 1 });
      }
    }
    hits.sort((a, b) => (b.score || 0) - (a.score || 0));
    box.innerHTML = hits.length
      ? hits.slice(0, 14).map(({ d, snip }) => `<a class="hit" href="#/doc/${d.slug}"><div class="hit-title">${esc(docTitle(d))}</div>${snip ? `<div class="hit-snip">…${esc(snip)}…</div>` : ''}</a>`).join('')
      : `<div class="hit"><div class="hit-snip">${t('noMatch')}</div></div>`;
  };

  modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
  document.getElementById('search-open').addEventListener('click', openSearch);
  input.addEventListener('input', run);
  box.addEventListener('click', () => modal.close());
  document.addEventListener('keydown', (e) => {
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.key === '/' && !modal.open) {
      e.preventDefault();
      openSearch();
    } else if (!modal.open && (e.key === '[' || e.key === ']')) {
      const m = (location.hash || '').match(/^#\/doc\/([a-z0-9-]+)$/);
      if (!m) return;
      const idx = book.lectures.findIndex((d) => d.slug === m[1]);
      if (idx === -1) return;
      const target = e.key === '[' ? book.lectures[idx - 1] : book.lectures[idx + 1];
      if (target) location.hash = `#/doc/${target.slug}`;
    }
  });
}

async function init() {
  applyTheme();
  applyLang();
  const res = await fetch('./data/index.json?v=6');
  book = await res.json();
  allDocs = [...book.lectures, ...book.references];
  for (const d of allDocs) bySlug.set(d.slug, d);

  updateProgress();
  setupSearch();
  document.getElementById('menu-btn').addEventListener('click', () => document.getElementById('menu-btn').setAttribute('aria-expanded', String(document.getElementById('sidebar').classList.toggle('open'))));
  document.getElementById('theme-btn').addEventListener('click', () => { theme = theme === 'dark' ? 'light' : 'dark'; applyTheme(); route(); });
  document.getElementById('lang-btn').addEventListener('click', () => { lang = lang === 'en' ? 'zh' : 'en'; applyLang(); route(); });
  window.addEventListener('hashchange', route);
  window.addEventListener('resize', updateMathScroll);
  route();
}

init();
