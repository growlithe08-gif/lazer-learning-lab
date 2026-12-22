/* Shared Syllabus search engine (T8cn): one index, used by the Directory bar and by the header "Syllabus ☰" search on every page.
   LLL_SYLLABUS_FIND(query) -> [{s,title,wing,href,why}] (every href is a real room / wing entrance / topic link). */
(function () {
  'use strict';
  var WINGS = [[1,"Cosmos & Astronomy"],[2,"Matter, Physics & Chemistry"],[3,"Wildlife, Fossils & Natural History"],[4,"Discovery, Computing & Innovation"],[5,"World & Cultures: 195 Nations"],[6,"Sports & Champions"],[7,"People & Legacies"],[8,"Library, Language & Connections"],[9,"At the Table"],[10,"Earth, Oceans & Climate"],[11,"Human Body, Mind & Medicine"],[12,"Engineering, Aviation & Megastructures"],[13,"Time Machine & Chronicles"],[14,"Visual Arts & World Museum of Antiquities"],[15,"Screen, Awards & Prizes"],[16,"Conquerors, Empires & Military History"],[17,"Global Brands & Industry"],[18,"Destinations & Journeys"],[19,"Motorsport, Cycling & Endurance"],[20,"Music, Theatre & Performing Arts"],[21,"Laws, Treaties & World Order"]];
  var fold = function (s) { s = String(s || ''); try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) {} return s.toLowerCase().replace(/[^a-z0-9&.+ ]+/g, ' ').replace(/\s+/g, ' ').trim(); };
  var frag = function (t) { return '#:~:text=' + encodeURIComponent(t.slice(0, 60)); };
  var ALIAS = { 'zoo': 'animals.html#station-zoo zoo aquarium species animals walk tram enclosure', 'f1': 'f1.html formula 1 grand prix', 'hangar': 'hangar.html hangar aerospace', 'awards': 'awards.html awards', 'michelin': 'michelin.html michelin', 'animals': 'animals.html animals', 'nobel': 'nobel-science-history.html nobel prize hall' };
  var wingOf = {};
  function ready() { return window.LLL_SYLLABUS_INDEX && window.LLL_SYLLABUS_INDEX.pages; }
  function find(raw, wingMap) {
    var IDX = window.LLL_SYLLABUS_INDEX || { pages: [], extra: [] }; wingMap = wingMap || wingOf;
    var q = fold(raw); if (q.length < 2) return [];
    var toks = q.split(' ').filter(Boolean), hit = function (txt) { var t = fold(txt); return toks.every(function (k) { return t.indexOf(k) >= 0; }); };
    var res = [], has = {}, add = function (r) { if (!has[r.href]) { has[r.href] = 1; res.push(r); } };
    WINGS.forEach(function (w) { var n = '0' + w[0], label = 'Wing ' + n + ' — ' + w[1]; if (hit('wing ' + n + ' wing ' + w[0] + ' ' + w[1] + ' entrance')) add({ s: 8, title: label, wing: '', href: 'wing-experiences.html?wing=' + w[0], why: 'Enter the wing' }); });
    IDX.pages.forEach(function (p) {
      var title = p.t || p.u, wing = wingMap[p.u] || '', tm = hit(title + ' ' + p.u.replace(/[-.]/g, ' ') + ' ' + (ALIAS[p.u.replace('.html', '')] || ''));
      if (tm) add({ s: (fold(title) === q || p.u.replace('.html', '') === q.replace(/ /g, '-')) ? 10 : 6, title: title, wing: wing, href: p.u, why: 'Open the room' });
      (p.h || []).forEach(function (h) { if (p.u === 'site-directory.html' && /^wing\s*\d/i.test(h[0])) return; if (hit(h[0])) add({ s: 4, title: title, wing: wing, href: p.u + (h[1] ? '#' + h[1] : frag(h[0])), why: 'Topic: ' + h[0] }); });
      if (!tm && hit(p.d || '')) add({ s: 2, title: title, wing: wing, href: p.u, why: 'About this room: ' + p.d.slice(0, 90) + (p.d.length > 90 ? '…' : '') });
    });
    (IDX.extra || []).forEach(function (e) { if (hit(e[1] + ' ' + e[3])) add({ s: 5, title: e[1], wing: wingMap[e[0]] || '', href: e[0] + (e[2] ? '#' + e[2] : ''), why: e[3] }); });
    var PH = { 'formula 1': 'f1.html|Formula 1', 'formula one': 'f1.html|Formula 1', 'f1 databank': 'f1.html#db|F1 Databank', 'people': 'people.html|People Registry', 'people registry': 'people.html|People Registry', 'oscars': 'oscars-ledger.html|Academy Awards Ledger', 'academy awards': 'oscars-ledger.html|Academy Awards Ledger' }, qq = toks.join(' ');
    if (PH[qq]) add({ s: 10, title: PH[qq].split('|')[1], wing: '', href: PH[qq].split('|')[0], why: 'Open the room' });
    Object.keys(ALIAS).forEach(function (k) { if (toks.length === 1 && toks[0] === k) { var h = ALIAS[k].split(' ')[0]; add({ s: 9, title: ALIAS[k].split(' ').slice(1).join(' ').replace(/^./, function (c) { return c.toUpperCase(); }), wing: '', href: h, why: 'Open the room' }); } });
    res.sort(function (a, b) { return b.s - a.s || a.title.localeCompare(b.title); });
    return res;
  }
  window.LLL_SYLLABUS_FIND = find; window.LLL_SYLLABUS_READY = ready; window.LLL_SYLLABUS_WINGS = wingOf;
  /* lazy loader for pages that do not ship the index */
  window.LLL_SYLLABUS_LOAD = function (cb) {
    if (ready()) return cb();
    var s = document.createElement('script'); s.src = 'syllabus-index.js'; s.onload = cb; s.onerror = cb; document.head.appendChild(s);
  };
})();
