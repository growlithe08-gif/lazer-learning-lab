"""Convert T16 PNG renders to trimmed WebP in assets/t16 (cast frames -> one sheet)."""
import os, sys, glob, json
from PIL import Image
SRC = os.environ.get('T16_OUT', '/tmp/t16png'); ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
DST = os.path.join(ROOT, 'assets', 't16')
def save(im, path, q=80):
    os.makedirs(os.path.dirname(path), exist_ok=True); im.save(path, 'WEBP', quality=q, method=6)
for sub, q in (('room', 78), ('wing', 82), ('icon', 85)):
    for f in glob.glob(os.path.join(SRC, sub, '*.png')):
        im = Image.open(f).convert('RGBA')
        if sub == 'icon':
            b = im.getbbox(); s = max(b[2] - b[0], b[3] - b[1]) + 16; c = Image.new('RGBA', (s, s))
            c.paste(im.crop(b), ((s - (b[2] - b[0]))//2, (s - (b[3] - b[1]))//2)); im = c.resize((128, 128), Image.LANCZOS)
        save(im, os.path.join(DST, sub, os.path.basename(f)[:-4] + '.webp'), q)
for f in glob.glob(os.path.join(SRC, 'hero', '*.png')):
    im = Image.open(f).convert('RGBA'); save(im, os.path.join(DST, 'hero', os.path.basename(f)[:-4] + '.webp'), 82)
    w, h = im.size; save(im.resize((w//2, h//2), Image.LANCZOS), os.path.join(DST, 'hero', os.path.basename(f)[:-4] + '-sm.webp'), 80)
# cast sheets: frames side by side, cropped to a shared box
groups = {}
for f in glob.glob(os.path.join(SRC, 'cast', '*.f*.png')):
    groups.setdefault(os.path.basename(f).split('.f')[0], []).append(f)
for slug, fs in groups.items():
    fs.sort(); ims = [Image.open(f).convert('RGBA') for f in fs]
    bb = [im.getbbox() for im in ims]; x0 = min(b[0] for b in bb) - 4; y0 = min(b[1] for b in bb) - 4
    x1 = max(b[2] for b in bb) + 4; y1 = max(b[3] for b in bb) + 4
    cw, ch = x1 - x0, y1 - y0; sheet = Image.new('RGBA', (cw*len(ims), ch))
    for i, im in enumerate(ims): sheet.paste(im.crop((x0, y0, x1, y1)), (i*cw, 0))
    save(sheet, os.path.join(DST, 'cast', slug + '.webp'), 82)
for f in glob.glob(os.path.join(SRC, 'cast', 'beam-portrait.png')):
    im = Image.open(f).convert('RGBA'); save(im.crop(im.getbbox()), os.path.join(DST, 'cast', 'beam-portrait.webp'), 85)
print('packed', sum(len(fs) for _, _, fs in os.walk(DST)), 'files')
