// T8cn runtime half of check-no-public-slots.py: load every public page, open modals/cards, and fail if visitors can see
// "Slot:", "Photo context", "Brief:" or any *.jpg / *.jpeg filename text (innerText, title/alt/aria-label/placeholder, tooltips).
const {chromium}=require('playwright');const fs=require('fs');
const PORT=process.argv[2]||'8799';const ONLY=process.argv.slice(3);
const SKIP=/^(photo-checker|404)\.html$/;
const pages=(ONLY.length?ONLY:fs.readdirSync('.').filter(f=>f.endsWith('.html')&&!SKIP.test(f)));
const SEL=['[data-ath]','[data-player-name]','[data-club]','[data-chef]','[data-fig]','.pt-open','.ml-card','.mc-card','button[data-id]','.fossil-card','[data-team]','.mya-card','[data-myth]','.z5-card','.fd-fossil','.cast-open','[data-cast]'];
const RE=/(\bSlot\s*:|Photo\s*context|\bBrief\s*:|Photo\s*brief|[\w\-\/]+\.jpe?g\b)/i;
const grab=()=>{const out=[];const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
 out.push(document.body.innerText||'');
 document.querySelectorAll('[title],[alt],[aria-label],[placeholder]').forEach(e=>{if(e.tagName==='SCRIPT')return;['title','alt','aria-label','placeholder'].forEach(a=>{const v=e.getAttribute(a);if(v)out.push(v)})});
 return out.join('\n')};
(async()=>{const b=await chromium.launch();let bad=0,n=0,opened=0;const seen=new Set();
for(const pg of pages){const p=await b.newPage({viewport:{width:1280,height:800}});await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/,r=>r.abort());
 try{await p.goto('http://127.0.0.1:'+PORT+'/'+pg,{timeout:25000});await p.waitForTimeout(900);n++;
  const chk=async(tag)=>{const t=await p.evaluate(grab);const m=t.match(RE);if(m){const k=pg+m[0];if(!seen.has(k)){seen.add(k);bad++;const i=t.indexOf(m[0]);console.log('LEAK',pg,tag,JSON.stringify(t.slice(Math.max(0,i-50),i+70)))}}};
  await chk('page');
  for(const sel of SEL){const c=await p.locator(sel).count();for(let i=0;i<Math.min(c,3);i++){try{const L=p.locator(sel).nth(i);await L.scrollIntoViewIfNeeded({timeout:1200});await L.click({timeout:1200,force:true});await p.waitForTimeout(300);opened++;await chk(sel+'#'+i);await p.keyboard.press('Escape');await p.waitForTimeout(100)}catch(e){}}}
 }catch(e){console.log('LOADFAIL',pg,e.message.slice(0,60))}
 await p.close()}
console.log('pages',n,'modals opened',opened,'leaks',bad);await b.close();process.exit(bad?1:0)})();
