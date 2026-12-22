/* Shared wing identity and the visitor-facing Awards release notice. */
(()=>{'use strict';
function init(){
 const file=document.documentElement.dataset.labPage||decodeURIComponent(location.pathname.split('/').pop()||'index.html');
 const registry=window.LLL_MUSEUM_ROOMS;
 const room=registry?.rooms?.find(r=>r.file===file);
 const selected=file==='wing-experiences.html'?Number(new URLSearchParams(location.search).get('wing')):null;
 const n=selected>=1&&selected<=21?selected:room?.wing;
 const wing=registry?.wings?.find(w=>Number(w.number)===n);
 if(n>0&&wing){
  const num=String(n).padStart(2,'0');document.body.dataset.museumWing=String(n);
  for(const hero of document.querySelectorAll('.hero,[data-museum-mark]'))hero.dataset.museumMark=num;
  if(!document.querySelector('.lll-wing-label')){
   const badge=document.createElement('a');badge.className='lll-wing-label';badge.href='wing-experiences.html?wing='+n;badge.setAttribute('aria-label','Wing '+num+' · '+wing.name);
   const b=document.createElement('b');b.textContent=num;const text=document.createElement('span');text.textContent='WING · '+wing.name;badge.append(b,text);
   const target=document.querySelector('.hero .wrap,.hero,.page-hero,main');if(target)target.prepend(badge);
  }
 }
 const content='The Awards collection has been finalised for this release. It is an extensive collection, not an exhaustive list: the history of awards spans a vast amount of data, and some categories, years and recipients may not be included. Existing source notes and coverage information remain available.';
 let dialog,opener;
 function show(){
  opener=document.activeElement;
  if(!dialog){dialog=document.createElement('dialog');dialog.className='lll-awards-dialog';dialog.setAttribute('aria-labelledby','lll-awards-notice-title');
   const title=document.createElement('h2');title.id='lll-awards-notice-title';title.textContent='Awards collection finalised';const p=document.createElement('p');p.textContent=content;
   const close=document.createElement('button');close.type='button';close.textContent='Explore the collection';close.addEventListener('click',()=>dialog.close());
   const link=document.createElement('a');link.href='awards-research-overview.html';link.textContent='View collection coverage';link.style.display='block';link.style.margin='1rem 0';dialog.append(title,p,link,close);document.body.append(dialog);
   dialog.addEventListener('close',()=>{try{sessionStorage.setItem('lll-awards-release-2026-11-12','seen')}catch{}opener?.focus?.()});
  }if(!dialog.open)dialog.showModal();
 }
 if(file==='updates.html'||file==='awards.html'){
  const card=document.createElement('section');card.className='lll-release-card';card.setAttribute('aria-label','Awards release update');
  const tag=document.createElement('small');tag.textContent='12 NOVEMBER 2026 · COLLECTION UPDATE';const h=document.createElement('h2');h.textContent='Awards collection finalised';const p=document.createElement('p');p.textContent=content;
  const button=document.createElement('button');button.type='button';button.textContent='About this collection';button.addEventListener('click',show);card.append(tag,h,p,button);
  const main=document.querySelector('main');const hero=main?.querySelector('.hero');if(hero)hero.after(card);else main?.prepend(card);
  let seen=false;try{seen=sessionStorage.getItem('lll-awards-release-2026-11-12')==='seen'}catch{}
  /* T13: the notice is the inline card above; the dialog opens only from its button, never on load. */
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
