/* pit-stop-challenge.html: script of this page only. It stands in a file so that the Content-Security-Policy can forbid inline scripts. */
(function(){'use strict';
const $=id=>document.getElementById(id),KEY='lll_pit_best';
let best={r:null,p:null};try{best=Object.assign(best,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(best))}catch(e){}paint()}
function paint(){$('b1').textContent=best.r?(best.r/1000).toFixed(3)+' s':'—';$('b2').textContent=best.p?(best.p/1000).toFixed(2)+' s':'—';
 let t='—';if(best.p){t=best.p<3500?'Pro crew 🏆':best.p<5000?'Great stop':best.p<7000?'Good stop':'Keep practising'}$('rt').textContent=t}
paint();
/* --- lights out --- */
const lamps=[...document.querySelectorAll('.lamp')];let st='idle',timers=[],goAt=0;
function clr(){timers.forEach(clearTimeout);timers=[]}
function reset(){lamps.forEach(l=>l.classList.remove('on'));st='idle';$('go').textContent='Start sequence'}
function start(){clr();reset();st='seq';$('r1').textContent='';$('s1').textContent='Get ready…';$('go').textContent='Wait for it…';
 lamps.forEach((l,i)=>timers.push(setTimeout(()=>l.classList.add('on'),(i+1)*800)));
 timers.push(setTimeout(()=>{st='hold';timers.push(setTimeout(()=>{lamps.forEach(l=>l.classList.remove('on'));st='go';goAt=performance.now();$('go').textContent='GO!';},600+Math.random()*2200))},5*800))}
function press(){
 if(st==='idle'||st==='done'){start();return}
 if(st==='seq'||st==='hold'){clr();reset();st='done';$('r1').textContent='JUMP START';$('s1').textContent='You went before the lights went out. A drive-through penalty in a real race. Try again.';$('go').textContent='Try again';return}
 if(st==='go'){const ms=performance.now()-goAt;st='done';$('r1').textContent=(ms/1000).toFixed(3)+' s';$('s1').textContent=ms<250?'Lightning start!':ms<350?'Strong reaction.':'Decent. Aim for under 0.3 s.';$('go').textContent='Go again';if(!best.r||ms<best.r){best.r=ms;save()}}}
$('go').addEventListener('click',press);
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.target.closest('button')&&!e.target.closest('input')){e.preventDefault();press()}});
/* --- pit stop --- */
const car=$('car'),wh=[...document.querySelectorAll('.wheel')];let ps='idle',idx=0,t0=0,raf=0;
const S=['Jack up','Wheels off','Fit new wheels','Jack down'];$('steps').innerHTML=S.map((s,i)=>`<span data-s="${i}">${i+1}. ${s}</span>`).join(' → ');
function mark(n){document.querySelectorAll('#steps span').forEach((x,i)=>x.innerHTML=(i===n?'<b>'+(i+1)+'. '+S[i]+'</b>':(i+1)+'. '+S[i]))}
function tickT(){$('r2').textContent=((performance.now()-t0)/1000).toFixed(2)+' s';raf=requestAnimationFrame(tickT)}
function setHot(i){wh.forEach((w,k)=>w.classList.toggle('hot',k===i))}
const order=[0,2,1,3];
function reset2(){cancelAnimationFrame(raf);ps='idle';idx=0;car.classList.remove('up');wh.forEach(w=>{w.className='wheel old'});setHot(-1);$('jup').disabled=true;$('jdn').disabled=true;$('jup').classList.remove('hot');$('jdn').classList.remove('hot');mark(-1)}
reset2();
$('pstart').onclick=()=>{reset2();ps='jack';t0=performance.now();tickT();$('jup').disabled=false;$('jup').classList.add('hot');mark(0);$('s2').textContent='Jack the car up!'};
$('jup').onclick=()=>{if(ps!=='jack')return;car.classList.add('up');$('jup').disabled=true;$('jup').classList.remove('hot');ps='off';idx=0;setHot(order[0]);mark(1);$('s2').textContent='Take the wheels off: press the glowing wheel, then the next.'};
wh.forEach(w=>w.addEventListener('click',()=>{const i=+w.dataset.w;
 if(ps==='off'&&i===order[idx]){w.className='wheel loose';idx++;if(idx<4)setHot(order[idx]);else{ps='on';idx=0;setHot(order[0]);mark(2);$('s2').textContent='Fit the new wheels, same order.'}}
 else if(ps==='on'&&i===order[idx]){w.className='wheel new';idx++;if(idx<4)setHot(order[idx]);else{ps='drop';setHot(-1);$('jdn').disabled=false;$('jdn').classList.add('hot');mark(3);$('s2').textContent='All four on. Drop the car!'}}
 else if(ps==='off'||ps==='on'){$('s2').textContent='Wrong wheel. Follow the glow.';t0-=400}}));
$('jdn').onclick=()=>{if(ps!=='drop')return;cancelAnimationFrame(raf);const ms=performance.now()-t0;car.classList.remove('up');ps='idle';$('jdn').disabled=true;$('jdn').classList.remove('hot');$('r2').textContent=(ms/1000).toFixed(2)+' s';mark(-1);
 $('s2').textContent=ms<3500?'Pro-level work!':ms<5000?'Great stop. Shave a little more.':ms<7000?'Good. Smooth hands win time.':'Slow stop. Try again, follow the glow.';if(!best.p||ms<best.p){best.p=ms;save()}else paint()};
})();
