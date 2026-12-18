/* LAZER LEARNING LAB · HIGH 36 · Interaction and keyboard consistency.
   Progressive enhancement for the new museum rail and old Master chapter drawers.
   It does not replace exhibit handlers, submit forms, upload JPGs or change links. */
(()=>{'use strict';
 const $=(root,selector)=>root?.querySelector(selector);
 const $$=(root,selector)=>[...(root?.querySelectorAll(selector)||[])];
 const visible=element=>!!element&&!element.hidden&&!element.closest('[hidden]');
 function boot(){
   // Not every newer institute had a skip link in its HTML. A generated link
   // is only added when necessary; old Master skip links remain untouched.
   const landmark=$(document,'main,[role="main"]');
   if(landmark){
     if(!landmark.id){let candidate='museum36-main-content';let n=1;
       while(document.getElementById(candidate))candidate='museum36-main-content-'+n++;
       landmark.id=candidate;
     }
     if(!landmark.hasAttribute('tabindex'))landmark.setAttribute('tabindex','-1');
     let skip=$(document,'.site-skip-link,.skip-link,a[href="#main-content"]');
     if(!skip){
       skip=document.createElement('a');skip.className='museum36-skip-link';
       skip.href='#'+landmark.id;skip.textContent='Skip to main content';
       document.body.prepend(skip);
     }
     if(skip.getAttribute('href')?.startsWith('#')){
       skip.addEventListener('click',()=>{
         const dest=document.getElementById(decodeURIComponent(skip.getAttribute('href').slice(1)));
         if(dest){if(!dest.hasAttribute('tabindex'))dest.setAttribute('tabindex','-1');
           requestAnimationFrame(()=>dest.focus({preventScroll:true}));}
       });
     }
   }
   const rail=$ (document,'.museum27-menu');
   const chapterDrawers=$$(document,'.museum28-chapter-drawer');
   if(rail){
     const summary=$(rail,'summary'), search=$(rail,'.museum27-search');
     const list=$(rail,'.museum27-room-list'), count=$(rail,'.museum27-room-count');
     if(summary && search && list && count){
       const id='museum36-room-results';count.id=id;
       count.setAttribute('role','status');count.setAttribute('aria-live','polite');
       search.setAttribute('aria-controls',list.id||(list.id='museum36-room-list'));
       search.setAttribute('aria-describedby',id);
       search.setAttribute('autocomplete','off');
       const empty=document.createElement('p');empty.className='museum36-no-rooms';empty.textContent='No rooms match that search. Try a subject, wing or room name.';empty.hidden=true;list.insertAdjacentElement('afterend',empty);
       const links=()=>$$(list,'a[href]').filter(visible);
       function refresh(){
         const n=links().length;
         empty.hidden=n!==0;
         if(!search.value.trim()&&n){count.textContent='All '+n+' rooms';}
         else{count.textContent=n+' matching '+(n===1?'room':'rooms');}
       }
       search.addEventListener('input',refresh);
       rail.addEventListener('toggle',()=>{if(rail.open)refresh();});
       // Normal keyboard focus enters links from the search. Arrow keys give
       // optional gallery-style navigation without replacing Tab/Shift+Tab.
       search.addEventListener('keydown',event=>{
         const shown=links();if(!shown.length)return;
         if(event.key==='ArrowDown'||event.key==='Enter'&&search.value.trim()){
           event.preventDefault();shown[0].focus();
         }
       });
       list.addEventListener('keydown',event=>{
         if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
         const shown=links(),current=shown.indexOf(document.activeElement);
         if(current<0||!shown.length)return;
         event.preventDefault();
         const next=event.key==='Home'?0:event.key==='End'?shown.length-1:
           event.key==='ArrowDown'?(current+1)%shown.length:(current-1+shown.length)%shown.length;
         shown[next].focus();
       });
       // Leaving a dropdown with Tab should not leave its menu visually open
       // on top of the page. Keep clicks and native navigation unchanged.
       /* T8cn: a mouse press inside the panel briefly blurs the search box; closing then swallowed the click on a result */
       let pressing=false;rail.addEventListener('pointerdown',()=>{pressing=true;setTimeout(()=>{pressing=false},700)},true);
       rail.addEventListener('focusout',event=>queueMicrotask(()=>{
         if(pressing||(event.relatedTarget&&rail.contains(event.relatedTarget)))return;
         if(rail.open&&!rail.contains(document.activeElement))rail.open=false;
       }));
       refresh();
     }
   }
   for(const drawer of chapterDrawers){
     const summary=$(drawer,'summary'), links=$$(drawer,'.museum28-chapter-link');
     if(!summary||!links.length)continue;
     const main=drawer.closest('.legacy-page-main')||document;
     const targets=links.map(a=>{
       const hash=a.getAttribute('href')||'';
       if(!hash.startsWith('#'))return null;
       try{return document.getElementById(decodeURIComponent(hash.slice(1)));}catch{return null;}
     });
     const markActive=index=>links.forEach((a,i)=>{
       if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
     });
     // Link clicks still use their original hash URL/scroll; focus follows
     // the destination for visitors using a keyboard or screen reader.
     links.forEach((a,i)=>a.addEventListener('click',()=>{
       const target=targets[i];drawer.open=false;
       if(!target)return;
       markActive(i);
       if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');
       requestAnimationFrame(()=>target.focus({preventScroll:true}));
     }));
     drawer.addEventListener('keydown',event=>{
       if(event.key==='Escape'&&drawer.open){event.preventDefault();event.stopPropagation();drawer.open=false;summary.focus();}
     });
     document.addEventListener('pointerdown',event=>{
       if(drawer.open&&!drawer.contains(event.target))drawer.open=false;
     },{passive:true});
     // Keep only a single transient museum dropdown expanded.
     drawer.addEventListener('toggle',()=>{
       if(!drawer.open)return;
       if(rail?.open)rail.open=false;
       for(const other of chapterDrawers)if(other!==drawer&&other.open)other.open=false;
     });
     // Anchor location always wins. Intersection observation updates the
     // currently visible chapter as a reader scrolls down long exhibits.
     const initial=targets.findIndex(node=>node&&location.hash==='#'+encodeURIComponent(node.id));
     if(initial>=0)markActive(initial);
     if('IntersectionObserver' in window){
       const observer=new IntersectionObserver(entries=>{
         const onscreen=entries.filter(e=>e.isIntersecting);
         if(!onscreen.length)return;
         onscreen.sort((a,b)=>Math.abs(a.boundingClientRect.top-110)-Math.abs(b.boundingClientRect.top-110));
         const at=targets.indexOf(onscreen[0].target);if(at>=0)markActive(at);
       },{rootMargin:'-90px 0px -60% 0px',threshold:0});
       targets.filter(Boolean).forEach(node=>observer.observe(node));
     }
     // Main is deliberately left intact: all chapter data and event
     // handlers belong to the original room scripts.
     void main;
   }
   // Outside-click behavior for the museum rail is supplied by High 27.
   // Close chapter drawers on Escape even if the user has moved focus from
   // the summary to another interactive item.
   document.addEventListener('keydown',event=>{
     if(event.key!=='Escape')return;
     const opened=chapterDrawers.find(d=>d.open);
     if(opened){opened.open=false;$(opened,'summary')?.focus();}
   });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
