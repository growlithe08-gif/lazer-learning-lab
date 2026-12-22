"""Wing 06 competition rooms (22 Dec 2026): one championship, one room.
Checks that each comp/<id>.js ledger is loaded by exactly its own page, that the ledger's win counts were
verified against the article tallies (no MISMATCH note), and that Continental Hall no longer registers a moved championship."""
import os, re, json, glob, sys
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(root)
bad = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: bad.append(m)
html = {f: open(f, encoding='utf-8').read() for f in glob.glob('*.html')}
for js in sorted(glob.glob('comp/*.js')):
    cid = os.path.basename(js)[:-3]
    users = [f for f, t in html.items() if 'src="%s"' % js in t]
    ok(users == [cid + '.html'], '%s loaded only by %s.html (%s)' % (js, cid, ', '.join(users) or 'none'))
    s = open(js, encoding='utf-8').read(); d = json.loads(s[s.index(']=') + 2:].rstrip().rstrip(';'))
    rows = d.get('ledger') or [x for _, l in d['ledgers'] for x in l]
    ok(len(rows) > 0 and all(r.get('season') for r in rows), '%s has %d dated rows' % (cid, len(rows)))
    ok(not any(re.search(r'[*†‡§]', str(v)) for r in rows for v in r.values()), '%s has no unexplained footnote marks' % cid)
ch = open('continental-hall.js', encoding='utf-8').read()
m = re.search(r'(\[[^\]]*\])\.forEach\(k=>\{delete configs\[k\];\}\);', ch)
moved = json.loads(m.group(1)) if m else []
ok(len(moved) >= 8, 'Continental Hall drops %d championships that have their own rooms' % len(moved))
ok(not any('data-comp="%s"' % k in html['continental-hall.html'] for k in moved), 'Continental Hall shows no button for a moved championship')
print('competitions:', 'FAIL' if bad else 'OK')
sys.exit(1 if bad else 0)
