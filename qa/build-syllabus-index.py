#!/usr/bin/env python3
"""Builds syllabus-index.js: title, description and headings (with ids where present) for every page, so Syllabus search links straight to rooms and topics."""
import glob, json, re, html
from html.parser import HTMLParser
SKIP = {'404.html', 'photo-checker.html'}
EXTRA = [  # rooms whose headings are built by JavaScript
 ['people.html', 'People Registry · Find any person', 'pp-q', 'Search 10,617 people across drivers, athletes, chefs, Nobel laureates, Oscar nominees and In Memoriam'],
 ['oscars-ledger.html', 'Academy Awards Ledger · Every nomination', 'oc-q', 'Search every Oscar nomination and winner by film, nominee, category and ceremony'],
 ['oscars-ledger.html', 'Academy Awards Ledger · Record book', 'oc-lb', 'Most Oscar wins and nominations for people and films'],
 ['animals.html', 'Field Guide Zoo · A–Z Atlas by scientific class', 'zoo500', 'Filter 500 animals by scientific class: mammals, birds, reptiles, amphibians, fish, insects'],
 ['animals.html', 'Field Guide Zoo · Species by conservation status', 'zoo500', 'Filter animals by IUCN status: critically endangered, endangered, vulnerable, near threatened, least concern'],
 ['f1.html', 'F1 Databank · Calendar (every season, sprint weekends, winner and pole)', 'db/calendar', 'Formula 1 calendar for every season since 1950: round, Grand Prix, circuit, date, sprint weekends, winner, pole and fastest lap'],
 ['f1.html', 'F1 Databank · Driver profiles (season by season, career firsts, records, teammates)', 'db/drivers', 'Full driver profile: championships, wins, podiums, poles, hat tricks, Driver of the Day, season table, career firsts, all-time record places, teammate head-to-heads, every Grand Prix, results by circuit'],
 ['f1.html', 'F1 Databank · Record book', 'db/records', 'Computed Formula 1 records: most wins, poles, titles, youngest and oldest, closest finish'],
 ['f1.html', 'F1 Databank · Drivers', 'db/drivers', 'All 921 Formula 1 drivers with wins, podiums, poles and titles; open any for a dossier'],
 ['f1.html', 'F1 Databank · Constructors', 'db/constructors', 'All 187 Formula 1 constructors with titles, wins and season-by-season results'],
 ['f1.html', 'F1 Databank · Circuits', 'db/circuits', 'All 78 Formula 1 circuits with every Grand Prix held and fastest race lap'],
 ['f1.html', 'F1 Databank · Seasons & races', 'db/seasons', 'Every season since 1950 with standings and the full classification of every race'],
 ['f1.html', 'F1 Databank · Leaderboards', 'db/leaders', 'All-time Formula 1 leaderboards for wins, poles, podiums, points and titles'],
 ['f1.html', 'F1 Databank · Compare drivers', 'db/compare', 'Side-by-side comparison of any two Formula 1 drivers'],
 ['f1.html', 'F1 Databank · On this day in F1', 'db/today', 'Grands Prix, driver birthdays and remembrances on any date'],
 ['observatory.html', 'Observatory Telescope · 88 constellations', 'station-telescope', 'Aim the telescope, search and filter all 88 IAU constellations and open a case card'],
 ['time-machine.html', 'Scale of the Universe Gravity Walk', 'station-scale', 'Walk from quarks to the observable universe with pictures of every object compared with a person'],
 ['gallery.html', 'Exhibition Wing (roamable hall)', 'station-gallery-hall', 'Walk the Louvre-style hall and stand in front of any exhibit'],
 ['library.html', 'Reading Hall', 'station-library-hall', 'Walk the abbey-style reading hall'],
 ['alliances.html', 'Alliances Command Room · Bloc Spotlight', 'bloc-command', 'World map of 13 blocs, Membership Overlap Checker and the Bloc Party game'],
 ['periodic-table.html', 'Element Mixing Bench', 'station-bench', 'Mix elements to form compounds on the bench'],
 ['exam.html', 'Scholar’s Exam', 'station-exam', 'Fifty questions scored out of 160, with seven Scholar Ranks'],
 ['in-memoriam.html', 'World Bazaar & Candlelit Memorial Garden', 'station-garden', 'Walk the bazaar and the memorial garden'],
 ['michelin.html', 'Chef’s Tasting Counter', 'station-michelin', 'Meet the chefs at the tasting counter'],
 ['time-machine.html', 'Time Machine Guides', 'station-timenpc', 'Talk with guides from different eras'],
 ['animals.html', 'Wildlife Zoo & Deep-Sea Aquarium Tunnel', 'station-zoo', 'Walk the whole zoo: 13 zones, about 170 enclosures, a glass aquarium tunnel, a tram and a plaque for all 538 animals'],
 ['sports.html', 'Historic Penalty Shootout Case Log', '', 'Kick-by-kick logs of the 2022 and 2006 World Cup finals and the Euro 2020 final'],
]
class P(HTMLParser):
    def __init__(s): super().__init__(); s.t=''; s.d=''; s.h=[]; s.cur=None; s.buf=''; s.intitle=False; s.skip=0
    def handle_starttag(s, tag, a):
        a = dict(a)
        if tag in ('script', 'style', 'noscript'): s.skip += 1
        if tag == 'title': s.intitle = True
        if tag == 'meta' and a.get('name') == 'description': s.d = a.get('content', '')
        if tag in ('h1', 'h2', 'h3') and not s.skip: s.cur = a.get('id', ''); s.buf = ''
    def handle_endtag(s, tag):
        if tag in ('script', 'style', 'noscript'): s.skip = max(0, s.skip - 1)
        if tag == 'title': s.intitle = False
        if tag in ('h1', 'h2', 'h3') and s.cur is not None:
            t = re.sub(r'\s+', ' ', html.unescape(s.buf)).strip()
            if 3 <= len(t) <= 90: s.h.append([t, s.cur])
            s.cur = None
    def handle_data(s, d):
        if s.intitle: s.t += d
        if s.cur is not None and not s.skip: s.buf += d
pages = []
for f in sorted(glob.glob('*.html')):
    if f in SKIP: continue
    p = P(); p.feed(open(f, encoding='utf-8').read())
    title = re.sub(r'\s*[·|—-]\s*Lazer Learning Lab.*$', '', re.sub(r'\s+', ' ', p.t)).strip()
    if title.lower().startswith('moved'): continue
    seen = set([title.lower()]); hs = []
    for t, i in p.h:
        if t.lower() in seen: continue
        seen.add(t.lower()); hs.append([t, i])
    pages.append({'u': f, 't': title, 'd': re.sub(r'\s+', ' ', p.d).strip()[:200], 'h': hs[:30]})
open('syllabus-index.js', 'w', encoding='utf-8').write('window.LLL_SYLLABUS_INDEX=' + json.dumps({'pages': pages, 'extra': EXTRA}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(pages), 'pages', sum(len(p['h']) for p in pages), 'headings')
