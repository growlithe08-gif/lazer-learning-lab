"""Resolve registry people to Wikidata items and English Wikipedia titles.
Q ids come from people-dates.js (T20 sweep); Oscar people without one are matched by IMDb id (P345).
Writes raw/wd-people-sitelinks.json: slug -> {q, title}."""
import json, os, sys, time, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
S = '/tmp/claude-0/s/901649108785/scratchpad'
def js(f, var):
    s = open(os.path.join(ROOT, f), encoding='utf-8').read(); i = s.index('=', s.index(var)) + 1
    return json.loads(s[i:].strip().rstrip(';'))
R = js('people-registry-data.js', 'LLL_PEOPLE'); D = js('people-dates.js', 'LLL_PEOPLE_DATES')
def run(q):
    open(S + '/pq.rq', 'w').write(q)
    subprocess.run(['python3', S + '/sparql.py', S + '/pq.rq', S + '/pq.json'], check=True, capture_output=True)
    return json.load(open(S + '/pq.json'))
out = {}
qs = {r[0]: D[r[0]]['q'] for r in R if r[0] in D and 'q' in D[r[0]]}
inv = {}
for s, q in qs.items(): inv.setdefault(q, []).append(s)
Q = sorted(inv)
for i in range(0, len(Q), 350):
    rows = run('SELECT ?item ?t WHERE { VALUES ?item { %s } ?a schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?t }' % ' '.join('wd:' + q for q in Q[i:i + 350]))
    for r in rows:
        q = r['item'].rsplit('/', 1)[1]
        for s in inv[q]: out[s] = {'q': q, 'title': r['t']}
    print('q batch', i, len(out), flush=True); time.sleep(1)
imdb = {}
for r in R:
    if r[0] in out or r[0] in qs: continue
    for k, ref, _ in r[2]:
        if k == 'oscar' and ref.startswith('nm'): imdb.setdefault(ref, []).append(r[0])
I = sorted(imdb)
for i in range(0, len(I), 300):
    rows = run('SELECT ?item ?id ?t WHERE { VALUES ?id { %s } ?item wdt:P345 ?id . OPTIONAL { ?a schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?t } }' % ' '.join('"%s"' % x for x in I[i:i + 300]))
    seen = {}
    for r in rows: seen.setdefault(r['id'], []).append(r)
    for idd, rr in seen.items():
        if len({x['item'] for x in rr}) != 1: continue  # ambiguous IMDb mapping: skip
        x = rr[0]
        for s in imdb[idd]:
            out[s] = {'q': x['item'].rsplit('/', 1)[1]}
            if x.get('t'): out[s]['title'] = x['t']
    print('imdb batch', i, len(out), flush=True); time.sleep(1)
os.makedirs(os.path.join(HERE, 'raw'), exist_ok=True)
json.dump(out, open(os.path.join(HERE, 'raw', 'wd-people-sitelinks.json'), 'w'), ensure_ascii=False, indent=0)
print('people', len(R), 'with q', len(out), 'with enwiki', sum(1 for v in out.values() if 'title' in v))
