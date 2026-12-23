import json,gzip,sys
recs={r['name']:r for f in sys.argv[2:] for r in json.load(gzip.open(f,'rt'))}
def walk(parts,d=0):
    for s in parts:
        if s.get('type')=='section':
            txt=sum(len(p.get('value','')) for p in s.get('has_parts',[]) if p.get('type') in ('paragraph','list'))
            print('  '*d+'#',s.get('name'),txt); walk(s.get('has_parts',[]),d+1)
r=recs[sys.argv[1]]
print('ABSTRACT', r.get('abstract','')[:600]); walk(r['sections'])
print('TABLES',[(t['identifier'][-50:],len(t['rows'])) for t in r.get('tables',[])])
