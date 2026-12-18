"""Room entrance dioramas: a corner 'toy box' room on a navy plinth, wing
palette walls, and props chosen from the room's subject."""
import math, re
from lib import box, cyl, sph, tor, empty, plinth, GOLD, rng
import props as P
from figure import shade
R = math.radians
# wing -> (wall, floor, floor2, trim)
PAL = {0: ('#24406a', '#d8d0c0', '#bfb5a2', GOLD), 1: ('#1d2b5a', '#2c2a48', '#3a3760', GOLD),
       2: ('#b98a5a', '#8a6a48', '#a07c56', '#f1e6cc'), 3: ('#7a2632', '#6b4630', '#7d5438', GOLD),
       4: ('#1f6b6a', '#d9d4c7', '#c2bcae', '#e8ecf7'), 5: ('#3d6b4a', '#c9b48a', '#b69f74', GOLD),
       6: ('#2f5d8a', '#4c8a3c', '#5a9a48', '#f4f4f4'), 7: ('#d5c5ff', '#3a3350', '#4a4264', GOLD),
       8: ('#5a3d2b', '#3b4b5a', '#465868', GOLD), 9: ('#efe3cc', '#f4f2eb', '#2a2a30', '#8a2c2c')}

def put(fn, x, y, rot=0, s=1.0, *a):
    e = empty((x, y, 0), (0, 0, R(rot))); e.scale = (s, s, s); fn(e, *a); return e
def wall_put(fn, x, z, s=1.0, side='back', *a):
    if side == 'back': e = empty((x, 1.38, z), (0, 0, 0))
    else: e = empty((-1.88, x, z), (0, 0, R(-90)))
    e.scale = (s, s, s); fn(e, *a); return e

def shell(w, r):
    wall, f1, f2, trim = PAL.get(w, PAL[0])
    wall = shade(wall, r.uniform(.9, 1.1))
    plinth(4.6, 3.6, .36, z=-.06)
    style = r.choice(['tiles', 'planks', 'runner']) if w not in (6, 9) else ('turf' if w == 6 else 'tiles')
    box(4.0, 3.0, .08, (0, 0, -.04), f1, bevel=.02)
    if style == 'tiles':
        for i in range(8):
            for j in range(6):
                if (i + j) % 2: box(.5, .5, .012, (-1.75 + i*.5, -1.25 + j*.5, .005), f2, bevel=0)
    elif style == 'planks':
        for j in range(10): box(4.0, .02, .012, (0, -1.35 + j*.3, .005), shade(f1, .8), bevel=0)
    elif style == 'runner':
        box(1.2, 2.8, .015, (.3, -.1, .008), shade(trim if w != 7 else '#8a2c2c', .85), bevel=.005)
    else:
        for j in range(5): box(4.0, .3, .012, (0, -1.2 + j*.6, .005), shade(f1, 1.12), bevel=0)
        box(.05, 3.0, .015, (0, 0, .01), '#f4f4f4', bevel=0)
    box(4.0, .16, 2.3, (0, 1.5, 1.15), wall, bevel=.03)
    box(.16, 3.0, 2.3, (-2.0, 0, 1.15), wall, bevel=.03)
    box(4.0, .2, .3, (0, 1.47, .15), shade(wall, .7), bevel=.02)
    box(.2, 3.0, .3, (-1.97, 0, .15), shade(wall, .7), bevel=.02)
    box(4.04, .2, .06, (0, 1.5, 2.3), trim, bevel=.02, rough=.35, metal=.4)
    box(.2, 3.04, .06, (-2.0, 0, 2.3), trim, bevel=.02, rough=.35, metal=.4)
    return wall

# ---------- subject recipes ----------
def T(rx, hero, pool, wall=None):
    return (re.compile(rx, re.I), hero, pool, wall or [])
F = P
THEMES = [
 T(r'oscar|screen|film|bafta|actor|globes', [F.camera_film], [F.clapper, F.trophy, F.mic], [F.frame]),
 T(r'tony|musical|broadway', [F.stage], [F.curtain, F.mic, F.trophy], []),
 T(r'grammy|soundtrack|classical', [F.piano], [F.mic, F.trophy, F.openbook], [F.frame]),
 T(r'booker|library|dictionary|quotes|glossary|languages', [F.shelf], [F.openbook, F.quill, F.desk, F.globe], [F.frame]),
 T(r'pritzker|architecture', [F.column], [F.blueprint, F.column, F.trophy], [F.frame]),
 T(r'award', [F.trophy], [F.podium, F.medal, F.openbook, F.trophy, F.mic], [F.frame]),
 T(r'photo-checker', [F.easel], [F.frame, F.camera_film, F.desk], [F.portrait_wall]),
 T(r'gallery|update-guide', [F.easel], [F.bust, F.easel, F.brush], [F.portrait_wall]),
 T(r'solar|astral', [F.planet], [F.telescope, F.globe, F.satellite], [F.star_deco]),
 T(r'milky-way', [F.astrolabe], [F.planet, F.star_deco, F.satellite], [F.star_deco]),
 T(r'observatory|cosmic|scale', [F.telescope], [F.planet, F.satellite, F.astrolabe], [F.star_deco]),
 T(r'map|atlas|expedition|journeys|departures|breadth|crossroads|connections', [F.globe], [F.mapscroll, F.compass, F.binoculars, F.flag], [F.frame]),
 T(r'fossil|lost-worlds', [F.dino], [F.skeleton_stand, F.mountain, F.pine], []),
 T(r'time|chronicle|history|periods', [F.hourglass], [F.column, F.amphora, F.pyramid, F.scroll], [F.frame]),
 T(r'animal', [F.animal], [F.tree, F.fence, F.pine], []),
 T(r'airport|aircraft|hangar|airline', [F.plane], [F.lamp, F.flag, F.wrench], []),
 T(r'military', [F.armour], [F.flag, F.ship, F.mapscroll], [F.frame]),
 T(r'anatomy', [F.heart], [F.brain, F.dna, F.chalkboard], []),
 T(r'conditions', [F.heart], [F.flask, F.dna, F.chalkboard], []),
 T(r'accessibility', [F.bust], [F.openbook, F.globe, F.portrait_wall], [F.frame]),
 T(r'periodic|interdisciplinary', [F.periodic], [F.flask, F.flask, F.dna], []),
 T(r'nobel|peace', [F.medal], [F.bust, F.openbook, F.flask], [F.portrait_wall]),
 T(r'econom|compan|wto', [F.chart], [F.coins, F.computer, F.globe], [F.frame]),
 T(r'innovation|fact-or', [F.bulb], [F.gear, F.rocket, F.computer], []),
 T(r'passport|discovery-passport|research-log', [F.stamp_pass], [F.globe, F.mapscroll, F.compass], [F.frame]),
 T(r'countr|alliance|continental|global|wonders|mythology|field-notes', [F.globe], [F.pyramid, F.flag, F.column, F.mountain], [F.frame]),
 T(r'f1|cota|pit-stop|mexico-city|rally|motogp|tour-de', [F.racecar], [F.tyres, F.flag, F.podium], []),
 T(r'chess', [F.chessboard], [F.knight, F.trophy, F.lamp], []),
 T(r'tennis', [F.racket], [F.ball, F.trophy], []),
 T(r'cricket|mlb', [F.bat], [F.ball, F.trophy, F.podium], []),
 T(r'boxing', [F.gloves], [F.podium, F.medal, F.trophy], []),
 T(r'olympic', [F.podium], [F.torch, F.medal, F.flag], []),
 T(r'nba|nfl|nhl|league|liga|bundesliga|serie|efl|fifa|premier|venues|sports', [F.goal], [F.ball, F.trophy, F.flag], []),
 T(r'maker|moment|people|birthday|memoriam|curators', [F.bust], [F.portrait_wall, F.easel, F.quill], [F.portrait_wall]),
 T(r'exam|study|classic-lab|questboard', [F.chalkboard], [F.desk, F.openbook, F.globe], []),
 T(r'flavour', [F.taste_table], [F.flask, F.cup, F.ladle, F.chalkboard, F.flask], [F.frame]),
 T(r'michelin|culinary', [F.cloche_table], [F.cup, F.ladle, F.cloche_table], [F.frame]),
 T(r'city|island|isometric', [F.tree], [F.lamp, F.train, F.pine], []),
 T(r'visit|immersive|wing', [F.column], [F.mapscroll, F.lamp, F.globe], [F.frame]),
]
DEFAULT = T(r'.', [F.case], [F.openbook, F.lamp, F.globe], [F.frame])

def compose(room, seed):
    r = rng(seed)
    key = room['f'] + ' ' + room['t']
    th = next((t for t in THEMES if t[0].search(key)), DEFAULT)
    w = room['w']; shell(w, r)
    _, hero, pool, wall = th
    accents = ['#3f7fc0', '#c0392b', '#3d7a4a', '#c89b4a', '#5a3d6b', '#d0743c']
    hx_, hy = r.uniform(.0, .5), r.uniform(-.2, .3)
    hf = hero[0]
    if hf in (F.trophy, F.medal, F.hourglass, F.astrolabe, F.heart, F.brain, F.bulb, F.stamp_pass, F.gloves, F.racket, F.bat, F.chessboard, F.periodic, F.chart, F.coins):
        put(lambda e: F.pedestal(e, (lambda q: hf(q)) if hf not in (F.chessboard, F.periodic) else None), hx_, hy, r.uniform(-20, 20), 1.0)
        if hf in (F.chessboard, F.periodic):
            e = empty((hx_, hy, 1.0), (0, 0, R(r.uniform(-20, 20)))); e.scale = (.7, .7, .7); hf(e)
    elif hf is F.shelf:
        put(lambda e: F.shelf(e, 2.2, 4, seed), .2, 1.18, 0, 1.0)
    elif hf is F.stage:
        put(F.stage, .2, .6, 0, 1.0); put(lambda e: F.curtain(e, 3.2, 1.9), .2, 1.22, 0, 1.0)
    elif hf is F.goal:
        put(F.goal, .2, 1.0, 0, 1.0); put(F.ball, .3, -.4, 0, 1.2)
    elif hf is F.column:
        for x in (-.9, .3, 1.5): put(F.column, x, 1.05, 0, 1.15)
    elif hf is F.globe:
        put(F.globe, hx_, hy, r.uniform(0, 360), 1.3)
    elif hf is F.plane:
        put(F.plane, .3, 0, r.uniform(-35, -15), 1.4)
    elif hf is F.racecar:
        put(F.racecar, .3, -.1, r.uniform(-30, -10), 1.6)
    elif hf is F.planet:
        put(lambda e: F.planet(e, r.choice(['#d99b6c', '#c8a96a', '#7fb1d6'])), hx_, hy, 0, 1.4)
    elif hf is F.dino:
        put(lambda e: F.dino(e, bone=True), .2, .1, r.uniform(-30, -10), 1.2)
    elif hf is F.animal:
        put(lambda e: F.animal(e, r.choice(['#c89b4a', '#8a6a48', '#d0743c', '#7d8aa0'])), .3, -.1, r.uniform(-40, -10), 1.5)
    else:
        put(hf, hx_, hy, r.uniform(-25, 25), 1.25)
    slots = [(-1.3, .7), (1.45, .85), (-1.2, -.9), (1.55, -.8)]
    r.shuffle(slots); n = r.choice([2, 3, 3])
    for i in range(n):
        f = r.choice(pool); x, y = slots[i]
        if f is F.trophy or f is F.medal or f is F.astrolabe or f is F.dna:
            put(lambda e, f=f: F.pedestal(e, f), x, y, r.uniform(-30, 30), .75)
        elif f in (F.curtain,):
            continue
        elif f is F.flag:
            put(lambda e: F.flag(e, r.choice(accents)), x, y, r.uniform(-30, 30), 1.0)
        elif f is F.easel:
            put(lambda e: F.easel(e, r.choice(accents)), x, y, r.uniform(-30, 10), 1.0)
        elif f is F.tree:
            put(lambda e: F.tree(e, r.choice(['#4f9a4a', '#6fae4a', '#3f8a5a'])), x, y, 0, 1.2)
        elif f in (F.shelf,):
            put(lambda e: F.shelf(e, 1.2, 3, seed + i), x, 1.2, 0, 1.0)
        else:
            put(f, x, y, r.uniform(-40, 40), r.uniform(.8, 1.0) if f not in (F.openbook, F.mapscroll, F.blueprint, F.coins, F.ball, F.tyres, F.cup) else 1.0)
    for f in wall:
        if f is F.frame:
            for k in range(r.choice([1, 2])):
                wall_put(lambda e: F.frame(e, r.choice(accents), .6, .45), -1.0 + k*1.5 + r.uniform(-.2, .2), 1.5, 1.0, 'back')
        elif f is F.portrait_wall:
            wall_put(lambda e: F.portrait_wall(e, seed), 0, 1.35, 1.0, 'back')
        elif f is F.star_deco:
            for k in range(4): wall_put(lambda e: F.star_deco(e), -1.4 + k*.9, 1.2 + r.uniform(0, .7), r.uniform(.5, 1), 'back')
    # a lamp or plant to make it feel lived-in
    if r.random() < .6: put(F.lamp, -1.6, 1.1, 0, .9)
    else: put(lambda e: F.pine(e, '#3f7a4a'), -1.55, 1.05, 0, .8)
