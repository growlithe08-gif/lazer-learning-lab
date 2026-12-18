(function () {
  'use strict';
  var X = window.LLLX, M = window.LLL_MYTH || [], esc = X.esc, root = document.getElementById('myth-root');
  var CN = typeof COUNTRIES !== 'undefined' ? COUNTRIES : [], by = {}; CN.forEach(function (c) { by[c.code] = c; });
  var motif = 'all';
  function open(id) { var s = X.load(); s.rooms = s.rooms || {}; var r = s.rooms.myth = s.rooms.myth || {}; r.seen = r.seen || []; if (r.seen.indexOf(id) < 0) { r.seen.push(id); X.save(); } if (!X.hasTrophy('myth-first')) X.addTrophy({ id: 'myth-first', kind: 'myth', icon: '📜', title: 'First case file', sub: 'Mythology Index' }); if (r.seen.length >= M.length && !X.hasTrophy('myth-all')) X.addTrophy({ id: 'myth-all', kind: 'myth', icon: '🐉', title: 'Keeper of epics', sub: 'All ' + M.length + ' traditions opened' }); }
  function render() {
    var labels = { creation: 'Creation myth', quest: 'Epic quest', creature: 'Legendary creature' }, keys = motif === 'all' ? ['creation', 'quest', 'creature'] : [motif];
    root.innerHTML = '<div class="st-bar" role="group" aria-label="Compare motif">' + ['all', 'creation', 'quest', 'creature'].map(function (k) { return '<button type="button" class="st-btn' + (motif === k ? ' on' : '') + '" data-m="' + k + '">' + (k === 'all' ? 'All motifs' : labels[k]) + '</button>'; }).join('') + '</div>' +
      '<div class="my-wrap"><table class="my-table"><thead><tr><th>Tradition</th>' + keys.map(function (k) { return '<th>' + labels[k] + '</th>'; }).join('') + '</tr></thead><tbody>' + M.map(function (m) { return '<tr><th scope="row">' + esc(m.n) + '</th>' + keys.map(function (k) { return '<td>' + esc(m[k]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
      '<h2>Case files</h2><div class="my-grid">' + M.map(function (m) { var cs = m.cn.filter(function (c) { return by[c]; });
        return '<details class="lllx-card my-card" data-id="' + m.id + '"><summary><strong>' + esc(m.n) + '</strong> · ' + esc(m.region) + '</summary><p><strong>Key sources:</strong> ' + esc(m.sources) + '</p><p><strong>Creation:</strong> ' + esc(m.creation) + '</p><p><strong>Quest:</strong> ' + esc(m.quest) + '</p><p><strong>Creatures:</strong> ' + esc(m.creature) + '</p>' + (m.care ? '<p class="st-note">' + esc(m.care) + '</p>' : '') +
          '<p><strong>Atlas:</strong> ' + (cs.length ? cs.map(function (c) { return '<a href="countries.html#' + c + '">' + by[c].flag + ' ' + esc(by[c].name) + '</a>'; }).join(' · ') : 'Not yet sourced') + '</p>' +
          '<p><strong>Gallery &amp; Library:</strong> ' + ((m.art.length || m.lib.length) ? m.art.map(function (a) { return '<a href="gallery.html">' + esc(a) + '</a>'; }).concat(m.lib.map(function (a) { return '<a href="library.html">' + esc(a) + '</a>'; })).join('<br>') : 'Not yet sourced: no matching artwork or book in our collection.') + '</p></details>'; }).join('') + '</div>';
  }
  root.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (b) { motif = b.dataset.m; render(); } });
  root.addEventListener('toggle', function (e) { if (e.target.open && e.target.dataset.id) open(e.target.dataset.id); }, true);
  render();
})();
