/* T8ce: input hygiene for the museum. Runs first on every page.
   1. URL parameters (?c= ?wing= ?q= ?code= ?to= ?view= ?place=) are cleaned to a safe character set before other scripts read them.
   2. Search boxes drop angle brackets and control characters as you type and are capped at 120 characters.
   3. Imported Lab Save Codes are schema-checked (known keys only, no prototype keys, bounded depth and size) before anything is stored.
   4. Missing pictures: <img data-fail="…"> says in words what happens when the file is not there. No script stands in the HTML, so the
      Content-Security-Policy can forbid inline scripts.
   The save code checksum detects damage and truncation; it is not an anti-cheat seal, since everything here runs in the visitor's own browser. */
(function () {
  'use strict';
  var BAD = /[\u0000-\u001f\u007f<>`"\\{}|^]/g, KEYS = ['avatar', 'trophies', 'chops', 'quests', 'rooms'], FORBID = { '__proto__': 1, 'constructor': 1, 'prototype': 1 };
  function clean(s, max) { return String(s == null ? '' : s).replace(BAD, '').replace(/\s+/g, ' ').trim().slice(0, max || 80); }
  var PARAMS = { c: 40, q: 120, code: 12, to: 12, view: 24, place: 40, name: 80, club: 60, sport: 24 };
  function paramHygiene() {
    try {
      var u = new URL(location.href), changed = false;
      Object.keys(PARAMS).forEach(function (k) { if (u.searchParams.has(k)) { var v = u.searchParams.get(k), n = clean(v, PARAMS[k]); if (n !== v) { n ? u.searchParams.set(k, n) : u.searchParams.delete(k); changed = true; } } });
      if (u.searchParams.has('wing')) { var w = u.searchParams.get('wing'); if (!/^([1-9]|1\d|2[01])$/.test(w)) { u.searchParams.delete('wing'); changed = true; } }
      if (changed && history.replaceState) history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) {}
  }
  function searchHygiene() {
    document.addEventListener('input', function (e) {
      var el = e.target; if (!el || el.tagName !== 'INPUT') return; var t = (el.type || '').toLowerCase(); if (t !== 'search' && t !== 'text') return;
      var v = el.value; if (!v) return; var n = v.replace(BAD, ''); if (n.length > 120) n = n.slice(0, 120);
      if (n !== v) { var p = el.selectionStart; el.value = n; try { el.setSelectionRange(Math.max(0, p - (v.length - n.length)), Math.max(0, p - (v.length - n.length))); } catch (x) {} }
    }, true);
  }
  function walk(o, depth, budget) {
    if (depth > 6 || budget.n-- < 0) throw new Error('save code failed its check');
    if (Array.isArray(o)) { if (o.length > 5000) throw new Error('save code failed its check'); return o.map(function (x) { return walk(x, depth + 1, budget); }); }
    if (o && typeof o === 'object') { var out = {}; Object.keys(o).forEach(function (k) { if (FORBID[k] || k.length > 120) return; out[k] = walk(o[k], depth + 1, budget); }); return out; }
    if (typeof o === 'string') return o.length > 5000 ? o.slice(0, 5000) : o;
    if (typeof o === 'number') { if (!isFinite(o)) throw new Error('save code failed its check'); return o; }
    if (typeof o === 'boolean' || o === null) return o;
    throw new Error('save code failed its check');
  }
  function cleanState(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error('save code is empty');
    var out = {}; KEYS.forEach(function (k) { if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) out[k] = walk(o[k], 1, { n: 60000 }); });
    return out;
  }
  /* words: then (try data-next first), alts (try data-alts first), hide, none, remove, next, nextflex, missing, empty, is-empty, fig-empty, awaiting, ph, flag, circuit, figure, text */
  function failed(i) {
    var d = i.dataset, W = (d.fail || '').split(' '), p = i.parentNode, n = i.nextElementSibling, f, k; if (!d.fail || !p) return;
    if (W[0] === 'then' && d.next) { var s = d.next; delete d.next; if (d.nextClass) i.classList.add(d.nextClass); i.src = s; return; }
    if (W[0] === 'alts') { k = (d.alts || '').split('|').filter(Boolean); if (k.length) { d.alts = k.slice(1).join('|'); i.src = k[0]; return; } }
    if (d.fail === 'circuit') { if (window.circuitPhotoFail) window.circuitPhotoFail(i); return; }
    i.removeAttribute('data-fail');
    W.forEach(function (w) {
      if (w === 'hide') i.hidden = true; else if (w === 'none') i.style.display = 'none'; else if (w === 'next') { if (n) n.hidden = false; } else if (w === 'nextflex') { if (n) n.style.display = 'flex'; }
      else if (w === 'missing') (i.closest('.ath-portrait') || p).classList.add('missing'); else if (w === 'empty' || w === 'is-empty') p.classList.add(w); else if (w === 'fig-empty') { f = i.closest('figure'); if (f) f.classList.add('empty'); }
      else if (w === 'awaiting') { f = i.closest('figure'); if (f) f.classList.add('awaiting'); i.src = 'images/countries/awaiting-photo.svg'; } else if (w === 'ph') { f = document.createElement('div'); f.className = 'ph'; p.replaceChildren(f); }
      else if (w === 'flag') { f = document.createElement('div'); f.className = d.flagClass || 'flag'; f.textContent = d.emoji || ''; if (d.title) f.title = d.title; i.replaceWith(f); } else if (w === 'text') p.textContent = d.text || ''; else if (w === 'figure') { if (window.lllAwaitingFigure) i.outerHTML = window.lllAwaitingFigure(i.getAttribute('src')); } else if (w === 'remove') i.remove();
    });
  }
  function pictures() {
    document.addEventListener('error', function (e) { var i = e.target; if (i && i.tagName === 'IMG' && i.dataset.fail) failed(i); }, true);
    /* a picture that failed before it was put into the page has no error event here any more */
    new MutationObserver(function (L) { L.forEach(function (m) { m.addedNodes.forEach(function (x) { if (x.nodeType !== 1) return; var A = x.tagName === 'IMG' ? [x] : x.querySelectorAll('img[data-fail]'); Array.prototype.forEach.call(A, function (i) { if (i.dataset.fail && i.loading !== 'lazy' && i.complete && i.getAttribute('src') && !i.naturalWidth) setTimeout(function () { if (i.isConnected && i.dataset.fail && i.complete && !i.naturalWidth) failed(i); }, 0); }); }); }); }).observe(document.documentElement, { childList: true, subtree: true });
  }
  paramHygiene(); searchHygiene(); pictures();
  window.LLLSecurity = { clean: clean, cleanState: cleanState };
})();
