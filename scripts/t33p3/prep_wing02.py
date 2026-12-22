"""T33-P3 Wing 02 (Matter, Physics & Chemistry) rooms from English Wikipedia articles read through Firecrawl on
22 December 2026 and saved as markdown in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are
never typed in by hand. The markdown loses superscripts and overbars; sup() and bar() put back only what the
table's own layout makes certain (an exponent after a unit symbol or after x10, an antiparticle written the same as
its particle)."""
import os, re, json, sys
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import mdtable as MT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def md(n):
    p = os.path.join(RAW, n + '.md'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def T(c): return re.sub(r'\s+', ' ', MT.text(c).replace('\u2060', '').replace('**', '')).strip(' ,')
def tidy(s): return re.sub(r'\s*,\s*,\s*', ', ', s).strip(' ,')
def first(c):
    L = [l for x, l in MT.links(c) if l]; return L[0] if L else None
SUB = str.maketrans('0123456789', '\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089')
SUP = str.maketrans('0123456789\u2212-', '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207b\u207b')
def sup(s):
    s = re.sub(r'\u00d710(\u2212?\d+)', lambda m: '\u00d710' + m.group(1).translate(SUP), s)
    s = re.sub(r'(?<=[A-Za-z\u03a9])(\u2212?\d+)(?=$|[\u22c5/ ).,])', lambda m: m.group(1).translate(SUP), s)
    return re.sub(r'([\d\u2070\u00b9\u00b2\u00b3\u2074-\u2079])([A-Za-z])', r'\1 \2', s)
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 2, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def lo(t):
    x = re.search(r'\d+(?:\.\d+)?', t or ''); return float(x.group()) if x else None

# ---- Mohs scale (revision of 20 Oct 2026): the ten reference minerals and the list of examples
m = md('wp-mohs-scale')
if m:
    ref = [{'mohs': int(T(r[0])), 'name': T(r[1]).replace(', , ', ' '), 'wp': first(r[1]), 'formula': re.sub(r'(?<=[A-Za-z)])(\d+)', lambda x: x.group(1).translate(SUB), T(r[2])), 'abs': int(T(r[3]))}
           for r in MT.rows(MT.section(m, '## Reference minerals', '## Examples')) if T(r[0]).isdigit()]
    ex = [{'h': T(r[0]).replace('near10', 'near 10'), 'hs': lo(T(r[0])), 'name': T(r[1]), 'wp': first(r[1])}
          for r in MT.rows(MT.section(m, '## Examples', '## Use')) if len(r) == 2 and lo(T(r[0])) is not None]
    assert len(ref) == 10 and ref[-1]['name'] == 'Diamond' and ref[-2]['abs'] == 400 and ref[-1]['abs'] == 1500
    room(spec('phys-hardness', 'The Hardness Scale', 'The Mohs scale of mineral hardness: its ten reference minerals from talc to diamond, and how hard everyday materials are on it.',
        'The Mohs scale ranks minerals from 1 to 10 by which one can scratch which: a harder material scratches a softer one. Talc is 1 and diamond is 10, but the steps are not equal: measured with a sclerometer, diamond is about four times as hard as corundum, the mineral at 9. This room shows the ten reference minerals and %d materials on the scale.' % len(ex),
        'Both tables come from the English Wikipedia article Mohs scale (revision of 20 October 2026), read on %s. Absolute hardness is the article\u2019s figure measured with a sclerometer, a scratch-testing instrument, with talc as 1. The article marks its list of examples as needing more citations; a range such as \u201c2\u20132.5\u201d is its own, and the table sorts it by its lower figure.' % READ,
        [{'id': 'tr-mohs', 'heading': 'The ten reference minerals', 'note': 'Each mineral scratches the ones above it in this table.', 'sort': 'mohs', 'dir': 'asc',
          'cols': [{'k': 'mohs', 'label': 'Mohs hardness', 'num': True}, {'k': 'name', 'label': 'Mineral', 'link': 'wp'}, {'k': 'formula', 'label': 'Chemical formula'},
                   {'k': 'abs', 'label': 'Absolute hardness', 'num': True, 'best': 'max'}], 'rows': ref},
         {'id': 'tr-mohs-ex', 'heading': 'Everyday materials on the scale', 'note': 'From soft potassium to diamond. Type a material in the filter box.', 'sort': 'h', 'dir': 'asc',
          'cols': [{'k': 'h', 'label': 'Mohs hardness', 'sortk': 'hs'}, {'k': 'name', 'label': 'Material', 'link': 'wp'}], 'rows': ex}],
        [('periodic-table.html', 'Periodic Table'), ('phys-si-units.html', 'Units of Measurement')], [WP('Mohs scale')]))

# ---- Lasers: "List of laser types" (revision of 28 Nov 2026), seven families; a blank pump cell carries the one above
m = md('wp-list-of-laser-types')
if m:
    fams = [('Gas', '## Gas lasers', '## Chemical lasers'), ('Chemical', '## Chemical lasers', '## Dye lasers'), ('Dye', '## Dye lasers', '## Metal-vapor lasers'),
            ('Metal vapour', '## Metal-vapor lasers', '## Solid-state lasers'), ('Solid-state', '## Solid-state lasers', '## Semiconductor lasers'),
            ('Semiconductor', '## Semiconductor lasers', '## Other types of lasers'), ('Other', '## Other types of lasers', '## See also')]
    rows = []
    for fam, a, b in fams:
        pump = ''
        for r in MT.rows(MT.section(m, a, b)):
            if T(r[0]).startswith('Laser gain medium'): continue
            if len(r) == 4: pump = T(r[2])
            note = T(r[-1]).replace('[citation needed]', '').strip()
            rows.append({'name': T(r[0]).replace('\u2013 ', '\u2013').replace('/ ', '/'), 'wp': first(r[0]), 'fam': fam, 'wave': T(r[1]).replace('nm', ' nm').replace('  ', ' ').replace('\u03bcm', ' \u03bcm').replace('  ', ' '),
                         'pump': pump, 'use': note})
    from collections import Counter
    c = Counter(x['fam'] for x in rows)
    gan = [x for x in rows if x['name'] == 'GaN']; assert gan and '405' in gan[0]['use']
    ruby = [x for x in rows if x['name'] == 'Ruby laser']; assert 'Maiman in May 1960' in ruby[0]['use'] and ruby[0]['wave'] == '694.3 nm'
    room(spec('phys-lasers', 'Lasers of Every Kind', 'Every kind of laser in the English Wikipedia list of laser types: what does the lasing, the colours of light it gives, how it is powered and what it is used for.',
        'The first laser, invented by Theodore Maiman in May 1960, was a ruby laser that shone at 694.3 nm. Today Blu-ray discs use 405 nm light from gallium nitride (GaN) laser diodes. This room lists %d kinds of laser in seven families, named after the material that does the lasing, from helium\u2013neon gas to semiconductor lasers and experimental designs.' % len(rows),
        'Every entry comes from the English Wikipedia list of laser types (revision of 28 November 2026), read on %s, in its seven families. Wavelengths, pump sources and uses are given as the list gives them; where the list gives one pump source for several lasers in a row, each of them shows it. Where the list gives no use, the cell is empty.' % READ,
        [{'id': 'tr-laser', 'heading': 'Laser types', 'note': 'Grouped by family. Type a use such as \u201csurgery\u201d or a family such as \u201cSolid-state\u201d in the filter box.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Gain medium and type', 'link': 'wp'}, {'k': 'fam', 'label': 'Family'}, {'k': 'wave', 'label': 'Wavelength'},
                   {'k': 'pump', 'label': 'Pumped by'}, {'k': 'use', 'label': 'Uses and notes'}], 'rows': rows}],
        [('phys-particles.html', 'The Particle Zoo'), ('periodic-table.html', 'Periodic Table')], [WP('List of laser types')]))

# ---- Particles: "List of particles" (revision of 18 Nov 2026), the Standard Model tables
m = md('wp-list-of-particles')
if m:
    def bar(sym, anti):  # the markdown drops the overbar that marks an antiparticle written with the same letter
        return anti[0] + '\u0304' + anti[1:] if anti == sym else anti
    def fermions(a, b):
        out, gen = [], ''
        for r in MT.rows(MT.section(m, a, b)):
            c = [T(x) for x in r]
            if c[0] == 'Generation': continue
            if len(c) == 7: gen = c[0]; c = c[1:]
            sym = c[1].replace(', ', ''); anti = c[2].replace(', ', '')
            out.append({'gen': int(gen), 'name': c[0], 'wp': first(r[-6]), 'sym': sym, 'anti': bar(sym, anti), 'spin': c[3].replace(' ', ''),
                        'charge': c[4].replace(' ', ''), 'mass': c[5], 'ms': lo(c[5].replace('< ', ''))})
        return out
    q = fermions('#### Quarks', '#### Leptons'); l = fermions('#### Leptons', '### Bosons')
    bo = [{'name': T(r[0]), 'wp': first(r[0]), 'sym': T(r[1]).replace('H0', 'H\u2070'), 'anti': T(r[2]), 'spin': T(r[3]), 'charge': T(r[4]), 'mass': T(r[5]), 'ms': lo(T(r[5])), 'force': T(r[6]), 'seen': T(r[7])}
          for r in MT.rows(MT.section(m, '### Bosons', '## Composite particles')) if T(r[0]) != 'Name']
    assert len(q) == 6 and len(l) == 6 and len(bo) == 5 and max(q, key=lambda x: x['ms'])['name'] == 'top'
    F = [{'k': 'name', 'label': 'Particle', 'link': 'wp'}, {'k': 'gen', 'label': 'Generation', 'num': True}, {'k': 'sym', 'label': 'Symbol'}, {'k': 'anti', 'label': 'Antiparticle'},
         {'k': 'spin', 'label': 'Spin (\u0127)'}, {'k': 'charge', 'label': 'Charge (e)'}, {'k': 'mass', 'label': 'Mass (MeV/c\u00b2)', 'sortk': 'ms'}]
    top = [x for x in q if x['name'] == 'top'][0]; el = [x for x in l if x['name'] == 'electron'][0]; assert top['ms'] / el['ms'] > 300000
    room(spec('phys-particles', 'The Particle Zoo', 'The 17 elementary particles of the Standard Model: six quarks, six leptons and five bosons, with their spin, charge and mass.',
        'Everything around you is built from a handful of elementary particles. The Standard Model of particle physics counts six quarks, six leptons and five bosons. The heaviest of them, the top quark, has a mass of %s MeV/c\u00b2, more than 300,000 times that of the electron.' % top['mass'],
        'All three tables come from the English Wikipedia list of particles (revision of 18 November 2026), read on %s. Masses are given as that list gives them, with their uncertainty; for neutrinos only an upper limit is known. In print an antiparticle that shares its particle\u2019s letter is written with a bar over it, shown here as a line above the letter.' % READ,
        [{'id': 'tr-quarks', 'heading': 'Quarks', 'note': 'The six quarks, in three generations.', 'sort': None, 'cols': F, 'rows': q},
         {'id': 'tr-leptons', 'heading': 'Leptons', 'note': 'The electron, its two heavier cousins and their three neutrinos.', 'sort': None, 'cols': F, 'rows': l},
         {'id': 'tr-bosons', 'heading': 'Bosons', 'note': 'The particles that carry the forces, and the Higgs boson. Masses here are in GeV/c\u00b2.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Particle', 'link': 'wp'}, {'k': 'sym', 'label': 'Symbol'}, {'k': 'anti', 'label': 'Antiparticle'}, {'k': 'spin', 'label': 'Spin (\u0127)'},
                   {'k': 'charge', 'label': 'Charge (e)'}, {'k': 'mass', 'label': 'Mass (GeV/c\u00b2)', 'sortk': 'ms'}, {'k': 'force', 'label': 'Interaction'}, {'k': 'seen', 'label': 'Observed'}], 'rows': bo}],
        [('phys-lasers.html', 'Lasers of Every Kind'), ('periodic-table.html', 'Periodic Table')], [WP('List of particles')]))

# ---- SI: "International System of Units" (revision of 6 Dec 2026): constants, base units, derived units, prefixes
m = md('wp-international-system-of-units')
if m:
    k = [{'sym': T(r[0]).replace(' ', ''), 'name': T(r[1]).replace('133Cs', '\u00b9\u00b3\u00b3Cs').replace('540THz', '540 THz'), 'val': sup(T(r[2]))} for r in MT.rows(MT.section(m, '### SI defining constants', '### SI base units')) if T(r[0]) != 'Symbol']
    base = [{'name': T(r[0]), 'wp': first(r[0]), 'sym': T(r[1]), 'q': T(r[3]).replace(', , ', ' '), 'def': sup(T(r[5])).replace('N A,', 'NA,')}
            for r in MT.rows(MT.section(m, '### SI base units', '#### Notes')) if T(r[0]) != 'Unit name']
    der = [{'name': T(r[0]), 'wp': first(r[0]), 'sym': T(r[1]), 'q': T(r[2]), 'base': sup(T(r[3])), 'other': sup(T(r[4]))}
           for r in MT.rows(MT.section(m, '### Derived units', '#### Notes')) if T(r[0]) != 'Name']
    pre, year = [], ''
    for r in MT.rows(MT.section(m, '### Prefixes', '### Coherent')):
        c = [T(x) for x in r]
        if len(c) < 4 or c[0] in ('Prefix', 'Name'): continue
        if len(c) == 5: year = c[4]
        e = re.match(r'10(\u2212?\d+)$', c[2]); assert e, c
        pre.append({'name': c[0], 'sym': c[1], 'pow': '10' + e.group(1).translate(SUP), 'ps': int(e.group(1).replace('\u2212', '-')), 'dec': c[3], 'year': year})
    assert len(k) == 7 and len(base) == 7 and len(der) == 22 and len([p for p in pre if p['name'] != '\u2014']) == 24
    room(spec('phys-si-units', 'Units of Measurement', 'The International System of Units: its seven defining constants, seven base units, 22 named derived units and 24 prefixes.',
        'The International System of Units consists of seven defining constants, seven base units, an unlimited number of derived units and a set of prefixes. One of the constants is the speed of light, fixed at exactly 299,792,458 metres per second. This room shows all of them, from the second to the 24 prefixes that run from quecto to quetta.',
        'All four tables come from the English Wikipedia article International System of Units (revision of 6 December 2026), read on %s. Values are exact by definition. The year a prefix was adopted is shown as the article gives it; where it gives one year for a group of prefixes, each of them shows that year.' % READ,
        [{'id': 'tr-si-k', 'heading': 'The seven defining constants', 'note': 'Fixed values that define every SI unit.', 'sort': None,
          'cols': [{'k': 'sym', 'label': 'Symbol'}, {'k': 'name', 'label': 'Constant'}, {'k': 'val', 'label': 'Exact value'}], 'rows': k},
         {'id': 'tr-si-base', 'heading': 'The seven base units', 'note': 'Every other SI unit is built from these.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Unit', 'link': 'wp'}, {'k': 'sym', 'label': 'Symbol'}, {'k': 'q', 'label': 'Measures'}, {'k': 'def', 'label': 'Definition'}], 'rows': base},
         {'id': 'tr-si-der', 'heading': 'Derived units with their own names', 'note': 'The 22 derived units that have a special name and symbol.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Unit', 'link': 'wp'}, {'k': 'sym', 'label': 'Symbol'}, {'k': 'q', 'label': 'Measures'}, {'k': 'base', 'label': 'In base units'}, {'k': 'other', 'label': 'In other SI units'}], 'rows': der},
         {'id': 'tr-si-pre', 'heading': 'Prefixes', 'note': 'From quetta, a 1 followed by 30 zeros, to quecto.', 'sort': 'pow',
          'cols': [{'k': 'name', 'label': 'Prefix'}, {'k': 'sym', 'label': 'Symbol'}, {'k': 'pow', 'label': 'Power of 10', 'sortk': 'ps'}, {'k': 'dec', 'label': 'As a number'}, {'k': 'year', 'label': 'Adopted'}], 'rows': pre}],
        [('phys-hardness.html', 'The Hardness Scale'), ('periodic-table.html', 'Periodic Table')], [WP('International System of Units')]))
