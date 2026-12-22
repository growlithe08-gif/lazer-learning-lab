/* Beam curator engine (T8cd). A local conversational layer that sits in front of Beam's page index:
   - multi-turn memory (the last topic and entities, kept for the visit in sessionStorage), so follow-ups such as "and Senna?" or "where is it?" work;
   - natural-language intents: compare two people, "where is <body part>", "which countries have <Michelin stars>", "who is <athlete>", "what is <airport>";
   - cross-wing synthesis with clickable links and suggested follow-ups;
   - an optional live model: when window.LAB_ASSISTANT_CONFIG.endpoint is set, lab-assistant.js posts the question, history AND this engine's retrieved facts (context) to it.
   Everything here answers from the Lab's own data files, loaded only when a question needs them. It never invents a figure; missing facts read not in the Lab’s indexes. */
(function () {
  'use strict';
  var KEY = 'lll-beam-memory-v1';
  var mem = { topic: '', people: [], part: '', intent: '', ent: null };
  try { var s = sessionStorage.getItem(KEY); if (s) mem = Object.assign(mem, JSON.parse(s)); } catch (e) {}
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  var fold = function (t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
  var loaded = {};
  function need(src, test) { if (test && test()) return Promise.resolve(); if (loaded[src]) return loaded[src]; loaded[src] = new Promise(function (res) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = res; document.head.appendChild(s); }); return loaded[src]; }
  var SPORT = { f1: ['Formula 1', 'f1.html'], moto: ['MotoGP', 'motogp.html'], wrc: ['World Rally', 'world-rally.html'], tdf: ['Tour de France', 'tour-de-france.html'], chess: ['Chess', 'chess.html'], oly: ['Olympics', 'olympics.html'], nba: ['NBA', 'nba.html'], mlb: ['MLB', 'mlb.html'], nfl: ['NFL', 'nfl.html'], nhl: ['NHL', 'nhl.html'], pl: ['Premier League', 'premier-league.html'], laliga: ['La Liga', 'la-liga.html'], bundesliga: ['Bundesliga', 'bundesliga.html'], seriea: ['Serie A', 'serie-a.html'], ligue1: ['Ligue 1', 'ligue-1.html'], cricket: ['Cricket', 'cricket.html'], boxing: ['Boxing', 'boxing-championship.html'], tennis: ['Tennis', 'tennis.html'] };

  /* ---------- athletes ---------- */
  var ATH = null;
  function athletes() {
    return need('athlete-directory-data.js', function () { return window.LLL_ATHLETE_DIRECTORY; }).then(function () {
      if (!ATH) { ATH = (window.LLL_ATHLETE_DIRECTORY || []).map(function (a) { return { a: a, f: fold(a.name), last: fold(a.name).split(' ').pop() }; }); }
      return ATH;
    });
  }
  function findPeople(q, list) {
    var f = ' ' + fold(q) + ' ', out = [], seen = {};
    list.forEach(function (p) { if (p.f.length > 4 && f.indexOf(' ' + p.f + ' ') >= 0 && !seen[p.f]) { seen[p.f] = 1; out.push({ p: p, at: f.indexOf(' ' + p.f + ' ') }); } });
    if (!out.length) { /* surname only, when it is unambiguous among famous names in the question */
      var cnt = {}; list.forEach(function (p) { cnt[p.last] = (cnt[p.last] || 0) + 1; });
      var wins = function (p) { var m = /(\d+) wins/.exec(p.a.stat || ''); return m ? +m[1] : 0; }, bestBy = {};
      list.forEach(function (p) { if (p.last.length > 4 && f.indexOf(' ' + p.last + ' ') >= 0 && (!bestBy[p.last] || wins(p) > wins(bestBy[p.last]))) bestBy[p.last] = p; });   /* a bare surname means the most successful person with it */
      Object.keys(bestBy).forEach(function (k) { var p = bestBy[k]; if (!seen[p.f]) { seen[p.f] = 1; out.push({ p: p, at: f.indexOf(' ' + k + ' ') }); } });
    }
    return out.sort(function (x, y) { return x.at - y.at; }).map(function (x) { return x.p; });
  }
  function personLine(p) { var a = p.a, sp = SPORT[a.sport] || [a.sport, 'sports.html']; return a.name + ' (' + sp[0] + '): ' + [a.detail, a.stat].filter(Boolean).join('; ') + '.'; }
  function personLinks(p) { var sp = SPORT[p.a.sport] || ['', 'wing-experiences.html?wing=6']; return { url: sp[1], title: sp[0] + ' room: ' + p.a.name }; }
  function compare(ps) {
    var a = ps[0], b = ps[1], lines = [personLine(a), personLine(b)];
    var sameSport = a.a.sport === b.a.sport;
    var bits = (sameSport ? 'Both appear in the Lab’s ' + (SPORT[a.a.sport] || [a.a.sport])[0] + ' data. ' : 'They appear in different Lab rooms. ') + lines.join(' ') + ' These are the career figures the Lab has indexed; ranking weeks, personal bests and anything not shown there are not in the Lab’s indexes. Open each room for the full profile card.';
    return { answer: bits, links: [personLinks(a), personLinks(b), { url: 'wing-experiences.html?wing=6', title: 'Wing 06 · Sports & Champions' }], sugg: ['Tell me about ' + a.a.name, 'Tell me about ' + b.a.name, 'Which wing is ' + (SPORT[a.a.sport] || ['sports'])[0] + ' in?'], people: [a.a.name, b.a.name], topic: 'compare ' + a.a.name + ' and ' + b.a.name };
  }

  /* ---------- anatomy ---------- */
  function parts() {
    return need('anatomy-data.js', function () { return typeof BONES !== 'undefined'; }).then(function () {
      var out = []; try { [typeof BONES !== 'undefined' ? BONES : [], typeof ORGANS !== 'undefined' ? ORGANS : [], typeof MUSCLES !== 'undefined' ? MUSCLES : [], typeof SKIN_PARTS !== 'undefined' ? SKIN_PARTS : []].forEach(function (l, i) { l.forEach(function (p) { out.push({ p: p, mode: ['skeletal', 'digestive', 'muscular', 'integumentary'][i], f: fold(p.name) }); }); }); } catch (e) {}
      return out;
    });
  }
  function findPart(q, list) {
    var f = fold(q).replace(/\b(right|left)\b/g, ' ').replace(/\s+/g, ' ');
    var words = f.split(' ').filter(function (w) { return w.length > 3; }), best = null, bs = 0;
    list.forEach(function (x) { var n = x.f.replace(/\b(right|left)\b/g, ' ').replace(/\s+/g, ' ').trim(); var sc = 0; if (n && (' ' + f + ' ').indexOf(' ' + n + ' ') >= 0) sc = 10 + n.length; else words.forEach(function (w) { if (n.split(' ').indexOf(w) >= 0) sc += w.length >= 5 ? 4 : 2; }); if (sc > bs && !/^(right|left)$/.test(n)) { bs = sc; best = x; } });
    return bs >= 4 ? best : null;
  }
  function partAnswer(x) {
    var p = x.p, loc = [p.region, p.group].filter(Boolean).join(' · '); p = Object.assign({}, p, { name: p.name.replace(/^(Right|Left) /i, '').replace(/^./, function (c) { return c.toUpperCase(); }) });
    return { answer: p.name + ' is in the Lab’s anatomy room' + (loc ? ' (' + loc + ')' : '') + '. ' + p.text + ' Open the 3D body and click it to see it highlighted; the Skeletal, Muscular, Nervous, Circulatory, Respiratory and organ views each have their own button.', links: [{ url: 'anatomy.html#' + x.mode, title: 'Anatomy · 3D body: ' + p.name }, { url: 'anatomy.html', title: 'All anatomy systems' }], sugg: ['Where is the femur?', 'Where is the heart?', 'Show me the muscles'], part: p.name, topic: 'anatomy ' + p.name };
  }

  /* ---------- Michelin ---------- */
  function michelinCountries(stars) {
    var files = ['michelin-worldwide-data.js'].concat(stars < 3 ? [stars === 2 ? 'michelin-worldwide-two-star-data.js' : 'michelin-worldwide-one-star-data.js'] : []).concat(['michelin-singapore-2026-data.js', 'michelin-dubai-2026-data.js', 'michelin-hk-macau-2026-data.js', 'michelin-malaysia-2026-data.js']);
    return Promise.all(files.map(function (f) { return need(f); })).then(function () {
      var by = {}, add = function (c, n) { if (!c) return; c = c === 'Hong Kong SAR' ? 'Hong Kong' : c; (by[c] = by[c] || {})[fold(n)] = n; };
      var ww = stars === 3 ? window.MICHELIN_WORLDWIDE : stars === 2 ? window.MICHELIN_TWO_STAR : window.MICHELIN_ONE_STAR;
      ((ww && ww.restaurants) || []).forEach(function (r) { if (r.stars === stars) add(r.country, r.name); });
      var sg = window.LLL_MICHELIN_SG_2026, dx = window.LLL_MICHELIN_DUBAI_2026, hk = window.LLL_MICHELIN_HK_MO_2026, my = window.LLL_MICHELIN_MALAYSIA_2026;
      var sv = function (d) { return /Three/i.test(d) ? 3 : /Two/i.test(d) ? 2 : /One/i.test(d) ? 1 : 0; };
      ((sg && sg.restaurants) || []).forEach(function (r) { if (sv(r.distinction) === stars) add('Singapore', r.name); });
      ((dx && dx.restaurants) || []).forEach(function (r) { if (r.stars === stars) add('United Arab Emirates', r.name); });
      ((hk && hk.restaurants) || []).forEach(function (r) { if (r.stars === stars) add(r.region === 'Macau' ? 'Macau' : 'Hong Kong', r.name); });
      ((my && my.restaurants) || []).forEach(function (r) { if (r.stars === stars) add('Malaysia', r.name); });
      return Object.keys(by).map(function (c) { return [c, Object.keys(by[c]).length]; }).sort(function (a, b) { return b[1] - a[1] || a[0].localeCompare(b[0]); });
    });
  }


  /* ---------- aircraft, airlines, military vehicles and national forces (T8ce) ---------- */
  var ENT = null;
  function entities() {
    return Promise.all([need('aviation-data.js', function () { return window.LLL_AVIATION; }), need('military-data.js', function () { return window.LLL_MILITARY; })]).then(function () {
      if (ENT) return ENT; ENT = [];
      var A = window.LLL_AVIATION || { aircraft: [], airlines: [] }, M = window.LLL_MILITARY || { vehicles: [], nations: [] };
      var add = function (kind, page, list) { list.forEach(function (x) {
        var names = [fold(x.name), fold(x.id.replace(/-/g, ' '))]; var short = fold(x.name).replace(/^(airbus|boeing|lockheed martin|lockheed|general dynamics|mcdonnell douglas|northrop grumman|embraer|comac|atr|bombardier|sukhoi|tupolev|rockwell|fairchild republic|de havilland canada|de havilland|baykar|hyundai rotem|norinco|kurganmashzavod|uralvagonzavod|knds|nexter|bae systems hagglunds|bae systems|rheinmetall knds|boeing|aerospatiale bac)\s+/, '');
        if (short.length > 3) names.push(short); var m = /\b([a-z]?\d{2,3}[a-z]?)\b/.exec(fold(x.name)); if (m && m[1].length >= 3) names.push(m[1]);
        ENT.push({ kind: kind, page: page, x: x, names: names.filter(function (n, i, a) { return n.length > 2 && a.indexOf(n) === i; }) }); }); };
      add('aircraft', 'aircraft-airlines.html#aircraft-', A.aircraft); add('airline', 'aircraft-airlines.html#airlines-', A.airlines); add('vehicle', 'military-vehicles.html#vehicles-', M.vehicles); add('nation', 'military-vehicles.html#nations-', M.nations);
      return ENT;
    });
  }
  function findEnt(q, list, kinds) {
    var f = ' ' + fold(q) + ' ', out = [], seen = {};
    list.forEach(function (e) { if (kinds && kinds.indexOf(e.kind) < 0) return; var at = -1; e.names.forEach(function (n) { var i = f.indexOf(' ' + n + ' '); if (i >= 0 && (at < 0 || i < at)) at = i; }); if (at >= 0 && !seen[e.kind + e.x.id]) { seen[e.kind + e.x.id] = 1; out.push({ e: e, at: at }); } });
    return out.sort(function (a, b) { return a.at - b.at; }).map(function (o) { return o.e; });
  }
  var NUM = function (v) { return typeof v === 'number' ? v.toLocaleString('en-GB') : v; };
  function entLine(e) {
    var x = e.x, g = function (l, v, u) { return v === null || v === undefined || v === '' ? null : l + ' ' + NUM(v) + (u || ''); };
    var parts = e.kind === 'aircraft' ? [x.mfr, x.status, g('cruise', x.cruise, ' km/h'), g('range', x.range, ' km'), g('typically', x.cap, ' seats'), x.price && 'price ' + x.price, x.operators && 'operators: ' + x.operators]
      : e.kind === 'airline' ? [x.country, 'hub ' + x.hub, x.iata + '/' + x.icao, g('fleet about', x.fleet), x.alliance !== 'None' ? x.alliance : 'no alliance', 'founded ' + x.founded]
      : e.kind === 'vehicle' ? [x.origin, x.cat, x.status, g('crew', x.crew), g('top speed', x.speed, ' km/h'), g('range', x.range, ' km'), g('mass', x.mass, ' t'), x.cost && 'cost ' + x.cost]
      : [g('active', x.active), g('reserve', x.reserve), g('budget US$', x.budget, ' bn (SIPRI 2023)'), g('aircraft', x.aircraft), g('tanks', x.tanks), g('ships', x.navy), 'nuclear: ' + x.nuclear];
    return x.name + ': ' + parts.filter(Boolean).join('; ') + '. Anything not listed is not in the Lab’s indexes.';
  }
  function entCompare(a, b) {
    var keys = a.kind === 'aircraft' ? [['cruise', 'cruise speed', ' km/h', 1], ['range', 'range', ' km', 1], ['cap', 'seats', '', 1], ['first', 'first flight', '', -1]] : a.kind === 'airline' ? [['fleet', 'fleet', '', 1], ['founded', 'founded', '', -1]] : a.kind === 'vehicle' ? [['speed', 'top speed', ' km/h', 1], ['range', 'range', ' km', 1], ['mass', 'mass', ' t', 1], ['crew', 'crew', '', 1]] : [['active', 'active manpower', '', 1], ['reserve', 'reserve manpower', '', 1], ['budget', 'budget (US$ bn)', '', 1], ['aircraft', 'aircraft', '', 1], ['tanks', 'tanks', '', 1]];
    var lines = keys.map(function (k) { var x = a.x[k[0]], y = b.x[k[0]]; if (typeof x !== 'number' || typeof y !== 'number') return k[1] + ': not sourced for both'; var w = x === y ? 'tied' : ((x > y) === (k[3] > 0) ? a.x.name : b.x.name) + (k[3] > 0 ? ' higher' : ' earlier'); return k[1] + ': ' + NUM(x) + k[2] + ' vs ' + NUM(y) + k[2] + ' (' + w + ')'; });
    return a.x.name + ' vs ' + b.x.name + ' — ' + lines.join('; ') + '.';
  }
  function entIntent(q) {
    var raw = fold(q), has = function (re) { return re.test(raw); };
    var topical = has(/\b(aircraft|airplane|plane|jet|airliner|airline|airlines|fleet|tank|tanks|military|army|navy|fighter|bomber|helicopter|drone|warship|submarine|defen[cs]e|budget|manpower|troops|armed forces|operat|range|seats)\b/);
    var hasAny = has(/\b(a3\d\d|7\d7|concorde|boeing|airbus|embraer|comac|abrams|leopard|f 35|f 22|typhoon|rafale|b 2|b 52|iata|icao)\b/);
    if (!topical && !hasAny) return null;
    return entities().then(function (list) {
      var kinds = has(/\b(military|army|defen[cs]e|budget|manpower|troops|armed forces|forces)\b/) ? ['nation', 'vehicle'] : null;
      var es = findEnt(q, list, kinds); if (!es.length && mem.ent && has(/\b(it|its|that|this|them|those)\b|^(and|what about|how about)/)) es = findEnt(mem.ent.join(' and '), list, null);
      if (!es.length) return null;
      var same = es.filter(function (e) { return e.kind === es[0].kind; });
      var ids = function (a) { return a.map(function (e) { return e.x.name; }); };
      if (same.length >= 2 && has(/\b(compare|versus|vs|difference|better|bigger|faster|larger)\b|\band\b/)) {
        var a = same[0], b = same[1]; return { answer: entCompare(a, b), links: [{ url: a.page.replace(/#.*/, '') + '#' + a.page.split('#')[1] + a.x.id, title: a.x.name }, { url: b.page + b.x.id, title: b.x.name }], sugg: ['Tell me about ' + a.x.name, 'Compare ' + a.x.name + ' with another'], ent: ids([a, b]), topic: 'compare ' + a.kind };
      }
      if (es.length === 1 && has(/\b(compare|versus|vs)\b/) && !mem.ent) return { answer: 'What should I compare ' + es[0].x.name + ' with? Name a second one and I will set them side by side.', links: [{ url: es[0].page + es[0].x.id, title: es[0].x.name }], ent: ids([es[0]]), topic: 'compare ' + es[0].kind };
      if (es.length === 1 && mem.ent && has(/^(and|what about|how about)/) && mem.ent.length) { var prev = findEnt(mem.ent[0], list, [es[0].kind]); if (prev.length && prev[0].x.id !== es[0].x.id) return { answer: entCompare(prev[0], es[0]), links: [{ url: prev[0].page + prev[0].x.id, title: prev[0].x.name }, { url: es[0].page + es[0].x.id, title: es[0].x.name }], ent: ids([prev[0], es[0]]), topic: 'compare ' + es[0].kind }; }
      var e = es[0]; return { answer: entLine(e), links: [{ url: e.page + e.x.id, title: e.x.name + ' dossier' }], sugg: ['Compare ' + e.x.name + ' with another'], ent: ids([e]), topic: 'about ' + e.kind };
    });
  }
  /* ---------- the intents ---------- */
  function intents(q) {
    var raw = fold(q), has = function (re) { return re.test(raw); };
    var follow = has(/^(and|what about|how about|also|then)\b/) || has(/\b(him|her|them|it|that one|those|there)\b/) && raw.split(' ').length < 9;
    var ei = entIntent(q); if (ei) return ei.then(function (r) { return r || intents2(q, raw, has, follow); });
    return intents2(q, raw, has, follow);
  }
  function intents2(q, raw, has, follow) {
    /* 1. Michelin star countries */
    var ms = raw.match(/\b(1|one|2|two|3|three)\s*star/); if (ms && has(/\b(countr|where|which|how many|list)/) && has(/michelin|star|restaurant/)) {
      var n = /^(1|one)/.test(ms[1]) ? 1 : /^(2|two)/.test(ms[1]) ? 2 : 3;
      return michelinCountries(n).then(function (rows) {
        if (!rows.length) return null;
        var top = rows.slice(0, 12).map(function (r) { return r[0] + ' (' + r[1] + ')'; }).join(', ');
        return { answer: 'In the Lab’s sourced Michelin lists, ' + rows.length + ' places have ' + n + '-star restaurants. The most: ' + top + (rows.length > 12 ? ', and ' + (rows.length - 12) + ' more' : '') + '. Counts cover the lists the Lab holds (the worldwide ' + (n === 3 ? 'three-star' : 'starred') + ' pages plus the 2026 Singapore, Malaysia, Dubai and Hong Kong & Macau guides), not every national guide; anything missing is not in the Lab’s indexes.', links: [{ url: 'michelin.html', title: 'Michelin room · Restaurant Walk' }, { url: 'michelin.html#edition-singapore-2026', title: 'Michelin Singapore 2026' }, { url: 'michelin.html#edition-dubai-2026', title: 'Michelin Dubai 2026' }], sugg: ['Which countries have 2 star restaurants?', 'Where can I walk the restaurant hall?', 'Show Michelin Dubai'], topic: 'michelin ' + n + ' star' };
      });
    }
    /* 2. compare two people (or a follow-up that adds one to the last person) */
    if (has(/\b(compare|versus|vs|difference between|who is better|better than)\b/) || (follow && mem.people.length && has(/^(and|what about|how about)/))) {
      return athletes().then(function (list) {
        var ps = findPeople(q, list);
        if (ps.length === 1 && mem.people.length) { var prev = findPeople(mem.people[0], list); if (prev.length && prev[0] !== ps[0]) ps = [prev[0], ps[0]]; }   /* "what about Schumacher?" compares him with the person we were discussing */
        else if (ps.length < 2 && mem.people.length) { var prev2 = findPeople(mem.people.join(' and '), list); prev2.forEach(function (p) { if (ps.indexOf(p) < 0) ps.push(p); }); }
        if (ps.length >= 2) return compare(ps.slice(0, 2));
        if (ps.length === 1) return { answer: 'Who should I compare ' + ps[0].a.name + ' with? Name a second driver, rider, player or champion and I will set them side by side.', links: [personLinks(ps[0])], sugg: [], people: [ps[0].a.name], topic: 'compare' };
        return null;
      });
    }
    /* 3. where is <body part> */
    if (has(/\b(where is|where s|where are|locate|find|show me|what is|what does)\b/) && !has(/\b(restaurant|wing|room|airport|countr)/)) {
      return parts().then(function (list) { var x = findPart(q, list); return x ? partAnswer(x) : null; });
    }
    /* 4. who is / tell me about <person> */
    if (has(/\b(who is|who was|tell me about|about|stats|how many)\b/) || follow) {
      return athletes().then(function (list) {
        var ps = findPeople(q, list);
        if (!ps.length && follow && mem.people.length) ps = findPeople(mem.people[0], list);
        if (!ps.length) return null;
        return { answer: personLine(ps[0]) + ' Open the room to see the full profile card, career table and photo slot; details not shown here are not in the Lab’s indexes.', links: [personLinks(ps[0])], sugg: ['Compare ' + ps[0].a.name + ' with another champion', 'Which wing is ' + (SPORT[ps[0].a.sport] || ['sports'])[0] + ' in?'], people: [ps[0].a.name], topic: 'person ' + ps[0].a.name };
      });
    }
    return null;
  }
  function answer(q, history) {
    return Promise.resolve().then(function () { return intents(q); }).then(function (r) {
      if (!r) return null;
      if (r.people) mem.people = r.people; if (r.part) mem.part = r.part; if (r.ent) mem.ent = r.ent; if (r.topic) mem.topic = r.topic; mem.intent = r.topic || ''; save();
      r.context = r.answer; return r;
    }).catch(function () { return null; });
  }
  window.LLL_BEAM_CURATOR = { answer: answer, memory: function () { return mem; }, reset: function () { mem = { topic: '', people: [], part: '', intent: '' }; save(); } };
})();
