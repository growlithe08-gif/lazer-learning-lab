"""T33-P3 Wing 12 (Engineering, Aviation & Megastructures) rooms, from English Wikipedia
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
    return {'slug': slug, 'wing': 12, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None

def num(s):
    s = T(s).replace(',', ''); return float(s) if re.fullmatch(r'\d+(\.\d+)?', s) else None
def metres(s):
    m = re.match(r'\s*([\d,]+(\.\d+)?)\s*m\b', T(s)); return float(m.group(1).replace(',', '')) if m else None

# ---- Tallest buildings, 350 m and over (revision of 15 Dec 2026)
h = raw('wp-list-of-tallest-buildings')
if h:
    tb = HT.tables(h); t = tb[1]
    assert [x[1] for x in t[1]][:9] == ['', 'Name', 'm', 'ft', 'Floors', 'Image', 'City', 'Country', 'Year']
    rows = [{'rank': int(T(r[0][1])), 'name': T(r[1][1]), 'wp': link(r[1][0]), 'm': num(r[2][1]), 'floors': T(r[4][1]), 'fk': int(re.match(r'\d+', T(r[4][1])).group()), 'city': T(r[6][1]), 'where': T(r[7][1]), 'year': int(T(r[8][1]))} for r in t[2:] if len(r) == 11]
    assert len(rows) == 98 and rows[0]['name'] == 'Burj Khalifa' and rows[0]['m'] == 828 and all(x['m'] >= 350 for x in rows)
    ct = tb[10]; assert [x[1] for x in ct[0]][:3] == ['Rank', 'Country / Region', 'Number of skyscrapers'] or ct[0][1][1].startswith('Country')
    C = [{'rank': int(T(r[0][1])), 'where': T(r[1][1]), 'n': int(T(r[2][1])), 'city': T(r[3][1]), 'tallest': T(r[4][1]), 'tm': metres(r[5][1])} for r in ct[1:]]
    cn = Counter(x['where'] for x in rows); since = sum(1 for x in rows if x['year'] >= 2010)
    print('  tallest', len(rows), cn.most_common(3), since, C[0])
    assert cn['China'] == 48 and C[0]['n'] == 48
    room(spec('eng-tallest-buildings', 'The Tallest Buildings', 'The %d buildings in the world that stand 350 metres or more, with height, floors, city, country and year, and a count by country, from the English Wikipedia list of tallest buildings.' % len(rows),
        'The Burj Khalifa in Dubai, finished in 2010, is the tallest building in the world at 828 metres, according to the English Wikipedia article List of tallest buildings. The list counts only buildings with floors people can use all the way up, standing at least 350 metres, which leaves out radio towers. %d of the %d buildings in the table are in China, and %d were completed in 2010 or later. The article recalls that the Great Pyramid of Giza was the tallest structure built by people for more than 3,800 years, until Lincoln Cathedral in 1311.' % (cn['China'], len(rows), since),
        'Every row comes from the tables \u201cTallest buildings in the world\u201d and \u201cCountries with most buildings on list\u201d in the English Wikipedia article List of tallest buildings (revision of 15 December 2026), read on %s. Heights are in metres to the architectural top, as the article gives them; floors are written as the article writes them, with floors below ground in brackets. The count of buildings completed since 2010 is made here from the rows.' % READ,
        [{'id': 'tr-tallest', 'heading': 'Buildings 350 metres and taller', 'note': 'Tallest first. Tap a column to sort by it.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Building', 'link': 'wp'}, {'k': 'm', 'label': 'Height, m', 'num': True, 'best': 'max', 'dec': 1}, {'k': 'floors', 'label': 'Floors', 'sortk': 'fk'}, {'k': 'city', 'label': 'City'}, {'k': 'where', 'label': 'Country'}, {'k': 'year', 'label': 'Completed', 'plain': True, 'num': True}], 'rows': rows},
         {'id': 'tr-tallest-country', 'heading': 'Countries with the most buildings on the list', 'note': 'As the article gives them.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'where', 'label': 'Country or region'}, {'k': 'n', 'label': 'Buildings', 'num': True, 'best': 'max'}, {'k': 'city', 'label': 'City with the most'}, {'k': 'tallest', 'label': 'Tallest there'}, {'k': 'tm', 'label': 'Its height, m', 'num': True, 'dec': 1}], 'rows': C}],
        [('architecture.html', 'Architecture'), ('eng-suspension-bridges.html', 'Suspension Bridges')], [WP('List of tallest buildings')]))

# ---- Longest suspension bridge spans (revision of 12 Dec 2026)
h = raw('wp-list-of-longest-suspension-bridge-spans')
if h:
    tb = HT.tables(h); t = tb[1]
    assert [x[1] for x in t[0]][1:4] == ['Name', 'Main span, metres (feet)', 'Year opened'] or t[0][1][1] == 'Name'
    rows = [{'name': T(r[1][1]), 'wp': link(r[1][0]), 'm': metres(r[2][1]), 'year': int(T(r[3][1])[:4]), 'loc': T(r[4][1]), 'where': T(r[5][1])} for r in t[1:] if metres(r[2][1])]
    assert len(rows) == 59 and rows[0]['m'] == 2023 and rows[0]['year'] == 2022
    hi = tb[3]
    H2 = [{'name': T(r[1][1]), 'wp': link(r[1][0]), 'loc': T(r[2][1]), 'm': metres(r[3][1]), 'years': T(r[4][1])} for r in hi[1:]]
    assert len(H2) == 20 and H2[0]['m'] == 62 and H2[-1]['years'] == '2022\u2013Present'
    cn = Counter(x['where'] for x in rows); usa = sum(1 for x in H2 if x['loc'].startswith('United States'))
    print('  bridges', len(rows), cn.most_common(3), usa)
    room(spec('eng-suspension-bridges', 'The Longest Suspension Bridges', 'The %d longest suspension bridge spans now open, the bridges that have held the record for the longest span since about 600, from the English Wikipedia list.' % len(rows),
        'The 1915 \u00c7anakkale Bridge in Turkey has the longest main span of any bridge in the world, 2,023 metres, and has held the record since it opened in March 2022, according to the English Wikipedia article List of longest suspension bridge spans. Japan\u2019s Akashi Kaikyo Bridge held it before, from 1998, with 1,991 metres. Suspension bridges have the longest spans of any kind of bridge; the article notes that the longest cable-stayed span is 1,176 metres. %d of the %d bridges in the table are in China. Of the 20 record holders since the Maya Bridge at Yaxchilan, %d were in the United States.' % (cn['China'], len(rows), usa),
        'Every row comes from the tables \u201cCompleted suspension bridges\u201d and \u201cHistory of longest suspension spans\u201d in the English Wikipedia article List of longest suspension bridge spans (revision of 12 December 2026), read on %s. Bridges are listed by the length of the main span, the roadway hung between the towers; lengths are in metres, as the article gives them. The article marks the Maya Bridge at Yaxchilan as a hypothesis. Bridges still being built are left out.' % READ,
        [{'id': 'tr-bridges', 'heading': 'Completed suspension bridges', 'note': 'Longest span first.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Bridge', 'link': 'wp'}, {'k': 'm', 'label': 'Main span, m', 'num': True, 'best': 'max'}, {'k': 'year', 'label': 'Opened', 'plain': True, 'num': True}, {'k': 'loc', 'label': 'Place'}, {'k': 'where', 'label': 'Country'}], 'rows': rows},
         {'id': 'tr-bridges-history', 'heading': 'Record holders through history', 'note': 'In the order they took the record.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Bridge', 'link': 'wp'}, {'k': 'loc', 'label': 'Place'}, {'k': 'm', 'label': 'Span, m', 'num': True, 'best': 'max'}, {'k': 'years', 'label': 'Held the record'}], 'rows': H2}],
        [('eng-tallest-buildings.html', 'The Tallest Buildings'), ('eng-longest-tunnels.html', 'The Longest Tunnels')], [WP('List of longest suspension bridge spans')]))

# ---- Longest tunnels in use, 13 km and over (revision of 26 Nov 2026)
h = raw('wp-list-of-longest-tunnels')
if h:
    t = HT.tables(h)[0]
    assert [x[1] for x in t[0]] == ['Type', 'Name', 'Location', 'Length', 'Year', 'Comment']
    rows = []
    for r in t[1:]:
        c = [re.sub(r'\s*\u00ad\s*', '', T(x[1])) for x in r]
        L = metres(c[3]) if len(c) > 3 else None
        if L is None: continue
        y = re.search(r'\d{4}', c[4]) if len(c) > 4 else None
        rows.append({'type': c[0], 'name': c[1], 'wp': link(r[1][0]), 'loc': c[2], 'm': L, 'year': c[4] if len(c) > 4 else '', 'yk': int(y.group()) if y else 0})
    assert len(rows) == 283 and rows[0]['name'] == 'Delaware Aqueduct' and rows[0]['m'] == 137000
    ty = Counter(x['type'] for x in rows)
    longest_rail = max((x for x in rows if x['type'].startswith('Railway')), key=lambda x: x['m'])
    metro = ty['Metro']; T2 = [{'type': k or '(no type given)', 'n': v} for k, v in sorted(ty.items(), key=lambda kv: (-kv[1], kv[0]))]
    print('  tunnels', len(rows), ty.most_common(4), longest_rail['name'], longest_rail['m'])
    assert max(rows, key=lambda x: x['m'])['name'] == 'Delaware Aqueduct' and metro == 130 and longest_rail['name'] == 'Gotthard Base Tunnel'
    room(spec('eng-longest-tunnels', 'The Longest Tunnels', 'The %d tunnels in use that run unbroken for 13 kilometres or more, with what each one carries, where it is, its length and its year, from the English Wikipedia list of longest tunnels.' % len(rows),
        'The longest tunnel in use is the Delaware Aqueduct, a water-supply tunnel in New York State opened in 1945 and 137,000 metres long, according to the English Wikipedia article List of longest tunnels. The article counts only unbroken tunnels at least 13 kilometres long, and leaves out buried pipelines. The longest tunnels were dug to carry water, and railway tunnels come next; the longest railway tunnel in the table is the %s, at %s metres. Metro lines make up %d of the %d tunnels.' % (longest_rail['name'], '{:,}'.format(int(longest_rail['m'])), metro, len(rows)),
        'Every row comes from the table \u201cWorld\u2019s longest tunnels (in use)\u201d in the English Wikipedia article List of longest tunnels (revision of 26 November 2026), read on %s. Lengths are in metres and types and years are written as the article writes them; a metro line\u2019s year can span the opening of its sections. Tunnels under construction or being planned are left out. The count by type is made here from the rows.' % READ,
        [{'id': 'tr-tunnels', 'heading': 'Tunnels in use, 13 km and longer', 'note': 'In the article\u2019s order, by type. Tap a column to rank by it.', 'sort': None,
          'cols': [{'k': 'type', 'label': 'Type'}, {'k': 'name', 'label': 'Tunnel', 'link': 'wp'}, {'k': 'loc', 'label': 'Place'}, {'k': 'm', 'label': 'Length, m', 'num': True, 'best': 'max'}, {'k': 'year', 'label': 'Year', 'sortk': 'yk'}], 'rows': rows},
         {'id': 'tr-tunnels-type', 'heading': 'By type', 'note': 'Counted from the table.', 'sort': None,
          'cols': [{'k': 'type', 'label': 'Type'}, {'k': 'n', 'label': 'Tunnels', 'num': True, 'best': 'max'}], 'rows': T2}],
        [('eng-suspension-bridges.html', 'Suspension Bridges'), ('eng-tallest-buildings.html', 'The Tallest Buildings')], [WP('List of longest tunnels')]))
