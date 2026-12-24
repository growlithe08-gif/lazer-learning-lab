"""T33-P2: render the 21 wing buildings and wing icons.  python render21.py wings|icons [n,n,...]"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib, props as P, buildings21 as B21
OUT = os.environ.get('T16_OUT', '/tmp/t16png')
stage = sys.argv[1]; only = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else list(range(1, 22))
def ground(w, d): lib.plinth(w, d, .4, z=0); lib.box(w - .2, d - .2, .06, (0, 0, .03), '#5a9a48', bevel=.02)
if stage == 'wings':
    o = os.path.join(OUT, 'wing'); os.makedirs(o, exist_ok=True)
    for n in only:
        lib.reset(); ground(6.0, 4.4); lib.box(1.0, 2.2, .02, (0, -1.1, .065), '#d8d0c0', bevel=.005)
        B21.WINGS21[n](lib.empty((0, .5, .06)))
        for x in (-2.4, 2.4): P.tree(lib.empty((x, 1.4, .06)), '#4f9a4a', 1.2)
        for x in (-1.45, 1.45): P.lamp(lib.empty((x, -1.75, .06)))
        lib.lights(); lib.camera((0, .0, 1.0), 12.6, 24, 19, 50)
        lib.render(os.path.join(o, 'wing-%d.png' % n), 1000, 700, 40); print('wing', n, flush=True)
if stage == 'icons':
    o = os.path.join(OUT, 'icon'); os.makedirs(o, exist_ok=True)
    for n in only:
        if n not in B21.ICONS21: continue
        lib.reset(); B21.ICONS21[n](lib.empty((0, 0, 0))); lib.lights()
        big = n in (3, 12, 19, 20)
        lib.camera((0, 0, .45), 4.6 if big else 3.6, 25, 22, 50)
        lib.render(os.path.join(o, 'wing-%d.png' % n), 256, 256, 32); print('icon', n, flush=True)
