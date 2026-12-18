/* Preserve the distinction explanations and offer an immersive threshold. */
(()=>{'use strict';const section=document.querySelector('.dining-entry'),enter=document.getElementById('dining-enter');if(!section||!enter)return;const guide=document.querySelector('#high42-guide')||document.querySelector('.mich-guidebook'),list=document.getElementById('mich-restaurants');
 enter.addEventListener('click',()=>{section.classList.add('has-entered');(guide||list)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});});
})();
