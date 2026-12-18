"""T16 toy-diorama art kit for Lazer Learning Lab (Blender bpy, Cycles CPU).
Clay-style primitives, a navy plinth with a gold rim, warm studio lights.
Every builder is deterministic for a given seed so re-renders match."""
import bpy, math, random
from mathutils import Vector

_M = {}
def hx(c):
    c = c.lstrip('#')
    if len(c) == 3: c = ''.join(ch * 2 for ch in c)
    r, g, b = (int(c[i:i+2], 16) / 255 for i in (0, 2, 4))
    f = lambda x: x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4
    return (f(r), f(g), f(b), 1)

def reset():
    _M.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    sc.cycles.use_denoising = True
    try: sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception: pass
    sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2
    sc.cycles.transparent_max_bounces = 2; sc.cycles.transmission_bounces = 2
    sc.render.film_transparent = True
    try: sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        try: sc.view_settings.view_transform = 'Filmic'
        except Exception: pass
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    bg.inputs[0].default_value = hx('#2a3550'); bg.inputs[1].default_value = .8
    return sc

def mat(c, rough=.62, emit=0.0, metal=0.0, alpha=1.0, name=None):
    k = (c, rough, emit, metal, alpha)
    if k in _M: return _M[k]
    m = bpy.data.materials.new(name or 'm%d' % len(_M)); m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = hx(c)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    for nm in ('Specular IOR Level', 'Specular'):
        if nm in p.inputs: p.inputs[nm].default_value = .35; break
    if emit:
        p.inputs['Emission Color'].default_value = hx(c); p.inputs['Emission Strength'].default_value = emit
    if alpha < 1:
        p.inputs['Alpha'].default_value = alpha
    _M[k] = m; return m

GOLD = '#d8b46a'
def _fin(o, color, bevel=0.0, smooth=True, rough=.62, metal=0.0, emit=0.0, parent=None, seg=3):
    if bevel:
        b = o.modifiers.new('bv', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'
    if color: o.data.materials.append(mat(color, rough, emit, metal))
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
        if bevel:
            try:
                bpy.context.view_layer.objects.active = o; o.select_set(True)
                bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40)); o.select_set(False)
            except Exception:
                for p in o.data.polygons: p.use_smooth = False
    if parent: o.parent = parent
    return o

def box(sx, sy, sz, loc=(0, 0, 0), color='#888', bevel=.05, rot=(0, 0, 0), parent=None, **k):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(scale=True)
    if not bevel: k.setdefault('smooth', False)
    return _fin(o, color, min(bevel, sx/2.1, sy/2.1, sz/2.1), parent=parent, **k)

def cyl(r, h, loc=(0, 0, 0), color='#888', r2=None, verts=28, bevel=.02, rot=(0, 0, 0), parent=None, **k):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=verts, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, vertices=verts, location=loc, rotation=rot)
    return _fin(bpy.context.object, color, min(bevel, h/2.2, r/2), parent=parent, **k)

def sph(r, loc=(0, 0, 0), color='#888', scale=(1, 1, 1), sub=3, rot=(0, 0, 0), parent=None, **k):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=sub, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = scale; bpy.ops.object.transform_apply(scale=True)
    return _fin(o, color, 0, parent=parent, **k)

def tor(R, r, loc=(0, 0, 0), color=GOLD, rot=(0, 0, 0), parent=None, **k):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=40, minor_segments=12)
    return _fin(bpy.context.object, color, 0, parent=parent, **k)

def empty(loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    o = bpy.data.objects.new('e', None); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot
    if parent: o.parent = parent
    return o

def group(fn, loc=(0, 0, 0), rot_z=0.0, s=1.0, *a, **k):
    """Build with fn(parent=empty) and place the whole group."""
    e = empty(loc, (0, 0, rot_z)); e.scale = (s, s, s); fn(e, *a, **k); return e

def plinth(w, d, h=.32, color='#1b2540', rim=GOLD, z=0):
    box(w, d, h, (0, 0, z - h/2), color, bevel=.12)
    box(w + .08, d + .08, .07, (0, 0, z - h + .05), rim, bevel=.03, rough=.35, metal=.6)

def lights(key=4.4, warm='#ffe2b8', fill='#9fb8ff', rim=True, key_rot=(50, 0, -35)):
    sc = bpy.context.scene
    def L(kind, name, energy, color, rot, loc=(0, 0, 0), size=None, angle=None):
        ld = bpy.data.lights.new(name, kind); ld.energy = energy; ld.color = hx(color)[:3]
        if angle is not None: ld.angle = math.radians(angle)
        if size is not None: ld.size = size
        o = bpy.data.objects.new(name, ld); sc.collection.objects.link(o)
        o.rotation_euler = tuple(math.radians(v) for v in rot); o.location = loc; return o
    L('SUN', 'key', key, warm, key_rot, angle=12)
    L('SUN', 'fill', key * .34, fill, (55, 0, 115), angle=40)
    L('SUN', 'bounce', key * .12, '#ffd9a8', (-60, 0, 20), angle=60)
    if rim: L('SUN', 'rim', key * .45, '#fff4dc', (110, 0, 200), angle=8)

def camera(target=(0, 0, 0), dist=10, yaw=35, pitch=28, lens=50, ortho=None, shift_y=0.0):
    sc = bpy.context.scene
    c = bpy.data.cameras.new('cam'); c.lens = lens; c.shift_y = shift_y
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    o = bpy.data.objects.new('cam', c); sc.collection.objects.link(o)
    y, p = math.radians(yaw), math.radians(pitch); t = Vector(target)
    o.location = t + Vector((math.sin(y) * math.cos(p), -math.cos(y) * math.cos(p), math.sin(p))) * dist
    d = t - o.location; o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    sc.camera = o; return o

def render(path, w, h, samples=32):
    sc = bpy.context.scene
    sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.resolution_percentage = 100
    sc.cycles.samples = samples; sc.render.filepath = path
    bpy.ops.render.render(write_still=True)

def rng(seed):
    return random.Random(seed)

def prism(w, d, h, loc=(0, 0, 0), color='#888', parent=None, **k):
    """Triangular pediment: base width w along X, depth d along Y, apex height h."""
    x, y = w/2, d/2
    v = [(-x, -y, 0), (x, -y, 0), (0, -y, h), (-x, y, 0), (x, y, 0), (0, y, h)]
    f = [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]
    me = bpy.data.meshes.new('pr'); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new('pr', me); bpy.context.scene.collection.objects.link(o); o.location = loc
    bpy.context.view_layer.objects.active = o
    return _fin(o, color, .03, parent=parent, **k)
