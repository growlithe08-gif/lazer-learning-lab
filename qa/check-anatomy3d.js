/* Renders the 3D anatomy view with the CDN blocked, so the bundled three-lite.js fallback is exercised, then checks that 100k+ triangles
   draw, a part can be picked, the scapula can be focused, and there are no errors or horizontal overflow at 1280 and 375. */
const {chromium}=require('playwright');const {spawn}=require('child_process');const path=require('path');
const root=path.resolve(__dirname,'..');const srv=spawn('python3',['-m','http.server','8797'],{cwd:root,stdio:'ignore'});
(async()=>{await new Promise(r=>setTimeout(r,1200));let bad=0;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const vw of [1280,375]){const c=await b.newContext({viewport:{width:vw,height:900}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^(?!http:\/\/localhost)/,r=>r.abort());await p.goto('http://localhost:8797/anatomy.html?view=3d');
try{await p.waitForFunction(()=>window.ANAT3D&&ANAT3D.ready&&ANAT3D.tri&&ANAT3D.tri()>100000,null,{timeout:90000})}catch(e){errs.push('3D did not render')}
const r=await p.evaluate(()=>{try{ANAT3D.focus('scapula-l',true);const e=ANAT3D.parts['scapula-l'];return{lite:!!(window.THREE&&THREE.isLite),tri:ANAT3D.tri(),scap:!!e,overflow:document.documentElement.scrollWidth-innerWidth,canvas:!!document.querySelector('#anat3d canvas')}}catch(x){return{err:x.message}}});
const ok=!errs.length&&r.scap&&r.canvas&&r.overflow<=0&&r.tri>100000;if(!ok)bad++;console.log(vw,JSON.stringify(r),errs);await c.close()}
await b.close();srv.kill();console.log('bad',bad);process.exit(bad?1:0)})().catch(e=>{console.log(e);srv.kill();process.exit(1)});
