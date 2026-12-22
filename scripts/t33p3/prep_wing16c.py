"""T33-P3 Wing 16 (Conquerors, Empires & Military History) rooms, third set (prep_wing16.py and prep_wing16b.py hold the first two), from English Wikipedia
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
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 16, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None

def num(s):
    s = T(s).replace(',', ''); return float(s) if re.fullmatch(r'\d+(\.\d+)?', s) else None

# ---- Aircraft carriers in service (revision of 3 Dec 2026)
h = raw('wp-list-of-aircraft-carriers-in-service')
if h:
    tb = HT.tables(h)
    s = tb[0]; hd = [T(x[1]).replace('\u00ad', '').replace(' ', '') for x in s[0]]
    assert hd == ['Country', 'Navy', 'Commissioned', 'Inreserve', 'Undergoingtrials', 'Fittingout', 'Underconstruction', 'Ordered', 'Planned']
    S = [{'where': T(r[0][1]), 'navy': T(r[1][1]), 'wp': link(r[1][0]), 'c': int(T(r[2][1])), 'tr': int(T(r[4][1])), 'fo': int(T(r[5][1])), 'uc': int(T(r[6][1])), 'od': int(T(r[7][1])), 'pl': int(T(r[8][1]))} for r in s[1:]]
    assert len(S) == 16 and S[-1]['where'] == 'United States' and S[-1]['c'] == 20
    c = tb[1]; assert [T(x[1]) for x in c[0]] == ['Country', 'Class', 'Name (hull number)', 'Length', 'Tonnage', 'Propulsion', 'Type', 'Classification', 'Commissioned']
    def tons(s):
        m = re.match(r'([\d,]+)', s); return int(m.group(1).replace(',', '')) if m else 0
    def yr(s):
        m = re.search(r'(\d{4})', s); return int(m.group(1)) if m else 0
    C = [{'ship': T(r[2][1]), 'wp': link(r[2][0]), 'where': T(r[0][1]), 'cls': T(r[1][1]), 'len': T(r[3][1]), 'ton': T(r[4][1]), 'tk': tons(T(r[4][1])), 'prop': T(r[5][1]), 'type': T(r[6][1]), 'kind': T(r[7][1]), 'comm': T(r[8][1]), 'ck': yr(T(r[8][1]))} for r in c[1:] if T(r[0][1]) != 'Country']
    assert len(C) == 53 and sum(x['c'] for x in S) == 53
    nuc = sum(1 for x in C if x['prop'] == 'Nuclear'); big = max(C, key=lambda x: x['tk']); old = min(C, key=lambda x: x['ck'])
    us = Counter(x['where'] for x in C)
    assert us['United States'] == 20 and us['China'] == 7
    F = []
    for k, st in ((2, None), (3, None), (4, None)):
        t = tb[k]; assert T(t[0][0][1]) == 'Country' and T(t[0][8][1]) == 'Status'
        for r in t[1:]:
            F.append({'ship': T(r[2][1]), 'wp': link(r[2][0]), 'where': T(r[0][1]), 'cls': T(r[1][1]), 'ton': T(r[4][1]), 'prop': T(r[5][1]), 'comm': T(r[7][1]), 'st': T(r[8][1])})
    t = tb[5]; assert T(t[0][7][1]) == 'Commissioned' and T(t[0][8][1]) == 'Notes'
    for r in t[1:]:
        F.append({'ship': T(r[2][1]), 'wp': link(r[2][0]), 'where': T(r[0][1]), 'cls': T(r[1][1]), 'ton': T(r[4][1]), 'prop': T(r[5][1]), 'comm': T(r[7][1]), 'st': 'Ordered'})
    print('  carriers', len(S), len(C), nuc, big['ship'], big['ton'], old['ship'], old['comm'], len(F))
    nucc = Counter(x['where'] for x in C if x['prop'] == 'Nuclear')
    assert big['ship'] == 'Theodore Roosevelt (CVN-71)' and big['ton'] == '106,300 t' and old['ship'] == 'Nimitz (CVN-68)' and old['comm'] == '3 May 1975'
    print('  nuclear', dict(nucc))
    CC = [{'where': k, 'n': v} for k, v in sorted(us.items(), key=lambda kv: (-kv[1], kv[0]))]
    room(spec('war-aircraft-carriers', 'Aircraft Carriers in Service', 'The %d aircraft carriers, helicopter carriers and amphibious assault ships in commission around the world, the carriers on trials, fitting out, under construction or ordered, and a count by country, from the English Wikipedia list of aircraft carriers in service.' % len(C),
        'The United States has %d of the %d aircraft carriers in commission in the English Wikipedia article List of aircraft carriers in service, and China has %d; %d countries have at least one. The oldest still in commission is USS Nimitz, commissioned on 3 May 1975. %d of the ships are nuclear powered: %s. The list counts helicopter carriers and amphibious assault ships too, when the ship\u2019s main purpose is to carry and fly aircraft.' % (us['United States'], len(C), us['China'], len(S), nuc, ', '.join('%d %s' % (v, 'in the United States' if k == 'United States' else 'in ' + k) for k, v in nucc.most_common())),
        'Every row comes from the tables in the English Wikipedia article List of aircraft carriers in service (revision of 3 December 2026), read on %s. Lengths, tonnages and dates are written as the article writes them. The article lists the status of each ship, not whether its air wing is ready. The counts by country are made here from the commissioned ships and match the article\u2019s own summary table.' % READ,
        [{'id': 'tr-carriers', 'heading': 'Carriers in commission', 'note': 'As the article orders them, by country. Tap Tonnage or Commissioned to sort.', 'sort': None,
          'cols': [{'k': 'ship', 'label': 'Ship', 'link': 'wp'}, {'k': 'where', 'label': 'Country'}, {'k': 'cls', 'label': 'Class'}, {'k': 'kind', 'label': 'Classification'}, {'k': 'len', 'label': 'Length'}, {'k': 'ton', 'label': 'Tonnage', 'sortk': 'tk'}, {'k': 'prop', 'label': 'Propulsion'}, {'k': 'type', 'label': 'Aircraft launch'}, {'k': 'comm', 'label': 'Commissioned', 'sortk': 'ck'}], 'rows': C},
         {'id': 'tr-carriers-country', 'heading': 'By country', 'note': 'Carriers in commission and the article\u2019s counts of those on trials, under construction, ordered and planned.', 'sort': None,
          'cols': [{'k': 'where', 'label': 'Country'}, {'k': 'navy', 'label': 'Navy', 'link': 'wp'}, {'k': 'c', 'label': 'In commission', 'num': True, 'best': 'max'}, {'k': 'tr', 'label': 'On trials', 'num': True}, {'k': 'uc', 'label': 'Under construction', 'num': True}, {'k': 'od', 'label': 'Ordered', 'num': True}, {'k': 'pl', 'label': 'Planned', 'num': True}], 'rows': sorted(S, key=lambda x: (-x['c'], x['where']))},
         {'id': 'tr-carriers-coming', 'heading': 'On the way', 'note': 'Ships on sea trials, fitting out, under construction or ordered, as the article lists them.', 'sort': None,
          'cols': [{'k': 'ship', 'label': 'Ship', 'link': 'wp'}, {'k': 'where', 'label': 'Country'}, {'k': 'cls', 'label': 'Class'}, {'k': 'ton', 'label': 'Tonnage'}, {'k': 'prop', 'label': 'Propulsion'}, {'k': 'comm', 'label': 'Commissioning'}, {'k': 'st', 'label': 'Status'}], 'rows': F}],
        [('military-vehicles.html', 'Military Vehicles'), ('war-armed-forces.html', 'Armed Forces')], [WP('List of aircraft carriers in service')]))

# ---- States with nuclear weapons (revision of 14 Dec 2026)
h = raw('wp-list-of-states-with-nuclear-weapons')
if h:
    tb = HT.tables(h); t = tb[0]
    assert [T(x[1]) for x in t[1]] == ['Country', 'Total', 'Deployed', 'Date', 'Site', 'Thermo-nuclear power?', 'NPT status', 'CTBT status', 'Sea', 'Air', 'Land', 'Notes', 'Tests']
    N = []
    for r in t[2:]:
        c = [T(x[1]) for x in r]
        N.append({'where': c[0], 'wp': link(r[0][0]), 'tot': num(c[1]), 'dep': num(c[2]), 'first': c[3], 'fk': int(re.search(r'\d{4}', c[3]).group()), 'site': c[4], 'npt': c[6], 'ctbt': c[7], 'tests': c[12], 'tk': int(re.match(r'([\d,]+)', c[12]).group(1).replace(',', ''))})
    assert len(N) == 9 and N[0]['where'] == 'United States' and N[0]['tot'] == 3700 and N[1]['where'] == 'Russian Federation' and N[1]['tot'] == 4400 and N[1]['dep'] == 1796
    tot = int(sum(x['tot'] for x in N)); dep = int(sum(x['dep'] for x in N)); tests = sum(x['tk'] for x in N)
    s3 = tb[3]; assert [T(x[1]) for x in s3[0]] == ['Country', 'Base', 'Estimated']
    SH = [{'where': T(r[0][1]), 'base': T(r[1][1]), 'wp': link(r[1][0]), 'n': num(r[2][1])} for r in s3[1:] if T(r[0][1])]
    assert len(SH) == 6 and all(x['n'] == 20 for x in SH)
    print('  nuclear', tot, dep, tests, [x['tests'] for x in N])
    room(spec('war-nuclear-arsenals', 'The Nuclear-Armed States', 'The nine states with nuclear weapons, with their estimated warheads, first tests, treaty status and number of tests, and the US weapons kept at bases in other NATO countries, from the English Wikipedia list of states with nuclear weapons.',
        'Russia has an estimated 4,400 nuclear warheads and the United States 3,700, by the figures in the English Wikipedia article List of states with nuclear weapons; together the nine nuclear-armed states hold %s by those estimates, %s of them deployed. The United States made the first test, Trinity, on 16 July 1945, and North Korea the most recent first test, in 2006. Israel is believed to have had nuclear weapons since around 1967, but it has never openly tested them or formally acknowledged having them. The article gives a peak of 70,300 active weapons in the world in 1986.' % ('{:,}'.format(tot), '{:,}'.format(dep)),
        'Every row comes from two tables in the English Wikipedia article List of states with nuclear weapons (revision of 14 December 2026), read on %s. Except for Russia and the United States, whose forces are checked under treaties, the article says the warhead numbers are estimates. The total of %s is added up here from the nine rows; the article\u2019s introduction gives a larger world total for 2026 from the Federation of American Scientists, 12,187 warheads, of which about 3,912 are active. Test counts are written as the article writes them.' % (READ, '{:,}'.format(tot)),
        [{'id': 'tr-nuclear', 'heading': 'The nine nuclear-armed states', 'note': 'In order of first test. Tap a column to sort.', 'sort': None,
          'cols': [{'k': 'where', 'label': 'Country', 'link': 'wp'}, {'k': 'tot', 'label': 'Warheads', 'num': True, 'best': 'max'}, {'k': 'dep', 'label': 'Deployed', 'num': True}, {'k': 'first', 'label': 'First test', 'sortk': 'fk'}, {'k': 'site', 'label': 'Test site'}, {'k': 'npt', 'label': 'Non-Proliferation Treaty'}, {'k': 'ctbt', 'label': 'Test-Ban Treaty'}, {'k': 'tests', 'label': 'Tests', 'sortk': 'tk'}], 'rows': N},
         {'id': 'tr-nuclear-shared', 'heading': 'US weapons kept in other countries', 'note': 'Estimated weapons at each base, as the article gives them.', 'sort': None,
          'cols': [{'k': 'where', 'label': 'Country'}, {'k': 'base', 'label': 'Base', 'link': 'wp'}, {'k': 'n', 'label': 'Estimated', 'num': True}], 'rows': SH}],
        [('war-armed-forces.html', 'Armed Forces'), ('war-military-spending.html', 'Military Spending')], [WP('List of states with nuclear weapons')]))

# ---- Arms industry: SIPRI tables (revision of 8 Dec 2026)
h = raw('wp-arms-industry')
if h:
    tb = HT.tables(h)
    hd = [[T(x[1]) for x in t[0]] for t in tb[:4]]
    assert hd[0] == ['2021-2025, rank', 'Exporter', 'Share of global arms exports, (%)'] and hd[1] == ['1950–2025, rank', 'Supplier', 'Arms export, (in billion TIV)']
    assert hd[2] == ['2021-2025, rank', 'Importer', 'Share of global arms imports, (in %)'] and hd[3] == ['2025 rank', 'Company name', 'Arms revenue, (US$ billions)', '% of total revenue, from arms']
    def two(t, key):
        return [{'rank': int(T(r[0][1])), 'name': T(r[1][1]), 'wp': link(r[1][0]), key: num(r[2][1])} for r in t[1:]]
    EX = two(tb[0], 'pc'); HI = two(tb[1], 'tiv'); IM = two(tb[2], 'pc')
    CO = [{'rank': int(T(r[0][1])), 'name': T(r[1][1]), 'wp': link(r[1][0]), 'rev': num(r[2][1]), 'pc': num(r[3][1])} for r in tb[3][1:]]
    assert len(EX) == len(HI) == len(IM) == 10 and len(CO) == 20
    assert EX[0]['name'] == 'United States' and EX[0]['pc'] == 42 and EX[1]['name'] == 'France' and IM[0]['name'] == 'Ukraine' and IM[0]['pc'] == 9.7 and IM[1]['name'] == 'India'
    assert CO[0]['name'] == 'Lockheed Martin' and CO[0]['rev'] == 68.29 and CO[0]['pc'] == 91 and max(CO, key=lambda x: x['pc'])['name'] == 'Rheinmetall'
    print('  arms', len(EX), len(HI), len(IM), len(CO))
    room(spec('war-arms-trade', 'The Arms Trade', 'The largest arms exporters and importers of 2021\u20132025, the largest exporters since 1950, and the 20 largest arms-making companies of 2025, from SIPRI figures in the English Wikipedia article Arms industry.',
        'The United States made 42% of the world\u2019s arms exports in 2021\u20132025, by figures from the Stockholm International Peace Research Institute (SIPRI) in the English Wikipedia article Arms industry; France came second with 9.8%. Ukraine was the largest importer, with 9.7% of the world\u2019s arms imports, ahead of India with 8.2%. The article reports that Europe\u2019s arms imports more than trebled from 2016\u201320 to 2021\u201325. Lockheed Martin had the largest arms revenue of any company in 2025, US$68.29 billion, 91% of its total revenue.',
        'Every row comes from four tables in the English Wikipedia article Arms industry (revision of 8 December 2026), read on %s; the article draws them from SIPRI. Shares are percentages of world arms exports or imports over the five years. Exports since 1950 are in SIPRI\u2019s trend-indicator values (TIV), which the article explains are based on the known production costs of weapons and measure the transfer of military resources, not the money paid; the article labels the column in billions of TIV.' % READ,
        [{'id': 'tr-arms-exp', 'heading': 'Largest exporters, 2021\u20132025', 'note': 'Share of world arms exports, %.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Exporter', 'link': 'wp'}, {'k': 'pc', 'label': 'Share, %', 'num': True, 'dec': 1, 'best': 'max'}], 'rows': EX},
         {'id': 'tr-arms-imp', 'heading': 'Largest importers, 2021\u20132025', 'note': 'Share of world arms imports, %.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Importer', 'link': 'wp'}, {'k': 'pc', 'label': 'Share, %', 'num': True, 'dec': 1, 'best': 'max'}], 'rows': IM},
         {'id': 'tr-arms-hist', 'heading': 'Largest exporters since 1950', 'note': 'Arms exports 1950\u20132025 in trend-indicator values, as the article gives them.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Supplier', 'link': 'wp'}, {'k': 'tiv', 'label': 'Exports, TIV', 'num': True, 'best': 'max'}], 'rows': HI},
         {'id': 'tr-arms-co', 'heading': 'The 20 largest arms companies, 2025', 'note': 'Arms revenue in US$ billions, and the share of each company\u2019s revenue that comes from arms.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Company', 'link': 'wp'}, {'k': 'rev', 'label': 'Arms revenue, US$ bn', 'num': True, 'dec': 2, 'best': 'max'}, {'k': 'pc', 'label': 'Share from arms, %', 'num': True}], 'rows': CO}],
        [('war-military-spending.html', 'Military Spending'), ('war-nuclear-arsenals.html', 'The Nuclear-Armed States')], [WP('Arms industry')]))
