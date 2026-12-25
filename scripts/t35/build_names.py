"""T36: builds registry/names/<sport>.js (every name of a sport in one light list, with legal names and aliases) and registry/names/figures.js.
Usage: python3 scripts/t35/build_names.py [cache dir, default scripts/t35/names-cache]
Cache: wd/<sport>-birth|pseud|nick|alias.json and fig/*.json from the two fetchers beside this file, enwiki.jsonl from fetch_names.py.
Rules: a birth name is shown only when it differs from the headline by more than added middle names; it is searchable either way.
Transgender and non-binary people (fig/private.json) get neither. Names that are not in Latin letters, or are clearly not names, are left out."""
import glob, json, os, re, sys, unicodedata
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); C = sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, 'scripts/t35/names-cache'); OUT = R + '/registry/names'; os.makedirs(OUT, exist_ok=True)
FIX = {'Q44176': 'Terry Gene Bollea', 'Q179051': 'Ferdinand Lewis Alcindor Jr.', 'Q10738': 'Dwayne Douglas Johnson'}   # his Wikipedia article gives Gene; Wikidata had "Eugene"
SRC = {'boxing': ['boxing'], 'mma': ['mma'], 'wrestling': ['wrestling'], 'nba': ['nba'], 'wnba': ['nba'], 'mlb': ['mlb'], 'nfl': ['nfl'], 'nhl': ['nhl'], 'tennis-atp': ['tennis'], 'tennis-wta': ['tennis'], 'cricket': ['cricket'], 'cycling': ['cycling'], 'f1': ['f1', 'racing'], 'motogp': ['motogp'], 'football-men': ['football'], 'football-women': ['football'], 'olympic-medal': ['boxing', 'nba', 'tennis', 'cycling', 'nhl', 'football']}
def fold(s): return re.sub(r'[^a-z0-9]+', ' ', ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)).lower().replace('ø', 'o').replace('ł', 'l').replace('ß', 'ss')).strip()
PART = {'de', 'da', 'do', 'dos', 'das', 'del', 'della', 'di', 'der', 'den', 'van', 'von', 'vom', 'ter', 'ten', 'la', 'le', 'el', 'al', 'bin', 'ibn', 'bint', 'y', 'i', 'e', 'zu', 'zur', 'af', 'av', 'du', 'des', 'ap', 'na', 'ng', 'jr', 'jr.', 'san', "'t", 'ould', 'abu', 'oglu', 'ze', 'st', 'dit', 'los', 'las', 'mac', 'ben', 'bar', 'op', 'het', "d'", 'née', 'II', 'III'}
def latin(s): return all(not c.isalpha() or 'LATIN' in unicodedata.name(c, '') for c in s)
def okname(s, one=False):
    s = s.strip(); t = s.split()
    if not s or len(s) > 70 or not latin(s) or re.search(r'[0-9@/()\[\]{}<>]|https?', s) or (len(t) < 2 and not one): return False
    return all(w[0].isupper() or w.lower() in PART or not w[0].isalpha() or re.match(r"^(d|l|al|el|an|ad|ar|as|at)['’-]", w) for w in t)
def differs(head, legal):
    h, l = fold(head).split(), fold(legal).split(); suf = {'jr', 'sr', 'ii', 'iii', 'iv'}
    h = [w for w in h if w not in suf]; l = [w for w in l if w not in suf]
    if h == l: return False
    if len(h) == 1: return True
    return not all(any(w == x or (len(w) == 1 and x.startswith(w)) for x in l) for w in h)
def J(f):
    try: return json.load(open(f, encoding='utf-8'))
    except Exception: return {}
PRIV = set(J(C + '/fig/private.json') or [])
def pick(v):
    v = [x.strip() for x in v if okname(x)]; return max(v, key=lambda x: (len(x.split()), len(x))) if v else ''
def uniq(L, seen):
    o = []
    for x in L:
        x = x.strip(); k = fold(x)
        if k and k not in seen and '|' not in x and len(x) < 60 and latin(x): seen.add(k); o.append(x)
    return o
def facts(q, name, src):
    legal, shown, extra = '', [], []
    if q in PRIV: return None
    for s in src:
        b = J_(s, 'birth').get(q); legal = legal or (pick(b) if b else ''); shown += J_(s, 'pseud').get(q, []) + J_(s, 'nick').get(q, []); extra += J_(s, 'alias').get(q, []) + (b or [])
    legal = FIX.get(q, legal); return legal, shown, extra
_c = {}
def J_(s, p):
    k = '%s/wd/%s-%s.json' % (C, s, p)
    if k not in _c: _c[k] = J(k)
    return _c[k]
def entry(name, legal, shown, extra):
    seen = {fold(name)}; vis = legal if legal and differs(name, legal) else ''
    if vis: seen.add(fold(vis))
    sh = uniq([x for x in shown if okname(x, True)], seen)[:4]; ex = uniq(([legal] if legal and not vis else []) + extra, seen)[:14]
    return [vis, '|'.join(sh)] + (['|'.join(ex)] if ex else []) if (vis or sh or ex) else None
def js(o): return json.dumps(o, ensure_ascii=False, separators=(',', ':'))
def rows(f, key):
    t = open(f, encoding='utf-8').read(); return json.loads(t[t.index('["%s"]=' % key) + len(key) + 5:].rstrip().rstrip(';'))
tot = {}
for sp in SRC:
    L, X = {}, {}
    fs = sorted(glob.glob(R + ('/wrestling/roster-*.js' if sp == 'wrestling' else '/registry/%s/*.js' % sp)))
    for f in fs:
        l = os.path.basename(f)[:-3].replace('roster-', '')
        if len(l) > 1: continue
        rs = rows(f, ('roster-' + l) if sp == 'wrestling' else '%s/%s' % (sp, l)); L[l] = '\n'.join(r[1].replace('\n', ' ') for r in rs)
        for i, r in enumerate(rs):
            v = facts(r[0], r[1], SRC[sp])
            if v is None: continue
            lg = FIX.get(r[0]) or (r[2] if sp == 'wrestling' and okname(r[2] or '') else '') or v[0]; e = entry(r[1], lg, v[1], v[2])
            if e: X[l + str(i)] = e
    open('%s/%s.js' % (OUT, sp), 'w', encoding='utf-8').write('/* GENERATED by scripts/t35/build_names.py. rows: names by first letter, in the order of the full records; x: [birth or legal name if it differs, stage names and nicknames, other spellings for search]. Source: Wikidata (CC0). */\n(window.LLL_RIX=window.LLL_RIX||{})["%s"]=%s;\n' % (sp, js({'rows': L, 'x': X})))
    tot[sp] = (sum(v.count('\n') + 1 for v in L.values()), len(X), sum(1 for e in X.values() if e[0]))
# artists and figures, with sourced facts
F, K = {}, {}
for f in sorted(glob.glob(C + '/fig/fig-*.json')): F.update(J(f))
for f in sorted(glob.glob(C + '/fig/fact-*.json')): K.update(J(f))
def when(v):
    if not v: return ''
    s, p = max(v, key=lambda x: x[1]); m = re.match(r'^(-?)(\d+)-(\d\d)-(\d\d)', s)
    if not m or m.group(1): return ''
    y = m.group(2); y = y.lstrip('0') or '0'
    return '%s-%s-%s' % (y, m.group(3), m.group(4)) if p >= 11 else '%s-%s' % (y, m.group(3)) if p == 10 else y if p == 9 else ''
names, X, N = [], {}, {}
for n in sorted(set(F) | set(K)):
    d, k = F.get(n, {}), K.get(n, {}); pr = d.get('q') in PRIV; lg = '' if pr else FIX.get(d.get('q')) or pick(d.get('b', [])); e = None if pr else entry(n, lg, d.get('s', []) + d.get('n', []), d.get('a', []) + d.get('b', []))
    if e: X['a%d' % len(names)] = e
    names.append(n); o = {'b': when(k.get('born')), 'd': when(k.get('died')), 'p': (k.get('bp') or [''])[0], 'c': ', '.join(k.get('cz', [])[:2]), 'o': (k.get('ds') or [''])[0]}
    if e and e[0]: o['l'] = e[0]
    if e and e[1]: o['a'] = e[1]
    N[n] = {a: b for a, b in o.items() if b}
open(OUT + '/figures.js', 'w', encoding='utf-8').write('/* GENERATED by scripts/t35/build_names.py from Wikidata (CC0), read 25 December 2026. LLL_LEGAL_NAMES[name]: l birth or legal name if it differs, a stage names and nicknames, b born, p birthplace, d died, c citizenship, o description. */\nwindow.LLL_LEGAL_NAMES=%s;\n(window.LLL_RIX=window.LLL_RIX||{}).figures=%s;\n' % (js(N), js({'rows': {'a': '\n'.join(names)}, 'x': X})))
print(tot, 'figures', len(names), sum(1 for e in X.values() if e[0]))
