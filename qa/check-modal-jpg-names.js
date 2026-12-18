// T8ci: open modals/profile cards on public pages and assert that no raw .jpg filename is visible.
const {chromium}=require('playwright');
const PAGES=process.argv.slice(2).length?process.argv.slice(2):['olympics.html','fifa-world-cup.html','f1.html','nba.html','michelin.html','research-log.html?c=dz','research-log.html?c=jp','makers.html','musicals.html','awards.html','tennis.html','premier-league.html','fossils.html','anatomy.html','motogp.html','figures.html'];
const SEL=['[data-ath]','[data-player-name]','[data-club]','[data-chef]','[data-fig]','.pt-open','.ml-card','.mc-card','button[data-id]','.fossil-card','[data-team]'];
const RE=/[\w\-]+\.(jpe?g)\b/i;
(async()=>{const b=await chromium.launch();let bad=0,opened=0;
for(const w of [1280,375]){for(const pg of PAGES){const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/,r=>r.abort());
try{await p.goto('http://127.0.0.1:8798/'+pg,{timeout:20000});await p.waitForTimeout(1500);
for(const sel of SEL){const n=await p.locator(sel).count();for(let i=0;i<Math.min(n,4);i++){try{await p.locator(sel).nth(i).scrollIntoViewIfNeeded({timeout:1500});await p.locator(sel).nth(i).click({timeout:1500,force:true});await p.waitForTimeout(350);
const t=await p.evaluate(()=>{const m=[...document.querySelectorAll('.pt-modal,[role=dialog],.modal,.pt-card')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed');return m.map(e=>e.innerText||'').join('\n')});
if(t.trim())opened++;const mm=t.match(RE);if(mm){bad++;console.log('JPG NAME',w,pg,sel,i,mm[0])}
await p.keyboard.press('Escape');await p.waitForTimeout(150);}catch(e){}}}
if(errs.length)console.log('PAGEERR',w,pg,errs[0]);
}catch(e){console.log('LOADFAIL',pg,e.message.slice(0,60))}
await p.close()}}
console.log('modals opened',opened,'filename hits',bad);await b.close()})();
