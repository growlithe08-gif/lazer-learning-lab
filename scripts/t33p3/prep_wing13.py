"""T33-P3 Wing 13 (Time Machine & Chronicles) rooms from English Wikipedia articles read through Firecrawl on
22 December 2026 and saved as HTML in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are
never typed in by hand. Tables are read with htmltable.py, which expands merged cells."""
import os, re, json, sys
from collections import Counter, defaultdict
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
def T(t): return re.sub(r'\s+', ' ', re.sub(r'\s*\[ ?[a-z]{2,3} ?\]', '', t or '')).replace(', (', ' (').strip(' ,')
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None
def num(t):
    x = re.search(r'\d[\d,]*(?:\.\d+)?', t or ''); return float(x.group().replace(',', '')) if x else None
def headed(h):
    """Each table with the h2/h3 heading above it."""
    heads = [(m.start(), T(re.sub(r'<[^>]+>', '', m.group(1)))) for m in re.finditer(r'<h[23][^>]*>(.*?)</h[23]>', h, re.S)]
    starts = [m.start() for m in re.finditer(r'<table', h)]
    return [([x for x in heads if x[0] < p] or [(0, '')])[-1][1] for p in starts], HT.tables(h)

def era_year(t):
    """Earliest year named in a date phrase, for sorting only: '8th century BC' -> -800, '2nd millennium BC' -> -2000,
    'c. 11th century' -> 1000, '714 B.C.' -> -714. A phrase with no number (such as 'Iron Age') has no key."""
    t = t or ''; bc = bool(re.search(r'\bB\.?C\b', t))
    m = re.search(r'(\d+)(?:st|nd|rd|th)\s+(century|millennium)', t)
    y = re.search(r'\d{1,4}', t)
    if not y: return None
    if m and m.start() == y.start():
        n, u = int(m.group(1)), (100 if m.group(2) == 'century' else 1000)
        return -n * u if bc else (n - 1) * u
    v = int(y.group()); return -v if bc else v
def show_year(v): return '%d BC' % -v if v < 0 else 'AD %d' % v

# ---- Oldest continuously inhabited cities (revision of 20 Dec 2026)
h = raw('wp-list-of-oldest-continuously-inhabited-cities')
if h:
    heads, tabs = headed(h)
    CONT = {'North and Northeast Africa': 'Africa', 'East Africa': 'Africa', 'West Africa': 'Africa', 'Central Africa': 'Africa', 'Southern Africa': 'Africa',
            'North America': 'Americas', 'South America': 'Americas', 'West Asia': 'Asia', 'Central and South Asia': 'Asia', 'East Asia': 'Asia', 'Southeast Asia': 'Asia',
            'Europe': 'Europe', 'Oceania': 'Oceania'}
    cities, bycountry = [], []
    for hd, t in zip(heads, tabs):
        if hd in CONT:
            assert t[0][0][1] == 'Name', hd
            for r in t[1:]:
                c = [T(x[1]) for x in r] + ['']
                cities.append({'name': c[0], 'wp': link(r[0][0]), 'area': hd, 'cont': CONT[hd], 'was': c[1], 'now': c[2], 'since': c[3], 'sk': era_year(c[3]), 'notes': c[4]})
        elif hd == 'Oldest by country':
            for r in t[1:]:
                c = [T(x[1]) for x in r]
                bycountry.append({'country': c[0], 'name': c[1], 'wp': link(r[1][0]), 'earlier': c[2], 'was': c[3], 'since': c[4], 'sk': era_year(c[4])})
    dated = [x for x in cities if x['sk'] is not None]
    old = sorted(dated, key=lambda x: x['sk'])[:3]
    nokey = [x['name'] for x in cities if x['sk'] is None]
    bc = sum(1 for x in dated if x['sk'] < 0)
    per = Counter(x['cont'] for x in cities)
    print('  oldest', [(x['name'], x['since'], x['now']) for x in old], 'nokey', nokey, 'bc', bc, per)
    assert old[0]['since'] == 'c. 8000 BC' and len(cities) == 267 and len(bycountry) == 78
    room(spec('time-oldest-cities', 'The Oldest Cities', 'The %d present-day cities in the English Wikipedia list of oldest continuously inhabited cities, by region, with when each is said to have been inhabited since, and the oldest city the list names for %d countries.' % (len(cities), len(bycountry)),
        'The English Wikipedia list of the oldest continuously inhabited cities names %d present-day cities in five parts of the world. The earliest date in the list is c. 8000 BC, given for %s in %s; %d of the cities are dated before the start of the common era. The list itself warns that \u201cthe age claims listed are generally disputed\u201d.' % (len(cities), old[0]['name'], old[0]['now'], bc),
        'Every row comes from the English Wikipedia article List of oldest continuously inhabited cities (revision of 20 December 2026), read on %s. The article carries a notice asking for more citations, and says that age claims differ with the definition of a city and of continuous habitation; its notes column, kept here, gives the caveats for each claim. To sort by age, a date such as \u201c8th century BC\u201d is placed at the start of its century or millennium; %s, whose date is given only as \u201cIron Age\u201d, sorts last.' % (READ, ' and '.join(nokey) if nokey else 'a city with no year'),
        [{'id': 'tr-cities', 'heading': 'Cities by how long they have been inhabited', 'note': 'Oldest first. Type a city, a country or a region such as Levant in the filter box.', 'sort': 'since', 'dir': 'asc',
          'cols': [{'k': 'name', 'label': 'City', 'link': 'wp'}, {'k': 'now', 'label': 'Present location'}, {'k': 'was', 'label': 'Historical region'}, {'k': 'since', 'label': 'Inhabited since', 'sortk': 'sk'}, {'k': 'area', 'label': 'Part of the world'}, {'k': 'notes', 'label': 'Notes'}], 'rows': cities},
         {'id': 'tr-bycountry', 'heading': 'The oldest city in each country', 'note': 'As the article\u2019s table \u201cOldest by country\u201d gives them, oldest first.', 'sort': 'since', 'dir': 'asc',
          'cols': [{'k': 'country', 'label': 'Country'}, {'k': 'name', 'label': 'City', 'link': 'wp'}, {'k': 'earlier', 'label': 'Earlier known as'}, {'k': 'was', 'label': 'Historical region'}, {'k': 'since', 'label': 'Inhabited since', 'sortk': 'sk'}], 'rows': bycountry}],
        [('time-largest-cities.html', 'The Largest Cities in History'), ('time-oldest-universities.html', 'The Oldest Universities')], [WP('List of oldest continuously inhabited cities')]))

# ---- Oldest universities in continuous operation (revision of 1 Dec 2026)
h = raw('wp-list-of-oldest-universities-in-continuous-operation')
if h:
    heads, tabs = headed(h)
    early, byc = [], []
    for hd, t in zip(heads, tabs):
        if hd == 'Founded as universities before 1500':
            for r in t[2:]:
                c = [T(x[1]) for x in r]
                early.append({'year': c[0], 'yk': num(c[0]), 'name': c[1], 'wp': link(r[1][0]), 'was': c[2], 'now': c[3], 'notes': c[4]})
        elif hd in ('Africa', 'Asia', 'Europe', 'South America', 'North America', 'Oceania'):
            for r in t[2:]:
                c = [T(x[1]) for x in r]
                byc.append({'cont': hd, 'now': c[0], 'was': c[1], 'name': c[2], 'wp': link(r[2][0]), 'year': c[3], 'yk': num(c[3]), 'notes': c[4]})
    ctry = Counter(x['now'].split(',')[-1].strip() for x in early)
    first = early[0]
    print('  early', len(early), ctry.most_common(4), 'byc', len(byc), Counter(x['cont'] for x in byc))
    assert first['name'] == 'University of Bologna' and first['year'].startswith('1180')
    top, topn = ctry.most_common(1)[0]
    room(spec('time-oldest-universities', 'The Oldest Universities', 'The %d universities founded by 1500 that are still running, from the English Wikipedia list of oldest universities in continuous operation, and the oldest university the list gives for each country or region (%d entries).' % (len(early), len(byc)),
        'The English Wikipedia list names %d universities that historians recognise as universities by 1500 and that still operate. The University of Bologna heads it: teaching began there around 1088, and it was organised into a university in the late 12th century (the list dates it 1180\u20131190). %s has more of these %d universities than any other present-day country, with %d.' % (len(early), top, len(early), topn),
        'Every row comes from the English Wikipedia article List of oldest universities in continuous operation (revision of 1 December 2026), read on %s. The article counts only institutions of the medieval European university type that have kept institutional continuity; older centres of learning that it says historians do not generally recognise as universities, such as al-Qarawiyyin, Ez-Zitouna and Al-Azhar, are left out, as are universities that closed, such as the medieval University of Paris. Where a year is a range, the room sorts by its first year.' % READ,
        [{'id': 'tr-medieval', 'heading': 'Universities founded by 1500', 'note': 'In the order of the year they became universities. Type a city or a country in the filter box.', 'sort': 'year', 'dir': 'asc',
          'cols': [{'k': 'year', 'label': 'Year', 'sortk': 'yk'}, {'k': 'name', 'label': 'University', 'link': 'wp'}, {'k': 'was', 'label': 'Original location'}, {'k': 'now', 'label': 'Location today'}, {'k': 'notes', 'label': 'Notes'}], 'rows': early},
         {'id': 'tr-bycountry', 'heading': 'The oldest university in each country', 'note': 'Grouped by continent as the article gives them. Tap Year to see the oldest first.', 'sort': None,
          'cols': [{'k': 'cont', 'label': 'Continent'}, {'k': 'now', 'label': 'Location today'}, {'k': 'was', 'label': 'Location when founded'}, {'k': 'name', 'label': 'University', 'link': 'wp'}, {'k': 'year', 'label': 'Year', 'sortk': 'yk'}, {'k': 'notes', 'label': 'Notes'}], 'rows': byc}],
        [('time-oldest-cities.html', 'The Oldest Cities'), ('time-machine.html', 'Time Machine')], [WP('List of oldest universities in continuous operation')]))

# ---- Largest cities throughout history (revision of 3 Nov 2026)
h = raw('wp-list-of-largest-cities-throughout-history')
if h:
    t = HT.tables(h)[0]
    assert [x[1] for x in t[1]][:4] == ['Year', 'Population', 'Name', 'Present location'] or t[1][3][1].startswith('Present')
    years, wl = {}, {}
    for r in t[2:]:
        for j in (2, 5, 8):
            if T(r[j][1]) and link(r[j][0]): wl.setdefault(T(r[j][1]), link(r[j][0]))
    for r in t[2:]:
        y = T(r[0][1]); yk = int(re.search(r'\d+', y).group()) * (-1 if y.startswith('BC') else 1)
        e = years.setdefault(y, {'year': show_year(yk), 'yk': yk, 'src': [[], [], []]})
        for i, j in enumerate((1, 4, 7)):
            pop, name, where = T(r[j][1]), T(r[j + 1][1]), T(r[j + 2][1])
            if name and (pop, name, where, wl.get(name)) not in e['src'][i]: e['src'][i].append((pop, name, where, wl.get(name)))
    rows, named, place = [], defaultdict(set), {}
    for y, e in years.items():
        row = {'year': e['year'], 'yk': e['yk']}
        for i, k in enumerate(('mo', 'md', 'ch')):
            L = e['src'][i]
            if not L: continue
            row[k] = ' / '.join(x[1] for x in L); row[k + 'p'] = ' / '.join(dict.fromkeys(x[0] for x in L)); row[k + 'k'] = num(L[0][0])
            if len(L) == 1: row[k + 'wp'] = L[0][3]
            for x in L: named[x[1]].add(e['yk']); place.setdefault(x[1], (x[2], x[3]))
        rows.append(row)
    rows.sort(key=lambda r: r['yk'])
    tally = sorted(({'name': n, 'wp': place[n][1], 'where': place[n][0], 'n': len(s), 'first': show_year(min(s)), 'fk': min(s), 'last': show_year(max(s)), 'lk': max(s)} for n, s in named.items()), key=lambda x: (-x['n'], x['fk']))
    topn = tally[0]['n']; tops = [x['name'] for x in tally if x['n'] == topn]
    assert tops == ['Constantinople', 'Beijing'] and topn == 18
    agree = sum(1 for r in rows if r.get('mo') and r.get('mo') == r.get('md') == r.get('ch'))
    print('  years', len(rows), rows[0]['year'], rows[-1]['year'], 'cities', len(tally), [(x['name'], x['n']) for x in tally[:4]], 'agree', agree)
    assert rows[0]['year'] == '7000 BC' and rows[-1]['year'] == 'AD 2000' 
    room(spec('time-largest-cities', 'The Largest Cities in History', 'The largest settlement in the world at %d points in time from 7000 BC to AD 2000, as estimated by three historians in the English Wikipedia list of largest cities throughout history, and the %d cities they name.' % (len(rows), len(tally)),
        'The English Wikipedia list follows the largest human settlement from 7000 BC, when it was a proto-city of about 1,000 to 2,000 people, to AD 2000, when it was Tokyo with 26 million. It sets the estimates of three historians side by side: Ian Morris (2010), George Modelski (2003) and Tertius Chandler (1987). Of the %d cities they name, %s are each named in %d of the %d years listed, more than any other city.' % (len(tally), ' and '.join(tops), topn, len(rows)),
        'Every row comes from the table in the English Wikipedia article List of largest cities throughout history (revision of 3 November 2026), read on %s. A blank cell means that historian gives no estimate for that year; where one historian names two cities for the same year, both are shown, separated by a slash. The article warns that pre-19th-century figures are uncertain, especially in ancient times. Cities are counted under the names the table uses, so a city the historians name differently in different eras is counted under each name. The second table counts, for each city, the listed years in which at least one of the three historians names it as the largest.' % READ,
        [{'id': 'tr-largest', 'heading': 'The largest city, year by year', 'note': 'Oldest first. Populations are each historian\u2019s estimate.', 'sort': 'year', 'dir': 'asc',
          'cols': [{'k': 'year', 'label': 'Year', 'sortk': 'yk'}, {'k': 'mo', 'label': 'Morris (2010)', 'link': 'mowp'}, {'k': 'mop', 'label': 'Population', 'sortk': 'mok'}, {'k': 'md', 'label': 'Modelski (2003)', 'link': 'mdwp'}, {'k': 'mdp', 'label': 'Population', 'sortk': 'mdk'}, {'k': 'ch', 'label': 'Chandler (1987)', 'link': 'chwp'}, {'k': 'chp', 'label': 'Population', 'sortk': 'chk'}], 'rows': rows},
         {'id': 'tr-tally', 'heading': 'Cities that were once the largest', 'note': 'Counted from the table above: the years in which at least one historian names the city.', 'sort': 'n', 'dir': None,
          'cols': [{'k': 'name', 'label': 'City', 'link': 'wp'}, {'k': 'where', 'label': 'Present location'}, {'k': 'n', 'label': 'Years named', 'num': True, 'best': 'max'}, {'k': 'first', 'label': 'First named', 'sortk': 'fk'}, {'k': 'last', 'label': 'Last named', 'sortk': 'lk'}], 'rows': tally}],
        [('time-oldest-cities.html', 'The Oldest Cities'), ('history-periods.html', 'History Periods')], [WP('List of largest cities throughout history')]))

# ---- Timeline of the far future (revision of 16 Dec 2026)
SUP = str.maketrans('0123456789\u2212-', '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207b\u207b')
def powers(s):
    """10^(10^(26)) -> 10^(10²⁶); 10^15 -> 10¹⁵; 4.5 × 10^{−4} -> 4.5 × 10⁻⁴."""
    for _ in range(6):
        s2 = re.sub(r'\^[({]([0-9\u2212-]+)[)}]', lambda m: m.group(1).translate(SUP), s)
        s2 = re.sub(r'\^([0-9]+)', lambda m: m.group(1).translate(SUP), s2)
        if s2 == s: break
        s = s2
    return s.replace('^{', '^(').replace('}', ')')
h = raw('wp-timeline-of-the-far-future')
if h:
    heads, tabs = headed(h)
    parts = {}
    for hd, t in zip(heads, tabs):
        if t and t[0][1][1].startswith('Date') and hd in ('Earth, the Solar System, and the universe', 'Humanity and human constructs'):
            rows = []
            for i, r in enumerate(t[1:]):
                f = re.search(r'title="([^"]+)"', r[0][0]); f = f.group(1) if f else ''
                rows.append({'o': i, 'when': powers(T(r[1][1])), 'field': f[:1].upper() + f[1:].lower(), 'event': powers(T(r[2][1]))})
            parts[hd] = rows
    U, Hm = parts['Earth, the Solar System, and the universe'], parts['Humanity and human constructs']
    assert all(x['when'] and x['event'] and x['field'] for x in U + Hm)
    fu = Counter(x['field'] for x in U); last = U[-1]
    print('  far future', len(U), len(Hm), fu.most_common(), last['when'])
    assert last['when'] == '10^(10^(10\u2075\u2076))'
    room(spec('time-far-future', 'The Far Future', 'The %d predicted events in the English Wikipedia Timeline of the far future, from the 4th millennium to the furthest reaches of time: %d for Earth, the Solar System and the universe and %d for humanity and what it has built.' % (len(U) + len(Hm), len(U), len(Hm)),
        'The English Wikipedia Timeline of the far future begins at the start of the 4th millennium, in 3001 CE, and lists %d predicted events for Earth, the Solar System and the universe, %d of them from astronomy and astrophysics. Its last row is set %s years from now, when, it says, quantum tunnelling could generate new inflationary events and new Big Bangs.' % (len(U), fu['Astronomy and astrophysics'], last['when']),
        'Every row comes from the two timelines in the English Wikipedia article Timeline of the far future (revision of 16 December 2026), read on %s. Times are given as the article gives them, either as a year of the Common Era (CE) or as years from now; a small raised number is a power of ten, so 10\u00b9\u2075 is a 1 followed by 15 zeros, and 10^(10\u00b2\u2076) is 10 raised to the power of 10\u00b2\u2076. The article says the future cannot be predicted with certainty and that its timelines include alternative outcomes to unresolved scientific questions. The field is the icon the article gives each event.' % READ,
        [{'id': 'tr-universe', 'heading': 'Earth, the Solar System and the universe', 'note': 'In the article\u2019s order, nearest first. Type a field such as Biology, or a word such as Sun, in the filter box.', 'sort': None,
          'cols': [{'k': 'when', 'label': 'When', 'sortk': 'o'}, {'k': 'field', 'label': 'Field'}, {'k': 'event', 'label': 'Predicted event'}], 'rows': U},
         {'id': 'tr-humanity', 'heading': 'Humanity and human constructs', 'note': 'In the article\u2019s order, nearest first.', 'sort': None,
          'cols': [{'k': 'when', 'label': 'When', 'sortk': 'o'}, {'k': 'field', 'label': 'Field'}, {'k': 'event', 'label': 'Predicted event'}], 'rows': Hm}],
        [('time-machine.html', 'Time Machine'), ('cosmos-largest-stars.html', 'The Largest Stars')], [WP('Timeline of the far future')]))
