"""Reads the introductions of the articles in qa/religions/titles.txt from the English Wikipedia, 20 at a time, into qa/religions/intro.json.
Waits 65 seconds on a 429 and goes on where it stopped. Run: python3 scripts/t54/fetch_religions.py"""
import json, os, time, urllib.error, urllib.parse, urllib.request
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); F = 'qa/religions/intro.json'
T = list(dict.fromkeys(x for l in open('qa/religions/titles.txt', encoding='utf8') for x in l.strip().split('|') if x)); O = json.load(open(F, encoding='utf8')) if os.path.exists(F) else {}
def get(b):
    for i in range(12):
        try: return json.load(urllib.request.urlopen(urllib.request.Request('https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode(dict(action='query', prop='extracts|pageprops', exintro=1, explaintext=1, exlimit=20, ppprop='wikibase_item', redirects=1, format='json', formatversion=2, titles='|'.join(b))), headers={'User-Agent': 'museum-reader/1.0'}), timeout=60))['query']
        except urllib.error.HTTPError as e: print(e.code, flush=True); time.sleep(65)
while True:
    L = [t for t in T if t not in O][:20]
    if not L: break
    q = get(L)
    if not q: break
    m = {n['from']: n['to'] for n in q.get('normalized', [])}; r = {n['from']: n['to'] for n in q.get('redirects', [])}; P = {p['title']: p for p in q['pages']}
    for t in L:
        n = m.get(t, t); n = r.get(n, n); p = P.get(n, {}); O[t] = None if 'missing' in p or not p else [n, (p.get('pageprops') or {}).get('wikibase_item'), p.get('extract', '')]
    json.dump(O, open(F, 'w', encoding='utf8'), ensure_ascii=False, indent=0); print(len(O), 'of', len(T), flush=True); time.sleep(12)
print('missing', [t for t in T if not O.get(t)], 'empty', [t for t in T if O.get(t) and len(O[t][2]) < 80])
