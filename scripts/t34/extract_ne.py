"""T34: one-off extract of our 195 countries from Natural Earth admin-0 (public domain), saved as scripts/t34/ne_country_extract.json.gz.
1:50m for most countries; 1:10m where the country is under 2.5 degrees across (microstates and small islands, which 1:50m reduces to a few points).
Feature choice: ISO_A2 == code, else ISO_A2_EH == code with ADM0_A3 == ISO_A3_EH (France, Norway). Minor territories that share a
code (Ashmore and Cartier, Indian Ocean Territories, Coral Sea Islands for AU) are never chosen.
Usage: python3 scripts/t34/extract_ne.py <ne_50m_admin_0_countries.geojson> <ne_10m_admin_0_countries.geojson>"""
import sys, os, json, gzip, subprocess
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ours = json.loads(subprocess.run(['node', '-e', "global.window=global;eval(require('fs').readFileSync('data.js','utf8')+';console.log(JSON.stringify(COUNTRIES.map(c=>[c.code.toUpperCase(),c.name])))')"], capture_output=True, text=True, cwd=R).stdout)
def pick(feats, code):
    for f in feats:
        if f['properties'].get('ISO_A2') == code: return f
    for f in feats:
        p = f['properties']
        if p.get('ISO_A2_EH') == code and p.get('ADM0_A3') == p.get('ISO_A3_EH'): return f
def polys(g): return [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
def extent(f):
    pts = [q for poly in polys(f['geometry']) for q in poly[0]]
    xs = [q[0] for q in pts]; ys = [q[1] for q in pts]
    return max(max(ys) - min(ys), max(xs) - min(xs) if max(xs) - min(xs) < 180 else 0)
F50 = json.load(open(sys.argv[1]))['features']; F10 = json.load(open(sys.argv[2]))['features']
out, used10, miss = {}, [], []
for code, name in ours:
    f = pick(F50, code)
    if f is None or extent(f) < 2.5:
        g = pick(F10, code)
        if g is not None: f = g; used10.append(code)
    if f is None: miss.append(code); continue
    out[code] = {'admin': f['properties']['ADMIN'], 'scale': '10m' if code in used10 else '50m',
                 'polys': [[[[round(x, 4), round(y, 4)] for x, y in ring] for ring in poly[:1]] for poly in polys(f['geometry'])]}   # outer rings only
assert not miss, miss
with gzip.open(os.path.join(R, 'scripts/t34/ne_country_extract.json.gz'), 'wt', encoding='utf-8') as fh: json.dump(out, fh, separators=(',', ':'))
print('countries', len(out), '1:10m for', len(used10), used10)
for code, name in ours:
    a = out[code]['admin']
    if a.lower()[:4] != name.lower()[:4]: print('  name check', code, name, '->', a)
