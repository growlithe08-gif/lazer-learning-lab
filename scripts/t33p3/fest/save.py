import json,gzip,sys
d=json.load(open(sys.argv[1])); print('credits',d['data'].get('creditsCost'))
recs=[]
for i,r in enumerate(d['data']['alexandria']):
    if r.get('error'): print(i,'ERR',r['error'].get('code')); continue
    rec=r['data'][0]; recs.append(rec); v=rec.get('version',{})
    print(i,rec.get('name'),'|',v.get('identifier'),rec.get('date_modified','')[:10],'| rr',(v.get('scores') or {}).get('revertrisk',{}).get('prediction'),'| tags',v.get('maintenance_tags'),'| size',len(json.dumps(rec.get('sections',[]))))
json.dump(recs,gzip.open(sys.argv[2],'wt'),ensure_ascii=False)
