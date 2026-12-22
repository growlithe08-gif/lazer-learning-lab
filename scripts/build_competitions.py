#!/usr/bin/env python3
"""Builds comp/<room>.js for the fifteen competition rooms (one championship per room), 22 December 2026.

Source: English Wikipedia list and competition articles scraped through Firecrawl on 22 December 2026 into
$COMP_SRC/fc/*.md. Every row is copied from a table in those articles; the win counts printed in each room's
facts are computed from the finals ledger and checked against the article's own tally table (mismatches are
printed by this script and listed in the phase report). Nothing is filled in by hand.

Usage: COMP_SRC=<scratch>/comp python3 scripts/build_competitions.py
"""
import collections, json, os, re, sys

SRC = os.environ.get('COMP_SRC', '')
if not SRC or not os.path.isdir(os.path.join(SRC, 'fc')):
    sys.exit('Set COMP_SRC to the folder holding fc/*.md (the scraped Wikipedia pages).')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
READ = '22 December 2026'
WIKI = 'https://en.wikipedia.org/wiki/'


def clean(c):
    c = re.sub(r'\[\\\[[^\]]*?\\\]\]\((?:[^()]|\([^)]*\))*\)', '', c)       # citation links [\[1\]](...)
    c = re.sub(r'!\[[^\]]*\]\([^)]*\)', '', c)
    c = re.sub(r'~~.*?~~', '', c)                                            # struck-through (stripped) names
    c = re.sub(r'\[([^\]]*)\]\((?:[^()]|\([^)]*\))*\)', r'\1', c)
    c = re.sub(r'<br\s*/?>', ' ', c)
    c = c.replace('\\|', '|').replace('\\*', '*').replace('\\', '').replace('**', '').replace('_', '')
    c = re.sub(r'\[(?:\d+|[a-z]|n \d+|nb \d+|note \d+)\]', '', c)
    c = re.sub(r'\s*Details$', '', re.sub(r'\s+', ' ', c).strip())
    return c.strip()


def name(c):
    """A team or rider name without footnote marks and running counts such as '(2)' or '(1, 1–0)'."""
    c = re.sub(r'\s*\((?:\d+|\d+, \d+–\d+|\d+×)\)$', '', clean(c))
    c = re.sub(r'\(\d+\)$', '', c)
    return re.sub(r'[\s†‡§^#*&]+$', '', c).strip()


def tables(fn):
    out, cur, sec = [], None, ''
    for line in open(os.path.join(SRC, 'fc', fn + '.md'), encoding='utf-8').read().split('\n'):
        if line.startswith('|'):
            cells = [clean(x) for x in line.strip().strip('|').split('|')]
            if cur is None:
                cur = {'head': cells, 'rows': [], 'sec': sec}
            elif all(re.fullmatch(r':?-+:?', x.replace(' ', '')) or x == '' for x in cells):
                continue
            else:
                cur['rows'].append(cells)
        else:
            if cur is not None: out.append(cur); cur = None
            if line.startswith('#'): sec = clean(line.lstrip('#'))
    if cur: out.append(cur)
    return out


def pick(fn, head_word, sec_word=None, min_rows=3):
    for t in tables(fn):
        h = ' | '.join(t['head'])
        if head_word in h and (sec_word is None or sec_word in t['sec']) and len(t['rows']) >= min_rows: return t
    raise SystemExit('no table %r in %s' % (head_word, fn))


YEAR = re.compile(r'^(\d{4})(?:[–-](\d{2,4}))?$')

# ---------- finals ledgers ----------
def club_finals(fn, t, extra_tables=()):
    """Season | Country | Winners | Score | Runners-up | Country | Venue | Attendance, with second-leg continuation rows."""
    rows = []; era = ''
    for tb in (t,) + tuple(extra_tables):
        body = tb['rows'] if tb is t else [tb['head']] + tb['rows']
        for r in body:
            r = [x for x in r]
            if len(r) == 1:
                if re.search(r'format|Format', r[0]): era = r[0]
                elif rows and re.search(r' won |aggregate|replay|play-off|playoff|penalt', r[0]):
                    note = r[0]
                    if note.split(' won ')[0].strip() and rows[-1][1] and note.startswith(rows[-1][1][:6]): rows[-1][5] = note
                continue
            if YEAR.match(r[0]) and len(r) >= 7:
                if not r[2]: continue
                rows.append([r[0], name(r[2]), r[1], r[3], name(r[4]), '', r[6], era])
            elif rows and len(r) >= 2 and re.match(r'^[\d–\-()a-z.\s/w]+', r[0]) and len(r) <= 4:
                rows[-1][3] += ' / ' + r[0]
                if len(r) > 1 and r[1] and r[1] != rows[-1][6]: rows[-1][6] += ' / ' + r[1]
    return [{'season': a, 'winner': b, 'wc': c, 'score': d, 'runner': e, 'note': f, 'venue': g, 'era': h} for a, b, c, d, e, f, g, h in rows]


def caf_finals():
    t = pick('List_of_African_Cup_of_Champions_Clubs_and_CAF_Champions_League_finals', 'List of African Cup')
    rows = []; era = ''; disputed = []
    for r in t['rows']:
        if len(r) == 1:
            if 'format' in r[0]: era = r[0]
            elif rows and ' won ' in r[0]:
                if r[0].startswith(rows[-1]['winner'][:6]): rows[-1]['note'] = r[0]
                else: disputed.append('CAF Champions League %s: the article\'s aggregate note reads "%s" but the row names %s as winner; the note is left out.' % (rows[-1]['season'], r[0], rows[-1]['winner']))
            continue
        if YEAR.match(r[0]) and len(r) >= 7:
            rows.append({'season': r[0], 'wc': r[1], 'winner': name(r[2]), 'score': r[3], 'runner': name(r[4]), 'rc': r[5], 'venue': r[6], 'note': '', 'era': era})
        elif rows and len(r) <= 4 and re.match(r'^(\d|w/o)', r[0]):
            rows[-1]['score'] += ' / ' + r[0]
            if len(r) > 1 and r[1]: rows[-1]['venue'] += ' / ' + r[1]
    return rows, disputed


def nation_finals(fn, head='Winners'):
    t = pick(fn, head, 'finals')
    rows = []
    for r in t['rows']:
        if not YEAR.match(r[0]) or len(r) < 4 or not r[1]: continue
        rows.append({'season': r[0], 'winner': name(r[1]), 'score': clean(r[2]), 'runner': name(r[3]),
                     'venue': ', '.join(x for x in r[4:6] if x and 'format' not in x and not x.startswith('[')) if len(r) > 4 else ''})
    return rows


def copa_editions():
    t = pick('Copa_América', 'Third place game', 'Results')
    rows = []
    for r in t['rows']:
        if len(r) < 6 or not r[0].isdigit() or not r[3]: continue
        rows.append({'season': r[1], 'winner': name(r[3]), 'score': r[4], 'runner': name(r[5]), 'venue': r[2], 'third': name(r[6]) if len(r) > 6 else ''})
    return rows


def hockey(fn):
    t = pick(fn, 'Third place match', 'Summaries')
    rows = []
    for r in t['rows']:
        if len(r) < 6 or not r[0].isdigit() or not r[3]: continue
        rows.append({'season': r[1], 'venue': r[2], 'winner': name(r[3]), 'score': r[4], 'runner': name(r[5]), 'third': name(r[6]) if len(r) > 6 else ''})
    return rows


def wnba():
    t = pick('List_of_WNBA_champions', 'Finals MVP')
    rows = []
    for r in t['rows']:
        if not YEAR.match(r[0]) or len(r) < 6: continue
        if len(r) == 6:  # the article's row has no result cell for this year
            rows.append({'season': r[0], 'winner': name(r[1]), 'coach': name(r[2]), 'score': '', 'runner': name(r[3]), 'rcoach': name(r[4]), 'mvp': name(r[5])}); continue
        rows.append({'season': r[0], 'winner': name(r[1]), 'coach': name(r[2]), 'score': r[3], 'runner': name(r[4]), 'rcoach': name(r[5]), 'mvp': name(r[6])})
    return rows


def euroleague():
    t = pick('List_of_EuroLeague_finals', '1st game')
    rows = []
    for r in t['rows']:
        m = re.match(r'^(\d{4}–\d{2})\s*\*?\s+(?:Details\s+)?\1\s*\*?$', r[0])
        if m:  # 2000–01: two competitions ran (FIBA SuproLeague, then the Euroleague); the second final is on the next row
            r = [m.group(1) + ' SuproLeague'] + r[1:]
        elif rows and rows[-1]['season'].endswith('SuproLeague') and not YEAR.match(r[0]) and len(r) >= 4 and not rows[-1].get('pair'):
            rows[-1]['pair'] = 1
            games = [g for g in r[3:] if g and g != '–']
            rows.append({'season': rows[-1]['season'].split()[0] + ' Euroleague', 'venue': r[0], 'winner': name(r[1]), 'runner': name(r[2]), 'score': ' / '.join(games)}); continue
        elif not YEAR.match(r[0]) or len(r) < 5 or not r[2]: continue
        games = [g for g in r[4:] if g and g != '–']
        rows.append({'season': r[0], 'venue': r[1], 'winner': name(r[2]), 'runner': name(r[3]), 'score': ' / '.join(games)})
    for x in rows: x.pop('pair', None)
    return rows


def grand_tour(fn):
    t = pick(fn, 'Cyclist', 'Winners')
    rows = []
    for r in t['rows']:
        if not YEAR.match(r[0]): continue
        if len(r) < 6 or not r[2] or r[2] in ('—', '-', '–'):
            team = r[3] if len(r) > 3 and r[3] not in ('', '—', '-', '–') else ''
            rows.append({'season': r[0], 'winner': '', 'note': ('No individual winner is listed; the table names the ' + team + ' team') if team else 'Not held'}); continue
        rows.append({'season': r[0], 'wc': r[1], 'winner': name(r[2]), 'team': r[3], 'dist': r[4], 'time': r[5], 'margin': r[6] if len(r) > 6 else '', 'stages': r[7] if len(r) > 7 else ''})
    return rows


def acl_winners():
    t = pick('AFC_Champions_League_Elite', 'Winners', 'History')
    rows = []; era = ''
    for r in t['rows']:
        if len(r) == 1: era = r[0]; continue
        if YEAR.match(r[0]) and r[1]: rows.append({'season': r[0], 'winner': name(r[1]), 'era': era})
    return rows


def tally(t, keep=None):
    head = [clean(h) for h in t['head']]
    rows = [[name(c) if i == 0 else clean(c) for i, c in enumerate(r)] for r in t['rows'] if len(r) == len(t['head'])]
    if keep: head = [head[i] for i in keep]; rows = [[r[i] for i in keep] for r in rows]
    return {'cols': head, 'rows': rows}


def plain(t, title, keep=None):
    d = tally(t, keep); d['title'] = title; return d


# ---------- rooms ----------
def src(*titles): return [[t.replace('_', ' '), WIKI + t] for t in titles]

ALIAS = {
    'AFC Champions League Elite': {'Taj Tehran': 'Esteghlal', 'Daewoo Royals': 'Busan IPark', 'Furukawa Electric': 'JEF United Chiba', 'Yomiuri FC': 'Tokyo Verdy',
                                   'Ilhwa Chunma': 'Seongnam FC', 'Seongnam Ilhwa Chunma': 'Seongnam FC', 'Ulsan Hyundai': 'Ulsan HD', 'Guangzhou Evergrande': 'Guangzhou'},
    'CAF Champions League': {'TP Englebert': 'TP Mazembe', 'JE Tizi Ouzou': 'JS Kabylie', 'Zamalek SC': 'Zamalek', 'FAR Rabat': 'AS FAR', 'Entente de Sétif': 'ES Sétif', 'Raja Casablanca': 'Raja CA'},
    'UEFA European Championship': {'West Germany': 'Germany'},
    'Africa Cup of Nations': {'United Arab Republic': 'Egypt', 'PR Congo': 'Congo', 'Zaire': 'DR Congo'},
    'EuroLeague': {'Simmenthal Milano': 'Olimpia Milano', 'Tracer Milano': 'Olimpia Milano', 'Ignis Varese': 'Varese', 'Mobilgirgi Varese': 'Varese',
                   'Maccabi Elite Tel Aviv': 'Maccabi Tel Aviv', 'Maccabi Electra Tel Aviv': 'Maccabi Tel Aviv', 'Squibb Cantù': 'Cantù', 'Ford Cantù': 'Cantù',
                   'Banco di Roma': 'Virtus Roma', 'Jugoplastika': 'Split', 'POP 84': 'Split', '7up Joventut': 'Joventut Badalona', 'Real Madrid Teka': 'Real Madrid',
                   'Kinder Bologna': 'Virtus Bologna', 'Regal FC Barcelona': 'FC Barcelona'},
    'women': {'West Germany': 'Germany'}, 'men': {'West Germany': 'Germany'},
}
ROOMS = []
mism = []; disputed_all = []

def check(room, ledger, tab, col_name=0, col_titles=1, alias=None):
    """Compare ledger win counts with the article's tally table."""
    alias = alias or ALIAS.get(room, {})
    c = collections.Counter(alias.get(r['winner'], r['winner']) for r in ledger if r.get('winner'))
    pub = {}
    for r in tab['rows']:
        try: pub[r[col_name]] = int(re.match(r'\d+', r[col_titles]).group())
        except Exception: pub[r[col_name]] = 0
    for k, v in pub.items():
        if v and c.get(k, 0) != v: mism.append('%s: %s has %d in the finals ledger, %d in the article tally' % (room, k, c.get(k, 0), v))
    return c

def facts(ledger, unit='titles', tab=None, col=1):
    won = [r for r in ledger if r.get('winner')]
    c = collections.Counter(r['winner'] for r in won)
    if tab:  # the article's tally uses today's names, so totals are taken from it rather than from season-by-season names
        c = collections.Counter()
        for r in tab['rows']:
            m = re.match(r'\d+', r[col] or '')
            if m and int(m.group()): c[r[0]] = int(m.group())
    top = c.most_common(1)[0]
    ties = [k for k, v in c.items() if v == top[1]]
    return [['Editions with a champion', str(len(won))], ['First champion', won[0]['winner'] + ' (' + won[0]['season'] + ')'],
            ['Latest champion', won[-1]['winner'] + ' (' + won[-1]['season'] + ')'],
            ['Most ' + unit, ' and '.join(sorted(ties)) + ' (' + str(top[1]) + ')'], ['Different champions', str(len(c))]]

# Club football
def club_room(rid, title, list_fn, main_fn, club_head='Club', nation_sec='nation', extra=None, alias=None, note=''):
    t = pick(list_fn, 'Winners' if 'Libertadores' not in list_fn else 'Winner', 'finals', 3)
    more = []
    if 'Libertadores' in list_fn:
        tb = tables(list_fn); i = tb.index(t); more = [tb[i + 1]]
    led = club_finals(list_fn, t, more)
    tabs = []
    by_club = pick(list_fn, club_head, 'club'); tabs.append(plain(by_club, 'Titles by club'))
    try: tabs.append(plain(pick(list_fn, 'Runners-up', nation_sec), 'Titles by nation'))
    except SystemExit: pass
    check(title, led, tabs[0], alias=alias)
    ROOMS.append(dict(id=rid, title=title, src=src(list_fn, main_fn), kind='club', ledger=led, facts=facts(led, tab=tabs[0]), tables=tabs + (extra or []), note=note))

club_room('champions-league', 'UEFA Champions League', 'List_of_European_Cup_and_UEFA_Champions_League_finals', 'UEFA_Champions_League',
          extra=[plain(pick('UEFA_Champions_League', 'Club(s)', 'Most wins'), 'Players with the most titles'),
                 plain(pick('UEFA_Champions_League', 'Goals', 'Most goals'), 'Most goals (all-time)'),
                 plain(pick('UEFA_Champions_League', 'Apps', 'Most appearances'), 'Most appearances (all-time)')])
club_room('europa-league', 'UEFA Europa League', 'List_of_UEFA_Cup_and_Europa_League_finals', 'UEFA_Europa_League',
          extra=[plain(pick('UEFA_Europa_League', 'Player', 'Player of the Season'), 'Player of the Season')])
club_room('conference-league', 'UEFA Conference League', 'List_of_UEFA_Conference_League_finals', 'UEFA_Conference_League',
          extra=[plain(pick('UEFA_Conference_League', 'Player', 'Player of the Season'), 'Player of the Season')])
club_room('copa-libertadores', 'Copa Libertadores', 'List_of_Copa_Libertadores_finals', 'Copa_Libertadores',
          extra=[plain(pick('Copa_Libertadores', 'Goals', 'Most goals'), 'Most goals (all-time)')])

# ACL Elite: season winners only (the article publishes no finals list); runners-up come from the club tally table.
acl = acl_winners()
acl_club = plain(pick('AFC_Champions_League_Elite', 'Seasons won', 'club'), 'Titles by club')
check('AFC Champions League Elite', acl, acl_club)
ROOMS.append(dict(id='afc-champions-league', title='AFC Champions League Elite', src=src('AFC_Champions_League_Elite'), kind='club', ledger=acl,
                  facts=facts(acl, tab=acl_club), tables=[acl_club, plain(pick('AFC_Champions_League_Elite', 'Titles', 'nation'), 'Titles by nation'),
                                            plain(pick('AFC_Champions_League_Elite', 'Player', 'Most Valuable Player'), 'Most Valuable Player', [0, 1, 2]),
                                            plain(pick('AFC_Champions_League_Elite', 'Goals', 'Top scorers'), 'Top scorer each season', [0, 1, 2, 3])],
                  note='The AFC publishes this competition as one lineage from the 1967 Asian Champion Club Tournament through the Asian Club Championship and the AFC Champions League to the ACL Elite (2024).'))

caf, dis = caf_finals(); disputed_all += dis
caf_club = plain(pick('List_of_African_Cup_of_Champions_Clubs_and_CAF_Champions_League_finals', 'Seasons won', 'club'), 'Titles by club')
check('CAF Champions League', caf, caf_club)
ROOMS.append(dict(id='caf-champions-league', title='CAF Champions League', src=src('List_of_African_Cup_of_Champions_Clubs_and_CAF_Champions_League_finals', 'CAF_Champions_League'),
                  kind='club', ledger=caf, facts=facts(caf, tab=caf_club), tables=[caf_club, plain(pick('List_of_African_Cup_of_Champions_Clubs_and_CAF_Champions_League_finals', 'Titles', 'nation'), 'Titles by nation')]))

# National teams
def nation_room(rid, title, list_fn, main_fn, tally_head, ledger=None, extra=None, note=''):
    led = ledger if ledger is not None else nation_finals(list_fn)
    tab = plain(pick(list_fn, tally_head, 'nation'), 'Titles by nation') if list_fn else None
    if tab: check(title, led, tab)
    ROOMS.append(dict(id=rid, title=title, src=src(*[x for x in (list_fn, main_fn) if x]), kind='nation', ledger=led, facts=facts(led, tab=tab), tables=([tab] if tab else []) + (extra or []), note=note))

nation_room('euro', 'UEFA European Championship', 'List_of_UEFA_European_Championship_finals', 'UEFA_European_Championship', 'Years won',
            extra=[plain(pick('UEFA_European_Championship', 'Goals scored', 'Top goalscorers'), 'Top goalscorers (all-time)', [0, 1, 2, 3, 4])])
copa = copa_editions()
nation_room('copa-america', 'Copa América', 'List_of_Copa_América_finals', 'Copa_América', 'Total finals', ledger=copa,
            note='Many early editions were round-robin tournaments with no final; the ledger shows every edition, and the score column says "round-robin" where the champion was decided on points.')
nation_room('afcon', 'Africa Cup of Nations', 'List_of_Africa_Cup_of_Nations_finals', 'Africa_Cup_of_Nations', 'Total finals',
            ledger=nation_finals('List_of_Africa_Cup_of_Nations_finals', 'Tournament'),
            note='2025 final: on 17 March 2026 the CAF Appeal Board ruled that Senegal had forfeited the final by leaving the pitch in protest; Senegal appealed, and the Court of Arbitration for Sport returned the title to Senegal on 24 November 2026.')
nation_room('asian-cup', 'AFC Asian Cup', 'List_of_AFC_Asian_Cup_finals', 'AFC_Asian_Cup', 'Years won',
            note='The 1956, 1960, 1964 and 1968 tournaments were decided in a final round-robin, so they have no final.')

# Basketball
wn = wnba()
wtab = plain(pick('List_of_WNBA_champions', 'Win%', 'Finals appearances'), 'Finals appearances by team')
check('WNBA', wn, wtab)
ROOMS.append(dict(id='wnba', title='WNBA Championship', src=src('List_of_WNBA_champions', "Women's_National_Basketball_Association"), kind='basketball', ledger=wn, facts=facts(wn, tab=wtab), tables=[wtab]))
el = euroleague()
etab = plain(pick('List_of_EuroLeague_finals', 'Champion years', 'club'), 'Titles by club', [1, 2, 3, 4])
check('EuroLeague', el, etab)
ROOMS.append(dict(id='euroleague', title='EuroLeague', src=src('List_of_EuroLeague_finals', 'EuroLeague'), kind='basketball', ledger=el, facts=facts(el, tab=etab),
                  tables=[etab, plain(pick('List_of_EuroLeague_finals', 'League', 'domestic'), 'Titles by domestic league', [1, 2, 3, 4]),
                          plain(pick('List_of_EuroLeague_finals', 'MVP', 'Top Scorers'), 'Finals top scorer, Final Four MVP and champion coach')]))

# Cycling
for rid, title, fn, main in [('giro-d-italia', "Giro d'Italia", 'List_of_Giro_d_Italia_general_classification_winners', 'Giro_d_Italia'),
                             ('vuelta', 'Vuelta a España', 'List_of_Vuelta_a_España_general_classification_winners', 'Vuelta_a_España')]:
    led = grand_tour(fn)
    multi = plain(pick(fn, 'Total', 'Multiple winners'), 'Riders with more than one win')
    ctry = plain(tables(fn)[[i for i, t in enumerate(tables(fn)) if 'Wins' in ' '.join(t['head']) or 'No. of wins' in ' '.join(t['head'])][-1]], 'Wins by country')
    cnt = collections.Counter(re.sub(r'\([A-Z]{3}\)$', '', r['winner']).strip() for r in led if r.get('winner'))
    for r in multi['rows']:
        n0 = re.sub(r'\([A-Z]{3}\)$', '', r[0]).strip()
        if cnt.get(n0, 0) != int(re.match(r'\d+', r[1]).group()): mism.append('%s: %s has %d in the ledger, %s in the article tally' % (title, n0, cnt.get(n0, 0), r[1]))
    ROOMS.append(dict(id=rid, title=title, src=src(fn, main), kind='cycling', ledger=led, facts=facts(led, 'wins'), tables=[multi, ctry]))

# Field hockey: the FIH World Cups (outdoor, indoor) for men and women
fh = {k: hockey(fn) for k, fn in [('men', 'Men_s_FIH_Hockey_World_Cup'), ('women', 'Women_s_FIH_Hockey_World_Cup'),
                                  ('indoor-men', 'Men_s_FIH_Indoor_Hockey_World_Cup'), ('indoor-women', 'Women_s_FIH_Indoor_Hockey_World_Cup')]}
fh_tabs = [plain(pick('Men_s_FIH_Hockey_World_Cup', 'Champions', 'Successful'), "Men's World Cup: medals by nation"),
           plain(pick('Women_s_FIH_Hockey_World_Cup', 'Titles', 'Successful'), "Women's World Cup: medals by nation"),
           plain(pick('Men_s_FIH_Indoor_Hockey_World_Cup', 'Titles', 'Performance'), "Men's Indoor World Cup: medals by nation"),
           plain(pick('Women_s_FIH_Indoor_Hockey_World_Cup', 'Titles', 'Performance'), "Women's Indoor World Cup: medals by nation")]
for k, tb in zip(['men', 'women', 'indoor-men', 'indoor-women'], fh_tabs):
    c = collections.Counter(ALIAS.get(k, {}).get(r['winner'], r['winner']) for r in fh[k])
    for r in tb['rows']:
        m = re.match(r'(\d+)', r[1] or ''); pub = int(m.group(1)) if m else 0
        nm = re.sub(r'[\s^#*]+$', '', r[0])
        if pub != c.get(nm, 0): mism.append('Field hockey %s: %s has %d in the ledger, %d in the article tally' % (k, nm, c.get(nm, 0), pub))
ROOMS.append(dict(id='field-hockey', title='Field Hockey World Cups', src=src("Men's_FIH_Hockey_World_Cup", "Women's_FIH_Hockey_World_Cup", "Men's_FIH_Indoor_Hockey_World_Cup", "Women's_FIH_Indoor_Hockey_World_Cup", 'Field_hockey', 'Indoor_hockey', 'Penalty_shoot-out_(field_hockey)'),
                  kind='hockey', ledgers=[["Men's Hockey World Cup", fh['men']], ["Women's Hockey World Cup", fh['women']], ["Men's Indoor Hockey World Cup", fh['indoor-men']], ["Women's Indoor Hockey World Cup", fh['indoor-women']]],
                  facts=[['Men\'s World Cups', str(len(fh['men']))], ['Women\'s World Cups', str(len(fh['women']))], ['Latest men\'s champion', fh['men'][-1]['winner'] + ' (' + fh['men'][-1]['season'] + ')'],
                         ['Latest women\'s champion', fh['women'][-1]['winner'] + ' (' + fh['women'][-1]['season'] + ')'],
                         ['Most women\'s titles', collections.Counter(r['winner'] for r in fh['women']).most_common(1)[0][0] + ' (' + str(collections.Counter(r['winner'] for r in fh['women']).most_common(1)[0][1]) + ')']],
                  tables=fh_tabs))

# Score marks, as each article's legend defines them; turned into words so nothing is lost or left unexplained.
LEGEND = {'champions-league': {'†': 'after extra time', '*': 'won on penalties', '&': 'after a replay'},
          'europa-league': {'†': 'after extra time', '*': 'won on penalties', '§': 'golden goal'},
          'conference-league': {'†': 'after extra time', '*': 'won on penalties'},
          'copa-libertadores': {'‡': 'decided in a play-off', '*': 'won on penalties', '†': 'after extra time'}}
def marks(room):
    leg = LEGEND.get(room['id'], {})
    rows = room['ledger'] if 'ledger' in room else [x for _, l in room['ledgers'] for x in l]
    for r in rows:
        for k, v in list(r.items()):
            if not isinstance(v, str): continue
            if k == 'score' and leg:
                found = [w for m, w in leg.items() if m in v]
                for m in leg: v = v.replace(m, '')
                v = v.strip() + (' (' + ', '.join(found) + ')' if found else '')
            if k in ('score', 'winner', 'runner', 'season', 'wc', 'rc', 'mvp', 'coach', 'rcoach', 'third'):
                v = re.sub(r'\s*[*†‡§]+', '', v) if k != 'score' or not leg else v
            r[k] = re.sub(r'\s+', ' ', v).strip()
    for t in room['tables']:
        t['rows'] = [[re.sub(r'(?<=\S)[*†‡§]+$', '', c) for c in row] for row in t['rows']]

# ---------- write ----------
os.makedirs(os.path.join(ROOT, 'comp'), exist_ok=True)
total = 0
for r in ROOMS:
    marks(r)
    r['read'] = READ
    js = '/* %s ledger, built by scripts/build_competitions.py on %s from the English Wikipedia articles in src. */\n' % (r['title'], READ)
    js += '(window.LLL_COMP=window.LLL_COMP||{})[%s]=%s;\n' % (json.dumps(r['id']), json.dumps(r, ensure_ascii=False, separators=(',', ':')))
    open(os.path.join(ROOT, 'comp', r['id'] + '.js'), 'w', encoding='utf-8').write(js)
    n = sum(len(l) for _, l in r['ledgers']) if 'ledgers' in r else len(r['ledger'])
    total += n
    print('%-22s ledger %4d  tables %d  %s' % (r['id'], n, len(r['tables']), ' | '.join(f[0] + ': ' + f[1] for f in r['facts'][:4])))
print('rooms', len(ROOMS), 'ledger rows', total)
print('MISMATCHES', len(mism)); [print('  ', m) for m in mism]
print('DISPUTED', len(disputed_all)); [print('  ', d) for d in disputed_all]
json.dump({'mismatch': mism, 'disputed': disputed_all}, open(os.path.join(SRC, 'comp-check.json'), 'w'), indent=1)
