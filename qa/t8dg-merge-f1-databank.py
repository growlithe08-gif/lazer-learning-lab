#!/usr/bin/env python3
"""T8dg one-time migration: the F1 Databank becomes a tab inside f1.html; the standalone f1-databank.html is deleted and redirected. Idempotent."""
import re, os, json, glob
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
def rw(f, fn):
    t = open(f, encoding='utf-8').read(); n = fn(t)
    if n != t: open(f, 'w', encoding='utf-8').write(n); print('edited', f)
# ---- f1.html: tab bar + two panes
def f1(t):
    if 'id="f1-room-pane"' in t: return t
    t = t.replace('<script>window.LLL_ROOM_SPORT="f1";try{history.replaceState(null,"","#f1")}catch(e){}</script>',
      '<script>window.LLL_ROOM_SPORT="f1";try{if(!/^#(db(\\/|$)|[dcx]\\/)/.test(location.hash))history.replaceState(null,"","#f1")}catch(e){}</script>')
    hero_end = t.index('</section>', t.index('id="main-content"', t.index('<main id="site-primary">'))) + 10
    tabs = ('<nav class="f1-room-tabs wrap" id="f1-room-tabs" role="tablist" aria-label="Formula 1 room sections">'
      '<button type="button" class="f1-rt" role="tab" data-f1tab="race" aria-selected="true">🏁 Race room<small>2026 season, teams, drivers, compare</small></button>'
      '<button type="button" class="f1-rt" role="tab" data-f1tab="db" aria-selected="false">📊 Databank<small>921 drivers · 187 constructors · 78 circuits · 1950–2026</small></button></nav>'
      '<div id="f1-room-pane">')
    t = t[:hero_end] + tabs + t[hero_end:]
    pane = ('</div><div id="f1-db-pane" class="wrap" role="tabpanel" aria-label="F1 Databank" hidden><div id="f1d-main"><section class="f1d-hero"><span class="f1d-kick">FORMULA 1 · DATABANK</span><h2>F1 Databank: Formula 1 Statistics &amp; History</h2>'
      '<p>Every World Championship Grand Prix since 1950: all drivers, constructors and circuits, the full classification of every race, a season Calendar for every year to 2026, a computed record book, leaderboards, a driver comparison tool and On This Day in F1. Tables sort, and every name opens its dossier.</p>'
      '<p class="f1d-links"><a href="circuit-drive.html">Circuit drive</a> · <a href="wing-experiences.html?wing=6">All Wing 06 championships</a></p>'
      '<div class="f1d-search"><label for="f1d-q" class="f1d-fine">Search drivers, teams, circuits or races. Tap a result to open it.</label><input id="f1d-q" type="search" placeholder="Try: Senna, Ferrari, Monza, 1976 British" autocomplete="off"><div class="f1d-qr" id="f1d-qr" hidden role="region" aria-label="Search results"></div></div></section>'
      '<div class="f1d-nav" id="f1d-nav" role="tablist" aria-label="Databank sections"></div><div class="f1d-body" id="f1d-body"></div>'
      '<p class="f1d-fine" id="f1d-credit">Data: F1DB (github.com/f1db/f1db), licensed CC BY 4.0, with results through the 2026 Qatar Grand Prix (round 22 of 23); the Abu Dhabi Grand Prix on 6 December 2026 (round 23) and the final standings are added from data-refresh-overrides.js, sourced from RaceFans, Crash.net, PlanetF1 and Sports Illustrated on 7 December 2026. Records and leaderboards are computed by the Lab from that data.</p></div></div>')
    j = t.index('</main>', hero_end)
    t = t[:j] + pane + t[j:]
    t = t.replace('</head>', '<link rel="stylesheet" href="f1-databank.css"></head>', 1)
    t = t.replace('<script defer="" src="f1-2026-season.js"></script>', '<script defer src="f1-databank-data.js"></script><script defer src="f1-nat-iso.js"></script><script defer src="data-refresh-overrides.js"></script><script defer src="f1-databank.js"></script><script defer src="f1-room-tabs.js"></script><script defer="" src="f1-2026-season.js"></script>', 1)
    assert 'f1-room-tabs.js' in t
    t = t.replace('<p class="lede">Everything Formula 1: all circuits', '<p class="lede">Everything Formula 1, now with the full Databank as a tab: all circuits', 1)
    return t
rw('f1.html', f1)
# ---- databank js: namespaced hash (#db/...), and only write the hash while the pane is visible
def dbjs(t):
    t = t.replace("try { history.replaceState(null, '', '#' + t); } catch (e) { }", "try { if (app.offsetParent !== null) history.replaceState(null, '', '#db/' + t); } catch (e) { }")
    t = t.replace("try { history.replaceState(null, '', '#' + kind + '/' + id); } catch (e) { }", "try { if (app.offsetParent !== null) history.replaceState(null, '', '#db/' + kind + '/' + id); } catch (e) { }")
    t = t.replace("var h0 = (location.hash || '').slice(1), pm", "var h0 = (location.hash || '').slice(1).replace(/^db\\/?/, ''), pm")
    return t
rw('f1-databank.js', dbjs)
# ---- museum registries
def mri(t):
    i = t.index('{"wings"'); d, end = json.JSONDecoder().raw_decode(t[i:])
    d['rooms'] = [r for r in d['rooms'] if r['file'] != 'f1-databank.html']
    for r in d['rooms']:
        if r['file'] == 'f1.html' and 'databank' not in r.get('keywords', ''): r['keywords'] = r.get('keywords', '') + ' f1 databank drivers constructors circuits calendar record book'; r['description'] = r['description'].rstrip('.') + ', plus the full F1 Databank tab (every driver, constructor, circuit and season since 1950).'
    return t[:i] + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + t[i + end:]
rw('museum-room-index.js', mri)
rw('lab-wing-routes.js', lambda t: re.sub(r'"f1-databank\.html":\{[^}]*\},?', '', t))
rw('wing-experiences-data.js', lambda t: re.sub(r'\["F1 Databank","f1-databank\.html","(?:[^"\\]|\\.)*"\],?', '', t))
rw('museum-cast-data.js', lambda t: re.sub(r'\{"f":"f1-databank\.html"[^}]*\},?', '', t))
rw('lll-wing-hero.js', lambda t: t.replace("'f1-databank.html': ['🏁', '📊', '🏎'], ", ''))
rw('site-directory.html', lambda t: re.sub(r'<a class="dir-link"[^>]*href="f1-databank\.html">.*?</a>', '', t, flags=re.S))
# ---- link rewrites
HT = lambda t: t.replace('f1-databank.html#d/', 'f1.html#db/d/').replace('f1-databank.html#c/', 'f1.html#db/c/').replace('f1-databank.html#', 'f1.html#db/').replace('f1-databank.html', 'f1.html#db')
for f in ['people.js', 'glossary.html', 'people.html', 'update-guide.html', 'qa/build-people-page.py', 'qa/build-glossary-page.py', 'qa/build-update-guide-page.py', 'data-refresh-overrides.js', 'beam-site-index-supplement.js', 'syllabus-engine.js', 'qa/check-syllabus.py']:
    if os.path.exists(f): rw(f, HT)
rw('beam-site-index-supplement.js', lambda t: t.replace("title: 'F1 Databank: Formula 1 statistics and history'", "title: 'Formula 1 room · Databank tab: statistics and history'"))
rw('data.js', lambda t: t.replace('F1 Databank (f1.html#db, Wing 06)', 'F1 Databank (now the Databank tab of f1.html, Wing 06)').replace('F1 Databank (f1-databank.html, Wing 06)', 'F1 Databank (now the Databank tab of f1.html, Wing 06)'))
def syl(t):
    return re.sub(r"\['f1-databank\.html', ('[^']*'), '([a-z]+)'", lambda m: "['f1.html', %s, 'db/%s'" % (m.group(1), m.group(2)), t)
rw('qa/build-syllabus-index.py', syl)
rw('sitemap.xml', lambda t: re.sub(r'\s*<url><loc>[^<]*f1-databank\.html</loc>.*?</url>', '', t))
# ---- delete page + builder, add redirect
for f in ['f1-databank.html', 'qa/build-f1-databank-page.py']:
    if os.path.exists(f): os.remove(f); print('removed', f)
r = open('_redirects').read()
if '/f1-databank.html' not in r: open('_redirects', 'a').write('/f1-databank.html /f1.html 301\n'); print('redirect added')
