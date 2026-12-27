# Registers finished maths rooms everywhere the museum lists its rooms. Room facts live in scripts/t54/rooms.json. Safe to run again. Run: python3 scripts/t54/register.py
import json,re
A=json.load(open('scripts/t54/rooms.json'));R=[r for r in A if not r.get('inside')];X=[r for r in A if r.get('inside')] # X: halls inside an older page
def rd(p): return open(p).read()
def wr(p,s): open(p,'w').write(s)
def js(o): return json.dumps(o,ensure_ascii=False)
W2=[r for r in R if r.get('wing',2)==2]
s=rd('scripts/campus_map.py');m=re.search(r"\n    2: '([^']*)'",s);L=[x for x in m[1].split() if x not in [r['f'] for r in W2]];at=L.index('failed-experiments')+1;L[at:at]=[r['f'] for r in W2];s=s[:m.start(1)]+' '.join(L)+s[m.end(1):]
for r in R: # a room of another wing goes right after the room named in "after"
    if r.get('wing',2)!=2 and not re.search(r"[ ']%s[ ']"%re.escape(r['f']),s[s.index('ROOMS = {'):s.index('ROOM_WING')]):
        i=s.index('ROOMS = {');t,n=re.subn(r"(?<=[ '])%s(?=[ '])"%re.escape(r['after']),r['after']+' '+r['f'],s[i:],count=1);assert n;s=s[:i]+t
wr('scripts/campus_map.py',s)
s=rd('scripts/room_hooks.py')
for r in R:
    if "'%s':"%r['f'] not in s: a=" 'phys-hardness': ";assert s.count(a)==1;assert "'" not in r['hook'];s=s.replace(a," '%s': '%s',\n"%(r['f'],r['hook'])+a)
wr('scripts/room_hooks.py',s)
s=rd('room-descriptions.js')
for r in R:
    k='  "%s.html": {'%r['f'];s=re.sub(re.escape(k)+r'.*?\n  \},\n','',s,flags=re.S);a='  "failed-experiments.html": {';assert s.count(a)==1
    s=s.replace(a,k+'\n    wing: %d, title: %s,\n    summary: %s,\n    youWill: [%s]\n  },\n'%(r.get('wing',2),js(r['title']),js(r['sum']),', '.join(js(x) for x in r['will']))+a)
wr('room-descriptions.js',s)
s=rd('data.js');a='    week: "Week of December 30, 2026",\n    changes: [\n';assert s.count(a)==1
new=[x for r in A for x in r.get('news',[]) if js(x) not in s]
if new: s=s.replace(a,a+''.join('      %s,\n'%js(x) for x in new));wr('data.js',s)
s=rd('beam-page-data.js')
for r in R:
    if '"%s.html":['%r['f'] in s and '"%s"'%r['data'] not in s: a='"%s.html":['%r['f'];s=s.replace(a,a+'"%s","%s",'%(r['data'],r['script']),1)
    if '"%s.html":['%r['f'] not in s: a='"failed-experiments.html":[';s=s.replace(a,'"%s.html":["%s","%s"],'%(r['f'],r['data'],r['script'])+a,1)
for r in X:
    if '"%s"'%r['data'] not in s: a='"failed-experiments.html":[';assert s.count(a)==1 and '"%s.html":['%r['f'] not in s;s=s.replace(a,'"%s.html":["%s","%s"],'%(r['f'],r['data'],r['script'])+a)
wr('beam-page-data.js',s)
s=rd('qa/build-museum-cast.py');pat='|'.join(r['f'] for r in R if not r.get('cast'));s=re.sub(r"\n \(r'\^\([^']*\)\\\\\.html','Number Keeper'[^\n]*",'',s);a=" (r'periodic|allotropes|failed-experiments";assert s.count(a)==1
line=" (r'^(%s)\\.html','Mathematician','waistcoat, scarf and a slate of sums','glasses','#4a3826','#d8b46a','book'),\n"%pat
s=re.sub(r"[ ]\(r'\^\([^']*\)\\\.html','Mathematician'[^\n]*\n",'',s);extra=''.join(" (r'^%s\\.html',%s),\n"%(r['f'],','.join(repr(x) for x in r['cast'])) for r in R if r.get('cast'))
for r in R:
    if r.get('cast'): s=re.sub(r"[ ]\(r'\^%s\\\.html'[^\n]*\n"%re.escape(r['f']),'',s)
s=s.replace(a,line+extra+a);wr('qa/build-museum-cast.py',s)
s=rd('qa/blender/t16/rooms.py')
for r in R:
    if "T(r'^%s'"%r['f'] not in s: a="T(r'^failed-experiments'";s=s.replace(a,"T(r'^%s', [F.%s], [%s], [F.frame]),\n"%(r['f'],r['art'][0],', '.join('F.'+x for x in r['art'][1:]))+a,1)
wr('qa/blender/t16/rooms.py',s)
s=rd('qa/build-photo-manifest.py')
for r in A:
    q="('%s','window.%s.items','%s',%r)"%(r['data'],r['var'],r['slot'],r['title'])
    if q not in s: a="('nulls-data.js',";assert s.count(a)==1;s=s.replace(a,q+','+a)
wr('qa/build-photo-manifest.py',s);print(len(R),'rooms registered,',len(new),'news lines')
