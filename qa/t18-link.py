"""Link the T18 presentation layer (lll-t18.css/js) on every page except the frozen Wing 05 files. Idempotent."""
import glob, hashlib, sys
FROZEN = {'passport.html', 'countries.html', 'wonders.html', 'alliances.html', 'research-log.html'}
TAG = '<link rel="stylesheet" href="lll-t18.css">\n<script defer src="lll-t18.js"></script>\n'
n = 0
for f in sorted(glob.glob('*.html')):
    if f in FROZEN: continue
    s = open(f, encoding='utf-8').read()
    if 'lll-t18.css' in s or '</head>' not in s: continue
    i = s.rfind('</head>'); s = s[:i] + TAG + s[i:]
    open(f, 'w', encoding='utf-8').write(s); n += 1
print('linked', n)
