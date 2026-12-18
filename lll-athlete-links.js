/* T8cc: every person-name cell in the F1, Tour de France, WRC, MotoGP, chess and Olympics rooms opens the full-screen Personal Profile Card.
   Table cells under a person column (Driver, Rider, Winner, Champion, Runner-up…) and any exact match of a person already known to the site
   are wrapped in <button class="ath-name-link" data-ath="..." data-ath-name="...">, which athletes.js already handles. */
(function () {
  'use strict';
  var path = (location.pathname.split('/').pop() || '').replace('.html', '');
  var SPORT = { nba: 'nba', nfl: 'nfl', mlb: 'mlb', f1: 'f1', 'tour-de-france': 'tdf', 'world-rally': 'wrc', motogp: 'moto', chess: 'chess', olympics: 'oly', 'motogp-heritage': 'moto', 'mexico-city-2026': 'f1' }[path];
  if (!SPORT) return;
  var PERSON_COL = /^(drivers?|riders?|winners?|champions?|drivers['’]? champion|riders['’]? champion|runners?-up|second|third|athletes?|name|player|mvp|finals mvp|super bowl mvp|challenger|world champion|champion \(.*\)|winner \(.*\))$/i;
  if (/^(nba|nfl|mlb)$/.test(SPORT)) PERSON_COL = /mvp/i; /* team sports: winner and runner-up columns are teams, only MVP columns are people */
  var BAD_COL = /team|constructor|country|nation|co-?driver|manufacturer|car|circuit|grand prix|race|stage/i;
  var STOP = /^(none|no result|no official winner|no champion|n\/a|tbd|not |no |cancelled|vacant|unknown|—|–|-|shared|abandoned|void|team |.*\b(team|racing|motors|gp|club)\b)/i;
  var NAME = /^[\p{L}][\p{L}.'’\- ]{2,44}$/u;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function isName(t) {
    if (!NAME.test(t) || STOP.test(t)) return false;
    var w = t.split(/\s+/); return w.length >= 2 && w.length <= 5;
  }
  var known = null;
  function registry() {
    if (known) return known; known = new Set();
    try { if (typeof ATHLETE_BIOS !== 'undefined') Object.keys(ATHLETE_BIOS).forEach(function (s) { Object.keys(ATHLETE_BIOS[s]).forEach(function (n) { known.add(n); }); }); } catch (e) {}
    try { (window.LLL_ATHLETE_DIRECTORY || []).forEach(function (a) { known.add(a.name); }); } catch (e) {}
    try { if (typeof F1_DRIVERS !== 'undefined' && F1_DRIVERS && F1_DRIVERS.drivers) Object.keys(F1_DRIVERS.drivers).forEach(function (n) { known.add(n); }); } catch (e) {}
    return known;
  }
  function wrap(el, name) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ath-name-link'; b.dataset.ath = SPORT; b.dataset.athName = name;
    b.title = 'Open ' + name + '’s profile card'; b.textContent = name;
    el.textContent = ''; el.appendChild(b);
  }
  function headerFor(td) {
    var tr = td.parentElement, i = Array.prototype.indexOf.call(tr.children, td), t = td.closest('table'); if (!t) return '';
    var th = t.querySelectorAll('thead th')[i]; if (!th) { var h = t.querySelector('tr th'); th = h && h.parentElement.children[i]; }
    return th ? th.textContent.replace(/[▲▼↑↓]/g, '').trim() : '';
  }
  var busy = false;
  function run() {
    if (busy) return; busy = true;
    try {
      var reg = registry();
      document.querySelectorAll('main td, main th[scope=row], #sports-panel td, .sport-body td').forEach(function (td) {
        if (td.closest('.ath-modal,dialog,.lll-profile-open') || td.querySelector('[data-ath],a,button')) return;
        var t = td.textContent.trim(); if (!t || td.children.length) return;
        var h = headerFor(td);
        if (isName(t) && ((PERSON_COL.test(h) && !BAD_COL.test(h)) || reg.has(t))) wrap(td, t);
      });
      document.querySelectorAll('main h3, main h4, main b, main strong').forEach(function (e) {
        if (e.closest('.ath-modal,dialog,.lll-profile-open,button,a') || e.querySelector('[data-ath]') || e.children.length) return;
        var t = e.textContent.trim(); if (reg.has(t)) wrap(e, t);
      });
    } finally { busy = false; }
  }
  var timer = 0;
  function queue() { clearTimeout(timer); timer = setTimeout(run, 150); }
  function start() { run(); new MutationObserver(queue).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  /* the F1 driver list loads lazily the first time a card opens; re-run when it arrives */
  window.addEventListener('lllx:athletes-ready', function () { known = null; queue(); });
})();
