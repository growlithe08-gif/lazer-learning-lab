/* Site-wide, non-destructive release enhancements. Designed to fail closed:
   if a page's legacy controller is absent, the rest of the site still works. */
(() => {
  'use strict';
  const init=()=>{
    const main=document.querySelector('main,[role="main"]');
    if (main) {
      if(!main.id)main.id='lab-primary-content';
      if(!main.hasAttribute('tabindex')) main.setAttribute('tabindex','-1');
      const skip=document.querySelector('a.site-skip-link[href="#main-content"]');
      if(skip)skip.addEventListener('click',()=>{
        // Native anchor scrolling happens first; focus makes the destination
        // genuinely accessible to screen readers and keyboard users.
        requestAnimationFrame(()=>main.focus({preventScroll:true}));
      });
    }
    // Announce location in primary navigation without changing layout.
    const here=(location.pathname.split('/').pop()||'index.html').toLowerCase();
    document.querySelectorAll('nav a[href],header nav a[href]').forEach(anchor=>{
      const target=(anchor.getAttribute('href')||'').split(/[?#]/)[0].toLowerCase();
      if(target===here && !anchor.hasAttribute('aria-current'))anchor.setAttribute('aria-current','page');
    });
    // Icon-only links supplied by older pages require an accessible name;
    // never replace existing explicit labels or hide icons from sighted users.
    document.querySelectorAll('a[href]').forEach(anchor=>{
      if (anchor.getAttribute('aria-label') || anchor.getAttribute('title') || anchor.textContent.trim())return;
      const img=anchor.querySelector('img[alt]');
      if(img && img.alt.trim())anchor.setAttribute('aria-label',img.alt.trim());
    });
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
