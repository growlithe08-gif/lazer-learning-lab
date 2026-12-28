# Cuts the outlines of Africa and Europe out of world-data.js (Natural Earth, public domain) for the two football halls. Run: python3 scripts/t54/build_fmaps.py
import json
s=open('world-data.js').read();i=s.index('[[');D=json.loads(s[i:s.rindex(']')+1])
AF='Tanzania|W. Sahara|Dem. Rep. Congo|Somalia|Kenya|Sudan|Chad|South Africa|Lesotho|Zimbabwe|Botswana|Namibia|Senegal|Mali|Mauritania|Benin|Niger|Nigeria|Cameroon|Togo|Ghana|Côte d\'Ivoire|Guinea|Guinea-Bissau|Liberia|Sierra Leone|Burkina Faso|Central African Rep.|Congo|Gabon|Eq. Guinea|Zambia|Malawi|Mozambique|eSwatini|Angola|Burundi|Madagascar|Gambia|Tunisia|Algeria|Eritrea|Morocco|Egypt|Libya|Ethiopia|Djibouti|Somaliland|Uganda|Rwanda|S. Sudan'.split('|')
def clip(r,b):
    P=[(r[i],r[i+1]) for i in range(0,len(r),2)]
    for ax,v,sg in ((0,b[0],1),(0,b[1],-1),(1,b[2],1),(1,b[3],-1)):
        o=[];n=len(P)
        for i in range(n):
            a,c=P[i-1],P[i];ia=(a[ax]-v)*sg>=0;ic=(c[ax]-v)*sg>=0
            if ia!=ic:
                u=(v-a[ax])/(c[ax]-a[ax]);o.append((a[0]+u*(c[0]-a[0]),a[1]+u*(c[1]-a[1])))
            if ic:o.append(c)
        P=o
        if not P:return None
    return [round(x,2) for p in P for x in p] if len(P)>3 else None
def cut(names,b):
    out=[]
    for c,n,R in D:
        if n=='Greenland':continue
        if n=='Russia':R=[[v+360 if i%2==0 and v<-20 else v for i,v in enumerate(r)] for r in R] # the ring crosses the date line
        if names and n not in names:continue
        Q=[q for q in (clip(r,b) for r in R) if q]
        if Q:out.append([n,Q])
    # the source draws Crimea as a part of Russia; here it belongs to Ukraine, as in the resolutions of the United Nations
    N=dict(out)
    if 'Russia' in N and 'Ukraine' in N:
        for r in [r for r in N['Russia'] if all(32<x<37 for x in r[0::2]) and all(44<y<46.6 for y in r[1::2])]:N['Russia'].remove(r);N['Ukraine'].append(r);print('Crimea with Ukraine')
    return out
A=cut(AF,(-19,52,-36,38));E=cut(None,(-25,50,34,71.5))
open('football-maps-data.js','w').write('/* Outlines of Africa and Europe for the football halls, cut from world-data.js (Natural Earth, public domain) by scripts/t54/build_fmaps.py. Rings are flat lists of longitude and latitude. */\nwindow.LLL_FMAP='+json.dumps({'africa':A,'europe':E},ensure_ascii=False,separators=(',',':'))+';\n');print(len(A),len(E),[x[0] for x in E])
