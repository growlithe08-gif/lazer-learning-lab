#!/bin/sh
# Packs the Scale of the Universe renders and writes their sizes into scale-art.js (SZ = {...}).
cd "$(dirname "$0")/../../.." && J=$(python3 qa/blender/t23/pack-scale.py "$1" assets/t23/scale) && python3 - "$J" <<'PY'
import sys,re
p='scale-art.js'; s=open(p).read(); s=re.sub(r"SZ = (__SZ__|\{[^;]*\});", "SZ = "+sys.argv[1]+";", s, count=1); open(p,'w').write(s)
PY
