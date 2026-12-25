"""T36: removes stock sentences (the same wording used for several people) from the Makers and Moments archives. Sourced, personal sentences stay.
A sentence goes when its wording, with the person's own name, role, date and year taken out, is shared by four or more people."""
import json, os, re, collections
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); K = ('connection', 'intro', 'biography')
def split(s): return [x for x in re.split(r'(?<=[.!?])\s+(?=[A-Z0-9“"‘])', str(s or '').strip()) if x]
def norm(s, p):
    for w in (p.get('name'), p.get('role'), p.get('theme'), (p.get('name') or '').split(' ')[-1]):
        if w: s = re.sub(re.escape(w), '@', s, flags=re.I)
    return re.sub(r'\b\d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December)\b|\b\d{4}\b', '#', s).lower().strip()
def people(o):
    if isinstance(o, dict):
        if 'name' in o and any(k in o for k in K): yield o
        for v in o.values(): yield from people(v)
    elif isinstance(o, list):
        for v in o: yield from people(v)
D = {}
for f, v in (('makers-moments-evergreen-data.js', 'window.LLL_PEOPLE_ARCHIVE = '), ('makers-and-moments-2026-data.js', 'window.LLL_MAKERS_MOMENTS_2026 = ')):
    t = open(R + '/' + f, encoding='utf-8').read(); i = t.index(v) + len(v); o, n = json.JSONDecoder().raw_decode(t[i:]); D[f] = [t[:i], o, t[i + n:]]
C = collections.defaultdict(set)
for f in D:
    for p in people(D[f][1]):
        for k in K:
            for s in split(p.get(k)): C[norm(s, p)].add(p['name'])
gone = 0
for f in D:
    for p in people(D[f][1]):
        for k in K:
            if k in p:
                L = split(p[k]); keep = [s for s in L if len(C[norm(s, p)]) < 4]; gone += len(L) - len(keep); p[k] = ' '.join(keep)
    a, o, b = D[f]; open(R + '/' + f, 'w', encoding='utf-8').write(a + json.dumps(o, ensure_ascii=False, separators=(',', ':')) + b)
print('stock sentences removed', gone, '| people left with text of their own', len({p['name'] for p in people(D['makers-moments-evergreen-data.js'][1]) if any(p.get(k) for k in K)}), 'of', len({p['name'] for p in people(D['makers-moments-evergreen-data.js'][1])}))
