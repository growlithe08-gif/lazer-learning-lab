const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let bad=0;
for(const a of process.argv.slice(2)){const[url,ids]=a.split('#');const p=await b.newPage({viewport:{width:900,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.goto('http://127.0.0.1:8798/'+url,{waitUntil:'load'});
if(process.env.PRE)await p.evaluate(process.env.PRE);for(const id of ids.split(',')){await p.waitForFunction(i=>window.LLL_ROOM_QA&&LLL_ROOM_QA[i],id,{timeout:60000});
const r=await p.evaluate(id=>{const G=LLL_ROOM_QA[id],o=G.opts,W=o.world.w,H=o.world.h+400,st=10,seen=new Set(),q=[[o.start.x,o.start.y]],K=(x,y)=>x+','+y;if(G.blocked(...q[0]))return{startBlocked:true};seen.add(K(...q[0]));while(q.length){const[x,y]=q.pop();for(const[dx,dy]of[[st,0],[-st,0],[0,st],[0,-st]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>W||Y>H||seen.has(K(X,Y))||G.blocked(X,Y))continue;seen.add(K(X,Y));q.push([X,Y])}}
const pts=[...seen].map(s=>s.split(',').map(Number)),T=(o.npcs||[]).map(n=>[n.name,n.x,n.y,70]).concat((o.spots||[]).map(s=>[s.label,s.x,s.y,s.r||60]));const no=T.filter(t=>t[3]>1).filter(([n,x,y,r])=>!pts.some(([a,c])=>Math.hypot(a-x,c-y)<r)).map(t=>t[0]+' @'+t[1]+','+t[2]);return{cells:pts.length,targets:T.length,unreachable:no}},id);
if(r.startBlocked||r.unreachable.length||errs.length)bad++;console.log(url.slice(0,46),id,JSON.stringify(r),errs.join('|'));}await p.close()}
console.log('BAD',bad);await b.close()})();
