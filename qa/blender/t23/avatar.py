"""T23: the Explorer avatar (and every visitor, helper and curator drawn by LLLX.drawAvatar) as Blender clay layers.
Same clay kit as the T16/T21 masters (qa/blender/t16/lib.py + figure.py hair), rendered three-quarter facing right.
Every avatar choice keeps working: geometry that changes (outfit, hair style, hat, badge) is its own layer, and colours
that change (skin, outfit colour, hair colour) are rendered white and tinted in the browser from an ID pass:
  red = skin (body layer) or hair (hair layer), green = outfit main colour, blue = outfit dark colour, black = fixed.
Layers after the body are rendered with the body as a holdout, so they stack in the browser with correct occlusion.
usage: python avatar.py OUTDIR            (writes <layer>.<frame>.<pass>.png; pack-avatar.py makes the sheets)"""
import sys, os, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 't16'))
import bpy, lib, figure
from lib import box, cyl, sph, tor, empty
R = math.radians
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
MODE = 'shade'; HOLD = False; MADE = []
ID = {'SKIN': '#ff0000', 'HAIR': '#ff0000', 'MAIN': '#00ff00', 'DARK': '#0000ff'}
def C(tok):
    if MODE == 'id': return ID.get(tok, '#000000')
    return '#f6f6f6' if tok in ID else tok
def track(fn):
    def w(*a, **k):
        if 'color' in k: k['color'] = C(k['color'])
        else:
            a = list(a)
            for i, v in enumerate(a):
                if isinstance(v, str) and (v.startswith('#') or v in ID): a[i] = C(v); break
        if MODE == 'id': k['emit'] = 1.0
        o = fn(*a, **k); MADE.append(o); return o
    return w
B, Y, S, T = track(box), track(cyl), track(sph), track(tor)
SHOE, PANTS, INK, WHITE = '#10151f', '#2c3a58', '#1d1a22', '#f2f5fb'

def body(outfit, pose):
    """Feet at z=0, head centre z=1.45 (the figure.person proportions), facing -Y before the root turns it."""
    root = empty((0, 0, 0), (0, 0, R(40)))
    sw = {'idle': 0, 'walkA': 24, 'walkB': -24}[pose]; bob = .03 if pose != 'idle' else 0
    for s, a in ((-1, sw), (1, -sw)):
        leg = empty((s * .13, 0, .55 + bob), (R(a), 0, 0), root)
        Y(.1, .46, (0, 0, -.25), PANTS, parent=leg); B(.17, .27, .11, (0, -.05, -.5), SHOE, bevel=.05, parent=leg)
    if outfit == 'labcoat':
        Y(.36, .78, (0, 0, .8 + bob), WHITE, r2=.28, verts=32, parent=root, bevel=.05)
        B(.2, .02, .36, (0, -.3, .98 + bob), 'MAIN', bevel=.01, parent=root)
        for x in (-.18, .18): B(.1, .02, .08, (x, -.33, .72 + bob), '#c9d0dc', bevel=.01, parent=root)
    elif outfit == 'tee':
        Y(.32, .58, (0, 0, .88 + bob), 'MAIN', r2=.29, verts=32, parent=root, bevel=.05)
        T(.12, .03, (0, -.05, 1.16 + bob), 'DARK', rot=(R(8), 0, 0), parent=root)
    elif outfit == 'hoodie':
        Y(.35, .62, (0, 0, .86 + bob), 'MAIN', r2=.29, verts=32, parent=root, bevel=.06)
        S(.24, (0, .2, 1.16 + bob), 'DARK', scale=(1.1, .7, .55), parent=root)
        B(.36, .04, .16, (0, -.31, .74 + bob), 'DARK', bevel=.03, parent=root)
        for x in (-.06, .06): Y(.012, .2, (x, -.33, 1.02 + bob), WHITE, parent=root)
    else:  # field jacket
        Y(.34, .62, (0, 0, .86 + bob), 'MAIN', r2=.27, verts=32, parent=root, bevel=.05)
        Y(.345, .07, (0, 0, .62 + bob), 'DARK', verts=32, parent=root)
        B(.04, .02, .42, (0, -.31, .88 + bob), 'DARK', bevel=.005, parent=root)
        for x in (-.16, .16): B(.12, .03, .09, (x, -.31, .96 + bob), 'DARK', bevel=.02, parent=root)
    for s, a in ((-1, -sw * .8), (1, sw * .8)):
        arm = empty((s * .37, 0, 1.08 + bob), (R(a), 0, R(s * 10)), root)
        if outfit == 'tee':
            Y(.095, .16, (0, 0, -.07), 'MAIN', parent=arm); Y(.075, .28, (0, 0, -.27), 'SKIN', parent=arm)
        else: Y(.085, .42, (0, 0, -.2), WHITE if outfit == 'labcoat' else 'MAIN', parent=arm)
        S(.09, (0, 0, -.44), 'SKIN', parent=arm)
    Y(.09, .1, (0, 0, 1.2 + bob), 'SKIN', parent=root)
    hd = empty((0, 0, bob), parent=root)
    S(.34, (0, 0, 1.45), 'SKIN', scale=(1, .95, .98), parent=hd)
    for x in (-.12, .12):
        S(.045, (x, -.31, 1.44), INK, scale=(1, .5, 1.2), parent=hd); S(.014, (x + .015, -.335, 1.47), '#ffffff', parent=hd)
        S(.05, (x * 1.35, -.27, 1.36), '#e88a8a', scale=(1, .4, .6), parent=hd)
    B(.08, .02, .02, (0, -.33, 1.33), '#7a3a3a', bevel=.008, parent=hd)
    return root, hd, bob

def hair(hd, style):
    """figure.hair with the colour left to the browser (white, red in the ID pass)."""
    c = 'HAIR'; p = hd
    S(.35, (0, .08, 1.53), c, scale=(1.04, .98, .88), parent=p)
    S(.2, (-.06, -.2, 1.68), c, scale=(1.5, .7, .45), rot=(R(-20), 0, R(-8)), parent=p)
    if style == 'long': B(.62, .2, .55, (0, .16, 1.28), c, bevel=.09, parent=p)
    if style == 'bun': S(.15, (0, .2, 1.78), c, parent=p)
    if style == 'curly':
        for i in range(10): a = R(i * 36); S(.11, (math.cos(a) * .3, math.sin(a) * .3 + .03, 1.6), c, parent=p)

def hat(hd, kind):
    z = 1.62; p = hd
    if kind == 'cap':
        S(.36, (0, 0, z), 'MAIN', scale=(1, 1, .62), parent=p); B(.38, .32, .045, (0, -.34, z - .06), 'DARK', bevel=.02, parent=p)
        S(.04, (0, 0, z + .22), 'DARK', parent=p)
    elif kind == 'explorer':
        Y(.58, .05, (0, 0, z - .05), '#c8b27a', parent=p); S(.34, (0, 0, z + .02), '#d8c28a', scale=(1, 1, .72), parent=p)
        Y(.35, .06, (0, 0, z), '#7a5a2a', parent=p)
    elif kind == 'beanie':
        S(.37, (0, 0, z - .02), 'MAIN', scale=(1, 1, .78), parent=p); Y(.37, .1, (0, 0, z - .1), 'DARK', parent=p)
        S(.08, (0, 0, z + .28), '#ffffff', parent=p)
    elif kind == 'beret':
        S(.37, (.06, 0, z + .04), 'DARK', scale=(1.06, 1.06, .34), rot=(0, R(-12), 0), parent=p); S(.04, (.06, 0, z + .17), 'MAIN', parent=p)

def badge(root, hd, kind, bob):
    if kind == 'compass':
        Y(.08, .03, (.15, -.31, .98 + bob), '#d4af37', rot=(R(90), 0, 0), metal=.6, rough=.3, parent=root)
        B(.012, .01, .1, (.15, -.33, .98 + bob), '#0b1021', bevel=.002, parent=root)
    elif kind == 'star':
        for i in range(5):
            a = R(90 + i * 72); B(.05, .02, .12, (.15 + math.cos(a) * .04, -.32, .98 + bob + math.sin(a) * .04), '#d4af37', rot=(0, R(-(i * 72)), 0), bevel=.01, metal=.5, rough=.3, parent=root)
        S(.045, (.15, -.33, .98 + bob), '#e8c75a', scale=(1, .4, 1), parent=root)
    elif kind == 'goggles':
        T(.35, .03, (0, 0, 1.58), '#2a2030', parent=hd)
        for x in (-.13, .13): T(.08, .03, (x, -.32, 1.58), '#10151f', rot=(R(80), 0, 0), parent=hd); S(.07, (x, -.32, 1.58), '#45e8d6', parent=hd)
    elif kind == 'scarf':
        T(.2, .07, (0, 0, 1.17 + bob), '#ff4fa0', parent=root); B(.1, .05, .3, (.08, -.2, 1.0 + bob), '#d93a86', bevel=.03, parent=root)
    elif kind == 'backpack':
        B(.42, .24, .5, (0, .32, .92 + bob), 'DARK', bevel=.08, parent=root); B(.3, .06, .18, (0, .45, .82 + bob), 'MAIN', bevel=.03, parent=root)
        for x in (-.15, .15): B(.05, .3, .04, (x, .05, 1.14 + bob), 'DARK', bevel=.015, parent=root)

LAYERS = [('body-' + o, o, None) for o in ('jacket', 'tee', 'labcoat', 'hoodie')] + \
         [('hair-' + h, None, ('hair', h)) for h in ('short', 'long', 'bun', 'curly')] + \
         [('hat-' + h, None, ('hat', h)) for h in ('cap', 'explorer', 'beanie', 'beret')] + \
         [('badge-' + b, None, ('badge', b)) for b in ('compass', 'star', 'goggles', 'scarf', 'backpack')]
POSES = ['idle', 'walkA', 'walkB']
only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
for name, outfit, extra in LAYERS:
    if only and name not in only: continue
    for fi, pose in enumerate(POSES):
        for mode in ('shade', 'id'):
            path = os.path.join(OUT, '%s.%d.%s.png' % (name, fi, mode))
            if os.path.exists(path): continue
            MODE = mode; MADE.clear(); sc = lib.reset()
            root, hd, bob = body(outfit or 'jacket', pose)
            if extra:  # the body (jacket: same silhouette as every outfit above the waist) only hides what is behind it
                for o in MADE: o.is_holdout = True
                MADE.clear(); k, v = extra
                if k == 'hair': hair(hd, v)
                elif k == 'hat': hat(hd, v)
                else: badge(root, hd, v, bob)
            if mode == 'shade': lib.lights(key=4.2)
            else:
                sc.view_settings.view_transform = 'Standard'; sc.cycles.use_denoising = False
                sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0
            lib.camera((0, 0, .98), 4.3, 8, 9, 50)
            lib.render(path, 400, 520, 18 if mode == "shade" else 6)
    print('layer', name, flush=True)
