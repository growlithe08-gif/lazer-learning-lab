/* Observatory roll-out: Atrium, 21 Wings and wing pages (20 Nov 2026).
   Merges the stacked "what next?" boxes into one syllabus card and removes picker duplicates. */
(function(){
  'use strict';
  var page=(location.pathname.split('/').pop()||'index.html');
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var st=document.createElement('style');
  st.textContent='[data-obs-gone]{display:none!important}'+
   'html[data-lab-page="index.html"] .atrium-guide-body{display:none!important}'+
   'html[data-lab-page="index.html"] .atrium-guide{margin-bottom:8px}'+
   'html[data-lab-page="wing-experiences.html"] .lab-wing-trail{display:none!important}';
  document.head.appendChild(st);
  function gone(e){if(e)e.setAttribute('data-obs-gone','')}
  function run(){
    try{
      // stale floating "eight award rooms" box and the curator-only photo promo (Photo Checker stays in the room bar)
      $$('aside[style*="fixed"]').forEach(function(a){if(/eight award rooms/i.test(a.textContent))gone(a)});
      if(page==='index.html'){gone($('.atrial-curator-card'));
        var g=$('.atrium-guide-head p');if(g&&!g.dataset.obs){g.dataset.obs='1';g.textContent='Choose a door below and I’ll show you an actual entrance. You can also ask me about exhibits anywhere in the Lab.'}}
      if(page==='immersive-questboard.html'){var jl=$('.journal-list');if(jl&&!(jl.parentElement&&jl.parentElement.matches('details.syl-fold'))){var d=document.createElement('details');d.className='syl-fold';var sm=document.createElement('summary');sm.textContent='Full checklist \u00b7 every room, wing by wing';d.appendChild(sm);jl.parentNode.insertBefore(d,jl);d.appendChild(jl)}}
      var olds=[$('.wing-bridge'),$('.museum-continue'),$('.lll-trails-bridge'),$('section[aria-label="Global learning journeys"]')];
      var q=$('a[href="immersive-questboard.html"]');if(q&&q.closest('main')&&!q.closest('.syl-continue')&&q.parentElement&&q.parentElement.children.length<3)olds.push(q.parentElement);
      var any=olds.filter(Boolean);
      if(!any.length||$('.syl-continue'))return;
      var card=document.createElement('section');card.className='syl-card syl-continue';card.setAttribute('aria-labelledby','syl-cont-t');
      var links=[['index.html','Observatory','Grand Atrium'],['wings.html','Curriculum','21 Wings'],['site-directory.html','Syllabus','All rooms'],['immersive-questboard.html','Questboard','Nine-wing quests'],['global-journeys.html','Journeys','Global learning'],['passport.html','Field Notes','My passport'],['discovery-passport.html','Discovery Passport','Cross-wing trails'],['city-walk.html','Campus Walk','Street level'],['city-isometric.html','Campus Map','Isometric view']].filter(function(l){return l[0]!==page});
      card.innerHTML='<p class="eyebrow">Continue the curriculum</p><h2 id="syl-cont-t">One laboratory, nine connected worlds</h2><p>Move to another wing or return to the observatory. Each path opens the real archive.</p><nav aria-label="Continue">'+links.map(function(l){return '<a href="'+l[0]+'">'+l[1]+'<small>'+l[2]+'</small></a>'}).join('')+'</nav>';
      var first=any[0];first.parentNode.insertBefore(card,first);
      any.forEach(gone);
    }catch(e){}
  }
  run();[400,1200,2600].forEach(function(t){setTimeout(run,t)});
  window.addEventListener('load',function(){setTimeout(run,100)});
})();
