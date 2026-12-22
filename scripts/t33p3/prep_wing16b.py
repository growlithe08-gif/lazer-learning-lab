"""T33-P3 Wing 16 (Conquerors, Empires & Military History) rooms, second set (prep_wing16.py holds the first), from English Wikipedia articles read through Firecrawl
on 22 December 2026 and saved as HTML in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are
never typed in by hand. Casualty figures stay as the article writes them; a numeric key (the first figure) sorts them."""
import os, re, json, sys
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import htmltable as HT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def raw(n):
    p = os.path.join(RAW, n + '.html'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 16, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').replace(' –', '–').replace(' -', '–').strip(' ,')
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None
def num(t):
    x = re.search(r'\d[\d,]*(?:\.\d+)?', t or ''); return float(x.group().replace(',', '')) if x else None
def year_key(y):
    m = re.search(r'(\d+)\s*(BC|BCE)?', y or '')
    if not m: return None
    v = int(m.group(1)); return -v if m.group(2) else v

# ---- Battles by casualties (revision of 10 Dec 2026)
h = raw('wp-list-of-battles-by-casualties')
if h:
    want = {'Siege': ('tr-sieges', 'Sieges and urban combat'), 'Operation': ('tr-operations', 'Major operations'), 'Battle': ('tr-formation', 'Classical formation battles'),
            'Action': ('tr-raids', 'Raids and sacks'), 'Battle or Action': ('tr-naval', 'Naval battles')}
    tables = []; tops = {}
    for t in HT.tables(h):
        if not t or not t[0] or t[0][0][1] not in want or tables and any(x['id'] == want[t[0][0][1]][0] for x in tables): continue
        tid, head = want[t[0][0][1]]; two = len(t[0]) == 5
        rows = []
        for r in t[1:]:
            if len(r) < 4 or r[0][1] in want: continue
            c = [T(x[1]) for x in r]
            row = {'name': c[0], 'wp': link(r[0][0]), 'year': c[1], 'yk': year_key(c[1]), 'war': c[2], 'cas': c[3], 'ck': num(c[3])}
            if two: row['low'] = c[4] if len(c) > 4 else ''
            rows.append(row)
        label = {'tr-sieges': 'Siege or battle', 'tr-operations': 'Operation', 'tr-formation': 'Battle', 'tr-raids': 'Raid or sack', 'tr-naval': 'Battle or action'}[tid]
        cols = [{'k': 'name', 'label': label, 'link': 'wp'}, {'k': 'year', 'label': 'Year', 'sortk': 'yk'}, {'k': 'war', 'label': 'Conflict'},
                {'k': 'cas', 'label': 'Casualties (high estimate)' if two else 'Casualties', 'sortk': 'ck'}]
        if two: cols.append({'k': 'low', 'label': 'Low estimate'})
        tables.append({'id': tid, 'heading': head, 'note': 'In the article\u2019s order, by year. Tap Casualties to rank by the first figure given.', 'sort': None, 'cols': cols, 'rows': rows})
        tops[tid] = max((x for x in rows if x['ck']), key=lambda x: x['ck'])
    n = sum(len(x['rows']) for x in tables)
    print('  battles', [(x['id'], len(x['rows'])) for x in tables], {k: (v['name'], v['cas']) for k, v in tops.items()})
    assert tops['tr-operations']['name'] == 'Operation Barbarossa' and tops['tr-sieges']['name'] == 'Battle of Stalingrad' and len(tables) == 5
    op, sg = tops['tr-operations'], tops['tr-sieges']
    room(spec('war-battles-casualties', 'Battles by Casualties', 'The %d battles, sieges, operations, raids and naval actions in the English Wikipedia list of battles by casualties, with the year, the conflict and the casualty estimates.' % n,
        'Operation Barbarossa, in %s, carries the highest casualty figure in the English Wikipedia list of battles by casualties: %s. Among sieges and urban combat, the Battle of Stalingrad has %s. The article warns that large battle casualty counts are usually impossible to calculate precisely, and that many of its figures are estimates.' % (op['year'], op['cas'].replace('–', ' to '), sg['cas']),
        'Every row comes from the five tables in the English Wikipedia article List of battles by casualties (revision of 10 December 2026), read on %s. Casualty figures are written as the article writes them, with its own notes. The article says figures include killed, wounded, missing and sick where known, but may count only the dead; it gives a range where it can, and it leaves out bombing campaigns and massacres that are not usually classed as battles. The Casualties column sorts by the first figure in each cell.' % READ,
        tables, [('war-death-toll.html', 'Wars by Death Toll'), ('conquerors.html', 'Conquerors')], [WP('List of battles by casualties')]))

# ---- Military expenditures (revision of 26 Oct 2026): the two SIPRI tables, 2025 figures
h = raw('wp-list-of-countries-with-highest-military-expenditures')
if h:
    tabs = HT.tables(h); tot, gdp = tabs[0], tabs[2]
    assert tot[1][0][1] == 'Rank' and gdp[1][3][1].startswith('Military spending 2025')
    A = [{'rank': T(r[0][1]), 'rk': num(r[0][1]), 'name': T(r[1][1]), 'wp': link(r[1][0]), 'usd': num(r[2][1]), 'gdp': num(r[3][1]), 'share': num(r[4][1])} for r in tot[2:] if len(r) == 5]
    G = [{'rank': T(r[0][1]), 'rk': num(r[0][1]), 'name': T(r[1][1]), 'wp': link(r[1][0]), 'gdp': num(r[2][1]), 'usd': num(r[3][1])} for r in gdp[2:] if len(r) == 4]
    s40 = round(sum(x['usd'] for x in A), 1)
    print('  military', len(A), len(G), A[0], G[0], s40)
    assert len(A) == 40 and A[0]['name'] == 'United States' and A[0]['usd'] == 954.0 and G[0]['name'] == 'Ukraine' and G[0]['gdp'] == 39.56
    us, cn, ru = A[0], A[1], A[2]
    room(spec('war-military-spending', 'Military Spending', 'The 40 countries that spent the most on their armed forces in 2025, and the 30 that spent the largest share of their economy, from the SIPRI tables in the English Wikipedia list of countries with highest military expenditures.',
        'The United States spent US$%.1f billion on its military in 2025, %.1f%% of the world\u2019s military spending, according to the Stockholm International Peace Research Institute (SIPRI). China spent US$%.1f billion and Russia US$%.1f billion. Measured against the size of its economy, Ukraine spent the most: %.2f%% of its GDP, US$%.1f billion. Added together, the 40 biggest spenders come to US$%s billion.' % (us['usd'], us['share'], cn['usd'], ru['usd'], G[0]['gdp'], G[0]['usd'], format(s40, ',.1f')),
        'Every row comes from the two SIPRI tables in the English Wikipedia article List of countries with highest military expenditures (revision of 26 October 2026), read on %s: \u201c40 militaries with the largest spending worldwide in 2025\u201d and the SIPRI list of spending as a share of GDP for 2025. Spending is in billions of US dollars at current market exchange rates. The article also carries a second set of figures from the International Institute for Strategic Studies, which are not shown here. The total of the 40 is added up from the table.' % READ,
        [{'id': 'tr-mil-total', 'heading': 'The 40 biggest military spenders, 2025', 'note': 'Ranked by spending. Tap % of GDP to rank by share of the economy.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'sortk': 'rk'}, {'k': 'name', 'label': 'Country', 'link': 'wp'}, {'k': 'usd', 'label': 'Spending (US$ billion)', 'num': True, 'best': 'max', 'dec': 1},
                   {'k': 'gdp', 'label': '% of GDP', 'num': True, 'dec': 1}, {'k': 'share', 'label': '% of world spending', 'num': True, 'dec': 1}], 'rows': A},
         {'id': 'tr-mil-gdp', 'heading': 'The largest shares of GDP, 2025', 'note': 'Ranked by share of GDP.', 'sort': None,
          'cols': [{'k': 'rank', 'label': 'Rank', 'sortk': 'rk'}, {'k': 'name', 'label': 'Country', 'link': 'wp'}, {'k': 'gdp', 'label': '% of GDP', 'num': True, 'best': 'max', 'dec': 2}, {'k': 'usd', 'label': 'Spending (US$ billion)', 'num': True, 'dec': 1}], 'rows': G}],
        [('war-armed-forces.html', 'Armed Forces of the World'), ('war-battles-casualties.html', 'Battles by Casualties')], [WP('List of countries with highest military expenditures')]))
