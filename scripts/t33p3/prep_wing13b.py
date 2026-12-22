"""T33-P3 Wing 13 (Time Machine & Chronicles) rooms, second set (prep_wing13.py holds the first), from English Wikipedia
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
    return {'slug': slug, 'wing': 13, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None

def num(s):
    s = T(s).replace(',', ''); return float(s) if re.fullmatch(r'\d+(\.\d+)?', s) else None

# ---- Longest-reigning monarchs (revision of 21 Dec 2026)
h = raw('wp-list-of-longest-reigning-monarchs')
if h:
    tb = HT.tables(h)
    def reign_rows(t):
        assert [x[1] for x in t[1]][:8] == ['No.', 'Portrait', 'Name', 'State', 'From', 'To', '(days)', '(years, days)']
        return [{'no': int(T(r[0][1])), 'name': T(r[2][1]), 'wp': link(r[2][0]), 'state': T(r[3][1]), 'from': T(r[4][1]), 'to': T(r[5][1]), 'days': num(r[6][1]), 'yd': T(r[7][1]).rstrip(',')} for r in t[2:]]
    S = reign_rows(tb[0]); D = reign_rows(tb[1])
    assert len(S) == 25 and S[0]['name'] == 'Louis XIV' and S[0]['days'] == 26407 and S[1]['name'] == 'Elizabeth II' and len(D) == 100 and D[0]['name'] == 'Sobhuza II'
    u = tb[2]; assert [x[1] for x in u[1]][1:6] == ['Name', 'Country', 'from', 'to', 'Duration, (approx. years)'] or u[1][1][1] == 'Name'
    U = []
    for r in u[2:]:
        c = [T(x[1]) for x in r]; m = re.match(r'(\d+)', c[5])
        U.append({'name': c[1], 'wp': link(r[1][0]), 'state': c[2], 'from': c[3], 'to': c[4], 'dur': c[5].rstrip(','), 'dk': int(m.group(1)) if m else 0})
    assert len(U) == 198 and U[0]['name'] == 'Min Hti'
    print('  monarchs', len(S), len(D), len(U), D[0]['yd'], U[1])
    room(spec('time-longest-reigns', 'The Longest-Reigning Monarchs', 'The 25 longest reigns over sovereign states, the 100 longest over dependent or constituent states, and %d monarchs whose exact dates are not known, from the English Wikipedia list of longest-reigning monarchs.' % len(U),
        'Louis XIV of France reigned for 72 years and 110 days, from 1643 to 1715, the longest reign over a sovereign state with exact dates, according to the English Wikipedia article List of longest-reigning monarchs. Elizabeth II comes second, with 70 years and 214 days, and Rama IX of Thailand third. The article counts a reign from its start even when a regent ruled at first: Louis XIV\u2019s mother governed for him for eight years. Over a dependent state, Sobhuza II of Swaziland reigned for %s.' % D[0]['yd'],
        'Every row comes from the three tables in the English Wikipedia article List of longest-reigning monarchs (revision of 21 December 2026), read on %s. Dates, states and lengths are written as the article writes them. The article leaves out Hassanal Bolkiah of Brunei, the longest-reigning monarch alive, who took the throne on 5 October 1967, because Brunei was not a sovereign state until 1 January 1984. Lengths in the third table are approximate, and some are marked as disputed.' % READ,
        [{'id': 'tr-reign-sov', 'heading': 'Sovereign states, exact dates', 'note': 'Longest first.', 'sort': None,
          'cols': [{'k': 'no', 'label': 'No.', 'num': True}, {'k': 'name', 'label': 'Monarch', 'link': 'wp'}, {'k': 'state', 'label': 'State'}, {'k': 'from', 'label': 'From'}, {'k': 'to', 'label': 'To'}, {'k': 'days', 'label': 'Days', 'num': True, 'best': 'max'}, {'k': 'yd', 'label': 'Years and days'}], 'rows': S},
         {'id': 'tr-reign-dep', 'heading': 'Dependent or constituent states', 'note': 'Longest first.', 'sort': None,
          'cols': [{'k': 'no', 'label': 'No.', 'num': True}, {'k': 'name', 'label': 'Monarch', 'link': 'wp'}, {'k': 'state', 'label': 'State'}, {'k': 'from', 'label': 'From'}, {'k': 'to', 'label': 'To'}, {'k': 'days', 'label': 'Days', 'num': True, 'best': 'max'}, {'k': 'yd', 'label': 'Years and days'}], 'rows': D},
         {'id': 'tr-reign-approx', 'heading': 'Exact dates not known', 'note': 'In the article\u2019s order. Lengths are approximate.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Monarch', 'link': 'wp'}, {'k': 'state', 'label': 'Country'}, {'k': 'from', 'label': 'From'}, {'k': 'to', 'label': 'To'}, {'k': 'dur', 'label': 'About how long', 'sortk': 'dk'}], 'rows': U}],
        [('history-periods.html', 'History Periods'), ('conquerors.html', 'Conquerors')], [WP('List of longest-reigning monarchs')]))

# ---- Oldest extant buildings (revision of 15 Dec 2026)
h = raw('wp-list-of-oldest-extant-buildings')
if h:
    t = HT.tables(h)[0]
    assert [x[1] for x in t[0]] == ['Building', 'Image', 'Country', 'Continent', 'First built', 'Use', 'Note']
    def yk(s):
        s = s.replace(',', ''); ce = 'BCE' not in s and 'BC' not in s
        m = re.search(r'(\d+)(?:st|nd|rd|th) century', s)
        v = (int(m.group(1)) * 100 - 50) if m else int(re.search(r'\d+', s).group())
        return v if ce else -v
    rows = [{'name': T(r[0][1]), 'wp': link(r[0][0]), 'where': T(r[2][1]), 'cont': T(r[3][1]), 'built': T(r[4][1]), 'yk': yk(T(r[4][1])), 'use': T(r[5][1])} for r in t[1:] if len(r) == 7]
    assert len(rows) == 140 and rows[0]['yk'] == -10650 and rows[0]['use'] == 'Tower' and rows[0]['name'].startswith('Tell Qaramel')
    cont = Counter(x['cont'] for x in rows); C = [{'cont': k, 'n': v} for k, v in cont.most_common()]
    ce = [x['name'] for x in rows if x['yk'] > 0]
    print('  oldest', len(rows), C, len(ce), rows[-1]['name'], rows[-1]['built'])
    room(spec('time-oldest-buildings', 'The Oldest Buildings Still Standing', 'The %d oldest buildings that still stand with their walls and roofs, from the towers of Tell Qaramel in Syria onward, with country, continent, date and use, from the English Wikipedia list of oldest extant buildings.' % len(rows),
        'The oldest building still standing, by the English Wikipedia article List of oldest extant buildings, is a tower at Tell Qaramel in Syria, dated to about 10,650 to 9650 BCE. The list leaves out ruins of limited height and statues, and sets aside older structures such as those at G\u00f6bekli Tepe, which the article counts as monuments, not buildings. Europe has the most buildings in the table, %d of %d, and Africa %d. The article adds that dates for many of the oldest structures come from radiocarbon dating and are approximate.' % (cont['Europe'], len(rows), cont['Africa']),
        'Every row comes from the table \u201cBy age\u201d in the English Wikipedia article List of oldest extant buildings (revision of 15 December 2026), read on %s. Dates are written as the article writes them; sorting by date uses the first year given, with BCE dates counted back from year 1. The count by continent is made here from the rows.' % READ,
        [{'id': 'tr-oldest-bldg', 'heading': 'The oldest buildings, by age', 'note': 'Oldest first. Search by name or country.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Building', 'link': 'wp'}, {'k': 'where', 'label': 'Country'}, {'k': 'cont', 'label': 'Continent'}, {'k': 'built', 'label': 'First built', 'sortk': 'yk'}, {'k': 'use', 'label': 'Use'}], 'rows': rows},
         {'id': 'tr-oldest-bldg-cont', 'heading': 'By continent', 'note': 'Counted from the table.', 'sort': None,
          'cols': [{'k': 'cont', 'label': 'Continent'}, {'k': 'n', 'label': 'Buildings', 'num': True, 'best': 'max'}], 'rows': C}],
        [('time-oldest-cities.html', 'The Oldest Cities'), ('eng-tallest-buildings.html', 'The Tallest Buildings')], [WP('List of oldest extant buildings')]))

# ---- Egyptian pyramids (revision of 30 Oct 2026)
h = raw('wp-list-of-egyptian-pyramids')
if h:
    t = HT.tables(h)[0]
    assert [x[1] for x in t[0]][:9] == ['Dates', 'Dynasty', 'Pharaoh', 'Modern name, (ancient name)', 'Site', 'Base length, (m)', 'Height, (m)', 'Volume, (m^3)', 'Inclination, °']
    def clean(s):
        s = T(s); return '' if s in ('n.d.', 'unknown', 'uncertain', '–') else s
    def lead(s):
        m = re.match(r'[>c. ]*([\d,]+(?:\.\d+)?)', s or ''); return float(m.group(1).replace(',', '')) if m else None
    rows = []
    for r in t[1:]:
        c = [T(x[1]) for x in r]
        allc = ' '.join(c[5:8]).lower()
        status = 'Never built' if 'never built' in allc else 'Possibly unfinished' if 'possibly unfinished' in allc else 'Unfinished' if 'unfinished' in allc else ''
        dyn = re.sub(r'\s*\(?c?\.?\s*\d{3,4}.*$', '', c[1]).strip()
        name = c[3] if c[3] != 'n.d.' else ''
        base, hgt = clean(c[5]), clean(c[6]); vol = re.sub(r'\s*\(.*?\)\s*', '', clean(c[7])).strip()
        if hgt == '(unfinished)': hgt = ''
        rows.append({'phar': c[2], 'pwp': link(r[2][0]), 'name': name, 'wp': link(r[3][0]) if name else None, 'dyn': dyn, 'dates': c[0], 'site': clean(c[4]),
                     'base': base, 'bk': lead(base) or 0, 'h': hgt, 'hk': lead(hgt) or 0, 'vol': vol, 'vk': lead(vol) or 0, 'st': status})
    assert len(rows) == 50 and rows[0]['phar'] == 'Djoser' and rows[0]['dyn'] == '3rd' and rows[-1]['phar'] == 'Ahmose I' and rows[-1]['dyn'] == '18th'
    top = sorted(rows, key=lambda x: -x['hk'])
    assert top[0]['phar'] == 'Khufu' and top[0]['h'] == '146.6' and top[0]['vol'] == '2,583,283' and top[1]['phar'] == 'Khafre' and top[1]['h'] == '143.5'
    assert max(rows, key=lambda x: x['vk'])['phar'] == 'Khufu'
    unf = sum(1 for x in rows if x['st'] in ('Unfinished', 'Possibly unfinished'))
    print('  pyramids', len(rows), unf, Counter(x['st'] for x in rows), rows[-1]['site'])
    room(spec('time-egyptian-pyramids', 'The Pyramids of Egypt', 'The %d pyramids of ancient Egypt in the English Wikipedia list of Egyptian pyramids, from the Pyramid of Djoser to the pyramid of Ahmose I, with pharaoh, dynasty, site, base, height and volume.' % len(rows),
        'The Great Pyramid of Giza, built for Khufu in the 4th Dynasty, is the tallest pyramid in the English Wikipedia list of Egyptian pyramids, at 146.6 metres, and the largest, at 2,583,283 cubic metres. The pyramid of his son Khafre beside it comes next, at 143.5 metres. The list runs in order of time, from the Pyramid of Djoser at Saqqara in the 3rd Dynasty to the pyramid of Ahmose I at Abydos in the 18th, %d pyramids in all; %d of them are marked as unfinished or possibly unfinished.' % (len(rows), unf),
        'Every row comes from the table in the English Wikipedia article List of Egyptian pyramids (revision of 30 October 2026), read on %s. Measurements are in metres and cubic metres and are written as the article writes them; a blank cell is one the article leaves empty or marks as not known. The state column is taken from the article\u2019s notes in the measurement cells.' % READ,
        [{'id': 'tr-pyramids', 'heading': 'The pyramids, in order of time', 'note': 'As the article orders them. Tap Height or Volume to sort by size.', 'sort': None,
          'cols': [{'k': 'phar', 'label': 'Pharaoh', 'link': 'pwp'}, {'k': 'name', 'label': 'Pyramid', 'link': 'wp'}, {'k': 'dyn', 'label': 'Dynasty'}, {'k': 'site', 'label': 'Site'}, {'k': 'base', 'label': 'Base, m', 'sortk': 'bk'}, {'k': 'h', 'label': 'Height, m', 'sortk': 'hk'}, {'k': 'vol', 'label': 'Volume, m\u00b3', 'sortk': 'vk'}, {'k': 'st', 'label': 'State'}], 'rows': rows}],
        [('time-oldest-buildings.html', 'The Oldest Buildings'), ('time-longest-reigns.html', 'The Longest Reigns')], [WP('List of Egyptian pyramids')]))
