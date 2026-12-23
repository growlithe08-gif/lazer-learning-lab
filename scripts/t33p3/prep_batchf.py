"""T33-P3 batch F: four rooms for Wings 10, 12, 14 and 18, from English Wikipedia articles read through Firecrawl on
23 December 2026 and saved as HTML in scripts/t33p3/raw/. Countries for the heritage sites come from Wikidata (P17),
saved as JSON beside the raws. A room is written only when its raw file exists; rows are never typed in by hand.
Totals, shares and areas are counted from the rows."""
import os, re, json, sys
from collections import Counter
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import htmltable as HT
READ = '23 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def raw(n):
    p = os.path.join(RAW, n + '.html'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def spec(wing, slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': wing, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', (t or '').replace('\xa0', ' ')).strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None
def fmt(n): return '{:,}'.format(int(round(n)))
def text(h): return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', h).replace('&nbsp;', ' ').replace('\xa0', ' '))
def counts(rows, key, label, unit):
    c = Counter(r[key] for r in rows)
    return [{'name': k, 'n': v} for k, v in sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))], [{'k': 'name', 'label': label}, {'k': 'n', 'label': unit, 'num': True, 'best': 'max'}]

# ---- Wing 12: tallest dams (revision of 9 Oct 2026)
h = raw('wp-list-of-tallest-dams')
if h:
    ts = HT.tables(h); tx = text(h)
    assert [x[1] for x in ts[1][0]] == ['Name', 'Height', 'Type', 'Country', 'River', 'Completed']
    assert [x[1] for x in ts[2][0]] == ['Name', 'Height', 'Type', 'Country', 'River']
    def hm(s):
        m = re.match(r'^([\d.]+) m \(', T(s)); assert m, s; return float(m.group(1))
    def yk(s):
        s = T(s)
        if not s: return None
        m = re.fullmatch(r'(?:c\. )?(\d+) BCE', s)
        if m: return -int(m.group(1))
        m = re.match(r'^(\d{4})', s); assert m, s; return int(m.group(1))
    natural = ('Landslide', 'Lava')
    rows = [{'name': T(r[0][1]), 'wp': link(r[0][0]), 'h': hm(r[1][1]), 'type': T(r[2][1]), 'country': T(r[3][1]), 'river': T(r[4][1]),
             'done': T(r[5][1]), 'dk': yk(r[5][1])} for r in ts[1][1:]]
    for x in rows: x['kind'] = 'Natural' if x['type'] in natural else 'Built'
    uc = [{'name': T(r[0][1]), 'wp': link(r[0][0]), 'h': hm(r[1][1]), 'type': T(r[2][1]), 'country': T(r[3][1]), 'river': T(r[4][1])} for r in ts[2][1:]]
    assert len(rows) == 202 and len(uc) == 18
    built = [x for x in rows if x['kind'] == 'Built']; nat = [x for x in rows if x['kind'] == 'Natural']
    top = max(built, key=lambda x: x['h']); assert top['name'] == 'Shuangjiangkou Dam' and top['h'] == 312 and top['country'] == 'China' and top['done'] == '2026' and top['type'].startswith('Embankment')
    jp = next(x for x in built if x['name'] == 'Jinping-I Dam'); assert jp['h'] == 305 and sorted(built, key=lambda x: -x['h'])[1] is jp
    grav = [x for x in built if 'gravity' in x['type'].lower() and 'arch' not in x['type'].lower()]; assert max(grav, key=lambda x: x['h'])['name'] == 'Grande Dixence Dam'
    assert max(rows, key=lambda x: x['h'])['name'] == 'Usoi Dam' and len(nat) == 3
    ucmax = max(uc, key=lambda x: x['h']); assert ucmax['name'] == 'Rogun Dam' and ucmax['h'] == 335
    cc = Counter(x['country'] for x in built); top3 = cc.most_common(3)
    assert top3 == [('China', 49), ('United States', 20), ('Turkey', 18)], top3
    for q in ['This is a list of the tallest dams in the world above 150 m (492 ft) in height.', 'The tallest man-made dam in the world is the Jinping-I dam, an arch dam in China at 305 m (1,001 ft).',
              'The tallest embankment dam and the second-tallest man-made dam in the world is the 300 m (984 ft) Nurek Dam in Tajikistan, built by the USSR.',
              'The tallest gravity dam is the 285-metre-high (935 ft) Grande Dixence Dam in Switzerland.', 'This list is incomplete']:
        assert q in tx, q
    nemb = sum(1 for x in built if x['type'].startswith('Embankment')); nc = len(cc)
    print('  dams', len(rows), len(built), nemb, nc, top3)
    ctab, ccols = counts(built, 'country', 'Country', 'Built dams')
    room(spec(12, 'eng-tallest-dams', 'The Tallest Dams', 'The %d dams more than 150 metres high in the English Wikipedia list of tallest dams, from Shuangjiangkou in China to the natural Usoi Dam, with the %d tall dams still being built.' % (len(rows), len(uc)),
        'The tallest dam in the English Wikipedia list of tallest dams is the Shuangjiangkou Dam in China, a rock-fill embankment dam 312 metres high completed in 2026. The article\u2019s introduction still names the Jinping-I Dam, a 305-metre arch dam also in China, as the tallest dam people have built, and the Nurek Dam in Tajikistan, 300 metres, as the tallest embankment dam; its table now ranks both below Shuangjiangkou. The Grande Dixence Dam in Switzerland, 285 metres, is the tallest gravity dam. Nature built higher still: the Usoi Dam, left by a landslide in Tajikistan in 1911, stands 567 metres high. The list covers %d dams taller than 150 metres, %d of them built by people, and %d of those built dams are in China.' % (len(rows), len(built), cc['China']),
        'Every row comes from the two tables in the English Wikipedia article List of tallest dams (revision of 9 October 2026), read on %s. The article marks itself as an incomplete list, so some dams taller than 150 metres may be missing; its introduction and its table also disagree on the tallest built dam, as the text above explains. Heights are in metres as the article gives them; the completion column is written as the article writes it and sorts by its first year, with years before the Common Era counted as negative. The country table counts the %d built dams only; the three natural dams (two landslide dams and one lava dam) are left out of it.' % (READ, len(built)),
        [{'id': 'tr-dams', 'heading': 'Dams taller than 150 metres', 'note': 'Tallest first, as in the article. Natural dams are marked in the kind column.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Dam', 'link': 'wp'}, {'k': 'h', 'label': 'Height', 'num': True, 'best': 'max', 'dec': 1, 'unit': 'm'}, {'k': 'type', 'label': 'Type'}, {'k': 'kind', 'label': 'Kind'},
                   {'k': 'country', 'label': 'Country'}, {'k': 'river', 'label': 'River'}, {'k': 'done', 'label': 'Completed', 'sortk': 'dk'}], 'rows': rows},
         {'id': 'tr-dams-building', 'heading': 'Tall dams under construction', 'note': 'The article\u2019s second table, tallest first.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Dam', 'link': 'wp'}, {'k': 'h', 'label': 'Height', 'num': True, 'best': 'max', 'dec': 1, 'unit': 'm'}, {'k': 'type', 'label': 'Type'},
                   {'k': 'country', 'label': 'Country'}, {'k': 'river', 'label': 'River'}], 'rows': uc},
         {'id': 'tr-dams-country', 'heading': 'Built dams by country', 'note': 'Counted from the first table, natural dams left out.', 'sort': None, 'cols': ccols, 'rows': ctab}],
        [('eng-tallest-buildings.html', 'The Tallest Buildings'), ('eng-suspension-bridges.html', 'The Longest Suspension Bridges'), ('earth-rivers.html', 'The Longest Rivers')], [WP('List of tallest dams')]))

# ---- Wing 10: largest volcanic eruptions (revision of 11 Nov 2026)
h = raw('wp-list-of-largest-volcanic-eruptions')
if h:
    ts = HT.tables(h); tx = text(h)
    assert [x[1] for x in ts[0][0]][:5] == ['Volcano—eruption', 'Age (millions of years)', 'Location', 'Volume (km^3)', 'Notes']
    assert [x[1] for x in ts[2][0]][:5] == ['Eruption', 'Age (Millions of years)', 'Location', 'Volume, (km^3)', 'Notes']
    assert [x[1] for x in ts[4][0]][:5] == ['Igneous province', 'Age (Millions of years)', 'Location', 'Volume (millions of km^3)', 'Notes']
    def first(s):
        m = re.match(r'^[~>]?([\d,.]+)', T(s)); assert m, s; return float(m.group(1).replace(',', ''))
    def last(s):
        m = re.search(r'([\d,.]+)$', T(s)); assert m, s; return float(m.group(1).replace(',', ''))
    def clean(s): return T(re.sub(r'\[\s*(?:n\s*)?\d+\s*\]', '', s))
    def rows_of(t):
        return [{'name': clean(r[0][1]), 'wp': link(r[0][0]), 'age': T(r[1][1]), 'ak': first(r[1][1]), 'loc': clean(r[2][1]), 'vol': T(r[3][1]), 'vk': last(r[3][1]),
                 'notes': clean(r[4][1]) or '\u2014'} for r in t[1:]]
    ex, ef, lip = rows_of(ts[0]), rows_of(ts[2]), rows_of(ts[4])
    assert (len(ex), len(ef), len(lip)) == (44, 13, 14), (len(ex), len(ef), len(lip))
    assert ex[0]['name'].startswith('Lake Toba Caldera') and ex[0]['vol'] == '2,000–13,200' and ex[0]['age'] == '0.073'
    assert lip[0]['name'] == 'Ontong Java–Manihiki–Hikurangi Plateau' and lip[0]['vol'] == '59–77'
    assert ef[0]['name'] == 'Mahabaleshwar–Rajahmundry Traps (Upper)' and ef[0]['vol'] == '9,300'
    for q in ['Eruptions the size of that at Lake Toba 74,000 years ago, at least 2,800 cubic kilometres (670 cu mi), or the Yellowstone eruption 640,000 years ago, around 1,000 cubic kilometres (240 cu mi), occur worldwide every 50,000 to 100,000 years.',
              'No large eruptions of flood basalts have occurred in human history, the most recent having occurred over 10 million years ago.',
              'Even for the eruptions listed here, estimates of the volume erupted can be subject to considerable uncertainty.', 'This list is incomplete']:
        assert q in tx, q
    young = [x for x in ex if x['ak'] < 1]; nyoung = len(young)
    print('  volcanic', len(ex), len(ef), len(lip), nyoung)
    cols = lambda unit: [{'k': 'name', 'label': 'Eruption', 'link': 'wp'}, {'k': 'age', 'label': 'Age, millions of years', 'sortk': 'ak'}, {'k': 'loc', 'label': 'Location'},
                         {'k': 'vol', 'label': 'Volume, ' + unit, 'sortk': 'vk'}, {'k': 'notes', 'label': 'Notes'}]
    room(spec(10, 'earth-volcanic-eruptions', 'The Largest Volcanic Eruptions', 'The %d largest known explosive eruptions, %d effusive lava eruptions and %d large igneous provinces in the English Wikipedia list of largest volcanic eruptions, with their age, place and volume.' % (len(ex), len(ef), len(lip)),
        'The eruption at Lake Toba in Indonesia, 74,000 years ago, threw out at least 2,800 cubic kilometres of rock, according to the English Wikipedia list of largest volcanic eruptions; the article says eruptions on that scale happen somewhere on Earth every 50,000 to 100,000 years. It lists %d explosive eruptions, sudden blasts of rock and ash, and %d effusive eruptions, slow outpourings of lava. A third table gives %d large igneous provinces, where lava built whole plateaus over long periods; the largest, the Ontong Java\u2013Manihiki\u2013Hikurangi Plateau in the south-west Pacific, holds 59 to 77 million cubic kilometres. The article adds that no large flood-basalt eruption has happened in human history.' % (len(ex), len(ef), len(lip)),
        'Every row comes from the three tables in the English Wikipedia article List of largest volcanic eruptions (revision of 11 November 2026), read on %s. The article marks its lists as incomplete and says volume estimates can be very uncertain. Ages are in millions of years and volumes in cubic kilometres (millions of cubic kilometres for the igneous provinces), written as the article writes them; age sorts by its first figure and volume by its last. The article\u2019s text gives at least 2,800 cubic kilometres for Lake Toba, while its table gives a range of 2,000 to 13,200.' % READ,
        [{'id': 'tr-erupt-explosive', 'heading': 'Explosive eruptions', 'note': 'In the article\u2019s order, largest first.', 'sort': None, 'cols': cols('km\u00b3'), 'rows': ex},
         {'id': 'tr-erupt-effusive', 'heading': 'Effusive eruptions', 'note': 'In the article\u2019s order, largest first.', 'sort': None, 'cols': cols('km\u00b3'), 'rows': ef},
         {'id': 'tr-erupt-lip', 'heading': 'Large igneous provinces', 'note': 'Regions built by long periods of eruptions, in the article\u2019s order.', 'sort': None, 'cols': cols('millions of km\u00b3'), 'rows': lip}],
        [('earth-earthquakes.html', 'The Strongest Earthquakes'), ('earth-summits-8000.html', 'The Eight-Thousanders'), ('earth-islands.html', 'The Largest Islands')], [WP('List of largest volcanic eruptions')]))

# ---- Wing 14: paintings by Johannes Vermeer (revision of 4 Feb 2026)
h = raw('wp-list-of-paintings-by-johannes-vermeer')
if h:
    ts = HT.tables(h); tx = text(h)
    assert [x[1] for x in ts[0][0]] == ['Image', 'Title', 'Year', 'Size', 'Location'] == [x[1] for x in ts[1][0]]
    def title(s):
        s = T(s); note = ''
        m = re.search(r'\s*\((attribution to Vermeer has been questioned)\)', s)
        if m: note = 'Attribution questioned in the article'; s = s[:m.start()] + s[m.end():]
        m = re.search(r',\s*said to be by (.*)$', s)
        if m: note = 'Disputed: said to be by ' + m.group(1); s = s[:m.start()]
        parts = re.split(r',*\s*\(?\s*also known as\s*', s, maxsplit=1)
        main = T(parts[0]); aka = T(parts[1].rstrip(')')) if len(parts) > 1 else ''
        return main, aka, note
    def size(s):
        m = re.fullmatch(r'Oil on (canvas|panel), ([\d.]+) [×x] ([\d.]+) cm', T(s)); assert m, s
        a, b = float(m.group(2)), float(m.group(3)); return 'Oil on ' + m.group(1), '%s × %s cm' % (m.group(2), m.group(3)), a * b
    rows = []
    for st, t in (('Main list', ts[0]), ('Disputed', ts[1])):
        for r in t[1:]:
            main, aka, note = title(r[1][1]); med, sz, ar = size(r[3][1])
            y = T(r[2][1]); yk = int(re.search(r'(\d{4})', y).group(1))
            rows.append({'title': main, 'wp': link(r[1][0]), 'aka': aka or '\u2014', 'year': y, 'yk': yk, 'med': med, 'size': sz, 'area': round(ar), 'loc': T(r[4][1]), 'status': note or st})
    listed = [x for x in rows if x['status'] != 'Disputed' and not x['status'].startswith('Said')]
    assert len(ts[0]) - 1 == 36 and len(ts[1]) - 1 == 1 and len(rows) == 37
    big = max(rows, key=lambda x: x['area']); small = min(rows, key=lambda x: x['area'])
    assert big['title'] == 'Christ in the House of Martha and Mary' and big['area'] == 22720
    assert small['title'] == 'Girl with a Flute' and small['area'] == 356
    inner = [x for x in rows if x['title'] != 'Girl with a Flute']; small2 = min(inner, key=lambda x: x['area']); assert small2['title'] == 'Girl with a Red Hat'
    panels = [x['title'] for x in rows if x['med'] == 'Oil on panel']; assert panels == ['Girl with a Red Hat', 'Girl with a Flute'], panels
    concert = [x for x in rows if x['title'] == 'The Concert'][0]; assert concert['loc'].startswith('Missing since its theft from the Isabella Stewart Gardner Museum')
    for q in ['Today, 34 paintings are firmly attributed to him, with question marks over a further three.', 'This compares to the 74 pictures attributed to him by Théophile Thoré-Bürger in 1866.',
              'Years of creation are only estimates for most of the paintings', 'historical documents seem to describe at least six other, lost, works.']:
        assert q in tx, q
    for x in rows: x['museum'] = re.split(r',', x['loc'])[0] if not x['loc'].startswith('Missing') else 'Missing (stolen)'
    mc = Counter(x['museum'] for x in rows); m2 = mc.most_common(2)
    assert m2[0] == ('Metropolitan Museum of Art', 5) and all(v < 5 for k, v in mc.items() if k != 'Metropolitan Museum of Art'), m2
    print('  vermeer', len(rows), m2, small2['area'])
    mtab, mcols = counts(rows, 'museum', 'Collection', 'Paintings')
    room(spec(14, 'art-vermeer-paintings', 'The Paintings of Vermeer', 'All %d paintings in the English Wikipedia list of paintings by Johannes Vermeer, with their dates, sizes and where they hang today, from the Metropolitan Museum of Art to the stolen Concert.' % len(rows),
        'Johannes Vermeer (1632\u20131675), the Dutch Golden Age painter of quiet rooms with one or two figures, left very few pictures: the English Wikipedia list of his paintings says 34 are firmly attributed to him today, with question marks over a further three, while Th\u00e9ophile Thor\u00e9-B\u00fcrger credited him with 74 in 1866. The list has %d paintings in its main table and one more under disputed paintings. The largest is the early Christ in the House of Martha and Mary, 160 by 142 centimetres; the smallest in the main table is Girl with a Red Hat, painted on a panel 22.8 by 18 centimetres. The Metropolitan Museum of Art in New York holds %d of them, more than any other collection, and The Concert has been missing since it was stolen from the Isabella Stewart Gardner Museum in Boston.' % (len(ts[0]) - 1, mc['Metropolitan Museum of Art']),
        'Every row comes from the two tables in the English Wikipedia article List of paintings by Johannes Vermeer (revision of 4 February 2026), read on %s. Titles show the main name first, with other names the article gives in their own column. The article says most dates are estimates; dates are written as it writes them and sort by their first year. Area is width times height in square centimetres, worked out from the sizes in the article. The collection table groups paintings by the first part of each location.' % READ,
        [{'id': 'tr-vermeer', 'heading': 'Vermeer\u2019s paintings', 'note': 'In the article\u2019s order, roughly by date; the disputed painting is last.', 'sort': None,
          'cols': [{'k': 'title', 'label': 'Painting', 'link': 'wp'}, {'k': 'aka', 'label': 'Also known as'}, {'k': 'year', 'label': 'Date', 'sortk': 'yk'}, {'k': 'med', 'label': 'Medium'},
                   {'k': 'size', 'label': 'Size', 'sortk': 'area'}, {'k': 'area', 'label': 'Area', 'num': True, 'best': 'max', 'unit': 'cm\u00b2'}, {'k': 'loc', 'label': 'Location'}, {'k': 'status', 'label': 'Status'}], 'rows': rows},
         {'id': 'tr-vermeer-where', 'heading': 'Where the paintings are', 'note': 'Counted from the location column.', 'sort': None, 'cols': mcols, 'rows': mtab}],
        [('art-paintings-prices.html', 'The Most Expensive Paintings'), ('art-stolen-paintings.html', 'Stolen Paintings'), ('art-museums-visited.html', 'The Most Visited Art Museums')], [WP('List of paintings by Johannes Vermeer')]))

# ---- Wing 18: World Heritage in Danger (revision of 18 Dec 2026); countries from Wikidata P17
h = raw('wp-list-of-world-heritage-in-danger')
if h:
    ts = HT.tables(h); tx = text(h)
    hdr = ['Site', 'Image', 'Location', 'Year listed', 'Years endangered', 'UNESCO data', 'Description']
    assert [x[1] for x in ts[0][0]] == hdr == [x[1] for x in ts[1][0]]
    wd = json.load(open(os.path.join(RAW, 'wd-danger-countries.json'), encoding='utf-8'))
    wd2 = json.load(open(os.path.join(RAW, 'wd-danger-countries2.json'), encoding='utf-8'))
    red = json.load(open(os.path.join(RAW, 'wp-danger-redirect-qids.json'), encoding='utf-8'))
    by_art, by_q = {}, {}
    for r in wd: by_art.setdefault(r['art'], []).append(r['cLabel'])
    for r in wd2: by_q.setdefault(r['item'].rsplit('/', 1)[1], []).append(r['cLabel'])
    def country(cell):
        u = re.search(r'href="(https://en\.wikipedia\.org/wiki/[^"#]+)"', cell).group(1)
        c = by_art.get(u) or by_q.get(red.get(u)); assert c, u; return ' / '.join(sorted(set(c)))
    def kind(s):
        s = T(s); assert re.search(r'natural|cultural', s, re.I), s; return 'Natural' if re.search('natural', s, re.I) else 'Cultural'
    def clean(s): return T(re.sub(r'\[\s*(?:nb )?\d+\s*\]', '', s))
    def rows_of(t, current):
        out = []
        for r in t[1:]:
            yrs = T(r[4][1]); m = re.search(r'(\d{4})–$', yrs)
            x = {'site': clean(r[0][1]), 'wp': link(r[0][0]), 'country': country(r[0][0]), 'loc': clean(r[2][1]), 'listed': int(T(r[3][1])), 'yrs': yrs, 'kind': kind(r[5][1])}
            if current: x['since'] = int(m.group(1)) if m else int(re.match(r'(\d{4})', yrs).group(1)); x['why'] = clean(r[6][1]) or '\u2014'
            out.append(x)
        return out
    cur, prev = rows_of(ts[0], True), rows_of(ts[1], False)
    assert len(cur) == 58 and len(prev) == 45
    kc = Counter(x['kind'] for x in cur); assert kc == {'Cultural': 44, 'Natural': 14}, kc
    cc = Counter(c for x in cur for c in x['country'].split(' / ')); top = cc.most_common(3)
    assert top[0] == ('Syria', 6), top
    ys = next(x for x in prev if x['site'] == 'Yellowstone National Park'); assert ys['yrs'] == '1995–2003'
    old = min(cur, key=lambda x: x['since'])
    for q in ['As of May 2026, there are 53 sites (14 natural and 39 cultural) on the List of World Heritage in Danger.',
              'The Everglades National Park was listed from 1993 to 2007 and has been again since 2010', 'benefitting sites such as the Galápagos Islands and Yellowstone National Park, both later removed from the List of World Heritage in Danger.']:
        assert q in tx, q
    print('  danger', len(cur), len(prev), kc, top, old['site'], old['since'])
    ctab, ccols = counts([{'c': c} for x in cur for c in x['country'].split(' / ')], 'c', 'Country', 'Sites in danger')
    room(spec(18, 'travel-heritage-in-danger', 'World Heritage in Danger', 'The %d World Heritage Sites on UNESCO\u2019s List of World Heritage in Danger in the English Wikipedia table, and %d sites that were on it and came off, with the threats the article records.' % (len(cur), len(prev)),
        'UNESCO keeps a List of World Heritage in Danger for World Heritage Sites under threat whose care needs major help. The English Wikipedia table lists %d sites on it now, %d cultural and %d natural; Syria has %d, more than any other country. Its text, dated May 2026, gives 53 sites, 14 natural and 39 cultural, so the table has five more cultural sites than the text. A second table lists %d sites that were in danger and came off the list, among them the Gal\u00e1pagos Islands and Yellowstone National Park, which was in danger from 1995 to 2003. The Everglades National Park came off in 2007 and went back on in 2010.' % (len(cur), kc['Cultural'], kc['Natural'], cc['Syria'], len(prev)),
        'Every row comes from the two tables in the English Wikipedia article List of World Heritage in Danger (revision of 18 December 2026), read on %s. The article gives a region, not a country, for each site, so countries come from Wikidata (the country property of each site\u2019s item, read on the same day); a site in two countries is counted once for each. Years in danger are written as the article writes them; an open range such as 1992\u2013 means the site is still listed. Natural or cultural comes from the UNESCO data column.' % READ,
        [{'id': 'tr-danger-now', 'heading': 'Sites in danger now', 'note': 'In the article\u2019s order.', 'sort': None,
          'cols': [{'k': 'site', 'label': 'Site', 'link': 'wp'}, {'k': 'country', 'label': 'Country'}, {'k': 'loc', 'label': 'Region'}, {'k': 'kind', 'label': 'Kind'},
                   {'k': 'listed', 'label': 'World Heritage since', 'num': True, 'plain': True}, {'k': 'since', 'label': 'In danger since', 'num': True, 'plain': True}, {'k': 'why', 'label': 'Threat'}], 'rows': cur},
         {'id': 'tr-danger-before', 'heading': 'Sites that came off the list', 'note': 'In the article\u2019s order.', 'sort': None,
          'cols': [{'k': 'site', 'label': 'Site', 'link': 'wp'}, {'k': 'country', 'label': 'Country'}, {'k': 'loc', 'label': 'Region'}, {'k': 'kind', 'label': 'Kind'},
                   {'k': 'listed', 'label': 'World Heritage since', 'num': True, 'plain': True}, {'k': 'yrs', 'label': 'Years in danger'}], 'rows': prev},
         {'id': 'tr-danger-country', 'heading': 'Sites in danger by country', 'note': 'Counted from the first table.', 'sort': None, 'cols': ccols, 'rows': ctab}],
        [('travel-tourist-arrivals.html', 'The Most Visited Countries'), ('travel-city-visitors.html', 'The Most Visited Cities'), ('time-oldest-buildings.html', 'The Oldest Buildings')], [WP('List of World Heritage in Danger'), ('Wikidata: country (P17) of each site', 'https://www.wikidata.org/wiki/Property:P17')]))
