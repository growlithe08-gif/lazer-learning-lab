/* Airline Alliances room (Wing 12). Reads window.LLL_AIR (airline-alliances-data.js, written by
   scripts/t33p3/prep_airline_alliances.py from saved Wikipedia and oneworld.com reads). Fields a source does not
   state are left out of the page; nothing is filled in. */
(function () {
  'use strict';
  var D = window.LLL_AIR; if (!D) return;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var A = D.alliances, BY = {}; A.forEach(function (a) { BY[a.id] = a; a.f = {}; a.facts.forEach(function (p) { a.f[p[0]] = p[1]; }); });
  var ul = function (xs, cls) { return xs && xs.length ? '<ul class="' + (cls || 'aa-list') + '">' + xs.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; };
  var paras = function (xs) { return (xs || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); };

  /* ---------- side-by-side cards ---------- */
  var SHOW = ['Launched', 'Headquarters', 'Full members', 'Airports served', 'Countries served', 'Passengers a year (millions)', 'Combined fleet', 'Slogan'];
  $('aa-cards').innerHTML = A.map(function (a) {
    return '<article class="aa-card aa-' + a.id + '"><h3>' + esc(a.name) + '</h3><dl>' + SHOW.filter(function (k) { return a.f[k]; }).map(function (k) {
      return '<div><dt>' + esc(k) + '</dt><dd>' + esc(a.f[k]) + '</dd></div>'; }).join('') + '</dl>' +
      '<button type="button" class="aa-open" data-open="' + a.id + '">Open the ' + esc(a.name) + ' dossier</button></article>';
  }).join('');

  /* ---------- compare bars ---------- */
  var METRICS = [['Full members', 'Full members'], ['Airports served', 'Airports served'], ['Countries served', 'Countries served'],
                 ['Passengers a year (millions)', 'Passengers a year (millions)'], ['Combined fleet', 'Combined fleet (aircraft)']];
  var num = function (v) { var m = String(v || '').replace(/,/g, '').match(/\d+(\.\d+)?/); return m ? +m[0] : null; };
  $('aa-metrics').innerHTML = METRICS.map(function (m, i) { return '<button type="button" class="aa-mt" data-m="' + i + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + esc(m[1]) + '</button>'; }).join('');
  function bars(i) {
    var k = METRICS[i][0], have = A.filter(function (a) { return num(a.f[k]) != null; }), max = Math.max.apply(null, have.map(function (a) { return num(a.f[k]); }));
    $('aa-bars').innerHTML = have.map(function (a) {
      return '<div class="aa-bar aa-' + a.id + '"><span class="aa-bn">' + esc(a.name) + '</span><span class="aa-bt"><span class="aa-bf" style="--w:' + (num(a.f[k]) / max).toFixed(4) + '"></span></span><span class="aa-bv">' + esc(a.f[k]) + '</span></div>';
    }).join('');
    var miss = A.filter(function (a) { return have.indexOf(a) < 0; }).map(function (a) { return a.name; });
    $('aa-bars-note').textContent = 'Figures as each alliance\'s Wikipedia infobox gives them.' + (miss.length ? ' The ' + miss.join(' and ') + ' article gives no figure for this, so it is not drawn.' : '');
    [].forEach.call(document.querySelectorAll('.aa-mt'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-m') == i ? 'true' : 'false'); });
    if (!RM) requestAnimationFrame(function () { $('aa-bars').classList.add('go'); }); else $('aa-bars').classList.add('go');
  }
  $('aa-metrics').addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; $('aa-bars').classList.remove('go'); void $('aa-bars').offsetWidth; bars(+b.getAttribute('data-m')); });
  bars(0);

  /* ---------- dossier ---------- */
  var KIND = { found: 'Founding member', join: 'Joined', leave: 'Left', suspend: 'Suspended', future: 'Announced to join', partner: 'Partner' };
  function table(cols, rows, cls) {
    return '<div class="rm-tablewrap aa-tw" tabindex="0" role="region" aria-label="' + esc(cols[0]) + ' table, scrolls sideways"><table class="' + (cls || '') + '"><thead><tr>' + cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c, j) { return j ? '<td>' + esc(c) + '</td>' : '<th scope="row">' + esc(c) + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function sec(id, h, body) { return body ? '<section class="aa-sub" id="' + id + '"><h3>' + esc(h) + '</h3>' + body + '</section>' : ''; }
  function memberRows(a) {
    var ow = a.id === 'oneworld';
    var cols = ['Airline', 'Joined', 'Affiliates flying under it'].concat(ow ? ['Destinations (oneworld.com)', 'Countries/territories (oneworld.com)'] : []);
    var rows = a.members.map(function (m) { return [m.n + (m.f ? ' ★' : ''), m.j, m.a].concat(ow ? [m.dest || '', m.ctry || ''] : []); });
    return '<p class="aa-fine">★ founding member. ' + a.members.length + ' full members.</p>' + table(cols, rows, 'aa-mem');
  }
  function formerRows(a) {
    var f = (a.suspended || []).map(function (x) { return [x.n, x.j, x.x, 'Suspended. ' + x.note]; }).concat(a.former.map(function (x) { return [x.n, x.j, x.x, x.note]; }));
    return f.length ? table(['Airline', 'Joined', 'Left or suspended', 'What happened'], f) : '';
  }
  function logHtml(a) {
    var years = {}; a.log.forEach(function (e) { (years[e.y] = years[e.y] || []).push(e); });
    return '<div class="aa-logf" role="group" aria-label="Filter the log">' + [['all', 'Everything'], ['join', 'Joins'], ['leave', 'Exits and suspensions'], ['partner', 'Partners and announced']].map(function (f, i) {
      return '<button type="button" data-lf="' + f[0] + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + f[1] + '</button>'; }).join('') + '</div>' +
      '<ol class="aa-log">' + Object.keys(years).sort().map(function (y) {
        return '<li class="aa-yr"><span class="aa-y">' + y + '</span><ul>' + years[y].map(function (e) {
          var g = e.k === 'found' || e.k === 'join' ? 'join' : e.k === 'leave' || e.k === 'suspend' ? 'leave' : 'partner';
          return '<li class="aa-ev k-' + e.k + '" data-g="' + g + '"><b>' + esc(KIND[e.k]) + '</b> ' + esc(e.n) + (e.d && e.d != y ? ' <time>' + esc(e.d) + '</time>' : '') + (e.why ? '<small>' + esc(e.why) + '</small>' : '') + '</li>';
        }).join('') + '</ul></li>';
      }).join('') + '</ol>';
  }
  function dossier(a) {
    var c = a.count;
    var h = '<div class="aa-lede">' + paras(a.lede) + '<dl class="aa-facts">' + a.facts.map(function (p) { return '<div><dt>' + esc(p[0]) + '</dt><dd>' + esc(p[1]) + '</dd></div>'; }).join('') + '</dl></div>' +
      '<nav class="aa-toc" aria-label="In this dossier">' + [['run', 'How it is run'], ['gain', 'What it offers'], ['duty', 'What members commit to'], ['join', 'How an airline joins'], ['mem', 'Members'], ['log', 'Accession log'], ['his', 'History']].map(function (t) {
        return '<a href="#aa-' + a.id + '-' + t[0] + '">' + t[1] + '</a>'; }).join('') + '</nav>' +
      sec('aa-' + a.id + '-run', 'How it is run', ul(a.run)) +
      sec('aa-' + a.id + '-gain', 'What it offers travellers and member airlines', ul(a.gain)) +
      sec('aa-' + a.id + '-duty', 'What members commit to', ul(a.duty)) +
      sec('aa-' + a.id + '-join', 'How an airline joins', ul(a.join)) +
      sec('aa-' + a.id + '-mem', 'Current members', memberRows(a) +
        (c ? '<div class="aa-count"><h4>15 members, or 16?</h4><p>' + esc(c.wiki) + '</p><p>' + esc(c.note) + '</p><p>' + esc(c.pal) + '</p><p>' + esc(c.page) + '</p></div>' : '') +
        (a.future && a.future.length ? '<p class="aa-fine">Announced to join: ' + esc(a.future.map(function (f) { return f.n + ' (' + f.j + ')'; }).join(', ')) + '.</p>' : '') +
        (a.partners ? '<h4>Partners that are not full members</h4>' + table(['Partner', 'Joined', 'Kind'], a.partners.map(function (p) { return [p.n, p.j, p.k]; })) : '')) +
      (a.tiers ? sec('aa-' + a.id + '-tier', 'Shared status tiers', '<p>' + esc(a.tierNote) + '</p>' + table(a.tiers.cols, a.tiers.rows)) : '') +
      (a.colocation ? sec('aa-' + a.id + '-co', 'Shared terminals (co-locations)', table(a.colocation.cols, a.colocation.rows)) : '') +
      (a.cargo ? sec('aa-' + a.id + '-cargo', 'SkyTeam Cargo', paras(a.cargo)) : '') +
      sec('aa-' + a.id + '-log', 'Accession log', logHtml(a)) +
      sec('aa-' + a.id + '-his', 'History', a.history.map(function (e) { return '<h4>' + esc(e.h) + '</h4>' + paras(e.p); }).join('')) +
      sec('aa-' + a.id + '-old', 'Former and suspended members', formerRows(a)) +
      sec('aa-' + a.id + '-liv', 'Livery and logo', paras(a.livery)) +
      (a.award && a.award.length ? sec('aa-' + a.id + '-aw', 'Recognition', paras(a.award)) : '') +
      (a.awards ? sec('aa-' + a.id + '-aw', 'Awards', table(['Year', 'Organisation', 'Award'], a.awards)) : '') +
      '<p class="aa-cite">Adapted from the English Wikipedia article <a href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">' + esc(a.name === 'oneworld' ? 'Oneworld' : a.name) + '</a> (CC BY-SA 4.0), revision ' + esc(a.rev) + ' of ' + esc(a.mod) + ', read ' + esc(D.read) + '.' +
      (a.id === 'oneworld' ? ' Destination and country counts per airline from <a href="' + esc(D.owPage) + '" target="_blank" rel="noopener noreferrer">oneworld.com/members</a>.' : '') + ' Disputes between member airlines are not reproduced.</p>';
    return h;
  }
  var cur = null;
  $('aa-tabs').innerHTML = A.map(function (a) { return '<button type="button" role="tab" id="aa-tab-' + a.id + '" aria-controls="aa-panel" aria-selected="false" data-tab="' + a.id + '" class="aa-' + a.id + '">' + esc(a.name) + '</button>'; }).join('');
  function show(id, scroll) {
    var a = BY[id]; if (!a || cur === id) { if (scroll) $('aa-dos-h').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); return; }
    cur = id; var p = $('aa-panel');
    [].forEach.call(document.querySelectorAll('[data-tab]'), function (b) { var on = b.getAttribute('data-tab') === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    p.setAttribute('aria-labelledby', 'aa-tab-' + id); p.className = 'aa-panel aa-' + id;
    p.classList.remove('in'); p.innerHTML = dossier(a); void p.offsetWidth; p.classList.add('in');
    if (scroll) $('aa-dos-h').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  }
  $('aa-tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) show(b.getAttribute('data-tab')); });
  $('aa-tabs').addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var ids = A.map(function (a) { return a.id; }), i = ids.indexOf(cur) + (e.key === 'ArrowRight' ? 1 : -1);
    i = (i + ids.length) % ids.length; show(ids[i]); $('aa-tab-' + ids[i]).focus(); e.preventDefault();
  });
  $('aa-cards').addEventListener('click', function (e) { var b = e.target.closest('[data-open]'); if (b) show(b.getAttribute('data-open'), true); });
  $('aa-panel').addEventListener('click', function (e) {
    var b = e.target.closest('[data-lf]'); if (!b) return;
    var f = b.getAttribute('data-lf'), box = b.closest('.aa-sub');
    [].forEach.call(box.querySelectorAll('[data-lf]'), function (x) { x.setAttribute('aria-pressed', x === b); });
    [].forEach.call(box.querySelectorAll('.aa-ev'), function (li) { li.hidden = f !== 'all' && li.getAttribute('data-g') !== f; });
    [].forEach.call(box.querySelectorAll('.aa-yr'), function (y) { y.hidden = !y.querySelector('.aa-ev:not([hidden])'); });
  });
  var start = (location.hash || '').replace('#', ''); show(BY[start] ? start : 'star');

  /* ---------- airline finder ---------- */
  var IDX = [];
  A.forEach(function (a) {
    a.members.forEach(function (m) {
      IDX.push([m.n, a.name, (m.f ? 'Founding member' : 'Full member') + ', joined ' + m.j]);
    });
    a.members.forEach(function (m) { if (m.a) IDX.push([m.a, a.name, 'Affiliate(s) flying under ' + m.n]); });
    (a.partners || []).forEach(function (p) { IDX.push([p.n, a.name, p.k + ' since ' + p.j]); });
    (a.future || []).forEach(function (p) { IDX.push([p.n, a.name, 'Announced to join (' + p.j + ')']); });
    (a.suspended || []).forEach(function (p) { IDX.push([p.n, a.name, 'Suspended since ' + p.x + '. ' + p.note]); });
    a.former.forEach(function (p) { IDX.push([p.n, a.name, 'Former member' + (p.j ? ', ' + p.j : '') + (p.x ? ' to ' + p.x : '') + (p.note ? '. ' + p.note : '')]); });
    (a.formerAff || []).forEach(function (p) { IDX.push([p.n, a.name, 'Former affiliate' + (p.of ? ' of ' + p.of : '') + (p.j ? ', ' + p.j : '') + (p.x ? ' to ' + p.x : '') + (p.note ? '. ' + p.note : '')]); });
  });
  var fold = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  $('aa-q').addEventListener('input', function () {
    var q = fold(this.value.trim());
    if (q.length < 2) { $('aa-hits').innerHTML = ''; return; }
    var hits = IDX.filter(function (r) { return fold(r[0]).indexOf(q) >= 0; }).slice(0, 24);
    $('aa-hits').innerHTML = hits.length ? hits.map(function (r) { return '<li><b>' + esc(r[0]) + '</b> <span class="aa-al">' + esc(r[1]) + '</span><small>' + esc(r[2]) + '</small></li>'; }).join('')
      : '<li class="aa-none">No airline by that name appears in the three alliance articles read for this room.</li>';
  });

  /* ---------- why alliances exist ---------- */
  var W = D.why;
  $('aa-why').innerHTML = '<div>' + paras(W.lede) + '</div><div class="aa-two"><div><h3>What alliances bring</h3>' + ul(W.gain) + '</div><div><h3>What they can cost travellers</h3>' + ul(W.cost) + '</div></div>' +
    '<h3>How alliances began</h3>' + ul(W.origin, 'aa-list aa-timeline') +
    '<p class="aa-cite">Adapted from the English Wikipedia article <a href="' + esc(W.url) + '" target="_blank" rel="noopener noreferrer">Airline alliance</a> (CC BY-SA 4.0), revision ' + esc(W.rev) + ' of ' + esc(W.mod) + ', read ' + esc(D.read) + '.</p>';

  /* ---------- other alliances ---------- */
  $('aa-others').innerHTML = D.others.map(function (o) {
    return '<article class="aa-oth"><h3>' + esc(o.n) + ' <small>' + esc(o.state) + '</small></h3><p>' + esc(o.about) + '</p><h4>' + esc(o.intro) + '</h4>' + ul(o.members) + (o.former.length ? '<h4>Former members</h4>' + ul(o.former) : '') + (o.end ? '<p class="aa-fine">' + esc(o.end) + '</p>' : '') + '</article>';
  }).join('');

  /* ---------- sources ---------- */
  $('aa-src').innerHTML = A.map(function (a) { return '<li><a href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">Wikipedia: ' + esc(a.url.split('/').pop().replace(/_/g, ' ')) + '</a> (revision ' + esc(a.rev) + ')</li>'; }).join('') +
    '<li><a href="' + esc(W.url) + '" target="_blank" rel="noopener noreferrer">Wikipedia: Airline alliance</a> (revision ' + esc(W.rev) + ')</li>' +
    '<li><a href="' + esc(D.owPage) + '" target="_blank" rel="noopener noreferrer">oneworld: Members</a> (read ' + esc(D.read) + ')</li>';

  /* ---------- exploded view ---------- */
  var ex = $('aa-ex'), caps = ex.getAttribute('data-stages').split('|'), names = [].map.call(ex.querySelectorAll('.aa-st'), function (b) { return b.textContent.replace(/^\d+ · /, ''); });
  function stage(i) {
    [].forEach.call(ex.querySelectorAll('.aa-exi'), function (im) { im.classList.toggle('on', +im.getAttribute('data-st') === i); });
    [].forEach.call(ex.querySelectorAll('.aa-st'), function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-st') === i); });
    $('aa-exr').value = i; $('aa-exr').setAttribute('aria-valuetext', 'Step ' + (i + 1) + ' of 5: ' + names[i]);
    $('aa-excap').textContent = caps[i];
  }
  $('aa-exr').addEventListener('input', function () { stage(+this.value); });
  ex.addEventListener('click', function (e) { var b = e.target.closest('.aa-st'); if (b) stage(+b.getAttribute('data-st')); });
  stage(0);
})();
