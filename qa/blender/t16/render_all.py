"""T16 batch: python render_all.py <stage,...> [only]
Stages: wings rooms cast beam campus icons. Writes PNG into OUT (then pack.py -> webp)."""
import sys, os, json, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib, props as P, figure, rooms, buildings as B
R = math.radians
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = os.environ.get('T16_OUT', '/tmp/t16png')
s = open(os.path.join(ROOT, 'museum-cast-data.js')).read()
CAST = json.loads(s[s.index('{'):s.rstrip().rstrip(';').rindex('}') + 1])
stages = sys.argv[1].split(','); only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
def mk(d): os.makedirs(os.path.join(OUT, d), exist_ok=True); return os.path.join(OUT, d)
def stem(f): return f[:-5] if f.endswith('.html') else f

def ground(w, d):
    lib.plinth(w, d, .4, z=0); lib.box(w - .2, d - .2, .06, (0, 0, .03), '#5a9a48', bevel=.02)

def wing_scene(n):
    ground(6.0, 4.4); lib.box(1.0, 2.2, .02, (0, -1.1, .065), '#d8d0c0', bevel=.005)
    B.WINGS[n](lib.empty((0, .5, .06)))
    for x in (-2.4, 2.4): P.tree(lib.empty((x, 1.4, .06)), '#4f9a4a', 1.2)
    for x in (-1.45, 1.45): P.lamp(lib.empty((x, -1.75, .06)))

if 'wings' in stages:
    o = mk('wing')
    for n in range(10):
        if only and str(n) not in only: continue
        lib.reset(); wing_scene(n); lib.lights(); lib.camera((0, .0, 1.0), 12.6, 24, 19, 50)
        lib.render(os.path.join(o, 'wing-%d.png' % n), 1000, 700, 40); print('wing', n, flush=True)

if 'rooms' in stages:
    o = mk('room')
    for rm in CAST['rooms']:
        if only and stem(rm['f']) not in only: continue
        lib.reset(); rooms.compose(rm, figure.hsh(rm['f'])); lib.lights(); lib.camera((0, 0, .75), 9.2, 32, 24, 50)
        lib.render(os.path.join(o, stem(rm['f']) + '.png'), 720, 480, 24); print('room', rm['f'], flush=True)

def person_sheet(sp, path):
    frames = []
    for i, (pose, face, yaw, pitch) in enumerate([('idle', 0, 22, 9), ('walkA', R(50), 6, 7), ('walkB', R(50), 6, 7)]):
        lib.reset(); figure.person(sp, pose, face); lib.lights(); lib.camera((0, 0, .98), 4.3, yaw, pitch, 50)
        f = path + '.f%d.png' % i; lib.render(f, 200, 260, 18); frames.append(f)
    return frames

if 'cast' in stages:
    o = mk('cast')
    people = [dict(w, slug='wing-%d' % w['n']) for w in CAST['wings']] + [dict(r, slug=stem(r['f'])) for r in CAST['rooms']]
    for sp in people:
        if only and sp['slug'] not in only: continue
        person_sheet(sp, os.path.join(o, sp['slug'])); print('cast', sp['slug'], flush=True)

if 'beam' in stages:
    o = mk('cast')
    for i in range(2):
        lib.reset(); figure.beam(i); lib.lights(); lib.camera((0, 0, 1.0), 4.4, 22, 9, 50)
        lib.render(os.path.join(o, 'beam.f%d.png' % i), 200, 260, 24)
    lib.reset(); figure.beam(0); lib.lights(); lib.camera((0, 0, 1.0), 4.0, 15, 6, 50)
    lib.render(os.path.join(o, 'beam-portrait.png'), 480, 560, 48); print('beam', flush=True)

if 'campus' in stages:
    o = mk('hero'); lib.reset()
    lib.cyl(8.2, .5, (0, 0, -.25), '#1b2540', verts=96, bevel=.12)
    lib.tor(8.22, .06, (0, 0, -.44), lib.GOLD, rough=.35, metal=.6)
    lib.cyl(8.0, .08, (0, 0, .02), '#5a9a48', verts=96, bevel=.03)
    lib.cyl(1.6, .02, (0, -3.5, .07), '#d8d0c0', verts=48)  # quad fountain plaza
    lib.cyl(.7, .25, (0, -3.5, .2), '#e8e2d4', verts=32); lib.cyl(.6, .05, (0, -3.5, .3), '#7fb1d6', verts=32, rough=.1)
    lib.cyl(.08, .5, (0, -3.5, .5), '#e8e2d4'); lib.sph(.14, (0, -3.5, .78), lib.GOLD, metal=.6, rough=.3)
    lib.box(1.1, 2.8, .03, (0, -6.5, .075), '#d8d0c0', bevel=0)
    B.atrium(lib.empty((0, .4, .06)))
    import buildings21 as B21, campus21 as C21
    WBY = {w['n']: w for w in CAST['wings']}
    for d, col, n, x, y, rot in C21.layout(6.9, 5.9, cy=.4, a0=212, a1=-32):
        e = lib.empty((x, y, .06), (0, 0, rot)); e.scale = (.34, .34, .34); B21.WINGS21[n](e)
        fx, fy = math.sin(rot), -math.cos(rot)
        dx, dy = x + fx * .66, y + fy * .66
        lib.box(.26, 1.0, .02, (dx + fx * .5, dy + fy * .5, .07), '#d8d0c0', bevel=.005, rot=(0, 0, rot))
        if n in WBY:
            f = figure.person(WBY[n], 'idle', rot); f.location = (dx + fx * .35, dy + fy * .35, .06); f.scale = (.24, .24, .24)
    import random; r = random.Random(7)
    for k in range(26):
        a = R(r.choice([r.uniform(222, 256), r.uniform(284, 318)])); rad = r.uniform(6.4, 7.7)
        (P.tree if k % 3 else P.pine)(lib.empty((math.cos(a)*rad, math.sin(a)*rad, .06)), *(['#4f9a4a', r.uniform(.9, 1.3)] if k % 3 else ['#2f6b44']))
    for x in (-1.2, 1.2):
        for y in (-2.0, -5.0): P.lamp(lib.empty((x, y, .06)))
    bm = figure.beam(0); bm.location = (.0, -2.25, .1); bm.scale = (.38, .38, .38); bm.rotation_euler = (0, 0, R(0))
    if os.environ.get('T16_BLEND'):   # T37: save the built scene; campus_night.py lights and renders it
        import bpy; bpy.ops.wm.save_as_mainfile(filepath=os.environ['T16_BLEND']); sys.exit()
    lib.lights(key=4.6, key_rot=(48, 0, -30)); lib.camera((0, -.6, .9), 23.5, 0, 33, 50, shift_y=.02)
    t = time.time(); lib.render(os.path.join(o, 'campus.png'), 1920, 1080, 64); print('campus', round(time.time() - t), flush=True)
    lib.camera((0, -.8, 1.0), 25.0, 0, 38, 40); lib.render(os.path.join(o, 'campus-tall.png'), 900, 1100, 48); print('campus tall', flush=True)

if 'icons' in stages:
    o = mk('icon')
    IC = {0: lambda e: P.column(e, 1.3), 1: P.telescope, 2: P.hourglass, 3: P.trophy, 4: P.bulb, 5: P.globe, 6: P.podium, 7: P.bust, 8: P.openbook, 9: P.cloche_table}
    for n, fn in IC.items():
        lib.reset(); fn(lib.empty((0, 0, 0))); lib.lights()
        lib.camera((0, 0, .55 if n not in (8,) else .2), 4.0 if n not in (6, 8, 9, 7) else (2.4 if n != 7 else 4.4), 25, 20 if n not in (8,) else 45, 50)
        lib.render(os.path.join(o, 'wing-%d.png' % n), 256, 256, 32); print('icon', n, flush=True)
