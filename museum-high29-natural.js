/* High 29 — Natural History Explorer. Progressive enhancement of existing animal and fossil cards.
 * Sources are the original ANIMALS/FOSSILS arrays; no exhibit content is invented.
 */
(()=>{'use strict';
 const file=document.documentElement.dataset.labPage||location.pathname.split('/').pop();
 const isFossils=file==='fossils.html',isAnimals=file==='animals.html';
 if(!isFossils&&!isAnimals)return;
 const el=(t,c,txt)=>{const x=document.createElement(t);if(c)x.className=c;if(txt!==undefined)x.textContent=txt;return x;};
 const simple=(s)=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\(.*?\)/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 function boot(){
  const data=isFossils?(typeof FOSSILS!=='undefined'?FOSSILS:[]):(typeof ANIMALS!=='undefined'?ANIMALS:[]);
  const grid=document.getElementById(isFossils?'fossils-grid':'animals-grid');
  const input=document.getElementById(isFossils?'fossil-search':'animals-search');
  if(!grid||!data.length||document.querySelector('.museum29-natural'))return;
  const cardKey=item=>isFossils?'fossil-'+item.id:item.name;
  const imagePath=item=>isFossils?(item.photo||`fossil-${item.id}.jpg`):`animal-${simple(item.name)}.jpg`;
  const section=grid.closest('section.section');const wrap=section?.querySelector('.wrap');if(!wrap)return;
  const explore=el('section','museum29-natural');explore.setAttribute('aria-label',isFossils?'Fossil specimen spotlight':'Animal specimen spotlight');
  const text=el('div','museum29-natural-content');const head=el('div','museum29-natural-kicker',isFossils?'NATURAL HISTORY · DEEP TIME':'NATURAL HISTORY · LIVING WORLD');
  const count=el('p','museum29-natural-count');count.setAttribute('aria-live','polite');
  const title=el('h2','museum29-natural-title');const desc=el('p','museum29-natural-desc');
  const meta=el('p','museum29-natural-meta');
  const actions=el('div','museum29-natural-actions');
  const previous=el('button','museum29-action','← Previous');previous.type='button';
  const next=el('button','museum29-action','Next →');next.type='button';
  const locate=el('button','museum29-action museum29-primary','Find this entry ↓');locate.type='button';
  const map=isFossils?el('a','museum29-action museum29-map','See discovery on the map ↗'):null;
  [previous,next,locate,map].filter(Boolean).forEach(x=>actions.append(x));
  text.append(head,count,title,meta,desc,actions);
  const artwork=el('figure','museum29-natural-art');const image=el('img','museum29-natural-photo');image.loading='lazy';image.decoding='async';
  const blank=el('div','museum29-natural-blank');blank.setAttribute('role','img');blank.setAttribute('aria-hidden','true');
  const glyph=el('span','museum29-glyph',isFossils?'◇':'✳');glyph.setAttribute('aria-hidden','true');blank.append(glyph,el('span','museum29-blank-label',''));
  const cap=el('figcaption','museum29-natural-caption');artwork.append(image,blank,cap);
  explore.append(text,artwork);
  const bar=el('div','museum29-collection-bar');const status=el('span','museum29-collection-status');status.setAttribute('role','status');
  const layout=el('button','museum29-layout','Compact index');layout.type='button';layout.setAttribute('aria-pressed','false');
  const reset=el('button','museum29-reset','Show all');reset.type='button';
  bar.append(status,layout,reset);
  // Insertion before the existing search keeps existing event listeners and all cards intact.
  const searchRow=wrap.querySelector('.search-row');if(searchRow)searchRow.insertAdjacentElement('beforebegin',explore);else wrap.prepend(explore);
  grid.insertAdjacentElement('beforebegin',bar);
  let subset=data.slice(),cursor=0,rendered='';
  const entryName=item=>item?.name||'';
  function recordMatchesCard(item,card){
   if(isFossils)return card.id==='fossil-'+item.id;
   return card.querySelector('h3')?.textContent.trim()===item.name;
  }
  function resolveVisible(){
   const cards=[...grid.querySelectorAll('article.card')];
   subset=data.filter(d=>cards.some(c=>recordMatchesCard(d,c)));
   const previousRecord=rendered;
   if(previousRecord){const found=subset.findIndex(d=>cardKey(d)===previousRecord);cursor=found>=0?found:Math.min(cursor,subset.length-1);}
   else cursor=0;
   if(cursor<0)cursor=0;
   status.textContent=`${subset.length} of ${data.length} ${isFossils?'fossils':'animals'} on display`;
   reset.hidden=!(input?.value||'').trim()&&!isFossils;
   show();
  }
  function show(){
   if(!subset.length){rendered='';title.textContent='No matching specimens';meta.textContent='';desc.textContent='Try a different search or return to the full collection.';cap.textContent='';image.hidden=true;blank.hidden=false;count.textContent='0 RESULTS';
    previous.disabled=next.disabled=locate.disabled=true;if(map)map.hidden=true;return;
   }
   const record=subset[cursor];rendered=cardKey(record);
   count.textContent=`SPECIMEN ${String(cursor+1).padStart(2,'0')} / ${String(subset.length).padStart(2,'0')}`;
   title.textContent=entryName(record);desc.textContent=record.story||record.fact||'';
   meta.textContent=isFossils?[record.group,record.period,record.mya,record.site].filter(Boolean).join(' · '):`Species log · Specimen ${record.specimen||cursor+1}`;
   const filename=imagePath(record);cap.textContent=record.name;
   image.hidden=true;blank.hidden=false;
   // Avoid stale load/error events from a previously selected specimen.
   const current=filename;image.dataset.requested=current;image.alt=isFossils?`${record.name} fossil photograph`:`${record.name} photograph`;
   image.onload=()=>{if(image.dataset.requested===current){image.hidden=false;blank.hidden=true;}};
   image.onerror=()=>{if(image.dataset.requested===current){image.hidden=true;blank.hidden=false;}};
   image.src=current;
   previous.disabled=subset.length<2;next.disabled=subset.length<2;locate.disabled=false;
   if(map){map.hidden=false;map.href='map.html?fossil='+encodeURIComponent(record.id);}
  }
  previous.addEventListener('click',()=>{cursor=(cursor-1+subset.length)%subset.length;show()});
  next.addEventListener('click',()=>{cursor=(cursor+1)%subset.length;show()});
  locate.addEventListener('click',()=>{
   if(!subset.length)return;
   const item=subset[cursor];const card=[...grid.querySelectorAll('article.card')].find(c=>recordMatchesCard(item,c));
   if(!card)return;card.setAttribute('tabindex','-1');card.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});card.focus({preventScroll:true});
  });
  layout.addEventListener('click',()=>{const compact=grid.classList.toggle('museum29-compact');layout.setAttribute('aria-pressed',String(compact));layout.textContent=compact?'Show gallery cards':'Compact index'});
  reset.addEventListener('click',()=>{if(input){input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));}
   if(isFossils){const all=document.querySelector('#fossil-groups [data-group="All"]');if(all&&!all.classList.contains('active'))all.click();}
   resolveVisible();input?.focus();});
  input?.addEventListener('input',()=>queueMicrotask(resolveVisible));
  document.getElementById('fossil-groups')?.addEventListener('click',e=>{if(e.target.closest('button'))queueMicrotask(resolveVisible)});
  resolveVisible();
  /* the grid can render after this script runs; recount whenever its cards change so the spotlight never says "0 results" over a full grid */
  new MutationObserver(()=>queueMicrotask(resolveVisible)).observe(grid,{childList:true});
  setTimeout(resolveVisible,400);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
