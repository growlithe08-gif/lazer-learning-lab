/* Newton's Orchard companion: constant-g educational model, not a historical reenactment.
   Gravitational values rounded from the NASA/NASE published planetary comparison tables.
   https://nssdc.gsfc.nasa.gov/planetary/factsheet/planet_table_ratio.html
   https://www.naseprogram.org/wp-content/uploads/sites/10/2025/11/t9-planets-and-exoplanets-eng-2025.pdf
*/
(() => {
  'use strict';
  const orchard=document.getElementById('newton-orchard');
  if(!orchard || document.getElementById('newton-gravity-lab'))return;
  const worlds=[
    {id:'earth',name:'Earth',g:9.81,icon:'🌍',note:'Our reference world'},
    {id:'moon',name:'Moon',g:1.62,icon:'🌙',note:'About one-sixth Earth gravity'},
    {id:'mars',name:'Mars',g:3.71,icon:'🔴',note:'Less than half of Earth gravity'},
    {id:'mercury',name:'Mercury',g:3.70,icon:'☿',note:'Very close to Mars gravity'},
    {id:'venus',name:'Venus',g:8.87,icon:'🟡',note:'Slightly less than Earth gravity'}
  ];
  let world=worlds[0], height=2, timer=0, running=false;
  const lab=document.createElement('section');lab.id='newton-gravity-lab';lab.className='gravity-lab wrap';
  lab.setAttribute('aria-labelledby','gravity-lab-title');
  lab.innerHTML=`<div class="gravity-lab-head"><span class="eyebrow">INTERACTIVE PHYSICS · FROM ORCHARD TO SOLAR SYSTEM</span><h2 id="gravity-lab-title">Gravity across the worlds.</h2><p>Newton's universal law helped connect what falls on Earth to the motions of other celestial bodies. Explore a <strong>simplified free-fall model</strong> to see how gravity changes a falling object's travel time.</p></div>
    <div class="gravity-lab-layout"><div class="gravity-controls"><fieldset class="gravity-worlds"><legend>Choose a world</legend>${worlds.map((w,i)=>`<label><input type="radio" name="gravity-world" value="${w.id}" ${!i?'checked':''}><span aria-hidden="true">${w.icon}</span> ${w.name}</label>`).join('')}</fieldset>
    <label class="gravity-height-label" for="gravity-height">Release height: <output id="gravity-height-value" for="gravity-height">2 metres</output></label><input id="gravity-height" type="range" min="1" max="10" value="2" step="1"><div class="gravity-actions"><button type="button" id="gravity-drop">Release the object</button><button type="button" id="gravity-reset">Reset the scene</button></div><p class="gravity-live" id="gravity-announcement" role="status" aria-live="polite">Choose a world and release height to compare free fall.</p></div>
    <div class="gravity-demonstration"><div class="gravity-sky" id="gravity-sky"><div class="gravity-object" id="gravity-object" aria-hidden="true"></div><div class="gravity-floor" aria-hidden="true"></div></div><div class="gravity-figures"><div><span>Gravity</span><strong id="gravity-g">9.81 m/s²</strong></div><div><span>Predicted fall</span><strong id="gravity-time">0.64 seconds</strong></div></div><p id="gravity-world-note" class="gravity-world-note">Our reference world</p></div></div>
    <div class="gravity-comparison"><h3>Compare a release from the same height</h3><div class="gravity-bars" id="gravity-bars" aria-label="Comparative predicted fall times"></div><p><strong>Model:</strong> t = √(2h ÷ g), with a stationary start, constant near-surface gravity and no air resistance. Times are predictions, not measurements; the illustration is schematic. Venus's thick atmosphere is ignored in this idealised calculation.</p><p class="gravity-sources"><a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/planet_table_ratio.html" target="_blank" rel="noopener noreferrer">NASA planetary gravity comparison ↗</a> · <a href="solar-system.html">Travel to the Solar System ↗</a> · <a href="#newton-orchard">Return to Newton's orchard ↑</a></p></div>`;
  orchard.after(lab);
  const byId=x=>lab.querySelector('#'+x);
  const sky=byId('gravity-sky'),obj=byId('gravity-object'),announcement=byId('gravity-announcement');
  const prefersReduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const fallTime=(h,g)=>Math.sqrt(2*h/g);
  function stop(){window.clearTimeout(timer);running=false;sky.classList.remove('gravity-dropping');obj.style.transition='none';obj.style.top='12px';void obj.offsetWidth;byId('gravity-drop').disabled=false;}
  function refresh(){stop();world=worlds.find(w=>lab.querySelector('input[name="gravity-world"]:checked')?.value===w.id)||worlds[0];height=Number(byId('gravity-height').value);byId('gravity-height-value').textContent=height+' metre'+(height===1?'':'s');byId('gravity-g').textContent=world.g.toFixed(2)+' m/s²';byId('gravity-time').textContent=fallTime(height,world.g).toFixed(2)+' seconds';byId('gravity-world-note').textContent=world.note;sky.dataset.world=world.id;
    const bars=worlds.map(w=>({w,t:fallTime(height,w.g)})),longest=Math.max(...bars.map(b=>b.t));byId('gravity-bars').innerHTML=bars.map(({w,t})=>`<div class="gravity-bar${w.id===world.id?' selected':''}"><span>${w.icon} ${w.name}</span><div class="gravity-bar-track"><div style="width:${(100*t/longest).toFixed(1)}%"></div></div><strong>${t.toFixed(2)}s</strong></div>`).join('');announcement.textContent=`On ${world.name}, an object dropped from ${height} metres would take about ${fallTime(height,world.g).toFixed(2)} seconds in this simplified model.`;
  }
  function drop(){if(running)return;stop();running=true;byId('gravity-drop').disabled=true;const duration=fallTime(height,world.g)*1000;announcement.textContent=`Simulating a ${height}-metre fall on ${world.name}. Predicted time: ${(duration/1000).toFixed(2)} seconds.`;if(prefersReduced?.matches){obj.style.top='calc(100% - 48px)';running=false;byId('gravity-drop').disabled=false;announcement.textContent+= ' Motion reduced.';return;}
    const travel=Math.min(Math.max(duration,250),2400);requestAnimationFrame(()=>{obj.style.transition=`top ${travel.toFixed(0)}ms cubic-bezier(.37,.04,.7,1)`;obj.style.top='calc(100% - 48px)';});timer=window.setTimeout(()=>{running=false;byId('gravity-drop').disabled=false;announcement.textContent=`Landed. ${world.name}: ${(duration/1000).toFixed(2)} simulated seconds for a ${height}-metre drop (no air resistance).`;},travel+40);
  }
  lab.querySelectorAll('input[name="gravity-world"]').forEach(input=>input.addEventListener('change',refresh));byId('gravity-height').addEventListener('input',refresh);byId('gravity-drop').addEventListener('click',drop);byId('gravity-reset').addEventListener('click',refresh);refresh();
})();
