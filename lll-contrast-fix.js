/* Lazer Learning Lab · runtime contrast guard.
 * Replaces the blanket "force light text everywhere" stylesheet rules, which made text on light cards unreadable.
 * Looks at each piece of text, finds the colour actually behind it, and only changes text whose contrast is poor
 * (WCAG-style ratio below 3.2): it picks whichever of the two house inks reads better on that background. */
(()=>{'use strict';
const LIGHT={r:243,g:247,b:244},DARK={r:20,g:35,b:46};
const parse=c=>{const m=/rgba?\(([^)]+)\)/.exec(c||'');if(!m)return null;const p=m[1].split(/[ ,\/]+/).map(Number);return{r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}};
const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
let BGC=new WeakMap();
function bgOf(el){if(BGC.has(el))return BGC.get(el);const r=bgOf0(el);BGC.set(el,r);return r}
function bgOf0(el){for(let n=el;n&&n.nodeType===1;n=n.parentElement){const cs=getComputedStyle(n);const c=parse(cs.backgroundColor);if(c&&c.a>.6)return c;
  if(cs.backgroundImage&&/gradient\(/.test(cs.backgroundImage)){const cols=[...cs.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].map(m=>parse(m[0])).filter(x=>x&&x.a>.6);if(cols.length){const k=cols.reduce((m,x)=>lum(x)<lum(m)?x:m,cols[0]);return{r:k.r,g:k.g,b:k.b,a:1}}}
  if(cs.backgroundImage&&cs.backgroundImage!=='none')return null}
 const body=parse(getComputedStyle(document.body).backgroundColor);return body&&body.a>.6?body:{r:9,g:21,b:34,a:1}}
let passes=0,timer=null;
let busy=false,again=false;
function one(el){
  if(el.dataset&&el.dataset.lllInk)return;
  if(el.closest('.abbey-entrance,.mu-screen-wrap,[data-keep-ink],.scan'))return;
  let has=false;for(const n of el.childNodes){if(n.nodeType===3&&n.textContent.trim().length>1){has=true;break}}if(!has)return;
  const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return;
  if(/text/.test(cs.webkitBackgroundClip||cs.backgroundClip||''))return;const fg=parse(cs.color);if(!fg||fg.a<.3)return;if(cs.webkitTextFillColor&&/rgba\(0, 0, 0, 0\)|transparent/.test(cs.webkitTextFillColor))return;
  const bg=bgOf(el);if(!bg)return;
  if(ratio(fg,bg)>=3.2)return;
  const pick=(lum(bg)>.42&&ratio(DARK,bg)>ratio(LIGHT,bg))?DARK:LIGHT;
  if(ratio(pick,bg)<=ratio(fg,bg))return;
  el.style.setProperty('color','rgb('+pick.r+','+pick.g+','+pick.b+')','important');el.dataset.lllInk='1'}
/* time-sliced: never holds the main thread for more than ~8 ms, so big pages stay responsive while it works */
function run(root){if(busy){again=true;return}busy=true;BGC=new WeakMap();
 const els=Array.from((root||document).querySelectorAll('main *, header *, footer *, .site-head *'));let i=0;
 (function step(){const t0=performance.now();
  while(i<els.length){try{one(els[i])}catch(e){}i++;if(performance.now()-t0>8)break}
  if(i<els.length)setTimeout(step,0);else{busy=false;if(again){again=false;schedule()}}})()}
function schedule(){if(timer)return;timer=setTimeout(()=>{timer=null;passes++;try{run()}catch(e){}},passes<40?250:2000)}
function start(){run();setTimeout(run,800);setTimeout(run,2500);
 if('MutationObserver' in window)new MutationObserver(m=>{if(m.some(x=>x.addedNodes&&x.addedNodes.length))schedule()}).observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='complete')start();else window.addEventListener('load',start);
window.LLL_CONTRAST_FIX={run};
})();

/* Brightness toggle in the site footer (remembered on this device; the darkest rooms start brightened). */
(()=>{'use strict';
const root=document.documentElement;
const darkPages=/^(milky-way|pit-stop-challenge|dictionary|classic-lab|awards|cosmic-scale-universe|awards-research-overview|innovation|field-notes|awards-ceremonies|awards-eight-histories|architecture|awards-eight-rooms|time-machine)\.html$/;
const page=(location.pathname.split('/').pop()||'index.html');
const defaultOn=darkPages.test(page);
let pref=null;try{pref=localStorage.getItem('lll-brightness')}catch(_){}
function isOn(){return pref==='on'||(pref!=='off'&&defaultOn)}
function apply(btn){root.classList.toggle('lll-bright',pref==='on');root.classList.toggle('lll-bright-off',pref==='off');
 if(btn){const on=isOn();btn.setAttribute('aria-pressed',String(on));btn.textContent=on?'☀ Brightness: boosted — tap to reset':'☀ Brighten this room'}}
function mount(){const f=document.querySelector('.lll-site-footer');if(!f||f.querySelector('.lll-bright-btn'))return;
 const b=document.createElement('button');b.type='button';b.className='lll-bright-btn';
 b.addEventListener('click',()=>{pref=isOn()?'off':'on';try{localStorage.setItem('lll-brightness',pref)}catch(_){}apply(b)});
 f.append(b);apply(b)}
apply(null);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
