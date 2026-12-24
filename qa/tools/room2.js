// node room.js "<url>" <canvasId> <name> "x,y,yaw,pitch,dist;..."
const {chromium}=require('playwright');const S=process.env.S;
(async()=>{const [url,id,name,views]=process.argv.slice(2);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1200,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,300)));p.on('console',m=>{if(m.type()==='error'||/Shader Error/.test(m.text()))errs.push(m.text().slice(0,300))});
await p.goto('http://127.0.0.1:8798/'+url,{waitUntil:'load'});if(process.env.PRE){await p.waitForTimeout(1500);await p.evaluate(process.env.PRE);}await p.waitForFunction(i=>window.LLL_ROOM_QA&&LLL_ROOM_QA[i]&&document.querySelector('.lll3d-ready'),id,{timeout:80000}).catch(e=>errs.push('not ready'));
const cv=await p.$('#'+id);await cv.scrollIntoViewIfNeeded();let n=0;
for(const v of views.split(';')){const a=v.split(',').map(Number);await p.evaluate(([i,a])=>{const g=LLL_ROOM_QA[i];g.teleport(a[0],a[1]);g.view(a[2],a[3],a[4])},[id,a]);await p.waitForTimeout(2600);await p.screenshot({path:S+'/rm-'+name+'-'+n+'.png',clip:await cv.boundingBox()});n++;}
const info=await p.evaluate(i=>{const r=LLL_ROOM_QA[i].three.renderer.info;return {calls:r.render.calls,tris:r.render.triangles,geo:r.memory.geometries}},id);
console.log(name,JSON.stringify(info),errs.length,[...new Set(errs)].slice(0,4).join('\n'));await b.close()})();
