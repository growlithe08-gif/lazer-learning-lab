/* Nine-wing live wayfinder. Uses existing real pages; no mock routes or uploads. */
(()=>{'use strict';function init(){const intro=document.querySelector('main .intro'),doors=[...document.querySelectorAll('.door-row .door')];if(!intro||doors.length!==9)return;
 const W=[
  ['Cosmos','✧','Travel from our Solar System to the Milky Way.','solar-system.html','Explore the Solar System'],
  ['Time & Civilisations','⌛','Enter the Chronicle Chamber, Ancient Worlds and architectural histories.','time-machine.html','Enter the Time Machine'],
  ['Arts & Entertainment','◈','Step into the Louvre-inspired Gallery, cinema archive and awards halls.','gallery.html','Visit the Gallery'],
  ['Discovery & Innovation','⚙','Enter the laboratory workshops and explore inventions and experiments.','innovation.html','Visit Innovation'],
  ['World & Cultures','◎','Explore 195 country Research Logs and their cultures.','countries.html','Open Country Research Logs'],
  ['Sports & Champions','★','Experience the stadium and discover athlete and team histories.','wing-experiences.html?wing=6','Enter Championship Pavilion'],
  ['People & Legacies','❋','Follow the people, ideas and legacies behind historical moments.','makers-and-moments-2026.html','Explore Makers & Moments'],
  ['Library & Connections','▤','Read in the Admont Abbey-inspired library and connect discoveries.','library.html','Enter the Great Library'],
  ['At the Table','✧','Enter a worldwide restaurant guide and meet renowned chefs.','michelin.html','Explore the Michelin Guide']
 ];
 const station=document.createElement('section');station.className='atrium-guide';station.id='beam-welcome-desk';station.setAttribute('aria-labelledby','atrium-guide-title');station.innerHTML=`<div class="atrium-guide-head"><div class="atrium-beam-avatar" aria-hidden="true"><i></i></div><div><span class="atrium-guide-kicker">BEAM · YOUR WING GUIDE</span><h2 id="atrium-guide-title">Where shall we explore?</h2><p>Choose a wing and I’ll show you an actual entrance. You can also ask me about exhibits anywhere in the Lab.</p></div></div><div class="atrium-guide-body"><div class="atrium-guide-chooser" aria-label="Choose a wing"></div><div class="atrium-guide-detail" aria-live="polite"></div></div>`;
 intro.insertAdjacentElement('afterend',station);const chooser=station.querySelector('.atrium-guide-chooser'),detail=station.querySelector('.atrium-guide-detail');let selected=0;
 W.forEach((w,i)=>{const b=document.createElement('button');b.type='button';b.dataset.wing=String(i+1);b.setAttribute('aria-pressed',String(i===0));const symbol=document.createElement('span');symbol.textContent=w[1];b.append(symbol,document.createTextNode(w[0]));b.addEventListener('click',()=>show(i));chooser.append(b)});
 function show(i){selected=i;chooser.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));const w=W[i];detail.replaceChildren();const eyebrow=document.createElement('span');eyebrow.className='atrium-guide-meta';eyebrow.textContent='Wing '+String(i+1).padStart(2,'0');const h=document.createElement('h3');h.textContent=w[0];const d=document.createElement('p');d.textContent=w[2];const links=document.createElement('div');links.className='atrium-guide-routes';for(const [label,url] of [['Open wing',doors[i].getAttribute('href')],[w[4],w[3]]]){const a=document.createElement('a');a.href=url;a.textContent=label;links.append(a)}const ask=document.createElement('button');ask.type='button';ask.textContent='Ask Beam about this wing';ask.addEventListener('click',()=>{const fab=document.querySelector('.lab-assist-fab');if(fab&&fab.getAttribute('aria-expanded')!=='true')fab.click();const query='What can I explore in the '+w[0]+' wing?';if(window.LabAssistant?.ask)window.LabAssistant.ask(query);else{const input=document.querySelector('.lab-assist-in');if(input){input.value=query;input.focus()}}});links.append(ask);detail.append(eyebrow,h,d,links)}show(0);
 doors.forEach((a,i)=>{a.addEventListener('focus',()=>{if(selected!==i)show(i)});a.addEventListener('pointerenter',()=>{if(selected!==i)show(i)})});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
