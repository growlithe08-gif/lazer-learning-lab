/* Four optional cinematic entrances using the site's existing curated archive records. No duplicate data. */
(()=>{'use strict';
 const page=document.querySelector('[data-archive]');
 const key=page?.dataset.archive;
 const designs={
  innovation:{title:'The Workshop of Ideas',kicker:'INNOVATION · THE LIVING WORKBENCH',intro:'Step between the instruments and open the records behind discoveries that changed how we live.',stations:[['Printing',0],['Flight',3],['Electricity',6],['X-rays',10],['The Web',2]],scene:'innovation',noun:'instrument'},
  architecture:{title:'The Architects’ Atelier',kicker:'DESIGN · A STUDIO OF LANDMARKS',intro:'Move between illuminated architectural models and reveal the people, materials and times behind them.',stations:[['The Pyramid',0],['Rome',1],['Angkor',8],['The Eiffel Tower',4],['Sydney',5]],scene:'architecture',noun:'model'},
  lostworlds:{title:'Walk Through Deep Time',kicker:'NATURAL HISTORY · FIVE LOST WORLDS',intro:'Choose an ecosystem, see an illustrative environment and follow the fossil evidence behind each reconstruction.',stations:[['Cambrian Seas',0,'cambrian'],['Coal Forests',3,'carboniferous'],['Late Jurassic',8,'jurassic'],['Cretaceous',10,'cretaceous'],['Ice Age',13,'pleistocene']],scene:'lostworlds',noun:'world'},
  screen:{title:'The Archive Picture House',kicker:'CINEMA · FIVE SCREENING ROOMS',intro:'Take a seat in the screening theatre. Each selection opens a documented film record; no copyrighted footage is played.',stations:[['The Return of the King',0],['Spirited Away',1],['Parasite',2],['The Godfather',3],['Metropolis',6]],scene:'screen',noun:'screening'}
 };
 const cfg=designs[key],lobby=page?.querySelector('.institute-lobby'),space=page?.querySelector('#institute-exhibit');
 const items=(window.LLL_ARCHIVES||{})[key]||[];
 if(!cfg||!lobby||!space||!items.length)return;
 const stations=cfg.stations.filter(x=>items[x[1]]);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const studio=document.createElement('section');studio.className='immersive-studio';studio.dataset.studio=cfg.scene;
 studio.setAttribute('aria-labelledby','studio-title');
 studio.innerHTML=`<div class="studio-intro"><span class="eyebrow">${esc(cfg.kicker)}</span><h3 id="studio-title">${esc(cfg.title)}</h3><p>${esc(cfg.intro)}</p></div><div class="studio-landscape" data-world="${esc(stations[0][2]||'default')}"><div class="studio-arch-label" aria-hidden="true">LAZER · ${esc(key.toUpperCase())} INSTITUTE</div><div class="studio-landscape-glow" aria-hidden="true"></div><div class="studio-stage-card" aria-live="polite"><span class="studio-stage-kicker">NOW EXPLORING</span><strong class="studio-stage-name"></strong><span class="studio-stage-era"></span></div><div class="studio-stations" role="group" aria-label="Choose an immersive ${esc(cfg.noun)}"></div></div><article class="studio-record" aria-live="polite"><div class="studio-record-copy"><span class="studio-record-meta"></span><h4 class="studio-record-title"></h4><p class="studio-record-description"></p><p class="studio-record-context"></p></div><div class="studio-record-actions"><button class="studio-read" type="button">Explore complete Field Note ↗</button><a class="studio-source" target="_blank" rel="noopener noreferrer">Read the Full Primary Archive →</a><button class="studio-collection" type="button">See the entire archive ↓</button></div></article><p class="studio-note">Illustrated interpretation, not an exact reconstruction, moving image or photograph. Source-linked archive records appear below.</p>`;
 lobby.querySelector('.institute-lobby-header')?.insertAdjacentElement('afterend',studio);
 const landscape=studio.querySelector('.studio-landscape');
 const buttons=studio.querySelector('.studio-stations');
 const stageName=studio.querySelector('.studio-stage-name');
 const stageEra=studio.querySelector('.studio-stage-era');
 const meta=studio.querySelector('.studio-record-meta');
 const title=studio.querySelector('.studio-record-title');
 const desc=studio.querySelector('.studio-record-description');
 const context=studio.querySelector('.studio-record-context');
 const src=studio.querySelector('.studio-source');
 const read=studio.querySelector('.studio-read');
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let current=0;
 buttons.innerHTML=stations.map((s,i)=>`<button type="button" class="studio-station" data-station="${i}" aria-pressed="false"><span class="studio-station-number">${String(i+1).padStart(2,'0')}</span><strong>${esc(s[0])}</strong></button>`).join('');
 function select(i,source='studio'){
  current=Math.min(stations.length-1,Math.max(0,Number(i)||0));
  const [label,itemIndex,world]=stations[current],entry=items[itemIndex];
  if(!entry)return;
  stageName.textContent=entry[0];stageEra.textContent=entry[2];
  meta.textContent=`${entry[3]||cfg.noun} · ${entry[2]||'Historical collection'}`;
  title.textContent=entry[0];desc.textContent=entry[4]||'';
  context.textContent=entry[6]||'';
  src.href=/^https:\/\//.test(entry[5]||'')?entry[5]:'#archive-grid';
  src.textContent=/^https:\/\//.test(entry[5]||'')?'Original source ↗':'Explore archive below ↗';
  if(world)landscape.dataset.world=world;
  landscape.dataset.selection=String(current);
  buttons.querySelectorAll('[data-station]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.station)===current)));
  const era=document.getElementById('era-select');
  if(key==='lostworlds'&&world&&era&&source==='studio'){
   era.value=world;era.dispatchEvent(new Event('change',{bubbles:true}));
  }
  read.dataset.item=String(itemIndex);
 }
 buttons.addEventListener('click',e=>{const b=e.target.closest('[data-station]');if(b)select(+b.dataset.station)});
 buttons.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key)||!e.target.closest('[data-station]'))return;e.preventDefault();select(current+(e.key==='ArrowRight'?1:-1));buttons.querySelector(`[data-station="${current}"]`)?.focus({preventScroll:true})});
 read.addEventListener('click',()=>{
  const i=Number(read.dataset.item),card=document.querySelector(`#archive-grid [data-item="${i}"]`);
  if(card){card.click();document.getElementById('archive-detail')?.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});return;}
  const search=document.getElementById('archive-search');
  if(search){search.value=items[i]?.[0]||'';search.dispatchEvent(new Event('input',{bubbles:true}));const found=document.querySelector(`#archive-grid [data-item="${i}"]`);if(found)found.click();else document.getElementById('archive-grid')?.scrollIntoView({block:'start',behavior:'instant'});}
 });
 studio.querySelector('.studio-collection').addEventListener('click',()=>document.getElementById('archive-grid')?.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'}));
 const era=document.getElementById('era-select');
 if(key==='lostworlds'&&era){era.addEventListener('change',()=>{const index=stations.findIndex(s=>s[2]===era.value);if(index>=0)select(index,'era')});const first=stations.findIndex(s=>s[2]===era.value);if(first>=0)current=first;}
 else{const incoming=new URLSearchParams(location.search).get('exhibit');if(incoming!==null){const idx=stations.findIndex(s=>s[1]===Number(incoming));if(idx>=0)current=idx;}}
 select(current,'initial');
 window.LLL_IMMERSIVE_STUDIO={archive:key,stations:stations.length,select};
})();
