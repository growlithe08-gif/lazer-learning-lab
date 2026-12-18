"""Crop each Scale of the Universe Blender render to its alpha box and save a 320px WebP.
usage: python3 pack-scale.py SRC_DIR OUT_DIR  -> prints {key: [w, h]} for the manifest."""
import sys, os, glob, json
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); man = {}
for f in sorted(glob.glob(SRC + '/*.png')):
    k = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGBA')
    box = im.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox()
    im = im.crop(box); im.thumbnail((320, 320), Image.LANCZOS)
    im.save('%s/%s.webp' % (OUT, k), 'WEBP', quality=82, method=6); man[k] = list(im.size)
print(json.dumps(man, separators=(',', ':')))
