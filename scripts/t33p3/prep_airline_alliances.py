"""Airline Alliances room (23 December 2026): Star Alliance, oneworld and SkyTeam first, then the smaller alliances.

Sources, all saved under scripts/t33p3/air/raw/ and read here, never typed in by hand:
  wp-alliances.json.gz        English Wikipedia structured contents for Star Alliance, Oneworld and SkyTeam
                              (Wikimedia Enterprise via Firecrawl, read 23 December 2026, CC BY-SA 4.0)
  wp-airline-alliance.json.gz English Wikipedia "Airline alliance" (why alliances exist, the smaller alliances)
  oneworld-members-page.json  oneworld.com/members as read on 23 December 2026 (the member cards and their counts)

Every sentence of running text is copied whole from the article it cites: the picks below name a phrase,
and the script asserts that exactly one sentence of that article contains it. Fields a source does not state
are left out. Writes airline-alliances-data.js and scripts/t33p3/reports/airline-alliances-report.json.
"""
import json, gzip, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(H, '..', '..'))
sys.path.insert(0, H); sys.path.insert(0, os.path.join(H, '..', 't30'))
import richlib as L
from room_page import write_data

RAW = os.path.join(H, 'air', 'raw')
ART = {d['name']: d for d in json.load(gzip.open(os.path.join(RAW, 'wp-alliances.json.gz'), 'rt'))}
GEN = json.load(gzip.open(os.path.join(RAW, 'wp-airline-alliance.json.gz'), 'rt'))
OW_PAGE = json.load(open(os.path.join(RAW, 'oneworld-members-page.json'), encoding='utf-8'))
MONTHS = 'January February March April May June July August September October November December'.split()


def walk(parts, path=()):
    """Yield (section path, paragraph text) for every paragraph and list of an article."""
    for s in parts:
        t = s.get('type')
        if t == 'section':
            yield from walk(s.get('has_parts', []), path + (s.get('name', ''),))
        elif t == 'paragraph':
            yield path, s.get('value', '')
        elif t == 'list':
            for i in s.get('has_parts', []):
                yield path, i.get('value', '')


def sents(d):
    out = []
    for path, text in walk(d['sections']):
        if any(re.search(r'internal hostilities', p, re.I) for p in path):
            continue  # disputes between member airlines are not reproduced
        for s in L.sentences(text):
            out.append((path, s))
    return out


SENTS = {k: sents(v) for k, v in ART.items()}
SENTS['general'] = sents(GEN)


def pick(art, phrase):
    hits = [s for p, s in SENTS[art] if phrase in s]
    assert len(hits) == 1, (art, phrase, len(hits))
    assert L.ok(hits[0]) or len(hits[0]) >= 25, hits[0]
    return hits[0]


def picks(art, phrases):
    return [pick(art, p) for p in phrases]


def section_paras(art, *names):
    """Every paragraph under a section (by exact path prefix), cleaned, split into whole sentences."""
    out = []
    for path, text in walk(ART[art]['sections'] if art in ART else GEN['sections']):
        if path[:len(names)] == names:
            t = ' '.join(s for s in L.sentences(text) if L.ok(s))
            if t:
                out.append(t)
    return out


def infobox(d):
    f = {}
    for p in d['infoboxes'][0]['has_parts'][0]['has_parts']:
        if p.get('type') == 'field':
            f[p['name']] = L.clean(p.get('value'))
        elif p.get('type') == 'list':
            f[p['name']] = [L.clean(i.get('value')) for i in p.get('has_parts', [])]
    return f


def table(d, key):
    t = [t for t in d['tables'] if t['identifier'].endswith(key)]
    assert len(t) == 1, (d['name'], key)
    t = t[0]
    head = [L.clean(h.get('value')) for h in t['headers'][-1]]
    rows = [[L.clean(c.get('value')) if c.get('value') not in (None, '—N/a', '-') else '' for c in r] for r in t['rows']]
    return head, rows


def nice(v):
    """2010-06-30 -> 30 June 2010; other values stay as the source writes them."""
    m = re.fullmatch(r'(\d{4})-(\d\d)-(\d\d)', v or '')
    return '%d %s %s' % (int(m.group(3)), MONTHS[int(m.group(2)) - 1], m.group(1)) if m else (v or '')


def year(v):
    m = re.search(r'(1[89]\d\d|20\d\d)', v or '')
    return int(m.group(1)) if m else None


def members(d, key, founders):
    head, rows = table(d, key)
    out = []
    for r in rows:
        name, joined, aff = r[0], r[1], (r[2] if len(r) > 2 else '')
        out.append({'n': name, 'j': nice(joined), 'y': year(joined), 'a': aff, 'f': name in founders})
    return out


def former(d, key):
    head, rows = table(d, key)
    hi = {h.lower(): i for i, h in enumerate(head)}
    out = []
    for r in rows:
        g = lambda *ks: next((r[hi[k]] for k in ks if k in hi and r[hi[k]]), '')
        out.append({'n': r[0], 'j': nice(g('joined')), 'x': nice(g('exited', 'suspended')), 'a': g('affiliates', 'member affiliates'),
                    'note': g('notes', 'remarks'), 'of': g('member affiliate of'), 'yj': year(g('joined')), 'yx': year(g('exited', 'suspended'))})
    return out


def facts(f, order):
    return [[label, f[k] if isinstance(f[k], str) else ', '.join(f[k])] for k, label in order if f.get(k)]


ORDER = [('Launch date', 'Launched'), ('Headquarters', 'Headquarters'), ('Full members', 'Full members'),
         ('Non-voting members', 'Non-voting members'), ('Pending members', 'Pending members'),
         ('Destination airports', 'Airports served'), ('Destination countries', 'Countries served'),
         ('Annual passengers (M)', 'Passengers a year (millions)'), ('Fleet size', 'Combined fleet'),
         ('Management', 'Leadership'), ('Alliance slogan', 'Slogan')]


def eras(art, top):
    """History sub-sections as eras: heading plus their full text, sentence by sentence from the article."""
    out = []; cur = None
    for path, text in walk(ART[art]['sections']):
        if not path or path[0] != top or len(path) < 2:
            continue
        name = path[-1] if len(path) > 2 or path[1] != 'New global alliance' else path[1]
        if cur is None or cur['h'] != name:
            cur = {'h': name, 'p': []}; out.append(cur)
        t = ' '.join(s for s in L.sentences(text) if L.ok(s))
        if t:
            cur['p'].append(t)
    return [e for e in out if e['p']]


# ---------------------------------------------------------------- Star Alliance
SA = ART['Star Alliance']; fS = infobox(SA)
star = {
    'id': 'star', 'name': 'Star Alliance', 'url': SA['url'], 'rev': SA['version']['identifier'], 'mod': SA['date_modified'][:10],
    'facts': facts(fS, ORDER),
    'lede': [s for s in L.sentences(SA['abstract']) if L.ok(s)],
    'run': picks('Star Alliance', ['the partnership\'s executive body', 'the chief executive board approved Ethiopian Airlines']),
    'gain': picks('Star Alliance', ['Status miles can be earned across all Star Alliance', 'Higher-tier status levels of each member airline',
                                    'Membership in any Star Alliance airline programme', 'Star Alliance Silver benefits include',
                                    'Star Alliance Gold benefits include', 'Like other airline alliances, Star Alliance airlines share airport terminals',
                                    'Round the World\' ticket', 'first intermodal partner of the Star Alliance']),
    'duty': picks('Star Alliance', ['To join, these regional members needed sponsorship', 'have the Star Alliance logo near the cockpit',
                                    'The common use of codeshare agreements led to suspicions', 'The European Union suspected the alliance']),
    'join': picks('Star Alliance', ['after a 15-month integration process', 'introduced a "regional" concept',
                                    'Future expansion centres around the addition of Connecting Partners',
                                    'became the 25th member of Star Alliance after leaving SkyTeam',
                                    'This is the first time an airline has moved directly from one alliance to another']),
    'members': members(SA, 'members_and_affiliates_table1', {'Air Canada', 'Lufthansa', 'Thai Airways International', 'United Airlines'}),
    'former': former(SA, 'former_members_table1'),
    'formerAff': former(SA, 'former_affiliates_of_current_members_table1'),
    'partners': [{'n': r[0], 'j': nice(r[1]), 'y': year(r[1]), 'k': 'Connecting partner'} for r in table(SA, 'connecting_partners_table1')[1]] +
                [{'n': r[0], 'j': nice(r[1]), 'y': year(r[1]), 'k': 'Intermodal (rail) partner'} for r in table(SA, 'intermodal_partners_table1')[1]],
    'history': eras('Star Alliance', 'History'),
    'livery': section_paras('Star Alliance', 'Livery and logo'),
    'award': section_paras('Star Alliance', 'Award and recognition'),
}
h, rows = table(SA, 'frequent_flyer_programmes_star_alliance_silver_and_gold_status_table1')
star['tiers'] = {'cols': ['Airline', 'Frequent flyer programme', 'Star Alliance Silver equivalent', 'Star Alliance Gold equivalent'], 'rows': rows}
star['tierNote'] = 'Star Alliance has two shared status levels, Silver and Gold; each member airline maps its own programme tiers onto them.'

# ---------------------------------------------------------------- oneworld
OW = ART['Oneworld']; fO = infobox(OW)
ow_members = members(OW, 'full_members_and_affiliates_table1', {'American Airlines', 'British Airways', 'Cathay Pacific', 'Qantas'})
for m in ow_members:  # the Alaska / Hawaiian row carries two joining dates in one cell
    if m['n'].startswith('Alaska Airlines'):
        m['n'] = 'Alaska Airlines and Hawaiian Airlines'
        m['j'] = '31 March 2021 (Alaska Airlines); 23 April 2026 (Hawaiian Airlines)'; m['y'] = 2021
cards = {c[0].split(' (')[0]: c for c in OW_PAGE['cards']}
for m in ow_members:
    c = cards.get(m['n'].split(' and ')[0])
    if c:
        m['dest'], m['ctry'] = c[2], c[3]
assert sum(1 for c in OW_PAGE['cards'] if c[1] == 'Member') == len(ow_members) == 15
oneworld = {
    'id': 'oneworld', 'name': 'oneworld', 'url': OW['url'], 'rev': OW['version']['identifier'], 'mod': OW['date_modified'][:10],
    'facts': facts(fO, ORDER),
    'lede': [s for s in L.sentences(OW['abstract']) if L.ok(s)],
    'run': picks('Oneworld', ['Oneworld Management Company (OMC)', 'It acts as the alliance\'s central secretariat',
                              'The CEO reports to the Oneworld governing board', 'The governing board meets regularly',
                              'Chairmanship of the board rotates', 'In governance terms, these affiliates are represented']),
    'gain': picks('Oneworld', ['Smoother transfers for passengers traveling across all member airlines', 'Greater support to passengers regardless',
                               'Greater range of round-the-world products', 'Enhanced co‑operation in the member airlines',
                               'Wider recognition and access to more airport lounges', 'More codeshare agreements and connecting flights',
                               'Co-location provides alliance customers with smoother transfers', 'The alliance has combined ticket offices',
                               'first airline alliance to enable its customers to fly throughout its members\' network on electronic tickets',
                               'harmonized frequent flyer tiers named Ruby, Sapphire and Emerald']),
    'duty': picks('Oneworld', ['All alliance members\' aircraft bear a Oneworld logo', 'it was required for all members to paint a portion of their fleet',
                               'the alliance embarked on an extensive employee communications and training program']),
    'join': picks('Oneworld', ['JAL and Oneworld exchanged an MOU on 8 February 2006', 'JAL accepted a formal letter of invitation',
                               'Cathay Pacific was SriLankan Airlines\' sponsor', 'Its membership implementation was expected to take around 18 months',
                               'introduced Oneworld Connect, a membership platform', 'Qatar Airways acted as Oman\'s sponsor']),
    'members': ow_members,
    'future': [{'n': r[0], 'j': r[1], 'y': year(r[1])} for r in table(OW, 'future_members_table1')[1]],
    'suspended': former(OW, 'suspended_members_table1'),
    'former': former(OW, 'former_members_table1'),
    'formerAff': former(OW, 'former_affiliates_of_current_members_table1'),
    'history': eras('Oneworld', 'History'),
    'livery': section_paras('Oneworld', 'Livery and logo') + section_paras('Oneworld', 'Livery and logo', 'Standard Oneworld livery'),
    'colocation': {'cols': ['City', 'Airport', 'Terminals', 'Since'], 'rows': [[r[0] + ', ' + r[1], r[2] + ' (' + r[3] + ')', r[5], nice(r[7])] for r in table(OW, 'co-location_table1')[1]]},
    'count': {
        'wiki': pick('Oneworld', 'is a global airline alliance consisting of 15 member airlines'),
        'pal': pick('Oneworld', 'making it the 16th member of the alliance'),
        'note': re.sub(r'^[A-Z] (?=The )', '', pick('Oneworld', 'The Oneworld members website lists both Alaska Airlines and Hawaiian Airlines jointly as one airline')),  # drop the footnote letter
        'page': 'oneworld.com/members (read 23 December 2026) shows 16 airline cards: 15 marked Member, with Alaska Airlines and Hawaiian Airlines on one card, and Philippine Airlines marked Future Member. Its network line reads: "%s".' % OW_PAGE['network'],
    },
}
oneworld['livery'] = list(dict.fromkeys(oneworld['livery']))
h, rows = table(OW, 'rewards_table1')
oneworld['tiers'] = {'cols': ['Airline', 'Frequent flyer programme', 'Ruby equivalent', 'Sapphire equivalent', 'Emerald equivalent'], 'rows': [[c for c in r] for r in rows]}
oneworld['tierNote'] = pick('Oneworld', 'harmonized frequent flyer tiers named Ruby, Sapphire and Emerald')
h, rows = table(OW, 'awards_and_recognitions_table1')
oneworld['awards'] = rows

# ---------------------------------------------------------------- SkyTeam
ST = ART['SkyTeam']; fT = infobox(ST)
skyteam = {
    'id': 'skyteam', 'name': 'SkyTeam', 'url': ST['url'], 'rev': ST['version']['identifier'], 'mod': ST['date_modified'][:10],
    'facts': facts(fT, ORDER),
    'lede': [s for s in L.sentences(ST['abstract']) if L.ok(s)],
    'run': picks('SkyTeam', ['Its centralised management team, SkyTeam Central', 'the alliance announced initiatives towards a centralized management based in Amsterdam',
                             'the Board outlined its plans to recruit members']),
    'gain': picks('SkyTeam', ['Upon its formation, SkyTeam would offer its customers', 'it also operates a cargo alliance named SkyTeam Cargo',
                              'outlined a timeline for the opening of its co-located facilities at London Heathrow',
                              'SkyTeam offered reductions of round-the-world fares', 'enable integrated intermodal transport (air-rail)',
                              'deepen cooperation among its members']),
    'duty': picks('SkyTeam', ['an associate has no voting rights', 'Every associate adopted a frequent-flyer program of a full member',
                              'SkyTeam expressed that Aeroflot has not met the consortium\'s standards', 'Aeroflot had increased its operational standards',
                              'The alliance emblem is painted on both sides of the fuselage']),
    'join': picks('SkyTeam', ['each one being "sponsored" by an existing member', 'Associate program, which was launched to serve airlines in strategic regions',
                              'Following a 23-month joining process since May 2004', 'but the joining process took 40 months to be completed',
                              'Eurostar signed a memorandum of understanding to join SkyTeam']),
    'members': members(ST, 'full_members_and_their_member_affiliates_table1', {'Aeroméxico', 'Air France', 'Delta Air Lines', 'Korean Air'}),
    'suspended': former(ST, 'suspended_members_and_member_affiliates_table1'),
    'former': former(ST, 'former_member_airlines_and_their_affiliates_table1') + [dict(f, note=(f['note'] + ' ' if f['note'] else '') + 'Associate member.') for f in former(ST, 'former_associate_members_table1')],
    'formerAff': former(ST, 'former_affiliate_members_of_current_full_members_table1'),
    'history': eras('SkyTeam', 'History'),
    'cargo': section_paras('SkyTeam', 'SkyTeam Cargo'),
    'livery': section_paras('SkyTeam', 'Livery and logo'),
}
A = [star, oneworld, skyteam]
for a, n in ((star, 25), (oneworld, 15), (skyteam, 18)):
    assert len(a['members']) == n, (a['id'], len(a['members']))
    assert dict(a['facts'])['Full members'] == str(n), a['id']

# ---------------------------------------------------------------- the accession log: one dated event per membership change
def log(a):
    ev = []
    for m in a['members']:
        if m['y']:
            ev.append({'y': m['y'], 'd': m['j'], 'k': 'found' if m['f'] else 'join', 'n': m['n']})
    if a['id'] == 'oneworld':
        ev.append({'y': 2026, 'd': '23 April 2026', 'k': 'join', 'n': 'Hawaiian Airlines (on the Alaska Airlines membership)'})
        ev = [e for e in ev if not (e['n'] == 'Alaska Airlines and Hawaiian Airlines')] + [{'y': 2021, 'd': '31 March 2021', 'k': 'join', 'n': 'Alaska Airlines'}]
    for f in a.get('former', []):
        if f['yj']: ev.append({'y': f['yj'], 'd': f['j'], 'k': 'join', 'n': f['n'], 'gone': True})
        if f['yx']: ev.append({'y': f['yx'], 'd': f['x'], 'k': 'leave', 'n': f['n'], 'why': f['note']})
    for f in a.get('suspended', []):
        if f['yj']: ev.append({'y': f['yj'], 'd': f['j'], 'k': 'join', 'n': f['n'], 'gone': True})
        if f['yx']: ev.append({'y': f['yx'], 'd': f['x'], 'k': 'suspend', 'n': f['n'], 'why': f['note']})
    for f in a.get('future', []):
        ev.append({'y': f['y'], 'd': f['j'], 'k': 'future', 'n': f['n']})
    for p in a.get('partners', []):
        ev.append({'y': p['y'], 'd': p['j'], 'k': 'partner', 'n': p['n'], 'why': p['k']})
    return sorted(ev, key=lambda e: (e['y'], e['k'] != 'found', e['n']))
for a in A:
    a['log'] = log(a)

# ---------------------------------------------------------------- why alliances exist, and the smaller alliances
why = {
    'lede': [s for s in L.sentences(GEN['abstract']) if L.ok(s)][:3],
    'gain': picks('general', ['Benefits can consist of an extended network', 'Many alliances started as only codeshare networks',
                              'Cost reductions come from sharing operation facilities', 'Traveler benefits can include lower prices']),
    'cost': picks('general', ['Airline alliances may also create disadvantages for the traveller', 'This might be especially true between hub cities']),
    'origin': picks('general', ['The first airline alliance was formed in the 1930s', 'The first large alliance began in 1989',
                                'In 1992, the Netherlands signed the first open skies agreement', 'Normally landing rights are granted for a fixed number',
                                'In return, the United States granted antitrust immunity', 'which brought competing airlines to form Oneworld in 1999 and SkyTeam in 2000']),
    'url': GEN['url'], 'rev': GEN['version']['identifier'], 'mod': GEN['date_modified'][:10],
}


def roster(sec):
    """A smaller alliance's section of the general article: its intro line, members and former members.
    Where the article runs the members together in one paragraph, they are split on its own airline links
    (each member is linked as country, then airline)."""
    node = None
    def find(parts):
        nonlocal node
        for x in parts:
            if x.get('type') == 'section':
                if x.get('name') == sec: node = x
                else: find(x.get('has_parts', []))
    find(GEN['sections'])
    out = {'intro': '', 'members': [], 'former': []}; tgt = 'members'
    for x in node['has_parts']:
        v = L.clean(x.get('value', ''))
        if x.get('type') == 'paragraph':
            if v.lower().startswith('former members'): tgt = 'former'; continue
            if not out['intro']: out['intro'] = v; continue
            names = [l['text'] for l in x.get('links', [])][1::2]
            pos = [v.index(n) for n in names]; assert pos == sorted(pos), (sec, names)
            out[tgt] += [v[a:b].strip() for a, b in zip(pos, pos[1:] + [len(v)])]
        elif x.get('type') == 'list':
            out[tgt] += [L.clean(i.get('value', '')) for i in x.get('has_parts', [])]
    m = re.search(r'(\d+) members', out['intro']); assert m and int(m.group(1)) == len(out['members']), (sec, out)
    return out


others = [
    {'n': 'Vanilla Alliance', 'state': 'Active', 'about': pick('general', 'the Vanilla Alliance was formed between several airlines based in the Indian Ocean region'),
     **roster('Vanilla Alliance')},
    {'n': 'U-FLY Alliance', 'state': 'No longer active', 'about': pick('general', 'U-FLY Alliance, the first alliance of low-cost carriers'),
     **roster('U-FLY Alliance')},
    {'n': 'Value Alliance', 'state': 'No longer active', 'about': pick('general', 'the world\'s largest alliance of LCCs was formed, Value Alliance'),
     **roster('Value Alliance')},
]
others[1]['end'] = others[2]['end'] = pick('general', 'Neither alliance remains active as of 2026')

# ---------------------------------------------------------------- cross-check the Hangar airline directory against the member tables
av = open(os.path.join(ROOT, 'aviation-data.js'), encoding='utf-8').read()
AV = json.loads(av[av.index('{'):av.rstrip().rstrip(';').rindex('}') + 1])
alias = {'Thai Airways': 'Thai Airways International', 'SAS Scandinavian Airlines': 'Scandinavian Airlines', 'EgyptAir': 'Egyptair', 'Qantas Airways': 'Qantas'}
who = {}
for a, label in ((star, 'Star Alliance'), (oneworld, 'Oneworld'), (skyteam, 'SkyTeam')):
    for m in a['members']:
        for n in m['n'].split(' and '):
            who[n] = label
mismatch = []
for x in AV.get('airlines', []):
    n = alias.get(x['name'], x['name']); want = who.get(n, 'None')
    if x.get('alliance') != want:
        mismatch.append([x['name'], x.get('alliance'), want])

write_data('airline-alliances-data.js', 'LLL_AIR', {'read': '23 December 2026', 'alliances': A, 'why': why, 'others': others,
           'owPage': OW_PAGE['url']})
rep = {'members': {a['id']: len(a['members']) for a in A}, 'former': {a['id']: len(a['former']) for a in A},
       'log events': {a['id']: len(a['log']) for a in A}, 'history eras': {a['id']: len(a['history']) for a in A},
       'tier rows': {a['id']: len(a.get('tiers', {}).get('rows', [])) for a in A},
       'words of running text': sum(len(' '.join(sum(([*a['lede'], *a['run'], *a['gain'], *a['duty'], *a['join']] + sum((e['p'] for e in a['history']), []) for a in A), [])).split()) for _ in [0]),
       'hangar directory mismatches': mismatch,
       'revisions': {a['id']: a['rev'] for a in A} | {'general': why['rev']}}
os.makedirs(os.path.join(H, 'reports'), exist_ok=True)
json.dump(rep, open(os.path.join(H, 'reports', 'airline-alliances-report.json'), 'w'), indent=1, ensure_ascii=False)
print(json.dumps(rep, indent=1, ensure_ascii=False))
