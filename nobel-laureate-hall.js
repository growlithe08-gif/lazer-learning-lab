/* T8co: Nobel Prize Hall & Laureate Archive. Six gold-medal field filters over every indexed laureate (rows live in winners-nobel.js), a search box, and a dossier per laureate.
   Notable-discovery lines are short, widely documented facts; for every other laureate the dossier says Citation not in this museum and links to the official archive. */
(function () {
  'use strict';
  var host = document.getElementById('nobel-hall-app'); if (!host || !window.LLL_SPR || typeof AWARD_WINNERS === 'undefined' || !AWARD_WINNERS.nobel) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var F = [
    ['physics', 'Physics', 'nobel-nobel-prize-in-physics', 'nphysics', 'solar-system.html', 'The Solar System'],
    ['chemistry', 'Chemistry', 'nobel-nobel-prize-in-chemistry', 'nchemistry', 'periodic-table.html', 'Periodic Table'],
    ['medicine', 'Medicine', 'nobel-nobel-prize-in-physiology-or-medicine', 'nmedicine', 'anatomy.html', 'Human Anatomy'],
    ['literature', 'Literature', 'nobel-nobel-prize-in-literature', 'nliterature', 'library.html', 'Library, Language & Connections'],
    ['peace', 'Peace', 'nobel-nobel-peace-prize', 'npeace', 'nobel-peace-history.html', 'Nobel Peace History'],
    ['economics', 'Economic Sciences', 'nobel-sveriges-riksbank-prize-in-economic-sciences-in-memory-of-alfred-nobel', 'neconomics', 'economic-ideas.html', 'Economic Ideas']
  ];
  var FB = {}; F.forEach(function (f) { FB[f[0]] = f; });
  // field, year, surname fragment, note
  var N = [
    ['physics', 1901, 'Röntgen', 'The first Nobel Prize in Physics went to Wilhelm Röntgen for his discovery of X-rays in 1895.'],
    ['physics', 1903, 'Curie', 'Marie and Pierre Curie shared the 1903 prize with Henri Becquerel for their work on radioactivity. Marie Curie was the first woman to win a Nobel Prize.'],
    ['chemistry', 1911, 'Curie', 'Marie Curie won a second Nobel Prize, in Chemistry, for discovering the elements polonium and radium. She is the only person to win in two different sciences.'],
    ['physics', 1921, 'Einstein', 'Albert Einstein was honoured for his services to theoretical physics, especially the law of the photoelectric effect, rather than for relativity.'],
    ['physics', 1922, 'Bohr', 'Niels Bohr was recognised for his work on the structure of atoms and the radiation they emit.'],
    ['medicine', 1945, 'Fleming', 'Alexander Fleming shared the prize with Howard Florey and Ernst Chain for penicillin and its curative effect in infectious diseases.'],
    ['chemistry', 1954, 'Pauling', 'Linus Pauling won for his research into the nature of the chemical bond. He won the Peace Prize in 1962, so he holds two unshared prizes in different fields.'],
    ['chemistry', 1958, 'Sanger', 'Frederick Sanger worked out the structure of insulin; he won a second chemistry prize in 1980 for sequencing DNA.'],
    ['chemistry', 1980, 'Sanger', 'Frederick Sanger shared this second chemistry prize for methods of determining base sequences in nucleic acids.'],
    ['physics', 1956, 'Bardeen', 'John Bardeen, Walter Brattain and William Shockley shared the prize for their research on semiconductors and the discovery of the transistor effect.'],
    ['physics', 1972, 'Bardeen', 'John Bardeen won a second physics prize for a theory of superconductivity, shared with Leon Cooper and Robert Schrieffer.'],
    ['medicine', 1962, 'Crick', 'Francis Crick, James Watson and Maurice Wilkins shared the prize for the molecular structure of nucleic acids and its importance for the transfer of information in living material.'],
    ['physics', 1965, 'Feynman', 'Richard Feynman shared the prize with Julian Schwinger and Sin-Itiro Tomonaga for their work on quantum electrodynamics.'],
    ['medicine', 2015, 'Tu Youyou', 'Tu Youyou won half of the prize for discovering artemisinin, a malaria therapy; the other half was shared by William Campbell and Satoshi Ōmura.'],
    ['medicine', 2023, 'Karikó', 'Katalin Karikó and Drew Weissman were honoured for nucleoside base modifications that made effective mRNA vaccines against COVID-19 possible.'],
    ['chemistry', 2020, 'Doudna', 'Jennifer Doudna and Emmanuelle Charpentier shared the prize for developing a method of genome editing, the CRISPR-Cas9 genetic scissors.'],
    ['physics', 2013, 'Higgs', 'Peter Higgs and François Englert were recognised for the theory of how particles acquire mass, confirmed by the Higgs boson at CERN in 2012.'],
    ['physics', 2020, 'Penrose', 'Roger Penrose won half the prize for showing that black-hole formation follows from general relativity; Reinhard Genzel and Andrea Ghez shared the other half for the supermassive object at the centre of our galaxy.'],
    ['literature', 1913, 'Tagore', 'Rabindranath Tagore was the first non-European to win the Nobel Prize in Literature.'],
    ['literature', 1954, 'Hemingway', 'Ernest Hemingway was honoured for his mastery of narrative art, most recently shown in The Old Man and the Sea, and for his influence on contemporary style.'],
    ['literature', 1982, 'Márquez', 'Gabriel García Márquez was honoured for novels and short stories in which the fantastic and the realistic combine in a richly composed world of imagination.'],
    ['literature', 1993, 'Morrison', 'Toni Morrison was the first Black woman to win the Nobel Prize in Literature.'],
    ['literature', 2016, 'Dylan', 'Bob Dylan was honoured for having created new poetic expressions within the great American song tradition.'],
    ['peace', 1964, 'King', 'Martin Luther King Jr. received the Peace Prize for his non-violent struggle for civil rights.'],
    ['peace', 1979, 'Teresa', 'Mother Teresa was honoured for her work in bringing help to suffering humanity.'],
    ['peace', 1993, 'Mandela', 'Nelson Mandela and F. W. de Klerk shared the prize for ending the apartheid regime peacefully and laying the foundation for a democratic South Africa.'],
    ['peace', 2004, 'Maathai', 'Wangari Maathai was the first African woman to win the Peace Prize, for her contribution to sustainable development, democracy and peace.'],
    ['peace', 2014, 'Yousafzai', 'Malala Yousafzai, aged 17, is the youngest Nobel laureate; she shared the prize with Kailash Satyarthi for their struggle for children\'s right to education.'],
    ['economics', 1976, 'Friedman', 'Milton Friedman was honoured for his achievements in consumption analysis, monetary history and theory, and for showing the complexity of stabilisation policy.'],
    ['economics', 2002, 'Kahneman', 'Daniel Kahneman shared the prize with Vernon Smith for integrating psychological insights, including decisions under uncertainty, into economics.'],
    ['economics', 2009, 'Ostrom', 'Elinor Ostrom was the first woman to win the economics prize, for her analysis of economic governance, especially the commons; she shared it with Oliver Williamson.'],
    ['economics', 2023, 'Goldin', 'Claudia Goldin was honoured for advancing our understanding of women\'s labour market outcomes.']
  ];
  var ROWS = [], BYNAME = {};
  F.forEach(function (f) {
    var a = AWARD_WINNERS.nobel.filter(function (c) { return c.id === f[2]; })[0]; if (!a) return;
    a.rows.forEach(function (r) { var y = Number(r[0]); if (!y) return; var o = { f: f[0], y: y, n: String(r[2]), arch: a.officialArchive || '' }; ROWS.push(o); (BYNAME[o.n] = BYNAME[o.n] || []).push(o); });
  });
  ROWS.sort(function (a, b) { return b.y - a.y || a.f.localeCompare(b.f) || a.n.localeCompare(b.n); });
  var st = { f: 'all', q: '', d: 'all', shown: 60 };
  host.innerHTML = '<div class="nh-medals" role="group" aria-label="Choose a Nobel field"></div><div class="nh-tools"><label>Search a laureate<input id="nh-q" type="search" placeholder="e.g. Curie, Dylan, Malala"></label><label>Decade<select id="nh-d"><option value="all">All decades</option></select></label><span class="nh-count" id="nh-n" aria-live="polite"></span></div><div class="nh-grid" id="nh-grid"></div><button type="button" class="nh-more" id="nh-more">Show more laureates</button><div class="nh-modal" id="nh-modal" hidden role="dialog" aria-modal="true" aria-labelledby="nh-title"></div>';
  var med = host.querySelector('.nh-medals'), grid = host.querySelector('#nh-grid'), more = host.querySelector('#nh-more'), modal = host.querySelector('#nh-modal'), q = host.querySelector('#nh-q'), dsel = host.querySelector('#nh-d'), last = null;
  med.innerHTML = '<button type="button" class="nh-med" data-f="all" aria-pressed="true"><span class="nh-all">All</span><b>All six</b></button>' + F.map(function (f) { return '<button type="button" class="nh-med" data-f="' + f[0] + '" aria-pressed="false">' + LLL_SPR.svg(f[3], f[1] + ' medal', '#2a2208') + '<b>' + f[1] + '</b></button>'; }).join('');
  for (var d = 2020; d >= 1900; d -= 10) { var o = document.createElement('option'); o.value = String(d); o.textContent = d + 's'; dsel.appendChild(o); }
  function fold(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function list() { return ROWS.filter(function (r) { return (st.f === 'all' || r.f === st.f) && (st.d === 'all' || (r.y >= +st.d && r.y < +st.d + 10)) && (!st.q || fold(r.n).indexOf(st.q) > -1); }); }
  function draw() {
    var l = list(), s = l.slice(0, st.shown);
    grid.innerHTML = s.map(function (r, i) { return '<button type="button" class="nh-card nh-' + r.f + '" data-k="' + ROWS.indexOf(r) + '"><span class="nh-fld">' + FB[r.f][1] + ' · ' + r.y + '</span><b>' + esc(r.n) + '</b></button>'; }).join('') || '<p class="nh-empty">No laureates match. Try another spelling or decade.</p>';
    document.getElementById('nh-n').textContent = l.length.toLocaleString('en-GB') + ' laureate entries' + (l.length > s.length ? ' (showing ' + s.length + ')' : '');
    more.hidden = l.length <= s.length;
  }
  function open(k) {
    var r = ROWS[k]; if (!r) return; last = document.activeElement; var f = FB[r.f];
    var co = ROWS.filter(function (x) { return x.f === r.f && x.y === r.y && x.n !== r.n; }).map(function (x) { return x.n; });
    var also = (BYNAME[r.n] || []).filter(function (x) { return !(x.f === r.f && x.y === r.y); }).map(function (x) { return FB[x.f][1] + ' ' + x.y; });
    var note = N.filter(function (x) { return x[0] === r.f && x[1] === r.y && fold(r.n).indexOf(fold(x[2])) > -1; })[0];
    modal.innerHTML = '<div class="nh-m"><button type="button" class="nh-x" data-x aria-label="Close">×</button><div class="nh-big">' + LLL_SPR.svg(f[3], f[1] + ' medal', '#2a2208') + '</div><div><span class="nh-fld">' + f[1] + ' · ' + r.y + '</span><h2 id="nh-title">' + esc(r.n) + '</h2><p>' + esc(note ? note[3] : 'Citation not in this museum in this museum. Open the official archive for the Nobel committee\'s own citation and biography.') + '</p><dl><dt>Prize</dt><dd>' + (r.f === 'economics' ? 'Sveriges Riksbank Prize in Economic Sciences in Memory of Alfred Nobel (established 1968, first awarded 1969; not one of Alfred Nobel\'s original five prizes)' : 'Nobel Prize in ' + (r.f === 'medicine' ? 'Physiology or Medicine' : f[1])) + '</dd><dt>Year</dt><dd>' + r.y + '</dd><dt>Shared that year with</dt><dd>' + (co.length ? esc(co.join(', ')) : 'No co-laureate listed in this field') + '</dd><dt>Other prizes in this archive</dt><dd>' + (also.length ? esc(also.join(', ')) : 'None listed') + '</dd></dl><p class="nh-act"><a class="nh-btn" href="' + esc(r.arch) + '" target="_blank" rel="noopener noreferrer">Official archive</a> <a class="nh-btn" href="' + f[4] + '">' + esc(f[5]) + '</a> <a class="nh-btn" href="#timeline-results" data-jump>Year-by-year timeline</a></p></div></div>';
    modal.hidden = false; modal.querySelector('[data-x]').focus({ preventScroll: true });
  }
  function close() { modal.hidden = true; if (last && last.focus) last.focus({ preventScroll: true }); }
  med.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; st.f = b.dataset.f; st.shown = 60; [].forEach.call(med.querySelectorAll('[data-f]'), function (x) { x.setAttribute('aria-pressed', x.dataset.f === st.f); }); draw(); });
  q.addEventListener('input', function () { st.q = fold(q.value.trim()); st.shown = 60; draw(); });
  dsel.addEventListener('change', function () { st.d = dsel.value; st.shown = 60; draw(); });
  more.addEventListener('click', function () { st.shown += 60; draw(); });
  grid.addEventListener('click', function (e) { var c = e.target.closest('.nh-card'); if (c) open(+c.dataset.k); });
  modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('[data-x]') || e.target.closest('[data-jump]')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
  draw();
})();
