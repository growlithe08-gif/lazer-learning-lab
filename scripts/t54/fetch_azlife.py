# Asks Wikidata for author, year and measurements of the A–Z animals; writes qa/az/wikidata-life.json. Run: python3 scripts/t54/fetch_azlife.py qa/az
import json,re,sys,time,urllib.request,urllib.parse,subprocess
P=sys.argv[1]
Q=json.loads(subprocess.run(['node','-e',"global.window={};require('./az-taxa.js');const b=window.LLL_AZ_TAXA.by;console.log(JSON.stringify([...new Set(Object.values(b).map(x=>x.q))]))"],capture_output=True,text=True).stdout);print(len(Q),flush=True)
def run(q,name):
    for k in range(3):
        try:
            r=urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':q,'format':'json'}).encode(),headers={'User-Agent':'MuseumNameAudit/1.0','Accept':'application/sparql-results+json'})
            return [{a:b['value'] for a,b in x.items()} for x in json.load(urllib.request.urlopen(r,timeout=55))['results']['bindings']]
        except urllib.error.HTTPError as e:
            print(name,e.code,flush=True)
            if e.code!=429 and e.code<500:return []
            time.sleep(63)
        except Exception as e:print(name,str(e)[:80],flush=True);time.sleep(5)
    return []
N,M=[],[]
for i in range(0,len(Q),330):
    v=' '.join('wd:'+q for q in Q[i:i+330])
    N+=run('SELECT ?i ?n ?al ?y WHERE { VALUES ?i {%s} ?i p:P225 ?s . ?s ps:P225 ?n . OPTIONAL { ?s pq:P405 ?a . ?a rdfs:label ?al FILTER(lang(?al) IN ("en","mul")) } OPTIONAL { ?s pq:P574 ?y } }'%v,'names')
    M+=run('SELECT ?i ?p ?v ?ul ?sx ?st ?src WHERE { VALUES ?i {%s} VALUES (?p ?ps ?pv) { (p:P2067 ps:P2067 psv:P2067) (p:P2043 ps:P2043 psv:P2043) (p:P2048 ps:P2048 psv:P2048) (p:P2050 ps:P2050 psv:P2050) (p:P2052 ps:P2052 psv:P2052) (p:P2250 ps:P2250 psv:P2250) (p:P3063 ps:P3063 psv:P3063) (p:P4214 ps:P4214 psv:P4214) (p:P7725 ps:P7725 psv:P7725) (p:P7770 ps:P7770 psv:P7770) } ?i ?p ?s . ?s ?pv ?n . ?n wikibase:quantityAmount ?v . OPTIONAL { ?n wikibase:quantityUnit ?u . ?u rdfs:label ?ul FILTER(lang(?ul)="en") } OPTIONAL { ?s pq:P21 ?x . ?x rdfs:label ?sx FILTER(lang(?sx)="en") } OPTIONAL { ?s pq:P3831 ?lz . ?lz rdfs:label ?st FILTER(lang(?st)="en") } OPTIONAL { ?s prov:wasDerivedFrom/pr:P854 ?src } }'%v,'measures')
    json.dump([N,M],open(P+'/wikidata-life.json','w'));print(i,len(N),len(M),flush=True)
print('DONE')
s=lambda x:x.replace('http://www.wikidata.org/entity/','').replace('http://www.wikidata.org/prop/','')
json.dump([[{k:s(v) for k,v in x.items()} for x in L] for L in(N,M)],open(P+'/wikidata-life.json','w'),ensure_ascii=False,separators=(',',':'))
