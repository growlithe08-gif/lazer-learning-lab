"""Apply IUCN Red List categories sourced through Wikidata (qa/iucn-wikidata.json, built by
qa/resolve-iucn-wikidata.py) to the A-Z data (az-data-*.js, field st, source code src.st='w', edition in 'ie')
and the Field Guide Zoo (zoo-500-data.js, row[6] code, edition map 'iucnEd').
Rules: only records that carry an IUCN category (or Not yet sourced) are touched; domestic breeds and
'Varies by species' keep their non-IUCN labels; prehistoric 'Extinct' with no Wikidata match stays.
An IUCN category with no Wikidata IUCN-referenced match becomes 'Not yet sourced'. Idempotent."""
import json,glob,re,collections
W=json.load(open('qa/iucn-wikidata.json'))
# T18: where Wikidata has no IUCN-referenced statement, the species' Wikipedia taxobox citing the Red List (qa/parse-iucn-wikipedia.py, read 14 December 2026).
import os
WP=json.load(open('qa/iucn-wikipedia.json')) if os.path.exists('qa/iucn-wikipedia.json') else {}
IU={'Least Concern','Near Threatened','Vulnerable','Endangered','Critically Endangered','Data Deficient','Extinct in the Wild','Not Evaluated','Not yet sourced'}
WILD_MISLABELLED={'Bighorn Sheep','Aoudad Sheep'}  # wild species wrongly labelled Domesticated
c=collections.Counter()
for f in sorted(glob.glob('az-data-*.js')):
    t=open(f).read(); i=t.index('=[')+1; j=json.loads(t[i:].rstrip().rstrip(';'))
    for r in j:
        st=r.get('st'); w=W.get((r.get('sc') or '').strip()); src=r.setdefault('src',{})
        if st in IU or (st=='Extinct' and w) or r.get('n') in WILD_MISLABELLED or src.get('st') in ('w','p'):
            p=WP.get((r.get('sc') or '').strip())
            if w:
                c['sourced' if st!=w[0] else 'confirmed']+=1
                r['st']=w[0]; src['st']='w'; r['ie']=w[1]+' (via Wikidata '+w[2]+')'
            elif p:
                c['wikipedia']+=1
                r['st']=p[0]; src['st']='p'; r['ie']=p[1]+' (cited in the Wikipedia article '+p[2]+')'
            elif st!='Extinct':
                c['to NYS' if st!='Not yet sourced' else 'still NYS']+=1
                r['st']='Not yet sourced'; src['st']='n'; r.pop('ie',None)
    open(f,'w').write(t[:i]+json.dumps(j,ensure_ascii=False,separators=(',',':'))+';\n')
print('A-Z',dict(c))
CO={'Least Concern':'LC','Near Threatened':'NT','Vulnerable':'VU','Endangered':'EN','Critically Endangered':'CR','Data Deficient':'DD','Extinct in the Wild':'EW','Extinct':'EX'}
t=open('zoo-500-data.js').read(); z=collections.Counter(); ED={}
def fix(m):
    sc,code=m.group(3),m.group(5); w=W.get(sc); p=WP.get(sc)
    if w: new=CO[w[0]]; ED[m.group(1)]=w[1]+' (via Wikidata '+w[2]+')'; z['sourced' if new!=code else 'confirmed']+=1
    elif p: new=CO[p[0]]; ED[m.group(1)]=p[1]+' (cited in the Wikipedia article '+p[2]+')'; z['wikipedia']+=1
    else: new=''; z['to NYS' if code else 'still NYS']+=1
    return m.group(0)[:m.start(5)-m.start(0)]+new+m.group(0)[m.end(5)-m.start(0):]
t=re.sub(r'\["([^"]*)", "([^"]*)", "([^"]*)", \d+, "[^"]*", "((?:[^"\\]|\\.)*)", "([A-Z]*)"',fix,t)
t=re.sub(r',iucnEd:\{.*?\}(?=,rows:)','',t,flags=re.S)
t=t.replace(',rows:[',',iucnEd:'+json.dumps(ED,ensure_ascii=False,separators=(',',':'))+',rows:[',1)
if 'EX:"Extinct"' not in t: t=t.replace('iucn:{EW:','iucn:{EX:"Extinct",EW:',1)
open('zoo-500-data.js','w').write(t); print('Zoo',dict(z))
