"""T33-P2: wing buildings for the 21-wing campus. Wings that kept their identity reuse the T16 buildings;
the twelve new or changed wings get their own pavilion here. Built facing -Y like buildings.py."""
import math
from lib import box, cyl, sph, tor, empty, prism, GOLD
import props as P, buildings as B
R = math.radians
STONE, STONED = B.STONE, B.STONED

def scales(p, c=GOLD):
    cyl(.22, .06, (0, 0, .03), c, metal=.6, rough=.3, parent=p); cyl(.03, 1.0, (0, 0, .53), c, metal=.6, rough=.3, parent=p)
    box(1.0, .04, .04, (0, 0, 1.0), c, metal=.6, rough=.3, parent=p); sph(.06, (0, 0, 1.06), c, metal=.6, parent=p)
    for x in (-.48, .48):
        for dx in (-.1, .1): box(.01, .01, .32, (x + dx * .6, 0, .84), '#555', parent=p)
        cyl(.18, .04, (x, 0, .66), c, r2=.12, metal=.6, rough=.3, parent=p)
def atom(p, c='#7fd6ff'):
    sph(.16, (0, 0, 0), GOLD, emit=1.2, parent=p)
    for a in (0, 60, 120): tor(.5, .025, (0, 0, 0), c, rot=(R(70), 0, R(a)), parent=p, emit=.6)
def chequer(p, w=1.2, h=.6, n=6):
    s = w / n
    for i in range(n):
        for j in range(int(h / s)):
            box(s, .03, s, (-w/2 + s*(i + .5), 0, s*(j + .5)), '#f4f4f4' if (i + j) % 2 else '#1b1b1b', bevel=0, parent=p)
def note(p, c=GOLD):
    sph(.12, (0, 0, .12), c, scale=(1.2, 1, .8), metal=.5, rough=.3, parent=p); box(.03, .03, .55, (.12, 0, .4), c, metal=.5, parent=p)
    box(.2, .03, .06, (.21, 0, .66), c, rot=(0, R(-25), 0), metal=.5, parent=p)

def matter(p):   # 02 Matter, Physics & Chemistry: a laboratory under a glass dome with an atom
    box(3.0, 1.6, 1.4, (0, 0, .7), '#dfe8ee', bevel=.05, parent=p)
    box(3.2, 1.8, .12, (0, 0, 1.45), '#2b5c7a', bevel=.04, parent=p)
    sph(.95, (0, 0, 1.5), '#bfe6f5', scale=(1, 1, .75), rough=.08, parent=p)
    atom(empty((0, 0, 1.95), parent=p))
    B.door(p, 0, -.82, .7, 1.0, '#2b5c7a'); B.steps(p, 1.6, -1.05)
    for x in (-1.05, 1.05): B.windows(p, (x,), .8, -.81, '#9fe8ff', .5, .3)
    for i, c in enumerate(('#45e8d6', '#ffb347', '#ff6b8a')): P.flask(empty((-1.95 + i*.25, -1.2, 0), parent=p), c)
    P.periodic(empty((1.9, -.6, 0), parent=p))
def wildlife(p):   # 03 Wildlife, Fossils & Natural History: a glasshouse with a dinosaur outside
    box(3.0, 1.6, .5, (0, 0, .25), '#7a6a52', bevel=.03, parent=p)
    cyl(.8, 2.8, (0, 0, .5), '#cfeedd', rot=(0, R(90), 0), parent=p, verts=24, rough=.08)
    for x in (-1.2, -.6, 0, .6, 1.2): tor(.8, .035, (x, 0, .5), '#2f6b44', rot=(0, R(90), 0), parent=p)
    for x in (-.8, .2, .9): P.tree(empty((x, .2, .5), parent=p), '#3f8f5a', .7)
    B.door(p, 0, -.82, .7, 1.0, '#2f6b44')
    P.dino(empty((1.95, -.5, 0), (0, 0, R(200)), p), '#7a9a5a'); P.dino(empty((-1.95, -.4, 0), (0, 0, R(-20)), p), '#e8e2d4', bone=True)
def earth(p):   # 10 Earth, Oceans & Climate: an observatory dome on a cliff above waves
    box(3.0, 1.6, 1.0, (0, 0, .5), '#6b5a4a', bevel=.06, parent=p)
    box(2.4, 1.2, .7, (0, .1, 1.35), '#e7e1d2', bevel=.05, parent=p)
    sph(.75, (0, .1, 1.7), '#2c6fa8', scale=(1, 1, .85), rough=.3, parent=p); tor(.76, .04, (0, .1, 1.7), GOLD, metal=.5, parent=p)
    for i in range(5): tor(.55 + i*.04, .02, (0, .1, 1.7), '#4fae6a', rot=(R(90), 0, R(i*36)), parent=p)
    B.door(p, 0, -.52, .6, .9, '#2c6fa8')
    P.wave(empty((-.2, -1.35, 0), parent=p)); P.volcano(empty((-1.95, .2, 0), parent=p)); P.mountain(empty((1.95, .3, 0), parent=p))
def body(p):   # 11 Human Body, Mind & Medicine: a white clinic with a cross and a glowing heart and brain
    box(3.0, 1.6, 1.7, (0, 0, .85), '#f2f5f4', bevel=.05, parent=p)
    box(3.2, 1.8, .12, (0, 0, 1.76), '#2f8f76', bevel=.04, parent=p)
    box(.7, .12, .22, (0, -.86, 1.45), '#2f8f76', emit=.4, parent=p); box(.22, .12, .7, (0, -.86, 1.45), '#2f8f76', emit=.4, parent=p)
    B.door(p, 0, -.82, .8, .95, '#2f8f76'); B.steps(p, 1.6, -1.05)
    for x in (-1.05, 1.05): B.windows(p, (x,), .75, -.81, '#c8fff0', .45, .34)
    P.heart(empty((1.95, -.6, 0), parent=p)); P.brain(empty((-1.95, -.6, 0), parent=p)); P.dna(empty((0, .3, 1.8), parent=p))
def engineering(p):   # 12 Engineering, Aviation & Megastructures: a barrel-roof hangar with an airliner
    cyl(1.2, 3.0, (0, .1, 0), '#9aa6b5', rot=(0, R(90), 0), parent=p, verts=32)
    box(3.0, 2.4, .02, (0, .1, .01), '#2a3240', parent=p)
    for x in (-1.45, 1.45): cyl(1.22, .1, (x, .1, 0), '#3b4656', rot=(0, R(90), 0), parent=p, verts=32)
    box(1.6, .06, 1.0, (0, -1.1, .5), '#1b2230', parent=p)
    P.plane(empty((0, -1.65, .25), (0, 0, R(90)), p)); P.gear(empty((1.95, -.4, .6), parent=p), GOLD, .4)
    box(.1, .1, 2.2, (-1.95, .2, 1.1), '#d8dde6', parent=p); box(.9, .08, .08, (-1.6, .2, 2.15), '#d8dde6', parent=p)
def antiquities(p):   # 14 Visual Arts & World Museum of Antiquities: a temple-fronted museum with an easel and amphora
    box(3.0, 1.6, 1.5, (0, .1, .75), '#f1ebdd', bevel=.04, parent=p)
    for x in (-1.15, -.58, 0, .58, 1.15): P.column(empty((x, -.8, 0), parent=p), 1.5, '#f6f1e4')
    box(2.9, .5, .14, (0, -.8, 1.57), '#f6f1e4', bevel=.03, parent=p); prism(3.0, .55, .5, (0, -.8, 1.64), '#efe7d4', parent=p)
    B.door(p, 0, -.7, .6, .95, '#5a3a22'); B.steps(p, 2.6, -1.0)
    P.easel(empty((1.95, -.6, 0), parent=p), '#c0392b'); P.amphora(empty((-1.95, -.6, 0), parent=p))
    P.frame(empty((0, -.1, 1.9), parent=p), GOLD, .7, .5)
def fortress(p):   # 16 Conquerors, Empires & Military History: a stone keep with four towers and banners
    box(2.6, 1.6, 1.3, (0, 0, .65), '#9a9384', bevel=.03, parent=p)
    for x in (-1.3, 1.3):
        for y in (-.8, .8):
            cyl(.38, 1.9, (x, y, .95), '#8a8374', parent=p, verts=16)
            for k in range(6): box(.14, .14, .16, (x + math.cos(k)*.32, y + math.sin(k)*.32, 1.98), '#8a8374', bevel=.01, parent=p)
    for i in range(9): box(.16, .16, .18, (-1.0 + i*.25, -.8, 1.39), '#9a9384', bevel=.01, parent=p)
    B.door(p, 0, -.82, .7, .95, '#3a2418')
    for x, c in ((-1.3, '#9a2a26'), (1.3, '#2f4f7a')): cyl(.025, .7, (x, -.8, 2.2), '#3a2418', parent=p); box(.4, .02, .26, (x + .2, -.8, 2.42), c, parent=p)
    P.armour(empty((1.95, -1.3, 0), parent=p)); P.knight(empty((-1.95, -1.2, 0), parent=p))
def industry(p):   # 17 Global Brands & Industry: a glass office tower with a rising chart and coins
    box(1.6, 1.4, 2.8, (0, .1, 1.4), '#2a3a52', bevel=.03, rough=.15, parent=p)
    for z in range(1, 10): box(1.62, 1.42, .03, (0, .1, z*.28), '#ecd57f', emit=.5, bevel=0, parent=p)
    box(3.0, 1.0, .9, (0, -.3, .45), '#e8e2d4', bevel=.04, parent=p)
    B.door(p, 0, -.82, .8, .8, '#2a3a52')
    P.chart(empty((1.95, -.6, 0), parent=p)); P.coins(empty((-1.95, -.6, 0), parent=p))
    cyl(.05, .6, (0, .1, 3.1), GOLD, parent=p); sph(.1, (0, .1, 3.42), GOLD, emit=1.4, parent=p)
def journeys(p):   # 18 Destinations & Journeys: a travel pavilion under a globe arch, with a ship and a compass
    box(3.0, 1.4, 1.2, (0, .2, .6), '#f4e7c7', bevel=.05, parent=p)
    tor(1.25, .09, (0, -.3, 1.0), GOLD, rot=(R(90), 0, 0), metal=.5, rough=.35, parent=p)
    sph(.42, (0, -.3, 1.95), '#2c6fa8', parent=p); tor(.44, .03, (0, -.3, 1.95), GOLD, rot=(R(70), 0, 0), parent=p)
    B.door(p, 0, -.52, .8, .95, '#8a5a2c'); B.steps(p, 1.6, -.8)
    P.ship(empty((1.95, -.6, 0), parent=p)); P.compass(empty((-1.95, -.8, .1), parent=p)); P.mapscroll(empty((-1.95, -.3, 0), parent=p))
def motorsport(p):   # 19 Motorsport, Cycling & Endurance: a pit garage with a race car, tyres and a chequered flag
    box(3.0, 1.6, 1.3, (0, .1, .65), '#e8ecf2', bevel=.04, parent=p)
    box(3.1, 1.7, .12, (0, .1, 1.36), '#c0392b', bevel=.03, parent=p)
    for x in (-.8, .8): box(1.2, .05, .9, (x, -.7, .45), '#2a2f38', parent=p)
    P.racecar(empty((-.8, -1.3, 0), parent=p)); P.tyres(empty((1.95, -.8, 0), parent=p))
    e = empty((.9, -.75, 1.2), (0, 0, 0), p); chequer(e, 1.2, .4, 6)
    cyl(.03, 1.4, (1.95, .2, .7), '#d8dde6', parent=p); e2 = empty((2.25, .2, 1.1), parent=p); chequer(e2, .6, .4, 4)
def music(p):   # 20 Music, Theatre & Performing Arts: a concert hall with a shell roof, a piano and notes
    box(3.0, 1.6, 1.4, (0, 0, .7), '#5a2340', bevel=.05, parent=p)
    sph(1.4, (0, .2, 1.4), '#f1e4ea', scale=(1.1, .7, .55), parent=p)
    for i in range(7): tor(.6 + i*.12, .03, (0, -.55, 1.3), GOLD, rot=(R(90), 0, 0), parent=p)
    B.door(p, 0, -.82, .8, 1.0, '#8a1f4c'); P.curtain(empty((0, -.84, 0), parent=p), 1.0, 1.0, '#8a1f4c')
    P.piano(empty((1.95, -.5, 0), (0, 0, R(-20)), p)); P.mic(empty((-1.95, -.8, 0), parent=p))
    note(empty((-1.5, -.2, 1.9), parent=p)); note(empty((1.4, -.2, 2.1), parent=p))
def law(p):   # 21 Laws, Treaties & World Order: a domed court with columns and a pair of scales
    box(3.0, 1.6, 1.4, (0, .1, .7), '#e9e6dc', bevel=.04, parent=p)
    for x in (-1.15, -.7, -.25, .25, .7, 1.15): P.column(empty((x, -.8, 0), parent=p), 1.4, '#f4f1e8')
    box(2.9, .5, .14, (0, -.8, 1.47), '#f4f1e8', bevel=.03, parent=p); prism(3.0, .55, .45, (0, -.8, 1.54), '#ece7da', parent=p)
    cyl(.7, .35, (0, .2, 1.6), '#dcd6c6', parent=p, verts=32); sph(.66, (0, .2, 1.95), '#4e7a5a', scale=(1, 1, .75), parent=p, metal=.3, rough=.4)
    B.door(p, 0, -.7, .6, .95, '#3a2418'); B.steps(p, 2.6, -1.0)
    scales(empty((0, .2, 2.45), parent=p)); P.scroll(empty((1.95, -.7, 0), parent=p)); P.globe(empty((-1.95, -.7, 0), parent=p))

WINGS21 = {0: B.atrium, 1: B.cosmos, 2: matter, 3: wildlife, 4: B.discovery, 5: B.world, 6: B.sports, 7: B.people, 8: B.library_wing,
           9: B.table_wing, 10: earth, 11: body, 12: engineering, 13: B.time_wing, 14: antiquities, 15: B.arts, 16: fortress,
           17: industry, 18: journeys, 19: motorsport, 20: music, 21: law}
ICONS21 = {2: lambda e: atom(empty((0, 0, .55), parent=e)), 3: lambda e: P.dino(e), 10: P.volcano, 11: P.heart, 12: lambda e: P.plane(e),
           14: lambda e: P.easel(e, '#c0392b'), 16: P.armour, 17: P.chart, 18: P.compass, 19: lambda e: P.racecar(e), 20: P.piano, 21: scales}
