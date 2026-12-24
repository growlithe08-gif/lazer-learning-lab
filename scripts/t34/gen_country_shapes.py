"""T34: country silhouettes for the Research Log ("The Land of ..." section), in place of the landscape photo slot.
Outlines come from scripts/t34/ne_country_extract.json.gz (Natural Earth admin-0, public domain; 1:50m, or 1:10m for small countries;
see extract_ne.py), projected to the site's 1000x500 equirectangular map. The locator's world map comes from world-map-data.js.
Writes country-shapes-data.js: per country the outline redrawn true to shape at its own latitude (x scaled by cos(latitude)),
fitted to a 200-unit box, with a km scale factor, plus a low-detail world map and highlight for the locator inset.
Antimeridian countries are unwrapped; far-off overseas parts (under 30% of the land area, away from the main landmass) are left out
of the silhouette and counted, and still show on the locator."""
import os, re, json, math, gzip
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open(os.path.join(R, 'world-map-data.js'), encoding='utf-8').read()
C = json.loads(re.search(r'c:(\{.*\})\s*\};?\s*$', src, re.S).group(1))
KM_PER_UNIT = 40030.0 / 2 / 500 * 1   # 500 units = 180 degrees of latitude = 20,015 km
def rings(p):
    out = []
    for part in re.findall(r'M[^M]*', p):
        pts = [(float(a), float(b)) for a, b in re.findall(r'(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)', part)]
        if len(pts) >= 3: out.append(pts)
    return out
def bbox(pts): xs = [x for x, _ in pts]; ys = [y for _, y in pts]; return min(xs), min(ys), max(xs), max(ys)
def area(pts): return abs(sum(pts[i][0] * pts[i - 1][1] - pts[i - 1][0] * pts[i][1] for i in range(len(pts)))) / 2
def width(rs): b = bbox([q for r in rs for q in r]); return b[2] - b[0]
def unwrap(rs):
    if width(rs) < 500: return rs
    best = rs
    for cond, dx in ((lambda m: m < 500, 1000), (lambda m: m >= 500, -1000)):
        t = [[(x + dx, y) for x, y in r] if cond(sum(x for x, _ in r) / len(r)) else r for r in rs]
        if width(t) < width(best): best = t
    return best
def gap(a, b): return max(0, max(a[0], b[0]) - min(a[2], b[2]), max(a[1], b[1]) - min(a[3], b[3]))
def tarea(r):   # area corrected for latitude
    lat = 90 - (sum(y for _, y in r) / len(r)) * 180 / 500
    return area(r) * math.cos(math.radians(lat))
def cluster(rs):
    rs = sorted(rs, key=tarea, reverse=True)
    keep = [rs[0]]; cb = bbox(rs[0]); rest = rs[1:]; changed = True
    while changed:
        changed = False
        diag = math.hypot(cb[2] - cb[0], cb[3] - cb[1])
        g = max(15.0, 0.5 * diag)
        for r in list(rest):
            b = bbox(r)
            if gap(cb, b) <= g:
                keep.append(r); rest.remove(r); cb = (min(cb[0], b[0]), min(cb[1], b[1]), max(cb[2], b[2]), max(cb[3], b[3])); changed = True
    tot = sum(tarea(r) for r in rs); dropped = sum(tarea(r) for r in rest)
    b0 = bbox(rs[0])
    if rest and (dropped > 0.3 * tot or max(b0[2] - b0[0], b0[3] - b0[1]) < 8): return rs, 0   # island nations of small atolls keep every island
    return keep, len(rest)
def simplify(pts, tol):   # Douglas-Peucker
    if len(pts) < 5: return pts
    def dp(a, b):
        (x1, y1), (x2, y2) = pts[a], pts[b]; dx, dy = x2 - x1, y2 - y1; L = math.hypot(dx, dy) or 1e-9
        best, bi = -1, -1
        for i in range(a + 1, b):
            d = abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / L if L > 1e-9 else math.hypot(pts[i][0] - x1, pts[i][1] - y1)
            if d > best: best, bi = d, i
        return [a, b] if best <= tol else dp(a, bi)[:-1] + dp(bi, b)
    import sys; sys.setrecursionlimit(100000)
    keep = dp(0, len(pts) - 1); out = [pts[i] for i in keep]
    return out if len(out) >= 3 else pts[:3]
def path(rs, f, ox, oy, sx, tol, minarea=0.0):
    s = []
    big = max(area([((x - ox) * sx * f, (y - oy) * f) for x, y in r]) for r in rs) if minarea else 0   # atoll nations (no mainland) keep every island
    for r in rs:
        pts = [((x - ox) * sx * f, (y - oy) * f) for x, y in r]
        if minarea and len(rs) > 1 and big > 400 and area(pts) < minarea: continue   # islets too small to see beside a mainland
        pts = simplify(pts, tol)
        s.append('M' + 'L'.join('%.1f %.1f' % q for q in pts) + 'Z')
    if not s and minarea: return path(rs, f, ox, oy, sx, tol)   # every island is tiny (atoll nations): keep them all
    return ''.join(s)
BOX = 200.0
import subprocess
OURS = set(json.loads(subprocess.run(['node', '-e', "global.window=global;eval(require('fs').readFileSync('data.js','utf8')+';console.log(JSON.stringify(COUNTRIES.map(c=>c.code.toUpperCase())))')"],
                                    capture_output=True, text=True, cwd=R).stdout))
assert len(OURS) == 195, len(OURS)
shapes, world = {}, []
NE = json.load(gzip.open(os.path.join(R, 'scripts/t34/ne_country_extract.json.gz'), 'rt', encoding='utf-8'))
proj = lambda lon, lat: ((lon + 180) * 1000 / 360, (90 - lat) * 500 / 180)
for code, c in C.items():
    if code not in OURS:   # territories: drawn only as part of the locator's world map (our countries' own 'loc' paths complete it)
        world.append(path(rings(c['p']), 0.24, 0, 0, 1, 1.2))
for code in sorted(OURS):
    e = NE[code]; c = {'n': e['admin']}
    ne_rings = [[proj(x, y) for x, y in poly[0]] for poly in e['polys'] if len(poly[0]) >= 4]
    rs = unwrap(ne_rings)
    if not rs: continue
    keep, ndrop = cluster(rs)
    b = bbox([q for r in keep for q in r])
    lat = 90 - ((b[1] + b[3]) / 2) * 180 / 500
    sx = max(0.2, math.cos(math.radians(lat)))
    w, h = (b[2] - b[0]) * sx, (b[3] - b[1])
    f = BOX / max(w, h, 1e-6)
    shapes[code] = {'n': c['n'], 'p': path(keep, f, b[0], b[1], sx, 0.8, 0.5), 'src': e['scale'], 'w': round(w * f, 1), 'h': round(h * f, 1),
                    'km': float('%.4g' % (KM_PER_UNIT / f)), 'lat': round(lat, 2), 'lon': round((((b[0] + b[2]) / 2) * 360 / 1000) % 360 - 180, 2),
                    'far': ndrop, 'loc': path(ne_rings, 0.24, 0, 0, 1, 0.6, 0.02), 'cx': round((b[0] + b[2]) / 2 % 1000 * 0.24, 1), 'cy': round((b[1] + b[3]) / 2 * 0.24, 1),
                    'tiny': 1 if max(b[2] - b[0], b[3] - b[1]) < 6 else 0}
far = {k: v['far'] for k, v in shapes.items() if v['far']}
# Microstates under 0.25 degrees across are shown among their neighbours (a 1.5-degree window), since alone they are a few points.
REGION = {'VA', 'MC', 'SM', 'LI'}
def clip(ring, w):   # Sutherland-Hodgman against the window rectangle
    def cut(pts, inside, inter):
        out = []
        for i in range(len(pts)):
            a, b = pts[i - 1], pts[i]
            if inside(b):
                if not inside(a): out.append(inter(a, b))
                out.append(b)
            elif inside(a): out.append(inter(a, b))
        return out
    def ix(x0):
        return lambda a, b: (x0, a[1] + (b[1] - a[1]) * (x0 - a[0]) / ((b[0] - a[0]) or 1e-12))
    def iy(y0):
        return lambda a, b: (a[0] + (b[0] - a[0]) * (y0 - a[1]) / ((b[1] - a[1]) or 1e-12), y0)
    pts = ring
    for inside, inter in ((lambda q: q[0] >= w[0], ix(w[0])), (lambda q: q[0] <= w[2], ix(w[2])),
                          (lambda q: q[1] >= w[1], iy(w[1])), (lambda q: q[1] <= w[3], iy(w[3]))):
        if not pts: break
        pts = cut(pts, inside, inter)
    return pts
allr = {k: [[proj(x, y) for x, y in poly[0]] for poly in e['polys'] if len(poly[0]) >= 4] for k, e in NE.items()}
for code in sorted(REGION):
    t = allr[code]; b = bbox([q for r in t for q in r])
    cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
    lat = 90 - cy * 180 / 500; sx = math.cos(math.radians(lat))
    hh = 0.75 * 500 / 180; hw = hh * 1.45 / sx          # window half-height (map units) and half-width before cos scaling
    win = (cx - hw, cy - hh, cx + hw, cy + hh)
    f = BOX / (2 * hw * sx)
    nb = [c2 for k, rr in allr.items() if k != code for r in rr if gap(win, bbox(r)) == 0 for c2 in [clip(r, win)] if len(c2) >= 3]
    shapes[code]['rg'] = {'nb': path(nb, f, win[0], win[1], sx, 0.5), 't': path(t, f, win[0], win[1], sx, 0.2),
                          'w': round(2 * hw * sx * f, 1), 'h': round(2 * hh * f, 1), 'km': float('%.4g' % (KM_PER_UNIT / f)),
                          'x': round((cx - win[0]) * sx * f, 1), 'y': round((cy - win[1]) * f, 1)}
assert set(shapes) == OURS, OURS - set(shapes)
out = ('/* GENERATED by scripts/t34/gen_country_shapes.py from world-map-data.js (Natural Earth 1:50m, public domain). '
       'Country outlines true to shape at their own latitude, for the Research Log. */\n'
       'window.LLL_COUNTRY_SHAPES={world:%s,c:%s};\n') % (json.dumps(''.join(world)), json.dumps(shapes, ensure_ascii=False, separators=(',', ':')))
open(os.path.join(R, 'country-shapes-data.js'), 'w', encoding='utf-8').write(out)
print('countries', len(shapes), 'size KB', len(out) // 1024, 'with far parts left out', far)
