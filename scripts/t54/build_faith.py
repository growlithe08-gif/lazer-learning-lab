"""World Religions: turns scripts/t54/religions/*.txt and texts.src.js into faith-tree-1..6.js, faith-texts-1..6.js and faith-stories.js (all loaded on demand).
Run: python3 scripts/t54/build_faith.py"""
import glob, json, os, re, subprocess
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); os.chdir(R); Q = 'scripts/t54/religions/'
J = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
def put(f, key, v): open(f, 'w', encoding='utf8').write('/* World Religions, loaded on demand. Built by scripts/t54/build_faith.py; edit scripts/t54/religions/ instead. */\nwindow.LLL_FAITH.%s = %s;\n' % (key, J(v)))
M = dict(re.findall(r"add\('(\w+)', \{ f: '\d', n: '([^']+)'", open('faith-data.js', encoding='utf8').read())); M = {v: k for k, v in M.items()}; tot = 0; seen = {}
for f in sorted(glob.glob(Q + '[1-6]-*.txt')):
    n = os.path.basename(f)[0]; O = {}; cur = None
    for l in open(f, encoding='utf8'):
        if l[0] == '#' or not l.strip(): continue
        d = (len(l) - len(l.lstrip())) // 2; c = [x.strip() for x in l.strip().split('|')]
        if d == 0: assert c[0] in M, c[0]; cur = O.setdefault(M[c[0]], []); continue
        assert 7 <= len(c) <= 8, (len(c), l); assert c[0] not in seen, c[0]; seen[c[0]] = 1; tot += 1
        cur.append([d] + c[:7] + ([c[7]] if len(c) > 7 and c[7] and c[7] != c[0] else []))
    put('faith-tree-%s.js' % n, 'TREE[%s]' % n, O)
X = json.loads(subprocess.check_output(['node', '-e', "process.stdout.write(JSON.stringify(require('./%stexts.src.js')))" % Q]))
for n, L in X['T'].items(): put('faith-texts-%s.js' % n, 'TEXTS[%s]' % n, L)
put('faith-stories.js', 'STORIES', X['S'])
ov = set(re.findall(r"^    ?'([^']+)': \{|, '([^']+)': \{ (?:food|num|seen|div)", open('faith-data.js', encoding='utf8').read().split('var OVER')[1].split('var WORDS')[0], re.M)); print(tot, 'branches; unknown overrides:', [a or b for a, b in ov if (a or b) not in seen])
