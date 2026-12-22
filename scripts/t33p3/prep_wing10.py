"""T33-P3 Wing 10 (Earth, Oceans & Climate) rooms from Wikidata SPARQL results saved in scripts/t33p3/raw/
(each .rq beside its .json; read 22 December 2026). Values are Wikidata's normalised SI amounts from best-rank statements.
A room is written only when its raw file exists; rows are never typed in by hand."""
import os, json
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
READ = '22 December 2026'
WDQ = 'https://query.wikidata.org/'
def raw(n):
    p = os.path.join(RAW, n + '.json'); return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else None
def f(v, k=1.0, d=0):
    if v in (None, ''): return None
    x = float(v) / k; return round(x, d) if d else int(round(x))
def cc(s): return ', '.join(sorted(set(x.strip().replace("People's Republic of China", 'China') for x in (s or '').split(',') if x.strip())))
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def common(slug, title, desc, lede, tables, links, extra_src=()):
    return {'slug': slug, 'wing': 10, 'title': title, 'desc': desc, 'read': READ, 'lede': lede,
            'notice': 'Every figure comes from Wikidata, read on %s: the best-ranked statement for each value, converted by Wikidata to metric units. Names link to each entry\u2019s English Wikipedia article. Where Wikidata gives no value the cell is left empty.' % READ,
            'tables': tables, 'links': links, 'sources': [('Wikidata Query Service (query saved in the project as scripts/t33p3/raw/%s.rq)' % slug.replace('earth-', 'wd-'), WDQ)] + list(extra_src)}

M = raw('wd-summits-8000')
if M:
    rows = [{'name': r['mLabel'], 'wp': r.get('wp'), 'elev': f(r['e'], 1, 2) if float(r['e']) % 1 else f(r['e']), 'prom': f(r.get('prom'), 1, 2),
             'range': r.get('range', ''), 'countries': cc(r['countries'])} for r in M]
    sub = [r['name'] for r in rows if r['prom'] is not None and r['prom'] < 300]
    room(common('earth-summits-8000', 'Summits Above 8,000 Metres', 'Every mountain summit higher than 8,000 metres, with its height, prominence, range and countries, from Wikidata.',
        'All %d summits above 8,000 metres stand in the Himalaya and Karakoram of Asia. This room lists each one with its height, its prominence (how far it rises above the lowest ground linking it to a higher peak), its range and the countries it stands in.%s'
        % (len(rows), (' %s rises only %d metres above the saddle that joins it to a higher neighbour, so it is usually counted as a subsidiary summit rather than one of the fourteen \u201ceight-thousanders\u201d.' % (sub[0], [r for r in rows if r['name'] == sub[0]][0]['prom'])) if len(sub) == 1 else ''),
        [{'id': 'tr-summits', 'heading': 'Summits above 8,000 metres', 'note': 'Tap a column heading to sort. Heights and prominence are in metres.', 'sort': 'elev',
          'cols': [{'k': 'name', 'label': 'Summit', 'link': 'wp'}, {'k': 'elev', 'label': 'Height (m)', 'num': True, 'best': 'max', 'dec': 2},
                   {'k': 'prom', 'label': 'Prominence (m)', 'num': True, 'best': 'max', 'dec': 2}, {'k': 'range', 'label': 'Range'}, {'k': 'countries', 'label': 'Countries'}],
          'rows': rows}],
        [('astral.html', 'Astral Earth'), ('wonders.html', 'World Wonders')],
        [('English Wikipedia: Eight-thousander', 'https://en.wikipedia.org/wiki/Eight-thousander')]))

# ---- Islands: Wikipedia "List of islands by area" (Firecrawl markdown saved as raw/wp-list-of-islands-by-area.md, page revision of 21 Dec 2026)
import sys; sys.path.insert(0, H); import mdtable as MT
p = os.path.join(RAW, 'wp-list-of-islands-by-area.md')
if os.path.exists(p):
    md = open(p, encoding='utf-8').read()
    R = [r for r in MT.rows(MT.section(md, '## Islands with areas of 1,000', '## Other areas of note')) if r and r[0].strip().isdigit()]
    # The list prints Södertörn (rank 296) as 120.96 km2 while ranking it between 1,209 and 1,201 km2; the island's own article
    # gives 1,207 km2 (Statistics Sweden), which is used here.
    FIX = {'Södertörn': (1207.0, 'https://en.wikipedia.org/wiki/S%C3%B6dert%C3%B6rn')}
    rows = []
    for r in R:
        L = MT.links(r[1]); nm, url = L[0] if L else (MT.text(r[1]), None)
        area = FIX[nm][0] if nm in FIX else MT.num(r[2])
        # name: the linked primary name; the list's bracketed alternate names are left out (several Antarctic rows carry
        # the same unrelated alternate name), keeping only the "main island" qualifier.
        name = nm + (' (main island)' if 'main island' in r[1] else '')
        rows.append({'rank': int(r[0]), 'name': name, 'wp': url, 'area': round(area, 2), 'nations': MT.text(r[4]) or MT.text(r[5])})
    assert all(rows[i]['area'] >= rows[i + 1]['area'] for i in range(len(rows) - 1)), 'areas out of order'
    gb = [x for x in rows if x['name'] == 'Great Britain'][0]
    spec = common('earth-islands', 'Islands of the World', 'Every island on Earth of 1,000 square kilometres or more, ranked by area, with the nations that share it.',
        'Greenland is the largest island on Earth at about %s km\u00b2, almost three times the size of New Guinea in second place. This room lists all %d islands of 1,000 km\u00b2 or more, from Greenland down to %s, with the nation each belongs to, or Antarctica for the islands of the Antarctic. Great Britain ranks %d.'
        % (f'{round(rows[0]["area"]):,}', len(rows), rows[-1]['name'], gb['rank']),
        [{'id': 'tr-islands', 'heading': 'Islands of 1,000 km\u00b2 or more', 'note': 'Ranked by area. Type an island or a country in the filter box, or tap a heading to sort.', 'sort': 'area',
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Island', 'link': 'wp'}, {'k': 'area', 'label': 'Area (km\u00b2)', 'num': True, 'best': 'max', 'dec': 2},
                   {'k': 'nations', 'label': 'Nation or region'}], 'rows': rows}],
        [('earth-summits-8000.html', 'Summits Above 8,000 Metres'), ('countries.html', 'Countries')])
    spec['notice'] = ('Areas and nations come from the English Wikipedia list of islands by area (revision of 21 December 2026), read on %s. One correction: the list gives S\u00f6dert\u00f6rn 120.96 km\u00b2 while ranking it between islands of 1,209 and 1,201 km\u00b2; its own article gives 1,207 km\u00b2 from Statistics Sweden, which is used here. Mainland Australia and the other continental landmasses are not counted as islands.' % READ)
    spec['sources'] = [('English Wikipedia: List of islands by area', 'https://en.wikipedia.org/wiki/List_of_islands_by_area'), ('English Wikipedia: S\u00f6dert\u00f6rn', FIX['Södertörn'][1])]
    room(spec)

# ---- Rivers: Wikipedia "List of river systems by length" (raw/wp-list-of-river-systems-by-length.md, revision of 21 Dec 2026).
# The list gives a second source's length in brackets; both are kept. Five lengths carry an asterisk the list does not explain; it is dropped.
p = os.path.join(RAW, 'wp-list-of-river-systems-by-length.md')
if os.path.exists(p):
    import re as _re
    md = open(p, encoding='utf-8').read()
    R = [r for r in MT.rows(MT.section(md, '## List of river systems longer than 1,000 km', '## River systems that may have existed')) if len(r) == 8 and _re.match(r'\d+\.', r[0])]
    rows = []
    for r in R:
        L = MT.links(r[1]); parts = [x.strip() for x in MT.text(r[1]).split('\u2013')]
        lt = MT.text(r[2]).replace('*', ''); m = _re.fullmatch(r'([\d,]+)(?: \(([\d,]+)\))?', lt)
        assert m, (r[0], lt)
        num = lambda c: (lambda v: int(v) if v is not None and v == int(v) else v)(MT.num(c)) if MT.text(c) else None
        rows.append({'rank': int(r[0][:-1]), 'name': L[0][0] if L else parts[0], 'wp': L[0][1] if L else None, 'chain': _re.sub(r'(\w)\(', r'\1 (', ' \u2192 '.join(parts[1:])),
                     'len': int(m.group(1).replace(',', '')), 'len2': int(m.group(2).replace(',', '')) if m.group(2) else None,
                     'basin': num(r[4]), 'flow': num(r[5]), 'out': MT.text(r[6]), 'countries': MT.text(r[7])})
    spec = common('earth-rivers', 'Longest River Systems', 'Every river system longer than 1,000 kilometres, with its length, basin, discharge, outflow and countries.',
        'Measured from its farthest source to the sea, the Nile system runs %s km and the Amazon %s km, and some studies put the Amazon first. This room lists all %d river systems longer than 1,000 km, with the second figures other sources give, the size of each basin and where each one ends.'
        % (f"{rows[0]['len']:,}", f"{rows[1]['len']:,}", len(rows)),
        [{'id': 'tr-rivers', 'heading': 'River systems longer than 1,000 km', 'note': 'Lengths in kilometres; \u201cOther sources\u201d is the figure the list gives in brackets. Type a river, a sea or a country in the filter box, or tap a heading to sort.', 'sort': 'len',
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'River system', 'link': 'wp'}, {'k': 'len', 'label': 'Length (km)', 'num': True, 'best': 'max'},
                   {'k': 'len2', 'label': 'Other sources (km)', 'num': True}, {'k': 'basin', 'label': 'Basin (km\u00b2)', 'num': True, 'best': 'max'},
                   {'k': 'flow', 'label': 'Discharge (m\u00b3/s)', 'num': True, 'best': 'max'}, {'k': 'out', 'label': 'Flows into'},
                   {'k': 'chain', 'label': 'Longest headwater chain'}, {'k': 'countries', 'label': 'Countries in the basin'}], 'rows': rows}],
        [('earth-islands.html', 'Islands of the World'), ('earth-summits-8000.html', 'Summits Above 8,000 Metres')])
    spec['notice'] = ('Figures come from the English Wikipedia list of river systems by length (revision of 21 December 2026), read on %s. A river\u2019s length depends on where its source and mouth are drawn, so sources disagree; where the list gives a second figure it is shown as \u201cOther sources\u201d. The list asks for more citations for basin areas, discharges and basin countries. Ranks are the list\u2019s own, and tied systems share a rank. Where the list gives no discharge, that cell is empty.' % READ)
    spec['sources'] = [('English Wikipedia: List of river systems by length', 'https://en.wikipedia.org/wiki/List_of_river_systems_by_length')]
    room(spec)

from urllib.parse import unquote as _uq
def _title(url): return _uq(url.split('/wiki/')[1]).replace('_', ' ') if url else None

# ---- Lakes: Wikipedia "List of lakes by area", conventional list (raw/wp-list-of-lakes-by-area.md, revision of 10 Dec 2026)
p = os.path.join(RAW, 'wp-list-of-lakes-by-area.md')
if os.path.exists(p):
    import re as _re
    md = open(p, encoding='utf-8').read()
    R = [r for r in MT.rows(MT.section(md, '## Conventional list', '## Geological list')) if len(r) == 10 and r[1].strip().isdigit()]
    rows = []
    for r in R:
        L = MT.links(r[2]); kind = MT.text(r[4]).split('(')[0].strip()
        rows.append({'rank': int(r[1]), 'name': _title(L[0][1]) if L else MT.text(r[2]), 'wp': L[0][1] if L else None,
                     'countries': MT.text(r[3]), 'kind': 'Variable' if kind.startswith('Variable') else kind,
                     'area': MT.num(r[5]), 'len': MT.num(r[6]), 'depth': MT.num(r[7]), 'vol': MT.num(r[8])})
    for x in rows:
        for k in ('area', 'len', 'depth', 'vol'):
            if x[k] is not None and x[k] == int(x[k]): x[k] = int(x[k])
    assert all(rows[i]['area'] >= rows[i + 1]['area'] for i in range(len(rows) - 1))
    deep = max(rows, key=lambda x: x['depth'] or 0); vol2 = sorted(rows, key=lambda x: -(x['vol'] or 0))[1]
    spec = common('earth-lakes', 'Great Lakes of the World', 'Every lake of 3,000 square kilometres or more, with its area, length, greatest depth, volume and shoreline countries.',
        'The Caspian Sea is the largest lake on Earth at %s km\u00b2, more than four times the size of Lake Superior. %s is the deepest at %s metres and, after the Caspian, holds the most water. This room lists all %d lakes of 3,000 km\u00b2 or more.'
        % (f"{rows[0]['area']:,}", deep['name'], f"{deep['depth']:,}", len(rows)),
        [{'id': 'tr-lakes', 'heading': 'Lakes of 3,000 km\u00b2 or more', 'note': 'Ranked by area. Tap a heading to sort by depth or volume, or type a country in the filter box.', 'sort': 'area',
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Lake', 'link': 'wp'}, {'k': 'area', 'label': 'Area (km\u00b2)', 'num': True, 'best': 'max', 'dec': 1},
                   {'k': 'len', 'label': 'Length (km)', 'num': True, 'best': 'max'}, {'k': 'depth', 'label': 'Greatest depth (m)', 'num': True, 'best': 'max', 'dec': 2},
                   {'k': 'vol', 'label': 'Volume (km\u00b3)', 'num': True, 'best': 'max', 'dec': 3}, {'k': 'kind', 'label': 'Water'},
                   {'k': 'countries', 'label': 'Shoreline countries'}], 'rows': rows}],
        [('earth-rivers.html', 'Longest River Systems'), ('earth-islands.html', 'Islands of the World')])
    assert vol2['name'] == deep['name'], (vol2['name'], deep['name'])
    spec['notice'] = ('Figures come from the conventional list in the English Wikipedia list of lakes by area (revision of 10 December 2026), read on %s. Lake Vostok lies under the Antarctic ice and its volume is given there as 5,400 \u00b1 1,600 km\u00b3; the table shows 5,400. Where the list gives no depth, that cell is empty.' % READ)
    spec['sources'] = [('English Wikipedia: List of lakes by area', 'https://en.wikipedia.org/wiki/List_of_lakes_by_area')]
    room(spec)

# ---- Deserts: Wikipedia "List of deserts by area" (raw/wp-list-of-deserts-by-area.md, revision of 7 Oct 2026)
p = os.path.join(RAW, 'wp-list-of-deserts-by-area.md')
if os.path.exists(p):
    md = open(p, encoding='utf-8').read()
    R = [r for r in MT.rows(md) if len(r) == 8 and r[0].strip().isdigit()]
    rows = []
    for r in R:
        L = MT.links(r[1]); c = MT.text(r[7])
        rows.append({'rank': int(r[0]), 'name': MT.text(r[1]), 'wp': L[0][1] if L else None, 'kind': MT.text(r[2]),
                     'area': int(MT.num(r[4])), 'region': MT.text(r[6]), 'countries': '' if c == 'N/A' else c})
    hot = [x for x in rows if x['kind'] == 'Subtropical'][0]
    spec = common('earth-deserts', 'Deserts of the World', 'The 31 largest deserts on Earth, from the polar deserts to the Sahara, with type, area, region and countries.',
        'A desert is defined by how little rain or snow falls, not by heat, so the two largest on Earth are the cold polar deserts of the Antarctic and the Arctic. The %s is the largest hot desert at %s km\u00b2. This room lists the %d largest deserts with their type, area and the countries they cross.'
        % (hot['name'], f"{hot['area']:,}", len(rows)),
        [{'id': 'tr-deserts', 'heading': 'The largest deserts', 'note': 'Ranked by area. Tap a heading to sort, or type a type or a country in the filter box.', 'sort': 'area',
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Desert', 'link': 'wp'}, {'k': 'kind', 'label': 'Type'},
                   {'k': 'area', 'label': 'Area (km\u00b2)', 'num': True, 'best': 'max'}, {'k': 'region', 'label': 'Region'}, {'k': 'countries', 'label': 'Countries'}], 'rows': rows}],
        [('earth-lakes.html', 'Great Lakes of the World'), ('earth-islands.html', 'Islands of the World')])
    spec['notice'] = ('Figures come from the English Wikipedia list of deserts by area (revision of 7 October 2026), read on %s. Desert boundaries are drawn differently by different sources, so other references give other areas; this room follows that one list throughout. The Antarctic Desert has no countries.' % READ)
    spec['sources'] = [('English Wikipedia: List of deserts by area', 'https://en.wikipedia.org/wiki/List_of_deserts_by_area')]
    room(spec)

def _pct(c):
    import re as _r; m = _r.search(r'\(([\d.]+)%\)', MT.text(c)); return float(m.group(1)) if m else None
def _int(v): return int(v) if v is not None and v == int(v) else v

# ---- Oceans: Wikipedia "Ocean", sections Oceanic divisions and Depth (raw/wp-ocean.md, revision of 21 Dec 2026)
p = os.path.join(RAW, 'wp-ocean.md')
if os.path.exists(p):
    md = open(p, encoding='utf-8').read()
    R = [r for r in MT.rows(MT.section(md, '### Oceanic divisions', '### Ocean basins')) if len(r) == 7 and r[0].strip().isdigit()]
    oc = [{'rank': int(r[0]), 'name': MT.text(r[1]).replace('Antarctic/Southern Ocean', 'Southern (Antarctic) Ocean'), 'wp': (MT.links(r[1]) or [(None, None)])[0][1], 'where': MT.text(r[2]).replace('., ', '. '),
           'area': _int(MT.num(r[3])), 'areapct': _pct(r[3]), 'vol': _int(MT.num(r[4])), 'volpct': _pct(r[4]), 'depth': _int(MT.num(r[5])), 'coast': _int(MT.num(r[6]))} for r in R]
    D = [r for r in MT.rows(MT.section(md, '### Depth', '### Oceanic zones')) if len(r) == 3 and r[0][0].isdigit()]
    bands = []
    for r in D:
        lo = MT.text(r[0]); pct = MT.text(r[2])
        bands.append({'band': lo.replace('10,000 +', 'Below 10,000').replace('\u2013', ' to ') + ('' if '+' in lo else ' m'), 'area': _int(MT.num(r[1])),
                      'pct': None if pct.startswith('<') else MT.num(pct), 'pctlabel': pct.replace(' ', '')})
    for b in bands:
        if b['band'].startswith('Below'): b['band'] += ' m'
    big = max(bands, key=lambda b: b['area'])
    spec = common('earth-oceans', 'The Five Oceans', 'The five oceans compared by area, volume, average depth and coastline, and how much of the seafloor lies at each depth.',
        'One connected World Ocean covers about 71%% of Earth\u2019s surface, and by convention it is divided into five oceans. The Pacific alone holds %s%% of all ocean water. More than half of the seafloor, %s%%, lies between 4,000 and 6,000 metres down.'
        % (oc[0]['volpct'], big['pct']),
        [{'id': 'tr-oceans', 'heading': 'The five oceans', 'note': 'Shares are of the whole World Ocean. Tap a heading to sort.', 'sort': 'area',
          'cols': [{'k': 'name', 'label': 'Ocean', 'link': 'wp'}, {'k': 'area', 'label': 'Area (km\u00b2)', 'num': True, 'best': 'max'}, {'k': 'areapct', 'label': 'Share of area (%)', 'num': True, 'dec': 1},
                   {'k': 'vol', 'label': 'Volume (km\u00b3)', 'num': True, 'best': 'max'}, {'k': 'volpct', 'label': 'Share of water (%)', 'num': True, 'dec': 1},
                   {'k': 'depth', 'label': 'Average depth (m)', 'num': True, 'best': 'max'}, {'k': 'coast', 'label': 'Coastline (km)', 'num': True, 'best': 'max'}, {'k': 'where', 'label': 'Where'}], 'rows': oc},
         {'id': 'tr-depths', 'heading': 'How deep the seafloor lies', 'note': 'The area of seafloor in each depth band, from the shallow shelves to the deepest trenches.', 'sort': None,
          'cols': [{'k': 'band', 'label': 'Depth band'}, {'k': 'area', 'label': 'Seafloor area (km\u00b2)', 'num': True, 'best': 'max'}, {'k': 'pctlabel', 'label': 'Share of seafloor'}], 'rows': bands}],
        [('earth-lakes.html', 'Great Lakes of the World'), ('earth-islands.html', 'Islands of the World')])
    spec['notice'] = ('Both tables come from the English Wikipedia article Ocean (revision of 21 December 2026), read on %s: the five-ocean table in its section on oceanic divisions and the seafloor table in its section on depth. The five-ocean division has been the convention of the International Hydrographic Organization since 2000.' % READ)
    spec['sources'] = [('English Wikipedia: Ocean', 'https://en.wikipedia.org/wiki/Ocean')]
    room(spec)

# ---- Earthquakes: Wikipedia "Lists of earthquakes" (raw/wp-lists-of-earthquakes.md, revision of 18 Dec 2026)
p = os.path.join(RAW, 'wp-lists-of-earthquakes.md')
if os.path.exists(p):
    import re as _re
    md = open(p, encoding='utf-8').read()
    def evt(c):
        L = MT.links(c); return MT.text(c), (L[0][1] if L else None)
    S = MT.rows(MT.section(md, '## Strongest earthquakes by magnitude', '### Pre-instrumental earthquakes'))[1:]
    strong, rank = [], None
    for r in S:
        if len(r) == 5: rank = int(r[0]); r = r[1:]
        nm, url = evt(r[2]); d = MT.text(r[0])
        strong.append({'rank': rank, 'name': nm, 'wp': url, 'date': d, 'year': int(d[-4:]), 'where': MT.text(r[1]).replace('**', ''), 'mag': MT.text(r[3])})
    K = [r for r in MT.rows(MT.section(md, '## Deadliest earthquakes', '### Deadliest earthquakes by year')) if len(r) == 6 and r[0] != 'Event']
    dead = []
    for i, r in enumerate(K):
        nm, url = evt(r[0]); d = MT.text(r[1])
        dead.append({'rank': i + 1, 'name': nm, 'wp': url, 'date': d, 'year': int(_re.search(r'(\d{3,4})$', d).group(1)), 'where': MT.text(r[2]),
                     'toll': MT.text(r[3]), 'mag': _re.sub(r'\s*Seismic magnitude scales', '', MT.text(r[4]))})
    assert len(strong) == 19 and strong[0]['name'] == '1960 Valdivia earthquake'
    spec = common('earth-earthquakes', 'Great Earthquakes', 'The strongest earthquakes measured since 1900 and the earthquakes that killed about 100,000 people or more, with date, place, magnitude and death toll.',
        'The strongest earthquake ever measured struck Valdivia in Chile on %s, at magnitude %s. This room lists the %d strongest earthquakes measured since seismographs came into use around 1900, and the %d earthquakes known to have killed about 100,000 people or more, led by the %s with %s deaths.'
        % (strong[0]['date'], strong[0]['mag'], len(strong), len(dead), dead[0]['name'], ('more than ' + dead[0]['toll'][:-1]) if dead[0]['toll'].endswith('+') else dead[0]['toll']),
        [{'id': 'tr-strong', 'heading': 'The strongest earthquakes since 1900', 'note': 'Magnitudes are moment magnitudes; a range means sources differ. Tied earthquakes share a rank.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Earthquake', 'link': 'wp'}, {'k': 'date', 'label': 'Date'}, {'k': 'year', 'label': 'Year', 'plain': True, 'num': True},
                   {'k': 'where', 'label': 'Where'}, {'k': 'mag', 'label': 'Magnitude'}], 'rows': strong},
         {'id': 'tr-deadly', 'heading': 'Earthquakes with about 100,000 deaths or more', 'note': 'In the order the source lists them. Death tolls for older earthquakes are estimates, and a range means sources differ.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Order', 'num': True}, {'k': 'name', 'label': 'Earthquake', 'link': 'wp'}, {'k': 'date', 'label': 'Date'}, {'k': 'year', 'label': 'Year', 'plain': True, 'num': True},
                   {'k': 'where', 'label': 'Where'}, {'k': 'toll', 'label': 'Deaths'}, {'k': 'mag', 'label': 'Magnitude'}], 'rows': dead}],
        [('earth-summits-8000.html', 'Summits Above 8,000 Metres'), ('earth-oceans.html', 'The Five Oceans')])
    spec['notice'] = ('Both tables come from the English Wikipedia article Lists of earthquakes (revision of 18 December 2026), read on %s, in the order that article gives. Magnitudes before about 1900 are estimated from historical reports of damage, so the strongest-earthquake table starts in 1900.' % READ)
    spec['sources'] = [('English Wikipedia: Lists of earthquakes', 'https://en.wikipedia.org/wiki/Lists_of_earthquakes')]
    room(spec)

# ---- Seven Summits: Wikipedia "Seven Summits" (raw/wp-seven-summits.md, revision of 9 Dec 2026)
p = os.path.join(RAW, 'wp-seven-summits.md')
if os.path.exists(p):
    md = open(p, encoding='utf-8').read()
    R = [r for r in MT.rows(md) if len(r) == 12 and r[1].strip() and MT.text(r[1]) != 'Peak']
    rows = []
    for r in R:
        L = MT.links(r[1]); lists = [n for n, c in (('Bass', r[2]), ('Messner', r[3]), ('Hackett', r[4])) if '\u2714' in c]
        dash = lambda c: '' if MT.text(c) in ('\u2013', '-') else MT.text(c)
        rows.append({'name': MT.text(r[1]), 'wp': L[0][1] if L else None, 'elev': int(MT.num(r[5])), 'prom': int(MT.num(r[6])), 'cont': MT.text(r[7]),
                     'range': dash(r[8]), 'country': dash(r[9]), 'first': int(MT.num(r[10])), 'lists': ', '.join(lists)})
    assert len(rows) == 9 and rows[0]['name'] == 'Mount Everest'
    spec = common('earth-seven-summits', 'The Seven Summits', 'The highest summit of each continent, as climbers count them on the Bass, Messner and Hackett lists, with height, prominence and first ascent.',
        'On 30 April 1985 Richard Bass became the first climber to reach the highest summit on all seven continents. Climbers disagree on Europe and on Australia, so three lists are in use, and between them they name %d summits, from Everest at %s metres to Mount Kosciuszko at %s metres.'
        % (len(rows), f"{rows[0]['elev']:,}", f"{min(x['elev'] for x in rows):,}"),
        [{'id': 'tr-seven', 'heading': 'Every summit on the three lists', 'note': 'The last column shows which of the three lists name each summit. Tap a heading to sort.', 'sort': 'elev',
          'cols': [{'k': 'name', 'label': 'Summit', 'link': 'wp'}, {'k': 'cont', 'label': 'Continent'}, {'k': 'elev', 'label': 'Height (m)', 'num': True, 'best': 'max'},
                   {'k': 'prom', 'label': 'Prominence (m)', 'num': True, 'best': 'max'}, {'k': 'range', 'label': 'Range'}, {'k': 'country', 'label': 'Country'},
                   {'k': 'first', 'label': 'First ascent', 'plain': True, 'num': True, 'best': 'min'}, {'k': 'lists', 'label': 'On the list of'}], 'rows': rows}],
        [('earth-summits-8000.html', 'Summits Above 8,000 Metres'), ('earth-trenches.html', 'The Deepest Trenches')])
    spec['notice'] = ('Figures come from the English Wikipedia article Seven Summits (revision of 9 December 2026), read on %s. The Bass list counts Mount Kosciuszko for Australia, the Messner list counts Puncak Jaya instead, and the Hackett list counts Mont Blanc for Europe. Kilimanjaro stands alone and belongs to no range, and Mount Vinson is in Antarctica, which belongs to no country, so those cells are empty.' % READ)
    spec['sources'] = [('English Wikipedia: Seven Summits', 'https://en.wikipedia.org/wiki/Seven_Summits')]
    room(spec)

# ---- Trenches: Wikipedia "Oceanic trench" (raw/wp-oceanic-trench.md, revision of 11 Dec 2026)
p = os.path.join(RAW, 'wp-oceanic-trench.md')
if os.path.exists(p):
    md = open(p, encoding='utf-8').read()
    R = [r for r in MT.rows(MT.section(md, '## Deepest oceanic trenches', '## Notable oceanic trenches')) if len(r) == 5 and MT.text(r[0]) != 'Trench']
    deep = []
    for r in R:
        L = MT.links(r[0])
        deep.append({'name': MT.text(r[0]), 'wp': L[0][1] if L else None, 'ocean': MT.text(r[1]), 'point': MT.text(r[2]), 'depth': int(MT.num(r[3]))})
    N = [r for r in MT.rows(MT.section(md, '## Notable oceanic trenches', '## Ancient oceanic trenches')) if len(r) == 2 and MT.text(r[0]) != 'Trench']
    notable = []
    for r in N:
        L = MT.links(r[0])
        notable.append({'name': MT.text(r[0]).rstrip(' *'), 'wp': L[0][1] if L else None, 'where': MT.text(r[1]).rstrip('.')})
    top = max(deep, key=lambda x: x['depth'])
    assert top['point'] == 'Challenger Deep'
    spec = common('earth-trenches', 'The Deepest Trenches', 'The deepest points of the ocean trenches, with the named deep and its depth, and where the notable trenches lie.',
        'Ocean trenches form where one tectonic plate slides beneath another. The deepest point on Earth is the %s in the %s, %s metres below the sea surface: deeper than Mount Everest is tall. This room lists %d of the deepest points in the trenches and %d notable trenches.'
        % (top['point'], top['name'], f"{top['depth']:,}", len(deep), len(notable)),
        [{'id': 'tr-deep', 'heading': 'The deepest points', 'note': 'Ranked by depth. Some trenches appear twice because they hold more than one named deep.', 'sort': 'depth',
          'cols': [{'k': 'name', 'label': 'Trench', 'link': 'wp'}, {'k': 'point', 'label': 'Deepest point'}, {'k': 'depth', 'label': 'Greatest depth (m)', 'num': True, 'best': 'max'},
                   {'k': 'ocean', 'label': 'Ocean'}], 'rows': deep},
         {'id': 'tr-notable', 'heading': 'Notable trenches', 'note': 'Where each trench lies, in alphabetical order.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Trench', 'link': 'wp'}, {'k': 'where', 'label': 'Where it lies'}], 'rows': notable}],
        [('earth-oceans.html', 'The Five Oceans'), ('earth-seven-summits.html', 'The Seven Summits')])
    spec['notice'] = ('Both tables come from the English Wikipedia article Oceanic trench (revision of 11 December 2026), read on %s. That article warns that recent depth measurements are accurate to about 15 metres and older ones may be off by hundreds of metres. Its list of deepest points also includes the Molloy Deep, which it places on the Mid-Atlantic Ridge rather than in a trench. Where no deep has a name, that cell is empty.' % READ)
    spec['sources'] = [('English Wikipedia: Oceanic trench', 'https://en.wikipedia.org/wiki/Oceanic_trench')]
    room(spec)
