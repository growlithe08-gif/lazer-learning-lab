"""T35: Blender kits for Makers of the Moment (makers.glb) and "One Second Before" (moments.glb).
Run: <venv-with-bpy>/bin/python qa/blender/build_rooms_t35.py [makers] [moments].  Conventions as build_rooms_r2.py: base at z = 0, front faces -y,
an explorer is about 1.25 units tall. Every monument is bevelled stone with a recessed bronze plate and a ledge for a candle.
The candle ledges are at (x, y, z): obelisk (0, -.56, .36); arch (0, -.5, .26); lectern (0, -.55, .24); column (0, -.44, .98)."""
import bpy, bmesh, math, os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_rooms_r2 as R2
from build_rooms_r2 import B, box, cyl, sph, cone, torus, group, mesh, lathe, slab, tube
pi, sin, cos = math.pi, math.sin, math.cos
ST, SD, BR, BD, MO, IR = 'stone', 'stoned', 'bronze__7a5a2e', 'bronze__4a3418', 'moss__4a6a3a', 'iron__20242e'

def cut(o, *tools):
    """Real recesses: boolean difference, then the cutters go."""
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH')
    for t in tools:
        bpy.ops.object.select_all(action='DESELECT'); t.select_set(True); bpy.context.view_layer.objects.active = t; bpy.ops.object.convert(target='MESH')
        m = o.modifiers.new('cut', 'BOOLEAN'); m.object = t; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH'); bpy.data.objects.remove(t, do_unlink=True)
    b = o.modifiers.new('bev', 'BEVEL'); b.width = 0.012; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = 0.6
    return o
def moss(p, pts, seed=1):
    r = random.Random(seed)
    for x, y, z, s in pts:
        for i in range(4): p.append(sph('m', MO, (x + r.uniform(-s, s), y + r.uniform(-s, s) * 0.6, z), s * r.uniform(0.35, 0.7), (1, 1, 0.42), 10))
def bolts(p, w, h, y, z):
    for sx in (-1, 1):
        for sz in (-1, 1): p.append(sph('b', BD, (sx * (w / 2 - 0.045), y, z + sz * (h / 2 - 0.045)), 0.016, (1, 0.6, 1), 8))

def monuments():
    # a) stepped obelisk on a tiered plinth
    p = [box('t', SD, (0, 0, 0.08), (1.5, 1.5, 0.16), 0.03), box('t', ST, (0, 0, 0.25), (1.24, 1.24, 0.18), 0.035), box('t', SD, (0, 0, 0.41), (0.98, 0.98, 0.14), 0.03)]
    d = cut(box('d', ST, (0, 0, 0.86), (0.76, 0.76, 0.76), 0.03), box('c', ST, (0, -0.4, 0.86), (0.58, 0.1, 0.44), 0))
    p += [d, box('pl', BR, (0, -0.352, 0.86), (0.55, 0.016, 0.41), 0.006), box('co', ST, (0, 0, 1.29), (0.94, 0.94, 0.1), 0.03), box('co', SD, (0, 0, 1.38), (0.78, 0.78, 0.08), 0.025)]; bolts(p, 0.55, 0.41, -0.364, 0.86)
    a, c, h = 0.27, 0.185, 1.75; v = [(s * a, t * a, 1.42) for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(s * c, t * c, 1.42 + h) for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(0, 0, 1.42 + h + 0.3)]
    p.append(mesh('s', ST, v, [(3, 2, 1, 0)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + [(4 + i, 4 + (i + 1) % 4, 8) for i in range(4)], smooth=False, bevel=0.02))
    p += [torus('w', BR, (0, -0.262, 1.92), 0.1, 0.018, (pi / 2 - 0.05, 0, 0), 24)] + [sph('l', BR, (0.1 * cos(i * pi / 5), -0.27, 1.92 + 0.1 * sin(i * pi / 5)), 0.028, (1, 0.5, 1), 8) for i in range(10)]
    moss(p, [(0.62, -0.6, 0.17, 0.12), (-0.7, 0.3, 0.17, 0.14), (0.45, 0.5, 0.35, 0.1)], 2); group('obelisk', p)
    # b) Gothic arch headstone, recessed bronze plate, pierced quatrefoil
    def arch(w, h0, r):
        pts = [(-w, 0), (-w, h0)]; n = 9; R = r * w; cx = -w + R
        a1 = math.acos(-(cx) / R) if abs(cx / R) < 1 else pi / 2
        top = math.sqrt(R * R - cx * cx)
        for i in range(1, n): t = pi - (pi - a1) * i / n; pts.append((cx + R * cos(t), h0 + R * sin(t)))
        pts.append((0, h0 + top)); return pts + [(-x, z) for x, z in reversed(pts[:-1])]
    p = [box('b', SD, (0, -0.08, 0.13), (1.55, 0.98, 0.26), 0.04), box('b', ST, (0, 0.06, 0.32), (1.26, 0.5, 0.14), 0.03)]
    q = slab('h', ST, [(x, z + 0.38) for x, z in arch(0.53, 0.92, 1.35)], -0.09, 0.21, 0.035, 'xz'); rec = slab('r', ST, [(x, z + 0.5) for x, z in arch(0.4, 0.72, 1.35)], -0.2, -0.035, 0, 'xz')
    qf = [cyl('q', ST, (0.075 * cos(i * pi / 2 + pi / 4), 0.05, 1.62 + 0.075 * sin(i * pi / 2 + pi / 4)), 0.062, 0.6, 20, 0, (pi / 2, 0, 0)) for i in range(4)]
    p += [cut(q, rec, *qf), box('pl', BR, (0, -0.046, 0.93), (0.66, 0.018, 0.5), 0.006)]; bolts(p, 0.66, 0.5, -0.058, 0.93)
    ar = arch(0.465, 0.8, 1.35); p.append(tube('mo', SD, [(x, -0.1, z + 0.44) for x, z in ar], 0.022))
    for s in (-1, 1): p += [lathe('co', ST, [(0.06, 0), (0.06, 0.04), (0.038, 0.07), (0.034, 0.72), (0.06, 0.78), (0.065, 0.83), (0, 0.83)], 14, (s * 0.52, -0.13, 0.39)), cone('fi', ST, (s * 0.52, -0.13, 1.3), 0.055, 0.17, 10)]
    p.append(sph('fi', ST, (0, 0.05, 1.98), 0.06, (1, 1, 1.4), 12)); moss(p, [(-0.62, -0.42, 0.26, 0.12), (0.66, 0.2, 0.27, 0.12), (0.3, -0.5, 0.26, 0.07)], 5); group('arch', p)
    # c) open stone book on a fluted pedestal
    fl = lambda a, i: 1 - (0.075 * abs(sin(a * 8)) if 2 < i < 7 else 0)
    p = [cyl('b', SD, (0, -0.06, 0.06), 0.82, 0.12, 40, 0.03), cyl('b', ST, (0, -0.03, 0.18), 0.66, 0.12, 40, 0.03), lathe('p', ST, [(0.4, 0.24), (0.42, 0.3), (0.34, 0.36), (0.27, 0.42), (0.25, 0.5), (0.235, 0.8), (0.235, 1.0), (0.27, 1.06), (0.36, 1.12), (0.4, 1.16), (0, 1.16)], 96, wob=fl)]
    T = 0.62; ty = lambda y, z: (y * cos(T) - z * sin(T), 1.24 + y * sin(T) + z * cos(T))
    def bk(role, x0, x1, y0, y1, prof, th, bev):
        v, f, n = [], [], len(prof)
        for yy in (y0, y1):
            for k, (u, z) in enumerate(prof): Y, Z = ty(yy, z); v.append((x0 + (x1 - x0) * u, Y, Z))
            for k, (u, z) in enumerate(prof): Y, Z = ty(yy, -th); v.append((x0 + (x1 - x0) * u, Y, Z))
        m = 2 * n
        for k in range(n - 1): f += [(k, k + 1, m + k + 1, m + k), (n + k + 1, n + k, m + n + k, m + n + k + 1), (k + 1, k, n + k, n + k + 1), (m + k, m + k + 1, m + n + k + 1, m + n + k)]
        f += [(0, m, m + n, n), (n - 1, 2 * n - 1, m + 2 * n - 1, m + n - 1)]; return mesh('bk', role, v, f, bevel=bev)
    p.append(bk(SD, -0.66, 0.66, -0.47, 0.47, [(0, 0.0), (1, 0.0)], 0.07, 0.02)); pr = [(0, 0.02), (0.06, 0.1), (0.2, 0.135), (0.5, 0.12), (0.85, 0.075), (1, 0.05)]
    p += [bk(ST, 0, 0.61, -0.43, 0.43, pr, 0.01, 0.008), bk(ST, 0, -0.61, -0.43, 0.43, pr, 0.01, 0.008)]
    for s in (-1, 1):
        for i in range(7):
            y0 = 0.27 - i * 0.085; a, b = ty(y0, 0.115); p.append(box('ln', SD, (s * 0.31, a, b), (0.36, 0.022, 0.012), 0, (T, s * 0.16, 0)))
    Y, Z = ty(-0.1, 0.13); p.append(tube('rb', BR, [(0.0, *ty(0.42, 0.06)), (0.01, *ty(0.1, 0.06)), (0.02, *ty(-0.44, 0.06)), (0.05, ty(-0.5, 0)[0] - 0.02, ty(-0.5, 0)[1] - 0.14)], 0.018))
    p += [box('pl', BR, (0, -0.265, 0.72), (0.5, 0.05, 0.34), 0.02)]; bolts(p, 0.5, 0.34, -0.292, 0.72); moss(p, [(0.55, 0.35, 0.13, 0.12), (-0.6, -0.3, 0.13, 0.1)], 9); group('lectern', p)
    # d) fluted column with a candle ledge, an urn and a laurel band
    f2 = lambda a, i: 1 - (0.07 * abs(sin(a * 9)) if 3 < i < 8 else 0)
    p = [box('b', SD, (0, 0, 0.09), (1.15, 1.15, 0.18), 0.03), box('b', ST, (0, 0, 0.25), (0.92, 0.92, 0.14), 0.03), lathe('c', ST, [(0.4, 0.32), (0.42, 0.38), (0.36, 0.44), (0.33, 0.5), (0.3, 0.56), (0.29, 0.95), (0.275, 1.5), (0.26, 2.0), (0.27, 2.06), (0.32, 2.1), (0.34, 2.16), (0.3, 2.2), (0, 2.2)], 108, wob=f2), box('ab', ST, (0, 0, 2.26), (0.78, 0.78, 0.12), 0.03)]
    p += [lathe('u', SD, [(0.15, 2.32), (0.16, 2.35), (0.06, 2.4), (0.07, 2.44), (0.2, 2.56), (0.25, 2.7), (0.23, 2.82), (0.16, 2.88), (0.2, 2.92), (0.17, 2.96), (0.07, 3.02), (0.05, 3.07), (0, 3.1)], 28), torus('lb', BR, (0, 0, 1.72), 0.285, 0.03, (0, 0, 0), 40)] + [sph('lv', BR, (0.31 * cos(i * pi / 9), 0.31 * sin(i * pi / 9), 1.72 + 0.035 * (-1) ** i), 0.042, (1, 1, 0.55), 8) for i in range(18)]
    p += [cyl('le', ST, (0, -0.4, 0.93), 0.27, 0.08, 32, 0.025), lathe('cb', SD, [(0.05, 0.6), (0.09, 0.68), (0.16, 0.8), (0.22, 0.89), (0, 0.89)], 20, (0, -0.36, 0)), box('pl', BR, (0, -0.31, 1.3), (0.44, 0.06, 0.42), 0.015)]; bolts(p, 0.44, 0.42, -0.343, 1.3)
    moss(p, [(-0.45, -0.42, 0.18, 0.1), (0.5, 0.3, 0.18, 0.12)], 12); group('column', p)

def garden():
    # candle in a small glass cup
    group('candle', [lathe('c', 'panel__f4e8cc', [(0.05, 0), (0.05, 0.13), (0.04, 0.142), (0.02, 0.135), (0, 0.135)], 16), cyl('w', IR, (0, 0, 0.15), 0.005, 0.03, 6, 0), lathe('d', 'panel__f4e8cc', [(0.066, 0), (0.07, 0.008), (0, 0.01)], 16), sph('dr', 'panel__f4e8cc', (0.048, -0.01, 0.09), 0.012, (1, 1, 2.6), 8)])
    # wrought iron gates between stone piers
    p = []
    for s in (-1, 1):
        x = s * 2.0; p += [box('pi', ST, (x, 0, 1.3), (0.62, 0.62, 2.6), 0.04), box('pi', SD, (x, 0, 0.16), (0.8, 0.8, 0.32), 0.04), box('pi', SD, (x, 0, 2.66), (0.8, 0.8, 0.14), 0.03), box('pi', ST, (x, 0, 2.78), (0.62, 0.62, 0.12), 0.03), sph('ba', ST, (x, 0, 3.08), 0.24, seg=20)]
    arc = [(-1.68, 0, 2.55)] + [(-1.68 * cos(i * pi / 14), 0, 2.55 + 0.95 * sin(i * pi / 14)) for i in range(1, 14)] + [(1.68, 0, 2.55)]
    p += [tube('ar', IR, arc, 0.045), tube('ar', IR, [(x * 0.88, 0, 2.55 + (z - 2.55) * 0.8) for x, y, z in arc], 0.03)]
    for i in range(1, 14, 2): a = i * pi / 14; p.append(cyl('sp', IR, (-1.6 * cos(a), 0, 2.55 + 0.85 * sin(a)), 0.014, 0.24, 8, 0, (0, -(pi / 2 - a), 0)))
    def scroll(x, z, s, r0, flip=1):
        return tube('sc', IR, [(x + s * r0 * (1 - i / 15) * cos(i * 0.75) * flip, 0, z + r0 * (1 - i / 15) * sin(i * 0.75)) for i in range(13)], 0.017)
    for i in range(5): p.append(scroll(-0.9 + i * 0.45, 2.95 + 0.22 * sin((i + 0.5) / 5 * pi), 1 if i % 2 else -1, 0.17))
    group('gateway', p)
    def leaf():
        q = [cyl('st', IR, (0.06, 0, 1.2), 0.035, 2.4, 12, 0.005), cyl('st', IR, (1.58, 0, 1.12), 0.028, 2.24, 12, 0.005)]
        for z in (0.12, 1.0, 1.95): q.append(cyl('ra', IR, (0.82, 0, z), 0.024, 1.52, 8, 0, (0, pi / 2, 0)))
        for i in range(8): x = 0.24 + i * 0.17; h = 2.25 - 0.012 * (i - 1) ** 2; q += [cyl('b', IR, (x, 0, h / 2), 0.014, h, 8, 0), cone('f', 'gold__c8963a', (x, 0, h + 0.06), 0.03, 0.14, 8)]
        for i in range(4): x = 0.4 + i * 0.34; q += [scroll(x, 1.5, 1 if i % 2 else -1, 0.13), torus('ri', IR, (x, 0, 0.56), 0.1, 0.014, (pi / 2, 0, 0), 20)]
        return q
    group('gate', leaf())
    p = [cyl('ra', IR, (0, 0, z), 0.022, 2.4, 8, 0, (0, pi / 2, 0)) for z in (0.2, 1.05)]
    for i in range(11): x = -1.1 + i * 0.22; p += [cyl('b', IR, (x, 0, 0.62), 0.014, 1.24, 8, 0), cone('f', IR, (x, 0, 1.3), 0.032, 0.15, 8)]
    p += [torus('ri', IR, (-0.99 + i * 0.22, 0, 1.14), 0.07, 0.012, (pi / 2, 0, 0), 16) for i in range(10)] + [cyl('po', IR, (-1.2, 0, 0.72), 0.045, 1.44, 10, 0.005), sph('po', 'gold__c8963a', (-1.2, 0, 1.5), 0.07, seg=12)]; group('fence', p)
    # gnarled trees
    def tree(name, seed, H, leaves):
        r = random.Random(seed); p = []
        def grow(pt, d, ln, rad, depth):
            q = [pt]; x, y, z = pt; dx, dy, dz = d
            for i in range(4):
                dx += r.uniform(-0.42, 0.42); dy += r.uniform(-0.42, 0.42); dz += r.uniform(-0.12, 0.3); m = math.sqrt(dx * dx + dy * dy + dz * dz); dx, dy, dz = dx / m, dy / m, dz / m
                x += dx * ln / 4; y += dy * ln / 4; z += dz * ln / 4; q.append((x, y, z))
            for i in range(4):
                a, b = q[i], q[i + 1]; ra, rb = rad * (1 - i * 0.11), rad * (1 - (i + 1) * 0.11); L = math.dist(a, b); from mathutils import Vector as V
                o = cyl('br', 'bark__4a3a30', [(a[k] + b[k]) / 2 for k in range(3)], ra, L * 1.16, 9 if depth < 2 else 6, 0, r2=rb); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (V(b) - V(a)).to_track_quat('Z', 'Y'); p.append(o)
                if depth < 2 and r.random() < 0.6: p.append(sph('kn', 'bark__4a3a30', a, ra * 1.18, (1, 1, 1), 9))
            if depth < 3:
                for _ in range(3 if depth < 2 else 2): a = r.uniform(0, 2 * pi); u = r.uniform(0.55, 0.95); grow(q[-1] if _ == 0 else q[3], (cos(a) * u, sin(a) * u, r.uniform(0.25, 0.9)), ln * r.uniform(0.6, 0.78), rad * 0.62, depth + 1)
            elif leaves:
                for _ in range(2): p.append(sph('lf', ('leaf__a8622a', 'leaf__c98a3a', 'leaf__7a5a2a')[r.randrange(3)], (q[-1][0] + r.uniform(-0.16, 0.16), q[-1][1] + r.uniform(-0.16, 0.16), q[-1][2] + r.uniform(-0.05, 0.12)), r.uniform(0.09, 0.17), (1, 1, 0.6), 7))
        grow((0, 0, -0.05), (0.12, 0.05, 1), H, 0.27, 0)
        for i in range(6): a = i * pi / 3 + r.uniform(-0.2, 0.2); p.append(tube('rt', 'bark__4a3a30', [(0, 0, 0.35), (0.2 * cos(a), 0.2 * sin(a), 0.16), (0.55 * cos(a), 0.55 * sin(a), 0.02), (0.85 * cos(a + 0.2), 0.85 * sin(a + 0.2), -0.05)], 0.075))
        for o in p: o.data.materials[0].name
        group(name, p)
    tree('tree_a', 4, 1.7, True); tree('tree_b', 11, 1.5, False); tree('tree_c', 23, 1.9, True)
    # low amber lantern, bench, fallen leaves, ivy stump
    p = [box('b', IR, (0, 0, 0.04), (0.3, 0.3, 0.08), 0.015), box('g', 'glow__ffb04a', (0, 0, 0.23), (0.19, 0.19, 0.28), 0.02), box('t', IR, (0, 0, 0.41), (0.3, 0.3, 0.04), 0.01), cone('r', IR, (0, 0, 0.51), 0.2, 0.16, 4, (0, 0, pi / 4)), torus('h', IR, (0, 0, 0.64), 0.06, 0.012, (pi / 2, 0, 0), 16)] + [box('p', IR, (sx * 0.115, sy * 0.115, 0.24), (0.028, 0.028, 0.34), 0) for sx in (-1, 1) for sy in (-1, 1)] + [box('x', IR, (0, sy * 0.1, 0.24), (0.014, 0.014, 0.3), 0) for sy in (-1, 1)]; group('lantern', p)
    p = [box('s', ST, (0, 0, 0.44), (1.7, 0.5, 0.12), 0.035)] + [slab('l', SD, [(-0.2, 0), (0.2, 0), (0.16, 0.12), (0.1, 0.2), (0.16, 0.3), (0.2, 0.38), (-0.2, 0.38), (-0.16, 0.3), (-0.1, 0.2), (-0.16, 0.12)], s * 0.6 - 0.09, s * 0.6 + 0.09, 0.02, 'yz') for s in (-1, 1)]; moss(p, [(0.6, 0.12, 0.5, 0.08), (-0.75, 0, 0.1, 0.1)], 3); group('bench', p)

# ------------------------------------------------------------------------------------------------ moments
WD, WL, GO, GL = 'wood__3a2418', 'wood__7a4d2c', 'gold', 'glass__dcecf6'
def furniture():
    group('table', [lathe('t', WD, [(0.94, 0.72), (0.98, 0.74), (0.98, 0.79), (0.95, 0.82), (0, 0.82)], 56), lathe('i', 'cloth__24463e', [(0.86, 0.821), (0.86, 0.828), (0, 0.828)], 56), torus('b', GO, (0, 0, 0.822), 0.88, 0.012, seg=60), lathe('p', WD, [(0.5, 0), (0.5, 0.05), (0.42, 0.09), (0.12, 0.17), (0.09, 0.3), (0.14, 0.42), (0.09, 0.55), (0.12, 0.66), (0.3, 0.72), (0, 0.72)], 28)] + [box('f', WD, (0.42 * cos(i * pi / 2 + pi / 4), 0.42 * sin(i * pi / 2 + pi / 4), 0.04), (0.34, 0.14, 0.08), 0.03, (0, 0, i * pi / 2 + pi / 4)) for i in range(4)])
    p = [lathe('b', GO, [(0.17, 0), (0.17, 0.02), (0.05, 0.05), (0.03, 0.09), (0, 0.09)], 26), tube('a', GO, [(0, 0, 0.05), (0, 0.12, 0.5), (0, 0.1, 0.95), (0, -0.18, 1.32), (0, -0.42, 1.36)], 0.02), sph('j', GO, (0, 0.11, 0.62), 0.045, seg=12), lathe('s', 'enamel__1f4a40', [(0.05, 0.16), (0.075, 0.15), (0.2, 0.02), (0.215, 0.0), (0.2, 0.006), (0.06, 0.13)], 32, (0, -0.44, 1.22)), sph('k', GO, (0, -0.44, 1.4), 0.03, seg=10)]; group('lamp', p)
    group('cup', [lathe('c', 'panel__f7f1e4', [(0.035, 0), (0.05, 0.02), (0.062, 0.09), (0.056, 0.09), (0.045, 0.03), (0, 0.025)], 22), lathe('s', 'panel__f7f1e4', [(0.03, 0), (0.1, 0.014), (0.1, 0.02), (0, 0.008)], 24, (0, 0, -0.004)), lathe('t', 'soup__7a4218', [(0.054, 0.074), (0, 0.074)], 18), torus('h', 'panel__f7f1e4', (0.074, 0, 0.05), 0.024, 0.007, (pi / 2, 0, 0), 14)])
def props():
    # Galileo: a leather and brass telescope on a turned stand, with his notebook
    p = [lathe('st', WL, [(0.2, 0), (0.2, 0.03), (0.05, 0.07), (0.035, 0.2), (0.055, 0.28), (0.03, 0.36), (0, 0.38)], 20)]
    ax = lambda t: (0.52 * t * cos(0.42), 0, 0.42 + 0.52 * t * sin(0.42)); A = (0, pi / 2 - 0.42, 0)
    p += [cyl('tb', 'leather__7a2f22', ax(0), 0.052, 0.86, 22, 0.004, A), cyl('tb', 'leather__9a4a2a', ax(-0.95), 0.042, 0.2, 20, 0.004, A)] + [cyl('r', GO, ax(t), 0.06, 0.03, 22, 0.004, A) for t in (-0.8, -0.3, 0.3, 0.82)] + [cyl('ln', GL, ax(0.84), 0.05, 0.02, 20, 0, A), box('nb', 'paper__f3e6c8', (-0.1, -0.42, 0.02), (0.44, 0.28, 0.03), 0.006, (0, 0, 0.15)), box('nb', 'leather__5a3a24', (-0.1, -0.42, 0.006), (0.47, 0.31, 0.014), 0.004, (0, 0, 0.15))]; group('telescope', p)
    # Jenner: milk pail, ivory lancet, a small cow
    p = [lathe('pa', 'wood__a8763a', [(0.15, 0), (0.19, 0.3), (0.178, 0.3), (0.14, 0.03), (0, 0.03)], 26, (-0.36, 0.05, 0)), lathe('ml', 'panel__fbf8ee', [(0.172, 0.24), (0, 0.245)], 24, (-0.36, 0.05, 0)), tube('hd', IR, [(-0.55, 0.05, 0.3), (-0.5, 0.05, 0.46), (-0.36, 0.05, 0.52), (-0.22, 0.05, 0.46), (-0.17, 0.05, 0.3)], 0.01)] + [torus('h', IR, (-0.36, 0.05, z), r, 0.01, seg=26) for z, r in ((0.07, 0.165), (0.23, 0.185))]
    C = 'fur__f3ede0'; Dk = 'fur__8a4a28'; p += [sph('b', C, (0.3, 0.05, 0.34), 0.2, (1.45, 0.82, 0.85), 22), sph('n', C, (0.55, 0.05, 0.42), 0.1, (1.2, 0.9, 1), 14), sph('hd', Dk, (0.67, 0.05, 0.47), 0.092, (1.15, 0.85, 1), 16), sph('mz', 'skin__e8b8a8', (0.765, 0.05, 0.435), 0.055, (0.9, 1.05, 0.8), 12), sph('ud', 'skin__e8b8a8', (0.2, 0.05, 0.18), 0.07, (1, 1, 0.7), 12), sph('sp', Dk, (0.24, -0.06, 0.4), 0.1, (1.2, 0.62, 0.9), 14), sph('sp', Dk, (0.36, 0.17, 0.42), 0.09, (1.2, 0.6, 0.8), 14), tube('tl', C, [(0.02, 0.05, 0.42), (-0.03, 0.05, 0.3), (-0.02, 0.05, 0.16)], 0.012), sph('tt', Dk, (-0.02, 0.05, 0.14), 0.024, seg=8)]
    for x in (0.16, 0.46):
        for y in (-0.05, 0.15): p += [cyl('lg', C, (x, y, 0.13), 0.034, 0.26, 10, 0.004), cyl('hf', IR, (x, y, 0.02), 0.036, 0.04, 10, 0.004)]
    for s in (-1, 1): p += [cone('ho', 'panel__e8dcc0', (0.65, 0.05 + s * 0.06, 0.575), 0.016, 0.08, 8, (s * -0.5, 0, 0)), sph('er', Dk, (0.62, 0.05 + s * 0.11, 0.51), 0.034, (0.6, 1.3, 0.7), 8), sph('ey', IR, (0.735, 0.05 + s * 0.058, 0.495), 0.013, seg=8)]
    p += [box('la', 'panel__efe3c8', (0.05, -0.45, 0.015), (0.26, 0.035, 0.02), 0.006, (0, 0, 0.3)), box('la', 'metal', (0.21, -0.4, 0.015), (0.1, 0.022, 0.006), 0.002, (0, 0, 0.3))]; group('jenner', p)
    # Trevithick: boiler, flywheel, chimney; the flywheel is its own part
    p = [cyl('bo', 'iron__3a4652', (0, 0, 0.42), 0.2, 0.82, 30, 0.02, (0, pi / 2, 0)), cyl('en', 'iron__2a333c', (-0.42, 0, 0.42), 0.215, 0.03, 30, 0.006, (0, pi / 2, 0)), lathe('ch', 'iron__2a333c', [(0.05, 0.42), (0.05, 0.95), (0.075, 1.02), (0.06, 1.02), (0.04, 0.95), (0, 0.9)], 18, (0.46, 0, 0)), cyl('ch', 'iron__2a333c', (0.44, 0, 0.42), 0.06, 0.1, 14, 0.006, (0, pi / 2, 0)), box('fr', WL, (0, -0.17, 0.19), (0.96, 0.06, 0.07), 0.01), box('fr', WL, (0, 0.17, 0.19), (0.96, 0.06, 0.07), 0.01), cyl('cy', GO, (-0.12, 0, 0.68), 0.075, 0.16, 20, 0.008), cyl('pr', 'metal', (-0.12, 0, 0.83), 0.016, 0.2, 10, 0)]
    p += [torus('bd', GO, (x, 0, 0.42), 0.203, 0.01, (0, pi / 2, 0), 30) for x in (-0.25, 0.05, 0.3)] + [box('ra', IR, (0, s * 0.24, 0.012), (1.5, 0.03, 0.024), 0.002) for s in (-1, 1)] + [box('sl', WL, (-0.6 + i * 0.2, 0, 0.0), (0.08, 0.6, 0.018), 0.003) for i in range(7)]
    for x in (-0.27, 0.27):
        for s in (-1, 1): p += [torus('wh', IR, (x, s * 0.24, 0.165), 0.13, 0.02, (pi / 2, 0, 0), 28), cyl('hb', GO, (x, s * 0.24, 0.165), 0.03, 0.05, 12, 0.003, (pi / 2, 0, 0))] + [cyl('sk', IR, (x, s * 0.24, 0.165), 0.008, 0.25, 6, 0, (0, a, 0)) for a in (0, pi / 3, 2 * pi / 3)]
    group('locomotive', p)
    q = [torus('fw', 'iron__7a2f22', (0, 0, 0), 0.34, 0.028, (pi / 2, 0, 0), 44), cyl('hb', GO, (0, 0, 0), 0.05, 0.07, 14, 0.004, (pi / 2, 0, 0))] + [cyl('sk', 'iron__7a2f22', (0, 0, 0), 0.012, 0.66, 8, 0, (0, i * pi / 4, 0)) for i in range(4)]; group('flywheel', q)
    # Champollion: a dark stele with three bands of writing, papers and a quill
    r = random.Random(3); out = [(-0.34, 0), (0.33, 0), (0.36, 0.12), (0.35, 0.62), (0.2, 0.76), (0.02, 0.84), (-0.2, 0.82), (-0.3, 0.7), (-0.36, 0.5)]; p = [slab('s', 'rock__3a3d46', out, -0.06, 0.07, 0.02, 'xz')]
    for row in range(15):
        z = 0.06 + row * 0.047; w = 0.31 if row < 11 else 0.31 - (row - 10) * 0.055; x = -w
        while x < w: l = r.uniform(0.012, 0.045) if row < 5 else r.uniform(0.01, 0.03) if row < 10 else r.uniform(0.018, 0.04); p.append(box('g', 'panel__cfc4a8', (x + l / 2, -0.064, z), (l, 0.006, 0.014 if row < 10 else 0.026), 0)); x += l + 0.012
    p += [box('ba', WL, (0, 0, -0.015 + 0.02), (0.86, 0.26, 0.04), 0.01), box('pa', 'paper__f3e6c8', (-0.45, -0.38, 0.008), (0.34, 0.24, 0.008), 0, (0, 0, 0.3)), box('pa', 'paper__fbf1d8', (-0.33, -0.44, 0.016), (0.34, 0.24, 0.008), 0, (0, 0, -0.12)), lathe('ink', 'glassy__1f2a44', [(0.045, 0), (0.05, 0.05), (0.02, 0.065), (0.02, 0.08), (0, 0.08)], 14, (0.42, -0.36, 0)), tube('qu', 'panel__f7f1e4', [(0.42, -0.36, 0.05), (0.47, -0.33, 0.2), (0.56, -0.27, 0.36)], 0.008), sph('qf', 'panel__f7f1e4', (0.52, -0.295, 0.29), 0.045, (0.5, 0.2, 2.2), 10)]; group('stele', p)
    # Foucault: oak gallows frame; the bob hangs as its own part from (0, 0, 1.18)
    p = [box('b', WL, (0, 0, 0.03), (0.98, 0.7, 0.06), 0.015)] + [box('p', WL, (s * 0.42, 0, 0.64), (0.06, 0.08, 1.2), 0.012) for s in (-1, 1)] + [box('t', WL, (0, 0, 1.22), (0.98, 0.1, 0.07), 0.015), lathe('sd', 'sand__e8cf98', [(0.3, 0.06), (0.32, 0.085), (0.26, 0.1), (0, 0.092)], 40)] + [cyl('pg', GO, (0.28 * cos(i * pi / 12), 0.28 * sin(i * pi / 12), 0.13), 0.008, 0.09, 8, 0) for i in range(24)] + [slab('br', WL, [(0, 0), (0.16, 0), (0, 0.18)], -0.02, 0.02, 0.004, 'xz')]; group('gallows', p)
    group('bob', [cyl('w', 'metal', (0, 0, -0.45), 0.004, 0.9, 6, 0), sph('b', GO, (0, 0, -0.94), 0.095, seg=26), torus('r', 'metal', (0, 0, -0.94), 0.096, 0.006, seg=30), cone('t', GO, (0, 0, -1.055), 0.02, 0.06, 10, (pi, 0, 0))])
    # Mendeleev: an inkstand and a samovar; the cards are dealt in the browser
    group('samovar', [lathe('s', 'copper__c98a3a', [(0.14, 0), (0.14, 0.03), (0.06, 0.07), (0.06, 0.12), (0.17, 0.2), (0.2, 0.34), (0.18, 0.46), (0.1, 0.52), (0.08, 0.55), (0.11, 0.57), (0.11, 0.6), (0.03, 0.63), (0, 0.66)], 30), tube('sp', 'copper__c98a3a', [(0.17, 0, 0.26), (0.26, 0, 0.25), (0.28, 0, 0.21)], 0.016), box('tp', 'copper__c98a3a', (0.23, 0, 0.3), (0.02, 0.07, 0.03), 0.006)] + [tube('h', 'copper__c98a3a', [(s * 0.18, 0, 0.42), (s * 0.27, 0, 0.44), (s * 0.27, 0, 0.36), (s * 0.19, 0, 0.32)], 0.012) for s in (-1,)])
    # Bell: the liquid transmitter: a speaking cone over a cup, wires and battery jars
    p = [box('b', WL, (0, 0, 0.03), (0.72, 0.42, 0.06), 0.015), box('u', WL, (0, 0.1, 0.24), (0.3, 0.06, 0.4), 0.012), box('t', WL, (0, -0.02, 0.45), (0.34, 0.3, 0.04), 0.01), lathe('co', 'copper__c98a3a', [(0.05, 0.47), (0.055, 0.5), (0.15, 0.68), (0.16, 0.69), (0.14, 0.68), (0.04, 0.5), (0, 0.5)], 30, (0, -0.04, 0)), cyl('dr', 'panel__e8dcc0', (0, -0.04, 0.465), 0.08, 0.012, 24, 0), cyl('nd', 'metal', (0, -0.04, 0.34), 0.006, 0.24, 8, 0), lathe('cp', 'metal', [(0.045, 0.06), (0.055, 0.08), (0.06, 0.17), (0.052, 0.17), (0.045, 0.09), (0, 0.09)], 20, (0, -0.04, 0))]
    for i in range(2): x = 0.5 + i * 0.2; p += [lathe('jr', GL, [(0.075, 0), (0.08, 0.02), (0.08, 0.22), (0.07, 0.22), (0.07, 0.03), (0, 0.02)], 20, (x, 0.12, 0)), cyl('ac', 'soup__5a8a9a', (x, 0.12, 0.08), 0.068, 0.12, 18, 0), cyl('zn', 'metal', (x, 0.12, 0.17), 0.018, 0.22, 10, 0)]
    p += [tube('wr', 'cloth__2f6a4a', [(0.06, -0.04, 0.12), (0.22, -0.2, 0.03), (0.42, -0.05, 0.1), (0.5, 0.12, 0.28)], 0.008), tube('wr', 'cloth__a83a2a', [(0.03, 0.1, 0.44), (0.3, 0.25, 0.5), (0.55, 0.22, 0.42), (0.7, 0.12, 0.28)], 0.008)] + [sph('sc', GO, (s * 0.3, -0.14, 0.07), 0.022, seg=10) for s in (-1, 1)]; group('telephone', p)
    # Röntgen: a pear-shaped tube on a stand wrapped in card, a coil, a small coated screen
    p = [box('b', WL, (-0.12, 0, 0.025), (0.62, 0.3, 0.05), 0.012), cyl('po', GO, (-0.36, 0, 0.2), 0.012, 0.34, 8, 0), cyl('po', GO, (0.1, 0, 0.2), 0.012, 0.34, 8, 0), lathe('tu', GL, [(0.0, -0.36), (0.03, -0.35), (0.04, -0.28), (0.09, -0.12), (0.14, 0.06), (0.14, 0.16), (0.08, 0.25), (0, 0.27)], 28, (-0.12, 0.0, 0.42)), cyl('ca', 'metal', (-0.12, 0, 0.12), 0.022, 0.03, 12, 0), box('cd', 'paper__1c1d22', (-0.12, 0.17, 0.4), (0.42, 0.02, 0.5), 0.004), box('cd', 'paper__1c1d22', (-0.34, 0.06, 0.4), (0.02, 0.24, 0.5), 0.004), cyl('co', 'copper__9a5a2a', (0.45, 0.12, 0.13), 0.1, 0.42, 26, 0.004, (0, pi / 2, 0)), cyl('ce', WL, (0.23, 0.12, 0.13), 0.125, 0.025, 22, 0.004, (0, pi / 2, 0)), cyl('ce', WL, (0.67, 0.12, 0.13), 0.125, 0.025, 22, 0.004, (0, pi / 2, 0)), tube('wr', IR, [(0.23, 0.12, 0.26), (0.1, 0.02, 0.5), (-0.05, 0, 0.6), (-0.12, 0, 0.7)], 0.007), tube('wr', IR, [(0.6, 0.02, 0.06), (0.2, -0.16, 0.03), (-0.12, -0.04, 0.05)], 0.007)]; group('xray', p)
    group('screen', [box('s', 'paper__d8dcc8', (0, 0, 0.17), (0.36, 0.02, 0.28), 0.006), box('f', WL, (0, 0.012, 0.17), (0.4, 0.02, 0.32), 0.008), box('f', WL, (0, 0.07, 0.02), (0.3, 0.16, 0.03), 0.006)])
    # Wrights: the biplane on its rail, muslin wings, struts, two propellers (their own part)
    W = 'cloth__f1e6cc'; p = []
    for z in (0.22, 0.5): p.append(slab('w', W, [(-0.72, -0.14), (0.72, -0.14), (0.74, 0.0), (0.7, 0.13), (-0.7, 0.13), (-0.74, 0.0)], z, z + 0.014, 0.004))
    for i in range(9): p += [box('rb', WL, (-0.66 + i * 0.165, 0, z + 0.017), (0.008, 0.25, 0.005), 0) for z in (0.22, 0.5)]
    for x in (-0.66, -0.4, -0.14, 0.14, 0.4, 0.66): p += [cyl('st', WL, (x, y, 0.365), 0.007, 0.28, 6, 0) for y in (-0.11, 0.1)]
    p += [slab('el', W, [(-0.24, -0.62), (0.24, -0.62), (0.24, -0.53), (-0.24, -0.53)], z, z + 0.01, 0.003) for z in (0.24, 0.36)] + [tube('bm', WL, [(s * 0.14, -0.12, 0.23), (s * 0.12, -0.4, 0.22), (s * 0.12, -0.58, 0.3)], 0.007) for s in (-1, 1)] + [box('ru', W, (s * 0.05, 0.52, 0.37), (0.008, 0.1, 0.24), 0.002) for s in (-1, 1)] + [tube('bm', WL, [(s * 0.08, 0.12, z), (s * 0.05, 0.5, z)], 0.006) for s in (-1, 1) for z in (0.28, 0.46)] + [box('en', 'iron__3a4652', (0.1, -0.02, 0.27), (0.12, 0.13, 0.07), 0.01), cyl('sd', WL, (s_ := 0.14, 0, 0.12), 0.0, 0.001, 3, 0)] + [tube('sk', WL, [(s * 0.14, -0.3, 0.19), (s * 0.14, -0.2, 0.13), (s * 0.14, 0.2, 0.13)], 0.009) for s in (-1, 1)] + [box('rl', WL, (0, 0, 0.05), (0.07, 1.5, 0.05), 0.008), box('dl', WL, (0, -0.02, 0.1), (0.4, 0.1, 0.03), 0.006), slab('dn', 'sand__e0c890', [(-0.95, -0.72), (-0.3, -0.86), (0.5, -0.8), (0.95, -0.4), (0.9, 0.5), (0.3, 0.85), (-0.6, 0.8), (-0.95, 0.2)], -0.01, 0.025, 0.012)]; group('flyer', p)
    group('prop', [slab('b', WL, [(-0.17, -0.018), (-0.1, -0.026), (0, -0.01), (0.1, -0.012), (0.17, -0.008), (0.17, 0.018), (0.1, 0.026), (0, 0.01), (-0.1, 0.012), (-0.17, 0.008)], -0.006, 0.006, 0.002, 'xz'), cyl('h', GO, (0, 0, 0), 0.016, 0.03, 10, 0, (pi / 2, 0, 0))])
    # Fleming: an oversize culture plate with a mould and its clear ring, a brass microscope
    r = random.Random(8); p = [lathe('d', GL, [(0.42, 0), (0.43, 0.02), (0.43, 0.09), (0.415, 0.09), (0.41, 0.02), (0, 0.015)], 48, (-0.14, -0.1, 0)), cyl('ag', 'agar__d9b46a', (-0.14, -0.1, 0.028), 0.4, 0.022, 48, 0)]
    for i in range(120):
        a, q = r.uniform(0, 2 * pi), 0.38 * math.sqrt(r.random()); x, y = q * cos(a), q * sin(a)
        if math.dist((x, y), (0.17, 0.12)) > 0.2: p.append(sph('c', 'panel__f7edc4', (x - 0.14, y - 0.1, 0.042), r.uniform(0.011, 0.022), (1, 1, 0.5), 8))
    p += [sph('mo', ('moss__7fae8a', 'moss__5f9a76', 'moss__a8c8a0')[i % 3], (0.03 + r.uniform(-0.06, 0.06), 0.02 + r.uniform(-0.06, 0.06), 0.045), r.uniform(0.03, 0.055), (1, 1, 0.5), 10) for i in range(16)]
    M = (0.52, 0.22); p += [box('m', IR, (*M, 0.025), (0.22, 0.28, 0.05), 0.015), tube('m', GO, [(M[0], M[1] + 0.1, 0.05), (M[0], M[1] + 0.13, 0.25), (M[0], M[1] + 0.06, 0.4)], 0.024), box('m', IR, (M[0], M[1] - 0.02, 0.17), (0.18, 0.18, 0.018), 0.004), cyl('m', GO, (M[0], M[1], 0.42), 0.032, 0.32, 18, 0.004, (0.25, 0, 0)), cyl('m', IR, (M[0], M[1] - 0.045, 0.6), 0.036, 0.05, 16, 0.004, (0.25, 0, 0)), cyl('m', IR, (M[0], M[1] + 0.045, 0.24), 0.018, 0.07, 12, 0.002, (0.25, 0, 0))]; group('petri', p)
    # Watson and Crick: metal bases and rods on a retort stand; the last turn is not yet closed
    p = [box('b', IR, (0, 0, 0.02), (0.5, 0.36, 0.04), 0.012), cyl('ro', 'metal', (0, 0, 0.6), 0.014, 1.16, 12, 0)]; A_, B_ = [], []
    for i in range(19):
        a = i * 0.36; z = 0.16 + i * 0.052; P = (0.23 * cos(a), 0.23 * sin(a), z); Q = (0.23 * cos(a + 2.4), 0.23 * sin(a + 2.4), z); A_.append(P); B_.append(Q); p.append(sph('at', 'accent__c8503a', P, 0.022, seg=8))
        if i < 14: p.append(sph('at', 'accent__c8503a', Q, 0.022, seg=8))
        if i % 2 == 0 and i < 14: m = tuple((P[k] + Q[k]) / 2 for k in range(3)); p += [tube('bs', ('metal__c9d2e0', 'copper__c98a3a')[(i // 2) % 2], [P, m], 0.014), tube('bs', ('copper__9a7a3a', 'metal__9fb0c8')[(i // 2) % 2], [m, Q], 0.014)]
    p += [tube('bb', 'metal', A_, 0.01), tube('bb', 'metal', B_[:14], 0.01)]
    for i, (c, x, y, ro) in enumerate((('paper__e8b04a', -0.52, -0.3, 0.3), ('paper__7fb0d8', -0.32, -0.42, -0.4), ('paper__e07a5a', 0.4, -0.38, 0.2), ('paper__8fc08a', 0.56, -0.2, -0.3))): p.append(slab('cb', c, [(x + 0.09 * cos(ro + k * pi / 3), y + 0.09 * sin(ro + k * pi / 3)) for k in range(6)], 0, 0.012, 0.002))
    group('helix', p)
    # Bell Burnell: a pen recorder with a long paper chart
    p = [box('b', 'enamel__5a6a6a', (0, 0.16, 0.16), (0.86, 0.36, 0.32), 0.03), box('f', 'metal', (0, -0.024, 0.2), (0.78, 0.012, 0.2), 0.004), cyl('rl', 'paper__fbf6e6', (0, 0.12, 0.37), 0.06, 0.6, 22, 0.004, (0, pi / 2, 0))] + [cyl('kn', IR, (-0.3 + i * 0.15, -0.04, 0.09), 0.026, 0.03, 14, 0.004, (pi / 2, 0, 0)) for i in range(5)] + [torus('wh', IR, (s * 0.44, 0.12, 0.37), 0.075, 0.008, (0, pi / 2, 0), 20) for s in (-1, 1)]; group('recorder', p)
    # Apollo 11: the lunar module, foil legs, an ascent stage, a pad of grey ground
    F = 'foil__d8a83a'; p = [lathe('gr', 'rock__8a8c92', [(0.72, 0), (0.7, 0.03), (0.4, 0.045), (0, 0.04)], 40)] + [torus('cr', 'rock__9a9ca2', (x, y, 0.035), q, 0.02, seg=20) for x, y, q in ((-0.45, -0.35, 0.09), (0.4, -0.42, 0.06), (0.5, 0.3, 0.1))]
    p += [cyl('ds', F, (0, 0, 0.36), 0.27, 0.2, 8, 0.012, (0, 0, pi / 8)), lathe('en', 'iron__4a4e58', [(0.1, 0.16), (0.05, 0.27), (0, 0.27)], 20), sph('as', 'panel__d8dce4', (0, 0.0, 0.6), 0.19, (1.05, 0.95, 0.85), 10), box('as', 'panel__c2c8d4', (0, -0.14, 0.58), (0.2, 0.1, 0.2), 0.02), box('ht', IR, (0, -0.196, 0.53), (0.09, 0.01, 0.1), 0.004), cyl('dk', 'metal', (0, 0, 0.79), 0.05, 0.05, 14, 0.004), lathe('an', 'panel__f4f6fb', [(0.0, 0.0), (0.05, 0.012), (0.07, 0.04)], 18, (0.16, 0.05, 0.78)), cyl('an', 'metal', (0.16, 0.05, 0.74), 0.006, 0.1, 6, 0)]
    for s in (-1, 1): p.append(slab('wn', IR, [(s * 0.03, 0.62), (s * 0.12, 0.66), (s * 0.05, 0.72)], -0.198, -0.188, 0, 'xz'))
    for i in range(4):
        a = i * pi / 2 + pi / 4; c, s = cos(a), sin(a); p += [tube('lg', F, [(0.24 * c, 0.24 * s, 0.42), (0.38 * c, 0.38 * s, 0.24), (0.47 * c, 0.47 * s, 0.06)], 0.014), tube('lg', F, [(0.25 * c, 0.25 * s, 0.28), (0.42 * c, 0.42 * s, 0.16)], 0.009), lathe('pd', F, [(0.02, 0.07), (0.065, 0.05), (0.07, 0.04), (0, 0.035)], 16, (0.47 * c, 0.47 * s, 0))]
    for i in range(6): p.append(cyl('ld', 'metal', (0.0, -0.36, 0.1 + i * 0.05), 0.004, 0.08, 6, 0, (0, pi / 2, 0)))
    group('eagle', p)

def build(which):
    B.reset()
    for fn in ((monuments, garden) if which == 'makers' else (furniture, props)): fn()
    B.export(which + '.glb')
if __name__ == '__main__':
    for w in (sys.argv[1:] or ['makers', 'moments']): build(w)
