"""T33-P3 Wing 02 (Matter, Physics & Chemistry) rooms, second set (prep_wing02.py holds the first), from English Wikipedia articles read through Firecrawl on
22 December 2026 and saved as HTML in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are
never typed in by hand. Values stay as the article writes them (ranges included); a numeric key, the first figure,
sorts them."""
import os, re, json, sys
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import htmltable as HT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def raw(n):
    p = os.path.join(RAW, n + '.html'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 2, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', re.sub(r'\^\{[A-Z]\}', '', t or '')).replace(',,', ',').strip(' ,')
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None
def num(t):
    x = re.search(r'\d[\d,]*(?:\.\d+)?', t or ''); return float(x.group().replace(',', '')) if x else None

# ---- Refractive indices (revision of 16 Aug 2026)
h = raw('wp-list-of-refractive-indices')
if h:
    t = HT.tables(h)[0]; assert t[0][0][1] == 'Name of material'
    rows, grp = [], ''
    for r in t[1:]:
        c = [T(x[1]) for x in r]
        if len(set(c)) == 1: grp = c[0]; continue
        rows.append({'name': c[0], 'wp': link(r[0][0]), 'group': grp, 'wl': c[1], 'n': c[2], 'nk': num(c[2])})
    top = max(rows, key=lambda x: x['nk'] or 0); by = {x['name']: x for x in rows}
    print('  refractive', len(rows), top['name'], top['n'], by['Water']['n'], by['Diamond']['n'])
    assert top['name'] == 'Germanium' and by['Water']['n'] == '1.333' and by['Diamond']['n'] == '2.417'
    room(spec('phys-refractive-indices', 'Refractive Indices', 'The refractive index of %d materials, from vacuum and air to water, glass, diamond and germanium, from the English Wikipedia list of refractive indices.' % len(rows),
        'The English Wikipedia list gives water a refractive index of 1.333 and diamond 2.417, both measured at a wavelength of 589.29 nanometres, the yellow sodium D line used for standard measurements. A vacuum is 1 by definition. Of the %d materials in the list, germanium has the highest index, %s.' % (len(rows), top['n'].replace('–', ' to ')),
        'Every row comes from the table in the English Wikipedia article List of refractive indices (revision of 16 August 2026), read on %s, with the article\u2019s own group headings (gases, liquids, solids and other materials). The article notes that a material\u2019s index often depends strongly on the wavelength of light, and more weakly on temperature, pressure and exact composition; the wavelength is shown where the article gives one. Ranges are kept as written; the index column sorts by the first figure.' % READ,
        [{'id': 'tr-refractive', 'heading': 'Materials and their refractive index', 'note': 'In the article\u2019s order. Tap the index to rank the materials, or type a group in the filter box.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Material', 'link': 'wp'}, {'k': 'group', 'label': 'Group'}, {'k': 'wl', 'label': 'Wavelength (nm)'}, {'k': 'n', 'label': 'Refractive index', 'sortk': 'nk'}], 'rows': rows}],
        [('phys-lasers.html', 'Lasers'), ('phys-heat-capacities.html', 'Heat Capacities')], [WP('List of refractive indices')]))

# ---- Specific heat capacities (revision of 17 Jul 2026)
h = raw('wp-table-of-specific-heat-capacities')
if h:
    tabs = HT.tables(h); t, bm = tabs[3], tabs[4]
    assert t[1][3][1] == 'Isobaric' and bm[0][2][1].startswith('c P')
    rows = []
    for r in t[2:]:
        c = [T(x[1]) for x in r]
        rows.append({'name': c[0], 'wp': link(r[0][0]), 'phase': c[1], 'cp': num(c[2]), 'cpm': num(c[3]), 'cvm': num(c[4]), 'cpv': num(c[5]),
                     'cp_t': c[2], 'cpm_t': c[3], 'cvm_t': c[4], 'cpv_t': c[5]})
    B = [{'name': T(r[0][1]), 'wp': link(r[0][0]), 'phase': T(r[1][1]), 'cp': num(r[2][1]), 'cp_t': T(r[2][1])} for r in bm[1:]]
    hi, lo = max(rows, key=lambda x: x['cp']), min(rows, key=lambda x: x['cp']); w = [x for x in rows if x['name'] == 'Water at 25 °C'][0]
    print('  heat', len(rows), len(B), hi['name'], hi['cp'], lo['name'], lo['cp'], w['cp'])
    assert hi['name'] == 'Hydrogen' and lo['name'] == 'Uranium' and w['cp'] == 4.181
    room(spec('phys-heat-capacities', 'Heat Capacities', 'How much heat it takes to warm %d substances and %d building materials, from the English Wikipedia table of specific heat capacities.' % (len(rows), len(B)),
        'It takes 4.181 joules to warm one gram of water at 25 \u00b0C by one kelvin, according to the English Wikipedia table of specific heat capacities. Of the %d substances listed, hydrogen gas takes the most, %s joules per gram, and uranium the least, %s.' % (len(rows), format(hi['cp'], '.3f'), format(lo['cp'], '.3f')),
        'Every row comes from the two tables in the English Wikipedia article Table of specific heat capacities (revision of 17 July 2026), read on %s: the main table of substances and the table of building materials. The article\u2019s footnote markers are left out. Mass heat capacity is in joules per gram per kelvin at constant pressure; molar heat capacities are in joules per mole per kelvin, at constant pressure and at constant volume; volumetric heat capacity is in joules per cubic centimetre per kelvin. A blank cell is one the article leaves blank.' % READ,
        [{'id': 'tr-heat', 'heading': 'Substances', 'note': 'In the article\u2019s order. Tap a column to rank the substances by it.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Substance', 'link': 'wp'}, {'k': 'phase', 'label': 'Phase'}, {'k': 'cp_t', 'label': 'Mass heat capacity, J/(g\u00b7K)', 'sortk': 'cp'},
                   {'k': 'cpm_t', 'label': 'Molar, constant pressure, J/(mol\u00b7K)', 'sortk': 'cpm'}, {'k': 'cvm_t', 'label': 'Molar, constant volume, J/(mol\u00b7K)', 'sortk': 'cvm'}, {'k': 'cpv_t', 'label': 'Volumetric, J/(cm\u00b3\u00b7K)', 'sortk': 'cpv'}], 'rows': rows},
         {'id': 'tr-heat-building', 'heading': 'Building materials', 'note': 'In the article\u2019s order.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Material', 'link': 'wp'}, {'k': 'phase', 'label': 'Phase'}, {'k': 'cp_t', 'label': 'Mass heat capacity, J/(g\u00b7K)', 'sortk': 'cp'}], 'rows': B}],
        [('phys-thermal-conductivity.html', 'Thermal Conductivity'), ('periodic-table.html', 'Periodic Table')], [WP('Table of specific heat capacities')]))

# ---- Thermal conductivities (revision of 14 Dec 2026): the article's sortable list
h = raw('wp-list-of-thermal-conductivities')
if h:
    t = HT.tables(h)[0]; assert t[0][0][1] == 'Material'
    rows = []
    for r in t[1:]:
        name = T(r[0][1].split('}]]}">')[-1])
        rows.append({'name': name, 'wp': link(r[0][0]), 'k': T(r[1][1]).replace(' –', '–'), 'kk': num(r[1][1]), 'note': T(r[2][1])})
    hi, lo = max(rows, key=lambda x: x['kk']), min(rows, key=lambda x: x['kk']); by = {x['name']: x for x in rows}
    print('  thermal', len(rows), hi['name'], hi['k'], lo['name'], lo['k'], by['Silver']['note'], by['Manganese']['note'])
    assert hi['name'] == 'Boron arsenide' and lo['name'] == 'Silica aerogel' and 'Highest' in by['Silver']['note'] and 'Lowest' in by['Manganese']['note']
    room(spec('phys-thermal-conductivity', 'Thermal Conductivity', 'How well %d materials conduct heat, from silica aerogel to boron arsenide, from the sortable list in the English Wikipedia list of thermal conductivities.' % len(rows),
        'Silver conducts heat better than any other pure metal, at %s watts per metre per kelvin, and manganese worst, at %s, according to the English Wikipedia list of thermal conductivities. Among the %d materials in its short list, boron arsenide conducts best, at %s, and silica aerogel least, at %s.' % (by['Silver']['k'], by['Manganese']['k'], len(rows), hi['k'], lo['k']),
        'Every row comes from the sortable list in the English Wikipedia article List of thermal conductivities (revision of 14 December 2026), read on %s. Thermal conductivity is in watts per metre per kelvin; the article explains that for most materials it changes with temperature, and its longer analytical list, not shown here, gives the temperatures. Ranges are kept as written; the conductivity column sorts by the first figure.' % READ,
        [{'id': 'tr-thermal', 'heading': 'Materials by thermal conductivity', 'note': 'In the article\u2019s order. Tap the conductivity to rank them.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Material', 'link': 'wp'}, {'k': 'k', 'label': 'Thermal conductivity, W/(m\u00b7K)', 'sortk': 'kk'}, {'k': 'note', 'label': 'Notes'}], 'rows': rows}],
        [('phys-heat-capacities.html', 'Heat Capacities'), ('phys-hardness.html', 'Hardness')], [WP('List of thermal conductivities')]))
