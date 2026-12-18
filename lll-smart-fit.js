/* lll-smart-fit.js — T19 smart photo fitter, loaded on every page.
   When a .jpg loads, its frame takes the photo's own shape (naturalWidth / naturalHeight), so the whole
   photo shows edge to edge: no letterbox bars, no placeholder tint, padding or camera glyph, and no crop.
   Very tall photos are capped in height and the frame narrows to keep the same shape.
   Focal point: people 50% 15% (heads stay in frame), wildlife, fossils, aircraft and places 50% 45%.
   Logos, tail fins, flags and crests are never cropped: object-fit contain on a clear ground.
   T25: no photo is ever cropped any more (object-fit: contain everywhere). A photo whose card sits side by side with
   other cards (a grid or flex row) gets one uniform compact frame (--lll-sf-h, 200px; 170px on phones), whatever the
   photo's own resolution, so every card in a row lines up at the same height. A photo standing alone keeps its own shape. */
(function () {
  'use strict';
  var JPG = /\.jpe?g(\?|#|$)/i;
  var PERSON = /(portrait|person|people|athlete|player|driver|rider|boxer|chef|curator|laureate|maker|\bbio\b|avatar|founder|scientist|artist|leader|president|champion|passport-photo|squad|roster|coach|actor|singer|winner|master|guide)/i;
  var MARK = /(logo|tail|fin\b|livery|flag|crest|badge|emblem|seal|coat-of-arms|shield|insignia|wordmark)/i;
  var PH = /(\bph\b|-ph\b|placeholder|awaiting|blank|fallback|camera|noimg|no-img|empty|missing|glyph|preparation|soon)/i;
  var MIN_R = 0.3, MAX_R = 4.2; /* outside these the frame stops following the photo and the photo is contained */

  function ctx(i) {
    var p = i.parentElement, g = p && p.parentElement, c = g && g.parentElement;
    return [i.alt, i.getAttribute('src'), i.className, p && p.className, g && g.className, c && c.className, i.dataset && i.dataset.kind]
      .map(function (s) { return typeof s === 'string' ? s : ''; }).join(' ');
  }
  function frameOf(i) {
    var p = i.parentElement;
    if (!p || p === document.body) return null;
    if (p.tagName === 'A' && p.children.length === 1 && p.parentElement) {
      /* a link wrapping only the photo: size the link's frame instead when the link itself is inline */
      if (getComputedStyle(p).display === 'inline') p = p.parentElement;
    }
    return p;
  }
  function set(el, k, v) { el.style.setProperty(k, v, 'important'); }
  /* side by side: an ancestor within four levels is a card grid, or a flex row with two or more cards */
  function inRow(f) {
    var el = f, n = 0;
    while (el && el.parentElement && el.parentElement !== document.body && n < 4) {
      var p = el.parentElement, cs = getComputedStyle(p), kids = 0;
      for (var k = p.firstElementChild; k; k = k.nextElementSibling) if (getComputedStyle(k).display !== 'none') kids++;
      if (kids > 1) {
        if (cs.display.indexOf('grid') >= 0) return true; /* a card grid, even when it stacks to one column on a phone */
        if (cs.display.indexOf('flex') >= 0 && cs.flexDirection.indexOf('row') === 0) {
          var a = el.getBoundingClientRect(), sib = el.nextElementSibling || el.previousElementSibling, b = sib && sib.getBoundingClientRect();
          if (b && b.width && Math.abs(a.top - b.top) < 40) return true;
        }
      }
      el = p; n++;
    }
    return false;
  }

  function fit(i) {
    if (!i || i.tagName !== 'IMG' || !i.naturalWidth || !i.naturalHeight) return;
    if (!JPG.test(i.currentSrc || i.src || '')) return;
    if (i.classList.contains('lll-awaiting') || i.classList.contains('lll-noslot') || i.hidden) return;
    var f = frameOf(i); if (!f) return;
    var r = i.naturalWidth / i.naturalHeight, c = ctx(i);
    var isMark = MARK.test(c), isPerson = !isMark && PERSON.test(c);
    i.dataset.lllRatio = r.toFixed(4);
    i.classList.add('lll-sf');
    f.classList.add('lll-sf-frame');
    /* clear the placeholder dress */
    set(f, 'padding', '0'); set(f, 'background', 'transparent'); set(f, 'background-image', 'none');
    set(f, 'min-height', '0'); set(f, 'overflow', 'hidden');
    [].forEach.call(f.children, function (k) {
      if (k === i || k.tagName === 'IMG' || k.contains(i)) return;
      if (PH.test(String(k.className || '')) || /awaiting verified photo|in preparation|coming soon|📷/i.test(k.textContent || '')) k.classList.add('lll-ph-gone');
    });
    set(i, 'width', '100%'); set(i, 'height', '100%'); set(i, 'display', 'block');
    set(i, 'max-width', 'none'); set(i, 'padding', '0'); set(i, 'border', '0'); set(i, 'background', 'transparent');
    set(i, 'object-fit', 'contain');
    set(i, 'object-position', isPerson ? '50% 20%' : '50% 50%');
    i.dataset.lllFocus = isMark ? 'mark' : isPerson ? 'person' : 'subject';
    var fr = Math.max(MIN_R, Math.min(MAX_R, r));
    if (inRow(f)) { f.classList.add('lll-sf-row'); uniform(f); } else { f.classList.remove('lll-sf-row'); size(f, fr); }
  }
  /* T25: one compact frame for every side-by-side card photo */
  function uniform(f) {
    f.style.removeProperty('aspect-ratio'); f.style.removeProperty('margin-left'); f.style.removeProperty('margin-right');
    set(f, 'width', '100%'); set(f, 'max-width', '100%'); set(f, 'height', 'var(--lll-sf-h)'); set(f, 'max-height', 'var(--lll-sf-h)');
    set(f, 'background', 'var(--lll-sf-ground)'); f.dataset.lllFit = 'row';
  }
  /* frame width follows its column; height follows the photo's shape, capped so a tall portrait never fills two screens */
  function size(f, r) {
    f.style.removeProperty('width'); f.style.removeProperty('max-width'); f.style.removeProperty('margin-left'); f.style.removeProperty('margin-right');
    set(f, 'aspect-ratio', String(r)); set(f, 'height', 'auto'); set(f, 'max-height', 'none');
    var host = f.parentElement, W = f.getBoundingClientRect().width || (host && host.clientWidth) || 0;
    if (!W) return;
    var cap = Math.min(window.innerHeight * 0.72, 680);
    if (W / r > cap) {
      set(f, 'width', Math.round(cap * r) + 'px'); set(f, 'max-width', '100%');
      set(f, 'margin-left', 'auto'); set(f, 'margin-right', 'auto');
    }
    f.dataset.lllFit = r.toFixed(4);
  }
  function refit() {
    [].forEach.call(document.querySelectorAll('img.lll-sf'), function (i) { var f = frameOf(i); if (!f) return; if (inRow(f)) { f.classList.add('lll-sf-row'); uniform(f); } else { f.classList.remove('lll-sf-row'); set(f, 'height', 'auto'); set(f, 'max-height', 'none'); size(f, Math.max(MIN_R, Math.min(MAX_R, +i.dataset.lllRatio || 1))); } });
  }
  var rt = 0; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(refit, 140); });
  document.addEventListener('load', function (e) { if (e.target && e.target.tagName === 'IMG') fit(e.target); }, true);
  function scanIn(root) { [].forEach.call((root || document).querySelectorAll ? (root || document).querySelectorAll('img') : [], function (i) { if (i.complete) fit(i); }); }
  function start() {
    scanIn(document);
    try {
      new MutationObserver(function (ms) {
        ms.forEach(function (m) {
          if (m.type === 'attributes') { if (m.target.tagName === 'IMG' && m.target.complete) fit(m.target); return; }
          [].forEach.call(m.addedNodes, function (n) { if (n.nodeType !== 1) return; if (n.tagName === 'IMG') { if (n.complete) fit(n); } else scanIn(n); });
        });
      }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    } catch (e) { }
    setTimeout(refit, 900);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  try {
    var s = document.createElement('style'); s.id = 'lll-smart-fit';
    s.textContent = '.lll-sf-frame .lll-ph-gone,.lll-sf-frame::before,.lll-sf-frame::after{display:none!important;content:none!important}.lll-sf-frame{box-shadow:none}:root{--lll-sf-h:200px;--lll-sf-ground:#0b1626}@media (max-width:600px){:root{--lll-sf-h:170px}}.lll-sf-row>img.lll-sf{width:100%!important;height:100%!important;object-fit:contain!important}';
    (document.head || document.documentElement).appendChild(s);
  } catch (e) { }
  window.lllSmartFit = { fit: fit, refit: refit };
})();
