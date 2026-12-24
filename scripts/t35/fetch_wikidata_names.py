"""T35: birth names, pseudonyms, nicknames and English aliases of sportspeople by occupation, from Wikidata (one query at a time).
Usage: python3 scripts/t35/fetch_wikidata_names.py outdir  (resumes; one JSON per occupation and property)"""
import json, os, sys, time, urllib.parse, urllib.request
UA = {'User-Agent': 'LLL-research-bot/1.0 (educational)', 'Accept': 'application/sparql-results+json'}
OCC = {'wrestling': 'Q13474373', 'boxing': 'Q11338576', 'mma': 'Q11607585', 'nba': 'Q3665646', 'mlb': 'Q10871364', 'nfl': 'Q19204627', 'nhl': 'Q11774891', 'tennis': 'Q10833314', 'cricket': 'Q12299841', 'cycling': 'Q2309784', 'f1': 'Q10841764', 'racing': 'Q378622', 'motogp': 'Q3014296', 'football': 'Q937857'}
PROP = {'birth': '?p wdt:P1477 ?v.', 'pseud': '?p wdt:P742 ?v.', 'nick': '?p wdt:P1449 ?v.', 'alias': '?p skos:altLabel ?v. FILTER(LANG(?v)="en")'}
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
for prop in ('birth', 'pseud', 'nick', 'alias'):
    for s, q in OCC.items():
        if prop == 'alias' and s not in ('wrestling', 'boxing', 'mma'): continue
        f = '%s/%s-%s.json' % (out, s, prop)
        if os.path.exists(f): continue
        rq = 'SELECT ?p ?v WHERE { ?p wdt:P106 wd:%s. %s }' % (q, PROP[prop])
        for a in range(6):
            try:
                j = json.load(urllib.request.urlopen(urllib.request.Request('https://query.wikidata.org/sparql?' + urllib.parse.urlencode({'query': rq}), headers=UA), timeout=75))
                d = {}
                for b in j['results']['bindings']: d.setdefault(b['p']['value'].rsplit('/', 1)[1], []).append(b['v']['value'])
                json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False); print(s, prop, len(d), flush=True); break
            except Exception as e: print(s, prop, 'err', str(e)[:80], flush=True); time.sleep(65)
        time.sleep(62)   # the service asks for one request a minute
print('done')
