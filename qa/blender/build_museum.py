"""T36: the Lab's one furniture kit. Every walkable room uses these models; a room only changes the theme (materials and colours).
Run: <venv-with-bpy>/bin/python qa/blender/build_museum.py      writes assets/3d/museum.glb
Base at z = 0, front faces -y, one unit = 40 px, an explorer is about 1.25 units tall, a seat is 0.42 high, a table top 0.74.
Theme roles the browser recolours: frame (main wood, iron or stone), frame2 (its darker partner), trim (metal), cloth (upholstery, ropes),
shade (lamp shades), pot, fur, fur2. Fixed roles: glow, glass, leaf, leafDark, trunk, soil, paper."""
import bpy, bmesh, math, os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_rooms_r2 as R2
from build_rooms_r2 import B, box, cyl, sph, torus, group, mesh, lathe, slab, tube
from mathutils import Vector, noise
pi, sin, cos = math.pi, math.sin, math.cos
def tube(name, role, pts, r, res=6):
    """A lighter tube than the room kits use: 6 sides when thin, 8 when thick, and only as many rings as the bend needs."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 2 if r > 0.024 else 1; cu.resolution_u = 1 if len(pts) == 2 else 3
    if len(pts) == 2: sp = cu.splines.new('POLY'); sp.points.add(1)   # a NURBS of two points comes out empty
    else: sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1); sp.use_endpoint_u = True; sp.order_u = 3
    for i, q in enumerate(pts): sp.points[i].co = (*q, 1)
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH'); return B.finish(B.active(), role)
def box(name, role, loc, size, bevel=0.06, rot=(0, 0, 0)):
    o = B.box(name, role, loc, size, bevel, rot)
    if min(size) < 0.12 and o.modifiers: o.modifiers[0].segments = 1 if min(size) < 0.03 else 2
    return o
def torus(name, role, loc, R, r, rot=(0, 0, 0), seg=40):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=max(12, int(seg * 0.8)), minor_segments=6 if r < 0.02 else 10)
    return B.finish(B.active(), role)
F, F2, TR, CL = 'frame', 'frame2', 'trim', 'cloth'

def blade(role, base, yaw, L, w, rise, droop, n=4, fold=0.18, prof=None):
    """One solid, curved leaf: a diamond section swept along an arc that rises and droops."""
    v, f = [], []; c, s = cos(yaw), sin(yaw)
    for i in range(n + 1):
        u = i / n; r = L * u; z = rise * u * L - droop * u * u * L; q = (prof(u) if prof else sin(pi * min(1, 0.08 + u * 0.95)) ** 0.8) * w / 2
        for a, h in ((-q, q * fold), (0, 0.012), (q, q * fold), (0, -0.012)): v.append((base[0] + c * r - s * a, base[1] + s * r + c * a, base[2] + z + h))
    for i in range(n):
        for k in range(4): f.append((i * 4 + k, i * 4 + (k + 1) % 4, (i + 1) * 4 + (k + 1) % 4, (i + 1) * 4 + k))
    f += [(0, 1, 2, 3), tuple(n * 4 + k for k in range(4))]; return mesh('lf', role, v, f)

def lump(role, c, r, seed, sub=2, amp=0.2, sq=0.9):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1, location=(0, 0, 0)); o = B.active()
    for v in o.data.vertices:
        d = v.co.normalized(); k = 1 + amp * noise.noise(d * 1.7 + Vector((seed * 3.1, 0, 0))) + amp * 0.55 * noise.noise(d * 4.2 + Vector((0, seed * 1.7, 0))); v.co = Vector((d.x * r * k + c[0], d.y * r * k + c[1], d.z * r * k * sq + c[2]))
    return B.finish(o, role)

def turned(role, x, y, h, r=0.05, z=0, seg=14):
    return lathe('lg', role, [(r * 0.75, 0), (r * 0.95, 0.03 * h), (r * 0.7, 0.1 * h), (r * 0.8, 0.18 * h), (r * 1.15, 0.4 * h), (r * 0.72, 0.62 * h), (r * 1.1, 0.7 * h), (r * 0.8, 0.76 * h), (r * 1.2, 0.84 * h), (r * 1.2, h)], seg, (x, y, z))

def seating():
    # bench: curved slatted seat and back between two cast ends with scrolled arms
    p = []
    for i, (y, z) in enumerate([(-0.24, 0.425), (-0.115, 0.415), (0.01, 0.413), (0.135, 0.42)]): p.append(box('sl', F, (0, y, z), (1.86, 0.105, 0.045), 0.018))
    for y, z, a in ((0.245, 0.56, -0.2), (0.275, 0.7, -0.2), (0.305, 0.84, -0.2)): p.append(box('bk', F, (0, y, z), (1.86, 0.045, 0.108), 0.018, (a, 0, 0)))
    for s in (-1, 0, 1):
        x = s * 0.86; p += [tube('e', F2, [(x, -0.3, 0), (x, -0.27, 0.2), (x, -0.25, 0.385), (x, 0.05, 0.37), (x, 0.2, 0.42), (x, 0.27, 0.62), (x, 0.33, 0.93)], 0.03, 9), tube('e2', F2, [(x, 0.36, 0), (x, 0.28, 0.2), (x, 0.16, 0.38)], 0.03, 9)]
        if s: p += [tube('arm', F2, [(x, 0.26, 0.64), (x, 0.05, 0.69), (x, -0.2, 0.68), (x, -0.31, 0.62), (x, -0.27, 0.55), (x, -0.22, 0.59)], 0.028, 9), tube('ap', F2, [(x, -0.25, 0.39), (x, -0.23, 0.52), (x, -0.2, 0.67)], 0.022, 9), tube('sc', F2, [(x, -0.26, 0.15), (x, -0.1, 0.1), (x, 0.08, 0.17), (x, 0.06, 0.28), (x, -0.03, 0.25)], 0.017, 6)]
        for y in (-0.3, 0.36): p.append(lathe('ft', F2, [(0.05, 0), (0.05, 0.02), (0.025, 0.05), (0, 0.05)], 12, (x, y, 0)))
    for x in (-0.86, 0.86):
        for y in (-0.24, 0.135): p.append(sph('b', TR, (x, y, 0.452), 0.017, (1, 1, 0.6), 10))
        for y, z in ((0.225, 0.565), (0.285, 0.845)): p.append(sph('b', TR, (x, y, z), 0.017, seg=10))
    group('bench', p)
    group('cushion', [box('c', CL, (0, -0.055, 0.475), (1.66, 0.42, 0.09), 0.042)] + [tube('pi', TR, [(-0.8, y, 0.475), (0.8, y, 0.475)], 0.009) for y in (-0.262, 0.152)] + [sph('bt', TR, (-0.55 + i * 0.55, -0.055, 0.518), 0.02, (1, 1, 0.5), 10) for i in range(3)])
    # chair: turned legs, a bowed back with splats, a stuffed seat
    p = [box('se', F, (0, 0, 0.375), (0.5, 0.48, 0.07), 0.028), box('cu', CL, (0, -0.01, 0.435), (0.45, 0.43, 0.085), 0.04)]
    for x in (-0.2, 0.2): p += [turned(F2, x, -0.19, 0.36, 0.034), tube('bl', F2, [(x, 0.22, 0), (x, 0.195, 0.2), (x, 0.2, 0.42), (x * 1.04, 0.25, 0.72), (x * 1.02, 0.29, 0.98)], 0.027, 9), sph('fn', TR, (x * 1.02, 0.295, 1.0), 0.032, seg=12), tube('st', F2, [(x, -0.19, 0.16), (x, 0.2, 0.16)], 0.016)]
    p += [tube('st', F2, [(-0.2, 0, 0.16), (0.2, 0, 0.16)], 0.016), box('tp', F, (0, 0.285, 0.93), (0.42, 0.045, 0.13), 0.02, (-0.14, 0, 0)), box('pd', CL, (0, 0.235, 0.7), (0.3, 0.05, 0.25), 0.024, (-0.14, 0, 0)), box('rl', F, (0, 0.215, 0.53), (0.4, 0.035, 0.05), 0.014, (-0.14, 0, 0))] + [sph('n', TR, (sx * 0.19, -0.232, 0.415), 0.012, seg=8) for sx in (-1, -0.5, 0, 0.5, 1)]
    group('chair', p)
    for nm, h, r in (('stool', 0.42, 0.21), ('barstool', 0.74, 0.21)):
        p = [cyl('s', F, (0, 0, h - 0.055), r, 0.05, 28, 0.016), lathe('c', CL, [(r * 0.96, h - 0.03), (r * 1.02, h), (r * 0.94, h + 0.035), (r * 0.5, h + 0.052), (0, h + 0.054)], 28), torus('ri', TR, (0, 0, h - 0.028), r * 1.0, 0.009, seg=28), torus('ft', TR, (0, 0, h * 0.42), 0.185, 0.013, seg=28)]
        for i in range(4): a = i * pi / 2 + pi / 4; p += [tube('l', F2, [(cos(a) * 0.12, sin(a) * 0.12, h - 0.07), (cos(a) * 0.175, sin(a) * 0.175, h * 0.42), (cos(a) * 0.235, sin(a) * 0.235, 0)], 0.022, 9)]
        group(nm, p)
    # armchair: rolled arms, wings, a buttoned back
    p = [box('b', CL, (0, 0, 0.25), (0.92, 0.82, 0.24), 0.07), box('cu', CL, (0, -0.06, 0.42), (0.6, 0.66, 0.17), 0.075), box('bk', CL, (0, 0.33, 0.78), (0.72, 0.2, 0.86), 0.09, (-0.13, 0, 0))]
    for s in (-1, 1): p += [box('ar', CL, (s * 0.41, -0.02, 0.44), (0.18, 0.76, 0.34), 0.07), cyl('rl', CL, (s * 0.42, -0.03, 0.62), 0.105, 0.78, 22, 0.04, (pi / 2, 0, 0)), cyl('ro', TR, (s * 0.42, -0.425, 0.62), 0.045, 0.02, 16, 0.006, (pi / 2, 0, 0)), box('wg', CL, (s * 0.4, 0.22, 0.9), (0.12, 0.32, 0.52), 0.055, (-0.08, 0, s * 0.16))] + [lathe('ft', F2, [(0.03, 0), (0.05, 0.05), (0.035, 0.09), (0.05, 0.14)], 12, (s * 0.36, y, 0)) for y in (-0.33, 0.32)]
    p += [sph('bt', TR, (x, 0.215 + 0.13 * (z - 0.78), z), 0.02, (1, 0.6, 1), 10) for z in (0.7, 0.92, 1.1) for x in (-0.2, 0, 0.2)]
    group('armchair', p)

def tables():
    group('table_round', [lathe('t', F, [(0, 0.69), (0.56, 0.69), (0.6, 0.7), (0.62, 0.72), (0.6, 0.745), (0, 0.745)], 44), torus('tr', TR, (0, 0, 0.72), 0.612, 0.012, seg=44), lathe('c', F2, [(0.09, 0.1), (0.075, 0.18), (0.11, 0.3), (0.06, 0.42), (0.085, 0.5), (0.06, 0.55), (0.2, 0.68), (0.2, 0.69)], 24)] + [tube('l', F2, [(cos(a) * 0.05, sin(a) * 0.05, 0.22), (cos(a) * 0.22, sin(a) * 0.22, 0.17), (cos(a) * 0.36, sin(a) * 0.36, 0.045)], 0.038, 9) for a in (pi / 4 + i * pi / 2 for i in range(4))] + [sph('f', TR, (cos(a) * 0.37, sin(a) * 0.37, 0.04), 0.042, seg=12) for a in (pi / 4 + i * pi / 2 for i in range(4))])
    p = [box('t', F, (0, 0, 0.715), (3.4, 1.2, 0.055), 0.024), box('ap', F2, (0, 0, 0.635), (3.14, 0.96, 0.11), 0.02), box('in', TR, (0, -0.483, 0.61), (3.1, 0.012, 0.014), 0.004), tube('st', F2, [(-1.42, 0, 0.14), (1.42, 0, 0.14)], 0.03, 9)]
    for x in (-1.46, 0, 1.46):
        for y in (-0.42, 0.42): p += [turned(F2, x, y, 0.6, 0.062)]
        p.append(tube('cx', F2, [(x, -0.42, 0.14), (x, 0.42, 0.14)], 0.026, 9))
    group('table_long', p)
    p = [box('t', F, (0, 0, 0.715), (2.4, 0.95, 0.055), 0.024), box('le', CL, (0, -0.06, 0.744), (1.2, 0.62, 0.008), 0.003), box('ap', F2, (0, 0.05, 0.63), (2.16, 0.74, 0.12), 0.02)]
    for s in (-1, 1):
        p.append(box('pe', F2, (s * 0.88, 0.03, 0.375), (0.5, 0.74, 0.55), 0.024)); p.append(box('pl', F, (s * 0.88, 0.03, 0.05), (0.56, 0.8, 0.1), 0.024))
        for i in range(3): z = 0.2 + i * 0.17; p += [box('dr', F, (s * 0.88, -0.352, z), (0.42, 0.03, 0.145), 0.014), sph('kn', TR, (s * 0.88, -0.385, z), 0.02, seg=10)]
        p.append(box('bp', F, (s * 0.88, 0.408, 0.37), (0.4, 0.02, 0.42), 0.01))
    p += [box('md', F, (0, 0.418, 0.55), (1.1, 0.02, 0.2), 0.01), box('dr', F, (0, -0.33, 0.63), (0.9, 0.03, 0.1), 0.012)] + [sph('kn', TR, (x, -0.36, 0.63), 0.017, seg=10) for x in (-0.25, 0.25)]
    group('desk', p)
    # counter: 2.6 long, panelled front, brass foot rail, the same for reception, returns, cafe and tickets
    p = [box('b', F2, (0, 0.04, 0.5), (2.46, 0.62, 0.92), 0.02), box('k', F2, (0, 0, 0.05), (2.52, 0.66, 0.1), 0.02), box('t', F, (0, 0, 1.0), (2.72, 0.86, 0.075), 0.03), box('mo', TR, (0, -0.02, 0.945), (2.56, 0.7, 0.022), 0.008)]
    for i in range(5):
        x = -0.98 + i * 0.49; p += [box('fr', F, (x, -0.285, 0.5), (0.43, 0.035, 0.76), 0.014), box('pa', F2, (x, -0.3, 0.5), (0.29, 0.03, 0.6), 0.012), box('pi', F, (x, -0.314, 0.5), (0.2, 0.02, 0.5), 0.012)]
    for x in (-1.26, 1.26): p += [box('pi', F, (x, -0.16, 0.5), (0.13, 0.42, 0.9), 0.022), box('cp', TR, (x, -0.16, 0.87), (0.15, 0.44, 0.03), 0.008)]
    p += [tube('rl', TR, [(-1.2, -0.45, 0.17), (1.2, -0.45, 0.17)], 0.02, 9)] + [tube('br', TR, [(x, -0.3, 0.17), (x, -0.45, 0.17)], 0.014) for x in (-1.1, 0, 1.1)]
    group('counter', p)
    p = [lathe('c', F, [(0.27, 0), (0.28, 0.035), (0.2, 0.07), (0.07, 0.13), (0.055, 0.22), (0.085, 0.36), (0.05, 0.5), (0.05, 0.74), (0.09, 0.82), (0.09, 0.88)], 24), torus('r', TR, (0, 0, 0.36), 0.083, 0.012, seg=22), box('d', F, (0, 0, 0.99), (0.98, 0.7, 0.05), 0.02, (0.42, 0, 0)), box('bk', F2, (0, 0.005, 0.96), (0.86, 0.58, 0.05), 0.015, (0.42, 0, 0)), box('lp', TR, (0, -0.335, 0.885), (0.98, 0.035, 0.075), 0.014, (0.42, 0, 0))]
    group('lectern', p)

def lights():
    g = 'glow__ffe2a4'
    p = [lathe('b', TR, [(0.13, 0), (0.135, 0.018), (0.1, 0.034), (0.03, 0.05), (0.02, 0.06)], 24), tube('n', TR, [(0, 0, 0.04), (0, 0.02, 0.24), (0, 0.03, 0.42), (0, -0.03, 0.53), (0, -0.13, 0.52)], 0.014, 9), sph('j', TR, (0, 0.022, 0.24), 0.026, seg=12), lathe('sh', 'shade', [(0.165, 0.375), (0.172, 0.382), (0.15, 0.45), (0.085, 0.51), (0.035, 0.53), (0.03, 0.545), (0, 0.545)], 28, (0, -0.14, 0)), torus('ri', TR, (0, -0.14, 0.38), 0.168, 0.007, seg=28), sph('bu', g, (0, -0.14, 0.405), 0.062, seg=14), tube('pc', TR, [(0.05, -0.17, 0.4), (0.055, -0.18, 0.3)], 0.004), sph('pb', TR, (0.055, -0.18, 0.295), 0.011, seg=8)]
    group('lamp', p)
    p = [lathe('b', F2, [(0.2, 0), (0.21, 0.05), (0.15, 0.1), (0.16, 0.2), (0.09, 0.32), (0.06, 0.42), (0.05, 1.0), (0.07, 1.06), (0.045, 1.14), (0.04, 2.15), (0.075, 2.22), (0.04, 2.3)], 18), torus('r1', TR, (0, 0, 0.32), 0.09, 0.014, seg=20), torus('r2', TR, (0, 0, 1.06), 0.07, 0.012, seg=20), tube('x', F2, [(-0.22, 0, 2.06), (0.22, 0, 2.06)], 0.018, 9)] + [sph('xb', TR, (s * 0.23, 0, 2.06), 0.03, seg=10) for s in (-1, 1)]
    for i in range(6): a = i * pi / 3; p.append(tube('rb', F2, [(cos(a) * 0.1, sin(a) * 0.1, 2.34), (cos(a) * 0.165, sin(a) * 0.165, 2.68)], 0.011))
    p += [lathe('gl', 'glass__fff1cf', [(0.09, 2.33), (0.152, 2.67)], 6), sph('bu', g, (0, 0, 2.5), 0.075, (1, 1, 1.35), 14), lathe('cap', F2, [(0.21, 2.67), (0.215, 2.7), (0.12, 2.8), (0.05, 2.86), (0.03, 2.92), (0, 2.92)], 18), torus('cr', TR, (0, 0, 2.68), 0.205, 0.012, seg=24), sph('fi', TR, (0, 0, 2.95), 0.036, seg=12), lathe('cu', TR, [(0.05, 2.28), (0.11, 2.31), (0.1, 2.34), (0, 2.34)], 18)]
    group('lamppost', p)
    p = [lathe('b', F2, [(0.15, 0), (0.155, 0.025), (0.125, 0.05), (0.12, 0.06), (0, 0.06)], 20), lathe('gl', 'glass__fff1cf', [(0.1, 0.06), (0.108, 0.18), (0.1, 0.3)], 20), lathe('cp', F2, [(0.14, 0.3), (0.145, 0.32), (0.08, 0.39), (0.05, 0.4), (0.055, 0.43), (0, 0.44)], 20), torus('h', TR, (0, 0, 0.485), 0.055, 0.01, (pi / 2, 0, 0), 22), torus('r', TR, (0, 0, 0.305), 0.142, 0.009, seg=24)]
    for i in range(4): a = i * pi / 2 + pi / 4; p.append(tube('ps', F2, [(cos(a) * 0.125, sin(a) * 0.125, 0.04), (cos(a) * 0.135, sin(a) * 0.135, 0.18), (cos(a) * 0.125, sin(a) * 0.125, 0.31)], 0.01))
    group('lantern', p); group('flame', [lathe('fl', 'glow__ffc46a', [(0, 0.075), (0.032, 0.1), (0.038, 0.14), (0.018, 0.2), (0, 0.245)], 12)])
    group('pendant', [tube('rd', F2, [(0, 0, 0.4), (0, 0, 2.4)], 0.012), lathe('sh', 'shade', [(0.32, 0.0), (0.33, 0.012), (0.29, 0.12), (0.17, 0.24), (0.08, 0.3), (0.06, 0.38), (0, 0.4)], 32), torus('ri', TR, (0, 0, 0.006), 0.324, 0.011, seg=34), lathe('cl', TR, [(0.07, 0.3), (0.075, 0.34), (0.04, 0.42), (0, 0.43)], 18), sph('bu', g, (0, 0, 0.075), 0.095, seg=16)])
    group('candle', [lathe('d', TR, [(0.095, 0.0), (0.1, 0.012), (0.085, 0.014), (0.035, 0.012), (0.03, 0.03), (0, 0.03)], 22), torus('hd', TR, (0.115, 0, 0.022), 0.024, 0.006, (pi / 2, 0, 0), 16), lathe('c', 'wax__fbf1dc', [(0.034, 0.02), (0.035, 0.17), (0.028, 0.182), (0.012, 0.174), (0, 0.174)], 16, wob=lambda a, i: 1 + (0.09 * sin(a * 3 + 1) if i in (1, 2) else 0)), sph('dr', 'wax__fbf1dc', (0.034, 0.008, 0.115), 0.011, (0.7, 0.7, 2.6), 8), sph('dr', 'wax__fbf1dc', (-0.02, 0.029, 0.13), 0.009, (0.7, 0.7, 2.4), 8), cyl('w', F2, (0, 0, 0.185), 0.004, 0.03, 6, 0)])

def ropes():
    group('stanchion', [lathe('p', TR, [(0.18, 0), (0.185, 0.02), (0.16, 0.045), (0.06, 0.065), (0.032, 0.09), (0.027, 0.78), (0.045, 0.8), (0.045, 0.86), (0.028, 0.88), (0.028, 0.9)], 16), sph('b', TR, (0, 0, 0.94), 0.052, seg=14), torus('r', F2, (0, 0, 0.022), 0.183, 0.01, seg=28), torus('h', TR, (0, 0, 0.82), 0.058, 0.008, seg=20)])

def plants():
    rnd = random.Random(5); p = [lathe('pt', 'pot', [(0.2, 0), (0.21, 0.02), (0.27, 0.36), (0.3, 0.38), (0.305, 0.45), (0.28, 0.46), (0.265, 0.4), (0, 0.4)], 28), torus('rm', TR, (0, 0, 0.375), 0.281, 0.01, seg=30), lathe('so', 'soil', [(0.27, 0.4), (0.15, 0.425), (0, 0.43)], 18)]
    for i in range(7):   # stems, each ending in a fan of broad leaves
        a = i * 2.4; h = 0.55 + (i * 37 % 5) * 0.13; r = 0.08 + (i % 3) * 0.05; tx, ty, tz = cos(a) * r * 2.0, sin(a) * r * 2.0, 0.42 + h
        p.append(tube('sm', 'trunk', [(cos(a) * 0.05, sin(a) * 0.05, 0.4), (cos(a) * r, sin(a) * r, 0.42 + h * 0.55), (tx, ty, tz)], 0.015))
        for j in range(4): p.append(blade('leaf' if (i + j) % 3 else 'leafDark', (tx, ty, tz - j * 0.07), a + (j - 1.5) * 1.25 + rnd.uniform(-0.2, 0.2), 0.44 + rnd.uniform(-0.05, 0.08), 0.25, 0.95 - j * 0.28, 0.75, 4))
    group('plant', p)
    def tree(name, H, lumps, leaves, roots=5):
        p = [tube('tk', 'trunk', [(0, 0, 0), (0.05, 0.02, H * 0.35), (-0.03, 0.03, H * 0.7), (0, 0, H)], 0.095, 9), lathe('fl', 'trunk', [(0.2, -0.02), (0.15, 0.05), (0.11, 0.16), (0.09, 0.3)], 12, wob=lambda a, i: 1 + (0.22 * cos(a * roots) if i < 2 else 0))]
        for i in range(4): a = i * 1.7 + 0.4; p.append(tube('br', 'trunk', [(0, 0, H * (0.62 + i * 0.08)), (cos(a) * 0.2, sin(a) * 0.2, H * (0.8 + i * 0.07)), (cos(a) * 0.42, sin(a) * 0.42, H * (0.98 + i * 0.06))], 0.034))
        for i, (x, y, z, r) in enumerate(lumps):
            p.append(lump('leaf' if i % 3 else 'leafDark', (x, y, z), r, i + 2, 2))
            for j in range(leaves):   # leaf tips break the outline, so the crown reads as foliage and not as a stone
                u = 1 - (j + 0.5) / leaves * 1.55; a = j * 2.4 + i; q = math.sqrt(max(0, 1 - u * u)); d = (cos(a) * q, sin(a) * q, u)
                p.append(blade('leaf' if (i + j) % 2 else 'leafDark', (x + d[0] * r * 0.86, y + d[1] * r * 0.86, z + d[2] * r * 0.8), a + 0.25 * sin(j), r * 0.46, r * 0.24, 0.35 + u * 0.75, 0.55, 2))
        group(name, p)
    tree('tree', 1.15, [(0, 0, 1.72, 0.58), (0.46, 0.1, 1.42, 0.42), (-0.44, 0.16, 1.46, 0.44), (0.05, -0.42, 1.4, 0.4), (-0.02, 0.42, 1.5, 0.4), (0.1, 0.02, 2.14, 0.38)], 20)
    p = [lathe('tk', 'trunk', [(0.14, -0.02), (0.1, 0.08), (0.075, 0.3), (0.05, 1.0), (0.02, 1.9)], 12)]
    for i in range(5):   # skirts of drooping boughs
        z = 0.42 + i * 0.36; R0 = 0.78 - i * 0.145; n = 13 - i
        p.append(lathe('sk', 'leafDark' if i % 2 else 'leaf', [(R0 * 0.78, z), (R0 * 0.62, z + 0.07), (R0 * 0.16, z + 0.5), (0, z + 0.55)], 20, wob=lambda a, k: 1 + (0.09 * cos(a * n) if k < 2 else 0)))
        for j in range(n): a = j / n * 2 * pi + i * 0.3; p.append(blade('leaf' if (i + j) % 2 else 'leafDark', (cos(a) * R0 * 0.28, sin(a) * R0 * 0.28, z + 0.26), a, R0 * 0.78, R0 * 0.34, -0.12, 0.42, 3))
    group('pine', p)
    p = [lump('leaf' if i % 2 else 'leafDark', c, r, i + 11, 2, 0.24) for i, (c, r) in enumerate([((0, 0, 0.26), 0.34), ((0.3, 0.06, 0.2), 0.25), ((-0.28, 0.08, 0.21), 0.26), ((0.05, -0.2, 0.17), 0.22)])]
    for j in range(34): u = 1 - (j + 0.5) / 34 * 1.0; a = j * 2.4; q = math.sqrt(max(0, 1 - u * u)); p.append(blade('leaf' if j % 2 else 'leafDark', (cos(a) * q * 0.42, sin(a) * q * 0.3, 0.14 + u * 0.38), a, 0.17, 0.09, 0.3 + u * 0.6, 0.5, 2))
    group('bush', p)
    p = []
    for j in range(16): a = j * 2.4; r = 0.06 + 0.075 * math.sqrt(j) * 1.1; p.append(blade('leaf' if j % 2 else 'leafDark', (cos(a) * r, sin(a) * r, 0.0), a, 0.2, 0.07, 0.9, 0.6, 2))
    for j in range(9):
        a = j * 2.4 + 0.5; r = 0.09 * math.sqrt(j + 0.3) * 1.2; h = 0.2 + (j * 7 % 5) * 0.025; x, y = cos(a) * r, sin(a) * r
        p += [tube('s', 'leafDark', [(x, y, 0), (x * 1.1, y * 1.1, h)], 0.007), sph('c', 'glow2__ffd76a', (x * 1.1, y * 1.1, h + 0.008), 0.02, (1, 1, 0.7), 8)] + [blade(('petal', 'petal2')[j % 2], (x * 1.1, y * 1.1, h), k * 2 * pi / 5 + j, 0.075, 0.05, 0.5, 0.35, 2) for k in range(5)]
    group('flowers', p)

def extras():
    p = []   # an open book, ruled pages lifting from the spine
    for s in (-1, 1):
        v, f = [], []; n = 7
        for i in range(n + 1): u = i / n; z = 0.03 + 0.05 * sin(u * pi * 0.78) * (1 - u * 0.35); v += [(s * u * 0.27, -0.19, z), (s * u * 0.27, 0.19, z), (s * u * 0.27, 0.19, 0.016), (s * u * 0.27, -0.19, 0.016)]
        for i in range(n): f += [tuple(i * 4 + q for q in (0, 1)) + tuple((i + 1) * 4 + q for q in (1, 0)), (i * 4 + 1, i * 4 + 2, i * 4 + 6, i * 4 + 5), (i * 4 + 3, i * 4, i * 4 + 4, i * 4 + 7), (i * 4 + 2, i * 4 + 3, i * 4 + 7, i * 4 + 6)]
        f += [(0, 1, 2, 3), tuple(n * 4 + q for q in range(4))]; p.append(mesh('pg', 'paper__fbf1d8', v, f))
        for j in range(7): p.append(box('ln', 'ink__8a7a62', (s * 0.13, 0.13 - j * 0.042, 0.0825), (0.17, 0.007, 0.002), 0, (0, s * 0.02, 0)))
    p += [box('cv', CL, (0, 0, 0.009), (0.6, 0.43, 0.018), 0.006), box('rb', TR, (0.015, -0.2, 0.062), (0.022, 0.12, 0.004), 0.001)]
    group('openbook', p)
    p = []
    for i, (w, d, r, x) in enumerate([(0.42, 0.3, 0.1, 0), (0.38, 0.28, -0.18, 0.01), (0.34, 0.25, 0.3, -0.015)]):
        z = i * 0.078; ro = (CL, 'cloth2', 'cloth3')[i]; p += [box('c', ro, (x, 0, z + 0.006), (w, d, 0.012), 0.005, (0, 0, r)), box('c', ro, (x, 0, z + 0.069), (w, d, 0.012), 0.005, (0, 0, r)), box('pg', 'paper__f3e6c8', (x + 0.008 * cos(r), 0, z + 0.0375), (w - 0.03, d - 0.03, 0.052), 0.004, (0, 0, r)), box('sp', ro, (x - cos(r) * (w / 2 - 0.006), -sin(r) * (w / 2 - 0.006), z + 0.0375), (0.014, d, 0.07), 0.006, (0, 0, r)), box('gd', TR, (x - cos(r) * (w / 2 + 0.001), -sin(r) * (w / 2 + 0.001), z + 0.0375), (0.004, d * 0.7, 0.012), 0.001, (0, 0, r))]
    group('books', p)
    p = [lathe('b', F, [(0.44, 0), (0.45, 0.04), (0.36, 0.08), (0.1, 0.16), (0.07, 0.26), (0.1, 0.4), (0.06, 0.52), (0.08, 0.6), (0, 0.6)], 28), torus('r', TR, (0, 0, 0.4), 0.098, 0.012, seg=22), torus('hz', F, (0, 0, 1.35), 0.75, 0.034, seg=52), torus('hz2', TR, (0, 0, 1.385), 0.75, 0.01, seg=52)]
    a0 = 0.41; p += [torus('md', TR, (0, 0, 1.35), 0.7, 0.02, (pi / 2, a0, 0), 52)] + [sph('pl', TR, (s * sin(a0) * 0.7, 0, 1.35 + s * cos(a0) * 0.7), 0.04, seg=12) for s in (-1, 1)]
    p += [tube('ar', F, [(cos(a) * 0.05, sin(a) * 0.05, 0.56), (cos(a) * 0.5, sin(a) * 0.5, 0.72), (cos(a) * 0.72, sin(a) * 0.72, 1.05), (cos(a) * 0.75, sin(a) * 0.75, 1.34)], 0.028, 9) for a in (0.6, 0.6 + 2 * pi / 3, 0.6 + 4 * pi / 3)]
    group('globestand', p)
    # the museum cat, curled up asleep
    p = [lump('fur', (0, 0, 0.13), 0.235, 3, 3, 0.05, 0.62), sph('hq', 'fur', (-0.13, 0.05, 0.13), 0.15, (1, 1, 0.85), 20), sph('hd', 'fur', (0.19, -0.13, 0.125), 0.108, (1.05, 1, 0.9), 22), sph('mz', 'fur3', (0.262, -0.205, 0.1), 0.042, (1, 1, 0.8), 14), sph('ns', 'nose__c97a78', (0.293, -0.236, 0.112), 0.012, seg=8)]
    for s in (-1, 1): p += [mesh('er', 'fur2', [(0.19 + s * 0.028 * 0.7 - 0.02, -0.13 + s * 0.028, 0.2), (0.19 + s * 0.09 * 0.7 - 0.02, -0.13 + s * 0.09, 0.175), (0.16 + s * 0.06 * 0.7, -0.1 + s * 0.06, 0.19), (0.185 + s * 0.066 * 0.7 - 0.01, -0.13 + s * 0.066, 0.29)], [(0, 1, 2), (0, 1, 3), (1, 2, 3), (2, 0, 3)], bevel=0.006), tube('ey', 'ink__3a2a20', [(0.245 + s * 0.02, -0.16 - 0.02 * -s * 1.6, 0.14), (0.26 + s * 0.02, -0.175 + 0.02 * s * 1.6, 0.132), (0.255 + s * 0.045, -0.165 + 0.045 * s * 0.9, 0.14)], 0.005)]
    p += [tube('tl', 'fur2', [(-0.24, 0.02, 0.09), (-0.25, -0.17, 0.06), (-0.08, -0.28, 0.055), (0.1, -0.27, 0.055), (0.2, -0.26, 0.06)], 0.042, 12), sph('tt', 'fur3', (0.2, -0.26, 0.06), 0.044, seg=14), sph('pw', 'fur3', (0.13, -0.22, 0.05), 0.045, (1.3, 0.9, 0.7), 14)]
    for x in (-0.14, -0.05, 0.04): p.append(tube('sp', 'fur2', [(x, -0.15, 0.22), (x - 0.01, 0, 0.283), (x, 0.14, 0.225)], 0.014))
    group('cat', p)
    # fountain: two bowls on a turned stem; the browser adds the moving water
    p = [lathe('b', F, [(1.28, 0), (1.34, 0.05), (1.3, 0.12), (1.3, 0.34), (1.38, 0.38), (1.38, 0.46), (1.2, 0.47), (1.16, 0.4), (1.14, 0.14), (0, 0.14)], 56), torus('r', TR, (0, 0, 0.42), 1.375, 0.016, seg=60), lathe('w', 'water', [(1.15, 0.37), (0, 0.37)], 48), lathe('s', F, [(0.34, 0.14), (0.3, 0.3), (0.16, 0.44), (0.13, 0.62), (0.2, 0.76), (0.12, 0.88), (0.2, 0.98), (0.6, 1.08), (0.68, 1.16), (0.66, 1.2), (0.58, 1.16), (0.2, 1.08), (0.1, 1.1), (0.08, 1.35), (0.13, 1.42), (0.3, 1.48), (0.34, 1.54), (0.3, 1.55), (0.06, 1.49), (0.05, 1.62), (0, 1.66)], 36), lathe('w2', 'water', [(0.6, 1.16), (0.1, 1.16)], 36), sph('f', TR, (0, 0, 1.7), 0.07, seg=16)]
    for i in range(12): a = i * pi / 6; p.append(sph('sh', F2, (cos(a) * 1.315, sin(a) * 1.315, 0.23), 0.085, (0.5, 0.5, 1), 12))
    group('fountain', p)

if __name__ == '__main__':
    B.reset()
    for fn in (seating, tables, lights, ropes, plants, extras): fn()
    B.export('museum.glb')
