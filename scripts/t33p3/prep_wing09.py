"""T33-P3 Wing 09 (At the Table) rooms from English Wikipedia articles read through Firecrawl on 22 December 2026 and
saved as HTML in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are never typed in by hand.
Shares of world coffee output are computed from the article's own World row."""
import os, re, json, sys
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
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,')
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None
def num(t):
    x = re.search(r'\d[\d,]*(?:\.\d+)?', t or ''); return float(x.group().replace(',', '')) if x else None

# ---- Coffee (revision of 9 May 2026; FAOSTAT figures for 2023)
h = raw('wp-list-of-countries-by-coffee-production')
if h:
    t = HT.tables(h)[0]
    assert 'green coffee production' in h[h.find('<table'):h.find('<table') + 400] and '2023' in h[h.find('<table'):h.find('<table') + 400]
    world = None; rows = []
    for r in t[1:]:
        name, v = T(r[0][1]), num(r[1][1])
        if name == 'World': world = v; continue
        rows.append({'name': name, 'wp': link(r[0][0]), 't': v})
    for i, x in enumerate(rows): x['share'] = round(100 * x['t'] / world, 2); x['rank'] = i + 1
    top5 = sum(x['t'] for x in rows[:5])
    print('  coffee', len(rows), world, rows[0], rows[1]['name'], round(100 * top5 / world, 1))
    assert rows[0]['name'] == 'Brazil' and rows[1]['name'] == 'Vietnam' and world == 11064205
    room(spec('food-coffee-production', 'Coffee Producers', 'The %d countries in the English Wikipedia list of countries by coffee production, with the green coffee each produced in 2023 and its share of the world total.' % len(rows),
        'The world produced {:,} tonnes of green coffee in 2023, according to the FAOSTAT figures in the English Wikipedia list. Brazil produced {:,}, about {:.0f}% of it, and Vietnam {:,}. The five largest producers together made {:.0f}%.'.format(int(world), int(rows[0]['t']), rows[0]['share'], int(rows[1]['t']), 100 * top5 / world),
        'Every row comes from the table \u201cMajor countries for green coffee production \u2013 2023\u201d in the English Wikipedia article List of countries by coffee production (revision of 9 May 2026), read on %s; the article cites FAOSTAT. The share of the world total is worked out here from the table\u2019s own World row of %s tonnes. Added together, the %d countries come to %s tonnes.' % (READ, '{:,}'.format(int(world)), len(rows), '{:,}'.format(int(sum(x['t'] for x in rows)))),
        [{'id': 'tr-coffee', 'heading': 'Green coffee produced in 2023', 'note': 'Largest first. Tap a heading to sort.', 'sort': 't', 'dir': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Country', 'link': 'wp'}, {'k': 't', 'label': 'Tonnes', 'num': True, 'best': 'max'}, {'k': 'share', 'label': '% of world', 'num': True, 'dec': 2}], 'rows': rows}],
        [('food-wine-production.html', 'Wine Producers'), ('flavour-lab.html', 'Flavour Lab')], [WP('List of countries by coffee production')]))

# ---- Wine (List of wine-producing regions, revision of 18 Dec 2026; FAO figures for 2021)
h = raw('wp-list-of-wine-producing-regions')
if h:
    t = HT.tables(h)[0]
    assert 'Wine production by country in 2021' in re.sub(r'<[^>]+>', ' ', h[h.find('<table'):h.find('<table') + 600]).replace('  ', ' ')
    rows = []
    for i, r in enumerate(t[1:]):
        rows.append({'rank': i + 1, 'name': T(r[0][1]), 'wp': link(r[0][0]), 't': num(r[1][1])})
    tot = sum(x['t'] for x in rows)
    print('  wine', len(rows), rows[:5], tot)
    assert [x['name'] for x in rows[:5]] == ['Italy', 'France', 'Spain', 'United States', 'China']
    room(spec('food-wine-production', 'Wine Producers', 'The %d countries in the English Wikipedia table of wine production by country in 2021, with the tonnes of wine each made.' % len(rows),
        'Italy made {:,} tonnes of wine in 2021, the most of any country in the English Wikipedia table; France made {:,} and Spain {:,}, followed by the United States and China. The article gives the world total, from the Food and Agriculture Organization, as 27 million tonnes, and says the 15 largest producers made over 90% of it.'.format(int(rows[0]['t']), int(rows[1]['t']), int(rows[2]['t'])),
        'Every row comes from the table \u201cWine production by country in 2021\u201d in the English Wikipedia article List of wine-producing regions (revision of 18 December 2026), read on %s; the article says the 2021 figures are the FAO\u2019s. The article adds that wine grapes mostly grow between 30 and 50 degrees of latitude, north and south, typically where the climate is Mediterranean.' % READ,
        [{'id': 'tr-wine', 'heading': 'Wine made in 2021', 'note': 'Largest first. Tap a heading to sort.', 'sort': 't', 'dir': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Country', 'link': 'wp'}, {'k': 't', 'label': 'Tonnes', 'num': True, 'best': 'max'}], 'rows': rows}],
        [('food-coffee-production.html', 'Coffee Producers'), ('food-national-dishes.html', 'National Dishes')], [WP('List of wine-producing regions')]))

# ---- National dishes (National dish, revision of 8 Dec 2026), section "By country"
h = raw('wp-national-dish')
if h:
    a = h.find('id="By_country"'); b = h.find('id="Latin_American_dishes"'); seg = h[a:b]
    top = []; depth = 0; start = None
    for m in re.finditer(r'<(/?)(ul|li)\b[^>]*>', seg):
        close, tag = m.group(1), m.group(2)
        if tag == 'ul': depth += -1 if close else 1
        elif not close and depth == 1: start = m.end()
        elif close and depth == 1 and start is not None: top.append(seg[start:m.start()]); start = None
    def item(html, within):
        place, _, dishes = HT.text(html).partition(':')
        place = re.sub(r'^cuisine of ', '', T(place))
        k = 0; tag = False
        for k, ch in enumerate(html):
            if ch == '<': tag = True
            elif ch == '>': tag = False
            elif ch == ':' and not tag: break
        head, tail = html[:k], html[k + 1:]
        L = HT.links(tail)
        return {'name': place, 'wp': link(head), 'dishes': T(dishes)[:1].upper() + T(dishes)[1:], 'n': len([d for d in T(dishes).split(',') if d.strip()]), 'in': within,
                'dwp': 'https://en.wikipedia.org/wiki/' + L[0] if L else None}
    rows = []
    for l in top:
        main = re.sub(r'<ul.*', '', l, flags=re.S); rows.append(item(main, ''))
        for s in re.findall(r'<li[^>]*>(.*?)</li>', l[l.find('<ul'):] if '<ul' in l else '', re.S): rows.append(item(s, rows[-1]['name'] if not rows[-1]['in'] else rows[-1]['in']))
    nat = [x for x in rows if not x['in']]; sub = [x for x in rows if x['in']]
    print('  dishes', len(nat), len(sub), nat[0], [x['name'] for x in sub])
    assert nat[0]['name'] == 'Afghanistan' and any(x['name'] == 'United States' for x in nat) and len(nat) == 179
    room(spec('food-national-dishes', 'National Dishes', 'The dishes suggested as national dishes for %d countries and territories in the English Wikipedia article National dish, with %d more for regions within them.' % (len(nat), len(sub)),
        'The dish suggested for Afghanistan is kabuli palaw; for Spain it is tortilla de patatas, and for Valencia, within Spain, paella. The English Wikipedia article National dish lists dishes suggested for %d countries and territories, and %d regions within them. It notes that some countries, such as Mexico, China and India, have no single national dish, even unofficially.' % (len(nat), len(sub)),
        'Every row comes from the section \u201cBy country\u201d of the English Wikipedia article National dish (revision of 8 December 2026), read on %s. The article says this is not a definitive list but a list of some foods that have been suggested as national dishes, and that choosing one can stir strong feelings. Places and dishes are written as the article writes them; a region is shown with the country the article lists it under.' % READ,
        [{'id': 'tr-dishes', 'heading': 'Dishes by country', 'note': 'In the article\u2019s order, A to Z. Type a dish such as couscous in the filter box to see every place that claims it.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Country or region', 'link': 'wp'}, {'k': 'in', 'label': 'Within'}, {'k': 'dishes', 'label': 'Suggested dishes'}], 'rows': rows}],
        [('culture-culinary.html', 'Culinary Culture'), ('food-wine-production.html', 'Wine Producers')], [WP('National dish')]))
