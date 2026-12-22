"""T33-P3 Wing 16 (Conquerors) rooms from English Wikipedia list tables read through Firecrawl on 22 December 2026 and
saved as markdown in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are never typed in by hand."""
import os, re, json, sys
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import mdtable as MT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def md(n):
    p = os.path.join(RAW, n + '.md'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def T(c): return re.sub(r'\s+', ' ', MT.text(c).replace('**', '')).strip(' ,')
def first(c):
    L = [l for x, l in MT.links(c) if l]; return L[0] if L else None
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 16, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def num(t):
    x = re.search(r'\d[\d,]*(?:\.\d+)?', t or ''); return float(x.group().replace(',', '')) if x else None
def year(t):  # first year in the cell; BC years count as negative
    t = (t or '').replace('\u2009', ' '); x = re.search(r'(\d{1,4})\s*(BC|BCE)?', t)
    if not x: return None
    bc = x.group(2) or (re.search(r'\bBC', t) and not re.search(r'\bAD', t[:x.start()]))
    return -int(x.group(1)) if bc else int(x.group(1))
def yr(t): return re.sub(r'(\d)(BC|AD)\b', r'\1 \2', t or '')

# ---- Largest empires (revision of 13 Dec 2026)
m = md('wp-list-of-largest-empires')
if m:
    big = []
    for r in MT.rows(MT.section(m, '### Empires at their greatest extent', '### Timeline of largest empires to date')):
        c = [T(x) for x in r]
        if c[0] == 'Empire': continue
        big.append({'name': c[0], 'wp': first(r[0]), 'km': num(c[1]), 'mi': num(c[2]), 'pct': num(c[3]), 'year': yr(c[4]), 'ys': year(c[4])})
    tl, last = [], None
    for r in MT.rows(MT.section(m, '### Timeline of largest empires to date', '### Timeline of largest empires at the t')):
        c = [T(x) for x in r]
        if c[0] == 'Empire': continue
        if len(c) == 3: c = [last[0]] + c; link = last[1]
        else: link = first(r[0])
        last = (c[0], link)
        tl.append({'name': c[0], 'wp': link, 'km': num(c[1]), 'mi': num(c[2]), 'year': yr(c[3]), 'ys': year(c[3])})
    pop = [{'name': T(r[0]), 'wp': first(r[0]), 'pct': num(T(r[1])), 'year': yr(T(r[2])), 'ys': year(T(r[2]))}
           for r in MT.rows(MT.section(m, '## Largest empires by share', '## See also')) if T(r[0]) != 'Empire']
    assert big[0]['name'] == 'British Empire' and big[0]['km'] == 35.5 and big[1]['name'] == 'Mongol Empire' and pop[0]['name'] == 'Qing dynasty'
    room(spec('war-largest-empires', 'The Largest Empires', 'The %d largest empires in history by the land they controlled at their greatest extent, how the record for the largest empire passed from one to the next, and the empires that ruled the biggest share of the world\u2019s people.' % len(big),
        'At its height in 1920 the British Empire controlled 35.5 million km\u00b2, about a quarter of the world\u2019s land, the largest empire in history. Next comes the Mongol Empire, at 24.0 million km\u00b2. This room ranks %d empires by area, follows the record for the largest empire from ancient Egypt to the British Empire, and lists the empires that ruled the biggest share of the world\u2019s people.' % len(big),
        'All three tables come from the English Wikipedia list of largest empires (revision of 13 December 2026), read on %s. An empire\u2019s size there is the dry land it actually controlled, which can differ a great deal from the land it claimed. Where estimates vary, the list ranks an empire by the lowest estimate. Years are given as the list gives them, and a table sorted by year places BC years first.' % READ,
        [{'id': 'tr-emp', 'heading': 'Empires at their greatest extent', 'note': 'Ranked by land area. Type an empire or a year in the filter box.', 'sort': 'km',
          'cols': [{'k': 'name', 'label': 'Empire', 'link': 'wp'}, {'k': 'km', 'label': 'Area (million km\u00b2)', 'num': True, 'best': 'max', 'dec': 2},
                   {'k': 'mi', 'label': 'Area (million sq mi)', 'num': True, 'dec': 2}, {'k': 'pct', 'label': 'Share of world land (%)', 'num': True, 'dec': 2},
                   {'k': 'year', 'label': 'Year', 'sortk': 'ys'}], 'rows': big},
         {'id': 'tr-emp-tl', 'heading': 'The record for the largest empire', 'note': 'Each empire here was larger than any before it.', 'sort': 'year', 'dir': 'asc',
          'cols': [{'k': 'name', 'label': 'Empire', 'link': 'wp'}, {'k': 'km', 'label': 'Area (million km\u00b2)', 'num': True, 'dec': 2},
                   {'k': 'mi', 'label': 'Area (million sq mi)', 'num': True, 'dec': 2}, {'k': 'year', 'label': 'Year', 'sortk': 'ys'}], 'rows': tl},
         {'id': 'tr-emp-pop', 'heading': 'The largest share of the world\u2019s people', 'note': 'The percentage of the world\u2019s population an empire ruled in the year shown.', 'sort': 'pct',
          'cols': [{'k': 'name', 'label': 'Empire', 'link': 'wp'}, {'k': 'pct', 'label': 'Share of world population (%)', 'num': True, 'best': 'max'}, {'k': 'year', 'label': 'Year', 'sortk': 'ys'}], 'rows': pop}],
        [('conquerors.html', 'Conquerors'), ('war-death-toll.html', 'The Deadliest Wars')], [WP('List of largest empires')]))

# ---- Wars by death toll (revision of 19 Dec 2026)
m = md('wp-list-of-wars-by-death-toll')
if m:
    def lohi(t):
        t = (t or '').split('(')[0]; n = [float(x) for x in re.findall(r'\d+(?:\.\d+)?', t.replace(',', ''))]
        if not n: return None, None
        k = 1 if 'million' in t else 1e-6; return n[0] * k, n[-1] * k
    rows = []
    for r in MT.rows(MT.section(m, '## List', '## Charts and graphs')):
        c = [T(x) for x in r]
        if c[0] == 'War': continue
        lo, hi = lohi(c[1])
        rows.append({'name': c[0], 'wp': first(r[0]), 'deaths': c[1], 'lo': lo, 'hi': hi, 'when': c[2], 'ys': year(c[2]), 'who': c[3], 'where': c[4], 'pct': c[5]})
    assert rows[0]['name'] == 'World War II' and rows[0]['deaths'] == '70\u201385 million'
    room(spec('war-death-toll', 'The Deadliest Wars', 'The %d wars in the English Wikipedia list of wars by death toll, with their dates, the sides that fought, where they were fought and how many people died.' % len(rows),
        'World War II, fought from 1939 to 1945, killed an estimated 70 to 85 million people, the highest toll in the list of wars by death toll. This room lists %d wars by their death toll, with the share of the world\u2019s population each one killed where the list gives it.' % len(rows),
        'Every entry comes from the English Wikipedia list of wars by death toll (revision of 19 December 2026), read on %s. Death tolls in war are hard to count, so the list gives most of them as a range, and this room shows them as the list does. The table sorts a range by its lower figure. The list notes that it may never be complete.' % READ,
        [{'id': 'tr-wars', 'heading': 'Wars by death toll', 'note': 'Ranked by the lower estimate of deaths. Type a war, a country or a region in the filter box.', 'sort': 'deaths',
          'cols': [{'k': 'name', 'label': 'War', 'link': 'wp'}, {'k': 'deaths', 'label': 'Deaths', 'sortk': 'lo'}, {'k': 'when', 'label': 'Date', 'sortk': 'ys'},
                   {'k': 'who', 'label': 'Combatants'}, {'k': 'where', 'label': 'Location'}, {'k': 'pct', 'label': 'Share of world population'}], 'rows': rows}],
        [('conquerors.html', 'Conquerors'), ('war-largest-empires.html', 'The Largest Empires')], [WP('List of wars by death toll')]))

# ---- Armed forces (revision of 27 Nov 2026): IISS figures, the edition read from each row's reference
m = md('wp-military-personnel-by-country')
if m:
    refs = {int(x.group(1)): x.group(2) for x in re.finditer(r'\n0*(\d+)\. [^\n]*?\[(IISS \d{4})\]', m)}
    rows = []
    for r in MT.rows(MT.section(m, '## List by the International', '## See also')):
        c = [T(x) for x in r]
        if len(c) != 8 or c[0] == 'Country': continue
        ids = [int(x) for x in re.findall(r'\[\\\[(\d+)\\\]\]', r[7])]  # the footnote number as displayed, which numbers the reference list
        ed = sorted({refs[i] for i in ids if i in refs})
        rows.append({'name': c[0], 'wp': first(r[0]), 'active': num(c[1]), 'reserve': num(c[2]), 'para': num(c[3]), 'total': num(c[4]),
                     'pk': num(c[5]), 'pka': num(c[6]), 'ed': ', '.join(ed).replace('IISS ', '')})
    top = max(rows, key=lambda x: x['active'] or 0)
    from collections import Counter
    eds = Counter(x['ed'] for x in rows)
    room(spec('war-armed-forces', 'Armed Forces of the World', 'The armed forces of %d countries: active soldiers, reserves and paramilitary forces, in total and for every 1,000 people.' % len(rows),
        'In this list %s has the most people on active military duty: %s serving full-time. This room lists the armed forces of %d countries: their active soldiers, their reserves and their paramilitary forces, and how many that makes for every 1,000 people.' % (top['name'], f"{int(top['active']):,}", len(rows)),
        'Every entry comes from the English Wikipedia list of countries by number of military and paramilitary personnel (revision of 27 November 2026), read on %s. The list takes its figures from The Military Balance, the yearly survey of the International Institute for Strategic Studies (IISS); the last column shows which year\u2019s edition each country\u2019s row cites. Wikipedia marks the article as needing an update, so some figures may be out of date.' % READ,
        [{'id': 'tr-mil', 'heading': 'Military and paramilitary personnel', 'note': 'Ranked by people on active duty. Type a country in the filter box.', 'sort': 'active',
          'cols': [{'k': 'name', 'label': 'Country', 'link': 'wp'}, {'k': 'active', 'label': 'Active', 'num': True, 'best': 'max'}, {'k': 'reserve', 'label': 'Reserve', 'num': True},
                   {'k': 'para', 'label': 'Paramilitary', 'num': True}, {'k': 'total', 'label': 'Total', 'num': True, 'best': 'max'},
                   {'k': 'pk', 'label': 'Total per 1,000 people', 'num': True, 'dec': 1}, {'k': 'pka', 'label': 'Active per 1,000 people', 'num': True, 'dec': 1},
                   {'k': 'ed', 'label': 'IISS edition'}], 'rows': rows}],
        [('military-vehicles.html', 'Military Vehicles'), ('conquerors.html', 'Conquerors')], [WP('List of countries by number of military and paramilitary personnel')]))
    print('editions', eds.most_common())
