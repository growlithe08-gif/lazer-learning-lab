"""T33-P3 Wing 07 (People & Legacies) rooms, from English Wikipedia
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
    return {'slug': slug, 'wing': 7, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None

def num(s):
    s = T(s).replace(',', ''); return float(s) if re.fullmatch(r'\d+(\.\d+)?', s) else None

def yd(s):
    m = re.match(r'(\d+) years?, (\d+) days?', s); return int(m.group(1)) * 1000 + int(m.group(2)) if m else 0

# ---- Verified oldest people (revision of 22 Dec 2026)
h = raw('wp-list-of-the-verified-oldest-people')
if h:
    tb = HT.tables(h)
    def rows(t):
        assert [T(x[1]) for x in t[0]] == ['Rank', 'Name', 'Birth date', 'Death date', 'Age', 'Country of death, or residence']
        out = []
        for r in t[1:]:
            c = [T(x[1]) for x in r]
            if len(r) == 5: c = c[:4] + [''] + c[4:]; r = r[:4] + [('', '')] + r[4:]
            assert len(c) == 6
            out.append({'rank': int(c[0]), 'name': c[1], 'wp': link(r[1][0]), 'born': c[2], 'died': c[3], 'age': c[4], 'ak': yd(c[4]), 'where': c[5]})
        return out
    W = rows(tb[0]); M = rows(tb[1])
    assert len(W) == 100 and W[0]['name'] == 'Jeanne Calment' and W[0]['age'] == '122 years, 164 days' and M[0]['name'] == 'Jiroemon Kimura' and M[0]['age'] == '116 years, 54 days'
    lw = [x for x in W if x['died'] == 'Living']; lm = [x for x in M if x['died'] == 'Living']
    assert lw[0]['name'] == 'Naomi Whitehead' and lw[0]['age'] == '116 years, 87 days'
    cw = Counter(x['where'] for x in W); cm = Counter(x['where'] for x in M)
    assert cw.most_common(1)[0] == ('United States', 36) and cm.most_common(1)[0] == ('United States', 25) and cw['Japan'] == 23 and cm['Japan'] == 22
    print('  oldest', len(W), len(M), len(lw), len(lm), [x['name'] for x in lm][:2], [x['name'] for x in M if not x['age']])
    assert [x['name'] for x in M if not x['age']] == ['Primo Olivieri'] and len(M) == 100
    allc = Counter(x['where'] for x in W + M)
    C = [{'where': k, 'w': cw[k], 'm': cm[k], 'n': v} for k, v in sorted(allc.items(), key=lambda kv: (-kv[1], kv[0]))]
    cols = [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Name', 'link': 'wp'}, {'k': 'born', 'label': 'Born'}, {'k': 'died', 'label': 'Died'}, {'k': 'age', 'label': 'Age', 'sortk': 'ak'}, {'k': 'where', 'label': 'Country of death or residence'}]
    room(spec('people-oldest-verified', 'The Oldest People Ever Verified', 'The 100 oldest women and the 100 oldest men whose ages have been verified, with birth and death dates, age and country, from the English Wikipedia list of the verified oldest people.',
        'Jeanne Calment of France lived to 122 years and 164 days, from 1875 to 1997, the greatest age ever independently verified, according to the English Wikipedia article List of the verified oldest people. The oldest verified man, Jiroemon Kimura of Japan, lived to 116 years and 54 days. When the article was read, %d of the 100 oldest women and %d of the 100 oldest men were alive; the oldest of them was Naomi Whitehead of the United States, at 116 years and 87 days. The United States has the most people on both lists, %d women and %d men, and Japan comes next, with %d and %d.' % (len(lw), len(lm), cw['United States'], cm['United States'], cw['Japan'], cm['Japan']),
        'Every row comes from the two tables in the English Wikipedia article List of the verified oldest people (revision of 22 December 2026), read on %s. The ages of people marked Living are the ages the article gave on that day. The article includes people whose ages were checked by bodies that specialise in verifying extreme age, such as the Gerontology Research Group. The article gives no age for Primo Olivieri, ranked 77th among the men; his age cell is left blank. The count by country is made here from the rows.' % READ,
        [{'id': 'tr-oldest-women', 'heading': 'The 100 oldest women', 'note': 'Oldest first.', 'sort': None, 'cols': cols, 'rows': W},
         {'id': 'tr-oldest-men', 'heading': 'The 100 oldest men', 'note': 'Oldest first.', 'sort': None, 'cols': cols, 'rows': M},
         {'id': 'tr-oldest-country', 'heading': 'By country', 'note': 'Counted from both tables: the country of death, or of residence for people still living.', 'sort': None,
          'cols': [{'k': 'where', 'label': 'Country'}, {'k': 'w', 'label': 'Women', 'num': True}, {'k': 'm', 'label': 'Men', 'num': True}, {'k': 'n', 'label': 'Both', 'num': True, 'best': 'max'}], 'rows': C}],
        [('people.html', 'People'), ('in-memoriam.html', 'In Memoriam')], [WP('List of the verified oldest people')]))

# ---- Apollo astronauts (revision of 19 Dec 2026)
h = raw('wp-list-of-apollo-astronauts')
if h:
    tb = HT.tables(h)
    a = tb[0]; hd = [T(x[1]) for x in a[0]]
    assert hd[2:11] == ['Name and group', 'Born', 'Died', 'Age at, first step', 'Mission', 'Lunar Module Landing Time (UTC)', 'Lunar Module Ascent Time (UTC)', 'Elapsed Time on Lunar Surface', 'Lunar EVAs'] and hd[11:13] == ['Total EVA Duration', 'Military service']
    def nm(cell):
        t = T(cell[1]); m = re.match(r'(.*?),?\s*\(([^)]*)\)$', t); return (m.group(1), m.group(2)) if m else (t, '')
    def mins(s):
        d = re.search(r'(\d+) days?', s); hh = re.search(r'(\d+) hours?', s); mm = re.search(r'(\d+) minutes?', s)
        return (int(d.group(1)) if d else 0) * 1440 + (int(hh.group(1)) if hh else 0) * 60 + (int(mm.group(1)) if mm else 0)
    W = []
    for r in a[1:]:
        c = [T(x[1]) for x in r]; n, g = nm(r[2])
        W.append({'no': int(c[0]), 'name': n, 'wp': link(r[2][0]), 'group': g, 'born': re.sub(r'\s*\(age \d+\)', '', c[3]), 'died': c[4], 'age': c[5], 'ak': yd(c[5]), 'mis': c[6], 'land': c[7], 'surf': c[9], 'sk': mins(c[9]), 'evas': int(c[10]), 'eva': c[11], 'ek': mins(c[11]), 'mil': c[12]})
    assert len(W) == 12 and W[0]['name'] == 'Neil Armstrong' and W[0]['mis'] == 'Apollo 11' and W[-1]['mis'] == 'Apollo 17'
    alive = [x['name'] for x in W if not x['died']]
    yng = min(W, key=lambda x: x['ak']); old = max(W, key=lambda x: x['ak'])
    O = []
    for k, role in ((1, 'Flew to the Moon without landing'),):
        t = tb[k]; hk = [T(x[1]) for x in t[0]]; assert hk[2:7] == ['Name and group', 'Born', 'Died', 'Age', 'Mission']
        for r in t[1:]:
            c = [T(x[1]) for x in r]; n, g = nm(r[2])
            O.append({'no': int(c[0]), 'name': n, 'wp': link(r[2][0]), 'group': g, 'born': re.sub(r'\s*\(age \d+\)', '', c[3]), 'died': c[4], 'mis': c[6], 'mil': c[7]})
    assert len(O) == 12 and O[0]['name'] == 'Frank Borman'
    print('  apollo', len(W), alive, yng['name'], yng['age'], old['name'], old['age'], len(O), [x['name'] for x in O if not x['died']])
    lng = max(W, key=lambda x: x['sk'])
    assert yng['name'] == 'Charles Duke' and old['name'] == 'Alan Shepard' and alive == ['Buzz Aldrin', 'David Scott', 'Charles Duke', 'Harrison Schmitt']
    assert [x['name'] for x in W if x['sk'] == lng['sk']] == ['Eugene Cernan', 'Harrison Schmitt'] and 'July 20, 1969' in W[0]['land'] and 'December' in W[-1]['land'] and '1972' in W[-1]['land']
    print('  apollo2', old['group'], lng['name'], lng['mis'], lng['surf'], W[-1]['name'])
    room(spec('people-apollo-astronauts', 'The Moonwalkers', 'The twelve astronauts who walked on the Moon and the twelve who flew to it without landing, with missions, dates, time on the surface and service, from the English Wikipedia list of Apollo astronauts.',
        'Twelve men walked on the Moon, on six Apollo missions from July 1969 to December 1972, according to the English Wikipedia article List of Apollo astronauts. Neil Armstrong was the first, on Apollo 11. The youngest moonwalker was Charles Duke, at %s on his first step, and the oldest Alan Shepard, at %s. Eugene Cernan and Harrison Schmitt of Apollo 17 stayed longest on the surface, %s. When the article was read, %d of the twelve were alive: %s. The article adds that apart from the Apollo crews and the four people on the Artemis II flyby in 2026, no one has gone beyond low Earth orbit.' % (yng['age'], old['age'], lng['surf'], len(alive), ', '.join(alive[:-1]) + ' and ' + alive[-1]),
        'Every row comes from the first two tables in the English Wikipedia article List of Apollo astronauts (revision of 19 December 2026), read on %s. Dates are written as the article writes them, in the American order; landing times are in UTC. Ages at first step and times on the surface are the article\u2019s.' % READ,
        [{'id': 'tr-moonwalkers', 'heading': 'The twelve who walked on the Moon', 'note': 'In order of first step. Tap a column to sort.', 'sort': None,
          'cols': [{'k': 'no', 'label': 'No.', 'num': True}, {'k': 'name', 'label': 'Astronaut', 'link': 'wp'}, {'k': 'mis', 'label': 'Mission'}, {'k': 'land', 'label': 'Landing (UTC)'}, {'k': 'age', 'label': 'Age at first step', 'sortk': 'ak'}, {'k': 'surf', 'label': 'Time on the surface', 'sortk': 'sk'}, {'k': 'evas', 'label': 'Moonwalks', 'num': True}, {'k': 'eva', 'label': 'Time outside', 'sortk': 'ek'}, {'k': 'born', 'label': 'Born'}, {'k': 'died', 'label': 'Died'}, {'k': 'mil', 'label': 'Service'}], 'rows': W},
         {'id': 'tr-moon-flyers', 'heading': 'Flew to the Moon without landing', 'note': 'As the article orders them.', 'sort': None,
          'cols': [{'k': 'no', 'label': 'No.', 'num': True}, {'k': 'name', 'label': 'Astronaut', 'link': 'wp'}, {'k': 'mis', 'label': 'Mission'}, {'k': 'born', 'label': 'Born'}, {'k': 'died', 'label': 'Died'}, {'k': 'mil', 'label': 'Service'}], 'rows': O}],
        [('cosmos-space-telescopes.html', 'Space Telescopes'), ('people.html', 'People')], [WP('List of Apollo astronauts')]))

# ---- Time Person of the Year (revision of 19 Dec 2026)
h = raw('wp-time-person-of-the-year')
if h:
    tb = HT.tables(h); t = tb[2]
    assert [T(x[1]) for x in t[0]] == ['Year', 'Image', 'Choice', 'Lifetime', 'Notes', 'Runners-up']
    P = []
    for r in t[1:]:
        c = [T(x[1]) for x in r]
        P.append({'yr': c[0], 'name': c[2], 'wp': link(r[2][0]), 'life': '' if c[3] == 'N/a' else c[3], 'note': c[4]})
    assert len(P) == 100 + 6 and P[0]['yr'] == '1927' and P[0]['name'] == 'Charles Lindbergh' and P[-1]['yr'] == '2026' and P[-1]['name'] == 'Dario Amodei (2)'
    yrs = Counter(x['yr'] for x in P); assert sorted(yrs) == [str(y) for y in range(1927, 2027)] and sum(1 for v in yrs.values() if v == 2) == 6
    rep = Counter(re.sub(r'\s*\(\d\)$', '', x['name']) for x in P)
    multi = [(k, v) for k, v in rep.most_common() if v > 1]
    fdr = rep['Franklin D. Roosevelt']
    L = tb[1]; assert [T(x[1]) for x in L[0]] == ['Number of selections', 'Office', 'Name']
    LL = [{'n': T(r[0][1]), 'nk': int(re.match(r'\d+', T(r[0][1])).group()), 'office': T(r[1][1]), 'names': T(r[2][1])} for r in L[1:]]
    assert LL[0]['office'] == 'President of the United States' and LL[0]['n'].startswith('24')
    print('  time', len(P), multi[:6], fdr, len(LL))
    assert multi[0] == ('Franklin D. Roosevelt', 3) and all(v == 2 for k, v in multi[1:])
    room(spec('people-time-person', 'Time Person of the Year', 'Every Person of the Year chosen by Time magazine since 1927, from Charles Lindbergh to %s, with lifetimes and the magazine\u2019s reasons, and the offices whose holders were chosen most, from the English Wikipedia article Time Person of the Year.' % re.sub(r'\s*\(\d\)$', '', P[-1]['name']),
        'Time magazine has named a Person of the Year every year since 1927, when it chose Charles Lindbergh, according to the English Wikipedia article Time Person of the Year; until 1999 the title was Man of the Year or Woman of the Year. Franklin D. Roosevelt was chosen three times, more than anyone else, and %d others twice. In %d years the magazine named two choices side by side. Holders of the office of President of the United States have been chosen %s times, more than any other office, by the article\u2019s count.' % (len(multi) - 1, sum(1 for v in yrs.values() if v == 2), LL[0]['n'].split(' (')[0]),
        'Every row comes from two tables in the English Wikipedia article Time Person of the Year (revision of 19 December 2026), read on %s. A number in brackets after a name marks a second or third selection, as the article writes it. The article quotes Time\u2019s own measure: the person, group, idea or object that \u201cfor better or for worse \u2026 has done the most to influence the events of the year\u201d. The repeat counts are made here from the rows.' % READ,
        [{'id': 'tr-time-poy', 'heading': 'Every Person of the Year', 'note': 'In order of year. Search by name or year.', 'sort': None,
          'cols': [{'k': 'yr', 'label': 'Year'}, {'k': 'name', 'label': 'Choice', 'link': 'wp'}, {'k': 'life', 'label': 'Lifetime'}, {'k': 'note', 'label': 'Why, in the article\u2019s words'}], 'rows': P},
         {'id': 'tr-time-offices', 'heading': 'Offices chosen most often', 'note': 'The article\u2019s table of state leaders.', 'sort': None,
          'cols': [{'k': 'n', 'label': 'Selections', 'sortk': 'nk'}, {'k': 'office', 'label': 'Office'}, {'k': 'names', 'label': 'Chosen'}], 'rows': LL}],
        [('people.html', 'People'), ('makers.html', 'Makers')], [WP('Time Person of the Year')]))
