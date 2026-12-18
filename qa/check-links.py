#!/usr/bin/env python3
"""QA: every local href/src in every root .html page points at a file that exists (exact letter case, as on Netlify), and #anchors point at an id
that exists in the target page's HTML or is created by its scripts. Usage (from the site folder): python3 qa/check-links.py"""
import os, re, sys, html as H
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
files = set()
for d, _, fs in os.walk('.'):
    for f in fs: files.add(os.path.relpath(os.path.join(d, f), '.'))
pages = sorted(f for f in files if f.endswith('.html') and '/' not in f)
attr = re.compile(r'''(?:href|src)\s*=\s*["']([^"']*)["']''', re.I)
bad = []; n = 0
cache = {}
def ids(f):
    if f not in cache:
        t = open(f, encoding='utf-8', errors='ignore').read()
        scripts = ''.join(open(s, encoding='utf-8', errors='ignore').read() for s in re.findall(r'src="([^"?#]+\.js)"', t) if s in files)
        cache[f] = (set(re.findall(r'''\bid\s*=\s*["']([^"']+)''', t)), scripts + t)
    return cache[f]
for f in pages:
    t = open(f, encoding='utf-8', errors='ignore').read()
    t2 = re.sub(r'<script\b[^>]*>.*?</script>', lambda m: re.sub(r'\bsrc=', 'SRC=', m.group(0)[:m.group(0).find('>')+1]), t, flags=re.S)
    for m in attr.finditer(t):
        u = H.unescape(m.group(1)).strip()
        if not u or re.match(r'^(https?:|//|mailto:|tel:|data:|javascript:|sms:)', u) or '${' in u or u.startswith('{') or u == '#': continue
        path, _, frag = u.partition('#'); path = path.split('?')[0]
        n += 1
        target = f if not path else (path.lstrip('/') if path.startswith('/') else os.path.normpath(os.path.join(os.path.dirname(f), path)))
        if path and target not in files and not target.endswith('/'): bad.append((f, u, 'missing file')); continue
        if frag and target.endswith('.html'):
            have, blob = ids(target)
            if frag not in have and ('"' + frag + '"' not in blob and "'" + frag + "'" not in blob and frag not in blob): bad.append((f, u, 'anchor not found'))
print('checked', n, 'links in', len(pages), 'pages')
for b in bad[:60]: print('  BAD', b)
print('LINK CHECK FAILED (%d)' % len(bad) if bad else 'ALL LINKS OK'); sys.exit(1 if bad else 0)
