"""T25 Lost Worlds: toy-clay prehistoric dioramas, one per ecosystem record plus a wide hall banner.
Generic illustrations in the museum's clay style; animals shown are only those the record names.
Usage: T25_OUT=dir blender-python lostworlds.py -- [id[,id]]
"""
import bpy, math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 't16'))
from lib import reset, box, cyl, sph, tor, empty, lights, camera, render, rng, prism, GOLD

OUT = os.environ.get('T25_OUT', '/tmp/t25-lw'); os.makedirs(OUT, exist_ok=True)
SPP = int(os.environ.get('T25_SPP', '24'))
NAVY = '#1b2540'
R = rng(25)

def stage(top, w=6.0, d=4.0):
    box(w, d, .4, (0, 0, -.2), NAVY); box(w + .06, d + .06, .06, (0, 0, 0), GOLD); box(w - .1, d - .1, .06, (0, 0, .05), top, bevel=.02)

def water(w, d, loc, c='#4f8fb3'):
    box(w, d, .05, (loc[0], loc[1], .1), c, bevel=.02, rough=.25)

def rock(x, y, s=.3, c='#7d7468'):
    sph(s, (x, y, s * .45), c, scale=(1.2, 1, .7), sub=1)

def fern(x, y, s=1.0, c='#4f8a45'):
    for k in range(6):
        a = k * math.pi / 3 + .3
        box(.55 * s, .12 * s, .03, (x + .25 * s * math.cos(a), y + .25 * s * math.sin(a), .25 * s), c, rot=(0, -.6, a))

def conifer(x, y, s=1.0, c='#2f6b45'):
    cyl(.06 * s, .4 * s, (x, y, .25 * s), '#6b4a30', bevel=0)
    for i in range(3): cyl(.42 * s - i * .1 * s, .45 * s, (x, y, .55 * s + i * .3 * s), c, r2=0, verts=12, bevel=0)

def cycad(x, y, s=1.0):
    cyl(.12 * s, .45 * s, (x, y, .28 * s), '#7a5a3a', bevel=0)
    for k in range(7):
        a = k * 2 * math.pi / 7
        box(.5 * s, .1 * s, .03, (x + .2 * s * math.cos(a), y + .2 * s * math.sin(a), .58 * s), '#5d9446', rot=(0, -.45, a))

def lycopsid(x, y, s=1.0):
    cyl(.1 * s, 1.6 * s, (x, y, .85 * s), '#5d6a3a', bevel=0)
    for k in range(4):
        a = k * math.pi / 2
        cyl(.05 * s, .5 * s, (x + .2 * s * math.cos(a), y + .2 * s * math.sin(a), 1.75 * s), '#4a7a3a', rot=(0, .8, a), bevel=0)
    sph(.25 * s, (x, y, 1.8 * s), '#3f7a3a', sub=1)

def horsetail(x, y, s=1.0):
    for k in range(3):
        cyl(.04 * s, .7 * s, (x + k * .09 * s, y, .38 * s), '#6a9a4a', bevel=0)

def broadleaf(x, y, s=1.0, c='#3f8a4a'):
    cyl(.08 * s, .6 * s, (x, y, .35 * s), '#6b4a30', bevel=0); sph(.4 * s, (x, y, .85 * s), c, scale=(1, 1, .9), sub=2)

def grass(x, y, s=1.0, c='#b9a55a'):
    for k in range(4):
        box(.03, .03, .3 * s, (x + (k - 1.5) * .05, y, .2 * s), c, rot=(.15 * (k - 1.5), 0, 0), bevel=0)

def volcano(x, y, s=1.0):
    cyl(1.1 * s, 1.4 * s, (x, y, .75 * s), '#6a5548', r2=.25 * s, verts=18)
    cyl(.26 * s, .08, (x, y, 1.46 * s), '#ff8a3a', emit=2.5, verts=18, bevel=0)
    sph(.3 * s, (x + .2, y, 1.9 * s), '#9a9a9a', sub=1); sph(.4 * s, (x + .5, y, 2.3 * s), '#b4b4b4', sub=1)

def trilobite(x, y, a=0, s=.25):
    o = empty((x, y, .12), (0, 0, a))
    sph(s, (0, 0, 0), '#8a6f55', scale=(1.4, 1, .35), sub=2, parent=o)
    for i in range(4): box(.04, s * 1.9, .05, (-.15 + i * .1, 0, .06), '#6f5640', parent=o)

def coral(x, y, s=1.0, c='#d97a6a'):
    for k in range(3):
        cyl(.06 * s, .4 * s, (x + (k - 1) * .1, y, .3 * s), c, rot=(0, (k - 1) * .3, 0), bevel=0)
        sph(.08 * s, (x + (k - 1) * .16, y, .5 * s), c, sub=1)

def crinoid(x, y, s=1.0):
    cyl(.03 * s, .6 * s, (x, y, .4 * s), '#c7a46a', bevel=0)
    for k in range(5):
        a = k * 2 * math.pi / 5; cyl(.02, .25 * s, (x + .08 * math.cos(a), y + .08 * math.sin(a), .8 * s), '#d8b47a', rot=(0, .7, a), bevel=0)

def fish(x, y, z, a=0, c='#c9b47a', s=.25):
    o = empty((x, y, z), (0, 0, a))
    sph(s, (0, 0, 0), c, scale=(1.8, .6, .8), sub=2, parent=o); prism(.12, s * 1.2, s, (-s * 1.9, 0, 0), c, parent=o)

def quad(x, y, a, body, legs=.35, bh=.4, c='#7a8a5a', parent=None):
    o = empty((x, y, 0), (0, 0, a), parent=parent)
    sph(body[0], (0, 0, legs + bh), c, scale=(1.5, body[1], body[2]), sub=2, parent=o)
    for dx in (-.55, .55):
        for dy in (-.22, .22):
            cyl(.07 * body[0] / .5, legs + bh * .6, (dx * body[0] * 1.2, dy * body[0] / .5 * body[1], (legs + bh * .6) / 2), c, verts=10, bevel=0, parent=o)
    return o

def sauropod(x, y, a=0, s=1.0, c='#7f8f6a'):
    o = quad(x, y, a, (.5 * s, .6, .55), legs=.45 * s, bh=.35 * s, c=c)
    cyl(.09 * s, 1.3 * s, (.75 * s, 0, 1.4 * s), c, rot=(0, .6, 0), bevel=0, parent=o)
    sph(.13 * s, (1.15 * s, 0, 1.95 * s), c, scale=(1.5, 1, 1), sub=2, parent=o)
    cyl(.07 * s, 1.1 * s, (-1.15 * s, 0, .75 * s), c, rot=(0, -1.25, 0), r2=.02, bevel=0, parent=o)

def stego(x, y, a=0, s=1.0):
    c = '#8a7a50'; o = quad(x, y, a, (.42 * s, .6, .6), legs=.25 * s, bh=.3 * s, c=c)
    for i in range(5): prism(.05, .22 * s, .28 * s, (-.45 * s + i * .22 * s, 0, .85 * s), '#c25a3a', parent=o)
    sph(.12 * s, (.75 * s, 0, .45 * s), c, sub=2, parent=o)

def theropod(x, y, a=0, s=1.0, c='#6a5a48'):
    o = empty((x, y, 0), (0, 0, a))
    sph(.38 * s, (0, 0, .95 * s), c, scale=(1.5, .7, .8), sub=2, parent=o)
    sph(.24 * s, (.6 * s, 0, 1.3 * s), c, scale=(1.5, .8, .9), sub=2, parent=o)
    cyl(.1 * s, 1.0 * s, (-.85 * s, 0, .95 * s), c, rot=(0, -1.45, 0), r2=.02, bevel=0, parent=o)
    for dy in (-.15, .15): cyl(.08 * s, .75 * s, (0, dy * s, .4 * s), c, verts=10, bevel=0, parent=o)

def ceratops(x, y, a=0, s=1.0):
    c = '#9a7a55'; o = quad(x, y, a, (.48 * s, .65, .6), legs=.22 * s, bh=.32 * s, c=c)
    cyl(.32 * s, .08 * s, (.7 * s, 0, .75 * s), '#b0784a', rot=(0, 1.2, 0), verts=18, bevel=0, parent=o)
    sph(.18 * s, (.85 * s, 0, .55 * s), c, sub=2, parent=o)
    for dy in (-.08, .08): cyl(.025, .3 * s, (.98 * s, dy, .72 * s), '#efe6d0', r2=0, rot=(0, .9, 0), bevel=0, parent=o)

def hadrosaur(x, y, a=0, s=1.0):
    theropod(x, y, a, s * .9, c='#7a8a6a')

def mammoth(x, y, a=0, s=1.0):
    c = '#7a5236'; o = quad(x, y, a, (.55 * s, .7, .75), legs=.45 * s, bh=.35 * s, c=c)
    sph(.32 * s, (.7 * s, 0, 1.15 * s), c, sub=2, parent=o)
    cyl(.07 * s, .7 * s, (.95 * s, 0, .75 * s), c, rot=(0, -.25, 0), bevel=0, parent=o)
    for dy in (-.15, .15): tor(.3 * s, .035 * s, (1.0 * s, dy * s, .8 * s), '#f1e9d6', rot=(math.pi / 2, 0, 0), parent=o)

def grazer(x, y, a=0, s=1.0, c='#a07a4a'):
    o = quad(x, y, a, (.32 * s, .55, .6), legs=.4 * s, bh=.2 * s, c=c)
    cyl(.07 * s, .4 * s, (.45 * s, 0, .9 * s), c, rot=(0, .6, 0), bevel=0, parent=o)
    sph(.11 * s, (.62 * s, 0, 1.1 * s), c, scale=(1.5, .8, .8), sub=2, parent=o)

def deer(x, y, a=0, s=1.0):
    grazer(x, y, a, s, '#8a6040')

def amphib(x, y, a=0, s=1.0):
    o = empty((x, y, 0), (0, 0, a))
    sph(.3 * s, (0, 0, .2 * s), '#6a7a4a', scale=(1.8, .8, .45), sub=2, parent=o)
    cyl(.05 * s, .6 * s, (-.7 * s, 0, .18 * s), '#6a7a4a', rot=(0, -1.5, 0), r2=.01, bevel=0, parent=o)

def bigbug(x, y, a=0):
    o = empty((x, y, .12), (0, 0, a))
    for i in range(6): sph(.09, (i * .14, 0, 0), '#4a3a2a', sub=1, parent=o)

def snowcap(x, y, s=1.0):
    cyl(1.2 * s, 1.5 * s, (x, y, .8 * s), '#8a8f99', r2=.1, verts=16); cyl(.5 * s, .5 * s, (x, y, 1.45 * s), '#f4f7fb', r2=.08, verts=16, bevel=0)

def scene(sid):
    r = rng(hash(sid) % 1000)
    if sid == 'cambrian-shelf-seas':
        stage('#3f7fa6'); box(5.6, 1.2, .1, (0, 1.3, .12), '#d9c79a')
        for i in range(7): trilobite(r.uniform(-2.4, 2.4), r.uniform(-1.4, .5), r.uniform(0, 6))
        for i in range(5): crinoid(r.uniform(-2.5, 2.5), r.uniform(-1.4, .6), .9)
        for i in range(3): rock(r.uniform(-2.5, 2.5), r.uniform(-1.5, .5), .25)
    elif sid == 'ordovician-reefs':
        stage('#3f7fa6')
        for i in range(8): coral(r.uniform(-2.4, 2.4), r.uniform(-1.4, 1.2), 1.0, r.choice(['#d97a6a', '#e0b060', '#c86a9a', '#e09a5a']))
        for i in range(4): crinoid(r.uniform(-2.5, 2.5), r.uniform(-1.4, 1.2), 1.1)
        for i in range(3): trilobite(r.uniform(-2.2, 2.2), r.uniform(-1.5, .8), r.uniform(0, 6))
    elif sid == 'devonian-river-deltas':
        stage('#7a9a5a'); water(5.8, 1.4, (0, -.6)); box(1.2, 4, .06, (1.5, 0, .1), '#4f8fb3', bevel=.02)
        for i in range(8): horsetail(r.uniform(-2.6, 2.6), r.uniform(.5, 1.7), 1.1)
        for i in range(3): fish(r.uniform(-2, 2), r.uniform(-1.1, -.2), .25, r.uniform(0, 6))
        for i in range(3): lycopsid(r.uniform(-2.5, -.2), r.uniform(.8, 1.6), .7)
    elif sid == 'carboniferous-coal-forests':
        stage('#4a6a3a'); water(5.6, 1.0, (0, -1.3), '#4a6a5a')
        for i in range(7): lycopsid(r.uniform(-2.6, 2.6), r.uniform(-.6, 1.6), r.uniform(.9, 1.3))
        for i in range(6): horsetail(r.uniform(-2.6, 2.6), r.uniform(-.8, 1.5), 1.0)
        amphib(-.6, -.6, .4); bigbug(.9, -.4, -.3)
    elif sid == 'permian-drylands':
        stage('#c8945a')
        for i in range(6): rock(r.uniform(-2.6, 2.6), r.uniform(-1.6, 1.6), r.uniform(.25, .5), '#a8704a')
        for i in range(3): conifer(r.uniform(-2.6, 2.6), r.uniform(.5, 1.6), .8, '#4f7a45')
        box(2.0, .9, .9, (1.5, 1.2, .45), '#b0643a')
    elif sid == 'early-triassic-recovery-landscapes':
        stage('#b8955f')
        for i in range(5): rock(r.uniform(-2.6, 2.6), r.uniform(-1.6, 1.6), r.uniform(.2, .4), '#9a7a5a')
        for i in range(5): horsetail(r.uniform(-2.4, 2.4), r.uniform(-1.2, 1.4), .9)
        for i in range(3): fern(r.uniform(-2.4, 2.4), r.uniform(-1.2, 1.4), .7, '#6a8a4a')
        water(2.0, 1.0, (-1.4, -1.1))
    elif sid == 'late-triassic-floodplains':
        stage('#8aa05a'); box(5.8, .9, .06, (0, -.3, .1), '#4f8fb3', bevel=.02)
        for i in range(5): conifer(r.uniform(-2.6, 2.6), r.uniform(.6, 1.7), r.uniform(.8, 1.1))
        for i in range(4): fern(r.uniform(-2.6, 2.6), r.uniform(-1.6, -.9), .8)
        for i in range(3): cycad(r.uniform(-2.5, 2.5), r.uniform(.3, 1.4), .8)
    elif sid == 'jurassic-fern-plains':
        stage('#7aa055')
        for i in range(10): fern(r.uniform(-2.6, 2.6), r.uniform(-1.7, 1.7), r.uniform(.7, 1.1))
        for i in range(4): conifer(r.uniform(-2.6, 2.6), r.uniform(1.0, 1.7), 1.1)
        volcano(2.0, 1.3, .7)
    elif sid == 'late-jurassic-morrison-formation':
        stage('#8aa05a'); box(5.8, .7, .06, (0, -1.4, .1), '#4f8fb3', bevel=.02)
        sauropod(-.8, .5, .3, 1.0); stego(1.4, -.5, 2.6, .9)
        for i in range(4): conifer(r.uniform(-2.6, 2.6), r.uniform(1.1, 1.7), 1.0)
        for i in range(3): cycad(r.uniform(-2.5, 2.5), r.uniform(-1.0, 0), .7)
    elif sid == 'early-cretaceous-coastal-forests':
        stage('#7aa055'); box(5.8, 1.3, .06, (0, -1.3, .1), '#4f8fb3', bevel=.02); box(5.8, .4, .07, (0, -.5, .1), '#e3d09a', bevel=.02)
        for i in range(6): conifer(r.uniform(-2.6, 2.6), r.uniform(.3, 1.7), r.uniform(.9, 1.2))
        for i in range(4): fern(r.uniform(-2.6, 2.6), r.uniform(-.2, .6), .7)
        for i in range(3): cycad(r.uniform(-2.5, 2.5), r.uniform(0, 1.2), .8)
    elif sid == 'late-cretaceous-hell-creek':
        stage('#8aa05a'); box(5.8, .7, .06, (0, -1.4, .1), '#4f8fb3', bevel=.02)
        theropod(-1.3, .1, .2, 1.0); ceratops(1.2, -.4, 2.9, 1.0)
        for i in range(4): broadleaf(r.uniform(-2.6, 2.6), r.uniform(1.0, 1.7), .9)
        for i in range(3): fern(r.uniform(-2.6, 2.6), r.uniform(-.9, .9), .6)
    elif sid == 'eocene-tropical-forests':
        stage('#3f7a45')
        for i in range(9): broadleaf(r.uniform(-2.6, 2.6), r.uniform(-1.4, 1.7), r.uniform(.9, 1.4), r.choice(['#2f7a3f', '#3f8a4a', '#4f9a4a']))
        water(1.8, 1.0, (1.6, -1.2))
        for i in range(4): fern(r.uniform(-2.6, 2.6), r.uniform(-1.7, -.6), .7)
    elif sid == 'miocene-grasslands':
        stage('#c9b46a')
        for i in range(30): grass(r.uniform(-2.7, 2.7), r.uniform(-1.8, 1.8), r.uniform(.8, 1.2))
        for i in range(3): broadleaf(r.uniform(-2.6, 2.6), r.uniform(1.0, 1.7), .8, '#6a8a3a')
        grazer(-.8, -.3, .4, 1.0); grazer(.6, .2, 2.8, .9)
    elif sid == 'pleistocene-steppe-tundra':
        stage('#d8dccf')
        for i in range(20): grass(r.uniform(-2.7, 2.7), r.uniform(-1.8, 1.8), .8, '#a89a6a')
        snowcap(1.9, 1.3, .8); mammoth(-.6, -.2, .3, 1.0)
        for i in range(2): conifer(r.uniform(-2.6, -1.5), r.uniform(1.0, 1.7), .8, '#3f6a4a')
    elif sid == 'holocene-early-woodlands':
        stage('#7a9a55'); water(2.2, 1.0, (1.4, -1.2))
        for i in range(8): broadleaf(r.uniform(-2.6, 2.6), r.uniform(-.2, 1.7), r.uniform(.8, 1.2), r.choice(['#3f7a3f', '#5a8a3f']))
        for i in range(3): conifer(r.uniform(-2.6, 2.6), r.uniform(.5, 1.7), .9)
        deer(-.8, -.9, .3, .9)
    lights(4.2)
    camera((0, 0, .5), 9.0, 32, 30, 50)

def hall():
    box(18, 7, .3, (0, 0, -.15), '#141c2e')
    box(18, .3, 6, (0, 3.2, 3.0), '#172238')
    for x in (-5.6, 0, 5.6):
        box(4.9, 3.4, .55, (x, .4, .27), NAVY); box(4.96, 3.46, .06, (x, .4, .55), GOLD)
        cyl(.04, 1.6, (x, -.4, 5.0), '#2a2a2a', bevel=0); cyl(.4, .3, (x, -.4, 4.15), GOLD, r2=.16)
        sph(.13, (x, -.4, 3.98), '#fff1c8', emit=8, sub=2)
    before = set(bpy.data.objects)
    r = rng(7)
    box(4.7, 3.2, .06, (-5.6, .4, .03), '#3f7fa6', bevel=.02)
    for i in range(6): trilobite(-5.6 + r.uniform(-1.9, 1.9), .4 + r.uniform(-1.2, 1.2), r.uniform(0, 6))
    for i in range(5): crinoid(-5.6 + r.uniform(-1.9, 1.9), .4 + r.uniform(-1.2, 1.2), 1.0)
    box(4.7, 3.2, .06, (0, .4, .03), '#8aa05a', bevel=.02)
    sauropod(-.7, .9, .35, .85); stego(1.2, -.2, 2.6, .75)
    for i in range(3): conifer(r.uniform(-1.9, 1.9), 1.5 + r.uniform(0, .3), .8)
    for i in range(3): fern(r.uniform(-1.9, 1.9), r.uniform(-1.0, .2), .6)
    box(4.7, 3.2, .06, (5.6, .4, .03), '#d8dccf', bevel=.02)
    mammoth(5.2, .2, .35, .9); snowcap(6.9, 1.4, .5)
    for i in range(12): grass(5.6 + r.uniform(-1.9, 1.9), .4 + r.uniform(-1.2, 1.2), .7, '#a89a6a')
    for o in set(bpy.data.objects) - before:
        if o.parent is None: o.location.z += .58
    lights(5.2)
    camera((0, .4, 1.0), 17.5, 0, 24, 38)

def main():
    ids = sys.argv[sys.argv.index('--') + 1].split(',') if '--' in sys.argv and len(sys.argv) > sys.argv.index('--') + 1 else []
    for sid in ids:
        reset()
        if sid == 'hall':
            hall(); render(os.path.join(OUT, 'hall.png'), 1600, 560, SPP)
        else:
            scene(sid); render(os.path.join(OUT, sid + '.png'), 480, 300, SPP)
        print('done', sid, flush=True)

main()
