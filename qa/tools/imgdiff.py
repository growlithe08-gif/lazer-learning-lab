import sys
from PIL import Image, ImageChops
a = Image.open(sys.argv[1]).convert('L'); b = Image.open(sys.argv[2]).convert('L')
h = ImageChops.difference(a, b).histogram()
print(round(sum(i * n for i, n in enumerate(h)) / (a.size[0] * a.size[1]), 2))
