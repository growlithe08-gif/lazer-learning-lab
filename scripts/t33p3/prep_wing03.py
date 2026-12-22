"""T33-P3 Wing 03 (Wildlife, Fossils & Natural History) rooms from English Wikipedia articles read through Firecrawl on
22 December 2026 and saved as HTML in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are
never typed in by hand. Speeds and masses stay as the article writes them; a numeric key, the first figure in
km/h or kg, sorts them."""
import os, re, json, sys
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import htmltable as HT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def raw(n):
    p = os.path.join(RAW, n + '.html'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 3, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').replace(' ,', ',').strip(' ,')
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None
def first(t, unit):
    x = re.search(r'(\d[\d,]*(?:\.\d+)?)(?:\s*[–-]\s*\d[\d,]*(?:\.\d+)?)?\s*' + unit, t or ''); return float(x.group(1).replace(',', '')) if x else None
def headed(h):
    heads = [(m.start(), T(re.sub(r'<[^>]+>', '', m.group(1)))) for m in re.finditer(r'<h[234][^>]*>(.*?)</h[234]>', h, re.S)]
    starts = [m.start() for m in re.finditer(r'<table', h)]
    return [([x for x in heads if x[0] < p] or [(0, '')])[-1][1] for p in starts], HT.tables(h)

# ---- Fastest animals (revision of 21 Dec 2026)
h = raw('wp-fastest-animals')
if h:
    heads, tabs = headed(h); tables = []
    for hd, t in zip(heads, tabs):
        if not t or t[0][0][1] not in ('Rank', 'Animal'): continue
        ranked = t[0][0][1] == 'Rank'; o = 1 if ranked else 0
        rows = []
        for r in t[1:]:
            c = [T(x[1]) for x in r]
            row = {'name': c[o], 'wp': link(r[o][0]), 'speed': c[o + 1].rstrip(','), 'sk': first(c[o + 1], 'km/h'), 'how': c[o + 2]}
            if ranked: row['rank'] = c[0]; row['rk'] = first(c[0], '')
            rows.append(row)
        cols = ([{'k': 'rank', 'label': 'Rank', 'sortk': 'rk'}] if ranked else []) + [{'k': 'name', 'label': 'Animal', 'link': 'wp'}, {'k': 'speed', 'label': 'Maximum speed', 'sortk': 'sk'}, {'k': 'how', 'label': 'How'}]
        tables.append({'id': 'tr-fast-' + ('top' if ranked else hd.lower()), 'heading': 'The fastest animals overall' if ranked else hd, 'note': 'Ranked as in the article.' if ranked else 'In the article\u2019s order. Tap Maximum speed to rank them.', 'sort': None, 'cols': cols, 'rows': rows})
    n = sum(len(x['rows']) for x in tables); top = tables[0]['rows'][0]
    mam = [x for x in tables if x['id'] == 'tr-fast-mammals'][0]['rows']
    print('  fastest', [(x['id'], len(x['rows'])) for x in tables], top['name'], top['speed'])
    assert top['name'] == 'Peregrine falcon' and top['sk'] == 389 and len(tables) == 7
    room(spec('wild-fastest-animals', 'The Fastest Animals', 'The fastest animals in the English Wikipedia list, %d entries in all: the overall ranking and the fastest invertebrates, fish, amphibians, reptiles, birds and mammals.' % n,
        'The peregrine falcon is the fastest bird and the fastest member of the animal kingdom, according to the English Wikipedia list of fastest animals; the article\u2019s ranking gives it a diving speed of %s. The fastest land animal is the cheetah, which the article says can run at up to 93 to 104 km/h.' % top['speed'].split(',')[0],
        'Every row comes from the seven tables in the English Wikipedia article Fastest animals (revision of 21 December 2026), read on %s: the overall ranking and the tables for invertebrates, fish, amphibians, reptiles, birds and mammals. Speeds are written as the article gives them; the How column is its class of movement, such as flight-diving, swimming or land. The article notes that reports can conflict, as for the black marlin. The speed column sorts by the first figure in km/h.' % READ,
        tables, [('wild-heaviest-land-mammals.html', 'The Heaviest Land Mammals'), ('animals-az.html', 'Animals A\u2013Z')], [WP('Fastest animals')]))

# ---- Heaviest land mammals (revision of 9 Dec 2026)
h = raw('wp-list-of-heaviest-land-mammals')
if h:
    t = HT.tables(h)[0]; assert t[0][1][1] == 'Common name' and t[0][5][1] == 'Mass'
    rows = []
    for r in t[1:]:
        c = [T(x[1]) for x in r]
        rows.append({'rank': c[0], 'rk': first(c[0], ''), 'name': c[1], 'wp': link(r[1][0]), 'family': c[3], 'sci': c[4].split(':')[0].strip(), 'mass': c[5].rstrip(','), 'mk': first(c[5], 'kg')})
    print('  mammals', len(rows), rows[0])
    assert rows[0]['name'] == 'African bush elephant' and rows[0]['mk'] == 5200
    room(spec('wild-heaviest-land-mammals', 'The Heaviest Land Mammals', 'The %d heaviest land mammals alive today, from the African bush elephant to the African buffalo, with their family, scientific name and weight range, from the English Wikipedia list.' % len(rows),
        'The heaviest land mammal is the African bush elephant, which weighs up to 10.1 tonnes, according to the English Wikipedia list of heaviest land mammals. Elephants hold the first three places; the white rhinoceros, the hippopotamus and three more rhinoceroses follow.',
        'Every row comes from the table \u201cHeaviest extant land mammals\u201d in the English Wikipedia article List of heaviest land mammals (revision of 9 December 2026), read on %s. Masses are written as the article gives them, in kilograms with pounds; the mass column sorts by the lower figure. The scientific name is the species name; the article also lists subspecies for some.' % READ,
        [{'id': 'tr-mammals', 'heading': 'The heaviest land mammals', 'note': 'Ranked as in the article.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'sortk': 'rk'}, {'k': 'name', 'label': 'Animal', 'link': 'wp'}, {'k': 'sci', 'label': 'Scientific name'}, {'k': 'family', 'label': 'Family'}, {'k': 'mass', 'label': 'Mass', 'sortk': 'mk'}], 'rows': rows}],
        [('wild-largest-birds.html', 'The Largest Birds'), ('wild-fastest-animals.html', 'The Fastest Animals')], [WP('List of heaviest land mammals')]))

# ---- Largest birds (revision of 1 Dec 2026)
h = raw('wp-list-of-largest-birds')
if h:
    tabs = HT.tables(h); ex, al = tabs[0], tabs[1]
    assert ex[0][1][1] == 'Binomial name' and al[0][1][1] == 'Common name'
    E = []
    for r in ex[1:]:
        c = [T(x[1]) for x in r]
        E.append({'rank': c[0], 'rk': first(c[0], ''), 'name': c[1], 'wp': link(r[1][0]), 'mass': c[2], 'mk': first(c[2], 'kg'), 'family': c[3], 'order': c[4], 'age': c[5]})
    A = []
    for r in al[1:]:
        c = [T(x[1]) for x in r]
        A.append({'rank': c[0], 'rk': first(c[0], ''), 'name': c[1], 'wp': link(r[1][0]), 'sci': c[2], 'avg': c[3], 'ak': first(c[3], 'kg'), 'max': c[4], 'xk': first(c[4], 'kg'), 'len': c[5], 'fly': c[6]})
    nf = sum(1 for x in A if x['fly'] == 'No')
    print('  birds', len(E), len(A), E[0]['name'], E[0]['mass'], A[0]['name'], A[0]['avg'], nf)
    assert E[0]['name'] == 'Aepyornis maximus' and A[0]['name'] == 'North African ostrich'
    room(spec('wild-largest-birds', 'The Largest Birds', 'The %d heaviest bird species alive today and the %d heaviest known from fossils, from the English Wikipedia list of largest birds.' % (len(A), len(E)),
        'The largest living bird by mass is the common ostrich: a male can stand 2.8 metres tall and weigh up to 156.8 kg, according to the English Wikipedia list of largest birds. The largest bird of all time was probably the elephant bird Aepyornis maximus, estimated at 275 to 1,000 kg. Of the %d heaviest living species in the list, %d cannot fly.' % (len(A), nf),
        'Every row comes from the tables \u201cTable of heaviest extant bird species\u201d and \u201cTable of heaviest extinct bird species\u201d in the English Wikipedia article List of largest birds (revision of 1 December 2026), read on %s. The living species are ranked by average mass, with the maximum reported mass beside it; the extinct species are ranked by the article\u2019s mass estimate. Masses are written as the article gives them; the mass columns sort by the first figure in kg.' % READ,
        [{'id': 'tr-birds-living', 'heading': 'The heaviest living birds', 'note': 'Ranked by average mass, as in the article.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'sortk': 'rk'}, {'k': 'name', 'label': 'Bird', 'link': 'wp'}, {'k': 'sci', 'label': 'Scientific name'}, {'k': 'avg', 'label': 'Average mass', 'sortk': 'ak'}, {'k': 'max', 'label': 'Maximum mass', 'sortk': 'xk'}, {'k': 'len', 'label': 'Average length'}, {'k': 'fly', 'label': 'Can fly'}], 'rows': A},
         {'id': 'tr-birds-extinct', 'heading': 'The heaviest extinct birds', 'note': 'Ranked by mass estimate, as in the article.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'sortk': 'rk'}, {'k': 'name', 'label': 'Species', 'link': 'wp'}, {'k': 'mass', 'label': 'Mass estimate', 'sortk': 'mk'}, {'k': 'family', 'label': 'Family'}, {'k': 'order', 'label': 'Order'}, {'k': 'age', 'label': 'Geological age'}], 'rows': E}],
        [('wild-heaviest-land-mammals.html', 'The Heaviest Land Mammals'), ('fossils.html', 'Fossils')], [WP('List of largest birds')]))
