"""T24 Immersive Heritage Visit: toy-diorama landmark scenes (Blender bpy, Cycles CPU).
Twenty room views for immersive-visits.html, five venues x four rooms.
Each view is an illustration in the museum's clay-diorama style, not a survey model.
Usage: T24_OUT=dir blender-python landmarks.py [venue[,venue]]
"""
import bpy, math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 't16'))
from lib import reset, box, cyl, sph, tor, empty, plinth, lights, camera, render, rng, prism, GOLD, mat

OUT = os.environ.get('T24_OUT', '/tmp/t24-landmarks')
os.makedirs(OUT, exist_ok=True)
W, H, SPP = 1280, 640, int(os.environ.get('T24_SPP', '22'))

STONE = '#d9c49a'; STONE2 = '#c4a978'; STONE_D = '#a58a61'
NAVY = '#1b2540'; GRASS = '#6fa25a'; PATH = '#e7d8b6'; TREE = '#4f8a45'

def ground(w, d, color=PATH, z=0):
    plinth(w, d, .45, NAVY, GOLD, z)
    box(w - .1, d - .1, .06, (0, 0, z + .02), color, bevel=.02)

def tree(x, y, s=1.0, c=TREE):
    cyl(.07 * s, .5 * s, (x, y, .27 * s), '#7a5a3a', bevel=0)
    sph(.32 * s, (x, y, .7 * s), c, scale=(1, 1, 1.15), sub=2)

def pine(x, y, s=1.0):
    cyl(.06 * s, .35 * s, (x, y, .2 * s), '#7a5a3a', bevel=0)
    cyl(.3 * s, .9 * s, (x, y, .75 * s), '#3f7a47', r2=0.0, verts=10, bevel=0)

def person(x, y, c='#c0504d', s=1.0, head='#e8c39e'):
    cyl(.07 * s, .26 * s, (x, y, .15 * s), c, r2=.05 * s, verts=12, bevel=0)
    sph(.06 * s, (x, y, .34 * s), head, sub=2)

def crowd(n, x0, x1, y0, y1, seed=1, s=1.0):
    r = rng(seed); cols = ['#c0504d', '#3d6fb0', '#e0b040', '#5a9a6a', '#8a5aa8', '#e07a3a', '#f0f0f0']
    for _ in range(n):
        person(r.uniform(x0, x1), r.uniform(y0, y1), r.choice(cols), s)

def lamp(x, y, h=1.0):
    cyl(.025, h, (x, y, h / 2), '#2a2f3a', bevel=0)
    sph(.07, (x, y, h + .02), '#fff1c8', emit=4)

def floodlight(x, y, h=3.0, rz=0):
    cyl(.05, h, (x, y, h / 2), '#cfd6de', bevel=0)
    e = empty((x, y, h), (0, 0, rz))
    box(.5, .12, .3, (0, 0, .1), '#e9eef3', bevel=.02, parent=e)
    box(.42, .02, .22, (0, -.07, .1), '#fff6d6', bevel=0, emit=6, parent=e)

def room_box(w, d, h, wall='#e8dcc4', floor='#9b7b56', trim=GOLD):
    """Cut-away diorama room: floor + back and left walls on a navy plinth."""
    plinth(w + .4, d + .4, .45, NAVY, GOLD)
    box(w, d, .08, (0, 0, .04), floor, bevel=.02)
    box(w, .14, h, (0, d / 2 - .07, h / 2), wall, bevel=.03)
    box(.14, d, h, (-w / 2 + .07, 0, h / 2), wall, bevel=.03)
    box(w, .18, .1, (0, d / 2 - .09, h + .03), trim, bevel=.02, rough=.35, metal=.5)
    box(.18, d, .1, (-w / 2 + .09, 0, h + .03), trim, bevel=.02, rough=.35, metal=.5)

def frame(x, y, z, w, h, art, rotz=0, wall_axis='y'):
    if abs(rotz) < .1: y -= .12
    else: x += .12
    e = empty((x, y, z), (math.pi / 2, 0, rotz))
    box(w + .14, h + .14, .05, (0, 0, 0), GOLD, bevel=.015, rough=.3, metal=.6, parent=e)
    box(w, h, .05, (0, 0, .02), '#efe4c8', bevel=0, parent=e)
    box(w * .8, h * .62, .05, (0, -h * .08, .035), art, bevel=0, emit=.25, parent=e)
    box(w * .8, h * .18, .05, (0, h * .32, .035), '#9cc4e0', bevel=0, emit=.25, parent=e)

def lathe(profile, A, B, color, a0=0.0, a1=2 * math.pi, n=64, loc=(0, 0, 0), closed=True):
    """Revolve a (r, z) profile around Z, scaled to an ellipse A x B."""
    verts, faces = [], []
    steps = n if closed else n + 1
    for i in range(steps):
        t = a0 + (a1 - a0) * i / n
        for r, z in profile:
            verts.append((loc[0] + A * r * math.cos(t), loc[1] + B * r * math.sin(t), loc[2] + z))
    m = len(profile)
    for i in range(n):
        j = (i + 1) % steps
        for k in range(m - 1):
            faces.append((i * m + k, j * m + k, j * m + k + 1, i * m + k + 1))
    me = bpy.data.meshes.new('lathe'); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new('lathe', me); bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(mat(color))
    return o

# ---------------------------------------------------------------- Colosseum
def colosseum(cx=0, cy=0, s=1.0, ruin=True):
    A, B = 3.2 * s, 2.6 * s           # outer semi-axes
    n = 40
    for tier in range(3):
        z0 = tier * .62 * s
        for i in range(n):
            t = 2 * math.pi * i / n
            if ruin and tier == 2 and math.sin(t) > .2 and math.cos(t) < .55: continue
            if ruin and tier == 1 and math.sin(t) > .5 and math.cos(t) < .15 and math.cos(t) > -.25: continue
            x, y = cx + A * math.cos(t), cy + B * math.sin(t)
            ang = math.atan2(B * math.cos(t), -A * math.sin(t))
            e = empty((x, y, z0), (0, 0, ang))
            box(.12 * s, .34 * s, .62 * s, (-.24 * s, 0, .31 * s), STONE, bevel=.02, parent=e)
            box(.5 * s, .34 * s, .14 * s, (0, 0, .55 * s), STONE2, bevel=.02, parent=e)
            cyl(.05 * s, .44 * s, (-.17 * s, -.18 * s, .22 * s), '#efe2c4', bevel=0, parent=e)
    # attic band on the intact side
    for i in range(n):
        t = 2 * math.pi * i / n
        if ruin and math.sin(t) > .0 and math.cos(t) < .6: continue
        x, y = cx + A * math.cos(t), cy + B * math.sin(t)
        ang = math.atan2(B * math.cos(t), -A * math.sin(t))
        box(.5 * s, .36 * s, .4 * s, (x, y, 1.86 * s + .2 * s), STONE_D, bevel=.02, rot=(0, 0, ang))
    # seating cavea: one stepped bowl
    prof = [(.40, .0), (.40, .34)]
    for k in range(6):
        r0 = .42 + k * .09; z = .34 + k * .26
        prof += [(r0, z), (r0 + .09, z), (r0 + .09, z + .26)] if k < 5 else [(r0, z), (.96, z), (.96, 0)]
    lathe(prof, A, B, '#cdb68a', loc=(cx, cy, 0))
    for k in (1, 3):
        lathe([(.42 + k * .09 + .04, .35 + k * .26 + .001), (.42 + k * .09 + .06, .35 + k * .26 + .001)], A, B, '#a48a62', loc=(cx, cy, 0))
    # arena: sand on the west half, exposed hypogeum on the east half
    ar, br = A * .40, B * .40
    lathe([(0, .0), (1, .0)], ar, br, '#4a3b2c', loc=(cx, cy, .06))
    for gx in range(0, 6):
        box(.07 * s, br * 1.9 * math.sqrt(max(0, 1 - (gx / 6) ** 2)), .28 * s, (cx + gx * ar / 6, cy, .2 * s), '#9a7f5c', bevel=.01)
    for gy in range(-3, 4):
        w = ar * math.sqrt(max(0, 1 - (gy / 4) ** 2))
        box(w, .07 * s, .28 * s, (cx + w / 2, cy + gy * br / 4, .2 * s), '#9a7f5c', bevel=.01)
    lathe([(0, .0), (1, .0), (1, -.06)], ar, br, '#ead7a4', a0=math.pi / 2, a1=3 * math.pi / 2, n=32, loc=(cx, cy, .36 * s), closed=False)

def scene_colosseum():
    ground(15, 12, '#e2d3ad')
    colosseum()
    # piazza, trees, Arch of Constantine, Forum columns, Via
    box(14, 1.2, .04, (0, -4.6, .08), '#bfb6a2', bevel=0)
    for x in (-6, -5, 5, 6.2): tree(x, -3.3, 1.1)
    for y in (-2, 0, 2, 3.8): pine(-6.4, y, 1.2)
    a = empty((4.3, -3.7, .05))
    box(1.6, .5, 1.3, (0, 0, .65), STONE, bevel=.03, parent=a)
    box(.5, .55, .7, (0, 0, .35), '#2b2620', bevel=.02, parent=a)
    box(1.7, .55, .3, (0, 0, 1.45), STONE2, bevel=.02, parent=a)
    for i, x in enumerate((-4.2, -3.6, -3.0, -2.4)):
        cyl(.12, 1.6 - (i % 2) * .4, (x + 9.5, 3.6, .85), '#efe2c4', bevel=.01)
    box(3, .6, .15, (6.6, 3.6, 1.68), STONE2, bevel=.02)
    for x in range(-2, 3):
        box(.9, .9, .5, (x * 1.1 + 6.5, 5, .3), STONE_D, bevel=.02)
    crowd(36, -5, 5, -4.9, -3.7, seed=3, s=1.3)
    for x in (-5.5, 5.5): floodlight(x, -5.2, 2.2, rz=math.pi)
    lamp(-2, -4, 1.1); lamp(2, -4, 1.1)
    lights(4.2)
    return [
        ('colosseum-1', dict(target=(0, -1.6, 1.2), dist=9.5, yaw=8, pitch=14, lens=42)),
        ('colosseum-2', dict(target=(0, 0, .4), dist=12, yaw=-24, pitch=52, lens=40)),
        ('colosseum-3', dict(target=(.7, 0, .2), dist=6.4, yaw=-40, pitch=58, lens=38)),
        ('colosseum-4', dict(target=(1, .3, .6), dist=21, yaw=30, pitch=38, lens=40)),
    ]

# ---------------------------------------------------------------- stadium bowl
def bowl(A, B, seat='#c8202a', seat2='#a8181f', roof='#e9eef3', arch=False, ring_white=False):
    n = 56
    cyl(1, .08, (0, 0, .1), GRASS, verts=64, bevel=0).scale = (A * .58, B * .5, 1)
    box(A * 1.0, B * .78, .09, (0, 0, .11), '#4f9a4a', bevel=0)
    for st in range(9):
        box(A * .9 / 9, B * .76, .095, (-A * .45 + (st + .5) * A * .9 / 9, 0, .115), '#5fae55' if st % 2 else '#4c9446', bevel=0)
    box(A * .9, .03, .1, (0, 0, .13), '#ffffff', bevel=0)
    cyl(.5, .1, (0, 0, .125), '#ffffff', verts=40, bevel=0).scale = (1, 1, .2)
    for k in range(4):
        f = 1.0 + k * .11; h = .35 + k * .32
        for i in range(n):
            t = 2 * math.pi * (i + .5 * (k % 2)) / n
            x, y = A * .6 * f * math.cos(t), B * .58 * f * math.sin(t)
            ang = math.atan2(B * math.cos(t), -A * math.sin(t))
            box(.55, .34, h, (x, y, h / 2), seat if (i + k) % 3 else seat2, bevel=.01, rot=(0, 0, ang))
    for i in range(n):
        t = 2 * math.pi * i / n
        x, y = A * .6 * 1.48 * math.cos(t), B * .58 * 1.48 * math.sin(t)
        ang = math.atan2(B * math.cos(t), -A * math.sin(t))
        box(.6, .5, 1.75, (x, y, .875), '#d9dee6' if not ring_white else '#f2f2ee', bevel=.02, rot=(0, 0, ang))
        box(.62, 1.0, .1, (A * .6 * 1.36 * math.cos(t), B * .58 * 1.36 * math.sin(t), 1.82), roof, bevel=.01, rot=(0, 0, ang))
    if arch:
        # Wembley-style arch over the north stand
        e = empty((0, B * .6, 0), (math.radians(68), 0, 0))
        tor(A * .9, .09, (0, 0, 0), '#f4f4f4', rot=(0, 0, 0), parent=e)

def scene_stadium(kind):
    ground(16, 13, '#d9d2c2' if kind == 'wembley' else '#d8cfae')
    if kind == 'wembley':
        bowl(6.4, 6.0, '#c8202a', '#9c1820', arch=True)
        crowd(60, -6, 6, -6.2, -4.9, seed=5, s=1.3)
        box(3, 2, .04, (0, -5.6, .08), '#b9b2a2', bevel=0)
        for x in (-4, -2, 2, 4): lamp(x, -5.9, 1.1)
        for x in (-7, 7): tree(x, -5.6, 1.1)
    else:
        bowl(6.6, 6.0, '#2a62b8', '#e2c230', ring_white=True)
        crowd(50, -6, 6, -6.2, -4.9, seed=9, s=1.3)
        for x in (-7, -6, 6, 7, -7.1, 7.1): tree(x, -5.2 + (x > 6.5) * 1.6, 1.3, '#3f8f45')
        for x in (-3, 3): lamp(x, -5.9, 1.1)
    for x, y in ((-6.2, 5.2), (6.2, 5.2), (-6.2, -4.6), (6.2, -4.6)):
        floodlight(x, y, 3.4, rz=math.atan2(-y, -x) + math.pi / 2)
    lights(4.2)
    p = 'wembley' if kind == 'wembley' else 'maracana'
    return [
        (p + '-1', dict(target=(0, 0, .8), dist=19, yaw=12, pitch=22, lens=40)),
        (p + '-3', dict(target=(0, .4, .2), dist=13, yaw=-18, pitch=46, lens=38)),
    ] if kind == 'wembley' else [
        (p + '-1', dict(target=(0, 0, .8), dist=19, yaw=-14, pitch=22, lens=40)),
        (p + '-4', dict(target=(0, 1.0, .3), dist=3.4, yaw=4, pitch=16, lens=30)),
    ]

# ---------------------------------------------------------------- interiors
def tunnel(wall='#2f3f55', accent='#c8202a'):
    room_box(8, 6, 2.6, wall, '#4a4f58')
    for x in (-2.5, 0, 2.5):
        box(1.6, .05, .08, (x, 0, 2.55), '#fff6d6', bevel=0, emit=5)
    box(.14, 6, .5, (3.9, 0, .25), accent, bevel=.02)
    box(2.4, .2, 2.0, (2.0, 2.9, 1.0), '#0e1522', bevel=.02)
    box(2.2, .05, 1.8, (2.0, 2.78, 1.0), '#cfe8a8', bevel=0, emit=1.5)
    for i, x in enumerate((-3, -2.2, -1.4)):
        box(.55, .4, 1.6, (x, 2.6, .8), accent if i % 2 else '#e8e8e8', bevel=.03)
    for x in (-2, -.6, .8):
        person(x, .6, accent, 1.6)
    box(1.4, .05, .5, (-3.5, 1.2, 1.6), '#e8e8e8', bevel=0, rot=(0, 0, math.pi / 2))

def trophy_room(cases='#2a3550', accent='#c8202a'):
    room_box(8, 6, 2.7, '#e6dccb', '#7c5f43')
    for i, x in enumerate((-2.6, 0, 2.6)):
        box(1.3, .9, .9, (x, 1.6, .45), cases, bevel=.04)
        for dx in (-.58, .58):
            for dy in (-.38, .38):
                box(.04, .04, 1.0, (x + dx, 1.6 + dy, 1.4), GOLD, bevel=0, metal=.6, rough=.3)
        box(1.24, .84, .05, (x, 1.6, 1.92), '#2a3550', bevel=.01)
        if i == 1:
            cyl(.18, .5, (x, 1.6, 1.15), GOLD, r2=.1, bevel=0, metal=.8, rough=.25)
            sph(.2, (x, 1.6, 1.5), GOLD, metal=.8, rough=.25)
        elif i == 0:
            sph(.22, (x, 1.6, 1.15), '#f4f4f4')
        else:
            box(.6, .05, .7, (x, 1.6, 1.3), accent, bevel=.02)
    for x in (-2.6, 0, 2.6):
        frame(x, 2.9, 2.1, .9, .5, '#3b5b7a')
    for x in (-1.5, 1.5): person(x, -.5, '#3d6fb0', 1.6)
    for x in (-3.0, 3.0): lamp(x, -2.4, 1.6)

def gallery(long=True):
    room_box(9, 6, 3.0, '#d9c8ae', '#8a6244')
    for i, x in enumerate((-3.4, -1.7, 0, 1.7, 3.4)):
        frame(x, 2.9, 1.6, 1.1, .8, ['#6a4f3a', '#3f5d78', '#8a5a3a', '#5a6e4a', '#7a3a3a'][i])
    for y in (-2, 0, 2):
        frame(-4.4, y, 1.6, 1.0, .75, ['#4a5f7a', '#7a5a3a', '#3f6a5a'][y // 2 + 1], rotz=math.pi / 2)
    box(2.6, .5, .35, (0, -.4, .25), '#6a4a32', bevel=.04)
    crowd(9, -3, 3, -1.8, 1.8, seed=4, s=1.6)

def portrait():
    room_box(8, 6, 3.0, '#a8463c', '#8a6244')
    frame(0, 2.9, 1.7, 1.0, 1.35, '#6a5a3a')
    sph(.26, (0, 2.82, 1.95), '#d6b48a', scale=(1, .3, 1.2))
    box(.6, .04, .55, (0, 2.8, 1.35), '#3a3326', bevel=0)
    box(1.4, .05, 1.6, (0, 2.85, 1.7), '#bfe0ff', bevel=0, rough=.05)
    for x in (-1.4, 1.4): cyl(.05, .9, (x, 1.6, .45), GOLD, bevel=0, metal=.7)
    box(2.8, .04, .04, (0, 1.6, .85), '#7a1a1a', bevel=0)
    crowd(14, -3, 3, -2.2, .8, seed=8, s=1.6)
    for x in (-3, 3): frame(x, 2.9, 1.7, 1.0, .75, '#3f5d78')

def curator_desk():
    room_box(7, 5.5, 2.8, '#e2d6bf', '#7c5f43')
    box(2.6, 1.2, .1, (0, .4, .9), '#6a4a32', bevel=.03)
    for x in (-1.1, 1.1):
        box(.12, 1.0, .85, (x, .4, .43), '#5a3c28', bevel=.02)
    lamp(-.9, .7, .0)
    cyl(.03, .5, (-.9, .7, 1.2), '#2a2f3a', bevel=0); sph(.12, (-.9, .7, 1.5), '#fff1c8', emit=5)
    for i in range(4): box(.4, .28, .08, (.6 + i * .02, .5, .99 + i * .08), ['#7a3a3a', '#3f5d78', '#5a6e4a', GOLD][i], bevel=.01)
    tor(.12, .02, (.1, .2, .97), GOLD, rot=(math.pi / 2, 0, 0))
    cyl(.02, .22, (.1, .05, .97), '#2a2f3a', bevel=0, rot=(math.pi / 2, 0, 0))
    e = empty((2.2, 1.4, 0), (0, 0, -.4))
    cyl(.03, 1.6, (-.3, 0, .8), '#6a4a32', bevel=0, rot=(0, .2, 0), parent=e)
    cyl(.03, 1.6, (.3, 0, .8), '#6a4a32', bevel=0, rot=(0, -.2, 0), parent=e)
    box(.9, .06, 1.1, (0, 0, 1.15), '#3f5d78', bevel=.01, parent=e)
    for x, y in ((-2.4, 2.0), (-1.6, 2.1)): box(.8, .6, .6, (x, y, .3), '#b08a5a', bevel=.03)
    for x in (-2.5, -1.5, -.5, .5, 1.5, 2.5): box(.8, .3, .05, (x, 2.6, 2.0), '#6a4a32', bevel=0)
    person(0, -.4, '#2a3550', 1.7)

def hall_entrance(glass='#9cc8e6'):
    ground(14, 10, '#d9d2c2')
    box(9, 4, 3, (0, 2, 1.5), '#d9cdb2', bevel=.05)
    for x in range(-4, 5):
        box(.8, .05, 2.4, (x * .95, -.02, 1.3), glass, bevel=0, rough=.05)
    box(9.4, 4.4, .2, (0, 2, 3.1), '#c8b892', bevel=.04)
    box(3, .6, 1.2, (0, -.5, .6), '#bcd7ea', bevel=.02, rough=.05)
    for x in (-3.5, -1.5, 1.5, 3.5):
        cyl(.03, 2.6, (x, -2.6, 1.3), '#cfd6de', bevel=0)
        box(.5, .02, .3, (x + .25, -2.6, 2.4), ['#2a62b8', '#c8202a', '#f2f2f2', '#2a62b8'][int(x + 3.5) % 4], bevel=0)
    crowd(28, -5, 5, -4.4, -1.4, seed=11, s=1.3)
    for x in (-6, 6): tree(x, -2.5, 1.2)
    lamp(-2.5, -3.8, 1.1); lamp(2.5, -3.8, 1.1)

def louvre_palace():
    ground(16, 13, '#d9cdb2')
    def wing(x, y, w, d, rot=0):
        e = empty((x, y, 0), (0, 0, rot))
        box(w, d, 1.6, (0, 0, .8), '#e6d6b4', bevel=.04, parent=e)
        prism(w, d, .9, (0, 0, 1.6), '#5d6b7c', parent=e)
        for i in range(int(w / .55)):
            box(.22, .04, .45, (-w / 2 + .35 + i * .55, -d / 2 - .01, .9), '#3b4a5c', bevel=0, parent=e)
            box(.22, .04, .45, (-w / 2 + .35 + i * .55, -d / 2 - .01, .35), '#3b4a5c', bevel=0, parent=e)
    wing(0, 4.6, 13, 1.6)
    wing(-5.8, .6, 7, 1.5, math.pi / 2)
    wing(5.8, .6, 7, 1.5, -math.pi / 2)
    # glass pyramid
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=1.9, radius2=0, depth=1.9, location=(0, .2, 1.0), rotation=(0, 0, math.pi / 4))
    o = bpy.context.object; o.data.materials.append(mat('#a9d3ee', rough=.05, metal=.2))
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=1.92, radius2=0, depth=1.92, location=(0, .2, 1.0), rotation=(0, 0, math.pi / 4))
    w = bpy.context.object; m = w.modifiers.new('wf', 'WIREFRAME'); m.thickness = .03
    w.data.materials.append(mat('#d9dde2', rough=.3, metal=.7))
    for x in (-2.8, 2.8):
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=.5, radius2=0, depth=.5, location=(x, -.8, .32), rotation=(0, 0, math.pi / 4))
        bpy.context.object.data.materials.append(mat('#a9d3ee', rough=.05, metal=.2))
    for x, y in ((-2.6, 1.6), (2.6, 1.6), (0, -2.1)):
        box(1.6, 1.0, .1, (x, y, .1), '#5f97c0', bevel=.03, rough=.1)
    crowd(40, -4.5, 4.5, -4.6, -1.4, seed=2, s=1.3)
    for x in (-7, 7): tree(x, -4.8, 1.1)
    for x in (-3.8, 3.8): lamp(x, -3.2, 1.1)

def early_flight():
    room_box(9, 6, 3.6, '#d6dfe8', '#8e959e')
    e = empty((0, .4, 2.3), (0, 0, .25))
    for z in (0, .55):
        box(3.6, .6, .04, (0, 0, z), '#efe3c4', bevel=.01, parent=e)
    for x in (-1.6, -.8, 0, .8, 1.6):
        cyl(.015, .55, (x, .25, .27), '#6a4a32', bevel=0, parent=e)
        cyl(.015, .55, (x, -.25, .27), '#6a4a32', bevel=0, parent=e)
    box(.7, .3, .03, (0, -1.1, .2), '#efe3c4', bevel=0, parent=e)
    box(.05, .5, .3, (0, .9, .3), '#efe3c4', bevel=0, parent=e)
    for x in (-.4, .4):
        box(.04, .5, .08, (x, .45, .25), '#7a5a3a', bevel=0, parent=e)
    for x in (-1.2, 1.2): cyl(.012, 2.0, (x, .4, 3.3), '#9aa3ad', bevel=0)
    e2 = empty((-2.6, -1.4, .9), (0, 0, -.5))
    box(.25, 1.8, .2, (0, 0, 0), '#b8bfc8', bevel=.06, parent=e2)
    box(2.0, .5, .05, (0, .2, .05), '#c8202a', bevel=.02, parent=e2)
    cyl(.08, .4, (2.4, -1.6, .2), '#6a4a32', bevel=0)
    crowd(10, -3, 3, -2.4, -.6, seed=6, s=1.6)

def moon():
    plinth(9.4, 6.4, .45, NAVY, GOLD)
    g = box(9, 6, .1, (0, 0, .05), '#b9b8b4', bevel=.02)
    r = rng(14)
    for _ in range(12):
        x, y = r.uniform(-4, 4), r.uniform(-2.6, 2.6); s = r.uniform(.25, .6)
        tor(s, .07, (x, y, .1), '#9a9994', rot=(0, 0, 0))
    e = empty((0, .4, .1))
    for a in range(4):
        t = a * math.pi / 2 + math.pi / 4
        cyl(.04, 1.0, (math.cos(t) * .8, math.sin(t) * .8, .45), '#d8d8d8', bevel=0, rot=(math.cos(t) * .4, -math.sin(t) * .4, 0), parent=e)
        cyl(.14, .04, (math.cos(t) * 1.05, math.sin(t) * 1.05, .02), '#d8d8d8', bevel=0, parent=e)
    cyl(.75, .7, (0, 0, 1.0), GOLD, verts=8, bevel=.04, rough=.25, metal=.8, parent=e)
    box(1.1, 1.1, .8, (0, 0, 1.75), '#cfd3d8', bevel=.06, parent=e)
    box(.3, .05, .3, (0, -.56, 1.8), '#1c2433', bevel=0, parent=e)
    cyl(.18, .3, (0, 0, 2.3), '#cfd3d8', bevel=0, parent=e)
    person(1.7, -.6, '#f0f0f0', 2.0, head='#e8d27a')
    sph(.9, (-3.2, 2.4, 2.4), '#4f8fd6')
    for i in range(14):
        sph(.03, (r.uniform(-4, 4), 2.9, r.uniform(1.5, 3.2)), '#ffffff', emit=6)
    box(9, .1, 3.2, (0, 3.0, 1.65), '#0b1020', bevel=0)

def planets():
    room_box(9, 6, 3.2, '#1a2540', '#232c3e')
    sph(.7, (-3.0, 1.4, 1.5), '#f0b040', emit=1.5)
    cols = [('#b0a090', .14), ('#e0c08a', .22), ('#4f8fd6', .24), ('#c8603a', .18), ('#d8b080', .5), ('#e8d0a0', .42), ('#9fd0e0', .3), ('#4f6fd6', .3)]
    x = -1.9
    for c, rr in cols:
        cyl(.03, 1.1, (x, 1.2, .55), GOLD, bevel=0, metal=.7)
        sph(rr, (x, 1.2, 1.15 + rr), c)
        if rr == .42: tor(rr * 1.6, .04, (x, 1.2, 1.15 + rr), '#e8d8b0', rot=(1.2, 0, .3))
        x += .3 + rr * 1.5
    r = rng(5)
    for i in range(40):
        sph(.025, (r.uniform(-4.3, 4.3), 2.85, r.uniform(.5, 3.0)), '#ffffff', emit=6)
    crowd(8, -3, 3, -2.4, -.8, seed=12, s=1.6)

def city_rome():
    return scene_colosseum()

# ---------------------------------------------------------------- views
def interior_cam(name):
    return (name, dict(target=(0, .2, 1.0), dist=11, yaw=28, pitch=30, lens=40))

JOBS = {
    'colosseum': [('scene', scene_colosseum)],
    'wembley': [('scene', lambda: scene_stadium('wembley')),
                ('wembley-2', lambda: tunnel('#2f3f55', '#c8202a')),
                ('wembley-4', lambda: trophy_room('#2a3550', '#c8202a'))],
    'maracana': [('scene', lambda: scene_stadium('maracana')),
                 ('maracana-2', lambda: trophy_room('#1f3f6a', '#e2c230')),
                 ('maracana-3', lambda: tunnel('#24415f', '#e2c230'))],
    'louvre': [('louvre-1', louvre_palace), ('louvre-2', gallery), ('louvre-3', portrait), ('louvre-4', curator_desk)],
    'airspace': [('airspace-1', lambda: hall_entrance()), ('airspace-2', early_flight), ('airspace-3', moon), ('airspace-4', planets)],
}

def run(which):
    for key, build in JOBS[which]:
        reset()
        views = build()
        if key != 'scene':
            if key.endswith('-1'):
                views = [(key, dict(target=(0, 0, .8), dist=19, yaw=10, pitch=26, lens=40))]
            elif key == 'airspace-3':
                views = [(key, dict(target=(0, .4, 1.0), dist=9.5, yaw=22, pitch=18, lens=40))]
            else:
                lights(4.2); views = [interior_cam(key)]
            if key.endswith('-1') or key == 'airspace-3':
                lights(4.2)
        for name, cam in views:
            for o in [o for o in bpy.context.scene.objects if o.type == 'CAMERA']:
                bpy.data.objects.remove(o)
            camera(**cam)
            render(os.path.join(OUT, name + '.png'), W, H, SPP)
            print('rendered', name, flush=True)

if __name__ == '__main__':
    arg = [a for a in sys.argv[sys.argv.index('--') + 1:]] if '--' in sys.argv else sys.argv[1:]
    sel = arg[0].split(',') if arg else list(JOBS)
    for v in sel: run(v)
