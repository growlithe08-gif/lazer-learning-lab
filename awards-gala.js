/* T8co: Evening Awards Gala. Full trophy hall on awards.html; a slim red-carpet banner on every other awards page. Facts are widely documented; dates are ceremony or founding years. */
(function () {
  'use strict';
  if (!window.LLL_SPR) return;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  // key, trophy name, programme, body, first held, trophy description, links
  var T = [
    ['oscar', 'The Oscar statuette', 'Academy Awards', 'Academy of Motion Picture Arts and Sciences', 'First ceremony 16 May 1929 (honouring 1927 to 1928 films)', 'A gold-plated bronze figure about 13.5 inches (34 cm) tall and roughly 8.5 pounds (3.85 kg), standing on a film reel. Designed by Cedric Gibbons and sculpted by George Stanley.', [['Awards ceremonies by year', 'awards-ceremonies.html?mode=year'], ['Screen Archive', 'screen-archive.html']]],
    ['grammy', 'The Grammy gramophone', 'Grammy Awards', 'The Recording Academy', 'First ceremony 4 May 1959', 'A small gilded gramophone, which is why the prize is named after the gramophone. Each trophy is cast and hand-finished.', [['Latin Grammy 2026 categories', 'latin-grammy-2026-categories.html'], ['Winners by category', 'awards-ceremonies.html?mode=category']]],
    ['palme', 'The Palme d\'Or', 'Cannes Film Festival', 'Festival de Cannes', 'Palme d\'Or introduced 1955 (the festival began in 1946)', 'A palm leaf in gold, set on a cushion. It replaced the earlier Grand Prix as the festival\'s top prize in 1955 and has been made by the jeweller Chopard since 1998.', [['Awards ceremonies by year', 'awards-ceremonies.html?mode=year']]],
    ['globe', 'The Golden Globe', 'Golden Globe Awards', 'Founded by the Hollywood Foreign Press Association', 'First ceremony 20 January 1944', 'A gold-coloured globe ringed by a strip of film on a pedestal. Since 2023 the awards have been run by a new company and a charitable foundation.', [['Golden Globes 2024 to 2026', 'awards-globes-2024-2026.html']]],
    ['bafta', 'The BAFTA mask', 'BAFTA Film Awards', 'British Academy of Film and Television Arts', 'First ceremony 1949 (as the British Film Academy Awards)', 'A bronze theatrical mask designed by the American sculptor Mitzi Cunliffe in 1955.', [['Awards ceremonies by year', 'awards-ceremonies.html?mode=year']]],
    ['tony', 'The Tony medallion', 'Tony Awards', 'American Theatre Wing and the Broadway League', 'First ceremony 6 April 1947', 'A medallion showing the comedy and tragedy masks on one side and the profile of Antoinette Perry, the award\'s namesake, on the other.', [['Tonys 2025 to 2026', 'awards-tonys-2025-2026.html'], ['Tony Design Gallery', 'tony-design-gallery.html'], ['Musicals', 'musicals.html']]],
    ['emmy', 'The Emmy statuette', 'Primetime Emmy Awards', 'Academy of Television Arts & Sciences', 'First ceremony 25 January 1949', 'A winged woman holding up an atom, a symbol of the arts and the science of television. Designed by Louis McManus.', [['Awards ceremonies by year', 'awards-ceremonies.html?mode=year']]],
    ['booker', 'The Booker Prize book', 'Booker Prize', 'Booker Prize Foundation', 'First awarded 1969', 'The winner receives £50,000 and a specially bound copy of their winning novel.', [['Booker ledger', 'awards-booker-ledger.html'], ['International Booker chronicle', 'awards-international-booker-chronicle.html']]],
    ['pritzker', 'The Pritzker medallion', 'Pritzker Architecture Prize', 'The Hyatt Foundation', 'Founded 1979 (first laureate Philip Johnson)', 'A bronze medallion bearing architectural motifs, with a US$100,000 grant.', [['Pritzker chronicle', 'awards-pritzker-chronicle.html'], ['Architecture', 'architecture.html']]]
  ];
  function dossier(i) {
    var t = T[i], m = document.getElementById('ag-modal');
    m.innerHTML = '<div class="ag-m"><button type="button" class="ag-x" data-x aria-label="Close">×</button><div class="ag-big">' + LLL_SPR.svg(t[0], t[1], '#4a1226') + '</div><div><span class="ag-kick">' + esc(t[2]) + '</span><h2 id="ag-title">' + esc(t[1]) + '</h2><dl><dt>Presented by</dt><dd>' + esc(t[3]) + '</dd><dt>First held</dt><dd>' + esc(t[4]) + '</dd><dt>The trophy</dt><dd>' + esc(t[5]) + '</dd></dl><p>' + t[6].map(function (l) { return '<a class="ag-btn" href="' + esc(l[1]) + '">' + esc(l[0]) + '</a>'; }).join(' ') + '</p></div></div>';
    m.hidden = false; m.querySelector('[data-x]').focus({ preventScroll: true }); m._last = document.activeElement;
  }
  function shell() {
    var m = document.createElement('div'); m.className = 'ag-modal'; m.id = 'ag-modal'; m.hidden = true; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'ag-title'); document.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-x]')) m.hidden = true; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) m.hidden = true; });
  }
  var page = location.pathname.split('/').pop() || 'index.html', main = document.querySelector('main'); if (!main) return;
  if (page === 'awards.html') {
    var sec = document.createElement('section'); sec.className = 'ag-hall'; sec.setAttribute('aria-labelledby', 'ag-h');
    sec.innerHTML = '<div class="ag-beams" aria-hidden="true"><i></i><i></i><i></i></div><span class="ag-kick">THE EVENING AWARDS GALA</span><h2 id="ag-h">Walk the Red Carpet</h2><p>Tonight\'s honours are on show. Nine famous trophies stand under the spotlights: tap one to meet it, learn who presents it, when it began and where to find its winners in the Lab.</p><div class="ag-stage">' + T.map(function (t, i) { return '<button type="button" class="ag-trophy" data-i="' + i + '"><span class="ag-spot" aria-hidden="true"></span>' + LLL_SPR.svg(t[0], t[1], '#4a1226') + '<b>' + esc(t[1]) + '</b><small>' + esc(t[2]) + '</small></button>'; }).join('') + '</div><div class="ag-carpet" aria-hidden="true"></div>';
    var anchor = document.getElementById('high43-category-register');
    if (anchor) anchor.parentNode.insertBefore(sec, anchor); else main.appendChild(sec);
    shell(); sec.addEventListener('click', function (e) { var b = e.target.closest('.ag-trophy'); if (b) dossier(+b.dataset.i); });
  } else {
    var bn = document.createElement('nav'); bn.className = 'ag-banner'; bn.setAttribute('aria-label', 'Awards Gala');
    bn.innerHTML = '<a class="ag-home" href="awards.html"><b>The Awards Gala</b><small>Back to the red carpet</small></a><span class="ag-row" aria-hidden="true">' + T.slice(0, 6).map(function (t) { return LLL_SPR.svg(t[0], t[1], '#4a1226'); }).join('') + '</span>';
    var lab = main.querySelector('.lll-wing-label'); if (lab && lab.nextSibling) lab.parentNode.insertBefore(bn, lab.nextSibling); else main.insertBefore(bn, main.firstChild);
  }
})();
