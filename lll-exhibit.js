/* T16 exhibit layer: every room opens like its own exhibit inside the shared toy-diorama museum.
   - An entrance band with the room's Blender diorama, a wall label (wing, exhibit number, masters)
     and the wing's own pattern and accent, tinted per room.
   - T21: the Room Curator and the Wing Director stand on the entrance's Welcome Plinth; tap either to talk (NPC dialogue).
   - A short "now entering" card the first time a room is opened in a visit (skipped for reduced motion).
   Loaded by museum-cast.js; the frozen pages are left alone. */
(function () {
  'use strict';
  /* T24: the Wing 05 visual freeze is lifted. passport, countries, wonders, alliances and research-log get the entrance
     band from here; their HTML, research text and visa logic are untouched. */
  var here = location.pathname.split('/').pop() || 'index.html';
  if (here === 'index.html' || window.__LLL_EXHIBIT__) return;
  window.__LLL_EXHIBIT__ = 1;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ACC = {"0": "#d8b46a", "1": "#7fc6f5", "2": "#86d4ea", "3": "#7fd6dc", "4": "#96ecb9", "5": "#b9d690", "6": "#ffd48a", "7": "#d5c2f0", "8": "#ebb6c8", "9": "#f3c98a", "10": "#6fa8e8", "11": "#8fe3c8", "12": "#a2e6a8", "13": "#d3d58f", "14": "#eeb0a6", "15": "#ecb2d2", "16": "#9fc48c", "17": "#ecd57f", "18": "#f6df9a", "19": "#ffc674", "20": "#e2a6be", "21": "#c4d9a6"};
  var WN = {"0": "Atrium & Visitor Services", "1": "Cosmos & Astronomy", "2": "Matter, Physics & Chemistry", "3": "Wildlife, Fossils & Natural History", "4": "Discovery, Computing & Innovation", "5": "World & Cultures: 195 Nations", "6": "Sports & Champions", "7": "People & Legacies", "8": "Library, Language & Connections", "9": "At the Table", "10": "Earth, Oceans & Climate", "11": "Human Body, Mind & Medicine", "12": "Engineering, Aviation & Megastructures", "13": "Time Machine & Chronicles", "14": "Visual Arts & World Museum of Antiquities", "15": "Screen, Awards & Prizes", "16": "Conquerors, Empires & Military History", "17": "Global Brands & Industry", "18": "Destinations & Journeys", "19": "Motorsport, Cycling & Endurance", "20": "Music, Theatre & Performing Arts", "21": "Laws, Treaties & World Order"};
  function hsh(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tint(hex, deg) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + deg + 360) % 360;
    return 'hsl(' + Math.round(h) + ' ' + Math.round(s * 100) + '% ' + Math.round(l * 100) + '%)';
  }
  function slugOf(f) { return f.replace(/\.html$/, ''); }
  function sheet(slug) { return 'assets/t16/cast/' + slug + '.webp'; }

  function start() {
    var C = window.LLL_CAST; if (!C || !C.rooms) return;
    var qs = new URLSearchParams(location.search), wq = +qs.get('wing');
    var room = C.rooms.filter(function (r) { return r.f === here; })[0];
    var w = room ? room.w : 0;
    if (here === 'wing-experiences.html' && wq >= 1 && wq <= 21) w = wq;
    var wing = w ? C.wings[w - 1] : null;
    if (!room && !wing) return;
    var mates = C.rooms.filter(function (r) { return r.w === w; });
    var no = 0, of = 0, IX = window.LLL_MUSEUM_ROOMS;
    if (room && IX && IX.rooms && w) { /* same numbering as the room badge in museum-room-index.js */
      var sib = IX.rooms.filter(function (r) { return Number(r.wing) === w; }).map(function (r) { return r.file; });
      if (w === 4 && sib.indexOf('fact-or-fiction.html') >= 0) { sib.splice(sib.indexOf('fact-or-fiction.html'), 1); sib.splice(1, 0, 'fact-or-fiction.html'); }
      no = sib.indexOf(here) + 1; of = sib.length; }
    var acc = tint(ACC[w] || ACC[0], room ? (hsh(room.f) % 29) - 14 : 0);
    var title = room && here !== 'wing-experiences.html' ? room.t : (wing ? wing.wing + ' wing' : '');
    title = String(title).replace(/\s*\|\s*Lazer Learning Lab\s*$/, '');
    var art = room && here !== 'wing-experiences.html' ? 'assets/t16/room/' + slugOf(room.f) + '.webp' : 'assets/t16/wing/wing-' + w + '.webp';
    var sec = document.createElement('section');
    sec.className = 'lx-band'; sec.setAttribute('aria-label', 'Exhibit entrance'); sec.setAttribute('data-wing', w);
    sec.style.setProperty('--lx-a', acc);
    var masters = [];
    if (room && here !== 'wing-experiences.html') masters.push({ kind: 'room', who: room, slug: slugOf(room.f), label: room.name + ', Room Curator' });
    if (wing) masters.push({ kind: 'wing', who: wing, slug: 'wing-' + wing.n, label: wing.name + ', Wing Director' });
    /* T24: Atrium and Visitor Services rooms (no wing) and the default wing-experiences page get Beam, the Chief Guide */
    if (!wing && C.beam) masters.push({ kind: 'beam', who: { name: 'Beam' }, slug: 'beam', label: 'Beam, Chief Guide' });
    sec.innerHTML = '<div class="lx-stage"><div class="lx-motif" aria-hidden="true"></div>' +
      '<img class="lx-diorama" data-no-reveal src="' + art + '" alt="" width="720" height="480" decoding="async">' +
      '<div class="lx-plaque"><p class="lx-kick"><img class="lx-crest" data-no-reveal src="assets/t16/icon/wing-' + w + '.webp" alt="" width="28" height="28">' + (w ? 'Wing ' + ('0' + w).slice(-2) + ' · ' + esc(WN[w]) : esc(WN[0])) + (no ? ' <span>Room ' + ('0' + no).slice(-2) + ' of ' + of + '</span>' : '') + '</p>' +
      '<p class="lx-title">' + esc(title) + '</p>' +
      '<p class="lx-who">' + masters.map(function (m) { return '<button type="button" class="lx-meet" data-i="' + masters.indexOf(m) + '">Talk to ' + esc(m.who.name) + '<small>' + (m.kind === 'room' ? 'Room Curator' : m.kind === 'beam' ? 'Chief Guide' : 'Wing Director') + '</small></button>'; }).join('') + '</p><p class="lx-scale">Models and animations are illustrations: simplified, not to scale and not 1:1 with real life.</p></div>' +
      '<div class="lx-floor"></div></div>';
    var host = document.querySelector('main') || document.body;
    var anchor = host === document.body ? (document.querySelector('body > header') || null) : null;
    /* T24: a race or event hero that sits above <main> (mexico-city-2026.html) comes after the entrance, not before it */
    var hero = host !== document.body ? document.querySelector('body > section.hero') : null;
    if (hero && (hero.compareDocumentPosition(host) & 4)) hero.parentNode.insertBefore(sec, hero);
    else if (anchor) anchor.insertAdjacentElement('afterend', sec); else host.insertBefore(sec, host.firstChild);
    sec.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (!b) return; var m = masters[+b.getAttribute('data-i')]; var hi = sec.querySelector('.lx-hi'); if (hi) hi.remove(); if (m) talk(m); });
    plinth(sec.querySelector('.lx-stage'), masters);
    /* T24: clay-diorama interior framing for every room behind an entrance band (see lll-clay-interior.css) */
    if (!document.getElementById('lx-clay-css')) { var cl = document.createElement('link'); cl.id = 'lx-clay-css'; cl.rel = 'stylesheet'; cl.href = 'lll-clay-interior.css'; document.head.appendChild(cl); }
    document.documentElement.classList.add('lx-clay'); document.documentElement.setAttribute('data-lx-wing', w);
    /* T24: Wing 05 (World & Cultures) rooms get the toy-diorama globe beside the entrance (their HTML stays untouched) */
    if (w === 5 && !document.getElementById('lx-globe')) {
      var gs = document.createElement('section'); gs.id = 'lx-globe'; gs.className = 'lx-globe'; gs.setAttribute('aria-label', 'Toy-diorama globe');
      gs.innerHTML = '<div class="lx-globe-copy"><p class="lx-kick">World &amp; Cultures · Toy globe</p><h2>Spin the clay globe</h2><p>Every gold pin marks a country outline. Tap one to open its research log.</p></div><div class="lx-globe-stage"></div>';
      if (sec.parentNode) sec.parentNode.insertBefore(gs, sec.nextSibling);
      var go = function () { if (window.LLL_TOY_GLOBE) window.LLL_TOY_GLOBE(gs.querySelector('.lx-globe-stage')); };
      if (window.LLL_TOY_GLOBE) go(); else { var tgs = document.createElement('script'); tgs.src = 'lll-toy-globe.js'; tgs.onload = go; document.head.appendChild(tgs); }
    }
    document.documentElement.style.setProperty('--lx-crest', 'url(assets/t16/icon/wing-' + w + '.webp)');
    if (room && !RM) entrance(art, w, title, acc);
    guides();
  }

  /* ---------- T22: section guides ----------
     A room whose page now redirects into a section of another room keeps its master: the master stands on a small
     plinth at that section. animal-atlas.html redirects to the Field Guide Zoo's A–Z view (animals.html#az), so
     Gwen Ormsby greets visitors just above the zoo, with a link into the A–Z directory. */
  var GUIDES = { 'animals.html': [{ room: 'animal-atlas.html', at: '#zoo500', title: 'Zoo A–Z directory', role: 'Room Curator · Zoo & A–Z Guide', href: '#az', go: 'Open the Zoo A–Z' }] };
  function guides() {
    var C = window.LLL_CAST, list = GUIDES[here] || [];
    list.forEach(function (g) {
      var who = C.rooms.filter(function (r) { return r.f === g.room; })[0], at = document.querySelector(g.at); if (!who || !at || !at.parentNode) return;
      var w = who.w, acc = tint(ACC[w] || ACC[0], (hsh(who.f) % 29) - 14);
      var m = { kind: 'room', who: who, slug: slugOf(who.f), label: who.name + ', ' + g.role };
      var sec = document.createElement('section'); sec.className = 'lx-band lx-mini'; sec.setAttribute('aria-label', g.title); sec.setAttribute('data-wing', w); sec.style.setProperty('--lx-a', acc);
      sec.innerHTML = '<div class="lx-stage"><div class="lx-motif" aria-hidden="true"></div><div class="lx-plaque">' +
        '<p class="lx-kick">' + (w ? 'Wing ' + ('0' + w).slice(-2) + ' · ' + esc(WN[w]) : esc(WN[0])) + '</p><p class="lx-title">' + esc(g.title) + '</p>' +
        '<p class="lx-who"><button type="button" class="lx-meet" data-i="0">Talk to ' + esc(who.name) + '<small>' + esc(g.role) + '</small></button>' +
        '<a class="lx-meet lx-go" href="' + g.href + '">' + esc(g.go) + '<small>Every Field Guide species, A to Z</small></a></p></div><div class="lx-floor"></div></div>';
      at.parentNode.insertBefore(sec, at);
      sec.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (!b) return; var hi = sec.querySelector('.lx-hi'); if (hi) hi.remove(); talk(m); });
      plinth(sec.querySelector('.lx-stage'), [m]);
    });
  }

  /* ---------- T21: masters on the Welcome Plinth ----------
     The Room Curator and the Wing Director stand together on the entrance plinth instead of pacing across the text.
     Illusion of Life: idle breathing (CSS), blinking, a friendly wave with anticipation and follow-through,
     and now and then a squash-and-stretch step in place. Reduced motion: a still standing pose. */
  var T21 = 'assets/t21/cast/', FR = { idle: 0, blink: 1, wave: 2, a: 3, b: 4 };
  function plinth(stage, masters) {
    var pl = document.createElement('div'); pl.className = 'lx-plinth';
    pl.innerHTML = '<div class="lx-plinth-top" aria-hidden="true"></div><div class="lx-plinth-face" aria-hidden="true"><span>Welcome</span></div>';
    var hosts = masters.map(function (m, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'lx-host'; b.setAttribute('data-i', i);
      b.setAttribute('aria-label', 'Talk to ' + m.label);
      b.innerHTML = '<span class="lx-fig"><span class="lx-breath" style="animation-delay:-' + (i * 1.3).toFixed(1) + 's"><span class="lx-sprite" style="background-image:url(' + T21 + m.slug + '.webp)"></span></span></span>' +
        '<span class="lx-name" aria-hidden="true" data-n="' + esc(m.who.name) + '"></span>';
      pl.appendChild(b);
      var k = { el: b, fig: b.firstChild, sp: b.querySelector('.lx-sprite'), seed: hsh(m.slug) || 7, busy: 0 };
      var probe = new Image(); probe.onerror = function () { b.classList.add('lx-old'); k.sp.style.backgroundImage = 'url(' + sheet(m.slug) + ')'; k.old = 1; }; probe.src = T21 + m.slug + '.webp';
      return k;
    });
    stage.appendChild(pl);
    if (masters.length) { var hi = document.createElement('p'); hi.className = 'lx-hi'; hi.setAttribute('aria-hidden', 'true'); hi.textContent = 'Hello! Tap me to talk.'; pl.appendChild(hi); }
    hosts.forEach(function (k, i) { k.slug = masters[i].slug; k.side = i ? 1 : -1; k.x = 0; });
    if (RM) return;
    /* State Tree (after Unreal's State Trees): Idle -> Greet -> Patrol -> Talk -> Yield, one tree per master.
       Idle: breathing (CSS) and blinking. Greet: a wave with anticipation and follow-through when the plinth comes
       into view or a pointer or keyboard focus arrives (then a cool-down). Patrol: a few squash-and-stretch steps along
       the plinth top and back. Talk: while this master's conversation is open, a calm nod and no wandering.
       Yield: after the talk, or while the other master is talking, step back to place and settle with a small bow.
       Secondary motion (after Control Rig springs): the figure leans into each move and a damped spring
       brings the lean back past upright and to rest, so stops never look frozen. */
    function rnd(k) { k.seed = (k.seed * 1103515245 + 12345) >>> 0; return (k.seed % 10000) / 10000; }
    function frame(k, f) { if (k.old) f = f === FR.a ? 1 : f === FR.b ? 2 : 0; k.sp.style.backgroundPosition = (k.old ? f * 50 : f * 25) + '% ' + (k.old ? '100%' : '0'); }
    function anim(el, kf, ms, ease) { return el.animate ? el.animate(kf, { duration: ms, easing: ease || 'cubic-bezier(.23,1,.32,1)' }) : null; }
    function set(k, st) { k.st = st; k.el.setAttribute('data-state', st); }
    function place(k, x, face) { k.x = x; k.el.style.transform = 'translateX(' + x.toFixed(1) + 'px)'; k.sp.style.transform = face < 0 ? 'scaleX(-1)' : ''; }
    function settle(k, dir) {      /* the damped lean spring: lean in, overshoot, settle */
      anim(k.fig, [{ transform: 'rotate(' + (3 * dir) + 'deg)' }, { transform: 'rotate(' + (-1.6 * dir) + 'deg)', offset: .4 }, { transform: 'rotate(' + (.6 * dir) + 'deg)', offset: .75 }, { transform: 'rotate(0)' }], 520, 'ease-out');
    }
    function blink(k) { if (k.st !== 'idle') return; frame(k, FR.blink); setTimeout(function () { if (k.st === 'idle') frame(k, FR.idle); }, 130); }
    function greet(k) {
      var now = Date.now(); if (k.st !== 'idle' || now < (k.cool || 0)) return; k.cool = now + 6000; set(k, 'greet');
      anim(k.fig, [{ transform: 'none' }, { transform: 'scale(1.05,.94)' }, { transform: 'none' }], 200);                       /* anticipation */
      setTimeout(function () { if (k.st !== 'greet') return; frame(k, FR.wave);
        anim(k.fig, [{ transform: 'rotate(0)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(1.5deg)' }, { transform: 'rotate(-.6deg)' }, { transform: 'rotate(0)' }], 1100, 'ease-in-out'); /* follow-through */
      }, 180);
      setTimeout(function () { if (k.st === 'greet') { frame(k, FR.idle); set(k, 'idle'); } }, 1400);
    }
    function walk(k, to, done) {   /* squash-and-stretch steps from k.x to "to" */
      var from = k.x, n = 0, N = 4, dir = to > from ? 1 : -1;
      (function one() {
        if (k.st !== 'patrol' && k.st !== 'yield') return;
        frame(k, n % 2 ? FR.b : FR.a); place(k, from + (to - from) * (n + 1) / N, dir);
        anim(k.fig, [{ transform: 'translateY(0) scale(1.03,.96)' }, { transform: 'translateY(-4px) scale(.98,1.03)', offset: .45 }, { transform: 'translateY(0) scale(1.02,.98)' }], 220, 'ease-in-out');
        if (++n < N) setTimeout(one, 220); else setTimeout(function () { frame(k, FR.idle); place(k, to, 1); settle(k, dir); done && done(); }, 240);
      })();
    }
    function patrol(k) {
      if (k.st !== 'idle') return; set(k, 'patrol');
      var out = k.side * (8 + rnd(k) * 8);
      walk(k, out, function () { setTimeout(function () { if (k.st === 'patrol') walk(k, 0, function () { if (k.st === 'patrol') set(k, 'idle'); }); }, 900); });
    }
    function talkOn(k) { set(k, 'talk'); frame(k, FR.idle); place(k, k.x, 1); }
    function yieldTo(k, then) {    /* back to place, a small bow, then Idle with a cool-down so it does not greet again at once */
      set(k, 'yield'); k.cool = Date.now() + 8000;
      var fin = function () { anim(k.fig, [{ transform: 'none' }, { transform: 'scale(1.03,.95) translateY(2px)' }, { transform: 'none' }], 420); if (k.st === 'yield') set(k, then || 'idle'); };
      if (Math.abs(k.x) > .5) walk(k, 0, fin); else fin();
    }
    var timers = [], on = false;
    function loop(k, fn, lo, hi) { (function next() { timers.push(setTimeout(function () { if (on) fn(k); next(); }, lo + rnd(k) * (hi - lo))); })(); }
    hosts.forEach(function (k, i) {
      set(k, 'idle');
      loop(k, blink, 2400, 5200); loop(k, patrol, 9000, 16000);
      k.el.addEventListener('pointerenter', function () { greet(k); });
      k.el.addEventListener('focus', function () { greet(k); });
      setTimeout(function () { if (on) greet(k); }, 700 + i * 650);
    });
    document.addEventListener('lll-npc-talk', function (e) {
      var d = e.detail || {};
      hosts.forEach(function (k) {
        if (d.open && d.slug === k.slug) talkOn(k);
        else if (d.open && k.st !== 'yield') yieldTo(k, 'wait');           /* someone else is talking: stand aside quietly */
        else if (!d.open && (k.st === 'talk' || k.st === 'wait')) yieldTo(k);
      });
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { var was = on; on = es[0].isIntersecting && !document.hidden; if (on && !was) hosts.forEach(function (k, i) { setTimeout(function () { greet(k); }, 300 + i * 500); }); }).observe(pl); else on = true;
    document.addEventListener('visibilitychange', function () { if (document.hidden) on = false; });
  }
  function talk(m) {
    var kind = m.kind, ref = kind === 'wing' ? m.who.n : m.who;
    if (kind === 'beam') { if (window.LLL_CAST_OPEN) return window.LLL_CAST_OPEN('beam'); var f = document.querySelector('.lab-assist-fab'); if (f) return f.click(); }
    if (window.LLL_TALK) return window.LLL_TALK(kind, ref);
    if (window.LLL_NPC_TALK) return window.LLL_NPC_TALK(kind, ref);
    var s = document.createElement('script'); s.src = 'npc-dialogue.js'; s.onload = function () { window.LLL_NPC_TALK ? window.LLL_NPC_TALK(kind, ref) : window.LLL_CAST_OPEN && window.LLL_CAST_OPEN(kind, ref); }; document.head.appendChild(s);
  }

  /* ---------- "now entering" card, once per room per visit ---------- */
  function entrance(art, w, title, acc) {
    var key = 'lll-lx-seen:' + here; try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch (e) { return; }
    var o = document.createElement('div'); o.className = 'lx-enter'; o.setAttribute('aria-hidden', 'true'); o.style.setProperty('--lx-a', acc);
    o.innerHTML = '<div class="lx-enter-card"><img src="' + art + '" alt="" width="720" height="480"><p>Now entering · ' + (w ? 'Wing ' + ('0' + w).slice(-2) : 'Atrium') + '</p><b>' + esc(title) + '</b></div>';
    document.body.appendChild(o);
    setTimeout(function () { o.classList.add('out'); }, 1050);
    setTimeout(function () { o.remove(); }, 1500);
  }
  function wait() { if (window.LLL_CAST && window.LLL_CAST.rooms) return start(); var n = 0, t = setInterval(function () { if ((window.LLL_CAST && window.LLL_CAST.rooms) || ++n > 40) { clearInterval(t); start(); } }, 150); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wait); else wait();
})();
