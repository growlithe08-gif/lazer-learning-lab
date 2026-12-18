/* Shared accessible curator placard for all 138 library books and 18 gallery works.
   Existing reading companions, original catalogue records, shelf and gallery walk remain available. */
(()=>{
 'use strict';
 const modal=document.getElementById('curator-placard');
 const output=document.getElementById('curator-placard-content');
 if(!modal||!output)return;
 const data=window.LLL_PLACARD_CONTENT||{};
 const archive=window.LLL_ARCHIVES||{};
 const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 let active=null,initiator=null,lastKey='',lastIndex=-1,photoCache=new Map(),requestCounter=0;
 const isSafeURL=url=>typeof url==='string'&&/^https:\/\//.test(url);
 const fallback=(key,index)=>key==='library'?`images/curator-covers/book-${String(index).padStart(3,'0')}.svg`:`images/curator-gallery/art-${String(index).padStart(2,'0')}.svg`;
 const field=(title,text)=>`<section class="placard-field"><h3>${title}</h3><p>${escapeHtml(text||'Curatorial context is being researched.')}</p></section>`;
 function photoFor(key,index,record,token){
   if(key!=='gallery')return;
   const image=output.querySelector('.placard-artwork-image');if(!image)return;
   // The same exact title-to-photo mapping is used by hall frames and this placard.
   // In particular, a licence-restricted work never receives a random lookalike.
   const caption=output.querySelector('.placard-image-caption');
   window.LLL_GALLERY_IMAGES?.attach(image,index,{alt:window.LLL_ARCHIVES?.gallery?.[index]?.[0],caption});
 }
 function detailEntry(key,index){
  const items=archive[key]||[],a=items[index];if(!a)return;
  const record=(data[key]||[])[index]||{};
  const [title,creator,year,genre,summary,url,note,person,country]=a;
  return {items,a,record,title,creator,year,genre,summary,url,note,person,country};
 }
 let placardY=0,clickY=null;
 ['pointerdown','mousedown','click'].forEach(t=>document.addEventListener(t,e=>{if(e.target.closest&&e.target.closest('.archive-card,[data-placard-open],.gallery-card')){if(t!=='click'||clickY===null)clickY=window.pageYOffset;}},true));
 function open(key,index,doNotRememberFocus=false){
   if(!['library','gallery'].includes(key))return false;
   const item=detailEntry(key,index);if(!item)return false;
   if(!doNotRememberFocus&&!modal.open)initiator=document.activeElement;
   active={key,index};lastKey=key;lastIndex=index;requestCounter++;
   const token=requestCounter,isBook=key==='library';
   const {items,record,title,creator,year,genre,summary,url,note,country}=item;
   const context=record.context||(/Select the linked catalogue entry|introductory educational snapshot/i.test(String(note))?
     `The ${genre.toLowerCase()} was published in ${year}. Explore its source listing for edition history and further scholarship.`:note);
   const image=key==='gallery'?'images/curator-gallery/artwork-awaiting-image.svg':(record.image||fallback(key,index));
   const imageAlt=isBook?`Library-designed display cover for ${title} by ${creator}`:`Illustrative curatorial preview for ${title} by ${creator}; not necessarily the original artwork`;
   const link=isSafeURL(url)?`<a class="placard-source" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${isBook?'Find the original book edition':'View the artwork / collection record'} <span aria-hidden="true">↗</span></a>`:'';
   output.innerHTML=`<div class="placard-toolbar"><span class="placard-serial">${isBook?'THE GREAT LIBRARY · VOLUME':'THE FINE ARTS WING · EXHIBIT'} ${String(index+1).padStart(3,'0')} / ${items.length}</span><button class="placard-close" type="button" data-placard-close aria-label="Close curator placard">× <span>Close</span></button></div><div class="placard-layout"><div class="placard-visual"><div class="placard-artwork-frame ${isBook?'placard-book-frame':'placard-gallery-frame'}"><img class="placard-artwork-image" src="${escapeHtml(image)}" alt="${escapeHtml(imageAlt)}" loading="eager"/></div><p class="placard-image-caption">${isBook?'Original Library display cover · not a historical edition':'Reproduction loading · original collection record available'}</p></div><div class="placard-notes"><span class="placard-type">${escapeHtml(genre)}</span><h2 id="curator-placard-title">${escapeHtml(title)}</h2><dl class="placard-facts"><div><dt>${isBook?'Written by':'Created by'}</dt><dd>${escapeHtml(creator)}</dd></div><div><dt>${isBook?'Published':'Created'}</dt><dd>${escapeHtml(year)}</dd></div>${country?`<div><dt>Origin</dt><dd>${escapeHtml(country)}</dd></div>`:''}</dl>${field(isBook?'Why was it written?':'Why was it created?',record.why)}${field(isBook?'The story in brief':'What are we looking at?',summary)}${field('Curatorial context',context)}<div class="placard-actions">${link}<button class="placard-research" type="button" data-placard-research>${isBook?'Open the reading companion':'Open the detailed exhibit record'} →</button>${isBook?'':'<button class="placard-research placard-hall" type="button" data-placard-hall>Walk to this exhibit in the hall →</button>'}</div></div></div><div class="placard-foot"><button type="button" data-placard-step="-1" aria-label="Previous ${isBook?'book':'artwork'}">← Previous</button><span>${index+1} of ${items.length}</span><button type="button" data-placard-step="1" aria-label="Next ${isBook?'book':'artwork'}">Next →</button></div>`;
   if(!modal.open){placardY=clickY!==null?clickY:window.pageYOffset;clickY=null;modal.showModal();const keep=()=>window.scrollTo({top:placardY,left:0,behavior:'instant'});keep();requestAnimationFrame(keep);}
   modal.scrollTop=0;
   output.querySelector('[data-placard-close]')?.focus({preventScroll:true});
   photoFor(key,index,record,token);
   return true;
 }
 function close(){if(modal.open)modal.close();}
 modal.addEventListener('close',()=>{const y=placardY,back=()=>window.scrollTo({top:y,left:0,behavior:'instant'});back();requestAnimationFrame(back);setTimeout(back,120);active=null;requestCounter++;if(initiator?.isConnected)initiator.focus({preventScroll:true});initiator=null;});
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
 output.addEventListener('click',event=>{
  if(event.target.closest('[data-placard-hall]')&&active){const idx=active.index;close();setTimeout(()=>window.LLL_HALL&&window.LLL_HALL.goto&&window.LLL_HALL.goto(idx),80);return;}
  if(event.target.closest('[data-placard-close]')){close();return;}
  if(event.target.closest('[data-placard-research]')){
   const detail=document.getElementById('archive-detail');close();
   if(detail){detail.hidden=false;detail.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});detail.querySelector('.archive-close')?.focus({preventScroll:true});}
   return;
  }
  const step=event.target.closest('[data-placard-step]');
  if(step&&active){const {key,index}=active,length=(archive[key]||[]).length;const next=(index+Number(step.dataset.placardStep)+length)%length;
    // Update the original reading companion/archive selection as well as this placard.
    const search=document.getElementById('archive-search');
    if(search && !document.querySelector(`#archive-grid [data-item="${next}"]`)){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));}
    const gridCard=document.querySelector(`#archive-grid [data-item="${next}"]`);
    if(gridCard){gridCard.click();}else open(key,next,true);
  }
 });
 // A native modal provides Escape behaviour, focus containment and screen-reader announcement.
 window.LLL_PLACARDS={open,close};
})();
