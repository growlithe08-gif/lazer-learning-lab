/* T25 Simulation Arena: chess against a small computer opponent.
   Full rules of movement: castling, en passant, promotion (to a queen), check, checkmate, stalemate.
   Not implemented: the fifty-move and threefold-repetition draw rules. The engine is a 2-ply material search. */
(function () {
  'use strict';
  var W = 960, H = 540, SQ = 60, OX = 60, OY = 30;
  var V = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var GL = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙', k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  var white = function (p) { return p && p === p.toUpperCase(); };
  function start() {
    var b = [], r = 'rnbqkbnr'; for (var i = 0; i < 64; i++) b.push(null);
    for (var f = 0; f < 8; f++) { b[f] = r[f]; b[8 + f] = 'p'; b[48 + f] = 'P'; b[56 + f] = r[f].toUpperCase(); }
    return { b: b, turn: 'w', cs: { K: 1, Q: 1, k: 1, q: 1 }, ep: -1 };
  }
  function clone(p) { return { b: p.b.slice(), turn: p.turn, cs: { K: p.cs.K, Q: p.cs.Q, k: p.cs.k, q: p.cs.q }, ep: p.ep }; }
  function attacked(p, sq, byW) {
    var r = sq >> 3, c = sq & 7, b = p.b, i, d, k;
    var pr = byW ? r + 1 : r - 1; for (d = -1; d <= 1; d += 2) { if (pr >= 0 && pr < 8 && c + d >= 0 && c + d < 8) { k = b[pr * 8 + c + d]; if (k === (byW ? 'P' : 'p')) return true; } }
    var N = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]; for (i = 0; i < 8; i++) { var rr = r + N[i][0], cc = c + N[i][1]; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === (byW ? 'N' : 'n')) return true; }
    for (i = -1; i <= 1; i++) for (d = -1; d <= 1; d++) { if (!i && !d) continue; var rr2 = r + i, cc2 = c + d; if (rr2 >= 0 && rr2 < 8 && cc2 >= 0 && cc2 < 8 && b[rr2 * 8 + cc2] === (byW ? 'K' : 'k')) return true; }
    var dirs = [[1, 0, 'rq'], [-1, 0, 'rq'], [0, 1, 'rq'], [0, -1, 'rq'], [1, 1, 'bq'], [1, -1, 'bq'], [-1, 1, 'bq'], [-1, -1, 'bq']];
    for (i = 0; i < 8; i++) { var y = r + dirs[i][0], x = c + dirs[i][1]; while (y >= 0 && y < 8 && x >= 0 && x < 8) { k = b[y * 8 + x]; if (k) { if (white(k) === byW && dirs[i][2].indexOf(k.toLowerCase()) >= 0) return true; break; } y += dirs[i][0]; x += dirs[i][1]; } }
    return false;
  }
  function pseudo(p) {
    var out = [], b = p.b, W_ = p.turn === 'w';
    for (var s = 0; s < 64; s++) {
      var k = b[s]; if (!k || white(k) !== W_) continue; var t = k.toLowerCase(), r = s >> 3, c = s & 7;
      var add = function (to, extra) { var q = b[to]; if (q && white(q) === W_) return false; out.push(Object.assign({ f: s, t: to }, extra || {})); return !q; };
      if (t === 'p') {
        var dir = W_ ? -1 : 1, one = s + dir * 8, home = W_ ? 6 : 1, last = W_ ? 0 : 7;
        if (one >= 0 && one < 64 && !b[one]) { out.push({ f: s, t: one, promo: (one >> 3) === last }); if (r === home && !b[one + dir * 8]) out.push({ f: s, t: one + dir * 8, dbl: 1 }); }
        for (var d = -1; d <= 1; d += 2) { var cc = c + d; if (cc < 0 || cc > 7) continue; var to = (r + dir) * 8 + cc; if (to < 0 || to > 63) continue; if (b[to] && white(b[to]) !== W_) out.push({ f: s, t: to, promo: (to >> 3) === last }); else if (to === p.ep) out.push({ f: s, t: to, ep: 1 }); }
      } else if (t === 'n' || t === 'k') {
        var J = t === 'n' ? [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        J.forEach(function (j) { var y = r + j[0], x = c + j[1]; if (y >= 0 && y < 8 && x >= 0 && x < 8) add(y * 8 + x); });
        if (t === 'k') { var rk = W_ ? 7 : 0, en = !W_;
          if (p.cs[W_ ? 'K' : 'k'] && !b[rk * 8 + 5] && !b[rk * 8 + 6] && b[rk * 8 + 7] === (W_ ? 'R' : 'r') && !attacked(p, s, en) && !attacked(p, rk * 8 + 5, en) && !attacked(p, rk * 8 + 6, en)) out.push({ f: s, t: rk * 8 + 6, castle: 'k' });
          if (p.cs[W_ ? 'Q' : 'q'] && !b[rk * 8 + 3] && !b[rk * 8 + 2] && !b[rk * 8 + 1] && b[rk * 8] === (W_ ? 'R' : 'r') && !attacked(p, s, en) && !attacked(p, rk * 8 + 3, en) && !attacked(p, rk * 8 + 2, en)) out.push({ f: s, t: rk * 8 + 2, castle: 'q' }); }
      } else {
        var D = t === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : t === 'b' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        D.forEach(function (j) { var y = r + j[0], x = c + j[1]; while (y >= 0 && y < 8 && x >= 0 && x < 8) { if (!add(y * 8 + x)) break; y += j[0]; x += j[1]; } });
      }
    }
    return out;
  }
  function make(p, m) {
    var n = clone(p), b = n.b, k = b[m.f], W_ = p.turn === 'w';
    b[m.t] = m.promo ? (W_ ? 'Q' : 'q') : k; b[m.f] = null;
    if (m.ep) b[m.t + (W_ ? 8 : -8)] = null;
    if (m.castle) { var rk = W_ ? 7 : 0; if (m.castle === 'k') { b[rk * 8 + 5] = b[rk * 8 + 7]; b[rk * 8 + 7] = null; } else { b[rk * 8 + 3] = b[rk * 8]; b[rk * 8] = null; } }
    if (k === 'K') { n.cs.K = n.cs.Q = 0; } if (k === 'k') { n.cs.k = n.cs.q = 0; }
    [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']].forEach(function (x) { if (m.f === x[0] || m.t === x[0]) n.cs[x[1]] = 0; });
    n.ep = m.dbl ? (m.f + m.t) / 2 : -1; n.turn = W_ ? 'b' : 'w'; return n;
  }
  function legal(p) { var W_ = p.turn === 'w'; return pseudo(p).filter(function (m) { var n = make(p, m), ks = n.b.indexOf(W_ ? 'K' : 'k'); return !attacked(n, ks, !W_); }); }
  function inCheck(p) { var W_ = p.turn === 'w'; return attacked(p, p.b.indexOf(W_ ? 'K' : 'k'), !W_); }
  function evalB(p) { var s = 0; p.b.forEach(function (k, i) { if (!k) return; var c = i & 7, r = i >> 3, ctr = (3.5 - Math.abs(3.5 - c)) + (3.5 - Math.abs(3.5 - r)); var v = V[k.toLowerCase()] + (k.toLowerCase() === 'k' ? 0 : ctr * 3); s += white(k) ? v : -v; }); return s; }
  function search(p, depth, a, b2) {
    var ms = legal(p); if (!ms.length) return inCheck(p) ? (p.turn === 'w' ? -99999 : 99999) : 0;
    if (!depth) return evalB(p); var maxi = p.turn === 'w', best = maxi ? -Infinity : Infinity;
    for (var i = 0; i < ms.length; i++) { var v = search(make(p, ms[i]), depth - 1, a, b2); if (maxi) { best = Math.max(best, v); a = Math.max(a, v); } else { best = Math.min(best, v); b2 = Math.min(b2, v); } if (b2 <= a) break; }
    return best;
  }
  function think(p) { var ms = legal(p), best = null, bv = Infinity; ms.sort(function () { return Math.random() - .5; }); ms.forEach(function (m) { var v = search(make(p, m), 2, -Infinity, Infinity); if (v < bv) { bv = v; best = m; } }); return best; }
  function status(s) { var ms = legal(s.p); if (!ms.length) { s.over = true; s.msg = inCheck(s.p) ? (s.p.turn === 'w' ? 'Checkmate: Black wins' : 'Checkmate: you win!') : 'Stalemate: a draw'; } else s.msg = inCheck(s.p) ? 'Check!' : (s.p.turn === 'w' ? 'Your move (White)' : 'Black is thinking…'); }
  function sq(x, y) { var c = Math.floor((x - OX) / SQ), r = Math.floor((y - OY) / SQ); return c >= 0 && c < 8 && r >= 0 && r < 8 ? r * 8 + c : -1; }
  window.LLL_CHESS_SIM = {
    id: 'chess', name: 'Chess', icon: '♟️',
    blurb: 'You play White against a small computer opponent. Tap a piece, then tap a highlighted square.',
    rules: ['White moves first; players alternate one move at a time.', 'Castling, en passant and pawn promotion are allowed; here a promoted pawn always becomes a queen.', 'Checkmate wins; a player with no legal move who is not in check is stalemated, which is a draw. (The fifty-move and repetition draws are not tracked here.)'],
    keys: 'Tap or click a piece and then its destination. Keyboard: arrow keys move the cursor, Space picks up and puts down. Shift / B starts a new game.',
    init: function (s) { s.p = start(); s.sel = -1; s.cur = 52; s.moves = []; s.over = false; s.last = null; s.wait = 0; status(s); },
    update: function (s, dt) { if (s.p.turn === 'b' && !s.over) { s.wait += dt; if (s.wait > .35) { s.wait = 0; var m = think(s.p); if (m) { s.p = make(s.p, m); s.last = m; } status(s); } } },
    click: function (s, x, y) { var t = sq(x, y); if (t < 0) { if (x > 600 && y > 440 && y < 500) this.init(s); return; } s.cur = t; this.choose(s, t); },
    choose: function (s, t) {
      if (s.over || s.p.turn !== 'w') return; var k = s.p.b[t];
      if (s.sel >= 0) { var m = legal(s.p).find(function (m) { return m.f === s.sel && m.t === t; }); if (m) { s.p = make(s.p, m); s.last = m; s.sel = -1; status(s); return; } }
      s.sel = k && white(k) ? t : -1;
    },
    press: function (s, key) { if (key === 'b') return this.init(s); var r = s.cur >> 3, c = s.cur & 7; if (key === 'left') c = Math.max(0, c - 1); if (key === 'right') c = Math.min(7, c + 1); if (key === 'up') r = Math.max(0, r - 1); if (key === 'down') r = Math.min(7, r + 1); s.cur = r * 8 + c; if (key === 'a') this.choose(s, s.cur); },
    draw: function (s, g) {
      g.fillStyle = '#0b1626'; g.fillRect(0, 0, W, H);
      var targets = s.sel >= 0 ? legal(s.p).filter(function (m) { return m.f === s.sel; }).map(function (m) { return m.t; }) : [];
      for (var i = 0; i < 64; i++) { var r = i >> 3, c = i & 7, x = OX + c * SQ, y = OY + r * SQ;
        g.fillStyle = (r + c) % 2 ? '#7a5030' : '#f0e2c0'; g.fillRect(x, y, SQ, SQ);
        if (s.last && (i === s.last.f || i === s.last.t)) { g.fillStyle = 'rgba(216,180,106,.45)'; g.fillRect(x, y, SQ, SQ); }
        if (i === s.sel) { g.fillStyle = 'rgba(63,138,58,.55)'; g.fillRect(x, y, SQ, SQ); }
        if (targets.indexOf(i) >= 0) { g.beginPath(); g.arc(x + SQ / 2, y + SQ / 2, s.p.b[i] ? 26 : 9, 0, Math.PI * 2); g.fillStyle = 'rgba(20,60,30,.5)'; g.fill(); }
        if (i === s.cur) { g.strokeStyle = '#2f7fd6'; g.lineWidth = 3; g.strokeRect(x + 2, y + 2, SQ - 4, SQ - 4); }
        var k = s.p.b[i]; if (k) { g.font = '44px "Segoe UI Symbol","Noto Sans Symbols 2","DejaVu Sans",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = white(k) ? '#fffaf0' : '#141414'; g.strokeStyle = white(k) ? '#3a2a1a' : '#e8dcc0'; g.lineWidth = 1.2; g.strokeText(GL[k], x + SQ / 2, y + SQ / 2 + 2); g.fillText(GL[k], x + SQ / 2, y + SQ / 2 + 2); } }
      g.strokeStyle = '#d8b46a'; g.lineWidth = 3; g.strokeRect(OX, OY, SQ * 8, SQ * 8);
      g.font = '600 13px system-ui,sans-serif'; g.fillStyle = '#b9ae99'; g.textAlign = 'center'; for (var f = 0; f < 8; f++) { g.fillText('abcdefgh'[f], OX + f * SQ + SQ / 2, OY + SQ * 8 + 14); g.fillText(String(8 - f), OX - 14, OY + f * SQ + SQ / 2); }
      g.textAlign = 'left'; g.font = '800 26px system-ui,sans-serif'; g.fillStyle = '#f6ecd6'; g.fillText(s.msg, 600, 80);
      g.font = '500 15px system-ui,sans-serif'; g.fillStyle = '#b9ae99'; ['You are White, at the bottom.', 'Green dots show legal moves.', 'Gold squares mark the last move.'].forEach(function (l, i) { g.fillText(l, 600, 130 + i * 26); });
      g.fillStyle = '#13253b'; g.fillRect(600, 440, 220, 56); g.strokeStyle = '#d8b46a'; g.lineWidth = 2; g.strokeRect(600, 440, 220, 56); g.fillStyle = '#f6ecd6'; g.font = '700 17px system-ui,sans-serif'; g.fillText('New game', 664, 470);
    },
    _test: { start: start, legal: legal, make: make }
  };
})();
