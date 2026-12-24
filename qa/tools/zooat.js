// stand at given enclosures (by zone + index) and photograph them
const {chromium}=require('playwright');const S=process.env.S;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+(process.argv[4]||1280),height:860}});const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,300)));
await p.goto('http://127.0.0.1:8798/animals.html?gl=force&gfx='+(process.argv[3]||'balanced')+'&season=off',{waitUntil:'load'});await p.waitForFunction(()=>window.LLL_ZOO_QA&&document.querySelector('.lll3d-ready'),null,{timeout:60000});
const cv=await p.$('#zw-cv');await cv.scrollIntoViewIfNeeded();
for(const z of process.argv[2].split(',')){const nm=isNaN(+z.split(':')[0]);const[zi,pi]=nm?[0,z]:z.split(':').map(Number);const tag=nm?z.replace(/\W+/g,'_'):zi+'-'+(pi||0);
 const info=await p.evaluate(([zi,pi])=>{const Q=LLL_ZOO_QA,L=Q.pens.filter(p=>typeof pi==="string"?p.sp.some(s=>s.r[1]===pi):p.zone===zi&&p.top),p=L[typeof pi==="string"?0:Math.min(pi||0,L.length-1)];Q.game().teleport(p.x+Q.PW/2,p.top?p.y+Q.PH+52:p.y-52);Q.game().view(p.top?0:Math.PI,.36,6.6);return p.label+': '+p.sp.map(s=>s.r[1]).join(', ')},[zi,pi]);
 await p.waitForTimeout(5000);{const bb=await cv.boundingBox();if(!bb)console.log('NOBOX',await p.evaluate(()=>{const c=document.getElementById('zw-cv');return [c.isConnected,c.width,c.clientWidth,document.fullscreenElement&&1,c.closest('[hidden]')&&1,getComputedStyle(c.closest('section')).display]}));await p.screenshot({clip:bb||undefined,path:S+'/zo-'+tag+'.png'});}console.log(z,info);}
console.log('errors',errs.length,errs.slice(0,3));await b.close()})();
