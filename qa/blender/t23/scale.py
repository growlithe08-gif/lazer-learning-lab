"""T23: Scale of the Universe landmarks as Blender clay models (the same T16 kit, warm key light, contact shadow).
One still per LLL_SCALE_ART key (scale-art.js), cropped to the model by pack-scale.py. These are teaching models:
the shapes say what the thing is, they are not measured reconstructions.  usage: python scale.py OUTDIR [key,...]"""
import sys, os, math, random
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 't16'))
import bpy, lib, figure
from lib import box, cyl, sph, tor, empty, prism, GOLD
R = math.radians
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
def rnd(seed): return random.Random(seed)
def glass(r, loc, c, a):
    o = sph(r, loc, None); o.data.materials.append(lib.mat(c, .25, alpha=a)); return o
def ground(): bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0)); bpy.context.active_object.is_shadow_catcher = True

def planck():  # quantum foam: a froth of tiny glowing bubbles, a theoretical scale rather than an object
    g = rnd(1)
    for i in range(60):
        r = .08 + g.random() * .18; sph(r, (g.uniform(-1, 1), g.uniform(-.6, .6), .3 + g.uniform(0, 1.4)), '#7fd8ff' if i % 3 else '#d8b46a', emit=.8 + g.random(), sub=2)
def quark():
    for (x, z, c) in ((-.35, .9, '#e2574c'), (.35, .9, '#4f8ad9'), (0, 1.45, '#5fbf6a')): sph(.32, (x, 0, z), c)
    for a, b in (((-.35, .9), (.35, .9)), ((-.35, .9), (0, 1.45)), ((.35, .9), (0, 1.45))):
        mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; ang = math.atan2(b[1] - a[1], b[0] - a[0])
        cyl(.05, math.hypot(b[0] - a[0], b[1] - a[1]), (mx, 0, mz), '#f0e6c8', rot=(0, R(90) - ang, 0), emit=.6)
def proton():
    glass(1.0, (0, 0, 1.0), '#e2574c', .3)
    for (x, z, c) in ((-.35, .85, '#e2574c'), (.35, .85, '#e2574c'), (0, 1.35, '#4f8ad9')): sph(.28, (x, 0, z), c)
def nucleus():
    g = rnd(4)
    for i in range(46):
        th, ph = g.uniform(0, 6.28), math.acos(g.uniform(-1, 1)); rr = .75 * g.random() ** .33
        sph(.24, (rr * math.sin(ph) * math.cos(th), rr * math.sin(ph) * math.sin(th), 1 + rr * math.cos(ph)), '#e2574c' if i % 2 else '#c9ccd4', sub=2)
def atom():
    sph(.14, (0, 0, 1), '#e2574c'); glass(1.0, (0, 0, 1), '#7fb8ff', .18)
    tor(.9, .015, (0, 0, 1), '#7fb8ff', (R(70), 0, R(20))); sph(.08, (.62, -.3, 1.6), '#7fd8ff', emit=2)
def water():
    sph(.62, (0, 0, 1.05), '#e2574c')
    for s in (-1, 1): sph(.4, (s * .72, 0, .55), '#f2f2f4')
def dna():
    for i in range(26):
        z = .1 + i * .075; a = i * .5
        for k, c in ((0, '#4f8ad9'), (math.pi, '#d8b46a')): sph(.1, (math.cos(a + k) * .45, math.sin(a + k) * .45, z), c, sub=2)
        if i % 2 == 0: cyl(.03, .9, (0, 0, z), ['#e2574c', '#5fbf6a', '#f0d060', '#a0a8b8'][i // 2 % 4], rot=(0, R(90), a))
def protein():
    g = rnd(7); p = [0, 0, .8]; cols = ['#5fbf6a', '#4f8ad9', '#e2a24c', '#d8b46a']
    for i in range(70):
        p = [max(-.9, min(.9, p[0] + g.uniform(-.2, .2))), max(-.7, min(.7, p[1] + g.uniform(-.2, .2))), max(.3, min(1.8, p[2] + g.uniform(-.2, .2)))]
        sph(.16, tuple(p), cols[i // 18], sub=2)
def virus():
    sph(.8, (0, 0, 1), '#c9ccd4')
    for i in range(40):
        ph = math.acos(1 - 2 * (i + .5) / 40); th = math.pi * (1 + 5 ** .5) * i
        d = (math.sin(ph) * math.cos(th), math.sin(ph) * math.sin(th), math.cos(ph)); rot = (math.acos(d[2]), 0, math.atan2(d[1], d[0]) + R(90))
        cyl(.04, .25, (d[0] * .9, d[1] * .9, 1 + d[2] * .9), '#e2574c', rot=rot); sph(.09, (d[0] * 1.04, d[1] * 1.04, 1 + d[2] * 1.04), '#e2574c', sub=2)
def bacterium():
    cyl(.38, 1.5, (0, 0, .6), '#7fcf9a', rot=(0, R(90), 0)); [sph(.38, (x, 0, .6), '#7fcf9a') for x in (-.75, .75)]
    for i in range(6): tor(.25, .02, (-1.05 - i * .1, 0, .6 + math.sin(i) * .15), '#5a8f6a', (R(90), 0, 0))
def rbc():
    tor(.75, .32, (0, 0, .7), '#c8453a', (R(70), 0, 0)); cyl(.62, .18, (0, 0, .7), '#b03a30', rot=(R(70), 0, 0))
def hair():
    for i in range(9): cyl(.22, .32, (0, 0, .2 + i * .3), '#6b4630', r2=.24)
    for i in range(9): cyl(.235, .04, (0, 0, .34 + i * .3), '#8a5c3c')
def sand():
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=.8, location=(0, 0, .7)); o = bpy.context.active_object
    o.scale = (1.2, .9, .8); o.rotation_euler = (R(12), R(30), R(8)); o.data.materials.append(lib.mat('#d9bf8a', .9))
def ant():
    c = '#3a2418'; sph(.3, (.9, 0, .55), c); sph(.22, (.35, 0, .55), c, scale=(1.3, 1, 1)); sph(.45, (-.45, 0, .6), c, scale=(1.4, 1, 1))
    for x in (.15, .4, .6):
        for s in (-1, 1): cyl(.03, .7, (x, s * .3, .3), c, rot=(R(s * 50), 0, 0))
    for s in (-1, 1): cyl(.025, .5, (1.1, s * .15, .9), c, rot=(R(s * 30), R(30), 0))
def golf():
    sph(.9, (0, 0, .9), '#f4f4f4', rough=.4)
    for i in range(60):
        ph = math.acos(1 - 2 * (i + .5) / 60); th = math.pi * (1 + 5 ** .5) * i
        sph(.12, (math.sin(ph) * math.cos(th) * .86, math.sin(ph) * math.sin(th) * .86, .9 + math.cos(ph) * .86), '#dcdcdc', sub=1, scale=(1, 1, .4), rot=(ph, 0, th))
def hand():
    sk = '#e0aa82'; box(.9, .3, 1.0, (0, 0, .7), sk, bevel=.15)
    for i, l in enumerate((.6, .75, .7, .55)): cyl(.11, l, (-.33 + i * .22, 0, 1.2 + l / 2), sk); sph(.11, (-.33 + i * .22, 0, 1.2 + l), sk)
    cyl(.12, .55, (.6, 0, .85), sk, rot=(0, R(-45), 0))
def human():
    figure.person({'name': 'Explorer', 'coat': '#2c5ea8', 'trim': GOLD, 'hat': 'none'}, 'idle', R(30))
def car():
    box(2.2, 1.0, .45, (0, 0, .45), '#c0392b', bevel=.15); box(1.2, .9, .4, (-.1, 0, .85), '#c0392b', bevel=.12)
    box(1.1, .92, .3, (-.1, 0, .87), '#9fc7e8', bevel=.08, rough=.15)
    for x in (-.7, .7):
        for y in (-.5, .5): cyl(.22, .14, (x, y, .22), '#1d1d24', rot=(R(90), 0, 0)); cyl(.12, .16, (x, y, .22), '#c9ccd4', rot=(R(90), 0, 0))
def whale():
    sph(.6, (0, 0, .7), '#4a6a8f', scale=(2.6, 1, .9)); sph(.5, (1.2, 0, .65), '#4a6a8f', scale=(1.4, .95, .8))
    box(.6, .9, .08, (-1.85, 0, .75), '#4a6a8f', bevel=.04); sph(.4, (.2, 0, .32), '#c9d4e0', scale=(2.2, .9, .4))
    sph(.04, (1.6, -.34, .78), '#10151f')
def pitch():
    box(3.2, 2.1, .08, (0, 0, .04), '#3f9a52', bevel=.02)
    for i in range(6): box(.5, 2.1, .082, (-1.25 + i * .5, 0, .042), '#4aa85e' if i % 2 else '#3f9a52', bevel=0)
    box(3.1, .03, .09, (0, 1.0, .06), '#f4f4f4', bevel=0); box(3.1, .03, .09, (0, -1.0, .06), '#f4f4f4', bevel=0); box(.03, 2.0, .09, (0, 0, .06), '#f4f4f4', bevel=0)
    tor(.3, .015, (0, 0, .09), '#f4f4f4')
    for x in (-1.6, 1.6): box(.08, .5, .3, (x, 0, .2), '#f4f4f4', bevel=.01)
def rod(a, b, r, c, **k):
    d = math.dist(a, b); m = tuple((a[i] + b[i]) / 2 for i in range(3)); v = [b[i] - a[i] for i in range(3)]
    return cyl(r, d, m, c, rot=(math.acos(v[2] / d), 0, math.atan2(v[1], v[0]) + R(90)), **k)
def eiffel():
    c = '#8a7a66'
    for sx in (-1, 1):
        for sy in (-1, 1):
            rod((sx * .8, sy * .8, 0), (sx * .3, sy * .3, 1.15), .07, c)
            rod((sx * .8, sy * .8, .02), (sx * .55, -sy * .55 if False else sy * .1, .55), .025, c)
    box(1.25, 1.25, .08, (0, 0, .55), c, bevel=.01); box(.72, .72, .07, (0, 0, 1.15), c, bevel=.01)
    for sx in (-1, 1):
        for sy in (-1, 1): rod((sx * .3, sy * .3, 1.15), (sx * .07, sy * .07, 2.55), .045, c)
    box(.3, .3, .05, (0, 0, 2.15), c, bevel=.01); cyl(.06, .2, (0, 0, 2.62), c); cyl(.015, .45, (0, 0, 2.95), c)
def burj():
    c = '#b8c4d4'
    for i, (r, h) in enumerate(((.55, .6), (.46, .6), (.38, .6), (.3, .6), (.22, .5), (.14, .5))): cyl(r, h, (0, 0, i * .55 + h / 2), c, verts=6, rough=.3, metal=.3)
    cyl(.03, .7, (0, 0, 3.4), c)
def everest():
    cyl(1.6, 1.8, (0, 0, .9), '#6c7d92', r2=.08, verts=9); cyl(.6, .7, (0, 0, 1.55), '#f4f6fa', r2=.06, verts=9)
    cyl(.9, 1.0, (-1.3, .4, .5), '#7d8aa0', r2=.08, verts=8)
def moon():
    sph(1.0, (0, 0, 1), '#cfd3da')
    g = rnd(11)
    for i in range(14):
        th, ph = g.uniform(-1.2, 1.2), g.uniform(.3, 2.6); d = (math.sin(ph) * math.sin(th), -math.sin(ph) * math.cos(th), math.cos(ph))
        sph(.1 + g.random() * .14, (d[0] * .97, d[1] * .97, 1 + d[2] * .97), '#a9aeb8', scale=(1, 1, .3), rot=(math.acos(d[2]), 0, math.atan2(d[1], d[0]) + R(90)))
def earth(loc=(0, 0, 1), r=1.0):
    sph(r, loc, '#2a64b8', rough=.4); g = rnd(5)
    for i in range(9):
        th, ph = g.uniform(-1.4, 1.4), g.uniform(.5, 2.4); d = (math.sin(ph) * math.sin(th), -math.sin(ph) * math.cos(th), math.cos(ph))
        sph(r * (.22 + g.random() * .2), (loc[0] + d[0] * r * .9, loc[1] + d[1] * r * .9, loc[2] + d[2] * r * .9), '#4aa564', scale=(1, 1, .35), rot=(math.acos(d[2]), 0, math.atan2(d[1], d[0]) + R(90)))
    sph(r * .3, (loc[0], loc[1], loc[2] + r * .92), '#f4f6fa', scale=(1, 1, .3))
def earthmoon():
    earth((-1.1, 0, .9), .6); sph(.17, (1.3, 0, .9), '#cfd3da')
    for i in range(12): sph(.025, (-.4 + i * .14, 0, .9), GOLD, emit=1.5, sub=1)
def sun(loc=(0, 0, 1), r=1.0):
    sph(r, loc, '#ffb347', emit=3.0); glass(r * 1.12, loc, '#ffd27a', .22)
def au():
    sun((-1.2, 0, .9), .55); sph(.12, (1.4, 0, .9), '#2a64b8'); tor(2.6, .012, (-1.2, 0, .9), GOLD, (R(84), 0, 0), emit=1)
def solar():
    sun((0, 0, .9), .25)
    for i, (rr, c) in enumerate(((.5, '#b8a48a'), (.8, '#e2c27a'), (1.1, '#2a64b8'), (1.5, '#c8553a'), (2.1, '#d9a86a'), (2.6, '#e8d6a8'))):
        tor(rr, .008, (0, 0, .9), '#ffffff', (R(75), 0, 0), emit=.6); a = i * 1.1; sph(.05 + .03 * (i > 3), (math.cos(a) * rr, math.sin(a) * rr * .26, .9 - math.sin(a) * rr * .05), c)
def lightyear():
    cyl(.05, 3.6, (0, 0, .9), '#fff4c8', rot=(0, R(90), 0), emit=4)
    for i in range(5): sph(.09 - i * .012, (1.8 - i * .5, 0, .9), '#fff4c8', emit=5, sub=2)
    sph(.12, (1.85, 0, .9), '#ffffff', emit=8)
def star():
    sun((0, 0, 1), .8); sph(.8, (0, 0, 1), '#ff6a4a', emit=2.5)
def galaxy(loc=(0, 0, 1), r=1.4, tilt=70, seed=3, core='#ffe9a8', arm='#9fc4ff'):
    g = rnd(seed); e = empty(loc, (R(tilt), 0, 0))
    sph(r * .18, (0, 0, 0), core, emit=3, scale=(1, 1, .5), parent=e)
    for i in range(220):
        k = i % 2; t = g.random() * 3.2; a = t * 2.2 + k * math.pi + g.uniform(-.25, .25); rr = r * (.15 + t / 3.6)
        sph(.03 + g.random() * .03, (math.cos(a) * rr, math.sin(a) * rr, g.uniform(-.04, .04)), arm if g.random() < .8 else core, emit=2.5, sub=1, parent=e)
def milky(): galaxy()
def andromeda(): galaxy((.3, 0, 1.1), 1.3, 72, 9, '#ffe9a8', '#bcd2ff'); galaxy((-1.4, .6, .6), .4, 40, 4)
def cluster():
    g = rnd(21)
    for i in range(14): galaxy((g.uniform(-1.4, 1.4), g.uniform(-.6, .6), g.uniform(.4, 1.8)), .25 + g.random() * .15, g.uniform(20, 80), i)
def web():
    g = rnd(31); nodes = [(g.uniform(-1.5, 1.5), g.uniform(-.5, .5), g.uniform(.3, 1.9)) for i in range(14)]
    for i, a in enumerate(nodes):
        sph(.09, a, '#ffe9a8', emit=3, sub=2)
        for b in nodes[i + 1:]:
            d = math.dist(a, b)
            if d < .95:
                m = [(a[k] + b[k]) / 2 for k in range(3)]; v = [b[k] - a[k] for k in range(3)]
                cyl(.018, d, tuple(m), '#9fc4ff', emit=1.6, rot=(math.acos(v[2] / d), 0, math.atan2(v[1], v[0]) + R(90)))
def universe():
    glass(1.3, (0, 0, 1.3), '#22305e', .3); tor(1.3, .02, (0, 0, 1.3), GOLD, (R(80), 0, 0), emit=1.2)
    g = rnd(41)
    for i in range(80):
        th, ph, rr = g.uniform(0, 6.28), math.acos(g.uniform(-1, 1)), 1.2 * g.random() ** .33
        sph(.03, (rr * math.sin(ph) * math.cos(th), rr * math.sin(ph) * math.sin(th), 1.3 + rr * math.cos(ph)), '#ffe9a8' if i % 3 else '#9fc4ff', emit=3, sub=1)

KEYS = 'planck quark proton nucleus atom water dna protein virus bacterium rbc hair sand ant golf hand human car whale pitch eiffel burj everest moon earth earthmoon sun au solar lightyear star milky andromeda cluster web universe'.split()
SPACE = set('planck quark atom moon earth earthmoon sun au solar lightyear star milky andromeda cluster web universe'.split())
for k in KEYS:
    if only and k not in only: continue
    path = os.path.join(OUT, k + '.png')
    if os.path.exists(path): continue
    lib.reset(); globals()[k]()
    if k not in SPACE: ground()
    lib.lights(key=3.6)
    # frame the model: bounding box of every mesh, camera at a fixed three-quarter angle, distance from the box
    mn = [1e9] * 3; mx = [-1e9] * 3
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or o.is_shadow_catcher: continue
        for c in o.bound_box:
            w = o.matrix_world @ __import__('mathutils').Vector(c)
            for i in range(3): mn[i] = min(mn[i], w[i]); mx[i] = max(mx[i], w[i])
    ctr = [(mn[i] + mx[i]) / 2 for i in range(3)]; size = max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2])
    lib.camera(tuple(ctr), size * 2.4 + .4, 24 if k != 'human' else 8, 14 if k not in ('pitch', 'solar', 'au') else 32, 50)
    lib.render(path, 480, 480, 24)
    print('scale', k, flush=True)
