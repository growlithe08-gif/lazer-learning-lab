/* Original immersive timeline chamber, progressively enhanced from the existing historical database. */
(()=>{
 'use strict';
 const lobby=document.querySelector('.institute-history + .institute-lobby');
 const oldSlider=document.getElementById('timeline-year');
 const events=Array.isArray(window.LLL_TIMELINE)?window.LLL_TIMELINE:[];
 if(!lobby||!oldSlider||!events.length)return;
 const eras=[
  {id:'ancient',label:'Ancient World',start:-Infinity,end:0},
  {id:'early',label:'Early Centuries',start:0,end:1000},
  {id:'medieval',label:'Middle Ages',start:1000,end:1500},
  {id:'ideas',label:'New Horizons',start:1500,end:1800},
  {id:'modern',label:'Modern World',start:1800,end:Infinity}
 ];
 const display=y=>y<0?`${Math.abs(y)} BCE`:`${y} CE`;
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const chamber=document.createElement('section');
 chamber.className='chronicle-chamber';chamber.id='chronicle-chamber';
 chamber.setAttribute('aria-labelledby','chronicle-title');
 chamber.innerHTML=`<div class="chronicle-topline"><span class="eyebrow">THE GRAND CHRONICLE · INTERACTIVE OBSERVATORY</span><h3 id="chronicle-title">Walk between centuries</h3><p>Choose a doorway through history. Each destination is a documented milestone, not a complete reconstruction of its era.</p></div>
 <div class="chronicle-hall"><div class="chronicle-hall-glow" aria-hidden="true"></div><div class="chronicle-era-doors" role="group" aria-label="Explore historical eras"></div><div class="chronicle-year-seal" aria-live="polite"><span class="chronicle-year-small">TRAVELLING TO</span><strong id="chronicle-seal-year"></strong><span id="chronicle-seal-place"></span></div></div>
 <div class="chronicle-console"><div class="chronicle-console-head"><span>CHRONICLE CONTROL</span><span id="chronicle-counter"></span></div><div class="chronicle-event-rail" role="group" aria-label="Choose a historical milestone"></div><div class="chronicle-current" aria-live="polite"><span id="chronicle-era-name"></span><h4 id="chronicle-event-title"></h4><p id="chronicle-event-description"></p><div class="chronicle-current-actions"><button type="button" class="chronicle-prev">← Previous</button><button type="button" class="chronicle-next">Next milestone →</button><button type="button" class="chronicle-open-timeline">Read full timeline entry</button><a href="#time-portals" class="chronicle-encounters">Enter historic encounters ↗</a></div></div></div>
 <p class="chronicle-caution">Interpretive architectural artwork. Historical dates, people and locations come from the existing Time Machine collection. The room does not depict a literal time-travel device.</p>`;
 const clock=lobby.querySelector('.institute-timeface');if(clock)clock.hidden=true;
 const header=lobby.querySelector('.institute-lobby-header');header?.insertAdjacentElement('afterend',chamber);
 const doors=chamber.querySelector('.chronicle-era-doors');
 const rail=chamber.querySelector('.chronicle-event-rail');
 doors.innerHTML=eras.map(e=>`<button type="button" data-era="${e.id}" aria-pressed="false"><span aria-hidden="true">◈</span><strong>${escape(e.label)}</strong><small>${events.filter(v=>v[0]>=e.start&&v[0]<e.end).length} milestones</small></button>`).join('');
 rail.innerHTML=events.map(([y,title],i)=>`<button type="button" data-chronicle="${i}" aria-pressed="false" title="${escape(title)}"><span>${escape(display(y))}</span><small>${escape(title)}</small></button>`).join('');
 const yEl=chamber.querySelector('#chronicle-seal-year'),placeEl=chamber.querySelector('#chronicle-seal-place');
 const titleEl=chamber.querySelector('#chronicle-event-title'),descEl=chamber.querySelector('#chronicle-event-description');
 const eraName=chamber.querySelector('#chronicle-era-name'),counter=chamber.querySelector('#chronicle-counter');
 let current=-1;
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function select(i,source='chamber'){
  i=Math.max(0,Math.min(events.length-1,Number(i)||0));current=i;
  const [year,title,description,place]=events[i];
  const era=eras.find(e=>year>=e.start&&year<e.end)||eras[eras.length-1];
  chamber.dataset.era=era.id;
  yEl.textContent=display(year);placeEl.textContent=place;titleEl.textContent=title;descEl.textContent=description;
  eraName.textContent=era.label+' · '+display(year);counter.textContent=`Milestone ${i+1} of ${events.length}`;
  doors.querySelectorAll('[data-era]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.era===era.id)));
  rail.querySelectorAll('[data-chronicle]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.chronicle)===i)));
  if(source==='chamber'){
   oldSlider.value=String(i);oldSlider.dispatchEvent(new Event('input',{bubbles:true}));
  }
  const active=rail.querySelector(`[data-chronicle="${i}"]`);
  if(source!=='slider')active?.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced()?'instant':'smooth'});
 }
 doors.addEventListener('click',e=>{const b=e.target.closest('[data-era]');if(!b)return;const era=eras.find(x=>x.id===b.dataset.era);const i=events.findIndex(x=>x[0]>=era.start&&x[0]<era.end);if(i>=0)select(i)});
 rail.addEventListener('click',e=>{const b=e.target.closest('[data-chronicle]');if(b)select(+b.dataset.chronicle)});
 chamber.querySelector('.chronicle-prev').addEventListener('click',()=>select(current-1));
 chamber.querySelector('.chronicle-next').addEventListener('click',()=>select(current+1));
 chamber.querySelector('.chronicle-open-timeline').addEventListener('click',()=>{
  document.getElementById('timeline-detail')?.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
 });
 oldSlider.addEventListener('input',()=>select(+oldSlider.value,'slider'));
 let initial=Number(oldSlider.value)||0;
 const query=new URLSearchParams(location.search).get('year');
 if(query!==null&&/^\-?\d{1,5}$/.test(query)){
  const year=Number(query);initial=events.reduce((best,e,i)=>Math.abs(e[0]-year)<Math.abs(events[best][0]-year)?i:best,0);
 }
 select(initial);
 window.LLL_CHRONICLE={milestones:events.length,eras:eras.map(e=>e.id),selectIndex:select};
})();
