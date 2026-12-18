"""Names audit: render each Sports tab and list known athlete/coach names that appear as plain (unclickable) text.
Usage: python3 qa/audit-names.py [--json]"""
import subprocess, sys, time, json
from playwright.sync_api import sync_playwright
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8798'], cwd=__file__.rsplit('/qa/', 1)[0], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
JS = """()=>{
 const N=new Set();
 const add=n=>{if(n&&typeof n==='string'&&n.length>5&&n.includes(' '))N.add(n)};
 try{const V=LLL_VERIFIED_ROSTERS.data;for(const sp in V)for(const t in V[sp]){const s=V[sp][t];add(s.coach);s.groups.forEach(g=>g.players.forEach(p=>add(p[0])))}}catch(e){}
 try{PL_CLUBS.forEach(c=>{(c.players||[]).forEach(add);add(c.manager)})}catch(e){}
 try{Object.values(LLL_EURO.data).forEach(L=>L.clubs.forEach(c=>{add(c.manager);c.groups.forEach(g=>g.players.forEach(p=>add(p[0])))}))}catch(e){}
 try{MOTOGP_CHAMPIONS.forEach(r=>add(r.rider))}catch(e){}
 try{TDF_WINNERS.forEach(r=>add(r.rider))}catch(e){}
 try{WRC_CHAMPIONS.forEach(r=>add(r.driver))}catch(e){}
 try{F1_CHAMPIONS.forEach(r=>add(r.driver))}catch(e){}
 try{CHESS_MATCHES.forEach(r=>{add(r.champion);add(r.runnerUp)})}catch(e){}
 const names=[...N].sort((a,b)=>b.length-a.length);
 const body=document.querySelector('#sport-body')||document.body;
 const out={};
 const w=document.createTreeWalker(body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){
  const t=n.nodeValue; if(t.trim().length<6)continue;
  const el=n.parentElement; if(!el||el.closest('a,button,summary,script,style,[data-ath],.ath-link,.verified-roster-player,option,select,input,label,.sport-note,.ath-src,p.sport-dim'))continue;
  for(const name of names){ if(t.includes(name)){ (out[name]=out[name]||[]).push((el.closest('td,li,p,h3,h4,div')||el).tagName+': '+t.trim().slice(0,70)); break;} }
 }
 return out}"""
res = {}
try:
    with sync_playwright() as p:
        pg = p.chromium.launch().new_page(); pg.goto('http://localhost:8798/sports.html'); pg.wait_for_timeout(2500)
        tabs = pg.evaluate("[...document.querySelectorAll('#sports-tabs .week-tab')].map(b=>b.dataset.id)")
        for t in tabs:
            pg.evaluate("id=>document.querySelector('#sports-tabs [data-id=\"'+id+'\"]').click()", t); pg.wait_for_timeout(700)
            r = pg.evaluate(JS); res[t] = r
finally:
    srv.kill()
if '--json' in sys.argv: print(json.dumps(res, ensure_ascii=False, indent=1))
else:
    for t, r in res.items():
        print(f'{t}: {sum(len(v) for v in r.values())} plain-text occurrences, {len(r)} names')
        for n, v in list(r.items())[:6]: print('   ', n, '<-', v[0])
