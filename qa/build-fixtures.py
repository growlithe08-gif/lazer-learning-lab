#!/usr/bin/env python3
"""T9b: compile openfootball football.json fixtures (public domain, CC0, https://github.com/openfootball/football.json)
into one lazy-loaded file per league: fixtures-<code>.js.
usage: build-fixtures.py <dir with <season>.<league>.json files>
Each season keeps every match in calendar order, so the room can list the exact order in which every club met its opponents.
Matches dated before the release day with no score in the source are marked unscored (shown as Not yet sourced), never guessed."""
import json, os, re, sys, glob
SRC = sys.argv[1]
TODAY = '2026-12-10'
LEAGUES = {
    'en.1': ('premier-league', 'Premier League'), 'en.2': ('efl-championship', 'EFL Championship'),
    'en.3': ('efl-league-one', 'EFL League One'), 'en.4': ('efl-league-two', 'EFL League Two'),
    'es.1': ('la-liga', 'La Liga'), 'it.1': ('serie-a', 'Serie A'), 'de.1': ('bundesliga', 'Bundesliga'), 'fr.1': ('ligue-1', 'Ligue 1'),
}
NOTES = {
    ('ligue-1', '2019-20'): 'The season was stopped in March 2020 because of the COVID-19 pandemic and ended on 30 April 2020 with the table decided on points per game; the remaining fixtures were never played.',
    ('efl-league-one', '2019-20'): 'The regular season was cut short in 2020 because of the COVID-19 pandemic and final places were decided on points per game.',
    ('efl-league-two', '2019-20'): 'The regular season was cut short in 2020 because of the COVID-19 pandemic and final places were decided on points per game.',
    ('efl-championship', '2019-20'): 'Play was paused from March to June 2020 because of the COVID-19 pandemic and the season was completed behind closed doors.',
}
def clean(n):
    return re.sub(r'\s+(FC|CF|AFC|SC|AC)$', '', n.strip())
def score(s):
    if not s: return None
    if isinstance(s, dict):
        s = s.get('ft') or s.get('et') or None
    if isinstance(s, list) and len(s) == 2 and all(isinstance(x, int) for x in s): return s
    return None
out = {}
for f in sorted(glob.glob(os.path.join(SRC, '*.json'))):
    season, lg = os.path.basename(f)[:-5].split('.', 1)
    if lg not in LEAGUES: continue
    d = json.load(open(f, encoding='utf8'))
    ms = d.get('matches') or []
    teams = sorted({clean(m['team1']) for m in ms} | {clean(m['team2']) for m in ms})
    ti = {t: i for i, t in enumerate(teams)}
    rows = []
    for m in ms:
        rnd = re.search(r'\d+', m.get('round') or '')
        sc = score(m.get('score'))
        date = m.get('date') or ''
        state = 'p' if sc else ('u' if date and date < TODAY else 'f')  # played / unscored past / future
        rows.append([int(rnd.group()) if rnd else 0, date.replace('-', ''), ti[clean(m['team1'])], ti[clean(m['team2'])]] + (sc if sc else [state]))
    # the source sometimes repeats a fixture without its score; keep the scored copy (play-off legs are never dropped)
    seen = {}
    for r in rows: seen.setdefault((r[2], r[3]), []).append(r)
    drop = set()
    for k, rs in seen.items():
        if len(rs) > 1:
            scored = [r for r in rs if len(r) == 6]
            un = [r for r in rs if len(r) == 5]
            if scored: drop.update(id(r) for r in un)
            elif un: drop.update(id(r) for r in un[1:])
    rows = [r for r in rows if id(r) not in drop]
    rows.sort(key=lambda r: (r[1], r[0]))
    code = LEAGUES[lg][0]
    out.setdefault(code, {'name': LEAGUES[lg][1], 'seasons': {}})['seasons'][season] = {'title': d.get('name', ''), 'teams': teams, 'm': rows, 'note': NOTES.get((code, season), '')}
os.makedirs('.', exist_ok=True)
for code, v in out.items():
    v['source'] = 'openfootball football.json (public domain, CC0), read 10 December 2026'
    js = ('/* Every match of every season in calendar order, %s. Built by qa/build-fixtures.py from openfootball football.json (CC0).\n'
          '   m rows: [round, yyyymmdd, home team index, away team index, home goals, away goals] or [.., state] with state p/u/f: '
          'u = dated before 10 December 2026 but no score in the source (Not yet sourced), f = still to be played. */\n'
          'window.LLL_FIXTURES=window.LLL_FIXTURES||{};window.LLL_FIXTURES[%s]=%s;\n') % (v['name'], json.dumps(code), json.dumps(v, ensure_ascii=False, separators=(',', ':')))
    open('fixtures-%s.js' % code, 'w', encoding='utf8').write(js)
    print(code, len(v['seasons']), 'seasons', sum(len(s['m']) for s in v['seasons'].values()), 'matches', len(js) // 1024, 'KB')
