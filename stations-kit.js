/* Shared helpers for wing stations (Explorer Game Mode). Progress lives in lll_explorer_v1 under rooms[<station>]. */
(function () {
  'use strict';
  var X = window.LLLX; if (!X) return;
  var esc = X.esc;
  function mount(id, html, where) {
    var old = document.getElementById(id); if (old) old.remove();
    var s = document.createElement('section'); s.id = id; s.className = 'st-sec'; s.setAttribute('aria-label', id); s.innerHTML = html;
    var m = (where && document.querySelector(where)) || document.querySelector('main') || document.body;
    m.appendChild(s); return s;
  }
  function get(station) { var st = X.load(); st.rooms = st.rooms || {}; return st.rooms[station] || (st.rooms[station] = {}); }
  function set(station, obj) { var st = X.load(); st.rooms = st.rooms || {}; st.rooms[station] = obj; X.save(); }
  function list(station, key) { var o = get(station); return Array.isArray(o[key]) ? o[key] : []; }
  function add(station, key, val) { var o = get(station), a = Array.isArray(o[key]) ? o[key] : []; if (a.indexOf(val) < 0) { a.push(val); o[key] = a; set(station, o); return true; } return false; }
  function award(id, icon, title, sub, note) { if (X.hasTrophy(id)) return false; X.addTrophy({ id: id, kind: 'station', icon: icon, title: title, sub: sub, note: note || '' }); return true; }
  function head(icon, title, lede) { return '<h2>' + icon + ' ' + esc(title) + '</h2><p class="st-lede">' + lede + '</p>'; }
  window.LLLS = { mount: mount, get: get, set: set, list: list, add: add, award: award, head: head, esc: esc };
})();
