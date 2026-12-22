/* World Museum of Antiquities, Sculptures & Masterworks: each painting is in exactly one hall, with an accurately labelled frame. */
(()=>{
 'use strict';
 const section=document.getElementById('museum-promenade');if(!section)return;
 const rooms=window.LLL_GALLERY_COLLECTION?.halls||[],works=window.LLL_ARCHIVES?.gallery||[];
 if(!rooms.length||!works.length)return;
 const select=document.getElementById('museum-hall-select'),frames=document.getElementById('museum-frame-row');
 const title=document.getElementById('museum-current-name'),note=document.getElementById('museum-current-note');
 const count=document.getElementById('museum-hall-progress'),idx=document.getElementById('museum-hall-index'),stage=document.getElementById('museum-hall-stage');
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const imageService=window.LLL_GALLERY_IMAGES;
 let current=0;
 function show(i,direction=0){
  current=(i+rooms.length)%rooms.length;const room=rooms[current];
  select.innerHTML=rooms.map((r,n)=>`<button type="button" data-hall="${n}" aria-pressed="${current===n}"><small>HALL ${String(n+1).padStart(2,'0')}</small>${escape(r.label)}</button>`).join('');
  idx.textContent=`HALL ${current+1} OF ${rooms.length}`;title.textContent=room.label;note.textContent=room.note;
  imageService?.prefetch(room.ids);
  frames.innerHTML=room.ids.map(id=>{
   const a=works[id],image=window.LLL_GALLERY_IMAGES?.metadata.get(id);if(!a)return '';
   return `<button type="button" class="museum-artwork" data-artwork="${id}" aria-label="Examine ${escape(a[0])}, by ${escape(a[1])}"><span class="museum-artwork-display"><span class="museum-painting" style="--picture-ratio:${Number(image?.ratio)||1}"><img class="museum-artwork-img" alt="" loading="lazy" hidden><span class="museum-repro-status" aria-hidden="true">${image?.publicDomain?'Seeking the authentic artwork…':'Image rights not verified'}</span></span></span><strong>${escape(a[0])}</strong><span class="museum-artist">${escape(a[1])} · ${escape(a[2])}</span></button>`;
  }).join('');
  for(const id of room.ids){const img=frames.querySelector(`[data-artwork="${id}"] img`);if(img)imageService?.attach(img,id,{alt:`${works[id][0]} by ${works[id][1]}`});}
  count.textContent=`${room.ids.length} unique works · Hall ${current+1} of ${rooms.length}`;
  stage.dataset.direction=String(direction);
 }
 select.addEventListener('click',e=>{const b=e.target.closest('[data-hall]');if(b)show(+b.dataset.hall,+b.dataset.hall>current?1:-1);});
 document.getElementById('museum-prev-hall')?.addEventListener('click',()=>show(current-1,-1));
 document.getElementById('museum-next-hall')?.addEventListener('click',()=>show(current+1,1));
 frames.addEventListener('click',e=>{const b=e.target.closest('[data-artwork]');if(!b)return;const index=Number(b.dataset.artwork);
  const search=document.getElementById('archive-search');let card=document.querySelector(`#archive-grid [data-item="${index}"]`);
  if(!card&&search){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));card=document.querySelector(`#archive-grid [data-item="${index}"]`);}
  if(card)card.click();else window.LLL_PLACARDS?.open('gallery',index);
 });
 const detail=document.getElementById('archive-detail'),study=document.getElementById('museum-study');
 if(detail&&study){study.appendChild(detail);const intro=document.getElementById('museum-study-intro');new MutationObserver(()=>{if(intro)intro.hidden=!detail.hidden;}).observe(detail,{attributes:true,attributeFilter:['hidden']});}
 const grid=document.getElementById('archive-grid');
 grid?.addEventListener('click',event=>{if(event.target.closest('[data-item]')&&!document.querySelector('.institute-lobby')?.classList.contains('is-open'))document.querySelector('.institute-enter')?.click();},true);
 if(detail&&!detail.hidden&&!document.querySelector('.institute-lobby')?.classList.contains('is-open'))document.querySelector('.institute-enter')?.click();
 // Also show accurate artwork previews in the catalogue, before opening a placard.
 if(grid&&imageService){
  const painted=new WeakSet();let observer;
  if('IntersectionObserver' in window)observer=new IntersectionObserver(records=>{for(const r of records){if(!r.isIntersecting)continue;observer.unobserve(r.target);imageService.attach(r.target,Number(r.target.closest('[data-item]')?.dataset.item),{alt:works[Number(r.target.closest('[data-item]')?.dataset.item)]?.[0]});}},{rootMargin:'250px'});
  function decorate(){
   for(const card of grid.querySelectorAll('[data-item]')){
    if(painted.has(card))continue;painted.add(card);
    const i=Number(card.dataset.item);if(!works[i])continue;
    const frame=document.createElement('span');frame.className='gallery-card-image';
    const img=document.createElement('img');img.className='gallery-card-art';img.alt='';img.loading='lazy';img.hidden=true;
    frame.appendChild(img);const label=document.createElement('span');label.className='gallery-card-photo-note';label.textContent='';label.setAttribute('aria-hidden','true');frame.appendChild(label);
    card.querySelector('.archive-symbol')?.replaceWith(frame);
    const go=card.querySelector('.archive-open');if(go){go.textContent='Explore this exhibit in the hall ↗';go.setAttribute('data-hall-go',String(i));go.title='Walk the explorer to this exhibit in the roamable Exhibition Wing';}
    if(observer)observer.observe(img);else imageService.attach(img,i,{alt:works[i][0]});
   }
  }
  let scheduled=false;new MutationObserver(()=>{if(!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;decorate();});}}).observe(grid,{childList:true});
  decorate();
 }
 grid?.addEventListener('click',event=>{const go=event.target.closest('[data-hall-go]');if(!go||!window.LLL_HALL?.goto)return;event.stopImmediatePropagation();event.preventDefault();window.LLL_HALL.goto(+go.dataset.hallGo);},true);
 show(0);
})();
