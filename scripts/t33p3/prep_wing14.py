"""T33-P3 Wing 14 (Visual Arts & World Museum of Antiquities) rooms from English Wikipedia list tables read through Firecrawl
on 22 December 2026 and saved as markdown in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are
never typed in by hand."""
import os, re, json, sys
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import mdtable as MT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def md(n):
    p = os.path.join(RAW, n + '.md'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def tidy(s):
    s = re.sub(r'\s*,\s*,\s*', ', ', s); s = re.sub(r',\s*\(', ' (', s); s = re.sub(r'\s+,', ',', s)
    return re.sub(r'\s+', ' ', s.replace('\u2019', "'")).strip(' ,.')
def first(c):
    L = MT.links(c); return L[0][1] if L else None
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 14, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))

# ---- Paintings: "List of most expensive paintings" (revision of 16 Dec 2026)
m = md('wp-most-expensive-paintings')
if m:
    R = [r for r in MT.rows(MT.section(m, '## List of highest prices paid', '## Progression')) if len(r) == 11][1:]
    rows = []
    for r in R:
        a = MT.text(r[0]); paid = tidy(MT.text(r[1]))
        house = tidy(MT.text(r[10])).replace('via, ', 'via ').replace('Philips,', 'Phillips,')
        rows.append({'adj': MT.num(a), 'mark': 'About' if a.startswith('~') else ('At least' if a.rstrip().endswith('+') else ''),
                     'paid': paid, 'name': tidy(MT.text(r[2])), 'wp': first(r[2]), 'artist': tidy(MT.text(r[4])), 'year': MT.text(r[5]), 'ys': (lambda y: int(y.group(1)) if y else None)(re.search(r'(\d{4})', MT.text(r[5]))),
                     'date': MT.text(r[6]), 'seller': tidy(MT.text(r[8])), 'buyer': tidy(MT.text(r[9])), 'house': house})
    assert max(rows, key=lambda x: x['adj'])['name'] == 'Salvator Mundi'  # the list has two adjacent pairs out of order; the table sorts by value
    from collections import Counter
    top = Counter(x['artist'] for x in rows).most_common(1)[0]
    room(spec('art-paintings-prices', 'Record Prices for Paintings', 'The %d highest prices ever paid for paintings, adjusted for inflation, with artist, date of sale, seller, buyer and auction house.' % len(rows),
        'The highest price ever paid for a painting is $450.3 million, for Salvator Mundi, attributed to Leonardo da Vinci, at Christie\u2019s in New York on 15 November 2017. This room lists the %d highest prices for paintings, ranked by their value in 2025 dollars. %s has the most paintings on the list, with %d.' % (len(rows), top[0], top[1]),
        'Prices come from the English Wikipedia list of most expensive paintings (revision of 16 December 2026), read on %s. The list ranks each painting by its price adjusted for consumer-price inflation to 2025 US dollars; the price paid is shown as the list gives it, in the currency of the sale where it was not dollars. A painting appears once, at its highest price. Private sales are often reported only roughly: "About" marks a figure the list gives as approximate, and "At least" a figure it gives as a minimum. Where the list names no seller or buyer, the cell is empty.' % READ,
        [{'id': 'tr-paint', 'heading': 'The highest prices paid', 'note': 'Ranked by price in 2025 dollars. Type an artist or an auction house in the filter box.', 'sort': 'adj',
          'cols': [{'k': 'name', 'label': 'Painting', 'link': 'wp'}, {'k': 'artist', 'label': 'Artist'}, {'k': 'year', 'label': 'Painted', 'sortk': 'ys'},
                   {'k': 'adj', 'label': 'In 2025 dollars (million)', 'num': True, 'best': 'max', 'dec': 1}, {'k': 'mark', 'label': 'Note'},
                   {'k': 'paid', 'label': 'Price paid (million)'}, {'k': 'date', 'label': 'Sold'}, {'k': 'house', 'label': 'Sold through'},
                   {'k': 'seller', 'label': 'Seller'}, {'k': 'buyer', 'label': 'Buyer'}], 'rows': rows}],
        [('gallery.html', 'World Museum'), ('art-museums-visited.html', 'The Most-Visited Art Museums')], [WP('List of most expensive paintings')]))

# ---- Most-visited art museums: "List of most-visited art museums" (revision of 14 Nov 2026), The Art Newspaper survey of 2025
m = md('wp-most-visited-art-museums')
if m:
    R = [r for r in MT.rows(m) if len(r) in (4, 5) and MT.text(r[0]).strip('()').isdigit()]  # one row (teamLab Borderless) has no image cell
    rows = []
    for r in R:
        cc = MT.text(r[2]).split(',', 1)
        rows.append({'rank': int(MT.text(r[0]).strip('()')), 'name': tidy(MT.text(r[1])), 'wp': first(r[1]), 'country': cc[0].strip(),
                     'city': cc[1].strip() if len(cc) > 1 else '', 'vis': int(MT.num(r[3]))})
    assert len(rows) == 100 and rows[0]['name'] == 'Louvre'
    from collections import Counter
    c1 = Counter(x['country'] for x in rows).most_common(1)[0]
    room(spec('art-museums-visited', 'The Most-Visited Art Museums', 'The 100 art museums with the most visitors in 2025, from The Art Newspaper\u2019s annual survey, with country, city and visitor count.',
        'The Louvre in Paris welcomed %s visitors in 2025, more than any other art museum. This room lists the 100 busiest art museums of 2025. %s has the most museums on the list, with %d.' % (f"{rows[0]['vis']:,}", c1[0], c1[1]),
        'Figures come from the English Wikipedia list of most-visited art museums (revision of 14 November 2026), read on %s, which takes them from The Art Newspaper\u2019s survey of 2025, published in March 2026. The survey lists only museums that sent figures meeting its rules: the Uffizi in Florence, for one, reported 5.3 million visitors across its three sites but could not give a figure for each site, and museums in mainland China publish their numbers after the survey appears.' % READ,
        [{'id': 'tr-visits', 'heading': 'Visitors in 2025', 'note': 'Ranked by visitors. Type a country or a city in the filter box.', 'sort': 'vis',
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Museum', 'link': 'wp'}, {'k': 'city', 'label': 'City'},
                   {'k': 'country', 'label': 'Country'}, {'k': 'vis', 'label': 'Visitors', 'num': True, 'best': 'max'}], 'rows': rows}],
        [('art-museums-largest.html', 'The Largest Art Museums'), ('gallery.html', 'World Museum')], [WP('List of most-visited art museums')]))

# ---- Largest art museums: "List of largest art museums" (revision of 4 Dec 2026)
m = md('wp-largest-art-museums')
if m:
    rows, rank = [], None
    for r in MT.rows(MT.section(m, '## List', '## Future')):
        if MT.text(r[0]) == 'Rank': continue
        if len(r) == 7: rank = int(MT.text(r[0])); r = r[1:]
        rows.append({'rank': rank, 'name': tidy(MT.text(r[1])), 'wp': first(r[1]), 'city': MT.text(r[2]), 'country': MT.text(r[3]),
                     'area': int(MT.num(r[4])), 'est': MT.text(r[5])})
    yrs = [int(x['est'][:4]) for x in rows if re.match(r'^\d{4}$', x['est'])]
    for x in rows: x['est'] = int(x['est']) if re.match(r'^\d{4}$', x['est']) else x['est']
    room(spec('art-museums-largest', 'The Largest Art Museums', 'The %d art museums with more than 8,000 square metres of gallery space, with city, country, gallery space and year founded.' % len(rows),
        'The Louvre has the most gallery space of any art museum, %s square metres, followed by the State Hermitage Museum in Saint Petersburg. This room lists all %d art museums with more than 8,000 square metres of gallery space where reliable sources publish a figure.' % (f"{rows[0]['area']:,}", len(rows)),
        'Figures come from the English Wikipedia list of largest art museums (revision of 4 December 2026), read on %s. It counts gallery space only, not the whole building, and includes a museum only where a reliable source publishes the figure, so some large museums are missing. Museums with equal space share a rank.' % READ,
        [{'id': 'tr-largest', 'heading': 'Gallery space', 'note': 'Ranked by gallery space in square metres. Tap a heading to sort by the year a museum was founded.', 'sort': 'area',
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Museum', 'link': 'wp'}, {'k': 'city', 'label': 'City'}, {'k': 'country', 'label': 'Country'},
                   {'k': 'area', 'label': 'Gallery space (m\u00b2)', 'num': True, 'best': 'max'}, {'k': 'est', 'label': 'Founded', 'plain': True, 'num': True, 'best': 'min'}], 'rows': rows}],
        [('art-museums-visited.html', 'The Most-Visited Art Museums'), ('gallery.html', 'World Museum')], [WP('List of largest art museums')]))

# ---- Tallest statues: "List of tallest statues", section Existing (revision of 19 Dec 2026)
m = md('wp-tallest-statues')
if m:
    R = [r for r in MT.rows(MT.section(m, '## Existing', '## By category')) if len(r) == 10 and MT.text(r[1]) != 'Statue']
    rows = []
    for r in R:
        rows.append({'name': tidy(MT.text(r[1])), 'wp': first(r[1]), 'who': tidy(MT.text(r[2])), 'where': tidy(MT.text(r[3])), 'country': tidy(MT.text(r[4])),
                     'year': MT.text(r[5]), 'h': MT.num(r[6]), 'hb': MT.num(r[7]), 'note': tidy(MT.text(r[8]))})
    for x in rows:
        for k in ('h', 'hb'):
            if x[k] is not None and x[k] == int(x[k]): x[k] = int(x[k])
        y = re.match(r'^c?\.?\s*(\d{3,4})', x['year']); x['ys'] = int(y.group(1)) if y else None
    assert rows[0]['name'] == 'Statue of Unity'
    from collections import Counter
    c1 = Counter(x['country'] for x in rows).most_common(1)[0]
    room(spec('art-statues-tallest', 'The Tallest Statues', 'The %d tallest statues standing today, with what each depicts, where it stands, when it was finished and its height with and without its base.' % len(rows),
        'The Statue of Unity in India, finished in 2018, stands %s metres tall and %s metres with its base. This room lists the %d tallest statues standing today; %s has the most, with %d.' % (rows[0]['h'], rows[0]['hb'], len(rows), c1[0], c1[1]),
        'Figures come from the section on existing statues in the English Wikipedia list of tallest statues (revision of 19 December 2026), read on %s. The list ranks statues by the height of the figure itself, without its pedestal or base; the second height includes the base. Statues destroyed or still being built are not included.' % READ,
        [{'id': 'tr-statues', 'heading': 'Statues standing today', 'note': 'Ranked by the height of the statue. Tap a heading to sort by the height with its base.', 'sort': 'h',
          'cols': [{'k': 'name', 'label': 'Statue', 'link': 'wp'}, {'k': 'who', 'label': 'Depicts'}, {'k': 'where', 'label': 'Where'}, {'k': 'country', 'label': 'Country'},
                   {'k': 'year', 'label': 'Finished', 'sortk': 'ys'}, {'k': 'h', 'label': 'Statue (m)', 'num': True, 'best': 'max', 'dec': 1},
                   {'k': 'hb', 'label': 'With base (m)', 'num': True, 'best': 'max', 'dec': 1}, {'k': 'note', 'label': 'Notes'}], 'rows': rows}],
        [('gallery.html', 'World Museum'), ('art-museums-largest.html', 'The Largest Art Museums')], [WP('List of tallest statues')]))

def ys(t):
    y = re.search(r'(\d{3,4})', t or ''); return int(y.group(1)) if y else None

# ---- Sculptures: "List of most expensive sculptures", section List of highest prices paid
m = md('wp-most-expensive-sculptures')
if m:
    R = [r for r in MT.rows(MT.section(m, '## List of highest prices paid', '## See also')) if len(r) == 11][1:]
    rows = [{'paid': MT.num(r[1]), 'adj': MT.num(r[0]), 'name': tidy(MT.text(r[2])), 'wp': first(r[2]), 'artist': tidy(MT.text(r[4])), 'year': MT.text(r[5]), 'ys': ys(MT.text(r[5])),
             'date': MT.text(r[6]), 'seller': tidy(MT.text(r[7])), 'buyer': tidy(MT.text(r[8])).replace('Private, collection', 'Private collection'), 'house': tidy(MT.text(r[9]))} for r in R]
    from collections import Counter
    top = Counter(x['artist'] for x in rows).most_common(1)[0]
    room(spec('art-sculpture-prices', 'Record Prices for Sculptures', 'The %d highest prices paid for sculptures, with artist, year made, date of sale, seller, buyer and auction house.' % len(rows),
        'Top of the list of the highest prices paid for sculptures is L\u2019Homme au doigt by Alberto Giacometti, sold for $%s million on 11 May 2015. This room lists the %d highest prices paid for sculptures. %s made %d of them.' % (rows[0]['paid'], len(rows), top[0], top[1]),
        'Prices come from the list of highest prices paid in the English Wikipedia list of most expensive sculptures, read on %s. The list ranks sculptures by the price paid, in millions of US dollars, and also gives each price adjusted for inflation; it does not say to which year it adjusts. Where the list names no seller or buyer, the cell is empty.' % READ,
        [{'id': 'tr-sculpt', 'heading': 'The highest prices paid', 'note': 'Ranked by the price paid. Tap a heading to sort by the adjusted price.', 'sort': 'paid',
          'cols': [{'k': 'name', 'label': 'Sculpture', 'link': 'wp'}, {'k': 'artist', 'label': 'Artist'}, {'k': 'year', 'label': 'Made', 'sortk': 'ys'},
                   {'k': 'paid', 'label': 'Price paid (million US$)', 'num': True, 'best': 'max', 'dec': 1}, {'k': 'adj', 'label': 'Adjusted (million US$)', 'num': True, 'best': 'max', 'dec': 1},
                   {'k': 'date', 'label': 'Sold'}, {'k': 'house', 'label': 'Sold through'}, {'k': 'seller', 'label': 'Seller'}, {'k': 'buyer', 'label': 'Buyer'}], 'rows': rows}],
        [('art-paintings-prices.html', 'Record Prices for Paintings'), ('art-statues-tallest.html', 'The Tallest Statues')], [WP('List of most expensive sculptures')]))

# ---- Photographs: "List of most expensive photographs", section List
m = md('wp-most-expensive-photographs')
if m:
    R = [r for r in MT.rows(MT.section(m, '## List', '## Disputed claim')) if len(r) == 6 and MT.text(r[0]).isdigit()]
    rows = []
    for r in R:
        w = tidy(MT.text(r[2])); y = re.search(r'\((\d{4}[^)]*)\)\s*$', w)
        rows.append({'rank': int(MT.text(r[0])), 'artist': tidy(MT.text(r[1])), 'name': re.sub(r'\s*\(\d{4}[^)]*\)\s*$', '', w), 'wp': first(r[2]),
                     'year': y.group(1) if y else '', 'ys': ys(y.group(1)) if y else None, 'price': int(MT.num(r[3])), 'date': MT.text(r[4]), 'house': tidy(MT.text(r[5]))})
    from collections import Counter
    top = Counter(x['artist'] for x in rows).most_common(1)[0]
    room(spec('art-photo-prices', 'Record Prices for Photographs', 'The %d highest prices paid for photographs, with photographer, year taken, price, date of sale and auction house.' % len(rows),
        'The highest price ever paid for a photograph is $%s, for Le Violon d\u2019Ingres by Man Ray, sold on %s. This room lists the %d highest prices paid for photographs; %d of them are by %s.' % (f"{rows[0]['price']:,}", rows[0]['date'], len(rows), top[1], top[0]),
        'Prices come from the English Wikipedia list of most expensive photographs, read on %s, in US dollars as paid, without adjustment for inflation. The list leaves out one disputed claim: a reported sale of Peter Lik\u2019s Phantom for $6.5 million in December 2014, which has never been proven.' % READ,
        [{'id': 'tr-photo', 'heading': 'The highest prices paid', 'note': 'Ranked by price. Type a photographer in the filter box.', 'sort': 'price',
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Photograph', 'link': 'wp'}, {'k': 'artist', 'label': 'Photographer'},
                   {'k': 'year', 'label': 'Taken', 'sortk': 'ys'}, {'k': 'price', 'label': 'Price (US$)', 'num': True, 'best': 'max'}, {'k': 'date', 'label': 'Sold'},
                   {'k': 'house', 'label': 'Sold through'}], 'rows': rows}],
        [('art-paintings-prices.html', 'Record Prices for Paintings'), ('art-sculpture-prices.html', 'Record Prices for Sculptures')], [WP('List of most expensive photographs')]))

# ---- Stolen paintings: "List of stolen paintings" (revision of 15 Dec 2026), four sections
m = md('wp-stolen-paintings')
if m:
    def sec(a, b):
        return [r for r in MT.rows(MT.section(m, a, b)) if len(r) >= 6 and MT.text(r[1]) and MT.text(r[1]) != 'Title, Artist']
    def base(r):
        n = tidy(MT.text(r[1]).replace('\u201c', '').replace('\u201d', '')); t = re.split(r',? by ', n)[0]
        u = [l for x, l in MT.links(r[1]) if l and x.strip() and x.strip(' ,\u201c\u201d') in t]  # link the painting, not its painter
        return {'name': n, 'wp': u[0] if u else None}
    un = [dict(base(r), when=MT.text(r[2]), where=tidy(MT.text(r[3])), value=tidy(MT.text(r[5])), reward=tidy(MT.text(r[6]))) for r in sec('## Unrecovered', '## Rumored')]
    lost = [dict(base(r), when=MT.text(r[2]), where=tidy(MT.text(r[3])), value=tidy(MT.text(r[5]))) for r in sec('## Rumored', '## Plundered')]
    nazi = [dict(base(r), when=MT.text(r[2]), where=tidy(MT.text(r[3])), value=tidy(MT.text(r[5])), status=tidy(MT.text(r[6]))) for r in sec('## Plundered', '## Recovered')]
    rec = []
    for r in sec('## Recovered', '## See also'):
        rec.append(dict(base(r), when=MT.text(r[2]), back=MT.text(r[3]), where=tidy(MT.text(r[4])), value=tidy(MT.text(r[6])) if len(r) == 7 else ''))
    for t in (un, lost, nazi, rec):
        for x in t:
            x['ws'] = ys(x['when'])
            if 'back' in x: x['bs'] = ys(x['back'])
            for k in ('value', 'reward', 'status'):
                if x.get(k, '').startswith(('Further information', 'Main article')): x[k] = ''
    W = {'k': 'when', 'label': 'Taken', 'sortk': 'ws'}; N = {'k': 'name', 'label': 'Painting and painter', 'link': 'wp'}
    room(spec('art-stolen-paintings', 'Stolen Paintings', 'Famous stolen paintings: those still missing, those feared destroyed, those plundered by the Nazis and those found again.',
        'The Mona Lisa was stolen from the Louvre on 21 August 1911 and was not found until 1913. This room lists %d famous painting thefts from the English Wikipedia list of stolen paintings: %d paintings still missing, %d feared destroyed or lost, %d taken by the Nazis and %d found again.' % (len(un) + len(lost) + len(nazi) + len(rec), len(un), len(lost), len(nazi), len(rec)),
        'Every entry comes from the English Wikipedia list of stolen paintings (revision of 15 December 2026), read on %s, in its four sections. Values are given as that list gives them, often as the estimate at the time of the theft. The list\u2019s own descriptions of each theft are not repeated here; follow a painting\u2019s name to read its story. Where the list gives no date, value or reward, the cell is empty.' % READ,
        [{'id': 'tr-missing', 'heading': 'Still missing', 'note': 'Paintings stolen and never recovered.', 'sort': 'when', 'dir': 'asc',
          'cols': [N, W, {'k': 'where', 'label': 'Taken from'}, {'k': 'value', 'label': 'Estimated value'}, {'k': 'reward', 'label': 'Reward'}], 'rows': un},
         {'id': 'tr-lost', 'heading': 'Feared destroyed or lost', 'note': 'Paintings reported destroyed after the theft, or lost without trace.', 'sort': 'when', 'dir': 'asc',
          'cols': [N, W, {'k': 'where', 'label': 'Taken from'}, {'k': 'value', 'label': 'Estimated value'}], 'rows': lost},
         {'id': 'tr-nazi', 'heading': 'Plundered by the Nazis', 'note': 'Paintings seized by the Nazis, with what became of them.', 'sort': 'when', 'dir': 'asc',
          'cols': [N, W, {'k': 'where', 'label': 'Taken from'}, {'k': 'value', 'label': 'Estimated value'}, {'k': 'status', 'label': 'What became of it'}], 'rows': nazi},
         {'id': 'tr-found', 'heading': 'Found again', 'note': 'Stolen paintings that were later recovered.', 'sort': 'when', 'dir': 'asc',
          'cols': [N, W, {'k': 'back', 'label': 'Recovered', 'sortk': 'bs'}, {'k': 'where', 'label': 'Taken from'}, {'k': 'value', 'label': 'Estimated value'}], 'rows': rec}],
        [('art-paintings-prices.html', 'Record Prices for Paintings'), ('gallery.html', 'World Museum')], [WP('List of stolen paintings')]))

# ---- Monoliths: "List of largest monoliths" (revision of 22 Nov 2026)
m = md('wp-largest-monoliths')
if m:
    def mono(a, b, tower=False):
        out = []
        for r in MT.rows(MT.section(m, a, b)):
            if MT.text(r[0]) == 'Weight': continue
            if MT.text(r[0]) in ('Weight', ''): continue
            c = [tidy(MT.text(x)) for x in r] + [''] * (7 - len(r)) if tower else [tidy(MT.text(x)) for x in r]
            if tower: out.append({'w': c[0], 'wn': MT.num(r[0]), 'tower': c[1], 'name': c[2], 'wp': first(r[2]), 'kind': c[3], 'where': c[4], 'by': c[5], 'note': c[6]})
            elif len(r) == 7: out.append({'w': c[0], 'wn': MT.num(r[0]), 'name': c[1], 'wp': first(r[1]), 'kind': c[2], 'where': c[4] + ', ' + c[3], 'by': c[5], 'note': c[6]})
            else: out.append({'w': c[0], 'wn': MT.num(r[0]), 'name': c[1], 'wp': first(r[1]), 'kind': c[2], 'where': c[3], 'by': c[4], 'note': c[5]})
        return out
    situ = mono('## In situ', '## Moved'); moved = mono('## Moved', '## Lifted'); up = mono('### Erected', '### Lifted clear'); hi = mono('### Lifted clear', '## List of efforts', True)
    Wc = {'k': 'w', 'label': 'Weight', 'sortk': 'wn'}; Nc = {'k': 'name', 'label': 'Monolith or site', 'link': 'wp'}
    cols = [Wc, Nc, {'k': 'kind', 'label': 'Type'}, {'k': 'where', 'label': 'Where'}, {'k': 'by', 'label': 'Builder'}, {'k': 'note', 'label': 'Notes'}]
    room(spec('art-monoliths', 'Giant Stones of the Ancient World', 'The heaviest single stones ever quarried, moved, raised upright or lifted onto towers, from Baalbek to the Thunder Stone.',
        'The heaviest stone in the list of largest monoliths, the Forgotten Stone at Baalbek in Lebanon, weighs about %s and was never moved from its quarry. The heaviest moved stone on the list, the Thunder Stone, weighs about %s; it was moved overland for 6 kilometres and became the pedestal of a statue in Saint Petersburg. This room lists %d giant single stones.' % (situ[0]['w'].replace(' t', ' tonnes'), moved[0]['w'].replace(' t', ' tonnes'), len(situ) + len(moved) + len(up) + len(hi)),
        'Every entry comes from the English Wikipedia list of largest monoliths (revision of 22 November 2026), read on %s, in its four lists. Weights are given as that list gives them, in tonnes, and many are estimates worked out from a stone\u2019s size and the density of its rock; a range means the estimates differ.' % READ,
        [{'id': 'tr-situ', 'heading': 'Quarried but never moved', 'note': 'Stones cut at least partly free in the quarry and left there.', 'sort': 'w', 'cols': cols, 'rows': situ},
         {'id': 'tr-moved', 'heading': 'Quarried and moved', 'note': 'The heaviest stones people have moved in one piece.', 'sort': 'w', 'cols': cols, 'rows': moved},
         {'id': 'tr-up', 'heading': 'Raised upright', 'note': 'Columns and obelisks lifted to stand on end.', 'sort': 'w', 'cols': cols, 'rows': up},
         {'id': 'tr-high', 'heading': 'Lifted onto towers', 'note': 'Stones raised to the top of a tall building.', 'sort': 'w',
          'cols': [Wc, Nc, {'k': 'tower', 'label': 'Height of the tower'}, {'k': 'kind', 'label': 'Stone'}, {'k': 'where', 'label': 'Where'}, {'k': 'by', 'label': 'Builder'}, {'k': 'note', 'label': 'Notes'}], 'rows': hi}],
        [('gallery.html', 'World Museum'), ('art-statues-tallest.html', 'The Tallest Statues')], [WP('List of largest monoliths')]))

# ---- Egyptian pyramids: "List of Egyptian pyramids" (revision of 30 Oct 2026), in its chronological order
m = md('wp-egyptian-pyramids')
if m:
    nd = lambda c: '' if MT.text(c) in ('n.d.', 'n.d') else tidy(MT.text(c))
    def fn(t):
        x = re.search(r'\d+(?:\.\d+)?', (t or '').replace(',', '')); return float(x.group()) if x else None
    rows = []
    for i, r in enumerate([r for r in MT.rows(m) if len(r) in (11, 12) and MT.text(r[2]) != 'Pharaoh']):
        b, h, v = nd(r[5]), nd(r[6]), nd(r[7])
        rows.append({'order': i + 1, 'dyn': tidy(MT.text(r[1])), 'king': tidy(MT.text(r[2])), 'name': tidy(MT.text(r[3])), 'wp': first(r[3]), 'site': tidy(MT.text(r[4])),
                     'base': b, 'bs': fn(b), 'h': h, 'hs': fn(h), 'vol': v, 'vs': fn(v), 'ang': nd(r[8]), 'note': nd(r[9])})
    tall = max(rows, key=lambda x: x['hs'] or 0); assert 'Great Pyramid' in tall['name']
    room(spec('art-egypt-pyramids', 'The Pyramids of Egypt', 'Every pyramid of ancient Egypt in the order it was built, from Djoser\u2019s step pyramid to the pyramid of Ahmose I, with pharaoh, dynasty, site and size.',
        'The list of Egypt\u2019s pyramids, in the order they were built, begins with the pyramid of Djoser at Saqqara and ends with the pyramid of Ahmose I at Abydos. The tallest, the Great Pyramid of Giza built for %s, stands %s metres high. This room lists all %d pyramids, with the pharaoh each was made for.' % (tall['king'], tall['h'], len(rows)),
        'Every entry comes from the English Wikipedia list of Egyptian pyramids (revision of 30 October 2026), read on %s, in its chronological order. Sizes are given as that list gives them, in metres and cubic metres; a question mark or a note such as \u201cunfinished\u201d is the list\u2019s own. Where the list has no data for a pyramid, shown there as \u201cn.d.\u201d, the cell is empty.' % READ,
        [{'id': 'tr-pyr', 'heading': 'The pyramids in the order they were built', 'note': 'Tap a heading to sort by height or volume, or type a pharaoh or a site in the filter box.', 'sort': 'order', 'dir': 'asc',
          'cols': [{'k': 'order', 'label': 'Order', 'num': True}, {'k': 'name', 'label': 'Pyramid', 'link': 'wp'}, {'k': 'king', 'label': 'Pharaoh'}, {'k': 'dyn', 'label': 'Dynasty'},
                   {'k': 'site', 'label': 'Site'}, {'k': 'base', 'label': 'Base (m)', 'sortk': 'bs'}, {'k': 'h', 'label': 'Height (m)', 'sortk': 'hs'},
                   {'k': 'vol', 'label': 'Volume (m\u00b3)', 'sortk': 'vs'}, {'k': 'ang', 'label': 'Slope'}, {'k': 'note', 'label': 'Notes'}], 'rows': rows}],
        [('art-monoliths.html', 'Giant Stones of the Ancient World'), ('gallery.html', 'World Museum')], [WP('List of Egyptian pyramids')]))
