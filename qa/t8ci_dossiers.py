# -*- coding: utf-8 -*-
# Apply T8ci dossier content (qa/t8ci/d*.py) to notes-<cc>.js: people, thanks, wildlife; drops the matching "pending" stubs.
import json,sys,glob,importlib,re,os
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'t8ci'))
D={}
EXTRA=json.load(open(os.path.join(os.path.dirname(__file__),'t8cj_wild.json'),encoding='utf8'))
def _w(x):
    x=list(x)
    e=EXTRA.get(x[1])
    if e and e not in x[2]: x[2]=x[2].rstrip()+' '+e
    return x
for f in sorted(glob.glob(os.path.join(os.path.dirname(__file__),'t8ci','d*.py'))):
    m=importlib.import_module(os.path.basename(f)[:-3]); D.update(m.D)
n=0
for cc,c in D.items():
    p='notes-%s.js'%cc
    t=open(p,encoding='utf8').read()
    a=t.index('FIELD_NOTES_LOAD(')+17; b=t.rindex(')')
    j=json.loads(t[a:b]); name=j['displayName']
    pe=c['people']
    j['people']={'title':'Famous People of '+name,'home':[list(x) for x in pe['home']],'descent':[list(x) for x in pe['descent']],'leaders':[list(x) for x in pe['leaders']]}
    j['thanks']={'intro':'Selected developments and contributions associated with people or places in this country. Origins are often shared across borders and eras.','items':[{'emoji':e,'title':ti,'what':w,'why':y,'by':by} for e,ti,w,y,by in c['thanks']]}
    j['wildlife']={'intro':'A selection of wildlife associated with %s. Conservation statuses are summarised from general knowledge and should be rechecked against the IUCN Red List.'%name,'animals':[_w(x) for x in c['wild']]}
    j['pending']=[x for x in j.get('pending',[]) if x.get('id') not in ('people','thanks','wildlife')]
    j['checked']=re.sub(r'people, inventions, wildlife Not yet sourced','people, inventions and wildlife added from established general knowledge in T8ci (conservation statuses to be rechecked against the IUCN Red List)',j.get('checked',''))
    if 'T8ci' not in j['checked']: j['checked']+='; people, inventions and wildlife added from established general knowledge in T8ci'
    if not pe['descent']: del j['people']['descent']
    t=t[:a]+json.dumps(j,ensure_ascii=False,indent=0)+t[b:]
    open(p,'w',encoding='utf8').write(t); n+=1
print('countries updated',n)
