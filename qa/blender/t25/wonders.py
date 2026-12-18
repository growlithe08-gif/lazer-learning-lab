"""T25 Wonders of the World: fourteen toy-clay models (7 ancient, 7 new), each rendered as a 12-frame turntable.
Illustrations in the museum's clay-diorama style, not survey models. Lost ancient wonders follow common reconstructions.
Usage: T25_OUT=dir blender-python wonders.py [id[,id]]
"""
import bpy, math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 't16'))
from lib import reset, box, cyl, sph, tor, empty, lights, camera, render, rng, prism, GOLD

OUT = os.environ.get('T25_OUT', '/tmp/t25-wonders'); os.makedirs(OUT, exist_ok=True)
N, S, SPP = 12, int(os.environ.get('T25_S', '256')), int(os.environ.get('T25_SPP', '16'))
NAVY = '#1b2540'; SAND = '#e3c98f'; STONE = '#d9c49a'; STONE2 = '#c4a978'; MARBLE = '#f1ece2'; GRASS = '#6fa25a'; BRONZE = '#b87a3a'

def base(p, w=3.4, d=3.4, top=SAND):
    box(w, d, .32, (0, 0, -.16), NAVY, parent=p); box(w + .06, d + .06, .06, (0, 0, -.02), GOLD, parent=p)
    box(w - .1, d - .1, .06, (0, 0, .03), top, bevel=.02, parent=p)

def cols(p, n, x0, x1, y, h, r=.07, c=MARBLE, z=.06):
    for i in range(n):
        x = x0 + (x1 - x0) * i / max(1, n - 1); cyl(r, h, (x, y, z + h / 2), c, verts=12, parent=p)

def pyramid(p):
    base(p)
    cyl(1.55, 1.9, (0, 0, 1.0), '#e8cf94', r2=0, verts=4, rot=(0, 0, math.pi / 4), bevel=.02, parent=p)
    cyl(.75, .9, (-1.15, 1.0, .5), '#dcc187', r2=0, verts=4, rot=(0, 0, math.pi / 4), parent=p)
    cyl(.5, .6, (1.2, 1.15, .36), '#d6b97c', r2=0, verts=4, rot=(0, 0, math.pi / 4), parent=p)

def gardens(p):
    base(p, top='#c9b483')
    for i, (w, h) in enumerate([(2.9, .5), (2.2, .5), (1.5, .5), (.9, .45)]):
        z = .06 + i * .5; box(w, w * .85, h, (0, 0, z + h / 2), STONE if i % 2 else STONE2, parent=p)
        r = rng(i + 3)
        for k in range(10 + i * 2):
            a = 2 * math.pi * k / (10 + i * 2); sph(.13, ((w / 2) * math.cos(a) * .98, (w * .85 / 2) * math.sin(a) * .98, z + h + .05), r.choice(['#4f8a45', '#6fa25a', '#3f7a47']), sub=1, parent=p)
    cyl(.12, 1.0, (.2, .2, 2.5), '#7a5a3a', parent=p); sph(.45, (.2, .2, 3.1), '#4f8a45', sub=2, parent=p)

def zeus(p):
    base(p, top=STONE)
    box(2.6, 2.0, .14, (0, 0, .13), MARBLE, parent=p)
    cols(p, 6, -1.15, 1.15, -.85, 1.9, z=.2); cols(p, 6, -1.15, 1.15, .85, 1.9, z=.2)
    box(2.7, 2.1, .16, (0, 0, 2.18), MARBLE, parent=p); prism(2.7, 2.1, .5, (0, 0, 2.26), STONE, parent=p)
    box(.7, .5, .7, (0, .2, .55), '#8a5a2a', parent=p); box(.55, .3, .8, (0, .3, 1.2), '#8a5a2a', parent=p)
    box(.4, .35, .7, (0, .05, 1.1), GOLD, parent=p); sph(.17, (0, .05, 1.6), '#f2e3c4', sub=2, parent=p)

def artemis(p):
    base(p, 3.6, 2.6, STONE)
    for i, w in enumerate([3.3, 3.1]): box(w, 2.3 - i * .2, .1, (0, 0, .11 + i * .1), MARBLE, parent=p)
    for y in (-.9, -.55, .55, .9): cols(p, 8, -1.4, 1.4, y, 1.7, r=.065, z=.26)
    box(3.2, 2.2, .18, (0, 0, 2.05), MARBLE, parent=p); prism(3.2, 2.2, .55, (0, 0, 2.14), '#e7dcc6', parent=p)

def mausoleum(p):
    base(p, top=STONE)
    box(2.4, 2.0, 1.1, (0, 0, .61), STONE2, parent=p)
    cols(p, 7, -1.05, 1.05, -.9, .95, z=1.16); cols(p, 7, -1.05, 1.05, .9, .95, z=1.16)
    box(2.3, 1.9, .9, (0, 0, 1.6), '#e5dccb', parent=p)
    for i in range(5): box(2.2 - i * .38, 1.8 - i * .32, .16, (0, 0, 2.16 + i * .16), STONE, parent=p)
    box(.5, .3, .25, (0, 0, 3.08), BRONZE, parent=p)

def colossus(p):
    base(p, 3.0, 2.4, '#7fa7c9')
    for x in (-.5, .5): cyl(.32, .5, (x, 0, .3), STONE, verts=8, parent=p)
    for x in (-.4, .4): cyl(.11, 1.2, (x * .9, 0, 1.15), BRONZE, r2=.14, parent=p)
    cyl(.28, 1.0, (0, 0, 2.2), BRONZE, r2=.34, parent=p); sph(.2, (0, 0, 2.9), BRONZE, sub=2, parent=p)
    for k in range(7):
        a = 2 * math.pi * k / 7; cyl(.025, .22, (.2 * math.cos(a), .2 * math.sin(a), 3.05), BRONZE, rot=(math.cos(a) * .6, math.sin(a) * -.6, 0), parent=p)
    cyl(.07, .9, (.45, 0, 3.0), BRONZE, rot=(0, -.35, 0), parent=p); sph(.12, (.62, 0, 3.45), '#ffcf6a', emit=3, sub=1, parent=p)

def lighthouse(p):
    base(p, top='#7fa7c9'); box(2.2, 2.2, .2, (0, 0, .16), STONE, parent=p)
    box(1.3, 1.3, 1.6, (0, 0, 1.06), MARBLE, parent=p)
    cyl(.55, 1.0, (0, 0, 2.36), '#ece6d8', verts=8, parent=p)
    cyl(.32, .6, (0, 0, 3.16), '#e5dccb', verts=16, parent=p)
    sph(.2, (0, 0, 3.6), '#ffb84a', emit=5, sub=2, parent=p); cyl(.08, .35, (0, 0, 3.9), BRONZE, parent=p)

def wall(p):
    base(p, 3.6, 3.0, GRASS)
    pts = [(-1.6, -1.1, .1), (-.6, -.3, .5), (.3, -.7, .8), (1.0, .4, .5), (1.6, 1.1, .2)]
    for (x0, y0, z0), (x1, y1, z1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0)
        box(L, .18, .28, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2 + .14), '#bfa77a', rot=(0, -math.atan2(z1 - z0, L), a), parent=p)
        box(L, .7, (z0 + z1) / 2 + .06, ((x0 + x1) / 2, (y0 + y1) / 2, ((z0 + z1) / 2 + .06) / 2), '#5f944f', rot=(0, 0, a), parent=p)
    for x, y, z in pts: box(.34, .34, .5, (x, y, z + .3), '#cbb487', parent=p)

def petra(p):
    base(p, top='#d8a487')
    box(3.1, 1.0, 3.0, (0, .9, 1.56), '#c98a6b', bevel=.12, parent=p)
    box(2.0, .2, .1, (0, .32, .12), '#d9a184', parent=p)
    cols(p, 6, -.85, .85, .3, 1.1, r=.07, c='#e0a98a', z=.17)
    box(2.0, .3, .18, (0, .32, 1.36), '#d9a184', parent=p); prism(2.0, .3, .35, (0, .32, 1.45), '#d9a184', parent=p)
    cyl(.32, .8, (0, .32, 2.25), '#e0a98a', verts=12, parent=p); cyl(.36, .12, (0, .32, 2.7), '#d9a184', r2=0, verts=12, parent=p)
    for x in (-.85, .85): box(.5, .3, .8, (x, .32, 2.2), '#d9a184', parent=p)

def christ(p):
    base(p, top=GRASS)
    cyl(1.5, 1.6, (0, 0, .85), '#5f944f', r2=.45, verts=10, bevel=.05, parent=p)
    box(.6, .6, .4, (0, 0, 1.85), '#d7d2c6', parent=p)
    cyl(.17, 1.3, (0, 0, 2.7), '#efede6', r2=.13, parent=p); sph(.12, (0, 0, 3.45), '#efede6', sub=2, parent=p)
    box(1.7, .14, .16, (0, 0, 3.15), '#efede6', bevel=.05, parent=p)

def machu(p):
    base(p, top=GRASS)
    cyl(.7, 2.6, (-.6, 1.0, 1.36), '#4f8a45', r2=.1, verts=9, parent=p)
    for i in range(4): box(3.0 - i * .1, .5, .2 + i * .2, (0, -1.1 + i * .45, .1 + (.2 + i * .2) / 2), '#6fa25a' if i % 2 else '#5f944f', parent=p)
    r = rng(7)
    for k in range(7):
        x, y = r.uniform(-1.2, 1.2), r.uniform(-.3, .6); z = .9
        box(.36, .3, .28, (x, y, z + .14), '#cfc3a8', parent=p); prism(.36, .3, .22, (x, y, z + .28), '#b88a4a', parent=p)

def chichen(p):
    base(p, top='#cfc08f')
    for i in range(9): box(2.8 - i * .26, 2.8 - i * .26, .22, (0, 0, .06 + .11 + i * .22), '#d7c9a2' if i % 2 else '#cbbb90', parent=p)
    box(.85, .85, .5, (0, 0, 2.29), '#c9b98d', parent=p); box(.95, .95, .08, (0, 0, 2.58), '#bba97c', parent=p)
    for a in range(4):
        r = a * math.pi / 2; box(.42, 2.2, .1, (math.sin(r) * .92, -math.cos(r) * .92, 1.05), '#bba97c', rot=(math.radians(64), 0, r), parent=p)

def colosseum(p):
    base(p, top='#cfc3a8')
    rx, ry, n = 1.45, 1.15, 32
    for k in range(n):
        a = 2 * math.pi * k / n; x, y = rx * math.cos(a), ry * math.sin(a)
        h = 1.7 if (math.cos(a) > -.2 or math.sin(a) > .6) else 1.05
        box(.32, .26, h, (x, y, .06 + h / 2), '#dcc8a2' if k % 2 else '#cfb98e', rot=(0, 0, a + math.pi / 2), parent=p)
        if k % 2: box(.16, .28, .3, (x, y, .4), '#6e5a3f', rot=(0, 0, a + math.pi / 2), parent=p)
    cyl(1.0, .08, (0, 0, .1), '#e6d4a8', verts=24, parent=p).scale = (1.0, .78, 1)

def taj(p):
    base(p, top='#cfe1e8')
    box(2.9, 2.9, .22, (0, 0, .17), MARBLE, parent=p)
    box(1.5, 1.5, 1.1, (0, 0, .83), '#f6f3ec', bevel=.08, parent=p)
    box(.5, .1, .7, (0, -.76, .7), '#e7e0d3', parent=p)
    cyl(.42, .3, (0, 0, 1.53), '#f6f3ec', parent=p)
    sph(.62, (0, 0, 2.05), '#f8f6f1', scale=(1, 1, 1.15), sub=3, parent=p); cyl(.06, .45, (0, 0, 2.85), GOLD, r2=0, parent=p)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cyl(.08, 1.6, (sx * 1.25, sy * 1.25, 1.08), '#f2eee6', verts=10, parent=p); sph(.12, (sx * 1.25, sy * 1.25, 1.95), '#f2eee6', sub=2, parent=p)
            sph(.22, (sx * .55, sy * .55, 1.45), '#f2eee6', sub=2, parent=p)
    box(.25, 1.3, .03, (0, -2.0, .07), '#7fb7d9', parent=p)

MODELS = {'great-pyramid-of-giza': pyramid, 'hanging-gardens-of-babylon': gardens, 'statue-of-zeus-at-olympia': zeus,
          'temple-of-artemis-at-ephesus': artemis, 'mausoleum-at-halicarnassus': mausoleum, 'colossus-of-rhodes': colossus,
          'lighthouse-of-alexandria': lighthouse, 'great-wall-of-china': wall, 'petra': petra, 'christ-the-redeemer': christ,
          'machu-picchu': machu, 'chichen-itza': chichen, 'colosseum': colosseum, 'taj-mahal': taj}

only = sys.argv[sys.argv.index('--') + 1].split(',') if '--' in sys.argv and len(sys.argv) > sys.argv.index('--') + 1 else list(MODELS)
for wid in only:
    reset(); lights(key=4.2)
    root = empty(); MODELS[wid](root)
    camera(target=(0, 0, 1.25), dist=9.2, yaw=0, pitch=24, lens=50)
    for f in range(N):
        root.rotation_euler = (0, 0, math.radians(-30 + f * 360 / N))
        render(os.path.join(OUT, '%s-%02d.png' % (wid, f)), S, S, SPP)
    print('done', wid, flush=True)
