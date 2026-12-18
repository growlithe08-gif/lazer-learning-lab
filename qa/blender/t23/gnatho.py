"""T23: the Bite-Force Lab bench, a clay gnathodynamometer (bite-force meter): two padded bite plates on a load-cell
beam, a cable, and a round dial gauge whose face is left blank so the page can turn a needle on it.
usage: python gnatho.py OUT.png  -> prints the dial centre and radius in image pixels (JSON)."""
import sys, os, math, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 't16'))
import bpy, lib
from lib import box, cyl, sph, tor, GOLD
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
R = math.radians
lib.reset()
W, H = 720, 460
STEEL, DARK, PAD, NAVY = '#b9c2cc', '#2a3246', '#c2453a', '#1b2540'
lib.plinth(5.2, 2.4, .3, NAVY)
# load-cell stand and beam
box(.9, .9, .12, (-1.2, 0, .06), DARK, bevel=.04)
cyl(.12, 1.0, (-1.2, 0, .62), STEEL, metal=.5, rough=.35)
box(1.5, .5, .42, (-1.2, 0, 1.25), STEEL, bevel=.08, metal=.45, rough=.35)        # transducer housing
box(.36, .3, .2, (-1.2, .26, 1.32), GOLD, bevel=.03, metal=.6, rough=.3)           # strain-gauge window
for z, s in ((1.62, 1), (1.98, -1)):                                               # two bite plates, open gap
    box(1.1, .5, .1, (-.25, 0, z), STEEL, bevel=.03, metal=.5, rough=.3)
    box(.8, .46, .08, (-.05, 0, z + .09 * s), PAD, bevel=.035, rough=.8)      # rubber bite pads facing the gap
box(.2, .5, .55, (-.85, 0, 1.8), STEEL, bevel=.04, metal=.5, rough=.3)             # hinge block joining plates to the beam
# cable
for i in range(14):
    t = i / 13.0; x = -.5 + t * 1.9; z = 1.05 - math.sin(t * math.pi) * .55
    sph(.07, (x, .05, z), '#1e1e24', sub=2)
# dial gauge
cyl(.1, .5, (1.55, 0, .25), DARK)
cyl(.95, .28, (1.55, 0, 1.4), '#2b3550', rot=(R(90), 0, 0), bevel=.05)              # body
dial = cyl(.82, .04, (1.55, -.16, 1.4), '#f3ead6', rot=(R(90), 0, 0), bevel=.01, rough=.7)
tor(.86, .07, (1.55, -.16, 1.4), GOLD, rot=(R(90), 0, 0), metal=.7, rough=.25)
cyl(.07, .06, (1.55, -.2, 1.4), '#2b3550', rot=(R(90), 0, 0))                        # needle hub
lib.lights(key=3.8)
cam = lib.camera((0.15, 0, 1.1), 8.6, 18, 13, 50)
sc = bpy.context.scene; sc.render.film_transparent = True; sc.render.resolution_x = W; sc.render.resolution_y = H; sc.render.resolution_percentage = 100
bpy.context.view_layer.update()
def px(p):
    v = world_to_camera_view(sc, cam, Vector(p)); return [round(v.x * W, 1), round((1 - v.y) * H, 1)]
c = px((1.55, -.18, 1.4)); e = px((1.55 + .82, -.18, 1.4)); t = px((1.55, -.18, 1.4 + .82))
lib.render(sys.argv[1], W, H, 48)
print('DIAL', json.dumps({'w': W, 'h': H, 'cx': c[0], 'cy': c[1], 'rx': round(e[0] - c[0], 1), 'ry': round(c[1] - t[1], 1)}))
