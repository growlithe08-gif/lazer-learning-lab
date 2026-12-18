"""Pack the T21 cast renders into webp: a 5-frame sprite sheet per master (idle, blink, wave, walkA, walkB),
all cropped to one shared box so every master stands at the same scale, and a portrait from the same clay model."""
import glob, os, sys
from PIL import Image
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/t21png/cast'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'assets/t21'
slugs = sorted({os.path.basename(p).split('.')[0] for p in glob.glob(SRC + '/*.portrait.png')})
slugs = [s for s in slugs if all(os.path.exists('%s/%s.f%d.png' % (SRC, s, i)) for i in range(5))]
def union(paths):
    b = None
    for p in paths:
        x = Image.open(p).getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
        if x: b = x if b is None else (min(b[0], x[0]), min(b[1], x[1]), max(b[2], x[2]), max(b[3], x[3]))
    return b
fb = union(['%s/%s.f%d.png' % (SRC, s, i) for s in slugs for i in range(5)])
pb = union(['%s/%s.portrait.png' % (SRC, s) for s in slugs])
fb = (max(0, fb[0] - 4), max(0, fb[1] - 4), min(200, fb[2] + 4), min(260, fb[3] + 2))
pb = (max(0, pb[0] - 6), max(0, pb[1] - 6), min(420, pb[2] + 6), min(480, pb[3]))
fw, fh = fb[2] - fb[0], fb[3] - fb[1]
print('frames', len(slugs), 'frame box', fb, fw, fh, 'portrait box', pb)
for s in slugs:
    sh = Image.new('RGBA', (fw * 5, fh))
    for i in range(5): sh.paste(Image.open('%s/%s.f%d.png' % (SRC, s, i)).convert('RGBA').crop(fb), (fw * i, 0))
    sh.save('%s/cast/%s.webp' % (OUT, s), 'WEBP', quality=79, method=6)
    pr = Image.open('%s/%s.portrait.png' % (SRC, s)).convert('RGBA').crop(pb)
    pr = pr.resize((300, round(300 * pr.height / pr.width)), Image.LANCZOS)
    pr.save('%s/portrait/%s.webp' % (OUT, s), 'WEBP', quality=79, method=6)
open('%s/cast/box.txt' % OUT, 'w').write('%d %d\n' % (fw, fh))
