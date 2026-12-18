# -*- coding: utf-8 -*-
# T8cj: add 2-3 sentence biographies to the remaining Makers & Moments dated entries.
# Biographies are written from established general knowledge and are NOT individually source-verified. Day-level birth/death dates are
# left to the entry's own date field (bios give year or month-year only) so they cannot conflict with the editorial calendar.
import json,re,os,sys
os.chdir(os.path.join(os.path.dirname(__file__),'..'))
bios={}
for i in (1,2,3): bios.update(json.load(open('qa/t8cj/mk%d.json'%i,encoding='utf8')))
EXP=json.load(open('qa/t8cj/mk4.json',encoding='utf8'))
bios.update(EXP)
MO='January|February|March|April|May|June|July|August|September|October|November|December'
OVR={
 'Marcelo':"Marcelo is a Brazilian left-back who spent most of his career at Real Madrid, winning five Champions League titles and six La Liga titles. He was known for his attacking runs and for captaining the club.",
 'Shannon Elizabeth':"Shannon Elizabeth is an American actor best known for playing Nadia in American Pie (1999) and its sequels. She also appeared in Scary Movie and Thirteen Ghosts.",
}
YEARFIX={'Draymond Green':1990,'Kaya Scodelario':1992,'Carmen Electra':1972,'Rebecca Hall':1982,'Breckin Meyer':1974,'Rosario Dawson':1979,'Paul Giamatti':1967,'Venus Williams':1980,'Matt LeBlanc':1967,'Rose McGowan':1973,'Ginuwine':1970,'Nicole Richie':1981}
def clean(n,b):
    if n in OVR: return OVR[n]
    b=re.sub(r'Born on \d{1,2} (%s) (\d{4})'%MO,r'Born in \2',b)
    b=re.sub(r'((?:died|shot dead|killed|executed|hanged|death)[^.]*?) on \d{1,2} (%s) (\d{4})'%MO,r'\1 in \2 \3',b)
    b=re.sub(r' according to most (?:sources|records)','',b)
    return b
BASIS='Written from established general knowledge; not individually source-verified. Day-level dates are those of the calendar entry.'
def apply(w):
    n=0;fixed=[]
    for wk in w['weeks']:
        for k in('makers','moments'):
            for m in wk[k]:
                nm=m['name']
                if nm in YEARFIX and k=='moments':
                    y=YEARFIX[nm]
                    if not m['date'].startswith(str(y)):
                        old=m['date'][:4]; m['date']=str(y)+m['date'][4:]; m['intro']=m['intro'].replace(old,str(y)); fixed.append((nm,old,y))
                if nm in EXP and nm not in OVR:
                    m['biography']=EXP[nm]; m['biographyBasis']=BASIS; n+=1
                elif nm in OVR and (not m.get('biography') or m.get('biographyBasis')):
                    m['biography']=OVR[nm]; m['biographyBasis']=BASIS
                elif not m.get('biography'):
                    b=clean(nm,bios[nm]); m['biography']=b; m['biographyBasis']=BASIS; n+=1
    w['editorial_status']=w.get('editorial_status','').rstrip('. ')+'. T8cj: every dated entry now carries a 2-3 sentence biography; those without a verificationUrl were written from established general knowledge and are not individually source-verified'
    return n,fixed
p='MAKERS-AND-MOMENTS-2026-DATED-EDITORIAL.json'
d=json.load(open(p,encoding='utf8')); n,f=apply(d)
json.dump(d,open(p,'w',encoding='utf8'),ensure_ascii=False,indent=2)
q='makers-and-moments-2026-data.js'
t=open(q,encoding='utf8').read(); a=t.index('=')+1
j=json.loads(t[a:].rstrip().rstrip(';')); n2,_=apply(j)
open(q,'w',encoding='utf8').write(t[:a]+' '+json.dumps(j,ensure_ascii=False,separators=(',',':'))+';\n')
print('bios added',n,n2,'year fixes',f)
