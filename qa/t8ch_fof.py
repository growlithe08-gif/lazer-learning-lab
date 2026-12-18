#!/usr/bin/env python3
"""T8ch: +500 Fact or Fiction statements (250 true/false pairs) -> fact-or-fiction-to-3500.js. Statements are skipped when they duplicate an existing one."""
import sys,json,subprocess,os,re
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0,'qa/fof')
from b1 import B1;from b2 import B2;from b3 import B3;from b4 import B4;from b5 import B5
A=B1+B2+B3+B4+B5
js=r'''
global.window=global;const fs=require('fs');
let s=fs.readFileSync('data.js','utf8');const a=s.indexOf('const FACT_OR_FICTION = [');
let depth=0,i=s.indexOf('[',a),j=i;for(;j<s.length;j++){const c=s[j];if(c==='[')depth++;else if(c===']'){depth--;if(depth===0)break}}
global.FACT_OR_FICTION=eval(s.slice(i,j+1));
for(const f of ['fact-or-fiction-global-expansion-2026.js','fact-or-fiction-to-2000.js','fact-or-fiction-to-2500.js','fact-or-fiction-to-3000.js']){if(fs.existsSync(f))(0,eval)(fs.readFileSync(f,'utf8'))}
process.stdout.write(JSON.stringify(FACT_OR_FICTION.map(x=>x.statement.toLowerCase())));'''
ex=set(json.loads(subprocess.check_output(['node','-e',js])))
norm=lambda t:re.sub(r'[^a-z0-9 ]','',t.lower())
exn={norm(x) for x in ex}
out=[];seen=set(exn);dropped=0
for t,te,f,fe in A:
    pair=[]
    for st,isf,ex_ in((t,True,te),(f,False,fe)):
        k=norm(st)
        if k in seen: dropped+=1;continue
        seen.add(k);pair.append({'statement':st,'isFact':isf,'explanation':ex_})
    out+=pair
print('existing',len(ex),'new',len(out),'dropped dup',dropped)
hdr='''/* Fact or Fiction expansion (1 Dec 2026, T8ch): %d new statements across astronomy, physics and chemistry, anatomy, world history, geography, sport, music and art, literature and gastronomy.
   Written as true/false pairs from well-established facts; each false statement swaps in one wrong detail and its explanation gives the correct one. Exact duplicates of earlier statements are skipped. Load after fact-or-fiction-to-3000.js. */
'''%len(out)
body="(function(){const seen=new Set(FACT_OR_FICTION.map(x=>x.statement.toLowerCase()));\nconst add="+json.dumps(out,ensure_ascii=False)+";\nadd.forEach(x=>{const k=x.statement.toLowerCase();if(!seen.has(k)){seen.add(k);FACT_OR_FICTION.push(x)}});})();\n"
open('fact-or-fiction-to-3500.js','w',encoding='utf8').write(hdr+body)
h=open('fact-or-fiction.html',encoding='utf8').read()
t='<script src="fact-or-fiction-to-3000.js"></script>'
if 'to-3500' not in h: h=h.replace(t,t+'<script src="fact-or-fiction-to-3500.js"></script>',1);open('fact-or-fiction.html','w',encoding='utf8').write(h)
