"""T33-P3 Wing 20 (Music, Theatre & Performing Arts) rooms from English Wikipedia articles read through Firecrawl on
22 December 2026 and saved as HTML in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are
never typed in by hand."""
import os, re, json, sys
from collections import Counter
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import htmltable as HT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def raw(n):
    p = os.path.join(RAW, n + '.html'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 20, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').replace(' /', ' / ').replace('  ', ' ').strip(' ,')
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None
def num(t):
    x = re.search(r'\d[\d,]*(?:\.\d+)?', t or ''); return float(x.group().replace(',', '')) if x else None
def headed(h):
    heads = [(m.start(), T(re.sub(r'<[^>]+>', '', m.group(1)))) for m in re.finditer(r'<h[234][^>]*>(.*?)</h[234]>', h, re.S)]
    starts = [m.start() for m in re.finditer(r'<table', h)]
    return [([x for x in heads if x[0] < p] or [(0, '')])[-1][1] for p in starts], HT.tables(h)

# ---- Best-selling albums (revision of 21 Dec 2026)
h = raw('wp-list-of-best-selling-albums')
if h:
    heads, tabs = headed(h); rows = []
    for hd, t in zip(heads, tabs):
        if not re.match(r'(40 million copies or more|30–39 million copies|20–29 million copies)$', hd): continue
        for r in t[1:]:
            c = [T(x[1]) for x in r]
            if c[0] == 'Artist': continue
            rows.append({'band': hd.replace(' copies', '').replace(' or more', ' or more'), 'artist': c[0], 'awp': link(r[0][0]), 'name': c[1], 'wp': link(r[1][0]),
                         'year': c[2], 'genre': c[3], 'cert': num(c[4]), 'sales': num(c[5])})
    art = Counter(a.strip() for x in rows for a in x['artist'].split(' / '))
    print('  albums', len(rows), Counter(x['band'] for x in rows), rows[0], art.most_common(6))
    assert rows[0]['name'] == 'Thriller' and rows[0]['sales'] == 70 and art['Michael Jackson'] == 5 and art['Celine Dion'] == 4
    room(spec('music-best-selling-albums', 'Best-Selling Albums', 'The %d albums in the English Wikipedia list of best-selling albums, each claimed to have sold at least 20 million copies, with the artist, the year, the genre and the copies certified.' % len(rows),
        'Michael Jackson\u2019s Thriller, released in 1982, is the best-selling album ever, estimated at 70 million copies, according to the English Wikipedia list. Jackson has the most albums on the list, five, and Celine Dion has four. The list holds %d albums, each claimed to have sold at least 20 million copies.' % len(rows),
        'Every row comes from the three tables \u201c40 million copies or more\u201d, \u201c30\u201339 million copies\u201d and \u201c20\u201329 million copies\u201d in the English Wikipedia article List of best-selling albums (revision of 21 December 2026), read on %s. To be listed, an album needs a published figure from a reliable source of at least 20 million copies and at least 10 million certified units. Sales are the reported or claimed figures, in millions; certified copies are the article\u2019s total of certifications, in millions. The article counts physical copies, such as vinyl, cassettes and CDs, and not resales of used albums.' % READ,
        [{'id': 'tr-albums', 'heading': 'Albums by claimed sales', 'note': 'In the article\u2019s order, most sold first. Type an artist or a genre in the filter box.', 'sort': None,
          'cols': [{'k': 'band', 'label': 'Sales band'}, {'k': 'artist', 'label': 'Artist', 'link': 'awp'}, {'k': 'name', 'label': 'Album', 'link': 'wp'}, {'k': 'year', 'label': 'Released'}, {'k': 'genre', 'label': 'Genre'},
                   {'k': 'sales', 'label': 'Claimed sales (millions)', 'num': True, 'best': 'max', 'dec': 1}, {'k': 'cert', 'label': 'Certified (millions)', 'num': True, 'dec': 1}], 'rows': rows}],
        [('music-concert-tours.html', 'Highest-Grossing Concert Tours'), ('soundtracks.html', 'Soundtracks')], [WP('List of best-selling albums')]))

# ---- Highest-grossing concert tours (revision of 22 Dec 2026)
h = raw('wp-list-of-highest-grossing-concert-tours')
if h:
    heads, tabs = headed(h); top = yearly = None
    for hd, t in zip(heads, tabs):
        if hd == 'Highest-grossing tours' and t[0][0][1] == 'Rank': top = t
        if hd == 'Highest-grossing tours by year' and t[0][0][1] == 'Year': yearly = t
    R = []
    for r in top[1:]:
        c = [T(x[1]) for x in r]
        R.append({'rank': c[0], 'rk': num(c[0]), 'gross': num(c[2]), 'adj': num(c[3]), 'artist': c[4], 'awp': link(r[4][0]), 'name': c[5].rstrip(' †*'), 'wp': link(r[5][0]), 'status': 'Still touring' if '†' in c[5] else 'Finished', 'years': c[6], 'shows': num(c[7]), 'avg': num(c[8])})
    Y = []
    for r in yearly[1:]:
        c = [T(x[1]) for x in r]
        Y.append({'year': c[0], 'gross': num(c[1]), 'adj': num(c[2]), 'artist': c[3], 'awp': link(r[3][0]), 'name': c[4].rstrip(' †*'), 'wp': link(r[4][0]), 'shows': num(c[5]), 'avg': num(c[6])})
    ya = Counter(x['artist'] for x in Y)
    print('  tours', len(R), R[0], len(Y), Y[0]['year'], Y[-1]['year'], ya.most_common(4))
    assert R[0]['artist'] == 'Taylor Swift' and R[0]['gross'] == 2077618725 and ya['The Rolling Stones'] == 8 and ya['U2'] == 8
    room(spec('music-concert-tours', 'Highest-Grossing Concert Tours', 'The %d highest-grossing concert tours, and the top tour of every year from %s to %s, from the English Wikipedia list of highest-grossing concert tours, with gross takings, shows and average per show.' % (len(R), Y[0]['year'], Y[-1]['year']),
        'Taylor Swift\u2019s Eras Tour took ${:,} over 149 shows in 2023 and 2024, the most of any tour in the English Wikipedia list and the first to reach $2 billion. The Rolling Stones set the all-time touring record three times, in 1990, 1995 and 2006, and they and U2 have each had the year\u2019s highest-grossing tour eight times.'.format(int(R[0]['gross'])),
        'Every row comes from the tables \u201cHighest-grossing tours\u201d and \u201cHighest-grossing tours by year\u201d in the English Wikipedia article List of highest-grossing concert tours (revision of 22 December 2026), read on %s. The article says its figures come largely from the trade publications Billboard and Pollstar, which can differ for the same year. Gross figures are in US dollars; the adjusted gross is the article\u2019s figure in 2025 dollars. The article marks four of the top 20 as still touring, and their figures, like those for 2026, can still change.' % READ,
        [{'id': 'tr-tours', 'heading': 'The highest-grossing tours', 'note': 'Ranked by actual gross. Tap Adjusted gross to rank them in 2025 dollars.', 'sort': 'gross', 'dir': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'sortk': 'rk'}, {'k': 'artist', 'label': 'Artist', 'link': 'awp'}, {'k': 'name', 'label': 'Tour', 'link': 'wp'}, {'k': 'years', 'label': 'Years'}, {'k': 'status', 'label': 'Status'},
                   {'k': 'gross', 'label': 'Actual gross ($)', 'num': True, 'best': 'max'}, {'k': 'adj', 'label': 'Adjusted gross, 2025 ($)', 'num': True}, {'k': 'shows', 'label': 'Shows', 'num': True}, {'k': 'avg', 'label': 'Average per show ($)', 'num': True}], 'rows': R},
         {'id': 'tr-tours-year', 'heading': 'The top tour of each year', 'note': 'Oldest first.', 'sort': None,
          'cols': [{'k': 'year', 'label': 'Year'}, {'k': 'artist', 'label': 'Artist', 'link': 'awp'}, {'k': 'name', 'label': 'Tour', 'link': 'wp'},
                   {'k': 'gross', 'label': 'Actual gross ($)', 'num': True, 'best': 'max'}, {'k': 'adj', 'label': 'Adjusted gross, 2025 ($)', 'num': True}, {'k': 'shows', 'label': 'Shows', 'num': True}], 'rows': Y}],
        [('music-best-selling-albums.html', 'Best-Selling Albums'), ('musicals.html', 'Musicals')], [WP('List of highest-grossing concert tours')]))

# ---- Best-selling singles (revision of 20 Dec 2026)
h = raw('wp-list-of-best-selling-singles')
if h:
    tabs = HT.tables(h); claimed, cert = tabs[0], tabs[1]
    assert claimed[0][1][1] == 'Single' and cert[0][0][1] == 'Single'
    def title(c): return re.sub(r'\s+', ' ', T(c).strip(' "').replace('"', ' ')).strip()
    A = [{'year': T(r[0][1]), 'name': title(r[1][1]), 'wp': link(r[1][0]), 'artist': T(r[2][1]), 'awp': link(r[2][0]), 'sales': num(r[3][1])} for r in claimed[1:]]
    B = [{'name': title(r[0][1]), 'wp': link(r[0][0]), 'artist': T(r[1][1]), 'awp': link(r[1][0]), 'year': T(r[2][1]), 'cert': num(r[3][1])} for r in cert[1:]]
    print('  singles', len(A), len(B), A[1], B[0])
    assert A[1]['name'] == 'White Christmas' and A[1]['sales'] == 50 and B[0]['name'] == 'Shape of You' and B[0]['cert'] == 34.68
    room(spec('music-best-selling-singles', 'Best-Selling Singles', 'The %d singles claimed to have sold at least 20 million copies and the %d highest-certified singles worldwide, from the English Wikipedia list of best-selling singles.' % (len(A), len(B)),
        'According to Guinness World Records, Bing Crosby\u2019s \u201cWhite Christmas\u201d of 1942 is the best-selling single worldwide, with estimated sales of over 50 million copies, and Guinness named Xiao Zhan\u2019s \u201cSpotlight\u201d the best-selling digital single of all time, with 54.3 million downloads. By official certifications, Ed Sheeran\u2019s \u201cShape of You\u201d is the highest-certified single ever, at 34.68 million units.',
        'Every row comes from the tables \u201cTop singles with claimed pure sales of at least 20 million according to various sources\u201d and \u201cTop 10 highest-certified singles worldwide\u201d in the English Wikipedia article List of best-selling singles (revision of 20 December 2026), read on %s. The article says no official organization provides global record sales, so reported figures are often exaggerations, and it orders the claimed-sales list by year of release rather than by sales. Certified units are the article\u2019s totals of certifications from certifying bodies around the world, in millions.' % READ,
        [{'id': 'tr-singles-claimed', 'heading': 'Claimed sales of 20 million or more', 'note': 'By year of release, as the article orders them.', 'sort': None,
          'cols': [{'k': 'year', 'label': 'Year'}, {'k': 'name', 'label': 'Single', 'link': 'wp'}, {'k': 'artist', 'label': 'Artist', 'link': 'awp'}, {'k': 'sales', 'label': 'Claimed sales (millions)', 'num': True, 'dec': 1}], 'rows': A},
         {'id': 'tr-singles-certified', 'heading': 'The ten highest-certified singles', 'note': 'Most certified units first.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Single', 'link': 'wp'}, {'k': 'artist', 'label': 'Artist', 'link': 'awp'}, {'k': 'year', 'label': 'Released'}, {'k': 'cert', 'label': 'Certified units (millions)', 'num': True, 'best': 'max', 'dec': 2}], 'rows': B}],
        [('music-best-selling-albums.html', 'Best-Selling Albums'), ('music-concert-tours.html', 'Highest-Grossing Concert Tours')], [WP('List of best-selling singles')]))
