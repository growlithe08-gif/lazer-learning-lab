"""JS lllFlatten (lll-photo-guard.js) and Python flat() (qa/flatten.py) must agree on every nested images/...jpg string in the site."""
import re,glob,subprocess,json,sys,os
sys.path.insert(0,os.path.dirname(__file__)); from flatten import flat, unprefixed
root=os.path.join(os.path.dirname(__file__),'..')
paths=set()
for f in glob.glob(root+'/*.html')+glob.glob(root+'/*.js')+glob.glob(root+'/*.json')+glob.glob(root+'/*.css'):
    try: t=open(f,errors='ignore').read()
    except: continue
    paths.update(re.findall(r'images/[A-Za-z0-9_./-]+\.jpe?g',t))
js=open(root+'/lll-photo-guard.js').read(); blk=js[js.index('/*FLAT-BEGIN*/'):js.index('/*FLAT-END*/')]
prog=blk+";const P=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify(P.map(p=>[lllFlatten(p),lllUnprefix(lllFlatten(p))])))"
out=json.loads(subprocess.run(['node','-e',prog],input=json.dumps(sorted(paths)),capture_output=True,text=True,check=True).stdout)
bad=[(p,j,flat(p)) for p,j in zip(sorted(paths),out) if j[0]!=flat(p) or '/' in j[0] or j[1]!=unprefixed(flat(p))]
import json as _j
man=_j.load(open(root+'/photo-checker-manifest.json',encoding='utf8'))
mp=[r['path'] for r in man['rows']]
prog2=blk+";const P=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify(P.map(p=>lllUnprefix(p))))"
o2=_j.loads(subprocess.run(['node','-e',prog2],input=_j.dumps(mp),capture_output=True,text=True,check=True).stdout)
bad+=[('unprefix',p,j,unprefixed(p)) for p,j in zip(mp,o2) if j!=unprefixed(p)]
print('checked %d manifest slot names for unprefixed fallback'%len(mp))
alts=sum(1 for p in mp if unprefixed(p)); print('%d slots have an unprefixed alternate'%alts)
for b in bad[:20]: print('MISMATCH',b)
print('checked %d nested jpg strings; %d mismatches'%(len(paths),len(bad))); sys.exit(1 if bad else 0)
