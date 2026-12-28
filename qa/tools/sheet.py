#!/usr/bin/env python3
"""Joins pictures into one contact sheet: python3 qa/tools/sheet.py out.png columns a.jpg b.jpg ..."""
import sys
from PIL import Image
out, c = sys.argv[1], int(sys.argv[2]); I = [Image.open(f).convert('RGB') for f in sys.argv[3:]]; w, h = I[0].size; k = min(1, 1650 / (w * c)); w, h = int(w * k), int(h * k)
W = Image.new('RGB', (w * c, h * -(-len(I) // c)))
for n, i in enumerate(I): W.paste(i.resize((w, h)), (n % c * w, n // c * h))
W.save(out)
