import re,json,sys,importlib
sys.path.insert(0,'qa')
def run(modname):
    D=importlib.import_module(modname).DATA; n=0
    for cc,v in D.items():
        fn=f'notes-{cc}.js'; t=open(fn,encoding='utf8').read()
        if '"baseline": true' not in t: print('skip',cc); continue
        i=t.index('{'); j=t.rindex('}')
        d=json.loads(t[i:j+1])
        ok=lambda x:'Not listed' not in x[1]
        d['people']={'title':f"Famous People of {d['displayName']}",'home':[list(x) for x in v.get('home',[]) if ok(x)],'descent':[list(x) for x in v.get('descent',[])],'leaders':[list(x) for x in v.get('leaders',[]) if 'Grand Duke' not in x[1]]}
        d['thanks']={'intro':'Selected developments and contributions associated with people or places in this country. Origins are often shared across borders and eras.','items':[{'emoji':e,'title':a,'what':b,'why':c,'by':by} for e,a,b,c,by in v['thanks']]}
        d['wildlife']={'intro':f"A selection of wildlife associated with {d['displayName']}. Conservation statuses are summarised from general knowledge and should be rechecked against the IUCN Red List.",'animals':[list(x) for x in v['wild']]}
        d['pending']=[p for p in d.get('pending',[]) if p['id'] not in('people','thanks','wildlife')]
        d['checked']="Baseline dossier: catalogue facts, flag, landscape, food, drink and places written; people, inventions and wildlife added from established general knowledge in T8ce (conservation statuses to be rechecked against the IUCN Red List)"
        head=t[:i]; tail=t[j+1:]
        open(fn,'w',encoding='utf8').write(head+json.dumps(d,ensure_ascii=False,indent=0)+tail); n+=1
    print(modname,'updated',n)
if __name__=='__main__':
    for m in sys.argv[1:]: run(m)
