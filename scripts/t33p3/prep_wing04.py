"""T33-P3 Wing 04 (Discovery, Computing & Innovation) rooms from English Wikipedia articles read through Firecrawl on
22 December 2026 and saved as HTML in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are
never typed in by hand. Tables are read with htmltable.py, which expands merged cells."""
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
def T(t):
    t = re.sub(r'\s+', ' ', re.sub(r'\s*\[ ?[a-z]{2,3} ?\]', '', t or '')).replace(', (', ' (').strip(' ,')
    t = re.sub(r'\^(\d)', lambda m: '\u00b2' if m.group(1) == '2' else '^' + m.group(1), t)
    return '' if t == '?' else t
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None
def num(t):
    x = re.search(r'\d[\d,]*(?:\.\d+)?', t or ''); return float(x.group().replace(',', '')) if x else None
def headed(h):
    heads = [(m.start(), T(re.sub(r'<[^>]+>', '', m.group(1)))) for m in re.finditer(r'<h[234][^>]*>(.*?)</h[234]>', h, re.S)]
    starts = [m.start() for m in re.finditer(r'<table', h)]
    return [([x for x in heads if x[0] < p] or [(0, '')])[-1][1] for p in starts], HT.tables(h)
def big(n):
    for v, w in ((1e12, 'trillion'), (1e9, 'billion'), (1e6, 'million')):
        if n >= v: return ('%.1f' % (n / v)).rstrip('0').rstrip('.') + ' ' + w
    return '{:,}'.format(int(n))

# ---- Transistor count (revision of 2 Dec 2026)
h = raw('wp-transistor-count')
if h:
    heads, tabs = headed(h)
    cpu = gpu = None
    for hd, t in zip(heads, tabs):
        if hd == 'Microprocessors' and t[0][0][1] == 'Processor': cpu = t
        if hd == 'GPUs' and t[0][0][1] == 'Processor': gpu = t
    def rows_of(t, fab):
        out = []
        for r in t[1:]:
            c = [T(x[1]) for x in r]
            if len(c) < 7 or c[0] == 'Processor': continue
            row = {'name': c[0], 'wp': link(r[0][0]), 'tr': c[1], 'tk': num(c[1]), 'year': c[2], 'yk': num(c[2]), 'by': c[3]}
            if fab: row.update({'fab': c[4], 'proc': c[5], 'area': c[6], 'dens': c[7]})
            else: row.update({'proc': c[4], 'area': c[5], 'dens': c[6]})
            out.append(row)
        return out
    C, G = rows_of(cpu, False), rows_of(gpu, True)
    cmax = max((x for x in C if x['tk']), key=lambda x: x['tk']); gmax = max((x for x in G if x['tk']), key=lambda x: x['tk'])
    i4004 = next(x for x in C if x['name'].startswith('Intel 4004'))
    print('  cpu', len(C), cmax['name'], cmax['tr'], cmax['year'], 'gpu', len(G), gmax['name'], gmax['tr'], gmax['year'], i4004['tr'])
    assert 'multi-chip module' in cmax['name'] and C[0]['name'].startswith('MP944') and i4004['tr'] == '2,250' and i4004['year'] == '1971'
    room(spec('tech-transistors', 'Transistor Counts', 'How many transistors are on a chip: %d microprocessors and %d graphics processors from the English Wikipedia article on transistor count, with the year, the designer, the manufacturing process and the area of each chip.' % (len(C), len(G)),
        'The Intel 4004 of 1971, the first single-chip microprocessor, held 2,250 transistors. The largest count among the %d microprocessors in the English Wikipedia table is %s, for the %s, a multi-chip module of %s. The article says the rise in transistor counts has generally followed Moore\u2019s law, which observes that the count doubles approximately every two years.' % (len(C), cmax['tr'], cmax['name'].split(' (')[0], cmax['year']),
        'Every row comes from the microprocessor and GPU tables in the English Wikipedia article Transistor count (revision of 2 December 2026), read on %s. A blank cell is one the article marks with a question mark. Process is the manufacturing node; density is transistors per square millimetre. The article notes that most transistors in a modern microprocessor sit in its cache memory, and that a higher count follows a larger die rather than a more advanced process.' % READ,
        [{'id': 'tr-cpu', 'heading': 'Microprocessors', 'note': 'In the article\u2019s order, oldest first. Tap Transistors to rank them by count.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Processor', 'link': 'wp'}, {'k': 'tr', 'label': 'Transistors', 'sortk': 'tk'}, {'k': 'year', 'label': 'Year', 'sortk': 'yk'}, {'k': 'by', 'label': 'Designer'}, {'k': 'proc', 'label': 'Process'}, {'k': 'area', 'label': 'Area'}, {'k': 'dens', 'label': 'Density (per mm\u00b2)'}], 'rows': C},
         {'id': 'tr-gpu', 'heading': 'Graphics processors', 'note': 'In the article\u2019s order, oldest first.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Processor', 'link': 'wp'}, {'k': 'tr', 'label': 'Transistors', 'sortk': 'tk'}, {'k': 'year', 'label': 'Year', 'sortk': 'yk'}, {'k': 'by', 'label': 'Designer'}, {'k': 'fab', 'label': 'Made by'}, {'k': 'proc', 'label': 'Process'}, {'k': 'area', 'label': 'Area'}, {'k': 'dens', 'label': 'Density (per mm\u00b2)'}], 'rows': G}],
        [('innovation.html', 'Innovation'), ('tech-game-consoles.html', 'Best-Selling Game Consoles')], [WP('Transistor count')]))

# ---- Best-selling game consoles (revision of 23 Nov 2026)
h = raw('wp-list-of-best-selling-game-consoles')
if h:
    t = HT.tables(h)[0]
    rows = []
    for r in t[1:]:
        c = [T(x[1]) for x in r]
        live = c[0].endswith('#')
        rows.append({'name': c[0].rstrip('# ').strip(), 'wp': link(r[0][0]), 'type': c[1], 'co': c[2], 'year': c[3], 'yk': num(c[3]), 'units': c[4], 'uk': num(c[4]), 'now': 'On sale' if live else ''})
    co = Counter(x['co'] for x in rows); live = [x['name'] for x in rows if x['now']]
    print('  consoles', len(rows), rows[0]['name'], rows[0]['units'], co.most_common(4), len(live))
    assert rows[0]['name'] == 'PlayStation 2' and rows[1]['name'] == 'Nintendo Switch' and rows[1]['now']
    (c1, n1), (c2, n2) = co.most_common(2)
    room(spec('tech-game-consoles', 'Best-Selling Game Consoles', 'The %d video game consoles that have sold at least a million units, from the English Wikipedia list of best-selling game consoles, with the maker, the year each first came out and the units sold.' % len(rows),
        'The PlayStation 2, released by Sony in 2000, heads the English Wikipedia list of best-selling consoles with %s units. The Nintendo Switch is second with %s, the best-selling console still on the market. %s has %d of the %d consoles on the list and %s %d.' % (rows[0]['units'], rows[1]['units'], c1, n1, len(rows), c2, n2),
        'Every row comes from the table in the English Wikipedia article List of best-selling game consoles (revision of 23 November 2026), read on %s. The list counts consoles that have sold at least 1 million units, to consumers or into shops; each console includes every version of it unless the article notes otherwise, and the year is when its first version came out. \u201cOn sale\u201d marks the %d consoles the article shows as still on the market, so their totals are still rising. A figure that starts with \u201c>\u201d is one the article says ended higher than reported.' % (READ, len(live)),
        [{'id': 'tr-consoles', 'heading': 'Consoles by units sold', 'note': 'Most sold first. Type a maker such as Sega, or Handheld, in the filter box.', 'sort': 'units', 'dir': None,
          'cols': [{'k': 'name', 'label': 'Console', 'link': 'wp'}, {'k': 'type', 'label': 'Type'}, {'k': 'co', 'label': 'Company'}, {'k': 'year', 'label': 'Released', 'sortk': 'yk'}, {'k': 'units', 'label': 'Units sold', 'sortk': 'uk'}, {'k': 'now', 'label': 'Still sold'}], 'rows': rows}],
        [('tech-video-games.html', 'Best-Selling Video Games'), ('arcade-classics.html', 'Arcade Classics')], [WP('List of best-selling game consoles')]))

# ---- Best-selling video games (revision of 19 Dec 2026)
h = raw('wp-list-of-best-selling-video-games')
if h:
    t = HT.tables(h)[0]
    rows = []
    for r in t[1:]:
        c = [T(x[1]) for x in r]
        rows.append({'rank': c[0], 'rk': num(c[0]), 'name': c[1], 'wp': link(r[1][0]), 'sales': num(c[2]), 'series': '' if c[3] == 'None' else c[3], 'plat': c[4], 'year': c[5], 'dev': c[6], 'pub': c[7]})
    pub = Counter(p.strip() for x in rows for p in x['pub'].split(' / '))
    yrs = [int(x['year']) for x in rows]
    print('  games', len(rows), rows[0]['name'], rows[0]['sales'], rows[1]['name'], rows[1]['sales'], pub.most_common(4), min(yrs), max(yrs))
    assert rows[0]['name'] == 'Tetris' and rows[0]['sales'] == 520 and rows[1]['name'] == 'Minecraft' and rows[1]['sales'] == 425
    (p1, n1), = pub.most_common(1)
    room(spec('tech-video-games', 'Best-Selling Video Games', 'The %d best-selling video games in the English Wikipedia list, with the sales reported for each, its series, platforms, release year, developer and publisher.' % len(rows),
        'Sources disagree over the best-selling video game, the English Wikipedia list explains: Tetris, the 1988 puzzle game created by Alexey Pajitnov, had sold 520 million copies by 2022 if all its versions are added together, while Minecraft, the 2011 sandbox game created by Markus Persson, has sold over 425 million as of 2026. The list ranks both first. %s published or co-published %d of the %d games.' % (p1, n1, len(rows)),
        'Every row comes from the table in the English Wikipedia article List of best-selling video games (revision of 19 December 2026), read on %s. Sales are in millions of copies. The article says its ranks are for numbering only, because no source tracks the whole industry\u2019s sales, and that games with equal figures share a rank. Re-releases and remasters count with the original game; remakes and expansion packs count separately. Snake, which came preinstalled on Nokia phones, is left out.' % READ,
        [{'id': 'tr-games', 'heading': 'The best-selling games', 'note': 'Most sold first. Type a series, a platform or a publisher in the filter box.', 'sort': 'sales', 'dir': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'sortk': 'rk'}, {'k': 'name', 'label': 'Game', 'link': 'wp'}, {'k': 'sales', 'label': 'Sales (millions)', 'num': True, 'best': 'max', 'dec': 2}, {'k': 'series', 'label': 'Series'}, {'k': 'plat', 'label': 'Platforms'}, {'k': 'year', 'label': 'Released'}, {'k': 'dev', 'label': 'Developer'}, {'k': 'pub', 'label': 'Publisher'}], 'rows': rows}],
        [('tech-game-consoles.html', 'Best-Selling Game Consoles'), ('arcade-classics.html', 'Arcade Classics')], [WP('List of best-selling video games')]))
