#!/usr/bin/env python3
"""Asks Wikidata for what names_audit.js cannot see in the files. Read-only.
python3 qa/tools/names_audit_wikidata.py gender OUT.json   names of transgender and non-binary people (keep OUT outside the repository)
python3 qa/tools/names_audit_wikidata.py labels OUT.json   people on room cards: shared label (mul, en), and the name in their own script if there is one
On a 429 it waits 63 seconds and tries again; the user agent never changes."""
import json,sys,time,re,subprocess,urllib.request,urllib.parse,urllib.error
UA={'User-Agent':'MuseumNameAudit/1.0','Accept':'application/json'}
def ask(q):
    for i in range(4):
        try: return json.load(urllib.request.urlopen(urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':q,'format':'json'}).encode(),headers=UA),timeout=58))['results']['bindings']
        except urllib.error.HTTPError as e:
            if e.code!=429 or i==3: raise
            time.sleep(63)
mode,out=sys.argv[1:3];g=lambda x,k:x.get(k,{}).get('value','')
if mode=='gender':
    N={}
    for q in ('Q1052281','Q2449503','Q48270','Q189125','Q18116794','Q505371'):
        for r in ask('SELECT ?i ?l ?b WHERE { ?i wdt:P21 wd:%s . ?i rdfs:label ?l . FILTER(lang(?l) IN ("en","mul")) OPTIONAL{?i wdt:P569 ?b} }'%q): N[g(r,'l')]=g(r,'b')[:4]
    json.dump({'names':list(N),'born':N},open(out,'w'));print(len(N),'names')
else:
    js="const fs=require('fs');global.window={};const o=[];for(const f of fs.readdirSync('.').filter(f=>/-data\\.js$/.test(f))){const s=fs.readFileSync(f,'utf8');if(!/people: ?\\[/.test(s))continue;for(const k in window)delete window[k];try{require(process.cwd()+'/'+f)}catch(e){continue}for(const k in window){const D=window[k];if(D&&Array.isArray(D.people)&&D.src)for(const p of D.people)for(const q of String(p.s||'').split(' ')){const u=D.src[q]&&D.src[q][1];if(u&&/en\\.wikipedia\\.org\\/wiki\\//.test(u)){o.push([f,p.name,p.alias||'',u.split('/wiki/')[1],p.life||'']);break}}}}console.log(JSON.stringify(o))"
    P=json.loads(subprocess.check_output(['node','-e',js],text=True));T={}
    for f,n,a,u,l in P: T.setdefault(urllib.parse.unquote(u),[]).append((f,n,a,l))
    K=list(T);R={}
    for i in range(0,len(K),120):
        v=' '.join('<https://en.wikipedia.org/wiki/%s>'%urllib.parse.quote(t,safe="_(),.:-'") for t in K[i:i+120])
        for r in ask('SELECT ?a ?mul ?en ?nat ?h WHERE { VALUES ?a { %s } ?a schema:about ?i . OPTIONAL{?i wdt:P31 ?h FILTER(?h=wd:Q5)} OPTIONAL{?i rdfs:label ?mul FILTER(lang(?mul)="mul")} OPTIONAL{?i rdfs:label ?en FILTER(lang(?en)="en")} OPTIONAL{?i wdt:P1559 ?nat} }'%v):
            e=R.setdefault(urllib.parse.unquote(g(r,'a').split('/wiki/')[1]),{'mul':g(r,'mul'),'en':g(r,'en'),'h':bool(g(r,'h')),'nat':[]})
            if g(r,'nat') and g(r,'nat') not in e['nat']: e['nat'].append(g(r,'nat'))
    miss=[];nat=[];diff=[]
    for t,L in T.items():
        e=R.get(t)
        if not e or not e['h']: continue
        for f,n,a,l in L:
            if not (e['mul'] or e['en']): miss.append(n)
            for s in e['nat']:
                if s not in a and s!=n: nat.append([f,n,s])
            if (e['en'] or e['mul'])!=n: diff.append([f,n,e['en'] or e['mul']])
    json.dump({'asked':len([1 for t in T if R.get(t,{}).get('h')]),'missing':sorted(set(miss)),'native':nat,'headline':diff},open(out,'w'),ensure_ascii=False,indent=1);print(len(T),'pages',len(miss),'without label',len(nat),'native names to add',len(diff),'headlines that differ')
