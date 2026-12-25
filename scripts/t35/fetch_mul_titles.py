"""Which championship categories the people in names-cache/mul belong to, read from English Wikipedia through the Wikidata Query Service (as the first import did).
Writes names-cache/mul/cat-<sport>.json: {article: [category, ...]}. Usage: python3 scripts/t35/fetch_mul_titles.py"""
import json, os, re, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); C = R + '/scripts/t35/names-cache/mul'
src = open(R + '/scripts/t35/fetch_mul_labels.py', encoding='utf-8').read(); exec(src[:src.index('for sp in sys.argv')])   # ask(), qid()
WT = ['heavyweight', 'cruiserweight', 'light-heavyweight', 'super-middleweight', 'middleweight', 'light-middleweight', 'welterweight', 'light-welterweight', 'lightweight', 'super-featherweight', 'featherweight', 'super-bantamweight', 'bantamweight', 'super-flyweight', 'flyweight', 'light-flyweight', 'mini-flyweight', 'mini-flyweight']
t = open(R + '/wrestling/index.js', encoding='utf-8').read(); TI = [x[0] for x in json.loads(t[t.index('={"read"') + 1:].rstrip().rstrip(';'))['titles']]
CATS = {'boxing': ['World Boxing Association champions', 'World Boxing Council champions', 'International Boxing Federation champions', 'World Boxing Organization champions', 'The Ring (magazine) champions'] + ['World %s boxing champions' % w for w in WT], 'mma': ['Ultimate Fighting Championship champions'], 'wrestling': TI}
for sp, L in CATS.items():
    f = C + '/cat-%s.json' % sp
    if os.path.exists(f): continue
    P = json.load(open(C + '/%s.json' % sp, encoding='utf-8')); art = {q: x['w'] for q, x in P.items() if x.get('w')}; out = {}; tot = 0
    for c in L:
        got = {qid(b['item']['value']) for b in ask('SELECT ?item WHERE{SERVICE wikibase:mwapi{bd:serviceParam wikibase:api "Generator"; wikibase:endpoint "en.wikipedia.org"; mwapi:generator "categorymembers"; mwapi:gcmtitle "Category:%s"; mwapi:gcmprop "title"; mwapi:gcmlimit "max". ?item wikibase:apiOutputItem mwapi:item.} FILTER BOUND(?item)}' % c.replace('"', '\\"')) if 'item' in b}
        tot += len(got)
        for q in got & set(art): out.setdefault(art[q], []).append(c)
    json.dump(out, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print(sp, len(L), 'categories', tot, 'members', len(out), 'of ours', flush=True)
