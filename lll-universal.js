/* T8dh: one universal art standard for walkable rooms (the city-isometric.html finish): two-plane bevelled ground, directional shadows (light from the top-left),
   and one shared stylised Mini-City figure used for travelers, visitors and ground crew. Exposes window.LLL_UNI. */
(function () {
  'use strict';
  var SK = ['#f1c9a0', '#d9a273', '#a9714a', '#7a4a2e'];
  function fig(x, y, o) {
    o = o || {}; var s = o.s || 1, sk = o.skin || SK[(o.k || 0) % 4], top = o.top || '#45e8d6', leg = o.leg || '#243050', hat = o.hat, vest = o.vest;
    var g = '<g class="uni-fig' + (o.walk ? ' uni-walk' : '') + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="1.4" cy="0.6" rx="4.2" ry="1.4" fill="rgba(0,0,0,.42)"/>' +
      '<rect class="uni-l1" x="-2.1" y="-5" width="1.9" height="5" rx=".6" fill="' + leg + '"/><rect class="uni-l2" x=".2" y="-5" width="1.9" height="5" rx=".6" fill="' + leg + '"/>' +
      '<rect x="-3" y="-11" width="6" height="6.5" rx="1.4" fill="' + top + '"/><rect x="1.2" y="-11" width="1.8" height="6.5" rx="1" fill="rgba(0,0,0,.28)"/><rect x="-3" y="-11" width="6" height="1.2" rx=".6" fill="rgba(255,255,255,.35)"/>' +
      (vest ? '<rect x="-3" y="-8.4" width="6" height="1.1" fill="' + vest + '"/><rect x="-3" y="-6.4" width="6" height="1.1" fill="' + vest + '"/>' : '') +
      '<circle cx="0" cy="-14.2" r="3.1" fill="' + sk + '"/><path d="M0 -17.3a3.1 3.1 0 0 1 3.1 3.1 3.1 3.1 0 0 1 -1.2 2.4z" fill="rgba(0,0,0,.18)"/>' +
      (hat ? '<path d="M-3.4 -15.2a3.4 3.4 0 0 1 6.8 0z" fill="' + hat + '"/><rect x="-3.8" y="-15.4" width="7.6" height="1" rx=".5" fill="' + hat + '"/>' : '<path d="M-3 -15a3 3 0 0 1 6 0z" fill="#2a2018"/>') +
      '</g>'; return g;
  }
  /* isometric ground band: lit diamond tiles, a bevelled front lip and a darker side face */
  function ground(w, y, h, col) {
    col = col || '#6b7a8a'; var id = 'ug' + Math.round(Math.random() * 1e6);
    return '<defs><pattern id="' + id + '" width="16" height="8" patternUnits="userSpaceOnUse"><path d="M8 0L16 4 8 8 0 4z" fill="rgba(255,255,255,.07)" stroke="rgba(0,0,0,.22)" stroke-width=".5"/></pattern></defs>' +
      '<rect y="' + y + '" width="' + w + '" height="' + h + '" fill="' + col + '"/><rect y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#' + id + ')"/>' +
      '<rect y="' + y + '" width="' + w + '" height="1.4" fill="rgba(255,255,255,.4)"/><rect y="' + (y + h - 3) + '" width="' + w + '" height="3" fill="rgba(0,0,0,.35)"/>';
  }
  function cfig(g, x, y, o) {
    o = o || {}; var s = o.s || 1, sk = o.skin || SK[(o.k || 0) % 4], top = o.top || '#45e8d6', leg = o.leg || '#243050', st = o.t ? Math.sin(o.t * 7 + x) * 1.2 * s : 0;
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(2, 1, 6, 2, 0, 0, 7); g.fill();
    g.fillStyle = leg; g.fillRect(-3, -7 + st, 2.6, 7); g.fillRect(.4, -7 - st, 2.6, 7);
    g.fillStyle = top; g.fillRect(-4, -15, 8, 9); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(1.6, -15, 2.4, 9); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-4, -15, 8, 1.4);
    if (o.vest) { g.fillStyle = o.vest; g.fillRect(-4, -12, 8, 1.4); g.fillRect(-4, -9, 8, 1.4); }
    g.fillStyle = sk; g.beginPath(); g.arc(0, -19, 4.2, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.arc(1.4, -18.4, 3, -1.2, 1.9); g.fill();
    g.fillStyle = o.hat || '#2a2018'; g.beginPath(); g.arc(0, -19.6, 4.3, Math.PI, 0); g.fill(); if (o.hat) g.fillRect(-5, -20, 10, 1.3);
    g.restore();
  }
  window.LLL_UNI = { cfig: cfig, fig: fig, ground: ground, skins: SK };
})();

/* T12 clip-path reveal: photographs and figures below the first screen unveil from the top, once, as they come into view.
   Above-the-fold pictures are never hidden; reduced motion, print and browsers without IntersectionObserver see everything at once. */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window) || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var css = '.t12-rv{clip-path:inset(0 0 100% 0)}.t12-rv.t12-in{clip-path:inset(0 0 0 0);transition:clip-path .7s cubic-bezier(.77,0,.175,1)}@media print{.t12-rv{clip-path:none!important}}';
  function start() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('t12-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });   // threshold 0: the figure's own clip-path makes its visible ratio 0, so any higher threshold never fires and the figure stays hidden
    var vh = window.innerHeight || 800;
    [].slice.call(document.querySelectorAll('main img, main figure, main picture')).forEach(function (el) {
      if (el.closest('figure') && el.tagName !== 'FIGURE') return;          // the figure reveals as one piece
      if (el.closest('.lll3d-on, dialog, [hidden], .cast-hi, nav, header, [data-no-reveal]')) return;
      var r = el.getBoundingClientRect(); if (r.width < 120 || r.height < 80 || r.top < vh) return;
      el.classList.add('t12-rv'); io.observe(el);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 60); }); else setTimeout(start, 60);
})();

/* T12 legal links: Terms, Privacy and Cookies in every page footer (pages are static, so this is added once here). */
(function () {
  'use strict';
  function add() {
    if (document.querySelector('[data-lll-legal]')) return;
    var links = [['terms.html', 'Terms'], ['privacy.html', 'Privacy'], ['cookies.html', 'Cookies']];
    var pol = document.querySelector('footer a[href="policy.html"]');
    var host = pol ? pol.parentNode : null, mk = function (h, t) { var a = document.createElement('a'); a.href = h; a.textContent = t; return a; };
    if (host) {
      var mark = document.createElement('span'); mark.setAttribute('data-lll-legal', ''); mark.hidden = true; host.appendChild(mark);
      links.forEach(function (l) { if (!host.querySelector('a[href="' + l[0] + '"]')) host.appendChild(mk(l[0], l[1])); });
      return;
    }
    var nav = document.createElement('nav'); nav.className = 'lll-legal-foot'; nav.setAttribute('aria-label', 'Legal'); nav.setAttribute('data-lll-legal', '');
    links.concat([['policy.html', 'Editorial policy']]).forEach(function (l, i) { if (i) nav.appendChild(document.createTextNode(' · ')); nav.appendChild(mk(l[0], l[1])); });
    var foot = document.querySelector('body > footer') || document.querySelector('footer');
    (foot || document.body).appendChild(nav);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();

/* T13 layout: the room's own title comes first. Widgets that other scripts inject above the hero
   (search bar, disclaimer, room brief, award search, banners) are moved to sit just below it, in the
   same order, so DOM order and visual order stay the same for keyboard and screen-reader users.
   Headings also lose decorative emoji (the craft floor bans emoji as icons). */
(function () {
  'use strict';
  var MOVABLE = '.srs-bar, .lll-disc, #lll-room-description, .aws-bar, .ag-banner, .hg-xlink, .lll-compare-metrics, .notice, .lll-wayrow, .lll-room-tabs, .lll-niche-intro';
  var EMO = /(?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:️|‍(?:\p{Extended_Pictographic}))*/gu;
  function heroFirst() {
    var m = document.querySelector('main'); if (!m) return;
    var hero = null, kids = m.children;
    for (var i = 0; i < kids.length; i++) { if (kids[i].matches('section.hero, .hero, [class~="lll-imm-hero"]')) { hero = kids[i]; break; } }
    if (!hero) return;
    var after = hero, moved = [];
    for (var j = 0; j < kids.length && kids[j] !== hero; j++) if (kids[j].matches(MOVABLE)) moved.push(kids[j]);
    if (!after.parentNode) return; moved.forEach(function (el) { after.parentNode.insertBefore(el, after.nextSibling); after = el; });
  }
  function stripEmoji() {
    document.querySelectorAll('main h1, main h2, main h3, button, a.btn, [class*="btn"], [role="tab"], summary, .wing-switcher a, .lll-leave-wing, [class*="teleport"]').forEach(function (h) {
      if (h.closest('[data-keep-emoji]') || !/[A-Za-z]{2}/.test((h.textContent || '').replace(EMO, ''))) { EMO.lastIndex = 0; return; }
      EMO.lastIndex = 0;
      var w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) { if (EMO.test(n.nodeValue)) { EMO.lastIndex = 0; n.nodeValue = n.nodeValue.replace(EMO, '').replace(/^\s+/, function (s) { return n.previousSibling ? s : ''; }); } EMO.lastIndex = 0; }
    });
  }
  function run() { try { heroFirst(); stripEmoji(); } catch (e) {} }
  function boot() {
    run();
    var m = document.querySelector('main'); if (!m || !window.MutationObserver) return;
    var t = null, mo = new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 40); });
    mo.observe(m, { childList: true });
    setTimeout(function () { mo.disconnect(); run(); }, 6000);
    var t2 = null, mo2 = new MutationObserver(function () { clearTimeout(t2); t2 = setTimeout(function () { try { stripEmoji(); } catch (e) {} }, 180); });
    mo2.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
/* T14: Studio diorama lighting (DESIGN.md "Studio Diorama Lighting"). One shared rig for every SVG and canvas sprite:
   warm key #FFE3B0 from the upper left, cool bounce #3A5A9A on the far side, a soft contact shadow offset down-right,
   and a single specular band. Exposes window.LLL_STUDIO = { svg(str, opts), canvasSprite(ctx, w, h, opts), contact(), haze(), vignette(), reflect() }. */
(function () {
  'use strict';
  if (window.LLL_STUDIO) return;
  var N = 0, P = 'st' + Math.random().toString(36).slice(2, 6);
  var KEY = '255,227,176', BOUNCE = '58,90,154';
  function num(v, d) { return v == null || isNaN(v) ? d : +v; }
  /* Wrap an SVG sprite string. opts: key, bounce (overlay strengths), contact (false to skip), cx, cy, rx, ry (contact ellipse as fractions of the viewBox), spec (specular band strength). */
  function svg(s, o) {
    o = o || {}; if (typeof s !== 'string' || s.indexOf('data-studio') > -1) return s;
    var m = /^(\s*<svg\b[^>]*>)([\s\S]*)<\/svg>\s*$/.exec(s); if (!m) return s;
    var vb = /viewBox="([^"]+)"/.exec(m[1]); if (!vb) return s;
    var v = vb[1].trim().split(/[\s,]+/).map(Number); if (v.length < 4 || !(v[2] > 0)) return s;
    var x = v[0], y = v[1], w = v[2], h = v[3], id = P + (++N);
    var key = num(o.key, .24), bo = num(o.bounce, .22), spec = num(o.spec, .16);
    var head = m[1].replace(/<svg\b/, '<svg data-studio="1"');
    var defs = '<defs>' +
      '<filter id="' + id + 'w" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/></filter>' +
      '<mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"><use href="#' + id + 'b" filter="url(#' + id + 'w)"/></mask>' +
      '<linearGradient id="' + id + 'k" gradientUnits="userSpaceOnUse" x1="' + x + '" y1="' + y + '" x2="' + (x + w) + '" y2="' + (y + h) + '">' +
        '<stop offset="0" stop-color="rgb(' + KEY + ')" stop-opacity="' + key + '"/><stop offset=".46" stop-color="rgb(' + KEY + ')" stop-opacity="0"/>' +
        '<stop offset=".6" stop-color="rgb(' + BOUNCE + ')" stop-opacity="0"/><stop offset="1" stop-color="rgb(' + BOUNCE + ')" stop-opacity="' + bo + '"/></linearGradient>' +
      '<linearGradient id="' + id + 's" gradientUnits="userSpaceOnUse" x1="' + x + '" y1="' + y + '" x2="' + (x + w * .7) + '" y2="' + (y + h * .55) + '">' +
        '<stop offset=".3" stop-color="#fff6da" stop-opacity="0"/><stop offset=".4" stop-color="#fff6da" stop-opacity="' + spec + '"/><stop offset=".47" stop-color="#fff6da" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="' + id + 'c"><stop offset="0" stop-color="#05070f" stop-opacity=".55"/><stop offset=".55" stop-color="#05070f" stop-opacity=".22"/><stop offset="1" stop-color="#05070f" stop-opacity="0"/></radialGradient></defs>';
    var shadow = '';
    if (o.contact !== false) {
      var rx = w * num(o.rx, .34), ry = h * num(o.ry, .045), cx = x + w * num(o.cx, .5) + w * .03, cy = y + h * num(o.cy, .94);
      shadow = '<ellipse cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + Math.max(1, ry).toFixed(1) + '" fill="url(#' + id + 'c)"/>';
    }
    var lit = '<g mask="url(#' + id + 'm)" pointer-events="none"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#' + id + 'k)"/>' +
      (spec > 0 ? '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#' + id + 's)"/>' : '') + '</g>';
    return head + defs + shadow + '<g id="' + id + 'b">' + m[2] + '</g>' + lit + '</svg>';
  }
  /* canvas helpers */
  function contact(c, x, y, rx, ry, a) {
    c.save(); c.translate(x + rx * .06, y); c.scale(1, Math.max(.05, ry / rx));
    var g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(5,7,15,' + num(a, .45) + ')'); g.addColorStop(.55, 'rgba(5,7,15,' + num(a, .45) * .4 + ')'); g.addColorStop(1, 'rgba(5,7,15,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 6.2832); c.fill(); c.restore();
  }
  /* light whatever is already painted on a sprite canvas (key + bounce + specular only touch painted pixels), then drop a contact shadow under it */
  function canvasSprite(c, w, h, o) {
    o = o || {};
    c.save(); c.globalCompositeOperation = 'source-atop';
    var g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(' + KEY + ',' + num(o.key, .22) + ')'); g.addColorStop(.46, 'rgba(' + KEY + ',0)'); g.addColorStop(.6, 'rgba(' + BOUNCE + ',0)'); g.addColorStop(1, 'rgba(' + BOUNCE + ',' + num(o.bounce, .24) + ')');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    var s = c.createLinearGradient(0, 0, w * .7, h * .55); s.addColorStop(.3, 'rgba(255,246,218,0)'); s.addColorStop(.4, 'rgba(255,246,218,' + num(o.spec, .12) + ')'); s.addColorStop(.47, 'rgba(255,246,218,0)');
    c.fillStyle = s; c.fillRect(0, 0, w, h);
    c.restore();
    if (o.contact !== false) { c.save(); c.globalCompositeOperation = 'destination-over'; contact(c, w * num(o.cx, .5), h * num(o.cy, .9), w * num(o.rx, .4), h * num(o.ry, .07), num(o.shadow, .42)); c.restore(); }
  }
  function haze(c, x, y, w, h, rgb, a) { var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(' + (rgb || '143,189,243') + ',' + num(a, .3) + ')'); g.addColorStop(1, 'rgba(' + (rgb || '143,189,243') + ',0)'); c.fillStyle = g; c.fillRect(x, y, w, h); }
  function vignette(c, w, h, a) { var g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .42, w / 2, h / 2, Math.max(w, h) * .75); g.addColorStop(0, 'rgba(7,10,20,0)'); g.addColorStop(1, 'rgba(7,10,20,' + num(a, .3) + ')'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  function reflect(c, x, y, w, h, t, a) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); a = num(a, .35);
    [.28, .62].forEach(function (f, i) { var yy = y + h * f + (t ? Math.sin(t * .8 + i) * 1.2 : 0); var g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,' + (a / (i + 1)) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x, yy, w, Math.max(1, h * .035)); });
    c.restore();
  }
  window.LLL_STUDIO = { svg: svg, canvasSprite: canvasSprite, contact: contact, haze: haze, vignette: vignette, reflect: reflect, KEY: KEY, BOUNCE: BOUNCE };
})();
/* T14: hero parallax. Decorative layers in a hero stage drift a few pixels against the pointer, eased toward the target each frame.
   Text never moves. Fine pointers only; nothing runs under prefers-reduced-motion. */
(function () {
  'use strict';
  var mm = window.matchMedia; if (!mm || mm('(prefers-reduced-motion: reduce)').matches || !mm('(hover: hover) and (pointer: fine)').matches) return;
  var LAYERS = [['.atrium-ring', 10], ['.atrium-orb', 6], ['.hero-canvas', 8], ['.lllx-hero .lllx-art', 8], ['.archive-hero .tv-ring', 8]];
  function init() {
    var hosts = document.querySelectorAll('.atrium-core, .hero, .archive-hero, .lllx-hero'); if (!hosts.length) return;
    Array.prototype.forEach.call(hosts, function (host) {
      var items = []; LAYERS.forEach(function (l) { Array.prototype.forEach.call(host.querySelectorAll(l[0]), function (el) { items.push({ el: el, d: l[1], x: 0, y: 0 }); }); });
      if (host.matches('.atrium-core')) LAYERS.forEach(function (l) { if (host.matches(l[0])) items.push({ el: host, d: l[1], x: 0, y: 0 }); });
      if (!items.length) return;
      var tx = 0, ty = 0, raf = 0;
      function tick() { raf = 0; var busy = false; items.forEach(function (it) { it.x += (tx * it.d - it.x) * .12; it.y += (ty * it.d - it.y) * .12; if (Math.abs(tx * it.d - it.x) + Math.abs(ty * it.d - it.y) > .05) busy = true; it.el.style.translate = it.x.toFixed(2) + 'px ' + it.y.toFixed(2) + 'px'; }); if (busy) raf = requestAnimationFrame(tick); }
      host.addEventListener('pointermove', function (e) { var r = host.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * -1; ty = ((e.clientY - r.top) / r.height - .5) * -1; if (!raf) raf = requestAnimationFrame(tick); });
      host.addEventListener('pointerleave', function () { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
/* T15a: load the 3D creature/figure module on demand (only where WebGL exists); cb(LLL_C3D) */
(function () {
  var q = [], busy = false, gl = null;
  function has() { if (gl !== null) return gl; try { var c = document.createElement('canvas'); gl = !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { gl = false; } return gl; }
  window.LLL_C3D_LOAD = function (cb) {
    if (window.LLL_C3D) return cb(window.LLL_C3D); /* T21: Blender turntables need no WebGL, so the module always loads */ q.push(cb); if (busy) return; busy = true;
    function go() { var s = document.createElement('script'); s.src = 'lll-creature3d.js'; s.async = true;
    s.onload = function () { var f = q.splice(0); f.forEach(function (g) { try { window.LLL_C3D && g(window.LLL_C3D); } catch (e) {} }); };
    document.head.appendChild(s); }
    /* T21: the Blender render manifest first, so the viewers know which turntables exist */
    if (window.LLL_BLENDER) go(); else { var m = document.createElement('script'); m.src = 'lll-blender-models.js'; m.onload = go; m.onerror = go; document.head.appendChild(m); }
  };
})();

/* T34 walk keys: rooms you can walk in (canvas[data-walk]) take the keyboard as soon as they are on screen, so nobody has to
   click the room first. Keys go to the walk canvas that fills most of the screen, unless the visitor is typing in a field,
   a dialog or menu has focus, or a modifier key (Ctrl, Alt, Cmd) is held. A walk canvas that has focus already gets its keys. */
(function () {
  'use strict';
  var WALK = /^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|w|a|s|d|q|r|e|Enter| |Shift)$/;
  function typing(t) { return t && t.closest && t.closest('input,textarea,select,[contenteditable=""],[contenteditable="true"],dialog[open],[role="dialog"],[role="menu"]'); }
  function active() {
    var best = null, bestA = 0, vh = innerHeight, vw = innerWidth, list = document.querySelectorAll('canvas[data-walk]');
    for (var i = 0; i < list.length; i++) {
      var r = list[i].getBoundingClientRect(), w = Math.min(r.right, vw) - Math.max(r.left, 0), h = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (w <= 0 || h <= 0) continue;
      var a = w * h; if (a > bestA && h >= Math.min(r.height, vh) * 0.5) { bestA = a; best = list[i]; }
    }
    return best;
  }
  var held = null;
  function route(e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!WALK.test(k)) return;
    if (t && t.matches && t.matches('canvas[data-walk]')) return;   // focused room: its own listener has it
    if (typing(t) || (t && t.closest && t.closest('button,a,summary,[role="button"],[role="tab"],[role="slider"]') && (k === 'Enter' || k === ' '))) return;
    var cv = e.type === 'keyup' ? (held || active()) : active(); if (!cv) return;
    if (e.type === 'keydown') held = cv;
    var ev = new KeyboardEvent(e.type, { key: e.key, code: e.code, shiftKey: e.shiftKey, repeat: e.repeat, bubbles: false, cancelable: true });
    if (!cv.dispatchEvent(ev)) e.preventDefault();   // the room used the key (no page scroll while walking)
  }
  document.addEventListener('keydown', route);
  document.addEventListener('keyup', route);
  addEventListener('blur', function () { var l = document.querySelectorAll('canvas[data-walk]'); for (var i = 0; i < l.length; i++) l[i].dispatchEvent(new Event('blur')); held = null; });
})();

/* T36: the shared room search. The script knows which rooms it belongs to (sports, motorsport, music, artists and people) and loads nothing until its box is used. */
(function () {
  var P = /^(nba|wnba|nfl|mlb|nhl|tennis|cricket|boxing-championship|ufc|wrestling|fifa-world-cup|olympics|f1|cota|mexico-city-2026|pit-stop-challenge|motogp|motogp-heritage|tour-de-france|giro-d-italia|vuelta|premier-league|la-liga|serie-a|bundesliga|ligue-1|efl|champions-league|europa-league|conference-league|copa-libertadores|afc-champions-league|caf-champions-league|euro|copa-america|afcon|asian-cup|sports-sim|glossary|venues-atlas|field-hockey|euroleague|chess|continental-hall|nascar|world-rally|athlete-registry|tony-design-gallery|awards-tonys-2025-2026|latin-grammy-2026-categories|soundtracks|music-[a-z-]+|stage-longest-broadway|christmas-songs)$/;
  if (!P.test((location.pathname.split('/').pop() || '').replace(/\.html$/, ''))) return;
  var s = document.createElement('script'); s.src = 'lll-room-search.js'; s.defer = true; document.head.appendChild(s);
})();
/* T41: rooms a visitor asked the Study Room to remember. Nothing is written unless the visitor has turned "Remember the rooms I visit" on there; the list never leaves this browser. */
(function () {
  try { var K = 'lll_recent_rooms', r = JSON.parse(localStorage.getItem(K) || 'null'); if (!r || r.on !== true) return; var p = location.pathname.split('/').pop(); if (!/^[a-z0-9-]+\.html$/.test(p) || /^(index|study-room|exam|policy|privacy|terms|cookies|404)\.html$/.test(p)) return; var L = (Array.isArray(r.list) ? r.list : []).filter(function (x) { return typeof x === 'string' && x !== p; }); L.unshift(p); r.list = L.slice(0, 40); localStorage.setItem(K, JSON.stringify(r)); } catch (e) { }
})();
