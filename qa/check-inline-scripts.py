#!/usr/bin/env python3
"""The Content-Security-Policy allows scripts from this site's files only. This finds what it would block: script text inside HTML pages,
on…= handlers in pages or in markup written by scripts, and eval / new Function. Run: python3 qa/check-inline-scripts.py"""
import glob, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); bad = []
H = re.compile(r'''[\s"']on[a-z]{4,}=\\?["'`]'''); SKIP = ('photo-checker-manifest', 'beam-knowledge')
for f in sorted(glob.glob('*.html')):
    t = open(f, encoding='utf8', errors='ignore').read()
    for m in re.finditer(r'<script([^>]*)>(.*?)</script>', t, re.S):
        if 'src=' not in m[1] and 'json' not in m[1] and m[2].strip(): bad.append((f, 'script text: ' + m[2].strip()[:60]))
    for m in H.finditer(re.sub(r'<script.*?</script>', '', t, flags=re.S)): bad.append((f, t[m.start():m.start() + 60]))
for f in sorted(glob.glob('*.js') + glob.glob('wrestling/*.js') + glob.glob('fof-bank/*.js')):
    if f.startswith(SKIP): continue
    t = open(f, encoding='utf8', errors='ignore').read()
    for m in H.finditer(t):
        if re.search(r'<[a-zA-Z][^<>]{0,600}$', t[max(0, m.start() - 600):m.start() + 1]): bad.append((f, t[m.start():m.start() + 60]))
    for m in re.finditer(r'(?<![\w.\-/*])(eval|new Function)\(', t): bad.append((f, t[m.start():m.start() + 40]))
for b in bad[:30]: print('  ', *b)
print('INLINE-SCRIPTS:', 'OK' if not bad else '%d found' % len(bad)); sys.exit(1 if bad else 0)
