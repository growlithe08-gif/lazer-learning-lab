"""T21: audit the Blender creature/fossil/machine models against Meshy's web-asset standards
(game-ready budget 100-15,000 triangles at the low end for web/mobile; origin at the base; PBR base colour + roughness/metal).
Triangles are counted as rendered: a part under 4,000 faces gets one Catmull-Clark level in creatures.py (x4)."""
import glob, json, os, sys
MD = sys.argv[1]; rep = {}
for g in ('zoo', 'fossil', 'machine'):
    tris = []; off = []; pbr = 0; n = 0
    for f in sorted(glob.glob(os.path.join(MD, g, '*.json'))):
        J = json.load(open(f))['idle']; t = 0; zmin = 1e9; parts = 0; okp = 0
        for m in J['meshes']:
            k = len(m['i']) // 3; t += k * 4 if k < 4000 else k; parts += 1
            okp += 1 if ('c' in m) else 0
            p = m['p']; zmin = min([zmin] + [p[i + 1] for i in range(0, len(p), 3)])
        tris.append(t); off.append(abs(zmin)); pbr += okp == parts; n += 1
    tris.sort()
    rep[g] = {'models': n, 'tris_median': tris[n // 2], 'tris_max': tris[-1], 'over_15000': sum(1 for x in tris if x > 15000),
              'base_offset_max': round(max(off), 3), 'base_off_over_0.05': sum(1 for x in off if x > .05), 'pbr_complete': pbr}
print(json.dumps(rep, indent=1))
