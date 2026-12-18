/* LAZER LEARNING LAB / HIGH 35. Progressive, curator-managed photographic frames.
 * Does not alter img.src, rewrite URLs, upload files, or replace archive content.
 * Adds accessible labels to missing frames, including dynamically rendered exhibits.
 */
(()=>{'use strict';
  const SELECTOR='.archive-person-photo,.mich-world-image,.mich-portrait,.fn-curator-image,.museum29-country-photo';
  function update(frame){
    if(!(frame instanceof HTMLElement))return;
    const missing=frame.classList.contains('empty')||frame.classList.contains('missing')||
      (frame.classList.contains('mich-portrait')&&!!frame.querySelector('.mich-ph:not([hidden])'));
    if(missing){
      frame.dataset.museum35Photo='missing';
      if(frame.classList.contains('archive-person-photo')){
        frame.setAttribute('role','img');frame.setAttribute('aria-label','Curated portrait not yet available');
      }else if(frame.classList.contains('mich-world-image')){
        frame.setAttribute('role','img');frame.setAttribute('aria-label','Restaurant photograph not yet available');
      }else if(frame.classList.contains('mich-portrait')){
        frame.setAttribute('role','img');frame.setAttribute('aria-label','Chef portrait not yet available');
      }
    }else{
      frame.dataset.museum35Photo='available-or-loading';
      if(frame.hasAttribute('role')&&frame.getAttribute('aria-label')?.includes('not yet available')){
        frame.removeAttribute('role');frame.removeAttribute('aria-label');
      }
    }
  }
  function scan(root){
    if(!root||root.nodeType!==1)return;
    if(root.matches(SELECTOR))update(root);
    root.querySelectorAll?.(SELECTOR).forEach(update);
  }
  function boot(){
    scan(document.body);
    let scheduled=false;const changed=new Set();
    function flush(){scheduled=false;for(const el of changed)if(el.isConnected)scan(el);changed.clear();}
    const obs=new MutationObserver(records=>{
      for(const record of records){
        if(record.type==='attributes'){
          const el=record.target;
          if(el instanceof HTMLElement){const host=el.matches(SELECTOR)?el:el.closest(SELECTOR);if(host)changed.add(host);}
        }else{
          const root=record.target;
          if(root instanceof HTMLElement){const host=root.matches(SELECTOR)?root:root.closest(SELECTOR);if(host)changed.add(host);}
          for(const n of record.addedNodes)if(n.nodeType===1)changed.add(n);
        }
      }
      if(changed.size&&!scheduled){scheduled=true;requestAnimationFrame(flush);}
    });
    obs.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
    // Existing inline handlers may set the missing state during an image error.
    document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement){
      const host=e.target.closest(SELECTOR);if(host)queueMicrotask(()=>update(host));
    }},true);
    document.addEventListener('load',e=>{if(e.target instanceof HTMLImageElement){
      const host=e.target.closest(SELECTOR);if(host)queueMicrotask(()=>update(host));
    }},true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
