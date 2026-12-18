"""T8dk: award id audit. A trophy id used from two files must carry the same icon and title (one shared trophy earned from two surfaces, e.g. scope-* on the
Observatory Telescope chips and on the constellation case cards, trivia-<country> in the map flight and the cockpit). An id with two different titles is a real
collision and fails. Every xa-* id must live only in lll-extra-awards.js."""
import re, glob, collections, sys
Q = r"""['"`]"""
d = collections.defaultdict(list)
for f in sorted(glob.glob('*.js')):
    s = open(f, encoding='utf8', errors='ignore').read()
    for m in re.finditer(r"\baward\(\s*(" + Q + r")([^'\"`]+)\1\s*,\s*(" + Q + r")([^'\"`]*)\3\s*,\s*(" + Q + r")([^'\"`]*)\5", s):
        d[m.group(2)].append((f, m.group(4), m.group(6)))
    for m in re.finditer(r"addTrophy\(\s*\{[^}]*?\bid:\s*(" + Q + r")([^'\"`]+)\1([^}]*)\}", s):
        ic = re.search(r"icon:\s*(" + Q + r")([^'\"`]+)\1", m.group(3)); t = re.search(r"title:\s*(" + Q + r")([^'\"`]+)\1", m.group(3))
        d[m.group(2)].append((f, ic.group(2) if ic else '?', t.group(2) if t else '?'))
bad = 0; shared = []
for k, v in sorted(d.items()):
    files = {x[0] for x in v}
    if len(files) > 1:
        if len({(x[1], x[2]) for x in v}) > 1: print('COLLISION', k, v); bad += 1
        else: shared.append(k)
    if k.startswith('xa-') and files != {'lll-extra-awards.js'}: print('xa id outside extras', k, files); bad += 1
print('trophy ids found:', len(d), '| shared by design (same icon+title):', ', '.join(shared) or 'none', '| problems:', bad)
sys.exit(1 if bad else 0)
