#!/usr/bin/env python3
"""Build the Wing 06 Athlete Registry: registry/index.js plus one small file per sport and first letter
(registry/<sport>/<letter>.js), loaded only when a visitor opens that sport and letter in athletes.html.

Every row comes from a published dataset; nothing is typed in or padded.
  Wikidata (query.wikidata.org, read 22 December 2026): people who carry a sport's reference-site ID.
  Chadwick Baseball Bureau register (github.com/chadwickbureau/register): every MLB player.
  F1DB (github.com/f1db/f1db): every Formula One World Championship driver, with career totals.
  English Wikipedia categories of world boxing champions (via the Wikidata MediaWiki API service).
people-registry-data.js is read, never written: a row links to people.html only when that person's slug exists.
Run: REG_SRC=<scratch dir> python3 scripts/build_registry.py
"""
import csv, glob, json, os, re, sys, unicodedata
SRC = os.environ.get('REG_SRC') or sys.exit('set REG_SRC')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
READ = '22 December 2026'
OUT = os.path.join(ROOT, 'registry')

def fold(s):
    s = unicodedata.normalize('NFD', s or '')
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn').lower()
    s = re.sub(r'\b(jr|sr|ii|iii)\b\.?', ' ', s)
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9]+', ' ', s)).strip()
def slug(s): return fold(s).replace(' ', '-')

pr = open(os.path.join(ROOT, 'people-registry-data.js'), encoding='utf-8').read()
PEOPLE = set(re.findall(r'\["([a-z0-9-]+)","', pr))
CTY = json.load(open(os.path.join(SRC, 'ath', 'cty.json'))) if os.path.exists(os.path.join(SRC, 'ath', 'cty.json')) else {}

SPORTS = [  # id, name, wikidata file, source label, source url, property
 ('football-men', "Football (men's)", 'football', 'Wikidata: people with a National-Football-Teams.com player ID (P2574), the international-caps register', 'https://www.wikidata.org/wiki/Property:P2574'),
 ('football-women', "Football (women's)", 'football-women', 'Wikidata: women whose occupation is association football player (P106 = Q937857)', 'https://www.wikidata.org/wiki/Q937857'),
 ('mlb', 'Baseball (MLB)', None, 'Chadwick Baseball Bureau register: everyone with a first and last MLB season', 'https://github.com/chadwickbureau/register'),
 ('nfl', 'American football (NFL and AFL)', 'nfl', 'Wikidata: people with a Pro Football Reference player ID (P3561)', 'https://www.wikidata.org/wiki/Property:P3561'),
 ('nba', 'Basketball (NBA and ABA)', 'nba', 'Wikidata: people with a Basketball-Reference.com NBA player ID (P2685)', 'https://www.wikidata.org/wiki/Property:P2685'),
 ('wnba', 'Basketball (WNBA)', 'wnba', 'Wikidata: people with a Basketball-Reference.com WNBA player ID (P4561)', 'https://www.wikidata.org/wiki/Property:P4561'),
 ('nhl', 'Ice hockey (NHL and WHA)', 'nhl', 'Wikidata: people with a Hockey-Reference.com player ID (P3598)', 'https://www.wikidata.org/wiki/Property:P3598'),
 ('cricket', 'Cricket', 'cricket', 'Wikidata: people with an ESPNcricinfo player ID (P2697)', 'https://www.wikidata.org/wiki/Property:P2697'),
 ('tennis-atp', "Tennis (ATP, men's)", 'atp', 'Wikidata: people with an ATP player ID (P536)', 'https://www.wikidata.org/wiki/Property:P536'),
 ('tennis-wta', "Tennis (WTA, women's)", 'wta', 'Wikidata: people with a WTA player ID (P597)', 'https://www.wikidata.org/wiki/Property:P597'),
 ('boxing', 'Boxing', 'boxing', 'Wikidata: people with a BoxRec boxer ID (P1967); world titles from the English Wikipedia champions categories', 'https://www.wikidata.org/wiki/Property:P1967'),
 ('mma', 'Mixed martial arts', 'mma', 'Wikidata: people with a Sherdog fighter ID (P2818); UFC titles from the UFC champions category', 'https://www.wikidata.org/wiki/Property:P2818'),
 ('f1', 'Formula One', None, 'F1DB: every driver entered in a World Championship race, with career totals', 'https://github.com/f1db/f1db'),
 ('motogp', 'MotoGP and Grand Prix motorcycle racing', 'motogp', 'Wikidata: people with a MotoGP.com racer ID (P3928)', 'https://www.wikidata.org/wiki/Property:P3928'),
 ('cycling', 'ProCyclingStats road and track riders', 'cycling', 'Wikidata: people with a ProCyclingStats cyclist ID (P1663)', 'https://www.wikidata.org/wiki/Property:P1663'),
 ('olympic-medal', 'Olympic medallists (Wikidata medal-linked entries)', 'olympic-medal', 'Wikidata medal-linked entries: people whose awards (P166) include an Olympic gold, silver or bronze medal', 'https://www.wikidata.org/wiki/Q15243387'),
]

# boxing world titles by sanctioning body and weight class (category membership, by Wikidata item)
BOX = {}
bj = os.path.join(SRC, 'box', 'box.json')
if os.path.exists(bj):
    for cat, mem in json.load(open(bj)).items():
        lab = cat.replace(' champions', '').replace('World ', '').replace(' boxing', '').replace('The Ring (magazine)', 'The Ring')
        lab = {'Boxing Association': 'WBA', 'Boxing Council': 'WBC', 'International Boxing Federation': 'IBF', 'Boxing Organization': 'WBO'}.get(lab, lab)
        for title, q in mem: BOX.setdefault(q, []).append(lab)
BODIES = ['WBA', 'WBC', 'IBF', 'WBO', 'The Ring']
UFC = set()
uj = os.path.join(SRC, 'wr', 'ufc.json')
if os.path.exists(uj):
    for x in json.load(open(uj))['results']['bindings']:  # raw WDQS result of the UFC champions category
        if 'item' in x: UFC.add(x['item']['value'].rsplit('/', 1)[1])

def rows_wd(f, sid):
    p = os.path.join(SRC, 'ath', 'wd', f + '.json')
    if not os.path.exists(p): return None
    out = []
    for q, (n, b, d, s, c, w) in json.load(open(p)).items():
        if not n or re.match(r'^Q\d+$', n): continue  # no English label: not shown, counted below
        ex = ''
        if sid == 'boxing' and q in BOX:
            ex = 'World champion'  # the belts themselves are listed only in boxing-championship.html
        if sid == 'mma' and q in UFC: ex = 'UFC champion'
        out.append([q, n, b, d, s, CTY.get(c, ''), w, ex])
    return out

def rows_mlb():
    out = []
    for f in sorted(glob.glob(os.path.join(SRC, 'ath', 'people-*.csv'))):
        for r in csv.DictReader(open(f, encoding='utf-8')):
            if not r['mlb_played_first']: continue
            n = ' '.join(x for x in [r['name_first'], r['name_last'], r['name_suffix']] if x).strip()
            if not n: continue
            def dt(y, m, d): return '-'.join([y] + ['%02d' % int(x) for x in (m, d) if x]) if y else ''
            yrs = r['mlb_played_first'] + ('–' + r['mlb_played_last'] if r['mlb_played_last'] and r['mlb_played_last'] != r['mlb_played_first'] else '')
            out.append([r['key_wikidata'] or ('bbref:' + r['key_bbref']), n, dt(r['birth_year'], r['birth_month'], r['birth_day']), dt(r['death_year'], r['death_month'], r['death_day']), 'm', '', '', 'MLB ' + yrs])
    return out

def rows_f1():
    out = []
    p = os.path.join(SRC, 'f1db', 'csv', 'f1db-drivers.csv')
    for r in csv.DictReader(open(p, encoding='utf-8')):
        ex = '%s starts · %s wins · %s podiums · %s poles' % (r['totalRaceStarts'], r['totalRaceWins'], r['totalPodiums'], r['totalPolePositions'])
        if r['totalChampionshipWins'] not in ('', '0'): ex += ' · %s World Championship%s' % (r['totalChampionshipWins'], '' if r['totalChampionshipWins'] == '1' else 's')
        nat = r['nationalityCountryId'].replace('-', ' ').title().replace('Of', 'of').replace('And', 'and')
        out.append(['f1db:' + r['id'], r['name'], r['dateOfBirth'], r['dateOfDeath'], {'MALE': 'm', 'FEMALE': 'f'}.get(r['gender'], ''), nat, '', ex])
    return out

if os.path.isdir(OUT):
    for f in glob.glob(os.path.join(OUT, '*', '*.js')): os.remove(f)
index = {'read': READ, 'sports': []}; total = 0
for sid, name, wf, srcl, url in SPORTS:
    rows = rows_mlb() if sid == 'mlb' else rows_f1() if sid == 'f1' else rows_wd(wf, sid)
    if rows is None: print('skip', sid, '(no data file)'); continue
    raw = len(json.load(open(os.path.join(SRC, 'ath', 'wd', wf + '.json')))) if wf else len(rows)
    rows.sort(key=lambda r: fold(r[1]))
    for r in rows: r.append(slug(r[1]) if slug(r[1]) in PEOPLE else '')
    by = {}
    for r in rows:
        k = fold(r[1])[:1]; k = k if k.isalpha() else '0'
        by.setdefault(k, []).append(r)
    os.makedirs(os.path.join(OUT, sid), exist_ok=True)
    for k, rs in by.items():
        open(os.path.join(OUT, sid, k + '.js'), 'w', encoding='utf-8').write(
            '/* GENERATED by scripts/build_registry.py, read %s. Row: [id, name, born, died, sex, citizenship, enwiki, note, people slug] */\n'
            '(window.LLL_REG=window.LLL_REG||{})[%s]=%s;\n' % (READ, json.dumps(sid + '/' + k), json.dumps(rs, ensure_ascii=False, separators=(',', ':'))))
    ent = {'id': sid, 'name': name, 'count': len(rows), 'unlabelled': raw - len(rows), 'src': srcl, 'url': url,
           'letters': {k: len(v) for k, v in sorted(by.items())}, 'men': sum(1 for r in rows if r[4] == 'm'), 'women': sum(1 for r in rows if r[4] == 'f'),
           'linked': sum(1 for r in rows if r[8]), 'noted': sum(1 for r in rows if r[7])}
    index['sports'].append(ent); total += len(rows)
    print('%-15s %7d rows  (%d without an English label)  people-links %d  notes %d' % (sid, len(rows), ent['unlabelled'], ent['linked'], ent['noted']))
index['total'] = total
open(os.path.join(OUT, 'index.js'), 'w', encoding='utf-8').write('/* GENERATED by scripts/build_registry.py, read %s. */\nwindow.LLL_REG_INDEX=%s;\n' % (READ, json.dumps(index, ensure_ascii=False, separators=(',', ':'))))
sz = sum(os.path.getsize(f) for f in glob.glob(os.path.join(OUT, '*', '*.js')))
big = max(glob.glob(os.path.join(OUT, '*', '*.js')), key=os.path.getsize)
print('total', total, 'files', len(glob.glob(os.path.join(OUT, '*', '*.js'))), 'bytes', sz, 'largest', os.path.relpath(big, ROOT), os.path.getsize(big))
