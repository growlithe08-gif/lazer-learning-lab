"""T33-P3 Wing 18 (Destinations & Journeys) rooms, from English Wikipedia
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
    return {'slug': slug, 'wing': 18, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None

def num(s):
    s = T(s).replace(',', ''); return float(s) if re.fullmatch(r'\d+(\.\d+)?', s) else None

# ---- World Tourism rankings, UN Tourism Barometer (revision of 20 Dec 2026)
h = raw('wp-world-tourism-rankings')
if h:
    tb = HT.tables(h)
    def yrtab(t, tid, heading, note, unit):
        hd = [T(x[1]) for x in t[0]]; yrs = [y for y in hd[1:] if re.fullmatch(r'\d{4}', y)]
        rows = []
        for r in t[1:]:
            c = [T(x[1]) for x in r]; row = {'name': c[0], 'wp': link(r[0][0])}
            for i, y in enumerate(hd[1:]):
                if re.fullmatch(r'\d{4}', y): row['y' + y] = num(c[i + 1])
            rows.append(row)
        assert len(rows) >= 10 and all(any(row['y' + y] is not None for row in rows) for y in yrs)
        return {'id': tid, 'heading': heading, 'note': note, 'sort': None,
                'cols': [{'k': 'name', 'label': 'Destination', 'link': 'wp'}] + [dict({'k': 'y' + y, 'label': y + ', ' + unit, 'num': True, 'dec': 1}, **({'best': 'max'} if i == 0 else {})) for i, y in enumerate(yrs)], 'rows': rows}
    assert T(tb[0][0][0][1]) == 'Destination' and T(tb[5][0][0][1]) == 'Region' and T(tb[6][0][0][1]) == 'Country'
    tabs = [yrtab(tb[0], 'tr-tour-world', 'The ten most visited countries', 'International arrivals, millions. As the article orders them.', 'm'),
            yrtab(tb[4], 'tr-tour-europe', 'Europe', 'International arrivals, millions. A blank cell is a figure the article gives as pending.', 'm'),
            yrtab(tb[3], 'tr-tour-asia', 'Asia, including West Asia', 'International arrivals, millions.', 'm'),
            yrtab(tb[2], 'tr-tour-americas', 'The Americas', 'International arrivals, millions.', 'm'),
            yrtab(tb[1], 'tr-tour-africa', 'Africa', 'International arrivals, millions.', 'm'),
            yrtab(tb[5], 'tr-tour-receipts', 'Most earned from visitors', 'International tourism receipts, US$ billions.', 'US$ bn'),
            yrtab(tb[6], 'tr-tour-spend', 'Most spent abroad', 'International tourism expenditure, US$ billions.', 'US$ bn')]
    tabs[5]['cols'][0]['label'] = 'Country'; tabs[6]['cols'][0]['label'] = 'Country'
    W = tabs[0]['rows']
    assert W[0]['name'] == 'France' and W[0]['y2024'] == 102 and W[1]['name'] == 'Spain' and tabs[5]['rows'][0]['name'] == 'United States' and tabs[6]['rows'][0]['name'] == 'China'
    print('  tourism', [len(t['rows']) for t in tabs])
    room(spec('travel-tourist-arrivals', 'The Most Visited Countries', 'The countries that receive the most international visitors, overall and in each region, with the countries that earn and spend the most on tourism, from the English Wikipedia article World Tourism rankings.',
        'France received 102.0 million international visitors in 2024, more than any other country, according to the English Wikipedia article World Tourism rankings, which draws on the UN World Tourism Organization\u2019s World Tourism Barometer. Spain came second with 93.8 million and the United States third with 72.4 million. The article gives 1.52 billion international tourists worldwide in 2025, 4.0% more than in 2024. The United States earned the most from visitors in 2025, US$213.0 billion, and travellers from China spent the most abroad, US$254 billion.',
        'Every row comes from the seven tables in the English Wikipedia article World Tourism rankings (revision of 20 December 2026), read on %s. Arrivals are in millions and money in billions of US dollars, as the article gives them; each table has its own years, and a blank cell means the article gives the figure as pending or gives none. The regional tables list ten countries each.' % READ,
        tabs, [('destinations.html', 'Destinations'), ('travel-museums.html', 'The Most Visited Museums')], [WP('World Tourism rankings')]))

# ---- Most-visited museums (revision of 17 Dec 2026)
h = raw('wp-list-of-most-visited-museums')
if h:
    t = HT.tables(h)[0]
    assert [x[1] for x in t[0]] == ['Name', 'Visitors', 'City', 'Country']
    rows = []
    for r in t[1:]:
        c = [T(x[1]) for x in r]
        m = re.match(r'([\d,.]+)\s*(million)?', c[1]); v = float(m.group(1).replace(',', '')) * (1e6 if m.group(2) else 1)
        y = re.search(r'\((\d{4})\)', c[1])
        rows.append({'name': c[0], 'wp': link(r[0][0]), 'v': v, 'yr': y.group(1) if y else '', 'city': c[2], 'where': c[3]})
    assert len(rows) == 82 and rows[0]['name'] == 'Palace Museum' and rows[0]['v'] == 19000000
    rows.sort(key=lambda x: -x['v'])
    cn = Counter(x['where'] for x in rows); C = [{'where': k, 'n': v} for k, v in sorted(cn.items(), key=lambda kv: (-kv[1], kv[0]))]
    lv = [x for x in rows if x['name'].startswith('Louvre')]
    print('  museums', len(rows), rows[:3], C[:3], lv[:1])
    first_out = next(x for x in rows if x['where'] != 'China'); n25 = sum(1 for x in rows if x['yr'] == '2025')
    print('  first outside China', first_out['name'], first_out['v'], n25)
    assert first_out['name'] == 'Louvre'
    room(spec('travel-museums', 'The Most Visited Museums', 'The %d museums in the world with the most visitors, with their latest yearly attendance, city and country, and a count by country, from the English Wikipedia list of most-visited museums.' % len(rows),
        'The Palace Museum in Beijing had 19,000,000 visitors in 2025, more than any other museum in the English Wikipedia article List of most-visited museums, and Beijing\u2019s Summer Palace came second with 17,381,000. The Louvre in Paris is the most visited museum outside China, with 9,000,000. China has %d of the %d museums in the table and the United States %d.' % (cn['China'], len(rows), cn['United States']),
        'Every row comes from the table in the English Wikipedia article List of most-visited museums (revision of 17 December 2026), read on %s. Attendance is the latest figure the article gives, with its year; %d of the figures are for 2025, and the article notes that most figures for Britain and the Asia-Pacific are for financial years, from April to March. The article\u2019s introduction says most palace museums are left out, yet its table includes the Palace Museum and the Summer Palace; the table is shown as it stands. The list is sorted here by attendance.' % (READ, n25),
        [{'id': 'tr-museums', 'heading': 'The most visited museums', 'note': 'Most visitors first. Tap a column to sort by it.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Museum', 'link': 'wp'}, {'k': 'v', 'label': 'Visitors', 'num': True, 'best': 'max'}, {'k': 'yr', 'label': 'Year'}, {'k': 'city', 'label': 'City'}, {'k': 'where', 'label': 'Country'}], 'rows': rows},
         {'id': 'tr-museums-country', 'heading': 'By country', 'note': 'Counted from the table.', 'sort': None,
          'cols': [{'k': 'where', 'label': 'Country'}, {'k': 'n', 'label': 'Museums', 'num': True, 'best': 'max'}], 'rows': C}],
        [('travel-tourist-arrivals.html', 'The Most Visited Countries'), ('art-museums-largest.html', 'The Largest Art Museums')], [WP('List of most-visited museums')]))

# ---- Cities by international visitors (revision of 29 Mar 2026)
h = raw('wp-list-of-cities-by-international-visitors')
if h:
    tb = HT.tables(h)
    yrs = [('2025', 1), ('2024', 1e6), ('2023', 1e6)]
    tabs = []
    for k, (y, div) in enumerate(yrs):
        t = tb[k]; hd = [T(x[1]) for x in t[0]]; assert hd[0] == 'Rank' and hd[3].startswith('Arrivals ' + y)
        rows = [{'rank': int(T(r[0][1])), 'city': T(r[1][1]), 'wp': link(r[1][0]), 'where': T(r[2][1]), 'm': round(num(r[3][1]) / div, 1), 'g': T(r[4][1])} for r in t[1:]]
        assert len(rows) == 10
        tabs.append({'id': 'tr-cityvis-' + y, 'heading': 'The ten most visited cities, ' + y, 'note': 'Euromonitor figures, as the article gives them. Arrivals in millions; growth is against the year before.', 'sort': None,
                     'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'city', 'label': 'City', 'link': 'wp'}, {'k': 'where', 'label': 'Country or territory'}, {'k': 'm', 'label': 'Arrivals, millions', 'num': True, 'dec': 1, 'best': 'max'}, {'k': 'g', 'label': 'Growth'}], 'rows': rows})
    R25 = tabs[0]['rows']; assert R25[0]['city'] == 'Bangkok' and R25[0]['m'] == 30.3 and R25[0]['g'] == '-7%' and R25[1]['city'] == 'Hong Kong' and R25[2]['city'] == 'London'
    assert tabs[1]['rows'][0]['city'] == 'Bangkok' and tabs[1]['rows'][0]['m'] == 32.4 and tabs[2]['rows'][0]['city'] == 'Istanbul'
    t = tb[3]; hd = [T(x[1]) for x in t[0]]
    assert hd[4] == 'Arrivals 2018, (Euromonitor)' and hd[5] == 'Arrivals 2016, (Mastercard)' and hd[7] == 'Income, (billions $), (Mastercard)'
    old = []
    for r in t[1:]:
        c = [T(x[1]) for x in r]
        old.append({'re': int(c[0]) if c[0] else None, 'rm': int(c[1]) if c[1] else None, 'city': c[2], 'wp': link(r[2][0]), 'where': c[3], 'a18': num(c[4]), 'a16': num(c[5]), 'inc': num(c[7])})
    assert len(old) == 140 and old[0]['city'] == 'Hong Kong' and old[0]['a18'] == 29262700
    tabs.append({'id': 'tr-cityvis-old', 'heading': 'The 100 most visited cities in 2016 and 2018, by two counts', 'note': 'Euromonitor counts visitors staying 24 hours or more; Mastercard counts those staying at least one night. A blank cell means the city is not in that ranking.', 'sort': None,
                 'cols': [{'k': 're', 'label': 'Euromonitor rank', 'num': True}, {'k': 'rm', 'label': 'Mastercard rank', 'num': True}, {'k': 'city', 'label': 'City', 'link': 'wp'}, {'k': 'where', 'label': 'Country or territory'}, {'k': 'a18', 'label': 'Arrivals 2018 (Euromonitor)', 'num': True, 'best': 'max'}, {'k': 'a16', 'label': 'Arrivals 2016 (Mastercard)', 'num': True}, {'k': 'inc', 'label': 'Spent, US$ bn (Mastercard)', 'num': True, 'dec': 2}], 'rows': old})
    print('  cityvis', [len(x['rows']) for x in tabs])
    room(spec('travel-city-visitors', 'The Most Visited Cities', 'The ten cities with the most international visitors in 2025, 2024 and 2023 by Euromonitor\u2019s count, and the 100 most visited in 2016 and 2018 by Euromonitor and Mastercard, from the English Wikipedia list of cities by international visitors.',
        'Bangkok received 30.3 million international visitors in 2025, more than any other city by Euromonitor\u2019s count in the English Wikipedia article List of cities by international visitors, though 7% fewer than the year before. Hong Kong came second with 23.2 million and London third with 22.7 million. In 2023 Istanbul led, with 20.2 million. The article explains that Euromonitor and Mastercard define a foreign visitor differently, so their rankings differ.',
        'Every row comes from the four tables in the English Wikipedia article List of cities by international visitors (revision of 29 March 2026), read on %s. The 2024 and 2023 arrivals are given in the article as whole numbers and are shown here in millions. Euromonitor counts each arrival separately, including people who travel more than once a year; Mastercard counts a visitor only after an overnight stay, and leaves out border crossings for cities on a border.' % READ,
        tabs, [('travel-tourist-arrivals.html', 'The Most Visited Countries'), ('time-largest-cities.html', 'The Largest Cities')], [WP('List of cities by international visitors')]))
