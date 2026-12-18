"""T25 Chronicle Corridor: six toy-clay era dioramas (Ancient, Classical, Medieval, Early modern, Industrial, Contemporary).
Illustrations in the museum's clay-diorama style; each is a generic scene of its era, not a specific site.
Usage: T25_OUT=dir blender-python eras.py [era[,era]]
"""
import bpy, math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 't16'))
from lib import reset, box, cyl, sph, tor, empty, lights, camera, render, rng, prism, GOLD

OUT = os.environ.get('T25_OUT', '/tmp/t25-eras'); os.makedirs(OUT, exist_ok=True)
W, H, SPP = 1200, 520, int(os.environ.get('T25_SPP', '24'))
NAVY = '#1b2540'

def stage(top):
    box(9.0, 4.4, .4, (0, 0, -.2), NAVY); box(9.06, 4.46, .06, (0, 0, 0), GOLD); box(8.9, 4.3, .06, (0, 0, .05), top, bevel=.02)

def tree(x, y, s=1.0, c='#4f8a45'):
    cyl(.07 * s, .5 * s, (x, y, .3 * s), '#7a5a3a', bevel=0); sph(.32 * s, (x, y, .75 * s), c, scale=(1, 1, 1.15), sub=2)

def palm(x, y, s=1.0):
    cyl(.06 * s, 1.1 * s, (x, y, .6 * s), '#8a6a42', bevel=0)
    for k in range(5):
        a = k * 2 * math.pi / 5; box(.5 * s, .12 * s, .03, (x + .22 * s * math.cos(a), y + .22 * s * math.sin(a), 1.15 * s), '#5f944f', rot=(0, .35, a))

def person(x, y, c, s=1.0):
    cyl(.08 * s, .3 * s, (x, y, .2 * s), c, r2=.06 * s, verts=12, bevel=0); sph(.07 * s, (x, y, .42 * s), '#e8c39e', sub=2)

def ancient():
    stage('#e3c98f')
    for i, w in enumerate([2.4, 2.0, 1.6, 1.2, .8]): box(w, w * .9, .3, (-2.2, .6, .2 + i * .3), '#d7c19a' if i % 2 else '#cdb68b')
    box(.6, .55, .4, (-2.2, .6, 1.85), '#bba97c')
    cyl(1.3, 1.6, (1.9, .9, .85), '#e8cf94', r2=0, verts=4, rot=(0, 0, math.pi / 4))
    cyl(.7, .85, (3.3, 1.3, .5), '#dcc187', r2=0, verts=4, rot=(0, 0, math.pi / 4))
    box(8.6, .6, .04, (0, -1.6, .1), '#6fa8c9')
    for x in (-3.6, -.4, .2, 3.8): palm(x, -1.0, .9)
    for k, x in enumerate((-1.0, -.6, .9)): person(x, -.4, ['#c0504d', '#e0b040', '#f0f0f0'][k])

def classical():
    stage('#cdbf9f')
    box(4.0, 2.4, .2, (0, .6, .15), '#e8e1d2'); box(3.8, 2.2, .14, (0, .6, .32), '#f1ece2')
    for y in (-.35, 1.55):
        for i in range(8): cyl(.1, 1.5, (-1.65 + i * 3.3 / 7, y, 1.15), '#f4f1ea', verts=12)
    box(4.0, 2.4, .2, (0, .6, 1.98), '#f1ece2'); prism(4.0, 2.4, .6, (0, .6, 2.08), '#e7dcc6')
    for x in (-3.6, 3.4): tree(x, .2, 1.1, '#5f8a3f')
    cyl(.16, 1.2, (-2.8, -1.1, .7), '#e8e1d2', verts=12); sph(.2, (-2.8, -1.1, 1.45), '#e8e1d2', sub=2)
    for k, x in enumerate((-1.2, 0, 1.3, 2.3)): person(x, -1.2, ['#8a5aa8', '#f0f0f0', '#c0504d', '#3d6fb0'][k])

def medieval():
    stage('#6f9a55')
    box(3.4, 2.2, 1.3, (0, .9, .75), '#b8b2a4')
    for x in (-1.7, 1.7):
        for y in (-.2, 2.0): cyl(.42, 2.0, (x, y, 1.05), '#a9a395', verts=14); cyl(.5, .7, (x, y, 2.4), '#7a3a35', r2=0, verts=14)
    cyl(.6, 2.6, (0, 1.2, 1.4), '#c2bcae', verts=14); cyl(.7, .9, (0, 1.2, 3.1), '#7a3a35', r2=0, verts=14)
    for i in range(9): box(.22, .22, .25, (-1.5 + i * .375, -.2, 1.52), '#b8b2a4')
    box(.8, .1, 1.0, (0, -.22, .6), '#5a4030'); box(1.0, 1.8, .05, (0, -1.15, .08), '#7a5a3a')
    box(9, .5, .03, (0, -1.15, .06), '#6fa8c9')
    for x in (-3.6, -3.0, 3.2, 3.8): tree(x, .4, 1.0, '#3f7a47')

def earlymodern():
    stage('#6fa8c9')
    box(8.9, 1.6, .1, (0, 1.4, .1), '#d8c79f')
    for x in (-3.2, -2.2): box(.9, .9, 1.0, (x, 1.6, .65), '#e8dcc0'); prism(.9, .9, .5, (x, 1.6, 1.15), '#a5523a')
    box(2.4, .7, .5, (.6, -.6, .35), '#8a5a2a', bevel=.15)
    for x, h in ((-.1, 2.2), (.7, 2.6), (1.4, 2.0)): cyl(.05, h, (x, -.6, .6 + h / 2), '#6b4a2a', bevel=0); box(.8, .03, h * .45, (x, -.62, .9 + h * .55), '#f3ead6')
    box(.15, .08, .1, (1.85, -.6, .6), GOLD)
    cyl(.4, 1.6, (3.4, 1.6, .9), '#efe9dd', verts=12); cyl(.45, .4, (3.4, 1.6, 1.9), '#a5523a', r2=0, verts=12)

def industrial():
    stage('#8a8f86')
    box(3.0, 1.6, 1.4, (-1.8, 1.0, .75), '#9a4a3a')
    for i in range(4): prism(.75, 1.6, .4, (-2.92 + i * .75, 1.0, 1.45), '#5a5f6a')
    for x, h in ((-.1, 3.0), (.5, 2.4)): cyl(.22, h, (x, 1.5, .1 + h / 2), '#7a3a2e', verts=14); sph(.45, (x + .2, 1.5, h + .5), '#d9d9d9', sub=2); sph(.35, (x + .6, 1.5, h + .9), '#e8e8e8', sub=2)
    box(8.8, .25, .05, (0, -1.0, .1), '#5a4a3a'); box(8.8, .05, .05, (0, -.92, .15), '#c8c8c8'); box(8.8, .05, .05, (0, -1.08, .15), '#c8c8c8')
    cyl(.32, 1.2, (1.6, -1.0, .55), '#2a2f3a', rot=(0, math.pi / 2, 0), verts=16); box(.6, .6, .7, (2.3, -1.0, .55), '#2a2f3a'); cyl(.1, .4, (1.2, -1.0, 1.25), '#2a2f3a')
    sph(.3, (1.2, -1.0, 1.7), '#e0e0e0', sub=2); box(.9, .55, .45, (3.3, -1.0, .45), '#7a3a2e')

def contemporary():
    stage('#4f6b7a')
    r = rng(5)
    for i in range(9):
        x = -3.8 + i * .7; h = r.uniform(1.0, 3.2); box(.55, .55, h, (x, 1.3, .1 + h / 2), r.choice(['#7fa0c4', '#9fb4c9', '#c4d0dc', '#6a86a8']))
        for k in range(int(h / .35)): box(.56, .57, .05, (x, 1.3, .3 + k * .35), '#ffe7a8', emit=1.5)
    cyl(.22, 2.2, (2.9, -.6, 1.25), '#f2f2f2', verts=16); cyl(.22, .5, (2.9, -.6, 2.6), '#c0504d', r2=0, verts=16)
    for a in range(3): box(.05, .4, .5, (2.9 + .25 * math.cos(a * 2.09), -.6 + .25 * math.sin(a * 2.09), .4), '#c0504d', rot=(0, 0, a * 2.09))
    box(1.2, 1.2, .08, (2.9, -.6, .12), '#5a5f6a')
    cyl(.05, 1.4, (-2.4, -1.2, .8), '#e8e8e8', bevel=0); box(1.4, .06, .14, (-2.4, -1.2, 1.5), '#e8e8e8', rot=(0, 0, .4))
    sph(.25, (0, -1.0, 2.8), '#c9d6e3', scale=(1.6, 1, .6), sub=2)

ERAS = {'ancient': ancient, 'classical': classical, 'medieval': medieval, 'early-modern': earlymodern, 'industrial': industrial, 'contemporary': contemporary}
only = sys.argv[sys.argv.index('--') + 1].split(',') if '--' in sys.argv and len(sys.argv) > sys.argv.index('--') + 1 else list(ERAS)
for e in only:
    reset(); lights(key=4.2); ERAS[e]()
    camera(target=(0, .3, .9), dist=13.5, yaw=-8, pitch=22, lens=50)
    render(os.path.join(OUT, e + '.png'), W, H, SPP); print('done', e, flush=True)
