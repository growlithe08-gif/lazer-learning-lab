#!/usr/bin/env python3
"""Makes heat-tables-data.js: heat capacities, heats of melting and boiling, phase boundaries of water and carbon dioxide.
Needs the packages CoolProp (reference equations of state) and chemicals (CRC Handbook, JANAF 1998). Usage: python3 scripts/t54/build_heat.py"""
import csv, json, math, os
import chemicals, CoolProp.CoolProp as CP
from chemicals import MW, Tm, Tb, Hfus, iapws
D = os.path.dirname(chemicals.__file__); p = CP.PropsSI; r = lambda x, n=4: float(f'{x:.{n}g}')
crc = {q['CAS']: q for q in csv.DictReader(open(D + '/Heat Capacity/CRC Standard Thermodynamic Properties of Chemical Substances.tsv'), delimiter='\t')}
jan = json.load(open(D + '/Heat Capacity/JANAF_1998_solid_Cp.json'))
hv = {q['CAS']: q for q in csv.DictReader(open(D + '/Phase Change/CRC Handbook Heat of Vaporization.tsv'), delimiter='\t')} if os.path.exists(D + '/Phase Change/CRC Handbook Heat of Vaporization.tsv') else {}
# id: CAS, state at 25 degrees
S = dict(water=('7732-18-5', 'l'), ethanol=('64-17-5', 'l'), glycol=('107-21-1', 'l'), mercury=('7439-97-6', 'l'), sodium=('7440-23-5', 's'), aluminium=('7429-90-5', 's'), iron=('7439-89-6', 's'), copper=('7440-50-8', 's'), silver=('7440-22-4', 's'), gold=('7440-57-5', 's'), lead=('7439-92-1', 's'), tungsten=('7440-33-7', 's'), beryllium=('7440-41-7', 's'), diamond=('7782-40-3', 's'), graphite=('7782-42-5', 's'), quartz=('14808-60-7', 's'), salt=('7647-14-5', 's'), helium=('7440-59-7', 'g'), argon=('7440-37-1', 'g'), hydrogen=('1333-74-0', 'g'), nitrogen=('7727-37-9', 'g'), oxygen=('7782-44-7', 'g'), co2=('124-38-9', 'g'))
sub = {}
for i, (c, s) in S.items():
    q = crc[c]; M = {'diamond': 12.0107, 'graphite': 12.0107, 'quartz': 60.0843}.get(i) or MW(c); C = float(q['Cp' + s]); o = {'s': s, 'M': r(M, 6), 'Cm': C, 'c': r(C / M * 1000, 4)}
    if i not in ('diamond', 'graphite', 'quartz', 'helium', 'co2'):
        o['Tm'] = r(Tm(c) - 273.15, 5); o['Tb'] = r(Tb(c) - 273.15, 5)
        if Hfus(c): o['Lf'] = r(Hfus(c) / M, 4)
    if c in hv:
        v = hv[c].get('HvapTb'); o['Lv'] = r(float(v) / M, 4) if v else None
    sub[i] = o
FL = dict(hydrogen='Hydrogen', nitrogen='Nitrogen', oxygen='Oxygen', co2='CarbonDioxide', steam='Water', helium='Helium', argon='Argon'); R = 8.314462618
Tg = [40, 60, 80, 100, 125, 150, 175, 200, 250, 300, 350, 400, 500, 600, 700, 800, 900, 1000]
gas = {i: [r(p('Cp0molar', 'T', T, 'P', 1000, f) / R - 1, 4) if T >= p('Tmin', f) else None for T in Tg] for i, f in FL.items()}
deb = {i: [[t, v] for t, v in zip(*jan[S[i][0] if i != 'graphite' else '7440-44-0']) if 50 < t <= 900] for i in ('aluminium', 'copper', 'lead', 'tungsten', 'graphite')}
def co2sub(T): Tt, x = 216.592, 1 - T / 216.592; return 517964.3 * math.exp(Tt / T * (-14.740846 * x + 2.4327015 * x ** 1.9 - 5.3061778 * x ** 2.9))
def fluid(f, subl, t0, stops, tend, lf):
    Tt, pt, Tc, pc = p('Ttriple', f), subl(p('Ttriple', f)), p('Tcrit', f), p('pcrit', f); st = CP.AbstractState('HEOS', f); n = 48
    T = [Tt + (Tc - Tt) * (1 - (1 - k / n) ** 1.6) for k in range(n)] + [Tc]
    sat = [[r(t, 6), r(p('P', 'T', t, 'Q', 0, f), 5), r((p('H', 'T', t, 'Q', 1, f) - p('H', 'T', t, 'Q', 0, f)) / 1000, 4), r(p('D', 'T', t, 'Q', 0, f), 4), r(p('D', 'T', t, 'Q', 1, f), 4)] for t in T[:-1]] + [[r(Tc, 6), r(pc, 5), 0, r(p('rhocrit', f), 4), r(p('rhocrit', f), 4)]]
    s = [[r(t0 + (Tt - t0) * k / 20, 6), r(subl(t0 + (Tt - t0) * k / 20), 4)] for k in range(21)]
    m = [[r(st.melting_line(CP.iT, CP.iP, q), 6), r(q, 4)] for q in (pt * 1.02 if f != 'Water' else 1e3, 1e4, 1e5, 1e6, 3e6, 1e7, 2e7, 4e7, 7e7, 1e8, 1.5e8, 2e8) if q > pt]
    iso = []
    for P in stops:   # heating at constant pressure: list of [heat in kJ/kg, temperature, state]
        L, h = [], 0.0; add = lambda t, z: L.append([round(h, 1), r(t, 5), z])
        start = p('Ttriple', f) if P < pt else st.melting_line(CP.iT, CP.iP, P)
        if P < pt:
            lo, hi = t0 * .6, Tt
            for _ in range(60): mid = (lo + hi) / 2; lo, hi = (mid, hi) if subl(mid) < P else (lo, mid)
            start = lo
        if f == 'Water': add(233.15, 's'); h += 2.05 * (start - 233.15)
        add(start, 's'); hvt = (p('H', 'T', Tt, 'Q', 1, f) - p('H', 'T', Tt, 'Q', 0, f)) / 1000
        if P < pt: h += lf + hvt; add(start, 'g'); z = 'g'
        else: h += lf; add(start, 'l'); z = 'l'
        H = lambda t, q=None: p('H', 'T', t, 'P', P, f) / 1000
        ts = p('T', 'P', P, 'Q', 0, f) if pt <= P < pc else None; t = start + .02
        if P < pt: t = Tt + .01; h += 1.9 * (Tt - start) * (1 if f == 'Water' else .4); add(t, 'g')
        prev = H(t); k = 0; N = 60; grid = [t + (tend - t) * j / N for j in range(1, N + 1)]
        for g in grid:
            if ts and t < ts <= g:
                a = p('H', 'P', P, 'Q', 0, f) / 1000; h += a - prev; add(ts, 'l'); b = p('H', 'P', P, 'Q', 1, f) / 1000; h += b - a; add(ts, 'g'); prev = b; z = 'g'
            q = H(g); h += q - prev; prev = q; t = g; add(g, z if P < pc else ('c' if g > Tc else 'l'))
        iso.append({'p': P, 'L': L})
    return {'Tt': r(Tt, 6), 'pt': r(pt, 6), 'Tc': r(Tc, 6), 'pc': r(pc, 5), 'sat': sat, 'sub': s, 'melt': m, 'iso': iso}
W = fluid('Water', iapws.iapws11_Psub, 200, [300, 101325, 1e6, 1e7, 3e7], 773.15, 333.6)
C = fluid('CarbonDioxide', co2sub, 140, [101325, 1e6, 4e6, 1e7], 373.15, 9020 / 44.0095)
w20 = [r(p('Cpmass', 'T', t + 273.15, 'P', 101325, 'Water'), 5) for t in (0.01, 10, 20, 25, 35, 50, 75, 99)]
out = {'read': '28 December 2026', 'sub': sub, 'Tg': Tg, 'gas': gas, 'deb': deb, 'water': W, 'co2': C, 'w20': w20}
open('heat-tables-data.js', 'w', encoding='utf8').write('/* GENERATED by scripts/t54/build_heat.py. sub: Cm J/(mol K) and c J/(kg K) at 25 degrees (CRC Handbook), Tm, Tb in Celsius, Lf, Lv kJ/kg; gas: Cv/R of the thin gas at the temperatures Tg; deb: measured Cp (JANAF 1998); water, co2: boundaries [K, Pa, ...] and heating at constant pressure. */\nwindow.LLL_HEAT=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
for i, o in sub.items(): print(i, o)
print(w20); print({k: v for k, v in gas.items()})
for n, X in (('w', W), ('c', C)):
    print(n, X['Tt'], X['pt'], X['Tc'], X['pc'], X['sat'][0], X['melt'][-1])
    for o in X['iso']: print('  ', o['p'], [q for q in o['L'][:5]], o['L'][-1], [a for a, b in zip(o['L'], o['L'][1:]) if a[1] == b[1]])
