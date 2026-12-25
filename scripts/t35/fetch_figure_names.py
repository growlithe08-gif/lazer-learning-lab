"""T36: birth names, stage names, nicknames and English aliases of the artists and figures named in the Lab's rooms, by their English Wikipedia title.
Also the list of transgender and non-binary people among them and among sportspeople, whose birth names are never shown or searched.
Usage: python3 scripts/t35/fetch_figure_names.py titles.txt outdir   (resumes; one query a minute, as Wikidata asks)"""
import json, os, sys, time, urllib.parse, urllib.request
UA = {'User-Agent': 'LLL-research-bot/1.0 (educational)', 'Accept': 'application/sparql-results+json', 'Content-Type': 'application/x-www-form-urlencoded'}
def ask(q):
    for a in range(5):
        try: return json.load(urllib.request.urlopen(urllib.request.Request('https://query.wikidata.org/sparql', data=urllib.parse.urlencode({'query': q}).encode(), headers=UA), timeout=75))['results']['bindings']
        except Exception as e: print('err', str(e)[:90], flush=True); time.sleep(65)
    return None
T = [l.strip() for l in open(sys.argv[1], encoding='utf-8') if l.strip()]; out = sys.argv[2]; os.makedirs(out, exist_ok=True)
f = out + '/private.json'
if not os.path.exists(f):
    r = ask('SELECT DISTINCT ?p WHERE { VALUES ?g { wd:Q1052281 wd:Q2449503 wd:Q48270 wd:Q189125 wd:Q505371 wd:Q18116794 } ?p wdt:P21 ?g. }')
    if r: json.dump([b['p']['value'].rsplit('/', 1)[1] for b in r], open(f, 'w')); print('private', len(r), flush=True)
    time.sleep(62)
N = 160
for i in range(0, len(T), N):
    f = '%s/fig-%03d.json' % (out, i // N)
    if os.path.exists(f): continue
    v = ' '.join('"%s"@en' % t.replace('\\', '').replace('"', '\\"') for t in T[i:i + N])
    r = ask('SELECT ?t ?p ?k ?v WHERE { VALUES ?t { %s } ?a schema:name ?t; schema:isPartOf <https://en.wikipedia.org/>; schema:about ?p. ?p wdt:P31 wd:Q5. { ?p wdt:P1477 ?v. BIND("b" AS ?k) } UNION { ?p wdt:P742 ?v. BIND("s" AS ?k) } UNION { ?p wdt:P1449 ?v. BIND("n" AS ?k) } UNION { ?p skos:altLabel ?v. FILTER(LANG(?v) = "en") BIND("a" AS ?k) } }' % v)
    if r is None: continue
    d = {}
    for b in r: d.setdefault(b['t']['value'], {'q': b['p']['value'].rsplit('/', 1)[1]}).setdefault(b['k']['value'], []).append(b['v']['value'])
    json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False); print(i, len(d), flush=True); time.sleep(62)
# sourced facts for the same people: birth and death with their precision, places, citizenship, occupations
for i in range(0, len(T), N):
    f = '%s/fact-%03d.json' % (out, i // N)
    if os.path.exists(f): continue
    v = ' '.join('"%s"@en' % t.replace('\\', '').replace('"', '\\"') for t in T[i:i + N])
    r = ask('''SELECT ?t ?k ?v ?pr WHERE { VALUES ?t { %s } ?a schema:name ?t; schema:isPartOf <https://en.wikipedia.org/>; schema:about ?p. ?p wdt:P31 wd:Q5.
      { ?p p:P569/psv:P569 [wikibase:timeValue ?v; wikibase:timePrecision ?pr] BIND("born" AS ?k) } UNION { ?p p:P570/psv:P570 [wikibase:timeValue ?v; wikibase:timePrecision ?pr] BIND("died" AS ?k) }
      UNION { ?p wdt:P19/rdfs:label ?v. FILTER(LANG(?v)="en") BIND("bp" AS ?k) } UNION { ?p wdt:P27/rdfs:label ?v. FILTER(LANG(?v)="en") BIND("cz" AS ?k) } UNION { ?p wdt:P106/rdfs:label ?v. FILTER(LANG(?v)="en") BIND("oc" AS ?k) } UNION { ?p schema:description ?v. FILTER(LANG(?v)="en") BIND("ds" AS ?k) } }''' % v)
    if r is None: continue
    d = {}
    for b in r: d.setdefault(b['t']['value'], {}).setdefault(b['k']['value'], []).append([b['v']['value'], int(b['pr']['value'])] if 'pr' in b else b['v']['value'])
    json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False); print('fact', i, len(d), flush=True); time.sleep(62)
print('done')
