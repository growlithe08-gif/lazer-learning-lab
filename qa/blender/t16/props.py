"""Props, each built at the origin standing on z=0, about 1 unit tall."""
import math
from lib import box, cyl, sph, tor, empty, GOLD
R = math.radians
WOOD, DWOOD, PAPER, INK, STEEL, BRASS = '#9a6a42', '#5e3d26', '#f1e6cc', '#22283a', '#aab3c2', '#c89b4a'

def astrolabe(p):
    cyl(.08, .08, (0, 0, .04), DWOOD, parent=p); cyl(.03, .35, (0, 0, .25), BRASS, metal=.7, rough=.35, parent=p)
    tor(.38, .035, (0, 0, .78), BRASS, (R(90), 0, 0), parent=p, metal=.7, rough=.3)
    tor(.3, .03, (0, 0, .78), GOLD, (R(90), 0, R(60)), parent=p, metal=.7, rough=.3)
    sph(.12, (0, 0, .78), '#2c4a8a', parent=p)
def hourglass(p):
    for z in (.04, .96): cyl(.32, .08, (0, 0, z), DWOOD, parent=p)
    for a in range(3): cyl(.025, .9, (math.cos(a*2.1)*.26, math.sin(a*2.1)*.26, .5), WOOD, parent=p)
    cyl(.22, .42, (0, 0, .29), '#cfe6f0', r2=.03, parent=p, rough=.05)
    cyl(.03, .42, (0, 0, .71), '#cfe6f0', r2=.22, parent=p, rough=.05)
    cyl(.16, .14, (0, 0, .15), '#e7c37a', r2=.06, parent=p)
def trophy(p):
    box(.5, .5, .22, (0, 0, .11), '#2a2230', parent=p, bevel=.04)
    cyl(.06, .25, (0, 0, .35), GOLD, metal=.8, rough=.25, parent=p)
    cyl(.3, .4, (0, 0, .68), GOLD, r2=.16, metal=.8, rough=.25, parent=p)
    tor(.14, .035, (.3, 0, .7), GOLD, (R(90), 0, 0), parent=p, metal=.8, rough=.25)
    tor(.14, .035, (-.3, 0, .7), GOLD, (R(90), 0, 0), parent=p, metal=.8, rough=.25)
def medal(p):
    box(.12, .02, .5, (0, 0, .55), '#2b5fb0', bevel=.005, parent=p)
    cyl(.22, .05, (0, 0, .22), GOLD, rot=(R(90), 0, 0), metal=.8, rough=.25, parent=p)
def mapscroll(p):
    box(.9, .6, .02, (0, 0, .01), PAPER, bevel=.005, parent=p)
    box(.3, .2, .025, (-.15, .05, .02), '#7bb07a', bevel=.01, parent=p); box(.2, .25, .025, (.2, -.1, .02), '#7bb07a', bevel=.01, parent=p)
    for x in (-.47, .47): cyl(.05, .64, (x, 0, .05), DWOOD, rot=(R(90), 0, 0), parent=p)
def compass(p):
    cyl(.4, .1, (0, 0, .05), BRASS, metal=.6, rough=.35, parent=p); cyl(.34, .02, (0, 0, .11), PAPER, parent=p)
    box(.06, .5, .03, (0, 0, .13), '#c0392b', bevel=.01, rot=(0, 0, R(30)), parent=p)
def whistle(p):
    cyl(.18, .3, (0, 0, .18), '#d8dde6', rot=(0, R(90), 0), metal=.6, rough=.3, parent=p)
    box(.3, .14, .12, (.25, 0, .24), '#d8dde6', metal=.6, rough=.3, parent=p, bevel=.03)
def blueprint(p):
    box(.8, .6, .02, (0, 0, .01), '#2c5ea8', bevel=.005, parent=p)
    for i in range(4): box(.6, .01, .025, (0, -.2 + i*.13, .02), '#e8f0ff', bevel=0, parent=p)
    cyl(.05, .62, (.42, 0, .05), '#e8f0ff', rot=(R(90), 0, 0), parent=p)
def book(p, c='#8a2c2c'):
    box(.6, .45, .12, (0, 0, .06), c, bevel=.02, parent=p); box(.56, .43, .1, (.03, 0, .06), PAPER, bevel=.01, parent=p)
def openbook(p):
    for s in (-1, 1): box(.42, .55, .05, (s*.22, 0, .04), PAPER, rot=(0, R(-s*8), 0), bevel=.01, parent=p)
    box(.9, .6, .03, (0, 0, .015), '#7a2a2a', bevel=.01, parent=p)
def quill(p):
    box(.3, .3, .3, (0, 0, .15), INK, bevel=.06, parent=p)
    sph(.12, (.05, 0, .7), '#f4efe4', scale=(.4, 1, 2.6), rot=(0, R(-20), 0), parent=p)
    cyl(.015, .5, (0, 0, .45), '#f4efe4', rot=(0, R(-20), 0), parent=p)
def wrench(p):
    box(.12, .7, .06, (0, 0, .03), STEEL, metal=.7, rough=.3, parent=p, bevel=.02)
    tor(.12, .05, (0, .4, .03), STEEL, metal=.7, rough=.3, parent=p)
def pointer(p): cyl(.025, 1, (0, 0, .5), DWOOD, rot=(0, R(10), 0), parent=p); sph(.04, (.09, 0, 1), GOLD, parent=p)
def tablet(p):
    box(.55, .06, .75, (0, 0, .4), INK, bevel=.04, rot=(R(-12), 0, 0), parent=p)
    box(.47, .02, .62, (0, -.035, .41), '#45e8d6', bevel=.01, rot=(R(-12), 0, 0), emit=.6, parent=p)
def binoculars(p):
    for x in (-.14, .14): cyl(.11, .4, (x, 0, .12), INK, rot=(R(90), 0, 0), parent=p); cyl(.08, .02, (x, -.2, .12), '#7fb1d6', rot=(R(90), 0, 0), parent=p, rough=.1)
def flask(p, c='#45e8d6'):
    cyl(.32, .45, (0, 0, .23), '#dfeef4', r2=.08, parent=p, rough=.08); cyl(.07, .3, (0, 0, .6), '#dfeef4', parent=p, rough=.08)
    cyl(.28, .2, (0, 0, .11), c, r2=.18, parent=p, emit=.4)
def scroll(p): cyl(.12, .8, (0, 0, .12), PAPER, rot=(0, R(90), 0), parent=p); [cyl(.05, .1, (x, 0, .12), DWOOD, rot=(0, R(90), 0), parent=p) for x in (-.43, .43)]
def brush(p): cyl(.03, .7, (0, 0, .35), WOOD, rot=(0, R(15), 0), parent=p); cyl(.05, .14, (.1, 0, .74), '#c0392b', r2=.01, rot=(0, R(15), 0), parent=p)
def flag(p, c='#c0392b'):
    cyl(.025, 1.2, (0, 0, .6), STEEL, parent=p); box(.55, .03, .35, (.28, 0, 1.0), c, bevel=.01, parent=p)
def ladle(p): cyl(.03, .7, (0, 0, .55), STEEL, metal=.7, rough=.3, rot=(0, R(10), 0), parent=p); sph(.15, (-.05, 0, .16), STEEL, scale=(1, 1, .6), metal=.7, rough=.3, parent=p)
def telescope(p):
    for a in range(3): cyl(.03, 1.0, (math.cos(a*2.1)*.22, math.sin(a*2.1)*.22, .45), DWOOD, rot=(math.sin(a*2.1)*R(14), -math.cos(a*2.1)*R(14), 0), parent=p)
    cyl(.12, 1.1, (.1, 0, 1.05), BRASS, r2=.08, rot=(0, R(60), 0), metal=.6, rough=.35, parent=p)
def bat(p): cyl(.06, .9, (0, 0, .45), WOOD, r2=.03, rot=(0, R(8), 0), parent=p)
def racket(p):
    cyl(.03, .45, (0, 0, .22), INK, parent=p); tor(.22, .03, (0, 0, .7), '#e0c040', (R(90), 0, 0), parent=p)
    cyl(.21, .005, (0, 0, .7), '#f0f0f0', rot=(R(90), 0, 0), parent=p)
def torch(p): cyl(.06, .5, (0, 0, .25), WOOD, r2=.09, parent=p); sph(.12, (0, 0, .6), '#ffb347', scale=(1, 1, 1.6), emit=3, parent=p)
def gloves(p): [sph(.18, (x, 0, .18), '#c0392b', scale=(1, .8, 1.1), parent=p) for x in (-.2, .2)]
def knight(p):
    cyl(.22, .12, (0, 0, .06), '#f1ead8', parent=p); cyl(.15, .35, (0, 0, .3), '#f1ead8', r2=.12, parent=p)
    box(.2, .32, .32, (0, .04, .6), '#f1ead8', bevel=.08, rot=(R(20), 0, 0), parent=p)
def tastevin(p): cyl(.25, .1, (0, 0, .05), STEEL, metal=.8, rough=.25, parent=p); cyl(.2, .03, (0, 0, .09), '#7a1830', parent=p)
def baton(p): cyl(.015, .7, (0, 0, .35), '#f4f2eb', rot=(0, R(20), 0), parent=p); sph(.04, (-.11, 0, .03), DWOOD, parent=p)
def stopwatch(p): cyl(.25, .09, (0, 0, .25), STEEL, rot=(R(90), 0, 0), metal=.7, rough=.3, parent=p); cyl(.2, .02, (0, -.05, .25), PAPER, rot=(R(90), 0, 0), parent=p); cyl(.04, .1, (0, 0, .55), STEEL, parent=p)

HAND = dict(astrolabe=astrolabe, hourglass=hourglass, trophy=trophy, medal=medal, map=mapscroll, compass=compass, whistle=whistle,
            blueprint=blueprint, book=book, quill=quill, wrench=wrench, pointer=pointer, tablet=tablet, binoculars=binoculars,
            flask=flask, scroll=scroll, brush=brush, flag=flag, ladle=ladle, telescope=telescope, bat=bat, racket=racket,
            torch=torch, gloves=gloves, knight=knight, tastevin=tastevin, baton=baton, stopwatch=stopwatch)

# ---------- larger scenery props for room dioramas ----------
def globe(p): cyl(.25, .08, (0, 0, .04), DWOOD, parent=p); cyl(.03, .3, (0, 0, .2), BRASS, parent=p); sph(.38, (0, 0, .72), '#3f7fc0', parent=p); sph(.385, (0, 0, .72), '#6fb36a', scale=(.5, 1, .6), rot=(0, 0, R(30)), parent=p); tor(.43, .02, (0, 0, .72), BRASS, (R(70), 0, 0), parent=p, metal=.6)
def planet(p, c='#d99b6c'): sph(.45, (0, 0, .9), c, parent=p); tor(.72, .05, (0, 0, .9), '#e8d6a8', (R(70), R(10), 0), parent=p); cyl(.04, .45, (0, 0, .22), BRASS, parent=p); cyl(.2, .06, (0, 0, .03), INK, parent=p)
def easel(p, c='#3f7fc0'):
    for x in (-.25, .25): cyl(.03, 1.3, (x, 0, .62), WOOD, rot=(R(-8), 0, 0), parent=p)
    box(.7, .05, .55, (0, -.08, .9), PAPER, bevel=.01, parent=p); box(.5, .02, .3, (0, -.12, .92), c, bevel=.02, parent=p); sph(.1, (.12, -.13, 1.0), '#f6c544', parent=p)
def shelf(p, w=1.4, rows=3, seed=1):
    import random; r = random.Random(seed)
    box(w, .35, rows*.42 + .1, (0, 0, (rows*.42 + .1)/2), DWOOD, bevel=.02, parent=p)
    cols = ['#8a2c2c', '#2c5e8a', '#3d7a4a', '#c89b4a', '#2f6b6b', '#d0743c', '#e8e0cf']
    for row in range(rows):
        x = -w/2 + .1
        while x < w/2 - .14:
            bw = r.uniform(.06, .12); bh = r.uniform(.24, .34)
            box(bw, .26, bh, (x + bw/2, -.06, .08 + row*.42 + bh/2), r.choice(cols), bevel=.01, parent=p); x += bw + .015
def pedestal(p, top=None, c='#e8e2d4'):
    box(.55, .55, .9, (0, 0, .45), c, bevel=.05, parent=p); box(.65, .65, .08, (0, 0, .94), c, bevel=.03, parent=p)
    if top: e = empty((0, 0, .98), parent=p); e.scale = (.55, .55, .55); top(e)
def case(p, top=None):
    pedestal(p, None, '#3a2a20'); box(.6, .6, .55, (0, 0, 1.26), '#d8eef6', bevel=.02, parent=p, rough=.05)
    if top: e = empty((0, 0, .98), parent=p); e.scale = (.42, .42, .42); top(e)
def frame(p, c='#3f7fc0', w=.7, h=.55):
    box(w, .06, h, (0, 0, 0), GOLD, bevel=.02, metal=.5, rough=.35, parent=p); box(w - .12, .03, h - .12, (0, -.03, 0), c, bevel=.01, parent=p)
def tree(p, c='#4f9a4a', h=1.0):
    cyl(.08, h*.5, (0, 0, h*.25), '#6b4630', parent=p); sph(.38*h, (0, 0, h*.72), c, parent=p); sph(.26*h, (.18*h, .05, h*.95), c, parent=p)
def pine(p, c='#2f6b44'): cyl(.06, .3, (0, 0, .15), '#6b4630', parent=p); [cyl(.4 - i*.1, .4, (0, 0, .4 + i*.28), c, r2=.05, parent=p) for i in range(3)]
def rocket(p):
    cyl(.22, 1.0, (0, 0, .7), '#e8ecf7', parent=p); cyl(.22, .45, (0, 0, 1.42), '#c0392b', r2=0.01, parent=p)
    cyl(.09, .03, (0, -.21, .95), '#7fb1d6', rot=(R(90), 0, 0), parent=p)
    for a in range(3): box(.04, .32, .35, (math.cos(a*2.1)*.24, math.sin(a*2.1)*.24, .3), '#c0392b', rot=(0, 0, a*2.1 + R(90)), parent=p)
def gear(p, c=BRASS, r=.4):
    cyl(r, .12, (0, 0, 0), c, metal=.6, rough=.35, rot=(R(90), 0, 0), parent=p)
    for i in range(10): a = i*R(36); box(.12, .12, .14, (math.cos(a)*(r + .05), 0, math.sin(a)*(r + .05)), c, rot=(0, -a, 0), metal=.6, rough=.35, parent=p)
    cyl(r*.35, .14, (0, 0, 0), INK, rot=(R(90), 0, 0), parent=p)
def bulb(p): cyl(.12, .2, (0, 0, .1), STEEL, metal=.7, parent=p); sph(.3, (0, 0, .45), '#ffe9a0', emit=2.5, parent=p)
def computer(p):
    box(.8, .5, .04, (0, 0, .02), '#d8dde6', parent=p); box(.7, .06, .5, (0, .18, .4), '#2a3040', bevel=.03, parent=p)
    box(.6, .02, .4, (0, .145, .41), '#45e8d6', emit=.8, parent=p, bevel=.01)
def column(p, h=1.6, c='#e8e2d4'):
    box(.45, .45, .1, (0, 0, .05), c, parent=p); cyl(.17, h - .2, (0, 0, h/2), c, verts=16, parent=p, bevel=.01); box(.45, .45, .1, (0, 0, h - .05), c, parent=p)
def pyramid(p, c='#d9b77a'): cyl(.8, .9, (0, 0, .45), c, r2=0.01, verts=4, rot=(0, 0, R(45)), parent=p, bevel=.0)
def amphora(p, c='#b8643a'): sph(.3, (0, 0, .45), c, scale=(1, 1, 1.4), parent=p); cyl(.12, .25, (0, 0, .95), c, parent=p); cyl(.14, .1, (0, 0, .05), c, parent=p)
def dino(p, c='#7a9a5a', bone=False):
    col = '#efe6cf' if bone else c
    sph(.35, (0, 0, .7), col, scale=(1.6, .8, .9), parent=p)
    cyl(.14, .8, (-.75, 0, .7), col, r2=.03, rot=(0, R(100), 0), parent=p)
    cyl(.12, .5, (.55, 0, .95), col, rot=(0, R(40), 0), parent=p)
    sph(.18, (.78, 0, 1.18), col, scale=(1.5, .9, .8), parent=p)
    for x in (-.25, .25):
        for y in (-.18, .18): cyl(.07, .55, (x, y, .28), col, parent=p)
    if bone:
        for i in range(5): tor(.3, .025, (-.3 + i*.15, 0, .7), col, (0, R(90), 0), parent=p)
def skeleton_stand(p): box(.12, .12, .5, (0, 0, .25), INK, parent=p)
def skeleton(p, bone='#ece4d0'):
    """A classroom skeleton on a stand: skull, ribs, spine, pelvis and limbs, about 1 unit tall."""
    cyl(.24, .04, (0, 0, .02), DWOOD, parent=p); cyl(.022, .98, (0, -.11, .51), STEEL, metal=.6, rough=.35, parent=p)
    sph(.1, (0, 0, .93), bone, scale=(.9, 1, 1.08), parent=p); box(.1, .09, .04, (0, .01, .84), bone, bevel=.015, parent=p)
    for x in (-.035, .035): sph(.018, (x, .085, .94), INK, parent=p)
    cyl(.018, .4, (0, -.02, .6), bone, parent=p)
    for i, z in enumerate((.74, .70, .66, .62, .58)): tor(.085 - i*.006, .011, (0, 0, z), bone, (0, 0, 0), parent=p)
    box(.34, .05, .03, (0, 0, .78), bone, bevel=.012, parent=p)
    for x in (-.17, .17):
        cyl(.016, .17, (x, 0, .69), bone, parent=p); cyl(.014, .16, (x, .01, .53), bone, parent=p); sph(.03, (x, .015, .43), bone, scale=(1, .6, 1.2), parent=p)
    box(.2, .08, .06, (0, 0, .43), bone, bevel=.025, parent=p)
    for x in (-.065, .065):
        cyl(.019, .19, (x, 0, .32), bone, parent=p); sph(.024, (x, .005, .22), bone, parent=p); cyl(.016, .17, (x, 0, .125), bone, parent=p)
        box(.05, .1, .02, (x, .03, .05), bone, bevel=.008, parent=p)
def animal(p, c='#c89b4a'):
    sph(.3, (0, 0, .45), c, scale=(1.5, .9, .9), parent=p); sph(.2, (.45, 0, .65), c, parent=p)
    sph(.05, (.6, -.12, .72), INK, parent=p); sph(.05, (.6, .12, .72), INK, parent=p)
    for x in (-.25, .25):
        for y in (-.15, .15): cyl(.06, .3, (x, y, .15), c, parent=p)
    sph(.07, (.42, -.12, .86), c, scale=(1, 1, 1.4), parent=p); sph(.07, (.42, .12, .86), c, scale=(1, 1, 1.4), parent=p)
def fence(p, n=5):
    for i in range(n): box(.08, .08, .5, (i*.3, 0, .25), WOOD, parent=p)
    box(n*.3, .05, .06, ((n - 1)*.15, 0, .38), WOOD, parent=p); box(n*.3, .05, .06, ((n - 1)*.15, 0, .18), WOOD, parent=p)
def plane(p, c='#e8ecf7', accent='#2c5ea8', ex=0.0):
    """Airliner, remodelled 23 Dec 2026: tapered fuselage, swept wings with underwing engines, tailplane, fin,
    window strip, gear. ex > 0 pulls the assemblies apart along their mounting axes (exploded view)."""
    z = .52
    nose = empty((ex*.55, 0, 0), parent=p); tail = empty((-ex*.55, 0, 0), parent=p)
    cyl(.15, 1.1, (0, 0, z), c, rot=(0, R(90), 0), verts=40, parent=p)                      # cabin barrel
    for i in range(14): box(.035, .31, .03, (.52 - i*.075, 0, z + .055), '#22314c', bevel=.008, parent=p)  # windows
    box(1.2, .3, .02, (0, 0, z - .02), accent, bevel=0, parent=p, rough=.5)                 # cheatline
    cyl(.15, .38, (.74, 0, z), c, r2=.035, rot=(0, R(90), 0), verts=40, parent=nose)        # nose taper
    sph(.06, (.93, 0, z - .01), c, scale=(1.3, 1, .9), parent=nose)
    box(.08, .15, .03, (.79, 0, z + .062), '#1c2a40', bevel=.012, rot=(0, R(-22), 0), parent=nose, metal=.3)  # cockpit glass
    cyl(.15, .5, (-.8, 0, z + .03), c, r2=.03, rot=(0, R(-90), 0), verts=40, parent=tail)    # tail cone
    fin = empty((-.9, 0, z + .12 + ex*.5), (0, R(-28), 0), parent=tail)
    box(.24, .03, .36, (0, 0, .16), accent, bevel=.012, parent=fin)                             # fin in livery colour
    for sd in (-1, 1):
        w = empty((.06, sd*(.14 + ex*.6), z - .07), (0, 0, R(sd*28)), parent=p)              # swept wing
        box(.32, .82, .035, (0, sd*.41, 0), c, bevel=.015, parent=w)
        box(.09, .03, .12, (-.06, sd*.83, .06), accent, bevel=.01, parent=w)                    # winglet
        eng = empty((0, 0, -ex*.45), parent=w)
        cyl(.075, .3, (.12, sd*.3, -.1), '#c9ced9', rot=(0, R(90), 0), verts=28, parent=eng, metal=.4)  # nacelle
        cyl(.06, .02, (.275, sd*.3, -.1), '#2a2f3a', rot=(0, R(90), 0), parent=eng, metal=.6)  # fan face
        box(.1, .03, .06, (.1, sd*.3, -.04), c, bevel=.01, parent=eng)                          # pylon
        t = empty((-.92, sd*(.06 + ex*.35), z + .06), (0, 0, R(sd*30)), parent=tail)          # tailplane
        box(.17, .34, .025, (0, sd*.16, 0), c, bevel=.01, parent=t)
        g = empty((0, 0, -ex*.3), parent=p)
        cyl(.025, .1, (.05, sd*.16, z - .33), INK, parent=g)                                    # main gear
        cyl(.04, .04, (.05, sd*.16, z - .4), INK, rot=(R(90), 0, 0), parent=g)
    g = empty((0, 0, -ex*.3), parent=nose)
    cyl(.02, .12, (.62, 0, z - .2), INK, parent=g); cyl(.035, .035, (.62, 0, z - .27), INK, rot=(R(90), 0, 0), parent=g)
    if ex == 0:
        cyl(.05, .1, (0, 0, .05), INK, parent=p); cyl(.3, .04, (0, 0, .02), '#1b2540', parent=p)  # display stand
        cyl(.018, z - .2, (0, 0, (z - .1)/2 + .05), BRASS, parent=p, metal=.6)
def racecar(p, c='#c0392b'):
    box(1.2, .38, .16, (0, 0, .22), c, bevel=.06, parent=p); box(.35, .3, .14, (-.05, 0, .36), INK, bevel=.05, parent=p)
    box(.15, .7, .04, (.62, 0, .16), c, parent=p); box(.12, .6, .2, (-.62, 0, .42), c, parent=p)
    for x in (-.4, .4):
        for y in (-.27, .27): cyl(.14, .12, (x, y, .14), INK, rot=(R(90), 0, 0), parent=p)
def stockcar(p, c='#c8202f', accent='#f4f2eb', ex=0.0):
    """NASCAR-style stock car, added 23 Dec 2026 for the NASCAR room: steel tube chassis rails, roll cage, V8 with two
    valve covers, seat, a composite body with fenders, greenhouse and door number panels, front splitter, rear
    spoiler, side skirts and four single-lug wheels. ex > 0 pulls the assemblies apart (exploded view)."""
    zr = .13                                                              # wheel radius: the car stands on its tyres
    ch = empty((0, 0, 0), parent=p)                                       # chassis stays put
    for sd in (-1, 1): box(1.3, .05, .05, (0, sd*.2, zr + .02), '#4a505c', bevel=.01, parent=ch, metal=.5, rough=.4)
    for x in (-.5, 0, .5): box(.05, .44, .05, (x, 0, zr + .02), '#4a505c', bevel=.01, parent=ch, metal=.5, rough=.4)
    cage = empty((0, 0, ex*.55), parent=p)                                # roll cage lifts after the body
    for x in (-.22, .18):
        for sd in (-1, 1): cyl(.016, .26, (x, sd*.2, zr + .17), '#e4c25a', parent=cage, metal=.4, rough=.4)
        cyl(.016, .42, (x, 0, zr + .3), '#e4c25a', rot=(R(90), 0, 0), parent=cage, metal=.4, rough=.4)
    for sd in (-1, 1): cyl(.016, .42, (-.02, sd*.2, zr + .3), '#e4c25a', rot=(0, R(90), 0), parent=cage, metal=.4, rough=.4)
    seat = empty((-ex*.2, 0, ex*.35), parent=p)
    box(.2, .17, .05, (-.08, .08, zr + .08), '#1b1f2a', bevel=.02, parent=seat); box(.05, .17, .22, (-.18, .08, zr + .19), '#1b1f2a', bevel=.02, parent=seat)
    eng = empty((ex*.55, 0, ex*.25), parent=p)                            # V8 slides forward out of the bay
    box(.3, .2, .13, (.46, 0, zr + .1), '#8d939e', bevel=.02, parent=eng, metal=.6, rough=.35)
    for sd in (-1, 1): box(.28, .06, .05, (.46, sd*.085, zr + .19), '#c8202f' if c != '#c8202f' else '#2c5ea8', bevel=.015, parent=eng, metal=.3)
    cyl(.05, .05, (.46, 0, zr + .23), '#2a2f3a', parent=eng, metal=.5)
    body = empty((0, 0, ex*1.0), parent=p)                                # composite body shell lifts clear
    box(1.42, .6, .16, (0, 0, zr + .13), c, bevel=.06, parent=body)                         # lower body
    box(.5, .58, .06, (.45, 0, zr + .23), c, bevel=.04, rot=(0, R(4), 0), parent=body)       # hood
    box(.42, .58, .05, (-.5, 0, zr + .23), c, bevel=.03, parent=body)                       # deck lid
    gh = empty((-.06, 0, zr + .3), parent=body)                                             # greenhouse
    box(.5, .5, .14, (0, 0, 0), c, bevel=.05, parent=gh)
    box(.16, .46, .11, (.26, 0, -.01), '#1c2a40', bevel=.03, rot=(0, R(-38), 0), parent=gh, metal=.3, rough=.15)
    box(.12, .46, .1, (-.26, 0, -.02), '#1c2a40', bevel=.03, rot=(0, R(34), 0), parent=gh, metal=.3, rough=.15)
    for sd in (-1, 1):
        box(.3, .01, .08, (0, sd*.252, 0), '#1c2a40', bevel=.01, parent=gh, metal=.3, rough=.15)                  # side glass
        cyl(.075, .012, (-.02, sd*.301, zr + .12), accent, rot=(R(90), 0, 0), verts=32, parent=body)            # door number roundel
        box(.05, .006, .09, (-.02, sd*.309, zr + .12), '#11151f', bevel=0, parent=body)
        for x in (-.44, .44): box(.34, .03, .045, (x, sd*.298, zr + .19), c, bevel=.02, parent=body)          # fender lips over the wheels
    box(.2, .2, .006, (-.06, 0, zr + .375), accent, bevel=.01, parent=body)                                     # roof number panel
    box(.04, .12, .008, (-.06, 0, zr + .38), '#11151f', bevel=0, parent=body)
    box(.6, .02, .03, (.1, 0, zr + .21), accent, bevel=.005, parent=body)                                       # hood stripe hint
    spl = empty((ex*.45, 0, -ex*.05), parent=p)                                                               # front splitter
    box(.14, .62, .02, (.74, 0, zr - .02), '#1b1f2a', bevel=.005, parent=spl)
    spo = empty((-ex*.4, 0, ex*.7), parent=p)                                                                 # rear spoiler
    box(.03, .58, .08, (-.7, 0, zr + .3), '#1b1f2a', bevel=.005, rot=(0, R(-15), 0), parent=spo)
    for sd in (-1, 1): box(.08, .015, .1, (-.68, sd*.29, zr + .28), '#1b1f2a', bevel=.004, parent=spo)
    for sd in (-1, 1):
        sk = empty((0, sd*ex*.3, -ex*.02), parent=p)                                                          # side skirt
        box(.7, .02, .04, (0, sd*.305, zr + .02), '#1b1f2a', bevel=.005, parent=sk)
        for x in (-.44, .44):
            w = empty((0, sd*ex*.65, 0), parent=p)                                                            # wheels slide outward
            cyl(zr, .11, (x, sd*.27, zr), '#14161c', rot=(R(90), 0, 0), verts=40, parent=w, rough=.8)        # tyre
            cyl(.085, .115, (x, sd*.27, zr), '#c9ced9', rot=(R(90), 0, 0), verts=32, parent=w, metal=.6, rough=.3)  # rim
            cyl(.025, .13, (x, sd*.27, zr), GOLD, rot=(R(90), 0, 0), verts=6, parent=w, metal=.8, rough=.25)  # single centre-lock lug
def ball(p, c='#f4f4f4'): sph(.25, (0, 0, .25), c, parent=p); sph(.255, (0, 0, .25), INK, scale=(.25, .25, 1.0), parent=p)
def goal(p):
    for x in (-.8, .8): cyl(.04, .8, (x, 0, .4), '#f4f4f4', parent=p)
    cyl(.04, 1.64, (0, 0, .8), '#f4f4f4', rot=(0, R(90), 0), parent=p); box(1.6, .5, .78, (0, .3, .4), '#dfe6ee', parent=p, rough=.9)
def chessboard(p):
    for i in range(6):
        for j in range(6): box(.18, .18, .06, ((i - 2.5)*.18, (j - 2.5)*.18, .03), '#f1ead8' if (i + j) % 2 else '#3a2a20', bevel=0, parent=p)
    for k, (i, j) in enumerate([(0, 1), (2, 0), (4, 4), (1, 5), (5, 2)]):
        cyl(.06, .2, ((i - 2.5)*.18, (j - 2.5)*.18, .16), '#f1ead8' if k % 2 else INK, r2=.04, parent=p); sph(.05, ((i - 2.5)*.18, (j - 2.5)*.18, .28), '#f1ead8' if k % 2 else INK, parent=p)
def piano(p):
    box(1.2, .55, .7, (0, 0, .55), INK, bevel=.05, parent=p, rough=.25); box(1.1, .2, .04, (0, -.33, .72), '#f4f4f4', parent=p)
    for i in range(8): box(.05, .12, .04, (-.5 + i*.14, -.3, .76), INK, parent=p)
    for x in (-.5, .5): cyl(.04, .3, (x, 0, .15), INK, parent=p)
def mic(p): cyl(.15, .05, (0, 0, .03), INK, parent=p); cyl(.025, 1.1, (0, 0, .58), STEEL, metal=.7, parent=p); sph(.1, (0, 0, 1.18), '#8a93a6', scale=(1, 1, 1.3), metal=.6, rough=.4, parent=p)
def camera_film(p):
    for a in range(3): cyl(.03, .9, (math.cos(a*2.1)*.2, math.sin(a*2.1)*.2, .42), INK, rot=(math.sin(a*2.1)*R(12), -math.cos(a*2.1)*R(12), 0), parent=p)
    box(.5, .3, .32, (0, 0, 1.0), INK, bevel=.05, parent=p); cyl(.1, .25, (.3, 0, 1.0), '#555', rot=(0, R(90), 0), parent=p)
    for x in (-.12, .14): cyl(.17, .05, (x, 0, 1.35), INK, rot=(R(90), 0, 0), parent=p)
def clapper(p): box(.6, .05, .4, (0, 0, .2), INK, parent=p); box(.6, .05, .1, (0, 0, .46), '#f4f4f4', rot=(0, R(-12), 0), parent=p)
def curtain(p, w=2.6, h=1.8, c='#8a1f2c'):
    for s in (-1, 1):
        for i in range(4): cyl(.11, h, (s*(w/2 - .1 - i*.18), 0, h/2), c, verts=10, parent=p)
    box(w, .2, .25, (0, 0, h), c, parent=p); box(w, .22, .06, (0, 0, h - .15), GOLD, parent=p)
def stage(p, w=2.6): box(w, 1.0, .25, (0, 0, .125), '#6b4630', parent=p); box(w, .05, .05, (0, -.5, .26), GOLD, parent=p)
def cloche_table(p):
    cyl(.6, .06, (0, 0, .72), '#f4f2eb', parent=p); cyl(.06, .7, (0, 0, .36), DWOOD, parent=p); cyl(.25, .04, (0, 0, .02), DWOOD, parent=p)
    sph(.3, (0, 0, .76), '#c8ccd4', scale=(1, 1, .7), metal=.8, rough=.2, parent=p); sph(.04, (0, 0, .99), '#c8ccd4', metal=.8, rough=.2, parent=p)
    cyl(.17, .02, (.42, -.2, .76), '#f4f4f4', parent=p)
def chalkboard(p):
    box(1.4, .06, .8, (0, 0, .9), '#24483a', bevel=.02, parent=p); box(1.5, .08, .06, (0, 0, .48), WOOD, parent=p)
    for i in range(3): box(.6 - i*.15, .01, .03, (-.2, -.04, 1.1 - i*.15), '#f4f4f4', bevel=0, parent=p)
def desk(p): box(1.0, .55, .06, (0, 0, .62), WOOD, parent=p); [box(.06, .06, .6, (x, y, .3), DWOOD, parent=p) for x in (-.44, .44) for y in (-.22, .22)]
def heart(p): sph(.28, (-.14, 0, .6), '#c0392b', parent=p); sph(.28, (.14, 0, .6), '#c0392b', parent=p); cyl(.36, .5, (0, 0, .32), '#c0392b', r2=.02, verts=16, rot=(R(180), 0, 0), parent=p)
def brain(p): sph(.38, (0, 0, .5), '#f0a3b5', scale=(1.25, 1, .85), parent=p); [tor(.2 + i*.08, .025, (0, 0, .55), '#d98aa0', (R(90), 0, R(i*30)), parent=p) for i in range(3)]
def dna(p):
    for i in range(10):
        a = i*R(36); z = .1 + i*.12
        sph(.06, (math.cos(a)*.25, math.sin(a)*.25, z), '#45e8d6', parent=p); sph(.06, (-math.cos(a)*.25, -math.sin(a)*.25, z), '#ff8a4a', parent=p)
        cyl(.015, .5, (0, 0, z), '#e8ecf7', rot=(0, R(90), a), parent=p)
def coins(p): [cyl(.2, .05, (r*.1, 0, .03 + i*.055), GOLD, metal=.8, rough=.3, parent=p) for r in (0, 4) for i in range(5 if r else 8)]
def chart(p): [box(.15, .15, h, (-.3 + i*.2, 0, h/2), c, parent=p) for i, (h, c) in enumerate([(.3, '#2c5ea8'), (.5, '#45e8d6'), (.42, '#2c5ea8'), (.8, GOLD)])]
def volcano(p): cyl(.8, .8, (0, 0, .4), '#6b5a4a', r2=.22, verts=12, parent=p); cyl(.2, .06, (0, 0, .81), '#ff6a2a', emit=3, parent=p)
def mountain(p, c='#7d8aa0'): cyl(.7, 1.0, (0, 0, .5), c, r2=.02, verts=7, parent=p); cyl(.22, .3, (0, 0, .86), '#f4f6fa', r2=.0, verts=7, parent=p)
def ship(p): box(1.2, .4, .25, (0, 0, .2), '#8a3d22', bevel=.1, parent=p); cyl(.03, 1.0, (0, 0, .8), WOOD, parent=p); box(.03, .5, .55, (0, 0, .85), PAPER, parent=p)
def train(p):
    box(1.0, .4, .45, (0, 0, .4), '#2c5e3a', bevel=.06, parent=p); box(.35, .42, .35, (-.3, 0, .8), '#2c5e3a', bevel=.05, parent=p)
    cyl(.08, .3, (.35, 0, .8), INK, parent=p); [cyl(.13, .44, (x, 0, .14), INK, rot=(R(90), 0, 0), parent=p) for x in (-.3, 0, .3)]
def bust(p): pedestal(p, None); sph(.18, (0, 0, 1.25), '#efe9dc', parent=p); cyl(.22, .2, (0, 0, 1.05), '#efe9dc', r2=.12, parent=p)
def portrait_wall(p, seed=0):
    cs = ['#3f7fc0', '#c0392b', '#3d7a4a', '#c89b4a', '#2f6b6b']
    for i, (x, z) in enumerate([(-.55, .2), (.1, .35), (.6, .05)]):
        e = empty((x, 0, z), parent=p); frame(e, cs[(i + seed) % 5], .45, .55)
def stamp_pass(p): book(p, '#1f3a5f'); cyl(.12, .2, (.45, .1, .1), '#c0392b', parent=p); cyl(.04, .2, (.45, .1, .3), WOOD, parent=p)
def periodic(p):
    cs = ['#45e8d6', '#ff8a4a', '#6fd16f', '#4a9eff', '#f6c544']
    for i in range(6):
        for j in range(3): box(.2, .04, .2, ((i - 2.5)*.23, 0, j*.23), cs[(i + j) % 5], bevel=.02, parent=p)
def cup(p): cyl(.22, .4, (0, 0, .2), '#f4f2eb', r2=.18, parent=p); cyl(.18, .02, (0, 0, .4), '#5e3d26', parent=p); tor(.1, .03, (.24, 0, .22), '#f4f2eb', (R(90), 0, 0), parent=p)
def podium(p): [box(.5, .5, h, (x, 0, h/2), c, bevel=.03, parent=p) for x, h, c in ((-.5, .35, '#aab3c2'), (0, .55, GOLD), (.5, .25, '#b8743a'))]
def tyres(p): [tor(.2, .09, (0, 0, .09 + i*.17), INK, parent=p) for i in range(3)]
def lamp(p): cyl(.04, 1.4, (0, 0, .7), INK, parent=p); sph(.12, (0, 0, 1.45), '#ffe2a0', emit=3, parent=p)
def star_deco(p, c=GOLD):
    for i in range(5): a = i*R(72); box(.08, .04, .3, (math.cos(a)*.12, 0, math.sin(a)*.12), c, rot=(0, -a + R(90), 0), emit=1.5, parent=p)
def wave(p): [sph(.3, (i*.4 - .6, 0, .1), '#3f7fc0', scale=(1, 1, .4), parent=p) for i in range(4)]
def armour(p): pedestal(p, None, '#5e5a54'); cyl(.2, .45, (0, 0, 1.15), STEEL, r2=.25, metal=.8, rough=.3, parent=p); sph(.15, (0, 0, 1.5), STEEL, metal=.8, rough=.3, parent=p)
def satellite(p): box(.3, .3, .3, (0, 0, .9), GOLD, metal=.6, parent=p); [box(.6, .02, .3, (s*.5, 0, .9), '#2c4a8a', parent=p) for s in (-1, 1)]; cyl(.03, .7, (0, 0, .35), INK, parent=p)
def taste_table(p):
    """T23 Flavour Lab: round tasting table with five clay taste orbs (sweet, sour, salty, bitter, umami) on dishes."""
    cyl(.62, .06, (0, 0, .72), '#f4f2eb', parent=p); cyl(.06, .7, (0, 0, .36), DWOOD, parent=p); cyl(.25, .04, (0, 0, .02), DWOOD, parent=p)
    for i, c in enumerate(('#f4a6b8', '#c8e36b', '#9fd3e6', '#c99a63', '#e88a5f')):
        a = -math.pi / 2 + i * 2 * math.pi / 5; x, y = math.cos(a) * .4, math.sin(a) * .4
        cyl(.13, .025, (x, y, .765), '#ffffff', parent=p); sph(.09, (x, y, .85), c, parent=p)
    cyl(.05, .1, (0, 0, .8), BRASS, metal=.6, rough=.35, parent=p)

# ---- T33-P3b festival rooms (24 Dec 2026): toy-clay props, about 1 unit tall, front facing -y ----
def pumpkin(p, s=1.0):
    """A carved jack-o'-lantern: ribbed orange lobes, a stem and a glowing face."""
    for i in range(8):
        a = i*R(45); sph(.2*s, (math.cos(a)*.17*s, math.sin(a)*.17*s, .3*s), '#e8761e', scale=(1, 1, 1.25), parent=p)
    sph(.3*s, (0, 0, .3*s), '#f08a24', scale=(1.05, 1.05, .95), parent=p)
    cyl(.045*s, .16*s, (0, 0, .64*s), '#5e6b2e', r2=.03*s, rot=(R(12), 0, 0), parent=p)
    for x in (-.11, .11):
        cyl(.06*s, .05*s, (x*s, -.33*s, .4*s), '#ffcf5a', verts=3, rot=(R(90), 0, 0), emit=4, parent=p)
    box(.26*s, .04*s, .07*s, (0, -.34*s, .2*s), '#ffcf5a', bevel=.01, emit=4, parent=p)
    [box(.05*s, .045*s, .05*s, (x*s, -.345*s, .245*s), '#f08a24', bevel=.005, parent=p) for x in (-.07, .07)]
def pumpkin_small(p): pumpkin(p, .6)
def paper_lantern(p, c='#d8402f', h=1.25):
    """A round festival lantern on a carved stand, gold caps, a tassel and a soft inner glow."""
    cyl(.18, .05, (0, 0, .025), DWOOD, parent=p); cyl(.025, h, (0, 0, h/2), DWOOD, parent=p)
    box(.36, .04, .04, (.15, 0, h), DWOOD, bevel=.01, parent=p)
    sph(.26, (.3, 0, h - .35), c, scale=(1, 1, .82), emit=.9, parent=p)
    [tor(.255 - abs(z)*.25, .012, (.3, 0, h - .35 + z), shade_l(c), parent=p) for z in (-.12, 0, .12)]
    cyl(.1, .05, (.3, 0, h - .14), GOLD, metal=.5, parent=p); cyl(.1, .05, (.3, 0, h - .56), GOLD, metal=.5, parent=p)
    cyl(.012, .1, (.3, 0, h - .1), GOLD, parent=p); cyl(.03, .2, (.3, 0, h - .68), '#f0c060', r2=.005, parent=p)
def shade_l(c):
    v = [int(c[i:i + 2], 16) for i in (1, 3, 5)]; return '#%02x%02x%02x' % tuple(max(0, int(x*.62)) for x in v)
def bon_lantern(p): paper_lantern(p, '#f4ead0', 1.1)
def garland(p, cols=('#d8402f', '#f0c060', '#d8402f', '#f0c060', '#d8402f')):
    """A sagging string of small lanterns or flags for a back wall."""
    n = len(cols)
    for i, c in enumerate(cols):
        x = -1.0 + i*(2.0/(n - 1)); z = -.18*(1 - (x/1.0)**2)
        sph(.11, (x, 0, z), c, scale=(1, 1, .85), emit=.8, parent=p); cyl(.004, .08, (x, 0, z + .12), INK, parent=p)
    [box(.52, .006, .006, (-.75 + j*.5, 0, .02 - (.12 if j in (1, 2) else .05)), INK, bevel=0, parent=p) for j in range(4)]
def papel_picado(p): garland(p, ('#f06aa0', '#f0a04b', '#6fcf8e', '#5aa0e8', '#f0c060'))
def menorah(p):
    """A nine-branched Hanukkah lamp: eight lights in a row and the taller helper light at the centre."""
    cyl(.22, .06, (0, 0, .03), GOLD, metal=.7, rough=.3, parent=p); cyl(.05, .7, (0, 0, .4), GOLD, metal=.7, rough=.3, parent=p)
    box(1.1, .05, .05, (0, 0, .75), GOLD, bevel=.01, metal=.7, rough=.3, parent=p)
    for i in range(9):
        x = -.52 + i*.13; z = .75 + (.16 if i == 4 else 0)
        if i == 4: cyl(.025, .16, (x, 0, .83), GOLD, metal=.7, parent=p)
        cyl(.03, .14, (x, 0, z + .09), '#f4f2eb', parent=p); sph(.03, (x, 0, z + .2), '#ffcf5a', scale=(1, 1, 1.6), emit=5, parent=p)
def mooncakes(p):
    cyl(.4, .04, (0, 0, .02), '#f4f2eb', parent=p)
    for i, (x, y, z) in enumerate([(-.16, -.05, .04), (.16, -.02, .04), (0, .12, .04), (0, .04, .12)]):
        cyl(.13, .08, (x, y, z + .04), '#c2843c', bevel=.02, parent=p); tor(.1, .012, (x, y, z + .085), '#9a6326', parent=p)
        cyl(.04, .01, (x, y, z + .085), '#9a6326', parent=p)
def sugar_skull(p):
    """A decorated calavera on a small ofrenda box, with marigolds."""
    box(.6, .45, .3, (0, 0, .15), '#6b2a5a', bevel=.03, parent=p); box(.62, .47, .03, (0, 0, .31), '#f0a04b', bevel=.01, parent=p)
    sph(.2, (0, 0, .52), '#f4f0e6', scale=(1, .95, 1.05), parent=p); box(.2, .16, .1, (0, -.02, .36), '#f4f0e6', bevel=.03, parent=p)
    [sph(.055, (x, -.17, .55), c, parent=p) for x, c in ((-.075, '#3fb6a8'), (.075, '#f06aa0'))]
    sph(.025, (0, -.19, .47), '#22283a', parent=p); [sph(.02, (x, -.17, .66), '#f0a04b', parent=p) for x in (-.08, 0, .08)]
    [sph(.07, (x, y, .38), '#f08a24', scale=(1, 1, .7), parent=p) for x, y in ((-.24, -.14), (.24, -.12), (-.22, .14), (.25, .15))]
def marigolds(p):
    cyl(.16, .25, (0, 0, .125), '#b8643a', r2=.12, parent=p)
    for i in range(9):
        a = i*R(40); sph(.08, (math.cos(a)*.09, math.sin(a)*.09, .34 + (i % 3)*.04), '#f08a24' if i % 2 else '#f0b030', scale=(1, 1, .75), parent=p)
def colour_bowls(p):
    """Four bowls of Holi colour powder."""
    for (x, y), c in zip(((-.22, -.12), (.22, -.12), (-.22, .2), (.22, .2)), ('#f06aa0', '#f0c030', '#3fbf6a', '#3f7fe0')):
        cyl(.16, .1, (x, y, .05), '#efe3cc', r2=.12, parent=p); sph(.13, (x, y, .1), c, scale=(1, 1, .55), parent=p)
def dreidel(p):
    box(.26, .26, .26, (0, 0, .33), '#3f7fc0', bevel=.03, parent=p)
    cyl(.18, .16, (0, 0, .13), '#3f7fc0', r2=.01, verts=4, rot=(R(180), 0, R(45)), parent=p)
    cyl(.025, .18, (0, 0, .55), '#f4f2eb', parent=p); [box(.12, .01, .12, (0, -.132, .33), GOLD, bevel=.005, parent=p)]
def full_moon(p):
    """A pale full moon on a carved stand, with a few soft maria, for the Mid-Autumn room."""
    cyl(.2, .06, (0, 0, .03), DWOOD, parent=p); cyl(.03, .35, (0, 0, .2), DWOOD, parent=p)
    sph(.4, (0, 0, .8), '#f4ecd2', emit=.6, parent=p)
    [sph(r, (x, -.33, z), '#d9cfae', scale=(1, .35, 1), parent=p) for r, x, z in ((.09, -.1, .9), (.06, .12, .78), (.07, -.02, .65))]
