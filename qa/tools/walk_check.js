const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const u of ['airport-terminal.html','animals.html','city-walk.html']){
 const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8798/'+u,{waitUntil:'load'});await p.waitForTimeout(3500);
 const info=await p.evaluate(()=>{const c=[...document.querySelectorAll('canvas[data-walk]')];if(!c.length)return null;c[0].scrollIntoView({block:'center'});return {n:c.length,focused:document.activeElement===c[0],w:c[0].clientWidth,h:c[0].clientHeight}});
 if(!info){console.log(u,'no walk canvas', errs.slice(0,2));await p.close();continue;}
 await p.waitForTimeout(800);
 const cv=await p.$('canvas[data-walk]');const box=await cv.boundingBox();
 let si=0;const shot=async()=>{const f=process.env.S+'/wk-'+u.replace('.html','')+'-'+(si++)+'.png';await p.screenshot({clip:box,path:f});return f;};
 const diff=(a,c)=>require('child_process').execFileSync('python3',[process.env.S+'/imgdiff.py',a,c]).toString().trim();
 // idle baseline (animations still run): two shots 1.2s apart without keys
 const a0=await shot(); await p.waitForTimeout(1200); const a1=await shot();
 await p.keyboard.down('w'); await p.waitForTimeout(1200); await p.keyboard.up('w'); const a2=await shot();
 await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(1000); await p.keyboard.up('ArrowLeft'); const a3=await shot();
 const scrolledBefore=await p.evaluate(()=>scrollY); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(200); const scrolledAfter=await p.evaluate(()=>scrollY);
 console.log(u, JSON.stringify(info), 'idle', diff(a0,a1), 'after W', diff(a1,a2), 'after turn', diff(a2,a3), 'page scrolled by ArrowDown', scrolledAfter-scrolledBefore, 'active', await p.evaluate(()=>document.activeElement.tagName), 'errors', errs.length);
 await p.close();}
await b.close();})();
