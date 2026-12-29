"""Catalogue of invented characters: scripts/t54/comics/*.txt (our own sentences) + qa/comics/facts.json (Wikidata) + qa/comics/leads.json (fact boxes) -> comic-cast-<shelf>.js, book-cast-<shelf>.js.
A field without a source stays out. Run: python3 scripts/t54/build_cast.py"""
import glob, json, os, re, html
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
F = json.load(open('qa/comics/facts.json', encoding='utf8')); L = json.load(open('qa/comics/leads.json', encoding='utf8'))
ROLE = {'lead': 'Main figure', 'rival': 'Rival', 'mentor': 'Mentor', 'foe': 'Opponent', 'ally': 'Ally', 'comic': 'Comic figure', 'team': 'Group'}
MED = [('television', 'TV'), ('film character', 'film'), ('animated', 'animation'), ('video game', 'video game'), ('theatrical', 'stage'), ('literary', 'prose book'), ('manga character', 'comic or manga'), ('comics character', 'comic or manga'), ('anime character', 'animation'), ('musical', 'stage'), ('opera', 'stage'), ('radio', 'radio')]
SC = {'shonen': 'ja', 'shojo': 'ja', 'eastasia': None, 'world': None, 'marvel': None, 'dc': None}
AUD = {'shōnen': 'boys (shōnen)', 'shōjo': 'girls (shōjo)', 'seinen': 'young men (seinen)', 'josei': 'women (josei)', "children's manga": 'children (kodomo)'}
BAD = re.compile(r'^(shared universe|.*universe|.*fictional|persona|several|.*\(.*|human|mutant)$', re.I)
def names(o, k): return [n for q, n in (o.get(k) or []) if n and not re.match(r'^Q\d+$', n)]
def yr(L): return min(x[:4] for x in L if x[:4].isdigit()) if L and any(x[:4].isdigit() for x in L) else ''
def yx(L): return max(x[:4] for x in L if x[:4].isdigit()) if L and any(x[:4].isdigit() for x in L) else ''
MON = r'(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|Spring|Summer|Autumn|Fall|Winter|cover[- ]dated?)'
def debut(b, comic):
    v = b.get('debut') or b.get('first') or b.get('first_appearance') or b.get('first appearance') or b.get('first_issue') or ''
    if not v: return ''
    v = html.unescape(v); v = re.sub(r'\s*,\s*', ', ', v); v = re.sub(r'\bcgndb.*|cite .*', '', v)
    if comic:
        m = re.search(r'([A-Z][^#:()]{2,60}?(?:\([^)]*\)\s*)?#\s?\d+(?:\.\d)?)[ ,]*\(?((?:%s[./ ]*)+\d{0,2},?\s*(?:19|20)\d\d|(?:19|20)\d\d)?' % MON, v)
        if not m: return ''
        t = re.sub(r'\s+', ' ', m.group(1)).strip(' ,'); t = re.sub(r'^(?:First (?:full )?appearance|Cameo appearance|Full appearance|As [^,]+|Historical|Comics?)[ ,:]*', '', t).strip(' ,'); d = re.sub(r'(January|February|March|April|June|July|August|September|October|November|December)\.', r'\1', (m.group(2) or '')).strip(); return t + (' (' + re.sub(r'\s+', ' ', d) + ')' if d else '')
    v = re.sub(r'\s+', ' ', v).strip(' ,'); m = re.search(r'(.{4,110}?\b(?:18|19|20)\d\d\)?)', v); v = (m.group(1) if m else v[:90]).strip(' ,')
    if v.count('(') > v.count(')'): v += ')'
    v = re.sub(r'"([^"]*)"([A-Z][^"]*)"', r'"\1\2"', v); v = re.sub(r'\s*\((?:manga|comics|book)\)', '', v)
    return v if len(v) < 120 and not re.search(r'[{}\[\]=]|URL|Ref', v) else ''
RAW = [F] + [json.load(open(f, encoding='utf8')) for f in glob.glob('qa/comics/raw-*.json')]
TEAMS = {n for R in RAW for o in R.values() for n in names(o, 'member') if 4 < len(n) < 40}; PEOPLE = {n for R in RAW for o in R.values() for k in ('creator', 'author', 'artist') for n in names(o, k)}
def within(voc, t):
    """known names inside a run of text, longest first, in the order of the text"""
    hit = []
    for n in sorted(voc, key=len, reverse=True):
        i = t.find(n)
        if i >= 0 and not re.match(r'\w', t[i + len(n):i + len(n) + 1] or ' ') and not re.search(r'\w$', t[:i]): hit.append((i, n)); t = t[:i] + '\0' * len(n) + t[i + len(n):]
    return [n for i, n in sorted(hit)]
def norm(x): return re.sub(r'^the | incorporated$| inc\.?$', '', x.lower()).strip()
def groups(b, o):
    out = []
    for x in names(o, 'member') + within(TEAMS, b.get('alliances', '')):
        if len(x) < 40 and norm(x) not in [norm(y) for y in out]: out.append(x)
    return out[:8]
OV = json.load(open('scripts/t54/comics/overrides.json', encoding='utf8'))
def creators(b, o):
    t = re.sub(r'\([^)]*\)', ' , ', re.sub(r'(?i)(based on|inspired by|see below|historical figure|plainlist|unbulleted list|ubl).*', '', b.get('creators') or b.get('creator') or '')); N = []
    for x in re.split(r',|;| and | & |:', t):
        x = x.strip(' .'); k = within(PEOPLE, x); w4 = x.split()
        if x.startswith('As ') or x == 'Van Lente': continue
        if len(k) < 2 and len(w4) == 4 and all(re.match(r"^[A-Z][a-z'’-]+$", y) for y in w4) and 'Van' not in w4: N += [' '.join(w4[:2]), ' '.join(w4[2:])]; continue
        if len(k) > 1: N += k
        elif re.match(r"^[A-Z][\w.'’é-]*(?: (?:[A-Z][\w.'’é-]*|de|van|von|del|Jr\.|Sr\.)){1,3}$", x) and len(x) < 30 and not re.search(r'Writer|Artist|Comics|Marvel|Studio|Version', x): N.append(x)
        elif k: N += k
    W = names(o, 'creator') or names(o, 'author'); out = []
    for x in (N if N else W):
        if x not in out: out.append(x)
    return out[:6]
miss = {'no source page': [], 'no creators': [], 'no debut': []}; tot = 0
for f in sorted(glob.glob('scripts/t54/comics/*.txt')):
    sid = os.path.basename(f)[:-4]; book = sid.startswith('kids-'); comic = sid in ('marvel', 'dc'); S, C, art, land = [], [], {}, {}; SW = {}
    for line in open(f, encoding='utf8'):
        line = line.rstrip('\n')
        if not line or line[0] == '#': continue
        p = line.split('|')
        if p[0] == 'S':
            t, n, say = p[1], p[2] or re.sub(r'\s*\((?:manga|comics|manhwa|webtoon|comic book|magazine)\)$', '', p[1]), p[3]; o = F.get(t, {}); l = L.get(t, {}); b = l.get('box', {}); lab = o.get('label', {}); art[n] = l.get('title') or t
            s = {'n': n, 'say': say, 'src': l.get('title') or t, 'q': o.get('id')}
            land[n] = ' '.join(names(o, 'country')); lg = {'shonen': ['ja'], 'shojo': ['ja'], 'eastasia': ['ko'] if 'Korea' in land[n] else ['zh-hant', 'zh', 'ms']}.get(sid, ['hi', 'bn'] if 'India' in land[n] else ['ja'] if 'Japan' in land[n] else [])
            for g in lg:
                if lab.get(g) and lab[g] != n and not re.match(r'^[A-Za-z0-9 !&×½:.\'-]+$', lab[g]): s['scr'] = lab[g]; break
            if sid not in ('shonen', 'shojo', 'eastasia') and lab.get('fr') and lab['fr'].lower() != n.lower() and 'France' in ' '.join(names(o, 'country')): s['aka'] = [lab['fr']]
            au = []; [au.append(x) for k in (('author',) if book and names(o, 'author') else ('author', 'creator', 'artist')) for x in names(o, k) if x not in au]; s['cr'] = au[:5]
            a = [AUD[x] for x in names(o, 'public') if x in AUD]; s['aud'] = a[0] if a and sid != 'eastasia' else ''; s['mag'] = ', '.join(names(o, 'mag')[:3]) if sid in ('shonen', 'shojo', 'eastasia', 'world') else ''
            y0 = yr(o.get('start') or o.get('pub') or o.get('incep')); y1 = yx(o.get('end')); s['span'] = (y0 + (' to ' + y1 if y1 and y1 != y0 else '')) if y0 else ''; s['from'] = ', '.join(names(o, 'country')[:2]); v = o.get('vol') or []; s['vol'] = v[0].split('.')[0] if len(v) == 1 and re.match(r'^\d+$', v[0]) and y1 else ''
            nb = re.match(r'^(?:about |over )?(\d+)\b', b.get('number_of_books') or b.get('books') or '')
            if book and nb: s['books'] = nb.group(1)
            for k, v in OV.get(t, {}).items(): s[k] = v
            if sid == 'eastasia': s['form'] = 'vertical scroll' if re.search('webtoon|web comic|naver|kakao', json.dumps(o).lower()) else ''
            S.append({k: v for k, v in s.items() if v}); 
            if s.get('web'): SW[n] = s['web']
            if not o and not l.get('title') and not s.get('web'): miss['no source page'].append(t)
            continue
        own = p[0][0] != '-'; t = p[0].lstrip('-'); n = p[1] or re.sub(r'\s*\(.*\)$', '', t); w = p[4]; o = F.get(t, {}) if own else {}; l = L.get(t, {}) if own else {}; b = l.get('box', {}); lab = o.get('label', {}); red = l.get('title') and l['title'] != t and l.get('frag'); 
        if red or l.get('title') and l['title'] == art.get(w): b = {}
        sp = p[10].strip() if len(p) > 10 else ''; cut = lambda i: [x.strip() for x in (p[i] if len(p) > i else '').split(',') if x.strip()]
        c = {'n': n, 'civ': p[2] if p[2] and p[2] != n else '', 'role': ROLE[p[3]], 'world': w, 'tr': cut(5), 'say': p[6], 'pow': cut(7), 'sk': cut(8), 'gear': cut(9), 'sp': sp, 'q': o.get('id'), 'src': l.get('title') or (t if own and o else art.get(w) or w), 'cr': creators(b, o), 'deb': debut(b, comic) or (names(o, 'first') or [''])[0], 'team': groups(b, o) if p[3] != 'team' else [], 'aka': [x for x in (o.get('alias') or []) if len(x) < 34][:6]}
        r = re.sub(r"\s*\(.*|,.*|<.*", '', b.get('ja_romaji', '')).strip()
        if sid in ('shonen', 'shojo') and r and len(r) < 40 and r.lower() != n.lower(): c['rom'] = r
        if b.get('ja_kanji') and not lab.get('ja'): lab['ja'] = re.sub(r'\s*\(.*|,.*', '', b['ja_kanji']).strip()
        for k, v in OV.get(t, {}).items(): c[k] = v
        g = {'shonen': 'ja', 'shojo': 'ja'}.get(sid)
        for g in ([g] if g else (['ko'] if 'Korea' in land.get(w, '') else ['zh-hant', 'zh']) if sid == 'eastasia' else []):
            if lab.get(g) and not re.match(r'^[A-Za-z0-9 .\'-]+$', lab[g]): c['scr'] = lab[g]; break
        M = []; [M.append(v) for k in names(o, 'kind') for a, v in MED if a in k.lower() and v not in M]; c['med'] = [m for m in M if not (book and m == 'prose book') and not (not book and m == 'comic or manga')]
        if own and not o and not l.get('title') and not c.get('web') and not SW.get(w): miss['no source page'].append(t)
        if comic and not c['cr']: miss['no creators'].append(t)
        if comic and not c['deb']: miss['no debut'].append(t)
        if SW.get(w) and not o: c['web'] = SW[w]
        C.append({k: v for k, v in c.items() if v})
    for a in C:   # same title carried by several
        k = [x['n'] for x in C if x is not a and x['n'] != a['n'] and (x['n'].split(',')[0] in a.get('civ', '') and x['n'])]
        if k: a['kin'] = k
    for a in C: assert 3 <= len(a.get('tr', [])) <= 5 or a['role'] == 'Group', (sid, a['n'], a.get('tr')); assert a['world'] and a['say'], a['n']
    tot += len(C) + len(S); out = ('book-cast-' + sid[5:] if book else 'comic-cast-' + sid) + '.js'
    open(out, 'w', encoding='utf8').write('/* Characters and series, made by scripts/t54/build_cast.py. Our own sentences; facts from Wikidata and the linked articles, read 29 December 2026. */\n(window.LLL_FIGURES = window.LLL_FIGURES || {})[%s] = %s;\n' % (json.dumps(sid[5:] if book else sid), json.dumps({'series': S, 'cast': C}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')))
    print(out, len(S), 'series', len(C), 'figures', os.path.getsize(out) // 1024, 'KB')
print(tot, 'cards'); [print(k, len(v), v[:60]) for k, v in miss.items()]
