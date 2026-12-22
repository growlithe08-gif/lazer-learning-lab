/* lll-smart-fit.js — T19 smart photo fitter, loaded on every page.
   When a .jpg loads, its frame takes the photo's own shape (naturalWidth / naturalHeight), so the whole
   photo shows edge to edge: no letterbox bars, no placeholder tint, padding or camera glyph, and no crop.
   Very tall photos are capped in height and the frame narrows to keep the same shape.
   Focal point: people 50% 15% (heads stay in frame), wildlife, fossils, aircraft and places 50% 45%.
   Logos, tail fins, flags and crests are never cropped: object-fit contain on a clear ground.
   T25: no photo is ever cropped any more (object-fit: contain everywhere). A photo whose card sits side by side with
   other cards (a grid or flex row) gets one uniform compact frame (--lll-sf-h, 200px; 170px on phones), whatever the
   photo's own resolution, so every card in a row lines up at the same height.
   T26: every slot in a room (row or alone, loaded or awaiting) now shares ONE box: the same width and the same 4:3 shape.
   The frame no longer follows the photo; the photo scales down or up inside it, whole, with object-fit: contain.
   23 December 2026: the shared box is a normal reading size, up to 480px wide (4:3, so 360px tall) and never taller than 60% of
   the screen; room thumbnails are 160px. */
(function () {
  'use strict';
  var JPG = /\.jpe?g(\?|#|$)/i;
  var PERSON = /(portrait|person|people|athlete|player|driver|rider|boxer|chef|curator|laureate|maker|\bbio\b|avatar|founder|scientist|artist|leader|president|champion|passport-photo|squad|roster|coach|actor|singer|winner|master|guide)/i;
  var MARK = /(logo|tail|fin\b|livery|flag|crest|badge|emblem|seal|coat-of-arms|shield|insignia|wordmark)/i;
  var PH = /(\bph\b|-ph\b|placeholder|awaiting|blank|fallback|camera|noimg|no-img|empty|missing|glyph|preparation|soon)/i;
  /* T26: the frame no longer follows the photo's shape, so there is no ratio clamp */

  function ctx(i) {
    var p = i.parentElement, g = p && p.parentElement, c = g && g.parentElement;
    return [i.alt, i.getAttribute('src'), i.className, p && p.className, g && g.className, c && c.className, i.dataset && i.dataset.kind]
      .map(function (s) { return typeof s === 'string' ? s : ''; }).join(' ');
  }
  function frameOf(i) {
    var p = i.parentElement;
    if (!p || p === document.body) return null;
    /* club and sponsor logos inside filter chips are icons, not photo slots (23 Dec 2026) */
    if (p.closest && p.closest('.ally-chip')) return null;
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
    /* pinned to the frame's four edges, so the box decides the size whatever the frame's display (grid, flex or block) */
    set(i, 'position', 'absolute'); set(i, 'inset', '0'); set(i, 'margin', '0'); set(i, 'transform', 'none');
    set(i, 'max-width', 'none'); set(i, 'padding', '0'); set(i, 'border', '0'); set(i, 'background', 'transparent');
    set(i, 'object-fit', 'contain');
    set(i, 'object-position', '50% 50%');
    i.dataset.lllFocus = isMark ? 'mark' : isPerson ? 'person' : 'subject';
    box(f);
    schedule();
  }
  /* T26: one box per room. Every .jpg slot on the page (a loaded photo or its awaiting placeholder) gets the same frame:
     the same width (the narrowest slot's column, capped at --lll-room-cap) and the same 4:3 shape (or the page's
     <html data-lll-box="4/5">), so no card is taller than its neighbour. The photo is scaled down or up to fit
     inside it whole (object-fit: contain), never cropped and never stretched; the frame never takes the photo's shape. */
  var THUMB = 120;
  function ratio() { var r = document.documentElement.getAttribute('data-lll-box'); return r && /^\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?$/.test(r) ? r : '4 / 3'; }
  function box(f) {
    f.classList.add('lll-sf-frame', 'lll-room-box');
    ['margin-left', 'margin-right', 'max-height'].forEach(function (k) { f.style.removeProperty(k); });
    set(f, 'aspect-ratio', f.classList.contains('lll-room-thumb') ? '1 / 1' : ratio());
    set(f, 'height', 'auto'); set(f, 'max-height', '60vh'); set(f, 'min-height', '0');
    set(f, 'width', f.classList.contains('lll-room-thumb') ? 'min(100%, var(--lll-thumb-w))' : 'min(100%, var(--lll-room-w))');
    set(f, 'max-width', '100%'); set(f, 'margin-inline', 'auto'); set(f, 'flex', 'none'); set(f, 'overflow', 'hidden');
    set(f, 'background', 'var(--lll-sf-ground)'); set(f, 'padding', '0');
    if (getComputedStyle(f).position === 'static') set(f, 'position', 'relative');
    f.dataset.lllFit = 'room';
  }
  /* an awaiting placeholder sits in the same box, so the room looks the same before and after its photos arrive */
  function holder(i) {
    if (!i || i.tagName !== 'IMG' || i.hidden || !i.classList.contains('lll-awaiting') || i.classList.contains('lll-noslot')) return;
    var f = frameOf(i); if (!f) return;
    set(i, 'width', '100%'); set(i, 'height', '100%'); set(i, 'object-fit', 'contain'); set(i, 'display', 'block'); set(i, 'max-width', 'none'); set(i, 'position', 'absolute'); set(i, 'inset', '0'); set(i, 'margin', '0');
    box(f); schedule();
  }
  function frames() {
    var out = [];
    [].forEach.call(document.querySelectorAll('img.lll-sf, img.lll-awaiting'), function (i) {
      if (i.hidden || i.classList.contains('lll-noslot')) return;
      if (!i.classList.contains('lll-sf') && !i.classList.contains('lll-awaiting')) return;
      var f = frameOf(i); if (f && out.indexOf(f) < 0) out.push(f);
    });
    return out;
  }
  /* measure each slot's column with the frame at full width, then give every slot the narrowest one */
  function measure() {
    var fs = frames(), root = document.documentElement;
    if (!fs.length) return;
    fs.forEach(function (f) { if (!f.classList.contains('lll-room-box')) box(f); set(f, 'width', '100%'); });
    var cap = Math.min(parseFloat(getComputedStyle(root).getPropertyValue('--lll-room-cap')) || 360, window.innerWidth - 24);
    var big = [], small = [];
    fs.forEach(function (f) { var w = f.getBoundingClientRect().width; if (!w) return; (w < THUMB ? small : big).push(Math.floor(w)); f.classList.toggle('lll-room-thumb', w > 0 && w < THUMB); });
    var W = big.length ? Math.min(cap, Math.min.apply(null, big)) : cap, T = small.length ? Math.min.apply(null, small) : THUMB;
    root.style.setProperty('--lll-room-w', W + 'px'); root.style.setProperty('--lll-thumb-w', T + 'px');
    fs.forEach(box);
    root.dataset.lllRoomBox = W + 'x' + Math.round(W / shapeOf(ratio()));
  }
  function shapeOf(r) { var p = r.split('/'); return (+p[0]) / (+p[1] || 1); }
  var st = 0; function schedule() { clearTimeout(st); st = setTimeout(measure, 60); }
  function refit() { [].forEach.call(document.querySelectorAll('img.lll-awaiting'), holder); measure(); }
  var rt = 0; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(refit, 140); });
  document.addEventListener('load', function (e) { if (e.target && e.target.tagName === 'IMG') { if (e.target.classList.contains('lll-awaiting')) holder(e.target); else fit(e.target); } }, true);
  function scanIn(root) { [].forEach.call((root || document).querySelectorAll ? (root || document).querySelectorAll('img') : [], function (i) { if (i.complete) fit(i); }); }
  function start() {
    scanIn(document);
    try {
      new MutationObserver(function (ms) {
        ms.forEach(function (m) {
          if (m.type === 'attributes') { if (m.target.tagName === 'IMG') { if (m.target.classList.contains('lll-awaiting')) holder(m.target); else if (m.target.complete) fit(m.target); } return; }
          [].forEach.call(m.addedNodes, function (n) { if (n.nodeType !== 1) return; if (n.tagName === 'IMG') { if (n.complete) fit(n); } else scanIn(n); });
        });
      }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    } catch (e) { }
    setTimeout(refit, 900); setTimeout(refit, 2600);
    /* a tab, modal or drawer that opens later reveals slots that measured 0 wide: size the room again */
    document.addEventListener('click', function () { setTimeout(refit, 220); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  try {
    var s = document.createElement('style'); s.id = 'lll-smart-fit';
    s.textContent = '.lll-sf-frame .lll-ph-gone,.lll-sf-frame::before,.lll-sf-frame::after{display:none!important;content:none!important}.lll-sf-frame{box-shadow:none}:root{--lll-room-cap:480px;--lll-room-w:min(480px,80vh);--lll-thumb-w:160px;--lll-sf-ground:radial-gradient(120% 90% at 50% 40%,#13223a 0%,#0b1626 70%)}.lll-room-box{box-sizing:border-box;position:relative;border-radius:inherit}.lll-room-box>img.lll-sf,.lll-room-box>img.lll-awaiting,.lll-room-box>a>img.lll-sf{width:100%!important;height:100%!important;object-fit:contain!important;max-width:none!important;max-height:none!important}';
    (document.head || document.documentElement).appendChild(s);
  } catch (e) { }
  window.lllSmartFit = { fit: fit, refit: refit, measure: measure };
})();
