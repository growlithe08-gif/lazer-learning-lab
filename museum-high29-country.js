/* High 29 — Country Research Logs journey controls. Additive: never replaces the
   chapter text, author-controlled photographs, or passport stamps. */
(()=>{'use strict';if((document.documentElement.dataset.labPage||'')!=='research-log.html')return;
 const el=(t,c,text)=>{const x=document.createElement(t);if(c)x.className=c;if(text!==undefined)x.textContent=text;return x;};
 function boot(){const body=document.getElementById('fn-body'),wrap=document.querySelector('.fn-wrap');if(!body||!wrap)return;
  let route,steps=[],index=0;
  const headings=()=>[...body.querySelectorAll(':scope > section.fn-sec[id]')];
  function setup(){steps=headings();if(!steps.length||route)return;
   route=el('nav','museum29-country-route');route.setAttribute('aria-label','Country chapter journey');
   const brand=el('div','museum29-route-brand');brand.append(el('span','','FIELD DOSSIER'),el('strong','','Follow the chapters'));
   const controls=el('div','museum29-route-controls');const previous=el('a','museum29-route-button','← Previous');const next=el('a','museum29-route-button','Next →');
   const select=el('select','museum29-route-select');select.setAttribute('aria-label','Choose country chapter');
   steps.forEach((sec,i)=>{const option=el('option','',`${String(i+1).padStart(2,'0')} · ${sec.querySelector('h2')?.textContent.trim()||'Chapter'}`);option.value=sec.id;select.append(option)});
   const progress=el('span','museum29-route-progress');progress.setAttribute('aria-live','polite');
   const read=i=>{index=Math.max(0,Math.min(i,steps.length-1));const selected=steps[index];select.value=selected.id;
    progress.textContent=`${index+1} / ${steps.length}`;previous.href='#'+steps[Math.max(0,index-1)].id;next.href='#'+steps[Math.min(index+1,steps.length-1)].id;
    previous.classList.toggle('is-disabled',index===0);next.classList.toggle('is-disabled',index===steps.length-1);
    if(index===0)previous.setAttribute('aria-disabled','true');else previous.removeAttribute('aria-disabled');
    if(index===steps.length-1)next.setAttribute('aria-disabled','true');else next.removeAttribute('aria-disabled');
   };
   function navigate(target){const i=steps.findIndex(sec=>sec.id===target);if(i<0)return;read(i);location.hash=target;steps[i].scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});}
   select.addEventListener('change',()=>navigate(select.value));
   previous.addEventListener('click',e=>{if(index===0){e.preventDefault();return;}e.preventDefault();navigate(steps[index-1].id)});
   next.addEventListener('click',e=>{if(index===steps.length-1){e.preventDefault();return;}e.preventDefault();navigate(steps[index+1].id)});
   controls.append(previous,select,next,progress);route.append(brand,controls);wrap.prepend(route);
   const initial=steps.findIndex(sec=>location.hash==='#'+sec.id);read(initial>=0?initial:0);
   if('IntersectionObserver' in window){
    const obs=new IntersectionObserver(es=>{const visible=es.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];if(visible){const i=steps.indexOf(visible.target);if(i>=0)read(i);}}, {rootMargin:'-15% 0px -67% 0px',threshold:0});
    steps.forEach(s=>obs.observe(s));
   }
   addEventListener('hashchange',()=>{const i=steps.findIndex(s=>'#'+s.id===location.hash);if(i>=0)read(i)});
  }
  setup();if(route)return;
  const observer=new MutationObserver(()=>{setup();if(route)observer.disconnect()});observer.observe(body,{childList:true,subtree:false});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
