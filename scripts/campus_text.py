#!/usr/bin/env python3
"""T33-P2: bring hard-coded nine-wing text in line with the 21-wing / 5-district campus (scripts/campus_map.py).
Idempotent. Leaves dated history alone: data.js (changelog), the What's New pages and generated archives keep their wording."""
import json, os, re, sys, glob
sys.path.insert(0, os.path.dirname(__file__))
import campus_map as C
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
W = {w[0]: w for w in C.WINGS}
OLD = {1: 'Cosmos', 2: 'Time & Civilisations', 3: 'Arts & Entertainment', 4: 'Discovery & Innovation', 5: 'World & Cultures',
       6: 'Sports & Champions', 7: 'People & Legacies', 8: 'Library & Connections', 9: 'At the Table'}
NEWN = {o: C.OLD_TO_NEW[o] for o in OLD}
SKIP = {'data.js', 'fact-or-fiction-to-5000.js', 'updates.html', 'whats-new.html', 'lab-wing-wayfinding.js', 'campus-map.js'}
def rd(f): return open(f, encoding='utf-8').read()
def wr(f, s): open(f, 'w', encoding='utf-8').write(s)
changed = {}
def note(f, k): changed[f] = changed.get(f, 0) + k

def amp(s): return s.replace('&', '&amp;')
def wing_of_url(u):
    f = (u or '').split('#')[0].split('?')[0]
    return C.ROOM_WING.get(f)

# 1. arrays of wing names indexed by wing number
def names_list(): return [W[n][1] for n in range(1, 22)]
JS_ARRAYS = {
    'beam-guide.js': (r"var WINGS = \{ 0: [^\n]*?\};", lambda: 'var WINGS = ' + json.dumps({0: 'Atrium & Visitor Services', **{n: W[n][1] for n in W}}, ensure_ascii=False).replace('"', "'").replace("':", "': ").replace(", '", ", '") + ';'),
    'beam-welcome.js': (r"var WINGS = \[\[1, [^\n]*?\]\];", lambda: 'var WINGS = ' + json.dumps([[n, W[n][1]] for n in range(1, 22)], ensure_ascii=False) + ';'),
    'syllabus-engine.js': (r"var WINGS = \[\[1,[^\n]*?\]\];", lambda: 'var WINGS = ' + json.dumps([[n, W[n][1]] for n in range(1, 22)], ensure_ascii=False, separators=(',', ':')) + ';'),
    'lll-campus-walk.js': (r"var WN = \['', [^\n]*?\];", lambda: 'var WN = ' + json.dumps([''] + names_list(), ensure_ascii=False) + ';'),
    'npc-dialogue.js': (r"var WN = \['Grand Atrium', [^\n]*?\];", lambda: 'var WN = ' + json.dumps(['Grand Atrium'] + names_list(), ensure_ascii=False) + ';'),
    'lll-exhibit.js': (r"var WN = \{ 0: [^\n]*?\};", lambda: 'var WN = ' + json.dumps({0: 'Atrium & Visitor Services', **{n: W[n][1] for n in W}}, ensure_ascii=False) + ';'),
}
for f, (pat, make) in JS_ARRAYS.items():
    s = rd(f); t, k = re.subn(pat, lambda m: make(), s, count=1)
    assert k == 1 or 'var WINGS = {"0"' in s or 'var WN = {"0"' in s or 'var WINGS = [[1,' in s or 'var WN = ["' in s or "var WINGS = {'0'" in s, f
    if t != s: wr(f, t); note(f, 1)
s = rd('lll-exhibit.js')
t = re.sub(r"var ACC = \{ 0: '#d8b46a'[^\n]*?\};", lambda m: 'var ACC = ' + json.dumps({0: '#d8b46a', **{n: W[n][3] for n in W}}) + ';', s, count=1)
if t != s: wr('lll-exhibit.js', t); note('lll-exhibit.js', 1)
# Beam's word aliases for each wing: the wing name and kicker
s = rd('beam-guide.js')
al = {n: re.sub(r'[^a-z ]+', ' ', (W[n][1] + ' ' + W[n][5]).lower()) for n in W}
al = {n: ' '.join(dict.fromkeys(v.split())) for n, v in al.items()}
t = re.sub(r"var WALIAS = \{ 1: [^\n]*?\};", lambda m: 'var WALIAS = ' + json.dumps(al) + ';', s, count=1)
if t != s: wr('beam-guide.js', t); note('beam-guide.js', 1)

# 2. Beam's site index: 21 wings, each with every room
s = rd('beam-high43-site-index.js')
pre = 'window.BEAM_HIGH43_SITE_INDEX='
i = s.index(pre) + len(pre); obj, end = json.JSONDecoder().raw_decode(s[i:])
titles = {}
for w in obj['wings']:
    for r in w['rooms']: titles[r['url'].split('#')[0].split('?')[0]] = r['title']
idx = json.load(open('museum-room-index.json')) if os.path.exists('museum-room-index.json') else None
mri = rd('museum-room-index.js'); j = mri.index('{'); reg, _ = json.JSONDecoder().raw_decode(mri[j:])
for r in reg['rooms']: titles.setdefault(r['file'], r['title'])
obj['wings'] = [{'number': n, 'title': W[n][1], 'district': W[n][2], 'intro': W[n][6], 'url': 'wing-experiences.html?wing=%d' % n,
                 'rooms': [{'title': titles.get(f, f), 'url': f} for f in C.ROOMS[n].split()]} for n in range(1, 22)]
t = s[:i] + json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + s[i + end:]
if t != s: wr('beam-high43-site-index.js', t); note('beam-high43-site-index.js', 1)

# 3. room-descriptions.js: each page's wing number
s = rd('room-descriptions.js')
def rdw(m):
    n = C.ROOM_WING.get(m.group(1)); return m.group(0) if n is None else '"%s": {\n    wing: %d,' % (m.group(1), n)
t = re.sub(r'"([\w-]+\.html)": \{\s*wing: \d+,', rdw, s)
t = re.sub(r'// Wing 0\d · [^\n]*', '// (wing numbers follow scripts/campus_map.py)', t)
if t != s: wr('room-descriptions.js', t); note('room-descriptions.js', 1)

# 4. the dictionary: each word names the wing of the room it links to
s = rd('dictionary-data.js')
def dw(m):
    body = m.group(0); u = re.search(r'"u": "([^"]*)"', body); wm = re.search(r'"w": "([^"]*)"', body)
    if not wm: return body
    n = wing_of_url(u.group(1) if u else '')
    if not n and wm.group(1) in OLD.values(): n = NEWN[[k for k, v in OLD.items() if v == wm.group(1)][0]]
    return body if not n else body[:wm.start()] + '"w": "%s"' % W[n][1] + body[wm.end():]
t = re.sub(r'\{[^{}]*?"w": "[^"]*"[^{}]*?\}', dw, s)
if t != s: wr('dictionary-data.js', t); note('dictionary-data.js', 1)

# 5. photo checker: fossils now live in Wing 03
s = rd('photo-checker.js'); t = s.replace("'Fossils':'Wing 02 · Time & Civilisations'", "'Fossils':'Wing 03 · %s'" % W[3][1])
if t != s: wr('photo-checker.js', t); note('photo-checker.js', 1)

# 5b. quoted old wing names in scripts, and the economic-ideas eyebrow, name the successor wing
def succ(v): return W[NEWN[[k for k, o in OLD.items() if o == v][0]]][1]
for f in sorted(glob.glob('*.js')):
    if f in SKIP or f in ('wing-scenes.js',): continue
    s = rd(f); t = s
    for o in ('Time & Civilisations', 'Arts & Entertainment', 'Discovery & Innovation', 'Library & Connections'):
        t = t.replace("'" + o + "'", "'" + succ(o) + "'").replace('"' + o + '"', '"' + succ(o) + '"')
        t = re.sub(r'WING 0(\d) ' + re.escape(o), lambda m: 'WING %02d %s' % (NEWN[int(m.group(1))], succ(o)), t)
        t = t.replace(o + ' wing floor', succ(o) + ' wing floor')
    if t != s: wr(f, t); note(f, 1)
s = rd('economic-ideas.html'); t = s.replace('<p class="eyebrow">Discovery & Innovation × History', '<p class="eyebrow">%s × History' % W[17][1].replace('&', '&amp;'))
if t != s: wr('economic-ideas.html', t); note('economic-ideas.html', 1)

# 6. "Wing 0N · Old name" and "Old name Wing" labels anywhere else: the old wing's successor
def oldlabel(m):
    o = [k for k, v in OLD.items() if v == m.group(2).replace('&amp;', '&')][0]; n = NEWN[o]; nm = W[n][1]
    return 'Wing %02d · %s' % (n, amp(nm) if '&amp;' in m.group(2) else nm)
LBL = re.compile(r'Wing 0(\d) · (' + '|'.join(re.escape(v) + '|' + re.escape(amp(v)) for v in OLD.values() if v not in ('Cosmos', 'World & Cultures', 'Sports & Champions', 'People & Legacies', 'At the Table')) + ')')
# page-specific: a room's own eyebrow names the wing the room is in now
EYE = re.compile(r'(<span class="eyebrow">)Wing 0\d · (?:Discovery &amp; Innovation|Time &amp; Civilisations|Arts &amp; Entertainment|Library &amp; Connections)( · [^<]*</span>)')
OLDWING = re.compile(r'(Arts|Time|Discovery|Library) (&amp;|&) (Entertainment|Civilisations|Innovation|Connections)( Wing)')
for f in sorted(glob.glob('*.html') + glob.glob('*.js')):
    if f in SKIP or f.startswith(('lll3d', 'three')): continue
    s = rd(f); t = s; n = C.ROOM_WING.get(f)
    if n: t = EYE.sub(lambda m: m.group(1) + 'Wing %02d · %s' % (n, amp(W[n][1])) + m.group(2), t)
    if n: t = OLDWING.sub(lambda m: (amp(W[n][1]) if m.group(2) == '&amp;' else W[n][1]) + m.group(4), t)
    t = LBL.sub(oldlabel, t)
    # wing back-links that still point at the old wing number
    if n: t = re.sub(r'(<a class="brand" href="wing-experiences\.html\?wing=)\d+(">← )[^<]*?( Wing</a>)', lambda m: m.group(1) + str(n) + m.group(2) + W[n][1] + m.group(3), t)
    # nine wings -> 21 wings
    t = t.replace('Curriculum<small>Nine Wings</small>', 'Curriculum<small>21 Wings</small>')
    t = t.replace("['Nine Wings', 'wings.html']", "['21 Wings', 'wings.html']").replace("nav2('Curriculum','Nine Wings','wings.html')", "nav2('Curriculum','21 Wings','wings.html')")
    t = re.sub(r'\bNine wings, one laboratory', 'Five districts, 21 wings, one laboratory', t)
    t = re.sub(r'\bNine Wings\b', '21 Wings', t); t = re.sub(r'\bNine wings\b', '21 wings', t)
    t = re.sub(r'\bnine-wing\b', '21-wing', t); t = re.sub(r'\bEight-Wing Questboard\b', 'Wing Questboard', t)
    t = re.sub(r'\b(?:all |the )?nine wings\b', lambda m: {'all nine wings': 'all 21 wings', 'the nine wings': 'all 21 wings'}.get(m.group(0), '21 wings'), t)
    t = t.replace('one block for each of the 21 wings', 'one block for each wing').replace('one block for each of all 21 wings', 'one block for each wing')
    t = t.replace('<li><b>9</b><span>themed wings</span></li>', '<li><b>5</b><span>districts</span></li><li><b>21</b><span>themed wings</span></li>')
    t = t.replace('nine wing buildings around a green quad, and each Wing Director waiting at their door', '21 wing buildings in five districts around a green quad, and each Wing Director waiting at their door')
    # T30: the Gallery is now the World Museum of Antiquities, Sculptures & Masterworks (Michelin's restaurants keep their names)
    if not f.startswith('michelin'):
        GN = 'World Museum of Antiquities, Sculptures &amp; Masterworks' if f.endswith('.html') else 'World Museum of Antiquities, Sculptures & Masterworks'
        t = re.sub(r'(?<!Sketch, )\bThe Gallery\b(?! Restaurant)', GN, t)
        t = t.replace('the World Museum of Antiquities, Sculptures', 'the World Museum of Antiquities, Sculptures')
    # T33-P3 council default: the walkable campus is called the Campus Walk everywhere (file name stays city-walk.html)
    if not f.startswith(('data.js', 'npc-dialogue-data', 'curator-cvs')):
        t = t.replace('City Walk', 'Campus Walk').replace('City Map', 'Campus Map')
    # T33-P2 council: the wings directory is 21 wings now
    t = t.replace('Nine Wing Directory', '21-Wing Directory').replace('Explore the eight themed wings', 'Explore the 21 themed wings')
    if t != s: wr(f, t); note(f, 1)
print('campus text: %d files updated' % len(changed))
for f in sorted(changed): print('  ', f)
