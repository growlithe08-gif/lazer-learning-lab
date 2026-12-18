// T8ck: layout + modal sweep over every .html page at 1280 and 375.
const {chromium}=require('playwright');const fs=require('fs');
const PAGES=fs.readdirSync('.').filter(f=>f.endsWith('.html')).sort();
const SEL=['[data-ath]','[data-player-name]','[data-club]','[data-chef]','[data-fig]','.pt-open','.ml-card','.mc-card','button[data-id]','.fossil-card','[data-team]'];
const RE=/[\w\-]+\.(jpe?g)\b/i;
(async()=>{const b=await chromium.launch();let bad=0,opened=0,over=0,errc=0;
for(const w of [1280,375]){for(const pg of PAGES){const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/,r=>r.abort());
try{await p.goto('http://127.0.0.1:8798/'+pg,{timeout:20000});await p.waitForTimeout(900);
const sw=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(sw>2){over++;console.log('OVERFLOW',w,pg,sw)}
const body=await p.evaluate(()=>document.body.innerText);const mb=body.match(RE);if(mb){bad++;console.log('JPG NAME in page',w,pg,mb[0])}
for(const sel of SEL){const n=await p.locator(sel).count();for(let i=0;i<Math.min(n,2);i++){try{await p.locator(sel).nth(i).scrollIntoViewIfNeeded({timeout:1200});await p.locator(sel).nth(i).click({timeout:1200,force:true});await p.waitForTimeout(250);
const t=await p.evaluate(()=>[...document.querySelectorAll('.pt-modal,[role=dialog],.modal,.pt-card,.ath-modal')].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none').map(e=>e.innerText||'').join('\n'));
if(t.trim())opened++;const mm=t.match(RE);if(mm){bad++;console.log('JPG NAME',w,pg,sel,i,mm[0])}
await p.keyboard.press('Escape');await p.waitForTimeout(100);}catch(e){}}}
if(errs.length){errc++;console.log('PAGEERR',w,pg,errs[0])}
}catch(e){console.log('LOADFAIL',pg,e.message.slice(0,60))}
await p.close()}}
console.log('pages',PAGES.length,'modals opened',opened,'jpg hits',bad,'overflow',over,'pageerr',errc);await b.close()})();
