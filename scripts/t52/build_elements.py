# Builds element-physics-data.js. Run with a Python that has mendeleev 1.4.0:  build_elements.py <rows.json> <out>
# rows.json: for each element the row of Wikipedia's "List of chemical elements" and the row of "Standard atomic weight" (CIAAW values), read 27 December 2026.
import json,re,sys,warnings
warnings.filterwarnings('ignore')
from mendeleev import element as _el
from functools import lru_cache
element=lru_cache(None)(_el)
SUP=str.maketrans('0123456789','⁰¹²³⁴⁵⁶⁷⁸⁹');CORE=[(118,'Og'),(86,'Rn'),(54,'Xe'),(36,'Kr'),(18,'Ar'),(10,'Ne'),(2,'He')]
FIX={110:'5f14 6d8 7s2',111:'5f14 6d9 7s2'}   # predicted, as in the articles Darmstadtium and Roentgenium
SUB={6:3915,33:887}                           # sublime at normal pressure
order=lambda s:(int(s[0]),'spdf'.index(s[1]))
@lru_cache(None)
def raw(z): return str(element(z).econf)
def cfg(z):
    if z==0: return {}
    s=raw(z); c={}
    m=re.match(r'\[(\w+)\] ?(.*)',s)
    if m: c=cfg(next(q[0] for q in CORE if q[1]==m[1])); s=m[2]
    if z in FIX: c=cfg(86); s=FIX[z]
    for t in s.split():
        q=re.match(r'(\d[spdf])(\d*)',t); c[q[1]]=int(q[2] or 1)
    return c
def show(z):
    c=cfg(z);k=next((q for q in CORE if q[0]<z),None);b=cfg(k[0]) if k else {}
    r=sorted((s for s in c if c[s]!=b.get(s,0)),key=lambda s:(int(s[0]),'spdf'.index(s[1])))
    return ('['+k[1]+'] ' if k else '')+' '.join(s+str(c[s]).translate(SUP) for s in r)
def num(s):
    s=s.replace(',','');p='(' in s;m=re.search(r'\d+(\.\d+)?',s);return (float(m[0]) if m else None),p
out=[]
for r,w in json.load(open(sys.argv[1])):
    z=int(r[0]);e=element(z);c=cfg(z);assert sum(c.values())==z,(z,c)
    sh=[sum(v for s,v in c.items() if int(s[0])==n) for n in range(1,8)];sh=[x for x in sh if x]
    mp,p1=num(r[9]);bp,p2=num(r[10]);d,p3=num(r[8]);en,p4=num(r[12])
    if z==6: mp=None;bp=None
    if z==33: mp=None;bp=None
    if z==2: mp=None
    ie=e.ionenergies.get(1);iv=w[3] if w[3].startswith('[') else ''
    out.append([z,r[7],iv.replace('\xa0',' '),mp,bp,SUB.get(z),d,en,round(ie*96.48533) if ie else None,round(e.covalent_radius_pyykko),show(z),sh,{'primordial':0,'from decay':1,'synthetic':2}[r[14]],{'solid':0,'liquid':1,'gas':2,'unknown phase':3}[r[15]],(1 if p1 or p2 or z==102 and False else 0)+(2 if p3 else 0),r[6][0]])
open(sys.argv[2],'w').write('/* Measurements for the 118 elements. Made by scripts/t52/build_elements.py on 27 December 2026.\n   Weights (with the CIAAW ranges), melting and boiling points, density, electronegativity, origin and state: Wikipedia, List of chemical elements and Standard atomic weight. First ionisation energies (NIST), radii (Pyykko, single bond) and electron configurations: mendeleev 1.4.0.\n   [number, weight, range, melts K, boils K, sublimes K, density g/cm3, electronegativity, first ionisation energy kJ/mol, radius pm, configuration, electrons per shell, origin 0 natural 1 from decay 2 made, state 0 solid 1 liquid 2 gas 3 unknown, predicted 1 melting or boiling 2 density, block] */\nwindow.LLL_ELPHYS=[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in out)+'];\n')
print(len(out));[print(out[z-1]) for z in (1,2,6,24,26,29,33,57,71,80,87,103,108,110,112,118)]
