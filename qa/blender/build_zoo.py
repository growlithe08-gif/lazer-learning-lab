"""T37: the zoo's own kit: entrance gate, booths, viewing bays, rockwork, dens, planting. Run: <venv-with-bpy>/bin/python qa/blender/build_zoo.py -> assets/3d/zoo.glb
Same conventions as build_museum.py (base z = 0, front faces -y, an explorer is 1.25 tall). Benches, lamps, trees, fountain come from the shared museum kit.
References: the user's zoo photographs of 17 December 2026 (sweeping timber canopy, stone archways, sunken habitats with cliffs and water, glass bays)."""
import bpy, math, os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_museum as M
from build_museum import B, box, tube, torus, blade, lump, lathe, slab, mesh, group, cyl, sph
from mathutils import Vector, noise
pi, sin, cos = math.pi, math.sin, math.cos
RK, RD, TB, TD, ST = 'mossrock__978b78', 'mossrock__7c7264', 'timber__8a6040', 'timber__5e3f28', 'steel__59626f'
SH, GL, DK, GO = 'shingle__6e5140', 'glass__cfeaf2', 'pane__1c2430', 'gold'
def n3(x, y, z): return noise.noise(Vector((x, y, z)))

def rock(name, w, h, d, seed, nx=13, nf=11, role=RK):
    """A rock face lofted over its top: ledges in the strata, cracks between blocks, open at the sides so that pieces overlap."""
    v, f = [], []; prof = [(-1.0, i / nf) for i in range(nf + 1)] + [(-0.55, 1.03), (-0.1, 1.05), (0.4, 0.98), (0.6, 0.5), (0.6, 0.0)]
    for i in range(nx + 1):
        x = (i / nx - 0.5) * w; top = 1 + 0.2 * n3(x * 0.55 + seed, 3, seed) + 0.1 * n3(x * 1.7, seed, 1)
        for j, (y, u) in enumerate(prof):
            z = u * h * top; led = math.floor(z * 2.3 + n3(x * 0.6, seed, 5) * 1.2) * 0.13; Y = y * d
            if y == -1.0: Y = -d * (1 - 0.42 * u) + led * 0.35 + 0.26 * d * n3(x * 0.9 + seed * 3, z * 1.3, 2) + 0.13 * d * n3(x * 2.6, z * 2.8, seed)
            v.append((x + 0.09 * n3(z * 2, x, seed), Y, max(0, z) if 0 < j < len(prof) - 1 else 0))
    m = len(prof)
    for i in range(nx):
        for j in range(m - 1): f.append((i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1))
    return mesh('rk', role, v, f)
def boulder(role, c, r, seed, sq=0.72, sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1, location=(0, 0, 0)); o = B.active()
    for p in o.data.vertices:
        d = p.co.normalized(); q = 1 + 0.26 * n3(d.x * 1.4 + seed, d.y * 1.4, d.z * 1.4) + 0.1 * n3(d.x * 3.6, d.y * 3.6 + seed, d.z * 3.6); q = min(q, 1.1); p.co = Vector((d.x * r * q + c[0], d.y * r * q + c[1], max(-0.05, d.z * r * q * sq) + c[2]))
    return B.finish(o, role)
def rocks():
    for i, s in enumerate((1.3, 4.7, 8.2)): group('cliff_' + 'abc'[i], [rock('r', 3.7, 3.1 + i * 0.35, 1.0, s)] + [boulder(RD, (-1.2 + i * 0.9, -1.15, 0), 0.42, i + 3, 0.7, 2)])
    for i, s in enumerate((2.1, 6.4)): group('bank_' + 'ab'[i], [rock('r', 3.6, 2.75, 0.5, s, 11, 8, RD)])
    for i, r in enumerate((0.55, 0.85, 1.2)): group('boulder_' + 'abc'[i], [boulder(RK if i % 2 else RD, (0, 0, 0), r, i * 3 + 1)] + ([boulder(RK, (r * 0.95, -r * 0.35, 0), r * 0.42, i + 9, 0.8, 2)] if i else []))
    p = [boulder(RK, (-1.25, 0.1, 0), 0.95, 4, 1.35), boulder(RK, (1.25, 0.1, 0), 0.9, 6, 1.4), boulder(RD, (0, 0.95, 0), 1.35, 8, 1.1), boulder(RK, (0, 0.2, 1.25), 1.35, 11, 0.42), box('dk', DK, (0, 0.05, 0.6), (1.35, 0.2, 1.25), 0.02), slab('st', RD, [(-1.5, -1.0), (1.4, -1.1), (1.6, -0.2), (-1.6, -0.2)], 0, 0.1, 0.03)]
    group('den', p)
def wood():
    p = [tube('t', 'bark__6e5238', [(-1.35, 0, 0.2), (-0.4, 0.05, 0.25), (0.5, -0.04, 0.22), (1.35, 0.02, 0.24)], 0.21, 9), cyl('c', 'timber__c9a878', (-1.36, 0, 0.2), 0.2, 0.03, 16, 0, (0, pi / 2, 0)), cyl('c', 'timber__c9a878', (1.36, 0.02, 0.24), 0.2, 0.03, 16, 0, (0, pi / 2, 0)), tube('b', 'bark__6e5238', [(0.35, 0, 0.35), (0.55, -0.15, 0.7), (0.5, -0.2, 0.95)], 0.07)] + [lump('moss__5f7f3f', (-0.8 + i * 0.55, 0.03, 0.41), 0.16, i + 2, 2, 0.3, 0.35) for i in range(4)]
    group('log', p)
    p = [tube('t', 'bark__7a6048', [(0, 0, 0), (0.08, 0.03, 0.9), (-0.06, 0, 1.8), (0.12, 0.05, 2.7)], 0.16, 9)]   # a bare climbing tree
    for i, (z, a, L) in enumerate([(0.9, 0.3, 1.1), (1.35, 2.5, 1.25), (1.75, 4.4, 1.0), (2.1, 1.2, 0.95), (2.4, 3.4, 0.8)]): p.append(tube('b', 'bark__7a6048', [(0, 0, z), (cos(a) * L * 0.5, sin(a) * L * 0.5, z + 0.18), (cos(a) * L, sin(a) * L, z + 0.42), (cos(a + 0.25) * L * 1.22, sin(a + 0.25) * L * 1.22, z + 0.78)], 0.075 - i * 0.006))
    group('snag', p)
    p = []   # climbing frame: two decks on trunks, a ramp, ropes, a tyre and a hammock
    for x, y, h in ((-1.1, -0.5, 1.5), (-1.1, 0.5, 1.6), (0.1, -0.55, 2.4), (0.15, 0.5, 2.5), (1.35, 0, 2.2)): p.append(tube('p', 'bark__7a6048', [(x, y, 0), (x + 0.03, y, h * 0.5), (x, y, h)], 0.085, 9))
    for (x, y, z, w, d) in ((-0.5, 0, 1.05, 1.5, 1.25), (0.62, 0, 1.85, 1.15, 1.1)):
        n = int(w / 0.17)
        for i in range(n): p.append(box('d', TB, (x - w / 2 + 0.085 + i * 0.17, y, z), (0.15, d, 0.055), 0.015))
        p += [tube('j', TD, [(x - w / 2, y + s * d * 0.36, z - 0.07), (x + w / 2, y + s * d * 0.36, z - 0.07)], 0.05) for s in (-1, 1)]
    p += [tube('r', 'bark__7a6048', [(-2.1, 0.1, 0), (-1.2, 0.05, 1.05)], 0.09), tube('rp', 'rope__c9b07a', [(0.15, -0.5, 2.3), (0.75, -0.6, 1.95), (1.35, 0, 2.05)], 0.022), tube('rp', 'rope__c9b07a', [(1.35, 0, 1.6), (1.35, -0.32, 1.1)], 0.018), torus('ty', 'tyre__20242e', (1.35, -0.34, 0.85), 0.22, 0.075, (0, pi / 2, 0.2), 24)]
    p.append(mesh('hm', 'rope__d8c493', [(-1.1 + 1.2 * u / 6, -0.55 + 0.36 * w, 1.5 - 0.42 * sin(pi * u / 6) - 0.05 * abs(w)) for u in range(7) for w in (-1, 0, 1)], [(u * 3 + w, u * 3 + w + 1, u * 3 + w + 4, u * 3 + w + 3) for u in range(6) for w in range(2)] + [(u * 3 + w + 3, u * 3 + w + 4, u * 3 + w + 1, u * 3 + w) for u in range(6) for w in range(2)]))
    group('climber', p)
def barriers():
    p = [box('k', RD, (0, 0, 0.09), (3.2, 0.36, 0.2), 0.05)]   # visitor rail: posts, cables, a broad leaning cap
    for x in (-1.5, -0.5, 0.5, 1.5): p += [box('p', TD, (x, 0, 0.55), (0.1, 0.12, 0.86), 0.02), sph('b', GO, (x, -0.07, 0.86), 0.018, seg=8)]
    p += [box('c', TB, (0, -0.04, 1.0), (3.24, 0.26, 0.06), 0.022, (0.12, 0, 0))] + [tube('w', ST, [(-1.6, 0, z), (1.6, 0, z)], 0.012) for z in (0.34, 0.52, 0.7, 0.86)]
    group('rail', p)
    p = [box('k', RD, (0, 0, 0.13), (3.2, 0.4, 0.28), 0.05), box('g', GL, (0, 0, 0.98), (3.12, 0.03, 1.42), 0), box('c', TB, (0, 0, 1.72), (3.24, 0.13, 0.08), 0.025)] + [box('p', ST, (x, 0, 0.98), (0.05, 0.07, 1.5), 0.012) for x in (-1.58, 0, 1.58)]
    group('glassrail', p)
    p = [rock('k', 3.3, 0.55, 0.32, 12.5, 9, 4, RD), box('g', GL, (0, 0, 1.75), (3.06, 0.04, 2.5), 0)] + [box('p', TD, (x, 0, 1.75), (0.16, 0.26, 2.62), 0.03) for x in (-1.58, 1.58)] + [box('t', TB, (0, -0.02, 3.1), (3.4, 0.42, 0.2), 0.04), box('t2', TD, (0, -0.1, 2.93), (3.3, 0.3, 0.1), 0.02), box('m', ST, (0, -0.02, 1.75), (0.035, 0.05, 2.5), 0.008), box('gl', 'glow__cfefff', (0, 0.12, 2.86), (2.9, 0.05, 0.03), 0)]
    group('glasswall', p)
    p = [box('p', TD, (0, 0.03, 0.42), (0.09, 0.09, 0.84), 0.02), box('b', TB, (0, -0.05, 0.92), (0.62, 0.05, 0.42), 0.02, (0.75, 0, 0)), box('f', DK, (0, -0.078, 0.945), (0.54, 0.012, 0.34), 0.004, (0.75, 0, 0)), box('l', GO, (0, -0.2, 0.83), (0.5, 0.012, 0.03), 0.003, (0.75, 0, 0))]
    group('plaque', p)
    p = [box('pl', TB, (0, -0.66 + i * 0.19, 0.06), (3.2, 0.175, 0.06), 0.014) for i in range(8)] + [tube('j', TD, [(x, -0.72, -0.02), (x, 0.72, -0.02)], 0.05) for x in (-1.3, 0, 1.3)]
    group('deck', p)
    p = [box('p', TD, (x, 0, 0.5), (0.09, 0.09, 1.0), 0.02) for x in (-1.55, 0, 1.55)] + [tube('r', 'rope__c9b07a', [(-1.55 + s * 1.55, 0, z), (-0.78 + s * 1.55, 0, z - 0.1), (s * 1.55, 0, z)], 0.024) for z in (0.55, 0.92) for s in (0, 1)] + [sph('k', GO, (x, 0, 1.03), 0.055, seg=10) for x in (-1.55, 0, 1.55)]
    group('roperail', p)
    p = [box('p', TB, (x, 0, 0.62), (0.13, 0.13, 1.24), 0.03) for x in (-1.5, 0, 1.5)] + [tube('r', TB, [(-1.62, 0.02, z), (1.62, 0.02, z + 0.02 * s)], 0.055) for z, s in ((0.42, 1), (0.78, -1), (1.1, 1))]
    group('fence', p)
def planting():
    r = random.Random(3)
    group('reeds', [tube('s', 'leaf', [(x, y, 0), (x * 1.15, y * 1.15, h)], 0.012) for x, y, h in ((r.uniform(-.28, .28), r.uniform(-.2, .2), r.uniform(.7, 1.2)) for _ in range(9))] + [cyl('c', 'bark__7a4a2c', (x, y, h), 0.032, 0.2, 8, 0) for x, y, h in ((-0.2, 0.05, 1.1), (0.1, -0.12, 1.2), (0.24, 0.12, 1.0))] + [blade('leafDark', (cos(i * 2.4) * 0.1, sin(i * 2.4) * 0.1, 0), i * 2.4, 0.5, 0.06, 2.0, 1.1, 3) for i in range(9)])
    group('fern', [blade('leaf' if i % 2 else 'leafDark', (0, 0, 0.04), i * 2 * pi / 11, 0.72, 0.17, 0.95, 0.95, 5) for i in range(11)] + [blade('leaf', (0, 0, 0.05), i * 2 * pi / 6 + 0.3, 0.45, 0.13, 1.7, 1.1, 4) for i in range(6)])
    group('grass', [blade('leaf' if i % 3 else 'leafDark', (cos(i * 2.4) * 0.05 * (i % 5), sin(i * 2.4) * 0.05 * (i % 5), 0), i * 2.4, 0.4 + 0.1 * (i % 4), 0.045, 2.1, 1.2, 3) for i in range(20)])
    p = []
    for i in range(8): a = i * 2.4; x, y = cos(a) * 0.07 * i ** 0.8, sin(a) * 0.07 * i ** 0.8; h = 2.0 + (i * 7 % 5) * 0.22; p.append(tube('c', 'cane__9fae5a', [(x, y, 0), (x * 1.2, y * 1.2, h * 0.6), (x * 1.6, y * 1.6, h)], 0.035)); p += [blade('leaf' if (i + j) % 2 else 'leafDark', (x * (1.2 + j * 0.07), y * (1.2 + j * 0.07), h * (0.55 + j * 0.1)), a + j * 1.9, 0.4, 0.09, 0.5, 1.0, 3) for j in range(5)]
    group('bamboo', p)
    p = [tube('t', 'bark__8a7050', [(0, 0, 0), (0.1, 0, 0.9), (0.02, 0.03, 1.9), (0.16, 0.02, 2.8)], 0.1, 9)] + [torus('r', 'bark__6e5a3e', (0.02 + 0.08 * sin(i), 0, 0.3 + i * 0.32), 0.1, 0.014, seg=12) for i in range(8)] + [blade('leaf' if i % 2 else 'leafDark', (0.16, 0.02, 2.8), i * 2 * pi / 11, 1.45, 0.34, 0.75, 1.15, 6) for i in range(11)] + [sph('n', 'bark__7a4a2c', (0.16 + cos(i * 2.1) * 0.12, sin(i * 2.1) * 0.12, 2.7), 0.075, seg=10) for i in range(3)]
    group('palm', p)
    p = [tube('t', 'bark__7a5c40', [(0, 0, 0), (0.1, 0.04, 0.8), (-0.08, 0, 1.5)], 0.11, 9)]   # umbrella acacia
    for i in range(5): a = i * 1.26 + 0.2; p += [tube('b', 'bark__7a5c40', [(-0.04, 0, 1.35), (cos(a) * 0.5, sin(a) * 0.5, 1.95), (cos(a) * 1.0, sin(a) * 1.0, 2.2)], 0.045), lump('leaf' if i % 2 else 'leafDark', (cos(a) * 0.95, sin(a) * 0.95, 2.3), 0.72, i + 3, 2, 0.25, 0.28)] + [blade('leaf' if (i + j) % 2 else 'leafDark', (cos(a) * 0.95 + cos(j) * 0.55, sin(a) * 0.95 + sin(j) * 0.55, 2.36), j, 0.25, 0.12, 0.3, 0.5, 2) for j in range(7)]
    p.append(lump('leaf', (0, 0, 2.48), 0.8, 9, 2, 0.25, 0.3)); group('acacia', p)
    def rib(x, y, z0, h, r0): return lathe('c', 'leaf', [(r0 * 0.9, 0), (r0, 0.1), (r0, h * 0.8), (r0 * 0.75, h * 0.94), (0, h)], 20, (x, y, z0), wob=lambda a, i: 1 + 0.1 * cos(a * 10))
    group('cactus', [rib(0, 0, 0, 1.7, 0.2), tube('a', 'leaf', [(0.1, 0, 0.7), (0.42, 0, 0.72), (0.46, 0, 1.25)], 0.11, 9), tube('a', 'leaf', [(-0.1, 0, 0.95), (-0.38, 0, 0.98), (-0.42, 0, 1.4)], 0.1, 9), sph('f', 'petal__f2a0b8', (0, 0, 1.72), 0.07, seg=8), sph('f', 'petal__f2a0b8', (0.46, 0, 1.36), 0.05, seg=8)])
    group('lily', [cyl('l', 'leafDark' if i % 2 else 'leaf', (cos(i * 2.4) * 0.32 * (i ** 0.5), sin(i * 2.4) * 0.32 * (i ** 0.5), 0.01), 0.2 + 0.05 * (i % 3), 0.02, 16, 0.005) for i in range(6)] + [blade('petal__fbe6ee', (0.05, 0.03, 0.02), i * pi / 4, 0.13, 0.07, 0.9, 0.5, 2) for i in range(8)])
def sil(pts, x, z, s, role='copper__a8743a', flip=1): return slab('sl', role, [(x + flip * a * s, z + b * s) for a, b in pts], -0.06, 0.06, 0.02, 'xz')
ELE = [(-1.0, 0), (-0.72, 0), (-0.7, 0.42), (-0.2, 0.4), (-0.18, 0), (0.1, 0), (0.14, 0.45), (0.42, 0.62), (0.6, 0.55), (0.72, 0.2), (0.8, 0.02), (0.92, 0.06), (0.86, 0.3), (0.88, 0.62), (0.78, 0.95), (0.5, 1.12), (0.2, 1.02), (-0.4, 1.12), (-0.88, 0.95), (-1.05, 0.6)]
GIR = [(-0.5, 0), (-0.38, 0), (-0.34, 0.75), (0.1, 0.8), (0.16, 0), (0.28, 0), (0.34, 0.95), (0.62, 1.75), (0.92, 1.8), (0.95, 1.92), (0.7, 2.04), (0.66, 2.2), (0.6, 2.2), (0.56, 2.04), (0.44, 1.9), (0.16, 1.2), (-0.46, 1.02), (-0.58, 0.6), (-0.66, 0.35), (-0.6, 0.35), (-0.5, 0.6)]
LIO = [(-0.9, 0), (-0.74, 0), (-0.64, 0.36), (-0.06, 0.38), (0.16, 0), (0.32, 0), (0.34, 0.4), (0.62, 0.52), (0.9, 0.5), (0.96, 0.66), (0.82, 0.8), (0.74, 0.98), (0.46, 1.04), (0.24, 0.86), (-0.6, 0.78), (-0.84, 0.72), (-1.25, 0.5), (-1.4, 0.72), (-1.5, 0.68), (-1.3, 0.36), (-0.92, 0.5)]
CRA = [(-0.03, 0), (0.03, 0), (0.05, 0.6), (0.3, 0.72), (0.36, 1.1), (0.56, 1.18), (0.78, 1.12), (0.56, 1.3), (0.34, 1.28), (0.22, 1.02), (0.0, 0.94), (-0.3, 1.5), (-0.36, 1.0), (-0.75, 1.15), (-0.5, 0.75), (-0.1, 0.62)]
def gate():
    p = []; L = 8.6
    for s in (-1, 1):   # stone lodges with ticket windows, planted roofs and timber fascias
        x = s * 5.9; p += [rock('w', 4.6, 3.0, 0.35, 20 + s, 13, 9, RK)]; bpy.ops.object.select_all(action='DESELECT'); o = p[-1]
        for v in o.data.vertices: v.co = Vector((v.co.x + x, v.co.y - 0.75, v.co.z))
        p += [box('b', RD, (x, 0.35, 1.45), (4.5, 1.9, 2.9), 0.08), box('ro', TD, (x, 0.0, 3.05), (5.0, 3.1, 0.2), 0.05), box('fa', TB, (x, -1.56, 3.06), (5.06, 0.08, 0.34), 0.03)]
        for i in (-1, 1):
            wx = x + i * 1.05; p += [box('fr', TB, (wx, -1.1, 1.55), (1.5, 0.22, 1.36), 0.04), box('op', DK, (wx, -1.16, 1.55), (1.24, 0.16, 1.1), 0.01), box('gl', GL, (wx, -1.25, 1.7), (1.2, 0.02, 0.78), 0), box('co', TB, (wx, -1.36, 0.98), (1.6, 0.5, 0.09), 0.03), box('li', 'glow__ffe2a4', (wx, -1.25, 2.08), (1.1, 0.03, 0.04), 0), box('ti', ST, (wx + 0.3, -1.3, 1.1), (0.3, 0.22, 0.16), 0.03)] + [tube('br', TD, [(wx + j * 0.6, -1.15, 0.6), (wx + j * 0.6, -1.5, 0.93)], 0.03) for j in (-1, 1)]
        for i in range(9): p.append(lump('leaf' if i % 2 else 'leafDark', (x - 2.1 + i * 0.53, -0.9 + 0.5 * (i % 3), 3.2), 0.34, i + 5, 2, 0.3, 0.6)); p += [blade('leaf' if (i + j) % 2 else 'leafDark', (x - 2.1 + i * 0.53, -1.35, 3.18), -pi / 2 + (j - 1) * 0.7, 0.55, 0.12, 0.35, 1.9, 3) for j in range(3)]
        for x2 in (3.45, 8.3): p += [boulder(RK, (s * x2, -1.5, 0), 0.5, x2, 1.2, 2)]
    Z = lambda x: 5.0 + 0.95 * (x / L) ** 2 + 0.12 * sin(x * 0.7)   # a wide, upswept canopy
    n = 30; v, f = [], []
    for i in range(n + 1):
        x = -L + 2 * L * i / n; e = 0.35 * (1 - abs(x) / L)
        for y, dz in ((-2.5 - e, 0.0), (0, 0.32), (2.1, 0.1), (2.1, -0.06), (0, 0.16), (-2.5 - e, -0.16)): v.append((x, y, Z(x) + dz))
    for i in range(n):
        for k in range(6): f.append((i * 6 + k, i * 6 + (k + 1) % 6, (i + 1) * 6 + (k + 1) % 6, (i + 1) * 6 + k))
    f += [tuple(range(6)), tuple(n * 6 + k for k in range(6))]; p.append(mesh('can', SH, v, f, smooth=False))
    for i in range(27): x = -L + 0.35 + i * (2 * L - 0.7) / 26; p.append(tube('raf', TB, [(x, -2.75, Z(x) - 0.2), (x, 0, Z(x) + 0.08), (x, 2.0, Z(x) - 0.12)], 0.055))
    for y in (-2.0, 0.0, 1.7): p.append(tube('bm', ST, [(x, y, Z(x) - 0.24 + (0.2 if y == 0 else 0)) for x in (-8.2, -5.5, -2.8, 0, 2.8, 5.5, 8.2)], 0.1, 9))
    for s in (-1, 1):   # raking tree-trunk columns in pairs on stone feet
        for bx, by, tx, ty in ((3.15, -1.7, 4.4, -2.0), (3.15, -1.7, 1.7, -2.0), (3.15, 1.3, 4.3, 1.7), (3.15, 1.3, 1.8, 1.7)): p.append(tube('col', 'bark__8a6848', [(s * bx, by, 0.3), (s * (bx + tx) / 2 * 1.01, (by + ty) / 2, 2.6), (s * tx, ty, Z(tx) - 0.25)], 0.15, 9))
        for by in (-1.7, 1.3): p.append(boulder(RD, (s * 3.15, by, 0), 0.55, by + s * 2, 0.8, 2))
        g = 0.6   # iron gates standing open
        for i in range(9): u = i / 8; X, Yy = s * (2.95 - 0.35 * u), 0.3 + 1.9 * u; p += [tube('gb', 'iron__20262f', [(X, Yy, 0.1), (X, Yy, 2.3 + 0.35 * sin(u * pi))], 0.022), sph('gs', GO, (X, Yy, 2.36 + 0.35 * sin(u * pi)), 0.04, (1, 1, 1.7), 8)]
        p += [tube('gr', 'iron__20262f', [(s * 2.95, 0.3, z), (s * 2.6, 2.2, z)], 0.032) for z in (0.25, 1.2, 2.1)]
    for q, x, k, fl in ((GIR, 0.3, 1.15, 1), (ELE, -2.5, 1.3, 1), (LIO, 2.9, 1.15, -1), (CRA, 5.2, 1.0, -1), (CRA, -5.3, 1.05, 1)): p.append(sil(q, x, Z(x) + 0.3, k, 'copper__a8743a', fl))
    p.append(box('sb', TD, (0, -2.55, 4.45), (5.6, 0.14, 0.95), 0.05)); p += [tube('sh', ST, [(x, -2.5, 4.9), (x, -2.4, 5.2)], 0.025) for x in (-2.4, 2.4)]
    for x in (-1.5, -0.5, 0.5, 1.5):   # turnstiles
        p += [cyl('ts', ST, (x, 0.2, 0.5), 0.09, 1.0, 14, 0.02), box('tc', TB, (x, 0.2, 1.03), (0.26, 0.5, 0.08), 0.03)] + [tube('ta', ST, [(x, 0.2, 0.72), (x + 0.36 * cos(a), 0.2 + 0.36 * sin(a), 0.72 + 0.05)], 0.018) for a in (0.2, 2.3, 4.4)]
    group('gate', p)
def booth(kind):
    p = [rock('ba', 3.5, 0.95, 0.22, {'cafe': 31, 'shop': 37, 'map': 41, 'tickets': 47}[kind], 11, 4, RK)]
    for v in p[0].data.vertices: v.co.y -= 0.9
    p += [box('bb', RD, (0, 0.1, 0.45), (3.3, 2.0, 0.9), 0.05), box('ct', TB, (0, -1.02, 0.98), (3.7, 0.7, 0.09), 0.035), box('fl', TD, (0, 0.2, 0.92), (3.1, 1.7, 0.05), 0.01)]
    for x in (-1.6, 1.6):
        for y in (-1.0, 1.05): p.append(tube('po', 'bark__8a6848', [(x, y, 0.5), (x * 1.01, y, 1.6), (x, y, 2.75)], 0.09, 9))
        p += [tube('kn', TD, [(x, -1.0, 2.1), (x * 0.68, -1.0, 2.62)], 0.045), tube('kn', TD, [(x, -1.0, 2.1), (x, -1.55, 2.56)], 0.045)]
    for i in range(15): p.append(box('wl', TB if i % 2 else 'timber__7c5538', (-1.5 + i * 0.214, 1.06, 1.85), (0.2, 0.06, 1.85), 0.012))
    for s in (-1, 1): p += [box('sw', TB if i % 2 else 'timber__7c5538', (s * 1.6, 0.45 + i * 0.2, 1.85), (0.06, 0.19, 1.85), 0.012) for i in range(4)]
    def Z(x, y): u = max(abs(x) / 2.35, abs(y) / 1.95); return 2.72 + 1.25 * (1 - u) ** 0.85 + 0.12 * max(0, u - 0.8) * 5   # hipped roof, kicked up at the eaves
    N = 12; v = [((i / N * 2 - 1) * 2.35, (j / N * 2 - 1) * 1.95, 0) for i in range(N + 1) for j in range(N + 1)]; v = [(x, y, Z(x, y)) for x, y, _ in v]; w = N + 1
    f = []
    for i in range(N):
        for j in range(N):   # split each cell along the hip, so the four slopes meet in a clean line
            a, b, c, d = i * w + j, (i + 1) * w + j, (i + 1) * w + j + 1, i * w + j + 1; f += [(a, b, c), (a, c, d)] if (i < N / 2) == (j < N / 2) else [(a, b, d), (b, c, d)]
    m = len(v); v += [(x, y, z - 0.11) for x, y, z in v]; f += [tuple(reversed([q + m for q in t])) for t in f]
    edge = [i * w for i in range(w)] + [N * w + j for j in range(1, w)] + [i * w + N for i in range(N - 1, -1, -1)] + [j for j in range(N - 1, 0, -1)]; f += [(edge[k], edge[k] + m, edge[(k + 1) % len(edge)] + m, edge[(k + 1) % len(edge)]) for k in range(len(edge))]
    p.append(mesh('rf', SH, v, f, smooth=False)); p += [lump('moss__5f7f3f', (x, y, Z(x, y) + 0.02), 0.3, i + 3, 2, 0.35, 0.22) for i, (x, y) in enumerate(((-1.4, -1.2), (0.9, 0.9), (1.6, -0.6), (-0.4, 1.3), (-1.8, 0.5)))]
    p += [tube('rt', TD, [(x, -1.5, 2.66), (x, -2.02, 2.66)], 0.035) for x in [-2.0 + i * 0.5 for i in range(9)]] + [cyl('fi', GO, (0, 0, 4.05), 0.05, 0.3, 12, 0.01), sph('fi', GO, (0, 0, 4.25), 0.09, seg=12)]
    p += [box('sg', TD, (0, -1.72, 2.42), (2.5, 0.09, 0.46), 0.04)] + [tube('sh', ST, [(x, -1.72, 2.6), (x, -1.6, 2.85)], 0.014) for x in (-1.1, 1.1)]
    for x in (-1.45, 1.45): p += [tube('lh', ST, [(x, -1.6, 2.64), (x, -1.6, 2.36)], 0.008), lathe('la', 'glow__ffd08a', [(0, 0), (0.07, 0.03), (0.08, 0.14), (0.05, 0.2), (0, 0.2)], 12, (x, -1.6, 2.14)), lathe('lc', ST, [(0.11, 0.2), (0.03, 0.28), (0, 0.29)], 12, (x, -1.6, 2.13))]
    for z in (1.5, 1.95, 2.35): p.append(box('sf', TB, (0, 0.88, z), (2.95, 0.3, 0.045), 0.012))
    r = random.Random(kind)
    if kind == 'cafe':
        p += [box('em', ST, (-0.95, -0.85, 1.24), (0.62, 0.42, 0.4), 0.05), cyl('eg', 'glass__dfe9ef', (-0.8, -0.85, 1.55), 0.1, 0.22, 14, 0.01), box('ek', DK, (-0.95, -1.07, 1.2), (0.46, 0.03, 0.12), 0.01), cyl('cs', TB, (0.55, -0.95, 1.05), 0.24, 0.03, 22, 0.01), lathe('dm', 'glass__dfe9ef', [(0.23, 0), (0.22, 0.12), (0.12, 0.23), (0, 0.25)], 22, (0.55, -0.95, 1.07)), sph('dk', GO, (0.55, -0.95, 1.34), 0.025, seg=8)] + [torus('pa', 'bread__c98a48', (0.55 + 0.11 * cos(i * 1.57), -0.95 + 0.11 * sin(i * 1.57), 1.1), 0.05, 0.025, seg=12) for i in range(4)]
        for z in (1.52, 1.97): p += [lathe('cu', ('paint__f4ede0', 'paint__3f7f8a', 'paint__c8683a')[i % 3], [(0.045, 0), (0.06, 0.02), (0.065, 0.13), (0.055, 0.13), (0.05, 0.02), (0, 0.02)], 12, (-1.25 + i * 0.21, 0.86, z)) for i in range(13)]
        p += [box('mb', DK, (0.95, -1.18, 1.42), (0.5, 0.03, 0.62), 0.01, (0.18, 0, 0)), box('mf', TB, (0.95, -1.16, 1.42), (0.58, 0.03, 0.7), 0.01, (0.18, 0, 0))]
    elif kind == 'shop':
        cols = ['fur__c98a4a', 'fur__e8dcc8', 'fur__7a6a5a', 'fur__4a4a52', 'fur__d8a860', 'fur__9ab0c0']
        def plush(x, y, z, c, s=1): return [sph('b', c, (x, y, z + 0.1 * s), 0.1 * s, (1, 0.9, 1.1), 12), sph('h', c, (x, y - 0.02, z + 0.25 * s), 0.08 * s, seg=12), sph('e', c, (x - 0.06 * s, y, z + 0.32 * s), 0.028 * s, seg=8), sph('e', c, (x + 0.06 * s, y, z + 0.32 * s), 0.028 * s, seg=8), sph('m', 'fur__f1e6d4', (x, y - 0.085 * s, z + 0.235 * s), 0.035 * s, seg=8)] + [sph('f', c, (x + q * 0.07 * s, y - 0.08 * s, z + 0.03 * s), 0.035 * s, seg=8) for q in (-1, 1)]
        for zi, z in enumerate((1.52, 1.97)):
            for i in range(8): p += plush(-1.2 + i * 0.345, 0.84, z, cols[(i + zi * 2) % 6], 0.95)
        p += plush(-1.0, -1.0, 1.02, cols[0], 1.5) + plush(-0.45, -1.05, 1.02, cols[5], 1.2)
        p += [lathe('ht', 'cloth__c9a86a', [(0.2, 0), (0.2, 0.015), (0.11, 0.03), (0.1, 0.12), (0, 0.14)], 18, (0.35, -1.0, 1.02 + i * 0.05)) for i in range(3)] + [cyl('rk', ST, (1.1, -1.0, 1.35), 0.015, 0.68, 8, 0)] + [box('pc', ('paper__d8683a', 'paper__3f7f8a', 'paper__e0b84a')[i % 3], (1.1 + 0.12 * cos(i * 1.57), -1.0 + 0.12 * sin(i * 1.57), 1.2 + 0.2 * (i // 4)), (0.13, 0.012, 0.16), 0.002, (0, 0, i * 1.57 + pi / 2)) for i in range(12)]
    elif kind == 'map':
        p += [box('bf', TB, (0, 0.96, 1.92), (2.5, 0.07, 1.35), 0.03), box('mp', 'paper__e9dcb8', (0, 0.915, 1.92), (2.3, 0.02, 1.16), 0.003)]
        for i, (x, y, w, h, c) in enumerate(((-0.7, 0.2, 0.7, 0.36, '7fb069'), (0.1, 0.25, 0.6, 0.4, 'd8b25a'), (0.8, 0.1, 0.45, 0.6, '6fb0c8'), (-0.65, -0.28, 0.65, 0.36, '4f8f5a'), (0.1, -0.28, 0.6, 0.32, 'c98a5a'))): p.append(box('mz', 'paint__' + c, (x, 0.9, 1.92 + y), (w, 0.012, h), 0.004))
        p += [tube('ml', 'paint__f7f1e0', [(-1.0, 0.89, 1.92), (-0.2, 0.89, 1.98), (0.45, 0.89, 1.9), (1.0, 0.89, 2.0)], 0.02)] + [box('br', ('paper__d8683a', 'paper__3f7f8a', 'paper__4f8f5a', 'paper__e0b84a')[i % 4], (-1.35 + i * 0.2, -1.05, 1.13), (0.16, 0.05, 0.22), 0.004, (0.25, 0, 0)) for i in range(7)] + [box('bt', TD, (-0.75, -1.0, 1.06), (1.5, 0.2, 0.1), 0.015), sph('gl', 'paint__3f7fae', (1.1, -1.0, 1.28), 0.19, seg=18), torus('gr', GO, (1.1, -1.0, 1.28), 0.22, 0.012, (pi / 2, 0.4, 0), 26), cyl('gs', TB, (1.1, -1.0, 1.05), 0.12, 0.05, 16, 0.01)]
    else:
        p += [box('sc', GL, (0, -1.0, 1.68), (2.9, 0.03, 1.3), 0)] + [box('sm', TD, (x, -1.0, 1.68), (0.06, 0.07, 1.32), 0.015) for x in (-1.45, -0.48, 0.48, 1.45)] + [box('sl', DK, (x, -1.03, 1.1), (0.5, 0.05, 0.12), 0.01) for x in (-0.96, 0, 0.96)] + [box('tl', ST, (-0.96, -0.72, 1.17), (0.36, 0.3, 0.24), 0.04), box('ts', 'glow__9fe8ff', (-0.96, -0.6, 1.36), (0.3, 0.02, 0.18), 0.004, (-0.3, 0, 0))]
        for i in range(3): p += [cyl('tr', ('paper__e0b84a', 'paper__d8683a', 'paper__4f8f5a')[i], (0.7 + i * 0.26, -0.75, 1.12), 0.1, 0.12, 18, 0.01)]
    group('booth_' + kind, p)
def buildings():
    p = []   # viewing shelter with a planted, curved roof
    for x in (-1.5, 1.5):
        for y in (-0.8, 0.8): p.append(tube('p', 'bark__8a6848', [(x, y, 0), (x * 1.02, y, 1.2), (x * 0.96, y, 2.35)], 0.085, 9))
    n = 10; v = []
    for i in range(n + 1):
        x = (i / n - 0.5) * 4.1; z = 2.95 - 0.13 * x * x
        for y, dz in ((-1.25, 0), (1.15, 0), (1.15, -0.13), (-1.25, -0.13)): v.append((x, y, z + dz))
    p.append(mesh('r', TD, v, [(i * 4 + k, i * 4 + (k + 1) % 4, (i + 1) * 4 + (k + 1) % 4, (i + 1) * 4 + k) for i in range(n) for k in range(4)] + [(0, 1, 2, 3), tuple(n * 4 + k for k in range(4))], smooth=False))
    for i in range(16): x = (i / 15 - 0.5) * 3.8; p.append(lump('moss__5f7f3f' if i % 3 else 'leaf', (x, -0.6 + 0.6 * (i % 3), 2.95 - 0.13 * x * x), 0.36, i + 3, 2, 0.3, 0.3))
    p += [box('bd', TB, (0, 0.82, 1.35), (2.4, 0.07, 0.95), 0.03), box('bk', DK, (0, 0.775, 1.35), (2.2, 0.02, 0.78), 0.004), box('st', TB, (0, 0.45, 0.44), (2.6, 0.4, 0.07), 0.02)] + [box('sl', RD, (x, 0.45, 0.2), (0.24, 0.34, 0.42), 0.04) for x in (-1, 1)]
    group('shelter', p)
    p = [rock('b', 1.95, 0.62, 0.3, 52, 7, 4, RD), box('bk', 'timber__6b4a32', (0, 0.62, 1.5), (1.9, 0.1, 2.6), 0.02), box('fl', RD, (0, 0.2, 0.6), (1.84, 0.95, 0.12), 0.03), box('gl', GL, (0, -0.24, 1.42), (1.66, 0.03, 1.5), 0), box('tp', TB, (0, 0.1, 2.32), (2.0, 1.0, 0.16), 0.04), box('fs', TD, (0, -0.42, 2.42), (2.04, 0.1, 0.36), 0.03), box('lt', 'glow__ffe9b8', (0, -0.1, 2.21), (1.5, 0.06, 0.03), 0)] + [box('p', TD, (x, -0.24, 1.42), (0.14, 0.2, 1.62), 0.03) for x in (-0.9, 0.9)]   # one terrarium case
    p += [tube('br', 'bark__7a6048', [(-0.7, 0.35, 0.66), (-0.1, 0.25, 1.15), (0.65, 0.35, 1.55)], 0.05), boulder(RK, (0.5, 0.3, 0.62), 0.24, 3, 0.8, 2)] + [blade('leaf' if i % 2 else 'leafDark', (-0.55, 0.4, 0.68), i * 1.05 - 2, 0.42, 0.13, 1.1, 0.9, 4) for i in range(6)]
    group('case', p)
    p = [box('b', 'timber__9a4a38', (0, 0, 1.05), (3.2, 2.2, 2.1), 0.03)] + [box('bt', 'timber__f0e4d0', (x, -1.12, 1.05), (0.09, 0.04, 2.1), 0.01) for x in (-1.55, 1.55, -0.75, 0.75)] + [box('dr', TD, (0, -1.12, 0.85), (1.35, 0.05, 1.65), 0.02)] + [tube('dx', 'timber__f0e4d0', [(-0.62, -1.16, 0.08 if s > 0 else 1.62), (0.62, -1.16, 1.62 if s > 0 else 0.08)], 0.045) for s in (-1, 1)]
    p.append(slab('g', 'timber__9a4a38', [(-1.6, 2.1), (1.6, 2.1), (0.95, 3.0), (0, 3.4), (-0.95, 3.0)], -1.08, 1.08, 0.02, 'xz'))
    for s in (-1, 1): p += [slab('r', SH, [(s * 1.85, 1.98), (s * 1.0, 3.12), (s * 0.95, 3.0), (s * 1.75, 1.92)], -1.35, 1.35, 0.01, 'xz'), slab('r', SH, [(s * 1.02, 3.08), (0, 3.56), (0, 3.44), (s * 0.95, 2.98)], -1.35, 1.35, 0.01, 'xz')]
    p += [box('lw', DK, (0, -1.1, 2.55), (0.6, 0.06, 0.5), 0.02)]; group('barn', p)
    p = [cyl('p', TD, (0, 0, 1.2), 0.07, 2.4, 14, 0.02), sph('f', GO, (0, 0, 2.45), 0.09, seg=12), boulder(RD, (0, 0, 0), 0.3, 4, 0.7, 2)]
    for i, (z, a) in enumerate(((2.12, 0.2), (1.8, 2.7), (1.48, -0.5), (1.16, 3.6))): c, s = cos(a), sin(a); o = slab('fp', TB if i % 2 else 'timber__a87850', [(0.05, -0.12), (0.95, -0.12), (1.12, 0), (0.95, 0.12), (0.05, 0.12)], -0.03, 0.03, 0.012, 'xz'); [setattr(vv, 'co', Vector((vv.co.x * c - vv.co.y * s, vv.co.x * s + vv.co.y * c, vv.co.z + z))) for vv in o.data.vertices]; p.append(o)
    group('fingerpost', p)
    group('bin', [lathe('b', 'timber__6b4a32', [(0.2, 0), (0.22, 0.03), (0.24, 0.62), (0, 0.62)], 16), torus('r', ST, (0, 0, 0.18), 0.225, 0.014, seg=18), torus('r', ST, (0, 0, 0.5), 0.238, 0.014, seg=18), lathe('l', ST, [(0.26, 0.62), (0.24, 0.72), (0.1, 0.82), (0, 0.83)], 18), box('h', DK, (0, -0.2, 0.7), (0.2, 0.08, 0.07), 0.01)])
    def car(x0, eng):
        q = [box('c', 'timber__7c5538', (x0, 0, 0.42), (2.1, 1.1, 0.18), 0.05), box('cn', GO, (x0, -0.56, 0.42), (2.0, 0.02, 0.05), 0.005), box('rf', 'paint__2f6a54', (x0, 0, 1.78), (2.3, 1.3, 0.1), 0.045), box('sk', 'paint__2f6a54', (x0, -0.53, 0.68), (2.0, 0.05, 0.36), 0.02), box('sk', 'paint__2f6a54', (x0, 0.53, 0.68), (2.0, 0.05, 0.36), 0.02)]
        q += [tube('po', ST, [(x0 + a, b, 0.5), (x0 + a, b, 1.75)], 0.025) for a in (-0.98, 0, 0.98) for b in (-0.52, 0.52)] + [torus('wh', 'tyre__20242e', (x0 + a, b, 0.2), 0.16, 0.06, (pi / 2, 0, 0), 20) for a in (-0.7, 0.7) for b in (-0.5, 0.5)] + [cyl('hb', GO, (x0 + a, b, 0.2), 0.1, 0.06, 14, 0.01, (pi / 2, 0, 0)) for a in (-0.7, 0.7) for b in (-0.5, 0.5)]
        q += [box('se', 'cloth__c8683a', (x0 + a, 0, 0.72), (0.4, 0.95, 0.12), 0.04) for a in (-0.6, 0.45)] + [box('sb', 'cloth__c8683a', (x0 + a - 0.2, 0, 0.95), (0.1, 0.95, 0.42), 0.04) for a in (-0.6, 0.45)]
        if eng: q += [lathe('bo', 'paint__2f6a54', [(0.02, 0), (0.34, 0.02), (0.36, 0.1), (0.36, 0.75), (0, 0.76)], 20, (x0 + 1.45, 0, 0.35)), sph('hl', 'glow__ffe2a4', (x0 + 1.82, 0, 0.8), 0.08, seg=12), torus('hr', GO, (x0 + 1.8, 0, 0.8), 0.1, 0.02, (0, pi / 2, 0), 18)]
        return q
    group('tram', car(1.6, True) + car(-0.8, False) + car(-3.2, False) + [box('h', ST, (x, 0, 0.36), (0.4, 0.08, 0.05), 0.01) for x in (0.4, -2.0)])
if __name__ == '__main__':
    B.reset()
    for fn in (rocks, wood, barriers, planting, gate): fn()
    for k in ('cafe', 'shop', 'map', 'tickets'): booth(k)
    buildings(); B.export('zoo.glb')
