"""Clay museum masters: chibi people built from a cast record, plus Beam."""
import math
from lib import box, cyl, sph, tor, empty, GOLD
import props
R = math.radians
SKINS = ['#fbd9bd', '#f1c19b', '#d99b6c', '#b97a50', '#8d5a3a', '#5e3a24']
HAIRC = ['#2a1b12', '#5b3a22', '#a8672d', '#e0b85c', '#d9d9e0']
def hsh(s):
    h = 0
    for ch in s: h = (h * 31 + ord(ch)) & 0xffffffff
    return h
def shade(c, f):
    c = c.lstrip('#'); v = [int(c[i:i+2], 16) for i in (0, 2, 4)]
    v = [max(0, min(255, int(x * f) if f < 1 else int(x + (255 - x) * (f - 1)))) for x in v]
    return '#%02x%02x%02x' % tuple(v)

def hat(p, kind, coat, trim):
    z = 1.62
    if kind == 'cap' or kind == 'cap-astro':
        c = coat if kind == 'cap' else '#16224a'
        sph(.35, (0, 0, z), c, scale=(1, 1, .6), parent=p); box(.36, .3, .04, (0, -.33, z - .06), c, bevel=.02, parent=p)
        if kind == 'cap-astro': sph(.06, (0, -.3, z + .12), GOLD, emit=1.5, parent=p)
    elif kind in ('safari', 'pith'):
        cyl(.55, .05, (0, 0, z - .05), '#c8b27a', parent=p); sph(.33, (0, 0, z + .02), '#d8c28a', scale=(1, 1, .7), parent=p); cyl(.34, .05, (0, 0, z), '#7a5a2a', parent=p)
    elif kind == 'beret':
        sph(.36, (.06, 0, z + .04), '#1d1d26', scale=(1.05, 1.05, .35), rot=(0, R(-12), 0), parent=p); sph(.04, (.06, 0, z + .17), '#1d1d26', parent=p)
    elif kind == 'tophat':
        cyl(.48, .04, (0, 0, z - .02), '#1a1a20', parent=p); cyl(.28, .5, (0, 0, z + .24), '#1a1a20', parent=p); cyl(.285, .08, (0, 0, z + .05), trim, parent=p)
    elif kind == 'hardhat':
        sph(.37, (0, 0, z - .02), '#f6c544', scale=(1, 1, .7), parent=p); cyl(.45, .04, (0, 0, z - .08), '#f6c544', parent=p)
    elif kind == 'mortar':
        sph(.34, (0, 0, z - .02), '#1a1a20', scale=(1, 1, .55), parent=p); box(.75, .75, .05, (0, 0, z + .14), '#1a1a20', bevel=.01, rot=(0, 0, R(45)), parent=p); cyl(.015, .35, (.25, -.1, z), GOLD, parent=p)
    elif kind == 'toque':
        cyl(.3, .12, (0, 0, z), '#f8f8f6', parent=p); sph(.36, (0, 0, z + .3), '#f8f8f6', scale=(1, 1, .75), parent=p)
    elif kind == 'laurel':
        for i in range(9): a = R(200 + i*16); sph(.07, (math.cos(a)*.34, math.sin(a)*.34, z - .1), '#6f9a3a', scale=(1, .6, .5), parent=p); sph(.07, (-math.cos(a)*.34, math.sin(a)*.34, z - .1), '#6f9a3a', scale=(1, .6, .5), parent=p)
    elif kind == 'visor':
        tor(.34, .04, (0, 0, z - .06), coat, parent=p); box(.4, .3, .03, (0, -.36, z - .08), coat, bevel=.01, parent=p)
    elif kind == 'pilot':
        sph(.36, (0, 0, z - .02), '#6b4a2b', scale=(1, 1, .7), parent=p)
        for x in (-.13, .13): tor(.08, .025, (x, -.25, z + .08), BRASS_, (R(80), 0, 0), parent=p); sph(.07, (x, -.26, z + .08), '#7fb1d6', parent=p)
    elif kind == 'goggles':
        tor(.35, .03, (0, 0, z - .14), '#2a2030', parent=p)
        for x in (-.13, .13): tor(.08, .03, (x, -.32, z - .14), '#888', (R(80), 0, 0), parent=p); sph(.07, (x, -.32, z - .14), '#7fe0d6', emit=.4, parent=p)
    elif kind == 'glasses':
        for x in (-.13, .13): tor(.075, .015, (x, -.33, 1.45), '#2a2030', (R(90), 0, 0), parent=p)
        cyl(.012, .1, (0, -.33, 1.45), '#2a2030', rot=(0, R(90), 0), parent=p)
    elif kind == 'headset':
        tor(.36, .025, (0, 0, 1.5), '#2a2030', (0, R(90), 0), parent=p); [sph(.09, (x, 0, 1.43), '#2a2030', parent=p) for x in (-.36, .36)]
        cyl(.012, .3, (.3, -.2, 1.3), '#2a2030', rot=(R(70), 0, R(-30)), parent=p); sph(.035, (.22, -.33, 1.25), '#2a2030', parent=p)
BRASS_ = '#c89b4a'

def hair(p, style, c):
    if style == 'none': return
    sph(.35, (0, .08, 1.53), c, scale=(1.04, .98, .88), parent=p)
    sph(.2, (-.06, -.2, 1.68), c, scale=(1.5, .7, .45), rot=(R(-20), 0, R(-8)), parent=p)
    if style == 'long': box(.62, .2, .55, (0, .16, 1.28), c, bevel=.09, parent=p)
    if style == 'bun': sph(.15, (0, .2, 1.78), c, parent=p)
    if style == 'curly':
        for i in range(10): a = R(i*36); sph(.11, (math.cos(a)*.3, math.sin(a)*.3 + .03, 1.6), c, parent=p)

def person(sp, pose='idle', facing=0.0):
    """sp: cast record with name/coat/trim/hat/prop. pose idle|walkA|walkB (T16), blink|wave (T21)."""
    h = hsh(sp.get('name') or sp.get('f') or 'x')
    skin = SKINS[h % 6]; hc = HAIRC[(h >> 8) % 5]
    style = ['short', 'long', 'bun', 'curly', 'short', 'long'][(h >> 4) % 6]
    coat = sp.get('coat') or '#1f3a5f'; trim = sp.get('trim') or GOLD
    white = coat.lower() in ('#f4f2eb', '#eef2f7')
    pants = '#2a2f3a' if not white else '#3a4050'
    root = empty((0, 0, 0), (0, 0, facing))
    sw = {'idle': 0, 'walkA': 24, 'walkB': -24, 'blink': 0, 'wave': 0}[pose]
    bob = .03 if pose != 'idle' else 0
    # legs
    for s, a in ((-1, sw), (1, -sw)):
        leg = empty((s*.13, 0, .55 + bob), (R(a), 0, 0), root)
        cyl(.1, .46, (0, 0, -.25), pants, parent=leg); box(.17, .27, .11, (0, -.05, -.5), '#1d1d24', bevel=.05, parent=leg)
    # torso (coat) - slightly tapered, trim stripe and buttons
    cyl(.34, .62, (0, 0, .86 + bob), coat, r2=.27, verts=32, parent=root, bevel=.05)
    cyl(.345, .07, (0, 0, .6 + bob), trim, verts=32, parent=root)
    box(.04, .02, .4, (0, -.31, .88 + bob), trim, bevel=.005, parent=root)
    for z in (.8, .95): sph(.03, (0, -.31, z + bob), trim, parent=root)
    if white: box(.3, .02, .18, (0, -.29, 1.0 + bob), '#3a6ea5', bevel=.01, parent=root)  # shirt/tie for lab coat
    # arms
    for s, a in ((-1, -sw*.8), (1, sw*.8)):
        arm = empty((s*.37, 0, 1.08 + bob), (R(a), 0, R(s*10)), root)
        if pose == 'wave' and s == -1: arm.rotation_euler = (R(-8), R(148), 0)  # T21: the free hand waves
        cyl(.085, .42, (0, 0, -.2), coat, parent=arm); sph(.09, (0, 0, -.44), skin, parent=arm)
        if s == 1 and sp.get('prop') in props.HAND:
            e = empty((0, -.08, -.5), (0, 0, R(0)), arm); e.scale = (.38, .38, .38)
            try: props.HAND[sp['prop']](e)
            except Exception as ex: print('prop fail', sp.get('prop'), ex)
    # head
    cyl(.09, .1, (0, 0, 1.2 + bob), skin, parent=root)
    hd = empty((0, 0, bob), parent=root)
    sph(.34, (0, 0, 1.45), skin, scale=(1, .95, .98), parent=hd)
    for x in (-.12, .12):
        if pose == 'blink': box(.1, .02, .016, (x, -.315, 1.44), '#1d1a22', bevel=.006, parent=hd)  # T21: eyes closed
        else: sph(.045, (x, -.31, 1.44), '#1d1a22', scale=(1, .5, 1.2), parent=hd); sph(.014, (x + .015, -.335, 1.47), '#ffffff', emit=1, parent=hd)
        sph(.05, (x*1.35, -.27, 1.36), '#e88a8a', scale=(1, .4, .6), parent=hd)
    box(.08, .02, .02, (0, -.33, 1.33), '#7a3a3a', bevel=.008, parent=hd)
    hat_kind = sp.get('hat') or 'none'
    if hat_kind not in ('cap', 'cap-astro', 'safari', 'pith', 'tophat', 'hardhat', 'mortar', 'toque', 'beret'):
        hair(hd, style, hc)
    else:
        hair(hd, 'long' if style == 'long' else 'short', hc)
    hat(hd, hat_kind, coat, trim)
    return root

def beam(pose=0):
    root = empty((0, 0, .1 + .06*pose))
    cyl(.32, .05, (0, 0, -.05), '#45e8d6', emit=2.0, parent=root)
    sph(.42, (0, 0, .55), '#1f3a5f', scale=(1, .9, 1.1), parent=root)
    cyl(.43, .08, (0, 0, .55), GOLD, metal=.6, rough=.3, parent=root)
    box(.86, .72, .62, (0, 0, 1.25), '#2a4a7a', bevel=.2, parent=root)
    box(.66, .1, .34, (0, -.33, 1.25), '#0d1426', bevel=.08, parent=root)
    for x in (-.15, .15): box(.14, .05, .07, (x, -.38, 1.27), '#ff4f6a', bevel=.02, emit=4, parent=root)
    box(.2, .05, .035, (0, -.38, 1.16), '#45e8d6', bevel=.012, emit=2.5, parent=root)
    cyl(.025, .35, (.1, 0, 1.7), '#45e8d6', parent=root); sph(.08, (.1, 0, 1.9), '#ff6fb0', emit=3, parent=root)
    for s in (-1, 1):
        arm = empty((s*.48, 0, .7), (0, R(s*(18 + 12*pose)), 0), root)
        cyl(.08, .4, (0, 0, -.15), '#2a4a7a', parent=arm); sph(.11, (0, 0, -.38), '#45e8d6', parent=arm)
    for x in (-.45, .45): cyl(.09, .08, (x, 0, 1.25), GOLD, rot=(0, R(90), 0), parent=root)
    return root
