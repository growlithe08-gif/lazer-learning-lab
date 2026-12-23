"""People rich profiles (23 December 2026): one encyclopedic profile per registry person who has an
English Wikipedia article, adapted from that article's structured contents (CC BY-SA 4.0).

Inputs : people/raw/wd-people-sitelinks.json (slug -> Wikidata item + enwiki title),
         people/raw/wp-people-*.json.gz (title -> structured-contents record).
Outputs: people-rich-NN.js (64 lazy shards: window.LLL_PEOPLE_RICH[slug] = profile),
         people-rich-index.js (slug -> Wikipedia short description, for the cards),
         reports/people-rich-report.json.
Nothing is guessed: rows come from the infobox, prose from the article, and a section with nothing
behind it is left out. The article must fit the person's role on the Lab or it is not used.
"""
import json, re, os, sys, gzip, glob, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import richlib as L

ROOT = os.path.abspath(os.path.join(L.HERE, '..', '..'))
PR = os.path.join(L.HERE, 'people', 'raw')
NSH = 64

def js(f, var):
    s = open(os.path.join(ROOT, f), encoding='utf-8').read(); i = s.index('=', s.index(var)) + 1
    return json.loads(s[i:].strip().rstrip(';'))
REG = js('people-registry-data.js', 'LLL_PEOPLE')
DATES = js('people-dates.js', 'LLL_PEOPLE_DATES')
LINK = json.load(open(os.path.join(PR, 'wd-people-sitelinks.json')))
B = {}
for f in sorted(glob.glob(os.path.join(PR, 'wp-people-*.json.gz'))):
    B.update(json.load(gzip.open(f, 'rt', encoding='utf-8')))

def shard(slug):
    h = 0
    for ch in slug: h = (h * 31 + ord(ch)) % 1000003
    return h % NSH

FIT = {
 'f1': r'racing driver|racecar driver|formula one|motorsport|racing', 'moto': r'motorcycle|racer|rider|motorsport', 'wrc': r'rally|racing driver|co-driver',
 'tdf': r'cyclist|cycling', 'boxing': r'boxer|boxing', 'nfl': r'american football|football player|quarterback|running back|wide receiver|coach|linebacker|end\b',
 'mlb': r'baseball', 'nba': r'basketball', 'pl': r'football|soccer|footballer', 'nhl': r'ice hockey|hockey',
 'chef': r'chef|cook|restaurat|culinary|cuisine|food|pastry', 'mc': r'chef|cook|restaurat|culinary|food|television|critic',
 'oscar': r'actor|actress|film|director|producer|screenwriter|writer|composer|cinematograph|editor|designer|engineer|animat|sound|art director|songwriter|lyricist|musician|singer|visual effects|make-?up|costume|playwright|novelist|documentar|photograph|special effects|choreograph|technician|inventor|cartoonist|movie|motion picture|matte|hollywood|academy award|oscar',
 'nobel': r'nobel|physicist|chemist|physiolog|physician|biolog|economist|writer|poet|novelist|playwright|politician|diplomat|activist|statesman|lawyer|jurist|philosopher|historian|journalist|scientist|pharmacolog|genetic|immunolog|neuroscien|mathematician|crystallograph|astronomer|engineer|president|prime minister|leader|humanitarian|bishop|priest|monk|lama|pacifist|organi[sz]ation|author|dramatist|zoolog|botanist|bacteriolog|patholog|surgeon|psychiatr|neurolog|virolog|microbiolog|minister|unionist|feminist|campaigner|researcher|professor',
 'mem': r'.', 'elem': r'chemist|physicist|scientist|mineralog|geolog|metallurg|naturalist|pharmac|physician|apothecary|astronomer|element',
}
def role_kinds(r):
    return {ref.split('|')[0] if k == 'ath' else k for k, ref, _ in r[2]}

SKIP_SEC = re.compile(r"personal life|private life|relationship|marriage|famil(y|ies)$|legal|lawsuit|court|trial|arrest|wealth|income|net worth|residence|controvers|allegation|alleged|scandal|accusation|health|illness|eating|habits|comments|dispute|feud|criticism|political (views|activity|positions)|religio|beliefs|racing record|results|statistics|career stat|filmography|discography|bibliography|works$|selected|partial|list of|awards and nominations|nominations|honou?rs and awards list|tables|gallery|in popular culture|portrayals|depictions|helmet|cars? owned|car collection|other interests|football$|tattoo|fashion|endorsement|sponsorship|business|investments|philanthropy|charity|activism|music career|video games?|books?$|publications|patents|tributes$", re.I)
EARLY = re.compile(r"early (life|years|career|days)|childhood|youth|background|education|upbringing|birth|biography$|^life$", re.I)
LATER = re.compile(r"later (life|years|career)|final years|death|retirement|last years|post-?war|after retirement", re.I)
LEGACY = re.compile(r"legacy|honou?rs|awards|recognition|influence|commemorat|reception|impact|style|assessment|reputation|evaluation|memorials?", re.I)
PERS = re.compile(r"\b(arrest\w*|convict\w*|jail\w*|prison\w*|sentenced|charged with|lawsuit|sued|allegation\w*|alleged\w*|accus\w*|scandal\w*|divorc\w*|overdose\w*|rehab\w*|abus\w*|harass\w*|assault\w*|affair|girlfriend|boyfriend|dating|engaged to|romantic\w*|homicide|shot dead|stabbed|racis\w*|slur\w*|insult\w*|obscen\w*|profan\w*|expletive\w*|net worth|million fortune|tax evasion|bankrupt\w*)\b", re.I)
VARP = re.compile(L.VAR.pattern + r"|sources (differ|disagree|conflict|vary)|conflicting (reports|accounts|sources|claims)|some sources (give|state|say|list|claim|record|report)|other sources (give|state|say|list|record|report)|(date|year|place) of (his|her|their) birth (is|was|remains) (disputed|uncertain|unclear|unknown)|(is|was|remains) (disputed|contested|uncertain)|disputed by|according to some (sources|accounts)|it is unclear (whether|when|where)|the exact (date|year|place)|though (some|other) sources|while (some|other) sources|(birth|death) (year|date) (is|was) (also )?(given|recorded|listed) as", re.I)

def good(s):
    return s and L.ok(s) and not PERS.search(s) and not L.XADULT.search(s) and not re.search(r'\bcurrently\b|\bas of 20\d\d|\brecently\b|\bupcoming\b|\bthis year\b|\blast year\b', s, re.I)
def take(text, n=2, maxlen=420):
    out = []
    for s in L.sentences(text):
        if good(s) and len(s) <= maxlen:
            out.append(s)
            if len(out) >= n: break
    return ' '.join(out)

ID_KEYS = [('Native name', 'Native name'), ('Birth name', 'Birth name'), ('Other names', 'Also known as'), ('Other name', 'Also known as'), ('Nickname', 'Nickname'), ('Nickname(s)', 'Nickname'),
           ('Born', 'Born'), ('Died', 'Died'), ('Resting place', 'Resting place'), ('Burial place', 'Resting place'), ('Nationality', 'Nationality'), ('Citizenship', 'Citizenship'),
           ('Occupation', 'Occupation'), ('Occupations', 'Occupations'), ('Occupation(s)', 'Occupations'), ('Years active', 'Years active'), ('Education', 'Education'), ('Alma mater', 'Alma mater')]
FAMILY_KEYS = [('Spouse', 'Spouse'), ('Spouses', 'Spouses'), ('Spouse(s)', 'Spouses'), ('Children', 'Children'), ('Parent', 'Parent'), ('Parents', 'Parents'), ('Father', 'Father'), ('Mother', 'Mother'), ('Relatives', 'Relatives'), ('Family', 'Family')]
KNOWN_KEYS = ['Known for', 'Notable work', 'Notable works', 'Fields', 'Field', 'Institutions', 'Workplaces', 'Doctoral advisor', 'Doctoral students', 'Thesis',
              'Cooking style', 'Rating(s)', 'Current restaurant(s)', 'Previous restaurant(s)', 'Television show(s)', 'Genres', 'Genre', 'Instruments', 'Instrument(s)', 'Labels', 'Works', 'Movement',
              'Position', 'Played for', 'Teams', 'Former teams', 'Team(s)', 'Championships', 'Wins', 'Podiums', 'Pole positions', 'Fastest laps', 'Entries', 'Career points', 'First entry', 'Last entry', 'First win', 'Last win',
              'Total fights', 'Wins by KO', 'Losses', 'Draws', 'Weight(s)', 'Height', 'Stance', 'Discipline', 'Role', 'Rider type', 'Major wins', 'Grand Tours', 'Sport', 'League', 'NHL Draft', 'Draft', 'Playing career', 'Coaching career',
              'Hall of Fame', 'Office', 'Political party', 'Awards']

def profile(slug, r, d):
    ib = L.infobox(d); F = ib['fields']; secs = L.sections(d); used = set(); figs = [0]
    dead = bool(DATES.get(slug, {}).get('d')) or 'Died' in F
    def fig(cap, ctx, first=False):
        if figs[0] >= 4 or not cap or len(cap) > 300 or L.ADULT.search(cap) or PERS.search(cap) or cap in used: return None
        if not first and not L.related(cap, ctx, drop=tuple(r[1].split())): return None
        used.add(cap); figs[0] += 1
        return ['f', cap, 'people-%s%s.jpg' % (slug, '' if figs[0] == 1 else '-%d' % figs[0])]
    out = []
    ab = [v for p, t, v, _ in secs if p and p[0] == 'Abstract' and t == 'p']
    lede = take(' '.join(ab), 3, 480)
    # 1 Identity
    blocks = []
    rows = L.rows(F, ID_KEYS, cap=12, maxlen=220)
    if d.get('main_entity', {}).get('identifier'): rows.append(['Wikidata item', d['main_entity']['identifier']])
    if rows: blocks.append(['r', rows])
    if lede: used.update(L.sentences(lede)); blocks.append(['p', lede])
    cap0 = ib['cap']
    if cap0 and len(cap0) < 30 and not any(w in cap0 for w in r[1].split() if len(w) > 2): cap0 = r[1] + ', ' + cap0
    f0 = fig(cap0 or r[1], lede, first=True) if (ib['cap'] or d.get('image')) else None
    if f0: blocks.append(f0)
    if dead:
        fam = [x for x in L.rows(F, FAMILY_KEYS, cap=5, maxlen=200) if not re.search(r'unknown', x[1], re.I)]
        if fam: blocks.append(['r', fam])
    if blocks: out.append(['Identity', blocks])
    # 2 Known For
    blocks = []
    kr = L.rows(F, KNOWN_KEYS, cap=12, maxlen=240)
    if kr: blocks.append(['r', kr])
    if len(ab) > 1:
        s = take(' '.join(ab[1:]), 3, 460)
        s = ' '.join(x for x in L.sentences(s) if x not in used)
        if s: used.update(L.sentences(s)); blocks.append(['p', s])
    if blocks: out.append(['Known For', blocks])
    # the body as units (top section, subsection), each classified by its own heading first
    GENERIC = re.compile(r'^(life|biography|life and career|career|life and work|biography and career|history|overview|personal life and career)$', re.I)
    units = collections.OrderedDict()
    for p, t, v, extra in secs:
        if not p or p[0] == 'Abstract' or any(SKIP_SEC.search(q) or L.BAD_SEC.search(q) for q in p): continue
        key = (p[0], p[1] if len(p) > 1 else '')
        units.setdefault(key, []).append((t, v))
    def label(k): return k[1] if k[1] and GENERIC.search(k[0]) else (k[0] + (' · ' + k[1] if k[1] else ''))
    def cls(k):
        for h in (k[1], k[0]):
            if not h: continue
            if EARLY.search(h) and not GENERIC.search(h): return 'early'
            if LATER.search(h): return 'later'
            if LEGACY.search(h): return 'legacy'
            if not GENERIC.search(h): return 'career'
        return 'career'
    def emit(name, kind, n, cap, as_items=True):
        blocks = []
        for k, it in units.items():
            if cls(k) != kind: continue
            txt = take(' '.join(v for t, v in it if t == 'p'), n, 460)
            txt = ' '.join(x for x in L.sentences(txt) if x not in used)
            if not txt: continue
            used.update(L.sentences(txt)); blocks.append(['i', label(k), txt] if as_items else ['p', txt])
            for c in [v for t, v in it if t == 'img']:
                y = fig(c, txt + ' ' + label(k))
                if y: blocks.append(y); break
            if len([b for b in blocks if b[0] != 'f']) >= cap: break
        if blocks: out.append([name, blocks])
    emit('Early Life & Education', 'early', 3, 2)
    emit('Career & Turning Points', 'career', 2, 7)
    emit('Later Life' + (' & Death' if dead else ''), 'later', 3, 2)
    emit('Legacy & Recognition', 'legacy', 2, 3)
    # Where the accounts differ
    var = []
    for p, t, v, extra in secs:
        if t != 'p' or (p and any(SKIP_SEC.search(q) for q in p)): continue
        ss = L.sentences(v)
        for i, s in enumerate(ss):
            if VARP.search(s) and good(s) and len(s) < 420:
                run = ' '.join(x for x in ss[max(0, i - 1):i + 2] if good(x) and len(x) < 420)
                if run and run not in var and not any(run in x or x in run for x in var): var.append(run)
        if len(var) >= 3: break
    if var: out.append(['Where the Accounts Differ', [['p', v] for v in var]])
    for sec in out:
        for b in sec[1]:
            for x in b[1:]:
                if isinstance(x, str): assert not re.search(r'Not (yet )?(verified|established|on record)|undefined|\bNone\b', x), (slug, x)
    return {'title': d['name'], 'src': d.get('url') or 'https://en.wikipedia.org/wiki/' + d['name'].replace(' ', '_'),
            'mod': (d.get('date_modified') or '')[:10], 'desc': L.clean(d.get('description') or ''), 'sec': out}

prof, skip, flags, desc = {}, collections.defaultdict(list), [], {}
for r in REG:
    lk = LINK.get(r[0]) or {}
    t = lk.get('title')
    if not t: skip['no English Wikipedia article found'].append(r[1]); continue
    d = B.get(t)
    if not d: skip['article not fetched'].append(r[1]); continue
    hay = (d.get('description') or '') + ' ' + ' '.join(L.abstract(d))[:1500]
    if not any(re.search(FIT.get(k, '.'), hay, re.I) for k in role_kinds(r)):
        skip['article does not fit the role on the Lab'].append([r[1], t]); continue
    mt = L.maint(d)
    if mt: flags.append([r[1], t, mt])
    if any(re.search(r'pov|neutral|accura|dubious|disput|verif|unreliable|original_research|hoax|fact', k) for k in mt):
        skip['article carries a neutrality, accuracy or sourcing tag'].append([r[1], t]); continue
    P = profile(r[0], r, d)
    if len(P['sec']) < 2: skip['too little usable text'].append(r[1]); continue
    prof[r[0]] = P
    if P['desc'] and not PERS.search(P['desc']): desc[r[0]] = P['desc']
# write shards
shards = collections.defaultdict(dict)
for s, P in prof.items(): shards[shard(s)][s] = P
for f in glob.glob(os.path.join(ROOT, 'people-rich-[0-9][0-9].js')): os.remove(f)
for n, D in shards.items():
    open(os.path.join(ROOT, 'people-rich-%02d.js' % n), 'w', encoding='utf-8').write(
        '/* People rich profiles, shard %02d of %d. GENERATED by scripts/t33p3/prep_people_rich.py from English Wikipedia (CC BY-SA 4.0), read 23 December 2026. */\nwindow.LLL_PEOPLE_RICH=window.LLL_PEOPLE_RICH||{};Object.assign(window.LLL_PEOPLE_RICH,%s);\n' % (n, NSH, json.dumps(D, ensure_ascii=False, separators=(',', ':'))))
open(os.path.join(ROOT, 'people-rich-index.js'), 'w', encoding='utf-8').write(
    '/* Registry slugs that have a rich profile, with the Wikipedia short description shown on their card. GENERATED by scripts/t33p3/prep_people_rich.py; shards = %d (hash in people.js). */\nwindow.LLL_PEOPLE_RICH_N=%d;window.LLL_PEOPLE_RICH_IDX=%s;\n' % (NSH, NSH, json.dumps({s: desc.get(s, '') for s in prof}, ensure_ascii=False, separators=(',', ':'))))
secn = collections.Counter(s[0] for P in prof.values() for s in P['sec'])
rep = {'profiles': len(prof), 'registry': len(REG), 'sections': secn, 'skipped': {k: len(v) for k, v in skip.items()}, 'skipped_detail': skip, 'maintenance_flags': flags,
       'figures': sum(1 for P in prof.values() for s in P['sec'] for b in s[1] if b[0] == 'f')}
json.dump(rep, open(os.path.join(L.HERE, 'reports', 'people-rich-report.json'), 'w'), ensure_ascii=False, indent=1)
print('profiles', len(prof), 'skipped', rep['skipped'], 'figures', rep['figures']); print(dict(secn))
