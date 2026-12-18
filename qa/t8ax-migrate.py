#!/usr/bin/env python3
"""T8ax one-time migration: Wing 06 becomes championship rooms only. Idempotent."""
import re, os, json, glob
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
rooms = json.load(open('qa/championship-rooms.json'))
rooms.append({'file': 'boxing-championship.html', 'tab': 'boxing', 'title': 'World Boxing Championship', 'short': 'Boxing', 'lede': 'All 18 WBC divisions, champions, boxer profiles and head-to-head comparison.'})
ORDER = ['f1', 'olympics', 'worldcup', 'premier-league', 'la-liga', 'seriea', 'bundesliga', 'ligue1', 'nba', 'mlb', 'nfl', 'motogp', 'tennis', 'cricket', 'boxing', 'chess', 'rally', 'tdf']
rooms.sort(key=lambda r: ORDER.index(r['tab']) if r['tab'] in ORDER else 99)
HUB = 'wing-experiences.html?wing=6'
REMOVE = ['circuits-stadiums', 'sports-championships', 'sports-command-centre', 'sports-comparison-lab', 'world-championships', 'global-championships-explorer', 'domestic-league-atlas', 'champion-journeys', 'stadium-night', 'f1-circuit-results', 'f1-team-garage']
FILEMAP = {'circuits-stadiums': 'f1.html', 'f1-circuit-results': 'f1.html', 'f1-team-garage': 'f1.html'}
for r in REMOVE: FILEMAP.setdefault(r, HUB)
SPORT = {'f1': 'f1', 'moto': 'motogp', 'motogp': 'motogp', 'boxing': 'boxing-championship', 'wbc': 'boxing-championship', 'pl': 'premier-league', 'premier-league': 'premier-league', 'football': 'premier-league',
 'laliga': 'la-liga', 'la-liga': 'la-liga', 'bundesliga': 'bundesliga', 'seriea': 'serie-a', 'serie-a': 'serie-a', 'ligue1': 'ligue-1', 'ligue-1': 'ligue-1', 'nba': 'nba', 'basketball': 'nba', 'mlb': 'mlb', 'baseball': 'mlb',
 'nfl': 'nfl', 'wrc': 'world-rally', 'rally': 'world-rally', 'tdf': 'tour-de-france', 'olympics': 'olympics', 'worldcup': 'fifa-world-cup', 'cricket': 'cricket', 'chess': 'chess', 'tennis': 'tennis', 'brackets': 'boxing-championship'}
# 1 ---- registries ---------------------------------------------------------------------------
def rw(f, fn):
    t = open(f, encoding='utf-8').read(); n = fn(t)
    if n != t: open(f, 'w', encoding='utf-8').write(n)
# museum-room-index.js
def mri(t):
    i = t.index('{"wings"'); d, end = json.JSONDecoder().raw_decode(t[i:])
    d['rooms'] = [r for r in d['rooms'] if r['file'][:-5] not in REMOVE and r['file'] != 'sports.html' and not (r['file'] in {x['file'] for x in rooms})]
    for r in rooms:
        d['rooms'].append({'file': r['file'], 'title': r['title'], 'description': r['lede'], 'wing': 6, 'keywords': (r['title'] + ' ' + r['short'] + ' championship champions history teams compare').lower()})
    for w in d['wings']:
        if w['number'] == 6: w['home'] = HUB
    return t[:i] + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + t[i + end:]
rw('museum-room-index.js', mri)
# lab-wing-routes.js
def lwr(t):
    for r in REMOVE + ['sports']: t = re.sub(r'"%s\.html":\{[^}]*\},?' % r, '', t)
    t = t.replace('"home":"sports-championships.html"', '"home":"%s"' % HUB)
    add = ''.join('"%s":{"number":6,"name":"Sports & Champions","home":"%s"},' % (r['file'], HUB) for r in rooms if '"%s"' % r['file'] not in t)
    return t.replace('"michelin-malaysia-2026.html"', add + '"michelin-malaysia-2026.html"', 1) if add else t
rw('lab-wing-routes.js', lwr)
# wing-navigation.js
rw('wing-navigation.js', lambda t: re.sub(r"6:\['sports\.html'[^\]]*\]", '6:[' + ','.join("'%s'" % r['file'] for r in rooms) + ']', t))
# wing-quicklaunch.js
rw('wing-quicklaunch.js', lambda t: re.sub(r"6: \[\['🏟'.*?\]\],\n", "6: [['🏁', 'Formula 1', 'Circuits, drive, teams and standings', 'f1.html'], ['🏅', 'Olympics', 'Medal table by country', 'olympics.html'], ['⚽', 'FIFA World Cup', 'Every final and national team', 'fifa-world-cup.html']],\n", t, flags=re.S))
# wing-experiences-data.js: Sports & Champions rooms array
def wed(t):
    a = t.index('{"name":"Sports & Champions"'); k = t.index('"rooms":[[', a); e = t.index(']]', k) + 2
    lst = [[r['title'], r['file'], r['lede']] for r in rooms]
    return t[:k] + '"rooms":' + json.dumps(lst, ensure_ascii=False, separators=(',', ':')) + t[e:]
rw('wing-experiences-data.js', wed)
# atrium-wings-data.js
def awd(t):
    a = t.index('"title":"Sports & Champions"'); k = t.index('"links":[[', a); e = t.index(']]', k) + 2
    lst = [[r['title'] + ' ↗', r['file']] for r in rooms]
    return t[:k] + '"links":' + json.dumps(lst, ensure_ascii=False, separators=(',', ':')) + t[e:]
rw('atrium-wings-data.js', awd)
# room-descriptions.js
def rd(t):
    for r in REMOVE + ['sports']: t = re.sub(r'  "%s\.html": \{\n.*?\n  \},\n' % r, '', t, flags=re.S)
    add = ''
    for r in rooms:
        if '"%s"' % r['file'] in t: continue
        add += '  "%s": {\n    wing: 6, title: %s,\n    summary: %s,\n    youWill: ["Read this championship only", "Open a team or athlete dossier", "Compare two head to head"]\n  },\n' % (r['file'], json.dumps(r['title'], ensure_ascii=False), json.dumps(r['lede'], ensure_ascii=False))
    return t.replace('window.LLL_ROOM_DESCRIPTIONS = {\n', 'window.LLL_ROOM_DESCRIPTIONS = {\n' + add, 1)
rw('room-descriptions.js', rd)
# 2 ---- inbound links, every text source -----------------------------------------------------------
HASHSPEC = {'f1-current-season': 'f1.html#f1-current-season', 'continental-title': 'continental-hall.html', 'world-championships': HUB}
def fix_sports(m):
    q, h = m.group('q'), m.group('h')
    if q:
        mm = re.match(r'\?(?:sport|tab)=([a-z0-9-]+)(?P<rest>(?:&[^"\'\s)<#]*)?)(?P<hash>#[^"\'\s)<]*)?$', q + (h or ''))
        if mm and mm.group(1) in SPORT:
            rest = mm.group('rest'); rest = re.sub(r'(^|&)(tab|sport)=[a-z0-9-]+', '', rest).lstrip('&')
            return SPORT[mm.group(1)] + '.html' + ('?' + rest if rest else '') + ''
        return m.group(0)
    if h:
        k = h[1:]
        if k in HASHSPEC: return HASHSPEC[k]
        if k in SPORT: return SPORT[k] + '.html'
        return HUB
    return HUB
SPORTS_RE = re.compile(r'(?<![\w/.-])sports\.html(?P<q>\?(?:sport|tab)=[a-z0-9-]+(?:&[^"\'\s)<#]*)?)?(?P<h>#[A-Za-z0-9_-]+)?(?![\w${?])')
def rewrite_text(t):
    def cs(m):
        name, h = m.group(1), m.group(2) or ''
        if name == 'circuits-stadiums': return {'#f1-circuits': 'f1.html#vh-f1', '#motogp-circuits': 'motogp.html'}.get(h, 'f1.html' if h not in ('#stadium-explorer', '#stadiums') else HUB)
        return FILEMAP[name]
    t = re.sub(r'(?<![\w/.-])(%s)\.html(#[A-Za-z0-9_-]+)?' % '|'.join(REMOVE), cs, t)
    t = SPORTS_RE.sub(fix_sports, t)
    return t
SKIP = {'sports.html', 'sitemap.xml', 'syllabus-index.js', 'lll-checker-gate.js', 'README.md', 'data.js', 'museum-room-index.js', 'lab-wing-routes.js', 'wing-experiences-data.js', 'atrium-wings-data.js', 'room-descriptions.js'}
changed = 0
for f in sorted(glob.glob('*.html') + glob.glob('*.js') + glob.glob('*.json') + glob.glob('*.css') + glob.glob('*.txt')):
    if f in SKIP or f in [x + '.html' for x in REMOVE] or f.startswith('photo-checker-manifest'): continue
    t = open(f, encoding='utf-8', errors='ignore').read(); n = rewrite_text(t)
    if n != t: open(f, 'w', encoding='utf-8').write(n); changed += 1
print('files rewritten:', changed)
# 3 ---- delete removed pages, write redirects -----------------------------------------------------------
for r in REMOVE:
    if os.path.exists(r + '.html'): os.remove(r + '.html')
red = ['/%s.html /%s 301' % (r, FILEMAP[r].replace('?wing=6', '?wing=6')) for r in REMOVE]
open('_redirects', 'w').write('\n'.join(red) + '\n')
print('removed', len(REMOVE), 'pages; wrote _redirects')
