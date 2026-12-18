"""Apply hand-written stories (t8az_s1/s2) and the shared drinks dictionary to notes-<cc>.js.
Covered entries become [emoji, name, story]. Uncovered entries lose repeated boilerplate lines (kept as [emoji,name,line...])."""
import glob, json, re, sys, collections
sys.path.insert(0, 'qa')
import t8az_s1, t8az_s2, t8az_s3, t8az_drinks
S = {**t8az_s1.S, **t8az_s2.S}
files = sorted(glob.glob('notes-*.js'))
data = {}
for fn in files:
    s = open(fn, encoding='utf8').read()
    i = s.index('{'); j = s.rindex('}') + 1
    data[fn] = (s[:i], json.loads(s[i:j]), s[j:])
def norm(line, name, country):
    for t, k in ((name, '<N>'), (country, '<C>')):
        if t: line = line.replace(t, k)
    return line
cnt = collections.Counter()
for fn, (_, d, _) in data.items():
    for k in ('food', 'drinks', 'places'):
        for it in d.get(k) or []:
            for l in it[2:]: cnt[norm(l, it[1], d['name'])] += 1
BOIL = {l for l, c in cnt.items() if c >= 12}
stats = collections.Counter()
for fn, (pre, d, post) in data.items():
    cc = d['code']; st = S.get(cc)
    for ki, k in (('p', 'places'), ('f', 'food')):
        L = d.get(k) or []
        for n, it in enumerate(L):
            if len(it) == 3 and not isinstance(it[2], list): continue
            story = st[0 if ki == 'p' else 1][n] if st and n < len(st[0 if ki == 'p' else 1]) else None
            if story:
                L[n] = [it[0], it[1], story]; stats[k + '_written'] += 1
    for n, it in enumerate(d.get('drinks') or []):
        key = it[1].lower().strip(); key = t8az_drinks.ALIAS.get(key, key)
        story = t8az_drinks.D.get(key)
        if story: d['drinks'][n] = [it[0], it[1], story]; stats['drinks_dict'] += 1
    nm = t8az_s3.N.get(cc, {})
    for k in ('food', 'drinks', 'places'):
        for n, it in enumerate(d.get(k) or []):
            if len(it) != 3 and it[1] in nm: d[k][n] = [it[0], it[1], nm[it[1]]]; stats['s3'] += 1
    for k in ('food', 'drinks', 'places'):
        L = d.get(k) or []
        for n, it in enumerate(L):
            if len(it) > 3:
                keep = [l for l in it[2:] if norm(l, it[1], d['name']) not in BOIL]
                if keep: L[n] = [it[0], it[1]] + keep; stats[k + '_stripped'] += 1
                else: L[n] = [it[0], it[1]]
                stats[k + '_generic'] += 1
    open(fn, 'w', encoding='utf8').write(pre + json.dumps(d, ensure_ascii=False, indent=0) + post)
print(dict(stats), len(BOIL))
