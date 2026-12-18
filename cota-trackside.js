/* Ground-level COTA experience. It deliberately does not invent video or telemetry. */
(() => {
 'use strict';
 const before=document.querySelector('.cota-card');if(!before)return;
 const zones=[
  {id:'grid',name:'The start/finish straight',turns:'Grid · start/finish',cue:'A view toward the uphill braking zone',fact:'A Grand Prix lap starts with an uphill approach to Turn 1. The real circuit rises sharply; this illustrated road is not a surveyed track profile.',bend:'straight'},
  {id:'one',name:'The climb into Turn 1',turns:'Turn 1',cue:'The broad left-hander arrives over a crest',fact:'Formula 1 describes the climb from the circuit’s low point toward Turn 1 as approximately 30.9 metres. The apex is difficult to see from the approach.',bend:'left'},
  {id:'esses',name:'The rhythm of the Esses',turns:'Turns 3–6',cue:'A succession of left-right direction changes',fact:'The rapid changes of direction through the early Esses demand rhythm. This first-person illustration represents the driving challenge, not a measured racing line.',bend:'weave'},
  {id:'straight',name:'The back straight',turns:'Exit of Turn 11',cue:'A long sightline following a tight corner',fact:'Turn 11 leads onto a long back straight. The track opens out after the slow hairpin; overtaking opportunities depend on the race and regulations.',bend:'straight'},
  {id:'twelve',name:'Braking for Turn 12',turns:'Turn 12',cue:'A heavy braking zone at the end of the straight',fact:'The approach to Turn 12 is one of the notable overtaking locations. There is no real vehicle speed, braking distance or recorded car movement in this experience.',bend:'right'},
  {id:'sweep',name:'The long sweeping sequence',turns:'Turns 16–18',cue:'An extended, multi-apex right-hander',fact:'Formula 1’s circuit guide highlights the flowing right-hand sequence before the final corners. This is an educational camera interpretation.',bend:'right'}
 ];
 const bends={
  straight:{road:'M490 189 L510 189 L940 520 L60 520 Z',left:'M490 189 L60 520',right:'M510 189 L940 520',line:'M500 189 L500 520'},
  left:{road:'M508 189 Q467 245 335 310 Q229 413 -40 520 L850 520 Q720 409 638 309 Q540 238 530 189 Z',left:'M508 189 Q467 245 335 310 Q229 413 -40 520',right:'M530 189 Q540 238 638 309 Q720 409 850 520',line:'M519 190 Q504 240 493 310 Q445 415 415 520'},
  right:{road:'M470 189 Q458 238 362 309 Q280 409 150 520 L1040 520 Q771 413 665 310 Q533 245 492 189 Z',left:'M470 189 Q458 238 362 309 Q280 409 150 520',right:'M492 189 Q533 245 665 310 Q771 413 1040 520',line:'M481 190 Q496 240 507 310 Q555 415 585 520'},
  weave:{road:'M490 189 Q550 240 390 308 Q280 375 245 520 L965 520 Q720 390 700 308 Q630 238 510 189 Z',left:'M490 189 Q550 240 390 308 Q280 375 245 520',right:'M510 189 Q630 238 700 308 Q720 390 965 520',line:'M500 190 Q602 250 545 310 Q500 390 605 520'}
 };
 const section=document.createElement('section');section.className='trackside-tour';section.id='on-the-track';
 section.innerHTML=`<div class="trackside-header"><span class="eyebrow">THE MOTORSPORT PADDOCK · TRACK-LEVEL ENCOUNTER</span><h2>Feel the track beneath you.</h2><p>Take a driver-height educational journey around six characteristic parts of the Circuit of The Americas. Use the viewpoints or begin an illustrated lap; no real driving or lap telemetry is being simulated.</p></div><div class="trackside-interior"><div class="trackside-stage" role="img" aria-label="Illustrative first-person road perspective" tabindex="0"><svg class="trackside-landscape" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="cotaSky" x2="0" y2="1"><stop stop-color="#10253d"/><stop offset=".59" stop-color="#668fba"/><stop offset="1" stop-color="#c5a488"/></linearGradient><linearGradient id="cotaTarmac" x2="0" y2="1"><stop stop-color="#494d59"/><stop offset="1" stop-color="#181e2a"/></linearGradient></defs><rect width="1000" height="520" fill="url(#cotaSky)"/><circle cx="770" cy="107" r="64" fill="#f5d6a6" opacity=".55"/><path d="M0 209 Q190 169 319 201 Q520 141 700 195 Q860 170 1000 204 L1000 520 L0 520 Z" fill="#718f82"/><path d="M0 260 Q180 235 350 263 Q540 230 710 245 Q855 225 1000 257 L1000 520 L0 520 Z" fill="#8c866b"/><g opacity=".8"><path d="M145 230 L164 128 L184 128 L203 230 M155 148 L196 148 M169 120 L169 82" fill="none" stroke="#c6d5d3" stroke-width="9"/><path d="M160 133 L176 153 L191 133" fill="none" stroke="#b64a55" stroke-width="7"/></g><path id="trackside-road-shape" fill="url(#cotaTarmac)"/><path id="trackside-road-left" stroke="#f1f3ee" stroke-width="9" fill="none"/><path id="trackside-road-right" stroke="#f1f3ee" stroke-width="9" fill="none"/><path id="trackside-road-line" stroke="#f9e7b8" stroke-width="5" stroke-dasharray="26 26" fill="none"/><path d="M0 237 L180 212 M820 212 L1000 239" stroke="#dde0d4" stroke-width="8" fill="none"/><path d="M0 245 L180 220 M820 220 L1000 247" stroke="#b04245" stroke-width="6" fill="none"/></svg><div class="trackside-hud"><small>ON TRACK · ILLUSTRATIVE VIEWPOINT</small><strong id="trackside-hud-zone">GRID · START/FINISH</strong><span id="trackside-hud-index">01 / 06</span></div><div class="trackside-cockpit" aria-hidden="true"><span class="trackside-wheel">LLL</span></div><div class="trackside-overlay">Not a real onboard camera · No actual speed, steering or racing line</div></div><div class="trackside-console"><span class="eyebrow">DRIVER-HEIGHT FIELD NOTE</span><h3 id="trackside-zone-title"></h3><p class="trackside-cue" id="trackside-cue"></p><div class="trackside-focus" aria-live="polite" id="trackside-zone-fact"></div><div class="trackside-zone-nav" role="group" aria-label="Choose part of the circuit">${zones.map((z,i)=>`<button type="button" data-trackside-zone="${i}" aria-pressed="${i===0}"><small>${String(i+1).padStart(2,'0')} · ${z.turns}</small>${z.name}</button>`).join('')}</div><div class="trackside-controls"><button type="button" id="trackside-back">← Previous</button><button type="button" id="trackside-auto">▶ Travel the illustrative lap</button><button type="button" id="trackside-next">Next →</button></div><p class="trackside-source">Official reference: <a href="https://www.formula1.com/en/latest/article/circuit-guide-everything-you-need-to-know-about-the-circuit-of-the-americas.3OjhBbugiQRmN4FnlpBtBc" target="_blank" rel="noopener noreferrer">Formula 1 · Circuit of the Americas guide ↗</a> · <a href="map.html?circuit=americas#world-map">Find COTA on the World Map →</a></p></div></div>`;
 before.before(section);
 // The World Map and F1 circuit directory use the canonical `austin` circuit ID.
 section.querySelector('.trackside-source a[href^="map.html?"]').href='map.html?circuit=austin#world-map';
 const scene=section.querySelector('.trackside-stage'),road=scene.querySelector('#trackside-road-shape'),left=scene.querySelector('#trackside-road-left'),right=scene.querySelector('#trackside-road-right'),line=scene.querySelector('#trackside-road-line');
 let selected=0,timer=null;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function stop(){if(timer!==null){clearInterval(timer);timer=null;}section.querySelector('#trackside-auto').textContent='▶ Travel the illustrative lap';scene.classList.remove('is-travelling')}
 function show(index){selected=(index+zones.length)%zones.length;const z=zones[selected],p=bends[z.bend];road.setAttribute('d',p.road);left.setAttribute('d',p.left);right.setAttribute('d',p.right);line.setAttribute('d',p.line);
  section.querySelector('#trackside-zone-title').textContent=z.name;
  section.querySelector('#trackside-cue').textContent=z.cue;
  section.querySelector('#trackside-zone-fact').textContent=z.fact;
  section.querySelector('#trackside-hud-zone').textContent=z.turns.toUpperCase();
  section.querySelector('#trackside-hud-index').textContent=String(selected+1).padStart(2,'0')+' / '+String(zones.length).padStart(2,'0');
  scene.setAttribute('aria-label',`Illustrative driver-level road approach: ${z.name}. ${z.cue}`);
  section.querySelectorAll('[data-trackside-zone]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.tracksideZone)===selected)));
 }
 section.querySelector('.trackside-zone-nav').addEventListener('click',e=>{const b=e.target.closest('[data-trackside-zone]');if(b){stop();show(Number(b.dataset.tracksideZone))}});
 section.querySelector('#trackside-back').addEventListener('click',()=>{stop();show(selected-1)});
 section.querySelector('#trackside-next').addEventListener('click',()=>{stop();show(selected+1)});
 section.querySelector('#trackside-auto').addEventListener('click',()=>{
  if(timer!==null){stop();return}
  if(reduced()){show(selected+1);return}
  scene.classList.add('is-travelling');section.querySelector('#trackside-auto').textContent='Ⅱ Pause journey';
  timer=setInterval(()=>{if(document.hidden){stop();return}show(selected+1)},3800);
 });
 scene.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();stop();show(selected+(e.key==='ArrowRight'?1:-1))}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener('pagehide',stop,{once:true});
 show(0);window.LLL_COTA_TRACKSIDE={zoneCount:zones.length,selected:()=>selected};
})();
