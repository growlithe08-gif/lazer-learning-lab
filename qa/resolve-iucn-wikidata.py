"""Resolve IUCN Red List categories from a Wikidata SPARQL dump (P225 taxon name -> P141 status with reference).
Only statements whose reference 'stated in' (P248) names the IUCN Red List are kept; the newest edition wins.
Input: raw JSON from the query (name -> list of bindings). Output: qa/iucn-wikidata.json {name: [category, edition, item]}.
Queried from query.wikidata.org on 11 December 2026."""
import json,re,sys
LAB={'least concern':'Least Concern','vulnerable':'Vulnerable','endangered':'Endangered','near threatened':'Near Threatened','critically endangered':'Critically Endangered','data deficient':'Data Deficient','extinct':'Extinct','extinct in the wild':'Extinct in the Wild'}
raw=json.load(open(sys.argv[1])); out={}; conflict=[]
def ed(s):
    m=re.search(r'(\d{4})\.(\d+)',s); return (int(m.group(1)),int(m.group(2))) if m else (0,0)
for n,rows in raw.items():
    rs=[r for r in rows if 'IUCN' in r.get('statedLabel','')]
    if not rs: continue
    best=max(ed(r['statedLabel']) for r in rs)
    top={(LAB[r['stLabel'].lower()],r['statedLabel'],r['item'].rsplit('/',1)[-1]) for r in rs if ed(r['statedLabel'])==best}
    cats={t[0] for t in top}
    if len(cats)>1: conflict.append(n); continue
    out[n]=list(sorted(top)[0])
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,indent=0,sort_keys=True)
print(len(out),'resolved;',len(conflict),'conflicting:',conflict)
