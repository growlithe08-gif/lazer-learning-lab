"""T21 cast: one Blender clay model per Wing/Room Master (qa/blender/t16/figure.py, same records as T16),
rendered as a five-frame stage sheet (idle, blink, wave, walkA, walkB) and a large portrait from the SAME model,
so the walking/stage sprite and the clicked portrait can never differ.  usage: python cast.py [slug,...]"""
import sys, os, json, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 't16'))
import lib, figure
ROOT = os.environ.get('T21_ROOT') or os.path.abspath(os.path.join(HERE, '..', '..', '..')); OUT = os.environ.get('T21_OUT', '/tmp/t21png') + '/cast'
os.makedirs(OUT, exist_ok=True)
s = open(os.path.join(ROOT, 'museum-cast-data.js')).read(); CAST = json.loads(s[s.index('{'):s.rstrip().rstrip(';').rindex('}') + 1])
stem = lambda f: f[:-5] if f.endswith('.html') else f
people = [dict(w, slug='wing-%d' % w['n']) for w in CAST['wings']] + [dict(d['dean'], n=d['n'], slug='dean-%d' % d['n']) for d in CAST.get('districts', [])] + [dict(r, slug=stem(r['f'])) for r in CAST['rooms']]
only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
part = os.environ.get('PART')  # "i/n" to split the job across processes
if part: i, n = map(int, part.split('/')); people = people[i::n]
for sp in people:
    if only and sp['slug'] not in only: continue
    if os.path.exists(os.path.join(OUT, sp['slug'] + '.portrait.png')): continue
    for k, pose in enumerate(['idle', 'blink', 'wave', 'walkA', 'walkB']):
        lib.reset(); figure.person(sp, pose, figure.math.radians(50) if pose.startswith('walk') else 0); lib.lights()
        lib.camera((0, 0, .98), 4.3, 6 if pose.startswith('walk') else 22, 7 if pose.startswith('walk') else 9, 50)
        lib.render(os.path.join(OUT, '%s.f%d.png' % (sp['slug'], k)), 200, 260, 18)
    lib.reset(); figure.person(sp, 'idle', 0); lib.lights(); lib.camera((0, 0, 1.2), 3.2, 18, 6, 50)
    lib.render(os.path.join(OUT, sp['slug'] + '.portrait.png'), 420, 480, 40)
    print('cast', sp['slug'], flush=True)
