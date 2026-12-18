"""Wing entrance buildings and the Grand Atrium hall, built facing -Y."""
import math
from lib import box, cyl, sph, tor, empty, prism, GOLD
import props as P
R = math.radians
STONE, STONED, NAVY = '#e8e2d4', '#c9c1b0', '#1b2540'

def door(p, x=0, y=-1.0, w=.7, h=1.1, c='#3a2418'):
    box(w + .16, .12, h + .1, (x, y, h/2), GOLD, bevel=.03, rough=.35, metal=.5, parent=p)
    box(w, .14, h, (x, y - .01, h/2), c, bevel=.03, parent=p)
    cyl(w/2 + .08, .12, (x, y, h), GOLD, rot=(R(90), 0, 0), rough=.35, metal=.5, parent=p, verts=24)
    cyl(w/2, .14, (x, y - .01, h), c, rot=(R(90), 0, 0), parent=p, verts=24)
    for s in (-1, 1): sph(.035, (x + s*.08, y - .09, h*.48), GOLD, metal=.6, rough=.3, parent=p)
def steps(p, w=1.4, y=-1.2):
    for i in range(3): box(w - i*.12, .22, .08, (0, y - .3 + i*.12, .04 + i*.08), STONED, bevel=.02, parent=p)
def windows(p, xs, z, y, c='#ffd98a', h=.5, w=.3):
    for x in xs: box(w, .06, h, (x, y, z), c, bevel=.03, emit=1.4, parent=p); box(w + .08, .05, .06, (x, y + .01, z - h/2 - .03), STONE, parent=p)

def atrium(p, s=1.0):
    box(3.2, 2.0, 1.6, (0, 0, .8), STONE, bevel=.05, parent=p)
    box(3.4, 2.2, .14, (0, 0, 1.67), GOLD, bevel=.04, metal=.4, rough=.35, parent=p)
    for x in (-1.2, -.72, -.24, .24, .72, 1.2): P.column(empty((x, -1.15, 0), parent=p), 1.6)
    box(2.9, .5, .14, (0, -1.15, 1.67), STONE, bevel=.03, parent=p)
    prism(3.0, .55, .55, (0, -1.15, 1.74), STONE, parent=p)
    cyl(.75, .3, (0, .1, 1.85), STONED, parent=p, verts=32)
    sph(.72, (0, .1, 2.0), '#2c5ea8', scale=(1, 1, .8), parent=p, rough=.3)
    cyl(.73, .06, (0, .1, 2.0), GOLD, metal=.6, rough=.3, parent=p, verts=32)
    cyl(.05, .3, (0, .1, 2.7), GOLD, parent=p); sph(.09, (0, .1, 2.86), GOLD, emit=1.5, parent=p)
    # clock tower
    box(.6, .6, 1.6, (1.2, .5, 2.4), STONE, bevel=.04, parent=p)
    cyl(.22, .06, (1.2, .19, 2.85), '#f4efe4', rot=(R(90), 0, 0), parent=p); cyl(.25, .05, (1.2, .2, 2.85), GOLD, rot=(R(90), 0, 0), parent=p)
    box(.02, .02, .16, (1.2, .15, 2.9), '#222', parent=p); box(.12, .02, .02, (1.25, .15, 2.85), '#222', parent=p)
    cyl(.46, .6, (1.2, .5, 3.5), '#2c5ea8', r2=.02, verts=4, rot=(0, 0, R(45)), parent=p)
    door(p, 0, -.99, .7, 1.05); steps(p, 2.6, -1.25)
    windows(p, (-1.05, 1.05), .9, -1.01)

def cosmos(p):
    cyl(1.2, 1.4, (0, 0, .7), '#24305e', parent=p, verts=40)
    cyl(1.22, .1, (0, 0, 1.4), GOLD, metal=.5, rough=.35, parent=p, verts=40)
    sph(1.15, (0, 0, 1.42), '#d8dde6', scale=(1, 1, .85), metal=.5, rough=.3, parent=p)
    box(.36, 2.4, .9, (0, -.1, 2.0), '#16224a', bevel=.04, rot=(R(-30), 0, 0), parent=p)
    cyl(.18, 1.4, (0, -.9, 2.3), '#c89b4a', r2=.12, rot=(R(-55), 0, 0), metal=.6, rough=.35, parent=p)
    door(p, 0, -1.18, .6, .95, '#16224a')
    for a in (-35, 35): windows(empty((0, 0, 0), (0, 0, R(a)), p), (0,), .95, -1.19, '#9fc4ff', .32, .22)
    for x, z in ((-1.7, 2.5), (1.8, 2.7)): P.star_deco(empty((x, -.2, z), parent=p), GOLD)
def time_wing(p):
    box(3.0, 1.8, .3, (0, 0, .15), '#d9b77a', bevel=.03, parent=p)
    box(2.6, 1.4, 1.3, (0, .1, .95), '#e7cf9a', bevel=.04, parent=p)
    for x in (-1.1, -.55, 0.55, 1.1): P.column(empty((x, -.75, .3), parent=p), 1.3, '#f1e2bc')
    box(2.8, .5, .14, (0, -.75, 1.65), '#f1e2bc', bevel=.03, parent=p)
    prism(2.9, .55, .5, (0, -.75, 1.72), '#e7cf9a', parent=p)
    door(p, 0, -.64, .6, .95, '#5a3a22'); steps(p, 2.4, -.9)
    P.hourglass(empty((0, .1, 1.6), parent=p))
    P.pyramid(empty((1.9, .5, 0), parent=p), '#d9b77a'); P.amphora(empty((-1.7, -.6, 0), parent=p))
def arts(p):
    box(2.8, 1.6, 2.0, (0, 0, 1.0), '#7a2632', bevel=.05, parent=p)
    box(3.0, 1.8, .14, (0, 0, 2.05), GOLD, bevel=.04, metal=.4, rough=.35, parent=p)
    box(2.4, .7, .12, (0, -1.1, 1.5), '#1d1d26', bevel=.04, parent=p)
    for i in range(9): sph(.05, (-1.1 + i*.275, -1.46, 1.5), '#ffe9a0', emit=3, parent=p)
    box(1.6, .08, .3, (0, -1.47, 1.72), '#f4efe4', bevel=.02, emit=.6, parent=p)
    door(p, 0, -.8, .9, 1.15, '#8a1f2c'); P.curtain(empty((0, -.82, 0), parent=p), 1.2, 1.15)
    for x in (-1.0, 1.0): windows(p, (x,), 1.0, -.81, '#ffd98a', .7, .32)
    P.trophy(empty((0, 0, 2.1), parent=p))
def discovery(p):
    box(3.0, 1.6, 1.9, (0, 0, .95), '#bfe6e8', bevel=.04, rough=.1, parent=p)
    for x in (-1.5, -.75, 0, .75, 1.5): box(.08, 1.64, 1.9, (x, 0, .95), '#1f6b6a', bevel=.02, parent=p)
    for z in (.02, .95, 1.9): box(3.04, 1.64, .08, (0, 0, z), '#1f6b6a', bevel=.02, parent=p)
    sph(.8, (0, 0, 1.9), '#bfe6e8', scale=(1.4, 1, .7), rough=.1, parent=p)
    P.gear(empty((-.9, -.86, 1.4), parent=p), GOLD, .32)
    door(p, 0, -.82, .7, 1.0, '#1f6b6a'); P.rocket(empty((2.0, -.2, 0), parent=p)); P.bulb(empty((.9, -.9, 1.25), parent=p))
def world(p):
    box(3.0, 1.6, 1.5, (0, 0, .75), '#e7dcc4', bevel=.05, parent=p)
    cyl(.9, .3, (0, 0, 1.6), '#3d6b4a', parent=p, verts=32)
    P.globe(empty((0, 0, 1.7), parent=p))
    for i, c in enumerate(['#c0392b', '#2c5ea8', '#f6c544', '#3d7a4a', '#ffffff', '#d0743c']):
        P.flag(empty((-1.5 + i*.6, -1.2, 0), parent=p), c)
    door(p, 0, -.82, .7, 1.0, '#3d6b4a'); steps(p, 1.6, -1.05); windows(p, (-1.0, 1.0), .85, -.81, '#ffd98a', .5, .3)
def sports(p):
    cyl(1.8, 1.2, (0, .6, .6), '#2f5d8a', parent=p, verts=48)
    cyl(1.5, 1.25, (0, .6, .65), '#4c8a3c', parent=p, verts=48)
    for i in range(4): tor(1.55 + i*.06, .05, (0, .6, .7 + i*.15), '#e8ecf7', parent=p)
    box(1.4, .5, 1.5, (0, -1.2, .75), '#f4f4f4', bevel=.05, parent=p)
    door(p, 0, -1.46, .8, 1.05, '#2f5d8a')
    for x in (-1.8, 1.8):
        cyl(.05, 2.6, (x, .6, 1.3), '#d8dde6', parent=p); box(.5, .12, .3, (x, .55, 2.6), '#f4f4f4', emit=2.0, parent=p)
    P.trophy(empty((0, -1.2, 1.5), parent=p))
def people(p):
    box(3.0, 1.6, 1.6, (0, 0, .8), '#d5c5ff', bevel=.05, parent=p)
    box(3.2, 1.8, .14, (0, 0, 1.65), GOLD, bevel=.04, metal=.4, rough=.35, parent=p)
    cyl(1.0, .5, (0, 0, 1.97), '#bfaef0', r2=.6, verts=8, parent=p)
    door(p, 0, -.82, .7, 1.0, '#3a3350'); steps(p, 1.6, -1.05)
    for x in (-1.0, 1.0): P.frame(empty((x, -.83, 1.0), parent=p), '#5a3d6b', .5, .6)
    for x in (-1.9, 1.9): P.bust(empty((x, -.7, 0), parent=p))
def library_wing(p):
    box(3.0, 1.6, 2.1, (0, 0, 1.05), '#8a4a32', bevel=.04, parent=p)
    for z in (.5, 1.0, 1.5, 2.0): box(3.02, 1.62, .03, (0, 0, z), '#7a3e28', bevel=0, parent=p)
    box(3.2, 1.8, .14, (0, 0, 2.15), '#5a3d2b', bevel=.04, parent=p)
    cyl(1.7, .7, (0, 0, 2.5), '#3b4b5a', r2=.02, verts=4, rot=(0, 0, R(45)), parent=p)
    door(p, 0, -.82, .7, 1.1, '#3a2418')
    for x in (-1.0, 1.0): windows(p, (x,), 1.2, -.81, '#ffd98a', .9, .34)
    P.book(empty((1.9, -.6, 0), (0, 0, R(20)), p), '#8a2c2c'); P.book(empty((1.85, -.6, .12), (0, 0, R(-10)), p), '#2c5e8a')
    P.openbook(empty((-1.9, -.6, 0), parent=p))
def table_wing(p):
    box(3.0, 1.6, 1.8, (0, 0, .9), '#efe3cc', bevel=.04, parent=p)
    for i in range(8): box(.38, .7, .05, (-1.33 + i*.38, -1.08, 1.38), '#8a2c2c' if i % 2 else '#f4f2eb', rot=(R(22), 0, 0), bevel=.01, parent=p)
    box(3.1, 1.7, .12, (0, 0, 1.86), '#8a2c2c', bevel=.04, parent=p)
    door(p, 0, -.82, .7, 1.05, '#3a2418'); windows(p, (-1.0, 1.0), .85, -.81, '#ffd98a', .7, .45)
    for x in (-1.7, 1.7): P.cloche_table(empty((x, -1.5, 0), parent=p))
    P.ladle(empty((0, -.9, 1.5), parent=p))
WINGS = {0: atrium, 1: cosmos, 2: time_wing, 3: arts, 4: discovery, 5: world, 6: sports, 7: people, 8: library_wing, 9: table_wing}
