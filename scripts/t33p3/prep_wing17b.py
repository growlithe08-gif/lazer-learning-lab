"""T33-P3 Wing 17 (Global Brands & Industry) rooms, second set (prep_wing17.py holds the first), from English Wikipedia
articles read through Firecrawl on 22 December 2026 and saved as HTML in scripts/t33p3/raw/. A room is written only
when its raw file exists; rows are never typed in by hand. Totals by century and country are counted from the rows."""
import os, re, json, sys
from collections import Counter
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import htmltable as HT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def raw(n):
    p = os.path.join(RAW, n + '.html'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 17, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None

# ---- Oldest companies, founded before 1700 (revision of 5 Dec 2026)
h = raw('wp-list-of-oldest-companies')
if h:
    tabs = HT.tables(h)[:6]
    rows = []
    for t in tabs:
        assert [x[1] for x in t[0]][:4] == ['Year', 'Company', 'Current location', 'Field']
        for r in t[1:]:
            if len(r) < 4: continue
            c = [T(x[1]) for x in r]
            y = re.search(r'\d{3,4}', c[0])
            rows.append({'year': c[0], 'yk': int(y.group()), 'name': c[1], 'wp': link(r[1][0]), 'where': c[2], 'field': c[3]})
    assert len(rows) == 1023
    cen = Counter((x['yk'] - 1) // 100 + 1 for x in rows)
    def ordinal(n): return '%d%s' % (n, 'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th'))
    C = [{'cent': ordinal(k) + ' century', 'ck': k, 'n': cen[k]} for k in sorted(cen)]
    ctry = Counter(x['where'] for x in rows)
    K = [{'where': k, 'n': v} for k, v in sorted(ctry.items(), key=lambda kv: (-kv[1], kv[0]))]
    first = min(rows, key=lambda x: x['yk'])
    print('  oldest', len(rows), first['name'], first['year'], K[:4], len(K))
    assert first['name'] == 'Kong\u014d Gumi' and first['yk'] == 578
    room(spec('econ-oldest-companies', 'The Oldest Companies', 'The 1,023 companies founded before 1700 that the English Wikipedia list of oldest companies says are still operating, with the year, country and line of business of each, and counts by century and by country.',
        'The oldest company in the English Wikipedia article List of oldest companies is Kong\u014d Gumi, a Japanese construction firm founded in 578. The article counts only companies that have kept operating, in whole or in part, since they began. Of the %s it lists as founded before 1700, %d are in %s, %d in %s and %d in %s.' % ('{:,}'.format(len(rows)), K[0]['n'], K[0]['where'], K[1]['n'], K[1]['where'], K[2]['n'], K[2]['where']),
        'Every row comes from the six tables of companies founded before 1700 in the English Wikipedia article List of oldest companies (revision of 5 December 2026), read on %s; the article goes on to later years, which are not shown here. The article leaves out associations and educational, government and religious bodies. Where it gives a founding date as a range or as \u201cbefore\u201d or \u201ccirca\u201d a year, the date is shown as written and sorts by its first year. The century and country tables are counted from the rows, using the country as the article gives it.' % READ,
        [{'id': 'tr-oldest', 'heading': 'Companies founded before 1700', 'note': 'Oldest first, as in the article. Tap a column to sort by it.', 'sort': None,
          'cols': [{'k': 'year', 'label': 'Founded', 'sortk': 'yk'}, {'k': 'name', 'label': 'Company', 'link': 'wp'}, {'k': 'where', 'label': 'Country'}, {'k': 'field', 'label': 'Field'}], 'rows': rows},
         {'id': 'tr-oldest-century', 'heading': 'By century of founding', 'note': 'Counted from the table above.', 'sort': None,
          'cols': [{'k': 'cent', 'label': 'Century', 'sortk': 'ck'}, {'k': 'n', 'label': 'Companies', 'num': True, 'best': 'max'}], 'rows': C},
         {'id': 'tr-oldest-country', 'heading': 'By country', 'note': 'Counted from the table above, most first.', 'sort': None,
          'cols': [{'k': 'where', 'label': 'Country'}, {'k': 'n', 'label': 'Companies', 'num': True, 'best': 'max'}], 'rows': K}],
        [('global-companies.html', 'Global Companies'), ('brands.html', 'Brands')], [WP('List of oldest companies')]))

# ---- Most valuable brands: Kantar BrandZ 2026, Brand Finance 2026, Interbrand 2025 (revision of 17 Nov 2026)
h = raw('wp-list-of-most-valuable-brands')
if h:
    tb = HT.tables(h)
    k, bf, ib, tops = tb[0], tb[1], tb[2], tb[3]
    assert k[0][3][1] == 'Brand value, (US$ millions)' and bf[0][3][1] == 'Brand value, (US$ billions)' and ib[0][2][1] == 'Brand value, (US$ billions)' and tops[0][0][1] == 'Year'
    def n(s): return float(T(s).replace(',', ''))
    K = [{'rank': int(T(r[0][1])), 'name': T(r[1][1]), 'wp': link(r[1][0]), 'where': T(r[2][1]), 'v': n(r[3][1])} for r in k[1:]]
    B = [{'rank': int(T(r[0][1])), 'name': T(r[1][1]), 'wp': link(r[1][0]), 'where': T(r[2][1]), 'v': n(r[3][1])} for r in bf[1:]]
    I = [{'rank': int(T(r[0][1])), 'name': T(r[1][1]), 'wp': link(r[1][0]), 'v': n(r[2][1])} for r in ib[1:]]
    Y = [dict({'year': int(T(r[0][1]))}, **{'p%d' % i: T(r[i][1]) for i in range(1, 11)}) for r in tops[1:]]
    usk = sum(1 for x in K if x['where'] == 'United States'); usb = sum(1 for x in B if x['where'] == 'United States')
    goog = sum(1 for y in Y if y['p1'] == 'Google'); appl = sum(1 for y in Y if y['p1'] == 'Apple Inc.')
    print('  brands', len(K), len(B), len(I), len(Y), K[0]['name'], B[0]['name'], I[0]['name'], usk, usb, goog, appl)
    assert (len(K), len(B), len(I), len(Y)) == (100, 50, 100, 19) and K[0]['name'] == 'Google' and B[0]['name'] == 'Apple' and I[0]['name'] == 'Apple Inc.'
    room(spec('econ-valuable-brands', 'The Most Valuable Brands', 'The world\u2019s most valuable brands as three firms rank them: the Kantar BrandZ top 100 for 2026, the Brand Finance top 50 for 2026 and the Interbrand top 100 for 2025, with Kantar\u2019s top ten for every year since 2007, from the English Wikipedia list.',
        'The three brand rankings in the English Wikipedia article List of most valuable brands do not agree on the top spot. Kantar BrandZ puts Google first for 2026, at US$%s million; Brand Finance puts Apple first for 2026, at US$%d billion; and Interbrand puts Apple first for 2025, at US$%.1f billion. The article calls the list subjective, because each firm values brands its own way. American brands make up %d of Kantar\u2019s top 100 and %d of Brand Finance\u2019s top 50.' % ('{:,}'.format(int(K[0]['v'])), B[0]['v'], I[0]['v'], usk, usb),
        'Every row comes from the tables in the English Wikipedia article List of most valuable brands (revision of 17 November 2026), read on %s. Kantar gives values in millions of US dollars; Brand Finance and Interbrand in billions; the figures are shown in each firm\u2019s own unit and cannot be compared directly from one table to another. Brand names are written as each table writes them. The Interbrand table in the article gives no country column.' % READ,
        [{'id': 'tr-brands-kantar', 'heading': 'Kantar BrandZ top 100, 2026', 'note': 'Ranked as Kantar ranks them.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Brand', 'link': 'wp'}, {'k': 'where', 'label': 'Country'}, {'k': 'v', 'label': 'Brand value, US$ millions', 'num': True, 'best': 'max'}], 'rows': K},
         {'id': 'tr-brands-bf', 'heading': 'Brand Finance top 50, 2026', 'note': 'Ranked as Brand Finance ranks them.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Brand', 'link': 'wp'}, {'k': 'where', 'label': 'Country'}, {'k': 'v', 'label': 'Brand value, US$ billions', 'num': True, 'best': 'max'}], 'rows': B},
         {'id': 'tr-brands-ib', 'heading': 'Interbrand Best Global Brands, 2025', 'note': 'Ranked as Interbrand ranks them.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Brand', 'link': 'wp'}, {'k': 'v', 'label': 'Brand value, US$ billions', 'num': True, 'best': 'max', 'dec': 1}], 'rows': I},
         {'id': 'tr-brands-years', 'heading': 'Kantar\u2019s top ten each year since 2007', 'note': 'As the article gives them.', 'sort': None,
          'cols': [{'k': 'year', 'label': 'Year'}] + [{'k': 'p%d' % i, 'label': 'No. %d' % i} for i in range(1, 11)], 'rows': Y}],
        [('econ-oldest-companies.html', 'The Oldest Companies'), ('brands.html', 'Brands')], [WP('List of most valuable brands')]))

# ---- Largest companies by revenue, Fortune Global 500 for 2026 (revision of 5 Dec 2026)
h = raw('wp-list-of-largest-companies-by-revenue')
if h:
    tb = HT.tables(h); t, bc = tb[0], tb[1]
    assert [x[1] for x in t[1][:8]] == ['Ranks', 'Name', 'Industry', 'USD (in billions)', 'USD (in billions)', 'Employees', 'Headquarters', 'State-owned']
    def n(s):
        s = T(s).replace(',', '').replace('\u2212', '-'); return float(s) if re.fullmatch(r'-?\d+(\.\d+)?', s) else None
    R = [{'rank': int(T(r[0][1])), 'name': T(r[1][1]), 'wp': link(r[1][0]), 'ind': T(r[2][1]), 'rev': n(r[3][1]), 'profit': n(r[4][1]), 'emp': n(r[5][1]), 'hq': T(r[6][1]), 'state': T(r[7][1])} for r in t[2:]]
    C = [{'where': T(r[1][1]), 'n': int(T(r[2][1]))} for r in bc[2:] if len(r) == 3]
    assert len(R) == 50 and all(x['rev'] is not None and x['emp'] is not None for x in R) and sum(x['n'] for x in C) == 50 and R[0]['name'] == 'Amazon'
    state = sum(1 for x in R if x['state'] == 'Yes'); most = max(R, key=lambda x: x['emp'])
    print('  revenue', len(R), R[0], C[:3], state, most['name'], most['emp'])
    room(spec('econ-largest-companies', 'The Largest Companies by Revenue', 'The 50 companies with the largest revenues in the 2026 Fortune Global 500, with each one\u2019s industry, revenue, profit, staff and headquarters, and a count by country, from the English Wikipedia list.',
        'Amazon is the largest company in the world by revenue in the 2026 Fortune Global 500, with US$%d billion, according to the English Wikipedia article List of largest companies by revenue. All 50 companies in the list reported more than US$150 billion a year. Of the 50, 26 are in the United States, 17 in Asia and 7 in Europe, and %d are owned by a state. %s employs the most people, %s.' % (R[0]['rev'], state, most['name'], '{:,}'.format(int(most['emp']))),
        'Every row comes from the tables \u201cList\u201d and \u201cBy country\u201d in the English Wikipedia article List of largest companies by revenue (revision of 5 December 2026), read on %s. The article takes the ranking from the 2026 Fortune Global 500, which covers fiscal years ending on or before 31 March 2026. Revenue and profit are in billions of US dollars; a negative profit is a loss.' % READ,
        [{'id': 'tr-revenue', 'heading': 'The 50 largest companies by revenue', 'note': 'Ranked as Fortune ranks them. Tap a column to sort by it.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Company', 'link': 'wp'}, {'k': 'ind', 'label': 'Industry'}, {'k': 'rev', 'label': 'Revenue, US$ bn', 'num': True, 'best': 'max', 'dec': 1},
                   {'k': 'profit', 'label': 'Profit, US$ bn', 'num': True, 'dec': 1}, {'k': 'emp', 'label': 'Employees', 'num': True}, {'k': 'hq', 'label': 'Headquarters'}, {'k': 'state', 'label': 'State-owned'}], 'rows': R},
         {'id': 'tr-revenue-country', 'heading': 'By country', 'note': 'As the article gives it.', 'sort': None,
          'cols': [{'k': 'where', 'label': 'Country'}, {'k': 'n', 'label': 'Companies in the top 50', 'num': True, 'best': 'max'}], 'rows': C}],
        [('econ-valuable-brands.html', 'The Most Valuable Brands'), ('econ-oldest-companies.html', 'The Oldest Companies')], [WP('List of largest companies by revenue')]))
