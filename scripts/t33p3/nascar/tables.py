import json,gzip,sys,glob
R={r['name']:r for f in glob.glob('scripts/t33p3/nascar/raw/*.json.gz') for r in json.load(gzip.open(f,'rt'))}
r=R[sys.argv[1]]; n=int(sys.argv[2]) if len(sys.argv)>2 else 2
for t in r.get('tables',[]):
    hd=t.get('headers') or []
    print('TABLE',t['identifier'],len(t['rows']),'| hdr rows',len(hd),[[h.get('value') for h in row][:14] for row in hd][:2])
    for row in t['rows'][:n]+t['rows'][-n:]: print('   ',[c.get('value') for c in row][:14])
