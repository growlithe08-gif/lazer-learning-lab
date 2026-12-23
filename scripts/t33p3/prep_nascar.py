"""NASCAR championship room data, read 23 December 2026 from English Wikipedia (CC BY-SA 4.0) through Firecrawl's
Wikimedia Enterprise provider. Raw articles: scripts/t33p3/nascar/raw/*.json.gz.

Writes two files:
  nascar-data.js     window.LLL_NASCAR       small: eras, names, formats, rules, car generations, tracks, sources
  nascar-ledgers.js  window.LLL_NASCAR_LEDGERS lazy-loaded: season champions of the three national series and the
                     winners of the Daytona 500, Coca-Cola 600, Southern 500 and Brickyard 400.
Every value is copied from a fetched table or sentence; values the parser mangled (race times read as dates) are
left out, never guessed. Totals are cross-checked against the articles' own summary tables (asserts)."""
import gzip, glob, json, os, re, sys
from collections import Counter
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(H, '..', '..'))
sys.path.insert(0, os.path.join(H, '..', 't30')); sys.path.insert(0, H)
from room_page import write_data
from richlib import clean

R = {r['name']: r for f in sorted(glob.glob(os.path.join(H, 'nascar', 'raw', '*.json.gz'))) for r in json.load(gzip.open(f, 'rt'))}

def walk(parts, path=()):
    for s in parts:
        if s.get('type') == 'section': yield from walk(s.get('has_parts', []), path + (s.get('name'),))
        elif s.get('type') == 'paragraph': yield path, clean(s.get('value', ''))
        elif s.get('type') == 'list':
            for i in s.get('has_parts', []): yield path, clean(i.get('value', ''))
def paras(art, sec):
    return [t for p, t in walk(R[art]['sections']) if p and p[-1] == sec and t]
def pick(art, phrase):
    hit = [t for p, t in walk(R[art]['sections']) for t in [t] if phrase in t]
    assert hit, (art, phrase)
    s = re.split(r'(?<=[.!?])\s+(?=[A-Z"])', hit[0])
    s = [x for x in s if phrase in x] or [hit[0]]
    return s[0]
def table(art, suffix):
    t = [t for t in R[art]['tables'] if t['identifier'].endswith(suffix)]
    assert len(t) == 1, (art, suffix, [x['identifier'] for x in R[art]['tables']])
    t = t[0]; hdr = [h.get('value') or '' for h in t['headers'][0]]
    return hdr, [[(c.get('value') or '').replace('\xa0', ' ').strip() for c in row] for row in t['rows']]
def src(art):
    r = R[art]; return {'t': r['name'], 'url': r['url'], 'rev': r['version']['identifier'], 'mod': r['date_modified'][:10]}

CNT = re.compile(r'\s*\((\d+)\)\s*$')
def strip_count(v):
    v = re.sub(r'\s*\(\d+\)', '', v or '').strip()
    return re.sub(r'[*^†‡#]+$', '', v).strip()
def num(v):
    v = (v or '').replace(',', '').strip()
    try: return float(v) if '.' in v else int(v)
    except ValueError: return None

# ---------- season champions: one ledger per national series ----------
def champions(art, cols):
    hdr, rows = table(art, 'by_season_table1')
    ix = {k: hdr.index(h) for k, h in cols.items()}
    out, fmt = [], 'Full-season points format'   # no divider row before the first play-off era: the Cup until 2004, the other two until 2016
    for r in rows:
        if len(set(r[:len(hdr) - 1])) == 1: fmt = r[0]; continue      # a divider row names the format that follows
        y = num(r[ix['y']])
        if not isinstance(y, int): continue
        e = {'y': y, 'd': strip_count(r[ix['d']]), 'own': strip_count(r[ix['own']]), 'no': ' / '.join(', '.join(x.split()) for x in r[ix['no']].split(' / ')), 'mk': strip_count(r[ix['mk']]),
             'st': num(r[ix['st']]), 'w': num(r[ix['w']]), 't10': num(r[ix['t10']]), 'p': num(r[ix['p']]), 'pts': r[ix['pts']], 'gap': r[ix['gap']], 'fmt': fmt}
        if 'team' in ix and r[ix['team']]: e['team'] = strip_count(r[ix['team']])
        e = {k: v for k, v in e.items() if v not in ('', None)}
        if out and out[-1]['y'] == y:                   # one season, several owners: the table repeats the season row per owner
            prev = out[-1]
            for k in ('own', 'team', 'no', 'mk'):
                if e.get(k) and e[k] not in prev.get(k, '').split(' / '): prev[k] = (prev[k] + ' / ' + e[k]) if prev.get(k) else e[k]
            continue
        out.append(e)
    return out

def split_owners(L):
    solo = {re.sub(r'\s*\(.*\)$', '', o) for e in L for o in e.get('own', '').split(' / ')}
    for e in L:
        o = e.get('own', '')
        o = re.sub(r'\bJr\. (?=[A-Z])', 'Jr. / ', o)
        for k in sorted(solo, key=len, reverse=True):
            if ' ' in k and (' ' + k) in o and not o.startswith(k) and ' / ' + k not in o:
                o = o.replace(' ' + k, ' / ' + k, 1)
        if o: e['own'] = o

cup = champions('List of NASCAR Cup Series champions', dict(y='Year', d='Driver', own='Owner(s)/Teams', no='No.(s)', mk='Man.(s)', st='St', p='P', w='Ws', t10='TT', pts='Pts', gap='Gap'))
oreilly = champions("List of NASCAR O'Reilly Auto Parts Series champions", dict(y='Year', d='Driver', own='Owner', team='Team', no='No', mk='Make', st='St', w='Ws', t10='TT', p='P', pts='Pts', gap='Gap'))
truck = champions('List of NASCAR Truck Series champions', dict(y='Season', d='Driver', own='Owner', no='No.', mk='Manufacturer', st='St', w='Ws', t10='TT', p='P', pts='Pts', gap='Gap'))
for L in (cup, oreilly, truck): split_owners(L)
for name, L, a, b in (('cup', cup, 1949, 2026), ('oreilly', oreilly, 1982, 2026), ('truck', truck, 1995, 2026)):
    ys = [e['y'] for e in L]; assert ys == list(range(a, b + 1)), (name, ys[:3], ys[-3:], len(ys))

def by_driver_check(art, suffix, L):
    key = lambda n: re.sub(r',? Jr\.?$', '', n).strip()   # the summary tables sometimes drop the "Jr." suffix
    _, rows = table(art, suffix); got = Counter(key(e['d']) for e in L)
    for r in rows:
        d = key(re.sub(r'[*^†‡]+$', '', r[0]).strip())
        assert got[d] == int(r[1]), (art, d, got[d], r[1])
by_driver_check('List of NASCAR Cup Series champions', 'by_drivers_table2', cup)
by_driver_check("List of NASCAR O'Reilly Auto Parts Series champions", 'by_driver_table1', oreilly)
by_driver_check('List of NASCAR Truck Series champions', 'by_driver_table1', truck)

# ---------- crown-jewel race winners ----------
TIME = re.compile(r'^\d{1,2}:\d{2}:\d{2}$')
def winners(art, suffix, nominal):
    hdr, rows = table(art, suffix)
    sub = [h.get('value') or '' for h in [t for t in R[art]['tables'] if t['identifier'].endswith(suffix)][0]['headers'][-1]]
    hd = sub if 'Laps' in sub else hdr
    g = lambda r, *names: next((r[hd.index(n)] for n in names if n in hd), '')
    out, dropped = [], 0
    fixed = [0]
    for r in rows:
        y = num(r[0].rstrip('*'))
        if not isinstance(y, int) or not g(r, 'Driver'): continue
        laps = g(r, 'Laps'); miles = g(r, 'Miles (Km)', 'Miles (kilometers)', 'Miles (km)')
        mi = num(miles.split('(')[0]) if miles else None
        t = g(r, 'Race time', 'Race Time')
        avg = re.match(r'[\d.]+', g(r, 'Average speed (mph)', 'Average speed', 'Average Speed (mph)') or '')
        mph = float(avg.group(0)) if avg else None
        # The table parser turns some h:mm:ss cells into dates (3:23:56 -> 2056-03-23). Undo that only when the
        # result agrees with distance / average speed to within 0.3 %; otherwise the time is left out.
        dm = re.match(r'^20(\d\d)-(\d\d)-(\d\d)$', t or '')
        if dm: t = '%d:%s:%s' % (int(dm.group(2)), dm.group(3), dm.group(1)); fixed[0] += 1
        if t and TIME.match(t) and dm:
            h, m_, s_ = map(int, t.split(':')); secs = h*3600 + m_*60 + s_
            if not (mi and mph and abs(secs - mi/mph*3600) <= .003*secs): t = ''
        if t and not TIME.match(t): t = ''
        if not t and g(r, 'Race time', 'Race Time'): dropped += 1
        e = {'y': y, 'date': g(r, 'Date').replace('*', '').strip(), 'no': g(r, 'No.'), 'd': g(r, 'Driver').rstrip('*').strip(), 'team': g(r, 'Team'), 'mk': g(r, 'Manufacturer'),
             'laps': num(laps.replace('*', '')), 'mi': mi, 'time': t, 'mph': mph}
        if mi and abs(mi - nominal) > .5: e['dist'] = 'shorter' if mi < nominal else 'longer'
        out.append({k: v for k, v in e.items() if v not in ('', None)})
    return out, (dropped, fixed[0])
races = {}
for key, art, suffix, nominal in (('daytona', 'Daytona 500', 'list_of_daytona_500_winners_table1', 500), ('c600', 'Coca-Cola 600', 'past_winners_table1', 600),
                                   ('s500', 'Southern 500', 'past_winners_table1', 501.322), ('b400', 'Brickyard 400', 'race_winners_table1', 400)):
    L, dropped = winners(art, suffix, nominal)
    races[key] = {'rows': L, 'dropped_times': dropped}
# Southern 500 distance: 500 miles until 1966, then 501.322 miles (367 laps); judge each row against its own era
for e in races['s500']['rows']:
    e.pop('dist', None)
    if e.get('mi') and e['mi'] not in (500, 501.322, 501.3): e['dist'] = 'shorter' if e['mi'] < 500 else 'longer'
# multiple-winner tables in each article must agree with the rows we kept
for key, art in (('daytona', 'Daytona 500'), ('c600', 'Coca-Cola 600'), ('s500', 'Southern 500'), ('b400', 'Brickyard 400')):
    t = [x for x in R[art]['tables'] if x['identifier'].endswith('multiple_winners_drivers_table1')][0]
    got = Counter(e['d'] for e in races[key]['rows'])
    for row in t['rows']:
        v = [(c.get('value') or '').strip() for c in row]
        if v[0].isdigit(): assert got[v[1]] == int(v[0]), (art, v, got[v[1]])

# ---------- tracks on the national-series calendar ----------
hdr, rows = table('List of NASCAR tracks', 'track_table_table1')
tracks = []
for r in rows:
    m = re.match(r'([\d.]+)-mile \(([\d.]+)\s*km\)\s*(.*)', r[1])
    shape = m.group(3) if m else r[1]
    kind = 'street' if re.search(r'street|airfield', shape) else 'road' if 'road course' in shape else 'oval'
    tracks.append({'n': r[0], 'mi': float(m.group(1)), 'km': float(m.group(2)), 'shape': shape, 'kind': kind, 'bank': r[2], 'loc': r[3], 'own': r[5],
                   'seats': r[6], 'cup': r[7] not in ('None', ''), 'oreilly': r[8] not in ('None', ''), 'truck': r[9] not in ('None', '')})
assert len(tracks) == 32 and len({t['n'] for t in tracks}) == 32

# ---------- names, formats, rules, cars (sentences quoted from the articles) ----------
CS = 'NASCAR Cup Series'
names = {
  'cup': [('1949', 'Strictly Stock Division'), ('1950–1970', 'Grand National Division'), ('1971–2003', 'NASCAR Winston Cup Series'), ('2004–2007', 'NASCAR Nextel Cup Series'),
          ('2008–2016', 'NASCAR Sprint Cup Series'), ('2017–2019', 'Monster Energy NASCAR Cup Series'), ('2020–present', 'NASCAR Cup Series')],
  'oreilly': [('1982–1983', 'Budweiser Late Model Sportsman Series'), ('1984–2002', 'NASCAR Busch Grand National Series'), ('2003–2007', 'NASCAR Busch Series'),
              ('2008–2014', 'NASCAR Nationwide Series'), ('2015–2025', 'NASCAR Xfinity Series'), ('2026–', "NASCAR O'Reilly Auto Parts Series")],
  'truck': [('1995', 'NASCAR SuperTruck Series'), ('1996–2008', 'NASCAR Craftsman Truck Series'), ('2009–2018', 'NASCAR Camping World Truck Series'), ('2019', 'NASCAR Gander Outdoors Truck Series'),
            ('2020', 'NASCAR Gander RV & Outdoors Truck Series'), ('2021–2022', 'NASCAR Camping World Truck Series'), ('2023–2026', 'NASCAR Craftsman Truck Series'), ('2027–', 'NASCAR FedEx Freight Truck Series')],
}
names_src = {
  'cup': [pick(CS, 'The series began in 1949 as the Strictly Stock Division'), pick(CS, 'Beginning with the 2020 season NASCAR')],
  'oreilly': [pick("NASCAR O'Reilly Auto Parts Series", 'The series was previously called'), pick("NASCAR O'Reilly Auto Parts Series", 'O\'Reilly Auto Parts assumed title sponsorship in 2026')],
  'truck': [pick('NASCAR Truck Series', 'the series was renamed to the Craftsman Truck Series in 1996'), pick('NASCAR Truck Series', 'Camping World signed a seven-year contract'),
            pick('NASCAR Truck Series', 'renaming it the Gander Outdoors Truck Series'), pick('NASCAR Truck Series', 'slightly renamed to the Gander RV'),
            pick('NASCAR Truck Series', 'return to being known as the Craftsman Truck Series beginning in 2023'), pick('NASCAR Truck Series', 'FedEx Freight would become the new series sponsor'),
            pick('2026 NASCAR Craftsman Truck Series', 'final season with Craftsman')],
}
# the SuperTruck name for 1995 must be stated in the article, else drop that row
st = [t for p, t in walk(R['NASCAR Truck Series']['sections']) if 'SuperTruck Series' in t]
if not st: names['truck'] = names['truck'][1:]; names['truck'][0] = ('1995–2008', 'NASCAR Craftsman Truck Series')
else: names_src['truck'].insert(0, pick('NASCAR Truck Series', 'SuperTruck Series'))

CH = 'The Chase (NASCAR)'
formats = [
  {'k': 'Full-season points', 'yrs': '1949–2003', 'txt': [pick(CS, 'In August 1974, France Jr.'), pick(CS, 'This system remained unchanged from 1975')]},
  {'k': 'The Chase for the Cup', 'yrs': '2004–2013', 'txt': [pick(CS, 'the ten highest-scoring drivers and teams'), pick(CS, 'This number was increased to 12 teams in 2007'), pick(CS, 'From 2011 to 2013, the ten drivers')]},
  {'k': 'Elimination Chase, then the Playoffs', 'yrs': '2014–2025', 'txt': [pick(CH, 'Under the new system, the chase field was expanded to 16 drivers'), pick(CH, 'This new playoff system instituted three "cuts"'), pick(CH, 'In each cut the bottom four drivers are eliminated'),
          pick(CH, 'The round names were removed starting in 2016'), pick(CH, 'The previous championship format, renamed NASCAR Playoffs')]},
  {'k': 'The Chase returns', 'yrs': '2026', 'txt': [pick(CH, 'The points system was reformatted and was once again rebranded'), pick(CH, '16 drivers will still qualify for the Chase'), pick(CH, 'All drivers have their points reset to a minimum of 2,000 points')]},
]
_, seed = table(CH, '2026_table1'); formats[3]['seed'] = [[int(a), int(b)] for a, b in seed]
lower = [pick(CH, 'On January 19, 2016, NASCAR announced the introduction of a playoff format'), pick(CH, 'it was announced that the now-O\'Reilly Auto Parts Series and Craftsman Truck Series would also receive Chases')]
RR = 'NASCAR rules and regulations'
rules = [
  {'k': 'Stage racing', 'since': '2017', 'txt': [pick(CS, 'In 2017, stage racing was introduced'), pick(CS, 'A stage consists of normal green flag racing'), pick(CS, 'The top-10 finishers in each of the first two stages')]},
  {'k': 'NASCAR Overtime', 'txt': [pick(RR, 'the race will be extended per NASCAR Overtime'), pick(RR, 'Once the track is clear, the field will be given the green flag with two laps remaining')]},
  {'k': 'Free pass (the beneficiary)', 'txt': [pick(RR, 'the beneficiary (first car one lap down at the moment of caution)'), pick(RR, 'the beneficiary will be sent around the pace car to earn their lap back')]},
  {'k': 'Wave-around', 'txt': [pick(RR, 'any car that is ahead of the leader of the race will be waved around'), pick(RR, 'The restart order is always this')]},
  {'k': 'The choose rule', 'txt': [pick(RR, 'the "choose cone" procedure'), pick(RR, 'the "choose rule" for restarts is used for all races')]},
  {'k': 'Caution: the field freezes', 'txt': [pick(RR, 'the field is frozen immediately at the moment of caution'), pick(RR, 'When the caution comes out, the pit lane is immediately closed')]},
]
gen = lambda s: paras(CS, s)
gens = [
  {'n': 'Generation 1', 'yrs': '1948–1964', 'txt': gen('Generation 1 (1948–1964)')[:1]},
  {'n': 'Generation 2', 'yrs': '1965–1980', 'txt': gen('Generation 2 (1965–1980)')[:1]},
  {'n': 'Generation 3', 'yrs': '1981–1991', 'txt': gen('Generation 3 (1981–1991)')[:1]},
  {'n': 'Generation 4', 'yrs': '1992–2007', 'txt': gen('Generation 4 (1992–2007)')[:2]},
  {'n': 'Car of Tomorrow (Generation 5)', 'yrs': '2007–2012', 'txt': gen('Car of Tomorrow (2007–2012)')[:2]},
  {'n': 'Generation 6', 'yrs': '2013–2021', 'txt': gen('Generation 6 (2013–2021)')[:1] + gen('Generation 6 (2013–2021)')[2:3]},
  {'n': 'Next Gen (Generation 7)', 'yrs': '2022–present', 'txt': gen('Next Gen (2022–present)')[:1]},
]
for g in gens: assert g['txt'], g['n']
assert any(p and p[-1] == 'First generation body (Generation 5)' for p, _ in walk(R['Car of Tomorrow']['sections']))
arche = [
  {'k': 'Superspeedways (drafting tracks)', 'txt': [pick(CS, 'The fastest track is Talladega Superspeedway'), pick(CS, 'restrictor plates were made mandatory at superspeedways in 1988')], 'eg': ['Daytona International Speedway', 'Talladega Superspeedway', 'EchoPark Speedway']},
  {'k': 'Intermediate ovals', 'txt': [pick(CS, 'At the backbone 1.5- to 2.0-mile tri-oval tracks of NASCAR')], 'eg': ['Charlotte Motor Speedway', 'Kansas Speedway', 'Las Vegas Motor Speedway', 'Texas Motor Speedway', 'Homestead–Miami Speedway', 'Chicagoland Speedway']},
  {'k': 'Short tracks', 'txt': [pick(CS, 'Martinsville Speedway, a short, nearly flat')], 'eg': ['Martinsville Speedway', 'Bristol Motor Speedway', 'North Wilkesboro Speedway', 'Bowman Gray Stadium']},
  {'k': 'Road courses', 'txt': [pick(CS, 'are complex road courses which are raced clockwise'), pick(CS, 'Since 1963, the series has raced on at least one road course every year')], 'eg': ['Sonoma Raceway', 'Watkins Glen International', 'Circuit of the Americas']},
  {'k': 'Street circuits', 'txt': [pick('NASCAR', 'NASCAR runs races primarily on ovals'), pick('Street circuit', 'A street circuit is a motorsport racing circuit')], 'eg': ['Coronado Street Course', 'St. Petersburg street circuit']},
  {'k': 'Dirt specials', 'txt': [pick(CS, 'Of the first 221 Grand National races, 198 were run on dirt tracks'), pick(CS, 'In 2021, dirt racing returned to the schedule')], 'eg': []},
]
for a in arche:
    for e in a['eg']: assert e in {t['n'] for t in tracks}, e
hist = [pick(CS, 'The first NASCAR "Strictly Stock" race was held at Charlotte Speedway'), pick(CS, 'Martinsville Speedway is the only track on the 1949 schedule'),
        pick(CS, 'Since 1982, the Daytona 500 has been the first non-exhibition race of the year'), pick(CS, 'In 1994, NASCAR held the first Brickyard 400')]
race_info = {
  'daytona': {'n': 'Daytona 500', 'where': 'Daytona International Speedway, Daytona Beach, Florida', 'txt': [clean(R['Daytona 500']['abstract']).split('. ')[0] + '.']},
  'c600': {'n': 'Coca-Cola 600', 'where': 'Charlotte Motor Speedway, Concord, North Carolina', 'txt': [clean(R['Coca-Cola 600']['abstract']).split('. ')[0] + '.']},
  's500': {'n': 'Southern 500', 'where': 'Darlington Raceway, Darlington, South Carolina', 'txt': [clean(R['Southern 500']['abstract']).split('. ')[0] + '.']},
  'b400': {'n': 'Brickyard 400', 'where': 'Indianapolis Motor Speedway, Speedway, Indiana', 'txt': [clean(R['Brickyard 400']['abstract']).split('. ')[0] + '.']},
}
tot = lambda L, f: Counter(e[f] for e in L).most_common()
summary = {s: {'drivers': tot(L, 'd')[:8], 'makes': tot(L, 'mk')[:8], 'first': [L[0]['y'], L[0]['d']], 'last': [L[-1]['y'], L[-1]['d'], L[-1].get('team') or ('owner ' + L[-1]['own'] if L[-1].get('own') else None), L[-1]['mk']]}
           for s, L in (('cup', cup), ('oreilly', oreilly), ('truck', truck))}
SRC = [src(a) for a in sorted(R)]
data = {'read': '23 December 2026', 'names': names, 'names_src': names_src, 'formats': formats, 'lower': lower, 'rules': rules, 'gens': gens,
        'arche': arche, 'tracks': sorted(tracks, key=lambda t: (t['kind'] != 'oval', t['mi'])), 'hist': hist, 'races': race_info, 'summary': summary,
        'counts': {'cup': len(cup), 'oreilly': len(oreilly), 'truck': len(truck), **{k: len(v['rows']) for k, v in races.items()}}, 'sources': SRC}
ledgers = {'cup': cup, 'oreilly': oreilly, 'truck': truck, **{k: v['rows'] for k, v in races.items()}}
os.chdir(ROOT)
write_data('nascar-data.js', 'LLL_NASCAR', data)
write_data('nascar-ledgers.js', 'LLL_NASCAR_LEDGERS', ledgers)
rep = {'counts': data['counts'], 'race_times_left_out': {k: v['dropped_times'] for k, v in races.items()}, 'sources': SRC}
json.dump(rep, open(os.path.join(H, 'reports', 'nascar-report.json'), 'w'), indent=1, ensure_ascii=False)
print(json.dumps(rep['counts']), rep['race_times_left_out'])
print('cup 2026', cup[-1]); print('oreilly 2026', oreilly[-1]); print('truck 2026', truck[-1])
for k in races: print(k, races[k]['rows'][0]['y'], races[k]['rows'][-1])
