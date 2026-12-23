"""T33-P3 rooms that bring Wings 02, 03, 05, 09, 11, 17 and 21 to ten rooms each, from English Wikipedia
articles read through Firecrawl on 22 December 2026 and saved as HTML in scripts/t33p3/raw/. A room is written only
when its raw file exists; rows are never typed in by hand. Totals and shares are counted from the rows."""
import os, re, json, sys
from collections import Counter
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import htmltable as HT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def raw(n):
    p = os.path.join(RAW, n + '.html'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def spec(wing, slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': wing, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None

def num(s):
    s = T(s).replace(',', ''); return float(s) if re.fullmatch(r'\d+(\.\d+)?', s) else None

def fmt(n): return '{:,}'.format(int(round(n)))
SUP = str.maketrans('0123456789−-', '⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁻')

# ---- Wing 02: abundance of elements in Earth's crust (revision of 5 Dec 2026)
h = raw('wp-abundance-of-elements-in-earths-crust')
if h:
    t = HT.tables(h)[1]
    assert [x[1] for x in t[0]][:6] == ['Most to, Least', 'Z', 'Element', 'Sym \xad bol', 'Goldschmidt, classification', 'Abundance (ppm)']
    def ppm(s):
        s = T(s).rstrip('|').strip()
        if not s: return '', None, ''
        m = re.match(r'^([\d,.]+)\s*\(([\d.]+)%\)$', s)
        if m: return m.group(1), float(m.group(1).replace(',', '')), m.group(2)
        m = re.match(r'^([\d,.]+)\s*\(([\d.]+) × 10 \^\{([−-]\d+)\}%\)$', s)
        if m: return m.group(1), float(m.group(1).replace(',', '')), '%s × 10%s' % (m.group(2), m.group(3).translate(SUP))
        m = re.match(r'^([\d.]+) × 10 \^\{([−-]\d+)\} \(([\d.]+) × 10 \^\{([−-]\d+)\}%\)$', s)
        assert m, s
        e = int(m.group(2).replace('−', '-'))
        return '%s × 10%s' % (m.group(1), m.group(2).translate(SUP)), float(m.group(1)) * 10 ** e, '%s × 10%s' % (m.group(3), m.group(4).translate(SUP))
    rows = []
    for r in t[1:]:
        a, ak, pc = ppm(r[5][1])
        rows.append({'rank': int(T(r[0][1]).rstrip('.')), 'z': int(T(r[1][1])), 'name': T(r[2][1])[:1].upper() + T(r[2][1])[1:], 'wp': link(r[2][0]), 'sym': T(r[3][1]),
                     'cls': T(r[4][1]).capitalize(), 'ppm': a, 'ppmk': ak, 'pct': pc, 'ext': num(r[6][1])})
    assert len(rows) == 94 and [x['rank'] for x in rows] == list(range(1, 95)) and sorted(x['z'] for x in rows) == list(range(1, 95))
    assert rows[0]['name'] == 'Oxygen' and rows[0]['ppmk'] == 461000 and rows[1]['name'] == 'Silicon' and rows[1]['ppmk'] == 282000
    assert [x['name'] for x in rows if x['ppmk'] is None] == ['Plutonium', 'Neptunium']
    kk = [x['ppmk'] for x in rows if x['ppmk'] is not None]; assert kk == sorted(kk, reverse=True)
    top8 = sum(x['ppmk'] for x in rows[:8]) / 1e4; o_si = (rows[0]['ppmk'] + rows[1]['ppmk']) / 1e4
    rare = [x for x in rows if x['ppmk'] is not None][-1]; assert rare['name'] == 'Astatine'
    n_ext = sum(1 for x in rows if x['ext'] is not None); C = Counter(x['cls'] for x in rows)
    assert C == {'Lithophile': 45, 'Chalcophile': 17, 'Siderophile': 13, 'Trace': 11, 'Atmophile': 8}
    print('  crust', len(rows), round(top8, 2), round(o_si, 1), n_ext)
    room(spec(2, 'phys-crust-elements', 'Elements in Earth\u2019s Crust', 'How much of each of 94 chemical elements is in Earth\u2019s continental crust, in parts per million by mass, with how many tonnes of each are extracted every year, from the English Wikipedia article.',
        'Oxygen and silicon make up %.1f%% of Earth\u2019s continental crust by mass, according to the table in the English Wikipedia article Abundance of elements in Earth\u2019s crust: oxygen 46.1%% and silicon 28.2%%. The eight most common elements, down to potassium, add up to %.1f%%. The article notes that the rarest elements are not the heaviest: siderophile, or iron-loving, elements were carried down towards the core. The rarest element given a figure is astatine, at 3 \u00d7 10\u207b\u00b2\u2077 parts per million.' % (o_si, top8),
        'Every row comes from the table in the English Wikipedia article Abundance of elements in Earth\u2019s crust (revision of 5 December 2026), read on %s. Figures are estimated parts per million by mass in the continental crust; the article warns that values for the less common elements can vary with location by several orders of magnitude. The article gives no abundance for plutonium or neptunium, and no yearly extraction for %d elements, so those cells are blank. The percentages for the eight most common elements, and the count by Goldschmidt class, are added up here from the rows.' % (READ, 94 - n_ext),
        [{'id': 'tr-crust', 'heading': 'Elements by abundance in the crust', 'note': 'Most common first, as the article orders them.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Element', 'link': 'wp'}, {'k': 'sym', 'label': 'Symbol'}, {'k': 'z', 'label': 'Atomic number', 'num': True},
                   {'k': 'cls', 'label': 'Goldschmidt class'}, {'k': 'ppm', 'label': 'Parts per million', 'sortk': 'ppmk'}, {'k': 'pct', 'label': 'Per cent'}, {'k': 'ext', 'label': 'Extracted, tonnes a year', 'num': True, 'best': 'max'}], 'rows': rows},
         {'id': 'tr-crust-class', 'heading': 'Elements in each Goldschmidt class', 'note': 'Counted from the 94 rows.', 'sort': 'n', 'dir': 'desc',
          'cols': [{'k': 'cls', 'label': 'Class'}, {'k': 'n', 'label': 'Elements', 'num': True, 'best': 'max'}], 'rows': [{'cls': k, 'n': v} for k, v in C.most_common()]}],
        [('periodic-table.html', 'Periodic Table'), ('phys-hardness.html', 'Hardness of Materials')], [WP('Abundance of elements in Earth\u2019s crust')]))

# ---- Wing 03: largest fish (revision of 21 Dec 2026)
h = raw('wp-list-of-largest-fish')
if h:
    t = HT.tables(h)[0]
    assert [x[1] for x in t[0]][:6] == ['Rank', 'Name', 'Binomial name', 'Taxonomic class', 'Known maximum, mass (tonnes, lb)', 'Maximum length, [m (ft)]']
    first = lambda s: float(re.match(r'([\d.]+)', s).group(1))
    rows = [{'rank': int(T(r[0][1])), 'name': T(r[1][1]), 'wp': link(r[1][0]), 'sci': T(r[2][1]), 'cls': 'Cartilaginous' if T(r[3][1]).startswith('Chondrichthyes') else 'Bony',
             'mass': T(r[4][1]), 'mk': first(T(r[4][1])), 'len': T(r[5][1]), 'lk': first(T(r[5][1]))} for r in t[1:]]
    assert len(rows) == 14 and rows[0]['name'] == 'Whale shark' and rows[0]['mk'] == 21.5 and rows[0]['lk'] == 18.8 and all(T(r[3][1]).startswith(('Chondrichthyes', 'Osteichthyes')) for r in t[1:])
    assert [x['mk'] for x in rows] == sorted((x['mk'] for x in rows), reverse=True)
    nc = sum(1 for x in rows if x['cls'] == 'Cartilaginous'); longest = max(rows, key=lambda x: x['lk'])
    assert longest['name'] == 'Whale shark' and nc == 8 and 'unconfirmed' in rows[3]['mass']
    tx = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', h)); assert 'The extant whale shark and basking shark exceed all other fish by a considerable margin' in tx
    print('  fish', len(rows), nc)
    room(spec(3, 'wild-largest-fish', 'The Largest Fish', 'The 14 heaviest living fish, from the whale shark to the kaluga sturgeon, with their greatest known mass and length, from the English Wikipedia list of largest fish.',
        'The whale shark is the largest living fish: the heaviest known weighed 21.5 tonnes and the longest measured 18.8 metres, according to the English Wikipedia list of largest fish. The article says the whale shark and the basking shark exceed all other fish by a considerable margin. Of the 14 heaviest species in its table, %d are cartilaginous fish such as sharks and rays and %d are bony fish, including three kinds of sunfish and two sturgeons. The extinct shark Otodus megalodon was larger than any of them.' % (nc, 14 - nc),
        'Every row comes from the table of largest extant fish in the English Wikipedia article List of largest fish (revision of 21 December 2026), read on %s. Masses and lengths are the known maximums the article gives, written as it writes them; the tiger shark\u2019s figures are marked unconfirmed in the article. The mass and length columns sort by the first figure, in tonnes and metres.' % READ,
        [{'id': 'tr-fish', 'heading': 'The heaviest living fish', 'note': 'Ranked by known maximum mass, as in the article.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Fish', 'link': 'wp'}, {'k': 'sci', 'label': 'Scientific name'}, {'k': 'cls', 'label': 'Skeleton'},
                   {'k': 'mass', 'label': 'Greatest known mass', 'sortk': 'mk'}, {'k': 'len', 'label': 'Greatest length', 'sortk': 'lk'}], 'rows': rows}],
        [('wild-largest-birds.html', 'The Largest Birds'), ('wild-heaviest-land-mammals.html', 'The Heaviest Land Mammals')], [WP('List of largest fish')]))

# ---- Wing 05: time zones by country (revision of 29 Nov 2026)
h = raw('wp-list-of-time-zones-by-country')
if h:
    t = HT.tables(h)[0]
    assert [x[1] for x in t[0]] == ['Country', 'No. of time zones', 'Time zone', 'Notes']
    OF = r'UTC\s?[+−-]\s?\d\d:\d\d|UTC±00:00'
    rows = []
    for r in t[1:]:
        offs = list(dict.fromkeys(re.findall(OF, r[2][1]))); n = int(T(r[1][1]))
        assert len(offs) == n, r[0][1]
        L = HT.links(r[3][0])
        rows.append({'name': T(r[0][1]), 'wp': 'https://en.wikipedia.org/wiki/' + L[0] if L else link(r[0][0]), 'n': n, 'offs': ', '.join(o.replace('UTC', 'UTC ') for o in offs), '_o': offs})
    assert len(rows) == 199 and rows[0]['name'] == 'France' and rows[0]['n'] == 12 and [x['n'] for x in rows[1:3]] == [11, 11]
    one = sum(1 for x in rows if x['n'] == 1); assert one == 176
    OC = Counter(o for x in rows for o in x['_o'])
    def okey(o):
        m = re.search(r'([+−-])(\d\d):(\d\d)', o); return (-1 if m.group(1) in '−-' else 1) * (int(m.group(2)) * 60 + int(m.group(3))) if m else 0
    offrows = [{'off': o.replace('UTC', 'UTC '), 'k': okey(o), 'n': v} for o, v in OC.items()]
    assert OC.most_common(1)[0] == ('UTC+01:00', 43) and len(OC) == 38
    for x in rows: del x['_o']
    tx = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', h)); assert 'France, including its overseas territories, has the most time zones with 12 (13 including its claim in Antarctica)' in tx
    print('  tz', len(rows), one, len(OC))
    room(spec(5, 'world-time-zones', 'Time Zones by Country', 'How many time zones each of 198 countries and Antarctica has, with every UTC offset used, from the English Wikipedia list of time zones by country.',
        'France has more time zones than any other country: 12, or 13 counting its claim in Antarctica, because its overseas territories are spread across the world, according to the English Wikipedia list of time zones by country. Russia and the United States come next with 11 each. Of the 199 entries in the list, 176 keep a single time zone. Counted across the list, 38 different UTC offsets are in use, and UTC+01:00 is the most common, used in %d of them.' % OC['UTC+01:00'],
        'Every row comes from the table in the English Wikipedia article List of time zones by country (revision of 29 November 2026), read on %s. The article counts the time zones of dependent territories with their country, lists Antarctica as its own entry, and leaves out daylight saving time, so the offsets are standard time. The offsets column lists each distinct offset named in the article\u2019s cell; the second table is counted here from those offsets.' % READ,
        [{'id': 'tr-tz', 'heading': 'Time zones of each country', 'note': 'Most time zones first, as the article orders them.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Country', 'link': 'wp'}, {'k': 'n', 'label': 'Time zones', 'num': True, 'best': 'max'}, {'k': 'offs', 'label': 'UTC offsets'}], 'rows': rows},
         {'id': 'tr-tz-offsets', 'heading': 'How many countries use each offset', 'note': 'Counted from the 199 entries; a country with several zones counts once for each.', 'sort': 'k', 'dir': 'asc',
          'cols': [{'k': 'off', 'label': 'Offset', 'sortk': 'k'}, {'k': 'n', 'label': 'Countries', 'num': True, 'best': 'max'}], 'rows': sorted(offrows, key=lambda x: x['k'])}],
        [('world-capitals.html', 'World Capitals'), ('countries.html', 'Countries')], [WP('List of time zones by country')]))

# ---- Wing 09: Scoville scale (revision of 13 Oct 2026)
h = raw('wp-scoville-scale')
if h:
    tb = HT.tables(h)
    assert [x[1] for x in tb[0][0]] == ['Scoville heat units', 'Examples'] and [x[1] for x in tb[1][0]] == ['Scoville heat units', 'Chemical']
    def band(s):
        a = [float(x.replace(',', '')) for x in re.findall(r'[\d,]+', s)]; return a[0], a[-1]
    P = []
    for r in tb[0][1:]:
        lo, hi = band(T(r[0][1])); parts = [T(p) for p in re.split(r',\s*(?![^()]*\))', r[1][1]) if T(p)]
        assert parts
        for p in parts: P.append({'name': p, 'shu': T(r[0][1]), 'lo': lo, 'hi': hi})
    assert P[0]['name'] == 'Pepper X' and P[0]['hi'] == 2693000 and P[1]['name'] == 'Carolina Reaper' and P[-1]['name'] == 'Peperone crusco' and P[-1]['hi'] == 0
    nb = len(tb[0]) - 1; assert nb == 13
    CH = [{'name': T(r[1][1]), 'wp': link(r[1][0]), 'shu': num(r[0][1])} for r in tb[1][1:]]
    assert len(CH) == 10 and CH[0]['name'] == 'Resiniferatoxin' and CH[0]['shu'] == 16e9 and CH[2]['name'] == 'Capsaicin' and CH[2]['shu'] == 16e6
    tx = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', h))
    for q in ('from 500 or less (sweet peppers) to over 2.6 million (Pepper X)', 'whose 1912 method is known as the Scoville organoleptic test', 'a panel of five trained tasters'): assert q in tx, q
    ratio = CH[2]['shu'] / P[0]['hi']
    print('  scoville', len(P), nb, round(ratio, 1))
    room(spec(9, 'food-scoville', 'The Scoville Scale', 'How hot %d chili peppers are in Scoville heat units, from bell peppers at zero to Pepper X at 2,693,000, and how hot the chemicals behind the burn are, from the English Wikipedia article on the Scoville scale.' % len(P),
        'Chili heat is measured in Scoville heat units, named after the American pharmacist Wilbur Scoville, whose 1912 method is known as the Scoville organoleptic test, according to the English Wikipedia article Scoville scale. In that test, a pepper extract is diluted in sugar water until a panel of five trained tasters can no longer feel the heat. Peppers range from 500 units or less for sweet peppers to over 2.6 million for Pepper X. Pure capsaicin, the main chemical behind the burn, rates 16,000,000, about %d times Pepper X.' % round(ratio),
        'Every row comes from the two tables in the English Wikipedia article Scoville scale (revision of 13 October 2026), read on %s. The article groups peppers into %d heat bands; each pepper it names is given its own row here, with its band\u2019s range, and the heat column sorts by the bottom of the band. The article notes that some peppers, such as the Guntur chilli and Rocoto, are left out of its table.' % (READ, nb),
        [{'id': 'tr-scoville-peppers', 'heading': 'Chili peppers by heat', 'note': 'Hottest first, as the article orders its bands.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Pepper'}, {'k': 'shu', 'label': 'Scoville heat units', 'sortk': 'lo'}], 'rows': P},
         {'id': 'tr-scoville-chemicals', 'heading': 'The chemicals behind the heat', 'note': 'As the article lists them.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Chemical', 'link': 'wp'}, {'k': 'shu', 'label': 'Scoville heat units', 'num': True, 'best': 'max'}], 'rows': CH}],
        [('flavour-lab.html', 'Flavour Lab'), ('food-national-dishes.html', 'National Dishes')], [WP('Scoville scale')]))

# ---- Wing 11: largest hospital campuses (revision of 26 Nov 2026)
h = raw('wp-list-of-largest-hospital-campuses')
if h:
    tb = HT.tables(h)
    assert [x[1] for x in tb[0][0]] == ['Hospital campus', 'Town or city', 'Country', 'Beds (Year)', 'Ref'] and [x[1] for x in tb[1][0]] == ['Hospital', 'Town or city', 'Country', 'Staff', 'Ref']
    def nv(s):
        m = re.fullmatch(r'([\d,]+)(?: \((\d{4})\))?', T(s)); assert m, s; return float(m.group(1).replace(',', '')), m.group(2) or ''
    def rows_of(t, k):
        out = []
        for r in t[1:]:
            v, y = nv(r[3][1]); out.append({'name': T(r[0][1]), 'wp': link(r[0][0]), 'city': T(r[1][1]), 'country': T(r[2][1]), k: v, 'year': y})
        return out
    B = rows_of(tb[0], 'beds'); St = rows_of(tb[1], 'staff')
    assert len(B) == 72 and len(St) == 25 and B[0]['beds'] == 7000 and B[0]['name'] == 'First Affiliated Hospital of Zhengzhou University' and St[0]['staff'] == 54000
    assert all(x['beds'] > 1500 for x in B) and all(x['staff'] >= 10000 for x in St)
    CB = Counter(x['country'] for x in B); CS = Counter(x['country'] for x in St)
    assert CB.most_common(1)[0] == ('India', 16) and CS.most_common(1)[0] == ('United States', 6)
    tx = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', h)); assert 'it is not necessarily a complete list' in tx
    cc = sorted(set(CB) | set(CS))
    print('  hosp', len(B), len(St), len(CB), len(CS))
    room(spec(11, 'med-largest-hospitals', 'The Largest Hospitals', 'The 72 single hospital campuses with more than 1,500 beds, and the 25 with more than 10,000 staff, from the English Wikipedia list of largest hospital campuses.',
        'The largest hospital campus by beds is the First Affiliated Hospital of Zhengzhou University in China, with 7,000, according to the English Wikipedia list of largest hospital campuses. The list counts 72 campuses with more than 1,500 beds, in %d countries; India has the most, %d. Ranked by staff instead, the Saint Marys campus of the Mayo Clinic Hospital in Rochester, in the United States, leads with 54,000 people, and %d of the 25 campuses with more than 10,000 staff are in the United States.' % (len(CB), CB['India'], CS['United States']),
        'Every row comes from the two tables in the English Wikipedia article List of largest hospital campuses (revision of 26 November 2026), read on %s. Each campus is counted on its own: hospital networks with several sites are not added together. The article says campuses without reliable sources may be missing, so it is not necessarily a complete list. Where the article gives the year of a figure it is shown; the counts by country are added up here from the rows.' % READ,
        [{'id': 'tr-hosp-beds', 'heading': 'Campuses with more than 1,500 beds', 'note': 'Most beds first.', 'sort': 'beds', 'dir': 'desc',
          'cols': [{'k': 'name', 'label': 'Hospital campus', 'link': 'wp'}, {'k': 'city', 'label': 'Town or city'}, {'k': 'country', 'label': 'Country'}, {'k': 'beds', 'label': 'Beds', 'num': True, 'best': 'max'}, {'k': 'year', 'label': 'Year of figure', 'plain': True}], 'rows': B},
         {'id': 'tr-hosp-staff', 'heading': 'Campuses with more than 10,000 staff', 'note': 'Most staff first.', 'sort': 'staff', 'dir': 'desc',
          'cols': [{'k': 'name', 'label': 'Hospital', 'link': 'wp'}, {'k': 'city', 'label': 'Town or city'}, {'k': 'country', 'label': 'Country'}, {'k': 'staff', 'label': 'Staff', 'num': True, 'best': 'max'}, {'k': 'year', 'label': 'Year of figure', 'plain': True}], 'rows': St},
         {'id': 'tr-hosp-countries', 'heading': 'Campuses in each country', 'note': 'Counted from the two tables.', 'sort': 'b', 'dir': 'desc',
          'cols': [{'k': 'country', 'label': 'Country'}, {'k': 'b', 'label': 'Over 1,500 beds', 'num': True, 'best': 'max'}, {'k': 's', 'label': 'Over 10,000 staff', 'num': True, 'best': 'max'}],
          'rows': [{'country': c, 'b': CB.get(c, 0), 's': CS.get(c, 0)} for c in cc]}],
        [('med-doctors.html', 'Doctors per Person'), ('anatomy.html', 'Anatomy')], [WP('List of largest hospital campuses')]))

# ---- Wing 17: trillion-dollar companies and quarterly leaders (revision of 19 Dec 2026)
h = raw('wp-list-of-public-corporations-by-market-capitalization')
if h:
    t = HT.tables(h)[0]
    assert [x[1] for x in t[1]][:10] == ['Company', 'Country', 'Nominal', 'Inflation-, adjusted', 'Peak value date', '$1 trillion', '$2 trillion', '$3 trillion', '$4 trillion', '$5 trillion']
    MS = ['t1', 't2', 't3', 't4', 't5']; rows = []
    for r in t[2:]:
        fl = re.findall(r'title="([^"]+)"', r[1][0]); assert len(fl) >= 1
        x = {'name': T(r[0][1]), 'wp': link(r[0][0]), 'country': fl[0], 'nom': num(r[2][1]), 'adj': num(r[3][1]), 'peak': T(r[4][1])}
        for i, k in enumerate(MS):
            v = T(r[5 + i][1])
            if v in ('', '—'): assert x['nom'] < 1000 * (i + 1), (x['name'], k); v = '—'
            x[k] = v
        rows.append(x)
    assert len(rows) == 20 and rows[0]['name'] == 'Nvidia' and rows[0]['nom'] == 5777 and rows[0]['peak'] == '6 Oct 2026'
    five = [x['name'] for x in rows if x['t5'] != '—']; assert five == ['Nvidia', 'Apple'] and rows[0]['t5'] == '29 Oct 2025'
    CC = Counter(x['country'] for x in rows); assert CC['United States'] == 15
    assert [x['name'] for x in rows if x['nom'] != x['adj']] == ['Saudi Aramco', 'PetroChina'] and sorted(rows, key=lambda x: int(x['peak'][-4:]))[:2] == [rows[14], rows[5]]
    parts = re.split(r'<h[23][^>]*>', h); Q = []
    for p in parts:
        hd = re.sub(r'<[^>]+>', '', p.split('</h')[0]).strip()
        if not re.fullmatch(r'\d{4}', hd): continue
        tt = HT.tables(p)[0]; hdr = [x[1] for x in tt[0]]
        if 'First quarter' not in hdr: continue
        r1 = tt[1]; assert T(r1[0][1]) == '1'
        for qi in range(4):
            i = 2 + 2 * qi
            if i < len(r1):
                m = re.fullmatch(r'(.*?),?\s+([\d,.]+)', T(r1[i][1])); nm = 'PetroChina' if m.group(1).lower() == 'petrochina' else m.group(1)
                Q.append({'year': int(hd), 'q': 'Q%d' % (qi + 1), 'name': nm, 'v': m.group(2), 'vk': float(m.group(2).replace(',', ''))})
    assert len(Q) == 83 and Q[0]['year'] == 2026 and Q[-1]['year'] == 2006 and Q[0]['name'] == 'Nvidia'
    QC = Counter(x['name'] for x in Q); assert QC == {'Apple': 46, 'ExxonMobil': 20, 'Microsoft': 7, 'Nvidia': 6, 'PetroChina': 4}
    tx = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', h)); assert 'This list is up to date as of 1&nbsp;October&nbsp;2026' in tx or 'This list is up to date as of 1\xa0October\xa02026' in tx or 'up to date as of 1 October 2026' in tx
    print('  mcap', len(rows), dict(CC), len(Q), dict(QC))
    room(spec(17, 'econ-trillion-dollar-companies', 'Trillion-Dollar Companies', 'The 20 publicly traded companies that have ever been worth a trillion US dollars, with their peak value and the day each passed every trillion, and the world\u2019s most valuable company at the end of every quarter since 2006, from the English Wikipedia list.',
        'Twenty companies have been worth a trillion US dollars or more on the stock market, according to the English Wikipedia list of public corporations by market capitalization. Nvidia reached the highest value, $5,777 billion on 6 October 2026, and on 29 October 2025 became the first company to pass five trillion; Apple followed on 28 July 2026. %d of the 20 are American. Apple was the most valuable listed company at the end of %d of the 83 quarters from 2006 to the third quarter of 2026, more than any other.' % (CC['United States'], QC['Apple']),
        'Every row comes from the tables in the English Wikipedia article List of public corporations by market capitalization (revision of 19 December 2026), read on %s. Values are in billions of US dollars; the inflation-adjusted peak differs from the nominal one only for Saudi Aramco and PetroChina, whose peaks came earliest. A dash means the company has not reached that milestone; the article leaves those cells blank for Anthropic, and its peak shows it has not passed them. The quarterly leaders are the first-ranked company in each year\u2019s table, which the article dates to the end of each quarter, and the count of quarters is added up here; the 2007 table spells PetroChina once as Petrochina, counted together here.' % READ,
        [{'id': 'tr-trillion', 'heading': 'Every company that passed a trillion dollars', 'note': 'Highest peak first.', 'sort': 'nom', 'dir': 'desc',
          'cols': [{'k': 'name', 'label': 'Company', 'link': 'wp'}, {'k': 'country', 'label': 'Country'}, {'k': 'nom', 'label': 'Peak, US$ billion', 'num': True, 'best': 'max'}, {'k': 'adj', 'label': 'Peak adjusted for inflation', 'num': True}, {'k': 'peak', 'label': 'Peak date'},
                   {'k': 't1', 'label': 'Passed $1 trillion'}, {'k': 't2', 'label': '$2 trillion'}, {'k': 't3', 'label': '$3 trillion'}, {'k': 't4', 'label': '$4 trillion'}, {'k': 't5', 'label': '$5 trillion'}], 'rows': rows},
         {'id': 'tr-trillion-leaders', 'heading': 'The most valuable company each quarter', 'note': 'Latest first; value in US$ billion as the article gives it.', 'sort': None,
          'cols': [{'k': 'year', 'label': 'Year', 'num': True, 'plain': True}, {'k': 'q', 'label': 'Quarter'}, {'k': 'name', 'label': 'Company'}, {'k': 'v', 'label': 'Value, US$ billion', 'sortk': 'vk'}], 'rows': Q},
         {'id': 'tr-trillion-count', 'heading': 'Quarters spent at number one', 'note': 'Counted from the 83 quarters.', 'sort': 'n', 'dir': 'desc',
          'cols': [{'k': 'name', 'label': 'Company'}, {'k': 'n', 'label': 'Quarters', 'num': True, 'best': 'max'}], 'rows': [{'name': k, 'n': v} for k, v in QC.most_common()]}],
        [('econ-largest-companies.html', 'The Largest Companies by Revenue'), ('econ-stock-exchanges.html', 'Stock Exchanges')], [WP('List of public corporations by market capitalization')]))

# ---- Wing 21: member states of the European Union (revision of 17 Dec 2026)
h = raw('wp-member-state-of-the-european-union')
if h:
    t = HT.tables(h)[1]
    assert [x[1] for x in t[0]] == ['Member state', 'ISO', 'Accession', 'Population', 'Area, (km^2)', 'Largest, city', 'GDP, (US$ M)', 'GDP (PPP), per cap.', 'Currency', 'Gini', 'HDI', 'MEPs', 'Official, languages']
    MO = {m: i for i, m in enumerate(['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], 1)}
    def acc(s):
        s = T(s)
        if s == 'Founder': return s, 0, None
        d, m, y = s.split(); return s, int(y) * 10000 + MO[m] * 100 + int(d), int(y)
    rows = []
    for r in t[1:]:
        a, ak, ay = acc(r[2][1])
        rows.append({'name': T(r[0][1]), 'wp': link(r[0][0]), 'iso': T(r[1][1]), 'acc': a, 'acck': ak, 'pop': num(r[3][1]), 'area': num(r[4][1]), 'city': T(r[5][1]), 'gdp': num(r[6][1]),
                     'ppp': num(r[7][1]), 'cur': T(r[8][1]), 'hdi': num(r[10][1]), 'meps': num(r[11][1]), 'lang': T(r[12][1]), '_y': ay})
    assert len(rows) == 27 and all(x['pop'] and x['area'] and x['gdp'] and x['meps'] for x in rows)
    F = [x['name'] for x in rows if x['acc'] == 'Founder']; assert F == ['Belgium', 'France', 'Germany', 'Italy', 'Luxembourg', 'Netherlands']
    meps = int(sum(x['meps'] for x in rows)); pop = sum(x['pop'] for x in rows); euro = sum(1 for x in rows if x['cur'] == 'euro')
    big = max(rows, key=lambda x: x['pop']); small = min(rows, key=lambda x: x['pop']); assert big['name'] == 'Germany' and small['name'] == 'Malta'
    YC = Counter(x['_y'] for x in rows if x['_y']); assert YC[2004] == 10
    W = [{'when': 'Founders (1950s)', 'k': 0, 'n': 6, 'who': ', '.join(F)}] + [{'when': str(y), 'k': y, 'n': YC[y], 'who': ', '.join(x['name'] for x in rows if x['_y'] == y)} for y in sorted(YC)]
    for x in rows: del x['_y']
    tx = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', h))
    for q in ('In the 1950s, six core states founded the EU', 'ceased to be an EU member state on 31 January 2020', 'No other member state has withdrawn from the EU'): assert q in tx, q
    print('  eu', len(rows), meps, fmt(pop), euro, dict(YC))
    room(spec(21, 'law-eu-members', 'Members of the European Union', 'The 27 member states of the European Union, with when each joined, its population, area, economy, currency, seats in the European Parliament and official languages, from the English Wikipedia article.',
        'The European Union has 27 member states, according to the English Wikipedia article Member state of the European Union. Six founded its predecessor, the European Communities, in the 1950s: Belgium, France, Italy, Luxembourg, the Netherlands and West Germany. The largest enlargement came on 1 May 2004, when ten countries joined. The United Kingdom, a member since 1973, left on 31 January 2020; no other member state has withdrawn. Added up from the table, the 27 have %s people and %d seats in the European Parliament, and %d use the euro.' % (fmt(pop), meps, euro),
        'Every row comes from the members table in the English Wikipedia article Member state of the European Union (revision of 17 December 2026), read on %s. Figures are those in the table, which draws on several sources and years, so the totals added up here are only as current as each row. GDP is in millions of US dollars and GDP per person is at purchasing power parity. The accession column sorts the six founders first.' % READ,
        [{'id': 'tr-eu-members', 'heading': 'The 27 member states', 'note': 'In alphabetical order, as the article lists them.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Member state', 'link': 'wp'}, {'k': 'iso', 'label': 'Code'}, {'k': 'acc', 'label': 'Joined', 'sortk': 'acck'}, {'k': 'pop', 'label': 'Population', 'num': True, 'best': 'max'}, {'k': 'area', 'label': 'Area, km\u00b2', 'num': True, 'best': 'max'},
                   {'k': 'city', 'label': 'Largest city'}, {'k': 'gdp', 'label': 'GDP, US$ million', 'num': True, 'best': 'max'}, {'k': 'ppp', 'label': 'GDP per person (PPP), US$', 'num': True, 'best': 'max'}, {'k': 'cur', 'label': 'Currency'},
                   {'k': 'hdi', 'label': 'HDI', 'num': True, 'dec': 3, 'best': 'max'}, {'k': 'meps', 'label': 'MEPs', 'num': True, 'best': 'max'}, {'k': 'lang', 'label': 'Official languages'}], 'rows': rows},
         {'id': 'tr-eu-enlargements', 'heading': 'Who joined when', 'note': 'Counted from the members table.', 'sort': 'k', 'dir': 'asc',
          'cols': [{'k': 'when', 'label': 'Joined', 'sortk': 'k'}, {'k': 'n', 'label': 'Countries', 'num': True, 'best': 'max'}, {'k': 'who', 'label': 'Member states'}], 'rows': W}],
        [('law-un-members.html', 'Members of the United Nations'), ('alliances.html', 'Alliances')], [WP('Member state of the European Union')]))
