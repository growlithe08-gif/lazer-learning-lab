/* Lab Facts: study cards and exam questions drawn from the tables already published in the Lab's rooms. Nothing is written here as a fact.
   A deck names a room, its data file and one table. ask = [column, question, reverse question]; top = [number column, question, direction].
   {n} is the row's name and {v} its value. Wrong options are always real values from other rows of the same table.
   LLL_FACTS.decks, .load(deck) -> rows, .questions(deck, count) -> [{ q, o:[right, ...3 wrong], note, page, room, wing, read }]. */
(function () {
  'use strict';
  var D = [];
  function T(page, table, name, ask, top, o) { D.push(Object.assign({ kind: 'table', id: page + ':' + table, page: page + '.html', file: page + '-data.js', table: table, name: name, ask: ask || [], top: top || [] }, o)); }
  function L(page, table, ask, o) { D.push(Object.assign({ kind: 'ledger', id: 'ledger:' + table, page: page + '.html', file: 'sports-champions-ledger-data.js', table: table, name: 0, ask: ask, top: [] }, o)); }
  function W(page, prize, cat, q, label, o) { D.push(Object.assign({ kind: 'award', id: 'award:' + prize + ':' + cat, page: page + '.html', file: 'winners-' + prize + '.js', prize: prize, table: cat, name: 0, ask: [[1, q]], top: [], label: label }, o)); }

  /* Wing 01 */
  T('cosmos-meteor-showers', 'tr-meteor', 'name', [['parent', 'Which parent body is behind this meteor shower: {n}?']], [['speed', 'Which of these meteor showers has the fastest meteors?', 1]], { skip: { parent: /unknown|undisc|\?/i } });
  T('cosmos-impact-craters', 'tr-craters', 'name', [['country', 'In which country is the {n} impact crater?']], [['dn', 'Which of these impact craters is the widest?', 1]]);
  T('cosmos-space-telescopes', 'tr-scopes', 'name', [['agency', 'Which agency ran the {n} space telescope?']], [['lk', 'Which of these space telescopes was launched first?', -1]]);
  T('cosmos-brightest-stars', 'tr-bright-stars', 'name', [['bayer', 'What is the Bayer designation of {n}?', 'Which star has the Bayer designation {v}?']], [['mk', 'Which of these stars looks brightest from Earth?', -1], ['lk', 'Which of these stars is the farthest from Earth?', 1]], { max: 40 });
  T('cosmos-first-orbital-launches', 'tr-first-orbit', 'who', [['sat', 'What was the satellite on the first orbital launch by {n}?', 'Whose first orbital launch carried {v}?'], ['rocket', 'Which rocket made the first orbital launch by {n}?']], [['dk', 'Which of these reached orbit with its own launcher first?', -1]]);
  /* Wing 02 */
  T('phys-hardness', 'tr-mohs', 'name', [['mohs', 'What is the Mohs hardness of {n}?', 'Which reference mineral has a Mohs hardness of {v}?'], ['formula', 'What is the chemical formula of {n}?', 'Which mineral has the formula {v}?']], [['mohs', 'Which of these minerals is the hardest on the Mohs scale?', 1]]);
  T('phys-si-units', 'tr-si-base', 'name', [['q', 'What does the SI base unit {n} measure?', 'Which SI base unit measures {v}?']]);
  T('phys-si-units', 'tr-si-der', 'name', [['base', 'What is the {n} in SI base units?', 'Which SI unit equals {v}?'], ['sym', 'What is the symbol for the {n}?']]);
  T('phys-si-units', 'tr-si-pre', 'name', [['pow', 'Which power of ten does the prefix {n} stand for?', 'Which SI prefix stands for {v}?']]);
  T('phys-crust-elements', 'tr-crust', 'name', [['sym', 'What is the chemical symbol for {n}?', 'Which element has the symbol {v}?'], ['z', 'What is the atomic number of {n}?', 'Which element has atomic number {v}?']], [['ppmk', 'Which of these elements is the most abundant in Earth’s crust?', 1]], { max: 60 });
  T('phys-lasers', 'tr-laser', 'name', [['fam', 'Which family of lasers does the {n} belong to?']], [], { only: /laser$/i, skip: { fam: /^other$/i } });
  T('phys-refractive-indices', 'tr-refractive', 'name', [], [['nk', 'Which of these materials bends light the most (the highest refractive index)?', 1]]);
  T('phys-thermal-conductivity', 'tr-thermal', 'name', [], [['kk', 'Which of these materials conducts heat best?', 1]]);
  T('phys-particles', 'tr-quarks', 'name', [['charge', 'What is the electric charge of the {n} quark, in units of e?']], [['ms', 'Which of these quarks has the greatest mass?', 1]]);
  /* Wing 03 */
  T('wild-largest-birds', 'tr-birds-living', 'name', [['sci', 'What is the scientific name of the {n}?', 'Which bird is {v}?']], [['ak', 'Which of these living birds has the highest average mass?', 1]]);
  T('wild-heaviest-land-mammals', 'tr-mammals', 'name', [['sci', 'What is the scientific name of the {n}?', 'Which mammal is {v}?'], ['family', 'Which family does the {n} belong to?']]);
  T('wild-largest-fish', 'tr-fish', 'name', [['sci', 'What is the scientific name of the {n}?', 'Which fish is {v}?']], [['mk', 'Which of these fish has the greatest known mass?', 1]]);
  T('wild-fastest-animals', 'tr-fast-mammals', 'name', [], [['sk', 'Which of these mammals has the highest maximum speed?', 1]], { max: 30 });
  /* Wing 04 */
  T('tech-programming-languages', 'tr-langs', 'name', [], [['yk', 'Which of these programming languages appeared first?', -1]], { linked: true });
  T('tech-game-consoles', 'tr-consoles', 'name', [['co', 'Which company made the {n}?']], [['uk', 'Which of these consoles has sold the most?', 1], ['yk', 'Which of these consoles was released first?', -1]], { max: 40 });
  T('tech-video-games', 'tr-games', 'name', [['dev', 'Which studio developed {n}?']], [['sales', 'Which of these games has sold the most copies?', 1]]);
  T('tech-transistors', 'tr-cpu', 'name', [['by', 'Who designed the {n} processor?']], [['tk', 'Which of these processors has the most transistors?', 1]], { linked: true });
  /* Wing 05 */
  T('world-capitals', 'tr-capitals', 'country', [['capital', 'What is the capital of {n}?', '{v} is the capital of which country or dependency?']], [['pk', 'Which of these countries has the most people living in its capital?', 1]]);
  T('world-elevation-extremes', 'tr-elev', 'name', [['high', 'What is the highest point of {n}?', '{v} is the highest point of which country or region?']], [['hm', 'Which of these reaches the greatest height above sea level?', 1]]);
  T('world-land-borders', 'tr-borders', 'name', [['nb', 'How many neighbours does {n} have by land?']], [['nb', 'Which of these has the most neighbours by land?', 1]], { min: ['nb', 1] });
  T('world-time-zones', 'tr-tz', 'name', [], [['n', 'Which of these countries uses the most time zones?', 1]]);
  /* Wing 06 and the motorsport half of Wing 19 */
  L('fifa-world-cup', 'wc', [[1, 'Who won the {n} men’s football World Cup?'], [2, 'Who were the runners-up at the {n} men’s football World Cup?']]);
  L('nba', 'nba', [[1, 'Which team won the {n} NBA Finals?']]);
  L('mlb', 'mlb', [[1, 'Which team won the {n} World Series?']]);
  L('nhl', 'nhl', [[1, 'Which team won the {n} Stanley Cup Final?']]);
  L('nfl', 'nfl', [[1, 'Which team won {n}?']]);
  L('premier-league', 'premierLeague', [[1, 'Which club won the {n} Premier League?']]);
  L('la-liga', 'laLiga', [[1, 'Which club won La Liga in {n}?']]);
  L('cricket', 'cricket', [[1, 'Which team won the {n} men’s Cricket World Cup?']]);
  L('cricket', 'cricket-t20', [[1, 'Which team won the {n} men’s T20 World Cup?']]);
  L('olympics', 'olym', [[1, 'Which city hosted the {n} Summer Olympics?']], { not: '1906' });
  L('olympics', 'olym-w', [[1, 'Which place hosted the {n} Winter Olympics?']]);
  L('chess', 'chess', [[1, 'Who was world chess champion after the {n} match?']]);
  L('f1', 'f1-drivers', [[1, 'Who won the {n} Formula 1 World Drivers’ Championship?']]);
  L('motogp', 'moto', [[1, 'Who won the {n} premier-class motorcycle racing world title?']]);
  L('world-rally', 'wrc', [[1, 'Who won the {n} World Rally drivers’ title?']], { from: 1979 });
  L('tour-de-france', 'tdf', [[1, 'Who won the {n} Tour de France?']]);
  /* Wing 07, 08 */
  T('people-apollo-astronauts', 'tr-moonwalkers', 'name', [['mis', 'On which mission did {n} walk on the Moon?']]);
  T('people-time-person', 'tr-time-poy', 'yr', [['name', 'Who or what was Time’s Person of the Year for {n}?']], [], { noun: 'year' });
  T('lib-best-selling-books', 'tr-books', 'title', [['by', 'Who wrote {n}?', 'Which of these books did {v} write?'], ['lang', 'In which language was {n} first written?']], [], { max: 80 });
  T('lang-most-spoken', 'tr-langs', 'lang', [['br', 'Which branch of its family does {n} belong to?'], ['fam', 'Which language family does {n} belong to?']], [['tot', 'Which of these languages has the most speakers in total?', 1]]);
  /* Wing 09, 10 */
  T('food-national-dishes', 'tr-dishes', 'name', [['dishes', 'Which dishes does the Lab’s list suggest for {n}?', 'For which place does the Lab’s list suggest {v}?']]);
  T('food-coffee-production', 'tr-coffee', 'name', [], [['t', 'Which of these countries produced the most green coffee in 2023?', 1]]);
  T('food-cocoa-production', 'tr-cocoa', 'name', [], [['t', 'Which of these countries grew the most cocoa beans in 2024?', 1]], { max: 25 });
  T('food-rice-production', 'tr-rice', 'name', [], [['t', 'Which of these grew the most rice in 2022?', 1]], { max: 40 });
  T('food-wine-production', 'tr-wine', 'name', [], [['t', 'Which of these countries made the most wine in 2021?', 1]], { max: 40 });
  T('earth-seven-summits', 'tr-seven', 'name', [['cont', 'On which continent does the list place {n}?'], ['first', 'In which year was {n} first climbed?', null, 'plain']], [['elev', 'Which of these summits is the highest?', 1]]);
  T('earth-summits-8000', 'tr-summits', 'name', [['elev', 'How high is {n}, in metres?', 'Which summit is {v} metres high?']], [['elev', 'Which of these summits is the highest?', 1]]);
  T('earth-rivers', 'tr-rivers', 'name', [], [['len', 'Which of these river systems is the longest?', 1]], { max: 60 });
  T('earth-lakes', 'tr-lakes', 'name', [['countries', 'Which country or countries lie on the shore of {n}?']], [['depth', 'Which of these lakes is the deepest?', 1], ['area', 'Which of these lakes covers the largest area?', 1]]);
  T('earth-islands', 'tr-islands', 'name', [['nations', 'Which nation or region does {n} belong to?']], [['area', 'Which of these islands is the largest?', 1]], { max: 60 });
  T('earth-oceans', 'tr-oceans', 'name', [], [['area', 'Which of these oceans covers the largest area?', 1], ['depth', 'Which of these oceans is the deepest on average?', 1]]);
  T('earth-deserts', 'tr-deserts', 'name', [['kind', 'What type of desert is the {n}?']], [['area', 'Which of these deserts is the largest?', 1]]);
  T('earth-trenches', 'tr-deep', 'name', [['ocean', 'In which ocean does the {n} lie?']], [['depth', 'Which of these trenches is the deepest?', 1]]);
  /* Wing 11, 12 */
  T('body-bones', 'tr-bones', 'bone', [['region', 'Which region of the body does this belong to: {n}?'], ['count', 'How many of these does the body have: {n}?']], [], { lower: true });
  T('body-hormones', 'tr-horm', 'name', [['kind', 'What kind of hormone is {n}?']], [], { linked: true });
  T('med-life-expectancy', 'tr-life', 'name', [], [['all', 'Which of these had the longest life expectancy at birth in 2023?', 1]]);
  T('eng-tallest-buildings', 'tr-tallest', 'name', [['city', 'In which city is {n}?']], [['m', 'Which of these buildings is the tallest?', 1]], { max: 60 });
  T('eng-suspension-bridges', 'tr-bridges', 'name', [['where', 'In which country is the {n}?']], [['m', 'Which of these suspension bridges has the longest main span?', 1]]);
  T('eng-tallest-dams', 'tr-dams', 'name', [['river', 'Which river does the {n} stand on?'], ['country', 'In which country is the {n}?']], [['h', 'Which of these dams is the tallest?', 1]], { max: 80 });
  /* Wing 13, 14 */
  T('time-egyptian-pyramids', 'tr-pyramids', 'name', [['site', 'Where does the {n} stand?']], [['hk', 'Which of these pyramids was built the tallest?', 1]], { skip: { site: /unknown/i } });
  T('time-oldest-universities', 'tr-medieval', 'name', [['now', 'Where is the {n} today?']], [['yk', 'Which of these universities was founded first?', -1]]);
  T('time-oldest-buildings', 'tr-oldest-bldg', 'name', [['where', 'In which country is {n}?'], ['use', 'What was {n} used for?']], [], { linked: true });
  T('time-longest-reigns', 'tr-reign-sov', 'name', [['state', 'Which state did {n} reign over?']], [['days', 'Which of these monarchs reigned the longest?', 1]]);
  T('art-vermeer-paintings', 'tr-vermeer', 'title', [['loc', 'Where is Vermeer’s {n} kept?']], [], { linked: true });
  T('art-statues-tallest', 'tr-statues', 'name', [['who', 'Whom does the {n} statue depict?'], ['country', 'In which country does the {n} statue stand?']], [['h', 'Which of these statues is the tallest, without its base?', 1]]);
  T('art-museums-visited', 'tr-visits', 'name', [['city', 'In which city is the {n}?']], [['vis', 'Which of these museums had the most visitors in 2025?', 1]]);
  T('art-sculpture-prices', 'tr-sculpt', 'name', [['artist', 'Who made the sculpture {n}?']]);
  /* Wing 15 */
  W('oscars-ledger', 'oscars', 'picture', 'Which film won Best Picture at the Academy Awards held in {n}?', 'Academy Award for Best Picture');
  W('oscars-ledger', 'oscars', 'director', 'Who won Best Director at the Academy Awards held in {n}?', 'Academy Award for Best Director');
  W('oscars-ledger', 'oscars', 'animated', 'Which film won Best Animated Feature at the Academy Awards held in {n}?', 'Academy Award for Best Animated Feature', { col: 3 });
  W('awards-booker-ledger', 'booker', 'booker-prize', 'Who won the Booker Prize in {n}?', 'The Booker Prize');
  W('awards-pritzker-chronicle', 'pritzker', 'pritzker-laureate', 'Who received the Pritzker Architecture Prize in {n}?', 'Pritzker Architecture Prize');
  /* Wing 16, 17, 18 */
  T('war-largest-empires', 'tr-emp', 'name', [], [['km', 'Which of these empires covered the most land at its greatest extent?', 1]], { max: 40 });
  T('war-aircraft-carriers', 'tr-carriers', 'ship', [['where', 'Which country’s navy sails the {n}?']], [['tk', 'Which of these ships has the greatest tonnage?', 1]]);
  T('econ-currencies', 'tr-cur', 'state', [['cur', 'Which currency is used in {n}?']]);
  T('econ-stock-exchanges', 'tr-exch', 'name', [['city', 'In which city is the {n}?']], [['cap', 'Which of these stock exchanges has the largest market value?', 1]]);
  T('econ-oldest-companies', 'tr-oldest', 'name', [['where', 'In which country was {n} founded?'], ['field', 'What is {n}’s line of business?']], [['yk', 'Which of these companies was founded first?', -1]], { max: 120 });
  T('econ-largest-companies', 'tr-revenue', 'name', [['ind', 'Which industry is {n} in?']], [['rev', 'Which of these companies has the largest revenue?', 1]]);
  T('travel-museums', 'tr-museums', 'name', [['city', 'In which city is the {n}?']]);
  T('travel-heritage-in-danger', 'tr-danger-now', 'site', [['country', 'In which country is this World Heritage Site in danger: {n}?']]);
  T('travel-tourist-arrivals', 'tr-tour-world', 'name', [], [['y2024', 'Which of these countries received the most international visitors in 2024?', 1]]);
  /* Wing 20, 21 */
  T('music-best-selling-albums', 'tr-albums', 'name', [['artist', 'Who released the album {n}?']], [['sales', 'Which of these albums has the highest claimed sales?', 1]]);
  T('music-concert-tours', 'tr-tours', 'name', [['artist', 'Whose tour was the {n}?']], [['gross', 'Which of these tours grossed the most?', 1]]);
  T('stage-longest-broadway', 'tr-broadway', 'title', [['type', 'What type of show is {n}?']], [['perf', 'Which of these Broadway shows has had the most performances?', 1]], { max: 40 });
  T('law-un-members', 'tr-un-members', 'name', [['date', 'On which date was {n} admitted to the United Nations?']], [['dk', 'Which of these countries joined the United Nations first?', -1]]);
  T('law-eu-members', 'tr-eu-members', 'name', [['acc', 'When did {n} join the European Union or its forerunner?'], ['city', 'What is the largest city in {n}?']], [['area', 'Which of these member states has the largest area?', 1]]);
  T('law-independence-days', 'tr-indep', 'country', [['date', 'On which day does {n} mark its independence?'], ['from', 'From whom did {n} gain the independence it marks?']], [], { linked: true });
  T('law-international-courts', 'tr-courts', 'name', [['seat', 'Where does the {n} sit?']]);
  T('law-constitutions', 'tr-const', 'name', [], [['words', 'Which of these constitutions is the longest?', 1]]);
  /* the Lab dictionary: one deck for each wing that has terms */
  [1, 2, 3, 5, 7, 8, 9, 13, 15].forEach(function (n) { D.push({ kind: 'terms', id: 'terms:' + n, pool: n, page: 'dictionary.html', file: 'dictionary-data.js', name: 't', ask: [['t', 'Which term does this describe? “{n}”']], top: [] }); });

  var C = window.LLL_CAMPUS || { wings: [], districts: [] }, where = {};
  C.wings.forEach(function (w) { w.rooms.forEach(function (r) { if (!where[r[1]]) where[r[1]] = { wing: w.n, wingName: w.name, district: w.district, room: r[0] }; }); });
  var wingOf = {}; C.wings.forEach(function (w) { wingOf[w.n] = w; });
  D.forEach(function (d) { var w = d.kind === 'terms' && wingOf[d.pool]; Object.assign(d, w ? { wing: w.n, wingName: w.name, district: w.district, room: 'Lab dictionary' } : where[d.page] || { wing: 0, wingName: '', district: 0, room: d.page }); });
  D = D.filter(function (d) { return d.wing; });

  var cache = {}, chain = Promise.resolve();
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = function () { s.remove(); ok(); }; s.onerror = function () { s.remove(); no(new Error(src)); }; document.head.appendChild(s); }); }
  /* one file at a time: every table room uses the same global, so it is read and put back before the next file */
  function file(d) {
    if (cache[d.file]) return cache[d.file];
    return cache[d.file] = chain = chain.catch(function () {}).then(function () {
      var keep = window.LLL_TROOM, had = window.AWARD_WINNERS_ADD, got = null; if (d.kind === 'award') window.AWARD_WINNERS_ADD = function (id, list) { got = list; };
      return script(d.file).then(function () {
        var out = d.kind === 'table' ? window.LLL_TROOM : d.kind === 'award' ? got : d.kind === 'ledger' ? window.LLL_CHAMPIONS_LEDGER : window.LLL_DICTIONARY; if (d.kind === 'table') { if (keep) window.LLL_TROOM = keep; else delete window.LLL_TROOM; } if (had) window.AWARD_WINNERS_ADD = had; else if (d.kind === 'award') delete window.AWARD_WINNERS_ADD; return out;
      });
    });
  }
  var BLANK = /^\s*(—|-|\?|n\/a|unknown|none)?\s*$/i, VOID = /vacat|not awarded|not held|cancel|unassign|no champion|no winner|scheduled|provisional|—|^\s*$/i;
  function show(col, v) { if (typeof v === 'number') return col && col.plain || col && /year|founded|opened|completed|built|since|ascent/i.test(col.label) ? String(v) : v.toLocaleString('en-GB', { maximumFractionDigits: 3 }); return String(v == null ? '' : v).replace(/\^?\{[^}]*\}/g, '').replace(/\s+/g, ' ').trim(); }
  /* load(deck): { cols, rows: [{ name, raw, val(k), note }], read } */
  function load(d) {
    return file(d).then(function (src) {
      if (d.ready) return d.ready; if (!src) throw new Error(d.file); var out, seen = {};
      if (d.kind === 'table') {
        var t = src.tables.filter(function (x) { return x.id === d.table; })[0], col = {}; t.cols.forEach(function (c) { col[c.k] = c; });
        out = { read: src.read, title: t.heading, cols: t.cols, rows: t.rows.map(function (r) { return { name: show(col[d.name], r[d.name]), raw: r, val: function (k) { return show(col[k], r[k]); }, link: !!r[(col[d.name] || {}).link] }; }) };
        if (d.linked) out.rows = out.rows.filter(function (r) { return r.link; }); if (d.only) out.rows = out.rows.filter(function (r) { return d.only.test(r.name); }); if (d.min) out.rows = out.rows.filter(function (r) { return r.raw[d.min[0]] >= d.min[1]; }); if (d.max) out.rows = out.rows.slice(0, d.max);
        out.rows.forEach(function (r) { r.note = function (k) { var f = t.cols.filter(function (c) { return c.k !== d.name && !/^(rank|order|no\.?)$/i.test(c.label) && !BLANK.test(r.val(c.k)) && r.val(c.k).length < 90 && !/\d°/.test(r.val(c.k)); }), hit = f.filter(function (c) { return c.k === k || c.sortk === k; }); return r.name.replace(/\.$/, '') + '. ' + hit.concat(f.filter(function (c) { return hit.indexOf(c) < 0; })).slice(0, 4).map(function (c) { return c.label + ': ' + r.val(c.k); }).join('; ').replace(/\.*$/, '.'); }; if (d.lower) r.name = r.name.charAt(0).toLowerCase() + r.name.slice(1); });
      } else if (d.kind === 'ledger') {
        var g = null; Object.keys(src.pages).forEach(function (p) { src.pages[p].tables.forEach(function (x) { if (x.id === d.table) g = x; }); });
        out = { read: '', title: g.title, cols: g.cols.map(function (c, i) { return { k: i, label: c }; }), rows: g.rows.filter(function (r) { return !VOID.test(r[1]) && !(d.from && +r[0] < d.from) && !(d.not && String(r[0]) === d.not); }).map(function (r) { return { name: r[0], raw: r, val: function (k) { return show(null, r[k]).replace(/\s*\([\d.,]+ pts\)$/, ''); }, note: r[0] + ': ' + g.cols.slice(1).map(function (c, i) { return r[i + 1] && !BLANK.test(r[i + 1]) ? c.toLowerCase() + ', ' + r[i + 1] : ''; }).filter(Boolean).join('; ').replace(/\.*$/, '.') }; }) };
      } else if (d.kind === 'award') {
        var a = src.filter(function (x) { return x.id === d.table; })[0], m = d.col || 2; out = { read: '', title: a.label, cols: [{ k: 0, label: 'Year' }, { k: 1, label: 'Winner' }], rows: a.rows.filter(function (r) { return r[m] && !VOID.test(r[m]); }).map(function (r) { return { name: String(r[0]), raw: r, val: function (k) { return k ? r[m] : String(r[0]); }, note: d.label + ', ' + r[0] + ': ' + r[m] + (r[m === 2 ? 3 : 2] ? ' (' + r[m === 2 ? 3 : 2] + ')' : '') + '.' }; }) };
      } else out = { read: '', title: 'Dictionary terms', cols: [{ k: 't', label: 'Term' }], rows: src.filter(function (x) { if (!where[x.u] || where[x.u].wing !== d.pool) return false; var w = x.t.toLowerCase().split(/[\s-]+/).filter(function (q) { return q.length > 3; }), s = x.d.toLowerCase(); return !w.some(function (q) { return s.indexOf(q.slice(0, 6)) >= 0; }); }).map(function (x) { return { name: x.d, raw: x, val: function () { return x.t; }, note: x.t + ': ' + x.d, pool: x.w, page: x.u }; }) };
      out.rows.forEach(function (r) { seen[r.name] = (seen[r.name] || 0) + 1; }); out.rows = out.rows.filter(function (r) { return r.name && r.name.length < 260 && seen[r.name] === 1 && !/\^/.test(r.name); }); return d.ready = out;
    });
  }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var the = function (n, s) { return s.replace(/\bthe \{n\}/i, function (m) { return /^the\b/i.test(n) ? (m.charAt(0) === 'T' ? 'The ' : 'the ') + n.replace(/^the\s+/i, '') : m.replace('{n}', n); }).split('{n}').join(n); };
  var near = function (v) { return v.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); }, clash = function (A, B) { var a = near(A), b = near(B); return !a || !b || a === b || (a.length > 3 && b.length > 3 && (a.indexOf(b) >= 0 || b.indexOf(a) >= 0)) || share(A, B); },
    share = function (x, y) { var p = function (s) { return s.split(/[,;/·&()]| and /).map(near).filter(function (q) { return q.length > 2; }); }, a = p(x), b = p(y); return (a.length > 1 || b.length > 1) && a.some(function (q) { return b.indexOf(q) >= 0; }); };
  function pick3(right, pool, ban) { var out = []; mix(pool).some(function (v) { if (!clash(v, right) && !out.some(function (o) { return clash(o, v); }) && !(ban && ban(v))) out.push(v); return out.length === 3; }); return out.length === 3 ? out : null; }
  function wrap(d, r, q, o, k) { var w = d; return { q: q, o: o, note: typeof r.note === 'function' ? r.note(k) : r.note, page: r.page || d.page, room: w.room, wing: w.wing, wingName: w.wingName, district: w.district, deck: d.id }; }
  function one(d, t, r, how) {
    var a = how.a, k = a[0], v = r.val(k); if (BLANK.test(v) || v.length > 90 || (d.skip && d.skip[k] && d.skip[k].test(v))) return null;
    if (how.rev) { var hit = t.rows.filter(function (x) { return !BLANK.test(x.val(k)) && clash(x.val(k), v); }); if (hit.length !== 1) return null; var w = pick3(r.name, t.rows.map(function (x) { return x.name; })); return w && wrap(d, r, a[2].split('{v}').join(v), [r.name].concat(w), k); }
    if (clash(v, r.name) && d.kind !== 'terms') return null; if (d.kind !== 'terms' && near(v).split(' ').some(function (x) { return x.length > 4 && near(r.name).indexOf(x) >= 0; })) return null;   // the question must not give the answer away
    var pool = t.rows.filter(function (x) { return !r.pool || x.pool === r.pool; }).map(function (x) { return x.val(k); }).filter(function (x) { return !BLANK.test(x) && x.length <= 90 && !(d.skip && d.skip[k] && d.skip[k].test(x)); }), o = pick3(v, pool); return o && wrap(d, r, the(r.name, a[1]), [v].concat(o), k);
  }
  function best(d, t, a) {
    var k = a[0], ok = mix(t.rows.filter(function (r) { return typeof r.raw[k] === 'number' && r.name.length < 80; })), c = []; ok.some(function (r) { if (!c.some(function (x) { return clash(x.name, r.name); })) c.push(r); return c.length === 4; }); if (c.length < 4) return null;
    c.sort(function (x, y) { return (y.raw[k] - x.raw[k]) * a[2]; }); var p = c[0].raw[k], q = c[1].raw[k]; if (p === q || Math.abs(p - q) < Math.abs(p) * (/k$|^y/.test(k) && Math.abs(p) > 1e6 ? 0 : Math.abs(p) > 900 && Math.abs(p) < 2100 && a[2] < 0 ? 0.004 : 0.04)) return null; return wrap(d, c[0], a[1], c.map(function (r) { return r.name; }), k);
  }
  /* one fact per card or question; no row is used twice in one call */
  function questions(d, n) {
    return load(d).then(function (t) {
      if (t.rows.length < 4) return []; var out = [], used = {}, ways = []; d.ask.forEach(function (a) { ways.push({ a: a }); if (a[2]) ways.push({ a: a, rev: true }); }); d.top.forEach(function (a) { ways.push({ a: a, top: true }); }); var rows = mix(t.rows), i, w = Math.floor(Math.random() * ways.length);
      for (i = 0; i < Math.max(60, n * 12) && out.length < n; i++) { var how = ways[(w + i) % ways.length], q = how.top ? best(d, t, how.a) : one(d, t, rows[i % rows.length], how); if (!q || used[q.note + q.q]) continue; used[q.note + q.q] = 1; q.read = t.read; q.table = t.title; out.push(q); }
      return out;
    });
  }
  /* a mixed hand from several decks: every deck gives at most one until all have been asked, and no question repeats */
  function draw(decks, n) {
    var order = mix(decks), out = [], seen = {}, dry = {}, i = 0, fails = 0;
    function next() { if (out.length >= n || !order.length || Object.keys(dry).length >= order.length || i > n * 12) { if (!out.length && fails) throw new Error('no table loaded'); return out; } var d = order[i++ % order.length]; if (dry[d.id]) return next(); return questions(d, 3).then(function (q) { var f = q.filter(function (x) { return !seen[x.q + x.o[0]]; })[0]; if (f) { seen[f.q + f.o[0]] = 1; out.push(f); } else if (d.tries = (d.tries || 0) + 1, d.tries > 4) { dry[d.id] = 1; d.tries = 0; } }, function () { dry[d.id] = 1; fails++; }).then(next); }
    return Promise.resolve().then(next);
  }
  window.LLL_FACTS = { draw: draw, decks: D, load: load, questions: questions, mix: mix, where: where, wing: wingOf, campus: C };
})();
