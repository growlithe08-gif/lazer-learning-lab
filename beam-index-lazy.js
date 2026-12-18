/* Beam site index, loaded off the critical path.
   The three index files (about 630 KB together) used to block every page. Beam reads them at question time and
   tolerates their absence, so they now load after the page has finished, or at once if a visitor reaches for Beam first. */
(function(){
  'use strict';
  if(window.__lllBeamIdx)return;
  window.__lllBeamIdx='idle';
  var files=['beam-high43-site-index.js','beam-site-index-supplement.js','beam-regulations-index.js'];
  function load(){
    if(window.__lllBeamIdx==='loading'||window.__lllBeamIdx==='done')return;
    window.__lllBeamIdx='loading';
    var i=0;
    (function next(){
      if(i>=files.length){window.__lllBeamIdx='done';return;}
      var s=document.createElement('script');
      s.src=files[i++];
      s.onload=s.onerror=next;
      document.head.appendChild(s);
    })();
  }
  window.lllLoadBeamIndex=load;
  function early(e){
    var t=e.target&&e.target.closest?e.target.closest('.lab-assist,[data-beam],.beam-launch,#beam-launch'):null;
    if(t){load();document.removeEventListener('pointerdown',early,true);document.removeEventListener('focusin',early,true);}
  }
  document.addEventListener('pointerdown',early,true);
  document.addEventListener('focusin',early,true);
  function later(){
    if('requestIdleCallback' in window)requestIdleCallback(load,{timeout:3000});else setTimeout(load,1500);
  }
  if(document.readyState==='complete')later();else window.addEventListener('load',later);
})();
