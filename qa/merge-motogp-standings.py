"""T21: add per-rider season results (wins, podiums, starts, championship position, points) to
motogp-team-seasons.js from the Riders' standings tables of the Wikipedia season articles
(read 15 December 2026, saved in qa/motogp-standings-wikipedia.json).
Wins/podiums/starts are counted per team row; points are the rider's season total (Wikipedia does not split them by team)."""
import json,re,unicodedata
P='motogp-team-seasons.js'
src=open(P).read(); st=json.load(open('qa/motogp-standings-wikipedia.json'))
head,body=src.split('window.LLL_MOTOGP_SEASONS=',1)
D=json.loads(body.strip().rstrip(';'))
def n(s): return re.sub(r'[^a-z0-9 ]','',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()).strip()
def tok(s): return set(n(s).split())-{'team','racing','motogp','the'}
done=miss=0
for y,yd in D['years'].items():
    S=st.get(y)
    if not S: continue
    by={}
    for r in S['riders']:
        by[n(r['name'])]=r; by[n(r['link'].split('(')[0])]=r
    yd['resultsSource']='https://en.wikipedia.org/wiki/'+S['title'].replace(' ','_')
    ents=yd['entries']
    for rn in {e['rider'] for e in ents}:
        r=by.get(n(rn)); mine=[e for e in ents if e['rider']==rn]
        if not r:
            for e in mine: e['res']=None
            miss+=1; continue
        rows=[t for t in r['teams'] if t['team'] or t['starts']]
        assign={id(e):{'wins':0,'pod':0,'starts':0} for e in mine}
        for t in rows:
            if len(mine)==1: best=mine[0]
            else: best=max(mine,key=lambda e:len(tok(e['team'])&tok(t['team'])))
            a=assign[id(best)]; a['wins']+=t['wins']; a['pod']+=t['pod']; a['starts']+=t['starts']
        for e in mine:
            e['res']=dict(assign[id(e)],pts=float(r['pts']) if r['pts'] and '.' in r['pts'] else int(r['pts'] or 0),pos=int(r['pos']) if r['pos'] else None,shared=len(mine)>1)
        done+=1
D['note']=re.sub(r' Results per rider \(wins, points\) are Not yet sourced\.','',D['note'])+' Results per rider (wins, podiums and starts with each team; championship position and season points) are counted by the Lab from the Riders\' standings table of each Wikipedia season article, read 15 December 2026. Points are season totals: Wikipedia does not split them by team.'
D['resultsRead']='2026-12-15'
head='/* MotoGP premier-class team seasons and rider line-ups 2002-2025 (entry lists from Wikipedia by qa/parse-motogp-entries.py; per-rider results added 15 Dec 2026 by qa/merge-motogp-standings.py). */\n'
open(P,'w').write(head+'window.LLL_MOTOGP_SEASONS='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n')
print('riders with results',done,'unmatched',miss)
