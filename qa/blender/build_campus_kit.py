"""T38: the Grand Atrium and the 21 wing buildings as 3D models for Campus Walk -> assets/3d/campus.glb.
Same builders as the campus pictures (t16/buildings21.py); materials are renamed role__rrggbb so the site's shaders give them stone, brick, glass and so on.
Run from any scratch folder: python qa/blender/build_campus_kit.py out.glb"""
import sys, os, math
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, 't16'))
import bpy, lib
_f = lib._fin
def fin(o, color, bevel=0.0, smooth=True, rough=.62, metal=0.0, emit=0.0, parent=None, seg=3): return _f(o, color, bevel, smooth, rough, metal, emit, parent, 2 if bevel > .025 else 1)
lib._fin = fin
import colorsys
def role(c, rough, emit, metal, alpha):
    c = c.lstrip('#').lower(); c = ''.join(x * 2 for x in c) if len(c) == 3 else c; r, g, b = (int(c[i:i+2], 16) / 255 for i in (0, 2, 4)); h, l, s = colorsys.rgb_to_hls(r, g, b)
    if emit: return 'glow__' + c
    if metal > .2: return ('gold__' if s > .3 and .08 < h < .17 else 'metal__') + c
    if alpha < 1 or rough < .2: return 'glass__' + c
    if s < .32 and l > .42: return 'stone__' + c
    if .02 < h < .13 and l < .5: return 'wood__' + c
    if .2 < h < .45 and s > .25 and l < .5: return 'leaf__' + c
    return 'paint__' + c
M = {}
def mat(c, rough=.62, emit=0.0, metal=0.0, alpha=1.0, name=None):
    k = role(c, rough, emit, metal, alpha)
    if k not in M: M[k] = bpy.data.materials.new(k)
    return M[k]
lib.reset(); lib.mat = mat; bpy.ops.wm.read_factory_settings(use_empty=True)
import props as P, buildings as B, buildings21 as B21
for m in (P, B, B21):
    if hasattr(m, 'mat'): m.mat = mat
out = []
for n in sorted(B21.WINGS21):
    e = lib.empty((0, 0, 0)); B21.WINGS21[n](e); bpy.context.view_layer.update()
    obs = [o for o in e.children_recursive if o.type == 'MESH']; bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.join()
    j = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); j.name = j.data.name = 'wing_%d' % n if n else 'atrium'
    for q in list(e.children_recursive) + [e]:
        if q != j: bpy.data.objects.remove(q)
    d = j.dimensions; print(j.name, [round(v, 2) for v in d], len(j.data.polygons), flush=True); out.append(j)
bpy.ops.object.select_all(action='DESELECT')
for o in out: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=sys.argv[1], export_format='GLB', use_selection=True, export_apply=True, export_texcoords=False, export_materials='EXPORT', export_yup=True); print('done', os.path.getsize(sys.argv[1]) // 1024, 'KB')
