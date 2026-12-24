/* Reusable 2D / 2.5D roaming and branching NPC dialogue engine for Explorer Game Mode.
   WASD / arrow keys, click or tap to walk, E / Enter / Space to talk or use. Needs explorer-core.js. */
(function () {
  'use strict';
  var X = window.LLLX, esc = X.esc;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Dialogue: tree = { start:'a', nodes:{ a:{ text:'…', choices:[{t:'…', next:'b'} | {t:'…', href:'x.html'} | {t:'…', run:fn} | {t:'Bye', end:true}] } } } */
  function Dialogue(host) {
    var box = document.createElement('div'); box.className = 'lllx-dialog'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Conversation');
    host.appendChild(box); var cur = null, onClose = null;
    function show(npc, tree, id) {
      var n = tree.nodes[id]; if (!n) return close();
      cur = { npc: npc, tree: tree };
      box.hidden = false;
      box.innerHTML = '<div class="lllx-d-name">' + esc(npc.name) + (npc.role ? ' <small>' + esc(npc.role) + '</small>' : '') + '</div><p class="lllx-d-text">' + (n.html || esc(typeof n.text === 'function' ? n.text() : n.text)) + '</p><div class="lllx-d-choices">' +
        (n.choices || [{ t: 'Goodbye', end: true }]).map(function (c, i) {
          return c.href ? '<a class="lllx-d-choice" data-i="' + i + '" href="' + esc(c.href) + '">' + (i + 1) + '. ' + esc(c.t) + ' →</a>' : '<button type="button" class="lllx-d-choice" data-i="' + i + '">' + (i + 1) + '. ' + esc(c.t) + '</button>';
        }).join('') + '</div>';
      box._choices = n.choices || [{ t: 'Goodbye', end: true }];
      var f = box.querySelector('.lllx-d-choice'); if (f) f.focus({ preventScroll: true });
    }
    function pick(i) {
      var c = box._choices[i]; if (!c || c.href) return;
      if (c.run) c.run();
      if (c.end || !c.next) { if (c.next) show(cur.npc, cur.tree, c.next); else close(); } else show(cur.npc, cur.tree, c.next);
    }
    function close() { var was = !box.hidden; box.hidden = true; cur = null; if (was && onClose) onClose(); }
    box.addEventListener('click', function (e) { var b = e.target.closest('button.lllx-d-choice'); if (b) pick(+b.dataset.i); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      else if (/^[1-9]$/.test(e.key)) pick(+e.key - 1);
    });
    return { open: function (npc, tree) { show(npc, tree, tree.start || 'start'); }, close: close, isOpen: function () { return !box.hidden; }, onClose: function (f) { onClose = f; } };
  }

  /* opts: canvas, world {w,h}, bounds(x,y)->bool walkable, solids [{x,y,w,h}], npcs [{id,name,role,x,y,look,tree,sprite}], spots [{id,x,y,r,label,use}],
     drawBack(ctx,cam,t,vw,vh), drawFront(ctx,cam,t) (objects sorted with the player are drawn via items), items [{y,draw(ctx)}], start {x,y}, speed */
  function create(opts) {
    var cv = opts.canvas, ctx = cv.getContext('2d'), host = opts.host || cv.parentNode;
    var W = opts.world.w, H = opts.world.h, speed = opts.speed || 190;
    var P = { x: opts.start.x, y: opts.start.y, dir: 1, step: 0, moving: false };
    var target = null, keys = {}, vw = 0, vh = 0, dpr = 1, zoom = 1, cam = { x: 0, y: 0 }, near = null, pendingUse = null, t0 = performance.now(), running = true, snapCam = true;
    var dlg = Dialogue(host), prompt = document.createElement('button'); prompt.type = 'button'; prompt.className = 'lllx-prompt'; prompt.hidden = true; host.appendChild(prompt);
    var live = document.createElement('div'); live.className = 'lllx-sr'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); host.appendChild(live);
    var solids = opts.solids || [];
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); vw = cv.clientWidth; vh = cv.clientHeight; cv.width = vw * dpr; cv.height = vh * dpr; zoom = (opts.zoom || 1) * (vw < 640 ? .8 : 1); }
    function blocked(x, y) {
      if (opts.bounds && !opts.bounds(x, y)) return true;
      for (var i = 0; i < solids.length; i++) { var s = solids[i]; if (x > s.x - 8 && x < s.x + s.w + 8 && y > s.y - 6 && y < s.y + s.h + 6) return true; }
      for (var j = 0; j < (opts.npcs || []).length; j++) { var n = opts.npcs[j]; if (Math.abs(x - n.x) < 12 && Math.abs(y - n.y) < 8) return true; }
      return false;
    }
    function step(dt) {
      var dx = 0, dy = 0;
      if (keys.ArrowLeft || keys.a) dx -= 1; if (keys.ArrowRight || keys.d) dx += 1; if (keys.ArrowUp || keys.w) dy -= 1; if (keys.ArrowDown || keys.s) dy += 1;
      if (dx || dy) target = null;
      else if (target) { var ddx = target.x - P.x, ddy = target.y - P.y, d = Math.hypot(ddx, ddy); if (d < 6) { target = null; if (pendingUse) { var u = pendingUse; pendingUse = null; use(u); } } else { dx = ddx / d; dy = ddy / d; } }
      P.moving = !!(dx || dy);
      if (P.moving) {
        var m = Math.hypot(dx, dy) || 1, vx = dx / m * speed * dt, vy = dy / m * speed * dt;
        if (!blocked(P.x + vx, P.y)) P.x += vx; else if (target) target = target;
        if (!blocked(P.x, P.y + vy)) P.y += vy;
        if (dx) P.dir = dx > 0 ? 1 : -1;
        P.step += dt * 11;
        if (target && blocked(P.x + vx, P.y) && blocked(P.x, P.y + vy)) { target = null; pendingUse = null; }
      }
      P.x = Math.max(0, Math.min(W, P.x)); P.y = Math.max(0, Math.min(H, P.y));
    }
    function nearest() {
      var best = null, bd = 1e9, all = (opts.npcs || []).map(function (n) { return { kind: 'npc', e: n, x: n.x, y: n.y, r: 62 }; }).concat((opts.spots || []).map(function (s) { return { kind: 'spot', e: s, x: s.x, y: s.y, r: s.r || 60 }; }));
      all.forEach(function (o) { var d = Math.hypot(o.x - P.x, o.y - P.y); if (d < o.r && d < bd) { bd = d; best = o; } });
      return best;
    }
    function use(o) {
      if (!o) return;
      if (o.kind === 'npc') { dlg.open(o.e, typeof o.e.tree === 'function' ? o.e.tree() : o.e.tree); live.textContent = 'Talking to ' + o.e.name; }
      else if (o.e.use) o.e.use();
    }
    if (!window.LLLLight && !document.querySelector('script[src="lll-roam-light.js"]')) { var ls = document.createElement('script'); ls.src = 'lll-roam-light.js'; document.head.appendChild(ls); }
    function draw(now) {
      var t = (now - t0) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, vw, vh);
      var cw = vw / zoom, ch = vh / zoom;
      var cf = RM || snapCam ? 1 : .14; snapCam = false; cam.x += ((Math.max(0, Math.min(W - cw, P.x - cw / 2))) - cam.x) * cf; cam.y += ((Math.max(0, Math.min(H - ch, P.y - ch / 2 - 20))) - cam.y) * cf;
      if (W < cw) cam.x = (W - cw) / 2; if (H < ch) cam.y = (H - ch) / 2;
      ctx.save(); ctx.scale(zoom, zoom); ctx.translate(-cam.x, -cam.y);
      if (opts.drawBack) opts.drawBack(ctx, cam, t, cw, ch);
      var items = (opts.items ? opts.items(t) : []).slice();
      (opts.npcs || []).forEach(function (n) { items.push({ y: n.y, draw: function (c) { X.drawAvatar(c, n.x, n.y, 1, n.look, 0, n.face || 1); c.font = '600 12px system-ui,sans-serif'; c.textAlign = 'center'; var w = c.measureText(n.name).width + 12; c.fillStyle = 'rgba(11,16,33,.82)'; c.fillRect(n.x - w / 2, n.y - 74, w, 17); c.fillStyle = '#D4AF37'; c.fillText(n.name, n.x, n.y - 61); if (near && near.e === n) { c.fillStyle = '#45e8d6'; c.fillText('▼', n.x, n.y - 80 + Math.sin(t * 4) * 2); } } }); });
      items.push({ y: P.y, draw: function (c) { X.drawAvatar(c, P.x, P.y, 1, X.getAvatar(), P.moving ? P.step : 0, P.dir); } });
      items.sort(function (a, b) { return a.y - b.y; }).forEach(function (it) { it.draw(ctx, t); });
      (opts.spots || []).forEach(function (s) { if (near && near.e === s) { ctx.strokeStyle = '#45e8d6'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(s.x, s.y, 26 + Math.sin(t * 4) * 2, 0, 7); ctx.stroke(); ctx.setLineDash([]); } });
      if (target && !RM) { ctx.strokeStyle = 'rgba(69,232,214,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(target.x, target.y, 8 + Math.sin(t * 6) * 2, 0, 7); ctx.stroke(); }
      if (opts.drawFront) opts.drawFront(ctx, cam, t, cw, ch);
      if (window.LLLLight) window.LLLLight.world(ctx, cam, t, cw, ch, opts, W, H);
      ctx.restore();
      if (window.LLLLight) window.LLLLight.screen(ctx, vw, vh, t, opts);
    }
    var last = performance.now();
    function frame(now) {
      if (!running) return; if (document.hidden) { paused = true; return; } var dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!dlg.isOpen()) step(dt);
      var nr = dlg.isOpen() ? null : nearest();
      if ((nr && nr.e) !== (near && near.e)) { near = nr; if (nr) { var lbl = nr.kind === 'npc' ? 'Talk to ' + nr.e.name : (nr.e.label || 'Use'); prompt.textContent = lbl + '  [E]'; prompt.hidden = false; live.textContent = lbl; } else prompt.hidden = true; }
      draw(now); requestAnimationFrame(frame);
    }
    function toWorld(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / zoom + cam.x, y: (e.clientY - r.top) / zoom + cam.y }; }
    cv.addEventListener('pointerdown', function (e) {
      if (dlg.isOpen()) { return; }
      var w = toWorld(e), hit = null, hd = 40;
      (opts.npcs || []).forEach(function (n) { var d = Math.hypot(n.x - w.x, (n.y - 30) - w.y); if (d < hd) { hd = d; hit = { kind: 'npc', e: n, x: n.x, y: n.y + 26 }; } });
      (opts.spots || []).forEach(function (s) {
        var d = Math.hypot(s.x - w.x, s.y - w.y);
        if (s.hit) { var hx = s.hit.x == null ? s.x : s.hit.x, ddx = Math.abs(w.x - hx), ddy = Math.abs(w.y - s.hit.y); if (ddx <= (s.hit.hw || 40) && ddy <= (s.hit.hh || 14)) { d = Math.min(d, 1); hd = Math.max(hd, 2); } }   /* a drawn sign or plaque is clickable where it is drawn, even though the walk-up point is elsewhere */
        if ((d < Math.max(36, (s.r || 60) * .6) || (s.hit && d <= 1)) && d < hd) { hd = d; hit = { kind: 'spot', e: s, x: s.x, y: s.y + (s.stand || 0) }; }
      });
      if (hit) { target = { x: hit.x, y: hit.y + (hit.kind === 'npc' ? 0 : 0) }; pendingUse = { kind: hit.kind, e: hit.e, x: hit.e.x, y: hit.e.y, r: 999 }; if (opts.bounds && !opts.bounds(target.x, target.y)) { target = { x: P.x, y: P.y }; } }
      else { target = w; pendingUse = null; }
      cv.focus({ preventScroll: true });
    });
    if (!cv.hasAttribute('tabindex')) cv.setAttribute('tabindex', '0');   /* a canvas is only focusable with a tabindex; without it arrow keys and E never reached the room */
    cv.style.outline = 'none';
    cv.dataset.walk = '1';   /* T34: lll-universal.js routes the keyboard here while the room is on screen; no click needed */
    cv.addEventListener('keydown', function (e) {
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (dlg.isOpen()) return;
      if (/^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|w|a|s|d)$/.test(k)) { keys[k] = true; e.preventDefault(); }
      else if (k === 'e' || k === 'Enter' || k === ' ') { e.preventDefault(); if (near) use(near); }
    });
    cv.addEventListener('keyup', function (e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; delete keys[k]; });
    cv.addEventListener('blur', function () { keys = {}; });
    prompt.addEventListener('click', function () { if (near) use(near); });
    dlg.onClose(function () { cv.focus({ preventScroll: true }); });
    var paused = false; document.addEventListener('visibilitychange', function () { if (!document.hidden && paused && running) { paused = false; last = performance.now(); requestAnimationFrame(frame); } });
    addEventListener('resize', size); size();
    requestAnimationFrame(function (n) { last = n; frame(n); });
    return { player: P, cam: function () { return { x: cam.x, y: cam.y, zoom: zoom }; }, dialogue: dlg, talk: function (id) { var n = (opts.npcs || []).filter(function (x) { return x.id === id; })[0]; if (n) use({ kind: 'npc', e: n }); }, teleport: function (x, y) { P.x = x; P.y = y; target = null; pendingUse = null; snapCam = true; }, walkTo: function (x, y) { target = { x: x, y: y }; pendingUse = null; }, stop: function () { running = false; }, say: function (s) { live.textContent = s; }, resize: size };
  }
  /* T10: rooms run in the 3D engine (lll3d.js) when WebGL is available; this 2D renderer is the fallback. */
  function viewPref() { try { return localStorage.getItem('lll_view'); } catch (e) { return null; } }
  function viewToggle(host, to3d) {
    if (!host || host.querySelector('.lll3d-toggle')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'lll3d-toggle'; b.textContent = to3d ? '3D view' : '2D view';
    b.setAttribute('aria-label', to3d ? 'Switch this room to the 3D view' : 'Switch this room to the flat 2D view');
    b.addEventListener('click', function () { try { localStorage.setItem('lll_view', to3d ? '3d' : '2d'); } catch (e) {} location.reload(); });
    host.appendChild(b);
  }
  function create3d(opts) {
    var host = opts.host || (opts.canvas && opts.canvas.parentNode), can = window.LLL3D && window.LLL3D.supported() && !opts.flat;
    /* T25: rooms that pass only3d always open in 3D, with no 2D button; without WebGL they fall back to 2D silently */
    if (can && (opts.only3d || viewPref() !== '2d')) { try { var r = window.LLL3D.roam(opts); if (!opts.only3d) viewToggle(host, false); X.lastRoom3d = r; return r; } catch (e) { if (window.console) console.warn('3D room failed, using 2D', e); } }
    var r2 = create(opts); if (can && !opts.only3d) viewToggle(host, true); return r2;
  }
  X.Roam = { create: create3d, create2d: create, Dialogue: Dialogue };
})();
