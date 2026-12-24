"""T21 walkable night campus for city-walk.html and city-isometric.html.
The same nine-wing horseshoe as the Grand Atrium hero (T16), at ground level: lawns, stone walks, the fountain,
the Study Room cottage (west), the Departures gate (east), signposts, golden streetlamps and distant hills.
The sky is left transparent: the page paints a live twilight dome behind it.
Writes campus.png, atrium.png (the Atrium hall alone, for depth sorting) and campus.json (camera projection,
door, lamp, sign and obstacle positions in world and pixel space).
Run: bpyenv/bin/python campus.py OUTDIR [W H SAMPLES] [walk|map]"""
import sys, os, math, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 't16'))
import bpy
from mathutils import Vector
import lib, props as P, buildings as B, buildings21 as B21, campus21 as C21
R = math.radians
OUT = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 2400; H = int(sys.argv[3]) if len(sys.argv) > 3 else 1400
SAMP = int(sys.argv[4]) if len(sys.argv) > 4 else 40; VIEW = sys.argv[5] if len(sys.argv) > 5 else 'walk'
os.makedirs(OUT, exist_ok=True)
sc = lib.reset()
w = sc.world.node_tree.nodes['Background']; w.inputs[0].default_value = lib.hx('#1a2748'); w.inputs[1].default_value = .55
STONE = '#cfc6b4'
objs_before = set()
# ground
lib.cyl(30, .2, (0, 0, -.1), '#1f3b2c', verts=128, bevel=0)
lib.cyl(12.2, .06, (0, .6, .0), '#3f7a44', verts=160, bevel=.02)
lib.cyl(1.7, .03, (0, -3.5, .056), STONE, verts=64, bevel=.01)                     # fountain plaza
lib.cyl(.75, .28, (0, -3.5, .2), '#e8e2d4', verts=40); lib.cyl(.64, .05, (0, -3.5, .33), '#6fa6d0', verts=40, rough=.08)
lib.cyl(.08, .55, (0, -3.5, .55), '#e8e2d4'); lib.sph(.15, (0, -3.5, .86), lib.GOLD, metal=.6, rough=.3)
lib.box(1.2, 5.2, .03, (0, -7.7, .04), STONE, bevel=0)                               # south avenue
lib.box(11.6, 1.0, .03, (0, -5.6, .048), STONE, bevel=0)                              # cross walk
# the nine wings, as on the Atrium hero
DOORS = {}; OBST = []
_pre = set(o.name for o in bpy.data.objects)
B.atrium(lib.empty((0, .4, .06)))
atrium_names = set(o.name for o in bpy.data.objects) - _pre
SC = .42; DIST = {}; LAY = C21.layout(8.3, 7.0, a0=215, a1=-35)
for d, col, n, x, y, rot in LAY:
    e = lib.empty((x, y, .06), (0, 0, rot)); e.scale = (SC, SC, SC); B21.WINGS21[n](e)
    fx, fy = math.sin(rot), -math.cos(rot)                       # building front faces local -Y
    dx, dy = x + fx * .82, y + fy * .82
    DOORS[n] = (dx, dy); OBST.append((x, y, .77))
    px, py = dx + fx * 1.1, dy + fy * 1.1
    lib.box(.3, math.hypot(dx - px, dy - py), .02, ((dx + px)/2, (dy + py)/2, .07), STONE, bevel=.005, rot=(0, 0, math.atan2(dy - py, dx - px) + R(90)))
for d, (cx, cy) in C21.district_centres(LAY).items():   # a district banner on the quad side of each cluster
    col = [c for dd, c, w in C21.DISTRICTS if dd == d][0]
    L = math.hypot(cx, cy - .6) or 1; bx, by = cx - cx / L * 2.4, cy - (cy - .6) / L * 2.4
    p = lib.empty((bx, by, .06), (0, 0, math.atan2(-(by - .6), -bx) + R(90)))
    lib.cyl(.035, 1.5, (-.32, 0, .75), '#1d2230', parent=p); lib.cyl(.035, 1.5, (.32, 0, .75), '#1d2230', parent=p)
    lib.box(.72, .04, .1, (0, 0, 1.5), lib.GOLD, metal=.5, rough=.35, parent=p); lib.box(.64, .03, .62, (0, -.01, 1.14), col, bevel=.01, parent=p)
    for k in range(d): lib.sph(.04, (-.06 * (d - 1) + .12 * k, -.04, 1.3), lib.GOLD, metal=.6, rough=.3, parent=p)
    DIST[d] = (bx, by); OBST.append((bx, by, .4))
OBST.append(('box', -1.75, -.75, 1.75, 1.55))                    # the Atrium hall
OBST.append((0, -3.5, .95))                                       # fountain
# Study Room cottage (west) and the Departures gate (east)
def cottage(p):
    lib.box(1.6, 1.3, 1.0, (0, 0, .5), '#e9dcc0', bevel=.06, parent=p)
    lib.prism(1.8, 1.5, .8, (0, 0, 1.0), '#8a3d2a', parent=p)
    B.door(p, 0, -.66, .45, .7, '#4a2c1a'); B.windows(p, (-.5, .5), .55, -.66, h=.32, w=.28)
    lib.cyl(.12, .5, (.45, .3, 1.55), '#8a7a6a', parent=p)
def gate(p):
    for s in (-1, 1): lib.box(.32, .32, 1.9, (s*.9, 0, .95), '#e8e2d4', bevel=.05, parent=p); lib.sph(.14, (s*.9, 0, 2.0), lib.GOLD, metal=.6, rough=.3, parent=p)
    lib.box(2.2, .3, .34, (0, 0, 1.75), '#1b2540', bevel=.05, parent=p); lib.box(2.24, .32, .06, (0, 0, 1.56), lib.GOLD, metal=.5, rough=.35, parent=p)
    P.plane(lib.empty((0, .4, 2.05), (0, 0, R(20)), p))
COT, GATE = (-5.0, -6.4), (5.0, -6.4)
cottage(lib.empty((COT[0], COT[1], .06), (0, 0, R(-20)))); OBST.append((COT[0], COT[1], 1.05))
gate(lib.empty((GATE[0], GATE[1], .06), (0, 0, R(20)))); OBST.append((GATE[0] - .85, GATE[1] - .3, .25)); OBST.append((GATE[0] + .85, GATE[1] + .3, .25))
# signposts round the plaza (the page labels them)
SIGNS = [('birthday', -2.6, -2.4), ('languages', 2.6, -2.4), ('myth', -3.2, -4.0), ('musicals', 3.2, -4.0), ('aviation', -2.7, -7.1),
         ('companies', 2.7, -7.1), ('military', -1.5, -7.9), ('efl', 1.5, -7.9), ('scores', -4.6, -3.0), ('board', 4.6, -3.0)]
def signpost(p):
    lib.cyl(.05, 1.0, (0, 0, .5), '#5e4330', parent=p); lib.box(.62, .06, .3, (0, -.03, .95), '#1b2540', bevel=.03, parent=p)
    lib.box(.66, .05, .34, (0, .0, .95), lib.GOLD, bevel=.02, metal=.5, rough=.35, parent=p)
for k, x, y in SIGNS: signpost(lib.empty((x, y, .06))); OBST.append((x, y, .22))
# benches
def bench(p):
    lib.box(.9, .3, .06, (0, 0, .32), '#7a5236', bevel=.02, parent=p); lib.box(.9, .05, .3, (0, .15, .5), '#7a5236', bevel=.02, parent=p)
    for s in (-1, 1): lib.box(.06, .3, .3, (s*.38, 0, .15), '#2a2f3a', parent=p)
for x, y, r in ((-1.9, -3.5, 90), (1.9, -3.5, -90)): bench(lib.empty((x, y, .06), (0, 0, R(r)))); OBST.append((x, y, .5))
# golden streetlamps
LAMPS = [(-1.0, -1.6), (1.0, -1.6), (-1.0, -5.9), (1.0, -5.9), (-1.0, -9.0), (1.0, -9.0), (-3.6, -1.0), (3.6, -1.0), (-4.2, 1.8), (4.2, 1.8),
         (-2.2, 3.4), (2.2, 3.4), (-3.9, -4.4), (3.9, -4.4)]
for x, y in LAMPS:
    p = lib.empty((x, y, .06)); lib.cyl(.04, 1.0, (0, 0, .5), '#1d2230', parent=p); lib.cyl(.09, .06, (0, 0, 1.0), lib.GOLD, metal=.6, rough=.3, parent=p)
    lib.sph(.1, (0, 0, 1.1), '#ffd58a', emit=5, parent=p)
    ld = bpy.data.lights.new('lamp', 'POINT'); ld.energy = 28; ld.color = lib.hx('#ffc670')[:3]; ld.shadow_soft_size = .2
    o = bpy.data.objects.new('lamp', ld); sc.collection.objects.link(o); o.location = (x, y, 1.12); OBST.append((x, y, .14))
# trees and hills for horizon depth
import random; r = random.Random(11)
for k in range(80):
    a = r.uniform(R(-200), R(20)); rad = r.uniform(10.2, 13.2); x, y = math.cos(a)*rad, math.sin(a)*rad*.95 + .6
    if y < -6.5 and abs(x) < 7.5: continue
    (P.tree if k % 3 else P.pine)(lib.empty((x, y, .06)), *(['#3f8a46', r.uniform(1.0, 1.5)] if k % 3 else ['#2a5e40']))
for k in range(26):
    a = R(10 + k * 6.4); rad = r.uniform(17, 24)
    lib.sph(r.uniform(3.5, 6.5), (math.cos(a)*rad, math.sin(a)*rad, -1.2), ['#1d3a3a', '#203f37', '#18303a'][k % 3], scale=(1.6, 1.0, r.uniform(.45, .7)))
# night light: cool moon, warm lamps
def sun(name, e, c, rot, ang):
    ld = bpy.data.lights.new(name, 'SUN'); ld.energy = e; ld.color = lib.hx(c)[:3]; ld.angle = R(ang)
    o = bpy.data.objects.new(name, ld); sc.collection.objects.link(o); o.rotation_euler = tuple(R(v) for v in rot)
sun('moon', 1.1, '#a9c1ff', (50, 0, 30), 6); sun('dusk', .5, '#ffb877', (75, 0, -150), 30)
if VIEW == 'map': cam = lib.camera((0, -.6, 0), 41, 0, 52, 35)
else: cam = lib.camera((0, -.9, .3), 21.5, 0, 31, 32, shift_y=.06)
sc.render.resolution_x = W; sc.render.resolution_y = H; sc.render.resolution_percentage = 100
bpy.context.view_layer.update()
# camera projection, world -> pixel (y down)
from bpy_extras.object_utils import world_to_camera_view
def px(x, y, z=0.0):
    v = world_to_camera_view(sc, cam, Vector((x, y, z))); return [round(v.x * W, 1), round((1 - v.y) * H, 1)]
M = cam.matrix_world.inverted(); cd = cam.data
f = cd.lens / cd.sensor_width * max(W, H)
cx, cy = W / 2 - cd.shift_x * max(W, H), H / 2 + cd.shift_y * max(W, H)
P34 = [[f*M[0][j] + cx*(-M[2][j]) for j in range(4)], [-f*M[1][j] + cy*(-M[2][j]) for j in range(4)], [-M[2][j] for j in range(4)]]
def proj(x, y, z=0.0):
    u = [sum(P34[i][j] * (x, y, z, 1)[j] for j in range(4)) for i in range(3)]; return [u[0]/u[2], u[1]/u[2]]
for t in ((0, 0, 0), (4, -6, 0), (-5, 3, 1.5)): print('check', px(*t), [round(v, 1) for v in proj(*t)])
J = {'view': VIEW, 'w': W, 'h': H, 'P': P34, 'doors': {n: list(d) for n, d in DOORS.items()}, 'cottage': COT, 'gate': GATE,
     'signs': {k: [x, y] for k, x, y in SIGNS}, 'lamps': [[x, y, 1.16] for x, y in LAMPS], 'obst': OBST, 'fountain': [0, -3.5], 'districts': {d: list(v) for d, v in DIST.items()},
     'walk': {'cx': 0, 'cy': .6, 'rx': 7.75, 'ry': 6.45, 'avenue': [-6.2, -8.3, 6.2, -4.4]}, 'atriumSplitY': .4}
json.dump(J, open(os.path.join(OUT, 'campus-%s.json' % VIEW), 'w'))
lib.render(os.path.join(OUT, 'campus-%s.png' % VIEW), W, H, SAMP)
if VIEW == 'walk':   # the Atrium hall alone, so the explorer can pass behind it
    keep = atrium_names
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.name not in keep: o.is_holdout = True
    lib.render(os.path.join(OUT, 'atrium-%s.png' % VIEW), W, H, SAMP)
print('done')
