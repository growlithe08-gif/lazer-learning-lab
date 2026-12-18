"""Pack the T21 campus renders into assets/t21/campus: the campus layer, the Atrium layer cropped to its box
(its box goes into the JSON), the Explorer sheet (rows down/right/up/left x idle/walkA/walkB) and three clouds."""
import json, os, sys
from PIL import Image
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/t21png'
OUT = 'assets/t21/campus'; os.makedirs(OUT, exist_ok=True)
for view in ('walk', 'map'):
    jp = '%s/campus/campus-%s.json' % (SRC, view)
    if not os.path.exists(jp) or not os.path.exists('%s/campus/campus-%s.png' % (SRC, view)): continue
    J = json.load(open(jp))
    Image.open('%s/campus/campus-%s.png' % (SRC, view)).save('%s/campus-%s.webp' % (OUT, view), 'WEBP', quality=79, method=6)
    ap = '%s/campus/atrium-%s.png' % (SRC, view)
    if os.path.exists(ap):
        a = Image.open(ap).convert('RGBA'); b = a.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
        a.crop(b).save('%s/atrium-%s.webp' % (OUT, view), 'WEBP', quality=79, method=6); J['atrium'] = [b[0], b[1], b[2] - b[0], b[3] - b[1]]
    json.dump(J, open('%s/campus-%s.json' % (OUT, view), 'w'), separators=(',', ':'))
    print(view, J.get('atrium'))
S = SRC + '/sprites'
fr = ['%s/explorer.%s.%s.png' % (S, f, p) for f in ('down', 'right', 'up', 'left') for p in ('idle', 'walkA', 'walkB')]
if all(os.path.exists(f) for f in fr):
    bb = None
    for f in fr:
        x = Image.open(f).getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); bb = x if bb is None else (min(bb[0], x[0]), min(bb[1], x[1]), max(bb[2], x[2]), max(bb[3], x[3]))
    bb = (bb[0] - 3, bb[1] - 3, bb[2] + 3, bb[3] + 1); fw, fh = bb[2] - bb[0], bb[3] - bb[1]
    sh = Image.new('RGBA', (fw * 3, fh * 4))
    for i, f in enumerate(fr): sh.paste(Image.open(f).convert('RGBA').crop(bb), ((i % 3) * fw, (i // 3) * fh))
    sh.save('%s/explorer.webp' % OUT, 'WEBP', quality=79, method=6); print('explorer', fw, fh)
for k in range(3):
    p = '%s/cloud%d.png' % (S, k)
    if os.path.exists(p):
        c = Image.open(p).convert('RGBA'); c = c.crop(c.getchannel('A').getbbox()); c.save('%s/cloud%d.webp' % (OUT, k), 'WEBP', quality=80, method=4)
