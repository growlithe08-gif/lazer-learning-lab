/* Publisher JPG slots: missing portraits show initials; correctly named JPGs replace them automatically. */
(()=>{'use strict';
 document.querySelectorAll('img[data-jpg-placeholder]').forEach(img=>{
   const host=img.closest('figure')||img.parentElement;
   const isAvatar=host.classList.contains('weekly-avatar');
   let fallback=host.querySelector('figcaption,.weekly-photo-fallback,.weekly-avatar-fallback');
   if(!fallback&&isAvatar){
     const name=img.getAttribute('alt')||'';
     const initials=name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(s=>s[0]).join('').toUpperCase()||'◈';
     fallback=document.createElement('span');fallback.className='weekly-avatar-fallback';fallback.setAttribute('aria-hidden','true');fallback.textContent=initials;host.appendChild(fallback);
   }
   const sync=()=>{const ready=img.complete&&img.naturalWidth>0;
     img.hidden=!ready;img.style.display=ready?'block':'none';
     if(fallback)fallback.hidden=ready;
   };
   img.addEventListener('load',sync);img.addEventListener('error',sync);sync();
 });
})();
