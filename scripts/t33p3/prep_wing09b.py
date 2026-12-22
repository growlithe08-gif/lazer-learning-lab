"""T33-P3 Wing 09 (At the Table) rooms, second set (prep_wing09.py holds the first), from English Wikipedia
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
    return {'slug': slug, 'wing': 9, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None

def num(s):
    s = T(s).replace(',', ''); return float(s) if re.fullmatch(r'\d+(\.\d+)?', s) else None

# ---- Cocoa production, FAO 2024 (revision of 30 Apr 2026)
h = raw('wp-list-of-countries-by-cocoa-production')
if h:
    t = HT.tables(h)[0]
    assert [x[1] for x in t[0]] == ['Country', 'Tonnes']
    rows = [{'name': re.sub(r'\s*\(details\)$', '', T(r[0][1])), 'wp': link(r[0][0]), 't': num(r[1][1])} for r in t[1:]]
    assert [x['name'] for x in rows[1:3]] == ['Indonesia', 'Ghana'] and rows[-1]['name'] == 'Suriname' and rows[-1]['t'] == 5 and len(rows) == 57 and all(x['t'] for x in rows) and rows[0]['name'] == 'Ivory Coast' and rows[0]['t'] == 1890442
    tot = sum(x['t'] for x in rows)
    for x in rows: x['share'] = round(100 * x['t'] / tot, 2)
    top4 = sum(x['t'] for x in rows[:4]); africa4 = rows[0]['t'] + rows[2]['t'] + rows[4]['t'] + rows[5]['t']
    print('  cocoa', len(rows), int(tot), round(100 * top4 / tot, 1), [x['name'] for x in rows[:6]])
    room(spec('food-cocoa-production', 'Cocoa Production by Country', 'How many tonnes of cocoa beans each of 57 countries grew in 2024, with each country\u2019s share of the total, from the English Wikipedia list of countries by cocoa production.',
        'Cocoa beans, the main ingredient in chocolate, were grown in 57 countries in 2024, according to figures from the Food and Agriculture Organization of the United Nations quoted in the English Wikipedia article List of countries by cocoa production. Ivory Coast was by far the largest producer, with 1,890,442 tonnes, which the article puts at 36% of the world\u2019s supply, down from 42% the year before. Indonesia came second and Ghana third. Suriname, at the bottom of the table, grew 5 tonnes.',
        'Every row comes from the table in the English Wikipedia article List of countries by cocoa production (revision of 30 April 2026), read on %s; the article\u2019s figures are FAO data for 2024. The share column is counted here from the 57 rows, which add up to %s tonnes, so it can differ a little from the article\u2019s own share for Ivory Coast, which is taken against the FAO world total. The article adds that cocoa is also grown on a few small farms in Japan and Taiwan, which are not in the table.' % (READ, '{:,}'.format(int(tot))),
        [{'id': 'tr-cocoa', 'heading': 'Cocoa beans grown in 2024', 'note': 'Largest first, as the article orders them.', 'sort': 't', 'dir': 'desc',
          'cols': [{'k': 'name', 'label': 'Country', 'link': 'wp'}, {'k': 't', 'label': 'Tonnes', 'num': True, 'best': 'max'}, {'k': 'share', 'label': 'Share of the 57, %', 'num': True, 'dec': 2}], 'rows': rows}],
        [('food-coffee-production.html', 'Coffee Production'), ('flavour-lab.html', 'Flavour Lab')], [WP('List of countries by cocoa production')]))

# ---- Rice production, FAO 2022 (revision of 10 May 2026)
h = raw('wp-list-of-countries-by-rice-production')
if h:
    tb = HT.tables(h)
    t = tb[0]
    assert [x[1] for x in t[0]][:2] == ['Rank', 'Country/region']
    rows = [{'rank': int(T(r[0][1])), 'name': T(r[1][1]), 'wp': link(r[1][0]), 't': num(r[2][1])} for r in t[1:] if re.fullmatch(r'\d+', T(r[0][1]))]
    assert len(rows) == 117 and all(x['t'] is not None for x in rows) and rows[0]['name'] == 'India'
    W = []
    for k in range(1, 8):
        assert [x[1] for x in tb[k][0]] == ['Year', 'Production']
        W += [{'year': int(T(r[0][1])), 't': num(r[1][1])} for r in tb[k][1:]]
    assert [w['year'] for w in W] == list(range(1961, 2023)) and W[-1]['t'] == 776461457
    big = tb[8]; yrs = [x[1] for x in big[0]][1:]
    assert yrs == ['2020', '2010', '2000', '1990', '1980', '1970', '1961']
    B = [dict({'name': T(r[0][1])}, **{'y' + y: num(r[i + 1][1]) for i, y in enumerate(yrs)}) for r in big[1:]]
    assert len(B) == 13 and all(None not in b.values() for b in B)
    J = {b['name']: b for b in B}
    assert all(J['Japan']['y1961'] > J[c]['y1961'] and J['Japan']['y2020'] < J[c]['y2020'] for c in ('Bangladesh', 'Indonesia', 'Vietnam'))
    two = (rows[0]['t'] + rows[1]['t']) / W[-1]['t']
    print('  rice', len(rows), rows[:2], len(W), round(100 * two, 1))
    room(spec('food-rice-production', 'Rice Production by Country', 'How much rice 117 countries and territories grew in 2022, the world\u2019s harvest in every year from 1961 to 2022, and how the largest producers have changed since 1961, from the English Wikipedia list.',
        'The world grew 776,461,457 tonnes of rice in 2022, against 216 million tonnes in 1961, according to Food and Agriculture Organization figures in the English Wikipedia article List of countries by rice production. India grew the most, %s tonnes, just ahead of China with %s; together the two grew %d%% of the world\u2019s rice that year. Japan grew more rice than Bangladesh, Indonesia or Vietnam in 1961, and less than any of them in 2020.' % ('{:,}'.format(int(rows[0]['t'])), '{:,}'.format(int(rows[1]['t'])), round(100 * two)),
        'Every row comes from the tables in the English Wikipedia article List of countries by rice production (revision of 10 May 2026), read on %s. The figures are FAO data for paddy rice, in tonnes; the table of large producers gives million tonnes. The share of India and China is counted here against the article\u2019s world total for 2022.' % READ,
        [{'id': 'tr-rice', 'heading': 'Rice grown in 2022', 'note': 'Ranked as the article ranks them.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Country or territory', 'link': 'wp'}, {'k': 't', 'label': 'Tonnes', 'num': True, 'best': 'max', 'dec': 0}], 'rows': rows},
         {'id': 'tr-rice-big', 'heading': 'Large producers, 1961 to 2020', 'note': 'Million tonnes, as the article gives them.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Country'}] + [{'k': 'y' + y, 'label': y, 'num': True, 'dec': 1} for y in yrs], 'rows': B},
         {'id': 'tr-rice-world', 'heading': 'The world\u2019s rice harvest each year', 'note': 'Tonnes.', 'sort': None,
          'cols': [{'k': 'year', 'label': 'Year'}, {'k': 't', 'label': 'Tonnes', 'num': True, 'best': 'max'}], 'rows': W}],
        [('food-national-dishes.html', 'National Dishes'), ('food-cocoa-production.html', 'Cocoa Production')], [WP('List of countries by rice production')]))

# ---- Potato production, FAO 2016-2022 (revision of 4 Aug 2026)
h = raw('wp-list-of-countries-by-potato-production')
if h:
    t = HT.tables(h)[0]; yrs = [x[1] for x in t[0]][1:]
    assert yrs == ['2022', '2021', '2020', '2019', '2018', '2017', '2016']
    rows = [dict({'name': T(r[0][1]), 'wp': link(r[0][0])}, **{'y' + y: num(r[i + 1][1]) for i, y in enumerate(yrs)}) for r in t[1:]]
    assert len(rows) == 156 and rows[0]['name'] == 'China' and rows[0]['y2022'] == 95570055
    n22 = sum(1 for x in rows if x['y2022'] is not None)
    assert sorted(rows, key=lambda x: -(x['y2022'] or 0))[2]['name'] == 'Ukraine'
    print('  potato', len(rows), n22, [x['name'] for x in rows[:4]])
    room(spec('food-potato-production', 'Potato Production by Country', 'How many tonnes of potatoes 156 countries and territories grew in each year from 2016 to 2022, from the English Wikipedia list of countries by potato production.',
        'The world grew an estimated 374,777,763 tonnes of potatoes in 2022, up 0.3%% on the year before, according to Food and Agriculture Organization figures in the English Wikipedia article List of countries by potato production. China grew the most, a quarter of the total at 25.5%%, followed by India at 15.0%%, and Ukraine came third. The table covers %d countries and territories, %d of them with a figure for 2022.' % (len(rows), n22),
        'Every row comes from the table in the English Wikipedia article List of countries by potato production (revision of 4 August 2026), read on %s. The figures are FAO data in tonnes for each year from 2016 to 2022; a blank cell means the article gives no figure for that year. The article shows dependent territories in italics; here they are listed with the rest.' % READ,
        [{'id': 'tr-potato', 'heading': 'Potatoes grown, 2016 to 2022', 'note': 'In the article\u2019s order. Tap a year to rank by it.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Country or territory', 'link': 'wp'}] + [dict({'k': 'y' + y, 'label': y, 'num': True}, **({'best': 'max'} if y == '2022' else {})) for y in yrs], 'rows': rows}],
        [('food-rice-production.html', 'Rice Production'), ('food-national-dishes.html', 'National Dishes')], [WP('List of countries by potato production')]))
