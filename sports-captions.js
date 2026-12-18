/* Sports page: a caption under every photo slot (team logos, liveries, driver and player portraits, grounds),
   like the photo captions in the country history pages. The caption comes from the photo's description. */
(function () {
  const SEL = 'figure.team-photo, figure.league-team-photo, .pl-photo, .ath-portrait, figure.venue-photo';
  const clean = t => {
    t = String(t || '').trim().replace(/^Portrait of\s+/i, '').replace(/\s+portrait$/i, '').replace(/\s+portrait photograph$/i, '');
    return t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
  };
  function add(root) {
    (root.querySelectorAll ? root : document).querySelectorAll(SEL).forEach(fig => {
      if (fig.querySelector(':scope > .photo-cap') || fig.closest('.venue-card, .f1-team-tile, button')) return;
      const img = fig.querySelector('img'); const text = clean(img && img.getAttribute('alt'));
      if (!text) return;
      const cap = document.createElement('span'); cap.className = 'photo-cap'; cap.textContent = text;
      fig.appendChild(cap);
    });
  }
  const run = () => add(document);
  new MutationObserver(muts => { if (muts.some(m => m.addedNodes.length)) run(); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', run);
})();
