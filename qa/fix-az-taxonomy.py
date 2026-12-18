"""T13: replace group-placeholder taxonomy lines (e.g. 'Mammalia · Eulipotyphla / Afrosoricida') in az-data-*.js.
Where az-taxa.js (Wikidata) has an order, the line becomes 'Class · Order · Family'. Otherwise only the
certain prefix (the class) is kept. Idempotent."""
import json, re, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
tx = open('az-taxa.js').read()
T = json.loads(tx[tx.index('{'):tx.rindex('}') + 1])['by']
fixed = trimmed = 0
for c in 'abcdefghijklmnopqrstuvwxyz':
    p = 'az-data-%s.js' % c; s = open(p).read()
    i = s.index('=[') + 1; j = s.rindex(']') + 1
    rows = json.loads(s[i:j])
    for r in rows:
        t = r.get('t') or ''
        if ' / ' not in t: continue
        x = T.get(r['s']) or {}
        want = ' · '.join(v for v in (x.get('class'), x.get('order'), x.get('family')) if v)
        if x.get('order') and t == want: continue  # already Wikidata (some taxa list several orders/families)
        if x.get('order'):
            r['t'] = ' · '.join(v for v in (x.get('class'), x.get('order'), x.get('family')) if v); fixed += 1
        else:
            head = t.split(' · ')[0]
            r['t'] = head if ' / ' not in head else ''; trimmed += 1
    open(p, 'w').write(s[:i] + json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + s[j:])
print('taxonomy lines from Wikidata:', fixed, '| trimmed to class:', trimmed)
