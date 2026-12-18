"""T25 Great Library: multi-tier clay diorama (two shelf tiers, gallery balcony, rolling ladders, lamps, reading alcove).
Usage: T25_OUT=dir blender-python library.py"""
import bpy, math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 't16'))
from lib import reset, box, cyl, sph, tor, empty, lights, camera, render, rng, prism, GOLD
OUT = os.environ.get('T25_OUT', '/tmp/t25-lib'); os.makedirs(OUT, exist_ok=True)
LEATHER = ['#7a1f2a', '#1f4a34', '#1f2f5a', '#6a4524', '#1f5a5a', '#8a5a2a', '#2f2f38', '#5a1a1a', '#4a5a24', '#9a6a2a']
WOOD, WOOD2 = '#5a3a22', '#7a5030'
reset(); r = rng(11)
box(14, 6, .3, (0, 0, -.15), '#3a2a1e'); box(14.06, 6.06, .05, (0, 0, .01), GOLD)
for i in range(7):
    for j in range(3): box(1.9, 1.9, .02, (-6 + i * 2, -2 + j * 2, .03), '#c9b48a' if (i + j) % 2 else '#8a6a4a', bevel=0)
box(14, .3, 7.4, (0, 2.9, 3.7), '#2a1c14')
def shelf(x0, z0, w, h, rows):
    box(w + .2, .7, h, (x0, 2.45, z0 + h / 2), WOOD)
    for k in range(rows + 1): box(w, .66, .08, (x0, 2.1, z0 + .1 + k * (h - .2) / rows), WOOD2)
    for k in range(rows):
        zb = z0 + .14 + k * (h - .2) / rows; x = x0 - w / 2 + .1
        while x < x0 + w / 2 - .15:
            bw = r.uniform(.08, .16); bh = r.uniform(.45, .62) * (h - .2) / rows / .7
            box(bw, .45, bh, (x + bw / 2, 1.95, zb + bh / 2), r.choice(LEATHER), bevel=.01)
            if r.random() < .5: box(bw * .9, .02, .04, (x + bw / 2, 1.72, zb + bh * .75), GOLD, bevel=0)
            x += bw + .01
# lower tier
for x in (-5.0, -1.7, 1.7, 5.0): shelf(x, 0, 3.0, 2.8, 4)
# gallery balcony
box(14, 1.4, .18, (0, 1.7, 3.0), WOOD); box(14, .06, .06, (0, 1.0, 3.75), GOLD)
for i in range(29): cyl(.03, .7, (-7 + i * .5, 1.0, 3.4), GOLD, verts=8, bevel=0)
# upper tier
for x in (-5.0, -1.7, 1.7, 5.0): shelf(x, 3.1, 3.0, 2.4, 3)
# ladders
def ladder(x, z0, h, lean=.18):
    o = empty((x, 1.55, z0), (lean, 0, 0))
    for dx in (-.25, .25): box(.06, .06, h, (dx, 0, h / 2), '#a07040', parent=o, bevel=.01)
    for k in range(int(h / .3)): box(.5, .05, .04, (0, 0, .2 + k * .3), '#a07040', parent=o, bevel=0)
ladder(-3.3, 0, 3.1); ladder(3.4, 3.1, 2.5)
# reading alcove: table, chairs, lamp
box(2.2, 1.0, .08, (0, -.9, .78), WOOD2); 
for dx in (-.9, .9):
    for dy in (-1.3, -.5): cyl(.05, .75, (dx, dy, .38), WOOD, verts=8, bevel=0)
for dx in (-1.5, 1.5): box(.6, .6, .5, (dx, -.9, .25), '#7a1f2a'); box(.6, .12, .7, (dx, -.62 if dx < 0 else -.62, .75), '#7a1f2a')
cyl(.04, .5, (.5, -.9, 1.05), GOLD, verts=8, bevel=0); cyl(.22, .18, (.5, -.9, 1.35), '#2f5a3a', r2=.12); sph(.07, (.5, -.9, 1.27), '#fff1c8', emit=10, sub=2)
for x in (-.6, -.3): box(.35, .25, .05, (x, -.9, .84), r.choice(LEATHER))
# hanging lamps
for x in (-5, 0, 5):
    cyl(.02, 1.0, (x, .2, 6.9), '#2a2a2a', verts=6, bevel=0); cyl(.35, .25, (x, .2, 6.3), GOLD, r2=.12); sph(.12, (x, .2, 6.16), '#fff1c8', emit=10, sub=2)
# globe
cyl(.04, .7, (-2.6, -1.4, .35), WOOD, verts=8, bevel=0); sph(.3, (-2.6, -1.4, .95), '#3f7fa6', sub=3); tor(.33, .02, (-2.6, -1.4, .95), GOLD, rot=(1.1, 0, 0))
lights(4.0)
camera((0, 1.2, 2.9), 16.5, 0, 12, 36)
render(os.path.join(OUT, 'stacks.png'), 1600, 620, 28)
print('done')
