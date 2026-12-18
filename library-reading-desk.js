/* Local-only reading preferences and notes; no copyrighted full text is reproduced. */
(()=>{'use strict';const detail=document.getElementById('archive-detail');if(!detail)return;
 const key='lll_library_reader_v2';let state={size:18,cream:false,notes:{},position:{}};
 try{const obj=JSON.parse(localStorage.getItem(key)||'{}');if(obj&&typeof obj==='object'){state={...state,...obj};state.notes=state.notes||{};state.position=state.position||{}}}catch(_){}
 function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch(_){}}
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let current='';function selectedBook(){return detail.querySelector('.archive-detail-head h2')?.textContent?.trim()||''}
 const observer=new MutationObserver(()=>{if(detail.hidden)return;const head=detail.querySelector('.archive-detail-head h2');if(!head)return;const book=head.textContent?.trim()||'';const page=detail.querySelector('.archive-page');if(!page)return;
   page.style.setProperty('--library-font-size',state.size+'px');
   detail.querySelector('.archive-reading')?.classList.toggle('library-cream',!!state.cream);
   if(!detail.querySelector('.library-reading-tools')){
     current=book;
     const toolbar=document.createElement('div');toolbar.className='library-reading-tools';
     toolbar.innerHTML=`<label>Text size <input id="library-text-size" type="range" min="15" max="27" value="${state.size}" aria-label="Reading text size"></label><button type="button" id="library-paper-toggle" aria-pressed="${!!state.cream}">${state.cream?'Dark paper':'Warm paper'}</button><button type="button" id="library-bookmark-page">Bookmark page</button><span class="library-reader-status" role="status"></span><p class="library-annotation-title">Your private notes on this book</p><textarea class="library-reading-note" id="library-annotation" aria-label="Personal notes" placeholder="Write a thought, question, or observation…">${esc(state.notes[book]||'')}</textarea><p class="library-figure-note">Reading companions contain original editorial summaries. The complete public-domain edition is accessible through the linked source.</p>`;
     detail.querySelector('.archive-reading')?.append(toolbar);
     toolbar.querySelector('#library-text-size').addEventListener('input',e=>{state.size=+e.target.value;detail.querySelector('.archive-page')?.style.setProperty('--library-font-size',state.size+'px');save()});
     toolbar.querySelector('#library-paper-toggle').addEventListener('click',e=>{state.cream=!state.cream;e.currentTarget.setAttribute('aria-pressed',String(state.cream));e.currentTarget.textContent=state.cream?'Dark paper':'Warm paper';detail.querySelector('.archive-reading')?.classList.toggle('library-cream',state.cream);save()});
     toolbar.querySelector('#library-bookmark-page').addEventListener('click',()=>{const label=detail.querySelector('.archive-folio')?.textContent||'';state.position[book]=label;save();toolbar.querySelector('.library-reader-status').textContent='Saved '+label});
     toolbar.querySelector('#library-annotation').addEventListener('input',e=>{state.notes[book]=e.target.value;save()});
     const previous=state.position[book];if(previous)toolbar.querySelector('.library-reader-status').textContent='Bookmark: '+previous;
   }
 });
 observer.observe(detail,{childList:true,subtree:true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!detail.hidden&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)){const btn=detail.querySelector('.archive-close');btn?.click()}});
})();
