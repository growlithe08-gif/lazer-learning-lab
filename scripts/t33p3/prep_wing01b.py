"""T33-P3 Wing 01 (Cosmos & Astronomy) rooms, second set (prep_wing01.py holds the first), from English Wikipedia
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
    return {'slug': slug, 'wing': 1, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None

def num(s):
    s = T(s).replace(',', ''); return float(s) if re.fullmatch(r'\d+(\.\d+)?', s) else None

def ct(s): return T(re.sub(r'^.*"\}\]\]\}">', '', s))  # drop template colour residue in front of spectral types and hemispheres

# ---- brightest stars (revision of 1 Dec 2026)
h = raw('wp-list-of-brightest-stars')
if h:
    tb = HT.tables(h); t = tb[2]
    hd = [T(x[1]) for x in t[0]]; assert hd[:2] == ['Rank', 'Visual magnitude (m V)'] and hd[2] == 'Proper name' and hd[4] == 'Distance (ly)' and hd[5] == 'Spectral type', hd
    S = []
    for r in t[1:]:
        c = [T(x[1]) for x in r]
        if S and S[-1]['rank'] == int(c[0]) and S[-1]['name'] == c[2]:  # a double star split over two rows for its two spectral types
            S[-1]['sp'] += ' + ' + ct(c[5]); continue
        nm = '' if c[2] in ('\u2013', '\u2014', '-') else c[2]
        S.append({'rank': int(c[0]), 'name': nm, 'wp': link(r[2][0]) if nm else None, 'bayer': c[3], 'mag': c[1], 'mk': float(re.match(r'[\u2212\u2013-]?\d+\.\d+', c[1]).group().replace('\u2212', '-').replace('\u2013', '-')), 'ly': c[4], 'lk': num(c[4]), 'sp': ct(c[5]), 'hemi': ct(c[6])})
    assert S[0]['name'] == 'Sun (Sol)' and S[0]['mag'] == '\u221226.74' and S[1]['name'] == 'Sirius' and S[1]['mag'] == '\u22121.46' and S[2]['name'] == 'Canopus'
    assert len(S) == 94 and S[-1]['rank'] == 93 and all(x['mk'] <= 2.50 for x in S)
    hemi = Counter(x['hemi'] for x in S[1:]); near = min(S[1:], key=lambda x: x['lk'] or 1e9); far = max(S[1:], key=lambda x: x['lk'] or 0)
    nolk = [x['name'] for x in S if x['lk'] is None]
    print('  stars', len(S), hemi, near['name'], near['ly'], far['name'], far['ly'], nolk, Counter(x['rank'] for x in S).most_common(3))
    G = tb[3]; gh = [T(x[1]) for x in G[0]]; assert gh[:2] == ['Galaxy', 'Star']
    GL = [{'gal': T(r[0][1]), 'star': T(r[1][1]), 'wp': link(r[1][0]), 'ly': T(r[2][1]), 'lk': num(T(r[2][1])), 'sp': ct(T(r[3][1])).replace('^{+}', '+'), 'app': T(r[4][1]), 'abs': T(r[5][1]), 'note': T(r[6][1])} for r in G[1:]]
    print('  galaxies', [(x['gal'], x['star']) for x in GL])
    noname = [x['bayer'] for x in S if not x['name']]
    assert (near['name'], near['ly'], far['name'], far['ly']) == ('Alpha Centauri', '4.34', 'Deneb', '2,600') and hemi == {'Southern': 49, 'Northern': 44}
    assert S[3]['name'] == 'Alpha Centauri' and S[3]['sp'] == 'G2V + K1V' and len(GL) == 6
    print('  noname', noname)
    room(spec('cosmos-brightest-stars', 'The Brightest Stars', 'Every star brighter than magnitude +2.50 as seen from Earth, %d besides the Sun, with magnitudes, distances, spectral types and hemispheres, and the brightest star known in each nearby galaxy, from the English Wikipedia list of brightest stars.' % (len(S) - 1),
        'Sirius is the brightest star in the night sky, at magnitude \u22121.46, followed by Canopus at \u22120.74, according to the English Wikipedia list of brightest stars, which takes in every star brighter than magnitude +2.50. Besides the Sun there are %d of them. The scale, which the article describes as logarithmic and inverted, counts lower numbers as brighter. The nearest on the list is Alpha Centauri, 4.34 light-years away; the farthest is Deneb, at 2,600. %d lie in the southern celestial hemisphere and %d in the northern. The article notes that most of them look bright because they are near, not because they give out unusual amounts of light.' % (len(S) - 1, hemi['Southern'], hemi['Northern']),
        'Every row comes from two tables in the English Wikipedia article List of brightest stars (revision of 1 December 2026), read on %s. Magnitudes are visual (V-band), as the article gives them; a range in brackets marks a variable star, and a sum in brackets the parts of a double star, which the article lists by its combined brightness. Alpha Centauri appears in the article on two rows, one for each of its two spectral types; here they share one row. The article\u2019s text gives the Sun as \u221226.78 and its table as \u221226.74; the table\u2019s figure is shown. The count by hemisphere is made here from the rows.' % READ,
        [{'id': 'tr-bright-stars', 'heading': 'Stars brighter than magnitude +2.50', 'note': 'In order of brightness. Tap a column to sort; distance is in light-years.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Name', 'link': 'wp'}, {'k': 'bayer', 'label': 'Bayer designation'}, {'k': 'mag', 'label': 'Magnitude', 'sortk': 'mk'}, {'k': 'ly', 'label': 'Distance (ly)', 'sortk': 'lk'}, {'k': 'sp', 'label': 'Spectral type'}, {'k': 'hemi', 'label': 'Hemisphere'}], 'rows': S},
         {'id': 'tr-bright-galaxies', 'heading': 'The brightest star in each galaxy', 'note': 'As the article lists them; distance is in light-years.', 'sort': None,
          'cols': [{'k': 'gal', 'label': 'Galaxy'}, {'k': 'star', 'label': 'Star', 'link': 'wp'}, {'k': 'ly', 'label': 'Distance (ly)', 'sortk': 'lk'}, {'k': 'sp', 'label': 'Spectral type'}, {'k': 'app', 'label': 'Apparent magnitude'}, {'k': 'abs', 'label': 'Absolute magnitude'}, {'k': 'note', 'label': 'Note'}], 'rows': GL}],
        [('milky-way.html', 'The Milky Way'), ('cosmos-largest-stars.html', 'The Largest Stars')], [WP('List of brightest stars')]))

# ---- first orbital launches by country (revision of 11 Dec 2026)
h = raw('wp-timeline-of-first-orbital-launches-by-country')
if h:
    tb = HT.tables(h); t = tb[0]
    assert [T(x[1]) for x in t[0]] == ['Order', 'Country', 'Sector', 'Satellite', 'Rocket', 'Location', 'Date (UTC)']
    MO = {m: i + 1 for i, m in enumerate(['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'])}
    def dk(s):
        d, m, y = re.match(r'(\d+) (\w+) (\d{4})', s).groups(); return int(y) * 10000 + MO[m] * 100 + int(d)
    O = []
    for r in t[1:]:
        c = [T(x[1]) for x in r]
        O.append({'no': c[0] if c[0] not in ('\u2014', '\u2013') else '', 'nk': int(c[0]) if c[0].isdigit() else None, 'who': c[1], 'wp': link(r[1][0]), 'sector': c[2], 'sat': c[3], 'rocket': c[4], 'site': c[5], 'date': c[6], 'dk': dk(c[6])})
    assert len(O) == 17 and sum(1 for x in O if x['no']) == 14 and O[0]['who'] == 'Soviet Union' and O[0]['sat'] == 'Sputnik 1' and O[0]['date'] == '4 October 1957'
    assert O[-1]['who'] == 'Germany' and O[-1]['date'] == '5 September 2026' and [x['who'] for x in O if x['sector'] == 'Private'] == ['New Zealand', 'Germany']
    assert [x['who'] for x in O if not x['no']] == ['European Space Agency', 'Ukraine', 'Russia']
    P = tb[1]; PI = [{'who': T(r[1][1]), 'sat': T(r[3][1]), 'rocket': T(r[4][1]), 'site': T(r[5][1]), 'date': T(r[6][1])} for r in P[1:]]
    assert PI == [{'who': 'Italy', 'sat': 'San Marco 1', 'rocket': 'Scout-X4', 'site': 'San Marco platform, Kenya', 'date': '15 December 1964'}]
    assert 'Fourteen countries and one inter-governmental organization (ESA) presently have a proven orbital launch capability' in re.sub(r'<[^>]+>', '', h)
    room(spec('cosmos-first-orbital-launches', 'First into Orbit', 'Every country that has put a satellite into orbit on a rocket of its own, from Sputnik 1 in 1957 to Germany in 2026, with satellites, rockets, launch sites and dates, from the English Wikipedia timeline of first orbital launches by country.',
        'The Soviet Union put the first satellite into orbit, Sputnik 1, on 4 October 1957; the United States followed with Explorer 1 on 1 February 1958, according to the English Wikipedia timeline of first orbital launches by country. The article counts fourteen countries and one inter-governmental organization, the European Space Agency, with a proven capability to launch into orbit as of September 2026. France launched its first from Algeria and the United Kingdom its first and only one from Australia. The two most recent firsts came from private companies: New Zealand\u2019s in 2018 and Germany\u2019s on 5 September 2026.',
        'Every row comes from the first two tables in the English Wikipedia article Timeline of first orbital launches by country (revision of 11 December 2026), read on %s. Rows without a number are the European Space Agency, and Ukraine and Russia, which the article says inherited the capability of the Soviet Union when it was dissolved in 1991. The article also counts the Soviet Union and the United Kingdom as having once had an independent capability that they no longer have. Dates are in UTC.' % READ,
        [{'id': 'tr-first-orbit', 'heading': 'First orbital launches by country', 'note': 'In order of date. Tap a column to sort.', 'sort': None,
          'cols': [{'k': 'no', 'label': 'Order', 'sortk': 'nk'}, {'k': 'who', 'label': 'Country', 'link': 'wp'}, {'k': 'sector', 'label': 'Sector'}, {'k': 'sat', 'label': 'Satellite'}, {'k': 'rocket', 'label': 'Rocket'}, {'k': 'site', 'label': 'Launch site'}, {'k': 'date', 'label': 'Date (UTC)', 'sortk': 'dk'}], 'rows': O},
         {'id': 'tr-first-orbit-partial', 'heading': 'A partial contribution', 'note': 'The article\u2019s note: Italy had contributed to an orbital launch system before its own launch in 2012.', 'sort': None,
          'cols': [{'k': 'who', 'label': 'Country'}, {'k': 'sat', 'label': 'Satellite'}, {'k': 'rocket', 'label': 'Rocket'}, {'k': 'site', 'label': 'Launch site'}, {'k': 'date', 'label': 'Date (UTC)'}], 'rows': PI}],
        [('cosmos-space-telescopes.html', 'Space Telescopes'), ('solar-system.html', 'The Solar System')], [WP('Timeline of first orbital launches by country')]))
