"""T33-P3 Wing 05 (World & Cultures: 195 Nations) rooms, from English Wikipedia articles read through Firecrawl on
22 December 2026 and saved as HTML in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are
never typed in by hand. Counts in the ledes are counted from the rows."""
import os, re, json, sys
from collections import Counter
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import htmltable as HT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def raw(n):
    p = os.path.join(RAW, n + '.html'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 5, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None
def num(s):
    m = re.search(r'\d[\d,]*(\.\d+)?', s or ''); return float(m.group().replace(',', '')) if m else None

# ---- Land borders (revision of 21 Dec 2026)
h = raw('wp-list-of-countries-and-territories-by-number-of-land-borders')
if h:
    t = HT.tables(h)[1]
    assert [x[1] for x in t[1][1:5]] == ['km', 'mi', 'No. of distinct land borders', 'No. of distinct land neighbours']
    rows = []
    for r in t[2:]:
        c = [T(x[1]) for x in r]
        rows.append({'name': re.split(r'\s*\u2192', c[0])[0].strip(), 'wp': link(r[0][0]), 'km': num(c[1]), 'borders': int(c[3]), 'nb': int(c[4]), 'list': c[5]})
    assert len(rows) == 208 and all(x['km'] is not None for x in rows)
    none = sum(1 for x in rows if x['nb'] == 0)
    most = [x['name'] for x in rows if x['nb'] == max(y['nb'] for y in rows)]
    longest = max(rows, key=lambda x: x['km'])
    print('  borders', len(rows), none, most, longest['name'], longest['km'])
    assert most == ['China', 'Russia'] and none == 41 and all(n in [x['name'] for x in rows if x['nb'] == 0] for n in ('Japan', 'Iceland', 'Cuba', 'New Zealand'))
    room(spec('world-land-borders', 'Land Borders', 'The land borders of 208 countries and territories: how long they are in total, how many separate borders and neighbours each has, and who the neighbours are, from the English Wikipedia list.',
        'China and Russia each share a land border with %d neighbours, more than any other country in the English Wikipedia article List of countries and territories by number of land borders. At the other end, %d of the %d countries and territories listed have no land neighbour at all, among them Japan, Iceland, Cuba and New Zealand. %s has the longest land border in total, %s km.' % (max(x['nb'] for x in rows), none, len(rows), longest['name'], '{:,}'.format(int(longest['km']))),
        'Every row comes from the table \u201cLand borders\u201d in the English Wikipedia article List of countries and territories by number of land borders (revision of 21 December 2026), read on %s. The article counts borders along lakes and rivers as land borders, but not links made only by bridges, causeways or tunnels, such as the Channel Tunnel. A country can have more separate borders than neighbours when enclaves or exclaves split one border into several. Some entries, such as France or the Kingdom of Denmark, count their overseas territories with them, as the article does.' % READ,
        [{'id': 'tr-borders', 'heading': 'Countries and territories by land borders', 'note': 'In alphabetical order. Tap a column to rank by it.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Country or territory', 'link': 'wp'}, {'k': 'km', 'label': 'Total land borders, km', 'num': True, 'best': 'max', 'dec': 2},
                   {'k': 'borders', 'label': 'Separate borders', 'num': True}, {'k': 'nb', 'label': 'Neighbours', 'num': True, 'best': 'max'}, {'k': 'list', 'label': 'Neighbours and border lengths'}], 'rows': rows}],
        [('world-capitals.html', 'Capitals by Population'), ('countries.html', '195 Nations')], [WP('List of countries and territories by number of land borders')]))

# ---- National capitals by population (revision of 24 Sep 2026)
h = raw('wp-list-of-national-capitals-by-population')
if h:
    t = HT.tables(h)[0]
    assert [x[1] for x in t[0]] == ['Country / dependency', 'Capital', 'Population', '% of, country', 'Source']
    rows = []
    for r in t[1:]:
        c = [T(x[1]) for x in r]
        cap = c[1].split('">')[-1].strip()
        rows.append({'country': c[0], 'wp': link(r[0][0]), 'capital': cap, 'capwp': link(r[1][0]), 'pop': c[2], 'pk': num(c[2]), 'share': c[3], 'sk': num(c[3]) if '%' in c[3] else None, 'year': c[4]})
    assert len(rows) == 238 and all(x['pk'] is not None for x in rows)
    big = max(rows, key=lambda x: x['pk'])
    over10 = sum(1 for x in rows if x['pk'] >= 10_000_000)
    print('  capitals', len(rows), big['capital'], big['pop'], over10)
    assert big['capital'] == 'Beijing' and over10 == 7
    room(spec('world-capitals', 'Capitals by Population', 'The capitals of 238 countries and dependencies ranked by the number of people living in the official capital area, with each capital\u2019s share of its country\u2019s population, from the English Wikipedia list.',
        'Beijing is the most populous national capital in the English Wikipedia article List of national capitals by population, with %s people in the official capital area. %s capitals in the list have 10 million people or more. The figures count only the official capital area, as the article notes, and leave out the wider metropolitan district.' % (big['pop'], {7: 'Seven'}.get(over10, str(over10))),
        'Every row comes from the main table in the English Wikipedia article List of national capitals by population (revision of 24 September 2026), read on %s. The Year column is the year of each population figure, as the article gives it, so the figures are from different years. Where a country has more than one capital, or a capital in law and another in practice, the article lists both and so does this room.' % READ,
        [{'id': 'tr-capitals', 'heading': 'National capitals by population', 'note': 'Ranked from most to fewest people, as in the article. Tap a column to sort by it.', 'sort': 'pk', 'dir': 'desc',
          'cols': [{'k': 'capital', 'label': 'Capital', 'link': 'capwp'}, {'k': 'country', 'label': 'Country or dependency', 'link': 'wp'}, {'k': 'pop', 'label': 'Population', 'sortk': 'pk'},
                   {'k': 'share', 'label': 'Share of country', 'sortk': 'sk'}, {'k': 'year', 'label': 'Year'}], 'rows': rows}],
        [('world-land-borders.html', 'Land Borders'), ('countries.html', '195 Nations')], [WP('List of national capitals by population')]))

# ---- Elevation extremes by country (revision of 17 Dec 2026)
h = raw('wp-list-of-elevation-extremes-by-country')
if h:
    t = HT.tables(h)[0]
    assert [x[1] for x in t[0]] == ['Country or region', 'Highest point', 'Maximum elevation', 'Lowest point', 'Minimum elevation', 'Elevation span']
    def clean(s): return T(s.split('">')[-1])
    def metres(s):
        s = clean(s).replace('\u2212', '-')
        if 'sea level' in s.lower(): return 0.0
        m = re.match(r'(-?[\d,]+(\.\d+)?)\s*m', s); return float(m.group(1).replace(',', '')) if m else None
    rows, earth = [], None
    for r in t[1:]:
        c = [clean(x[1]) for x in r]
        row = {'name': c[0], 'wp': link(r[0][0]), 'high': c[1], 'hwp': link(r[1][0]), 'hm': metres(r[2][1]), 'low': c[3], 'lm': metres(r[4][1]), 'span': metres(r[5][1])}
        assert None not in (row['hm'], row['lm'], row['span']), c
        if c[0] == 'Earth': earth = row; continue
        rows.append(row)
    lowhigh = min(rows, key=lambda x: x['hm']); highlow = max(rows, key=lambda x: x['lm'])
    below = sum(1 for x in rows if x['lm'] < 0)
    print('  elev', len(rows), earth['high'], lowhigh['name'], lowhigh['hm'], highlow['name'], highlow['lm'], below)
    assert earth and earth['hm'] == 8849 and earth['lm'] == -440 and [x['hm'] for x in rows if x['name'] == 'Maldives'] == [5] and len(rows) == 253 and highlow['name'] == 'Lesotho' and highlow['lm'] == 1400
    room(spec('world-elevation-extremes', 'Highest and Lowest Points', 'The highest and lowest point of 253 countries, territories and regions, with their elevations and the difference between them, from the English Wikipedia list of elevation extremes by country.',
        'The highest and lowest points on land are Mount Everest, 8,849 metres above sea level, and the shore of the Dead Sea, 440 metres below it, according to the English Wikipedia article List of elevation extremes by country. Lesotho has the highest low point of any country, 1,400 metres up, and the Maldives\u2019 highest point is just 5 metres above the sea. The article’s introduction gives China the greatest range of any single country, 9,002 metres from top to bottom. In all, %d places in the table have a lowest point below sea level.' % below,
        'Every row comes from the sortable table in the English Wikipedia article List of elevation extremes by country (revision of 17 December 2026), read on %s; the table\u2019s own row for the whole Earth is used in the introduction and left out of the list. Elevations are given in metres as the article gives them; \u201csea level\u201d counts as 0 when sorting. Where the article adds a note about a disputed or uncertain figure, the figure is shown without the note.' % READ,
        [{'id': 'tr-elev', 'heading': 'Highest and lowest points', 'note': 'In alphabetical order. Tap a column to rank by it.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Country or region', 'link': 'wp'}, {'k': 'high', 'label': 'Highest point', 'link': 'hwp'}, {'k': 'hm', 'label': 'Height, m', 'num': True, 'best': 'max'},
                   {'k': 'low', 'label': 'Lowest point'}, {'k': 'lm', 'label': 'Lowest, m', 'num': True}, {'k': 'span', 'label': 'Difference, m', 'num': True, 'best': 'max'}], 'rows': rows}],
        [('world-land-borders.html', 'Land Borders'), ('world-capitals.html', 'Capitals by Population')], [WP('List of elevation extremes by country')]))
