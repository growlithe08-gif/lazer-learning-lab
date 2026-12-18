/* T25 Great Library stacks: a multi-tier diorama banner and an interactive three-tier spine wall.
   Every spine is one of the library's records; selecting it opens that book's placard. Spines are illustrations, not real editions. */
(()=>{'use strict';const items=((window.LLL_ARCHIVES||{}).library)||[];if(!items.length)return;
const anchor=document.getElementById('library-all')||document.getElementById('archive-grid');if(!anchor)return;
const host=anchor.closest('section')||anchor.parentElement;
const LEATHER=['#7a1f2a','#1f4a34','#1f2f5a','#6a4524','#1f5a5a','#8a5a2a','#2f2f38','#5a1a1a','#4a5a24','#9a6a2a'];
const hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%100003;return h};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sec=document.createElement('section');sec.className='lx-stacks';sec.setAttribute('aria-labelledby','lx-stacks-title');
const tiers=3,per=Math.ceil(items.length/tiers);
let html='<div class="lx-stacks-head"><p class="eyebrow">THE GALLERY STACKS</p><h2 id="lx-stacks-title">Three tiers, '+items.length+' spines</h2><p>Climb the stacks: point at or tab to a spine and the rolling ladder follows; select it to pull the book and open its card.</p></div>'
+'<figure class="lx-stacks-diorama" data-no-reveal><img src="assets/t25/library/stacks.webp" alt="" width="1600" height="620" decoding="async" loading="lazy"></figure><div class="lx-wall" role="group" aria-label="Library shelves, three tiers">';
for(let t=0;t<tiers;t++){html+='<div class="lx-tier" data-tier="'+t+'"><span class="lx-tier-label">'+['Gallery','Middle tier','Floor tier'][t]+'</span><div class="lx-shelf"><span class="lx-ladder" aria-hidden="true"></span>';
 for(let i=t*per;i<Math.min(items.length,(t+1)*per);i++){const a=items[i],h=hash(a[0]),col=LEATHER[h%LEATHER.length],ht=78+(h%22),w=20+(h>>3)%12;
  if(i>t*per&&(i-t*per)%12===0)html+='<span class="lx-bay" aria-hidden="true"><i></i></span>';
  html+='<button type="button" class="lx-spine" data-i="'+i+'" style="--c:'+col+';--h:'+ht+'%;--w:'+w+'px" aria-label="'+esc(a[0])+', '+esc(a[1])+', '+esc(a[2])+'"><span>'+esc(a[0])+'</span></button>'}
 html+='</div></div>'}
html+='</div><p class="lx-stacks-note">Spine colours are illustrations, not real editions.</p>';
sec.innerHTML=html;host.parentNode.insertBefore(sec,host);
function ladderTo(b){const shelf=b.closest('.lx-shelf'),l=shelf.querySelector('.lx-ladder');const x=b.offsetLeft+b.offsetWidth/2-l.offsetWidth/2;l.style.transform='translateX('+Math.max(0,x)+'px)';shelf.classList.add('has-ladder')}
sec.addEventListener('pointerover',e=>{const b=e.target.closest('.lx-spine');if(b)ladderTo(b)});
sec.addEventListener('focusin',e=>{const b=e.target.closest('.lx-spine');if(b){ladderTo(b);b.scrollIntoView({block:'nearest',inline:'nearest'})}});
sec.addEventListener('click',e=>{const b=e.target.closest('.lx-spine');if(!b)return;const i=+b.dataset.i;sec.querySelectorAll('.lx-spine.pulled').forEach(x=>x.classList.remove('pulled'));b.classList.add('pulled');
 if(window.LLL_PLACARDS&&window.LLL_PLACARDS.open)window.LLL_PLACARDS.open('library',i);else{const c=document.querySelector('#archive-grid [data-item="'+i+'"]');if(c)c.click()}});
})();
