"""T33-P3 Wing 21 (Laws, Treaties & World Order) rooms from English Wikipedia articles read through Firecrawl on
22 December 2026 and saved as markdown in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are
never typed in by hand."""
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
    return {'slug': slug, 'wing': 21, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def num(t):
    x = re.search(r'\d[\d,]*(?:\.\d+)?', t or ''); return float(x.group().replace(',', '')) if x else None
MONTHS = 'January February March April May June July August September October November December'.split()
DM = re.compile(r'^(\d{1,2})(?:\s*[\u2013-]\s*\d{1,2}| and \d{1,2})? (%s)' % '|'.join(MONTHS))
def mdkey(t):  # '19 August (De jure)' -> 819; '16–17 August' -> 816; a Hebrew or Islamic calendar date has no key
    x = DM.match(t or ''); return MONTHS.index(x.group(2)) * 100 + 100 + int(x.group(1)) if x else None
def ydate(t):  # 'November 28, 1998' -> 19981128
    x = re.match(r'(%s) (\d{1,2}), (\d{4})' % '|'.join(MONTHS), t or '')
    if x: return int(x.group(3)) * 10000 + (MONTHS.index(x.group(1)) + 1) * 100 + int(x.group(2))
    y = re.search(r'\d{4}', t or ''); return int(y.group()) * 10000 if y else None

# ---- National independence days (revision of 19 Dec 2026)
m = md('wp-list-of-national-independence-days')
if m:
    rows, cur = [], None   # cur: the country, event and 'gained from' a rowspan carries down
    odd = []
    for r in MT.rows(MT.section(m, '## List', '## Gallery')):
        c = [T(x) for x in r]
        if c[0] == 'Country': continue
        d = 2 if len(c) == 6 else next((i for i, v in enumerate(c) if DM.match(v)), None)
        if d is None: odd.append(c); continue
        before, after = c[:d], c[d + 2:]
        if len(before) == 2: country, event, cwp = before[0], before[1], first(r[0])
        elif len(before) == 1: country, event, cwp = cur['country'], before[0], cur['cwp']
        else: country, event, cwp = cur['country'], cur['event'], cur['cwp']
        if country != (cur or {}).get('country'): frm = ''
        else: frm = cur['from']
        if len(after) == 2: frm, note = after
        elif len(after) == 1 and len(after[0]) <= 40 and '.' not in after[0]: frm, note = after[0], ''
        else: note = after[0] if after else ''
        cur = {'country': country, 'cwp': cwp, 'event': event, 'from': frm}
        rows.append({'country': country, 'wp': cwp, 'event': event, 'date': re.sub(r'^Iyar(\d+)', r'\1 Iyar', c[d]), 'dk': mdkey(c[d]), 'year': c[d + 1], 'yk': num(c[d + 1]), 'from': frm, 'note': re.sub(r'(\d)and ', r'\1 and ', re.sub(r'(\d)Iyar', r'\1 Iyar', note))})
    assert not odd, odd
    nations = len({x['country'] for x in rows})
    from collections import Counter
    fr = Counter(f.strip() for x in rows for f in re.split(r',\s*', x['from']) if f.strip())
    top = fr.most_common(3)
    af = [x for x in rows if x['country'] == 'Afghanistan'][0]; assert af['date'].startswith('19 August') and af['year'] == '1919' and af['from'] == 'United Kingdom'
    room(spec('law-independence-days', 'Independence Days', 'The %d days that %d countries keep as independence, liberation or national days in the English Wikipedia list, with the year of the event, the state independence was gained from, and what happened.' % (len(rows), nations),
        # notice is filled below once the blank 'gained from' cells are counted
        'The English Wikipedia list of national independence days gives %d days kept by %d countries. The state named most often as the one independence was gained from is the %s, in %d of them, followed by %s (%d) and %s (%d).' % (len(rows), nations, top[0][0], top[0][1], top[1][0], top[1][1], top[2][0], top[2][1]),
        'Every entry comes from the English Wikipedia list of national independence days (revision of 19 December 2026), read on %s. A country that marks more than one day has a row for each. Days set by the Hebrew or Islamic calendar fall on a different Gregorian date each year, so they come last in calendar order. The counts in the opening lines are this room\u2019s own tally of the \u201cgained from\u201d column, where a row naming two states counts once for each. The list names no former ruler for %d of the days, and those cells are left empty. The list notes that it is a dynamic list and may never be complete.' % (READ, sum(1 for x in rows if not x['from'])),
        [{'id': 'tr-indep', 'heading': 'Independence days through the year', 'note': 'In calendar order. Type a country, a month or a former ruler in the filter box.', 'sort': 'date', 'dir': 'asc',
          'cols': [{'k': 'date', 'label': 'Day', 'sortk': 'dk'}, {'k': 'country', 'label': 'Country', 'link': 'wp'}, {'k': 'event', 'label': 'Day kept'},
                   {'k': 'year', 'label': 'Year of event', 'sortk': 'yk'}, {'k': 'from', 'label': 'Independence gained from'}, {'k': 'note', 'label': 'Notes'}], 'rows': rows}],
        [('alliances.html', 'Alliances'), ('law-constitutions.html', 'Constitutions of the World')], [WP('List of national independence days')]))
    print('top from', top)

# ---- National constitutions (revision of 2 Dec 2026)
m = md('wp-list-of-national-constitutions')
if m:
    rows = []
    for a, b, kind in (('#### UN member', '#### Other states', 'UN member or observer state'), ('#### Other states', '### Dependent', 'Other state'), ('### Dependent', '## Uncodified', 'Dependent territory')):
        for r in MT.rows(MT.section(m, a, b)):
            c = [T(x) for x in r]
            if c[0] in ('State', 'Country', 'Territory'): continue
            wc = c[2] if len(c) > 2 and c[2] not in ('N/a', 'N/A') else ''
            rows.append({'name': c[0], 'wp': first(r[0]), 'kind': kind, 'date': c[1], 'dk': ydate(c[1]), 'words': num(wc)})
    unc = [re.sub(r'\s+', ' ', MT.text(x)).strip() for x in re.findall(r'\n- ([^\n]+)', MT.section(m, '## Uncodified', '## Sovereign states without'))]
    none = [re.sub(r'\s+', ' ', MT.text(x)).strip() for x in re.findall(r'\n- ([^\n]+)', MT.section(m, '## Sovereign states without', '## Former'))]
    un = [x for x in rows if x['kind'].startswith('UN')]
    old = min(un, key=lambda x: x['dk']); long_ = max(un, key=lambda x: x['words'] or 0); short = min((x for x in un if x['words']), key=lambda x: x['words'])
    print('oldest', old['name'], old['date'], 'longest', long_['name'], long_['words'], 'shortest', short['name'], short['words'], len(un), len(unc), len(none))
    room(spec('law-constitutions', 'Constitutions of the World', 'The codified constitution in use in each of %d UN member and observer states, %d other states and %d dependent territories, with the date it was ratified and, for most UN states, how many words it runs to.' % (len(un), sum(1 for x in rows if x['kind'] == 'Other state'), sum(1 for x in rows if x['kind'] == 'Dependent territory')),
        'Of the constitutions of UN member and observer states in this list, the oldest still in use is the %s, ratified on %s. The longest is the %s, at %s words; the shortest with a word count is the %s, at %s words. This room lists the constitutions in force across %d states and territories.' % (old['name'], old['date'], long_['name'], f"{int(long_['words']):,}", short['name'], f"{int(short['words']):,}", len(rows)),
        'Every entry comes from the English Wikipedia list of national constitutions (revision of 2 December 2026), read on %s, which lists the most recent codified constitution in use in each place. Word counts are given only for UN member and observer states, and not for all of them. The list also names %d countries with uncodified constitutions, where not all elements are written: %s. It names %d sovereign states without a constitution: %s' % (READ, len(unc), '; '.join(unc), len(none), ' '.join(none)),
        [{'id': 'tr-const', 'heading': 'Constitutions in force', 'note': 'Oldest first. Type a country in the filter box.', 'sort': 'date', 'dir': 'asc',
          'cols': [{'k': 'name', 'label': 'Constitution', 'link': 'wp'}, {'k': 'date', 'label': 'Ratified', 'sortk': 'dk'}, {'k': 'words', 'label': 'Words', 'num': True, 'best': 'max'}, {'k': 'kind', 'label': 'Kind of state'}], 'rows': rows}],
        [('law-independence-days.html', 'Independence Days'), ('law-international-courts.html', 'International Courts')], [WP('List of national constitutions')]))

# ---- International courts (International court, revision of 14 Dec 2026)
m = md('wp-international-court')
if m:
    def span(t):
        y = re.findall(r'\d{4}', t); return (int(y[0]) if y else None), ('present' in t)
    courts = []
    for r in MT.rows(MT.section(m, '## List of international courts', '## List of hybrid')):
        c = [T(x) for x in r]
        if c[0] == 'Name': continue
        s, live = span(c[3])
        courts.append({'name': c[0], 'wp': first(r[0]), 'scope': c[1], 'seat': c[2], 'years': c[3].replace('\u2212', '\u2013'), 'yk': s, 'now': 'Sitting' if live else 'Closed'})
    hyb = []
    for r in MT.rows(MT.section(m, '## List of hybrid', '## Lectures')):
        c = [T(x) for x in r]
        if c[0] == 'Name': continue
        s, live = span(c[1])
        hyb.append({'name': c[0], 'wp': first(r[0]), 'years': c[1].replace('\u2212', '\u2013'), 'yk': s, 'now': 'Sitting' if live else 'Closed', 'scope': c[2] if len(c) > 2 else ''})
    old = min(courts, key=lambda x: x['yk']); hague = sum(1 for x in courts if x['seat'].startswith('The Hague'))
    assert old['name'] == 'Permanent Court of International Justice' and old['yk'] == 1922
    room(spec('law-international-courts', 'International Courts', 'The %d international courts and %d hybrid tribunals in the English Wikipedia article on international courts, with what they rule on, where they sit and the years they were active.' % (len(courts), len(hyb)),
        'The oldest court in this list, the Permanent Court of International Justice, sat in The Hague from 1922 to 1946 and heard general disputes for the League of Nations. The International Court of Justice has sat in The Hague since 1945, and %d of the %d international courts listed here have had their seat in The Hague.' % (hague, len(courts)),
        'Every entry comes from the lists of international courts and hybrid tribunals in the English Wikipedia article International court (revision of 14 December 2026), read on %s. \u201cSitting\u201d means the article gives the court\u2019s years as running to the present. Hybrid tribunals, in the article’s words, combine “international and domestic strategies” and were set up for particular situations; a court that appears in both lists has a row in each table.' % READ,
        [{'id': 'tr-courts', 'heading': 'International courts', 'note': 'In order of the year they began. Type a court, a city or a subject such as trade in the filter box.', 'sort': 'years', 'dir': 'asc',
          'cols': [{'k': 'name', 'label': 'Court', 'link': 'wp'}, {'k': 'scope', 'label': 'Subject matter and scope'}, {'k': 'seat', 'label': 'Seat'}, {'k': 'years', 'label': 'Years active', 'sortk': 'yk'}, {'k': 'now', 'label': 'Today'}], 'rows': courts},
         {'id': 'tr-hybrid', 'heading': 'Hybrid tribunals', 'note': 'In order of the year they began.', 'sort': 'years', 'dir': 'asc',
          'cols': [{'k': 'name', 'label': 'Tribunal', 'link': 'wp'}, {'k': 'scope', 'label': 'Subject matter'}, {'k': 'years', 'label': 'Years active', 'sortk': 'yk'}, {'k': 'now', 'label': 'Today'}], 'rows': hyb}],
        [('law-constitutions.html', 'Constitutions of the World'), ('nobel-peace-history.html', 'Nobel Peace Prize')], [WP('International court')]))
