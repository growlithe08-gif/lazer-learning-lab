"""R2: Blender model kits for the walkable rooms. Run: <venv-with-bpy>/bin/python qa/blender/build_rooms_r2.py [airport] [michelin]
Writes assets/3d/airport.glb and assets/3d/michelin.glb. Same conventions as build_assets.py: base at z = 0, front faces -y
(which is +z, toward the camera, in the browser), one unit = 40 px of the 2D rooms, an explorer is about 1.25 units tall.
A material name is a role, or role__rrggbb to fix its colour (lll3d.js reads the suffix)."""
import bpy, bmesh, math, os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_assets as B
from build_assets import box, cyl, sph, cone, torus, group, active
from mathutils import Vector
pi = math.pi

_mat = B.mat
def mat(role):
    if '__' in role:
        r, hx = role.split('__'); B.PAL[role] = tuple(int(hx[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return _mat(role)
B.mat = mat

def mesh(name, role, verts, faces, smooth=True, bevel=0, sub=0):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    return B.finish(o, role, smooth=smooth, bevel=bevel, sub=sub)

def lathe(name, role, prof, seg=28, loc=(0, 0, 0), axis='z', wob=None):
    """Revolves (radius, height) pairs. axis 'y' lays the shape along y. wob(angle, i) scales the radius (draped cloth)."""
    v, f = [], []
    for i, (r, h) in enumerate(prof):
        for k in range(seg):
            a = 2 * pi * k / seg; q = r * (wob(a, i) if wob else 1); x, y = q * math.cos(a), q * math.sin(a)
            v.append((x + loc[0], y + loc[1], h + loc[2]) if axis == 'z' else (x + loc[0], h + loc[1], y + loc[2]))
    for i in range(len(prof) - 1):
        for k in range(seg):
            f.append((i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k))
    if prof[0][0] > 1e-4: f.append(tuple(range(seg)))
    if prof[-1][0] > 1e-4: f.append(tuple((len(prof) - 1) * seg + k for k in range(seg)))
    return mesh(name, role, v, f)

def slab(name, role, pts, z0, z1, bevel=0.02, plane='xy'):
    """Extrudes an outline. plane 'xy' extrudes along z; 'xz' along y; 'yz' along x."""
    m = {'xy': lambda a, b, c: (a, b, c), 'xz': lambda a, b, c: (a, c, b), 'yz': lambda a, b, c: (c, a, b)}[plane]
    n = len(pts); v = [m(a, b, z0) for a, b in pts] + [m(a, b, z1) for a, b in pts]
    f = [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    return mesh(name, role, v, f, bevel=bevel)

def tube(name, role, pts, r, res=6):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res // 3; cu.resolution_u = 6
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1); sp.use_endpoint_u = True; sp.order_u = 3
    for i, p in enumerate(pts): sp.points[i].co = (*p, 1)
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH'); return B.finish(active(), role)

# ------------------------------------------------------------------------------------------------ airport
def airliner():
    p = []; W = 'body__f4f6fb'
    prof = [(0.0, -4.3), (0.2, -4.22), (0.42, -4.02), (0.62, -3.7), (0.76, -3.2), (0.8, -2.6), (0.8, 1.6), (0.76, 2.3), (0.62, 3.1), (0.4, 3.9), (0.2, 4.45), (0.06, 4.7)]
    v, f, S = [], [], 28
    for r, y in prof:   # tail sweeps up as it narrows
        up = max(0, y - 1.4) ** 1.5 * 0.075; dn = max(0, -3.4 - y) * 0.16
        for k in range(S): a = 2 * pi * k / S; v.append((r * math.cos(a), y, 1.75 + r * math.sin(a) + up - dn))
    for i in range(len(prof) - 1):
        for k in range(S): f.append((i * S + k, i * S + (k + 1) % S, (i + 1) * S + (k + 1) % S, (i + 1) * S + k))
    p.append(mesh('fus', W, v, f))
    for s in (-1, 1):
        p.append(box('stripe', 'accent', (s * 0.79, -0.6, 1.62), (0.04, 5.0, 0.13), 0.01))
        for i in range(13): p.append(box('win', 'pane__1b2742', (s * 0.775, -2.7 + i * 0.36, 1.95), (0.06, 0.17, 0.2), 0.03))
        # swept wing, engine, winglet, tailplane
        w = [(s * 0.55, -1.15), (s * 3.45, 1.0), (s * 3.45, 1.45), (s * 0.55, 0.95)]
        o = slab('wing', 'body__dfe5f0', w, 1.28, 1.4, 0.04)
        for vv in o.data.vertices: vv.co.z += abs(vv.co.x) * 0.09
        p.append(o); p.append(slab('wl', 'accent', [(0.95, 1.55), (1.5, 1.55), (1.62, 2.15), (1.4, 2.15)], s * 3.42, s * 3.48, 0.01, 'yz'))
        p.append(lathe('eng', 'body__f4f6fb', [(0.2, -1.55), (0.3, -1.5), (0.34, -1.2), (0.3, -0.5), (0.17, -0.3)], 20, (s * 1.65, 0.35, 1.05), 'y'))
        p.append(lathe('fan', 'pane__20283a', [(0.0, -1.5), (0.26, -1.505)], 20, (s * 1.65, 0.34, 1.05), 'y'))
        p.append(torus('ring', 'metal', (s * 1.65, -1.18, 1.05), 0.3, 0.045, (pi / 2, 0, 0), 24)); p.append(box('pyl', 'body__dfe5f0', (s * 1.65, -0.35, 1.36), (0.08, 0.7, 0.2), 0.02))
        t = slab('tp', 'body__dfe5f0', [(s * 0.15, 3.35), (s * 1.45, 4.25), (s * 1.45, 4.6), (s * 0.15, 4.35)], 2.2, 2.28, 0.03); p.append(t)
        p.append(cyl('mg', 'tyre__20242e', (s * 0.62, 0.55, 0.26), 0.26, 0.2, 20, 0.04, (0, pi / 2, 0))); p.append(cyl('mgl', 'metal', (s * 0.62, 0.55, 0.8), 0.06, 0.9, 10, 0.01))
        p.append(slab('cock', 'pane__16203a', [(-4.06, 1.98), (-3.72, 2.24), (-3.42, 2.3), (-3.5, 2.06)], s * 0.18, s * 0.66, 0.03, 'yz'))
    p.append(slab('fin', 'accent', [(3.0, 2.35), (4.15, 4.35), (4.72, 4.35), (4.55, 2.55)], -0.07, 0.07, 0.04, 'yz'))
    p.append(cyl('ng', 'tyre__20242e', (0, -3.1, 0.2), 0.2, 0.22, 18, 0.03, (0, pi / 2, 0))); p.append(cyl('ngl', 'metal', (0, -3.1, 0.65), 0.05, 0.8, 10, 0.01))
    p.append(box('door', 'body__c3cbdb', (-0.76, -3.05, 1.72), (0.08, 0.34, 0.66), 0.03))
    group('airliner', p)

def jetbridge():
    p = [box('t1', 'body__cfd6e4', (0, 1.4, 1.95), (0.9, 2.8, 1.05), 0.08)]
    for i in range(8): p.append(box('rib', 'metal', (0, 0.2 + i * 0.35, 1.95), (0.98, 0.07, 1.13), 0.02))
    for s in (-1, 1): p.append(box('gl', 'pane__9fd6f2', (s * 0.455, 1.4, 2.05), (0.03, 2.4, 0.42), 0.01)); p.append(cyl('leg', 'metal', (s * 0.32, 2.35, 0.75), 0.07, 1.5, 12, 0.01)); p.append(cyl('wh', 'tyre__20242e', (s * 0.32, 2.35, 0.16), 0.16, 0.14, 16, 0.03, (0, pi / 2, 0)))
    p += [cyl('rot', 'body__dfe5f0', (0, 0, 1.95), 0.62, 1.15, 24, 0.05), cyl('col', 'metal', (0, 0, 0.7), 0.16, 1.4, 16, 0.02), box('cab', 'body__dfe5f0', (0.1, 2.95, 1.95), (1.05, 0.55, 1.15), 0.08), box('bel', 'tyre__2c3344', (0.1, 3.27, 1.95), (0.85, 0.16, 0.95), 0.05)]
    group('jetbridge', p)

def seats():
    p = []; n = 4
    p.append(box('beam', 'metal', (0, 0.05, 0.3), (n * 0.56, 0.08, 0.07), 0.02))
    for s in (-1, 1): p.append(box('ft', 'metal', (s * n * 0.2, 0.05, 0.15), (0.07, 0.5, 0.06), 0.02)); p.append(cyl('fl', 'metal', (s * n * 0.2, 0.05, 0.2), 0.035, 0.24, 10, 0.01))
    for i in range(n):
        x = (i - (n - 1) / 2) * 0.56
        p.append(box('seat', 'accent', (x, -0.02, 0.38), (0.48, 0.46, 0.1), 0.04)); p.append(box('back', 'accent', (x, 0.24, 0.66), (0.48, 0.09, 0.52), 0.04, (-0.18, 0, 0)))
    for i in range(n + 1): x = (i - n / 2) * 0.56; p.append(box('arm', 'metal', (x, 0.02, 0.58), (0.05, 0.36, 0.045), 0.018)); p.append(box('armp', 'metal', (x, 0.1, 0.46), (0.04, 0.05, 0.24), 0.01))
    group('seats', p)

def checkin():
    p = [box('base', 'panel__e9edf6', (0, 0, 0.42), (1.5, 0.5, 0.84), 0.06), box('front', 'accent', (0, -0.27, 0.45), (1.36, 0.05, 0.56), 0.02), box('top', 'stoneDark__39425c', (0, -0.02, 0.88), (1.62, 0.62, 0.08), 0.03), box('kick', 'stoneDark__39425c', (0, -0.02, 0.05), (1.44, 0.48, 0.1), 0.01)]
    p += [box('mon', 'pane__16203a', (-0.42, 0.06, 1.12), (0.42, 0.05, 0.28), 0.02, (0.15, 0, 0.3)), cyl('mst', 'metal', (-0.42, 0.1, 0.97), 0.03, 0.16, 8, 0.005), box('prn', 'panel__c3cbdb', (0.3, 0.05, 0.98), (0.26, 0.24, 0.13), 0.03)]
    p += [box('belt', 'tyre__20242e', (1.18, 0.12, 0.22), (0.66, 1.3, 0.14), 0.03)] + [box('bs', 'metal', (1.18 + s * 0.36, 0.12, 0.27), (0.07, 1.34, 0.26), 0.02) for s in (-1, 1)]
    p += [cyl('post', 'metal', (-0.72, 0.22, 1.4), 0.035, 1.1, 10, 0.01), cyl('post', 'metal', (0.72, 0.22, 1.4), 0.035, 1.1, 10, 0.01), box('sign', 'accent', (0, 0.22, 2.05), (1.7, 0.1, 0.34), 0.03)]
    group('checkin', p)

def kiosk():
    group('kiosk', [box('b', 'panel__e9edf6', (0, 0, 0.5), (0.46, 0.32, 1.0), 0.07), box('f', 'accent', (0, -0.165, 0.35), (0.36, 0.02, 0.5), 0.005), box('h', 'panel__e9edf6', (0, 0.04, 1.2), (0.56, 0.12, 0.56), 0.05, (0.28, 0, 0)), box('s', 'glow__9fe8ff', (0, -0.035, 1.21), (0.46, 0.02, 0.44), 0.005, (0.28, 0, 0)), box('sl', 'tyre__20242e', (0, -0.17, 0.82), (0.26, 0.03, 0.05), 0.005)])

def carousel():
    p = []; L, R = 2.1, 0.92
    def ring(r, z, n=20): return [(sx * L / 2 + r * math.cos(a0 + pi * k / n) , r * math.sin(a0 + pi * k / n), z) for sx, a0 in ((1, -pi / 2), (-1, pi / 2)) for k in range(n + 1)]
    def band(role, a, b):
        A, Bk = a, b; n = len(A); p.append(mesh('bd', role, A + Bk, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]))
    band('tyre__2c3344', ring(R + 0.55, 0.42), ring(R, 0.6)); band('metal', ring(R + 0.66, 0.0), ring(R + 0.66, 0.4)); band('metal', ring(R + 0.66, 0.4), ring(R + 0.53, 0.44)); band('metal', ring(R, 0.58), ring(R - 0.06, 0.66))
    a = ring(R - 0.06, 0.66); p.append(mesh('isl', 'panel__dfe5f0', a, [tuple(range(len(a)))], smooth=False))
    for i, q in enumerate(ring(R + 0.275, 0.515, 12)):
        ang = math.atan2(q[1], q[0] - (L / 2 if q[0] > 0 else -L / 2)); p.append(box('sl', 'metal__6b7488', q, (0.5, 0.025, 0.02), 0.004, (0, 0.33, ang) if False else (0, 0, ang)))
    p += [box('ch', 'panel__c3cbdb', (0, 0.1, 0.95), (1.0, 0.7, 0.6), 0.06), slab('sld', 'metal', [(-0.25, 0.95), (-0.95, 0.62), (-0.95, 0.56), (-0.25, 0.86)], -0.36, 0.36, 0.01, 'yz'), cyl('sp', 'metal', (0, 0.1, 1.8), 0.05, 1.3, 12, 0.01), box('sg', 'accent', (0, 0.1, 2.35), (1.3, 0.12, 0.5), 0.04)]
    group('carousel', p)

def bags():
    group('case', [box('c', 'accent', (0, 0, 0.36), (0.42, 0.24, 0.58), 0.06)] + [box('r', 'stoneDark__39425c', (x, -0.125, 0.36), (0.03, 0.02, 0.5), 0.005) for x in (-0.12, 0, 0.12)] + [tube('h', 'metal', [(-0.1, 0.06, 0.62), (-0.1, 0.06, 0.9), (0.1, 0.06, 0.9), (0.1, 0.06, 0.62)], 0.014)] + [sph('w', 'tyre__20242e', (x, y, 0.045), 0.045, seg=10) for x in (-0.15, 0.15) for y in (-0.07, 0.07)])
    group('duffel', [cyl('d', 'accent', (0, 0, 0.2), 0.19, 0.7, 20, 0.07, (0, pi / 2, 0)), tube('h', 'wood__6b4426', [(-0.16, 0, 0.36), (-0.12, 0, 0.56), (0.12, 0, 0.56), (0.16, 0, 0.36)], 0.018), box('s1', 'wood__6b4426', (-0.17, 0, 0.2), (0.05, 0.4, 0.4), 0.05), box('s2', 'wood__6b4426', (0.17, 0, 0.2), (0.05, 0.4, 0.4), 0.05)])
    group('trolley', [tube('f', 'metal', [(-0.26, 0.35, 0.95), (-0.26, 0.3, 0.12), (-0.26, -0.45, 0.12)], 0.02), tube('f', 'metal', [(0.26, 0.35, 0.95), (0.26, 0.3, 0.12), (0.26, -0.45, 0.12)], 0.02), box('p', 'metal', (0, -0.05, 0.13), (0.54, 0.76, 0.03), 0.01), cyl('b', 'accent', (0, 0.36, 0.95), 0.03, 0.6, 12, 0.01, (0, pi / 2, 0)), box('c1', 'red__b5483a', (0, 0.02, 0.32), (0.5, 0.62, 0.32), 0.06), box('c2', 'wood__8a6038', (0.02, 0.05, 0.58), (0.4, 0.5, 0.2), 0.05)] + [cyl('w', 'tyre__20242e', (x, y, 0.06), 0.06, 0.04, 12, 0.01, (0, pi / 2, 0)) for x in (-0.24, 0.24) for y in (-0.38, 0.28)])

def booth():
    p = [box('b', 'panel__3f5378', (0, 0, 0.42), (1.9, 0.9, 0.84), 0.06), box('t', 'wood__c79a5c', (0, -0.1, 0.88), (2.0, 1.0, 0.08), 0.03), box('st', 'accent', (0, -0.46, 0.5), (1.8, 0.03, 0.1), 0.005), box('roof', 'panel__3f5378', (0, 0, 2.2), (2.1, 1.15, 0.16), 0.06), box('sg', 'glow__ffe9b0', (0, -0.58, 2.2), (1.5, 0.03, 0.09), 0.005)]
    for x in (-0.95, 0.95):
        for y in (-0.42, 0.42): p.append(cyl('po', 'metal', (x, y, 1.5), 0.045, 1.3, 12, 0.01))
    p += [box('g', 'glass', (-0.52, -0.42, 1.42), (0.8, 0.03, 0.95), 0.005), box('g', 'glass', (0.52, -0.42, 1.42), (0.8, 0.03, 0.95), 0.005), box('sc', 'pane__16203a', (0.5, 0.02, 1.1), (0.36, 0.05, 0.26), 0.02, (0.1, 0, -0.4)), cyl('stp', 'wood__8a6038', (-0.45, -0.25, 0.98), 0.035, 0.16, 10, 0.01), sph('stk', 'red__b5483a', (-0.45, -0.25, 1.09), 0.055, seg=12), box('pp', 'red__7a1d2b', (-0.2, -0.32, 0.93), (0.2, 0.14, 0.02), 0.005)]
    group('booth', p)

def infodesk():
    n = 18; a0, a1 = pi * 1.14, pi * 1.86
    def arc(r): return [(r * math.cos(a0 + (a1 - a0) * i / n), r * math.sin(a0 + (a1 - a0) * i / n) + 1.55) for i in range(n + 1)]
    p = [slab('b', 'wood__9a6a38', arc(2.0) + arc(1.55)[::-1], 0.08, 0.82, 0.03), slab('t', 'panel__f1ead9', arc(2.1) + arc(1.48)[::-1], 0.82, 0.92, 0.03), slab('k', 'stoneDark__39425c', arc(1.94) + arc(1.6)[::-1], 0, 0.09, 0)]
    for i in range(1, n): a = a0 + (a1 - a0) * i / n; p.append(box('fl', 'wood__7a5028', (2.0 * math.cos(a), 2.0 * math.sin(a) + 1.55, 0.45), (0.05, 0.05, 0.68), 0.015, (0, 0, a)))
    p += [box('m', 'pane__16203a', (0.55, -0.1, 1.1), (0.4, 0.05, 0.28), 0.02, (0.1, 0, 0.2)), cyl('bl', 'gold', (-0.35, -0.38, 0.95), 0.07, 0.05, 16, 0.02), cyl('po', 'metal', (0, 0.75, 1.3), 0.05, 2.6, 12, 0.01), cyl('gl', 'glow__ffe9b0', (0, 0.75, 2.75), 0.36, 0.14, 28, 0.05, (pi / 2, 0, 0)), torus('gr', 'gold', (0, 0.75, 2.75), 0.38, 0.045, (pi / 2, 0, 0), 32), box('i', 'pane__16203a', (0, 0.665, 2.7), (0.09, 0.03, 0.22), 0.01), sph('id', 'pane__16203a', (0, 0.665, 2.9), 0.055, (1, 0.4, 1), 12)]
    group('infodesk', p)

def shelf():
    random.seed(4); p = [box('bk', 'wood__7a5030', (0, 0.2, 0.95), (1.5, 0.05, 1.9), 0.01)] + [box('sd', 'wood__8a5c38', (s * 0.75, 0, 0.95), (0.06, 0.44, 1.9), 0.02) for s in (-1, 1)] + [box('sh', 'wood__9a6a42', (0, 0, z), (1.46, 0.42, 0.05), 0.012) for z in (0.12, 0.58, 1.04, 1.5, 1.88)]
    cols = ['c23a4a', 'e0a83a', '3a7bd5', '4aa86a', '8a4a9a', 'f1ead9', 'd8683a']
    for zi, z in enumerate((0.15, 0.61, 1.07, 1.53)):
        x = -0.64
        while x < 0.62:
            k = random.random(); c = random.choice(cols)
            if k < 0.4: p.append(lathe('bt', 'goods__' + c, [(0.05, 0), (0.055, 0.02), (0.055, 0.17), (0.02, 0.23), (0.02, 0.3), (0.0, 0.3)], 10, (x, -0.05, z))); x += 0.14
            elif k < 0.8: w = random.uniform(0.12, 0.2); h = random.uniform(0.14, 0.28); p.append(box('bx', 'goods__' + c, (x + w / 2 - 0.04, -0.05, z + h / 2), (w, 0.22, h), 0.012)); x += w + 0.03
            else: p.append(sph('gl', 'goods__' + c, (x, -0.05, z + 0.08), 0.08, seg=12)); x += 0.19
    group('shelf', p)

def extras():
    group('stanchion', [lathe('b', 'metal', [(0.16, 0), (0.16, 0.03), (0.04, 0.07), (0.028, 0.1), (0.028, 0.84), (0.05, 0.86), (0.05, 0.94), (0.0, 0.96)], 16)])
    group('board', [cyl('p', 'metal', (s * 1.55, 0, 1.55), 0.07, 3.1, 14, 0.02) for s in (-1, 1)] + [box('fr', 'panel__1b2340', (0, 0, 2.55), (3.6, 0.22, 1.95), 0.06), box('hd', 'accent', (0, -0.115, 3.35), (3.4, 0.03, 0.26), 0.005)] + [box('ft', 'metal', (s * 1.55, 0, 0.04), (0.3, 0.7, 0.08), 0.03) for s in (-1, 1)])
    group('plaque', [slab('st', 'wood__5a3d22', [(-0.12, 0), (0.12, 0), (0.12, 0.7), (-0.12, 0.9)], -0.06, 0.06, 0.02, 'yz'), box('pl', 'gold', (0, -0.03, 0.86), (0.9, 0.62, 0.06), 0.03, (0.62, 0, 0)), box('pi', 'wood__7a5a1c', (0, -0.05, 0.895), (0.76, 0.48, 0.02), 0.005, (0.62, 0, 0)), box('bs', 'stoneDark', (0, 0, 0.04), (0.6, 0.5, 0.08), 0.03)])
    p = [lathe('pot', 'panel__e9e4d8', [(0.3, 0), (0.36, 0.05), (0.44, 0.5), (0.46, 0.54), (0.4, 0.54), (0.38, 0.46), (0, 0.46)], 28)]
    p.append(lathe('tr', 'trunk', [(0.07, 0.4), (0.06, 0.9), (0.05, 1.5), (0.0, 1.55)], 10))
    for i in range(13):   # arched palm fronds
        a = i * 2.4; L = 0.95 + 0.2 * (i % 3); up = 0.25 + 0.5 * (i / 13); v, f = [], []
        for k in range(7):
            t = k / 6; r = L * t; z = 1.5 + up * math.sin(t * 2.6) - 0.35 * t * t; w = 0.15 * math.sin(pi * min(1, t * 0.95 + 0.06)) + 0.01
            for s in (-1, 0, 1): v.append((r * math.cos(a) - s * w * math.sin(a), r * math.sin(a) + s * w * math.cos(a), z - abs(s) * w * 0.45))
        for k in range(6):
            for s in (0, 1): f.append((k * 3 + s, k * 3 + s + 1, k * 3 + s + 4, k * 3 + s + 3))
        o = mesh('fr', 'leafDark' if i % 2 else 'leaf', v, f); md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = 0.018; p.append(o)
    group('palm', p)
    group('pendant', [cyl('c', 'tyre__20242e', (0, 0, 1.2), 0.012, 2.0, 6, 0), lathe('s', 'gold', [(0.05, 0.3), (0.12, 0.27), (0.34, 0.04), (0.36, 0.0), (0.33, 0.01), (0.1, 0.22), (0, 0.24)], 28), sph('b', 'glow__ffe3a6', (0, 0, 0.06), 0.13, seg=16)])
    group('tug', [box('b', 'accent', (0, -0.35, 0.36), (0.8, 1.2, 0.36), 0.08), box('s', 'tyre__20242e', (0, 0.0, 0.6), (0.6, 0.35, 0.14), 0.05), box('w', 'metal', (0, -0.35, 0.68), (0.5, 0.05, 0.28), 0.02)] + [cyl('w', 'tyre__20242e', (x, y, 0.19), 0.19, 0.16, 16, 0.04, (0, pi / 2, 0)) for x in (-0.38, 0.38) for y in (-0.7, 0.05)] + [box('c', 'metal', (0, 1.15, 0.36), (0.9, 1.3, 0.08), 0.02), box('c1', 'red__b5483a', (-0.15, 0.9, 0.58), (0.45, 0.4, 0.36), 0.05), box('c2', 'goods__3a7bd5', (0.15, 1.35, 0.55), (0.5, 0.45, 0.3), 0.05), box('c3', 'goods__e0a83a', (-0.1, 1.3, 0.82), (0.45, 0.34, 0.22), 0.05)] + [cyl('w', 'tyre__20242e', (x, y, 0.16), 0.16, 0.12, 14, 0.03, (0, pi / 2, 0)) for x in (-0.42, 0.42) for y in (0.75, 1.55)])
    group('tower', [lathe('sh', 'panel__dfe5f0', [(1.3, 0), (0.9, 1.5), (0.72, 5), (0.78, 8.6), (1.5, 9.4), (1.55, 9.6), (0, 9.6)], 24), lathe('gl', 'pane__7fd0f0', [(1.35, 9.6), (1.8, 10.9), (0, 10.9)], 16), lathe('rf', 'panel__dfe5f0', [(1.95, 10.9), (1.95, 11.1), (0.5, 11.5), (0, 11.5)], 24), cyl('an', 'metal', (0, 0, 12.4), 0.05, 1.9, 8, 0), sph('bk', 'glow__ff6a5a', (0, 0, 13.4), 0.14, seg=12)] + [box('mu', 'metal', (1.55 * math.cos(a), 1.55 * math.sin(a), 10.25), (0.07, 0.07, 1.36), 0.01, (0, 0.33, a)) for a in [i * pi / 8 for i in range(16)]])
    group('coffee', [box('b', 'metal', (0, 0, 0.22), (0.62, 0.42, 0.44), 0.05), box('t', 'red__b5483a', (0, 0, 0.47), (0.66, 0.46, 0.07), 0.02), box('d', 'tyre__20242e', (0, -0.2, 0.05), (0.5, 0.14, 0.05), 0.01)] + [cyl('g', 'metal', (x, -0.24, 0.27), 0.035, 0.1, 10, 0.01) for x in (-0.14, 0.14)] + [lathe('c', 'panel__f7f2ea', [(0.035, 0.0), (0.05, 0.09), (0.045, 0.09), (0.03, 0.02), (0, 0.02)], 12, (x, -0.22, 0.08)) for x in (-0.14, 0.14)] + [lathe('c', 'panel__f7f2ea', [(0.035, 0.0), (0.05, 0.08), (0, 0.08)], 12, (-0.22 + i * 0.11, 0.05 * (i % 2), 0.505)) for i in range(5)])
    stool()

def stool():
    group('stool', [lathe('b', 'gold', [(0.22, 0), (0.22, 0.02), (0.04, 0.06), (0.03, 0.1), (0.03, 0.62), (0, 0.62)], 20), torus('r', 'gold', (0, 0, 0.24), 0.15, 0.014, seg=24), lathe('s', 'cloth__7b1022', [(0.19, 0.6), (0.22, 0.63), (0.225, 0.7), (0.2, 0.735), (0, 0.745)], 24), torus('p', 'gold', (0, 0, 0.62), 0.205, 0.014, seg=24)])

# ------------------------------------------------------------------------------------------------ michelin
def dining():
    # chair: upholstered seat, curved back, tapered legs
    p = [slab('s', 'cloth__7b1022', [(-0.24, -0.23), (0.24, -0.23), (0.21, 0.22), (-0.21, 0.22)], 0.36, 0.46, 0.04)]
    v, f = [], []
    for i in range(9):
        a = pi * (0.22 + 0.56 * i / 8); x, y = 0.28 * math.cos(a), 0.02 + 0.25 * math.sin(a)
        for z, k in ((0.5, 1), (0.95 + 0.07 * math.sin(pi * i / 8), 1.1)): v.append((x * k, y * k, z))
    for i in range(8): f.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
    o = mesh('b', 'cloth__7b1022', v, f); md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = 0.07; o.modifiers.new('b', 'BEVEL').width = 0.02; p.append(o)
    for x, y in ((-0.2, -0.18), (0.2, -0.18), (-0.18, 0.2), (0.18, 0.2)): p.append(cyl('l', 'wood__4a2c18', (x, y, 0.18), 0.02, 0.36, 10, 0.004, r2=0.032))
    for s in (-1, 1): p.append(cyl('r', 'wood__4a2c18', (s * 0.2, 0.17, 0.6), 0.02, 0.5, 8, 0.004))
    group('chair', p)
    # table with a cloth that hangs in folds
    fold = lambda a, i: 1 + (0.055 * math.sin(a * 11) * max(0, i - 3) / 4)
    group('table', [lathe('c', 'cloth__f7f1e6', [(0, 0.722), (0.5, 0.722), (0.56, 0.715), (0.585, 0.69), (0.6, 0.55), (0.615, 0.4), (0.635, 0.22), (0.65, 0.1)], 88, wob=fold), lathe('p', 'gold', [(0.3, 0), (0.3, 0.03), (0.06, 0.08), (0.05, 0.7), (0, 0.7)], 20)])
    group('setting', [lathe('pl', 'panel__fbf9f4', [(0.0, 0.004), (0.1, 0.004), (0.17, 0.022), (0.175, 0.026), (0.1, 0.014), (0, 0.014)], 28), torus('g', 'gold', (0, 0, 0.024), 0.168, 0.004, seg=32), lathe('n', 'cloth__f3e6d0', [(0.07, 0.014), (0.045, 0.1), (0.0, 0.2)], 8), box('f', 'metal', (-0.22, 0, 0.008), (0.014, 0.2, 0.008), 0.002), box('k', 'metal', (0.22, 0, 0.008), (0.014, 0.21, 0.008), 0.002), box('k2', 'metal', (0.25, 0, 0.008), (0.012, 0.19, 0.008), 0.002)])
    glass = [(0.045, 0), (0.045, 0.006), (0.006, 0.014), (0.006, 0.11), (0.03, 0.135), (0.048, 0.18), (0.042, 0.25), (0.04, 0.25), (0.045, 0.18), (0.028, 0.14), (0, 0.135)]
    group('glass', [lathe('g', 'glass__e6f4ff', glass, 18), lathe('w', 'wine__8a1f35', [(0, 0.137), (0.027, 0.141), (0.043, 0.178), (0.043, 0.19), (0, 0.19)], 18)])
    group('candle', [lathe('h', 'gold', [(0.06, 0), (0.06, 0.012), (0.015, 0.03), (0.015, 0.09), (0.035, 0.1), (0.035, 0.115), (0, 0.115)], 18), cyl('c', 'panel__fbf4e4', (0, 0, 0.2), 0.018, 0.17, 12, 0.003), lathe('f', 'glow__ffc65a', [(0, 0.285), (0.016, 0.31), (0.01, 0.335), (0, 0.37)], 10)])
    group('cloche', [lathe('d', 'metal__dfe5ee', [(0.2, 0.0), (0.205, 0.012), (0.19, 0.03), (0.182, 0.09), (0.14, 0.16), (0.07, 0.198), (0.0, 0.205)], 32), sph('k', 'gold', (0, 0, 0.23), 0.026, seg=14), cyl('n', 'gold', (0, 0, 0.208), 0.01, 0.02, 10, 0)])
    group('vase', [lathe('v', 'panel__fbf9f4', [(0.05, 0), (0.09, 0.06), (0.1, 0.13), (0.05, 0.23), (0.06, 0.27), (0.045, 0.27), (0, 0.2)], 24)] + [sph('b', 'bloom__%s' % ('f4c6d2', 'f7efe0', 'd8506a')[i % 3], (0.11 * math.cos(i * 2.4) * (0.4 + i / 12), 0.11 * math.sin(i * 2.4) * (0.4 + i / 12), 0.36 + 0.05 * math.cos(i)), 0.058, (1, 1, 0.8), 12) for i in range(11)] + [sph('l', 'leafDark', (0.15 * math.cos(i * 1.3), 0.15 * math.sin(i * 1.3), 0.3), 0.055, (1, 1, 0.35), 10) for i in range(6)])
    # chandelier: two tiers of arms, candles and crystal drops
    p = [lathe('st', 'gold', [(0.0, -0.3), (0.05, -0.26), (0.09, -0.18), (0.04, -0.08), (0.05, 0.05), (0.12, 0.16), (0.05, 0.28), (0.035, 0.5), (0.08, 0.6), (0.02, 0.7), (0.012, 1.5), (0, 1.5)], 20)]
    for n, R, z0 in ((10, 0.95, 0.0), (6, 0.52, 0.42)):
        for i in range(n):
            a = 2 * pi * i / n; c, s = math.cos(a), math.sin(a)
            p.append(tube('a', 'gold', [(0.05 * c, 0.05 * s, z0 + 0.12), (R * 0.45 * c, R * 0.45 * s, z0 - 0.14), (R * 0.95 * c, R * 0.95 * s, z0 - 0.1), (R * c, R * s, z0 + 0.06)], 0.017))
            p += [lathe('cu', 'gold', [(0.02, 0), (0.055, 0.03), (0, 0.035)], 10, (R * c, R * s, z0 + 0.05)), cyl('ca', 'panel__fbf4e4', (R * c, R * s, z0 + 0.16), 0.02, 0.15, 8, 0), lathe('fl', 'glow__ffd98a', [(0, 0), (0.026, 0.035), (0, 0.11)], 8, (R * c, R * s, z0 + 0.235)), lathe('dr', 'glass__e6f4ff', [(0, 0), (0.026, 0.05), (0, 0.13)], 6, (R * c, R * s, z0 - 0.12)), lathe('dr', 'glass__e6f4ff', [(0, 0), (0.022, 0.04), (0, 0.11)], 6, (R * 0.6 * c, R * 0.6 * s, z0 - 0.25))]
    group('chandelier', p)

def kitchen():
    # range: brass-trimmed island cooker, four burners, two ovens
    p = [box('b', 'enamel__1f3550', (0, 0, 0.42), (2.0, 0.8, 0.76), 0.05), box('t', 'metal', (0, 0, 0.83), (2.08, 0.88, 0.07), 0.02), box('k', 'tyre__20242e', (0, 0, 0.03), (1.9, 0.7, 0.08), 0.01), cyl('rl', 'gold', (0, -0.5, 0.72), 0.022, 2.0, 12, 0.005, (0, pi / 2, 0))]
    for s in (-1, 1):
        p += [box('ov', 'enamel__27446a', (s * 0.5, -0.405, 0.36), (0.8, 0.04, 0.46), 0.02), box('wn', 'glow__ffb060', (s * 0.5, -0.43, 0.38), (0.5, 0.01, 0.2), 0.002), cyl('hd', 'gold', (s * 0.5, -0.46, 0.55), 0.018, 0.6, 10, 0.004, (0, pi / 2, 0)), box('rs', 'gold', (s * 0.96, -0.5, 0.72), (0.05, 0.12, 0.06), 0.01)]
        for y in (-0.19, 0.19): p += [torus('br', 'tyre__20242e', (s * 0.5, y, 0.885), 0.14, 0.016, seg=24)] + [box('gr', 'tyre__20242e', (s * 0.5, y, 0.9), (0.34, 0.022, 0.022), 0.004, (0, 0, a)) for a in (0, pi / 2)]
    p += [cyl('kn', 'gold', (-0.7 + i * 0.2, -0.45, 0.78), 0.03, 0.05, 12, 0.006, (pi / 2, 0, 0)) for i in range(8)]
    group('range', p)
    hood = [(-1.15, 0), (1.15, 0), (1.15, 0.18), (0.42, 0.85), (0.42, 1.9), (-0.42, 1.9), (-0.42, 0.85), (-1.15, 0.18)]
    group('hood', [slab('h', 'copper__c9753c', hood, -0.5, 0.5, 0.05, 'xz'), box('b', 'gold', (0, 0, 0.09), (2.36, 1.06, 0.07), 0.02), box('l', 'glow__ffe3a6', (0, 0, 0.0), (1.7, 0.6, 0.03), 0.01)])
    group('pot', [lathe('p', 'copper__c9753c', [(0.17, 0), (0.19, 0.02), (0.19, 0.24), (0.2, 0.25), (0.175, 0.25), (0.175, 0.2), (0, 0.2)], 28), torus('h', 'gold', (0.21, 0, 0.18), 0.04, 0.011, (pi / 2, 0, 0), 16), torus('h', 'gold', (-0.21, 0, 0.18), 0.04, 0.011, (pi / 2, 0, 0), 16), lathe('s', 'soup__d98a3a', [(0, 0.205), (0.17, 0.205), (0.17, 0.2)], 24)])
    group('pan', [lathe('p', 'copper__c9753c', [(0.13, 0), (0.18, 0.05), (0.185, 0.055), (0.17, 0.05), (0.125, 0.012), (0, 0.012)], 28), box('h', 'tyre__20242e', (0, 0.32, 0.045), (0.035, 0.32, 0.018), 0.008)])
    prof = [(0.045, 0), (0.05, 0.01), (0.05, 0.2), (0.04, 0.25), (0.017, 0.29), (0.017, 0.37), (0.0, 0.37)]
    # wine cabinet: arched frame with diamond racking and bottles
    random.seed(8); p = [box('bk', 'wood__2c170e', (0, 0.22, 1.35), (2.0, 0.05, 2.7), 0.01)] + [box('s', 'wood__4a2818', (s * 1.02, 0, 1.4), (0.1, 0.5, 2.8), 0.03) for s in (-1, 1)] + [box('t', 'wood__5a3420', (0, 0, 2.86), (2.3, 0.62, 0.14), 0.04), box('b', 'wood__4a2818', (0, 0, 0.12), (2.1, 0.56, 0.24), 0.03), box('lt', 'glow__ffd98a', (0, -0.05, 2.76), (1.8, 0.1, 0.03), 0.005)]
    for r in range(7):
        z = 0.42 + r * 0.33; p.append(box('sh', 'wood__5a3420', (0, 0, z - 0.06), (1.94, 0.44, 0.03), 0.006))
        for c in range(13):
            x = -0.87 + c * 0.145
            if random.random() < 0.9: p.append(lathe('w', 'bottle__' + random.choice(['1f3d2a', '14281c', '3a1a1e', '5a4a1c']), [(0.052, -0.17), (0.052, 0.05), (0.02, 0.11), (0.02, 0.19), (0, 0.19)][::-1] and [(0.0, -0.24), (0.02, -0.24), (0.02, -0.15), (0.052, -0.08), (0.052, 0.17), (0, 0.17)], 10, (x, 0.0, z + 0.012), 'y'))
    group('winewall', p)
    group('bottle', [lathe('b', 'bottle__1f3d2a', prof, 16), lathe('l', 'panel__f3e6d0', [(0.0515, 0.06), (0.0515, 0.16)], 16), lathe('c', 'wine__8a1f35', [(0.0185, 0.3), (0.0185, 0.375), (0, 0.375)], 12)])
    # banquette: channel-tufted curved booth
    p = [box('s', 'cloth__1f4a40', (0, 0, 0.3), (2.6, 0.7, 0.3), 0.08), box('k', 'wood__3a2014', (0, 0.05, 0.08), (2.5, 0.6, 0.16), 0.01)] + [cyl('t', 'cloth__1f4a40', (-1.2 + i * 0.2, 0.36, 0.78), 0.115, 0.72, 14, 0.08) for i in range(13)] + [box('r', 'gold', (0, 0.4, 1.17), (2.66, 0.12, 0.05), 0.02)]
    group('banquette', p); stool()
    # grand piano, lid raised
    out = [(-0.75, -0.55), (0.75, -0.55), (0.75, 0.25), (0.6, 0.75), (0.3, 1.0), (0.12, 1.35), (-0.15, 1.6), (-0.5, 1.6), (-0.75, 1.4)]
    lid = slab('ld', 'lacquer__16131c', out, 0, 0.04, 0.01)
    for v in lid.data.vertices:
        x = v.co.x + 0.75; z = v.co.z; a = 0.62; v.co.x = -0.75 + x * math.cos(a) - z * math.sin(a); v.co.z = 1.0 + x * math.sin(a) + z * math.cos(a)
    p = [slab('b', 'lacquer__16131c', out, 0.68, 0.96, 0.03), slab('in', 'gold', [(x * 0.92, y * 0.92 + 0.03) for x, y in out], 0.955, 0.965, 0), lid, box('ks', 'lacquer__16131c', (0, -0.72, 0.74), (1.5, 0.36, 0.1), 0.03), box('wk', 'panel__fbf9f4', (0, -0.74, 0.8), (1.36, 0.22, 0.03), 0.005), box('md', 'lacquer__16131c', (0, -0.42, 1.12), (0.7, 0.03, 0.3), 0.01, (-0.2, 0, 0)), cyl('pr', 'gold', (0.52, 0.35, 1.32), 0.012, 0.75, 8, 0)]
    p += [box('bk', 'tyre__20242e', (-0.62 + i * 0.093, -0.69, 0.822), (0.04, 0.13, 0.03), 0.004) for i in range(14) if i % 7 not in (2, 6)] + [lathe('lg', 'lacquer__16131c', [(0.04, 0), (0.05, 0.05), (0.045, 0.1), (0.075, 0.68), (0, 0.68)], 14, q) for q in ((-0.6, -0.42, 0), (0.6, -0.42, 0), (-0.35, 1.25, 0))] + [box('bn', 'cloth__7b1022', (0, -1.3, 0.44), (0.8, 0.36, 0.1), 0.04)] + [cyl('bl', 'lacquer__16131c', (x, y, 0.2), 0.022, 0.4, 8, 0) for x in (-0.34, 0.34) for y in (-1.43, -1.17)]
    group('piano', p)

def build(which):
    B.reset()
    if which == 'airport':
        for fn in (airliner, jetbridge, seats, checkin, kiosk, carousel, bags, booth, infodesk, shelf, extras): fn()
    else:
        for fn in (dining, kitchen): fn()
    B.export(which + '.glb')

if __name__ == '__main__':
    for w in (sys.argv[1:] or ['airport', 'michelin']): build(w)
