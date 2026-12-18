/* High 15: publisher-managed athlete/team photographs. Never present asset paths or upload prompts to visitors. */
(()=>{'use strict';
 const selector='.sport-image-placeholder,.ath-portrait-placeholder,.mega-photo-fallback small,.fn-fig-empty';
 function curate(root){
  if(!root||root.nodeType!==1)return;
  const nodes=[...(root.matches?.(selector)?[root]:[]),...(root.querySelectorAll?.(selector)||[])];
  nodes.forEach(el=>{
   if(el.dataset.curatedVisitorLabel==='1')return;
   if(el.classList.contains('fn-fig-empty'))return;  // leave image-source metadata in the publisher record.
   el.dataset.curatedVisitorLabel='1';
   const isPortrait=el.classList.contains('ath-portrait-placeholder');
   el.textContent=isPortrait?'Portrait pending curator publication':'Image pending curator publication';
   el.setAttribute('aria-label',isPortrait?'Curated portrait not yet available':'Curated image not yet available');
  });
 }
 function init(){curate(document.body);new MutationObserver(ms=>{
   for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)curate(n);
 }).observe(document.body,{childList:true,subtree:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
