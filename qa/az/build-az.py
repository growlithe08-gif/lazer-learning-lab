#!/usr/bin/env python3
"""Build the A-Z animal index (T8dl). Run from this folder; writes into the site folder given as argv[1].
Every field carries a source flag:  c = Lab-curated (written from general reference knowledge, not individually cited)
                                    f = taken from the Field Guide Zoo row (its own labels apply)
                                    g = group-level estimate (typical for the animal's group, not a measurement of this species)
                                    n = Not yet sourced
The animal NAMES come from the index at https://a-z-animals.com/animals/ (read 9 December 2026). No A-Z Animals prose or data is copied."""
import sys, os, re, json, hashlib, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import az_rules as R
import az_geo as GEO

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
HERE = os.path.dirname(os.path.abspath(__file__))
NYS = 'Not yet sourced'

names = [l for l in open(os.path.join(HERE, 'names.txt')).read().split('\n') if l]
fg = json.load(open(os.path.join(HERE, 'fg-rows.json')))
world = json.load(open(os.path.join(HERE, 'world.json')))

def norm(s):
    s = re.sub(r'\(.*?\)', '', s).lower()
    s = s.replace('-', ' ').replace("'", '').replace('’', '').replace('é', 'e')
    s = re.sub(r'[^a-z0-9 ]+', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()
def slugify(s):
    s = re.sub(r'\(.*?\)', '', s).lower().replace('é', 'e')
    s = re.sub(r"[’']", '', s)
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')
def h(s): return int(hashlib.md5(s.encode()).hexdigest()[:8], 16)

fgmap = {}
for r in fg:
    fgmap[norm(r[1])] = r
    if r[1].endswith('s'): fgmap.setdefault(norm(r[1][:-1]), r)
IUCN = {'LC': 'Least Concern', 'NT': 'Near Threatened', 'VU': 'Vulnerable', 'EN': 'Endangered', 'CR': 'Critically Endangered', 'EW': 'Extinct in the Wild', 'EX': 'Extinct', 'DD': 'Data Deficient', 'NE': 'Not Evaluated'}
ABBR = {v: k for k, v in IUCN.items()}

# ---------- curated ----------
cur = {}
for ln in open(os.path.join(HERE, 'curated.txt')).read().split('\n'):
    p = ln.split('|')
    if len(p) < 6 or not p[0].strip() or not p[1].strip(): continue
    cur[norm(p[0])] = dict(life=p[1].strip(), wt=p[2].strip(), st=p[3].strip(), aka=[a.strip() for a in p[4].split(',') if a.strip()], dyk=p[5].strip())

# ---------- dog and cat sizes (breed-class estimates) ----------
SZ = [  # regex, label, life lo-hi, weight lo-hi (kg)
 (r'great dane|mastiff|saint bernard|newfoundland|leonberger|wolfhound|neapolitan|great pyrenees|bernese|anatolian|kangal|caucasian|cane corso|dogue|boerboel|black russian|bear dog|komondor|landseer|sarplaninac|akbash|kuvasz|tosa|fila|hovawart|alabai|armenian|tornjak|slovak|estrela|pyrenean|saint|giant|boxweiler|rottweiler|bullmastiff|greater swiss|dogo|bloodhound', 'giant', (7, 10), (35, 90)),
 (r'german shepherd|malinois|tervuren|groenendael|laekenois|belgian shepherd|belgian sheepdog|labrador|golden retriever|retriever|rhodesian|doberman|weimaraner|vizsla|akita|malamute|husky|samoyed|collie|pointer|setter|greyhound|saluki|afghan|borzoi|boxer|dalmatian|airedale|standard poodle|chesapeake|pit bull|staffordshire|american bulldog|coonhound|foxhound|hound|bulldog|beauceron|briard|bouvier|chow|kelpie|australian shepherd|australian cattle|shepherd|chinook|azawakh|catahoula|plott|redbone|bluetick|pharaoh|ridgeback|cur\b|tamaskan|utonagan|dutch shepherd|wolfdog|bergamasco|appenzeller|entlebucher|spitz\b(?<!miniature)|eurasier|keeshond|norwegian elkhound|swedish elkhound|laika|lurcher|bully|american', 'large', (10, 13), (20, 45)),
 (r'springer|cocker spaniel|spaniel|brittany|border collie|shetland|whippet|basenji|beagle|basset|bull terrier|schnauzer|wheaten|kerry|welsh terrier|irish terrier|corgi|schipperke|shiba|finnish|samoyed|cesky|terrier|vallhund|lapphund|puli|pumi|mudi|dutch|kooikerhondje|lagotto|poodle|schapendoes|stabyhoun|dachsbracke|canaan|carolina|feist|jindo|kai|kishu|shikoku|hokkaido|xolo|pinscher|american eskimo|ibizan|podenco|podengo|boston|french bulldog|bulldog|dachshund|miki|treeing|tenterfield|jagdterrier|huntaway|koolie|lancashire|alaskan klee', 'medium', (11, 15), (8, 25)),
 (r'chihuahua|toy|teacup|yorkshire|yorkie|maltese|pomeranian|papillon|pug|shih tzu|lhasa|pekingese|havanese|bichon|coton|affenpinscher|brussels|biewer|silky|chin|cavalier|bolognese|lowchen|volpino|miniature|japanese chin|dorgi|chorkie|morkie|malchi|chi chi|apple head|deer head|smooth fox|cairn|norfolk|norwich|west highland|westie|skye|sealyham|rat terrier|pocket|mal shi|shichi|ori-pei|yoranian', 'small', (12, 16), (1.5, 10)),
]
def dogsize(n):
    low = n.lower()
    for rx, lab, life, w in SZ:
        if re.search(rx, low): return lab, life, w
    return None
def fmtw(lo, hi, unit='kg'):
    f = lambda x: ('%g' % x)
    return f(lo) + '–' + f(hi) + ' ' + unit

# ---------- classification, zone and region logic ----------
FRESH = re.compile(r'catfish|carp|trout|\bbass\b|bass$|perch|pike|cichlid|tetra|guppy|goldfish|koi|salmon|\bgar\b|gar$|sturgeon|paddlefish|bichir|pleco|gourami|danio|barb|loach|crappie|bluegill|sunfish|walleye|muskellunge|muskie|piranha|arapaima|arowana|oscar|discus|betta|killifish|molly|angelfish|bowfin|pickerel|char\b|taimen|kokanee|steelhead|whitefish|shiner|drum|goby|mudskipper|lungfish|eel\b|lamprey|snakehead|flowerhorn|kribs|eartheater|pufferfish|pea puffer|paddle|sculpin|pictus|banjo|knifefish|stingray|polka dot|xingu', re.I)
WETSET = {'frog', 'salam', 'turtle', 'croc', 'waterbird', 'duck', 'seabird', 'mustel', 'seamam'}
ZFIX = {'dog': 13, 'dogx': 13, 'catb': 14, 'pet': 14, 'chick': 15, 'cattle': 15, 'goat': 15, 'sheep': 15, 'horse': 15, 'dino': 16, 'pterosaur': 16, 'prehis': 16, 'prebird': 16, 'prehisl': 16, 'marinerep': 16, 'hominin': 4,
        'beetle': 17, 'moth': 17, 'bee': 17, 'fly': 17, 'orthop': 17, 'spider': 17, 'arach': 17, 'myria': 17, 'insect': 17, 'worm': 17, 'snake': 18, 'venom': 18, 'python': 18, 'lizard': 18, 'caecil': 18,
        'shark': 3, 'eel': 3, 'jelly': 3, 'octo': 3, 'mollusk': 3, 'echino': 3, 'inv': 3, 'whale': 3, 'bat': 8, 'owl': 8, 'penguin': 2, 'other': 7}
def region_zone(cat, cs):
    S = set(cs)
    def cnt(m): return len(S & set(GEO.macro(m)))
    if not S: return 4
    if cnt('POLAR') >= max(2, len(S) * .6) and len(S) <= 8: return 2
    scores = {1: cnt('SSA') + cnt('NAF') * .3, 0: cnt('AMZ') + cnt('CAM') + cnt('SEA') + cnt('MG') * 1.2, 4: cnt('EUW') + cnt('EUN') + cnt('US') + cnt('CA') + cnt('EUE') * .6, 5: cnt('AUS') * 3 + cnt('ME') * .7 + cnt('NAF') * .2, 6: cnt('SAS') * .6 + cnt('CAS') + cnt('EAS') * .4 + cnt('NP') * 2 + cnt('BT') * 2, 9: cnt('MN') * 2 + cnt('KZ') * 2 + cnt('RU') * .8}
    best = max(scores, key=lambda k: scores[k])
    if scores[best] <= 0: return 4
    if cat in ('hoof', 'pachy', 'bigcat', 'canid') and best == 4 and ('US' in S or 'CA' in S) and cnt('EUR') < 2: return 9
    return best

def sciguess(n): return NYS

def countries_for(name, cat, fgrow):
    low = name.lower()
    for rx, m in GEO.G:
        if rx.search(low): return GEO.macro(m), 'g'
    for rx, m in GEO.G2:
        if rx.search(low): return GEO.macro(m), 'g'
    for rx, m in GEO.GX:
        if rx.search(low): return GEO.macro(m), 'g'
    if cat in GEO.DEFWORLD: return None, 'n'
    return None, 'n'

# a handful of high-confidence species ranges, replacing the broad name rules
SPEC = {
 'lion': 'EAF SAF WAF CAF IN', 'tiger': 'IN NP BT BD MM TH LA VN KH MY ID RU CN', 'leopard': 'SSA IN NP BT LK CN MM TH MY ID RU IR', 'cheetah': 'EAF SAF NA BW ZW IR', 'jaguar': 'MX GT BZ HN NI CR PA CO VE BR PE BO PY AR GY SR EC',
 'african elephant': 'EAF SAF WAF CAF', 'african bush elephant': 'EAF SAF', 'african forest elephant': 'CM GA CG CD CF GQ CI GH LR', 'asian elephant': 'IN LK NP BD BT MM TH LA KH VN MY ID CN', 'indian elephant': 'IN NP BT BD', 'hippopotamus': 'SSA', 'giraffe': 'EAF SAF NE TD CF',
 'black rhinoceros': 'KE TZ NA ZA ZW MZ AO SZ', 'white rhinoceros': 'ZA NA BW ZW KE UG', 'indian rhinoceros': 'IN NP', 'javan rhinoceros': 'ID', 'sumatran rhinoceros': 'ID MY',
 'giant panda bear': 'CN', 'polar bear': 'US CA RU NO GL', 'grizzly bear': 'US CA', 'brown bear': 'US CA RU NO SE FI RO PL ES IT JP CN', 'kodiak bear': 'US', 'sun bear': 'TH VN LA KH MM MY ID IN BD', 'spectacled bear': 'VE CO EC PE BO',
 'gorilla': 'CM GA CG CD CF GQ RW UG NG', 'mountain gorilla': 'RW UG CD', 'chimpanzee': 'SN GN SL LR CI GH NG CM CF CD UG TZ RW BI', 'bonobo': 'CD', 'bornean orangutan': 'ID MY', 'sumatran orangutan': 'ID', 'orangutan': 'ID MY',
 'komodo dragon': 'ID', 'king cobra': 'IN NP BD MM TH VN LA KH MY ID PH CN', 'black mamba': 'KE TZ UG ZA ZW ZM MZ BW NA AO ET SO', 'green anaconda': 'BR CO VE EC PE BO GY SR', 'burmese python': 'IN MM TH VN LA KH CN MY', 'reticulated python': 'IN BD MM TH VN LA KH MY ID PH SG',
 'nile crocodile': 'EG SD SS ET KE UG TZ ZM ZW MZ ZA BW NA AO CD CM CG GA', 'american alligator': 'US', 'chinese alligator': 'CN', 'gharial': 'IN NP', 'galapagos tortoise': 'EC', 'aldabra giant tortoise': 'SC', 'emperor penguin': 'AQ', 'king penguin': 'AR CL FK ZA AQ', 'african penguin': 'ZA NA',
 'bald eagle': 'US CA', 'harpy eagle': 'MX BZ GT HN NI CR PA CO VE EC PE BO BR GY SR AR', 'california condor': 'US MX', 'kakapo': 'NZ', 'kiwi': 'NZ', 'emu': 'AU', 'ostrich': 'EAF SAF NAF SAHEL', 'kangaroo': 'AU', 'koala': 'AU', 'platypus': 'AU', 'tasmanian devil': 'AU', 'wombat': 'AU',
 'okapi': 'CD', 'naked mole rat': 'KE ET SO', 'capybara': 'BR AR CO VE PE BO PY UY GY SR EC PA', 'sloth': 'CR PA CO VE EC PE BR BO', 'giant panda': 'CN', 'red panda': 'CN NP IN BT MM', 'snow leopard': 'CN NP IN BT MN KZ KG TJ PK AF RU UZ',
 'narwhal': 'CA GL NO RU', 'walrus': 'US CA RU NO GL', 'blue whale': 'WORLD', 'humpback whale': 'WORLD', 'great white shark': 'WORLD', 'whale shark': 'WORLD', 'hammerhead shark': 'WORLD',
 'axolotl': 'MX', 'glass frog': 'MX GT BZ SV HN NI CR PA CO VE EC PE BO BR GY SR GF TT', 'red-eyed tree frog': 'MX GT BZ HN NI CR PA CO', 'poison dart frog': 'CR PA CO EC PE BR SR GY VE BO', 'goliath frog': 'CM GQ',
 'meerkat': 'ZA BW NA AO', 'hyena': 'SSA', 'african wild dog': 'SAF EAF', 'fennec fox': 'MA DZ TN LY EG NE ML', 'arctic fox': 'US CA RU NO SE FI IS GL', 'red fox': 'US CA GB FR DE ES IT RU CN JP', 'wolf': 'US CA RU CN MN IN IT ES PL RO', 'maned wolf': 'BR AR PY BO PE',
 'peacock': 'IN LK NP', 'toucan': 'MX CAM AMZ', 'flamingo': 'WORLD', 'puffin': 'IS NO GB IE CA US RU', 'pelican': 'WORLD', 'swan': 'EUR RU CN JP US CA',
 'camel': 'ME NAF SAHEL', 'bactrian camel': 'CN MN KZ', 'yak': 'CN NP BT IN MN', 'reindeer': 'NO SE FI RU CA US', 'caribou': 'CA US', 'moose': 'US CA NO SE FI RU', 'bison': 'US CA PL BY', 'zebra': 'EAF SAF', 'wildebeest': 'KE TZ ZA BW NA', 'llama': 'PE BO CL AR EC', 'alpaca': 'PE BO CL', 'tuatara': 'NZ',
 'dodo': 'MU', 'tasmanian tiger': 'AU', 'woolly mammoth': 'RU US CA', 'tyrannosaurus rex': 'US CA',
}

def pick(lst, key): return lst[h(key) % len(lst)]

records = []; used = {}
stats = collections.Counter()
for nm in names:
    base = re.sub(r'\s*\(.*?\)\s*', ' ', nm).strip(); base = re.sub(r'\s+', ' ', base)
    paren = re.findall(r'\((.*?)\)', nm)
    cat = R.classify(nm) or 'other'
    C = R.C[cat]
    key = norm(nm)
    row = fgmap.get(key)
    c = cur.get(key)
    slug = slugify(nm)
    if slug in used: slug = slug + '-' + str(used[slug] + 1); used[slug] = 1
    used[slug] = used.get(slug, 0) + 1
    r = dict(s=slug, n=base, k=cat)
    aka = []
    for p in paren:
        for a in re.split(r',|/| or ', p):
            a = a.strip()
            if a and a.lower() not in base.lower() and not re.search(r'mix|×|x ', a): aka.append(a)
    if c: aka = [a for a in c['aka'] if a] + [a for a in aka if a not in c['aka']]
    r['a'] = aka[:8]
    r['t'] = C['taxon']; r['h'] = C['hab']; r['lb'] = C['label']
    src = {}
    # diet
    diet, dsrc = C['diet'], 'g'
    if row and row[7] and row[7] != NYS: diet, dsrc = row[7], 'f'
    if diet == NYS: dsrc = 'n'
    r['d'] = diet; src['d'] = dsrc
    r['ac'] = C['act'] if C['act'] != NYS else NYS; src['ac'] = 'g' if C['act'] != NYS else 'n'
    # lifespan and weight
    life = wt = None; ls = ws = 'n'
    if c and c['life'] != NYS: life, ls = c['life'], 'c'
    if c and c['wt'] != NYS: wt, ws = c['wt'], 'c'
    if cat in ('dog',):
        sz = dogsize(nm)
        if sz and not life: life, ls = '%d–%d years (typical for %s breeds)' % (sz[1][0], sz[1][1], sz[0]), 'g'
        if sz and not wt: wt, ws = fmtw(*sz[2]) + ' (typical for %s breeds)' % sz[0], 'g'
        if not sz and not life: life, ls = '10–13 years (typical for dogs)', 'g'
    elif cat == 'dogx':
        sz = dogsize(nm)
        if sz: life, ls = '%d–%d years (typical for %s dogs)' % (sz[1][0], sz[1][1], sz[0]), 'g'; wt, ws = fmtw(*sz[2]) + ' (rough, depends on the parent breeds)', 'g'
        else: life, ls = '10–15 years (typical for dogs)', 'g'
    if not life and C['life']:
        lo, hi, note = C['life']; life, ls = '%g–%g years (%s)' % (lo, hi, note), 'g'
    if not wt and C['wt']:
        lo, hi, u = C['wt']; wt, ws = fmtw(lo, hi, u) + ' (range for the group)', 'g'
    if cat in ('dino', 'pterosaur', 'marinerep', 'prehis', 'prehisl', 'prebird'):
        life = life or NYS; wt = wt or NYS
        if ls == 'g': ls = 'n'
    r['l'] = life or NYS; src['l'] = ls if life else 'n'
    r['w'] = wt or NYS; src['w'] = ws if wt else 'n'
    # status
    st, ss = None, 'n'
    if c and c['st'] != NYS: st, ss = c['st'], 'c'
    elif row and row[6]: st, ss = IUCN.get(row[6], NYS), 'f'
    elif cat in ('dog', 'dogx', 'catb', 'chick', 'cattle', 'goat', 'sheep', 'horse', 'pet') and not re.search(r'wolf|ferret|wild|dingo|dhole|kiang|onager', nm.lower()): st, ss = 'Domesticated (not assessed)', 'g'
    elif cat in ('dino', 'pterosaur', 'marinerep', 'prehis', 'prehisl', 'prebird'):
        st, ss = ('Extinct' if cat != 'prehis' or not re.search(r'giant armadillo', nm.lower()) else NYS), 'g'
    if not st: st = NYS
    r['st'] = st; src['st'] = ss
    # did you know
    if c and c['dyk']: r['y'] = c['dyk']; src['y'] = 'c'
    else: r['y'] = pick(C['dyk'], nm); src['y'] = 'g' if C['dyk'][0] != NYS else 'n'
    # countries
    cs = None; cssrc = 'n'
    k2 = norm(nm)
    if k2 in SPEC:
        v = SPEC[k2]; cs = GEO.macro(v); cssrc = 'c'
    else:
        cs, cssrc = countries_for(nm, cat, row)
    if cat in ('dino', 'pterosaur', 'marinerep', 'prehis', 'prehisl', 'prebird') and cssrc != 'c': cs, cssrc = None, 'n'
    if cat in ('dogx', 'hominin') and cssrc != 'c': cs, cssrc = None, 'n'
    if cs is not None:
        cs = [x for x in cs if x in world]
        if not cs: cs, cssrc = None, 'n'
    r['c'] = cs; src['c'] = cssrc if cs else 'n'
    # scientific name
    r['sc'] = row[2] if row and row[2] else NYS; src['sc'] = 'f' if row and row[2] else 'n'
    # T8dm fills: rule-based by category, then explicit fill files (Lab-curated, not individually cited)
    FILL = globals().get('FILL_MAP')
    if FILL is None:
        FILL = {}
        import glob as _g
        for _f in sorted(_g.glob(os.path.join(HERE, 'fill', '*.tsv'))):
            for _ln in open(_f).read().split('\n'):
                _p = _ln.split('|')
                if len(_p) >= 2 and _p[0].strip():
                    _k = norm(_p[0]); _o = FILL.get(_k, ('', ''))
                    FILL[_k] = (_p[1].strip() or _o[0], (_p[2].strip() if len(_p) > 2 else '') or _o[1])
        globals()['FILL_MAP'] = FILL
    CATSC = {'dog': 'Canis lupus familiaris', 'dogx': 'Canis lupus familiaris', 'catb': 'Felis catus', 'chick': 'Gallus gallus domesticus', 'goat': 'Capra hircus', 'cattle': 'Bos taurus', 'sheep': 'Ovis aries', 'horse': 'Equus ferus caballus'}
    fl = FILL.get(norm(nm))
    if r['sc'] == NYS:
        if fl and fl[0]: r['sc'] = fl[0]; src['sc'] = 'c'
        elif cat in CATSC: r['sc'] = CATSC[cat]; src['sc'] = 'c'
    if r['st'] == NYS and fl and fl[1]:
        v = fl[1]
        r['st'] = 'Domesticated (not assessed)' if v == 'DOM' else ('Varies by species' if v == 'VAR' else IUCN.get(v, NYS))
        if r['st'] != NYS: src['st'] = 'c'
    FX = globals().get('FX_MAP')
    if FX is None:
        FX = {}
        import glob as _g2
        for _f in sorted(_g2.glob(os.path.join(HERE, 'fillx', '*.tsv'))):
            for _ln in open(_f).read().split('\n'):
                _p = _ln.split('|')
                if len(_p) >= 5 and _p[0].strip(): FX[norm(_p[0])] = ([x.strip() for x in _p[1:6]] + [''] * 5)[:5]
        globals()['FX_MAP'] = FX
    fx = FX.get(norm(nm))
    if fx:
        if fx[0] and r['d'] == NYS: r['d'] = fx[0]; src['d'] = 'c'
        if fx[1] and r['w'] == NYS: r['w'] = fx[1]; src['w'] = 'c'
        if fx[2] and r['l'] == NYS: r['l'] = fx[2]; src['l'] = 'c'
        if fx[4] and r['ac'] == NYS: r['ac'] = fx[4]; src['ac'] = 'c'
        if fx[3] and not r['c']:
            _cl = [x for x in fx[3].split() if x in world]
            if _cl: r['c'] = _cl; src['c'] = 'c'
    if cat in ('dino', 'pterosaur', 'marinerep', 'prehis', 'prehisl', 'prebird', 'hominin'):
        if r['ac'] == NYS: r['ac'] = 'Not known for extinct animals'; src['ac'] = 'c'
        if r['l'] == NYS: r['l'] = 'Not known for extinct animals'; src['l'] = 'c'
    GW = {'dog': 'Varies by breed (dogs range from about 2 kg to over 70 kg)', 'dogx': 'Varies with the parent breeds (dogs range from about 2 kg to over 70 kg)', 'jelly': 'Under 1 kg for most; a few giants exceed 100 kg', 'worm': 'Under 0.1 kg for most; a few giants exceed 1 kg', 'myria': 'Under 0.1 kg for most', 'echino': 'About 0.01–5 kg for most', 'caecil': 'About 0.01–1 kg'}
    if r['w'] == NYS and cat in GW: r['w'] = GW[cat]; src['w'] = 'g'
    r['fg'] = row[0] if row else ''
    # enclosure zone and archetype
    if row: zone = row[3]; arch = row[4]
    else:
        arch = C['arch']; zone = ZFIX.get(cat)
        if cat in ('fish',): zone = 19 if FRESH.search(nm) else 3
        if zone is None: zone = 7 if cat in WETSET else region_zone(cat, cs or [])
        if cat in ('waterbird', 'duck', 'seabird'): zone = 7
        if cat == 'primate' and zone in (1, 4, 9, 5): pass
        if cat in ('turtle',): zone = 5 if re.search(r'tortoise', nm.lower()) else 7
        if cat == 'whale' or cat == 'seamam': zone = 3 if cat == 'whale' else 2
        if cat in ('othermam', 'xenarth', 'marsup', 'insectm', 'rodent', 'rabbit', 'mustel', 'smallcat', 'canid', 'bigcat', 'bear', 'hoof', 'pachy', 'primate', 'bat'):
            if cat == 'xenarth': zone = 0
            if cat == 'marsup': zone = 5
            if cat == 'bat': zone = 8
            if cat == 'primate' and zone not in (0, 1, 6): zone = 0
            if cat in ('othermam', 'insectm') and not cs: zone = 1
    r['z'] = zone; r['ar'] = arch
    # swimming / flying flags for the zoo
    r['sw'] = 1 if (cat in ('fish', 'shark', 'eel', 'jelly', 'octo', 'whale', 'marinerep', 'seamam' if False else 'whale') or (cat in ('mollusk', 'echino', 'inv') and re.search(r'shark|ray|squid|octopus|fish|jelly|crab|shrimp|lobster|clam|oyster|urchin|starfish|snail|slug|prawn|krill|barnacle|nautilus|anemone|coral|sponge', nm.lower()) and zone == 3)) else 0
    r['src'] = src
    records.append(r)
    stats[cat] += 1

# ---------- reports ----------
nc = sum(1 for r in records if r['c']); print('records', len(records), 'with countries', nc)
print('fg matched', sum(1 for r in records if r['fg']), 'of', len(fg))
sc = collections.Counter()
for r in records:
    for k, v in r['src'].items(): sc[k + ':' + v] += 1
zc = collections.Counter(r['z'] for r in records); print('zones', dict(sorted(zc.items())))
print('field sources (field+flag):', dict(sorted(sc.items())))

# ---------- emit ----------
AB = {'Least Concern': 'LC', 'Near Threatened': 'NT', 'Vulnerable': 'VU', 'Endangered': 'EN', 'Critically Endangered': 'CR', 'Extinct': 'EX', 'Extinct in the Wild': 'EW', 'Data Deficient': 'DD'}
os.makedirs(OUT, exist_ok=True)
byl = collections.defaultdict(list)
for r in records: byl[r['n'][0].lower()].append(r)
for L, lst in byl.items():
    lst.sort(key=lambda r: r['n'].lower())
    open(os.path.join(OUT, 'az-data-%s.js' % L), 'w').write('/* GENERATED by qa/build-az.py (T8dl). Animal NAMES follow the index at a-z-animals.com (read 9 December 2026); all text is the Lab\'s own. Field sources: c = Lab-curated from general reference knowledge (not individually cited), f = from the Field Guide Zoo, g = group-level estimate, n = Not yet sourced. */\n(window.LLL_AZ_D=window.LLL_AZ_D||{})[%s]=%s;\n' % (json.dumps(L), json.dumps(lst, ensure_ascii=False, separators=(',', ':'))))
# slim index for the zoo and search: [slug, name, cat, archetype, zone, status abbr, swim, fgslug]
idx = []
for r in sorted(records, key=lambda r: r['n'].lower()):
    idx.append([r['s'], r['n'], r['k'], r['ar'], r['z'], AB.get(r['st'], ''), r['sw'], r['fg'], r['a'][0] if r['a'] else ''])
cats = {k: dict(l=v['label'], d=v['diet']) for k, v in R.C.items()}
open(os.path.join(OUT, 'az-index.js'), 'w').write('/* GENERATED by qa/build-az.py (T8dl): the A-Z animal index. Row: [slug, name, category, zoo archetype, zoo zone, IUCN abbreviation, swims (1/0), Field Guide slug, first alternative name]. */\nwindow.LLL_AZ={count:%d,cats:%s,rows:%s};\n' % (len(idx), json.dumps(cats, ensure_ascii=False, separators=(',', ':')), json.dumps(idx, ensure_ascii=False, separators=(',', ':'))))
# world map
wm = {k: dict(n=v['n'], p=v['p'], x=v['x'], y=v['y'], a=v['a']) for k, v in world.items()}
open(os.path.join(OUT, 'world-map-data.js'), 'w').write('/* GENERATED by qa/build-az.py. Country outlines from Natural Earth 1:50m (public domain), simplified and projected to a 1000x500 equirectangular canvas. */\nwindow.LLL_WORLD={w:1000,h:500,c:%s};\n' % json.dumps(wm, ensure_ascii=False, separators=(',', ':')))
print('written', len(idx), 'index rows;', len(byl), 'letter files')
