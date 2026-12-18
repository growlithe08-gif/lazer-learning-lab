/* When src JPG fails to load: show placeholder with exact filename.
   When JPG exists and loads: image stays visible; no placeholder (filled).
   Photo Checker reports the same missing/found status for curators. */
/* Curator-managed JPGs. No visitor uploads; existing images load as soon as files exist. */
(()=>{'use strict';
 const glyph='<svg aria-hidden="true" viewBox="0 0 48 48"><rect x="4" y="9" width="40" height="30" rx="4"/><circle cx="17" cy="20" r="4"/><path d="M7 35l13-12 8 7 7-10 10 15"/></svg>';
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const ignore=/^(https?:|data:|blob:)/i;
 function fail(img){if(img.dataset.megaHandled==='1')return;img.dataset.megaHandled='1';
  const path=img.dataset.curatorFile||img.getAttribute('src')||'';if(!path||ignore.test(path)||/flagcdn|favicon|logo/i.test(path))return;
  if(img.classList.contains('ath-thumb')){const t=document.createElement('span');t.className='ath-thumb ath-thumb-ph';t.setAttribute('aria-hidden','true');t.title='Photograph in preparation';t.textContent=img.dataset.initials||'?';img.hidden=true;img.insertAdjacentElement('afterend',t);return}
  const fig=img.closest('figure');const old=img.nextElementSibling;
  if(old&&old.classList.contains('mega-photo-fallback'))return;
  const box=document.createElement('span');box.className='mega-photo-fallback';box.setAttribute('role','img');box.setAttribute('aria-label',img.alt||'Image pending curator publication');
  const title=(img.alt||'Exhibit photograph').replace(/^Full-length photograph (of )?/i,'Portrait: ');
  box.innerHTML=glyph+'<span>'+esc(title)+'</span><small>Image awaiting curator publication</small>';
  img.hidden=true;img.insertAdjacentElement('afterend',box);
  if(fig)fig.classList.add('mega-image-pending');
 }
 function bind(img){if(img.dataset.megaPhotoBound)return;img.dataset.megaPhotoBound='1';
  if(img.hasAttribute('onerror')){const prior=img.getAttribute('onerror');if(prior&&/this\.remove\(\)|this\.hidden|this\.style\.display/.test(prior))img.removeAttribute('onerror')}
  img.addEventListener('error',()=>fail(img));if(img.complete&&img.naturalWidth===0)fail(img);
  img.addEventListener('load',()=>{img.hidden=false;img.dataset.megaHandled='0';const f=img.nextElementSibling;if(f?.classList.contains('mega-photo-fallback'))f.remove()});
 }
 function scan(root=document){root.querySelectorAll('img').forEach(bind);
  root.querySelectorAll('figure.fn-slot.empty').forEach(fig=>{
   const path=fig.querySelector('.fn-fig-empty code')?.textContent?.trim();
   if(!path||fig.querySelector('img,.mega-photo-fallback'))return;
   const img=document.createElement('img');img.src=path;img.alt=fig.querySelector('figcaption')?.textContent?.trim()||'Exhibit photograph';img.loading='lazy';img.dataset.curatorFile=path;
   fig.insertBefore(img,fig.firstChild);bind(img);
  });
 }
 function start(){scan();new MutationObserver(ms=>{for(const m of ms){for(const n of m.addedNodes){if(n.nodeType!==1)continue;if(n.matches?.('img'))bind(n);if(n.querySelectorAll)scan(n)}}}).observe(document.body,{childList:true,subtree:true})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
