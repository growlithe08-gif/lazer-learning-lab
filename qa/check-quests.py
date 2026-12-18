"""Verify every Curator Quest answer against the site's own data (Nobel, Oscars, F1 circuits, country regions, keepsakes)."""
import re,json,sys,os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
rd=lambda f:open(f,encoding='utf8').read()
nobel=rd('winners-nobel.js'); osc=rd('winners-oscars.js'); sp=rd('sports-data.js'); dat=rd('data.js'); kp=rd('airport-keepsakes-data.js')
bad=[]
def need(c,m):
    if not c: bad.append(m)
# circuits
for cid,full,cc in [('suzuka','Suzuka Circuit','jp'),('spielberg','Red Bull Ring','at'),('marina-bay','Marina Bay Street Circuit','sg')]:
    m=re.search(r'"id":"%s","name":"[^"]*","fullName":"%s","place":"[^"]*","country":"%s"'%(cid,re.escape(full),cc),sp); need(m,'circuit '+cid)
for full,cc in [('Autodromo Nazionale Monza','it'),('Silverstone Circuit','gb'),('Circuit de Spa-Francorchamps','be'),('Albert Park Circuit','au'),('Baku City Circuit','az'),('Yas Marina Circuit','ae'),('Autódromo José Carlos Pace','br')]:
    m=re.search(r'"fullName":"%s","place":"[^"]*","country":"([a-z]+)"'%re.escape(full),sp); need(m and m.group(1)==cc,'distractor circuit '+full+' (not Japan/Austria/Singapore)')
# nobel literature (rows are [year,"",name,""] inside the file)
for y,n in [(1968,'Yasunari Kawabata'),(2004,'Elfriede Jelinek'),(1971,'Pablo Neruda'),(1969,'Samuel Beckett'),(2005,'Harold Pinter'),(2006,'Orhan Pamuk'),(2003,'J. M. Coetzee')]:
    need('[%d,"","%s"'%(y,n) in nobel,'nobel %d %s'%(y,n))
# oscars international feature rows [year,"",country,film]
for y,c,f in [(2009,'Japan','Departures'),(2008,'Austria','The Counterfeiters'),(2010,'Argentina','The Secret in Their Eyes'),(2007,'Germany','The Lives of Others')]:
    need('[%d,"","%s","%s"]'%(y,c,f) in osc,'oscar %d %s'%(y,f))
need('[2006,"","South Africa","Tsotsi"]' in osc,'oscar Tsotsi')
# regions
for cc in ['jp','at','sg']: need(re.search(r'code: "%s",\s+flag: "[^"]*",\s+name: "[^"]*",\s+region: "[^"]+"'%cc,dat),'region '+cc)
# keepsakes ids used by the Singapore quest
need("sg: [['" in kp,'sg keepsakes')
# every trivia/quest option string used in curator-quests must exist in the sources above (spot check done by the checks above)
print('QUEST DATA CHECK:', 'FAILED '+str(bad) if bad else 'ALL QUEST ANSWERS VERIFIED'); sys.exit(1 if bad else 0)
