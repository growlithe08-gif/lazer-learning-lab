#!/usr/bin/env python3
"""Extended F1 profiles from the open F1DB dataset (CC BY 4.0): per-driver and per-constructor career profiles,
per-circuit profiles, sprint weekends. Writes f1-profiles-data.js (lazy loaded by f1-databank.js).
usage: build-f1-profiles.py <dir with f1db-*.csv>   (run after build-f1-databank.py; indexes align with f1-databank-data.js)"""
import csv, json, os, sys, collections, datetime
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/f1dl/x'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def rd(n):
    with open(os.path.join(SRC, 'f1db-%s.csv' % n), encoding='utf8') as f: return list(csv.DictReader(f))
def num(v, t=int):
    try: return t(v) if v not in ('', None) else None
    except ValueError: return None
s = open(os.path.join(OUT, 'f1-databank-data.js'), encoding='utf8').read()
CORE = json.loads(s[s.index('window.LLL_F1DB=') + 16:].rstrip().rstrip(';'))
di = {r[0]: i for i, r in enumerate(CORE['drivers'])}; ci = {r[0]: i for i, r in enumerate(CORE['cons'])}; xi = {r[0]: i for i, r in enumerate(CORE['circ'])}
RINFO = {r[0]: r for r in CORE['races']}   # [id, year, round, date, gp, circIdx, win, wcon, pole, fl, laps, p2, p3, name, time]
races = {r['id']: r for r in rd('races')}
res = rd('races-race-results'); qual = rd('races-qualifying-results'); dotd = rd('races-driver-of-the-day-results')
dstd = rd('races-driver-standings'); sprint = rd('races-sprint-race-results'); layouts = rd('circuits-layouts'); flaps = rd('races-fastest-laps')
drv = {d['id']: d for d in rd('drivers')}
NOSTART = {'DNS', 'DNQ', 'DNPQ', 'DNP', 'EX'}
def key(rid): r = RINFO[int(rid)]; return (r[1], r[2])
byrace = collections.defaultdict(list)
for r in res:
    if int(r['raceId']) in RINFO: byrace[int(r['raceId'])].append(r)
order = sorted(byrace, key=lambda i: (RINFO[i][1], RINFO[i][2]))
dotds = collections.defaultdict(set)
for r in dotd:
    if r['positionNumber'] == '1': dotds[int(r['raceId'])].add(r['driverId'])
qtime = {}
for q in qual:
    t = None
    for k in ('q3Millis', 'q2Millis', 'q1Millis', 'timeMillis'):
        if q.get(k): t = (k, int(q[k])); break
    qt = {}
    for k in ('q3Millis', 'q2Millis', 'q1Millis', 'timeMillis'):
        if q.get(k): qt[k] = int(q[k])
    qtime[(int(q['raceId']), q['driverId'])] = qt
lead = collections.defaultdict(dict)  # raceId -> driver -> pos after race
for r in dstd: lead[int(r['raceId'])][r['driverId']] = num(r['positionNumber'])
def age(dob, on):
    if not dob: return None
    a = datetime.date.fromisoformat(dob); b = datetime.date.fromisoformat(on)
    y = b.year - a.year; m = b.month - a.month; d = b.day - a.day
    if d < 0:
        m -= 1; pm = b.month - 1 or 12; py = b.year if b.month > 1 else b.year - 1
        d += (datetime.date(py + (pm == 12), (pm % 12) + 1, 1) - datetime.date(py, pm, 1)).days
    if m < 0: y -= 1; m += 12
    return [y, m, d]
# ---------- entries per driver, per constructor
E = collections.defaultdict(list); CE = collections.defaultdict(list)
for rid in order:
    for r in byrace[rid]:
        pos = r['positionText']; fl = 1 if r['fastestLap'] == 'true' else 0; pl = 1 if r['polePosition'] == 'true' else 0
        flags = pl | (fl << 1) | ((1 if r['driverId'] in dotds[rid] else 0) << 2) | ((1 if r['sharedCar'] == 'true' else 0) << 3) | ((1 if r['grandSlam'] == 'true' else 0) << 4)
        row = [rid, ci[r['constructorId']], num(r['qualificationPositionNumber']), num(r['gridPositionNumber']), pos, num(r['points'], float) or 0, num(r['laps']), r['reasonRetired'], flags, r['driverNumber']]
        E[r['driverId']].append(row); CE[r['constructorId']].append((r['driverId'], row))
def started(row): return row[4] not in NOSTART
def own(row): return started(row) and not (row[8] & 8)
def pos_n(row): return int(row[4]) if row[4].isdigit() else None
P = {}; STAT = {}
seasonal = collections.defaultdict(lambda: collections.defaultdict(lambda: {'gp': 0, 'w': 0, 'p': 0, 'pl': 0, 'fl': 0, 'pts': 0.0, 'cons': []}))
sd = collections.defaultdict(dict)
for s_ in rd('seasons-driver-standings'): sd[int(s_['year'])][s_['driverId']] = (num(s_['positionNumber']), num(s_['points'], float), s_['championshipWon'] == 'true')
tot = {}
for d, rows in E.items():
    st = [r for r in rows if started(r)]
    w = sum(1 for r in st if pos_n(r) == 1); pod = sum(1 for r in st if pos_n(r) and pos_n(r) <= 3); pl = sum(1 for r in rows if r[8] & 1); fl = sum(1 for r in rows if r[8] & 2)
    ht = sum(1 for r in st if r[8] & 3 == 3 and pos_n(r) == 1); dd = sum(1 for r in rows if r[8] & 4)
    for r in st:
        y = RINFO[r[0]][1]; z = seasonal[d][y]
        if own(r): z['gp'] += 1
        if pos_n(r) == 1: z['w'] += 1
        if pos_n(r) and pos_n(r) <= 3: z['p'] += 1
        if r[1] not in z['cons']: z['cons'].append(r[1])
    for r in rows:
        y = RINFO[r[0]][1]
        if r[8] & 1: seasonal[d][y]['pl'] += 1
        if r[8] & 2: seasonal[d][y]['fl'] += 1
    tot[d] = {'starts': sum(1 for r in st if own(r)), 'wins': w, 'pod': pod, 'poles': pl, 'fl': fl, 'ht': ht, 'dotd': dd}
# ---------- driver profile blocks
def firsts(d, rows):
    dob = drv[d]['dateOfBirth']; out = {}
    n = 0; st = []
    for r in rows:
        if own(r): n += 1
        if started(r): st.append((max(n, 1), r))
    def pick(name, cond):
        for n_, r in st:
            if cond(r): out[name] = [r[0], n_, age(dob, RINFO[r[0]][3])]; return
    if st: out['debut'] = [st[0][1][0], 1, age(dob, RINFO[st[0][1][0]][3])]
    pick('points', lambda r: r[5] > 0); pick('podium', lambda r: pos_n(r) and pos_n(r) <= 3); pick('fl', lambda r: r[8] & 2); pick('pole', lambda r: r[8] & 1)
    pick('ht', lambda r: r[8] & 3 == 3 and pos_n(r) == 1); pick('win', lambda r: pos_n(r) == 1)
    for n_, r in st:
        if lead[r[0]].get(d) == 1: out['lead'] = [r[0], n_, age(dob, RINFO[r[0]][3])]; break
    for y in sorted(sd):
        if d in sd[y] and sd[y][d][2]:
            dec = [i for i in RINFO if RINFO[i][1] == y and races[str(i)]['driversChampionshipDecider'] == 'true']
            rid = dec[-1] if dec else max((i for i in RINFO if RINFO[i][1] == y))
            nn = next((n_ for n_, r in st if r[0] == rid), None)
            out['title'] = [rid, nn, age(dob, RINFO[rid][3])]; break
    return out
# teammate head to head per season
H = collections.defaultdict(dict)   # (d, tm, year) -> [q_w, q_l, r_w, r_l, gapSum, gapN, races, ci]
for rid in order:
    y = RINFO[rid][1]; rows = [r for r in byrace[rid] if r['sharedCar'] != 'true' and r['positionText'] not in ('DNQ', 'DNPQ', 'DNP')]
    bycon = collections.defaultdict(list)
    for r in rows: bycon[r['constructorId']].append(r)
    for c, rs in bycon.items():
        for a in rs:
            for b in rs:
                if a is b or a['driverId'] == b['driverId']: continue
                k = (a['driverId'], b['driverId'], y)
                z = H[k] if k in H else H.setdefault(k, [0, 0, 0, 0, 0.0, 0, 0, ci[c]])
                z[6] += 1
                qa = num(a['qualificationPositionNumber']); qb = num(b['qualificationPositionNumber'])
                if qa and qb and qa != qb:
                    if qa < qb: z[0] += 1
                    else: z[1] += 1
                pa = int(a['positionText']) if a['positionText'].isdigit() else None; pb = int(b['positionText']) if b['positionText'].isdigit() else None
                if pa and pb:
                    if pa < pb: z[2] += 1
                    else: z[3] += 1
                ta = qtime.get((rid, a['driverId']), {}); tb = qtime.get((rid, b['driverId']), {})
                for kk in ('q3Millis', 'q2Millis', 'q1Millis', 'timeMillis'):
                    if kk in ta and kk in tb:
                        z[4] += (ta[kk] - tb[kk]) / tb[kk] * 100; z[5] += 1; break
# ---------- records places
specs = {}
def addspec(name, sec, getter, kind='career'):
    specs[name] = (sec, getter, kind)
for name, k in (('Race wins', 'wins'), ('Podiums', 'pod'), ('Pole positions', 'poles'), ('Fastest laps', 'fl'), ('Hat tricks', 'ht'), ('Grands Prix started', 'starts'), ('Driver of the Day awards', 'dotd')):
    specs[name] = (name, 'career', lambda d, k=k: tot[d][k])
for name, k in (('Most wins in a season', 'w'), ('Most podiums in a season', 'p'), ('Most pole positions in a season', 'pl'), ('Most fastest laps in a season', 'fl'), ('Most Grands Prix in a season', 'gp')):
    specs[name] = (name, 'season', lambda d, k=k: max(((v[k], y) for y, v in seasonal[d].items()), default=(0, None)))
def points_total(d): return sum(sd[y][d][1] or 0 for y in sd if d in sd[y]) if False else float(drv[d]['totalPoints'] or 0)
specs['Career points'] = ('Career points', 'career', points_total)
specs['Championship titles'] = ('Championship titles', 'career', lambda d: sum(1 for y in sd if d in sd[y] and sd[y][d][2]))
specs['Most points in a season'] = ('Most points in a season', 'season', lambda d: max(((sd[y][d][1] or 0, y) for y in sd if d in sd[y]), default=(0, None)))
def ordinal(n): return '%d%s' % (n, 'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th'))
RECV = {}
for name, (nm, kind, g) in specs.items():
    vals = {}
    for d in E:
        v = g(d)
        if kind == 'season': vals[d] = v
        elif v and v > 0: vals[d] = (v, None)
        else: vals[d] = (0, None)
    pos = [(v[0], d) for d, v in vals.items() if v[0] and v[0] > 0]
    allv = sorted((v for v, _ in pos), reverse=True)
    RECV[name] = (vals, allv)
def places(d):
    out = []
    for name, (vals, allv) in RECV.items():
        v = vals[d]
        if not v[0] or v[0] <= 0: continue
        place = 1 + sum(1 for x in allv if x > v[0])
        out.append([name, place, len(allv), round(v[0], 1) if isinstance(v[0], float) else v[0], v[1]])
    return sorted(out, key=lambda r: (r[1], r[0]))
# ---------- drivers
dseas_out = {}; entries_out = {}; prof = {}
for d, rows in E.items():
    i = di[d]
    sea = []
    for y in sorted(seasonal[d]):
        z = seasonal[d][y]; pos, pts, won = sd[y].get(d, (None, None, False))
        sea.append([y, z['cons'], pos, pts, z['gp'], z['w'], z['p'], z['pl'], z['fl']])
    tm = sorted(([tm, y] + [round(v, 3) if isinstance(v, float) else v for v in z] for (a, tm, y), z in H.items() if a == d), key=lambda r: (r[1], r[0]))
    tm = [[di[r[0]]] + r[1:] for r in tm]
    prof[i] = {'s': sea, 'f': firsts(d, rows), 'r': places(d), 't': tm, 'e': [[r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9]] for r in rows], 'n': tot[d]['ht'], 'dd': tot[d]['dotd']}
# ---------- constructors (aggregate)
cprof = {}
cseasd = collections.defaultdict(lambda: collections.defaultdict(lambda: {'gp': 0, 'w': 0, 'p': 0, 'pl': 0, 'fl': 0, 'drv': {}}))
cres = {}
for c, items in CE.items():
    byrid = collections.defaultdict(list)
    for d, r in items: byrid[r[0]].append((d, r))
    firsts_ = {}
    for rid in sorted(byrid, key=lambda i: (RINFO[i][1], RINFO[i][2])):
        rs = byrid[rid]; y = RINFO[rid][1]; z = cseasd[c][y]; z['gp'] += 1
        sts = [(d, r) for d, r in rs if started(r)]
        for d, r in sts: z['drv'][di[d]] = z['drv'].get(di[d], 0) + 1
        w = any(pos_n(r) == 1 for d, r in sts); p = any(pos_n(r) and pos_n(r) <= 3 for d, r in sts)
        pl = any(r[8] & 1 for d, r in rs); fl = any(r[8] & 2 for d, r in rs); pts = any(r[5] > 0 for d, r in sts)
        if w: z['w'] += 1
        if p: z['p'] += 1
        if pl: z['pl'] += 1
        if fl: z['fl'] += 1
        for nm, cond in (('debut', bool(sts)), ('points', pts), ('podium', p), ('fl', fl), ('pole', pl), ('win', w)):
            if cond and nm not in firsts_: firsts_[nm] = [rid]
    sea = []
    cst = {}
    for s_ in rd('seasons-constructor-standings'):
        if s_['constructorId'] == c: cst[int(s_['year'])] = (num(s_['positionNumber']), num(s_['points'], float))
    for y in sorted(cseasd[c]):
        z = cseasd[c][y]; pp = cst.get(y, (None, None))
        sea.append([y, pp[0], pp[1], z['gp'], z['w'], z['p'], z['pl'], z['fl'], sorted(z['drv'].items(), key=lambda kv: -kv[1])])
    cc = collections.defaultdict(lambda: [0, 0, 0, 0, 0, 0])
    for rid in byrid:
        x = RINFO[rid][5]; rs = byrid[rid]; sts = [(d, r) for d, r in rs if started(r)]
        if not sts: continue
        z = cc[x]; z[0] += 1
        if any(pos_n(r) == 1 for d, r in sts): z[1] += 1
        if any(pos_n(r) and pos_n(r) <= 3 for d, r in sts): z[2] += 1
        if any(r[8] & 1 for d, r in rs): z[3] += 1
        bp = [pos_n(r) for d, r in sts if pos_n(r)]
        if bp: z[4] = min(z[4], min(bp)) if z[4] else min(bp)
        z[5] += round(sum(r[5] for d, r in sts), 1)
    cprof[ci[c]] = {'s': sea, 'f': firsts_, 'x': [[x] + v for x, v in sorted(cc.items(), key=lambda kv: -kv[1][0])]}
# ---------- circuits
lay = collections.defaultdict(list)
for l in layouts: lay[l['circuitId']].append(l)
cx = {}
fl_by_race = {}
for r in flaps:
    if r['positionNumber'] == '1': fl_by_race[int(r['raceId'])] = r
for c, i in xi.items():
    rids = [rid for rid in order if RINFO[rid][5] == i] + [rid for rid in RINFO if RINFO[rid][5] == i and rid not in byrace]
    rids.sort(key=lambda r: (RINFO[r][1], RINFO[r][2]))
    wd = collections.Counter(); pd = collections.Counter(); pdm = collections.Counter(); fd = collections.Counter(); wc = collections.Counter(); retire = 0; ent = 0; pw = 0; pn = 0
    layrows = collections.defaultdict(lambda: {'n': 0, 'a': 9999, 'b': 0, 'fl': None})
    for rid in rids:
        rr = byrace.get(rid, []); ri = RINFO[rid]
        lid = races[str(rid)]['circuitLayoutId']; z = layrows[lid]; z['n'] += 1; z['a'] = min(z['a'], ri[1]); z['b'] = max(z['b'], ri[1])
        f = fl_by_race.get(rid)
        if f and f['timeMillis'] and (z['fl'] is None or int(f['timeMillis']) < z['fl'][0]): z['fl'] = [int(f['timeMillis']), f['time'], di[f['driverId']], ri[1]]
        for r in rr:
            if not started([0, 0, 0, 0, r['positionText']]): continue
            ent += 1
            if r['positionText'] in ('DNF', 'NC'): retire += 1
            p = int(r['positionText']) if r['positionText'].isdigit() else None
            if p == 1: wd[di[r['driverId']]] += 1; wc[ci[r['constructorId']]] += 1
            if p and p <= 3: pdm[di[r['driverId']]] += 1
            if r['polePosition'] == 'true': pd[di[r['driverId']]] += 1
            if r['fastestLap'] == 'true': fd[di[r['driverId']]] += 1
        pw_ = [r for r in rr if r['polePosition'] == 'true' and r['positionText'] == '1']
        if pw_: pw += 1
        if any(r['polePosition'] == 'true' for r in rr): pn += 1
    lays = []
    for l in lay.get(c, []):
        z = layrows.get(l['id'])
        lays.append([l['id'], l['effective'] == 'true', num(l['length'], float), num(l['turns']), z['a'] if z and z['n'] else None, z['b'] if z and z['n'] else None, z['n'] if z else 0, z['fl'] if z else None])
    top = lambda cn, n=12: [[k, v] for k, v in cn.most_common(n)]
    cx[i] = {'l': lays, 'w': top(wd), 'p': top(pd), 'pod': top(pdm), 'f': top(fd), 'c': top(wc), 'e': ent, 'rt': retire, 'pw': pw, 'pn': pn}
sprints = sorted({int(r['raceId']) for r in sprint if int(r['raceId']) in RINFO})
data = {'built': CORE['built'], 'through': CORE['through'], 'sprint': sprints, 'd': prof, 'c': cprof, 'x': cx}
hdr = '/* F1 profiles. Generated by qa/build-f1-profiles.py from the open F1DB dataset (CC BY 4.0). Driver blocks: s=season rows, f=career firsts [raceId,startNo,[y,m,d]], r=all-time record places, t=teammate head-to-heads by season, e=every entry. */\n'
open(os.path.join(OUT, 'f1-profiles-data.js'), 'w', encoding='utf8').write(hdr + 'window.LLL_F1P=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(prof), 'drivers', len(cprof), 'constructors', len(cx), 'circuits', os.path.getsize(os.path.join(OUT, 'f1-profiles-data.js')) // 1024, 'KB')
# validation against F1DB totals
bad = 0
for d, t in tot.items():
    r = drv[d]
    for k, kk in (('starts', 'totalRaceStarts'), ('wins', 'totalRaceWins'), ('pod', 'totalPodiums'), ('poles', 'totalPolePositions'), ('fl', 'totalFastestLaps')):
        if int(r[kk] or 0) != t[k]: bad += 1; 
        if int(r[kk] or 0) != t[k] and bad < 8: print('mismatch', d, k, r[kk], t[k])
print('total mismatches vs F1DB driver totals:', bad)
n = prof[di['lando-norris']]; print(n['s'][-2:], n['f'], n['r'][:4], n['n'], n['dd'])
