// Candle, card and lamp flow for makers.html and moments.html, with reduced motion, and the no-3D view. Server on 8798.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
async function run(pg,id,rm){const c=await b.newContext({viewport:{width:1280,height:800},reducedMotion:rm?'reduce':'no-preference'}),p=await c.newPage(),e=[];p.on('pageerror',x=>e.push(x.message.slice(0,160)));
await p.goto('http://127.0.0.1:8798/'+pg+'?gl=force&gfx=low&season=off',{waitUntil:'load'});await p.waitForFunction(i=>window.LLL_ROOM_QA&&LLL_ROOM_QA[i]&&document.querySelector('.lll3d-ready'),id,{timeout:80000});
await p.evaluate(i=>{document.getElementById(i).scrollIntoView({block:'center'});const G=LLL_ROOM_QA[i],s=G.opts.spots.find(s=>(s.r||60)>1);G.teleport(s.x,s.y+30)},id);await p.waitForTimeout(2000);
const snap=()=>p.evaluate(()=>({prompt:(document.querySelector('.lllx-prompt')||{}).textContent,main:document.querySelector('main').innerText}));
const a=await snap();await p.focus('#'+id);await p.keyboard.press('e');await p.waitForTimeout(1800);const z=await snap();
const la=new Set(a.main.split('\n'));const add=z.main.split('\n').filter(l=>l.trim()&&!la.has(l)).slice(0,14);
console.log(pg,rm?'reduced':'motion','| before:',a.prompt,'| after:',z.prompt,'| new text:',JSON.stringify(add).slice(0,900),'| errors',e.length,e.slice(0,2));await c.close()}
await Promise.all([run('makers.html','mk-cv',false),run('moments.html','mb-cv',true)]);
const b2=await chromium.launch({args:['--disable-gpu','--disable-3d-apis']});for(const[pg,id]of[['makers.html','mk-cv'],['moments.html','mb-cv']]){const p=await b2.newPage({viewport:{width:375,height:760}}),e=[];p.on('pageerror',x=>e.push(x.message.slice(0,160)));await p.goto('http://127.0.0.1:8798/'+pg+'?season=off');await p.waitForTimeout(3000);
console.log('no 3D',pg,await p.evaluate(i=>{const c=document.getElementById(i),r=c.getBoundingClientRect();let ink=null;try{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,s=new Set();for(let k=0;k<d.length;k+=4001*4)s.add(d[k]+','+d[k+1]+','+d[k+2]);ink=s.size}catch(x){ink='no 2d: '+x.message}return{w:r.width,h:r.height,colours:ink,links:document.querySelectorAll('main a,main button').length}},id),'errors',e.length,e[0]||'')}
await b.close();await b2.close()})();
