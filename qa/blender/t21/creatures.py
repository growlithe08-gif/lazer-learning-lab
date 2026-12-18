"""T21: re-render every creature, fossil cast and hangar machine in Blender, from the meshes the site's own builder
exports (export-models.js), with the shared clay material (t16/lib.py mat), warm key light and a contact-shadow catcher.
Per model: a six-angle turntable (frame 0 = the 3/4 view used as the in-page sprite) and, for zoo animals, one stride frame.
usage: PART=i/n python creatures.py MODELDIR OUTDIR [group,...]"""
import sys, os, json, math, glob
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 't16'))
import bpy, bmesh, lib
MD, OUT = sys.argv[1], sys.argv[2]; groups = sys.argv[3].split(',') if len(sys.argv) > 3 else ['zoo', 'fossil', 'machine']
part = os.environ.get('PART'); W, H, SAMP, ANG = 240, 200, 14, 6
def mesh(d, name):
    root = lib.empty((0, 0, 0))
    for k, m in enumerate(d['meshes']):
        p = m['p']; v = [(p[i], -p[i + 2], p[i + 1]) for i in range(0, len(p), 3)]; ix = m['i']
        f = [(ix[i], ix[i + 1], ix[i + 2]) for i in range(0, len(ix) - 2, 3)]
        me = bpy.data.meshes.new('m%d' % k); me.from_pydata(v, [], f); me.validate(); me.update()
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bm.to_mesh(me); bm.free()
        for pg in me.polygons: pg.use_smooth = True
        o = bpy.data.objects.new('o%d' % k, me); bpy.context.scene.collection.objects.link(o); o.parent = root
        if len(me.polygons) < 4000: sd = o.modifiers.new('sd', 'SUBSURF'); sd.levels = sd.render_levels = 1  # chunky clay: round the low-poly facets
        me.materials.append(lib.mat('#' + m['c'], max(.45, min(.85, m.get('r', .7))), 1.5 if m.get('e') else 0, min(.4, m.get('m', 0)), m.get('o', 1)))
    return root
def catcher():
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0)); pl = bpy.context.active_object; pl.is_shadow_catcher = True
def setup(d):
    lib.reset(); sc = bpy.context.scene; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
    lib.lights(key=4.0); catcher()
    h = d['h'] or 1.0; dist = 6.4; dz = 1.2 + h * .35 - h * .45
    lib.camera((0, 0, h * .45), math.hypot(dist, dz), math.degrees(.62), math.degrees(math.atan2(dz, dist)), 50)
def todo(group):
    fs = sorted(glob.glob(os.path.join(MD, group, '*.json')))
    if part: i, n = map(int, part.split('/')); fs = fs[i::n]
    return fs
for g in groups:
    od = os.path.join(OUT, g); os.makedirs(od, exist_ok=True)
    for f in todo(g):
        st = os.path.basename(f)[:-5]
        if os.path.exists(os.path.join(od, st + '.t%d.png' % (ANG - 1))): continue
        J = json.load(open(f)); setup(J['idle']); root = mesh(J['idle'], 'idle')
        for a in range(ANG):
            root.rotation_euler = (0, 0, math.radians(-a * 360 / ANG)); lib.render(os.path.join(od, st + '.t%d.png' % a), W, H, SAMP)
        if J.get('walk'):
            bpy.data.objects.remove(root, do_unlink=True); [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects) if o.name.startswith('o') and o.parent is None and o.type == 'MESH']
            setup(J['walk']); mesh(J['walk'], 'walk'); lib.render(os.path.join(od, st + '.w.png'), W, H, SAMP)
        print(g, st, flush=True)
