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
