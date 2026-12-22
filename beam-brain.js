/* Beam brain (T8dj). Runs entirely in the browser on the Lab's own data: no live language model, no network calls.
   It adds what a proper assistant needs on top of the keyword index:
   - conversation memory (last topic, a short facet cycle for "tell me more", the visitor's first name for this visit)
   - structured answers composed from data: Empires & Conquerors dossiers, Time Machine plaques, the museum cast
   - hand-offs to the Room Curator and Wing Director of whatever room the answer points to
   - a "did you mean" rescue so a miss never ends in a dead end.
   It never invents a fact: where a field is missing it says so. */
(function () {
  'use strict';
  var KEY = 'lll-beam-brain-v1', M = { last: null, facet: 0, name: '', turns: 0 };
  try { var raw = sessionStorage.getItem(KEY); if (raw) M = Object.assign(M, JSON.parse(raw)); } catch (e) {}
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(M)); } catch (e) {} }
  var fold = function (t) { return ' ' + String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' '; };
  var loaded = {};
  function need(src, test) { if (test && test()) return Promise.resolve(); if (loaded[src]) return loaded[src]; loaded[src] = new Promise(function (res) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = res; document.head.appendChild(s); }); return loaded[src]; }
  var here = (location.pathname.split('/').pop() || 'index.html');
  var fmt = function (n) { return n >= 10 ? Math.round(n * 10) / 10 + '' : (Math.round(n * 100) / 100) + ''; };
  var pick = function (a) { return a[(M.turns + a.length) % a.length]; };

  /* ---------- Empires ---------- */
  var ALIAS = { achaemenid: ['persian', 'persians', 'cyrus', 'darius', 'persia'], macedonian: ['alexander', 'macedon', 'alexander the great'], maurya: ['mauryan', 'ashoka', 'asoka', 'chandragupta'], qin: ['qin shi huang', 'first emperor'], roman: ['rome', 'romans', 'augustus', 'trajan'], hunnic: ['huns', 'hun', 'attila'], umayyad: ['umayyads'], abbasid: ['abbasids'], mongol: ['mongols', 'genghis', 'chinggis', 'kublai', 'golden horde'], timurid: ['timur', 'tamerlane'], aztec: ['aztecs', 'mexica'], inca: ['incas', 'tawantinsuyu'], ottoman: ['ottomans', 'suleiman'], spanish: ['spain', 'conquistadors'], french: ['napoleon', 'napoleonic', 'france'], qing: ['manchu', 'kangxi', 'qianlong'], russian: ['russia', 'tsarist', 'tsars'], british: ['britain', 'uk', 'raj'], japan: ['japanese', 'imperial japan'], nazi: ['nazis', 'third reich', 'axis', 'nazi germany'], italy: ['fascist italy', 'italian empire'] };
  var BARE = { mongol: 1, roman: 1, ottoman: 1, inca: 1, aztec: 1, abbasid: 1, umayyad: 1, timurid: 1, hunnic: 1, achaemenid: 1, macedonian: 1, maurya: 1, qin: 1, qing: 1, nazi: 1 };
  var EMP, EIDX;
  function empires() {
    return need('empires-data.js', function () { return window.LLL_EMPIRES; }).then(function () {
      EMP = window.LLL_EMPIRES; if (!EMP) return null;
      if (!EIDX) EIDX = EMP.list.map(function (e) { var names = [e.id, fold(e.name).trim(), fold(e.short).trim()].concat(ALIAS[e.id] || []).map(function (n) { return fold(n); }); return { e: e, names: names }; });
      return EMP;
    });
  }
  function areaOf(e) { return Array.isArray(e.area) ? { v: (e.area[0] + e.area[1]) / 2, txt: fmt(e.area[0]) + '–' + fmt(e.area[1]) } : { v: e.area, txt: fmt(e.area) }; }
  function pct(e) { var a = areaOf(e), l = EMP.landKm2; return Array.isArray(e.area) ? fmt(e.area[0] / l * 100) + '–' + fmt(e.area[1] / l * 100) : fmt(a.v / l * 100); }
  function rank(e) { var v = areaOf(e).v; return 1 + EMP.list.filter(function (x) { return areaOf(x).v > v; }).length; }
  function findEmps(f, ctx) {
    var out = [];
    EIDX.forEach(function (o) {
      var at = -1, strong = false;
      o.names.forEach(function (n, i) { var k = f.indexOf(n); if (k >= 0 && n.trim().length > 2 && (at < 0 || k < at)) { at = k; if (i < 3 && (BARE[o.e.id] || ctx)) strong = true; else if (ctx) strong = true; } });
      if (at >= 0 && strong) out.push({ e: o.e, at: at });
    });
    return out.sort(function (a, b) { return a.at - b.at; }).map(function (x) { return x.e; });
  }
  var FACETS = ['overview', 'rise', 'fall', 'countries', 'deaths', 'goal'];
  function empLine(e, facet) {
    var a = areaOf(e), fall = e.fall || 'Not in the Lab.';
    switch (facet) {
      case 'area': return 'At its peak (' + e.peak + ') the ' + e.name + ' covered about ' + a.txt + ' million km², roughly ' + pct(e) + '% of Earth’s land, which ranks it number ' + rank(e) + ' of the ' + EMP.list.length + ' empires in the Lab’s explorer. Outlines in the explorer are schematic, so treat overlaps as estimates.';
      case 'rulers': return 'Key rulers of the ' + e.name + ': ' + e.rulers.join('; ') + '.';
      case 'goal': return 'Strategic goal of the ' + e.name + ': ' + e.goal;
      case 'deaths': return 'Casualties linked to the ' + e.name + ': ' + e.deaths + ' The Lab only quotes scholarly ranges where documented and otherwise says the figure is not documented.';
      case 'countries': return 'Modern countries the ' + e.name + ' spanned at or near its peak: ' + e.countries.join(', ') + '.';
      case 'rise': return 'Rise of the ' + e.name + ': ' + e.rise;
      case 'fall': return 'Fall of the ' + e.name + ': ' + fall;
      default: return 'The ' + e.name + ' (' + e.span + ') peaked around ' + e.peak + ' with about ' + a.txt + ' million km² (' + pct(e) + '% of Earth’s land). Rulers include ' + e.rulers.slice(0, 2).join('; ') + '. Aim: ' + e.goal.replace(/\s+$/, '');
    }
  }
  function empFacet(raw) {
    if (/\b(how big|area|size|large|largest|km|square|land|percent|biggest)\b/.test(raw)) return 'area';
    if (/\b(rulers?|emperors?|kings?|leaders?|who ruled|who led|khan|sultan|caliph)\b/.test(raw)) return 'rulers';
    if (/\b(goal|aim|why|purpose|strategy|strategic|motive|wanted)\b/.test(raw)) return 'goal';
    if (/\b(death|deaths|died|killed|casualt\w*|toll|victims|massacre|war dead)\b/.test(raw)) return 'deaths';
    if (/\b(countries|modern|today|nations|spanned|covered)\b/.test(raw)) return 'countries';
    if (/\b(rise|rose|begin|began|start|founded|origin|how did .* (grow|start|begin|rise))\b/.test(raw)) return 'rise';
    if (/\b(fall|fell|collapse|collapsed|end|ended|decline|declined|destroyed|defeat)\b/.test(raw)) return 'fall';
    return 'overview';
  }
  function empIntent(q, raw, f) {
    var ctx = /\b(compare|versus|vs|bigger|larger|empires?|conquer|conquest|conquerors?|dominion|territor|peak|dynasty|khanate|caliphate|sultanate|reich|ruled|rulers?)\b/.test(raw);
    var follow = /\b(it|its|that empire|they|them|their)\b/.test(raw) || /^(tell me more|more|go on|continue|why|how did it|what happened)/.test(raw.trim());
    return empires().then(function (E) {
      if (!E) return null;
      var es = findEmps(f, ctx);
      var links = function (arr) { return arr.slice(0, 3).map(function (e) { return { url: 'time-machine.html#empire-' + e.id, title: e.name + ' dossier' }; }); };
      if (/\b(list|all|how many|name)\b/.test(raw) && /\bempires\b/.test(raw) && !es.length && !/\b(ruled|spanned|covered|controlled|held)\b/.test(raw)) {
        return { answer: 'The Empires & Conquerors Territorial Explorer in the Time Machine has ' + E.list.length + ' empires, shown at their peak: ' + E.list.map(function (e) { return e.short; }).join(', ') + '. Pick one for a full dossier, or switch to “Compare two” to overlay two outlines.', links: [{ url: 'time-machine.html#empires-explorer', title: 'Open the Empires explorer' }], sugg: ['Which empire was largest?', 'Compare Rome and the Mongols', 'Tell me about the Inca'], topic: { k: 'empires' } };
      }
      if (/\b(largest|biggest|greatest|most land|top)\b/.test(raw) && (ctx || /\bempire\b/.test(raw)) && !es.length) {
        var top = E.list.slice().sort(function (a, b) { return areaOf(b).v - areaOf(a).v; }).slice(0, 5);
        return { answer: 'By peak area in the explorer: ' + top.map(function (e, i) { return (i + 1) + '. ' + e.short + ' (' + areaOf(e).txt + ' million km²)'; }).join('; ') + '. Areas are scholarly estimates and some are ranges; the Nazi/Axis figure is an uncited infobox estimate, so it is flagged in its dossier.', links: links(top), sugg: ['Tell me about the ' + top[0].short, 'Compare ' + top[0].short + ' and ' + top[1].short], topic: { k: 'empires' } };
      }
      if (/\b(which|what)\b.*\bempires?\b.*\b(ruled|spanned|covered|included|controlled|held)\b/.test(raw) || /\bempires? (in|of|that (ruled|covered))\b/.test(raw)) {
        var hit = []; E.list.forEach(function (e) { e.countries.forEach(function (c) { if (f.indexOf(fold(c)) >= 0 && fold(c).trim().length > 3) hit.push([c, e]); }); });
        if (hit.length) { var c0 = hit[0][0], es2 = hit.filter(function (h) { return h[0] === c0; }).map(function (h) { return h[1]; }); return { answer: c0 + ' lies within the peak extent of ' + es2.length + ' empires in the explorer: ' + es2.map(function (e) { return e.short + ' (' + e.span + ')'; }).join('; ') + '.', links: links(es2), sugg: ['Compare ' + es2[0].short + ' and ' + (es2[1] || es2[0]).short], topic: { k: 'empires' } }; }
      }
      if (es.length >= 2 && /\b(compare|versus|vs|and|bigger|larger|difference|overlap|against|or)\b/.test(raw)) {
        var a = es[0], b = es[1], va = areaOf(a).v, vb = areaOf(b).v, big = va === vb ? null : (va > vb ? a : b), small = big === a ? b : a;
        var gap = Math.abs(a.peakY - b.peakY);
        var ans = a.name + ' peaked around ' + a.peak + ' with about ' + areaOf(a).txt + ' million km² (' + pct(a) + '% of land); ' + b.name + ' peaked around ' + b.peak + ' with about ' + areaOf(b).txt + ' million km² (' + pct(b) + '%). ' + (big ? 'The ' + big.name + ' was larger by about ' + fmt(Math.abs(va - vb)) + ' million km², and their peaks are ' + gap + ' years apart.' : 'They were about the same size.');
        return { answer: ans + ' Open Compare two in the explorer to overlay the outlines; overlap percentages there are estimates from schematic outlines.', links: [{ url: 'time-machine.html#empires-compare-' + a.id + '-' + b.id, title: 'Overlay ' + a.short + ' and ' + b.short }].concat(links([a, b])), sugg: ['How did the ' + (big || a).short + ' fall?', 'Who ruled the ' + (small || b).short + '?'], topic: { k: 'empire', id: a.id, id2: b.id } };
      }
      if (!es.length && follow && M.last && (M.last.k === 'empire')) { es = EMP.list.filter(function (e) { return e.id === M.last.id; }); }
      if (!es.length) return null;
      var e = es[0], facet = empFacet(raw);
      if (follow && facet === 'overview' && M.last && M.last.k === 'empire' && M.last.id === e.id) { M.facet = (M.facet + 1) % FACETS.length; facet = FACETS[M.facet]; if (facet === 'overview') { M.facet = 1; facet = 'rise'; } }
      else M.facet = Math.max(0, FACETS.indexOf(facet));
      var next = FACETS[(M.facet + 1) % FACETS.length]; if (next === 'overview') next = 'rise';
      var nm = { rise: 'How did it rise?', fall: 'How did it fall?', countries: 'Which modern countries?', deaths: 'What was the death toll?', goal: 'What was its goal?' };
      return { answer: empLine(e, facet), links: links([e]), sugg: [nm[next] || 'Tell me more', 'Compare ' + e.short + ' with another empire', 'Which empire was largest?'], topic: { k: 'empire', id: e.id } };
    });
  }

  /* ---------- Time Machine plaques ---------- */
  var ERAN = { dinosaurs: 'Age of Dinosaurs', ancient: 'Ancient World', classical: 'Classical World', islamic: 'Islamic Golden Age', renaissance: 'Renaissance', '1666': 'Newton’s 1666', industrial: 'Industrial Revolution', electric: 'Age of Electricity', space: 'Flight & Space Age', digital: 'Digital & Internet Age' };
  var TCI;
  function tcIndex() {
    return need('time-capsule-data.js', function () { return window.LLL_TC_DATA; }).then(function () {
      var D = window.LLL_TC_DATA; if (!D) return null;
      if (!TCI) { TCI = []; Object.keys(D.ITEMS).forEach(function (era) { D.ITEMS[era].forEach(function (it) { TCI.push({ era: era, kind: 'item', name: it[0], when: it[1], who: it[2], how: it[3] }); }); });
        Object.keys(D.THINK).forEach(function (era) { D.THINK[era].forEach(function (p) { TCI.push({ era: era, kind: 'person', name: p[0], when: p[1], who: p[2], how: p[3] }); }); }); TCI.forEach(function (x) { x.f = fold(x.name); x.w = x.f.trim().split(' ').filter(function (w) { return w.length > 3 && !/^(the|of|and)$/.test(w); }); }); }
      return TCI;
    });
  }
  var STOPW = /^(what|when|where|which|who|tell|about|time|machine|invented|invention|discovered|discovery|first|plaque|history|story|more)$/;
  function tcIntent(q, raw, f) {
    var wants = /\b(when|who|how|invent|discover|plaque|era|age|time machine|changed|impact|built|built|founded|dinosaur|dinosaurs)\b/.test(raw) || /^(tell me about|who was|who is|what is|what was)/.test(raw.trim());
    if (!wants && !(M.last && M.last.k === 'tc')) return null;
    return tcIndex().then(function (list) {
      if (!list) return null;
      var hits = list.map(function (x) { var s = 0; if (f.indexOf(x.f) >= 0 && x.f.trim().length > 3) s = 20 + x.f.length; else if (x.kind === 'person') { var ws = x.w, last = ws[ws.length - 1]; if (last && last.length > 4 && f.indexOf(' ' + last + ' ') >= 0) s = 9; } else { var m = x.w.filter(function (w) { return f.indexOf(' ' + w + ' ') >= 0 || f.indexOf(' ' + w.replace(/s$/, '') + ' ') >= 0; }).length; if (m && m >= Math.min(2, x.w.length) && x.w.length) s = 5 + m * 3; } return { x: x, s: s }; }).filter(function (h) { return h.s >= 9; }).sort(function (a, b) { return b.s - a.s; });
      if (!hits.length) {
        var eraHit = Object.keys(ERAN).filter(function (k) { return f.indexOf(fold(ERAN[k])) >= 0 || (k === 'dinosaurs' && /\bdinosaurs?\b/.test(raw)); })[0];
        if (eraHit && /\b(era|age|time machine|what is in|what can|stops|plaques?|dinosaurs?)\b/.test(raw)) {
          var its = list.filter(function (x) { return x.era === eraHit && x.kind === 'item'; }), pp = list.filter(function (x) { return x.era === eraHit && x.kind === 'person'; });
          return { answer: 'The ' + ERAN[eraHit] + ' stop in the Time Machine has ' + its.length + ' plaque' + (its.length === 1 ? '' : 's') + ': ' + its.map(function (x) { return x.name; }).join('; ') + '. Historical figures you can meet there: ' + pp.map(function (x) { return x.name; }).join(', ') + '. Each plaque gives when, who and how it changed the modern world.', links: [{ url: 'time-machine.html#capsule-' + eraHit, title: 'Walk the ' + ERAN[eraHit] + ' era' }], sugg: ['Tell me about ' + (its[0] || pp[0]).name], topic: { k: 'tc', era: eraHit } };
        }
        return null;
      }
      var h = hits[0].x, plus = hits[1] && hits[1].s >= 20 ? hits[1].x : null;
      var line = h.name + ' (' + ERAN[h.era] + ' stop, Time Machine): ' + (h.kind === 'item' ? 'When: ' : 'Dates: ') + h.when + (/[.!?]$/.test(h.when) ? ' ' : '. ') + (h.kind === 'item' ? 'Who: ' : 'Known for: ') + h.who + (/[.!?]$/.test(h.who) ? ' ' : '. ') + 'How it changed the modern world: ' + h.how;
      return { answer: line, links: [{ url: 'time-machine.html#capsule-' + h.era, title: 'Visit the plaque in the ' + ERAN[h.era] + ' era' }], sugg: plus ? ['Tell me about ' + plus.name] : ['What else is in the ' + ERAN[h.era] + ' era?'], topic: { k: 'tc', era: h.era, name: h.name } };
    });
  }

  /* ---------- the museum cast ---------- */
  var CAST;
  function cast() { return need('museum-cast-data.js', function () { return window.LLL_CAST; }).then(function () { return window.LLL_CAST; }); }
  function fileOf(u) { return String(u || '').split('#')[0].split('?')[0]; }
  function masterFor(res) {
    return cast().then(function (C) {
      if (!C || !res) return null;
      var links = (res.links || []); var m = null;
      for (var i = 0; i < links.length && !m; i++) {
        var u = links[i].url || '', f = fileOf(u).toLowerCase();
        if (f === 'wing-experiences.html') { var w = +(/wing=(\d+)/.exec(u) || [])[1]; if (w >= 1 && w <= 21) m = { kind: 'wing', ref: w, who: C.wings[w - 1] }; }
        else { var r = C.rooms.filter(function (x) { return x.f === f; })[0]; if (r && r.f !== 'index.html') m = { kind: 'room', ref: r, who: r }; }
      }
      if (!m) return null;
      var sp = window.LLL_CAST_SPRITE ? window.LLL_CAST_SPRITE(m.who, 34, { alt: '' }) : '';
      return { kind: m.kind, ref: m.ref, name: m.who.name, role: m.kind === 'wing' ? 'Wing Director' : 'Room Curator', svg: sp };
    });
  }
  /* ---------- small talk and identity ---------- */
  function chat(q, raw) {
    var r = raw.trim(), nm = /\b(?:my name is|i am|i m|call me)\s+([a-z]{2,16})\b/.exec(r);
    if (nm && !/^(a|an|the|looking|trying|here|new|not|just|so|very|curious|interested|wondering)$/.test(nm[1])) { M.name = nm[1][0].toUpperCase() + nm[1].slice(1); save(); return { answer: 'Nice to meet you, ' + M.name + '. I will use your name for this visit only; it is kept in this tab and never sent anywhere. What are you curious about?', links: [], sugg: ['Give me a tour', 'Which empire was largest?', 'Where are the Formula 1 teams?'] }; }
    if (/^(hi|hello|hey|hiya|howdy|good (morning|afternoon|evening)|greetings|yo)\b/.test(r) && r.split(' ').length <= 4) return { answer: (M.name ? 'Welcome back, ' + M.name + '. ' : 'Hello! ') + 'I can find a room, explain how something works, answer from the Lab’s own data (empires, Time Machine plaques, Hangar, regulations, champions) or introduce you to the curators. Where shall we start?', links: [], sugg: ['Give me a tour', 'Who is the Room Curator here?', 'Which empire was largest?'] };
    if (/^(thanks|thank you|thx|cheers|great|perfect|awesome|nice|cool|ok thanks)\b/.test(r) && r.split(' ').length <= 5) return { answer: pick(['You are welcome' + (M.name ? ', ' + M.name : '') + '. Ask me anything else, or say “tell me more” to go deeper on the last topic.', 'Glad that helped. Want a related room, or shall I compare two things?']), links: [], sugg: M.last && M.last.k === 'empire' ? ['Tell me more', 'Compare with another empire'] : ['Give me a tour'] };
    if (/^(bye|goodbye|see you|good night|later)\b/.test(r)) return { answer: 'Goodbye' + (M.name ? ', ' + M.name : '') + '. The curators will be here when you come back.', links: [] };
    if (/\b(are you|r u)\b.*\b(ai|bot|robot|chatgpt|gpt|claude|human|real|llm|language model|alive)\b/.test(r) || /^(who|what) are you\b/.test(r) || /\bwhat can you do\b/.test(r) || /\bhow do you work\b/.test(r)) return { answer: 'I am Beam, the Lab’s guide. I run inside your browser: no live language model, no account, nothing sent to a server. I reason over the Lab’s own indexes and data: I remember this conversation, compose answers from structured data, and hand you to the Room Curator or Wing Director who knows the room. If something is not in the Lab I say so rather than guess.', links: [{ url: 'masters.html', title: 'Meet the Masters' }], sugg: ['Which empire was largest?', 'Who is the Room Curator here?', 'Give me a tour'] };
    return null;
  }
  function selfRoom() {
    return cast().then(function (C) {
      var r = C.rooms.filter(function (x) { return x.f === here; })[0] || C.rooms.filter(function (x) { return x.f === 'index.html'; })[0]; if (!r) return null;
      var qw = +(new URLSearchParams(location.search).get('wing')) || 0, w = (here === 'wing-experiences.html' && qw) ? qw : r.w, W = w ? C.wings[w - 1] : null;
      return { answer: 'You are in ' + r.t + '. Its Room Curator is ' + r.name + ', ' + r.role + '.' + (W ? ' The Wing Director of ' + W.wing + ' is ' + W.name + ', ' + W.role + '.' : '') + ' Use the two buttons at the lower left to meet them, or tap one below.', links: [{ url: r.f, title: r.t }].concat(W ? [{ url: 'wing-experiences.html?wing=' + W.n, title: 'Wing ' + W.n + ' · ' + W.wing }] : []), sugg: ['Give me a tour'] };
    });
  }
  function castIntent2(q, raw, f) {
    if (!/\b(master|masters|curator|curators)\b/.test(raw) && !/\bwho (runs|looks after|is in charge of|guides)\b/.test(raw)) return null;
    return cast().then(function (C) {
      if (!C) return null;
      var wi = C.wings.filter(function (w) { return f.indexOf(fold(w.wing)) >= 0; })[0], room = C.rooms.filter(function (r) { var t = fold(r.t); return t.trim().length > 4 && f.indexOf(t) >= 0; }).sort(function (a, b) { return b.t.length - a.t.length; })[0];
      if (room) { var W = room.w ? C.wings[room.w - 1] : null; return { answer: room.t + ' is looked after by its Room Curator, ' + room.name + ' (' + room.role + ')' + (W ? ', under Wing Director ' + W.name + ' of ' + W.wing : '') + '. Open the room and the Master greets you, or meet them here.', links: [{ url: room.f, title: room.t }] }; }
      if (wi) return { answer: 'The Wing Director of ' + wi.wing + ' is ' + wi.name + ', ' + wi.role + '. “' + wi.line + '”', links: [{ url: 'wing-experiences.html?wing=' + wi.n, title: 'Wing ' + wi.n + ' · ' + wi.wing }, { url: 'curators.html?wing=' + wi.n, title: 'Rooms and Room Curators in this wing' }], sugg: ['Who is the Room Curator here?'] };
      if (/\b(this|here|current|my)\b/.test(raw) || /\broom (master|curator)\b|\bwing (master|director|curator)\b|\bdistrict dean\b/.test(raw)) return selfRoom();
      return { answer: 'The museum has Beam as Chief Guide, nine Wing Directors (one per wing) and a Room Curator in every room. Each Room Curator greets you when you enter and suggests what to see next in the same wing.', links: [{ url: 'masters.html', title: 'Meet the Masters' }, { url: 'curators.html', title: 'All Room Curators' }], sugg: ['Who is the Room Curator here?'] };
    });
  }

  /* ---------- generic follow-ups ---------- */
  function followUp(q, raw) {
    if (!M.last) return null;
    if (!/^(tell me more|more|go on|continue|and\b|what else|why\b|how so|really|explain)/.test(raw.trim())) return null;
    if (M.last.k === 'empire') return empIntent(q, raw + ' it', fold(q) + ' it');
    if (M.last.k === 'tc') return tcIndex().then(function (list) { var x = list.filter(function (i) { return i.era === M.last.era && i.kind === 'item' && i.name !== M.last.name; })[0]; return x ? { answer: 'Another plaque in the same era: ' + x.name + '. When: ' + x.when + ' Who: ' + x.who + ' How it changed the modern world: ' + x.how, links: [{ url: 'time-machine.html#capsule-' + x.era, title: 'Walk the ' + ERAN[x.era] + ' era' }], topic: { k: 'tc', era: x.era, name: x.name } } : null; });
    return null;
  }

  /* ---------- the public entry ---------- */
  function answer(q, history) {
    var raw = fold(q).trim(), f = fold(q);
    M.turns++;
    return Promise.resolve().then(function () {
      var c = chat(q, raw); if (c) return c;
      var ci = castIntent2(q, raw, f); if (ci) return ci;
      return followUp(q, raw);
    }).then(function (r) { if (r) return r; return empIntent(q, raw, f); })
      .then(function (r) { if (r) return r; return tcIntent(q, raw, f); })
      .then(function (r) {
        if (r && r.topic) { M.last = r.topic; }
        save(); if (r) { r.context = r.answer; r.brain = true; } return r || null;
      }).catch(function () { return null; });
  }

  /* did-you-mean: trigram similarity over every room title, so a typo or a half-remembered name still lands somewhere useful */
  function tri(s) { s = ' ' + fold(s).trim() + ' '; var o = {}; for (var i = 0; i < s.length - 2; i++) o[s.slice(i, i + 3)] = 1; return o; }
  function sim(a, b) { var n = 0, ka = Object.keys(a); ka.forEach(function (k) { if (b[k]) n++; }); return n / Math.max(1, ka.length + Object.keys(b).length - n); }
  function rescue(q) {
    return cast().then(function (C) {
      if (!C) return null; var qt = tri(q), words = fold(q).trim().split(' ').filter(function (w) { return w.length > 3; });
      var best = C.rooms.map(function (r) { var t = tri(r.t), s = sim(qt, t); words.forEach(function (w) { if (fold(r.t).indexOf(' ' + w) >= 0) s += .18; }); return { r: r, s: s }; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 3).filter(function (x) { return x.s > .16; });
      if (!best.length) return { answer: 'I could not match that to a room or a dataset yet' + (M.name ? ', ' + M.name : '') + '. I answer from the Lab’s own pages, so try a topic word such as “Formula 1”, “Mongol Empire”, “Hangar”, “regulations” or “dinosaurs”, or ask “what can you do?”', links: [{ url: 'site-directory.html', title: 'Browse every room' }], sugg: ['What can you do?', 'Give me a tour'] };
      return { answer: 'I am not sure I understood, but these rooms are the closest match. Did you mean one of them?', links: best.map(function (x) { return { url: x.r.f, title: x.r.t }; }), sugg: ['Give me a tour'] };
    }).catch(function () { return null; });
  }

  window.LLL_BEAM_BRAIN = { answer: answer, rescue: rescue, master: masterFor, memory: function () { return M; }, reset: function () { M = { last: null, facet: 0, name: '', turns: 0 }; save(); } };
})();
