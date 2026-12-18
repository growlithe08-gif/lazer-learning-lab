/* Room doors lead to real Michelin catalogue tools and never pretend to book tables. */
(()=>{'use strict';function init(){const entrance=document.querySelector('.dining-entry');if(!entrance||entrance.querySelector('.culinary-hall-actions'))return;const halls=[
 ['★','Restaurant directory','Explore all five worldwide distinctions','worldwide'],
 ['◈','Chefs & kitchens','Follow restaurant-to-chef stories','chefs'],
 ['▥','Rankings room','Compare this archive’s listings','rankings'],
 ['✎','Tasting notebook','Review saved places on this device','notebook']
 ];const nav=document.createElement('nav');nav.className='culinary-hall-actions';nav.setAttribute('aria-label','Culinary institute rooms');halls.forEach(([icon,label,desc,room])=>{const a=document.createElement('a');a.className='culinary-hall-door';a.href='#'+({worldwide:'high42-guide',chefs:'h42-chef-directory',rankings:'mich-rankings',notebook:'mich-notebook'}[room]);a.dataset.culinaryRoom=room;const sym=document.createElement('span');sym.textContent=icon;const title=document.createElement('strong');title.textContent=label;const sub=document.createElement('small');sub.textContent=desc;a.append(sym,title,sub);nav.append(a)});
 const enter=document.getElementById('dining-enter');if(enter)entrance.insertBefore(nav,enter);else entrance.append(nav);
 function arrive(room){if(room==='rankings'){document.querySelector('[data-tab="rankings"]')?.click()}
 const target=document.getElementById(({worldwide:'michelin-worldwide',chefs:'mich-restaurants',rankings:'mich-rankings',notebook:'mich-notebook'}[room]));if(!target)return;target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});if(room==='worldwide')document.getElementById('h42-search')?.focus({preventScroll:true})}
 nav.addEventListener('click',event=>{const a=event.target.closest('a[data-culinary-room]');if(!a)return;event.preventDefault();arrive(a.dataset.culinaryRoom);history.replaceState(null,'',a.getAttribute('href'))});
 const desired={'#michelin-worldwide':'worldwide','#mich-chefs':'chefs','#mich-rankings':'rankings','#mich-notebook':'notebook'}[location.hash];if(desired)requestAnimationFrame(()=>arrive(desired));}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
