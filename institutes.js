/* Distinct institute rooms using the existing archive database, not duplicate editorial data. */
(()=>{'use strict';
 // Distinctive, additive encounters inside the existing archive buildings.
 // Each Time Machine scene script and stylesheet is included once in time-machine.html.
 // The former automatic injection duplicated Newton's Orchard and Chronicle Portals.
 const foyer=document.querySelector('.institute-foyer'), room=document.querySelector('.institute-lobby'), space=document.querySelector('#institute-exhibit');
 if(!foyer||!room)return;
 // The Time Machine has a chronology chamber instead of gallery-style exhibit cards.
 // Its physical entrance must still be operable even without #institute-exhibit.
 if(!space){
  const enter=foyer.querySelector('.institute-enter'),exit=room.querySelector('.institute-exit'),head=room.querySelector('h2');
  const move=el=>el?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  function setInside(open){foyer.classList.toggle('is-entered',open);room.classList.toggle('is-open',open);enter?.setAttribute('aria-expanded',String(open));room.setAttribute('aria-hidden',String(!open));if(open){head?.focus({preventScroll:true});move(room);}else{move(foyer);enter?.focus({preventScroll:true});}}
  enter?.addEventListener('click',()=>setInside(true));exit?.addEventListener('click',()=>setInside(false));
  room.setAttribute('aria-hidden','true');
  if(location.hash==='#inside')setInside(true);
  return;
 }
 const htmlEscape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const page=document.querySelector('[data-archive]');const key=page?.dataset.archive;
 const archive=(window.LLL_ARCHIVES||{})[key]||[];
 const enter=foyer.querySelector('.institute-enter'),exit=room.querySelector('.institute-exit'),heading=room.querySelector('h2');
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function moveTo(el){el?.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});}
 function setInside(open){foyer.classList.toggle('is-entered',open);room.classList.toggle('is-open',open);enter?.setAttribute('aria-expanded',String(open));room.setAttribute('aria-hidden',String(!open));if(open){heading?.focus({preventScroll:true});moveTo(room)}else{moveTo(foyer);enter?.focus({preventScroll:true})}}
 enter?.addEventListener('click',()=>setInside(true));exit?.addEventListener('click',()=>setInside(false));
 const mode=key||(/time-machine/.test(location.pathname)?'time-machine':'generic');
 const categories={gallery:'Artwork',innovation:'Discovery',screen:'Screening',lostworlds:'Ecosystem',cosmicatlas:'Planet',architecture:'Landmark'};
 const planetNames=['Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune'];
 let picks=archive.map((a,i)=>({a,i}));
 if(mode==='cosmicatlas')picks=picks.filter(x=>planetNames.some(n=>x.a[0].toLowerCase()===n.toLowerCase()));
 function openArchive(i){const target=document.querySelector(`#archive-grid [data-item="${i}"]`);if(target){target.click();moveTo(document.getElementById('archive-detail'))}else{const grid=document.getElementById('archive-grid');moveTo(grid)}}
 function displayPick(x){const a=x.a,link=a[5];space.querySelectorAll('.institute-choice').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pick===x.i)));
   const title=htmlEscape(a[0]),author=htmlEscape(a[1]),date=htmlEscape(a[2]),summary=htmlEscape(a[4]),context=htmlEscape(a[6]||'');
   const address=typeof link==='string'&&/^https:\/\//.test(link)?`<a href="${htmlEscape(link)}" target="_blank" rel="noopener noreferrer">Explore source ↗</a>`:'';
   space.querySelector('.institute-feature').innerHTML=`<p class="institute-meta">${htmlEscape(categories[mode]||'Exhibit')} · ${date} · ${author}</p><h3>${title}</h3><p>${summary}</p><p>${context}</p><button class="institute-action" type="button" data-open="${x.i}">Explore the full Field Note →</button> ${address}`;
 }
 if(picks.length){const noun=categories[mode]?.toLowerCase()||'featured exhibit',label=mode==='cosmicatlas'?'Explore the planets':`Choose ${/^[aeiou]/.test(noun)?'an':'a'} ${noun}`;
  const perRoom=6,roomCount=Math.ceil(picks.length/perRoom),visitedKey=`lll_institute_visited_${mode}`;
  let visited=[];try{const stored=JSON.parse(localStorage.getItem(visitedKey)||'[]');if(Array.isArray(stored))visited=stored.filter(Number.isInteger)}catch(_e){}
  const params=new URLSearchParams(location.search),linked=Number(params.get('exhibit')),linkedPos=params.has('exhibit')&&Number.isInteger(linked)?picks.findIndex(x=>x.i===linked):-1;
  let current=linkedPos>=0?linkedPos:0;
  space.innerHTML=`<p class="eyebrow">${htmlEscape(label)} · ${picks.length} exhibits</p><div class="institute-finder"><label for="institute-find">Find an exhibit anywhere in this building</label><input id="institute-find" type="search" autocomplete="off" placeholder="Search title, era, curator or subject…" aria-controls="institute-find-results"><div id="institute-find-results" class="institute-find-results" role="status" aria-live="polite" hidden></div></div><div class="institute-room-tabs" role="group" aria-label="Exhibition rooms"></div><div class="institute-choices" role="group" aria-label="Select an exhibition"></div><div class="institute-feature" aria-live="polite"></div><div class="institute-journey"><button type="button" data-step="-1">← Previous exhibit</button><span class="institute-progress" role="status"></span><button type="button" data-step="1">Next exhibit →</button></div><p class="institute-footnote">Your visited exhibits are remembered on this device. All field notes remain in the complete archive below.</p>`;
  const choices=space.querySelector('.institute-choices'),roomTabs=space.querySelector('.institute-room-tabs');
  const finder=space.querySelector('#institute-find'),results=space.querySelector('#institute-find-results');
  finder.addEventListener('input',()=>{
   const q=finder.value.trim().toLocaleLowerCase();
   if(!q){results.hidden=true;results.replaceChildren();return}
   const matches=picks.map((x,pos)=>({...x,pos})).filter(x=>[x.a[0],x.a[1],x.a[2],x.a[4],x.a[6]].some(t=>String(t||'').toLocaleLowerCase().includes(q)));
   results.hidden=false;
   results.innerHTML=`<p>${matches.length} ${matches.length===1?'exhibit':'exhibits'} found across ${roomCount} rooms</p>${matches.slice(0,12).map(x=>`<button type="button" data-jump="${x.pos}">${htmlEscape(x.a[0])}<small>Room ${Math.floor(x.pos/perRoom)+1} · ${htmlEscape(x.a[2])}</small></button>`).join('')}${matches.length>12?`<p>Showing the first 12 matches. Refine your search for more.</p>`:''}`;
  });
  function show(index,focus=false){
   current=(index+picks.length)%picks.length;const x=picks[current],activeRoom=Math.floor(current/perRoom);
   if(!visited.includes(x.i)){visited.push(x.i);try{localStorage.setItem(visitedKey,JSON.stringify(visited))}catch(_e){}}
   roomTabs.innerHTML=Array.from({length:roomCount},(_,n)=>`<button type="button" data-room="${n}" aria-pressed="${n===activeRoom}" class="institute-room-tab${n===activeRoom?' active':''}">Room ${n+1}<small>${n*perRoom+1}–${Math.min((n+1)*perRoom,picks.length)}</small></button>`).join('');
   choices.innerHTML=picks.slice(activeRoom*perRoom,(activeRoom+1)*perRoom).map(y=>`<button class="institute-choice" type="button" data-pick="${y.i}" aria-pressed="${y.i===x.i}">${mode==='cosmicatlas'?'<span class="institute-planet" aria-hidden="true">✦</span>':''}${htmlEscape(y.a[0])}${visited.includes(y.i)?'<span class="institute-visited" aria-label="Visited"> ✓</span>':''}</button>`).join('');
   displayPick(x);
   const deep=new URL(location.href);deep.searchParams.set('exhibit',x.i);deep.hash='inside';
   const link=document.createElement('a');link.className='institute-permalink';link.href=deep.pathname+deep.search+deep.hash;link.textContent='Link to this exhibit ↗';
   space.querySelector('.institute-feature').append(link);
   space.querySelector('.institute-progress').textContent=`Exhibit ${current+1} of ${picks.length} · ${visited.filter(i=>picks.some(y=>y.i===i)).length} visited`;
   if(focus)choices.querySelector(`[data-pick="${x.i}"]`)?.focus({preventScroll:true});
  }
  roomTabs.addEventListener('click',event=>{const b=event.target.closest('[data-room]');if(b)show(+b.dataset.room*perRoom)});
  choices.addEventListener('click',event=>{const b=event.target.closest('[data-pick]');if(b)show(picks.findIndex(y=>y.i===+b.dataset.pick))});
  choices.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight'].includes(event.key)||!event.target.closest('.institute-choice'))return;event.preventDefault();show(current+(event.key==='ArrowRight'?1:-1),true)});
  space.addEventListener('click',event=>{const b=event.target.closest('[data-open]'),step=event.target.closest('[data-step]'),jump=event.target.closest('[data-jump]');if(b)openArchive(+b.dataset.open);if(step)show(current+ +step.dataset.step);if(jump){show(+jump.dataset.jump);finder.value='';results.hidden=true;results.replaceChildren();moveTo(space.querySelector('.institute-feature'))}});
  show(current);
  if(mode==='cosmicatlas'){const p=document.createElement('p');p.className='institute-scale-note';p.innerHTML='Planets are shown as illustrative exhibit selections, not to scale. <a href="map.html?mode=astral#astral" class="institute-action">Enter the existing Astral View ↗</a>';space.append(p)}
  if(mode==='lostworlds'){const p=document.createElement('p');p.className='institute-scale-note';p.innerHTML='These exhibits study prehistoric <strong>ecosystems</strong>. For individual creatures and discoveries, open <a href="fossils.html">Fossil Files ↗</a>.';space.append(p)}
  const bridge=document.createElement('p');bridge.className='institute-scale-note';bridge.innerHTML='Follow themes between buildings at the <a href="connections.html">Connections Institute ↗</a>.';space.append(bridge);
  if(linkedPos>=0)setInside(true);
 }else if(mode==='time-machine'){
  space.innerHTML='<h3>Select a moment in history</h3><p>The Time Machine’s historical controls are below the observatory. Choose a recorded milestone to explore its context.</p><button class="institute-action" type="button" id="institute-to-timeline">Go to the timeline →</button>';
  space.querySelector('button').addEventListener('click',()=>moveTo(document.getElementById('timeline-year')||document.querySelector('#timeline-detail')));
 }else{space.innerHTML='<p>Explore the complete collection in the archive below.</p>'}
 room.setAttribute('aria-hidden',String(!room.classList.contains('is-open')));
 if(location.hash==='#inside'&&!room.classList.contains('is-open')){setInside(true)}
})();
