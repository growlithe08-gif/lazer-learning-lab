"""Second pass: resolve registry people still without an English Wikipedia title by exact English label.
A candidate must be a human (P31 Q5) with an enwiki article whose English description fits the role;
a name is kept only when exactly one candidate fits. Adds to raw/wd-people-sitelinks.json with how='label'."""
import json, os, re, time, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
S = '/tmp/claude-0/s/901649108785/scratchpad'
def js(f, var):
    s = open(os.path.join(ROOT, f), encoding='utf-8').read(); i = s.index('=', s.index(var)) + 1
    return json.loads(s[i:].strip().rstrip(';'))
R = js('people-registry-data.js', 'LLL_PEOPLE'); P = os.path.join(HERE, 'raw', 'wd-people-sitelinks.json'); L = json.load(open(P))
FIT = {
 'f1': r'racing driver|racecar driver|formula one|motorsport', 'moto': r'motorcycle|racer|rider|motorsport',
 'wrc': r'rally|racing driver|co-driver|navigator', 'tdf': r'cyclist|cycling', 'boxing': r'boxer|boxing',
 'nfl': r'american football|football player|quarterback|running back|wide receiver|coach', 'mlb': r'baseball', 'nba': r'basketball',
 'pl': r'football|soccer|footballer', 'nhl': r'ice hockey|hockey',
 'chef': r'chef|cook|restaurateur|culinary|cuisine|food', 'mc': r'chef|cook|restaurateur|culinary|food|television',
 'oscar': r'actor|actress|film|director|producer|screenwriter|writer|composer|cinematographer|editor|designer|engineer|animator|sound|art director|songwriter|lyricist|musician|singer|visual effects|make-up|makeup|costume|playwright|novelist|documentar|photographer|special effects|choreographer|technician|inventor|cartoonist',
 'nobel': r'physicist|chemist|physiologist|physician|biologist|biochemist|economist|writer|poet|novelist|playwright|politician|diplomat|activist|statesman|lawyer|jurist|philosopher|historian|journalist|scientist|pharmacologist|geneticist|immunologist|neuroscientist|mathematician|crystallographer|astronomer|engineer|president|prime minister|leader|humanitarian|bishop|archbishop|priest|monk|nun|lama|pacifist|organizer|peace|nobel|essayist|author|dramatist|zoologist|botanist|bacteriologist|pathologist|surgeon|psychiatrist|neurologist|virologist|ethologist|microbiologist|official|secretary|minister|trade unionist|feminist|campaigner',
 'mem': r'.', 'elem': r'chemist|physicist|scientist|mineralogist|geologist|metallurgist|naturalist|pharmacist|physician|apothecary|astronomer',
}
def kinds(r):
    out = set()
    for k, ref, _ in r[2]: out.add(ref.split('|')[0] if k == 'ath' else k)
    return out
todo = [r for r in R if not L.get(r[0], {}).get('title')]
def run(q):
    open(S + '/pq2.rq', 'w').write(q)
    subprocess.run(['python3', S + '/sparql.py', S + '/pq2.rq', S + '/pq2.json'], check=True, capture_output=True)
    return json.load(open(S + '/pq2.json'))
names = sorted({r[1] for r in todo}); cand = {}
for i in range(0, len(names), 120):
    vals = ' '.join(json.dumps(n, ensure_ascii=False) + '@en' for n in names[i:i + 120])
    rows = run('SELECT ?name ?item ?t ?d WHERE { VALUES ?name { %s } ?item rdfs:label ?name; wdt:P31 wd:Q5 . ?a schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?t . OPTIONAL { ?item schema:description ?d FILTER(LANG(?d) = "en") } }' % vals)
    for r in rows: cand.setdefault(r['name'], {})[r['item'].rsplit('/', 1)[1]] = (r['t'], r.get('d', ''))
    print('batch', i, len(cand), flush=True); time.sleep(1)
added = 0; amb = []
for r in todo:
    c = cand.get(r[1], {}); ks = kinds(r)
    fit = [(q, t) for q, (t, d) in c.items() if any(re.search(FIT.get(k, r'.'), d, re.I) for k in ks)]
    if len(fit) == 1:
        L[r[0]] = {'q': fit[0][0], 'title': fit[0][1], 'how': 'label'}; added += 1
    elif len(fit) > 1: amb.append([r[0], r[1], [x[1] for x in fit]])
json.dump(L, open(P, 'w'), ensure_ascii=False, indent=0)
json.dump(amb, open(os.path.join(HERE, 'raw', 'wd-people-ambiguous.json'), 'w'), ensure_ascii=False, indent=0)
print('todo', len(todo), 'added', added, 'ambiguous', len(amb), 'now with enwiki', sum(1 for v in L.values() if v.get('title')))
