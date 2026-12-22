/* T21: NPC dialogue box for Wing Directors and Room Curators.
   window.LLL_NPC_TALK(kind, ref)  kind 'room' (ref = cast room record or file name) | 'wing' (ref = wing number)
   Each master talks only about their own room or wing. The Study Room is the exception: its master chats about any wing.
   Lines come from npc-dialogue-data.js (quoted from the Lab's own room descriptions and pages) and museum-cast-data.js.
   The portrait is the Blender render of the same clay model used for the master's walking and stage sprite. */
(function () {
  'use strict';
  if (window.LLL_NPC_TALK) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var WN = ["Grand Atrium", "Cosmos & Astronomy", "Matter, Physics & Chemistry", "Wildlife, Fossils & Natural History", "Discovery, Computing & Innovation", "World & Cultures: 195 Nations", "Sports & Champions", "People & Legacies", "Library, Language & Connections", "At the Table", "Earth, Oceans & Climate", "Human Body, Mind & Medicine", "Engineering, Aviation & Megastructures", "Time Machine & Chronicles", "Visual Arts & World Museum of Antiquities", "Screen, Awards & Prizes", "Conquerors, Empires & Military History", "Global Brands & Industry", "Destinations & Journeys", "Motorsport, Cycling & Endurance", "Music, Theatre & Performing Arts", "Laws, Treaties & World Order"];
  var STUDY = 'study-room.html';
  var box, last, state;
  function need(src, test, cb) { if (test()) return cb(); var s = document.createElement('script'); s.src = src; s.onload = cb; s.onerror = cb; document.head.appendChild(s); }
  function data(cb) {
    if (!document.querySelector('link[href="npc-dialogue.css"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'npc-dialogue.css'; document.head.appendChild(l); }
    need('museum-cast-data.js', function () { return window.LLL_CAST && window.LLL_CAST.rooms; }, function () {
      need('npc-dialogue-data.js', function () { return window.LLL_NPC_LINES; }, cb); });
  }
  function slug(f) { return String(f).replace(/\.html$/, ''); }
  function portrait(s) { return 'assets/t21/portrait/' + s + '.webp'; }
  function title(f) { var L = window.LLL_NPC_LINES || {}, C = window.LLL_CAST, r = C && C.rooms.filter(function (x) { return x.f === f; })[0]; return (L.titles && L.titles[f]) || (r && r.t) || f.replace(/\.html$/, '').replace(/-/g, ' '); }
  function pick(list, n, seed) { var a = list.slice(), out = []; seed = seed || Date.now(); while (a.length && out.length < n) { seed = (seed * 1103515245 + 12345) >>> 0; out.push(a.splice(seed % a.length, 1)[0]); } return out; }
  function roomLink(f, extra) { return '<a class="npc-room" href="' + esc(f) + '"><b>' + esc(title(f)) + '</b>' + (extra ? '<small>' + esc(extra) + '</small>' : '') + '</a>'; }

  /* ---------- the conversation tree ---------- */
  function who(kind, ref) {
    var C = window.LLL_CAST, L = window.LLL_NPC_LINES;
    if (kind === 'wing') { var w = C.wings[+ref - 1]; return { kind: 'wing', n: w.n, rec: w, name: w.name, role: 'Wing Director · Wing ' + ('0' + w.n).slice(-2) + ' ' + w.wing, slug: 'wing-' + w.n, lines: L.wings[w.n] || { rooms: [], facts: [] } }; }
    var r = typeof ref === 'string' ? C.rooms.filter(function (x) { return x.f === ref; })[0] : ref; if (!r) return null;
    return { kind: 'room', f: r.f, rec: r, w: r.w, name: r.name, role: 'Room Curator · ' + r.role, slug: slug(r.f), lines: L.rooms[r.f] || {}, study: r.f === STUDY };
  }
  function greeting(p) {
    if (p.study) return 'Welcome to the Study Room. This is the one room where we can talk about anything in the Lab: pick a wing, or let us compare notes across all nine.';
    if (p.kind === 'wing') return '“' + p.rec.line + '” I look after Wing ' + ('0' + p.n).slice(-2) + ', ' + p.rec.wing + ': ' + p.lines.rooms.length + ' rooms. What would you like to know?';
    return 'Welcome to ' + title(p.f) + '. I am ' + p.name + ', ' + p.rec.role + '. Ask me anything about this room.';
  }
  function menu(p) {
    if (p.study) return [['wings', 'Let’s talk about a wing'], ['compare', 'Compare notes across wings'], ['anything', 'Ask about anything'], ['followup', 'Ask a follow-up'], ['bye', 'Goodbye']];
    return [['about', p.kind === 'wing' ? 'Tell me about this wing' : 'Tell me about this room'], ['fact', 'What’s the most surprising fact here?'], ['next', 'Recommend what to explore next'], ['followup', 'Ask a follow-up'], ['bye', 'Goodbye']];
  }
  function siblings(p) {
    var L = window.LLL_NPC_LINES, w = p.kind === 'wing' ? p.n : p.w, list = ((L.wings[w] || {}).rooms || []).filter(function (f) { return f !== p.f && f !== location.pathname.split('/').pop(); });
    return list;
  }
  function answer(p, id, arg) {
    var L = window.LLL_NPC_LINES, ln = p.lines, back = [['menu', 'Ask something else'], ['bye', 'Goodbye']];
    if (id === 'menu') return { say: p.study ? 'What shall we chat about?' : 'What else would you like to know?', opts: menu(p) };
    if (id === 'about') {
      if (p.kind === 'wing') { var fs = ln.rooms || []; return { say: 'Wing ' + ('0' + p.n).slice(-2) + ', ' + p.rec.wing + ', has ' + fs.length + ' rooms. ' + (fs.length ? 'They are: ' + fs.slice(0, 8).map(title).join(', ') + (fs.length > 8 ? ', and ' + (fs.length - 8) + ' more.' : '.') : ''), opts: [['next', 'Which one should I start with?'], ['fact', 'Tell me a surprising fact'], ['menu', 'Ask something else']] }; }
      var t = ln.about || 'This room’s description is on the wall label above.'; if (ln.more) t += ' ' + ln.more;
      return { say: t, list: ln.you && ln.you.length ? ['Here you can:'].concat(ln.you) : null, opts: [['fact', 'What’s the most surprising fact here?'], ['next', 'Recommend what to explore next'], ['menu', 'Ask something else']] };
    }
    if (id === 'fact') {
      if (p.kind === 'wing') {
        var F = ln.facts || []; if (!F.length) return { say: 'Every room in this wing has its own wall label; open one and its Room Curator will tell you more.', opts: back };
        state.fi = ((state.fi == null ? -1 : state.fi) + 1) % F.length; var fx = F[state.fi];
        return { say: 'From ' + title(fx[0]) + ': ' + fx[1], links: [fx[0]], opts: [['fact', F.length > 1 ? 'Another one from this wing' : 'Tell me again'], ['next', 'Recommend what to explore next'], ['menu', 'Ask something else']] };
      }
      return { say: ln.fact || ln.about || 'This room’s most surprising find is on the wall label above.', opts: [['next', 'Recommend what to explore next'], ['followup', 'Ask a follow-up'], ['menu', 'Ask something else']] };
    }
    if (id === 'next') {
      var sib = siblings(p); if (!sib.length) return { say: 'This is the only room on this corridor. The Grand Atrium has a door to every wing.', links: ['index.html'], opts: back };
      var three = pick(sib, 3, (p.slug.length * 7919) + (state.ni = (state.ni || 0) + 1));
      return { say: p.kind === 'wing' ? 'In my wing, I would start with these:' : 'If you liked this room, these are next door in Wing ' + ('0' + p.w).slice(-2) + ':', links: three, opts: [['next', 'Suggest different rooms'], ['menu', 'Ask something else'], ['bye', 'Goodbye']] };
    }
    if (id === 'followup') {
      var o = [['who', 'Who are you?']]; if (!p.study && p.kind === 'room') o.push(['how', 'How do I use this room?']);
      o.push(['beam', 'Ask Beam about ' + (p.study ? 'the whole Lab' : p.kind === 'wing' ? 'this wing' : 'this room')]); o.push(['menu', 'Back']);
      return { say: 'Of course. What would you like to ask?', opts: o };
    }
    if (id === 'how') { var you = (ln.you || []).filter(Boolean); return { say: you.length ? 'Here is how this room works:' : 'Scroll down from the wall label: every exhibit opens with a click or a tap, and the controls each have a label.', list: you.length ? you : null, opts: back }; }
    if (id === 'who') return { say: p.name + ', ' + (p.kind === 'wing' ? 'Wing Director of ' + p.rec.wing + '. ' + p.rec.role + '.' : p.rec.role + ' of ' + title(p.f) + '.') + ' My full file, with my career before the Lab, is on my card. (Characters in the Lab are fictional.)', opts: [['card', 'Open my card'], ['menu', 'Ask something else']] };
    if (id === 'card') { close(); if (window.LLL_CAST_OPEN) window.LLL_CAST_OPEN(p.kind, p.kind === 'wing' ? p.n : p.rec); return null; }
    if (id === 'beam') { close(); var f = document.querySelector('.lab-assist-fab'); if (f) f.click(); return null; }
    /* ---- Study Room only ---- */
    if (id === 'wings') return { say: 'Which wing shall we talk about?', opts: WN.slice(1).map(function (n, i) { return ['wing:' + (i + 1), ('0' + (i + 1)).slice(-2) + ' · ' + n]; }).concat([['menu', 'Back']]), grid: 1 };
    if (/^wing:/.test(id)) {
      var wn = +id.slice(5), W = L.wings[wn] || { rooms: [], facts: [] }, ff = W.facts.length ? W.facts[(state['w' + wn] = ((state['w' + wn] || 0) + 1)) % W.facts.length] : null;
      return { say: 'Wing ' + ('0' + wn).slice(-2) + ', ' + WN[wn] + ', has ' + W.rooms.length + ' rooms.' + (ff ? ' One I like, from ' + title(ff[0]) + ': ' + ff[1] : ''), links: pick(W.rooms, 3, wn * 31 + (state.ni = (state.ni || 0) + 1)), opts: [['wing:' + wn, 'More from this wing'], ['wings', 'Another wing'], ['compare', 'Compare notes'], ['menu', 'Back']] };
    }
    if (id === 'compare') {
      var ws = pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (n) { return (L.wings[n] || {}).facts && L.wings[n].facts.length; }), 2, (state.ci = (state.ci || 0) + 1) * 977 + 13);
      var a = L.wings[ws[0]].facts[state.ci % L.wings[ws[0]].facts.length], b = L.wings[ws[1]].facts[(state.ci + 1) % L.wings[ws[1]].facts.length];
      return { say: 'Here are my notes from two wings. Wing ' + ('0' + ws[0]).slice(-2) + ' (' + WN[ws[0]] + '), ' + title(a[0]) + ': ' + a[1] + ' And Wing ' + ('0' + ws[1]).slice(-2) + ' (' + WN[ws[1]] + '), ' + title(b[0]) + ': ' + b[1], links: [a[0], b[0]], opts: [['compare', 'Compare two more'], ['wings', 'Talk about one wing'], ['menu', 'Back']] };
    }
    if (id === 'anything') return { say: 'Ask me about any wing, room, animal, award or champion in the Lab. I check the Lab’s own records, the same ones Beam reads.', ask: 1, opts: [['menu', 'Back'], ['bye', 'Goodbye']] };
    if (id === 'q') {
      var A = null; try { A = window.LabAssistant && window.LabAssistant.localAnswer(arg); } catch (e) {}
      if (A && A.answer) return { say: A.answer, links: (A.links || []).slice(0, 4).map(function (k) { return k.url; }).filter(Boolean), ask: 1, opts: [['menu', 'Back'], ['bye', 'Goodbye']] };
      return { say: 'I could not find that in the Lab’s records here. Beam can search every room: try asking Beam.', ask: 1, opts: [['beam', 'Ask Beam'], ['menu', 'Back']] };
    }
    if (id === 'bye') { close(); return null; }
    return { say: '…', opts: back };
  }

  /* ---------- the box ---------- */
  var typing = 0;
  function render(p, step) {
    if (!step) return;
    var b = box.querySelector('.npc-body');
    var links = (step.links || []).map(function (f) { var a = (window.LLL_NPC_LINES.rooms[f] || {}).about; return roomLink(f, a && a.length > 110 ? a.slice(0, 106).replace(/\s+\S*$/, '') + '…' : a); }).join('');
    b.innerHTML = '<p class="npc-say" aria-live="polite"></p>' + (step.list ? '<ul class="npc-list">' + step.list.map(function (x, i) { return i === 0 && /:$/.test(x) ? '' : '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + (links ? '<div class="npc-links">' + links + '</div>' : '') +
      (step.ask ? '<form class="npc-ask"><label class="npc-sr" for="npc-q">Your question</label><input id="npc-q" type="text" maxlength="160" placeholder="e.g. Who won the 2024 Oscar for Best Picture?" autocomplete="off"><button type="submit">Ask</button></form>' : '') +
      '<div class="npc-opts' + (step.grid ? ' npc-grid' : '') + '" role="group" aria-label="Reply options">' + step.opts.map(function (o, i) { return '<button type="button" data-o="' + esc(o[0]) + '"><span aria-hidden="true">' + (i < 9 ? i + 1 : '') + '</span>' + esc(o[1]) + '</button>'; }).join('') + '</div>';
    var say = b.querySelector('.npc-say'), txt = step.say; clearInterval(typing);
    if (RM || txt.length > 420) say.textContent = txt;
    else { var k = 0; say.textContent = ''; say.setAttribute('aria-busy', 'true'); typing = setInterval(function () { k = Math.min(txt.length, k + 3); say.textContent = txt.slice(0, k); if (k >= txt.length) { clearInterval(typing); say.removeAttribute('aria-busy'); } }, 16); say.addEventListener('click', function () { clearInterval(typing); say.textContent = txt; }); }
    box.classList.remove('npc-talk'); void box.offsetWidth; box.classList.add('npc-talk');
    var f = b.querySelector('#npc-q') || b.querySelector('.npc-opts button'); if (f) f.focus({ preventScroll: true });
  }
  function open(kind, ref) {
    data(function () {
      var p = who(kind, ref); if (!p) return;
      last = document.activeElement; state = { p: p };
      [].forEach.call(document.querySelectorAll('.cast-hi, .lx-hi'), function (n) { n.remove(); });
      if (!box) {
        box = document.createElement('div'); box.className = 'npc'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'false');
        document.body.appendChild(box);
        box.addEventListener('click', function (e) {
          var t = e.target.closest('[data-o]'); if (t) return render(state.p, answer(state.p, t.getAttribute('data-o')));
          if (e.target.closest('.npc-x')) close();
        });
        box.addEventListener('submit', function (e) { e.preventDefault(); var q = box.querySelector('#npc-q'); if (q && q.value.trim()) render(state.p, answer(state.p, 'q', q.value.trim())); });
        box.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') { e.stopPropagation(); return close(); }
          if (/^[1-9]$/.test(e.key) && e.target.tagName !== 'INPUT') { var bs = box.querySelectorAll('.npc-opts button'); if (bs[+e.key - 1]) { e.preventDefault(); bs[+e.key - 1].click(); } }
        });
      }
      box.setAttribute('aria-label', 'Conversation with ' + p.name);
      box.innerHTML = '<div class="npc-card"><figure class="npc-face"><img src="' + portrait(p.slug) + '" alt="" width="210" height="240" onerror="this.onerror=null;this.src=\'assets/t16/cast/' + p.slug + '.webp\';this.classList.add(\'npc-sheet\')"></figure>' +
        '<div class="npc-main"><header><b>' + esc(p.name) + '</b><small>' + esc(p.role) + '</small><button type="button" class="npc-x" aria-label="End the conversation">×</button></header><div class="npc-body"></div></div></div>';
      box.hidden = false; requestAnimationFrame(function () { box.classList.add('on'); });
      render(p, { say: greeting(p), opts: menu(p) });
      tell(true, p.slug);
    });
  }
  function close() { if (!box || box.hidden) return; clearInterval(typing); box.classList.remove('on'); box.hidden = true; tell(false, state && state.p && state.p.slug); if (last && last.focus && document.contains(last)) last.focus({ preventScroll: true }); }
  /* T21: the masters' State Trees listen for this to enter Talk and Yield */
  function tell(on, slug) { try { document.dispatchEvent(new CustomEvent('lll-npc-talk', { detail: { open: on, slug: slug } })); } catch (e) {} }
  window.LLL_NPC_TALK = open;
  window.LLL_NPC_CLOSE = close;
})();
