"""People whose Wikidata item has no English label because the name moved to the shared "mul" label (Kobe Bryant, Kareem Abdul-Jabbar ...).
The first import skipped them. Writes scripts/t35/names-cache/mul/<sport>.json: {qid: {n, dob, dod, s, c, w, h, kg, y0, y1, al}}. Resumes. Then run merge_mul_labels.py.
Usage: python3 scripts/t35/fetch_mul_labels.py [sport ...]"""
import json, os, sys, time, urllib.request, urllib.parse, urllib.error
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); OUT = R + '/scripts/t35/names-cache/mul'; os.makedirs(OUT, exist_ok=True)
SP = {'nba': '?p wdt:P2685 []', 'wrestling': '?p wdt:P106 wd:Q13474373', 'nfl': '?p wdt:P3561 []', 'boxing': '?p wdt:P1967 []', 'mma': '?p wdt:P2818 []', 'football-men': '?p wdt:P2574 []',
      'football-women': '?p wdt:P106 wd:Q937857; wdt:P21 wd:Q6581072', 'wnba': '?p wdt:P4561 []', 'nhl': '?p wdt:P3598 []', 'cricket': '?p wdt:P2697 []', 'tennis-atp': '?p wdt:P536 []', 'tennis-wta': '?p wdt:P597 []',
      'motogp': '?p wdt:P3928 []', 'cycling': '?p wdt:P1663 []'}
def ask(q):
    for k in range(6):
        try:
            rq = urllib.request.Request('https://query.wikidata.org/sparql', urllib.parse.urlencode({'query': q}).encode(), {'User-Agent': 'LLL-research-bot/1.0 (educational)', 'Accept': 'application/sparql-results+json'})
            time.sleep(1.5); return json.load(urllib.request.urlopen(rq, timeout=75))['results']['bindings']
        except urllib.error.HTTPError as e:
            time.sleep(64 if e.code == 429 else 6)
        except Exception: time.sleep(6)
    raise SystemExit('query failed: ' + q[:120])
v = lambda b, k: b[k]['value'] if k in b else ''
qid = lambda u: u.rsplit('/', 1)[-1]
for sp in sys.argv[1:] or SP:
    f = '%s/%s.json' % (OUT, sp)
    if os.path.exists(f): continue
    P = {qid(v(b, 'p')): {'n': v(b, 'n')} for b in ask('SELECT DISTINCT ?p ?n WHERE{%s. ?p rdfs:label ?n. FILTER(LANG(?n)="mul") FILTER NOT EXISTS{?p rdfs:label ?e. FILTER(LANG(?e)="en")}}' % SP[sp])}
    L = sorted(P)
    for i in range(0, len(L), 250):
        V = 'VALUES ?p{' + ' '.join('wd:' + q for q in L[i:i + 250]) + '} '
        for b in ask('SELECT ?p (MIN(?b) AS ?dob) (MIN(?d) AS ?dod) (SAMPLE(?s) AS ?sx) (SAMPLE(?a) AS ?w) (SAMPLE(?hh) AS ?h) (SAMPLE(?kk) AS ?kg) (MIN(?y) AS ?y0) (MAX(?z) AS ?y1) WHERE{' + V +
                     'OPTIONAL{?p wdt:P569 ?b} OPTIONAL{?p wdt:P570 ?d} OPTIONAL{?p wdt:P21 ?s} OPTIONAL{?a schema:about ?p; schema:isPartOf <https://en.wikipedia.org/>} OPTIONAL{?p p:P2048/psn:P2048/wikibase:quantityAmount ?hh} OPTIONAL{?p p:P2067/psn:P2067/wikibase:quantityAmount ?kk} OPTIONAL{?p wdt:P2031 ?y} OPTIONAL{?p wdt:P2032 ?z}} GROUP BY ?p'):
            P[qid(v(b, 'p'))].update(dob=v(b, 'dob')[:10] if not v(b, 'dob').startswith('http') else '', dod=v(b, 'dod')[:10] if not v(b, 'dod').startswith('http') else '', s={'Q6581097': 'm', 'Q6581072': 'f'}.get(qid(v(b, 'sx')), ''),
                w=urllib.parse.unquote(qid(v(b, 'w'))) if v(b, 'w') else '', h=v(b, 'h'), kg=v(b, 'kg'), y0=v(b, 'y0')[:4], y1=v(b, 'y1')[:4])
        for b in ask('SELECT ?p ?l WHERE{' + V + '?p wdt:P27 ?c. OPTIONAL{?c rdfs:label ?e. FILTER(LANG(?e)="en")} OPTIONAL{?c rdfs:label ?m. FILTER(LANG(?m)="mul")} BIND(COALESCE(?e,?m) AS ?l)}'):
            x = P[qid(v(b, 'p'))]; x.setdefault('c', []); v(b, 'l') and v(b, 'l') not in x['c'] and x['c'].append(v(b, 'l'))
        for b in ask('SELECT ?p ?l WHERE{' + V + '?p skos:altLabel ?l. FILTER(LANG(?l)="en"||LANG(?l)="mul")}'):
            P[qid(v(b, 'p'))].setdefault('al', []).append(v(b, 'l'))
    json.dump(P, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print(sp, len(P), flush=True)
