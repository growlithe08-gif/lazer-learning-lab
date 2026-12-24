"""T33-P2: one layout for the 21-wing, five-district campus, shared by the T16 hero and the T21 walk.
The districts run round a horseshoe behind the Grand Atrium: I and II on the west, III at the back,
IV and V on the east, with a gap between districts. Each building faces the centre."""
import math, json, os
R = math.radians
_here = os.path.dirname(os.path.abspath(__file__))
# colours as scripts/campus_map.py DISTRICTS
DISTRICTS = [(1, '#7fc6f5', (1, 2, 3, 10)), (2, '#96ecb9', (4, 11, 12)), (3, '#b9d690', (5, 13, 16, 21)),
             (4, '#ebb6c8', (7, 8, 14, 15, 20)), (5, '#ffd48a', (6, 9, 17, 18, 19))]
def layout(rx, ry, cy=.6, a0=208, a1=-28, gap=.8):
    """[(district, colour, wing, x, y, rot)] round an ellipse, a gap of `gap` slots between districts."""
    slots = sum(len(w) for _, _, w in DISTRICTS) + gap * (len(DISTRICTS) - 1)
    step = (a0 - a1) / (slots - 1); out = []; k = 0.0
    for di, (d, col, wings) in enumerate(DISTRICTS):
        if di: k += gap
        for n in wings:
            a = R(a0 - k * step); x, y = math.cos(a) * rx, math.sin(a) * ry + cy
            out.append((d, col, n, x, y, math.atan2(-(y - cy), -x) + R(90))); k += 1
    return out
def district_centres(L):
    c = {}
    for d, col, n, x, y, r in L: c.setdefault(d, []).append((x, y))
    return {d: (sum(p[0] for p in v) / len(v), sum(p[1] for p in v) / len(v)) for d, v in c.items()}
