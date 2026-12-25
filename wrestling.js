/* Wing 06 · Professional Wrestling Hall (wrestling.html), 23 Dec 2026.
   Data lives in wrestling/*.js (built by scripts/build_wrestling.py) and loads only when a section asks for it. */
(function () {
  'use strict';
  var W = window.LLL_WR = window.LLL_WR || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (n) { return Number(n).toLocaleString('en-GB'); };
  var loading = {};
  function load(name) {
    if (W[name]) return Promise.resolve(W[name]);
    if (loading[name]) return loading[name];
    loading[name] = new Promise(function (ok, bad) {
      var s = document.createElement('script'); s.src = 'wrestling/' + name + '.js'; s.async = true;
      s.onload = function () { ok(W[name]); }; s.onerror = function () { delete loading[name]; bad(new Error(name)); };
      document.head.appendChild(s);
    });
    return loading[name];
  }
  function wiki(a, label) { return a ? '<a href="https://en.wikipedia.org/wiki/' + esc(encodeURIComponent(a).replace(/%2F/g, '/')) + '" target="_blank" rel="noopener noreferrer">' + esc(label || 'Wikipedia') + '</a>' : ''; }
  function person(slug, label) { return slug ? '<a href="people.html#p/' + esc(slug) + '">' + esc(label || 'People registry') + '</a>' : ''; }
  function date(d) { if (!d) return ''; var p = d.split('-'); if (p.length < 3) return d; var m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+p[1] - 1]; return (+p[2]) + ' ' + m + ' ' + p[0]; }
  function lifespan(b, d) { return d ? date(b) + ' – ' + date(d) : (b ? 'b. ' + date(b) : ''); }

  /* ---------- roster ---------- */
  var I, letter = 'A', rows = [], shown = 0, PAGE = 100, allLoaded = false;
  function letters() {
    var box = $('#wr-letters'); if (!box) return;
    box.innerHTML = I.letters.map(function (l) { return '<button type="button" class="ar-chip" data-l="' + l + '" aria-pressed="' + (l === letter) + '">' + (l === '0' ? '#' : l) + '</button>'; }).join('') +
      '<button type="button" class="ar-chip" data-l="*" aria-pressed="false">All letters</button>';
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-l]'); if (b) pick(b.getAttribute('data-l')); });
  }
  function pick(l) {
    letter = l;
    [].forEach.call(document.querySelectorAll('#wr-letters [data-l]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-l') === l)); });
    $('#wr-count').textContent = 'Loading…';
    var names = l === '*' ? I.letters : [l];
    Promise.all(names.map(function (x) { return load('roster-' + x.toLowerCase()); })).then(function () {
      if (l === '*') allLoaded = true;
      rows = [].concat.apply([], names.map(function (x) { return W['roster-' + x.toLowerCase()] || []; }));
      filter();
    }).catch(function () { $('#wr-count').textContent = 'This part of the roster did not load. Reload the page to try again.'; });
  }
  var filtered = [];
  function filter() {
    var q = ($('#wr-q').value || '').trim().toLowerCase(), sx = $('#wr-sex').value, t = $('#wr-tit').checked;
    filtered = rows.filter(function (r) {
      if (sx && r[5] !== sx) return false;
      if (t && !(r[11] && r[11].length)) return false;
      return !q || (r[1] + ' ' + r[2]).toLowerCase().indexOf(q) >= 0;
    });
    shown = 0; $('#wr-body').innerHTML = ''; more();
  }
  /* the birth or legal name is shown only when it says more than added middle names; it is always searchable */
  function legal(r) { var f = function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' '); }, a = f(r[1]), b = f(r[2]); if (!r[2] || !b[0]) return ''; return a.length > 1 && a.every(function (w) { return b.indexOf(w) >= 0; }) ? '' : a.join(' ') === b.join(' ') ? '' : r[2]; }
  function more() {
    var html = filtered.slice(shown, shown + PAGE).map(function (r) {
      var ht = r[7] ? r[7] + ' cm' : '', wt = r[8] ? r[8] + ' kg' : '';
      var tl = (r[11] || []).map(function (i) { return I.titles[i] ? I.titles[i][0] : ''; }).filter(Boolean);
      return '<tr><td><b>' + esc(r[1]) + '</b>' + (legal(r) ? '<br><small>Birth / legal name: ' + esc(legal(r)) + '</small>' : '') + '</td><td class="num">' + esc(lifespan(r[3], r[4])) + '</td><td>' + esc(r[6]) +
        '</td><td class="num">' + esc([ht, wt].filter(Boolean).join(' · ')) + '</td><td class="num">' + esc(r[9]) + '</td><td>' + (tl.length ? '<details><summary>' + tl.length + ' title' + (tl.length > 1 ? 's' : '') + '</summary>' + esc(tl.join(' · ')) + '</details>' : '') +
        '</td><td>' + [wiki(r[10]), person(r[12])].filter(Boolean).join(' · ') + '</td></tr>';
    }).join('');
    $('#wr-body').insertAdjacentHTML('beforeend', html);
    shown = Math.min(filtered.length, shown + PAGE);
    $('#wr-count').textContent = fmt(filtered.length) + ' wrestler' + (filtered.length === 1 ? '' : 's') + (filtered.length > shown ? ', showing ' + fmt(shown) : '');
    $('#wr-more').hidden = shown >= filtered.length;
  }

  /* ---------- championships catalogue ---------- */
  function titles() {
    var box = $('#wr-titles'); if (!box) return;
    var by = {}; I.titles.forEach(function (t, i) { (by[t[1]] = by[t[1]] || []).push([t, i]); });
    var order = Object.keys(by).sort(function (a, b) { return by[b].length - by[a].length; });
    box.innerHTML = order.map(function (p) {
      return '<details class="ar-acc"><summary>' + esc(p) + ' · ' + by[p].length + ' honours</summary><div class="ar-acc-body"><div class="ar-table-wrap"><table class="ar-table"><thead><tr><th scope="col">Championship or honour</th><th scope="col">Holders on record</th><th scope="col"></th></tr></thead><tbody>' +
        by[p].map(function (x) { return '<tr><td>' + esc(x[0][0]) + '</td><td class="num">' + fmt(x[0][2]) + '</td><td><button type="button" class="ar-chip" data-title="' + x[1] + '">Show holders</button></td></tr><tr hidden data-holders="' + x[1] + '"><td colspan="3"></td></tr>'; }).join('') +
        '</tbody></table></div></div></details>';
    }).join('');
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-title]'); if (!b) return;
      var i = +b.getAttribute('data-title'), row = box.querySelector('[data-holders="' + i + '"]');
      if (!row.hidden) { row.hidden = true; b.textContent = 'Show holders'; return; }
      b.textContent = 'Loading…';
      Promise.all(I.letters.map(function (x) { return load('roster-' + x.toLowerCase()); })).then(function () {
        var hs = [].concat.apply([], I.letters.map(function (x) { return W['roster-' + x.toLowerCase()] || []; })).filter(function (r) { return (r[11] || []).indexOf(i) >= 0; });
        row.firstChild.innerHTML = hs.map(function (r) { return r[10] ? wiki(r[10], r[1]) : esc(r[1]); }).join(' · ') || '<span class="ar-empty">No holder of this honour is in the roster files.</span>';
        row.hidden = false; b.textContent = 'Hide holders';
      });
    });
  }

  /* ---------- WWE Hall of Fame ---------- */
  function hof() {
    load('hof').then(function (H) {
      var years = H.map(function (r) { return r[0]; }).filter(function (y, i, a) { return a.indexOf(y) === i; }).sort(function (a, b) { return b - a; });
      var sel = $('#wr-hof-y'); sel.innerHTML = '<option value="">Every class</option>' + years.map(function (y) { return '<option>' + y + '</option>'; }).join('');
      function draw() {
        var y = sel.value, q = ($('#wr-hof-q').value || '').toLowerCase();
        var list = H.filter(function (r) { return (!y || String(r[0]) === y) && (!q || (r[2] + ' ' + r[3]).toLowerCase().indexOf(q) >= 0); });
        $('#wr-hof-count').textContent = fmt(list.length) + ' inductee' + (list.length === 1 ? '' : 's');
        $('#wr-hof-body').innerHTML = list.map(function (r) { return '<tr><td class="num">' + r[0] + '</td><td>' + esc(r[1]) + '</td><td><b>' + esc(r[2]) + '</b></td><td>' + esc(r[3] === 'None' || r[3] === 'N/A' ? '' : r[3]) + '</td><td>' + esc(r[4]) + '</td></tr>'; }).join('');
      }
      sel.addEventListener('change', draw); $('#wr-hof-q').addEventListener('input', draw); draw();
    });
  }

  /* ---------- featured profiles ---------- */
  var P = [];
  function profiles() {
    load('profiles').then(function (list) {
      P = list;
      $('#wr-prof').innerHTML = list.map(function (p, i) {
        var n = p.champ.reduce(function (a, c) { return a + c[1].length; }, 0);
        return '<button type="button" class="ar-card" data-p="' + i + '"><h3>' + esc(p.n) + '</h3><p>' + esc((p.facts.filter(function (f) { return f[0] === 'Billed from'; })[0] || ['', ''])[1]) + '</p>' +
          (p.style ? '<span class="ar-tag">' + esc(p.style) + '</span>' : '') + '<span class="ar-tag">' + n + ' championships and honours</span></button>';
      }).join('');
      $('#wr-prof').addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) open(P[+b.getAttribute('data-p')]); });
    });
  }
  function open(p) {
    var m = $('#wr-modal');
    $('#wr-m-body').innerHTML = '<h2 id="wr-m-title">' + esc(p.n) + '</h2>' + (p.style ? '<p><span class="ar-tag">Style: ' + esc(p.style) + '</span></p>' : '') +
      '<dl class="ar-dl">' + p.facts.map(function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd>'; }).join('') + '</dl>' +
      '<h3>Championships and accomplishments</h3>' + p.champ.map(function (c) { return '<details class="ar-acc"><summary>' + esc(c[0]) + ' · ' + c[1].length + '</summary><div class="ar-acc-body"><ul>' + c[1].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></details>'; }).join('') +
      (p.mma ? '<p class="ar-sub">' + esc(p.n) + ' also held a mixed martial arts title. MMA championships are listed in the <a href="' + esc(p.mma) + '">UFC Championship Room</a>.</p>' : '') +
      '<p class="ar-src">Source: ' + wiki(p.a, 'Wikipedia: ' + p.n) + (p.p ? ' · ' + person(p.p) : '') + ', read ' + esc(I.read) + '. Win–loss records are not published by an open source we can reach, so none are shown.</p>';
    m.hidden = false; $('.ar-close', m).focus();
  }
  function modal() {
    var m = $('#wr-modal'); if (!m) return;
    var last = null;
    document.addEventListener('focusin', function (e) { if (m.hidden && !m.contains(e.target)) last = e.target; });
    function close() { m.hidden = true; if (last && last.focus) last.focus(); }
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.ar-close')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) close(); });
  }

  /* ---------- styles and match encyclopedia ---------- */
  function matches() {
    load('matches').then(function (M) {
      $('#wr-styles').innerHTML = M.styles.map(function (s) {
        return '<tr><td><b>' + esc(s.name) + '</b></td><td>' + esc(s.d) + '</td><td>' + s.ex.map(function (x) { return x.a ? wiki(x.a, x.n) : esc(x.n); }).join(', ') + '</td></tr>';
      }).join('');
      $('#wr-cats').innerHTML = M.cats.map(function (c, ci) {
        return '<details class="ar-acc"' + (ci === 0 ? ' open' : '') + '><summary>' + esc(c.name) + ' · ' + c.types.length + ' match types</summary><div class="ar-acc-body">' + c.types.map(function (t) {
          return '<div class="ar-type"><h4>' + esc(t.n) + '</h4><dl class="ar-dl"><dt>Rules</dt><dd>' + esc(t.rules) + '</dd><dt>How to win</dt><dd>' + esc(t.win) + '</dd><dt>Set-up</dt><dd>' + esc(t.setup) + '</dd><dt>Origin</dt><dd>' + esc(t.origin) + '</dd></dl>' +
            (t.m || []).map(function (x) { return '<div class="ar-match"><b>' + esc(x.ev) + '</b> · ' + esc(x.d) + ' · ' + esc(x.p) + '<br>' + esc(x.who) + '<br>Winner: <b>' + esc(x.win) + '</b>. ' + esc(x.note) + ' <span class="ar-src">' + wiki(x.src.split('/wiki/')[1], 'event results') + '</span></div>'; }).join('') +
            '<p class="ar-src">' + wiki(t.src.split('/wiki/')[1], 'Source article') + '</p></div>';
        }).join('') + '</div></details>';
      }).join('');
    });
  }

  function facts() {
    $('#wr-facts').innerHTML = [['Wrestlers in the roster', I.total], ['Women', I.women], ['Men', I.men], ['Title holders', I.titleHolders], ['Championship categories', I.titles.length], ['Hall of Fame entries', I.hof]]
      .map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + fmt(f[1]) + '</dd></div>'; }).join('');
    $('#wr-read').textContent = I.read;
  }

  function start() {
    load('index').then(function (idx) {
      I = idx; facts(); letters(); titles(); modal();
      ['#wr-q', '#wr-sex', '#wr-tit'].forEach(function (s) { $(s).addEventListener(s === '#wr-q' ? 'input' : 'change', filter); });
      $('#wr-more').addEventListener('click', more);
      pick('A');
      var lazy = [['#wr-hof-sec', hof], ['#wr-prof-sec', profiles], ['#wr-enc-sec', matches]];
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); e.target._go(); } }); }, { rootMargin: '600px 0px' });
        lazy.forEach(function (x) { var el = $(x[0]); if (el) { el._go = x[1]; io.observe(el); } });
      } else lazy.forEach(function (x) { x[1](); });
    }).catch(function () { var c = $('#wr-count'); if (c) c.textContent = 'The roster index did not load. Reload the page to try again.'; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
