/* Time dial: dynamic year-driven clock, same existing range slider and archive handlers. */
(()=>{'use strict';
const slider=document.querySelector('#timeline-year'),face=document.querySelector('.institute-timeface'),detail=document.querySelector('#timeline-detail');if(!slider||!face||!detail)return;
face.innerHTML='<div class="tm-clock-shell"><span class="tm-tick t0"></span><span class="tm-tick t1"></span><span class="tm-tick t2"></span><span class="tm-tick t3"></span><span class="tm-hand tm-hour"></span><span class="tm-hand tm-minute"></span><span class="tm-hub"></span></div><span class="tm-dial-caption">HISTORY CLOCK</span>';
const hour=face.querySelector('.tm-hour'),minute=face.querySelector('.tm-minute');
const citations=window.LLL_TIMELINE_CITATIONS||{},events=window.LLL_TIMELINE||[];
const source=document.createElement('div');source.className='tm-source';source.setAttribute('aria-live','polite');detail.after(source);
let previous=Number(slider.value)||0,rotH=0,rotM=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function update(){const current=Math.max(0,Math.min(events.length-1,Number(slider.value)||0)),event=events[current];if(!event)return;
 const before=events[previous]||event,delta=event[0]-before[0],magnitude=Math.abs(delta),rapid=Math.min(7,1+Math.log10(magnitude+1)*1.6),time=reduced?0:Math.max(.24,1.7-Math.log10(magnitude+1)*.27);
 if(magnitude){const dir=Math.sign(delta);rotH+=dir*360*rapid/12;rotM+=dir*360*rapid;hour.style.transitionDuration=time+'s';minute.style.transitionDuration=time+'s';hour.style.transform=`rotate(${rotH}deg)`;minute.style.transform=`rotate(${rotM}deg)`;}
 previous=current;const note=citations[event[1]];source.replaceChildren();if(note){const strong=document.createElement('strong');strong.textContent=note.date+' · ';const a=document.createElement('a');a.href=note.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Historical source';source.append(strong,a);}else{source.textContent='Curated milestone · see the exhibit context above.';}
 face.dataset.lastDelta=String(Math.round(magnitude));}
slider.addEventListener('input',()=>requestAnimationFrame(update));document.querySelector('#timeline-buttons')?.addEventListener('click',()=>requestAnimationFrame(update));update();
})();
