"""Museum works for the gallery's new wings: Wikipedia introduction plus every sentence about paint, pigment or dating. Writes scripts/t39/works-raw.json."""
import json, os, re, time, urllib.parse, urllib.request
W = {'paint': ['Along the River During the Qingming Festival', 'A Thousand Li of Rivers and Mountains', 'Pine Trees screen', 'Irises screen', 'Inwangjesaekdo', 'Jahangir Preferring a Sufi Shaikh to Kings', 'Shakuntala (Raja Ravi Varma)', 'Bharat Mata (painting)', 'The Court of Gayumars', 'The Tortoise Trainer', 'Spoliarium', 'José María Velasco Gómez', 'Abaporu', 'The Two Fridas', 'Fayum mummy portraits', 'Garima Gospels', 'Tutu (painting)', 'Tassili n\'Ajjer'],
     'statue': ['Augustus of Prima Porta', 'Peplos Kore', 'Phrasikleia Kore', 'Alexander Sarcophagus', 'Venus de Milo', 'Winged Victory of Samothrace', 'Discobolus', 'Laocoön and His Sons', 'Riace bronzes', 'Terracotta Army', 'Nefertiti Bust', 'Moai', 'Lion-man', 'Venus of Willendorf', 'Ancient Greek sculpture', 'Gods in Color'],
     'artefact': ['Ardabil Carpet', 'Blue Qur\'an', 'David Vases', 'Houmuwu ding', 'Book of Kells', 'Portland Vase', 'Standard of Ur', 'Code of Hammurabi', 'Mask of Tutankhamun', 'Ishtar Gate', 'Rosetta Stone', 'Pergamon Altar', 'Sutton Hoo helmet', 'Benin Bronzes']}
def get(q):
    q = dict({'action': 'query', 'format': 'json', 'redirects': 1, 'explaintext': 1}, **q)
    for k in range(14):
        try: return json.load(urllib.request.urlopen(urllib.request.Request('https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode(q), headers={'User-Agent': 'LLL-research-bot/1.0 (educational)'}), timeout=40))
        except urllib.error.HTTPError as e: print('wait', e.code, flush=True); time.sleep(64 if e.code == 429 else 5)
    raise SystemExit('refused')
OUT = 'scripts/t39/works-raw.json'; out = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
G = {t: g for g, L in W.items() for t in L}; T = [t for t in G if t not in out]
for i in range(0, len(T), 20):   # introductions, twenty to a request
    d = get({'prop': 'extracts|info', 'exintro': 1, 'exlimit': 20, 'titles': '|'.join(T[i:i + 20])})['query']; go = {}
    for k in ('normalized', 'redirects'): go.update({r['from']: r['to'] for r in d.get(k, [])})
    P = {p['title']: p for p in d['pages'].values()}
    for t in T[i:i + 20]:
        n = t
        while n in go: n = go[n]
        if 'extract' in P.get(n, {}): out[t] = {'g': G[t], 'title': n, 'rev': P[n].get('lastrevid'), 'intro': P[n]['extract'][:1800], 'paint': []}
        else: print('MISSING', t)
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); time.sleep(3)
for t, v in sorted(out.items(), key=lambda q: q[0] not in ('Phrasikleia Kore', 'Alexander Sarcophagus', 'Terracotta Army')):   # the statues, the painted ones first: every sentence about paint
    if v['g'] != 'statue' or v.get('full'): continue
    x = next(iter(get({'prop': 'extracts', 'titles': v['title']})['query']['pages'].values())).get('extract', ''); S = re.split(r'(?<=[.!?])\s+(?=[A-Z"])', x.replace('\n', ' ')); v['full'] = 1
    v['paint'] = [s for s in S if re.search(r'polychrom|pigment|painted|traces of|colou?red', s, re.I)][:8]; json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); time.sleep(3)
print('done', len(out))
