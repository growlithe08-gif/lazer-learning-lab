"""Integrity check: every .html/.js/.css/.bin.gz matches integrity-manifest.json; no zero-byte or unreadable file; gzip and JSON files parse.
Exit 0 only when everything is clean."""
import hashlib, glob, json, os, gzip, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
bad = []
try: M = json.load(open('integrity-manifest.json'))['files']
except Exception as e: print('manifest unreadable:', e); sys.exit(1)
seen = set()
for pat in ('*.html', '*.js', '*.css', '*.bin.gz', '*.json', '*.svg', '*.jpg', '*.png', '*.xml', '*.txt'):
    for f in glob.glob(pat):
        seen.add(f)
        n = os.path.getsize(f)
        if n == 0: bad.append('zero-byte: ' + f); continue
        if f.endswith('.bin.gz'):
            try:
                with gzip.open(f) as g:
                    while g.read(1 << 20): pass
            except Exception as e: bad.append('bad gzip: %s (%s)' % (f, e))
        if f.endswith('.json'):
            try: json.load(open(f, encoding='utf8'))
            except Exception as e: bad.append('bad json: %s (%s)' % (f, e))
for f, m in M.items():
    if not os.path.exists(f): bad.append('missing: ' + f); continue
    if hashlib.sha256(open(f, 'rb').read()).hexdigest() != m['sha256']: bad.append('changed since manifest: ' + f)
for pat in ('*.html', '*.js', '*.css', '*.bin.gz'):
    for f in glob.glob(pat):
        if f not in M: bad.append('not in manifest: ' + f)
print('checked %d files, %d in manifest, %d problems' % (len(seen), len(M), len(bad)))
for b in bad[:40]: print(' ', b)
sys.exit(1 if bad else 0)
