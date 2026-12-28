# Builds fossil-life-data.js (lineage, author, year, measurements of the fossils) from qa/fossils/wikidata.json. Run: python3 -I scripts/t54/build_fossils.py qa/fossils/wikidata.json fossils.json fossil-life-data.js
import json,sys
D=json.load(open(sys.argv[1]));F=json.load(open(sys.argv[2]))
RK={'Q36732':'k','Q38348':'p','Q37517':'c','Q36602':'o','Q35409':'f','Q34740':'g','Q7432':'s','Q713623':'x'}
# sizes read in the Wikipedia articles themselves on 28 December 2026 (they replace or add to Wikidata): l length, h height, w wingspan in metres
WP={'meganeura':{'w':[.65,.75]},'neanderthal':{'h':[1.48,1.77]},'lystrosaurus':{'l':[.5,1]},'nigersaurus':{'l':[9,14.1]},'liopleurodon':{'l':6.4},'opabinia':{'l':[.04,.07]},'taung-child':{'h':[1.25,1.4]},'mamenchisaurus':{'l':[13,16]},'lepidodendron':{'h':50},'ophthalmosaurus':{'l':4},'little-foot':{'h':[1.2,1.3]},'ottoia':{'l':.08},'nyctosaurus':{'w':[2,2.9]},'lambeosaurus':{'l':[7,7.7]},'mylodon':{'l':[3,4]},'tyrannosaurus-rex':{'l':[12.3,13],'h':[3.7,4]},'iguanodon':{'l':[9,11]},'oviraptor':{'l':[1.6,2]},'triceratops':{'l':[8,9]},'megalodon':{'l':[14.2,24.3]},'tully-monster-tullimonstrum':{'l':[.08,.35]},'helicoprion':{'l':[5,12]},'quetzalcoatlus':{'w':[10,11]},'titanoboa':{'l':[12.8,14.3]},'patagotitan':{'l':31},'elasmosaurus':{'l':10.3},'dunkleosteus':{'l':[4.1,10]},'lucy':{'h':1.05},'homo-floresiensis':{'h':[1.06,1.1]},'cryolophosaurus':{'l':[6,7]},'herrerasaurus':{'l':6},'coelophysis':{'l':3},'australovenator':{'l':6},'ambulocetus':{'l':3},'anomalocaris':{'l':[.342,.378]},'hallucigenia':{'l':[.005,.055]},'jaekelopterus':{'l':[2.3,2.6]},'homo-naledi':{'h':1.44},'irish-elk':{'h':2},'icaronycteris':{'l':.14,'w':.37},'camarasaurus':{'l':15},'deinosuchus':{'l':9},'archelon':{'l':4.6},'hesperornis':{'l':[1.4,2]},'ichthyornis':{'l':.24,'w':.43},'eurypterus':{'l':.6},'gigantopithecus':{'h':[1.85,2.3]},'homo-heidelbergensis':{'h':1.65},'homo-habilis':{'h':1.48},'dinornis-giant-moa':{'h':3.6},'gastornis':{'h':2.15},'argentavis':{'w':[6.5,8.3]},'hyracotherium-eohippus':{'l':[.6,.78]},'andrewsarchus':{'l':3.82,'h':1.89},'deinotherium':{'h':[3.63,4]},'charnia':{'l':[.01,.66]},'anchiornis':{'l':[.34,.62]},'eoraptor':{'l':[1.2,1.3]},'confuciusornis':{'l':.5,'w':.7},'cryptoclidus':{'l':4},'dsungaripterus':{'w':[3,3.5]},'eusthenopteron':{'l':[1.5,2.1]},'edaphosaurus':{'l':[2.5,3]},'cynognathus':{'l':2},'australopithecus-sediba':{'h':1.3},'homo-antecessor':{'h':[1.62,1.87]},'cladoselache':{'l':2},'isotelus':{'l':.7},'eudimorphodon':{'w':1},'cymbospondylus':{'l':[4,17]},'epidexipteryx':{'l':[.25,.445]},'caihong':{'l':.4},'anhanguera':{'w':4.6},'citipati':{'l':[2.5,2.9]},'eomaia':{'l':.1},'hyaenodon':{'l':None},'aegyptopithecus':{'l':[.56,.92]},'homo-rudolfensis':{'h':[1.5,1.6]}}
U={'Q11570':1,'Q41803':.001,'Q191118':1000,'Q100995':.45359237};LU={'Q11573':1,'Q174728':.01,'Q174789':.001,'Q3710':.3048}
item={}
for x in D['items']:item.setdefault(x['t'],x['i'])
line=D['line'];names={};meas={}
for x in D['names']:names.setdefault(x['i'],[]).append((x.get('al',''),x.get('y','')[:4]))
for x in D['measures']:meas.setdefault(x['i'],[]).append(x)
def up(q):
    out,chain,seen,fr={},[],set(),[q]
    while fr: # breadth first, so the nearest taxon of each rank wins
        n=[]
        for i in fr:
            if i in seen or i not in line:continue
            seen.add(i);nm,r,ps=line[i]
            if nm:
                k=RK.get(r)
                if k and k not in out:out[k]=nm
                if i!=q and len(chain)<80:chain.append(nm)
            n+=ps
        fr=n
    return out,chain
R={};odd=[]
CL=['Tyrannosauridae','Theropoda','Sauropoda','Ornithopoda','Ceratopsia','Stegosauria','Ankylosauria','Ornithischia','Saurischia','Pterosauria','Ichthyosauria','Plesiosauria','Mosasauridae','Synapsida','Therapsida','Placodermi','Radiodonta','Trilobita','Eurypterida','Ediacaran biota','Dinosauria']
for f in F:
    t=D['t'][f['id']];q=item.get(t)
    if not q:continue
    o,ch=up(q);e={}
    for k in 'kpcofg':
        if k in o:e[k]=o[k]
    cl=[c for c in CL if c in ch][:2]
    if cl:e['cl']=cl
    ay=[n for n in names.get(q,[]) if n[1]]
    ys={n[1] for n in ay};al=[n[0] for n in ay if n[0]]
    if len(ys)==1:e['y']=int(ys.pop());e['a']=', '.join(dict.fromkeys(al))
    for x in meas.get(q,[]):
        p=x['p'];un=(U if p=='Q'+'' or p=='P2067' else LU).get(x['u'])
        if not un:continue
        v=float(x['v'])*un;lo=float(x.get('lo',x['v']))*un;hi=float(x.get('hi',x['v']))*un
        k={'P2067':'m','P2043':'l','P2048':'h','P2050':'w'}[p];a=e.setdefault(k,[lo,hi]);a[0]=min(a[0],lo);a[1]=max(a[1],hi)
    for k,v in WP.get(f['id'],{}).items():
        if v is None:e.pop(k,None)
        else:e[k]=v if isinstance(v,list) else [v,v]
    e['t']=t
    for k in('a','y','m'):e.pop(k,None) # weights are mostly outdated record values, naming years clash with data.js
    if f['id']=='hatzegopteryx':e.pop('l',None) # a wingspan entered as length
    if t=='Tullimonstrum':[e.pop(k,None) for k in 'pcof'] # its place is argued about
    R[f['id']]={k:v for k,v in e.items() if v not in('',None)}
for i,e in R.items():
    for k in 'mlhw':
        if k in e:e[k]=[float('%.3g'%v) for v in e[k]]
js='/* Lineage, author, year and measurements of the fossils. Sources: Wikidata (CC0) and the Wikipedia articles, read 28 December 2026. Generated by scripts/t54/build_fossils.py; do not edit by hand.\n   k p c o f g: kingdom to genus; cl: larger groups; t: title of the English Wikipedia article; l m, h m, w m: [low, high]. A value that is not there is left out on the page. */\nwindow.LLL_FOSSIL_LIFE = '+json.dumps(R,ensure_ascii=False,separators=(',',':'))+';\n'
open(sys.argv[3],'w').write(js)
from collections import Counter
c=Counter(k for e in R.values() for k in e);print(len(R),dict(c),len(js))
nm={f['id']:f for f in F}
print('MEAS');print(' | '.join('%s %s'%(nm[i]['name'][:18],{k:e[k] for k in 'mlhw' if k in e}) for i,e in R.items() if any(k in e for k in 'mlhw')))

