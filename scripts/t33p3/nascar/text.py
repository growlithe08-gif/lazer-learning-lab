import json,gzip,sys,glob,re
R={r['name']:r for f in glob.glob('scripts/t33p3/nascar/raw/*.json.gz') for r in json.load(gzip.open(f,'rt'))}
def walk(parts,path=()):
    for s in parts:
        if s.get('type')=='section': yield from walk(s.get('has_parts',[]),path+(s.get('name'),))
        elif s.get('type')=='paragraph': yield path,s.get('value','')
        elif s.get('type')=='list':
            for i in s.get('has_parts',[]): yield path,'* '+i.get('value','')
n=sys.argv[1]; want=sys.argv[2:]
for p,t in walk(R[n]['sections']):
    if not want or any(w in p for w in want): print('['+' > '.join(p[1:] or p)+']', re.sub(r'\s+',' ',t))
