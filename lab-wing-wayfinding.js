/* One consistent location cue shared by 9 wings; no overlay, no replacement of institute layouts. */
(()=>{'use strict';
  function init(){
    const index=window.LLL_WING_ROUTE_INDEX;if(!index||!index.routes)return;
    const page=document.documentElement.getAttribute('data-lab-page')||decodeURIComponent(location.pathname.split('/').pop()||'index.html');
    const route=index.routes[page];if(!route||document.querySelector('.lab-wing-trail'))return;
    const nav=document.createElement('nav');nav.className='lab-wing-trail';nav.setAttribute('aria-label','You are visiting');
    function anchor(text,target){const a=document.createElement('a');a.href=target;a.textContent=text;return a}
    const current=document.createElement('span');current.textContent=route.number?`Wing ${String(route.number).padStart(2,'0')} · ${route.name}`:route.name;
    nav.append(anchor('Grand Atrium','index.html'));
    const sep=document.createElement('span');sep.textContent='›';sep.setAttribute('aria-hidden','true');nav.append(sep);
    if(page===route.home)nav.append(current); else {nav.append(anchor(current.textContent,route.home));const loc=document.createElement('span');loc.textContent=' / '+(document.title.split('·')[0].split('—')[0].trim()||page.replace('.html',''));loc.className='lab-current';nav.append(loc)}
    const dir=anchor('All rooms','site-directory.html');dir.className='lab-all-rooms';nav.append(dir);
    const header=document.querySelector('header.site-head')||document.body.querySelector('header');
    if(header&&header.parentElement===document.body)header.after(nav);else (document.querySelector('main')||document.body.firstElementChild)?.before(nav);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
