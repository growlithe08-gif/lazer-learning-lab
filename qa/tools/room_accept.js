// Acceptance check for a walkable room: node qa/tools/room_accept.js <page> <canvasId> <width>  (server on 8798, S=folder for screenshots)
// No click is made before the keys are pressed. Reports JS errors, overflow, hint/button overlap, movement, banned phrases.
const {chromium}=require('playwright');const S=process.env.S||'/tmp';
(async()=>{const [pg,id,w]=process.argv.slice(2);const W=+w,b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:W,height:W<500?760:800},hasTouch:W<500,isMobile:W<500});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.goto('http://127.0.0.1:8798/'+pg+'?gl=force&gfx=low&season=off',{waitUntil:'load'});
await p.waitForFunction(i=>window.LLL_ROOM_QA&&LLL_ROOM_QA[i]&&document.querySelector('.lll3d-ready'),id,{timeout:60000}).catch(()=>errs.push('room not ready'));
await p.evaluate(i=>document.getElementById(i).scrollIntoView({block:'center'}),id);await p.waitForTimeout(1500);
// the walking hint and the action button together, before any key is pressed
await p.evaluate(i=>{const G=LLL_ROOM_QA[i],s=(G.opts.spots||[]).find(s=>(s.r||60)>1);if(s)G.teleport(s.x,s.y+Math.min(40,(s.r||60)*.6))},id);await p.waitForFunction(()=>{const e=document.querySelector('.lllx-prompt');return e&&e.getBoundingClientRect().width>4},null,{timeout:8000}).catch(()=>{});
const first=await p.evaluate(()=>{const v=e=>{if(!e)return null;const s=getComputedStyle(e),q=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>.05&&q.width>4?q:null};const h=v(document.querySelector('.lll3d-hint')),k=v(document.querySelector('.lllx-prompt'));return{hint:!!h,button:!!k,overlap:!!(h&&k&&h.left<k.right&&k.left<h.right&&h.top<k.bottom&&k.top<h.bottom)}});
await p.evaluate(i=>{const G=LLL_ROOM_QA[i],s=G.opts.start;G.teleport(s.x,s.y)},id);await p.waitForTimeout(400);
const pos=()=>p.evaluate(i=>{const G=LLL_ROOM_QA[i],P=G.pos?(typeof G.pos==='function'?G.pos():G.pos):(G.player||(G.three&&G.three.player&&G.three.player.position));return P?[P.x,P.z!==undefined?P.z:P.y]:Object.keys(G)},id);
const a=await pos();await p.keyboard.down('w');await p.waitForTimeout(2500);await p.keyboard.up('w');const z=await pos();
// stand at the first target so the action button shows
await p.evaluate(i=>{const G=LLL_ROOM_QA[i],s=(G.opts.spots||[])[0];if(s)G.teleport(s.x,s.y+Math.min(40,(s.r||60)*.6))},id);await p.waitForTimeout(2500);
const r=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,banned:(document.body.innerText.match(/not yet verified|not yet established|not on record/ig)||[]).length}));
await p.screenshot({path:S+'/ra-'+pg.replace('.html','')+'-'+W+'.png'});console.log(pg,W,JSON.stringify({from:a,to:z}),'hint/button',JSON.stringify(first),JSON.stringify(r),'errors',errs.length,errs.slice(0,2).join('|'));await b.close()})();
