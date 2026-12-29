/* T8cl: Venue Atlas + full-screen Venue Profile Card.
   Merges the map's stadium/arena directory, the atlas rows (venue-atlas-data.js) and every Formula 1 circuit. Lines without a source are left out. */
(() => {
 'use strict';
 const NYS='<a href="policy.html#editorial-standard">Not in the venue file</a>';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
 const CATS=window.LLL_ATLAS_CATS||{};
 const ALLCATS=Object.assign({},CATS,{other:'Other stadiums & arenas'});
 const D=window.LLL_VENUE_DIRECTORY;
 const byKey=new Map(),list=[];
 function put(v){const k=norm(v.name);const old=byKey.get(k);if(old){(old.alias=old.alias||[]).push(v.id);['capacity','opened','teams','surface','roof','events','coords'].forEach(f=>{if(v[f]!=null&&v[f]!==''&&(old[f]==null||old[f]===''||(f==='capacity'&&!old.capacity)))old[f]=v[f]});if(v.cat&&old.cat==='other')old.cat=v.cat;return}byKey.set(k,v);list.push(v)}
 (window.LLL_ATLAS_ROWS||[]).forEach(r=>put({id:r[0],name:r[1],cat:r[2],city:r[3],country:r[4],opened:r[5],capacity:r[6],teams:r[7],surface:r[8],roof:r[9],events:r[10],kind:'venue'}));
 if(D){[['stadiums',D.stadiums],['arenas',D.arenas]].forEach(([layer,items])=>(items||[]).forEach(v=>{const parts=String(v.where||'').split(',').map(s=>s.trim());const country=parts.length>1?parts[parts.length-1]:null;const city=parts.length>1?parts.slice(0,-1).join(', '):parts[0];
  put({id:v.id,name:v.name,cat:'other',city,country,opened:v.opened||v.founded||null,capacity:v.capacity||null,teams:(v.note||'').replace(/^Home of /,'')||null,surface:null,roof:null,events:null,coords:v.coords||null,layer,kind:'venue'})}))}
 (window.LLL_F1_CIRCUITS_ALLTIME||[]).forEach(c=>put({id:'f1-'+c[0],name:c[1],cat:'f1',city:c[2],country:c[3],opened:c[8]?'First Grand Prix '+c[8]:null,capacity:null,teams:c[10]?'On the 2026 Formula 1 calendar':'Formula 1 history',surface:'Asphalt',roof:null,events:null,coords:c[11]||null,kind:'circuit',f1:{len:c[5],turns:c[6],gps:c[7],first:c[8],last:c[9],cal:c[10]}}));
 list.forEach(v=>{if(v.id&&!v.slug)v.slug=v.id});
 const byId=new Map();list.forEach(v=>{byId.set(v.id,v);byId.set(norm(v.name),v);(v.alias||[]).forEach(a=>byId.set(a,v))});
 const mapsUrl=v=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v.coords?v.coords[0]+','+v.coords[1]:[v.name,v.city,v.country].filter(Boolean).join(', '));
 const SIM={epl:'football',laliga:'football',seriea:'football',bund:'football',ligue1:'football',wc:'football',nba:'basketball',boxing:'boxing',f1:'racing',motogp:'racing',mlb:'baseball',tennis:'tennis',cricket:'cricket'};
 const simOf=v=>SIM[v.cat]||(v.cat==='other'?(/^NFL\b/.test(v.teams||'')?'nfl':/^NHL\b/.test(v.teams||'')||/NHL home arena/.test(v.note||'')?'nhl':/^MLB\b/.test(v.teams||'')?'baseball':v.layer==='arenas'?'basketball':'football'):null);
 const fmt=n=>Number(n).toLocaleString('en-US');
 function rows(v){
  const r=[['Maximum capacity',v.capacity?fmt(v.capacity)+' (Wikipedia, read 1 Dec 2026, where stated there)':(v.kind==='circuit'?'Circuits have no fixed seating figure on the sources used: '+NYS:NYS)],
   ['City and country',esc([v.city,v.country].filter(Boolean).join(', '))||NYS],['Home team(s)',v.teams?esc(v.teams):NYS],['Year opened',v.opened?esc(v.opened):NYS],
   ['Surface',v.surface?esc(v.surface):NYS],['Roof',v.roof?esc(v.roof):(v.kind==='circuit'?'Not applicable':NYS)]];
  if(v.f1){r.push(['Lap length',v.f1.len?v.f1.len+' km':NYS],['Corners',v.f1.turns||NYS],['Grands Prix hosted',v.f1.gps??NYS],['First and last Grand Prix',v.f1.first&&v.f1.last?v.f1.first+' to '+v.f1.last:NYS])}
  r.push(['Iconic events',v.events?esc(v.events):NYS]);return r.filter(x=>x[1]&&String(x[1]).indexOf(NYS)<0&&x[1]!=='Not applicable')}
 let modal,lastFocus;
 function ensure(){if(modal)return modal;modal=document.createElement('div');modal.className='vp-modal';modal.hidden=true;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','vp-title');
  modal.innerHTML='<div class="vp-panel"><button type="button" class="vp-x" aria-label="Close venue profile">×</button><div class="vp-body"></div></div>';document.body.appendChild(modal);
  modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('.vp-x'))close();const s=e.target.closest('[data-vp-sim]');if(s&&window.LLL_STADIUM_SIM){const v=byId.get(s.dataset.vpSim);close();window.LLL_STADIUM_SIM.open(v,simOf(v))}});
  document.addEventListener('keydown',e=>{if(!modal.hidden&&e.key==='Escape')close()});return modal}
 function open(idOrName){const v=typeof idOrName==='object'?idOrName:(byId.get(idOrName)||byId.get(norm(idOrName)));if(!v)return false;const m=ensure();lastFocus=document.activeElement;
  const sim=simOf(v);
  m.querySelector('.vp-body').innerHTML='<span class="vp-eyebrow">'+esc(ALLCATS[v.cat]||'Venue')+'</span><h2 id="vp-title">'+esc(v.name)+'</h2><p class="vp-sub">'+esc([v.city,v.country].filter(Boolean).join(', '))+'</p>'+
   '<dl class="vp-facts">'+rows(v).map(r=>'<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>').join('')+'</dl>'+
   '<div class="vp-actions"><a class="btn" href="'+mapsUrl(v)+'" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>'+(sim&&window.LLL_STADIUM_SIM?'<button type="button" class="btn vp-sim" data-vp-sim="'+esc(v.id)+'">Step pitch-side ▶ ('+sim+' simulator)</button>':'<span class="vp-dim">No playable simulator for this sport yet.</span>')+'<a class="btn" href="venues-atlas.html">All venues ↗</a></div>'+
   '<p class="vp-src">Capacities: Wikipedia list pages, read 1 Dec 2026, shown only where a page gave one. Opened year, surface, roof and iconic events for rows not on those pages are general knowledge and not individually source-verified.</p>';
  m.hidden=false;document.documentElement.classList.add('vp-open');m.querySelector('.vp-x').focus();return true}
 function close(){if(!modal||modal.hidden)return;modal.hidden=true;document.documentElement.classList.remove('vp-open');if(lastFocus&&lastFocus.focus)lastFocus.focus()}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-vp]');if(!b)return;e.preventDefault();open(b.dataset.vp)});
 /* Atlas grid: category chips + search + clickable cards */
 function mountAtlas(el,opts){opts=opts||{};let cat=opts.cat||'all',q='';const scope=cat==='all'?null:(opts.scope&&opts.scope.length?opts.scope:[cat]);const pool=scope?list.filter(v=>scope.includes(v.cat)):list;const usedCats=Object.keys(ALLCATS).filter(c=>pool.some(v=>v.cat===c));const one=scope&&usedCats.length<2;
  el.innerHTML='<div class="va-bar"><label class="va-find">'+(scope?esc(({f1:'Find a Formula 1 circuit',motogp:'Find a MotoGP circuit',boxing:'Find a boxing venue',tennis:'Find a Grand Slam court',cricket:'Find a Test cricket ground',wc:'Find a World Cup or league stadium',mlb:'Find a ballpark',nba:'Find an arena'})[cat]||'Find a venue'):'Find a venue')+'<input type="search" placeholder="'+(scope?'Name, city or country':'Name, city, club or country')+'" aria-label="Find a venue"></label><div class="va-chips" role="group" aria-label="Venue category"></div><p class="va-count" aria-live="polite"></p></div><div class="va-grid"></div>';
  const chips=el.querySelector('.va-chips'),grid=el.querySelector('.va-grid'),count=el.querySelector('.va-count'),inp=el.querySelector('input');
  if(scope)cat=one?cat:'all';chips.innerHTML=one?'':['all'].concat(usedCats).map(c=>'<button type="button" class="va-chip" data-cat="'+c+'" aria-pressed="'+(c===cat)+'">'+esc(c==='all'?(scope?'All':'All venues'):ALLCATS[c])+' <small>'+(c==='all'?pool.length:pool.filter(v=>v.cat===c).length)+'</small></button>').join('');if(one)chips.hidden=true;
  function draw(){const t=norm(q);const out=pool.filter(v=>(cat==='all'||v.cat===cat)&&(!t||norm([v.name,v.city,v.country,v.teams].join(' ')).includes(t)));count.textContent=out.length+' of '+pool.length+(one?' '+(ALLCATS[cat]||'venues').replace(/ 2026 hosts$/,' venues'):' venues');
   grid.innerHTML=out.slice(0,opts.limit||400).map(v=>'<button type="button" class="va-card" data-vp="'+esc(v.id)+'"><strong>'+esc(v.name)+'</strong><span>'+esc([v.city,v.country].filter(Boolean).join(', '))+'</span><small>'+esc(ALLCATS[v.cat]||'')+(v.capacity?' · '+fmt(v.capacity)+' places':'')+'</small></button>').join('')||'<p>No venues match.</p>'}
  chips.addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b)return;cat=b.dataset.cat;chips.querySelectorAll('.va-chip').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw()});
  inp.addEventListener('input',()=>{q=inp.value;draw()});draw()}
 window.LLL_VENUE_PROFILE={open,close,mountAtlas,all:()=>list,get:id=>byId.get(id)||byId.get(norm(id)),simOf,mapsUrl};
 document.querySelectorAll('[data-venue-atlas]').forEach(el=>mountAtlas(el,{cat:el.dataset.venueAtlas||'all',scope:(el.dataset.venueScope||'').split(',').filter(Boolean),limit:+el.dataset.limit||400}));
})();
