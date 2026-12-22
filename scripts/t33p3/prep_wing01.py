"""T33-P3 Wing 01 (Cosmos) rooms from English Wikipedia list tables read through Firecrawl on 22 December 2026 and saved
as markdown in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are never typed in by hand."""
import os, re, json, sys
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import mdtable as MT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def md(n):
    p = os.path.join(RAW, n + '.md'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def T(c): return re.sub(r'\s+', ' ', MT.text(c).replace('**', '').replace('\ufeff', '')).strip(' ,')
def first(c):
    L = [l for x, l in MT.links(c) if l]; return L[0] if L else None
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 1, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def num(t):
    x = re.search(r'\d[\d,]*(?:\.\d+)?', t or ''); return float(x.group().replace(',', '')) if x else None
MON = {m: i + 1 for i, m in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split())}
def dkey(t):  # '16 Jul 1965' -> 19650716; a bare year sorts at its start
    x = re.search(r'(?:(\d{1,2}) )?(?:(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w* )?(\d{4})', t or '')
    return int(x.group(3)) * 10000 + MON.get(x.group(2), 0) * 100 + int(x.group(1) or 0) if x else None

# ---- Meteor showers (revision of 1 Oct 2026)
m = md('wp-list-of-meteor-showers')
if m:
    rows = []
    for r in MT.rows(MT.section(m, '## Table of meteor showers', '## Table of provisionally')):
        c = [T(x) for x in r]
        if c[0] == 'Name': continue
        pk = c[2]; mk = dkey(pk + ' 2026') if pk not in ('multiple',) else None
        rows.append({'name': c[0], 'wp': first(r[0]), 'dates': c[1], 'peak': pk, 'pk': mk % 10000 if mk else None, 'zhr': c[7], 'zn': num(c[7]),
                     'speed': num(c[6]), 'dec': c[5], 'rating': c[8], 'parent': c[9], 'pwp': first(r[9])})
    top = max(rows, key=lambda x: x['zn'] or 0); assert top['name'] == 'Geminids' and top['zn'] == 150
    per = [x for x in rows if x['name'] == 'Perseids'][0]; assert per['zn'] == 100 and per['parent'].startswith('109P')
    room(spec('cosmos-meteor-showers', 'Meteor Showers', 'The %d named meteor showers in the English Wikipedia list, with their dates and peaks in 2026, how many meteors an hour each can bring, and the comet or asteroid that leaves the dust behind them.' % len(rows),
        'The Geminids, which peak on 14 December, can bring 150 meteors an hour, more than any other shower in this list. Their dust comes from 3200 Phaethon. The Perseids follow, with 100 an hour at their peak on 13 August, from the dust of comet 109P/Swift-Tuttle. This room lists %d meteor showers through the year.' % len(rows),
        'Every entry comes from the English Wikipedia list of meteor showers (revision of 1 October 2026), read on %s. Dates and peaks are those the list gives for 2026; they shift a little from year to year. ZHR, the zenithal hourly rate, is the number of meteors a single observer would see in an hour of peak activity if the radiant were directly overhead and the seeing perfect; the rate that can really be seen is nearly always lower (English Wikipedia, Zenithal hourly rate). A positive declination means the shower is best seen from the northern hemisphere, a negative one from the southern. The list\u2019s separate table of provisionally named showers is not shown.' % READ,
        [{'id': 'tr-meteor', 'heading': 'Meteor showers through the year', 'note': 'In order of their peak date. Type a shower, a month or a comet in the filter box.', 'sort': 'peak', 'dir': 'asc',
          'cols': [{'k': 'name', 'label': 'Shower', 'link': 'wp'}, {'k': 'dates', 'label': 'Active (2026)'}, {'k': 'peak', 'label': 'Peak (2026)', 'sortk': 'pk'},
                   {'k': 'zhr', 'label': 'Meteors an hour (ZHR)', 'sortk': 'zn'}, {'k': 'speed', 'label': 'Speed (km/s)', 'num': True, 'best': 'max'},
                   {'k': 'dec', 'label': 'Declination (\u00b0)'}, {'k': 'rating', 'label': 'Brightness'}, {'k': 'parent', 'label': 'Parent body'}], 'rows': rows}],
        [('observatory.html', 'Observatory'), ('cosmos-impact-craters.html', 'Impact Craters')], [WP('List of meteor showers'), WP('Zenithal hourly rate')]))

# ---- Impact structures (revision of 20 Dec 2026)
m = md('wp-impact-structures-on-earth')
if m:
    rows = []
    for a, b, unit in (('### 10 ka or less', '### 10 ka to 1', 'ka'), ('### 10 ka to 1', '### 1 Ma to', 'ka'), ('### 1 Ma to', '### 10 Ma or', 'Ma'), ('### 10 Ma or', '## Inferred', 'Ma')):
        prev = None
        for r in MT.rows(MT.section(m, a, b)):
            c = [T(x) for x in r]
            if c[0] == 'Name': continue
            if len(r) == 4: c = [c[0], prev[1], prev[2], c[1], c[2]]; loc_r = None
            age = c[4]; n = num(age)
            rows.append({'name': c[0], 'wp': first(r[0]), 'where': c[1], 'country': c[2], 'diam': c[3], 'dn': num(c[3]),
                         'age': age + (' thousand years' if unit == 'ka' else ' million years') if age else '', 'an': (n / 1000 if unit == 'ka' else n) if n is not None else None})
            prev = c
    big = max(rows, key=lambda x: x['dn'] or 0); assert big['name'] == 'Vredefort' and big['dn'] == 160
    chx = [x for x in rows if x['name'] == 'Chicxulub'][0]; assert chx['dn'] == 150
    st = [[T(x) for x in r] for r in MT.rows(MT.section(m, '## Statistics of impact', '## See also'))]
    stats = [{'cont': c[0], 'land': c[1], 'share': c[2], 'n': num(c[3])} for c in st[1:] if c[0] != 'Total']
    tot = [c for c in st if c[0] == 'Total'][0]
    room(spec('cosmos-impact-craters', 'Impact Craters on Earth', 'The %d confirmed impact structures in the English Wikipedia list, from craters a few thousand years old to scars two billion years old, with their size, age and place.' % len(rows),
        'The widest confirmed impact structure in this list, Vredefort in South Africa, measures about 160 km across and is about 2,023 million years old. Chicxulub in Mexico, about 150 km across, was made about 66 million years ago. This room lists %d confirmed impact structures by size and age, and where on Earth they have been found.' % len(rows),
        'Every entry comes from the English Wikipedia list of impact structures on Earth (revision of 20 December 2026), read on %s. The list says that for eroded or buried craters the diameter is usually the best estimate of the original rim, which may not match what can be seen today. Ages are given as the list gives them, many as a range or with a margin of error; the table sorts by the first figure. The table by continent is the list\u2019s own count: it gives a total of %s, although its continent figures add up to %d.' % (READ, tot[3], sum(x['n'] for x in stats)),
        [{'id': 'tr-craters', 'heading': 'Confirmed impact structures', 'note': 'Ranked by diameter. Type a crater, a region or a country in the filter box.', 'sort': 'diam',
          'cols': [{'k': 'name', 'label': 'Crater', 'link': 'wp'}, {'k': 'diam', 'label': 'Diameter (km)', 'sortk': 'dn'}, {'k': 'age', 'label': 'Age', 'sortk': 'an'},
                   {'k': 'where', 'label': 'Region'}, {'k': 'country', 'label': 'Country'}], 'rows': rows},
         {'id': 'tr-craters-cont', 'heading': 'Impact structures by continent', 'note': 'The list\u2019s own count, beside each continent\u2019s share of Earth\u2019s land.', 'sort': 'n',
          'cols': [{'k': 'cont', 'label': 'Continent'}, {'k': 'n', 'label': 'Impact structures', 'num': True, 'best': 'max'}, {'k': 'land', 'label': 'Share of Earth\u2019s land'}, {'k': 'share', 'label': 'Share of the world\u2019s impact structures'}], 'rows': stats}],
        [('solar-system.html', 'Solar System'), ('cosmos-meteor-showers.html', 'Meteor Showers')], [WP('List of impact structures on Earth')]))

# ---- Space telescopes (revision of 26 Nov 2026)
m = md('wp-list-of-space-telescopes')
if m:
    bands = ['Gamma ray', 'X-ray', 'Ultraviolet', 'Visible light', 'Infrared and submillimetre', 'Microwave', 'Radio', 'Particle detection', 'Gravitational waves', 'Future launches']
    rows, fut = [], []
    for a, b in zip(bands, bands[1:] + ['See also']):
        for r in MT.rows(MT.section(m, '## ' + a, '## ' + b)):
            c = [T(x) for x in r]
            if c[1] == 'Name': continue
            if a == 'Future launches':
                fut.append({'name': c[1], 'wp': first(r[1]), 'agency': c[2], 'band': c[3], 'when': c[4], 'wk': dkey(c[4]), 'where': c[5]})
            else:
                end = c[4]; live = end in ('\u2014', '-', '')
                rows.append({'name': c[1], 'wp': first(r[1]), 'band': a, 'agency': c[2], 'launch': c[3], 'lk': dkey(c[3]),
                             'end': 'Still working' if end == '\u2014' else end, 'ek': dkey(end) if not live else 99999999, 'where': c[5]})
    old = min((x for x in rows if x['lk']), key=lambda x: x['lk']); assert old['name'] == 'Proton-1' and old['launch'] == '16 Jul 1965'
    names = {x['name'] for x in rows}; live = len({x['name'] for x in rows if x['end'] == 'Still working'})
    room(spec('cosmos-space-telescopes', 'Telescopes in Space', 'The %d telescopes and observatories in the English Wikipedia list of space telescopes, with the kind of light or signal they collect, when they were launched, who built them and where they went, and %d planned for launch.' % (len(names), len(fut)),
        'The oldest telescope in this list, the Soviet Proton-1, was launched on 16 July 1965 to study gamma rays from Earth orbit. This room lists %d space telescopes, from gamma rays and X-rays through visible light to radio waves, particles and gravitational waves; %d of them have no end date in the list. %d more are planned.' % (len(names), live, len(fut)),
        'Every entry comes from the English Wikipedia list of space telescopes (revision of 26 November 2026), read on %s. \u201cStill working\u201d means the list gives no end date for that telescope. A telescope the list places under more than one kind of light has a row for each, so %d telescopes fill %d rows. Planned launch dates are the ones the list gives and may change.' % (READ, len(names), len(rows)),
        [{'id': 'tr-scopes', 'heading': 'Space telescopes', 'note': 'In order of launch. Type a telescope, an agency or a kind of light in the filter box.', 'sort': 'launch', 'dir': 'asc',
          'cols': [{'k': 'name', 'label': 'Telescope', 'link': 'wp'}, {'k': 'band', 'label': 'Observes'}, {'k': 'agency', 'label': 'Space agency'},
                   {'k': 'launch', 'label': 'Launched', 'sortk': 'lk'}, {'k': 'end', 'label': 'Ended', 'sortk': 'ek'}, {'k': 'where', 'label': 'Location'}], 'rows': rows},
         {'id': 'tr-scopes-next', 'heading': 'Planned launches', 'note': 'Telescopes the list gives as still to be launched.', 'sort': 'when', 'dir': 'asc',
          'cols': [{'k': 'name', 'label': 'Telescope', 'link': 'wp'}, {'k': 'agency', 'label': 'Space agency'}, {'k': 'band', 'label': 'Observes'},
                   {'k': 'when', 'label': 'Planned launch', 'sortk': 'wk'}, {'k': 'where', 'label': 'Location'}], 'rows': fut}],
        [('observatory.html', 'Observatory'), ('cosmos-largest-stars.html', 'The Largest Stars')], [WP('List of space telescopes')]))

# ---- Largest stars in the Milky Way (revision of 20 Dec 2026)
m = md('wp-list-of-largest-stars')
if m:
    rows = []
    for r in MT.rows(MT.section(m, '### Milky Way', '### Magellanic Clouds')):
        if len(r) != 4: continue
        c = [T(x) for x in r]
        if c[0] == 'Star name': continue
        ref = 'Reported for reference' in c[3]
        # several estimates in one cell are told apart only by their footnotes, so split the cell at each footnote
        est = [e for e in (T(x).strip(' ,;') for x in re.split(r'\[\\\[[^\]]*\\\]\]\([^)]*\)', r[1])) if e]
        rr = re.sub(r'; (?=[\u2013\u2014-])', '', '; '.join(est))  # a range cut by a footnote stays one range
        rows.append({'name': c[0], 'wp': first(r[0]), 'r': rr, 'rn': num(est[0]) if est else None, 'how': c[2], 'note': c[3], 'kind': 'Yardstick' if ref or c[0] == 'Sun' else 'Star'})
    stars = [x for x in rows if x['kind'] == 'Star']; top = max(stars, key=lambda x: x['rn'] or 0)
    assert top['name'].startswith('Stephenson 2 DFK 1') and top['rn'] == 1840
    room(spec('cosmos-largest-stars', 'The Largest Stars', 'The %d stars of the Milky Way in the English Wikipedia list of largest stars, measured against the Sun, with the orbits of the planets as yardsticks.' % len(stars),
        'The biggest radius in the Milky Way list, about 1,840 times the Sun\u2019s, belongs to Stephenson 2 DFK 1. That is wider than the orbit of Jupiter, which the same list gives as 1,064.5 to 1,173.5 solar radii. This room lists %d stars of the Milky Way by size, with the orbits of the planets and the Sun itself for scale.' % len(stars),
        'Every entry comes from the Milky Way table of the English Wikipedia list of largest stars (revision of 20 December 2026), read on %s. Sizes are radii in solar radii (R\u2609): 1 is the size of the Sun. The list warns that the radii of the largest stars are hard to determine and in many cases carry significant errors. Many figures carry a margin of error, and where the list gives several estimates for one star they are separated here by semicolons. The Method column uses the list\u2019s own codes: AD, radius from angular diameter and distance; L/Teff, from luminosity and effective temperature; SEIS, from seismic data; OD, from optical depth. Rows marked Yardstick are the list\u2019s own reference points.' % READ,
        [{'id': 'tr-stars', 'heading': 'Largest stars in the Milky Way', 'note': 'Ranked by radius. Type a star\u2019s name in the filter box.', 'sort': 'r',
          'cols': [{'k': 'name', 'label': 'Star', 'link': 'wp'}, {'k': 'r', 'label': 'Radius (Sun = 1)', 'sortk': 'rn'}, {'k': 'kind', 'label': 'Entry'}, {'k': 'how', 'label': 'Method'}, {'k': 'note', 'label': 'Notes'}], 'rows': rows}],
        [('milky-way.html', 'Milky Way'), ('cosmic-scale-universe.html', 'Cosmic Scale')], [WP('List of largest stars')]))
