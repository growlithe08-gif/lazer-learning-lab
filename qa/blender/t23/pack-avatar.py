"""T23: pack the avatar layer renders (avatar.py) into one sheet per layer: 3 frames across (idle, walkA, walkB),
row 0 = shaded clay, row 1 = ID pass snapped to pure red/green/blue/black. usage: python pack-avatar.py SRC OUT"""
import sys, os, glob, json
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
names = sorted({os.path.basename(f).split('.')[0] for f in glob.glob(SRC + '/*.shade.png')})
box = None
for f in glob.glob(SRC + '/*.shade.png'):
    b = Image.open(f).getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    if b: box = b if not box else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
box = (max(0, box[0] - 2), max(0, box[1] - 2), box[2] + 2, box[3] + 2); fw, fh = box[2] - box[0], box[3] - box[1]
def snap(px):
    r, g, b, a = px
    if a < 8: return (0, 0, 0, 0)
    m = max(r, g, b)
    if m < 110: return (0, 0, 0, a)
    return (255, 0, 0, a) if m == r else (0, 255, 0, a) if m == g else (0, 0, 255, a)
for n in names:
    sh = Image.new('RGBA', (fw * 3, fh * 2), (0, 0, 0, 0))
    for i in range(3):
        s = Image.open('%s/%s.%d.shade.png' % (SRC, n, i)).crop(box); d = Image.open('%s/%s.%d.id.png' % (SRC, n, i)).crop(box)
        d.putdata([snap(p) for p in d.getdata()]); sa = s.getchannel('A'); d.putalpha(sa)
        sh.paste(s, (i * fw, 0)); sh.paste(d, (i * fw, fh))
    sh.save('%s/%s.webp' % (OUT, n), 'WEBP', lossless=True, method=6)
a = Image.open('%s/body-jacket.0.shade.png' % SRC).crop(box).getchannel('A').point(lambda v: 255 if v > 60 else 0)
b = a.getbbox(); col = [x for x in range(fw) if a.getpixel((x, b[3] - 1))]
print(json.dumps({'fw': fw, 'fh': fh, 'top': b[1], 'foot': b[3], 'cx': (min(col) + max(col)) / 2 if col else fw / 2}))
