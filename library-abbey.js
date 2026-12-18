/* Nine navigable reading chambers, mapped to the existing 138-book dataset. */
(() => {
 'use strict';
 const interior=document.getElementById('library-interior');
 const doors=document.getElementById('abbey-room-doors');
 const chooser=document.getElementById('library-collection');
 if(!interior||!doors||!chooser)return;
 const rooms=window.LLL_LIBRARY_ROOM_NAMES||[];
 const categorise=window.LLL_LIBRARY_ROOM_CATEGORY;
 const books=window.LLL_ARCHIVES?.library||[];
 if(!rooms.length||typeof categorise!=='function')return;
 const totals=new Map(rooms.map(r=>[r,books.filter(a=>categorise(a)===r).length]));
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let position=0;
 const status=document.getElementById('abbey-room-status');
 const shelves=document.getElementById('library-shelves');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 doors.innerHTML=rooms.map((r,i)=>`<button type="button" data-chamber="${i}" aria-pressed="false"><strong>${esc(r)}</strong><small>${totals.get(r)} ${totals.get(r)===1?'volume':'volumes'} · Room ${String(i+1).padStart(2,'0')}</small></button>`).join('');
 function sync(){const current=chooser.value;const active=rooms.indexOf(current);if(active>=0)position=active;
  doors.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(rooms[i]===current)));
  if(status)status.textContent=current==='all'?`${books.length} volumes · all rooms`:current==='Saved'?'Your saved books':current==='Full editions'?'Complete in-site editions':`Room ${position+1} / ${rooms.length} · ${totals.get(current)} volumes`;
 }
 function visit(i){position=(i+rooms.length)%rooms.length;chooser.value=rooms[position];chooser.dispatchEvent(new Event('change',{bubbles:true}));sync();
  shelves?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
 }
 doors.addEventListener('click',e=>{const b=e.target.closest('[data-chamber]');if(b)visit(Number(b.dataset.chamber))});
 document.getElementById('abbey-prev')?.addEventListener('click',()=>visit(position-1));
 document.getElementById('abbey-next')?.addEventListener('click',()=>visit(position+1));
 chooser.addEventListener('change',sync);
 document.getElementById('library-all')?.addEventListener('click',()=>requestAnimationFrame(sync));
 // Keep the existing Field Note and its reading tools in the same physical hall.
 const detail=document.getElementById('archive-detail'),alcove=document.getElementById('library-reading-alcove');
 if(detail&&alcove){alcove.appendChild(detail);const intro=document.getElementById('abbey-reading-intro');
  new MutationObserver(()=>{if(intro)intro.hidden=!detail.hidden;}).observe(detail,{attributes:true,attributeFilter:['hidden']});
 }
 const archiveGrid=document.getElementById('archive-grid');
 archiveGrid?.addEventListener('click',event=>{if(event.target.closest('[data-item]') && interior.hidden)document.getElementById('library-enter')?.click();},true);
 if(detail && !detail.hidden && interior.hidden)document.getElementById('library-enter')?.click();
 sync();
})();
