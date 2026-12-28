# Builds drift-data.js: today's coasts and continental blocks cut along the plates, and how each plate turned over the last 600 million years.
# Source: PALEOMAP PlateModel and polygons, C. R. Scotese 2016, as shipped in the R package rgplates 0.6.1 (CC BY 4.0). Run: python3 -I scripts/t54/build_drift.py qa/drift drift-data.js
import re,sys,json,math,gzip
D=sys.argv[1]
class Q(tuple):
    def __mul__(a,b):
        w,x,y,z=a;W,X,Y,Z=b;return Q((w*W-x*X-y*Y-z*Z,w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W))
def pole(la,lo,an):
    la,lo,an=map(math.radians,(la,lo,an));s=math.sin(an/2);return Q((math.cos(an/2),s*math.cos(la)*math.cos(lo),s*math.cos(la)*math.sin(lo),s*math.sin(la)))
def slerp(a,b,u):
    d=sum(x*y for x,y in zip(a,b))
    if d<0:b=Q(-x for x in b);d=-d
    if d>.999999:q=[x+(y-x)*u for x,y in zip(a,b)]
    else:
        t=math.acos(min(1,d));q=[(math.sin((1-u)*t)*x+math.sin(u*t)*y)/math.sin(t) for x,y in zip(a,b)]
    n=math.sqrt(sum(x*x for x in q));return Q(x/n for x in q)
R={}
for l in open(D+'/PALEOMAP_PlateModel.rot',encoding='latin-1'):
    m=re.match(r'\s*(\d+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(\d+)',l)
    if m and int(m[1])!=999:
        p,t,a,b,c,f=int(m[1]),*map(float,m.groups()[1:5]),int(m[6]);R.setdefault(p,[]).append((t,pole(a,b,c),f))
def rot(p,t,depth=0):
    if p==0:return Q((1,0,0,0))
    if p not in R or depth>30:return None
    L=R[p]
    for i in range(len(L)-1): # neighbours in the file that hang on the same plate
        a,b=L[i],L[i+1]
        if a[2]==b[2] and min(a[0],b[0])<=t<=max(a[0],b[0]):
            q=a[1] if a[0]==b[0] else slerp(a[1],b[1],(t-a[0])/(b[0]-a[0]));f=rot(a[2],t,depth+1);return None if f is None else f*q
    return None
def turn(q,la,lo):
    la,lo=math.radians(la),math.radians(lo);v=Q((0,math.cos(la)*math.cos(lo),math.cos(la)*math.sin(lo),math.sin(la)));c=Q((q[0],-q[1],-q[2],-q[3]));r=q*v*c;return math.degrees(math.asin(max(-1,min(1,r[3])))),math.degrees(math.atan2(r[2],r[1]))
def polys(f):
    t=gzip.open(D+'/'+f,'rt',encoding='utf-8').read()
    for x in t.split('<gml:featureMember>')[1:]:
        p=re.search(r'reconstructionPlateId>.*?<gpml:value>(\d+)',x,re.S);b=re.search(r'<gml:begin>.*?timePosition[^>]*>([^<]+)',x,re.S)
        if not p:continue
        try:age=float(b[1])
        except:age=4500 if b else 0
        n=re.search(r'<gml:name>([^<]*)',x)
        for m in re.findall(r'<gml:exterior>.*?<gml:posList[^>]*>([^<]*)',x,re.S) or re.findall(r'<gml:posList[^>]*>([^<]*)',x):
            v=list(map(float,m.split()));yield int(p[1]),age,list(zip(v[0::2],v[1::2])),(n[1] if n else '')
def area(P):
    s=0
    for (a,b),(c,d) in zip(P,P[1:]+P[:1]):s+=(d-b)*(math.sin(math.radians(a))+math.sin(math.radians(c)))/2 if abs(d-b)<180 else 0
    return abs(s)
def dp(P,e):
    if len(P)<3:return P
    (a,b),(c,d)=P[0],P[-1];k=math.cos(math.radians(a));L=math.hypot(c-a,(d-b)*k);mx=0;j=0
    for i in range(1,len(P)-1):
        x,y=P[i];h=math.hypot(x-a,(y-b)*k) if L<1e-9 else abs((c-a)*(y-b)*k-(d-b)*k*(x-a))/L
        if h>mx:mx=h;j=i
    return dp(P[:j+1],e)[:-1]+dp(P[j:],e) if mx>e else [P[0],P[-1]]
def inside(P,la,lo):
    c=False
    for (a,b),(d,e) in zip(P,P[1:]+P[:1]):
        if abs(e-b)<180 and (b>lo)!=(e>lo) and la<(d-a)*(lo-b)/(e-b)+a:c=not c
    return c
LAND=list(polys('PALEOMAP_PoliticalBoundaries.gpml.gz'));SHELF=list(polys('PALEOMAP_PlatePolygons.gpml.gz'))
def where(la,lo,t):
    for S in (LAND,SHELF):
        for p,a,P,n in S:
            if a>=t and inside(P,la,lo):
                q=rot(p,t)
                if q:return turn(q,la,lo),p
if __name__=='__main__':
    if sys.argv[2]=='test':
        for n,la,lo,t in [('Hell Creek 66',47.3,-106.9,66),('Mumbai 66',19,73,66),('Mumbai 150',19,73,150),('Messel 47',49.9,8.75,47),('Burgess 508',51.4,-116.5,508),('Karoo 252',-32,22,252),('Prince Creek 70',69.7,-151.5,70),('Ischigualasto 230',-30,-68,230),('Yixian 125',41.5,121,125),('London 300',51.5,-.5,300),('Sydney 100',-33.8,151,100),('Morrison 150',40,-109,150),('Today Paris 0',48.8,2.3,0)]:
            r=where(la,lo,t);print(n,r and [round(r[0][0]),round(r[0][1]),r[1]])
        sys.exit()
    TS=list(range(0,601,20));out={'t':TS,'q':[],'land':[],'shelf':[]};ids={}
    def plate(p):
        if p in ids:return ids[p]
        tr=[];last=Q((1,0,0,0))
        for t in TS:
            q=rot(p,t)
            if q is None:tr+=[0,0,0,0];continue
            if sum(a*b for a,b in zip(q,last))<0:q=Q(-x for x in q)
            last=q;tr+=[round(x*1000) for x in q]
        if tr not in out['q']:out['q'].append(tr)
        ids[p]=out['q'].index(tr);return ids[p]
    for p,a,P,n in SHELF:
        if a<=0 or area(P)<.25:continue
        h=len(P)//2;s=dp(P[:h+1],.7)[:-1]+dp(P[h:],.7)
        if len(s)>3:out['shelf'].append([plate(p),int(min(a,600)),[int(round(v*10)) for la,lo in s for v in (la,lo)]])
    G={} # today's coasts: a stretch that a second country shares is a border and is left out
    for i,(p,a,P,n) in enumerate(LAND):
        for la,lo in P:G.setdefault((round(la*2),round(lo*2)),set()).add(n)
    for p,a,P,n in LAND:
        if a<=0:continue
        run=[]
        for q in P+[None]:
            if q and not any(G.get((round(q[0]*2)+i,round(q[1]*2)+j),set())-{n} for i in(-1,0,1) for j in(-1,0,1)) and not(run and abs(run[-1][1]-q[1])>20):run.append(q);continue
            if len(run)>5 and max(x[0] for x in run)-min(x[0] for x in run)+max(x[1] for x in run)-min(x[1] for x in run)>2.5:
                h=len(run)//2;s=dp(run[:h+1],.3)[:-1]+dp(run[h:],.3);out['land'].append([plate(p),int(min(a,600)),[int(round(v*10)) for la,lo in s for v in (la,lo)]])
            run=[q] if q and run and abs(run[-1][1]-q[1])>20 else []
    js='/* Continents on the move. PALEOMAP PlateModel and polygons by C. R. Scotese (2016), as shipped with the R package rgplates (CC BY 4.0); simplified by scripts/t54/build_drift.py, do not edit by hand.\n   t: ages; q: per plate a quaternion (times 1000) for every age, 0 0 0 0 where the model has none; shelf: outlines of the continental blocks, land: lines along the coasts of today, both [plate, oldest age, lat lon lat lon ... in tenths of a degree] */\nwindow.LLL_DRIFT = '+json.dumps(out,separators=(',',':'))+';\n'
    open(sys.argv[2],'w').write(js);print(len(js),'plates',len(out['q']),'land',len(out['land']),'shelf',len(out['shelf']),'points',sum(len(x[2])//2 for x in out['land']+out['shelf']))
