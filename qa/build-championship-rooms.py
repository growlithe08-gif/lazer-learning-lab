#!/usr/bin/env python3
"""Builds the Wing 06 championship rooms from the proven sports.html engine.
Every room is named after one championship and shows ONLY that championship: its own table or bracket, its own teams and athletes,
and its own head-to-head comparison. Run from the site root: python3 qa/build-championship-rooms.py
(then qa/build-syllabus-index.py, qa/build-seo-pack.py, qa/build-image-index.py)."""
import re, os, json
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
T = open('qa/sports-template.html').read() if os.path.exists('qa/sports-template.html') else open('sports.html').read()
if not os.path.exists('qa/sports-template.html'): open('qa/sports-template.html', 'w').write(T)   # frozen copy of the engine page
# file, tab id, title, short name, lede, compare mode
ROOMS = [
 ('f1.html', 'f1', 'Formula 1', 'Formula 1', 'Everything Formula 1: every circuit since 1950 with its winners, the playable 23-circuit drive, teams, drivers, standings, the 2026 results by round and head-to-head comparison.', 'f1', '🏁'),
 ('tennis.html', 'tennis', 'Tennis', 'Tennis', 'Grand Slam tournaments (surfaces, founding years, all-time singles title leaders, 2026 champions) and a head-to-head comparison of players. Rankings and match records sit outside the Grand Slam title table.', 'tennis', '🎾'),
 ('olympics.html', 'olympics', 'The Olympic Games', 'Olympics', 'Every Summer and Winter Games with the Olympic medal table by country, and every medallist the archive holds.', None, '🏅'),
 ('fifa-world-cup.html', 'worldcup', 'FIFA World Cup', 'FIFA World Cup', 'Every FIFA World Cup: winners, runners-up, finals, penalty shoot-outs and the national teams.', 'worldcup', '⚽'),
 ('nfl.html', 'nfl', 'NFL', 'NFL', 'Every Super Bowl, the franchises, their honours and rosters.', 'nfl', '🏈'),
 ('premier-league.html', 'premier-league', 'Premier League', 'Premier League', 'Every Premier League champion since 1992–93, the 2026/27 clubs, squads and honours.', 'football', '⚽'),
 ('la-liga.html', 'la-liga', 'La Liga', 'La Liga', 'Spain\'s Primera División: champions by season, the 2026–27 table and every club squad.', 'laliga', '⚽'),
 ('bundesliga.html', 'bundesliga', 'Bundesliga', 'Bundesliga', 'Germany\'s Bundesliga: champions by season and every club squad.', 'bundesliga', '⚽'),
 ('serie-a.html', 'seriea', 'Serie A', 'Serie A', 'Italy\'s Serie A: champions by season and every club squad.', 'seriea', '⚽'),
 ('ligue-1.html', 'ligue1', 'Ligue 1', 'Ligue 1', 'France\'s Ligue 1: champions by season and every club squad.', 'ligue1', '⚽'),
 ('world-rally.html', 'rally', 'World Rally Championship', 'World Rally Championship', 'Every drivers\' champion of the World Rally Championship, with head-to-head comparison.', 'wrc', '🚗'),
 ('nba.html', 'nba', 'NBA', 'NBA', 'Every NBA champion, the franchises, their honours and rosters.', 'basketball', '🏀'),
 ('mlb.html', 'mlb', 'MLB', 'MLB', 'Every World Series, the franchises, their honours and rosters.', 'baseball', '⚾'),
 ('tour-de-france.html', 'tdf', 'Tour de France', 'Tour de France', 'Every winner of the Tour de France, with head-to-head comparison.', 'tdf', '🚴'),
 ('motogp.html', 'motogp', 'MotoGP World Championship', 'MotoGP', 'Every MotoGP and 500cc world champion, the 2026 season and the race teams.', 'moto', '🏍️'),
 ('cricket.html', 'cricket', 'Cricket: T20 World Cup and IPL', 'Cricket', 'The men\'s T20 World Cup and the Indian Premier League: winners and franchises.', 'cricket', '🏏'),
 ('chess.html', 'chess', 'World Chess Championship', 'Chess', 'Every World Chess Championship match and every champion.', 'chess', '♟️'),
]
SCRIPT_DENY = {'global-championships.js', 'athlete-directory.js', 'sports-expansion.js'}
F1_ONLY = {'f1-2026-season.js', 'f1-race-status-2026.js', 'f1-race-status-panel.js'}
DRIVE_CSS = ['circuit-drive.css', 'circuit-rebrand.css', 'circuit-geo-high34-ledger.css']
DRIVE_JS = ['circuit-arcade-data.js', 'circuit-outline-high31.js', 'circuit-geo-high32-core.js', 'circuit-geo-high32-sources.js', 'circuit-geo-high34-regions.js', 'circuit-geo-high32-data.js', 'circuit-geo-high32-loader.js', 'explorer-gfx.js', 'circuit-drive.js', 'circuit-geo-high33-compare.js', 'circuit-geo-high34-ledger.js', 'circuit-facts-bridge.js', 'circuit-drive-start.js']
def deny_for(tab):
    def deny(m):
        src = re.search(r'src="([^"]+)"', m.group(0)).group(1)
        if src in SCRIPT_DENY or (src in F1_ONLY and tab != 'f1') or (src == 'motogp-2026-snapshot.js' and tab != 'motogp'): return ''
        return m.group(0)
    return deny
def build(file, tab, title, short, lede, cmp_mode, icon):
    s = T
    s = s.replace('data-lab-page="sports.html"', 'data-lab-page="%s"' % file)
    s = re.sub(r'<title>.*?</title>', '<title>%s · Lazer Learning Lab</title>' % title, s, 1)
    s = re.sub(r'(<meta name="description" content=")[^"]*"', r'\g<1>%s"' % lede.replace('"', '&quot;'), s, 1)
    s = re.sub(r'(<meta property="og:title" content=")[^"]*"', r'\g<1>%s · Lazer Learning Lab"' % title, s, 1)
    s = re.sub(r'(<meta property="og:description" content=")[^"]*"', r'\g<1>%s"' % lede.replace('"', '&quot;'), s, 1)
    s = s.replace('https://lazer-learning-lab.netlify.app/sports.html', 'https://lazer-learning-lab.netlify.app/' + file)
    # drop cross-sport navigation, ribbons, tiles and research-room banners; keep a single-championship hero
    a = s.index('<nav aria-label="Sports photographs"'); b = s.index('<link href="sports-expansion.css"')
    hero = ('<section class="hero" id="main-content" style="padding-bottom:50px;"><canvas class="hero-canvas" aria-hidden="true"></canvas><div class="scanline"></div><div class="wrap">'
            '<span class="eyebrow">Wing 06 · Sports &amp; Champions · Championship room</span><h1>%s %s</h1><p class="lede">%s</p></div></section>' % (icon, title, lede))
    s = s[:a] + hero + '<div class="hazard"></div>' + s[b:]
    s = re.sub(r'<link href="sports-expansion.css" rel="stylesheet"><section aria-label="Championship gallery[^>]*></section>', '', s)
    if tab != 'f1': s = re.sub(r'<section aria-label="2026 Formula One results[^>]*></section>', '', s)
    if tab != 'motogp': s = re.sub(r'<section aria-label="MotoGP championship snapshot[^>]*></section>', '', s)
    s = re.sub(r'<div class="sports-record-intro">.*?</div>', '', s, 1, flags=re.S)
    s = s.replace('<div aria-label="Sports" class="week-tabs" id="sports-tabs" role="tablist"></div>', '<div aria-label="Sports" class="week-tabs" id="sports-tabs" role="tablist" hidden></div>')
    s = re.sub(r'<p class="fossil-note">.*?</p>', '<p class="fossil-note">Data for this championship is updated by hand and may lag the newest results. See the credits on the <a href="policy.html" style="color:var(--cyan)">Editorial Policy</a> page.</p>', s, 1, flags=re.S)
    s = re.sub(r'<p style="margin-top: 18px;"><a class="suggest-link".*?</p>', '<p style="margin-top: 18px;"><a class="suggest-link" data-label="Suggest a correction ↗" href="#">Suggest a correction ↗</a></p>', s, 1, flags=re.S)
    s = re.sub(r'<aside aria-label="Continue your learning journey".*?</aside>', '', s, flags=re.S)
    if cmp_mode: s = s.replace('data-lll-compare="sports"', 'data-lll-compare="%s"' % cmp_mode)
    else: s = re.sub(r'<section class="lll-cmp-mount" id="compare-mode"[^>]*></section>', '', s)
    s = re.sub(r'<link href="global-championships.css" rel="stylesheet">', '', s)
    s = re.sub(r'<script[^>]*\ssrc="[^"]+"[^>]*></script>', deny_for(tab), s)
    # lock the engine to this championship before script.js reads the hash
    s = s.replace('<body>', '<body data-sports-room="%s"><script>window.LLL_ROOM_SPORT="%s";try{history.replaceState(null,"","#%s")}catch(e){}</script>' % (tab, tab, tab), 1)
    s = s.replace('<script src="lll-team-profile.js"></script>', '<script src="lll-team-profile.js"></script><script src="sports-room.js"></script>', 1)
    s = s.replace('<link rel="stylesheet" href="lll-team-profile.css">', '<link rel="stylesheet" href="lll-team-profile.css"><link rel="stylesheet" href="sports-room.css">', 1)
    extra = {'f1': '<a href="cota.html">Circuit of the Americas explorer</a> · <a href="mexico-city-2026.html">Mexico City Grand Prix 2026 report</a> · <a href="pit-stop-challenge.html">Pit Stop Challenge</a>', 'motogp': '<a href="motogp-heritage.html">MotoGP Heritage Paddock</a>'}.get(tab)
    if extra: s = s.replace('<div class="hazard"></div>', '<div class="hazard"></div><p class="sr-more" style="max-width:1100px;margin:14px auto 0;padding:0 18px;font-weight:700">More in this championship: ' + extra + '</p>', 1)
    if tab == 'f1':
        frag = open('qa/f1-drive-fragment.html').read().replace('sports.html?tab=f1', 'f1.html')
        s = s.replace('<div class="hazard"></div>', '<div class="hazard"></div><section id="vh-f1" class="vh-section" aria-label="Formula 1 circuit drive">' + frag + '</section>', 1)
        s = s.replace('</head>', ''.join('<link rel="stylesheet" href="%s">' % c for c in DRIVE_CSS) + '</head>', 1)
        s = s.replace('<script src="lll-team-profile.js"></script>', ''.join('<script defer src="%s"></script>' % j for j in DRIVE_JS) + '<script src="lll-team-profile.js"></script>', 1)
    if tab == 'tennis': s = s.replace('<script src="script.js"></script>', '<script src="tennis-data.js"></script><script src="script.js"></script>', 1)
    s = s.replace('</body>', '<script defer src="lll-beta-notice.js"></script></body>', 1)
    open(file, 'w').write(s)
for r in ROOMS: build(*r)
print('rooms built:', len(ROOMS))
json.dump([{'file': r[0], 'tab': r[1], 'title': r[2], 'short': r[3], 'lede': r[4]} for r in ROOMS], open('qa/championship-rooms.json', 'w'), indent=1, ensure_ascii=False)
