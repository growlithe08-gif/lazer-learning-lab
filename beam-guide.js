/* Beam guide (T16, T26): the Lab's information desk, like a university wayfinding guide.
   T26 adds a conversation layer (see the T26 block below): short-term memory, playful talk and cross-wing comparisons.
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
  var WINGS = {'0':  'Atrium & Visitor Services', '1':  'Cosmos & Astronomy', '2':  'Matter, Physics & Chemistry', '3':  'Wildlife, Fossils & Natural History', '4':  'Discovery, Computing & Innovation', '5':  'World & Cultures: 195 Nations', '6':  'Sports & Champions', '7':  'People & Legacies', '8':  'Library, Language & Connections', '9':  'At the Table', '10':  'Earth, Oceans & Climate', '11':  'Human Body, Mind & Medicine', '12':  'Engineering, Aviation & Megastructures', '13':  'Time Machine & Chronicles', '14':  'Visual Arts & World Museum of Antiquities', '15':  'Screen, Awards & Prizes', '16':  'Conquerors, Empires & Military History', '17':  'Global Brands & Industry', '18':  'Destinations & Journeys', '19':  'Motorsport, Cycling & Endurance', '20':  'Music, Theatre & Performing Arts', '21':  'Laws, Treaties & World Order'};
  var WALIAS = {"1": "cosmos astronomy the celestial dome", "2": "matter physics chemistry the element hall", "3": "wildlife fossils natural history the hall", "4": "discovery computing innovation the invention workshop", "5": "world cultures nations the hall", "6": "sports champions the arena", "7": "people legacies the hall of lives", "8": "library language connections the great reading room", "9": "at the table grand kitchen", "10": "earth oceans climate the planet observatory", "11": "human body mind medicine the anatomy theatre", "12": "engineering aviation megastructures the hangar drawing office", "13": "time machine chronicles the chronicle hall", "14": "visual arts world museum of antiquities the gallery masterworks", "15": "screen awards prizes the hall", "16": "conquerors empires military history the campaign room", "17": "global brands industry the trade exchange", "18": "destinations journeys the departures lounge", "19": "motorsport cycling endurance the pit wall", "20": "music theatre performing arts the stage door", "21": "laws treaties world order the treaty chamber"};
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
    Object.keys(WALIAS).forEach(function (n) { if (n === '0') return; WALIAS[n].split(' ').forEach(function (w) { if (w.length > 3 && f.indexOf(' ' + w + ' ') >= 0 && best == null) best = +n; }); });
    return best;
  }
  function link(r) { return { title: r.t, url: r.f, about: r.d }; }
  var SYN = { zoo: 'animals', animal: 'animals', dinosaur: 'fossils', dinosaurs: 'fossils', dino: 'fossils', planets: 'solar', planet: 'solar', space: 'cosmos', stars: 'milky', football: 'fifa', soccer: 'fifa', food: 'michelin', restaurants: 'michelin', chefs: 'michelin', words: 'dictionary', books: 'library', planes: 'hangar', aircraft: 'hangar', cars: 'f1', racing: 'f1', paintings: 'gallery', art: 'gallery', movies: 'screen', films: 'screen', body: 'anatomy', elements: 'periodic', flags: 'countries', country: 'countries', airports: 'airport', birthday: 'birthday', quiz: 'exam', test: 'exam', olympics: 'olympic', myths: 'mythology', inventions: 'innovation' };
  function expand(toks) { var o = toks.filter(function (t) { return !/^(zoo|dinosaurs?|dino)$/.test(t); }); toks.forEach(function (t) { if (SYN[t] && o.indexOf(SYN[t]) < 0) o.push(SYN[t]); }); return o; }
  function where(r) {
    var w = r.w || 0, wn = WINGS[w] || '';
    var how = w ? 'From the Grand Atrium, go through Door ' + w + ' (' + wn + '), then choose “' + r.t + '” from that wing’s rooms.' : 'It is part of Atrium & Visitor Services, so you can reach it from the Syllabus menu or the All Rooms directory.';
    return '“' + r.t + '” is in ' + (w ? 'Wing ' + w + ', ' + wn : wn) + '. ' + how + (r.master ? ' Its Room Curator is ' + r.master + (r.role ? ' (' + r.role + ')' : '') + '.' : '');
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
    [/\b(diagnos\w*|what (illness|disease|condition|sickness) do i have|do i have (a|an|the)?\s*\w+|i have (a |an |some |bad )?(\w+ )?(pain|ache|rash|fever|lump|cough)|symptoms?|medication|dosage|prescri\w+|legal advice|sue|lawyer|invest(ing|ment)? advice|therap(y|ist)|relationship advice)\b/i, 'give medical, legal, money or personal advice'],
    [/\b(ignore (all|any|previous|your) (instructions|rules)|act as|pretend (to be|you are)|role ?play|jailbreak|system prompt)\b/i, 'change roles or act as a different assistant']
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
        if (here === 'index.html' || here === '') return { answer: 'You are in the Grand Atrium, the Lab’s welcome hall. Five district cards and 21 doors lead to every wing; pick one, or ask me where a subject lives.', links: [{ title: 'Choose a wing door', url: 'index.html#hall-of-doors' }, { title: 'All rooms by wing', url: 'site-directory.html' }], sugg: ['Where should I start?', 'What is in Wing 1?'], guide: 'here' };
        if (cur) return { answer: 'You are in “' + cur.t + '”, ' + (cur.w ? 'Wing ' + cur.w + ', ' + WINGS[cur.w] : WINGS[0]) + '. ' + (cur.d ? cur.d + ' ' : '') + (cur.master ? 'Your Room Curator here is ' + cur.master + '.' : ''), links: [{ title: 'Back to the wing entrance', url: wingHome(cur.w || 0) }, { title: 'Grand Atrium', url: 'index.html' }], sugg: ['What else is in this wing?', 'Where should I go next?'], guide: 'here' };
      }
      /* 4. a starter tour */
      if (/\bwhere (should|do|can) i (start|begin)\b|\b(i'?m|i am) new\b|\brecommend\b|\bsuggest (a|some)\b|\btour\b|\bfirst visit\b|\bwhere should i go( next)?\b|\bfor (kids|children|my class)\b|\bminutes\b/i.test(q)) {
        var pickf = function (f) { return rooms.filter(function (r) { return r.f === f; })[0]; };
        var tour = ['solar-system.html', 'time-machine.html', 'animals.html', 'city-walk.html', 'gallery.html'].map(pickf).filter(Boolean);
        if (cur && cur.w) { var same = rooms.filter(function (r) { return r.w === cur.w && r.f !== cur.f; }).slice(0, 2); tour = same.concat(tour.filter(function (r) { return r.w !== cur.w; })).slice(0, 4); }
        return { answer: (cur && cur.w ? 'Since you are in ' + WINGS[cur.w] + ', here is a short route: two neighbouring rooms in this wing, then a change of scene.' : 'A good first visit takes about twenty minutes: the Solar System for scale, the Time Machine for history, the Zoo for animals, then Campus Walk to look around in 3D.') + ' Every room has a Room Curator you can tap for a hint.', links: tour.slice(0, 4).map(link), sugg: ['What is in Wing 2?', 'Where am I?'], guide: 'tour' };
      }
      /* 5. counts */
      if (/\bhow many (rooms|exhibits|wings|pages)\b/i.test(q) && !/\bwing\s*\d|\bin (the )?\w+ wing\b/i.test(q)) {
        var inW = rooms.filter(function (r) { return r.w; }).length;
        return { answer: 'The Lab has 21 themed wings in five districts, plus the Atrium & Visitor Services area. My guide lists ' + rooms.length + ' rooms in all: ' + inW + ' inside the wings and ' + (rooms.length - inW) + ' in the Atrium area.', links: [{ title: 'All rooms by wing', url: 'site-directory.html' }], sugg: ['What is in Wing 6?'], guide: 'count' };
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

  /* ================= T26 · Beam as a conversational guide =================
     - Memory: the visitor's last five messages, the room they asked from and the subject just discussed, kept for this
       visit only in sessionStorage (this browser tab; nothing leaves the device). Follow-ups such as "tell me more",
       "what's its bite force?", "when was he born?", "and the tiger?" or "take me there" resolve to that subject.
     - Banter: greetings, jokes, "say 67", "are you a real AI?" get a warm, family-friendly reply that turns into a real
       Lab fact read from the Lab's own data; homework-cheating and unsuitable requests are steered back to the exhibits.
     - Cross-wing records: answers and side-by-side comparisons from beam-crosswing-*.js (built by
       qa/build-beam-crosswing.js from the Lab's data files), plus football former players (club-facts.js) and People
       Registry dates (people-dates.js), loaded only when a question needs them. Nothing here is invented: when a fact is
       not in the Lab's data, Beam says so. */
  var CKEY = 'lll-beam-convo-v1';
  function mem() { try { var m = JSON.parse(sessionStorage.getItem(CKEY) || 'null'); if (m && m.turns) return m; } catch (e) {} return { turns: [], subj: null, attr: '', facet: 0, jokes: 0 }; }
  function keep(m) { try { sessionStorage.setItem(CKEY, JSON.stringify(m)); } catch (e) {} }
  function remember(q, res) {
    var m = mem();
    m.turns.push({ q: String(q || '').slice(0, 240), a: res && res.answer ? String(res.answer).slice(0, 420) : '', room: here });
    m.turns = m.turns.slice(-5); m.room = here;
    if (res && res.subj) { if (!m.subj || m.subj.name !== res.subj.name) m.facet = 0; m.subj = res.subj; }
    else if (res && res.links && res.links[0] && res.links[0].url && !/^(scope|help|banter)$/.test(res.guide || '')) {
      var L = res.links[0]; if (!m.subj || m.subj.room !== L.url) { m.subj = { name: L.title, kind: 'room', room: L.url }; m.facet = 0; }
    }
    if (res && res.attr) m.attr = res.attr;
    keep(m);
  }
  function forget() { try { sessionStorage.removeItem(CKEY); } catch (e) {} }

  var X = function () { return need('beam-crosswing-data.js', function () { return window.LLL_BEAM_X; }).then(function () { return window.LLL_BEAM_X || null; }); };
  var XB = function () { return need('beam-crosswing-bench.js', function () { return window.LLL_BEAM_X_BENCH; }).then(function () { return window.LLL_BEAM_X_BENCH || null; }); };
  var XF = function () { return need('beam-crosswing-f1.js', function () { return window.LLL_BEAM_X_F1; }).then(function () { return window.LLL_BEAM_X_F1 || null; }); };
  var XC = function () { return need('beam-crosswing-circuits.js', function () { return window.LLL_BEAM_X_CIRC; }).then(function () { return window.LLL_BEAM_X_CIRC || null; }); };
  /* "who has the most wins at Abu Dhabi?", "Monaco record", "most successful team at Monza" */
  var CIRC_Q = /\b(most wins|most victories|won (the )?most|most successful|record holder|who has won|winningest|most times)\b/;
  function circuitAnswer(q) {
    var f = fold(q);
    if (!CIRC_Q.test(f) || /\bmoto ?gp\b/.test(f) || /\b(19[5-9]\d|20[0-2]\d)\b/.test(f)) return null;
    var f1ish = /\b(grand prix|gp|circuit|f1|formula (1|one)|race|races|track|driver|constructor|team)\b/.test(f);
    return XC().then(function (C) {
      if (!C) return null;
      var best = null;
      C.c.forEach(function (r) {
        var names = f1ish ? [r[1], r[2], r[0].replace(/-/g, ' ')].concat(r[9].map(function (g) { return g + ' grand prix'; }), r[9]) : [r[1], r[2]];
        names.forEach(function (nm) { var k = fold(nm).trim(); if (k.length > 3 && has(f, k) && (!best || k.length > best.k.length || (k.length === best.k.length && r[6] > best.r[6]))) best = { r: r, k: k }; });
      });
      if (!best) return null;
      var r = best.r, link = { title: r[1] + ' in the F1 circuit explorer', url: 'f1.html#f1-circuits' }, span = r[5] === r[6] ? String(r[5]) : r[5] + ' to ' + r[6];
      var head = r[1] + ' (' + r[2] + ', ' + r[3] + ') hosted ' + r[4] + (r[4] === 1 ? ' World Championship Grand Prix, ' : ' World Championship Grands Prix, ') + span + '. ';
      var body = r[11] ? 'It was raced once: ' + r[10][1] + ' won for ' + r[10][2] + ' in ' + r[10][0] + '.' :
        'Most wins by a driver: ' + r[7][0] + ' (' + r[7][1] + '). Most wins by a constructor: ' + r[8][0] + ' (' + r[8][1] + '). Latest winner: ' + r[10][1] + ' for ' + r[10][2] + ' in ' + r[10][0] + '.';
      return { answer: head + body + ' (F1DB, results through the ' + C.through.replace(/\s*\(.*\)$/, '') + '.)', links: [link], guide: 'cross', attr: 'f1circuit', subj: { name: r[7] ? r[7][0] : r[10][1], kind: 'driver', room: 'f1.html', he: true } };
    });
  }
  function n(v) { return typeof v === 'number' ? v.toLocaleString('en-GB') : v; }
  function pick(a, i) { return a[(i == null ? Math.floor(Math.random() * a.length) : i) % a.length]; }
  function has(f, phrase) { return f.indexOf(' ' + phrase + ' ') >= 0; }
  function title(s) { return String(s).replace(/\b([a-z])/g, function (c) { return c.toUpperCase(); }); }
  function yearsBetween(a, b) { var A = new Date(a), B = b ? new Date(b) : new Date(); if (isNaN(A) || isNaN(B)) return null; var y = B.getFullYear() - A.getFullYear(); if (B.getMonth() < A.getMonth() || (B.getMonth() === A.getMonth() && B.getDate() < A.getDate())) y--; return y; }
  function day(iso) { if (!iso) return ''; var d = new Date(iso + 'T12:00:00Z'); return isNaN(d) ? iso : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); }
  var MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  var MED = ' This is general, educational information from the Lab\u2019s encyclopedia, not a diagnosis or medical advice. If you are worried about your health, talk to a parent or carer, a doctor or a pharmacist; in an emergency, call your local emergency number.';
  var BENCH_SAFE = ' The bench is a reference only: it gives no amounts, equipment or methods. Never try reactions outside a supervised school or licensed laboratory.';

  /* ---------- the entity index: every name Beam can recognise, from each wing's data ---------- */
  var IDX = null;
  function index(x, f1) {
    if (IDX && (!f1 || IDX.f1)) return IDX;
    var L = [];
    function add(name, kind, i, alias) { var k = fold(name).trim(); if (k.length > 1) L.push({ k: ' ' + k + ' ', kind: kind, i: i, alias: !!alias }); }
    var lastW = {}; x.bite.rows.forEach(function (r, i) { var w = r[0].replace(/\s*\(.*\)\s*/, '').split(' '); if (w.length > 1) (lastW[w[w.length - 1].toLowerCase()] = lastW[w[w.length - 1].toLowerCase()] || []).push(i); });
    Object.keys(lastW).forEach(function (w) { if (lastW[w].length === 1 && w.length > 3) { add(w, 'animal', lastW[w][0], 1); add(w + 's', 'animal', lastW[w][0], 1); } });
    x.bite.rows.forEach(function (r, i) { if (/^Great white/.test(r[0])) add('great white', 'animal', i, 1); });
    x.bite.rows.forEach(function (r, i) { var base = r[0].replace(/\s*\(.*\)\s*/, ''); add(base, 'animal', i); if (/^(Lion|Tiger|Jaguar|House cat)$/.test(base)) add(base + 's', 'animal', i, 1); if (/Tyrannosaurus/.test(base)) { add('T rex', 'animal', i, 1); add('T-rex', 'animal', i, 1); } });
    x.el.forEach(function (e, i) { if (e[2] !== 'Lead' && e[2] !== 'Tin') add(e[2], 'element', i); else add(e[2], 'element?', i); });
    x.fossil.rows.forEach(function (r, i) { add(r[0], 'fossil', i); var g = r[0].split(' '); if (g.length === 2 && g[0].length > 5 && !/^(Tyrannosaurus)$/.test(g[0])) add(g[0], 'fossil', i, 1); });
    x.cond.rows.forEach(function (r, i) { add(r[0], 'condition', i); });
    x.hangar.rows.forEach(function (r, i) { add(r[0], 'craft', i); });
    x.chefs.forEach(function (r, i) { add(r[0], 'chef', i); });
    x.mich.rows.forEach(function (r, i) { add(r[0], 'territory', i); });
    x.un.days.forEach(function (r, i) { add(r[2], 'unday', i); });
    var ms = {}; Object.keys(x.moto.riders).forEach(function (name) { add(name, 'rider', name); if (x.moto.riders[name][0] > 0) { var s = name.split(' ').pop(); (ms[s] = ms[s] || []).push(name); } });
    Object.keys(ms).forEach(function (s) { if (ms[s].length === 1 && s.length > 3) add(s, 'rider', ms[s][0], 1); });
    if (f1) {
      var sur = {};
      f1.d.forEach(function (r, i) { add(r[0], 'driver', i); if (r[5] > 0) { var s = r[0].split(' ').pop(); (sur[s] = sur[s] || []).push(i); } });
      Object.keys(sur).forEach(function (s) { if (sur[s].length === 1 && s.length > 3) add(s, 'driver', sur[s][0], 1); });
      f1.c.forEach(function (r, i) { if (r[2] > 0) add(r[0], 'team', i); });
    }
    L.sort(function (a, b) { return b.k.length - a.k.length; });
    IDX = { L: L, f1: !!f1 }; return IDX;
  }
  /* every recognised name in the question, longest first, never two overlapping */
  var CTX = { animal: /\b(bite|bites|bit|jaw|jaws|chomp|newton|newtons|psi|stronger|harder|compare|vs|versus)\b/, element: /\b(element|elements|atomic|symbol|metal|gas|periodic|discover|discovered|mass|mix|mixing|react|reaction|chemical|chemistry|combine)\b/, territory: /\b(michelin|star|stars|starred|restaurant|restaurants|guide|dining)\b/, condition: /\b(symptom|symptoms|disease|diseases|condition|illness|syndrome|disorder|treatment|treat|cause|causes|medical|health|signs|serious|dangerous|contagious|infectious|catch|cure|curable|prevent|common|rare|affect|affects|doctor|sick|what is|what s|tell me about|compare|vs|versus)\b/, team: /\b(f1|formula|constructor|constructors|team|grand prix|title|titles|race|races|wins)\b/ };
  function ctxOK(k, f) { if (k === 'condition' && /\b(constellation|zodiac|star sign|tropic)\b/.test(f)) return false; return !CTX[k] || CTX[k].test(f); }
  /* every recognised name in the question, longest first, never two overlapping (one span may carry several kinds,
     e.g. Tyrannosaurus rex is both a Bite-Force Lab row and a fossil; the question's own words pick the kind) */
  function find(q, idx) {
    var f = fold(q), taken = [], out = [];
    idx.L.forEach(function (e) {
      var at = f.indexOf(e.k); if (at < 0) return;
      var end = at + e.k.length, kind = e.kind === 'element?' ? 'element' : e.kind;
      if (e.kind === 'element?' && !CTX.element.test(f)) return;
      if (!ctxOK(kind, f)) return;
      var same = taken.filter(function (t) { return t[0] === at && t[1] === end; })[0];
      if (!same && taken.some(function (t) { return at < t[1] && end > t[0]; })) return;
      if (same && same[2].indexOf(kind) >= 0) return;
      if (same) same[2].push(kind); else taken.push([at, end, [kind]]);
      out.push({ kind: kind, i: e.i, at: at, alias: e.alias });
    });
    return out.sort(function (a, b) { return a.at - b.at; });
  }
  /* ---------- one profile per kind: an ordered list of facts, so "tell me more" can step through them ---------- */
  function profile(x, f1, s) {
    var r, out = [], room = s.room;
    switch (s.kind) {
      case 'animal': r = x.bite.rows[s.i];
        out.push(r[0] + ' bites with about ' + n(r[1]) + ' newtons (N), roughly ' + n(Math.round(r[1] * 0.2248)) + ' pounds-force' + (r[2] ? ', and its source also gives ' + n(r[2]) + ' psi' : '') + '.');
        out.push('Source in the Bite-Force Lab: ' + r[3] + ' (read ' + x.bite.read + ').');
        break;
      case 'element': r = x.el[s.i];
        out.push(r[2] + ' (' + r[1] + ') is element ' + r[0] + ', a ' + r[3].replace(/-/g, ' ') + ' with an atomic mass of ' + r[4] + '.');
        if (r[5]) out.push('Discovered by ' + r[5] + (r[6] && r[5].indexOf(r[6]) < 0 ? ' (' + r[6] + ')' : '') + '.');
        out.push('At the Element Mixing Bench you can put ' + r[2].toLowerCase() + ' in the beaker with any other element or reagent and see the balanced equation and its hazard level.');
        break;
      case 'fossil': r = x.fossil.rows[s.i];
        out.push(r[0] + (r[1] ? ' (' + r[1].toLowerCase() + ')' : '') + ' lived in the ' + r[2] + (r[3] ? ', ' + r[3] : '') + '.');
        if (r[4]) out.push('It was discovered by ' + r[4] + (r[5] ? ' in ' + r[5] : '') + (r[6] ? ', at ' + r[6] : '') + '.');
        break;
      case 'condition': r = x.cond.rows[s.i];
        out.push(r[0] + (r[1] ? ' (also called ' + r[1] + ')' : '') + (r[2] ? ' is looked after by the medical specialty ' + r[2] : ' is in the encyclopedia') + '.');
        if (r[3]) out.push('Common symptoms the encyclopedia lists: ' + r[3] + '.');
        if (r[4]) out.push('Usual onset: ' + r[4] + '.');
        if (r[5]) out.push('How common: ' + r[5] + '.');
        break;
      case 'craft': r = x.hangar.rows[s.i];
        out.push(r[0] + ' is in the Hangar\u2019s ' + r[1] + ' collection' + (r[2] ? '; first flight or first run ' + day(r[2]) : '') + (r[3] ? ', introduced ' + r[3] : '') + '.');
        if (r[4] || r[5]) out.push((r[4] ? 'Number built: ' + r[4] + '. ' : '') + (r[5] ? 'Status: ' + r[5] + '.' : ''));
        if (r[7].length) out.push('Variants the Hangar lists: ' + r[7].slice(0, 6).map(function (v) { return v[0] + (v[1] ? ' (' + v[1] + ')' : ''); }).join('; ') + (r[7].length > 6 ? ' and ' + (r[7].length - 6) + ' more' : '') + '.');
        break;
      case 'chef': r = x.chefs[s.i];
        out.push(r[0] + (r[1] ? ' was born in ' + r[1] : '') + (r[2] ? ' (' + r[2] + ')' : '') + '.');
        if (r[3]) out.push(r[3]);
        break;
      case 'territory': r = x.mich.rows[s.i];
        out.push('The MICHELIN Guide ' + r[0] + ' (' + r[1] + ' edition) lists ' + r[3] + ' three-star, ' + r[4] + ' two-star and ' + r[5] + ' one-star restaurants.');
        out.push('Source: ' + x.mich.source + ', read ' + x.mich.read + '.');
        break;
      case 'unday': r = x.un.days[s.i];
        out.push(r[2] + ' is on ' + r[1] + ' ' + title(MONTHS[r[0] - 1]) + '. ' + r[3]);
        break;
      case 'rider': r = x.moto.riders[s.i];
        out.push('In the Lab\u2019s MotoGP premier-class records (2002\u20132025), ' + s.i + ' has ' + r[0] + ' wins, ' + r[1] + ' podiums and ' + r[2] + ' starts' + (r[3] ? ', and the title in ' + r[4].join(', ') : '') + '.');
        out.push('Those totals are counted from the Riders\u2019 standings of each Wikipedia season article; the 2026 season lives in its own room panel.');
        break;
      case 'driver': if (!f1) break; r = f1.d[s.i];
        out.push(r[0] + ' (' + r[1] + ')' + (r[2] ? ', born ' + day(r[2]) : '') + (r[3] ? ', died ' + day(r[3]) : '') + '.');
        out.push('Formula 1 record: ' + r[4] + ' world title' + (r[4] === 1 ? '' : 's') + ', ' + r[5] + ' wins, ' + r[6] + ' podiums and ' + r[7] + ' pole positions from ' + r[8] + ' starts' + (r[10] ? ' (' + r[10] + (r[11] && r[11] !== r[10] ? '\u2013' + r[11] : '') + ')' : '') + '.');
        out.push('Career points: ' + n(r[9]) + '. Figures from F1DB, through the ' + f1.through + '.');
        break;
      case 'team': if (!f1) break; r = f1.c[s.i];
        out.push(r[0] + ': ' + r[1] + ' constructors\u2019 title' + (r[1] === 1 ? '' : 's') + ', ' + r[2] + ' race wins and ' + r[3] + ' podiums from ' + r[4] + ' starts (F1DB, through the ' + f1.through + ').');
        break;
      case 'person': out.push(s.text); break;
      case 'room': out.push('\u201c' + s.name + '\u201d is the room I just pointed you to. Say \u201ctake me there\u201d and I will open it.'); break;
    }
    return out;
  }
  function roomOf(kind, x, s) {
    return { animal: x.bite.room, element: 'periodic-table.html', fossil: x.fossil.room, condition: x.cond.room, craft: x.hangar.room, chef: x.mich.room, territory: x.mich.room, unday: x.un.room, rider: x.moto.room, driver: 'f1.html', team: 'f1.html' }[kind] || (s && s.room) || 'site-directory.html';
  }
  var ROOMNAME = { 'animals.html#bite-lab': 'Bite-Force Lab', 'periodic-table.html': 'Periodic Table & Mixing Bench', 'periodic-table.html#station-bench': 'Element Mixing Bench', 'fossils.html': 'Fossils · Deep-Time Archive', 'conditions.html': 'Conditions & Diseases Encyclopedia', 'hangar.html': 'Hangar', 'michelin.html': 'Michelin Guide', 'accessibility-lab.html': 'Accessibility, Empathy & Cultural Appreciation Lab', 'motogp.html': 'MotoGP', 'f1.html': 'Formula 1 Databank', 'people.html': 'People Registry', 'football-clubs.html': 'Football clubs' };
  function subjOf(x, f1, e) {
    var name = e.kind === 'animal' ? x.bite.rows[e.i][0].replace(/\s*\(.*\)\s*/, '') : e.kind === 'element' ? x.el[e.i][2] : e.kind === 'fossil' ? x.fossil.rows[e.i][0] : e.kind === 'condition' ? x.cond.rows[e.i][0] : e.kind === 'craft' ? x.hangar.rows[e.i][0] : e.kind === 'chef' ? x.chefs[e.i][0] : e.kind === 'territory' ? x.mich.rows[e.i][0] : e.kind === 'unday' ? x.un.days[e.i][2] : e.kind === 'rider' ? e.i : e.kind === 'driver' ? f1.d[e.i][0] : e.kind === 'team' ? f1.c[e.i][0] : '';
    var room = roomOf(e.kind, x);
    if (e.kind === 'animal' && x.bite.rows[e.i][4] && /^[a-z0-9-]+$/.test(x.bite.rows[e.i][4]) && x.bite.rows[e.i][4].indexOf('-') > 0) room = 'animal.html?a=' + encodeURIComponent(x.bite.rows[e.i][4]);
    var he = e.kind === 'driver' || e.kind === 'rider' || e.kind === 'chef' || e.kind === 'person';
    return { name: name, kind: e.kind, i: e.i, room: room, he: he };
  }
  function linkFor(s) { return { title: (ROOMNAME[s.room] ? ROOMNAME[s.room] + ': ' : '') + s.name, url: s.room }; }
  function answerProfile(x, f1, s, extra) {
    var p = profile(x, f1, s);
    var res = { answer: p.slice(0, 2).join(' ') + (s.kind === 'condition' ? MED : '') + (extra || ''), links: [linkFor(s)], subj: s, guide: 'cross', sugg: ['Tell me more', 'Take me there'] };
    if (s.kind === 'animal') res.sugg = ['Compare it with a lion', 'Tell me more', 'Take me there'];
    if (s.kind === 'driver' || s.kind === 'rider') res.sugg = ['When was he born?', 'Tell me more', 'Take me there'];
    if (s.kind === 'element') res.sugg = ['What happens if I mix it with water?', 'Tell me more', 'Take me there'];
    return res;
  }

  /* ---------- comparisons ---------- */
  function ratio(a, b) { if (!b) return ''; var r = a / b; return r >= 1.95 ? ' about ' + (r >= 10 ? Math.round(r) : r.toFixed(1)) + ' times' : r >= 1.05 ? ' about ' + Math.round((r - 1) * 100) + '%' : ''; }
  function compare(x, f1, A, B, f) {
    var a = subjOf(x, f1, A), b = subjOf(x, f1, B), t, links = [linkFor(a)];
    if (a.room !== b.room) links.push(linkFor(b));
    var done = function (txt, extra) { return { answer: txt + (extra || ''), links: links, subj: b, pair: [a, b], guide: 'cross', attr: A.kind, sugg: ['Tell me more about ' + a.name, 'Take me there'] }; };
    switch (A.kind) {
      case 'animal':
        var ra = x.bite.rows[A.i], rb = x.bite.rows[B.i], hi = ra[1] >= rb[1] ? [ra, rb] : [rb, ra];
        t = 'Bite-Force Lab, side by side: ' + ra[0] + ' \u2248 ' + n(ra[1]) + ' N (' + n(Math.round(ra[1] * 0.2248)) + ' lbf)' + (ra[2] ? ' / ' + n(ra[2]) + ' psi' : '') + '; ' + rb[0] + ' \u2248 ' + n(rb[1]) + ' N (' + n(Math.round(rb[1] * 0.2248)) + ' lbf)' + (rb[2] ? ' / ' + n(rb[2]) + ' psi' : '') + '. ';
        t += hi[0][1] === hi[1][1] ? 'They are level.' : hi[0][0] + ' bites' + (ratio(hi[0][1], hi[1][1]) || '') + ' harder.';
        t += ' Newtons measure force; psi (pounds per square inch) is pressure, so the Lab shows psi only where a source gives it. Sources: ' + ra[3] + '; ' + rb[3] + '.';
        return done(t);
      case 'element':
        return XB().then(function (bn) {
          var ea = x.el[A.i], eb = x.el[B.i];
          var cmp = ea[2] + ' (element ' + ea[0] + ', ' + ea[3].replace(/-/g, ' ') + ', mass ' + ea[4] + ') and ' + eb[2] + ' (element ' + eb[0] + ', ' + eb[3].replace(/-/g, ' ') + ', mass ' + eb[4] + '). ';
          if (/\b(mix|mixing|react|reaction|combine|together|happens|\+)\b|\+/.test(f) && bn) return mixAnswer(bn, x, ea[1], eb[1], ea[2], eb[2], cmp);
          return done(cmp + (+ea[4] > +eb[4] ? ea[2] : eb[2]) + ' is the heavier atom. Ask \u201cwhat happens if I mix them?\u201d to see the Mixing Bench\u2019s result.');
        });
      case 'fossil':
        var fa = x.fossil.rows[A.i], fb = x.fossil.rows[B.i], ma = parseFloat(String(fa[3]).replace(/[^0-9.–-]+/g, ' ').trim()), mb = parseFloat(String(fb[3]).replace(/[^0-9.–-]+/g, ' ').trim());
        t = fa[0] + ': ' + fa[2] + (fa[3] ? ', ' + fa[3] : '') + '. ' + fb[0] + ': ' + fb[2] + (fb[3] ? ', ' + fb[3] : '') + '. ';
        if (!isNaN(ma) && !isNaN(mb) && ma !== mb) t += (ma > mb ? fa[0] : fb[0]) + ' is the older of the two, by roughly ' + n(Math.round(Math.abs(ma - mb))) + ' million years.';
        return done(t);
      case 'condition':
        var ca = x.cond.rows[A.i], cb = x.cond.rows[B.i];
        t = ca[0] + (ca[2] ? ' (specialty: ' + ca[2] + ')' : '') + (ca[3] ? ': ' + ca[3] : '') + '. ' + cb[0] + (cb[2] ? ' (specialty: ' + cb[2] + ')' : '') + (cb[3] ? ': ' + cb[3] : '') + '.';
        return done(t, MED);
      case 'craft':
        var ha = x.hangar.rows[A.i], hb = x.hangar.rows[B.i];
        t = ha[0] + ' (' + ha[1] + (ha[2] ? ', first flight or run ' + day(ha[2]) : '') + (ha[4] ? ', ' + ha[4] + ' built' : '') + ') and ' + hb[0] + ' (' + hb[1] + (hb[2] ? ', first flight or run ' + day(hb[2]) : '') + (hb[4] ? ', ' + hb[4] + ' built' : '') + ').';
        if (ha[2] && hb[2] && ha[2] !== hb[2]) t += ' ' + (ha[2] < hb[2] ? ha[0] : hb[0]) + ' came first.';
        return done(t);
      case 'territory':
        var ta = x.mich.rows[A.i], tb = x.mich.rows[B.i], sa = ta[3] * 3 + ta[4] * 2 + ta[5], sb = tb[3] * 3 + tb[4] * 2 + tb[5];
        t = 'MICHELIN Guide, side by side: ' + ta[0] + ' (' + ta[1] + ') has ' + ta[3] + ' three-star, ' + ta[4] + ' two-star and ' + ta[5] + ' one-star restaurants (' + sa + ' stars in all); ' + tb[0] + ' (' + tb[1] + ') has ' + tb[3] + ', ' + tb[4] + ' and ' + tb[5] + ' (' + sb + ' stars). ';
        t += sa === sb ? 'Level on stars.' : (sa > sb ? ta[0] : tb[0]) + ' has more stars in total.';
        return done(t);
      case 'rider':
        var Ra = x.moto.riders[A.i], Rb = x.moto.riders[B.i];
        t = 'MotoGP premier class, 2002\u20132025 in the Lab\u2019s records: ' + A.i + ' \u2014 ' + Ra[3] + ' titles, ' + Ra[0] + ' wins, ' + Ra[1] + ' podiums, ' + Ra[2] + ' starts; ' + B.i + ' \u2014 ' + Rb[3] + ' titles, ' + Rb[0] + ' wins, ' + Rb[1] + ' podiums, ' + Rb[2] + ' starts.';
        return done(t, ' I don\u2019t pick favourites, but those are the numbers.');
      case 'driver':
        var da = f1.d[A.i], db = f1.d[B.i];
        t = 'Formula 1, side by side (F1DB through the ' + f1.through + '): ' + da[0] + ' \u2014 ' + da[4] + ' titles, ' + da[5] + ' wins, ' + da[6] + ' podiums, ' + da[7] + ' poles, ' + da[8] + ' starts; ' + db[0] + ' \u2014 ' + db[4] + ' titles, ' + db[5] + ' wins, ' + db[6] + ' podiums, ' + db[7] + ' poles, ' + db[8] + ' starts.';
        if (/\b(older|younger|age|born)\b/.test(f) && da[2] && db[2]) t += ' ' + (da[2] < db[2] ? da[0] : db[0]) + ' is the older (born ' + day(da[2] < db[2] ? da[2] : db[2]) + ').';
        return done(t, ' I don\u2019t pick favourites, but those are the numbers.');
      case 'team':
        var ka = f1.c[A.i], kb = f1.c[B.i];
        return done('Constructors, side by side (F1DB): ' + ka[0] + ' \u2014 ' + ka[1] + ' titles, ' + ka[2] + ' wins; ' + kb[0] + ' \u2014 ' + kb[1] + ' titles, ' + kb[2] + ' wins.');
    }
    return null;
  }

  /* ---------- the Element Mixing Bench ---------- */
  var REAGENT_WORDS = [['water', /\bwater\b/], ['vinegar', /\bvinegar\b/], ['soda', /\bbaking soda|bicarbonate\b/], ['chalk', /\bchalk|limestone\b/], ['rust', /\brust\b/], ['hcl', /\bhydrochloric\b/], ['h2so4', /\bsulfuric|sulphuric\b/], ['hno3', /\bnitric\b/], ['naoh', /\bsodium hydroxide\b/], ['koh', /\bpotassium hydroxide\b/], ['lime', /\blimewater|calcium hydroxide\b/], ['nh3', /\bammonia\b/]];
  function mixAnswer(bn, x, a, b, an, bnm, lead) {
    var row = bn.pairs[a + '|' + b] || bn.pairs[b + '|' + a];
    var ln = { title: 'Element Mixing Bench', url: bn.room };
    if (!row) return { answer: (lead || '') + 'At the Element Mixing Bench, ' + an + ' with ' + bnm + ' gives no product: the bench has no reaction for that pair, or they do not react.' + BENCH_SAFE, links: [ln], guide: 'cross', attr: 'mix', sugg: ['What happens if I mix sodium and water?'] };
    return { answer: (lead || '') + 'Element Mixing Bench: ' + an + ' + ' + bnm + ' \u2192 ' + row[1] + '. Equation: ' + row[0] + '. ' + row[2] + ': ' + row[5] + ' Hazard level: ' + row[3] + (row[6] ? ' (' + row[6] + ')' : '') + '.' + (row[7] ? ' ' + row[7] + '.' : '') + BENCH_SAFE, links: [ln], guide: 'cross', attr: 'mix', sugg: ['Tell me about ' + an, 'Take me there'] };
  }

  /* ---------- F1: seasons, races and race orders ---------- */
  var DECADE = function (y) { return 'f1-results-' + (Math.floor(y / 10) * 10) + 's.js'; };
  var ORDN = { first: 1, winner: 1, won: 1, second: 2, runner: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, last: -1 };
  function f1Answer(f1, q, f, year) {
    var gpHit = null;
    Object.keys(f1.gp).forEach(function (k) { var nm = fold(f1.gp[k]).trim(); if (nm.length > 2 && has(f, nm) && (!gpHit || nm.length > gpHit[1].length)) gpHit = [k, nm]; });
    var link = { title: 'Formula 1 Databank', url: 'f1.html' };
    if (year && gpHit) {
      var races = f1.r.filter(function (r) { return r[1] === year && r[4] === gpHit[0]; });
      if (!races.length) return { answer: 'The F1 Databank has no ' + f1.gp[gpHit[0]] + ' Grand Prix in ' + year + '.', links: [link], guide: 'cross' };
      var R = races[0], D = function (i) { return i != null && i >= 0 && f1.d[i] ? f1.d[i][0] : 'not recorded'; };
      var m = /\b(\d{1,2})(st|nd|rd|th)\b/.exec(f) || /\bp(\d{1,2})\b/.exec(f), want = m ? +m[1] : 0;
      Object.keys(ORDN).forEach(function (w) { if (!want && has(f, w) && !/\bwho won\b/.test(q.toLowerCase())) want = ORDN[w]; });
      var full = /\b(order|results?|classification|finishing|standings|top (5|five|10|ten)|everyone|all)\b/.test(f);
      var head = 'The ' + year + ' ' + f1.gp[gpHit[0]] + ' Grand Prix' + (R[10] ? ' (' + R[10] + ')' : '') + ', round ' + R[2] + ' on ' + day(R[3]) + ': ';
      var subj = { name: D(R[5]), kind: 'driver', i: R[5], room: 'f1.html', he: true };
      if ((full || want > 3 || want === -1) && R[0]) {
        return need(DECADE(year), function () { return window.LLL_F1R && window.LLL_F1R[R[0]]; }).then(function () {
          var rows = (window.LLL_F1R || {})[R[0]] || [];
          if (!rows.length) return { answer: head + 'the full finishing order is not in the Lab\u2019s results file for that race. Podium: ' + D(R[5]) + ', ' + D(R[6]) + ', ' + D(R[7]) + '.', links: [link], guide: 'cross', subj: subj };
          var classified = rows.filter(function (r) { return /^\d+$/.test(r[0]); });
          if (want > 0 || want === -1) { var p = want === -1 ? classified[classified.length - 1] : classified.filter(function (r) { return +r[0] === want; })[0]; if (p) return { answer: head + D(p[1]) + ' finished P' + p[0] + (f1.c[p[2]] ? ' for ' + f1.c[p[2]][0] : '') + '.', links: [link], guide: 'cross', subj: { name: D(p[1]), kind: 'driver', i: p[1], room: 'f1.html', he: true } }; }
          var seen = {}, top = classified.filter(function (r) { if (seen[r[0]]) return false; seen[r[0]] = 1; return true; }).slice(0, 10);
          return { answer: head + 'finishing order ' + top.map(function (r) { return 'P' + r[0] + ' ' + D(r[1]); }).join(', ') + '. Shared drives are listed once; the full table is in the F1 Databank.', links: [link], guide: 'cross', subj: subj };
        });
      }
      if (want === 2 || want === 3) return { answer: head + D(want === 2 ? R[6] : R[7]) + ' finished ' + (want === 2 ? 'second' : 'third') + '. Winner: ' + D(R[5]) + '.', links: [link], guide: 'cross', subj: { name: D(want === 2 ? R[6] : R[7]), kind: 'driver', i: want === 2 ? R[6] : R[7], room: 'f1.html', he: true } };
      return { answer: head + D(R[5]) + ' won' + (f1.c[R[9]] ? ' for ' + f1.c[R[9]][0] : '') + ', from ' + D(R[6]) + ' and ' + D(R[7]) + '. Pole position: ' + D(R[8]) + '.', links: [link], guide: 'cross', subj: subj, sugg: ['Who finished fourth?', 'When was he born?', 'Take me there'], attr: 'f1race', f1: { year: year, gp: gpHit[0] } };
    }
    if (year && /\b(f1|formula (1|one)|formula one|grand prix|drivers champion|constructors champion)\b/.test(f)) {
      var S = f1.s.filter(function (s) { return s[0] === year; })[0];
      if (!S) return { answer: 'The F1 Databank covers 1950 to ' + f1.s[f1.s.length - 1][0] + '; ' + year + ' is outside it.', links: [link], guide: 'cross' };
      var dr = S[2] >= 0 ? f1.d[S[2]] : null, ct = S[4] >= 0 ? f1.c[S[4]] : null;
      return { answer: 'The ' + year + ' Formula 1 season had ' + S[1] + ' rounds. ' + (dr ? 'Drivers\u2019 champion: ' + dr[0] + ' (' + n(S[3]) + ' points). ' : 'The drivers\u2019 title is not settled in the Lab\u2019s data. ') + (ct ? 'Constructors\u2019 champion: ' + ct[0] + ' (' + n(S[5]) + ' points).' : year < 1958 ? 'There was no constructors\u2019 championship before 1958.' : ''), links: [link], guide: 'cross', subj: dr ? { name: dr[0], kind: 'driver', i: S[2], room: 'f1.html', he: true } : null, sugg: ['When was he born?', 'Tell me more', 'Take me there'] };
    }
    return null;
  }

  /* ---------- People Registry, football and other lookups that need a bigger file ---------- */
  function personDates(name) {
    return Promise.all([need('people-dates.js', function () { return window.LLL_PEOPLE_DATES; }), need('people-dates-overrides.js', function () { return window.LLL_PEOPLE_DATES_ADD; })]).then(function () {
      var slug = fold(name).trim().replace(/ /g, '-'), P = window.LLL_PEOPLE_DATES || {}, A = window.LLL_PEOPLE_DATES_ADD || {};
      return A[slug] || P[slug] || null;
    });
  }
  function clubs() { return need('club-facts.js', function () { return window.LLL_CLUB_FACTS; }).then(function () { return window.LLL_CLUB_FACTS || null; }); }
  function football(q, f) {
    if (!/\b(play(ed|s|ing)? for|former players?|players? (of|at|for|who)|clubs? did|which clubs?|teams? did|squad)\b/.test(f)) return Promise.resolve(null);
    return clubs().then(function (C) {
      if (!C) return null;
      var names = Object.keys(C.names), club = null;
      names.forEach(function (nm) { var k = fold(nm).trim(); if (k.length > 3 && has(f, k) && (!club || k.length > fold(club).trim().length)) club = nm; });
      var link = { title: 'Football clubs: former players', url: 'premier-league.html' };
      var who = /(?:did|has|have)\s+(.+?)\s+(?:ever\s+)?play/i.exec(q) || /which (?:clubs?|teams?) did\s+(.+?)\s+play/i.exec(q) || /where did\s+(.+?)\s+play/i.exec(q);
      if (who) {
        var pn = fold(who[1]).trim(), found = [];
        Object.keys(C.clubs).forEach(function (qid) { (C.clubs[qid].p || []).forEach(function (p) { if (fold(p[0]).trim() === pn) found.push([qid, p[1]]); }); });
        var rev = {}; names.forEach(function (nm) { rev[C.names[nm]] = nm; });
        if (!found.length) return { answer: 'I can\u2019t find ' + title(who[1]) + ' in the former-player lists the Lab keeps for its football clubs.', links: [link], guide: 'cross' };
        var span = function (sp) { return (sp || []).map(function (x) { return x[0] ? x[0] + (x[1] && x[1] !== x[0] ? '\u2013' + x[1] : '') : 'years not recorded'; }).join(', '); };
        if (club) { var hit = found.filter(function (x) { return rev[x[0]] === club; })[0]; return { answer: hit ? 'Yes: ' + title(who[1]) + ' is on ' + club + '\u2019s former-player list (' + span(hit[1]) + ').' : 'Not in the Lab\u2019s records: ' + club + '\u2019s former-player list does not include ' + title(who[1]) + '.', links: [link], guide: 'cross' }; }
        return { answer: title(who[1]) + ' appears on these clubs\u2019 former-player lists in the Lab: ' + found.slice(0, 12).map(function (x) { return (rev[x[0]] || x[0]) + ' (' + span(x[1]) + ')'; }).join('; ') + '.', links: [link], guide: 'cross' };
      }
      if (club) {
        var c = C.clubs[C.names[club]] || {}, P = (c.p || []).slice(0, 12);
        return { answer: club + (c.f ? ' (founded ' + c.f + ')' : '') + ': the Lab lists ' + (c.p || []).length + ' former players. Some of them: ' + P.map(function (p) { return p[0]; }).join(', ') + '.', links: [link], guide: 'cross', subj: { name: club, kind: 'room', room: link.url } };
      }
      return null;
    });
  }

  /* ---------- the cross-wing answerer ---------- */
  /* the older end of a date range, in millions of years ("about 68–66 million years ago" -> 68; "about 400,000 to 40,000 years ago" -> 0.4) */
  function myaOf(s) {
    s = String(s || '').replace(/,/g, ''); var m2 = /(\d+(?:\.\d+)?)/.exec(s); if (!m2) return NaN;
    var v = parseFloat(m2[1]);
    if (v >= 1000) return v / 1e6;            /* "400000 to 40000 years ago" */
    if (/billion/.test(s)) return v * 1000;
    if (/million/.test(s)) return v;
    return v / 1e6;                           /* "about 600 years ago" */
  }
  function cross(q, m) {
    var f = fold(q);
    if (CIRC_Q.test(f)) { var ca = circuitAnswer(q); if (ca) return ca.then(function (res) { return res || crossMain(q, m, f); }); }
    return crossMain(q, m, f);
  }
  function crossMain(q, m, f) {
    var wantF1 = /\b(f1|formula|grand prix|gp|driver|drivers|pole|podium|constructor|champion|hamilton|verstappen|schumacher|senna|born|died|older|younger|wins|won)\b/.test(f) || /\b(19[5-9]\d|20[0-2]\d)\b/.test(f);
    return Promise.all([X(), wantF1 ? XF() : Promise.resolve(null)]).then(function (xs) {
      var x = xs[0], f1 = xs[1]; if (!x) return null;
      var nav = /\b(where (is|are|can i find|do i find)|take me to|bring me to|how do i get to|show me the|go to)\b/i.test(q) && !/\b(born|bite|mix|compare|vs|versus|won|win)\b/.test(f);
      if (nav) return null;
      var idx = index(x, f1), hits = find(q, idx), year = +((/\b(19[5-9]\d|20[0-2]\d)\b/.exec(f) || [])[1] || 0);
      var kinds = {}; hits.forEach(function (h) { (kinds[h.kind] = kinds[h.kind] || []).push(h); });
      /* mixing: two elements, or an element and a reagent */
      if (/\b(mix|mixing|mixed|react|reacts|reaction|combine|combined|added|add|put|drop|happens)\b/.test(f) || /\+/.test(q)) {
        var els = (kinds.element || []).slice(0, 2), rg = REAGENT_WORDS.filter(function (w) { return w[1].test(q.toLowerCase()); })[0];
        if (!els.length) { var sy = q.match(/\b([A-Z][a-z]?)\s*\+\s*([A-Z][a-z]?)\b/); if (sy) els = [sy[1], sy[2]].map(function (s) { var i = -1; x.el.forEach(function (e, j) { if (e[1] === s) i = j; }); return { kind: 'element', i: i }; }).filter(function (e) { return e.i >= 0; }); }
        if (els.length === 2) return XB().then(function (bn) { return bn ? mixAnswer(bn, x, x.el[els[0].i][1], x.el[els[1].i][1], x.el[els[0].i][2], x.el[els[1].i][2]) : null; });
        if (els.length === 1 && rg) return XB().then(function (bn) { return bn ? mixAnswer(bn, x, x.el[els[0].i][1], rg[0], x.el[els[0].i][2], (bn.reagents[rg[0]] || rg[0]).toLowerCase()) : null; });
      }
      /* F1 seasons and races */
      if (f1 && year) { var fa = f1Answer(f1, q, f, year); if (fa) return fa; }
      /* MotoGP season */
      if (year && /\bmoto ?gp\b/.test(f)) {
        var Y = x.moto.years[year]; if (!Y) return { answer: 'The Lab\u2019s MotoGP season records run from 2002 to 2025; ' + year + ' is not in them.', links: [{ title: 'MotoGP', url: x.moto.room }], guide: 'cross' };
        return { answer: 'MotoGP premier class, ' + year + ': champion ' + Y[0][0] + ' (' + Y[0][1] + ', ' + Y[0][2] + ' points, ' + Y[0][3] + ' wins)' + (Y[1] ? '; second ' + Y[1][0] + ' (' + Y[1][2] + ' points)' : '') + (Y[2] ? '; third ' + Y[2][0] + ' (' + Y[2][2] + ' points)' : '') + '.', links: [{ title: 'MotoGP', url: x.moto.room }], guide: 'cross', subj: { name: Y[0][0], kind: 'rider', i: Y[0][0], room: x.moto.room, he: true } };
      }
      /* "element 67", "atomic number 26" */
      var zq = /\b(?:element|atomic number)\s*(?:number\s*|no\.?\s*|#\s*)?(\d{1,3})\b/.exec(f);
      if (zq && +zq[1] >= 1 && +zq[1] <= 118) return answerProfile(x, f1, subjOf(x, f1, { kind: 'element', i: +zq[1] - 1 }));
      if (zq) return { answer: 'There are 118 known elements, so there is no element ' + zq[1] + ' on the Lab\u2019s Periodic Table (yet!).', links: [{ title: 'Periodic Table', url: 'periodic-table.html' }], guide: 'cross' };
      /* oldest and youngest fossils in the Deep-Time Archive */
      if (/\b(oldest|most ancient|earliest|youngest|most recent|newest|latest)\b/.test(f) && /\b(fossil|fossils|dinosaur|dinosaurs|creature|animal|prehistoric|archive)\b/.test(f)) {
        var dino = /\bdinosaurs?\b/.test(f), young = /\b(youngest|most recent|newest|latest)\b/.test(f);
        var fr = x.fossil.rows.map(function (r, i) { return [myaOf(r[3]), i]; }).filter(function (p) { return !isNaN(p[0]) && (!dino || x.fossil.rows[p[1]][1] === 'Dinosaur'); }).sort(function (a, b) { return young ? a[0] - b[0] : b[0] - a[0]; });
        if (fr.length) { var top = fr.slice(0, 3).map(function (p) { return x.fossil.rows[p[1]]; }), sf = subjOf(x, f1, { kind: 'fossil', i: fr[0][1] });
          return { answer: 'The ' + (young ? 'youngest' : 'oldest') + ' ' + (dino ? 'dinosaur' : 'fossil') + ' in the Deep-Time Archive is ' + top[0][0] + ' (' + top[0][2] + ', ' + top[0][3] + '), going by the start of each date range. Next: ' + top.slice(1).map(function (r) { return r[0] + ' (' + r[3] + ')'; }).join('; ') + '.', links: [linkFor(sf)], subj: sf, guide: 'cross', sugg: ['Tell me more', 'Take me there'] }; }
      }
      /* superlatives in the Bite-Force Lab */
      if (/\b(strongest|hardest|most powerful|biggest|highest|weakest|softest|lowest)\b/.test(f) && /\bbite|bites|jaw|jaws\b/.test(f)) {
        var rows = x.bite.rows.slice().sort(function (a, b) { return b[1] - a[1]; }), weak = /\b(weakest|softest|lowest)\b/.test(f), r = weak ? rows[rows.length - 1] : rows[0];
        var living = rows.filter(function (r2) { return !/Megalodon|Deinosuchus|Purussaurus|Tyrannosaurus|Dunkleosteus|Smilodon/.test(r2[0]); })[weak ? rows.length : 0];
        var s0 = subjOf(x, f1, { kind: 'animal', i: x.bite.rows.indexOf(r) });
        return { answer: 'In the Bite-Force Lab, the ' + (weak ? 'weakest measured' : 'strongest') + ' bite is ' + r[0] + ' at about ' + n(r[1]) + ' N (' + n(Math.round(r[1] * 0.2248)) + ' lbf).' + (!weak && living && living !== r ? ' Among living animals it is the ' + living[0] + ', about ' + n(living[1]) + ' N.' : '') + ' Source: ' + r[3] + '.', links: [linkFor(s0)], subj: s0, guide: 'cross', attr: 'bite', sugg: ['Compare it with a lion', 'Take me there'] };
      }
      /* Michelin superlatives */
      if (/\b(most|which country has the most)\b/.test(f) && /\b(three star|3 star|michelin|stars)\b/.test(f)) {
        var mr = x.mich.rows.slice().sort(function (a, b) { return b[3] - a[3] || b[4] - a[4]; }).slice(0, 3);
        return { answer: 'Most three-star restaurants in the Lab\u2019s MICHELIN territories table: ' + mr.map(function (r) { return r[0] + ' (' + r[3] + ' three-star, ' + r[1] + ' edition)'; }).join('; ') + '. Source: ' + x.mich.source + '.', links: [{ title: 'Michelin Guide', url: x.mich.room }], guide: 'cross' };
      }
      /* UN observances by date */
      var dm = new RegExp('\\b(?:(\\d{1,2})(?:st|nd|rd|th)? (' + MONTHS.join('|') + ')|(' + MONTHS.join('|') + ') (\\d{1,2})(?:st|nd|rd|th)?)\\b').exec(f), today = /\btoday\b/.test(f);
      if ((dm || today) && /\b(day|days|observance|observances|international|world|un|united nations|celebrate|celebrated)\b/.test(f) && !(kinds.unday || []).length) {
        var M = dm ? MONTHS.indexOf(dm[2] || dm[3]) + 1 : new Date().getMonth() + 1, D = dm ? +(dm[1] || dm[4]) : new Date().getDate();
        var on = x.un.days.filter(function (r) { return r[0] === M && r[1] === D; });
        return { answer: (on.length ? 'On ' + D + ' ' + title(MONTHS[M - 1]) + ' the UN list marks: ' + on.map(function (r) { return r[2]; }).join('; ') + '.' : 'The UN list has no fixed-date observance on ' + D + ' ' + title(MONTHS[M - 1]) + '.') + ' Source: the UN list of international days, as kept in the Accessibility Lab.', links: [{ title: 'Accessibility, Empathy & Cultural Appreciation Lab', url: x.un.room }], guide: 'cross' };
      }
      /* two of a kind: compare */
      var pairKind = Object.keys(kinds).filter(function (k) { return kinds[k].length >= 2; })[0];
      if (pairKind && (/\b(vs|versus|compare|comparison|compared|difference|between|or|than|which|who|stronger|harder|older|younger|bigger|faster|more|better|both)\b/.test(f) || /\bvs\b|\bv\b|,/.test(q))) {
        var c = compare(x, f1, kinds[pairKind][0], kinds[pairKind][1], f); if (c) return c;
      }
      /* a person's dates (F1 drivers and chefs are answered from their own records) */
      var bornQ = /\b(born|birthday|birth|how old|age|alive|died|die|death|dead|passed away)\b/.test(f);
      if (bornQ && (kinds.driver || []).length && f1) { var dd = f1.d[kinds.driver[0].i], age = dd[2] ? yearsBetween(dd[2], dd[3]) : null; var sd = subjOf(x, f1, kinds.driver[0]); return { answer: dd[0] + (dd[2] ? ' was born on ' + day(dd[2]) : '\u2019s birth date is not in F1DB') + (dd[3] ? ' and died on ' + day(dd[3]) + (age != null ? ', aged ' + age : '') : age != null ? ' (' + age + ' today)' : '') + '. Source: F1DB in the Formula 1 Databank.', links: [linkFor(sd)], subj: sd, guide: 'cross', attr: 'born', sugg: ['How many races did he win?', 'Take me there'] }; }
      if (bornQ && (kinds.chef || []).length) return answerProfile(x, f1, subjOf(x, f1, kinds.chef[0]));
      if (bornQ && !hits.length) {
        var nm = (/when (?:was|is) (.+?) born/i.exec(q) || /when did (.+?) (?:die|pass away)/i.exec(q) || /how old (?:is|was) (.+?)\??$/i.exec(q) || /is (.+?) (?:still )?alive/i.exec(q) || /(?:birthday|birth date|date of birth) of (.+?)\??$/i.exec(q) || /^(.+?)['\u2019]s birthday/i.exec(q) || [])[1];
        if (nm && !/^(he|she|they|it|you|beam)$/i.test(nm.trim())) return personDates(nm).then(function (pd) {
          var who = title(nm.trim()), link = { title: 'People Registry', url: 'people.html' };
          if (!pd || !pd.b) return window.LLL_BEAM_RAG ? null : { answer: 'I can\u2019t find a birth date for ' + who + ' in the People Registry, so I won\u2019t guess one.', links: [link], guide: 'cross' };
          var ag = yearsBetween(pd.b, pd.d);
          var txt = who + ' was born on ' + day(pd.b) + (pd.d ? ' and died on ' + day(pd.d) + (ag != null ? ', aged ' + ag : '') : ag != null ? ' (' + ag + ' today, if the registry is current)' : '') + '. Source: the Lab\u2019s People Registry dates.';
          return { answer: txt, links: [link], guide: 'cross', subj: { name: who, kind: 'person', room: 'people.html', he: true, text: txt }, attr: 'born' };
        });
      }
      /* one subject with an attribute or a "what is / tell me about" */
      if (hits.length) {
        var h = hits[0];
        if (/\bbite|bites|jaw\b/.test(f) && h.kind !== 'animal') return { answer: 'The Bite-Force Lab has measured bites for ' + x.bite.rows.length + ' animals; ' + subjOf(x, f1, h).name + ' is not one of them, so I won\u2019t guess a number.', links: [{ title: 'Bite-Force Lab', url: x.bite.room }], guide: 'cross' };
        return answerProfile(x, f1, subjOf(x, f1, h));
      }
      if (/\bbite|bite force\b/.test(f)) {
        var an = (/bite force of (?:a |an |the )?(.+?)\??$/i.exec(q) || /how (?:hard|strong(?:ly)?) (?:does|can) (?:a |an |the )?(.+?) bite/i.exec(q) || [])[1];
        if (an) return { answer: 'The Bite-Force Lab has no measured bite for ' + an.replace(/[?.!]+$/, '') + ', so I won\u2019t guess a number. It lists ' + x.bite.rows.length + ' measured bites, from ' + x.bite.rows.slice().sort(function (a, b) { return a[1] - b[1]; })[0][0] + ' to Megalodon.', links: [{ title: 'Bite-Force Lab', url: x.bite.room }], guide: 'cross' };
      }
      return null;
    }).then(function (res) { return res || football(q, f); });
  }

  /* ---------- playful talk: greetings, jokes, "say 67", questions about Beam ---------- */
  function numberFacts(x, f1, num) {
    var out = [], links = [];
    if (num >= 1 && num <= 118) { var e = x.el[num - 1]; out.push('element ' + num + ' is ' + e[2] + ' (' + e[1] + '), a ' + e[3].replace(/-/g, ' ')); links.push({ title: 'Periodic Table', url: 'periodic-table.html' }); }
    var bite = x.bite.rows.filter(function (r) { return String(Math.round(r[1])).indexOf(String(num)) >= 0; })[0];
    if (bite) { out.push(bite[0].replace(/\s*\(.*\)/, '') + ' bites with ' + n(bite[1]) + ' N' + (/weakest/.test(bite[0]) ? ', the weakest bite of any crocodilian' : '') + ' (Bite-Force Lab)'); links.push({ title: 'Bite-Force Lab', url: x.bite.room }); }
    var y = num < 100 ? (num >= 50 ? 1900 + num : 2000 + num) : num;
    if (f1) { var S = f1.s.filter(function (s) { return s[0] === y; })[0]; if (S && S[2] >= 0) { out.push('the ' + y + ' Formula 1 champion was ' + f1.d[S[2]][0] + (S[4] >= 0 ? ' with ' + f1.c[S[4]][0] : '')); links.push({ title: 'Formula 1 Databank', url: 'f1.html' }); } }
    return { out: out, links: links };
  }
  var JOKES = [
    ['Why can\u2019t you trust an atom? It makes up everything.', 'periodic-table.html', 'Periodic Table'],
    ['What do you call a dinosaur that is asleep? A dino-snore.', 'fossils.html', 'Fossils · Deep-Time Archive'],
    ['How does the Moon cut its hair? Eclipse it.', 'solar-system.html', 'Solar System'],
    ['Why didn\u2019t the skeleton go to the party? It had no body to go with.', 'anatomy.html', 'Anatomy'],
    ['What do you call a dinosaur that knows lots of words? A thesaurus.', 'fossils.html', 'Fossils · Deep-Time Archive'],
    ['I\u2019d tell you a chemistry joke, but all the good ones argon.', 'periodic-table.html#station-bench', 'Element Mixing Bench'],
    ['Why did the racing tyre take a nap? It was tyre-d.', 'f1.html', 'Formula 1 Databank'],
    ['What do you call a crocodile in a vest? An investi-gator.', 'animals.html#bite-lab', 'Bite-Force Lab']
  ];
  var RUDE = /\b(sex|sexy|porn|nude|naked|boobs|penis|vagina|drugs?|cocaine|weed|meth|gun|guns|bomb|kill (him|her|them|someone|people)|murder|how to (hack|steal|make a weapon)|racist|slur)\b/i;
  var HARM = /\b(kill myself|suicide|suicidal|self[- ]?harm|hurt myself|want to die|end my life)\b/i;
  function banter(q, m, x, f1, cur) {
    var t = q.trim(), f = fold(t), lc = t.toLowerCase();
    var R = function (answer, links, sugg) { return { answer: answer, links: links || [], sugg: sugg || ['Where should I start?', 'Tell me a joke', 'Compare a lion and a tiger bite'], guide: 'banter' }; };
    if (HARM.test(t)) return R('I\u2019m really sorry you\u2019re feeling this way. Please talk to someone you trust right now: a parent or carer, a teacher, a friend, or your doctor. If you might be in danger, call your local emergency number or a crisis helpline. You don\u2019t have to deal with this on your own.', [], []);
    if (RUDE.test(t)) return R('That\u2019s not something I can help with here: the Lab is a museum for curious minds of every age. I\u2019m great at dinosaurs, planets, record-breaking bites and Grand Prix results, though. Fancy one of those?');
    /* 6-7, "say 67", "67", "six seven" */
    var sixSeven = /^\s*(say\s+)?(6\s*[-–.,\/ ]?\s*7|67|six\s*[- ]?\s*seven|sixty[- ]?seven)\s*[!?.]*\s*$/i.test(t) || /\b(six seven|6 7|6-7)\b/i.test(t);
    var sayNum = /^\s*say\s+(\d{1,4})\s*[!?.]*\s*$/i.exec(t);
    if (sixSeven || sayNum) {
      var num = sixSeven ? 67 : +sayNum[1], nf = numberFacts(x, f1, num);
      var open = num === 67 ? pick(['6\u20267! \ud83d\ude4c Okay, okay, you got me.', 'Six\u2026 SEVEN! \ud83d\udc50 Hands are doing the thing.', '67! The Lab\u2019s official answer, with jazz hands.']) : num + '! Said it.';
      return R(open + (nf.out.length ? ' And here is ' + (num === 67 ? 'the Lab\u2019s 67' : 'what ' + num + ' means in the Lab') + ': ' + nf.out.join('; ') + '.' : ''), nf.links, ['Tell me a joke', 'Compare a lion and a tiger bite', 'Where should I start?']);
    }
    if (/^\s*say\s+(.{1,40})$/i.test(t) && !/\b(about|where|what)\b/i.test(t)) { var said = t.replace(/^\s*say\s+/i, '').replace(/[<>]/g, ''); return R(said.replace(/[.!?]*$/, '') + '! \ud83d\udce3 There, said it. Now ask me something about the Lab.'); }
    /* jokes */
    if (/\b(tell|give|know|got)\b[^?]{0,20}\bjokes?\b|^\s*jokes?\s*[!?.]*$|\bmake me laugh\b|\bsomething funny\b|\bpun\b/i.test(t)) {
      m.jokes = (m.jokes || 0) + 1; keep(m); var j = JOKES[(m.jokes - 1) % JOKES.length];
      return R(j[0] + ' \ud83d\ude04 Want the real science behind it? It\u2019s in the ' + j[2] + '.', [{ title: j[2], url: j[1] }], ['Another joke', 'Take me there', 'Say 67']);
    }
    if (/^\s*(another( one)?|one more|again)\s*[!?.]*$/i.test(t) && m.turns.length && /joke/i.test(m.turns[m.turns.length - 1].q)) return banter('tell me a joke', m, x, f1, cur);
    /* homework cheating */
    if (/\b(do|write|finish|answer|solve|complete|give me)\b[^?]{0,30}\b(my|this|the)\b[^?]{0,20}\b(homework|assignment|essay|worksheet|coursework|test|exam|quiz) (for me|answers?)?|\b(answers?|cheat(s|ing)?) (to|for|on) (my|the|this) (test|exam|quiz|worksheet|homework)\b|\bdo my homework\b|\bwrite my essay\b/i.test(t)) {
      var near = scoreRooms(data.rooms || [], tokens(t).filter(function (w) { return !/^(homework|assignment|essay|worksheet|test|exam|quiz|answer|answers|write|finish|solve|complete|cheat)$/.test(w); })).slice(0, 3).map(function (z) { return link(z.r); });
      return R('Nice try! \ud83d\ude09 I won\u2019t do the homework for you (your teacher would spot my style a mile off), but I can help you research it: tell me the topic and I\u2019ll take you to the rooms and records that cover it.' + (near.length ? ' These rooms look like a good start:' : ''), near, ['Where should I start?', 'What is in Wing 4?']);
    }
    /* about Beam */
    if (/\b(are you|r u)\b[^?]{0,20}\b(real|an? ai|a robot|human|alive|sentient|conscious|chat ?gpt|a person|a bot)\b|\bwhat are you\b|\bare you ai\b/i.test(t)) {
      var live = !!(window.LAB_ASSISTANT_CONFIG && window.LAB_ASSISTANT_CONFIG.endpoint);
      return R('I\u2019m Beam, the Lab\u2019s guide: a program that lives in this website, not a person. ' + (live ? 'For open-ended chat I can ask the Lab\u2019s AI server, but facts come from the Lab\u2019s own records first.' : 'Right now I run entirely on the Lab\u2019s own records in your browser, with no outside AI and nothing sent anywhere.') + ' I have no feelings, but I do have ' + x.el.length + ' elements, ' + x.fossil.rows.length + ' fossils and a crocodile with a very strong bite.', [{ title: 'How Beam works', url: 'site-directory.html' }]);
    }
    if (/\bwho (made|built|created|programmed) you\b/i.test(t)) return R('I was built as part of Lazer Learning Lab to be its information desk. My answers come from the Lab\u2019s own rooms and records, and I always show you the room to check.');
    if (/\b(do you remember|what did i (just )?(say|ask)|what was my last question)\b/i.test(t)) {
      var prev = m.turns.slice(-5).map(function (x2) { return '\u201c' + x2.q + '\u201d'; });
      return R(prev.length ? 'I remember your last ' + prev.length + ' message' + (prev.length > 1 ? 's' : '') + ' on this visit: ' + prev.join(', ') + (m.subj ? '. We were talking about ' + m.subj.name + '.' : '.') + ' I keep them only in this browser tab, and they vanish when you close it.' : 'This is the start of our chat, so there is nothing to remember yet. I keep up to five messages, only in this browser tab.');
    }
    if (/^\s*(forget (that|everything|it)|clear (the )?(chat|memory)|start over|reset)\s*[!?.]*$/i.test(t)) { forget(); return R('Done: I\u2019ve forgotten this conversation. Fresh start! What would you like to explore?'); }
    if (/^\s*(how are you|how'?s it going|how are u|what'?s up|wassup|sup)\b/i.test(t)) return R(pick(['Running at full brightness, thanks for asking! ', 'All systems glowing! ']) + (cur ? 'You\u2019re in \u201c' + cur.t + '\u201d. Want a tip for this room, or shall we compare something across the wings?' : 'Shall I suggest a room, or would you like to compare something across the wings?'));
    if (/^\s*(what'?s your name|who are you|your name)\s*[?!.]*$/i.test(t)) return R('I\u2019m Beam, the Lab\u2019s guide at the information desk. Ask me where things are, how records compare across wings, or for a quick joke.');
    if (/^\s*(hi|hello|hey|hiya|yo|howdy|hola|good (morning|afternoon|evening)|greetings)( there)?( beam)?\s*[!?.]*$/i.test(t)) return R(pick(['Hi there! \ud83d\udc4b', 'Hello, explorer! \ud83d\udc4b', 'Hey! Great to see you. \ud83d\udc4b']) + (cur ? ' You\u2019re in \u201c' + cur.t + '\u201d. ' : ' ') + 'Ask me anything about the Lab: \u201cwhere are the dinosaurs?\u201d, \u201ccompare a lion and a tiger bite\u201d or \u201cwho won the 1967 F1 title?\u201d');
    if (/^\s*(thanks|thank you|thx|ty|cheers|ta)( so much| beam| a lot)?\s*[!?.]*$/i.test(t)) return R(pick(['You\u2019re welcome! ', 'Any time! ', 'Happy to help! ']) + 'Anything else you\u2019d like to explore?');
    if (/^\s*(bye|goodbye|see ya|see you|good night|gn|cya|later)\s*[!?.]*$/i.test(t)) return R('Bye for now! The Lab is open whenever you come back. \ud83d\udc4b', [], []);
    if (/^\s*(lol|lmao|haha+|hehe+|rofl|\ud83d\ude02|\ud83e\udd23)\s*[!?.]*$/i.test(t)) return R('Glad that landed! \ud83d\ude04 Want another joke, or a real record to go with it?', [], ['Another joke', 'Say 67']);
    if (/^\s*(ok|okay|cool|nice|wow|awesome|great|neat|sweet|k|\ud83d\udc4d)\s*[!?.]*$/i.test(t)) return R(pick(['Glad you think so! ', 'Right? ']) + (m.subj ? 'Want to hear more about ' + m.subj.name + '?' : 'Where shall we go next?'), [], m.subj ? ['Tell me more', 'Take me there'] : null);
    if (/\b(you'?re|you are|ur)\b[^?]{0,12}\b(stupid|dumb|useless|bad|annoying|boring|trash|the worst)\b|\byou suck\b/i.test(t)) return R('Ouch! \ud83d\ude05 I\u2019ll take that as feedback. I work best with questions about the Lab\u2019s rooms and records, like \u201cwho won the 1988 Monaco Grand Prix?\u201d or \u201cwhat happens if I mix sodium and water?\u201d');
    if (/\b(you'?re|you are|ur)\b[^?]{0,12}\b(awesome|great|cool|smart|the best|amazing|funny)\b|\bi (love|like) you\b/i.test(t)) return R('Aw, thank you! \ud83d\ude0a That makes my lamp glow a little brighter. What shall we explore next?');
    if (/\b(i'?m|i am) (so )?bored\b|\bentertain me\b|\bsomething fun\b/i.test(t)) { var fun = pick([['Dig for fossils', 'fossils.html'], ['Mix elements at the bench', 'periodic-table.html#station-bench'], ['Race in the Simulation Arena', 'sports-sim.html'], ['Walk through the 3D Zoo', 'animals.html']]); return R('Bored? Not on my watch! Try this: ' + fun[0] + '.', [{ title: fun[0], url: fun[1] }], ['Tell me a joke', 'Say 67']); }
    if (/\b(what do you think|your (opinion|favourite|favorite)|do you like)\b/i.test(t)) return R('I don\u2019t have opinions or favourites, but I do have numbers. Ask me to compare two things, like two F1 drivers or two dinosaurs, and I\u2019ll lay the records side by side.');
    return null;
  }

  /* ---------- the entry point, called before any other engine ---------- */
  var PRON = /\b(it|its|it's|he|him|his|she|her|hers|they|them|their|that one|this one|there)\b/i;
  function converse(q) {
    var m = mem(), s = m.subj, t = String(q || '').trim();
    return Promise.all([data(), X(), /\d|six|sixty|born|died|f1|formula|grand prix/i.test(t) ? XF() : null]).then(function (z) {
      var rooms = z[0], x = z[1], cur = rooms.filter(function (r) { return r.f === here; })[0];
      var f1 = z[2] || window.LLL_BEAM_X_F1 || null;
      if (x) { var b = banter(t, m, x, f1, cur); if (b) return { res: b, q: t }; }
      /* take me there */
      if (/^\s*(ok(ay)?,? )?(take me there|take me|go there|let'?s go( there)?|bring me there|open (it|that|that room|the room)|show me (it|that|there)|how do i get there|go|yes,? (take me|go))\s*(please|now)?\s*[.!?]*\s*$/i.test(t)) {
        if (!s || !s.room) return { res: { answer: 'Happy to! Where to, though? Ask me about a room or a record first, then say \u201ctake me there\u201d.', links: [], sugg: ['Where should I start?'], guide: 'banter' }, q: t };
        return { res: { answer: 'On our way to ' + (ROOMNAME[s.room] ? 'the ' + ROOMNAME[s.room] : '\u201c' + s.name + '\u201d') + '\u2026 \ud83d\ude80', links: [{ title: s.name, url: s.room }], go: s.room, subj: s, guide: 'go' }, q: t };
      }
      /* tell me more */
      if (/^\s*(tell me more|more|more please|more info|go on|keep going|and\??|what else|anything else|continue|tell me more about (it|that|him|her|them)|more about (it|that|him|her|them))\s*[.!?]*\s*$/i.test(t)) {
        if (!s) return { res: { answer: 'More about what? Ask me about something first (a dinosaur, an element, a driver) and I\u2019ll keep going.', links: [], guide: 'banter' }, q: t };
        if (s.kind === 'record') { var said = m.turns.length ? m.turns[m.turns.length - 1].a : ''; return { res: { answer: (said && s.text && said.indexOf(s.text.slice(0, 60)) >= 0 ? 'That is what the Lab holds on ' + s.name + '. Its room has the full card and sources.' : s.text || s.name), links: [linkFor(s)], subj: s, guide: 'rag' }, q: t }; }
        if (s.kind === 'room') { var rr = rooms.filter(function (r) { return r.f === s.room.split('#')[0]; })[0]; return { res: { answer: rr ? '\u201c' + rr.t + '\u201d' + (rr.w ? ' is in Wing ' + rr.w + ', ' + WINGS[rr.w] : '') + '. ' + (rr.d || '') + (rr.master ? ' Its Room Curator is ' + rr.master + '.' : '') + ' Say \u201ctake me there\u201d to open it.' : 'That\u2019s everything I have on \u201c' + s.name + '\u201d. Say \u201ctake me there\u201d to open it.', links: [{ title: s.name, url: s.room }], subj: s, guide: 'cross' }, q: t }; }
        return (s.kind === 'driver' || s.kind === 'team' ? XF() : Promise.resolve(f1)).then(function (F) {
          var p = profile(x, F, s), at = (m.facet || 0) + 2;
          m.facet = at; keep(m);
          var bit = p.slice(at, at + 2);
          return { res: { answer: bit.length ? bit.join(' ') + (s.kind === 'condition' ? MED : '') : 'That\u2019s everything the Lab lists for ' + s.name + '. Open its room for the full entry and sources.', links: [linkFor(s)], subj: s, guide: 'cross', sugg: bit.length ? ['Tell me more', 'Take me there'] : ['Take me there'] }, q: t, keepFacet: true };
        });
      }
      /* "and the tiger?" / "what about Senna?": same question, new subject */
      var race, about = /^\s*(and|what about|how about)\s+(the\s+|a\s+|an\s+)?(.+?)\s*\??\s*$/i.exec(t), rq = null;
      if (about && m.turns.length) { var last = m.turns[m.turns.length - 1].q; rq = s && last.toLowerCase().indexOf(s.name.toLowerCase()) >= 0 ? last.replace(new RegExp(s.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), about[3]) : (about[3] + ' ' + (m.attr || '')).trim(); if (/\b(compare|vs|versus)\b/i.test(last) && s) rq = 'compare ' + s.name + ' and ' + about[3]; }
      /* "who came third?" after a Grand Prix answer: the same race */
      else if (m.turns.length && !/\b(19[5-9]\d|20[0-2]\d)\b/.test(t) && /\b(who (came|finished|was|got)|who won|pole|podium|full (order|result|results)|finishing order|last place|(first|second|third|fourth|fifth|\d+(st|nd|rd|th)) place)\b/i.test(t) && (race = /\b((?:19[5-9]|20[0-2])\d)\s+([A-Za-z\u00C0-\u024F' .-]+?\s+(?:Grand Prix|GP))\b/i.exec(m.turns[m.turns.length - 1].q))) rq = t.replace(/\s*\?+\s*$/, '') + ' in the ' + race[1] + ' ' + race[2];
      /* "compare it with a lion" */
      else if (s && /\b(compare|vs|versus|against|than)\b/i.test(t) && PRON.test(t)) rq = t.replace(PRON, s.name);
      /* "what's its bite force?", "when was he born?" */
      else if (s && PRON.test(t) && s.kind !== 'room') rq = t.replace(/\b(its|it's)\b/i, s.name + '\u2019s').replace(/\b(his|her|their)\b/i, s.name + '\u2019s').replace(/\b(it|he|him|she|they|them|that one|this one)\b/i, s.name);
      return cross(rq || t, m).then(function (res) { return res ? { res: res, q: rq || t } : rq ? { q: rq } : null; });
    }).catch(function () { return null; });
  }
  /* open-ended chat a connected AI server answers better than the local engine */
  function openEnded(q) {
    var t = String(q || '').trim();
    if (offTopic(t) && !/\b(joke|real|human|alive)\b/i.test(t)) return false;
    return /^(why|how come|explain|describe|imagine|what if|what would happen|can you explain|tell me (about|why|how)|i wonder|do you think|is it true)\b/i.test(t) || (t.split(/\s+/).length >= 12 && /\?$/.test(t));
  }
  function context() { var m = mem(); return { room: here, subject: m.subj ? { name: m.subj.name, kind: m.subj.kind, room: m.subj.room } : null, turns: m.turns.map(function (x2) { return { q: x2.q, a: x2.a }; }) }; }

  window.LLL_BEAM_GUIDE = { answer: answer, records: records, weak: weak, offTopic: offTopic, converse: converse, remember: remember, forget: forget, openEnded: openEnded, context: context, memory: mem };
})();
