"""T37: the campus after dark, for the Grand Atrium hero. First: T16_BLEND=campus.blend python render_all.py campus  (about 8 minutes)
Then: T16_OUT=out python campus_night.py campus.blend [divide size by]. The Atrium is the brightest thing in it; each wing glows in its district colour."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, lib, campus21 as C21
R = math.radians; bpy.ops.wm.open_mainfile(filepath=sys.argv[1]); q = int(sys.argv[2]) if len(sys.argv) > 2 else 1
def pt(x, y, z, e, c, r=.12):
    ld = bpy.data.lights.new('p', 'POINT'); ld.energy = e; ld.color = lib.hx(c)[:3]; ld.shadow_soft_size = r; o = bpy.data.objects.new('p', ld); bpy.context.scene.collection.objects.link(o); o.location = (x, y, z)
for d, col, n, x, y, rot in C21.layout(6.9, 5.9, cy=.4, a0=212, a1=-32):
    fx, fy = math.sin(rot), -math.cos(rot); pt(x + fx * .62, y + fy * .62, .62, 11, '#ffc27a', .06); pt(x + fx * 1.0, y + fy * 1.0, 1.4, 17, col, .3)
for x in (-1.2, 1.2):
    for y in (-2.0, -5.0): pt(x, y - .12, 1.5, 30, '#ffcf8a', .16)
for x in (-1.3, -.45, .45, 1.3): pt(x, -1.62, .45, 26, '#ffb860', .1)
for x in (-1.9, 1.9): pt(x, .2, 3.3, 70, '#ffcf8a', .3)
pt(0, -.9, 3.5, 60, '#ffd9a0', .3); pt(0, -3.5, .75, 26, '#8fe0ff', .2); pt(0, -2.2, 4.4, 46, '#ffd9a0', .5)
w = bpy.context.scene.world.node_tree.nodes['Background']; w.inputs[0].default_value = lib.hx('#0d1836'); w.inputs[1].default_value = .5
lib.lights(key=.3, warm='#9fb8ff', fill='#4a6ac0', key_rot=(48, 0, -30)); o = os.path.join(os.environ.get('T16_OUT', '/tmp/t16png'), 'hero'); os.makedirs(o, exist_ok=True)
lib.camera((0, -.5, .9), 22.6, 0, 33, 50, shift_y=.02); lib.render(os.path.join(o, 'campus.png'), 1920 // q, 1080 // q, 80); print('night', flush=True)
lib.camera((0, -.6, 1.0), 20.5, 0, 38, 40); lib.render(os.path.join(o, 'campus-tall.png'), 900 // q, 1100 // q, 72); print('tall', flush=True)
