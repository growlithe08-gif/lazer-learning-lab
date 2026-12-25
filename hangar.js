/* T8co: Wing 04 Aerospace & Armoured Hangar. Real-life photo slots (one per entry, like the Formula 1 rooms), filter bar, engineering dossier modal and a side-by-side comparison tool. */
(function () {
  'use strict';
  var H = window.LLL_HANGAR, host = document.getElementById('hangar-app'); if (!H || !host) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NS = 'Not published', uid = 0;
  var PAL = { Airliner: ['#f4f7fb', '#9fb3c8', '#2a6fb0'], 'Retired icon': ['#fbf3df', '#c9b27a', '#a83232'], Fighter: ['#8a96a6', '#3c4756', '#ffb347'], Bomber: ['#6f7b6a', '#2f382e', '#d4af37'], Tank: ['#7f8a5a', '#3a4226', '#c8b878'], 'Naval vessel': ['#9aa7b5', '#43505e', '#d8e0e8'] };
  function g(id, a, b) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
  function floor(w) { return '<ellipse cx="120" cy="132" rx="' + (w || 100) + '" ry="14" fill="rgba(0,0,0,.45)"/><path d="M120 142 L222 128 L120 114 L18 128Z" fill="#1c2742" stroke="#3a4a72" stroke-width="1"/><path d="M69 135 L171 121 M95 138 L197 124 M43 131 L145 117" stroke="#2b3a60" stroke-width=".8" fill="none"/>'; }
  function windows(y, n, x0, x1) { var o = ''; for (var i = 0; i < n; i++) { o += '<circle cx="' + (x0 + (x1 - x0) * i / (n - 1)).toFixed(1) + '" cy="' + y + '" r="1.5" fill="#33506e"/>'; } return o; }
  function airliner(c, o) {
    var k = 'a' + (++uid), tall = o.tall, hump = o.hump, n = o.narrow, top = tall ? 54 : 64, bot = tall ? 100 : 92, mid = (top + bot) / 2;
    var s = '<defs>' + g(k, c[0], c[1]) + '</defs>' + floor(98);
    s += '<path d="M60 66 L30 30 L52 30 L90 64Z" fill="' + c[2] + '"/><path d="M60 70 L34 54 L40 50 L72 66Z" fill="' + c[1] + '"/>';
    s += '<path d="M126 ' + (bot - 4) + ' L88 128 L116 128 L172 ' + (bot - 6) + 'Z" fill="' + c[1] + '" stroke="#5c7188" stroke-width="1"/><path d="M118 ' + (top + 6) + ' L100 44 L124 42 L150 ' + (top + 4) + 'Z" fill="' + c[0] + '" opacity=".75"/>';
    s += '<path d="M30 ' + mid + ' Q30 ' + (top + 2) + ' 62 ' + top + ' L186 ' + top + ' Q224 ' + (top + 2) + ' 226 ' + mid + ' Q224 ' + (bot - 2) + ' 186 ' + bot + ' L62 ' + bot + ' Q30 ' + (bot - 2) + ' 30 ' + mid + 'Z" fill="url(#' + k + ')" stroke="#6b7f95" stroke-width="1.2"/>';
    if (hump) s += '<path d="M150 ' + top + ' Q156 ' + (top - 14) + ' 186 ' + (top - 10) + ' Q208 ' + (top - 6) + ' 214 ' + (top + 8) + 'Z" fill="url(#' + k + ')" stroke="#6b7f95" stroke-width="1.2"/>';
    s += '<path d="M40 ' + (bot - 8) + ' L214 ' + (bot - 8) + ' Q196 ' + bot + ' 186 ' + bot + ' L62 ' + bot + 'Z" fill="rgba(60,80,110,.28)"/><path d="M34 ' + (mid + 6) + ' L220 ' + (mid + 6) + '" stroke="' + c[2] + '" stroke-width="3"/>';
    s += windows(mid - 4, tall ? 24 : 20, 66, 190) + (tall ? windows(mid - 15, 20, 76, 180) : '');
    s += '<path d="M200 ' + (mid - 6) + ' L222 ' + (mid - 2) + ' L204 ' + (mid + 1) + 'Z" fill="#22364d"/>';
    s += '<ellipse cx="' + (n ? 134 : 116) + '" cy="' + (bot + 14) + '" rx="13" ry="7" fill="#aebccb" stroke="#4d6178"/><ellipse cx="' + (n ? 141 : 123) + '" cy="' + (bot + 14) + '" rx="3" ry="5" fill="#26364a"/>';
    if (!n) s += '<ellipse cx="150" cy="' + (bot + 22) + '" rx="12" ry="6" fill="#aebccb" stroke="#4d6178"/><ellipse cx="156" cy="' + (bot + 22) + '" rx="3" ry="4.5" fill="#26364a"/>';
    return s;
  }
  function delta(c) {
    var k = 'd' + (++uid);
    return '<defs>' + g(k, c[0], c[1]) + '</defs>' + floor(96) + '<path d="M50 74 L28 36 L50 34 L76 72Z" fill="' + c[2] + '"/><path d="M52 82 L176 90 L24 124Z" fill="#cdbf94" stroke="#8c7d52"/><path d="M60 80 L158 84 L56 108Z" fill="#e9dcb5" opacity=".7"/><path d="M26 80 L170 76 L206 78 L238 90 L200 88 L26 88Z" fill="url(#' + k + ')" stroke="#8c7d52" stroke-width="1.2"/><path d="M26 86 L238 90 L200 88 L26 88Z" fill="rgba(100,80,40,.35)"/><path d="M204 77 L226 86 L206 84Z" fill="#22364d"/><path d="M34 84 L216 84" stroke="' + c[2] + '" stroke-width="2"/>' + windows(80, 26, 52, 190) + '<rect x="30" y="100" width="34" height="9" rx="3" fill="#8f8b82" stroke="#4b4a45"/><rect x="30" y="111" width="34" height="9" rx="3" fill="#8f8b82" stroke="#4b4a45"/><ellipse cx="29" cy="104" rx="3" ry="4" fill="#ff9f43"/><ellipse cx="29" cy="115" rx="3" ry="4" fill="#ff9f43"/>';
  }
  function fighter(c) {
    var k = 'f' + (++uid);
    return '<defs>' + g(k, c[0], c[1]) + '</defs>' + floor(92) + '<path d="M66 72 L54 36 L72 36 L96 70Z" fill="' + c[1] + '"/><path d="M82 74 L66 42 L84 40 L104 72Z" fill="' + c[0] + '"/><path d="M114 84 L72 122 L100 124 L168 90Z" fill="' + c[1] + '" stroke="#202833"/><path d="M120 70 L96 50 L116 48 L156 68Z" fill="' + c[0] + '" opacity=".8"/><path d="M34 82 L54 70 L176 68 L214 80 L236 88 L206 92 L60 94 L34 90Z" fill="url(#' + k + ')" stroke="#1f2733" stroke-width="1.2"/><path d="M60 94 L206 92 L236 88 L206 94 L60 96Z" fill="rgba(0,0,0,.35)"/><path d="M164 70 Q184 56 206 72Z" fill="#6bb8ff" stroke="#1f2733"/><path d="M168 69 Q182 60 198 70Z" fill="#cfe8ff" opacity=".7"/><ellipse cx="34" cy="86" rx="4" ry="6" fill="' + c[2] + '"/><ellipse cx="31" cy="86" rx="3" ry="4" fill="#fff3c4"/><path d="M200 88 L228 88 L220 94Z" fill="#c2c9d4"/>';
  }
  function flatwing(c) {
    var k = 'w' + (++uid);
    return '<defs>' + g(k, c[0], c[1]) + '</defs>' + floor(96) + '<path d="M118 52 L224 100 L190 104 L170 94 L150 106 L120 90 L90 106 L70 94 L50 104 L14 100Z" fill="url(#' + k + ')" stroke="#10151c" stroke-width="1.4"/><path d="M118 52 L224 100 L120 74Z" fill="rgba(255,255,255,.14)"/><path d="M118 52 L14 100 L120 74Z" fill="rgba(0,0,0,.28)"/><path d="M104 66 Q118 58 134 66 L118 76Z" fill="#6bb8ff" stroke="#10151c"/><rect x="108" y="78" width="20" height="6" rx="2" fill="#10151c"/>';
  }
  function bomber(c, o) {
    var k = 'b' + (++uid), eng = ''; for (var i = 0; i < (o.eng || 4); i++) { eng += '<ellipse cx="' + (92 + i * 14) + '" cy="' + (108 + (i % 2) * 7) + '" rx="8" ry="4.5" fill="#cfd5d0" stroke="#2f382e"/><ellipse cx="' + (97 + i * 14) + '" cy="' + (108 + (i % 2) * 7) + '" rx="2" ry="3" fill="#20262a"/>'; }
    return '<defs>' + g(k, c[0], c[1]) + '</defs>' + floor(100) + '<path d="M54 70 L32 38 L52 38 L84 68Z" fill="' + c[1] + '"/><path d="M120 66 L96 46 L120 44 L156 64Z" fill="' + c[0] + '" opacity=".7"/><path d="M130 86 L74 126 L116 126 L186 90Z" fill="' + c[1] + '" stroke="#1d241c"/>' + eng + '<path d="M26 80 Q26 68 56 66 L190 64 Q224 68 228 80 Q224 90 190 92 L56 92 Q26 90 26 80Z" fill="url(#' + k + ')" stroke="#1d241c" stroke-width="1.2"/><path d="M36 86 L216 86" stroke="' + c[2] + '" stroke-width="2"/><path d="M186 66 L210 70 L204 78 L184 76Z" fill="#6bb8ff" stroke="#1d241c"/>';
  }
  function tank(c) {
    var k = 't' + (++uid), w = ''; for (var i = 0; i < 7; i++) { w += '<circle cx="' + (52 + i * 22) + '" cy="116" r="8.5" fill="#262b1a" stroke="#0e1008"/><circle cx="' + (52 + i * 22) + '" cy="116" r="3" fill="#6a7048"/>'; }
    return '<defs>' + g(k, c[0], c[1]) + '</defs>' + floor(98) + '<rect x="34" y="104" width="172" height="22" rx="11" fill="#1d2113" stroke="#0e1008"/>' + w + '<path d="M40 104 L72 80 L196 80 L210 104Z" fill="url(#' + k + ')" stroke="#262b1a" stroke-width="1.2"/><path d="M72 80 L82 72 L190 72 L196 80Z" fill="' + c[2] + '" opacity=".55"/><path d="M92 80 L102 54 L160 54 L174 80Z" fill="' + c[0] + '" stroke="#262b1a" stroke-width="1.2"/><path d="M102 54 L112 48 L156 48 L160 54Z" fill="' + c[2] + '" opacity=".7"/><rect x="170" y="62" width="64" height="6" rx="2" fill="#2a2f1c" stroke="#10130a"/><rect x="228" y="60" width="9" height="10" rx="2" fill="#1d2113"/><circle cx="130" cy="60" r="6" fill="#262b1a"/><rect x="120" y="42" width="3" height="10" fill="#10130a"/>';
  }
  function destroyer(c) {
    var k = 'n' + (++uid);
    return '<defs>' + g(k, c[0], c[1]) + '</defs><ellipse cx="120" cy="128" rx="112" ry="16" fill="#12365a"/><path d="M10 124 Q60 134 120 132 Q190 134 232 122Z" fill="#1c4f80" opacity=".8"/><path d="M18 96 L40 112 L212 112 L236 90 L214 96Z" fill="url(#' + k + ')" stroke="#26303b" stroke-width="1.2"/><path d="M40 112 L212 112 L206 118 L50 118Z" fill="#363f4a"/><path d="M70 96 L84 74 L150 74 L168 96Z" fill="' + c[0] + '" stroke="#26303b"/><path d="M92 74 L102 56 L134 56 L142 74Z" fill="' + c[1] + '" stroke="#26303b"/><rect x="116" y="30" width="3" height="26" fill="#26303b"/><circle cx="118" cy="30" r="4" fill="#d8e0e8" stroke="#26303b"/><rect x="176" y="84" width="22" height="10" rx="3" fill="' + c[1] + '" stroke="#26303b"/><rect x="196" y="86" width="26" height="3" fill="#26303b"/><path d="M44 96 L64 96 L64 90 L44 90Z" fill="' + c[1] + '"/><rect x="26" y="88" width="22" height="8" fill="#363f4a"/>' + windows(104, 16, 56, 196);
  }
  function carrier(c) {
    var k = 'c' + (++uid), pl = '';
    for (var i = 0; i < 6; i++) pl += '<path d="M' + (50 + i * 24) + ' 80 l8 -3 l8 3 l-8 3z" fill="#e8edf2" stroke="#26303b"/>';
    return '<defs>' + g(k, c[0], c[1]) + '</defs><ellipse cx="120" cy="130" rx="116" ry="14" fill="#12365a"/><path d="M6 116 Q60 130 120 128 Q190 130 238 112Z" fill="#1c4f80" opacity=".8"/><path d="M10 88 L40 110 L216 110 L240 80Z" fill="url(#' + k + ')" stroke="#26303b" stroke-width="1.2"/><path d="M14 86 L236 80 L222 94 L24 100Z" fill="#59636f" stroke="#26303b"/><path d="M30 92 L226 87" stroke="#f4d34a" stroke-width="1.6" stroke-dasharray="8 6"/>' + pl + '<path d="M150 80 L156 52 L180 52 L184 80Z" fill="' + c[1] + '" stroke="#26303b"/><path d="M158 52 L162 40 L178 40 L178 52Z" fill="' + c[0] + '" stroke="#26303b"/><rect x="168" y="30" width="2.5" height="12" fill="#26303b"/><path d="M40 110 L216 110 L210 118 L52 118Z" fill="#363f4a"/>';
  }
  function sub(c) {
    var k = 's' + (++uid);
    return '<defs>' + g(k, '#3a4452', '#10151c') + '</defs><ellipse cx="120" cy="124" rx="112" ry="16" fill="#12365a"/><path d="M6 100 Q60 116 120 112 Q190 116 234 98Z" fill="#1c4f80" opacity=".65"/><path d="M18 90 Q18 74 60 72 L186 72 Q232 76 236 90 Q232 106 186 108 L60 108 Q18 106 18 90Z" fill="url(#' + k + ')" stroke="#05080c" stroke-width="1.2"/><path d="M30 82 L228 82" stroke="rgba(255,255,255,.18)" stroke-width="3"/><path d="M112 74 L116 50 L142 50 L148 74Z" fill="#2c3542" stroke="#05080c"/><rect x="128" y="38" width="3" height="14" fill="#05080c"/><path d="M122 92 L108 104 L132 104Z" fill="#242c37"/><path d="M26 82 L10 66 L24 66 L34 80Z" fill="#242c37"/><path d="M26 98 L10 114 L24 114 L34 100Z" fill="#242c37"/><circle cx="16" cy="90" r="6" fill="#10151c"/>';
  }
  function sprite(m, big) {
    var c = PAL[m.cls] || PAL.Airliner, K = m.sp, body;
    if (K === 'jumbo2') body = airliner(c, { tall: 1 }); else if (K === 'jumbo') body = airliner(c, { hump: 1 }); else if (K === 'airliner') body = airliner(c, {}); else if (K === 'narrow') body = airliner(c, { narrow: 1 });
    else if (K === 'delta') body = delta(c); else if (K === 'fighter') body = fighter(c); else if (K === 'flatwing') body = flatwing(c); else if (K === 'bomber') body = bomber(c, { eng: m.id === 'b-52h' ? 8 : 4 });
    else if (K === 'tank') body = tank(c); else if (K === 'destroyer') body = destroyer(c); else if (K === 'carrier') body = carrier(c); else body = sub(c);
    return '<svg class="hg-spr" viewBox="0 0 250 150" role="img" aria-label="' + esc(m.n) + ' sprite" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>';
  }

  /* T8dh: real-life photo slot (hangar-<id> in the site root; the shared photo guard shows the awaiting-photo placeholder until the file is added), operators, search */
  var RN = (typeof Intl !== 'undefined' && Intl.DisplayNames) ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
  function cname(c) { try { return (RN && RN.of(String(c).toUpperCase())) || String(c).toUpperCase(); } catch (e) { return String(c).toUpperCase(); } }
  function photo(m) { return '<img class="hg-ph" src="hangar-' + esc(m.slot || m.id) + '.' + 'jpg" alt="' + esc(m.n) + '" width="250" height="150" loading="lazy" decoding="async">'; }
  /* T23: the hangar floor shows each machine's Blender clay model (qa/blender/t21/creatures.py) until its real photograph is added */
  function clay(m) { var B = window.LLL_BLENDER, k = B && B.machine && B.machine[m.id]; if (!k) return '';
    return '<span class="hg-bl" aria-hidden="true" style="background-image:url(assets/t21/creature/machine/' + String(m.id).replace(/[^a-z0-9-]/gi, '_') + '.webp);background-size:' + (k[2] * 100) + '% auto"></span>'; }
  function hay(m) { return (m.n + ' ' + m.cls + ' ' + (m.origin || '') + ' ' + (m.opt || '') + ' ' + (m.opa || []).map(function (a) { return a[1]; }).join(' ') + ' ' + (m.opc || []).map(cname).join(' ')).toLowerCase(); }
  function operators(m) {
    var out = '';
    if (m.opa || m.opt) {
      var past = m.cls === 'Retired icon';
      out += '<section class="hg-ops"><h3>Airlines that ' + (past ? 'operated' : 'operate') + ' it</h3>' +
        ((m.opa && m.opa.length) ? '<ul class="hg-chips">' + m.opa.map(function (a) { return '<li><a href="aircraft-airlines.html#airlines-' + esc(a[0]) + '">' + esc(a[1]) + '</a></li>'; }).join('') + '</ul>' : '') +
        (m.opt ? '<p class="hg-optxt"><strong>Other operators (named in the lab data):</strong> ' + esc(m.opt) + '</p>' : '') +
        '<p><a href="' + esc(m.room) + '">Open the full operator list in Aircraft &amp; Airlines →</a></p></section>';
    }
    if (m.opc) {
      if (m.opc.length) out += '<section class="hg-ops"><h3>Operator countries</h3>' + ('<ul class="hg-chips hg-flags">' + m.opc.map(function (c) { return '<li><a href="research-log.html?c=' + esc(c) + '"><img src="flags/' + esc(c) + '.png" alt="" width="20" height="14" loading="lazy"> ' + esc(cname(c)) + '</a></li>'; }).join('') + '</ul>') + '<p class="sport-dim">Each country opens its Country Research Log.</p></section>';
    }
    return out;
  }
  var TABS = [['all', 'All'], ['Airliner', 'Airliners'], ['Retired icon', 'Retired icons'], ['Fighter', 'Fighters'], ['Bomber', 'Bombers'], ['Transport & helicopter', 'Transports & helicopters'], ['Tank', 'Tanks'], ['Naval vessel', 'Naval vessels']], st = 'all';
  host.innerHTML = '<div class="hg-bar" role="group" aria-label="Filter the hangar"></div><div class="hg-floor" id="hg-grid"></div><section class="hg-cmp" id="hg-cmp" aria-labelledby="hg-cmp-h"><h2 id="hg-cmp-h">Side-by-Side Hangar Comparison</h2><p>Choose any two machines. Bars are drawn on the larger of the two values.</p><div class="hg-sel"><label>Machine A <select id="hg-a"></select></label><label>Machine B <select id="hg-b"></select></label></div><div id="hg-tbl" aria-live="polite"></div></section><div class="hg-modal" id="hg-modal" hidden role="dialog" aria-modal="true" aria-labelledby="hg-title"></div>';
  var bar = host.querySelector('.hg-bar'), grid = host.querySelector('#hg-grid'), modal = host.querySelector('#hg-modal'), A = host.querySelector('#hg-a'), B = host.querySelector('#hg-b'), tbl = host.querySelector('#hg-tbl'), last = null;
  document.body.appendChild(modal); /* T15a: out of the page's stacking context, so the header no longer covers its close button */
  bar.innerHTML = TABS.map(function (t) { return '<button type="button" data-t="' + esc(t[0]) + '" aria-pressed="' + (t[0] === 'all') + '">' + t[1] + '</button>'; }).join('') + '<label class="hg-find"><span class="sr-only">Search the hangar</span><input type="search" id="hg-q" placeholder="Search name, operator or country" autocomplete="off"></label><span class="hg-count" id="hg-n" aria-live="polite"></span>';
  var byId = {}; H.forEach(function (m) { byId[m.id] = m; });
  var opts = H.map(function (m) { return '<option value="' + m.id + '">' + esc(m.n) + '</option>'; }).join(''); A.innerHTML = opts; B.innerHTML = opts; A.value = 'concorde'; B.value = 'a380-800';
  function draw() {
    var q = (document.getElementById('hg-q') || {}).value || ''; q = q.trim().toLowerCase();
    var l = H.filter(function (m) { return (st === 'all' || m.cls === st) && (!q || hay(m).indexOf(q) > -1); });
    grid.innerHTML = l.map(function (m) { return '<button type="button" class="hg-card" data-id="' + m.id + '"><span class="hg-plate lll-photo-frame">' + clay(m) + photo(m) + '</span><span class="hg-body"><span class="hg-grp">' + esc(m.cls) + '</span><b>' + esc(m.n) + '</b><small>' + (m.intro ? 'In service ' + m.intro + ' · ' : '') + esc(m.origin) + '</small></span></button>'; }).join('');
    document.getElementById('hg-n').textContent = l.length + ' on the floor';
  }
  function num(v, u) { return v == null ? NS : v.toLocaleString('en-GB') + ' ' + u; }
  function mach(v) { return v == null ? '' : ' (about Mach ' + (v / 1235).toFixed(2) + ' at altitude)'; }
  /* a field nobody has published, or that does not apply, is left out */
  function known(v) { return v != null && v !== '' && !/^(not published|not applicable|unknown)\b/i.test(String(v)); }
  /* "Steel hull; not published" keeps "Steel hull"; "Not published; outside estimates run to X" keeps the estimate */
  function tidy(v) {
    if (typeof v !== 'string') return v; v = v.replace(/^not applicable: (.)/i, function (_, c) { return c.toUpperCase(); }).replace(/\s*\([^)]*not published\)/ig, ''); var parts = v.split(/;\s*/), keep = parts.filter(function (q) { return !/not published|not applicable/i.test(q); });
    if (keep.length === parts.length || !keep.length) return v; var o = keep.join('; '); return o.charAt(0).toUpperCase() + o.slice(1);
  }
  function rows(m) { return rowsRaw(m).map(function (r) { return [r[0], tidy(r[1])]; }); }
  function rowsRaw(m) {
    var ship = m.cls === 'Naval vessel', ground = m.cls === 'Tank';
    return [['First flight', m.first || (m.cls === 'Tank' || m.cls === 'Naval vessel' ? 'Not applicable' : NS)], ['Entered service', m.intro || (m.cls === 'Airliner' ? 'Not yet in service (certification pending)' : NS)], ['Status', m.status], ['Origin', m.origin], ['Crew', m.crew], ['Top speed', num(m.speed, 'km/h') + (m.speed && !ship && !ground ? mach(m.speed) : '')], ['Range', m.range == null ? (m.rnote || (m.cls === 'Naval vessel' ? 'Not published' : NS)) : num(m.range, 'km')], [ship ? 'Displacement' : (ground ? 'Combat weight' : 'Max take-off weight'), num(m.maxw, 'tonnes')],
      ['Engines and power', m.engine], ['Main gun or armament', m.gun], ['Armour thickness', m.armour], ['Accuracy and fire control', m.fire], ['Fuel efficiency', m.fuel], ['Payload', m.payload], ['Avionics and sensors', m.avionics], ['Built', m.built ? (typeof m.built === 'number' ? m.built.toLocaleString('en-GB') : m.built) : NS]];
  }
  function open(id, cmp) {
    var m = byId[id]; if (!m) return; last = document.activeElement;
    modal.innerHTML = '<div class="hg-m"><button type="button" class="hg-x" data-x aria-label="Close">×</button><div class="hg-big lll-photo-frame">' + photo(m) + '</div><div><span class="hg-grp">' + esc(m.cls) + '</span><h2 id="hg-title">' + esc(m.n) + '</h2><p>' + esc(m.d) + '</p><dl>' + rows(m).filter(function (r) { return known(r[1]); }).map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>' + operators(m) + '<p class="hg-act"><button type="button" class="hg-btn" data-cmp="' + m.id + '">Compare this machine</button> <a class="hg-btn" href="' + m.room + '">Open in ' + (m.room.indexOf('aircraft') === 0 ? 'Aircraft &amp; Airlines' : 'Military Vehicles') + '</a></p></div></div>';
    modal.hidden = false; modal.querySelector('[data-x]').focus({ preventScroll: true });
    /* T15a: a turntable diorama model of the machine beside its photograph (WebGL only) */
    if (v3) { v3.destroy(); v3 = null; }
    if (window.LLL_C3D_LOAD) window.LLL_C3D_LOAD(function (C3) { var big = modal.querySelector('.hg-big'); if (!big || modal.hidden || !C3.available()) return;
      var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'hg-3dbtn'; bt.setAttribute('aria-pressed', 'false'); bt.textContent = 'Turn the 3D model'; big.appendChild(bt);
      bt.addEventListener('click', function () { var on = !big.classList.contains('c3d-on'); bt.setAttribute('aria-pressed', on ? 'true' : 'false'); bt.textContent = on ? 'Show photo' : 'Turn the 3D model';
        if (on) { var box = document.createElement('div'); box.className = 'hg-3d'; big.insertBefore(box, bt); big.classList.add('c3d-on'); v3 = C3.viewer(box, { machine: { sp: m.sp, cls: m.cls, id: m.id }, label: m.n + ' (diorama model, not to scale)' }); }
        else { if (v3) { v3.destroy(); v3 = null; } var b2 = big.querySelector('.hg-3d'); if (b2) b2.remove(); big.classList.remove('c3d-on'); } });
      if (C3.blender && C3.blender({ machine: { id: m.id } })) bt.click(); /* T21: the Blender clay model shows first */ });
  }
  var v3 = null;
  function close() { if (v3) { v3.destroy(); v3 = null; } modal.hidden = true; if (last && last.focus) last.focus({ preventScroll: true }); }
  function compare() {
    var a = byId[A.value], b = byId[B.value], ra = rows(a), rb = rows(b), maxes = { 4: 0 };
    function bar(v, mx) { return v == null || !mx ? '' : '<i class="hg-bar-i" style="width:' + Math.max(3, Math.round(v / mx * 100)) + '%"></i>'; }
    var num3 = [['Top speed (km/h)', 'speed'], ['Range (km)', 'range'], ['Weight (tonnes)', 'maxw']];
    var out = '<table class="hg-t"><thead><tr><th scope="col">Spec</th><th scope="col">' + esc(a.n) + '</th><th scope="col">' + esc(b.n) + '</th></tr></thead><tbody>';
    num3.forEach(function (n) { if (a[n[1]] == null && b[n[1]] == null) return; var va = a[n[1]], vb = b[n[1]], mx = Math.max(va || 0, vb || 0); out += '<tr><th scope="row">' + n[0] + '</th><td>' + (va == null ? '' : va.toLocaleString('en-GB')) + bar(va, mx) + '</td><td>' + (vb == null ? '' : vb.toLocaleString('en-GB')) + bar(vb, mx) + '</td></tr>'; });
    ra.forEach(function (r, i) { if ([4, 5, 6].indexOf(i) > -1 || (!known(r[1]) && !known(rb[i][1]))) return; out += '<tr><th scope="row">' + r[0] + '</th><td>' + (known(r[1]) ? esc(r[1]) : '') + '</td><td>' + (known(rb[i][1]) ? esc(rb[i][1]) : '') + '</td></tr>'; });
    tbl.innerHTML = out + '</tbody></table>';
  }
  bar.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (!b) return; st = b.dataset.t; [].forEach.call(bar.querySelectorAll('[data-t]'), function (x) { x.setAttribute('aria-pressed', x.dataset.t === st); }); draw(); });
  host.addEventListener('input', function (e) { if (e.target && e.target.id === 'hg-q') draw(); });
  grid.addEventListener('click', function (e) { var c = e.target.closest('.hg-card'); if (c) open(c.dataset.id); });
  modal.addEventListener('click', function (e) {
    if (e.target === modal || e.target.closest('[data-x]')) return close();
    var c = e.target.closest('[data-cmp]'); if (c) { A.value = c.dataset.cmp; if (B.value === A.value) B.value = (A.value === 'concorde' ? 'a380-800' : 'concorde'); compare(); close(); document.getElementById('hg-cmp').scrollIntoView({ block: 'start' }); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
  A.addEventListener('change', compare); B.addEventListener('change', compare);
  draw(); compare(); var h = location.hash.replace('#', ''); if (h && byId[h]) open(h);
})();
