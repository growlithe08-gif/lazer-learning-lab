/* Shared navigation, district colour, accessible entrance motion and curator image mode. */
(()=>{'use strict';
 const path=(location.pathname.split('/').pop()||'index.html').toLowerCase();
 const sections={cosmos:/cosmic|astral|milky|planet|gravity|scale|solar/,history:/time-|history|chronicle|fossil|lost-world|architecture|newton|civilis/,arts:/award|screen|gallery|film|theat|tony|nobel/,science:/innovation|anatomy|periodic|fact-or-fiction|experiment/,world:/michelin|culinary|countr|map\.html|passport|airport|animal|alliance|expedition|global-breadth/,sports:/sport|stadium|circuit|pit-stop|motogp|f1-|champion|bracket|league|mexico-city/,people:/maker|moment|memoriam|legacy/,library:/library|connection|dictionary|quote|exam|interdisciplinary/};
 const district=Object.entries(sections).find(([,rx])=>rx.test(path))?.[0]||'atrium';
 document.body.dataset.megaWing=district;
 if(new URLSearchParams(location.search).get('curator')==='1')document.body.classList.add('mega-curator');
 const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!rm){document.querySelectorAll('main > section,main > .section').forEach((node,i)=>{if(i<5){node.classList.add('mega-reveal');node.style.setProperty('--mega-delay',Math.min(i*80,320)+'ms')}})}
})();
