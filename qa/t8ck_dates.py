import json,re
FIX={'Hal Blaine':'2019-03-11','Barbara Billingsley':'2010-10-16','Henryk Wieniawski':'1880-03-31','Leonardo da Vinci':'1519-05-02','Michelangelo':'1564-02-18'}
MON=['January','February','March','April','May','June','July','August','September','October','November','December']
def fix(d):
    moved=[]
    for w in d['weeks']:
        for m in list(w['makers']):
            if m['name'] in FIX:
                w['makers'].remove(m); nd=FIX[m['name']]
                m['date']=nd; m['monthDay']=nd[5:]
                day=int(nd[8:]); mon=MON[int(nd[5:7])-1]
                m['intro']=re.sub(r'^\d+ \w+ marks',f'{day} {mon} marks',m['intro'])
                moved.append(m)
    for m in moved:
        md='2026-'+m['monthDay']
        for w in d['weeks']:
            if w['from']<=md<=w['to']:
                w['makers'].append(m); w['makers'].sort(key=lambda x:x['monthDay']); print(m['name'],'->',w['id']); break
        else: raise SystemExit('no week '+m['name'])
    return d
p='MAKERS-AND-MOMENTS-2026-DATED-EDITORIAL.json'
d=fix(json.load(open(p))); json.dump(d,open(p,'w'),ensure_ascii=False,indent=2)
s=open('makers-and-moments-2026-data.js').read()
pre='window.LLL_MAKERS_MOMENTS_2026 = '; body=s[len(pre):].rstrip().rstrip(';')
j=fix(json.loads(body)); open('makers-and-moments-2026-data.js','w').write(pre+json.dumps(j,ensure_ascii=False,separators=(',',':'))+';\n')
