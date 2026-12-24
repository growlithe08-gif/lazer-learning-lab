import bpy, sys, math
from mathutils import Vector
k, out = sys.argv[1], sys.argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','assets','3d',k+'.glb'))
obs = [o for o in bpy.context.scene.objects if o.type == 'MESH' and not o.parent] or [o for o in bpy.context.scene.objects if o.type=='MESH']
obs.sort(key=lambda o: o.name); n = len(obs); cols = 7
for i, o in enumerate(obs):
    bb = [o.matrix_world @ Vector(c) for c in o.bound_box]; mn = Vector([min(v[j] for v in bb) for j in range(3)]); mx = Vector([max(v[j] for v in bb) for j in range(3)])
    s = 1.7 / max(mx - mn); c = (mn + mx) / 2
    o.matrix_world = __import__('mathutils').Matrix.Translation(((i % cols) * 2.2, 0, -(i // cols) * 2.3)) @ __import__('mathutils').Matrix.Rotation(math.radians(24), 4, 'X') @ __import__('mathutils').Matrix.Rotation(math.radians(-32), 4, 'Z') @ __import__('mathutils').Matrix.Scale(s, 4) @ __import__('mathutils').Matrix.Translation(-c) @ o.matrix_world
sc = bpy.context.scene; rows = (n - 1) // cols + 1
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .4, .55, 1)
l = bpy.data.lights.new('s', 'SUN'); l.energy = 3; lo = bpy.data.objects.new('s', l); lo.rotation_euler = (.7, .3, .4); sc.collection.objects.link(lo)
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = cols * 2.2; co = bpy.data.objects.new('c', cam); co.location = ((cols - 1) * 1.1, -20, -(rows - 1) * 1.15); co.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(co); sc.camera = co
sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = False; sc.render.resolution_x = 1400; sc.render.resolution_y = int(1400 * rows * 2.3 / (cols * 2.2)); sc.render.filepath = out
bpy.ops.render.render(write_still=True); print('ORDER', [o.name for o in obs], sum(len(o.data.polygons) for o in obs))
