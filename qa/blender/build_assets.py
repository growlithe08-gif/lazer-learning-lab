"""T10: builds the Lab's cartoon 3D models in Blender (bpy) and exports them as GLB files to assets/3d/.

Run:  <venv-with-bpy>/bin/python qa/blender/build_assets.py
Style: toy-museum diorama. Chunky rounded shapes, bevelled edges, a few flat colours per model.
Material names carry a role the browser recolours at load time:
  skin, hair, outfitA, outfitB, shoe, eye, white, gold, accent (wing colour), glow (lit windows),
  stone, stoneDark, roof, wood, leaf, leafDark, trunk, glass, metal, water, grass, soil, rock, rockDark, snow, cloud.
Every model is built around the origin with its base at y = 0 (Blender z = 0); one unit is about 40 px of the 2D rooms.
"""
import bpy, bmesh, math, os, sys
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', '3d')
os.makedirs(OUT, exist_ok=True)

PAL = {
    'skin': (0.95, 0.76, 0.61), 'hair': (0.36, 0.23, 0.13), 'outfitA': (0.27, 0.91, 0.84), 'outfitB': (0.06, 0.42, 0.40),
    'shoe': (0.16, 0.13, 0.12), 'eye': (0.05, 0.05, 0.08), 'white': (0.97, 0.96, 0.93), 'gold': (0.83, 0.69, 0.22),
    'accent': (0.31, 0.82, 0.94), 'glow': (1.0, 0.86, 0.55), 'stone': (0.86, 0.82, 0.74), 'stoneDark': (0.56, 0.53, 0.50),
    'roof': (0.20, 0.27, 0.45), 'wood': (0.55, 0.36, 0.20), 'leaf': (0.36, 0.72, 0.38), 'leafDark': (0.20, 0.50, 0.30),
    'trunk': (0.42, 0.28, 0.17), 'glass': (0.55, 0.85, 0.95), 'metal': (0.62, 0.66, 0.74), 'water': (0.35, 0.72, 0.95),
    'grass': (0.40, 0.72, 0.40), 'ocean': (0.25, 0.56, 0.84), 'soil': (0.45, 0.33, 0.21), 'rock': (0.48, 0.40, 0.33), 'rockDark': (0.28, 0.22, 0.17),
    'snow': (0.95, 0.97, 1.0), 'cloud': (0.96, 0.97, 1.0), 'red': (0.86, 0.27, 0.27), 'path': (0.86, 0.78, 0.62),
}
_mats = {}


def mat(role):
    if role in _mats:
        return _mats[role]
    m = bpy.data.materials.new(role)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    c = PAL.get(role, (0.8, 0.8, 0.8))
    b.inputs['Base Color'].default_value = (c[0], c[1], c[2], 1)
    b.inputs['Roughness'].default_value = 0.55
    if role in ('glow',):
        b.inputs['Emission Color'].default_value = (c[0], c[1], c[2], 1)
        b.inputs['Emission Strength'].default_value = 1.5
    if role in ('gold', 'metal'):
        b.inputs['Metallic'].default_value = 0.6
        b.inputs['Roughness'].default_value = 0.35
    _mats[role] = m
    return m


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()


def finish(o, role, smooth=True, sub=0, bevel=0.0, segs=2):
    o.data.materials.clear()
    o.data.materials.append(mat(role))
    if bevel:
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = segs; md.limit_method = 'ANGLE'
    if sub:
        md = o.modifiers.new('sub', 'SUBSURF'); md.levels = sub; md.render_levels = sub
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
    return o


def active():
    return bpy.context.active_object


def box(name, role, loc, size, bevel=0.06, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = active(); o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return finish(o, role, smooth=bevel > 0, bevel=bevel, segs=3)


def cyl(name, role, loc, r, d, verts=32, bevel=0.04, rot=(0, 0, 0), r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=d, location=loc, rotation=rot)
    o = active(); o.name = name
    return finish(o, role, smooth=True, bevel=bevel, segs=2)


def sph(name, role, loc, r, scale=(1, 1, 1), seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc)
    o = active(); o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    return finish(o, role)


def cone(name, role, loc, r, d, verts=24, rot=(0, 0, 0)):
    return cyl(name, role, loc, r, d, verts=verts, bevel=0.02, rot=rot, r2=0)


def torus(name, role, loc, R, r, rot=(0, 0, 0), seg=40):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=seg, minor_segments=12)
    o = active(); o.name = name
    return finish(o, role)


def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.convert(target='MESH')   # applies bevel / subsurf modifiers
    bpy.ops.object.join()
    o = active(); o.name = name
    return o


def group(name, objs, origin=(0, 0, 0)):
    """Joins objs into one mesh named name with its origin at origin (the pivot the browser animates around)."""
    o = join(objs, name)
    bpy.context.scene.cursor.location = origin
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    bpy.context.scene.cursor.location = (0, 0, 0)
    return o


def export(fname, names=None):
    bpy.ops.object.select_all(action='SELECT')
    for o in bpy.context.scene.objects:
        if o.type == 'MESH' and o.modifiers:
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.convert(target='MESH')
    p = os.path.join(OUT, fname)
    bpy.ops.export_scene.gltf(filepath=p, export_format='GLB', use_selection=False, export_apply=True, export_yup=True,
                              export_normals=True, export_texcoords=False, export_materials='EXPORT', export_extras=False)
    print('wrote', fname, round(os.path.getsize(p) / 1024), 'KB')


# --------------------------------------------------------------------------------------------- avatar
def build_avatar():
    """A chibi explorer about 1.25 units tall, in parts the browser shows, hides and swings.
    Limbs have their origin at the shoulder / hip so the walk cycle rotates them naturally."""
    reset()
    # torso variants (outfit styles)
    def torso(kind):
        parts = [cyl('t', 'outfitA', (0, 0, 0.56), 0.21, 0.36, bevel=0.07)]
        if kind == 'labcoat':
            parts[0].data.materials[0] = mat('white')
            parts.append(cyl('hem', 'white', (0, 0, 0.36), 0.235, 0.14, bevel=0.04, r2=0.25))
            parts.append(box('tie', 'outfitA', (0, -0.205, 0.6), (0.06, 0.02, 0.2), bevel=0.01))
        if kind == 'jacket':
            parts.append(box('zip', 'outfitB', (0, -0.205, 0.56), (0.03, 0.02, 0.32), bevel=0.01))
            parts.append(box('pocketL', 'outfitB', (-0.1, -0.2, 0.47), (0.08, 0.03, 0.06), bevel=0.015))
            parts.append(box('pocketR', 'outfitB', (0.1, -0.2, 0.47), (0.08, 0.03, 0.06), bevel=0.015))
        if kind == 'hoodie':
            parts.append(torus('hood', 'outfitB', (0, 0.04, 0.74), 0.17, 0.06, rot=(math.radians(-10), 0, 0)))
            parts.append(box('pouch', 'outfitB', (0, -0.205, 0.47), (0.2, 0.03, 0.09), bevel=0.02))
        if kind == 'tee':
            parts.append(torus('collar', 'outfitB', (0, 0, 0.74), 0.12, 0.025))
        parts.append(cyl('belt', 'outfitB', (0, 0, 0.395), 0.215, 0.05, bevel=0.015))
        return group('torso_' + kind, parts)
    for k in ('jacket', 'tee', 'labcoat', 'hoodie'):
        torso(k)
    # head (big, round): skin sphere, eyes, cheeks, nose, ears
    hp = [sph('h', 'skin', (0, 0, 1.0), 0.29, (1, 0.95, 0.98), seg=32)]
    for s in (-1, 1):
        hp.append(sph('ear', 'skin', (s * 0.285, 0.02, 0.98), 0.055, (0.6, 1, 1)))
    hp.append(sph('nose', 'skin', (0, -0.285, 0.95), 0.035))
    group('head', hp, origin=(0, 0, 0.78))
    eyes = []
    for s in (-1, 1):
        eyes.append(sph('eye', 'eye', (s * 0.1, -0.255, 1.02), 0.048, (1, 0.6, 1.25)))
        eyes.append(sph('spark', 'white', (s * 0.1 - 0.015, -0.29, 1.045), 0.014))
    group('eyes', eyes, origin=(0, 0, 0.78))
    cheeks = [sph('ck', 'red', (s * 0.17, -0.235, 0.93), 0.035, (1, 0.4, 0.7)) for s in (-1, 1)]
    group('cheeks', cheeks, origin=(0, 0, 0.78))
    # hair styles
    def hair(kind):
        p = []
        if kind == 'short':
            p.append(sph('cap', 'hair', (0, 0.02, 1.07), 0.305, (1.02, 1.0, 0.72)))
            p.append(sph('fringe', 'hair', (0.06, -0.2, 1.17), 0.11, (1.4, 0.6, 0.5)))
        if kind == 'long':
            p.append(sph('cap', 'hair', (0, 0.02, 1.07), 0.305, (1.03, 1.02, 0.74)))
            p.append(box('back', 'hair', (0, 0.12, 0.82), (0.5, 0.2, 0.5), bevel=0.09))
        if kind == 'bun':
            p.append(sph('cap', 'hair', (0, 0.02, 1.07), 0.305, (1.02, 1.0, 0.72)))
            p.append(sph('bun', 'hair', (0, 0.12, 1.33), 0.12))
        if kind == 'curly':
            for i in range(14):
                a = i / 14 * math.tau
                p.append(sph('c', 'hair', (math.cos(a) * 0.24, math.sin(a) * 0.22 + 0.04, 1.12 + 0.05 * math.sin(a * 3)), 0.1))
            p.append(sph('top', 'hair', (0, 0.03, 1.2), 0.2))
        return group('hair_' + kind, p, origin=(0, 0, 0.78))
    for k in ('short', 'long', 'bun', 'curly'):
        hair(k)
    # hats
    group('hat_cap', [sph('crown', 'outfitA', (0, 0.02, 1.16), 0.3, (1.02, 1.02, 0.62)), cyl('peak', 'outfitB', (0, -0.25, 1.13), 0.17, 0.03, rot=(math.radians(8), 0, 0))], origin=(0, 0, 0.78))
    group('hat_explorer', [cyl('brim', 'wood', (0, 0, 1.15), 0.42, 0.035, bevel=0.012), cyl('crown', 'wood', (0, 0, 1.25), 0.24, 0.2, bevel=0.05, r2=0.2), cyl('band', 'outfitB', (0, 0, 1.19), 0.245, 0.05, bevel=0.01)], origin=(0, 0, 0.78))
    group('hat_beanie', [sph('b', 'outfitA', (0, 0.02, 1.13), 0.31, (1.02, 1.02, 0.82)), cyl('fold', 'outfitB', (0, 0.02, 1.05), 0.31, 0.08, bevel=0.03), sph('pom', 'white', (0, 0.02, 1.4), 0.07)], origin=(0, 0, 0.78))
    group('hat_beret', [sph('b', 'red', (0.05, 0.02, 1.22), 0.3, (1.15, 1.1, 0.35)), sph('nub', 'red', (0.05, 0.02, 1.33), 0.03)], origin=(0, 0, 0.78))
    # badges and accessories
    group('acc_backpack', [box('pack', 'outfitB', (0, 0.25, 0.58), (0.3, 0.14, 0.34), bevel=0.06), box('flap', 'outfitA', (0, 0.3, 0.7), (0.26, 0.08, 0.1), bevel=0.03)])
    group('acc_scarf', [torus('scarf', 'red', (0, 0, 0.75), 0.16, 0.05), box('tail', 'red', (0.08, -0.17, 0.62), (0.08, 0.04, 0.2), bevel=0.02)])
    group('acc_goggles', [torus('gl', 'metal', (-0.1, -0.24, 1.14), 0.065, 0.018, rot=(math.radians(80), 0, 0)), torus('gr', 'metal', (0.1, -0.24, 1.14), 0.065, 0.018, rot=(math.radians(80), 0, 0)), sph('lensL', 'glass', (-0.1, -0.25, 1.14), 0.055, (1, 0.4, 1)), sph('lensR', 'glass', (0.1, -0.25, 1.14), 0.055, (1, 0.4, 1)), torus('strap', 'shoe', (0, 0, 1.12), 0.29, 0.02, rot=(math.radians(6), 0, 0))], origin=(0, 0, 0.78))
    group('acc_star', [cyl('star', 'gold', (0.1, -0.215, 0.64), 0.05, 0.02, verts=5, rot=(math.radians(90), 0, 0))])
    group('acc_compass', [cyl('c', 'gold', (0.1, -0.215, 0.64), 0.05, 0.02, rot=(math.radians(90), 0, 0)), cyl('f', 'white', (0.1, -0.226, 0.64), 0.035, 0.01, rot=(math.radians(90), 0, 0))])
    # limbs (origin at the joint)
    for s, nm in ((-1, 'L'), (1, 'R')):
        group('arm_' + nm, [cyl('sleeve', 'outfitA', (s * 0.26, 0, 0.6), 0.07, 0.22, bevel=0.03), sph('hand', 'skin', (s * 0.26, 0, 0.46), 0.07)], origin=(s * 0.26, 0, 0.7))
        group('leg_' + nm, [cyl('leg', 'outfitB', (s * 0.1, 0, 0.24), 0.08, 0.26, bevel=0.03), box('shoe', 'shoe', (s * 0.1, -0.04, 0.06), (0.15, 0.22, 0.1), bevel=0.045)], origin=(s * 0.1, 0, 0.38))
    export('avatar.glb')


# --------------------------------------------------------------------------------------------- wing pavilions
def plinth(parts, w=4.6, d=3.6):
    parts.append(box('plinth', 'stoneDark', (0, 0, 0.12), (w + 0.5, d + 0.5, 0.24), bevel=0.08))
    parts.append(box('step', 'stone', (0, -d / 2 - 0.25, 0.06), (1.6, 0.6, 0.12), bevel=0.04))


def door(parts, y, w=0.9, h=1.4, z0=0.24):
    parts.append(box('door', 'wood', (0, y - 0.02, z0 + h / 2), (w, 0.12, h), bevel=0.05))
    parts.append(box('doorframe', 'gold', (0, y - 0.01, z0 + h + 0.06), (w + 0.25, 0.14, 0.12), bevel=0.03))
    parts.append(sph('knob', 'gold', (w * 0.32, y - 0.1, z0 + h * 0.5), 0.05))


def windows(parts, y, xs, z, w=0.42, h=0.55):
    for x in xs:
        parts.append(box('win', 'glow', (x, y - 0.03, z), (w, 0.08, h), bevel=0.03))
        parts.append(box('sill', 'stone', (x, y - 0.08, z - h / 2 - 0.04), (w + 0.12, 0.12, 0.06), bevel=0.02))


def pav_cosmos():
    p = []; plinth(p, 4.2, 4.2)
    p.append(cyl('drum', 'stone', (0, 0, 1.2), 2.0, 1.9, verts=48))
    p.append(cyl('ring', 'gold', (0, 0, 2.18), 2.06, 0.1, verts=48))
    p.append(sph('dome', 'accent', (0, 0, 2.2), 1.95, (1, 1, 0.85), seg=48))
    p.append(box('slit', 'roof', (0, -0.95, 3.4), (0.5, 1.6, 0.5), bevel=0.1, rot=(math.radians(-42), 0, 0)))
    p.append(cyl('scope', 'metal', (0, -1.25, 3.75), 0.16, 1.2, rot=(math.radians(-55), 0, 0)))
    door(p, -2.0, h=1.3); windows(p, -1.9, (-1.25, 1.25), 1.35)
    return p


def pav_time():
    p = []; plinth(p)
    p.append(box('hall', 'stone', (0, 0.3, 1.1), (4.4, 3.0, 1.7)))
    p.append(box('cornice', 'gold', (0, 0.3, 2.0), (4.6, 3.2, 0.12)))
    p.append(box('roof', 'roof', (0, 0.3, 2.25), (4.3, 2.9, 0.4), bevel=0.15))
    p.append(box('tower', 'stone', (0, -0.6, 3.1), (1.3, 1.3, 2.3)))
    p.append(cyl('face', 'white', (0, -1.27, 3.55), 0.48, 0.08, rot=(math.radians(90), 0, 0)))
    p.append(torus('bezel', 'gold', (0, -1.3, 3.55), 0.5, 0.05, rot=(math.radians(90), 0, 0)))
    p.append(box('handH', 'shoe', (0.1, -1.33, 3.6), (0.24, 0.03, 0.05), bevel=0.01, rot=(0, math.radians(-30), 0)))
    p.append(box('handM', 'shoe', (0, -1.33, 3.72), (0.04, 0.03, 0.36), bevel=0.01))
    p.append(cone('spire', 'accent', (0, -0.6, 4.7), 0.95, 0.95, verts=4, rot=(0, 0, math.radians(45))))
    p.append(sph('finial', 'gold', (0, -0.6, 5.22), 0.12))
    door(p, -1.2); windows(p, -1.2, (-1.5, 1.5), 1.15)
    return p


def pav_arts():
    p = []; plinth(p)
    p.append(box('hall', 'accent', (0, 0.2, 1.2), (4.4, 3.2, 1.9)))
    p.append(box('marquee', 'roof', (0, -1.55, 2.0), (3.6, 0.7, 0.7), bevel=0.08))
    for i in range(11):
        p.append(sph('bulb', 'glow', (-1.6 + i * 0.32, -1.92, 2.32), 0.06))
        p.append(sph('bulb', 'glow', (-1.6 + i * 0.32, -1.92, 1.68), 0.06))
    p.append(box('sign', 'white', (0, -1.92, 2.0), (2.6, 0.06, 0.4), bevel=0.02))
    p.append(box('pediment', 'gold', (0, 0.2, 2.3), (4.6, 3.4, 0.16)))
    for s in (-1, 1):
        p.append(box('curtain', 'red', (s * 0.75, -1.24, 0.95), (0.55, 0.1, 1.4), bevel=0.05))
        p.append(cyl('mask', 'gold', (s * 1.75, -1.3, 1.25), 0.3, 0.08, rot=(math.radians(90), 0, 0)))
    door(p, -1.22, w=0.95, h=1.3)
    return p


def pav_innov():
    p = []; plinth(p)
    p.append(box('hall', 'stone', (0, 0.3, 1.05), (4.4, 3.0, 1.6)))
    p.append(box('glassroof', 'glass', (0, 0.3, 2.05), (4.2, 2.8, 0.45), bevel=0.12))
    for x in (-1.4, 0, 1.4):
        p.append(box('rib', 'metal', (x, 0.3, 2.1), (0.08, 2.9, 0.5), bevel=0.02))
    p.append(cyl('flaskneck', 'glass', (1.2, 0.3, 3.0), 0.18, 0.7))
    p.append(sph('flask', 'accent', (1.2, 0.3, 2.55), 0.5))
    p.append(torus('gear', 'gold', (-1.2, 0.3, 2.85), 0.5, 0.12, rot=(math.radians(90), 0, 0), seg=16))
    door(p, -1.2); windows(p, -1.2, (-1.5, 1.5), 1.1)
    return p


def pav_world():
    p = []; plinth(p)
    p.append(box('hall', 'stone', (0, 0.3, 1.1), (4.4, 3.0, 1.7)))
    for x in (-1.9, -0.95, 0.95, 1.9):
        p.append(cyl('col', 'white', (x, -1.25, 1.1), 0.15, 1.7, verts=16))
    p.append(box('entab', 'gold', (0, -0.2, 2.03), (4.6, 3.3, 0.16)))
    p.append(cyl('globebase', 'gold', (0, 0.3, 2.25), 0.4, 0.3, r2=0.25))
    p.append(sph('globe', 'ocean', (0, 0.3, 3.25), 0.95, seg=40))
    for k in range(5):
        a = k * 1.25
        p.append(sph('land', 'leaf', (math.cos(a) * 0.62, 0.3 + math.sin(a) * 0.62, 3.25 + 0.4 * math.sin(a * 2)), 0.38, (1, 1, 0.7)))
    p.append(torus('meridian', 'gold', (0, 0.3, 3.25), 1.08, 0.05, rot=(math.radians(90), math.radians(23), 0)))
    door(p, -1.2); windows(p, -1.2, (-1.5, 1.5), 1.1)
    return p


def pav_sport():
    p = []; plinth(p, 4.6, 4.0)
    p.append(cyl('bowl', 'stone', (0, 0, 0.75), 2.4, 1.0, verts=48, r2=2.6))
    p.append(cyl('pitch', 'grass', (0, 0, 1.27), 1.85, 0.05, verts=48))
    p.append(torus('stands', 'accent', (0, 0, 1.3), 2.3, 0.28, seg=48))
    p.append(box('line', 'white', (0, 0, 1.31), (0.04, 2.6, 0.02), bevel=0))
    for x, y in ((-2.3, -1.9), (2.3, -1.9), (-2.3, 1.9), (2.3, 1.9)):
        p.append(cyl('mast', 'metal', (x, y, 1.6), 0.08, 2.8, verts=12))
        p.append(box('lamp', 'glow', (x, y, 3.05), (0.5, 0.2, 0.3), bevel=0.05))
    p.append(box('gate', 'stone', (0, -2.2, 0.85), (1.6, 0.5, 1.2)))
    door(p, -2.45, w=0.8, h=1.0)
    return p


def pav_people():
    p = []; plinth(p)
    p.append(box('hall', 'stone', (0, 0.4, 1.1), (4.2, 2.8, 1.7)))
    for x in (-1.7, -0.85, 0.85, 1.7):
        p.append(cyl('col', 'white', (x, -1.25, 1.1), 0.16, 1.7, verts=16))
    p.append(cone('pediment', 'stone', (0, -0.1, 2.45), 3.0, 0.7, verts=3, rot=(math.radians(90), 0, math.radians(0))))
    p.append(box('entab', 'gold', (0, -0.1, 2.02), (4.5, 3.3, 0.16)))
    p.append(box('statuebase', 'stoneDark', (0, -2.4, 0.6), (0.7, 0.7, 0.8)))
    p.append(cyl('statue', 'gold', (0, -2.4, 1.3), 0.2, 0.6, r2=0.14))
    p.append(sph('statuehead', 'gold', (0, -2.4, 1.75), 0.17))
    door(p, -1.0)
    return p


def pav_library():
    p = []; plinth(p)
    p.append(box('hall', 'stone', (0, 0.3, 1.1), (4.4, 3.0, 1.7)))
    p.append(box('roof', 'roof', (0, 0.3, 2.12), (4.5, 3.1, 0.3), bevel=0.1))
    cols = ['accent', 'red', 'gold', 'leaf', 'outfitB']
    for i, c in enumerate(cols):
        p.append(box('book', c, (-0.2 + (i % 2) * 0.15, 0.3, 2.45 + i * 0.3), (2.0 - i * 0.18, 1.4 - i * 0.1, 0.26), bevel=0.05, rot=(0, 0, math.radians(i * 9 - 18))))
    p.append(box('pages', 'white', (-0.2, 0.18, 2.45), (1.9, 1.3, 0.18), bevel=0.02))
    door(p, -1.2); windows(p, -1.2, (-1.5, 1.5), 1.1, w=0.5, h=0.7)
    return p


def pav_table():
    p = []; plinth(p)
    p.append(box('hall', 'white', (0, 0.3, 1.05), (4.4, 3.0, 1.6)))
    for i in range(8):
        p.append(box('awn', 'accent' if i % 2 == 0 else 'white', (-1.75 + i * 0.5, -1.45, 1.75), (0.5, 0.9, 0.12), bevel=0.02, rot=(math.radians(-22), 0, 0)))
    p.append(box('roof', 'roof', (0, 0.3, 1.98), (4.5, 3.1, 0.25), bevel=0.08))
    p.append(sph('cloche', 'metal', (0, 0.3, 2.1), 1.0, (1, 1, 0.75)))
    p.append(sph('handle', 'gold', (0, 0.3, 2.9), 0.13))
    p.append(cyl('plate', 'white', (0, 0.3, 2.08), 1.25, 0.08))
    door(p, -1.22); windows(p, -1.22, (-1.5, 1.5), 1.0, w=0.6, h=0.6)
    return p


def build_pavilions():
    reset()
    for i, f in enumerate([pav_cosmos, pav_time, pav_arts, pav_innov, pav_world, pav_sport, pav_people, pav_library, pav_table]):
        o = group('wing%d' % (i + 1), f())
    export('pavilions.glb')


# --------------------------------------------------------------------------------------------- props
def build_props():
    reset()
    t = [cyl('trunk', 'trunk', (0, 0, 0.5), 0.13, 1.0, verts=12, r2=0.09)]
    for (x, y, z, r) in ((0, 0, 1.3, 0.62), (0.32, 0.1, 1.05, 0.45), (-0.3, -0.12, 1.1, 0.48), (0.05, -0.05, 1.72, 0.42)):
        t.append(sph('blob', 'leaf', (x, y, z), r, seg=18))
    group('tree', t)
    pn = [cyl('trunk', 'trunk', (0, 0, 0.3), 0.1, 0.6, verts=10)]
    for i, (z, r) in enumerate(((0.8, 0.62), (1.25, 0.48), (1.65, 0.32))):
        pn.append(cone('tier', 'leafDark', (0, 0, z), r, 0.7, verts=12))
    group('pine', pn)
    group('bush', [sph('b', 'leaf', (x, y, 0.22), r, seg=14) for (x, y, r) in ((0, 0, 0.3), (0.25, 0.08, 0.22), (-0.24, -0.05, 0.24))])
    group('lamp', [cyl('base', 'shoe', (0, 0, 0.08), 0.14, 0.16, verts=12), cyl('post', 'shoe', (0, 0, 0.9), 0.045, 1.6, verts=10), box('head', 'gold', (0, 0, 1.78), (0.24, 0.24, 0.08), bevel=0.02), box('glass', 'glow', (0, 0, 1.64), (0.2, 0.2, 0.26), bevel=0.03), cone('cap', 'shoe', (0, 0, 1.9), 0.2, 0.18, verts=4, rot=(0, 0, math.radians(45)))])
    group('bench', [box('seat', 'wood', (0, 0, 0.42), (1.2, 0.4, 0.08), bevel=0.03), box('back', 'wood', (0, 0.18, 0.7), (1.2, 0.06, 0.34), bevel=0.03)] + [box('leg', 'shoe', (x, 0, 0.2), (0.06, 0.36, 0.4), bevel=0.01) for x in (-0.5, 0.5)])
    group('fountain', [cyl('basin', 'stone', (0, 0, 0.25), 1.2, 0.5, verts=40), cyl('water', 'water', (0, 0, 0.46), 1.05, 0.06, verts=40), cyl('stem', 'stone', (0, 0, 0.9), 0.18, 1.0, verts=16), cyl('bowl', 'stone', (0, 0, 1.35), 0.55, 0.18, verts=32, r2=0.35), cyl('water2', 'water', (0, 0, 1.45), 0.45, 0.04, verts=32), sph('top', 'gold', (0, 0, 1.6), 0.12)])
    group('cottage', [box('walls', 'white', (0, 0, 0.75), (2.2, 1.8, 1.5)), cone('roof', 'red', (0, 0, 1.95), 1.75, 1.0, verts=4, rot=(0, 0, math.radians(45))), box('chimney', 'stone', (0.6, 0.3, 2.1), (0.3, 0.3, 0.7)), box('door', 'wood', (0, -0.91, 0.55), (0.55, 0.06, 1.0), bevel=0.03), box('win', 'glow', (-0.65, -0.91, 0.85), (0.4, 0.05, 0.4), bevel=0.02), box('win2', 'glow', (0.65, -0.91, 0.85), (0.4, 0.05, 0.4), bevel=0.02)])
    group('pier', [box('deck', 'wood', (0, 0, 0.12), (3.2, 2.0, 0.16), bevel=0.03)] + [cyl('post', 'trunk', (x, y, -0.2), 0.1, 0.7, verts=10) for x in (-1.4, 1.4) for y in (-0.85, 0.85)] + [box('rail', 'wood', (0, 0.95, 0.5), (3.2, 0.08, 0.08), bevel=0.02)])
    pl = [cyl('fus', 'white', (0, 0, 0.75), 0.38, 2.6, verts=24, rot=(0, math.radians(90), 0)), sph('nose', 'white', (1.3, 0, 0.75), 0.38, (0.9, 1, 1)), cone('tailc', 'white', (-1.6, 0, 0.8), 0.36, 0.7, rot=(0, math.radians(-90), 0)),
          box('wing', 'accent', (0, 0, 0.62), (0.9, 3.2, 0.08), bevel=0.03), box('fin', 'accent', (-1.6, 0, 1.25), (0.6, 0.08, 0.7), bevel=0.03), box('stab', 'accent', (-1.65, 0, 0.85), (0.4, 1.2, 0.06), bevel=0.02),
          box('cockpit', 'glass', (1.25, 0, 0.92), (0.3, 0.5, 0.14), bevel=0.05)]
    for s in (-1, 1):
        pl.append(cyl('eng', 'metal', (0.1, s * 0.85, 0.45), 0.16, 0.5, verts=16, rot=(0, math.radians(90), 0)))
    for i in range(6):
        pl.append(sph('pwin', 'glow', (0.6 - i * 0.28, -0.37, 0.85), 0.05))
    group('plane', pl)
    group('board', [box('board', 'wood', (0, 0, 1.1), (1.5, 0.12, 0.95), bevel=0.04), box('paper', 'white', (-0.3, -0.08, 1.15), (0.4, 0.02, 0.5), bevel=0), box('paper2', 'gold', (0.35, -0.08, 1.05), (0.4, 0.02, 0.4), bevel=0)] + [box('leg', 'trunk', (x, 0, 0.4), (0.1, 0.1, 0.8), bevel=0.02) for x in (-0.6, 0.6)])
    group('rock', [sph('r', 'rock', (0, 0, 0.2), 0.45, (1.2, 0.9, 0.7), seg=10)])
    group('cloud', [sph('c', 'cloud', (x, y, z), r, seg=18) for (x, y, z, r) in ((0, 0, 0, 1.0), (1.0, 0.1, -0.15, 0.75), (-1.0, -0.1, -0.2, 0.7), (0.4, 0.2, 0.45, 0.65))])
    group('plinth', [cyl('p', 'stone', (0, 0, 0.3), 0.45, 0.6, verts=32), cyl('trim', 'gold', (0, 0, 0.62), 0.5, 0.06, verts=32), cyl('base', 'stoneDark', (0, 0, 0.05), 0.55, 0.1, verts=32)])
    group('signpost', [cyl('post', 'trunk', (0, 0, 0.7), 0.06, 1.4, verts=10), box('sign', 'wood', (0.25, 0, 1.2), (0.7, 0.06, 0.26), bevel=0.03, rot=(0, 0, math.radians(8)))])
    group('flowers', [sph('f', ('red', 'gold', 'white', 'accent')[i % 4], (math.cos(i) * 0.25, math.sin(i * 1.7) * 0.25, 0.12), 0.07) for i in range(8)] + [sph('g', 'leaf', (0, 0, 0.05), 0.3, (1, 1, 0.3))])
    # city kit
    group('car', [box('body', 'accent', (0, 0, 0.32), (1.3, 0.62, 0.34), bevel=0.12), box('cab', 'glass', (-0.08, 0, 0.6), (0.7, 0.55, 0.3), bevel=0.1), box('roofc', 'accent', (-0.08, 0, 0.76), (0.6, 0.5, 0.05), bevel=0.02)] + [cyl('wheel', 'shoe', (x, y, 0.16), 0.15, 0.12, verts=16, rot=(math.radians(90), 0, 0)) for x in (-0.4, 0.4) for y in (-0.31, 0.31)] + [sph('hl', 'glow', (0.66, y, 0.36), 0.05) for y in (-0.2, 0.2)])
    group('bus', [box('body', 'gold', (0, 0, 0.6), (2.6, 0.9, 0.9), bevel=0.15)] + [box('w', 'glass', (-1.0 + i * 0.5, -0.46, 0.75), (0.36, 0.03, 0.3), bevel=0.02) for i in range(5)] + [cyl('wheel', 'shoe', (x, y, 0.18), 0.18, 0.12, verts=16, rot=(math.radians(90), 0, 0)) for x in (-0.8, 0.8) for y in (-0.42, 0.42)])
    for k in range(4):
        floors = (1, 2, 3, 2)[k]; fh = 0.95; h = floors * fh + 0.25; w, d = 1.8, 1.6
        b = [box('walls', 'stone', (0, 0, h / 2 + 0.05), (w, d, h), bevel=0.05), box('base', 'stoneDark', (0, 0, 0.12), (w + 0.08, d + 0.08, 0.24), bevel=0.03)]
        if k == 2:
            b.append(box('flat', 'roof', (0, 0, h + 0.12), (w + 0.16, d + 0.16, 0.2), bevel=0.04))
            b.append(box('tank', 'wood', (0.45, 0.35, h + 0.5), (0.4, 0.4, 0.55), bevel=0.05))
        else:
            rf = cone('roof', 'roof', (0, 0, h + 0.5), 1.0, 1.0, verts=4, rot=(0, 0, math.radians(45)))
            rf.scale = (1.4, 1.25, 1.0); b.append(rf)
            b.append(box('chimney', 'red', (0.5, 0.3, h + 0.75), (0.24, 0.24, 0.6), bevel=0.03))
        b.append(box('door', 'wood', (0 if k != 1 else -0.45, -d / 2 - 0.02, 0.55), (0.42, 0.08, 0.8), bevel=0.03))
        b.append(box('step', 'stone', (0 if k != 1 else -0.45, -d / 2 - 0.12, 0.08), (0.6, 0.2, 0.12), bevel=0.02))
        for f in range(floors):
            z = 0.62 + f * fh
            for x in ((-0.55, 0.55) if f == 0 else (-0.5, 0, 0.5)):
                if f == 0 and abs(x - (0 if k != 1 else -0.45)) < 0.3:
                    continue
                b.append(box('win', 'glow' if (f + k + int(x * 4)) % 4 else 'glass', (x, -d / 2 - 0.03, z + (0.1 if f else 0)), (0.3, 0.05, 0.36), bevel=0.015))
                b.append(box('shutter', 'accent', (x - 0.21, -d / 2 - 0.04, z + (0.1 if f else 0)), (0.07, 0.04, 0.38), bevel=0.01))
                b.append(box('shutter', 'accent', (x + 0.21, -d / 2 - 0.04, z + (0.1 if f else 0)), (0.07, 0.04, 0.38), bevel=0.01))
            for y in (-0.35, 0.35):
                b.append(box('swin', 'glow' if (f + k) % 2 else 'glass', (w / 2 + 0.03, y, z + 0.1), (0.05, 0.3, 0.34), bevel=0.012))
                b.append(box('swin', 'glow' if (f + k + 1) % 2 else 'glass', (-w / 2 - 0.03, y, z + 0.1), (0.05, 0.3, 0.34), bevel=0.012))
        if k == 3:
            for i in range(5):
                b.append(box('awn', 'red' if i % 2 == 0 else 'white', (-0.64 + i * 0.32, -d / 2 - 0.25, 1.15), (0.32, 0.5, 0.06), bevel=0.01, rot=(math.radians(-20), 0, 0)))
        if k == 0:
            b.append(box('flowerbox', 'wood', (0.55, -d / 2 - 0.1, 0.38), (0.4, 0.14, 0.12), bevel=0.02))
            for i in range(4):
                b.append(sph('fl', ('red', 'gold', 'white', 'red')[i], (0.4 + i * 0.1, -d / 2 - 0.12, 0.47), 0.05))
        group('house%d' % (k + 1), b)
    group('streetlight', [cyl('post', 'metal', (0, 0, 0.9), 0.04, 1.8, verts=8), box('arm', 'metal', (0.25, 0, 1.78), (0.5, 0.05, 0.05), bevel=0), box('lampc', 'glow', (0.48, 0, 1.72), (0.2, 0.12, 0.08), bevel=0.02)])
    group('hydrant', [cyl('h', 'red', (0, 0, 0.2), 0.1, 0.4, verts=12), sph('t', 'red', (0, 0, 0.42), 0.1)])
    export('props.glb')


# --------------------------------------------------------------------------------------------- floating island terrain
def build_island():
    """An ellipse of turf with a soil lip and a rocky underside in bands, 42.5 x 32.5 units (the 2D island's 1700 x 1300 px)."""
    reset()
    RX, RY = 17.5, 13.0
    # turf: an ellipse disc with a gentle dome
    bpy.ops.mesh.primitive_circle_add(vertices=96, radius=1, fill_type='TRIFAN', location=(0, 0, 0))
    top = active(); top.scale = (RX, RY, 1); bpy.ops.object.transform_apply(scale=True)
    bm = bmesh.new(); bm.from_mesh(top.data)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=3, use_grid_fill=True)
    for v in bm.verts:
        r = math.sqrt((v.co.x / RX) ** 2 + (v.co.y / RY) ** 2)
        v.co.z = 0.25 * (1 - min(1, r) ** 4)
    bm.to_mesh(top.data); bm.free()
    top.name = 'turf'; finish(top, 'grass')
    lip = cyl('lip', 'soil', (0, 0, -0.35), 1, 0.7, verts=96, bevel=0.1)
    lip.scale = (RX + 0.05, RY + 0.05, 1); bpy.ops.object.select_all(action='DESELECT'); lip.select_set(True); bpy.context.view_layer.objects.active = lip; bpy.ops.object.transform_apply(scale=True)
    bands = []
    z = -0.7
    for i, (k, role) in enumerate(((0.96, 'rock'), (0.86, 'rockDark'), (0.72, 'rock'), (0.55, 'rockDark'), (0.36, 'rock'))):
        h = 1.6 + i * 0.25
        o = cyl('band%d' % i, role, (0, 0, z - h / 2), 1, h, verts=48, bevel=0.15, r2=k - 0.12)
        o.scale = (RX * k, RY * k, 1); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.transform_apply(scale=True)
        bands.append(o); z -= h
    tip = cone('tip', 'rockDark', (0, 0, z - 1.5), RX * 0.24, 3.0, verts=24, rot=(math.radians(180), 0, 0))
    stal = []
    for i in range(16):
        a = i / 16 * math.tau
        stal.append(cone('stal', 'rockDark', (math.cos(a) * RX * 0.62, math.sin(a) * RY * 0.62, -4.2 - (i % 3) * 0.4), 0.45 + (i % 2) * 0.2, 1.6 + (i % 4) * 0.4, verts=8, rot=(math.radians(180), 0, 0)))
    group('island_turf', [top])
    group('island_rock', [lip] + bands + [tip] + stal)
    # three satellite islets
    for n, (x, y, s) in enumerate(((-24, 8, 2.6), (23, -10, 2.2), (-19, -14, 1.8))):
        g = [cyl('it', 'grass', (x, y, 0), s, 0.3, verts=24, bevel=0.08), cyl('ir', 'rock', (x, y, -0.9), s, 1.6, verts=16, r2=s * 0.35, bevel=0.1), cone('itip', 'rockDark', (x, y, -2.2), s * 0.35, 1.2, verts=10, rot=(math.radians(180), 0, 0))]
        group('islet%d' % (n + 1), g)
    export('island.glb')


if __name__ == '__main__':
    which = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['avatar', 'pavilions', 'props', 'island']
    for w in which:
        globals()['build_' + w]()
