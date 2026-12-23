"""T33-P3 Wing 20 (Music, Theatre & Performing Arts) rooms, second set (prep_wing20.py holds the first), from English Wikipedia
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
    return {'slug': slug, 'wing': 20, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None

def num(s):
    s = T(s).replace(',', ''); return float(s) if re.fullmatch(r'\d+(\.\d+)?', s) else None

def mill(s):
    m = re.search(r'(\d[\d,.]*)\s*million', s); return float(m.group(1).replace(',', '')) if m else None

# ---- best-selling music artists (revision of 21 Dec 2026; the raw file keeps the article body up to See also)
h = raw('wp-list-of-best-selling-music-artists')
if h:
    tb = HT.tables(h)
    BANDS = ['Over 250 million', 'Over 200 million', 'Over 120 million', 'Over 100 million', 'Over 80 million', 'Over 75 million']
    A = []
    for t, band in zip(tb, BANDS):
        assert [T(x[1]) for x in t[0]][:5] == ['Artist', 'Country', 'Period active', 'Release-year of first charted record', 'Genre'] and T(t[0][6][1]) == 'Claimed sales', [T(x[1]) for x in t[0]]
        for r in t[1:]:
            if not r: continue
            c = [T(x[1]) for x in r]
            cert = re.match(r'([\d.,]+ million)', c[5].lstrip(', ')); us = re.search(r'US: ([\d.,]+ million)', c[5])
            claims = c[6]
            A.append({'who': c[0], 'wp': link(r[0][0]), 'from': c[1], 'active': c[2], 'first': c[3], 'genre': c[4], 'cert': cert.group(1) if cert else '', 'ck': mill(cert.group(1)) if cert else None, 'us': us.group(1) if us else '', 'claim': claims, 'sk': mill(claims), 'band': band})
    assert len(A) == 10 + 10 + 31 + 41 + 19 + 19 and A[0]['who'] == 'The Beatles' and A[0]['claim'].startswith('600 million') and A[0]['cert'] == '295.9 million'
    assert all(x['sk'] and x['sk'] >= 75 for x in A)
    ctry = Counter(x['from'] for x in A); topcert = max(A, key=lambda x: x['ck'] or 0)
    print('  artists', len(A), ctry.most_common(4), topcert['who'], topcert['cert'], [x['who'] for x in A[:10]], sum(1 for x in A if not x['cert']))
    assert (ctry['United States'], ctry['United Kingdom'], topcert['who'], topcert['cert']) == (84, 22, 'Drake', '556.8 million')
    room(spec('music-best-selling-artists', 'The Best-Selling Music Artists', 'The %d artists with claimed record sales of 75 million or more, with country, years active, genre, certified units and claimed sales, from the English Wikipedia list of best-selling music artists.' % len(A),
        'The Beatles head the English Wikipedia list of best-selling music artists, with claimed sales of 600 million records, followed by Michael Jackson and Elvis Presley at 500 million each. The list takes in %d artists from the 20th century to now with claims of 75 million or more, counting albums, singles, compilations, music videos and downloads. %d of them are from the United States and %d from the United Kingdom. Claimed sales and certified units are different measures: Drake has the most certified units on the list, %s, while claiming 170 million sales. The article notes that certifying bodies such as the RIAA now count streams towards their thresholds, so that 1,500 streams equal one album unit.' % (len(A), ctry['United States'], ctry['United Kingdom'], topcert['cert']),
        'Every row comes from the six tables in the English Wikipedia article List of best-selling music artists (revision of 21 December 2026), read on %s. Claimed sales are given as the article gives them, sometimes as more than one figure; sorting uses the first. Certified units are the article\u2019s worldwide total and its United States share; songs by four or more artists are left out of those totals, as the article explains. The count by country is made here from the rows.' % READ,
        [{'id': 'tr-artists', 'heading': 'Artists with claimed sales of 75 million or more', 'note': 'In the article\u2019s order, by claimed sales. Search by name, country or genre.', 'sort': None,
          'cols': [{'k': 'who', 'label': 'Artist', 'link': 'wp'}, {'k': 'from', 'label': 'Country'}, {'k': 'active', 'label': 'Active'}, {'k': 'first', 'label': 'First chart record'}, {'k': 'genre', 'label': 'Genre'}, {'k': 'cert', 'label': 'Certified units', 'sortk': 'ck'}, {'k': 'us', 'label': 'of which US'}, {'k': 'claim', 'label': 'Claimed sales', 'sortk': 'sk'}, {'k': 'band', 'label': 'Band'}], 'rows': A}],
        [('music-best-selling-albums.html', 'Best-Selling Albums'), ('music-best-selling-singles.html', 'Best-Selling Singles')], [WP('List of best-selling music artists')]))
    assert [x['sk'] for x in A[:3]] == [600, 500, 500] and [x for x in A if x['who'] == 'Drake'][0]['claim'].startswith('170 million')

# ---- longest-running Broadway shows (revision of 19 Dec 2026)
h = raw('wp-list-of-the-longest-running-broadway-shows')
if h:
    tb = HT.tables(h); t = tb[0]
    assert [T(x[1]) for x in t[0]][:8] == ['Rank', 'Peak', 'Title', 'Type', 'Performances', 'Opening date', 'Closing date', 'Awards']
    MO = {m: i + 1 for i, m in enumerate(['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'])}
    def dk(s):
        m = re.match(r'(\w+) (\d+), (\d{4})', s); return int(m.group(3)) * 10000 + MO[m.group(1)] * 100 + int(m.group(2)) if m else None
    KIND = {'M': 'Musical', 'P': 'Play', 'R': 'Revue', 'D': 'Dance', 'S': 'Special'}
    B = []
    for r in t[1:]:
        c = [T(x[1]) for x in r]
        live = c[8].startswith('Currently running'); future = bool(c[6]) and dk(c[6]) > 20261222
        assert live == (not c[6] or future), c[:7]
        B.append({'rank': int(c[0]), 'peak': int(c[1]), 'title': c[2], 'wp': link(r[2][0]), 'type': KIND.get(c[3], c[3]), 'perf': int(c[4].replace(',', '')), 'open': c[5], 'ok': dk(c[5]), 'close': (c[6] + ' (scheduled)') if future else (c[6] or 'Still running'), 'ck': dk(c[6]) or 99999999, 'awards': '; '.join(T(re.sub(r'<[^>]+>', '', li)) for li in re.findall(r'<li[^>]*>(.*?)</li>', r[7][0], re.S)) or c[7], 'live': 'Yes' if live else ''})
    assert len(B) == 130 and B[0]['title'] == 'The Phantom of the Opera' and B[0]['perf'] == 13981 and B[1]['title'] == 'Chicago (1996 revival)' and B[1]['perf'] == 11872
    assert all(x['perf'] >= 1000 for x in B) and all(x['ok'] for x in B)
    running = [x['title'] for x in B if x['live']]; kinds = Counter(x['type'] for x in B)
    TL = tb[1]; assert [T(x[1]) for x in TL[0]] == ['Took lead', 'Title', 'Type', 'Opening, date', 'Closing, date', 'Performances', 'Comments/Notes']
    L = [{'lead': T(r[0][1]), 'title': T(r[1][1]), 'wp': link(r[1][0]), 'type': KIND.get(T(r[2][1]), T(r[2][1])), 'open': T(r[3][1]), 'close': T(r[4][1]), 'perf': T(r[5][1]), 'pk': num(T(r[5][1]))} for r in TL[1:]]
    print('  broadway', len(B), len(running), running[:16], kinds, len(L), L[-1])
    assert len(running) == 14 and kinds['Musical'] == 88 and kinds['Play'] == 28
    cats = [x for x in B if x['title'] == 'Cats'][0]; assert cats['perf'] == 7485
    room(spec('stage-longest-broadway', 'The Longest-Running Broadway Shows', 'Every Broadway show with 1,000 or more performances, %d in all, with type, opening and closing dates and awards, and the shows that have held the record for the longest run since 1831, from the English Wikipedia list of the longest-running Broadway shows.' % len(B),
        'The Phantom of the Opera is the longest-running show in Broadway history: it opened on January 26, 1988, and played 13,981 performances before closing on April 16, 2023, according to the English Wikipedia list of the longest-running Broadway shows. The 1996 revival of Chicago is second, at 11,872 and still running. %d shows have reached 1,000 performances: %d musicals, %d plays, and revues, dance shows and one special event. %d of them were still running when the list was last counted, among them The Lion King, Wicked and Hamilton.' % (len(B), kinds['Musical'], kinds['Play'], len(running)),
        'Every row comes from the two tables in the English Wikipedia article List of the longest-running Broadway shows (revision of 19 December 2026), read on %s; the article\u2019s totals are current through December 20, 2026. Runs are for the original Broadway production unless a revival is named. Rank is the place today and Peak the highest place a show reached; an asterisk in the article marks a show first tied with an older one. Six and & Juliet are still running with closing dates set for January 3, 2027. The counts by type are made here from the rows.' % READ,
        [{'id': 'tr-broadway', 'heading': 'Broadway shows with 1,000 or more performances', 'note': 'Sorted by performances. Search by title; tap a column to sort.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'peak', 'label': 'Peak', 'num': True}, {'k': 'title', 'label': 'Show', 'link': 'wp'}, {'k': 'type', 'label': 'Type'}, {'k': 'perf', 'label': 'Performances', 'num': True, 'best': 'max'}, {'k': 'open', 'label': 'Opened', 'sortk': 'ok'}, {'k': 'close', 'label': 'Closed', 'sortk': 'ck'}, {'k': 'live', 'label': 'Running'}, {'k': 'awards', 'label': 'Awards'}], 'rows': B},
         {'id': 'tr-broadway-record', 'heading': 'Holders of the longest-run record', 'note': 'As the article lists them, latest first: each show took the lead on the date shown.', 'sort': None,
          'cols': [{'k': 'lead', 'label': 'Took the lead'}, {'k': 'title', 'label': 'Show', 'link': 'wp'}, {'k': 'type', 'label': 'Type'}, {'k': 'open', 'label': 'Opened'}, {'k': 'close', 'label': 'Closed'}, {'k': 'perf', 'label': 'Performances', 'sortk': 'pk'}], 'rows': L}],
        [('musicals.html', 'Musicals'), ('awards-tonys-2025-2026.html', 'Tony Awards 2025\u201326')], [WP('List of the longest-running Broadway shows')]))
