/* T9a: the full chef dossier inside the People Registry (people.html#p/<slug>).
   Loads the Lab's chef files only when a chef's page opens. Stars come from the sourced Michelin dataset match
   (michelin-chef-verified.js); a restaurant without a match reads Not in the Michelin dataset and is not counted. */
(function () {
  'use strict';
  var FILES = ['michelin-data.js', 'michelin-chef-extensions-2026-11-06.js', 'michelin-chef-extensions-2026-11-20.js', 'michelin-chef-verified.js', 'michelin-chef-research-2026-11-06.js'];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NYS = '<a class="lll-nys" href="policy.html#editorial-standard">Not in the Michelin dataset</a>';
  var state = 0, queue = [];
  function load(cb) {
    if (state === 2) return cb(); queue.push(cb); if (state) return; state = 1;
    (function next(i) {
      if (i === FILES.length) { state = 2; queue.splice(0).forEach(function (f) { f(); }); return; }
      var s = document.createElement('script'); s.src = FILES[i]; s.onload = s.onerror = function () { next(i + 1); }; document.head.appendChild(s);
    })(0);
  }
  function safeUrl(u) { return /^https:\/\//.test(u || '') ? u : ''; }
  function rankOf(id) {
    var R = window.MICHELIN_RESTAURANTS || [], V = window.MICHELIN_CHEF_VERIFIED || {}, t = {};
    R.forEach(function (r) { var v = V[r.id]; if (v && v.v && v.stars) { var x = t[r.chef] || (t[r.chef] = { n: 0, g: 0 }); x.n += v.stars; if (v.stars === 3) x.g++; } });
    var me = t[id]; if (!me) return null;
    var better = Object.keys(t).filter(function (k) { return t[k].n > me.n || (t[k].n === me.n && t[k].g > me.g); }).length;
    return { rank: better + 1, of: Object.keys(t).length, n: me.n, g: me.g };
  }
  function render(el) {
    var id = el.getAttribute('data-chef'), C = (window.MICHELIN_CHEFS || []).filter(function (c) { return c.id === id; })[0];
    if (!C) { el.innerHTML = '<p class="pp-fine">The chef file for this person could not be loaded.</p>'; return; }
    var V = window.MICHELIN_CHEF_VERIFIED || {}, RS = (window.MICHELIN_RESTAURANTS || []).filter(function (r) { return r.chef === id; });
    var RES = (window.LLL_MICHELIN_CHEF_RESEARCH || {})[id] || {};
    var rk = rankOf(id), h = '<div class="pp-chef-dossier">';
    h += '<dl class="pp-chef-facts"><div><dt>Nationality</dt><dd>' + (C.nationality ? esc(C.nationality) : NYS) + '</dd></div><div><dt>Born</dt><dd>' + (C.born && !/not yet/i.test(C.born) ? esc(C.born) : NYS) + '</dd></div>' +
      '<div><dt>Michelin stars matched</dt><dd>' + (rk ? rk.n + ' across ' + RS.filter(function (r) { return V[r.id] && V[r.id].v; }).length + ' restaurant' + (RS.length === 1 ? '' : 's') : NYS) + '</dd></div>' +
      '<div><dt>Chef leaderboard</dt><dd>' + (rk ? 'No. ' + rk.rank + ' of ' + rk.of + ' by total stars · <a href="michelin.html#leaderboards">Open the leaderboards</a>' : 'Not ranked') + '</dd></div></dl>';
    if (C.bio) h += '<p class="pp-chef-bio">' + esc(C.bio) + '</p>';
    h += '<h4>Restaurants</h4>';
    h += RS.length ? '<table class="pp-t"><thead><tr><th>Restaurant</th><th>City</th><th>Stars</th><th>Source</th></tr></thead><tbody>' + RS.map(function (r) {
      var v = V[r.id] || {}, u = safeUrl(v.url);
      return '<tr><td data-l="Restaurant">' + esc(r.name) + '</td><td data-l="City">' + esc(r.city) + ', ' + esc(r.country) + '</td><td data-l="Stars">' + (v.v ? '★'.repeat(v.stars) : NYS) + '</td><td data-l="Source">' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc((v.src || ['MICHELIN Guide'])[0]) + '</a>' : NYS) + '</td></tr>';
    }).join('') + '</tbody></table>' : '<p>' + NYS + ': no restaurant is matched to this chef in the Lab\'s files yet.</p>';
    var shows = (C.shows || []).map(function (s) { return '<li>' + esc(s.title) + (s.role ? ' · ' + esc(s.role) : '') + (s.note ? ' <small>' + esc(s.note) + '</small>' : '') + '</li>'; }).join('');
    if (shows) h += '<h4>Television and judging</h4><ul class="pp-chef-list">' + shows + '</ul>';
    var ms = (RES.milestones || []).map(function (m) { return '<li><b>' + esc(m.year) + '</b> ' + esc(m.event) + '</li>'; }).join('');
    if (ms) h += '<h4>Career milestones</h4><ul class="pp-chef-list">' + ms + '</ul>';
    var src = (RES.sources || []).map(safeUrl).filter(Boolean);
    if (src.length) h += '<p class="pp-fine">Sources: ' + src.map(function (u, i) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + (i + 1) + '</a>'; }).join(' · ') + '</p>';
    h += '<p class="pp-fine">Stars belong to restaurants, not chefs, and are the guide value at the dataset date, not a career total.</p></div>';
    el.innerHTML = h;
  }
  window.LLL_CHEF_DOSSIER = function (el) { load(function () { render(el); }); };
})();
