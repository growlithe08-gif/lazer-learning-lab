"""Comics, manga and children's books: reads characters and series from Wikidata into qa/comics/raw-<name>.json. Only facts (names, scripts, first appearance, creators, dates); the sentences on the cards are written by hand.
Reads both the mul and the en label. On a 429 it waits 63 seconds. Run: python3 scripts/t54/harvest_comics.py <job> ..."""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); UA = {'User-Agent': 'museum-reader/1.0'}
def sparql(q, tries=8):
    for i in range(tries):
        try: return [{k: v['value'].replace('http://www.wikidata.org/entity/', '') for k, v in b.items()} for b in json.load(urllib.request.urlopen(urllib.request.Request('https://query.wikidata.org/sparql', data=urllib.parse.urlencode({'query': q, 'format': 'json'}).encode(), headers=UA), timeout=90))['results']['bindings']]
        except urllib.error.HTTPError as e:
            if e.code != 429: print('HTTP', e.code, e.read()[:120]); return None
            time.sleep(63)
        except Exception as e: print(str(e)[:100]); time.sleep(5)
SETS = {  # job: (pattern for ?i, smallest number of articles, limit)
 'marvel': ('{ ?i wdt:P1080 wd:Q2246088 } UNION { ?i wdt:P1080 wd:Q931597 } UNION { ?i wdt:P1080 ?u . ?u rdfs:label "Marvel Universe"@en } UNION { ?i wdt:P123 wd:Q173496 ; wdt:P31 wd:Q1114461 } .', 12, 420), 'dc': ('?i wdt:P1080 wd:Q1152150 .', 11, 420),
 'potter': ('{ ?i wdt:P1080 wd:Q5410773 } UNION { ?i wdt:P1080 wd:Q30739117 } ?i wdt:P31 ?k .', 10, 120),
 'kidsbooks': ('VALUES ?a { wd:Q25161 wd:Q34660 wd:Q13476 wd:Q9204 wd:Q35610 } ?i wdt:P50 ?a .', 12, 200),
 'euroheroes': ('VALUES ?u { wd:Q25930860 wd:Q101197807 wd:Q12301358 wd:Q107285983 wd:Q39998410 wd:Q99429862 } ?i wdt:P1080 ?u .', 8, 120),
 'manga': ('VALUES ?k { wd:Q21198342 wd:Q8274 } ?i wdt:P31 ?k .', 22, 420),
 'manhwa': ('VALUES ?k { wd:Q562214 wd:Q60496358 wd:Q754669 wd:Q747381 } ?i wdt:P31|wdt:P136 ?k .', 2, 300),
 'world': ('VALUES ?c { wd:Q142 wd:Q31 wd:Q38 wd:Q145 wd:Q668 wd:Q414 wd:Q96 wd:Q55 wd:Q29 } ?i wdt:P31 wd:Q14406742 ; wdt:P495 ?c .', 9, 320)}
def core(job):
    if job == 'mangachar': # cast of the series in raw-manga.json
        M = json.load(open('qa/comics/raw-manga.json', encoding='utf8')); L = {}; ids = list(M)
        for s in range(0, len(ids), 40):
            for x in sparql('SELECT DISTINCT ?i ?n WHERE { VALUES ?w { %s } { ?i wdt:P1441 ?w } UNION { ?w wdt:P674 ?i } ?i wikibase:sitelinks ?n . FILTER(?n >= 3) }' % ' '.join('wd:' + i for i in ids[s:s + 40])) or []: L[x['i']] = int(x['n'])
        return sorted(L.items(), key=lambda t: -t[1])[:420]
    pat, mn, lim = SETS[job]
    r = sparql('SELECT DISTINCT ?i ?n WHERE { %s ?i wikibase:sitelinks ?n . FILTER(?n >= %d) } ORDER BY DESC(?n) LIMIT %d' % (pat, mn, lim)); return [(x['i'], int(x['n'])) for x in r or []]
def details(ids):
    O = {}
    P = {'creator': 'P170', 'author': 'P50', 'artist': 'P110', 'first': 'P4584', 'work': 'P1441', 'member': 'P463', 'power': 'P2563', 'occupation': 'P106', 'kind': 'P31', 'genre': 'P136', 'public': 'P2360', 'mag': 'P1433', 'publisher': 'P123', 'country': 'P495', 'enemy': 'P7047', 'performer': 'P175', 'series': 'P179', 'franchise': 'P8345', 'char': 'P674'}
    for s in range(0, len(ids), 60):
        c = ' '.join('wd:' + i for i in ids[s:s + 60])
        for x in sparql('SELECT ?i ?l ?v WHERE { VALUES ?i { %s } VALUES ?l { "en" "mul" "ja" "ko" "zh" "zh-hant" "zh-hans" "fr" "it" "es" "hi" "ms" "nl" } ?i rdfs:label ?v . FILTER(lang(?v) = ?l) }' % c) or []: O.setdefault(x['i'], {}).setdefault('label', {})[x['l']] = x['v']
        for x in sparql('SELECT ?i ?v WHERE { VALUES ?i { %s } ?i schema:description ?v . FILTER(lang(?v) = "en") }' % c) or []: O.setdefault(x['i'], {})['desc'] = x['v']
        for x in sparql('SELECT ?i ?v WHERE { VALUES ?i { %s } ?i skos:altLabel ?v . FILTER(lang(?v) IN ("en","mul")) }' % c) or []: O.setdefault(x['i'], {}).setdefault('alias', []).append(x['v'])
        for x in sparql('SELECT ?i ?v WHERE { VALUES ?i { %s } ?a schema:about ?i ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?v }' % c) or []: O.setdefault(x['i'], {})['wp'] = x['v']
        for x in sparql('SELECT ?i ?p ?v WHERE { VALUES ?i { %s } VALUES (?p ?q) { ("start" wdt:P580) ("end" wdt:P582) ("pub" wdt:P577) ("incep" wdt:P571) ("vol" wdt:P2635) ("episodes" wdt:P1113) } ?i ?q ?v }' % c) or []: O.setdefault(x['i'], {}).setdefault(x['p'], []).append(x['v'][:10])
        for x in sparql('SELECT ?i ?p ?v ?n ?m WHERE { VALUES ?i { %s } VALUES (?p ?q) { %s } ?i ?q ?v . OPTIONAL { ?v rdfs:label ?n . FILTER(lang(?n) = "en") } OPTIONAL { ?v rdfs:label ?m . FILTER(lang(?m) = "mul") } }' % (c, ' '.join('("%s" wdt:%s)' % t for t in P.items()))) or []:
            L = O.setdefault(x['i'], {}).setdefault(x['p'], []); e = [x['v'], x.get('n') or x.get('m') or '']; e in L or L.append(e)
        print(min(s + 60, len(ids)), 'of', len(ids), flush=True); time.sleep(1)
    return O
if __name__ == '__main__':
    for job in sys.argv[1:]:
        L = core(job); print(job, len(L), flush=True); O = details([i for i, n in L])
        for i, n in L: O.setdefault(i, {})['n'] = n
        json.dump(O, open('qa/comics/raw-%s.json' % job, 'w', encoding='utf8'), ensure_ascii=False, indent=0); print(job, 'saved', len(O), flush=True)
