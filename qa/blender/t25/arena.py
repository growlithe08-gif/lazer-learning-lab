"""T25 Multi-Sport Simulation Arena: clay diorama of one hall holding a kart track, football pitch, basketball court,
tennis court, boxing ring, running track, cricket strip, ice rink and a giant chessboard. Usage: T25_OUT=dir blender-python arena.py"""
import bpy, math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 't16'))
from lib import reset, box, cyl, sph, tor, empty, lights, camera, render, rng, GOLD
OUT = os.environ.get('T25_OUT', '/tmp/t25-arena'); os.makedirs(OUT, exist_ok=True)
reset(); r = rng(5)
W, D = 22, 12
box(W, D, .4, (0, 0, -.2), '#1d2733'); box(W + .08, D + .08, .06, (0, 0, .01), GOLD)
def line(sx, sy, loc, c='#f4f2eb'): box(sx, sy, .02, (loc[0], loc[1], loc[2] if len(loc) > 2 else .06), c, bevel=0)
# running track oval around the hall (two straights + bends as torus halves)
for y in (-5.1, 5.1): box(13, 1.2, .06, (0, y, .04), '#b5523a', bevel=0)
for x, sgn in ((-6.5, -1), (6.5, 1)):
    for k in range(36):
        a0 = -math.pi / 2 + k * math.pi / 36; a = a0 + math.pi / 72
        box(1.2, .48, .06, (x + sgn * 5.1 * math.cos(a), 5.1 * math.sin(a), .04), '#b5523a', rot=(0, 0, a * sgn if sgn > 0 else math.pi - a), bevel=0)
for k in range(1, 4):
    for y in (-5.1 - .6 + k * .3, 5.1 - .6 + k * .3): line(13, .03, (0, y, .08))
# football pitch (left)
box(7, 4.4, .06, (-6.2, 1.9, .06), '#3f8a3a', bevel=0)
for i in range(7): box(1, 4.4, .005, (-9.2 + i, 1.9, .095), '#4b9a44' if i % 2 else '#3f8a3a', bevel=0)
line(.04, 4.4, (-6.2, 1.9, .1)); tor(.6, .03, (-6.2, 1.9, .1), '#f4f2eb').scale = (1, 1, .2)
for x in (-9.65, -2.75):
    box(.06, 1.0, .5, (x, 1.9, .35), '#f4f2eb', bevel=0)
sph(.12, (-5.6, 1.6, .22), '#f4f2eb', sub=2)
# basketball court (right top)
box(5.2, 3.6, .06, (5.6, 2.2, .06), '#c98a4a', bevel=0); line(.04, 3.6, (5.6, 2.2, .1))
for x, s in ((3.2, 1), (8.0, -1)):
    cyl(.04, 1.4, (x - .15 * s, 2.2, .75), '#888', verts=8, bevel=0); box(.06, .7, .45, (x, 2.2, 1.45), '#f4f2eb', bevel=0)
    tor(.16, .02, (x + .2 * s, 2.2, 1.3), '#e2463b')
sph(.13, (5.9, 2.4, .25), '#e07a2a', sub=2)
# tennis court (right bottom)
box(5.2, 2.8, .06, (5.6, -2.0, .06), '#3a6aa8', bevel=0); line(5.2, .03, (5.6, -.65, .1)); line(5.2, .03, (5.6, -3.35, .1)); line(.03, 2.8, (3.05, -2.0, .1)); line(.03, 2.8, (8.15, -2.0, .1))
box(.04, 2.9, .32, (5.6, -2.0, .24), '#e8e8e8', bevel=0); sph(.06, (4.4, -1.6, .18), '#d7f04a', sub=2)
# boxing ring (centre)
box(2.6, 2.6, .5, (0, -2.0, .25), '#2a3a5a'); box(2.4, 2.4, .02, (0, -2.0, .51), '#e8e2d2', bevel=0)
for dx in (-1.2, 1.2):
    for dy in (-1.2, 1.2): cyl(.05, .9, (dx, -2.0 + dy, .9), GOLD, verts=8, bevel=0)
for h in (.75, .95, 1.15):
    for dy in (-1.2, 1.2): box(2.4, .03, .03, (0, -2.0 + dy, h), '#e2463b', bevel=0)
    for dx in (-1.2, 1.2): box(.03, 2.4, .03, (dx, -2.0, h), '#e2463b', bevel=0)
# ice rink (left bottom)
box(4.4, 2.6, .08, (-6.6, -2.2, .06), '#dff0fa', bevel=.1); box(4.5, .06, .25, (-6.6, -3.5, .2), '#f4f2eb', bevel=0); box(4.5, .06, .25, (-6.6, -.9, .2), '#f4f2eb', bevel=0)
line(.04, 2.6, (-6.6, -2.2, .11), '#c0392b'); cyl(.06, .02, (-6.2, -2.3, .12), '#111', verts=12, bevel=0)
# chessboard + cricket strip (centre top)
for i in range(8):
    for j in range(8): box(.3, .3, .05, (-1.05 + i * .3, 1.0 + j * .3, .08), '#f0e2c0' if (i + j) % 2 else '#5a3a22', bevel=0)
for i, c in enumerate(('#f4f2eb', '#1c1c22')):
    for k in range(3): cyl(.08, .28, (-.9 + k * .6, 1.15 + i * 2.1, .25), c, verts=12, r2=.05)
    sph(.09, (.45, 1.15 + i * 2.1, .5), c, sub=2)
# kart circuit ribbon (front) with karts
pts = [(-3.5, -4.3), (3.5, -4.3), (4.2, -3.9), (3.5, -3.6), (-3.5, -3.6), (-4.2, -3.9)]
for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
    L = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0)
    box(L + .2, .32, .04, ((x0 + x1) / 2, (y0 + y1) / 2, .08), '#3a3a40', rot=(0, 0, a), bevel=0)
for k, c in enumerate(('#e2463b', '#2f7fd6', '#f0c030')):
    x = -2.2 + k * 1.6
    box(.42, .22, .1, (x, -4.3, .17), c); sph(.07, (x - .05, -4.3, .28), '#f4f2eb', sub=2)
    for dx in (-.15, .15):
        for dy in (-.12, .12): cyl(.05, .05, (x + dx, -4.3 + dy, .13), '#111', verts=10, rot=(math.pi / 2, 0, 0), bevel=0)
# stands along back wall with crowd dots
for row in range(4):
    box(W, .8, .35, (0, 6.4 + row * .7, .2 + row * .35), '#2a3a4e')
    for k in range(int(W / .35)):
        if r.random() < .7: sph(.09, (-W / 2 + .2 + k * .35, 6.3 + row * .7, .48 + row * .35), r.choice(['#d8b46a', '#e2463b', '#f4f2eb', '#2f7fd6', '#3f8a3a']), sub=1)
# floodlight masts
for x in (-10, 10):
    cyl(.08, 5, (x, 6.0, 2.5), '#666', verts=8, bevel=0); box(1.2, .2, .6, (x, 5.9, 5.1), '#333'); box(1.0, .05, .45, (x, 5.78, 5.1), '#fff6d8', emit=6, bevel=0)
lights(4.2)
camera((0, .6, .3), 24, 0, 34, 35)
render(os.path.join(OUT, 'arena.png'), 1600, 640, 28)
print('done')
