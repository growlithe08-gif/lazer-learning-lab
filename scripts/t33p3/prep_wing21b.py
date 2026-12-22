"""T33-P3 Wing 21 (Laws, Treaties & World Order) rooms, second set (prep_wing21.py holds the first), from English
Wikipedia articles read through Firecrawl on 22 December 2026 and saved as HTML in scripts/t33p3/raw/. A room is
written only when its raw file exists; rows are never typed in by hand. Totals by decade are counted from the rows."""
import os, re, json, sys
from collections import Counter
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import htmltable as HT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def raw(n):
    p = os.path.join(RAW, n + '.html'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 21, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None
MON = {m: i for i, m in enumerate('January February March April May June July August September October November December'.split(), 1)}
def dkey(s):
    m = re.search(r'(\d{1,2}) (\w+) (\d{4})', s or ''); return int(m.group(3)) * 10000 + MON[m.group(2)] * 100 + int(m.group(1)) if m and m.group(2) in MON else None

# ---- UN member states (revision of 19 Dec 2026)
h = raw('wp-member-states-of-the-united-nations')
if h:
    t = HT.tables(h)[0]; assert t[0][0][1] == 'Member state' and t[0][1][1] == 'Date of admission'
    rows = [{'name': T(r[0][1]), 'wp': link(r[0][0]), 'date': T(r[1][1]), 'dk': dkey(r[1][1]), 'note': T(r[2][1])} for r in t[1:]]
    assert len(rows) == 193 and all(x['dk'] for x in rows)
    dec = Counter(x['dk'] // 100000 * 10 for x in rows)
    D = [{'decade': '%ds' % d, 'dk': d, 'n': dec[d]} for d in sorted(dec)]
    last = max(rows, key=lambda x: x['dk'])
    print('  un', len(rows), last['name'], last['date'], D)
    assert last['name'] == 'South Sudan'
    room(spec('law-un-members', 'Members of the United Nations', 'All 193 member states of the United Nations with the date each was admitted, from the English Wikipedia article Member states of the United Nations, and the number admitted in each decade.',
        'The United Nations came into existence on 24 October 1945, and 51 original members joined that year, according to the English Wikipedia article Member states of the United Nations; 49 of them are still members or are continued by a successor state. There are now 193 members. The newest is %s, admitted on %s. The most recent observer state to become a full member was Switzerland, in 2002.' % (last['name'], last['date']),
        'Every member comes from the table \u201cCurrent members\u201d in the English Wikipedia article Member states of the United Nations (revision of 19 December 2026), read on %s, with the article\u2019s notes on name changes and successions. The decade table is counted from the dates of admission in that table: a member readmitted under a new name, such as the Czech Republic and Slovakia in 1993, is counted at its own date.' % READ,
        [{'id': 'tr-un-members', 'heading': 'The 193 member states', 'note': 'In alphabetical order. Tap Date of admission to put them in the order they joined.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Member state', 'link': 'wp'}, {'k': 'date', 'label': 'Date of admission', 'sortk': 'dk'}, {'k': 'note', 'label': 'Notes'}], 'rows': rows},
         {'id': 'tr-un-decades', 'heading': 'Members admitted in each decade', 'note': 'Counted from the table above.', 'sort': None,
          'cols': [{'k': 'decade', 'label': 'Decade', 'sortk': 'dk'}, {'k': 'n', 'label': 'Members admitted', 'num': True, 'best': 'max'}], 'rows': D}],
        [('law-rome-statute.html', 'The Rome Statute'), ('law-independence-days.html', 'Independence Days')], [WP('Member states of the United Nations')]))

# ---- States parties to the Rome Statute (revision of 14 Dec 2026)
h = raw('wp-states-parties-to-the-rome-statute')
if h:
    tabs = HT.tables(h); sp, groups, wd = tabs[0], tabs[3], tabs[4]
    assert sp[0][0][1] == 'State party' and groups[0][0][1] == 'Group' and wd[0][4][1] == 'Withdrawal notified'
    rows = [{'name': T(r[0][1]), 'wp': link(r[0][0]), 'signed': T(r[1][1]), 'sk': dkey(r[1][1]), 'ratified': T(r[2][1]), 'rk': dkey(r[2][1]), 'force': T(r[3][1]), 'fk': dkey(r[3][1])} for r in sp[1:]]
    G = [{'group': T(r[0][1]), 'n': int(T(r[1][1]))} for r in groups[1:]]
    W, status = [], ''
    for r in wd[1:]:
        c = [T(x[1]) for x in r]
        if len(set(c)) == 1: status = {'Withdrawals': 'Withdrawn', 'Pending withdrawals': 'Withdrawal pending', 'Rescinded withdrawals': 'Withdrawal rescinded', 'Rescinded withdrawal': 'Withdrawal rescinded'}[c[0]]; continue
        W.append({'name': c[0], 'wp': link(r[0][0]), 'status': status, 'ratified': c[2], 'notified': c[4], 'nk': dkey(c[4]), 'effective': c[5], 'rescinded': c[6]})
    cnt = Counter(x['status'] for x in W)
    print('  rome', len(rows), sum(x['n'] for x in G), G[0], cnt)
    assert len(rows) == 125 and sum(x['n'] for x in G) == 125 and cnt['Withdrawn'] == 2 and cnt['Withdrawal pending'] == 7
    gone = ' and '.join({'Philippines': 'the Philippines'}.get(x['name'], x['name']) for x in W if x['status'] == 'Withdrawn')
    room(spec('law-rome-statute', 'The Rome Statute', 'The 125 states parties to the Rome Statute, the treaty that set up the International Criminal Court, with the dates each signed, ratified and came under it; the regional groups; and every withdrawal, from the English Wikipedia article.',
        'As of September 2026 there are 125 states parties to the Rome Statute, the treaty that established the International Criminal Court, according to the English Wikipedia article States parties to the Rome Statute. The African Group is the largest regional group, with %d. %s have left the court, %d more states have notified withdrawals that take effect in 2027, and %d states withdrew their notices.' % (G[0]['n'], gone, cnt['Withdrawal pending'], cnt['Withdrawal rescinded']),
        'Every row comes from the tables \u201cStates parties\u201d, \u201cRegional groups\u201d and \u201cWithdrawal\u201d in the English Wikipedia article States parties to the Rome Statute of the International Criminal Court (revision of 14 December 2026), read on %s. A dash means the article gives no date, for instance where a state acceded without signing first. The Status column takes the article\u2019s own headings in the withdrawal table.' % READ,
        [{'id': 'tr-rome-parties', 'heading': 'The 125 states parties', 'note': 'In alphabetical order. Tap a date to sort by it.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'State party', 'link': 'wp'}, {'k': 'signed', 'label': 'Signed', 'sortk': 'sk'}, {'k': 'ratified', 'label': 'Ratified or acceded', 'sortk': 'rk'}, {'k': 'force', 'label': 'Entry into force', 'sortk': 'fk'}], 'rows': rows},
         {'id': 'tr-rome-groups', 'heading': 'States parties by regional group', 'note': 'As the article gives them.', 'sort': None,
          'cols': [{'k': 'group', 'label': 'Regional group'}, {'k': 'n', 'label': 'States parties', 'num': True, 'best': 'max'}], 'rows': G},
         {'id': 'tr-rome-withdrawals', 'heading': 'Withdrawals', 'note': 'Grouped as in the article.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'State', 'link': 'wp'}, {'k': 'status', 'label': 'Status'}, {'k': 'notified', 'label': 'Withdrawal notified', 'sortk': 'nk'}, {'k': 'effective', 'label': 'Withdrawal effective'}, {'k': 'rescinded', 'label': 'Withdrawal rescinded'}], 'rows': W}],
        [('law-international-courts.html', 'International Courts'), ('law-un-members.html', 'Members of the United Nations')], [WP('States parties to the Rome Statute of the International Criminal Court')]))

# ---- UN Security Council membership (revision of 21 Nov 2026)
h = raw('wp-list-of-members-of-the-united-nations-security-council')
if h:
    tabs = HT.tables(h); perm, elect, years, never = tabs[1], tabs[2], tabs[7], tabs[9]
    assert perm[0][2][1] == 'Member since' and elect[0][3][1] == 'Term ends' and years[0][0][1] == 'Years' and never[0][0][1] == 'UN Member state'
    C = [{'name': T(r[0][1]), 'wp': link(r[0][0]), 'kind': 'Permanent', 'group': T(r[1][1]), 'since': T(r[2][1]), 'ends': ''} for r in perm[1:]]
    C += [{'name': T(r[0][1]), 'wp': link(r[0][0]), 'kind': 'Elected', 'group': T(r[1][1]), 'since': T(r[2][1]), 'ends': T(r[3][1])} for r in elect[1:]]
    Y = [{'yrs': int(T(r[0][1])), 'name': T(r[1][1]), 'wp': link(r[1][0]), 'first': int(T(r[2][1])), 'last': int(T(r[3][1])), 'group': T(r[4][1]), 'note': T(r[5][1])} for r in years[1:]]
    N = [{'name': T(r[0][1]), 'wp': link(r[0][0]), 'group': T(r[1][1]), 'note': T(r[2][1])} for r in never[1:]]
    top = [x for x in Y if 'ermanent' not in x['note'] and 'Former permanent' not in x['note']][0]
    print('  unsc', len(C), len(Y), len(N), top['name'], top['yrs'])
    assert len(C) == 15 and len(Y) == 140 and len(N) == 60 and top['name'] == 'Japan' and top['yrs'] == 24
    room(spec('law-security-council', 'The UN Security Council', 'The 15 members of the United Nations Security Council today, all 140 countries that have ever sat on it ranked by years served, and the 60 UN members that never have, from the English Wikipedia list.',
        'The United Nations Security Council has five permanent members and ten elected members, each elected for two years by a two-thirds vote of the General Assembly, according to the English Wikipedia article List of members of the United Nations Security Council. %d countries have sat on the council. France, the United Kingdom and the United States have each served 81 years, from 1945 to 2026; among elected members %s has served longest, %d years. %d UN members have never had a seat.' % (len(Y), top['name'], top['yrs'], len(N)),
        'Every row comes from the tables \u201cCurrent membership\u201d, \u201cList by number of years as Security Council member\u201d and \u201cUN members that have never been Security Council members\u201d in the English Wikipedia article List of members of the United Nations Security Council (revision of 21 November 2026), read on %s. Regional groups are written as the article writes them in each table. States that no longer exist, such as the Soviet Union and Yugoslavia, keep their own rows.' % READ,
        [{'id': 'tr-unsc-now', 'heading': 'The council today', 'note': 'As listed in the article: the five permanent members, then the ten elected members.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Country', 'link': 'wp'}, {'k': 'kind', 'label': 'Seat'}, {'k': 'group', 'label': 'Regional group'}, {'k': 'since', 'label': 'Member since or term began'}, {'k': 'ends', 'label': 'Term ends'}], 'rows': C},
         {'id': 'tr-unsc-years', 'heading': 'Every member by years on the council', 'note': 'Ranked by years served, as in the article. Tap a column to sort by it.', 'sort': 'yrs', 'dir': 'desc',
          'cols': [{'k': 'name', 'label': 'Country', 'link': 'wp'}, {'k': 'yrs', 'label': 'Years', 'num': True, 'best': 'max'}, {'k': 'first', 'label': 'First year'}, {'k': 'last', 'label': 'Most recent year'}, {'k': 'group', 'label': 'Regional group'}, {'k': 'note', 'label': 'Notes'}], 'rows': Y},
         {'id': 'tr-unsc-never', 'heading': 'UN members that have never served', 'note': 'In alphabetical order, with the article\u2019s notes.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Member state', 'link': 'wp'}, {'k': 'group', 'label': 'Regional group'}, {'k': 'note', 'label': 'Notes'}], 'rows': N}],
        [('law-un-members.html', 'Members of the United Nations'), ('law-rome-statute.html', 'The Rome Statute')], [WP('List of members of the United Nations Security Council')]))
