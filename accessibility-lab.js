/* T19 · Accessibility, Empathy & Cultural Appreciation Lab (Wing 07).
   Facts come from the English Wikipedia articles named on the page (read 15 December 2026); every sentence is the Lab's own.
   The simulations are approximations for learning: they cannot show exactly what any one person experiences. */
(function () {
  'use strict';
  var root = document.getElementById('a11y-app'); if (!root) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function wp(t, label) { return '<a href="https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_')) + '" target="_blank" rel="noopener noreferrer">' + esc(label || 'Wikipedia, “' + t + '”') + ' ↗</a>'; }
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* ---------- 1. Observances ---------- */
  var OBS = ['World Braille Day', 'World Down Syndrome Day', 'International Day for the Elimination of Racial Discrimination', 'World Autism Awareness Day', 'World Day for Cultural Diversity for Dialogue and Development', "International Day of the World's Indigenous Peoples", 'International Day for People of African Descent', 'International Day of Sign Languages', 'International Day of Persons with Disabilities'];
  var U = window.LLL_UN_OBS || { days: [] };
  var obsHtml = OBS.map(function (n) {
    var d = U.days.filter(function (x) { return x[2] === n; })[0];
    return '<li class="a11y-obs"><b>' + (d ? d[1] + ' ' + MON[d[0] - 1] : 'Date not yet sourced') + '</b><span><strong>' + esc(n) + '</strong>' + (d ? esc(d[3]) : '') + '</span></li>';
  }).join('');

  /* ---------- 2. Vision lenses ---------- */
  var LENS = [
    ['typical', 'Typical vision', '', 'The scene as drawn.'],
    ['low', 'Low vision (blur)', 'Visual impairment', 'Low vision covers many kinds of sight loss that glasses cannot fully correct. Here the whole scene is softened and low in contrast.'],
    ['cataract', 'Cataract', 'Cataract', 'A cataract is a cloudy area in the eye’s lens. Colours fade, edges blur and bright lights cause glare and halos.'],
    ['macular', 'Macular degeneration', 'Macular degeneration', 'Damage to the macula, the centre of the retina, takes away sharp central vision. Side vision stays, so reading and recognising faces get hard.'],
    ['protan', 'Red–green: protan', 'Color blindness', 'Red–green colour blindness is the most common type, affecting up to 1 in 12 males and 1 in 200 females. Reds look dark and close to greens.'],
    ['deutan', 'Red–green: deutan', 'Color blindness', 'The deutan form of red–green colour blindness: reds and greens are hard to tell apart.'],
    ['tritan', 'Blue–yellow: tritan', 'Color blindness', 'A rarer type in which blues and greens, and yellows and pinks, are confused.'],
    ['achroma', 'No colour (achromatopsia)', 'Color blindness', 'At the far end of the range, colour is not seen at all: only light and dark.']];
  var MAT = { // approximate colour-vision-deficiency matrices (severity 1.0, after Machado, Oliveira & Fernandes, 2009)
    protan: '0.152286 1.052583 -0.204868 0 0  0.114503 0.786281 0.099216 0 0  -0.003882 -0.048116 1.051998 0 0  0 0 0 1 0',
    deutan: '0.367322 0.860646 -0.227968 0 0  0.280085 0.672501 0.047413 0 0  -0.011820 0.042940 0.968881 0 0  0 0 0 1 0',
    tritan: '1.255528 -0.076749 -0.178779 0 0  -0.078411 0.930809 0.147602 0 0  0.004733 0.691367 0.303900 0 0  0 0 0 1 0',
    achroma: '0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0' };
  var scene = '<svg viewBox="0 0 640 360" class="a11y-scene" role="img" aria-label="A toy street outside the Lab: a fruit stall, a traffic light, a bus stop sign and a bar chart poster">' +
    '<defs>' + Object.keys(MAT).map(function (k) { return '<filter id="cvd-' + k + '" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values="' + MAT[k] + '"/></filter>'; }).join('') + '</defs>' +
    '<rect width="640" height="360" fill="#bfe0f2"/><rect y="250" width="640" height="110" fill="#9aa4ad"/><rect y="244" width="640" height="10" fill="#d9dde0"/>' +
    '<rect x="30" y="120" width="230" height="130" rx="6" fill="#f3e4c4"/><rect x="30" y="104" width="230" height="26" fill="#c8402e"/><g fill="#fff">' + [0, 1, 2, 3, 4].map(function (i) { return '<rect x="' + (30 + i * 46) + '" y="104" width="23" height="26"/>'; }).join('') + '</g>' +
    [['#d7263d', 60], ['#3fa34d', 100], ['#f2c14e', 140], ['#f78c2b', 180], ['#2f5fd0', 220]].map(function (f) { return '<circle cx="' + f[1] + '" cy="200" r="16" fill="' + f[0] + '"/><circle cx="' + (f[1] + 10) + '" cy="222" r="14" fill="' + f[0] + '"/>'; }).join('') +
    '<text x="145" y="160" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="700" fill="#3a2a10">FRESH FRUIT</text>' +
    '<rect x="300" y="70" width="12" height="180" fill="#555"/><rect x="284" y="40" width="44" height="110" rx="8" fill="#222"/><circle cx="306" cy="62" r="12" fill="#e53935"/><circle cx="306" cy="95" r="12" fill="#5c4a00"/><circle cx="306" cy="128" r="12" fill="#1b5e20"/>' +
    '<rect x="360" y="60" width="10" height="190" fill="#666"/><rect x="340" y="60" width="110" height="54" rx="8" fill="#1565c0"/><text x="395" y="84" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" fill="#fff">BUS 24</text><text x="395" y="104" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#fff">Lab · Atrium</text>' +
    '<rect x="470" y="70" width="150" height="170" rx="6" fill="#fff"/><text x="545" y="94" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#222">Visitors by wing</text>' +
    [['#d7263d', 70], ['#3fa34d', 110], ['#1e88e5', 90], ['#f2c14e', 50]].map(function (b, i) { return '<rect x="' + (488 + i * 32) + '" y="' + (225 - b[1]) + '" width="22" height="' + b[1] + '" fill="' + b[0] + '"/>'; }).join('') +
    '<circle class="a11y-sun" cx="590" cy="30" r="18" fill="#fff6c2"/></svg>';
  var lensHtml = '<div class="a11y-lens-btns" role="group" aria-label="Vision lens">' + LENS.map(function (l, i) { return '<button type="button" data-lens="' + l[0] + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + esc(l[1]) + '</button>'; }).join('') + '</div>' +
    '<div class="a11y-stage" data-lens="typical"><div class="a11y-view">' + scene + '</div><div class="a11y-glare" aria-hidden="true"></div><div class="a11y-scotoma" aria-hidden="true"></div></div><p class="a11y-lens-note" id="a11y-lens-note" aria-live="polite">' + esc(LENS[0][3]) + '</p>';

  /* ---------- 3. Captions, fingerspelling, braille ---------- */
  var CAP = [['Beam', 'Welcome to the Sound Gallery.'], ['', '[soft chime]'], ['Beam', 'Captions show who is speaking and what can be heard.'], ['', '[footsteps getting closer]'], ['Visitor', 'Is this the way to Wing 07?'], ['Beam', 'Yes. Follow the gold line on the floor.']];
  var BR = { a: 1, b: 3, c: 9, d: 25, e: 17, f: 11, g: 27, h: 19, i: 10, j: 26 }; // dot bits (1=dot1, 2=dot2, 4=dot3, 8=dot4, 16=dot5, 32=dot6)
  function brailleOf(ch) {
    var c = ch.toLowerCase(); if (c === ' ') return '⠀';
    var base = 'abcdefghij', i;
    if ((i = base.indexOf(c)) >= 0) return String.fromCharCode(0x2800 + BR[c]);
    if ((i = 'klmnopqrst'.indexOf(c)) >= 0) return String.fromCharCode(0x2800 + BR[base[i]] + 4);
    if ((i = 'uvxyz'.indexOf(c)) >= 0) return String.fromCharCode(0x2800 + BR[base[i]] + 4 + 32);
    if (c === 'w') return String.fromCharCode(0x2800 + BR.j + 32);
    return '';
  }
  var capHtml = '<div class="a11y-cap"><div class="a11y-cap-screen" aria-hidden="true"><img src="assets/t16/cast/beam-portrait.webp" alt="" width="70" height="138"><div class="a11y-wave"><i></i><i></i><i></i><i></i><i></i></div></div>' +
    '<div class="a11y-cap-line" id="a11y-cap-line" aria-live="polite">Press Play.</div>' +
    '<div class="a11y-row"><button type="button" class="a11y-btn" id="a11y-cap-play">Play</button><label class="a11y-switch"><input type="checkbox" id="a11y-cap-on" checked> Captions on</label></div>' +
    '<p class="a11y-small">With captions off, the screen shows only that something is being said. Captions name the speaker and put sounds in square brackets.</p></div>' +
    '<div class="a11y-spell"><label for="a11y-word">Type a word or your name (letters only)</label><input id="a11y-word" maxlength="16" value="Lab" autocomplete="off">' +
    '<div class="a11y-row"><button type="button" class="a11y-btn" id="a11y-spell-go">Fingerspell it</button></div>' +
    '<div class="a11y-cards" id="a11y-cards" aria-live="polite"></div><p class="a11y-braille" id="a11y-braille" aria-label="The word in braille"></p>' +
    '<p class="a11y-small">Fingerspelling spells a word one letter at a time with handshapes, for names and words that have no sign. Each sign language has its own manual alphabet: American Sign Language uses one hand, British Sign Language uses two. The hands here are the Lab’s simplified drawings of the American manual alphabet, a right hand with the palm toward you; as in most charts, G, H, P and Q are turned so the fingers show, and J and Z draw their movement in gold. For photographs and video, see ' + wp('American manual alphabet') + '. The braille line uses the six-dot letters a to z from ' + wp('Braille') + '.</p></div>' +
    '<div class="a11y-asl"><h3>The ASL alphabet, A to Z</h3><p class="a11y-small">Select a letter to read how the hand is shaped.</p><div class="a11y-asl-grid" id="a11y-asl-grid"></div><p class="a11y-asl-desc" id="a11y-asl-desc" aria-live="polite"></p>' +
    '<h3>Practise</h3><div class="a11y-quiz"><div class="a11y-quiz-hand" id="a11y-quiz-hand"></div><div><p id="a11y-quiz-q">Which letter is this?</p><div class="a11y-row" id="a11y-quiz-opts"></div><p class="a11y-small" id="a11y-quiz-score" aria-live="polite"></p><button type="button" class="a11y-btn" id="a11y-quiz-next">Next hand</button></div></div></div>';

  /* ---------- 4. Reading comfort ---------- */
  var readHtml = '<div class="a11y-read" id="a11y-read"><p>Museums keep their objects safe behind glass, but stories travel best in plain words. This passage is here so you can try different ways of reading it. Change the spacing, the size and the colours, and switch on a ruler that follows your pointer down the lines.</p><p>Research has not found that specially designed “dyslexia fonts” help people read faster. Spacing between lines and letters made more difference in experiments, so the Lab offers spacing rather than a special font.</p></div>' +
    '<div class="a11y-toggles" role="group" aria-label="Reading options">' + [['space', 'Wider spacing'], ['big', 'Larger text'], ['calm', 'Calm colours'], ['ruler', 'Reading ruler'], ['still', 'Stop moving decorations']].map(function (t) { return '<label class="a11y-switch"><input type="checkbox" data-read="' + t[0] + '"> ' + t[1] + '</label>'; }).join('') + '</div>' +
    '<label class="a11y-switch a11y-everywhere"><input type="checkbox" id="a11y-everywhere"> Use these settings on every page of the Lab (saved on this device only)</label>' +
    '<p class="a11y-small">Source: ' + wp('Dyslexia') + '.</p>';

  /* ---------- 5. Wayfinding diorama ---------- */
  var WHO = [['walk', 'Walking'], ['chair', 'Wheelchair user'], ['pram', 'Pushing a pram'], ['cane', 'Uses a white cane']];
  var wayHtml = '<div class="a11y-who" role="group" aria-label="Who is visiting">' + WHO.map(function (w, i) { return '<button type="button" data-who="' + w[0] + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + w[1] + '</button>'; }).join('') + '</div>' +
    '<svg viewBox="0 0 640 300" class="a11y-way" role="img" aria-label="Toy diorama of the Lab entrance: steps lead straight up to the door, a ramp runs along the side, and tactile paving marks the crossing and the top and bottom of the steps">' +
    '<rect width="640" height="300" fill="#1a2240"/><rect y="230" width="640" height="70" fill="#3a4152"/><g fill="#f2f2f2">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<rect x="' + (40 + i * 22) + '" y="250" width="12" height="40"/>'; }).join('') + '</g>' +
    '<g class="tp-blister">' + [0, 1, 2, 3].map(function (r) { return [0, 1, 2, 3, 4, 5, 6].map(function (c) { return '<circle cx="' + (176 + c * 8) + '" cy="' + (236 + r * 6) + '" r="2.2"/>'; }).join(''); }).join('') + '</g>' +
    '<rect x="170" y="120" width="300" height="110" fill="#2f3a5c"/><rect x="290" y="70" width="180" height="60" fill="#2f3a5c"/><rect x="350" y="84" width="46" height="46" rx="4" fill="#d8b46a"/><text x="373" y="62" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#d8b46a">LAB</text>' +
    '<g fill="#556189">' + [0, 1, 2, 3, 4].map(function (i) { return '<rect x="' + (338 - i * 8) + '" y="' + (130 + i * 20) + '" width="' + (70 + i * 16) + '" height="20" stroke="#7d89b3"/>'; }).join('') + '</g>' +
    '<g class="tp-cord">' + [0, 1, 2].map(function (i) { return '<rect x="338" y="' + (122 + i * 3) + '" width="70" height="1.6"/>'; }).join('') + [0, 1, 2].map(function (i) { return '<rect x="300" y="' + (232 + i * 3) + '" width="146" height="1.6"/>'; }).join('') + '</g>' +
    '<polygon points="470,130 610,230 470,230" fill="#4b5a86"/><line x1="470" y1="124" x2="612" y2="224" stroke="#d8b46a" stroke-width="3"/><text x="560" y="214" font-family="sans-serif" font-size="12" fill="#e9e4d6">ramp</text><text x="300" y="275" font-family="sans-serif" font-size="12" fill="#e9e4d6">steps</text>' +
    '<path id="a11y-route" class="a11y-route" d="" fill="none" stroke="#7ee0c3" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 8"/><circle id="a11y-token" r="9" fill="#d8b46a" stroke="#14130f" stroke-width="2"/></svg>' +
    '<p class="a11y-lens-note" id="a11y-way-note" aria-live="polite"></p>' +
    '<p class="a11y-small">Sources: ' + wp('Tactile paving') + ' (blister paving marks crossings; corduroy bars warn of steps); ' + wp('Wheelchair ramp') + ' (US and UK guidance: no steeper than 1 in 12).</p>';
  var ROUTES = {
    walk: ['M20 270 L200 238 L373 230 L373 130 L373 108', 'Up the steps, the shortest way to the door.'],
    chair: ['M20 270 L200 238 L612 228 L470 128 L396 108', 'Steps are a barrier, so the route uses the ramp. A ramp here should rise no more than 1 unit for every 12 along.'],
    pram: ['M20 270 L200 238 L612 228 L470 128 L396 108', 'The ramp again: a pram cannot be carried up steps safely, so the step-free route is the one to take.'],
    cane: ['M20 270 L200 238 L373 232 L373 130 L373 108', 'Blister paving at the crossing tells a cane user where the path meets the road. Corduroy bars at the bottom and top of the steps warn that steps are coming.'] };

  /* ---------- 6. Trailblazers ---------- */
  var TB = [
    ['Louis Braille', '4 January 1809 – 6 January 1852', 'France', 'Blinded as a young child, he built on Charles Barbier’s raised-dot code to invent braille, a compact six-dot system that can also write music. It is used around the world and remains almost unchanged.'],
    ['Helen Keller', '27 June 1880 – 1 June 1968', 'United States', 'Deafblind from 19 months old, she learned with her teacher Anne Sullivan and in 1904 became the first deafblind person to earn a Bachelor of Arts degree. She became an author and disability rights advocate.'],
    ['Stephen Hawking', '8 January 1942 – 14 March 2018', 'United Kingdom', 'The theoretical physicist was diagnosed with motor neurone disease at 21 and lived with it for more than 50 years, speaking through a speech-generating device that he finally controlled with one cheek muscle.'],
    ['Frida Kahlo', '6 July 1907 – 13 July 1954', 'Mexico', 'The painter had polio at six and was badly hurt in a bus accident at 18, which left her in lifelong pain. Many of her best-known works are self-portraits.'],
    ['Ludwig van Beethoven', 'baptised 17 December 1770 – 26 March 1827', 'Germany', 'The composer began losing his hearing around 1798 and kept composing as he grew deaf, writing some of his most famous music after his hearing failed.'],
    ['Yip Pin Xiu', 'born 10 January 1992', 'Singapore', 'A backstroke para-swimmer, she is a seven-time Paralympic gold medallist and Singapore’s most decorated Paralympian.']];
  var tbHtml = TB.map(function (t) { return '<article class="a11y-tb"><h4>' + esc(t[0]) + '</h4><p class="a11y-meta">' + esc(t[1]) + ' · ' + esc(t[2]) + '</p><p>' + esc(t[3]) + '</p><p class="a11y-links"><a href="people.html#q/' + encodeURIComponent(t[0]) + '">Find in the People Registry →</a>' + wp(t[0], 'Source: Wikipedia') + '</p></article>'; }).join('');

  /* ---------- 7. Scripts ---------- */
  var SC = [['Latin script', 'Latin', 'Alphabet', 'Left to right', 'About 700 BC to the present'], ['Arabic script', 'العربية', 'Abjad (mainly consonants)', 'Right to left', '3rd century CE to the present'], ['Devanagari', 'देवनागरी', 'Abugida (consonant–vowel units)', 'Left to right', '11th century to the present'], ['Chinese characters', '漢字', 'Logographic (signs for words and parts of words)', 'Traditionally top to bottom, columns right to left', '13th century BCE to the present'], ['Cyrillic script', 'Кириллица', 'Alphabet', 'Left to right', 'Earliest forms 893–940'], ['Hangul', '한글', 'Alphabet', 'Left to right', 'Created 1443 or 1444'], ['Geʽez script', 'ግዕዝ', 'Abugida', 'Left to right', '1st century CE to the present'], ['Hebrew alphabet', 'עברית', 'Abjad', 'Right to left', '2nd–1st century BCE to the present'], ['Thai script', 'อักษรไทย', 'Abugida', 'Left to right', '1283 to the present'], ['Tamil script', 'தமிழ்', 'Abugida', 'Left to right', 'About 7th century CE to the present'], ['Braille', '⠃⠗⠁⠊⠇⠇⠑', 'Tactile code of raised dots', 'Read by touch, left to right', '1834 to the present; used for 133 languages']];
  var scHtml = SC.map(function (s) { return '<article class="a11y-sc"><p class="a11y-glyph" lang="' + ({ 'Arabic script': 'ar', Devanagari: 'hi', 'Chinese characters': 'zh', 'Cyrillic script': 'ru', Hangul: 'ko', 'Geʽez script': 'am', 'Hebrew alphabet': 'he', 'Thai script': 'th', 'Tamil script': 'ta' }[s[0]] || 'en') + '">' + s[1] + '</p><h4>' + esc(s[0]) + '</h4><dl><dt>Type</dt><dd>' + esc(s[2]) + '</dd><dt>Direction</dt><dd>' + esc(s[3]) + '</dd><dt>In use</dt><dd>' + esc(s[4]) + '</dd></dl><p class="a11y-links">' + wp(s[0], 'Source ↗').replace(' ↗ ↗', ' ↗') + '</p></article>'; }).join('');

  root.innerHTML =
    '<section class="a11y-block" aria-labelledby="a11y-obs-t"><h2 id="a11y-obs-t">Days the world sets aside</h2><p>Nine UN observances about disability, language and culture. Each date was checked against Wikipedia’s “List of United Nations observances” (read 15 December 2026). <a href="#un-obs-app">Search every UN day and week below →</a></p><ul class="a11y-obs-list">' + obsHtml + '</ul></section>' +
    '<section class="a11y-block" aria-labelledby="a11y-undir-t"><h2 id="a11y-undir-t">Every UN international day and week</h2><p>All ' + (U.days ? U.days.length : 0) + ' international days, ' + (U.weeks ? U.weeks.length : 0) + ' weeks and ' + (U.moveable ? U.moveable.length : 0) + ' moveable days, searchable and grouped by theme. The list opens on Disability &amp; Accessibility; choose All themes to see everything.</p><div id="un-obs-app" data-theme="a"></div></section>' +
    '<section class="a11y-block" aria-labelledby="a11y-sim-t"><h2 id="a11y-sim-t">Perspective Simulator</h2><p class="a11y-disc">These are rough simulations for learning. Every person’s experience is different, and a few minutes with a filter is not the same as living with a condition.</p>' +
    '<div class="a11y-tabs" role="tablist" aria-label="Simulator">' + [['vision', 'Vision lenses'], ['hear', 'Captions & signs'], ['read', 'Reading comfort'], ['move', 'Getting around']].map(function (t, i) { return '<button type="button" role="tab" id="a11y-tab-' + t[0] + '" aria-controls="a11y-p-' + t[0] + '" aria-selected="' + (i ? 'false' : 'true') + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
    '<div class="a11y-panel" role="tabpanel" id="a11y-p-vision" aria-labelledby="a11y-tab-vision">' + lensHtml + '<p class="a11y-small">Sources: ' + wp('Cataract') + ', ' + wp('Macular degeneration') + ', ' + wp('Color blindness') + '. Colour filters use published approximation matrices (Machado, Oliveira and Fernandes, 2009).</p></div>' +
    '<div class="a11y-panel" role="tabpanel" id="a11y-p-hear" aria-labelledby="a11y-tab-hear" hidden><div class="a11y-two">' + capHtml + '</div></div>' +
    '<div class="a11y-panel" role="tabpanel" id="a11y-p-read" aria-labelledby="a11y-tab-read" hidden>' + readHtml + '</div>' +
    '<div class="a11y-panel" role="tabpanel" id="a11y-p-move" aria-labelledby="a11y-tab-move" hidden>' + wayHtml + '</div></section>' +
    '<section class="a11y-block" aria-labelledby="a11y-tb-t"><h2 id="a11y-tb-t">Trailblazers</h2><div class="a11y-grid">' + tbHtml + '</div></section>' +
    '<section class="a11y-block" aria-labelledby="a11y-sc-t"><h2 id="a11y-sc-t">Scripts of the world</h2><p>Eleven ways people write and read, each shown with its own name in that script (Braille spells “braille”). Facts are from each script’s Wikipedia infobox.</p><div class="a11y-grid sc">' + scHtml + '</div></section>';

  var $ = function (id) { return document.getElementById(id); };
  /* tabs */
  root.querySelector('.a11y-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    root.querySelectorAll('.a11y-tabs [data-t]').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
    root.querySelectorAll('.a11y-panel').forEach(function (p) { p.hidden = p.id !== 'a11y-p-' + b.dataset.t; });
    if (b.dataset.t === 'move') way('walk');
  });
  root.querySelector('.a11y-tabs').addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; var t = [].slice.call(root.querySelectorAll('.a11y-tabs [data-t]')), i = t.indexOf(document.activeElement); if (i < 0) return;
    var n = t[(i + (e.key === 'ArrowRight' ? 1 : t.length - 1)) % t.length]; n.focus(); n.click();
  });
  /* lenses */
  var stage = root.querySelector('.a11y-stage'), svg = stage.querySelector('svg');
  root.querySelector('.a11y-lens-btns').addEventListener('click', function (e) {
    var b = e.target.closest('[data-lens]'); if (!b) return; var k = b.dataset.lens;
    root.querySelectorAll('.a11y-lens-btns [data-lens]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    stage.dataset.lens = k; svg.style.filter = MAT[k] ? 'url(#cvd-' + k + ')' : '';
    var l = LENS.filter(function (x) { return x[0] === k; })[0]; $('a11y-lens-note').textContent = l[3];
  });
  /* captions */
  var capT = 0, capI = -1;
  function capShow() {
    var line = CAP[capI], on = $('a11y-cap-on').checked, el = $('a11y-cap-line');
    root.querySelector('.a11y-cap-screen').classList.toggle('talk', !!(line && line[0]));
    if (!line) { el.textContent = 'Press Play.'; return; }
    el.innerHTML = on ? (line[0] ? '<b>' + esc(line[0]) + ':</b> ' : '') + esc(line[1]) : '<span class="a11y-muted">' + (line[0] ? '(someone is speaking)' : '(a sound)') + '</span>';
  }
  $('a11y-cap-play').addEventListener('click', function () {
    clearInterval(capT); capI = 0; capShow(); this.textContent = 'Replay';
    capT = setInterval(function () { capI++; if (capI >= CAP.length) { clearInterval(capT); capI = CAP.length - 1; } capShow(); }, 2600);
  });
  $('a11y-cap-on').addEventListener('change', capShow);
  /* fingerspelling */
  var spT = 0;
  function spell() {
    var w = ($('a11y-word').value || '').replace(/[^A-Za-z ]/g, '').slice(0, 16), cards = $('a11y-cards');
    var H = window.LLLASL;
    clearTimeout(spT); cards.innerHTML = w.split('').map(function (c) { return '<span class="a11y-card' + (c === ' ' ? ' gap' : '') + '">' + (c !== ' ' && H ? H.svg(c, { title: false }) : '') + '<b>' + esc(c.toUpperCase()) + '</b></span>'; }).join('');
    $('a11y-braille').textContent = w.split('').map(brailleOf).join('');
    var els = cards.querySelectorAll('.a11y-card'), i = 0;
    if (RM) { els.forEach(function (e) { e.classList.add('on'); }); return; }
    (function step() { els.forEach(function (e, j) { e.classList.toggle('on', j === i); e.classList.toggle('done', j < i); }); i++; if (i <= els.length) spT = setTimeout(step, 650); else els.forEach(function (e) { e.classList.add('on'); }); })();
  }
  /* A to Z chart and practice */
  (function () {
    var H = window.LLLASL, grid = $('a11y-asl-grid'); if (!H || !grid) return;
    grid.innerHTML = H.letters.map(function (k) { return '<button type="button" class="a11y-asl-k" data-k="' + k + '" aria-label="' + k + ': ' + esc(H.describe(k)) + '">' + H.svg(k, { title: false }) + '<b>' + k + '</b></button>'; }).join('');
    function pick(k) { grid.querySelectorAll('.a11y-asl-k').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-k') === k)); }); $('a11y-asl-desc').innerHTML = '<b>' + k + '</b> ' + esc(H.describe(k)); }
    grid.addEventListener('click', function (e) { var b = e.target.closest('.a11y-asl-k'); if (b) pick(b.getAttribute('data-k')); });
    pick('A');
    var right = 0, tries = 0, ans = '';
    function next() {
      var L = H.letters; ans = L[Math.floor(Math.random() * L.length)];
      var opts = [ans]; while (opts.length < 4) { var o = L[Math.floor(Math.random() * L.length)]; if (opts.indexOf(o) < 0) opts.push(o); }
      opts.sort(function () { return Math.random() - 0.5; });
      $('a11y-quiz-hand').innerHTML = H.svg(ans, { title: false });
      $('a11y-quiz-opts').innerHTML = opts.map(function (o) { return '<button type="button" class="a11y-btn ghost" data-o="' + o + '">' + o + '</button>'; }).join('');
    }
    $('a11y-quiz-opts').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-o]'); if (!b || $('a11y-quiz-opts').dataset.done === ans + tries) return;
      tries++; var ok = b.getAttribute('data-o') === ans; if (ok) right++;
      $('a11y-quiz-opts').dataset.done = ans + tries;
      $('a11y-quiz-opts').querySelectorAll('button').forEach(function (x) { var o = x.getAttribute('data-o'); x.classList.toggle('ok', o === ans); x.classList.toggle('no', x === b && !ok); x.disabled = true; });
      $('a11y-quiz-score').textContent = (ok ? 'Yes, ' + ans + '. ' : 'That one is ' + ans + ': ' + H.describe(ans) + ' ') + right + ' of ' + tries + ' right.';
    });
    $('a11y-quiz-next').addEventListener('click', next);
    next();
  })();
  $('a11y-spell-go').addEventListener('click', spell); $('a11y-word').addEventListener('keydown', function (e) { if (e.key === 'Enter') spell(); });
  spell();
  /* reading */
  var KEY = 'lll-reading';
  function readState() { var o = {}; root.querySelectorAll('[data-read]').forEach(function (i) { if (i.checked) o[i.dataset.read] = 1; }); return o; }
  function applyRead() {
    var o = readState(), box = $('a11y-read'); Object.keys({ space: 1, big: 1, calm: 1, ruler: 1, still: 1 }).forEach(function (k) { box.classList.toggle('r-' + k, !!o[k]); });
    if ($('a11y-everywhere').checked) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} if (window.LLLReading) window.LLLReading.apply(); }
  }
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) { $('a11y-everywhere').checked = true; root.querySelectorAll('[data-read]').forEach(function (i) { i.checked = !!saved[i.dataset.read]; }); } } catch (e) {}
  root.querySelectorAll('[data-read]').forEach(function (i) { i.addEventListener('change', applyRead); });
  $('a11y-everywhere').addEventListener('change', function () { if (!this.checked) { try { localStorage.removeItem(KEY); } catch (e) {} if (window.LLLReading) window.LLLReading.apply(); } applyRead(); });
  applyRead();
  $('a11y-read').addEventListener('pointermove', function (e) { var r = this.getBoundingClientRect(); this.style.setProperty('--ry', (e.clientY - r.top) + 'px'); });
  /* wayfinding */
  var raf = 0;
  function way(k) {
    root.querySelectorAll('.a11y-who [data-who]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.who === k ? 'true' : 'false'); });
    var path = $('a11y-route'), tok = $('a11y-token'); path.setAttribute('d', ROUTES[k][0]); $('a11y-way-note').textContent = ROUTES[k][1];
    root.querySelector('.a11y-way').classList.toggle('cane', k === 'cane');
    var L = path.getTotalLength(), t0 = performance.now(); cancelAnimationFrame(raf);
    function f(now) { var u = RM ? 1 : Math.min(1, (now - t0) / 2600), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, p = path.getPointAtLength(L * e); tok.setAttribute('cx', p.x); tok.setAttribute('cy', p.y); if (u < 1) raf = requestAnimationFrame(f); }
    raf = requestAnimationFrame(f);
  }
  root.querySelector('.a11y-who').addEventListener('click', function (e) { var b = e.target.closest('[data-who]'); if (b) way(b.dataset.who); });
})();
