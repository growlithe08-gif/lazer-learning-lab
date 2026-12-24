"""T34: world-map-data.js (made by qa/build-az.py, which is not rerun) stored Ashmore and Cartier Islands under AU, because Natural Earth
gives several Australian territories the same ISO_A2_EH code. This puts Australia's own outline (Natural Earth 1:50m, from
scripts/t34/ne_country_extract.json.gz) back under AU, in the same projection, precision and fields (p path, x/y centre, a area)."""
import os, re, json, gzip, math, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from gen_country_shapes import simplify, area   # noqa: E402  (importing runs the generator once; harmless)
P = os.path.join(R, 'world-map-data.js'); s = open(P, encoding='utf-8').read()
m = re.search(r'"AU":\{"n":"([^"]*)","p":"[^"]*","x":[-\d.]+,"y":[-\d.]+,"a":[-\d.]+\}', s)
assert m, 'AU entry not found'
if m.group(1) == 'Australia': print('already fixed'); sys.exit()
NE = json.load(gzip.open(os.path.join(R, 'scripts/t34/ne_country_extract.json.gz'), 'rt', encoding='utf-8'))
proj = lambda lon, lat: ((lon + 180) * 1000 / 360, (90 - lat) * 500 / 180)
rings = [simplify([proj(x, y) for x, y in poly[0]], 0.15) for poly in NE['AU']['polys'] if len(poly[0]) >= 4]
rings = [r for r in rings if area(r) > 0.05 or len(rings) == 1]
p = ''.join('M' + 'L'.join('%.1f %.1f' % q for q in r) + 'Z' for r in rings)
A = sum(area(r) for r in rings)
big = max(rings, key=area)   # label centre: area-weighted centroid of the mainland ring
cx = cy = a6 = 0
for i in range(len(big)):
    (x0, y0), (x1, y1) = big[i - 1], big[i]; k = x0 * y1 - x1 * y0; a6 += k; cx += (x0 + x1) * k; cy += (y0 + y1) * k
cx /= 3 * a6; cy /= 3 * a6
new = '"AU":{"n":"Australia","p":"%s","x":%.1f,"y":%.1f,"a":%.1f}' % (p, cx, cy, A)
s = s[:m.start()] + new + s[m.end():]
open(P, 'w', encoding='utf-8').write(s)
print('AU now Australia: rings', len(rings), 'area', round(A, 1), 'centre', round(cx, 1), round(cy, 1))
