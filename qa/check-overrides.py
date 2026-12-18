#!/usr/bin/env python3
"""Validate data-refresh-overrides.js: every id exists, every race exists, and report which entries are still needed."""
import json, os, re, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(ROOT)
s = open('f1-databank-data.js', encoding='utf8').read(); D = json.loads(s[s.index('window.LLL_F1DB=') + 16:].strip().rstrip(';'))
dr = {r[0] for r in D['drivers']}; co = {r[0] for r in D['cons']}; races = {(r[1], r[2]): r for r in D['races']}
js = "var window={};" + open('data-refresh-overrides.js', encoding='utf8').read() + ";console.log(JSON.stringify(window.LLL_OVERRIDES))"
O = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)['f1']
bad = []; need = 0; done = 0
for o in O['races']:
    r = races.get((o.get('year'), o.get('round')))
    if not r: bad.append('no such race %s round %s' % (o.get('year'), o.get('round'))); continue
    for k in ('winner', 'pole', 'fastestLap', 'second', 'third'):
        if o.get(k) and o[k] not in dr: bad.append('%s: unknown driver id %r (%s %s)' % (k, o[k], o['year'], o['round']))
    if o.get('team') and o['team'] not in co: bad.append('unknown team id %r' % o['team'])
    if not o.get('winner') or not o.get('team'): bad.append('race %s round %s needs winner and team' % (o['year'], o['round']))
    if r[6] >= 0: done += 1
    else: need += 1
for y, c in O['champions'].items():
    if c.get('driver') not in dr: bad.append('champion %s: unknown driver %r' % (y, c.get('driver')))
    if c.get('constructor') and c['constructor'] not in co: bad.append('champion %s: unknown team %r' % (y, c['constructor']))
for y, s_ in O['standings'].items():
    for d in s_.get('drivers', []):
        if d['driver'] not in dr or d.get('team') not in co: bad.append('standings %s: unknown id %r / %r' % (y, d['driver'], d.get('team')))
    for c in s_.get('constructors', []):
        if c['team'] not in co: bad.append('standings %s: unknown team %r' % (y, c['team']))
print('overrides: %d race entries still needed, %d already in the dataset (ignored), %d problems' % (need, done, len(bad)))
for b in bad: print('  PROBLEM', b)
sys.exit(1 if bad else 0)
