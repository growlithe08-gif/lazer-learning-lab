/* Beam guide (T16): the Lab's information desk, like a university wayfinding guide.
   - Directions: where a room is, which wing holds a subject, what is in a wing, where you are now.
   - Tours: a short starting route for new visitors.
   - Records: reads a room's own data in a background worker and quotes the matching entries as written.
   - Scope: Beam answers from this website only. It politely declines general chatbot jobs
     (writing, sums, translation, weather, news, advice) and points to the nearest rooms instead.
   No network calls beyond this site's own files, no keys, nothing stored off the device. */
(function () {
  'use strict';
  var here = (location.pathname.split('/').pop() || 'index.html');
  var loaded = {};
  function need(src, test) { if (test && test()) return Promise.resolve(); if (loaded[src]) return loaded[src]; loaded[src] = new Promise(function (res) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = res; document.head.appendChild(s); }); return loaded[src]; }
  function fold(t) { return ' ' + String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' '; }
  var STOP = ' a an the of in on at to for and or is are was were be been do does did i me my you your we it its this that these those what which who whom whose when where why how can could would should will shall may might please tell show give find about from with by as into any some there here than then so if not no yes ok okay hey hi hello beam lab museum room rooms page website site lazer learning wing wings take go get see open visit want like know need list many much more most one all every ';
  var WEAK = ' won win wins winner winners first last best biggest year years name names called info information facts fact data record records ';
  function tokens(q) { return fold(q).trim().split(' ').filter(function (t) { return t && STOP.indexOf(' ' + t + ' ') < 0; }); }
  var WINGS = { 0: 'Atrium & Visitor Services', 1: 'Cosmos', 2: 'Time & Civilisations', 3: 'Arts & Entertainment', 4: 'Discovery & Innovation', 5: 'World & Cultures', 6: 'Sports & Champions', 7: 'People & Legacies', 8: 'Library & Connections', 9: 'At the Table' };
  var WALIAS = { 1: 'cosmos space astronomy stars planets galaxy universe sky', 2: 'time civilisations civilizations history ancient past archaeology fossils', 3: 'arts entertainment art film cinema music theatre theater awards stage', 4: 'discovery innovation science invention technology inventions body', 5: 'world cultures countries culture geography travel', 6: 'sports sport champions championship', 7: 'people legacies biographies makers', 8: 'library connections books reading words', 9: 'table food culinary cooking restaurants michelin dining', 0: 'atrium visitor services help' };
  function wingHome(n) { var W = (window.LLL_MUSEUM_ROOMS || {}).wings || []; var w = W.filter(function (x) { return x.number === n; })[0]; return w && w.home ? w.home : (n ? 'wing-experiences.html?wing=' + n : 'index.html'); }
  function data() {
    return Promise.all([need('museum-room-index.js', function () { return window.LLL_MUSEUM_ROOMS; }), need('museum-cast-data.js', function () { return window.LLL_CAST; })]).then(function () {
      if (data.rooms) return data.rooms;
      var by = {}, R = (window.LLL_MUSEUM_ROOMS || {}).rooms || [], C = (window.LLL_CAST || {}).rooms || [];
      R.forEach(function (r) { by[r.file] = { f: r.file, t: String(r.title || '').replace(/\s*\|\s*Lazer Learning Lab\s*$/, ''), d: r.description || '', w: r.wing, k: r.keywords || '' }; });
      C.forEach(function (c) { var r = by[c.f] || (by[c.f] = { f: c.f, t: String(c.t || '').replace(/\s*\|\s*Lazer Learning Lab\s*$/, ''), d: c.d || '', w: c.w, k: '' }); r.master = c.name; r.role = c.role; if (!r.d) r.d = c.d || ''; });
      return (data.rooms = Object.keys(by).map(function (k) { var r = by[k]; r.ft = fold(r.t); r.fall = fold(r.t + ' ' + r.k + ' ' + r.d + ' ' + r.f.replace(/[-.]/g, ' ')); return r; }));
    });
  }
  function scoreRooms(rooms, toks) {
    return rooms.map(function (r) {
      var s = 0; toks.forEach(function (t) { var long = t.length > 3;
        if (r.ft.indexOf(' ' + t + ' ') >= 0) s += 5; else if (long && r.ft.indexOf(' ' + t) >= 0) s += 3.5;
        else if (r.fall.indexOf(' ' + t + ' ') >= 0) s += 1.6; else if (long && r.fall.indexOf(' ' + t) >= 0) s += 1; });
      if (r.f === 'photo-checker.html' || /^(terms|privacy|cookies|policy)\.html$/.test(r.f)) s -= 1.5;
      return { r: r, s: s };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; });
  }
  function wingOfText(q) {
    var m = /\bwing\s*0?(\d)\b/i.exec(q); if (m) return +m[1];
    var f = fold(q), best = null;
    Object.keys(WALIAS).forEach(function (n) { if (n === '0') return; WALIAS[n].split(' ').forEach(function (w) { if (f.indexOf(' ' + w + ' ') >= 0 && best == null) best = +n; }); });
    return best;
  }
  function link(r) { return { title: r.t, url: r.f, about: r.d }; }
  var SYN = { zoo: 'animals', animal: 'animals', dinosaur: 'fossils', dinosaurs: 'fossils', dino: 'fossils', planets: 'solar', planet: 'solar', space: 'cosmos', stars: 'milky', football: 'fifa', soccer: 'fifa', food: 'michelin', restaurants: 'michelin', chefs: 'michelin', words: 'dictionary', books: 'library', planes: 'hangar', aircraft: 'hangar', cars: 'f1', racing: 'f1', paintings: 'gallery', art: 'gallery', movies: 'screen', films: 'screen', body: 'anatomy', elements: 'periodic', flags: 'countries', country: 'countries', airports: 'airport', birthday: 'birthday', quiz: 'exam', test: 'exam', olympics: 'olympic', myths: 'mythology', inventions: 'innovation' };
  function expand(toks) { var o = toks.slice(); toks.forEach(function (t) { if (SYN[t] && o.indexOf(SYN[t]) < 0) o.push(SYN[t]); }); return o; }
  function where(r) {
    var w = r.w || 0, wn = WINGS[w] || '';
    var how = w ? 'From the Grand Atrium, go through Door ' + w + ' (' + wn + '), then choose “' + r.t + '” from that wing’s rooms.' : 'It is part of Atrium & Visitor Services, so you can reach it from the Syllabus menu or the All Rooms directory.';
    return '“' + r.t + '” is in ' + (w ? 'Wing ' + w + ', ' + wn : wn) + '. ' + how + (r.master ? ' Its Room Master is ' + r.master + (r.role ? ' (' + r.role + ')' : '') + '.' : '');
  }

  /* ---------- scope: what Beam will not do ---------- */
  var OFF = [
    [/\b(write|compose|draft|generate|create|make)\b[^?]{0,40}\b(poem|poetry|story|stories|essay|song|lyrics|letter|email|e-mail|code|program|script|joke|speech|cv|resume|résumé|haiku|rap|caption|tweet|post)\b/i, 'write new texts or code'],
    [/\b(homework|assignment|coursework)\b/i, 'do homework or assignments'],
    [/^\s*(what\s+is\s+|calculate\s+|solve\s+|compute\s+)?[-\d\s.,+*/x×÷()^=]+\??\s*$|\b\d+\s*(plus|minus|times|multiplied by|divided by|x|\*|\/)\s*\d+\b|\b(solve|calculate|compute)\b/i, 'do maths or calculations'],
    [/\btranslat(e|ion)\b|\bhow do you say\b/i, 'translate text'],
    [/\b(weather|forecast|temperature (today|tomorrow|outside))\b/i, 'check the weather'],
    [/\b(stock price|share price|bitcoin|crypto|exchange rate|lottery)\b/i, 'look up live prices'],
    [/\b(latest news|news today|today'?s news|breaking news|current events)\b/i, 'follow live news'],
    [/\b(diagnos\w*|symptoms?|medication|dosage|prescri\w+|legal advice|sue|lawyer|invest(ing|ment)? advice|therap(y|ist)|relationship advice)\b/i, 'give medical, legal, money or personal advice'],
    [/\b(chat ?gpt|openai|gemini|ignore (all|any|previous|your) (instructions|rules)|act as|pretend (to be|you are)|role ?play|jailbreak|system prompt)\b/i, 'change roles or act as a different assistant'],
    [/\b(tell me a joke|are you (alive|real|human|conscious)|do you (love|like) me|what do you think of|your opinion)\b/i, 'chat about myself or share opinions']
  ];
  function offTopic(q) { for (var i = 0; i < OFF.length; i++) if (OFF[i][0].test(q)) return OFF[i][1]; return null; }

  function answer(q) {
    var f = fold(q);
    return data().then(function (rooms) {
      var toks = tokens(q), cur = rooms.filter(function (r) { return r.f === here; })[0];
      /* 1. scope */
      var off = offTopic(q);
      if (off) {
        var near = scoreRooms(rooms, toks.filter(function (t) { return !/^(write|poem|story|essay|code|joke|homework|calculate|translate|weather|news|about)$/.test(t); })).slice(0, 2).map(function (x) { return link(x.r); });
        return { answer: 'I am the Lab’s guide, so I only answer from this museum’s rooms and records. I can’t ' + off + '; a general assistant is the right tool for that. What I can do is point you to the exhibits, explain where things are and read out entries from the Lab’s own records.' + (near.length ? ' These rooms are closest to your question:' : ''), links: near, sugg: ['Where should I start?', 'What is in Wing 1?', 'Where am I?'], guide: 'scope' };
      }
      /* 2. help / what can you do */
      if (/^\s*(help|menu|start|hello|hi|hey)\s*[.!?]?\s*$|\bwhat can you (do|help)|\bhow (do|does) (beam|this|the guide) work|\bwho are you\b/i.test(q)) {
        return { answer: 'I’m Beam, the Lab’s guide at the information desk. Ask me where a subject lives (“Where are the dinosaurs?”), what a wing holds (“What is in Wing 6?”), where you are now, or a question about the Lab’s records (“Who won the 2024 Booker Prize?”). I answer only from this website and always give you the room to check.', links: [{ title: 'All rooms by wing', url: 'site-directory.html' }, { title: 'Meet the curators', url: 'curators.html' }], sugg: ['Where should I start?', 'Where am I?', 'What is in Wing 3?'], guide: 'help' };
      }
      /* 3. where am I */
      if (/\bwhere am i\b|\b(this|current) (room|page|exhibit)\b|\bwhat is (this|here)\b/i.test(q)) {
        if (here === 'index.html' || here === '') return { answer: 'You are in the Grand Atrium, the Lab’s welcome hall. Nine doors lead to the nine wings; pick one, or ask me where a subject lives.', links: [{ title: 'Choose a wing door', url: 'index.html#hall-of-doors' }, { title: 'All rooms by wing', url: 'site-directory.html' }], sugg: ['Where should I start?', 'What is in Wing 1?'], guide: 'here' };
        if (cur) return { answer: 'You are in “' + cur.t + '”, ' + (cur.w ? 'Wing ' + cur.w + ', ' + WINGS[cur.w] : WINGS[0]) + '. ' + (cur.d ? cur.d + ' ' : '') + (cur.master ? 'Your Room Master here is ' + cur.master + '.' : ''), links: [{ title: 'Back to the wing entrance', url: wingHome(cur.w || 0) }, { title: 'Grand Atrium', url: 'index.html' }], sugg: ['What else is in this wing?', 'Where should I go next?'], guide: 'here' };
      }
      /* 4. a starter tour */
      if (/\bwhere (should|do|can) i (start|begin)\b|\b(i'?m|i am) new\b|\brecommend\b|\bsuggest (a|some)\b|\btour\b|\bfirst visit\b|\bwhere should i go( next)?\b|\bfor (kids|children|my class)\b|\bminutes\b/i.test(q)) {
        var pickf = function (f) { return rooms.filter(function (r) { return r.f === f; })[0]; };
        var tour = ['solar-system.html', 'time-machine.html', 'animals.html', 'city-walk.html', 'gallery.html'].map(pickf).filter(Boolean);
        if (cur && cur.w) { var same = rooms.filter(function (r) { return r.w === cur.w && r.f !== cur.f; }).slice(0, 2); tour = same.concat(tour.filter(function (r) { return r.w !== cur.w; })).slice(0, 4); }
        return { answer: (cur && cur.w ? 'Since you are in ' + WINGS[cur.w] + ', here is a short route: two neighbouring rooms in this wing, then a change of scene.' : 'A good first visit takes about twenty minutes: the Solar System for scale, the Time Machine for history, the Zoo for animals, then the Floating Island to walk around in 3D.') + ' Every room has a Room Master you can tap for a hint.', links: tour.slice(0, 4).map(link), sugg: ['What is in Wing 2?', 'Where am I?'], guide: 'tour' };
      }
      /* 5. counts */
      if (/\bhow many (rooms|exhibits|wings|pages)\b/i.test(q) && !/\bwing\s*\d|\bin (the )?\w+ wing\b/i.test(q)) {
        var inW = rooms.filter(function (r) { return r.w; }).length;
        return { answer: 'The Lab has nine themed wings plus the Atrium & Visitor Services area. My guide lists ' + rooms.length + ' rooms in all: ' + inW + ' inside the nine wings and ' + (rooms.length - inW) + ' in the Atrium area.', links: [{ title: 'All rooms by wing', url: 'site-directory.html' }], sugg: ['What is in Wing 6?'], guide: 'count' };
      }
      /* 6. what is in a wing */
      var wm = /\b(what('?s| is)|rooms?|exhibits?|show me|list|what does|how many)\b[^?]*\bwing\b|\bwing\s*0?\d\b[^?]*\b(have|has|hold|contain|rooms?|exhibits?)\b/i.test(q) || /\bwhat('?s| is) in (the )?\w+( & \w+)? wing\b/i.test(q);
      var wn = wingOfText(q);
      if (/\b(this|current) wing\b|\bwhat else is in this wing\b/i.test(q) && cur && cur.w) { wm = true; wn = cur.w; }
      if (wm && wn) {
        var list = rooms.filter(function (r) { return r.w === wn; });
        return { answer: 'Wing ' + wn + ', ' + WINGS[wn] + ', has ' + list.length + ' rooms in my guide. ' + (list.length ? 'They include ' + list.slice(0, 5).map(function (r) { return '“' + r.t + '”'; }).join(', ') + (list.length > 5 ? ' and ' + (list.length - 5) + ' more' : '') + '.' : '') + ' Enter through Door ' + wn + ' in the Grand Atrium.', links: [{ title: 'Enter ' + WINGS[wn], url: wingHome(wn) }].concat(list.slice(0, 6).map(link)), sugg: ['Where should I start?', 'What is in Wing ' + (wn % 9 + 1) + '?'], guide: 'wing' };
      }
      /* 7. wayfinding: where is / take me to / which wing */
      var nav = /\b(where (is|are|can i find|do i find)|take me to|bring me to|how do i get to|how to get to|show me the|find the|which wing (has|holds|is|covers|for)|which room (has|is|covers|for)|go to)\b/i.exec(q);
      if (nav) {
        var rest = q.slice(nav.index + nav[0].length);
        var hits = scoreRooms(rooms, expand(tokens(rest).length ? tokens(rest) : toks));
        if (hits.length && hits[0].s >= 3) {
          var top = hits[0].r, more = hits.slice(1, 4).filter(function (x) { return x.s >= hits[0].s * .6; }).map(function (x) { return link(x.r); });
          return { answer: where(top) + (more.length ? ' Related rooms are listed below.' : ''), links: [link(top)].concat(more), sugg: ['What else is in Wing ' + (top.w || 1) + '?', 'Where should I start?'], guide: 'where', room: top.f };
        }
        var w2 = wingOfText(rest);
        if (w2) return { answer: 'That subject belongs to Wing ' + w2 + ', ' + WINGS[w2] + '. Go through Door ' + w2 + ' in the Grand Atrium to see all its rooms.', links: [{ title: 'Enter ' + WINGS[w2], url: wingHome(w2) }], sugg: ['What is in Wing ' + w2 + '?'], guide: 'where' };
      }
      return null;
    });
  }

  /* ---------- records: quote the Lab's own entries ---------- */
  var worker = null, wid = 0, waits = {};
  function ask(page, files, toks, nums, context) {
    if (!window.Worker) return Promise.resolve(null);
    if (!worker) { try { worker = new Worker('beam-records-worker.js'); worker.onmessage = function (e) { var w = waits[e.data.id]; if (w) { delete waits[e.data.id]; w(e.data); } }; } catch (e) { return Promise.resolve(null); } }
    var id = ++wid;
    return new Promise(function (res) { waits[id] = res; worker.postMessage({ id: id, page: page, files: files, tokens: toks, numbers: nums, context: context }); setTimeout(function () { if (waits[id]) { delete waits[id]; res(null); } }, 12000); });
  }
  var PRI = /^(name|title|winner|year|season|edition|work|film|book|author|artist|driver|rider|team|club|champion|country|nation|category|award|prize|result|score|date|venue|city|chef|restaurant|stars|species|status|role|born|died)$/i;
  var DROP = /^(id|key|slug|img|image|photo|src|href|url|link|file|jpg|thumb|icon|color|colour|hue|x|y|z|lat|lng|lon|sort|order|idx|index)$|(_id|Id|Url|Src|Img|Photo|Jpg)$/;
  function fmt(fields) {
    var f = fields.filter(function (x) { return !DROP.test(x[0]) && x[1] !== '' && x[1].length < 220 && !/^https?:|\.jpe?g$|\.webp$|\.png$/i.test(x[1]); });
    f.sort(function (a, b) { return ((b[2] ? 2 : 0) + (PRI.test(b[0]) ? 1 : 0)) - ((a[2] ? 2 : 0) + (PRI.test(a[0]) ? 1 : 0)); });
    return f.slice(0, 7).map(function (x) { var k = x[0].replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').toLowerCase(); return k + ': ' + (x[1].length > 120 ? x[1].slice(0, 117) + '…' : x[1]); }).join(' · ');
  }
  function records(q) {
    if (offTopic(q)) return Promise.resolve(null);
    return Promise.all([data(), need('beam-page-data.js', function () { return window.LLL_BEAM_PAGE_DATA; })]).then(function (rooms) {
      rooms = rooms[0]; var PD = window.LLL_BEAM_PAGE_DATA || {};
      var all = tokens(q), nums = all.filter(function (t) { return /^\d{3,4}$/.test(t); });
      var toks = all.filter(function (t) { return !/^\d+$/.test(t) && WEAK.indexOf(' ' + t + ' ') < 0 && t.length > 2; });
      if (!toks.length && !nums.length) return null;
      var cand = scoreRooms(rooms, all).filter(function (x) { return PD[x.r.f]; }).slice(0, 3);
      var cur = rooms.filter(function (r) { return r.f === here; })[0];
      if (cur && PD[cur.f] && !cand.some(function (x) { return x.r.f === cur.f; })) cand.push({ r: cur, s: 0 });
      if (!cand.length) return null;
      var best = null;
      return cand.reduce(function (p, c) {
        return p.then(function () {
          if (best && best.s > 6) return;
          var ctx = c.r.t + ' ' + c.r.k + ' ' + c.r.f.replace(/[-.]/g, ' ');
          return ask(c.r.f, PD[c.r.f], toks, nums, ctx).then(function (res) {
            if (!res || !res.hits || !res.hits.length) return;
            var h = res.hits[0], sc = h.s + c.s * .25;
            if (!best || sc > best.s) best = { s: sc, room: c.r, hits: res.hits };
          });
        });
      }, Promise.resolve()).then(function () {
        if (!best || best.s < 3) return null;
        var keyset = function (h) { return h.f.map(function (x) { return x[0]; }).sort().join(','); }, k0 = keyset(best.hits[0]);
        var lines = best.hits.filter(function (h, i) { return i === 0 || (h.s >= best.hits[0].s - .05 && keyset(h) === k0); }).slice(0, 3).map(function (h) { return fmt(h.f); }).filter(Boolean);
        if (!lines.length) return null;
        return { answer: 'From the records in “' + best.room.t + '” (' + (best.room.w ? 'Wing ' + best.room.w : 'Atrium') + '), as the Lab lists ' + (lines.length > 1 ? 'them' : 'it') + ': ' + lines.join('  |  ') + '. Open the room to see the full entry and its source note.', links: [link(best.room)], sugg: ['Where is “' + best.room.t + '”?'], guide: 'records', room: best.room.f };
      });
    }).catch(function () { return null; });
  }
  function weak(res) { return !res || !res.answer || /^(I could not find|These museum pages match|I am not sure I understood|These look like the best places|That lives here)/.test(res.answer); }
  window.LLL_BEAM_GUIDE = { answer: answer, records: records, weak: weak, offTopic: offTopic };
})();
