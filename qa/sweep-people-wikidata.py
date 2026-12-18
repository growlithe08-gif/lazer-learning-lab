#!/usr/bin/env python3
"""T20: born/died dates for undated People Registry entries, from Wikidata.
Writes qa/people-dates-wikidata.json  {slug: {"b": "YYYY-MM-DD", "d": "YYYY-MM-DD", "q": "Q…", "how": "..."}}.
Rules (nothing is guessed):
  * Oscar nominees are matched by IMDb ID (Wikidata P345), never by name.
  * Nobel laureates are matched by name AND by a Nobel award (P166) whose year (P585) equals a year in the Lab's record.
  * Element discoverers, chefs, MasterChef judges, athletes, NHL record holders and In Memoriam names are matched
    by their English Wikipedia article (exact title), and accepted only if the Wikidata description fits the role.
  * Only day-precision dates (precision 11) are kept; a person with two different values for a date gets none for it.
usage: python3 qa/sweep-people-wikidata.py [kinds]   kinds = oscar,nobel,name (default all)"""
import json, os, re, sys, time, unicodedata, urllib.parse, urllib.request, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'qa', 'people-dates-wikidata.json')
UA = {'User-Agent': 'LazerLearningLab-research/1.0 (educational museum site; batch, throttled)', 'Accept': 'application/sparql-results+json'}
KINDS = (sys.argv[1] if len(sys.argv) > 1 else 'oscar,nobel,name').split(',')

def node_json(expr):
    return json.loads(subprocess.check_output(['node', '-e', expr], cwd=ROOT))
P = node_json("global.window={};require('./people-registry-data.js');require('./people-dates.js');console.log(JSON.stringify({P:window.LLL_PEOPLE,D:window.LLL_PEOPLE_DATES}))")
REG, DATES = P['P'], P['D']
db = json.load(open(OUT)) if os.path.exists(OUT) else {}

def fold(s):
    s = unicodedata.normalize('NFD', s or ''); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]+', ' ', s.lower()).strip()

LAST = [0.0]
def sparql(q, tries=6):
    for a in range(tries):
        wait = 62 - (time.time() - LAST[0])          # the query service allows this client one request a minute
        if wait > 0: time.sleep(wait)
        LAST[0] = time.time()
        try:
            req = urllib.request.Request('https://query.wikidata.org/sparql', data=urllib.parse.urlencode({'query': q}).encode(), headers=dict(UA, **{'Content-Type': 'application/x-www-form-urlencoded'}))
            return json.loads(urllib.request.urlopen(req, timeout=120).read())['results']['bindings']
        except Exception as e:
            print('retry', str(e)[:80], flush=True); time.sleep(30)
    return []

DATE_Q = """OPTIONAL { ?p p:P569 ?bs . ?bs psv:P569 [ wikibase:timeValue ?b ; wikibase:timePrecision ?bp ] . FILTER NOT EXISTS { ?bs wikibase:rank wikibase:DeprecatedRank } }
 OPTIONAL { ?p p:P570 ?ds . ?ds psv:P570 [ wikibase:timeValue ?d ; wikibase:timePrecision ?dp ] . FILTER NOT EXISTS { ?ds wikibase:rank wikibase:DeprecatedRank } }"""

def collect(rows, keyf):
    """rows -> {key: {'q':set,'b':set,'d':set}} keeping only day-precision dates"""
    acc = {}
    for r in rows:
        k = keyf(r); a = acc.setdefault(k, {'q': set(), 'b': set(), 'd': set()})
        a['q'].add(r['p']['value'].rsplit('/', 1)[1])
        for f in ('b', 'd'):
            if f in r and r.get(f + 'p', {}).get('value') == '11':
                v = r[f]['value']
                if not v.startswith('-'): a[f].add(v[:10])
    return acc

def store(slug, a, how):
    if len(a['q']) != 1: return False           # two different Wikidata items: ambiguous
    o = {'q': next(iter(a['q'])), 'how': how}
    if len(a['b']) == 1: o['b'] = next(iter(a['b']))
    if len(a['d']) == 1: o['d'] = next(iter(a['d']))
    if 'b' not in o and 'd' not in o: return False
    db[slug] = o; return True

def undated(slug):
    d = DATES.get(slug) or {}
    return not d.get('b')

# ---------- Oscar nominees by IMDb id ----------
if 'oscar' in KINDS:
    want = {}
    for slug, name, roles in REG:
        if not undated(slug) or slug in db: continue
        ids = [r[1] for r in roles if r[0] == 'oscar']
        if len(ids) == 1: want[ids[0]] = slug
    ids = list(want); print('oscar to look up', len(ids), flush=True); n = 0
    for i in range(0, len(ids), 600):
        chunk = ids[i:i + 600]
        q = 'SELECT ?p ?imdb ?b ?bp ?d ?dp WHERE { VALUES ?imdb {' + ' '.join('"%s"' % x for x in chunk) + '} ?p wdt:P345 ?imdb . ?p wdt:P31 wd:Q5 . ' + DATE_Q + ' }'
        acc = collect(sparql(q), lambda r: r['imdb']['value'])
        for imdb, a in acc.items():
            if store(want[imdb], a, 'IMDb ID ' + imdb): n += 1
        json.dump(db, open(OUT, 'w'), indent=0); print('oscar', i + len(chunk), 'dated', n, flush=True); time.sleep(2)

# ---------- Nobel laureates by name + award year ----------
if 'nobel' in KINDS:
    q = """SELECT ?p ?lab ?y ?b ?bp ?d ?dp WHERE {
      ?p p:P166 ?aw . ?aw ps:P166 ?prize . ?prize wdt:P279* wd:Q7191 . OPTIONAL { ?aw pq:P585 ?t . BIND(YEAR(?t) AS ?y) }
      ?p wdt:P31 wd:Q5 . ?p rdfs:label ?lab . FILTER(LANG(?lab) = "en") """ + DATE_Q + """ }"""
    rows = sparql(q)
    q2 = q.replace('?prize wdt:P279* wd:Q7191', 'VALUES ?prize { wd:Q47170 }')   # Sveriges Riksbank Prize in Economic Sciences
    rows += sparql(q2)
    print('nobel rows', len(rows), flush=True)
    byname = {}
    for r in rows: byname.setdefault(fold(r['lab']['value']), []).append(r)
    n = 0
    for slug, name, roles in REG:
        if not undated(slug) or slug in db: continue
        nob = [r for r in roles if r[0] == 'nobel']
        if not nob: continue
        years = set(int(y) for y in re.findall(r'\b(1[89]\d\d|20\d\d)\b', ' '.join(r[2] for r in nob)))
        cand = [r for r in byname.get(fold(name), []) if 'y' in r and int(r['y']['value']) in years]
        if not cand: continue
        acc = collect(cand, lambda r: 'x')
        if store(slug, acc['x'], 'Nobel Prize ' + '/'.join(str(y) for y in sorted(years))): n += 1
    json.dump(db, open(OUT, 'w'), indent=0); print('nobel dated', n, flush=True)

# ---------- by Wikipedia title, description must fit the role ----------
FIT = {'chef': r'chef|cook|restaurat|cuisin|food', 'mc': r'chef|cook|restaurat|television|presenter|food|critic|judge',
       'ath': r'racing|driver|rider|cyclist|player|footballer|boxer|athlete|sport|baseball|basketball|motorcycle|rally',
       'nhl': r'ice hockey', 'mem': r'.', 'elem': r'chemist|physicist|scientist|mineralogist|metallurg|alchemist|naturalist|geologist|pharmac|physician|astronomer|engineer|nobleman|philosopher|apothecar'}
def wiki_qids(titles):
    """Wikipedia title -> Wikidata item, read from the query service's sitelinks (the Wikipedia API refuses this client with HTTP 429).
    Titles that are redirects on Wikipedia are not matched; disambiguation pages are dropped."""
    out = {}
    iri = lambda t: '<https://en.wikipedia.org/wiki/' + urllib.parse.quote(t.replace(' ', '_'), safe="!$&'()*+,;=:@/-._~") + '>'
    for i in range(0, len(titles), 250):
        chunk = titles[i:i + 250]; back = {iri(t)[1:-1]: t for t in chunk}
        q = 'SELECT ?a ?p WHERE { VALUES ?a {' + ' '.join(iri(t) for t in chunk) + '} ?a schema:about ?p ; schema:isPartOf <https://en.wikipedia.org/> . FILTER NOT EXISTS { ?p wdt:P31 wd:Q4167410 } }'
        for r in sparql(q):
            t = back.get(r['a']['value'])
            if t: out[t] = r['p']['value'].rsplit('/', 1)[1]
    print('titles matched', len(out), 'of', len(titles), flush=True)
    return out
if 'name' in KINDS:
    extra = json.load(open(os.path.join(ROOT, 'qa', 'element-discoverers.json'))) if os.path.exists(os.path.join(ROOT, 'qa', 'element-discoverers.json')) else {}
    todo = {}
    for slug, name, roles in REG:
        if not undated(slug) or slug in db: continue
        ks = [r[0] for r in roles if r[0] in FIT]
        if ks and not any(r[0] in ('oscar', 'nobel') for r in roles): todo[slug] = (name, ks)
    for slug, name in extra.get('slugs', {}).items():
        if undated(slug) and slug not in db: todo[slug] = (name, ['elem'])
    print('by title', len(todo), flush=True)
    WPT = extra.get('wp', {}); title = lambda n: WPT.get(n, n)
    qid = wiki_qids(sorted(set(title(v[0]) for v in todo.values())))
    qs = sorted(set(q for q in qid.values() if q))
    info = {}
    for i in range(0, len(qs), 300):
        q = 'SELECT ?p ?desc ?b ?bp ?d ?dp WHERE { VALUES ?p {' + ' '.join('wd:' + x for x in qs[i:i + 300]) + '} ?p wdt:P31 wd:Q5 . OPTIONAL { ?p schema:description ?desc . FILTER(LANG(?desc)="en") } ' + DATE_Q + ' }'
        for r in sparql(q): info.setdefault(r['p']['value'].rsplit('/', 1)[1], []).append(r)
        time.sleep(2)
    n = 0
    for slug, (name, ks) in todo.items():
        qq = qid.get(title(name)); rows = info.get(qq) if qq else None
        if not rows: continue
        desc = (rows[0].get('desc') or {}).get('value', '')
        if not any(re.search(FIT[k], desc, re.I) for k in ks): continue
        acc = collect(rows, lambda r: 'x')
        if store(slug, acc['x'], 'Wikipedia article “' + title(name) + '” · ' + desc): n += 1
    json.dump(db, open(OUT, 'w'), indent=0); print('by title dated', n, flush=True)
print('TOTAL in', os.path.relpath(OUT, ROOT), len(db))
