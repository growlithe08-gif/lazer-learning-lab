"""Add one league to euro-squads.js. Usage: build-euro-league.py <key> <label> <squadSource> <squadAsOf> <managerSource> <managerAsOf> <src.txt>
Source lines: '#Club|Manager[|note]' then 'Name|G/D/M/S'. Existing leagues in the file are kept."""
import json,re,sys,unicodedata
key,label,ssrc,sas,msrc,mas,src=sys.argv[1:8]
F='/home/claude/pol/euro-squads.js'
s=open(F,encoding='utf8').read()
m=re.search(r'var DATA=(\{.*?\});\nfunction esc',s,re.S); data=json.loads(m.group(1))
import os
SL=sys.argv[8] if len(sys.argv)>8 else 'Striker'
POS={'G':('Goalkeepers','Goalkeeper'),'D':('Defenders','Defender'),'M':('Midfielders','Midfielder'),'S':('Forwards',SL)}
clubs=[];cur=None
for line in open(src,encoding='utf8'):
    line=line.rstrip('\n')
    if line.startswith('#'):
        p=line[1:].split('|'); n=p[0]
        cur={'id':key+'-'+re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',n.lower()).encode('ascii','ignore').decode()).strip('-'),'name':n,'manager':p[1],'g':{}}
        if len(p)>2: cur['managerNote']=p[2]
        clubs.append(cur)
    elif line:
        nm,c=line.split('|'); g,pos=POS[c]; cur['g'].setdefault(g,[]).append([nm,pos])
for c in clubs:
    c['groups']=[{'label':g,'players':c['g'][g]} for g in ['Goalkeepers','Defenders','Midfielders','Forwards'] if g in c['g']]; del c['g']
names=[p[0] for c in clubs for g in c['groups'] for p in g['players']]
print(len(clubs),'clubs',len(names),'players; duplicates:',sorted({n for n in names if names.count(n)>1}))
data[key]={'label':label,'season':'2026–27','squadAsOf':sas,'managerAsOf':mas,'squadSource':ssrc,'managerSource':msrc,'clubs':sorted(clubs,key=lambda c:c['name'])}
s=s[:m.start(1)]+json.dumps(data,ensure_ascii=False,separators=(',',':'))+s[m.end(1):]
open(F,'w',encoding='utf8').write(s)
