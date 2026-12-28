import os, zipfile, sys
# usage: python3 qa/tools/mkzip.py T33-P3g
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.makedirs(os.path.join(ROOT, 'dist'), exist_ok=True)
OUT = os.path.join(ROOT, 'dist', 'lazer-learning-lab-%s.zip' % sys.argv[1])
SKIP_DIRS = {'staging-photos', '.claude', 'qa', 'scripts', 'tools', 'beam-server', 'lll3d-src', 'netlify', '.git', 'dist', '.impeccable', 'node_modules', '__pycache__', 'graphify-out'}
SKIP_FILES = {'.mcp.json', '.gitignore', 'AWARDS-30-PROVISIONAL-FULL-DATASET.json', 'AWARDS-30-PROVISIONAL-FULL-DATASET.csv', 'MISSING-COUNTRY-PHOTOS-MANIFEST-2026-11-23.csv'}
AUDIT = lambda f: f.lower().endswith('.csv') or (f.startswith(('AWARDS-', 'MISSING-')) and f.endswith('.json'))   # raw working audit dumps; see KEEP below
REF = ''   # text of every page and script, to keep an audit file a page still reads
REF = '\n'.join(open(os.path.join(ROOT, _f), encoding='utf8', errors='ignore').read() for _f in os.listdir(ROOT) if _f.endswith(('.html', '.js')))
n = 0; size = 0
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for dp, dns, fns in os.walk(ROOT):
        rel = os.path.relpath(dp, ROOT)
        if rel == '.': dns[:] = [d for d in dns if d not in SKIP_DIRS]
        else: dns[:] = [d for d in dns if d not in ('__pycache__', 'node_modules')]
        for f in fns:
            if AUDIT(f) and f not in REF: continue
            if f in SKIP_FILES or f.lower().endswith(('.jpg', '.jpeg_', '.md', '.pyc')) or f.lower().endswith('.jpg'): continue
            if f.startswith('.') : continue
            p = os.path.join(dp, f); a = os.path.relpath(p, ROOT)
            z.write(p, a); n += 1; size += os.path.getsize(p)
z = zipfile.ZipFile(OUT); names = z.namelist()
assert 'index.html' in names
bad = [x for x in names if x.split('/')[0] in SKIP_DIRS or x.endswith(('.md', '.jpg')) or os.path.basename(x) in SKIP_FILES]
print(OUT, n, 'files', round(os.path.getsize(OUT) / 1e6, 1), 'MB zipped;', 'bad entries:', bad[:5])
