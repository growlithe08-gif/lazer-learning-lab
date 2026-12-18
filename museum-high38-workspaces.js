/* High 38: keyboard navigation for existing Michelin tabs. */
(()=>{'use strict';
const tabs=[...document.querySelectorAll('.mich-tab[data-tab]')];
if(tabs.length){const list=document.querySelector('.mich-tabs');if(list){
 list.setAttribute('aria-label','Michelin research collections');
 tabs.forEach((b,i)=>{b.setAttribute('role','tab');b.id ||= 'high38-mich-tab-'+i;b.setAttribute('tabindex',b.getAttribute('aria-selected')==='true'?'0':'-1')});
 const panels={worldwide:'michelin-worldwide',chefs:'mich-chefs',restaurants:'mich-restaurants',rankings:'mich-rankings'};
 tabs.forEach(b=>{const panel=document.getElementById(panels[b.dataset.tab]);if(panel){b.setAttribute('aria-controls',panel.id);panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',b.id)}});
 list.addEventListener('keydown',e=>{const i=tabs.indexOf(document.activeElement);if(i<0)return;let next=i;
 if(e.key==='ArrowRight'||e.key==='ArrowDown')next=(i+1)%tabs.length;
 else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=(i+tabs.length-1)%tabs.length;
 else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;
 e.preventDefault();tabs[next].click();tabs[next].focus()});
 list.addEventListener('click',()=>tabs.forEach(b=>b.tabIndex=b.getAttribute('aria-selected')==='true'?0:-1));
}}})();
