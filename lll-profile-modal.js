/* Full-screen profile layers with scroll restoration.
   - Profile cards (dialogs, modal overlays and inline profile panels) open as a full-viewport reading layer.
   - Closing a layer, the in-layer Back button, the Escape key or the browser Back button returns the visitor to the exact
     scroll position they left, and layered cards share one history entry so Back steps out of the layer, not off the page. */
(function () {
  'use strict';
  if (window.LLLProfile) return;
  var root = document.documentElement;
  var PANELS = '#mich-profile,#pl-detail,#mich-world-detail,[id$="-team-detail"],#mich-atlas-detail,#h41-chef-detail,#cs-case,#hl-card';
  var MODALS = 'dialog.fig-modal[open],.pt-modal:not([hidden]),.ath-modal:not([hidden]),.bx-modal:not([hidden]),.lllx-modal:not([hidden])';
  var layers = [], saved = 0, lastY = window.pageYOffset || 0, pushed = false, skipPop = 0;

  window.addEventListener('scroll', function () { if (!layers.length) lastY = window.pageYOffset; }, { passive: true });

  function restore() {
    var y = saved, go = function () { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); };
    go(); requestAnimationFrame(go); setTimeout(go, 120);
  }
  function opened(el) {
    if (layers.indexOf(el) >= 0) return;
    if (!layers.length) {
      saved = lastY; root.classList.add('lll-profile-lock');
    }
    layers.push(el);
  }
  function closed(el) {
    var i = layers.indexOf(el); if (i < 0) return; layers.splice(i, 1);
    if (!layers.length) {
      root.classList.remove('lll-profile-lock'); restore();
    }
  }
  function bar(el) {
    var old = el.querySelector(':scope > .lll-profile-bar'); if (old) old.remove();
    var b = document.createElement('div'); b.className = 'lll-profile-bar';
    b.innerHTML = '<button type="button" class="lll-pb-back" aria-label="Back to the page, at the same place">← Back to page</button><button type="button" class="lll-pb-close" aria-label="Close profile">×</button>';
    el.insertBefore(b, el.firstChild);
  }
  function host(el, on) {                       // lift any stacking-context ancestor above the site header
    for (var a = el.parentElement; a && a !== document.body; a = a.parentElement) a.classList.toggle('lll-profile-host', on);
  }
  function openPanel(el) {
    el.hidden = false; el.classList.add('lll-profile-open'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    if (!el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby')) el.setAttribute('aria-label', 'Profile');
    host(el, true); bar(el); el.scrollTop = 0; opened(el);
    var h = el.querySelector('h1,h2,h3,h4'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) {} }
  }
  function closeLayer(el, fromPop) {
    if (el.matches && el.matches(PANELS)) { el.classList.remove('lll-profile-open'); host(el, false); el.hidden = true; closed(el); return; }
    if (el.tagName === 'DIALOG') { try { el.close(); } catch (e) {} closed(el); return; }
    var x = el.querySelector('[data-ath-close],.fig-close,.bx-close,.pt-close,.bd-x,[aria-label="Close"]');
    if (x) x.click(); else el.hidden = true;
    closed(el);
  }

  /* inline profile panels: the modules that used to scroll them into view now open them as a layer */
  var orig = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function () {
    if (this.matches && this.matches(PANELS) && (this.children.length || this.textContent.trim())) { openPanel(this); return; }
    return orig.apply(this, arguments);
  };

  document.addEventListener('click', function (e) {
    var panel = e.target.closest && e.target.closest('.lll-profile-open');
    if (panel && e.target.closest('.lll-pb-back,.lll-pb-close')) { e.preventDefault(); closeLayer(panel); return; }
    var back = e.target.closest && e.target.closest('[data-back]');           // an in-card Back that hides the panel
    if (back && panel) { setTimeout(function () { if (panel.hidden) { panel.classList.remove('lll-profile-open'); host(panel, false); closed(panel); } }, 0); }
  }, true);

  /* Team profile card -> athlete: clicking a driver or player inside an open team (or other) profile layer closes that layer first,
     then the athlete's own card opens straight away, so cards never stack and Back returns to the original scroll position. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-ath]');
    if (!a || a.closest('.ath-modal')) return;
    var layer = a.closest('.lll-profile-open,dialog[open],.pt-modal:not(.ath-modal):not([hidden]),.lllx-modal:not([hidden]),.bx-modal:not([hidden])');
    if (layer) closeLayer(layer);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    var top = layers[layers.length - 1]; if (top && top.matches && top.matches(PANELS)) { e.preventDefault(); closeLayer(top); }
  });

  /* modals the page opens itself: track their open/close so scroll is restored */
  var pend = 0;
  function sync() {
    pend = 0;
    var now = Array.prototype.slice.call(document.querySelectorAll(MODALS));
    now.forEach(function (el) { if (layers.indexOf(el) < 0) opened(el); });
    layers.slice().forEach(function (el) {
      var isPanel = el.matches && el.matches(PANELS);
      var open = isPanel ? (el.classList.contains('lll-profile-open') && !el.hidden) : (now.indexOf(el) >= 0 && document.contains(el));
      if (!open) { if (isPanel) { el.classList.remove('lll-profile-open'); host(el, false); } closed(el); }
    });
  }
  function queue() { if (!pend) pend = requestAnimationFrame(sync); }
  function start() {
    new MutationObserver(queue).observe(document.body, { attributes: true, attributeFilter: ['hidden', 'open'], subtree: true, childList: true });
    sync();
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.LLLProfile = { layers: function () { return layers.length; }, close: function () { layers.slice().forEach(function (l) { closeLayer(l); }); } };
})();
