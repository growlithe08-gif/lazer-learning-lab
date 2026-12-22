"""T33-P3 Wing 04 (Discovery, Computing & Innovation) rooms, second set (prep_wing04.py holds the first), from English Wikipedia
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
    return {'slug': slug, 'wing': 4, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None

def num(s):
    s = T(s).replace(',', ''); return float(s) if re.fullmatch(r'\d+(\.\d+)?', s) else None

# ---- Best-selling mobile phones (revision of 6 Dec 2026)
h = raw('wp-list-of-best-selling-mobile-phones')
if h:
    t = HT.tables(h)[1]
    assert [x[1] for x in t[0]][:5] == ['Manufacturer', 'Model', 'Form factor', 'Smart \xad phone?', 'Year']
    rows = []
    for r in t[1:]:
        m = re.match(r'\s*([\d.]+)', r[5][1].split('">')[-1])
        rows.append({'maker': T(r[0][1]), 'model': T(r[1][1]), 'wp': link(r[1][0]), 'form': T(r[2][1]), 'smart': T(r[3][1]), 'year': int(T(r[4][1])[:4]), 'm': float(m.group(1))})
    assert len(rows) == 123 and rows[0]['model'] == '1100' and rows[0]['m'] == 250
    mk = Counter(x['maker'] for x in rows); M = [{'maker': k, 'n': v, 'm': round(sum(x['m'] for x in rows if x['maker'] == k), 1)} for k, v in sorted(mk.items(), key=lambda kv: (-kv[1], kv[0]))]
    smart = sum(1 for x in rows if x['smart'] == 'Yes')
    print('  phones', len(rows), M[:4], smart)
    room(spec('tech-best-selling-phones', 'The Best-Selling Mobile Phones', 'The %d best-selling mobile phones, with each one\u2019s maker, shape, year and sales in millions, and a count by maker, from the English Wikipedia list of best-selling mobile phones.' % len(rows),
        'The best-selling mobile phones of all time are two plain Nokia bar phones, the 1100 of 2003 and the 1110 of 2005, each with more than 250 million sold, according to the English Wikipedia article List of best-selling mobile phones. The best-selling touchscreen phones are Apple\u2019s iPhone 6 and 6 Plus of 2014, with 222.4 million between them. The article adds that mobile phones of every kind shipped 28,900,614,000 units between 1992 and 2022. %d of the %d phones in the table are smartphones.' % (smart, len(rows)),
        'Every row comes from the table \u201cTop-selling mobile phones\u201d in the English Wikipedia article List of best-selling mobile phones (revision of 6 December 2026), read on %s. Sales are in millions of units, as the article gives them; the count by maker is made here from the rows. The article marks one source behind its top entries as possible circular reporting, and calls the table a dynamic list that may never be complete.' % READ,
        [{'id': 'tr-phones', 'heading': 'Best-selling mobile phones', 'note': 'Most sold first. Tap a column to sort by it.', 'sort': 'm', 'dir': 'desc',
          'cols': [{'k': 'maker', 'label': 'Maker'}, {'k': 'model', 'label': 'Model', 'link': 'wp'}, {'k': 'form', 'label': 'Shape'}, {'k': 'smart', 'label': 'Smartphone'}, {'k': 'year', 'label': 'Year', 'plain': True, 'num': True}, {'k': 'm', 'label': 'Sold, millions', 'num': True, 'best': 'max', 'dec': 1}], 'rows': rows},
         {'id': 'tr-phones-makers', 'heading': 'By maker', 'note': 'Counted from the table.', 'sort': None,
          'cols': [{'k': 'maker', 'label': 'Maker'}, {'k': 'n', 'label': 'Phones in the list', 'num': True, 'best': 'max'}, {'k': 'm', 'label': 'Their sales added up, millions', 'num': True, 'dec': 1}], 'rows': M}],
        [('tech-game-consoles.html', 'Game Consoles'), ('tech-transistors.html', 'Transistor Counts')], [WP('List of best-selling mobile phones')]))

# ---- Largest technology companies by revenue, Fortune Global 500 2026 (revision of 4 Dec 2026)
h = raw('wp-list-of-largest-technology-companies-by-revenue')
if h:
    t = HT.tables(h)[0]
    assert [x[1] for x in t[0]] == ['Rank', 'Company', 'Revenue ($B) USD', 'Profit ($B) USD', 'Country (origin)', 'Headquarters']
    def usd(s):
        s = T(s); neg = s.startswith('('); v = float(s.strip('()').replace('$', '').replace(',', '')); return -v if neg else v
    rows = [{'rank': int(T(r[0][1])), 'name': T(r[1][1]), 'wp': link(r[1][0]), 'rev': usd(r[2][1]), 'profit': usd(r[3][1]), 'where': T(r[4][1]).replace('US', 'United States') if T(r[4][1]) == 'US' else T(r[4][1]), 'hq': T(r[5][1])} for r in t[1:]]
    assert len(rows) == 29 and rows[0]['name'] == 'Apple' and rows[0]['rev'] == 416.2
    C = Counter(x['where'] for x in rows); K = [{'where': k, 'n': v} for k, v in sorted(C.items(), key=lambda kv: (-kv[1], kv[0]))]
    loss = [x['name'] for x in rows if x['profit'] < 0]; top = max(rows, key=lambda x: x['profit'])
    print('  techco', len(rows), K, loss, top['name'])
    assert loss == ['Sony', 'Intel'] and top['name'] == 'Alphabet'
    room(spec('tech-largest-companies', 'The Largest Technology Companies', 'The %d technology companies with revenues above US$50 billion in the 2026 Fortune Global 500, with revenue, profit, country and headquarters, from the English Wikipedia list.' % len(rows),
        'Apple is the largest technology company by revenue in the 2026 list, with US$416.2 billion, according to the English Wikipedia article List of largest technology companies by revenue, which takes its figures from the Fortune Global 500. Alphabet is second and made the largest profit, US$132.2 billion. %d of the %d companies are American, and two, Sony and Intel, made a loss. The list leaves out Amazon, JD.com and Alibaba, which Fortune counts as retailers.' % (C['United States'], len(rows)),
        'Every row comes from the table \u201c2026 list\u201d in the English Wikipedia article List of largest technology companies by revenue (revision of 4 December 2026), read on %s. Revenue and profit are in billions of US dollars; a negative profit, shown in brackets in the article, is a loss. The count by country is made here from the rows.' % READ,
        [{'id': 'tr-techco', 'heading': 'Technology companies, 2026 list', 'note': 'Ranked by revenue. Tap a column to sort by it.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Company', 'link': 'wp'}, {'k': 'rev', 'label': 'Revenue, US$ bn', 'num': True, 'best': 'max', 'dec': 1}, {'k': 'profit', 'label': 'Profit, US$ bn', 'num': True, 'best': 'max', 'dec': 1}, {'k': 'where', 'label': 'Country'}, {'k': 'hq', 'label': 'Headquarters'}], 'rows': rows},
         {'id': 'tr-techco-country', 'heading': 'By country', 'note': 'Counted from the table.', 'sort': None,
          'cols': [{'k': 'where', 'label': 'Country'}, {'k': 'n', 'label': 'Companies', 'num': True, 'best': 'max'}], 'rows': K}],
        [('tech-best-selling-phones.html', 'Best-Selling Phones'), ('econ-largest-companies.html', 'The Largest Companies')], [WP('List of largest technology companies by revenue')]))

# ---- Timeline of programming languages (revision of 20 Nov 2026)
h = raw('wp-timeline-of-programming-languages')
if h:
    tb = HT.tables(h)
    rows = []
    for t in tb[2:]:
        assert [x[1] for x in t[0]][:2] == ['Year', 'Name']
        for r in t[1:]:
            c = [T(x[1]) for x in r]
            if len(c) < 3 or c[0] == 'Year': continue
            y = re.search(r'\d{4}', c[0])
            rows.append({'year': c[0], 'yk': int(y.group()), 'name': c[1], 'wp': link(r[1][0]), 'dev': c[2], 'pre': c[3] if len(c) > 3 else ''})
    dec = Counter(x['yk'] // 10 * 10 for x in rows)
    D = [{'dec': '%ds' % k, 'dk': k, 'n': dec[k]} for k in sorted(dec)]
    busiest = max(D, key=lambda d: d['n']); last = max(rows, key=lambda x: x['yk'])
    print('  langs', len(rows), D, busiest, last['year'], last['name'])
    LL = {x['name']: x['year'] for x in rows}
    assert busiest['dec'] == '1990s' and LL['Note G'] == '1843' and LL['Plankalk\u00fcl'] == '1943\u201345/46' and LL['Python'] == '1991' and rows[0]['dev'] == 'Joseph Marie Jacquard'
    room(spec('tech-programming-languages', 'A Timeline of Programming Languages', 'Every one of the %d programming languages and their forerunners in the English Wikipedia timeline, from the Jacquard loom of 1790 to %s, with who made each one and the languages it grew from.' % (len(rows), last['year']),
        'The English Wikipedia article Timeline of programming languages starts in 1790 with Joseph Marie Jacquard\u2019s idea for the Jacquard loom and lists %d languages and forerunners in all, up to %s in %s. Ada Lovelace\u2019s Note G is dated 1843, and Konrad Zuse\u2019s Plankalk\u00fcl 1943\u201345/46. The 1990s have the most entries of any decade, %d, among them Python in 1991.' % (len(rows), last['name'], last['year'], busiest['n']),
        'Every row comes from the tables in the English Wikipedia article Timeline of programming languages (revision of 20 November 2026), read on %s. Years, developers and forerunners are written as the article writes them; the count by decade is made here from the first year in each row. The article calls itself a record of notable languages, so the list is not complete.' % READ,
        [{'id': 'tr-langs', 'heading': 'Programming languages by year', 'note': 'In the article\u2019s order. Search for a language by name.', 'sort': None,
          'cols': [{'k': 'year', 'label': 'Year', 'sortk': 'yk'}, {'k': 'name', 'label': 'Language', 'link': 'wp'}, {'k': 'dev', 'label': 'Chief developer or company'}, {'k': 'pre', 'label': 'Grew from'}], 'rows': rows},
         {'id': 'tr-langs-dec', 'heading': 'By decade', 'note': 'Counted from the timeline.', 'sort': None,
          'cols': [{'k': 'dec', 'label': 'Decade', 'sortk': 'dk'}, {'k': 'n', 'label': 'Languages', 'num': True, 'best': 'max'}], 'rows': D}],
        [('tech-transistors.html', 'Transistor Counts'), ('innovation.html', 'Innovation')], [WP('Timeline of programming languages')]))
