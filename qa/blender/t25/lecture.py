"""T25 Scholar's Exam: lecture-hall clay diorama (raked curved benches, lectern, sliding chalkboards, lamps, clock).
Usage: T25_OUT=dir blender-python lecture.py"""
import bpy, math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 't16'))
from lib import reset, box, cyl, sph, tor, empty, lights, camera, render, rng, GOLD
OUT = os.environ.get('T25_OUT', '/tmp/t25-lec'); os.makedirs(OUT, exist_ok=True)
WOOD, WOOD2, SEAT = '#5a3a22', '#8a5a32', '#7a1f2a'
reset(); r = rng(7)
box(16, 10, .3, (0, 0, -.15), '#2a1f18'); box(16.06, 10.06, .05, (0, 0, .01), GOLD)
# stage
box(7, 2.6, .35, (0, 3.2, .18), WOOD2); box(7.04, .06, .06, (0, 1.9, .36), GOLD, bevel=0)
# back wall with two chalkboards and a clock
box(16, .3, 6, (0, 4.6, 3), '#1c2a3a')
for x in (-2.1, 2.1):
    box(3.9, .1, 2.2, (x, 4.42, 2.9), '#5a3a22'); box(3.7, .12, 2.0, (x, 4.38, 2.9), '#1f3a2e', bevel=0)
    for k in range(4): box(r.uniform(1.2, 2.8), .02, .06, (x - .3 + r.uniform(-.3, .3), 4.31, 3.5 - k * .38), '#e8e4d8', bevel=0)
    box(3.7, .3, .06, (x, 4.25, 1.85), WOOD2, bevel=0)
cyl(.55, .1, (0, 4.4, 4.9), GOLD, rot=(math.pi / 2, 0, 0)); cyl(.48, .12, (0, 4.36, 4.9), '#f4ecd8', rot=(math.pi / 2, 0, 0))
box(.04, .02, .36, (0, 4.28, 5.04), '#222', bevel=0); box(.28, .02, .04, (.12, 4.28, 4.9), '#222', bevel=0)
# lectern
box(1.0, .7, 1.2, (0, 2.6, .95), WOOD); box(1.1, .8, .06, (0, 2.55, 1.6), WOOD2, rot=(-.3, 0, 0)); box(.7, .4, .04, (0, 2.5, 1.66), '#f4ecd8', rot=(-.3, 0, 0), bevel=0)
sph(.06, (.42, 2.5, 1.8), '#fff1c8', emit=8, sub=2)
# raked curved benches: five rows on rising steps
for row in range(5):
    rad = 4.2 + row * 1.15; z = .05 + row * .38
    for k in range(-6, 7):
        a = k * .13 * (4.2 / rad) * 1.6
        if abs(a) > 1.05: continue
        x, y = rad * math.sin(a), 3.0 - rad * math.cos(a)
        o = empty((x, y, z), (0, 0, -a))
        box(1.0, .8, .38, (0, 0, .19), '#3a2a20', parent=o)               # step
        box(.9, .35, .1, (0, -.05, .62), SEAT, parent=o)                   # seat
        box(.9, .08, .38, (0, -.25, .8), SEAT, parent=o)                   # back
        box(1.0, .3, .06, (0, .3, .92), WOOD2, parent=o)                   # desk
        if r.random() < .35: box(.25, .18, .02, (r.uniform(-.25, .25), .3, .96), '#f4ecd8', parent=o, bevel=0)
        if r.random() < .15: cyl(.05, .12, (.3, .3, 1.01), GOLD, parent=o, verts=8, bevel=0)
# hanging lamps
for x, y in ((-5, -2), (-5, 1.5), (5, -2), (5, 1.5), (-2.2, -3.5), (2.2, -3.5)):
    if True:
        cyl(.02, 1.2, (x, y, 7.0), '#2a2a2a', verts=6, bevel=0); cyl(.32, .22, (x, y, 6.3), GOLD, r2=.1); sph(.11, (x, y, 6.17), '#fff1c8', emit=10, sub=2)
# side windows (tall arches as lit panels)
for x in (-7.7, 7.7):
    for y in (-2.5, 1):
        box(.1, 1.2, 3.2, (x, y, 2.6), '#cfe0f0', emit=1.5, bevel=0); box(.14, 1.32, .08, (x, y, 4.2), GOLD, bevel=0)
lights(4.0)
camera((0, 1.0, 2.5), 19.5, 0, 20, 34)
render(os.path.join(OUT, 'hall.png'), 1600, 620, 28)
print('done')
