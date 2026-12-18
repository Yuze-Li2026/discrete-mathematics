#!/usr/bin/env python3
"""Repository-wide Markdown, Obsidian, MathJax, Mermaid, link, and <details> quality checker."""

import os
import re
import sys
import urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CALLOUT_RE = re.compile(r'^>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](.*)$')


def check_file(fn):
    path = os.path.join(ROOT, fn)
    raw = open(path, 'rb').read()
    issues = []

    if raw.startswith(b'\xef\xbb\xbf'):
        issues.append('BOM')
    crlf = raw.count(b'\r\n')
    if crlf:
        issues.append('CRLF({})'.format(crlf))

    text = raw.decode('utf-8')
    if not text.endswith('\n'):
        issues.append('NO_TRAILING_NEWLINE')
    if text.endswith('\n\n'):
        issues.append('DOUBLE_TRAILING_NEWLINE')

    for ctrl in ('\x08', '\x0c', '\t'):
        if ctrl in text:
            issues.append('CONTROL_CHAR({})'.format(repr(ctrl)))

    lines = text.split('\n')

    # Check YAML frontmatter for all docs except LICENSE.md
    idx_start = 0
    if fn != 'LICENSE.md':
        if not lines or lines[0].strip() != '---':
            issues.append('MISSING_FRONTMATTER')
        else:
            fm_end = None
            for i in range(1, min(len(lines), 40)):
                if lines[i].strip() == '---':
                    fm_end = i
                    break
            if fm_end is None:
                issues.append('UNCLOSED_FRONTMATTER')
            else:
                idx_start = fm_end + 1

    in_code = False
    in_dd = False
    begins = []
    table_cols = None
    in_ex = False
    in_sol = False
    ex_count = 0
    sol_details = 0

    for idx in range(idx_start + 1, len(lines) + 1):
        line = lines[idx - 1]
        s = line.strip()
        if s.startswith('```'):
            in_code = not in_code
            table_cols = None
            continue
        if in_code:
            continue

        if s == '$$':
            if line != '$$':
                issues.append('L{}:INDENTED_DD'.format(idx))
            if not in_dd:
                if idx > 1 and lines[idx - 2].strip() != '':
                    issues.append('L{}:DD_NO_BLANK_BEFORE'.format(idx))
                in_dd = True
            else:
                if begins:
                    issues.append('L{}:UNCLOSED_LATEX_ENV({})'.format(idx, begins))
                    begins = []
                if idx < len(lines) and lines[idx].strip() != '':
                    issues.append('L{}:DD_NO_BLANK_AFTER'.format(idx))
                in_dd = False
            table_cols = None
            continue
        elif '$$' in re.sub(r'`[^`]*`', '', line):
            issues.append('L{}:INLINE_DD'.format(idx))

        if in_dd:
            if re.search(r'<[a-zA-Z]', line):
                issues.append('L{}:HTML_LT_IN_DD'.format(idx))
            for m in re.finditer(r'\\begin\{([^}]+)\}', line):
                begins.append(m.group(1))
            for m in re.finditer(r'\\end\{([^}]+)\}', line):
                if not begins or begins[-1] != m.group(1):
                    issues.append('L{}:ENV_MISMATCH({})'.format(idx, m.group(1)))
                else:
                    begins.pop()
            continue

        # Check Obsidian + GitHub dual-compatible Callout header
        cm = CALLOUT_RE.match(line)
        if cm and cm.group(2).strip():
            issues.append('L{}:CALLOUT_EXTRA_TITLE_BREAKS_GITHUB'.format(idx))

        if r'\(' in line or r'\)' in line or r'\[' in line or r'\]' in line:
            issues.append('L{}:FORBIDDEN_LATEX_DELIM'.format(idx))

        no_code = re.sub(r'`[^`]*`', '', line)
        no_esc = no_code.replace(r'\$', '')
        if no_esc.count('$') % 2 != 0:
            issues.append('L{}:UNBALANCED_DOLLAR'.format(idx))

        for m in re.finditer(r'\$([^$]+)\$', no_esc):
            expr = m.group(1)
            if expr.startswith(' ') or expr.endswith(' '):
                issues.append('L{}:SPACE_IN_DOLLAR'.format(idx))
            if re.search(r'\]\(', expr):
                issues.append('L{}:LINK_IN_MATH'.format(idx))
            if re.search(r'<[a-zA-Z]', expr):
                issues.append('L{}:HTML_LT_IN_MATH({})'.format(idx, expr[:30]))

        if s.startswith('|') and s.endswith('|'):
            cols = s.count('|') - 1
            if table_cols is None:
                table_cols = cols
            elif cols != table_cols:
                issues.append('L{}:TABLE_COL_MISMATCH({}!={})'.format(idx, cols, table_cols))
            for m in re.finditer(r'\$([^$]+)\$', no_esc):
                if '|' in m.group(1):
                    issues.append('L{}:RAW_PIPE_IN_TABLE_MATH'.format(idx))
        else:
            table_cols = None

        if s.startswith('<summary>') and s.endswith('</summary>'):
            if idx < len(lines) and lines[idx].strip() != '':
                issues.append('L{}:DETAILS_NO_BLANK_AFTER_SUMMARY'.format(idx))
        if s == '</details>':
            if idx > 1 and lines[idx - 2].strip() != '':
                issues.append('L{}:DETAILS_NO_BLANK_BEFORE_CLOSE'.format(idx))

        if line.startswith('## '):
            in_ex = (s == '## 本讲练习')
            in_sol = (s == '## 参考解答')
        if in_ex and re.match(r'^\d+\.\s+\*\*', line):
            ex_count += 1
        if in_sol and s == '<details>':
            sol_details += 1

        for m in re.finditer(r'\[[^\]]+\]\(([^)]+)\)', no_code):
            tgt = m.group(1)
            if tgt.startswith('http://') or tgt.startswith('https://'):
                continue
            path_part = tgt.split('#')[0]
            if path_part:
                decoded = urllib.parse.unquote(path_part)
                if not os.path.exists(os.path.join(ROOT, decoded)):
                    issues.append('L{}:BROKEN_LINK({})'.format(idx, tgt))

    if in_code:
        issues.append('UNCLOSED_CODE_FENCE')
    if in_dd:
        issues.append('UNCLOSED_DISPLAY_MATH')

    # Lint Mermaid blocks for valid headers, balanced quotes, no raw HTML tags, and no conflicting node labels
    for m in re.finditer(r'```mermaid\n(.*?)\n```', text, re.S):
        block = m.group(1)
        blines = block.splitlines()
        if not blines or not re.match(r'^(flowchart|graph)\s+(LR|TD|TB|BT|RL)$', blines[0].strip()):
            issues.append('MERMAID_BAD_HEADER')
        node_labels = {}
        for bl in blines:
            if bl.count('"') % 2 != 0:
                issues.append('MERMAID_UNBALANCED_QUOTE')
            if '<br' in bl or '</' in bl:
                issues.append('MERMAID_HTML_TAG')
            for nm in re.finditer(r'\b([A-Za-z][A-Za-z0-9_]*)\s*[\[\(\{]+"([^"]+)"', bl):
                nid, nlbl = nm.group(1), nm.group(2)
                if nid == 'subgraph':
                    continue
                if nid in node_labels and node_labels[nid] != nlbl:
                    issues.append('MERMAID_CONFLICTING_NODE_LABEL({})'.format(nid))
                node_labels[nid] = nlbl

    if fn[0].isdigit():
        if ex_count == 0 or ex_count != sol_details:
            issues.append('EX_SOL_MISMATCH({}!={})'.format(ex_count, sol_details))
        if '[返回目录](README.md)' not in text:
            issues.append('MISSING_NAV_BAR')

    return issues


def main():
    md_files = sorted(f for f in os.listdir(ROOT) if f.endswith('.md'))
    total_errors = 0
    mermaid_total = 0
    callout_total = 0
    for fn in md_files:
        issues = check_file(fn)
        text = open(os.path.join(ROOT, fn), 'r', encoding='utf-8').read()
        mermaid_total += text.count('```mermaid')
        callout_total += len(re.findall(r'^>\s*\[!(?:NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]', text, re.M))
        status = 'OK' if not issues else 'FAIL: ' + ', '.join(issues)
        print('{:42s} | {}'.format(fn, status))
        total_errors += len(issues)

    readme = open(os.path.join(ROOT, 'README.md'), 'r', encoding='utf-8').read()
    defs = set(re.findall(r'^\[([^\]]+)\]:\s+\S+', readme, re.M))
    uses = set(re.findall(r'\]\[([^\]]+)\]', readme))
    if defs - uses:
        print('README unused reference defs:', sorted(defs - uses))
        total_errors += len(defs - uses)
    if uses - defs:
        print('README undefined reference uses:', sorted(uses - defs))
        total_errors += len(uses - defs)

    print('\nChecked {} Markdown files | Mermaid diagrams: {} | Callouts: {} | Total errors: {}'.format(
        len(md_files), mermaid_total, callout_total, total_errors))
    return 0 if total_errors == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
