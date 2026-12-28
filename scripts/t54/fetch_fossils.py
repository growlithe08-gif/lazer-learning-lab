# Asks Wikidata for lineage, author, year and measurements of the 269 fossils of data.js; writes qa/fossils/wikidata.json. Run: python3 -I scripts/t54/fetch_fossils.py fossils.json qa/fossils
import json,re,sys,time,urllib.request,urllib.parse,urllib.error
F=json.load(open(sys.argv[1]));O=sys.argv[2]
SP={'Lucy (Australopithecus afarensis)':'Australopithecus afarensis','Neanderthal (Homo neanderthalensis)':'Neanderthal','"Hobbit" (Homo floresiensis)':'Homo floresiensis','Taung Child (Australopithecus africanus)':'Australopithecus africanus','Turkana Boy (Homo erectus)':'Homo erectus','Peking Man (Homo erectus)':'Homo erectus','Java Man (Homo erectus)':'Homo erectus','Ardi (Ardipithecus ramidus)':'Ardipithecus ramidus','Toumaï (Sahelanthropus tchadensis)':'Sahelanthropus','Irish Elk (Megaloceros giganteus)':'Irish elk','American Mastodon':'Mastodon','Woolly Mammoth':'Woolly mammoth','Woolly Rhinoceros':'Woolly rhinoceros','Thylacoleo (Marsupial Lion)':'Thylacoleo','Coelacanth (Latimeria)':'Latimeria','Trilobite (Elrathia kingii)':'Elrathia','Tully Monster (Tullimonstrum)':'Tullimonstrum','Cave Bear (Ursus spelaeus)':'Cave bear','Little Foot (Australopithecus)':'Little Foot','Phorusrhacos (Terror Bird)':'Phorusrhacos','Hyracotherium (Eohippus)':'Hyracotherium','Dinornis (Giant Moa)':'Dinornis','Straight-tusked elephant (Palaeoloxodon)':'Straight-tusked elephant','Varanus priscus (Megalania)':'Megalania','Hadrosaurus foulkii':'Hadrosaurus','Zuul crurivastator':'Zuul','Yi qi':'Yi (dinosaur)','Vasuki':'Vasuki indicus','Tyrannosaurus rex':'Tyrannosaurus','Cro-Magnon':'Cro-Magnon','Orrorin tugenensis':'Orrorin','Kenyanthropus platyops':'Kenyanthropus','Entelodon':'Entelodon','Brontotherium':'Megacerops'}
def run(q,name):
    for k in range(3):
        try:
            r=urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':q,'format':'json'}).encode(),headers={'User-Agent':'MuseumNameAudit/1.0','Accept':'application/sparql-results+json'})
            return [{a:b['value'].replace('http://www.wikidata.org/entity/','') for a,b in x.items()} for x in json.load(urllib.request.urlopen(r,timeout=50))['results']['bindings']]
        except urllib.error.HTTPError as e:
            print(name,e.code,flush=True)
            if e.code!=429 and e.code<500:return []
            time.sleep(63)
        except Exception as e:print(name,str(e)[:80],flush=True);time.sleep(5)
    return []
T={f['id']:SP.get(f['name'],f['name']) for f in F};inv={}
for i,t in T.items():inv.setdefault(t,[]).append(i)
vals=' '.join('"%s"@en'%t.replace('"','') for t in inv)
A=run('SELECT ?t ?i ?tn ?rl WHERE { VALUES ?t {%s} ?a schema:name ?t ; schema:isPartOf <https://en.wikipedia.org/> ; schema:about ?i . OPTIONAL { ?i wdt:P225 ?tn } OPTIONAL { ?i wdt:P105 ?r . ?r rdfs:label ?rl FILTER(lang(?rl)="en") } }'%vals,'items')
Q=sorted({x['i'] for x in A});V=' '.join('wd:'+q for q in Q);print(len(inv),len(Q),'missing',[t for t in inv if t not in {x['t'] for x in A}],flush=True)
N=run('SELECT ?i ?al ?y WHERE { VALUES ?i {%s} ?i p:P225 ?s . OPTIONAL { ?s pq:P405 ?a . ?a rdfs:label ?al FILTER(lang(?al) IN ("en","mul")) } OPTIONAL { ?s pq:P574 ?y } }'%V,'names')
M=run('SELECT ?i ?p ?v ?u ?lo ?hi WHERE { VALUES ?i {%s} VALUES (?p ?a ?b) { (wd:P2067 p:P2067 psv:P2067) (wd:P2043 p:P2043 psv:P2043) (wd:P2048 p:P2048 psv:P2048) (wd:P2050 p:P2050 psv:P2050) } ?i ?a ?s . ?s ?b ?n . ?n wikibase:quantityAmount ?v ; wikibase:quantityUnit ?u . OPTIONAL { ?n wikibase:quantityLowerBound ?lo ; wikibase:quantityUpperBound ?hi } }'%V,'measures')
L={};front=Q;level=0
while front and level<90: # one step up the tree at a time: parent, name and rank of every taxon met
    new=[]
    for k in range(0,len(front),300):
        for x in run('SELECT ?i ?p ?n ?r WHERE { VALUES ?i {%s} OPTIONAL { ?i wdt:P225 ?n } OPTIONAL { ?i wdt:P105 ?r } OPTIONAL { ?i wdt:P171 ?p } }'%' '.join('wd:'+q for q in front[k:k+300]),'level %d'%level):
            o=L.setdefault(x['i'],[x.get('n',''),x.get('r',''),[]])
            if x.get('p') and x['p'] not in o[2]:o[2].append(x['p']);new.append(x['p'])
    front=sorted({p for p in new if p not in L});level+=1
print('levels',level,'taxa',len(L),flush=True)
json.dump({'t':T,'items':A,'names':N,'measures':M,'line':L},open(O+'/wikidata.json','w'),ensure_ascii=False,separators=(',',':'))
print('names',len(N),'measures',len(M),'line',len(L))
