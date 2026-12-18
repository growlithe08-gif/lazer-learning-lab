/* T8dk: trophies for four places that had none: Time Machine eras and plaques, Empires & Conquerors Explorer, the A-Z Wildlife Directory and the Hangar Registry.
   Every id here starts with "xa-" so it can never collide with another room's trophy. Progress is kept in the Explorer save (rooms.xa) through the shared stations kit.
   Nothing is awarded on page load: each trophy needs a real click, search, filter or profile view. Wing 05 Country Research Logs are not touched. */
(function () {
  'use strict';
  var S = window.LLLS; if (!S) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function A(id, icon, title, sub, note) { try { S.award(id, icon, title, sub, note); } catch (e) { } }
  function seen(key) { return S.list('xa', key); }
  function mark(key, val) { return S.add('xa', key, String(val)); }

  /* ---------- Time Machine: eras and numbered plaques ---------- */
  function eras() {
    var scene = $('.te-scene'); if (!scene) return;
    var sec = scene.closest('section') || document;
    var rail = $('[role="tablist"]', sec);
    var nEras = rail ? all('[role="tab"]', rail).length : 0;
    var TOTAL_PLAQUES = window.LLL_XA_PLAQUES || 32;
    document.addEventListener('click', function (ev) {
      if (!sec.contains(ev.target)) return;
      var sc = $('.te-scene', sec); if (!sc) return;
      var id = String(sc.id || '').replace(/^era-/, ''); if (!id) return;
      mark('eras', id);
      A('xa-era-first', '⏳', 'Era traveller', 'Time Machine eras', 'Stepped into a first era of the Time Machine.');
      var n = seen('eras').length;
      if (n >= 5) A('xa-era-5', '🧭', 'Halfway through time', 'Time Machine eras', 'Visited five of the ten eras.');
      if (nEras && n >= nEras) A('xa-era-all', '🌍', 'Every era visited', 'Time Machine eras', 'Visited all ' + nEras + ' eras.');
      var hot = ev.target.closest('.te-hot');
      if (hot) {
        mark('plaques', id + ':' + hot.getAttribute('data-k'));
        var p = seen('plaques').length;
        A('xa-plaque-first', '🔎', 'Plaque reader', 'Time Machine plaques', 'Opened a first numbered plaque in an era scene.');
        if (p >= 10) A('xa-plaque-10', '📜', 'Ten plaques read', 'Time Machine plaques');
        if (TOTAL_PLAQUES && p >= TOTAL_PLAQUES) A('xa-plaque-all', '🏛', 'Every plaque read', 'Time Machine plaques', 'Opened all ' + TOTAL_PLAQUES + ' numbered plaques.');
      }
    });
  }

  /* ---------- Empires & Conquerors Explorer ---------- */
  function empires() {
    var sec = document.getElementById('empires-explorer'); if (!sec) return;
    function total() { var s = $('#em-a', sec); return s ? s.options.length : 0; }
    function viewed(id) {
      if (!id) return; mark('empires', id);
      A('xa-emp-first', '👑', 'Empire scout', 'Empires & Conquerors Explorer', 'Opened a first empire on the map.');
      var n = seen('empires').length;
      if (n >= 5) A('xa-emp-5', '🗺', 'Five empires mapped', 'Empires & Conquerors Explorer');
      if (total() && n >= total()) A('xa-emp-all', '🌐', 'Every empire mapped', 'Empires & Conquerors Explorer', 'Opened all ' + total() + ' empires.');
    }
    function compare() {
      var a = $('#em-a', sec), b = $('#em-b', sec), m2 = $('#em-m2', sec);
      if (a && b && m2 && m2.getAttribute('aria-checked') === 'true' && a.value && b.value && a.value !== b.value) {
        mark('empires', a.value); mark('empires', b.value);
        A('xa-emp-compare', '⚔️', 'Rival empires', 'Empires & Conquerors Explorer', 'Compared two different empires side by side.');
      }
    }
    sec.addEventListener('click', function (ev) {
      var c = ev.target.closest('#em-chips [data-id], #em-bars [data-id]'); if (c) viewed(c.getAttribute('data-id'));
      setTimeout(compare, 0);
    });
    sec.addEventListener('change', function (ev) { if (ev.target.id === 'em-a' || ev.target.id === 'em-b') { viewed(ev.target.value); setTimeout(compare, 0); } });
  }

  /* ---------- A-Z Wildlife Directory ---------- */
  function az() {
    var path = (location.pathname.split('/').pop() || '');
    if (path === 'animal.html' || path === 'animal') {
      var m = /[?&]a=([^&]+)/.exec(location.search); if (!m) return;
      var slug = decodeURIComponent(m[1]);
      var tries = 0, t = setInterval(function () {
        tries++;
        if (document.querySelector('.az-profile, article.az-prof, .az-sheet, main article') && document.querySelector('h1')) {
          clearInterval(t);
          if (/not found|no such/i.test((document.querySelector('h1') || {}).textContent || '')) return;
          mark('az', slug); var n = seen('az').length;
          A('xa-az-first', '🐾', 'First profile', 'A–Z Wildlife Directory', 'Opened a first animal profile.');
          if (n >= 25) A('xa-az-25', '📖', 'Twenty-five profiles', 'A–Z Wildlife Directory');
          if (n >= 100) A('xa-az-100', '📚', 'A hundred profiles', 'A–Z Wildlife Directory');
          if (n >= 500) A('xa-az-500', '🦉', 'Five hundred profiles', 'A–Z Wildlife Directory');
        } else if (tries > 40) clearInterval(t);
      }, 150);
      return;
    }
    var root = document.getElementById('az-q') ? (document.getElementById('az-q').closest('section,main') || document) : null; if (!root) return;
    root.addEventListener('click', function (ev) {
      var b = ev.target.closest('.az-tab[data-l]'); if (!b) return;
      var L = b.getAttribute('data-l'); if (L === 'all') return;
      mark('azletters', L);
      var need = all('.az-tab[data-l]', root).filter(function (x) { return x.getAttribute('data-l') !== 'all'; }).length;
      A('xa-az-letter', '🔤', 'Letter explorer', 'A–Z Wildlife Directory', 'Opened a first letter of the directory.');
      if (need && seen('azletters').length >= need) A('xa-az-alphabet', '🔠', 'Whole alphabet', 'A–Z Wildlife Directory', 'Opened every letter of the directory.');
    });
    var q = document.getElementById('az-q');
    q.addEventListener('change', function () { if (q.value.trim().length >= 2 && document.querySelector('.az-cardlink')) A('xa-az-search', '🔍', 'Animal detective', 'A–Z Wildlife Directory', 'Searched the directory and found a match.'); });
    q.addEventListener('keyup', function (e) { if (e.key === 'Enter') q.dispatchEvent(new Event('change')); });
    var sel = document.getElementById('az-cat');
    if (sel) sel.addEventListener('change', function () { if (sel.value) A('xa-az-group', '🧬', 'Group sorter', 'A–Z Wildlife Directory', 'Filtered the directory by animal group.'); });
  }

  /* ---------- Hangar Registry ---------- */
  function registry() {
    var q = document.getElementById('rg-q'); if (!q) return;
    var root = q.closest('section,main') || document;
    root.addEventListener('click', function (ev) {
      var b = ev.target.closest('.az-tab[data-k]');
      if (b) {
        mark('regtabs', b.getAttribute('data-k'));
        var need = all('.az-tab[data-k]', root).length;
        A('xa-reg-first', '🛩', 'Registry reader', 'Hangar Registry', 'Opened a first registry table.');
        if (need && seen('regtabs').length >= need) A('xa-reg-all', '🗂', 'Whole registry', 'Hangar Registry', 'Opened every registry table.');
      }
      var d = ev.target.closest('a[href^="hangar.html#"]');
      if (d) A('xa-reg-deep', '🔧', 'Into the hangar', 'Hangar Registry', 'Followed a registry row to its deep entry.');
    });
    q.addEventListener('change', function () { if (q.value.trim().length >= 2 && !/Nothing matches/.test((document.querySelector('tbody') || {}).textContent || '')) A('xa-reg-search', '🔍', 'Registry searcher', 'Hangar Registry', 'Searched a registry and found a match.'); });
    q.addEventListener('keyup', function (e) { if (e.key === 'Enter') q.dispatchEvent(new Event('change')); });
    var f = document.getElementById('rg-f');
    if (f) f.addEventListener('change', function () { if (f.value) A('xa-reg-filter', '🎚', 'Registry filter', 'Hangar Registry', 'Narrowed a registry table with its filter.'); });
  }

  function go() { eras(); empires(); az(); registry(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 0); }); else setTimeout(go, 0);
})();
