import json,gzip,sys,glob
R={r['name']:r for f in glob.glob('scripts/t33p3/nascar/raw/*.json.gz') for r in json.load(gzip.open(f,'rt'))}
def walk(parts,d=0):
    for s in parts:
        if s.get('type')=='section':
            txt=sum(len(p.get('value','')) for p in s.get('has_parts',[]) if p.get('type') in ('paragraph','list'))
            print('  '*d+'#',s.get('name'),txt); walk(s.get('has_parts',[]),d+1)
for n in sys.argv[1:]:
    r=R[n]; print('=====',n); walk(r['sections']); print(' tables',[(t['identifier'][-45:],len(t['rows'])) for t in r.get('tables',[])])
