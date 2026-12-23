"""Pack new T21 cast renders with the SAME crop boxes as the shipped sheets (qa/blender/t21/pack-cast.py takes the
union box of whatever it packs, which would change the scale of a partial batch). Boxes measured against a fresh
render of an existing curator (f1): frames (40,17,157,218) -> 117x201, portrait (86,17,345,480) -> 300x536.
usage: python3 pack_cast_fixed.py SRC slug,slug,..."""
import os, sys
from PIL import Image
SRC, slugs = sys.argv[1], sys.argv[2].split(',')
FB, PB, OUT = (40, 17, 157, 218), (86, 17, 345, 480), 'assets/t21'
for s in slugs:
    fr = ['%s/%s.f%d.png' % (SRC, s, i) for i in range(5)]
    if not all(os.path.exists(p) for p in fr + ['%s/%s.portrait.png' % (SRC, s)]): print('missing', s); continue
    sh = Image.new('RGBA', (117 * 5, 201))
    for i, p in enumerate(fr): sh.paste(Image.open(p).convert('RGBA').crop(FB), (117 * i, 0))
    sh.save('%s/cast/%s.webp' % (OUT, s), 'WEBP', quality=79, method=6)
    pr = Image.open('%s/%s.portrait.png' % (SRC, s)).convert('RGBA').crop(PB)
    pr.resize((300, round(300 * pr.height / pr.width)), Image.LANCZOS).save('%s/portrait/%s.webp' % (OUT, s), 'WEBP', quality=79, method=6)
    print('packed', s)
