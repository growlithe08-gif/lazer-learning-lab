"""T21 campus sprites in the same clay style: the Explorer (four facings x idle, walkA, walkB) and three clouds.
Run: bpyenv/bin/python sprites.py OUTDIR"""
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 't16'))
import lib, figure
R = math.radians
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
EXP = {'name': 'Explorer', 'coat': '#2c5ea8', 'trim': '#d8b46a', 'hat': 'explorer', 'prop': 'map'}
# facings in world terms: the campus camera looks north (+Y), so "down" faces the camera
FACE = {'down': 0, 'right': 90, 'up': 180, 'left': -90}
for fk, deg in FACE.items():
    for pose in ('idle', 'walkA', 'walkB'):
        p = os.path.join(OUT, 'explorer.%s.%s.png' % (fk, pose))
        if os.path.exists(p): continue
        lib.reset(); figure.person(EXP, pose, R(deg)); lib.lights(key=3.6)
        lib.camera((0, 0, 1.0), 4.6, 0, 25, 50); lib.render(p, 200, 260, 18)
import random
for k in range(3):
    p = os.path.join(OUT, 'cloud%d.png' % k)
    if os.path.exists(p): continue
    lib.reset(); r = random.Random(40 + k)
    for i in range(7 + k * 2):
        x = (i - (3 + k)) * .55 + r.uniform(-.2, .2)
        lib.sph(r.uniform(.45, .85), (x, r.uniform(-.3, .3), r.uniform(0, .35)), '#e9edf6', scale=(1, .8, .72), rough=.9)
    lib.lights(key=2.2, warm='#ffc98a', fill='#7f97d8', key_rot=(78, 0, -10))
    lib.camera((0, 0, .2), 9 + k * 1.2, 0, 4, 50); lib.render(p, 520, 220, 16)
print('done')
