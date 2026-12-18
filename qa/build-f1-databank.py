#!/usr/bin/env python3
"""Compile the open F1DB dataset (CC BY 4.0, https://github.com/f1db/f1db) into the F1 Databank data files.
usage: build-f1-databank.py <dir with f1db-*.csv>
Writes f1-databank-data.js (core tables, standings, computed record book) and f1-results-<decade>.js (every race classification)."""
import csv, json, os, sys, collections, datetime
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/f1dl/x'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

def rd(name):
    with open(os.path.join(SRC, 'f1db-%s.csv' % name), encoding='utf8') as f:
        return list(csv.DictReader(f))
def num(v, t=int):
    try: return t(v) if v not in ('', None) else None
    except ValueError: return None

drivers = rd('drivers'); cons = rd('constructors'); circs = rd('circuits'); races = rd('races'); res = rd('races-race-results')
gps = {g['id']: g for g in rd('grands-prix')}; countries = {c['id']: c for c in rd('countries')}
sdrv = rd('seasons-driver-standings'); scon = rd('seasons-constructor-standings'); eng = rd('engine-manufacturers')
fl = rd('races-fastest-laps')
di = {d['id']: i for i, d in enumerate(drivers)}; ci = {c['id']: i for i, c in enumerate(cons)}; xi = {c['id']: i for i, c in enumerate(circs)}
races.sort(key=lambda r: (int(r['year']), int(r['round'])))
rinfo = {r['id']: r for r in races}
byrace = collections.defaultdict(list)
for r in res: byrace[r['raceId']].append(r)
for k in byrace: byrace[k].sort(key=lambda r: int(r['positionDisplayOrder']))

# ---- per-driver / constructor years
dy = collections.defaultdict(lambda: collections.defaultdict(lambda: {'cons': [], 'races': 0, 'wins': 0, 'pods': 0, 'pts': 0.0}))
cy = collections.defaultdict(lambda: collections.defaultdict(lambda: {'races': 0, 'wins': 0, 'pods': 0, 'pts': 0.0}))
winner = {}; pole = {}; flap = {}; podium = {}
for rid, rows in byrace.items():
    y = int(rinfo[rid]['year'])
    pod = []
    for r in rows:
        d = r['driverId']; c = r['constructorId']; p = num(r['positionNumber']); pts = num(r['points'], float) or 0.0
        s = dy[d][y]; s['races'] += 1; s['pts'] += pts
        if c not in s['cons']: s['cons'].append(c)
        cs = cy[c][y]; cs['races'] += 1; cs['pts'] += pts
        if p == 1: winner[rid] = r; s['wins'] += 1; cs['wins'] += 1
        if p and p <= 3: s['pods'] += 1; cs['pods'] += 1; pod.append(r)
        if r['polePosition'] == 'true': pole[rid] = r
        if r['fastestLap'] == 'true': flap[rid] = r
    podium[rid] = pod
# fastest-lap file as fallback
for r in fl:
    if r['positionNumber'] == '1' and r['raceId'] not in flap: flap[r['raceId']] = r
dstand = collections.defaultdict(dict); cstand = collections.defaultdict(dict); champ = {}; cchamp = {}
for s in sdrv:
    y = int(s['year']); dstand[y][s['driverId']] = (num(s['positionNumber']), num(s['points'], float))
    if s['championshipWon'] == 'true': champ[y] = (s['driverId'], num(s['points'], float))
for s in scon:
    y = int(s['year']); cstand[y][s['constructorId']] = (num(s['positionNumber']), num(s['points'], float))
    if s['championshipWon'] == 'true': cchamp[y] = (s['constructorId'], num(s['points'], float))
years = sorted({int(r['year']) for r in races})

def yr_range(ys): return (min(ys), max(ys)) if ys else (None, None)
def f(v, t=int): return num(v, t)

# ---- tables
drow = []
for d in drivers:
    ys = list(dy[d['id']].keys()); a, b = yr_range(ys)
    drow.append([d['id'], d['name'] or d['fullName'], d['countryOfBirthCountryId'] and d['nationalityCountryId'], d['dateOfBirth'], d['dateOfDeath'], d['placeOfBirth'], d['abbreviation'], d['permanentNumber'],
                 f(d['totalRaceStarts']) or 0, f(d['totalRaceEntries']) or 0, f(d['totalRaceWins']) or 0, f(d['totalPodiums']) or 0, f(d['totalPolePositions']) or 0, f(d['totalFastestLaps']) or 0,
                 f(d['totalChampionshipWins']) or 0, f(d['totalPoints'], float) or 0, f(d['bestRaceResult']), f(d['bestStartingGridPosition']), a, b, f(d['totalRaceLaps']) or 0, f(d['bestChampionshipPosition'])])
crow = []
for c in cons:
    ys = list(cy[c['id']].keys()); a, b = yr_range(ys)
    crow.append([c['id'], c['name'], c['fullName'], c['countryId'], f(c['totalRaceStarts']) or 0, f(c['totalRaceEntries']) or 0, f(c['totalRaceWins']) or 0, f(c['totalPodiums']) or 0,
                 f(c['totalPolePositions']) or 0, f(c['totalFastestLaps']) or 0, f(c['totalChampionshipWins']) or 0, f(c['totalPoints'], float) or 0, f(c['bestRaceResult']), a, b, f(c['bestChampionshipPosition']), f(c['total1And2Finishes']) or 0])
cirow = []
for c in circs:
    rs = [r for r in races if r['circuitId'] == c['id']]; ys = [int(r['year']) for r in rs]; a, b = yr_range(ys)
    cirow.append([c['id'], c['name'], c['fullName'], c['type'], c['direction'], c['placeName'], c['countryId'], f(c['latitude'], float), f(c['longitude'], float), f(c['length'], float), f(c['turns']), len(rs), a, b])
used_c = {r[2] for r in drow} | {r[3] for r in crow} | {r[6] for r in cirow}
natmap = {k: [countries[k]['name'], countries[k]['demonym']] for k in used_c if k in countries}
seasons = []
for y in years:
    rs = [r for r in races if int(r['year']) == y]
    seasons.append([y, len(rs), di[champ[y][0]] if y in champ else -1, champ[y][1] if y in champ else None, ci[cchamp[y][0]] if y in cchamp else -1, cchamp[y][1] if y in cchamp else None])
rrow = []
for r in races:
    rid = r['id']; w = winner.get(rid); p = pole.get(rid); fa = flap.get(rid); pod = podium.get(rid, [])
    rrow.append([int(rid), int(r['year']), int(r['round']), r['date'], r['grandPrixId'], xi.get(r['circuitId'], -1), di[w['driverId']] if w else -1, ci[w['constructorId']] if w else -1,
                 di[p['driverId']] if p else -1, di[fa['driverId']] if fa else -1, f(r['laps']), di[pod[1]['driverId']] if len(pod) > 1 else -1, di[pod[2]['driverId']] if len(pod) > 2 else -1, r['officialName'], r['time'] or ''])
stand = {}
for y in years:
    dd = sorted(dstand[y].items(), key=lambda kv: (kv[1][0] or 99))
    cc = sorted(cstand[y].items(), key=lambda kv: (kv[1][0] or 99))
    def lastcon(d):
        for r in reversed([r for r in races if int(r['year']) == y]):
            for x in byrace.get(r['id'], []):
                if x['driverId'] == d: return ci[x['constructorId']]
        return -1
    stand[y] = {'d': [[di[k], lastcon(k), v[1], v[0], dy[k][y]['wins'] if y in dy[k] else 0] for k, v in dd],
                'c': [[ci[k], v[1], v[0], cy[k][y]['wins'] if y in cy[k] else 0] for k, v in cc]}
dseas = {}
for d, ysd in dy.items():
    dseas[di[d]] = [[y, [ci[c] for c in s['cons']], s['races'], s['wins'], s['pods'], round(s['pts'], 1), dstand[y].get(d, (None, None))[0]] for y, s in sorted(ysd.items())]
cseas = {}
for c, ysd in cy.items():
    cseas[ci[c]] = [[y, s['races'], s['wins'], s['pods'], round(s['pts'], 1), cstand[y].get(c, (None, None))[0]] for y, s in sorted(ysd.items())]
engrow = [[e['id'], e['name'], e['countryId'], f(e['totalRaceStarts']) or 0, f(e['totalRaceWins']) or 0, f(e['totalPodiums']) or 0, f(e['totalPolePositions']) or 0, f(e['totalChampionshipWins']) or 0, f(e['totalPoints'], float) or 0, f(e['bestRaceResult'])] for e in eng]
# circuit extras: fastest recorded race lap per circuit (race fastest-lap file) and winners list
fastest_by_circ = {}
for r in fl:
    if r['positionNumber'] != '1' or not r['timeMillis']: continue
    rc = rinfo.get(r['raceId']);
    if not rc: continue
    c = rc['circuitId']; ms = int(r['timeMillis']); lyt = rc['circuitLayoutId']
    k = (c, lyt)
    if k not in fastest_by_circ or ms < fastest_by_circ[k][0]: fastest_by_circ[k] = (ms, r['time'], di[r['driverId']], int(rc['year']), r['lap'])
circfast = {}
for (c, lyt), v in fastest_by_circ.items():
    cur = circfast.get(xi[c])
    # keep the layout currently used most recently
    circfast.setdefault(xi[c], {})[lyt] = v
circfast_out = {}
for k, d in circfast.items():
    lyt = max(d.items(), key=lambda kv: kv[1][3])
    circfast_out[k] = [lyt[1][1], lyt[1][2], lyt[1][3], lyt[0]]

# ---- records (computed)
def dn(i): return drivers[i]['name'] or drivers[i]['fullName']
RECS = []
def add(sec, rec, kind, hid, val, st=''):
    RECS.append([sec, rec, kind, hid, val, st])
def top(rows, key, n=1):
    rows = sorted(rows, key=key, reverse=True); out = []
    if not rows: return out
    best = key(rows[0])
    return [r for r in rows if key(r) == best][:3]
dobj = {r[0]: r for r in drow}
def tdrv(sec, rec, idx, label=None):
    best = max(r[idx] for r in drow)
    for r in [r for r in drow if r[idx] == best][:3]: add(sec, rec, 'd', r[0], str(best))
tdrv('Wins', 'Most Grand Prix wins', 10)
# wins in a season
best = (0, None, None)
sw = [(s['wins'], d, y) for d, ysd in dy.items() for y, s in ysd.items()]
mx = max(sw)[0]
for w, d, y in sorted([x for x in sw if x[0] == mx], key=lambda x: x[2]): add('Wins', 'Most wins in a season', 'd', d, str(w), '%d · %d races' % (y, sum(1 for r in races if int(r['year']) == y)))
# consecutive wins (chronological over all races)
def streaks(cond_key):
    best = {}; cur_k = None; cur_n = 0; cur_start = None; out = []
    prev = None
    for r in races:
        w = cond_key(r)
        if w is not None and w == prev: cur_n += 1
        else:
            prev = w; cur_n = 1 if w is not None else 0; cur_start = r
        if w is not None: out.append((cur_n, w, cur_start, r))
    return out
sk = streaks(lambda r: (winner[r['id']]['driverId'] if r['id'] in winner else None))
mx = max(s[0] for s in sk)
seen = set()
for n, w, a, b in sk:
    if n == mx and (w, a['id']) not in seen:
        seen.add((w, a['id'])); add('Wins', 'Most consecutive wins', 'd', w, str(n), '%d %s GP – %d %s GP' % (int(a['year']), gps[a['grandPrixId']]['name'], int(b['year']), gps[b['grandPrixId']]['name']))
# win rate career (min 20 starts)
elig = [r for r in drow if r[8] >= 20 and r[10] > 0]
b = max(elig, key=lambda r: r[10] / r[8]); add('Wins', 'Highest career win rate (min. 20 starts)', 'd', b[0], '%.1f%%' % (100 * b[10] / b[8]), '%d wins in %d starts' % (b[10], b[8]))
# wins at one circuit
cw = collections.Counter(); cwc = collections.Counter()
for rid, w in winner.items():
    cw[(w['driverId'], rinfo[rid]['circuitId'])] += 1
(dd0, cc0), n0 = cw.most_common(1)[0]
for (dd, cc), n in cw.items():
    if n == n0: add('Wins', 'Most wins at one circuit', 'd', dd, str(n), circs[xi[cc]]['name'])
dw = collections.Counter(); wc = collections.Counter()
for rid, w in winner.items(): wc[(w['driverId'], w['constructorId'])] += 1
(dd0, cc0), n0 = wc.most_common(1)[0]
for (dd, cc), n in wc.items():
    if n == n0: add('Wins', 'Most wins with one team', 'd', dd, str(n), cons[ci[cc]]['name'])
# wins from pole
wp = collections.Counter(w['driverId'] for rid, w in winner.items() if rid in pole and pole[rid]['driverId'] == w['driverId'])
for d, n in wp.most_common(1): add('Wins', 'Most wins from pole position', 'd', d, str(n))
# wins from furthest back
fb = max(((num(w['gridPositionNumber']) or 0), rid, w) for rid, w in winner.items() if num(w['gridPositionNumber']))
add('Wins', 'Win from furthest back on the grid', 'd', fb[2]['driverId'], 'P%d' % fb[0], '%d %s GP · %s' % (int(rinfo[fb[1]]['year']), gps[rinfo[fb[1]]['grandPrixId']]['name'], cons[ci[fb[2]['constructorId']]]['name']))
# seasons with a win / consecutive
sy = collections.defaultdict(set)
for rid, w in winner.items(): sy[w['driverId']].add(int(rinfo[rid]['year']))
d, s = max(sy.items(), key=lambda kv: len(kv[1])); add('Wins', 'Most seasons with a win', 'd', d, str(len(s)))
# Poles
tdrv('Poles & Qualifying', 'Most pole positions', 12)
sp = [(sum(1 for rid, p in pole.items() if p['driverId'] == d and int(rinfo[rid]['year']) == y), d, y) for d, ysd in dy.items() for y in ysd]
mx = max(sp)[0]
for n, d, y in sorted([x for x in sp if x[0] == mx], key=lambda x: x[2]): add('Poles & Qualifying', 'Most poles in a season', 'd', d, str(n), str(y))
spk = streaks(lambda r: (pole[r['id']]['driverId'] if r['id'] in pole else None)); mx = max(s[0] for s in spk)
seen = set()
for n, w, a, b in spk:
    if n == mx and (w, a['id']) not in seen:
        seen.add((w, a['id'])); add('Poles & Qualifying', 'Most consecutive poles', 'd', w, str(n), '%d %s GP – %d %s GP' % (int(a['year']), gps[a['grandPrixId']]['name'], int(b['year']), gps[b['grandPrixId']]['name']))
# Podiums & points
tdrv('Podiums & Points', 'Most podiums', 11); tdrv('Podiums & Points', 'Most career points', 15)
sp = [(dy[d][y]['pods'], d, y) for d in dy for y in dy[d]]; mx = max(sp)[0]
for n, d, y in sorted([x for x in sp if x[0] == mx], key=lambda x: x[2]): add('Podiums & Points', 'Most podiums in a season', 'd', d, str(n), str(y))
sp = [(v[1], d, y) for y in dstand for d, v in dstand[y].items() if v[1] is not None]; mx = max(sp)[0]
for n, d, y in [x for x in sp if x[0] == mx]: add('Podiums & Points', 'Most points in a season', 'd', d, ('%g' % n), str(y))
# Fastest laps
tdrv('Fastest Laps', 'Most fastest laps', 13)
# Championships
tdrv('Championships', 'Most Drivers\' Championships', 14)
cc2 = collections.Counter(c for c, p in cchamp.values()); n0 = cc2.most_common(1)[0][1]
for c, n in cc2.items():
    if n == n0: add('Championships', 'Most Constructors\' Championships', 'c', c, str(n))
# youngest / oldest
def age(dob, on):
    a = datetime.date.fromisoformat(dob); b = datetime.date.fromisoformat(on)
    y = b.year - a.year - ((b.month, b.day) < (a.month, a.day));
    d = (b - a).days - int(y * 365.2425); return y, (b - a).days
def agetxt(days):
    y = int(days // 365.2425); rem = days - y * 365.2425; return '%dy %dd' % (y, int(rem))
def extreme(rows, ev, fn, sec, rec):
    best = fn(rows)
    out = []
    return best
wins_list = [(winner[rid]['driverId'], rinfo[rid]['date'], rid) for rid in winner]
ages = [((datetime.date.fromisoformat(d) - datetime.date.fromisoformat(dobj[dr][3])).days, dr, rid) for dr, d, rid in wins_list if dobj[dr][3]]
a = min(ages); add('Age', 'Youngest Grand Prix winner', 'd', a[1], agetxt(a[0]), '%d %s GP' % (int(rinfo[a[2]]['year']), gps[rinfo[a[2]]['grandPrixId']]['name']))
a = max(ages); add('Age', 'Oldest Grand Prix winner', 'd', a[1], agetxt(a[0]), '%d %s GP' % (int(rinfo[a[2]]['year']), gps[rinfo[a[2]]['grandPrixId']]['name']))
cages = []
for y, (d, p) in champ.items():
    cy_end = max(r['date'] for r in races if int(r['year']) == y)
    if dobj[d][3]: cages.append(((datetime.date.fromisoformat(cy_end) - datetime.date.fromisoformat(dobj[d][3])).days, d, y))
a = min(cages); add('Age', 'Youngest World Champion', 'd', a[1], agetxt(a[0]), '%d (at the final race)' % a[2])
a = max(cages); add('Age', 'Oldest World Champion', 'd', a[1], agetxt(a[0]), '%d (at the final race)' % a[2])
pa = [((datetime.date.fromisoformat(rinfo[rid]['date']) - datetime.date.fromisoformat(dobj[p['driverId']][3])).days, p['driverId'], rid) for rid, p in pole.items() if dobj[p['driverId']][3]]
a = min(pa); add('Age', 'Youngest pole sitter', 'd', a[1], agetxt(a[0]), '%d %s GP' % (int(rinfo[a[2]]['year']), gps[rinfo[a[2]]['grandPrixId']]['name']))
st = []
first_race = {}
for rid in sorted(byrace, key=lambda k: (int(rinfo[k]['year']), int(rinfo[k]['round']))):
    for r in byrace[rid]:
        if r['positionText'] not in ('DNS', 'DNQ', 'DNPQ', 'EX', 'DNP') and r['driverId'] not in first_race: first_race[r['driverId']] = rid
st = [((datetime.date.fromisoformat(rinfo[rid]['date']) - datetime.date.fromisoformat(dobj[d][3])).days, d, rid) for d, rid in first_race.items() if dobj[d][3]]
a = min(st); add('Age', 'Youngest Grand Prix starter', 'd', a[1], agetxt(a[0]), '%d %s GP' % (int(rinfo[a[2]]['year']), gps[rinfo[a[2]]['grandPrixId']]['name']))
# Career
tdrv('Career', 'Most Grand Prix starts', 8)
ns = [(len(dy[d]), d) for d in dy]; mx = max(ns)[0]
for n, d in [x for x in ns if x[0] == mx][:3]: add('Career', 'Most seasons contested', 'd', d, str(n))
tdrv('Career', 'Most laps raced', 20)
# Finishes
rt = collections.Counter(); fin = collections.Counter()
for rid, rows in byrace.items():
    for r in rows:
        if r['positionText'] == 'DNF': rt[r['driverId']] += 1
        if num(r['positionNumber']) and r['positionText'].isdigit(): fin[r['driverId']] += 1
d, n = rt.most_common(1)[0]; add('Finishes & Retirements', 'Most retirements', 'd', d, str(n))
d, n = fin.most_common(1)[0]; add('Finishes & Retirements', 'Most classified finishes', 'd', d, str(n))
sw = [(r[8], r[0]) for r in drow if r[10] == 0]; n, d = max(sw); add('Finishes & Retirements', 'Most starts without a win', 'd', d, str(n))
# closest finish
cl = []
for rid, rows in byrace.items():
    if len(rows) > 1 and rows[0]['positionNumber'] == '1' and rows[1]['gapMillis']:
        cl.append((int(rows[1]['gapMillis']), rid, rows[0]['driverId'], rows[1]['driverId']))
cl = [x for x in cl if x[0] > 0]
if cl:
    g, rid, w1, w2 = min(cl); add('Finishes & Retirements', 'Closest finish (winner’s margin)', 'd', w1, '%.3f s' % (g / 1000), '%d %s GP · ahead of %s' % (int(rinfo[rid]['year']), gps[rinfo[rid]['grandPrixId']]['name'], dn(di[w2])))
# Constructors
def tcon(sec, rec, idx):
    best = max(r[idx] for r in crow)
    for r in [r for r in crow if r[idx] == best][:3]: add(sec, rec, 'c', r[0], str(best))
tcon('Constructors', 'Most Grand Prix wins', 6); tcon('Constructors', 'Most podiums', 7); tcon('Constructors', 'Most pole positions', 8); tcon('Constructors', 'Most Grand Prix starts', 4)
cs = [(v['wins'], c, y) for c in cy for y, v in cy[c].items()]; mx = max(cs)[0]
for n, c, y in sorted([x for x in cs if x[0] == mx], key=lambda x: x[2]): add('Constructors', 'Most wins in a season', 'c', c, str(n), str(y))
tcon('Constructors', 'Most 1-2 finishes', 16)
# Nations
nw = collections.Counter(); nt = collections.Counter(); np_ = collections.Counter(); nd = collections.Counter()
for r in drow:
    nw[r[2]] += r[10]; np_[r[2]] += r[12]; nd[r[2]] += r[14]
for n, lab, ctr in (('Nations', 'Most Grand Prix wins by drivers of one nation', nw), ('Nations', 'Most pole positions by one nation', np_), ('Nations', 'Most Drivers\' Championships by one nation', nd)):
    k, v = ctr.most_common(1)[0]; add(n, lab, 'n', k, str(v))
# Races
fs = [(len(byrace.get(r['id'], [])), r) for r in races]; n, r = max(fs, key=lambda x: x[0]); add('Races', 'Largest field in a race', 'r', int(r['id']), str(n), '%d %s GP' % (int(r['year']), gps[r['grandPrixId']]['name']))
lr = [(f(r['laps']) or 0, r) for r in races]; n, r = max(lr, key=lambda x: x[0]); add('Races', 'Most laps in a Grand Prix', 'r', int(r['id']), str(n), '%d %s GP' % (int(r['year']), gps[r['grandPrixId']]['name']))
yr = collections.Counter(int(r['year']) for r in races); y, n = yr.most_common(1)[0]; add('Seasons', 'Most races in a season', 's', y, str(n), str(y))
n, y = min((v, k) for k, v in yr.items()); add('Seasons', 'Fewest races in a season', 's', y, str(n), str(y))
cr = sorted(circs, key=lambda c: -(f(c['totalRacesHeld']) or 0))[0]; add('Circuits', 'Most Grands Prix hosted', 'x', cr['id'], str(f(cr['totalRacesHeld'])))
lg = max(circs, key=lambda c: f(c['length'], float) or 0); add('Circuits', 'Longest circuit', 'x', lg['id'], '%.3f km' % f(lg['length'], float))
sh = min([c for c in circs if f(c['length'], float)], key=lambda c: f(c['length'], float)); add('Circuits', 'Shortest circuit', 'x', sh['id'], '%.3f km' % f(sh['length'], float))
# Sections order
secs = []
for r in RECS:
    if r[0] not in secs: secs.append(r[0])

# ---- leaderboards: top 25 per stat
def lb(idx, floor=1, fmt=None):
    rows = sorted([r for r in drow if r[idx] >= floor], key=lambda r: (-r[idx], r[1]))[:25]
    return [[di[r[0]], r[idx]] for r in rows]
LB = {'wins': ['Race wins', 'd', lb(10)], 'poles': ['Pole positions', 'd', lb(12)], 'podiums': ['Podiums', 'd', lb(11)], 'points': ['Career points', 'd', lb(15)],
      'fastest-laps': ['Fastest laps', 'd', lb(13)], 'titles': ['World Championships', 'd', lb(14)], 'starts': ['Grand Prix starts', 'd', lb(8)], 'laps': ['Laps raced', 'd', lb(20)]}
def lbc(idx):
    rows = sorted([r for r in crow if r[idx] > 0], key=lambda r: (-r[idx], r[1]))[:25]; return [[ci[r[0]], r[idx]] for r in rows]
LB.update({'team-wins': ['Constructor wins', 'c', lbc(6)], 'team-poles': ['Constructor poles', 'c', lbc(8)], 'team-podiums': ['Constructor podiums', 'c', lbc(7)], 'team-titles': ['Constructor titles', 'c', lbc(10)], 'team-starts': ['Constructor starts', 'c', lbc(4)]})
cw2 = collections.Counter(c for c in (circs[xi[rinfo[rid]['circuitId']]]['id'] for rid in winner));
LB['circuit-races'] = ['Races hosted by a circuit', 'x', [[xi[c['id']], f(c['totalRacesHeld']) or 0] for c in sorted(circs, key=lambda c: -(f(c['totalRacesHeld']) or 0))[:25]]]
nat_w = [[k, v] for k, v in nw.most_common(25)]; LB['nation-wins'] = ['Wins by driver nationality', 'n', nat_w]

through = '%d %s GP (round %d)' % (int(races[-1]['year']), gps[races[-1]['grandPrixId']]['name'], int(races[-1]['round']))
# latest completed race = last race with results
done = [r for r in races if byrace.get(r['id'])]; last = done[-1]; upcoming = [r for r in races if not byrace.get(r['id'])]
through = '%d %s GP (round %d)' % (int(last['year']), gps[last['grandPrixId']]['name'], int(last['round']))
data = {'through': through, 'built': '2026-12-08', 'source': 'F1DB (f1db/f1db), CC BY 4.0', 'nat': natmap, 'gps': {k: [g['name'], g['countryId']] for k, g in gps.items()},
        'drivers': drow, 'cons': crow, 'circ': cirow, 'races': rrow, 'seasons': seasons, 'stand': stand, 'dseas': dseas, 'cseas': cseas, 'eng': engrow,
        'circfast': circfast_out, 'records': RECS, 'recsecs': secs, 'lb': LB, 'next': [[int(r['id']), int(r['year']), int(r['round']), r['date'], r['grandPrixId']] for r in upcoming]}
js = '/* F1 Databank data. Generated by qa/build-f1-databank.py from the open F1DB dataset (https://github.com/f1db/f1db, CC BY 4.0). Results run through %s. Records and leaderboards are computed from it. */\nwindow.LLL_F1DB=%s;\n' % (through, json.dumps(data, ensure_ascii=False, separators=(',', ':')))
open(os.path.join(OUT, 'f1-databank-data.js'), 'w', encoding='utf8').write(js)
# ---- per-decade full classifications
dec = collections.defaultdict(dict)
for rid, rows in byrace.items():
    y = int(rinfo[rid]['year']); out = []
    for r in rows:
        out.append([r['positionText'], di[r['driverId']], ci[r['constructorId']], f(r['laps']), (r['time'] or r['gap'] or ''), f(r['gridPositionNumber']), num(r['points'], float) or 0, r['reasonRetired'] or '', (r['driverNumber'] or '')])
    dec[(y // 10) * 10][int(rid)] = out
for d, m in sorted(dec.items()):
    open(os.path.join(OUT, 'f1-results-%ds.js' % d), 'w', encoding='utf8').write('window.LLL_F1R=window.LLL_F1R||{};Object.assign(window.LLL_F1R,%s);\n' % json.dumps(m, ensure_ascii=False, separators=(',', ':')))
print('ok', through, 'drivers', len(drow), 'cons', len(crow), 'circuits', len(cirow), 'races', len(rrow), 'records', len(RECS), 'sections', len(secs))
print(os.path.getsize(os.path.join(OUT, 'f1-databank-data.js')) // 1024, 'KB core;', sorted(dec))
