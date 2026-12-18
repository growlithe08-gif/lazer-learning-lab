/* Sports room isolation (20 Nov 2026).
   One sport open at a time: the tab you pick decides which season blocks, dossiers, research rooms,
   comparison presets and career notes are shown. Nothing from another sport stays on screen.
   The tabs and their panel now sit directly under the hero instead of ~8,000px down the page. */
(function () {
  'use strict';
  var KEYS = [
    [/olympic/i, 'olympics'], [/world cup/i, 'worldcup'], [/nfl/i, 'nfl'], [/premier/i, 'pl'], [/la liga/i, 'laliga'], [/bundesliga/i, 'bundesliga'], [/serie a/i, 'seriea'], [/ligue 1/i, 'ligue1'], [/formula|f1/i, 'f1'],
    [/rally/i, 'wrc'], [/nba/i, 'nba'], [/mlb/i, 'mlb'], [/tour de/i, 'tdf'], [/motogp/i, 'motogp'],
    [/cricket/i, 'cricket'], [/chess/i, 'chess'], [/tennis/i, 'tennis'], [/bracket/i, 'brackets']
  ];
  var CARD_KEYS = [
    [/world series|world baseball|\bmlb\b/i, ['mlb']], [/super bowl|\bnfl\b/i, ['nfl']],
    [/\bnba\b|fiba|basketball|wnba/i, ['nba']], [/formula 1|formula one|\bf1\b/i, ['f1']], [/motogp/i, ['motogp']],
    [/tour de france/i, ['tdf']], [/rally|wrc/i, ['wrc']], [/cricket|t20|\bipl\b|ashes/i, ['cricket']], [/chess/i, ['chess']],
    [/olympic/i, ['olympics']], [/fifa world cup|world cup/i, ['worldcup']],
    [/la liga|laliga/i, ['laliga']], [/bundesliga/i, ['bundesliga']], [/serie a/i, ['seriea']], [/ligue 1/i, ['ligue1']],
    [/champions league|premier league|fa cup|uefa|euro|copa|football/i, ['pl']]
  ];
  var HUB = { 'continental-hall': ['pl', 'worldcup'], 'domestic-league-atlas': ['pl'], 'f1-team-garage': ['f1'],
    'circuits-stadiums': ['f1'], 'f1-circuit-results': ['f1'], 'motogp-heritage': ['motogp'] };
  var CMP = { f1: 'f1', motogp: 'moto', pl: 'football', nba: 'basketball', mlb: 'baseball', nfl: 'nfl', wrc: 'wrc', tdf: 'tdf', worldcup: 'worldcup', laliga: 'laliga', bundesliga: 'bundesliga', seriea: 'seriea', ligue1: 'ligue1', cricket: 'cricket', chess: 'chess', tennis: 'tennis' };
  var CAREER = { f1: /formula 1/i, motogp: /motogp/i, pl: /football/i, nba: /nba/i, mlb: /mlb/i, nfl: /nfl|american football/i, wrc: /rally/i, tdf: /cycling|tour/i };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function show(el, on) { if (!el) return; if (on) el.removeAttribute('data-iso-hidden'); else el.setAttribute('data-iso-hidden', ''); }

  var style = document.createElement('style');
  style.textContent = '[data-iso-hidden]{display:none!important}' +
    '#sports-room{max-width:1280px;margin:0 auto;padding:18px 22px 6px}' +
    '#sports-room .sports-record-intro{margin:0 0 14px;padding:18px 24px}#site-primary>#main-content.hero{padding:34px 22px 26px!important;min-height:0!important}#site-primary>#main-content.hero h1{margin-bottom:10px}#compare-mode .lll-cmp-bar select,#compare-mode .lll-cmp-bar label{display:none}' +
    '.lll-archive-tools{max-width:1280px;margin:18px auto;padding:0 22px}' +
    '.lll-archive-tools>summary{cursor:pointer;padding:14px 18px;border:1px solid var(--lll-line,#ffffff24);border-radius:14px;font-weight:700;background:#ffffff0a}' +
    '.lll-archive-tools[open]>summary{margin-bottom:12px}' +
    '.lll-sr-more{max-width:1280px;margin:10px auto 18px;padding:0 22px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}' +
    '.lll-sr-more b{font-size:.74rem;letter-spacing:.14em;text-transform:uppercase;opacity:.75;margin-right:4px}' +
    '.lll-sr-more a{padding:8px 14px;border:1px solid var(--lll-line,#ffffff33);border-radius:999px;text-decoration:none;font-size:.88rem}' +
    '.lll-sr-more a:hover,.lll-sr-more a:focus-visible{background:#ffffff1c}';
  style.textContent+='@media(max-width:640px){.lll-sr-more{flex-wrap:nowrap;overflow-x:auto;padding:0 16px 6px;margin:6px auto 10px;scrollbar-width:thin}.lll-sr-more a{white-space:nowrap;flex:none}#site-primary>#main-content.hero{padding:22px 16px 18px!important}#site-primary>#main-content.hero h1{font-size:clamp(2rem,10vw,2.8rem)}#sports-room{padding:12px 14px 4px}#sports-room .sports-record-intro{padding:14px 16px}}';document.head.appendChild(style);

  function activeKey() {
    var t = $('#sports-tabs .week-tab.active') || $('#sports-tabs .active');
    var label = t ? t.textContent : '';
    for (var i = 0; i < KEYS.length; i++) if (KEYS[i][0].test(label)) return KEYS[i][1];
    return 'olympics';
  }

  var built = false;
  function build() {
    if (built) return true;
    var tabs = $('#sports-tabs'), panel = $('#sports-panel');
    if (!tabs || !panel) return false;
    built = true;
    var host = $('#site-primary') || document.body;
    var room = document.createElement('section');
    room.id = 'sports-room';
    room.setAttribute('aria-label', 'Sport room');
    var intro = $('.sports-record-intro');
    if (intro) room.appendChild(intro);
    room.appendChild(tabs);
    room.appendChild(panel);
    var note = panel.nextElementSibling;
    if (note && note.classList.contains('fossil-note')) room.appendChild(note);
    var pav = $('.sports-championship-switcher');
    var after = $('#sports-research-rooms');
    var ref = (pav && pav.closest('.wrap')) || (pav) || null;
    // Place the room straight after the "Match night / Global atlas" link rows, before the research hub
    host.insertBefore(room, after || host.children[6] || null);
    if (pav) show(pav, false);               // duplicate of the tabs: merged
    // archive tools: group the all-sport directories in one closed disclosure
    if (!window.LLL_ROOM_SPORT) {
    var det = document.createElement('details');
    det.className = 'lll-archive-tools';
    det.innerHTML = '<summary>All-sports archive tools · global championship hall, grand sports complex, athlete hall</summary>';
    ['world-championships', 'sports-complex', 'athlete-directory'].forEach(function (id) { var e = document.getElementById(id); if (e) det.appendChild(e); });
    var foot = $('.museum-continue') || $('.lll-trails-bridge') || $('.lll-site-footer');
    if (foot && foot.parentNode) foot.parentNode.insertBefore(det, foot); else host.appendChild(det);
    }
    // one slim "more rooms" row replaces the photo-atlas pill, the 7-button ribbon, the atlas link and the match-night row
    var more = document.createElement('nav');
    var ROOM = !!window.LLL_ROOM_SPORT;
    more.className = 'lll-sr-more';
    more.setAttribute('aria-label', 'More sports rooms');
    more.innerHTML = '<b>Rooms</b>' + [
      ['wing-experiences.html?wing=6', 'Stadium Explorer'], ['wing-experiences.html?wing=6', 'Championship Pavilion'], ['wing-experiences.html?wing=6', 'Dynasty Hall'],
      ['wing-experiences.html?wing=6', 'Compare teams'], ['f1.html', 'F1 Garage'], ['f1.html', 'Driver Career Archive'],
      ['f1.html#vh-f1', 'Drive a circuit'], ['wing-experiences.html?wing=6', 'Match night'], ['immersive-visits.html?place=wembley', 'Wembley'],
      ['wing-experiences.html?wing=6', 'Photo Atlas'], ['wing-experiences.html?wing=6', 'Global Atlas · 39 competitions'],
      ['wing-experiences.html?wing=6', 'Command Centre'], ['boxing-championship.html', 'World Boxing']
    ].map(function (r) { return '<a href="' + r[0] + '">' + r[1] + '</a>'; }).join('');
    var heroEl = $('#main-content');
    if (!ROOM) host.insertBefore(more, heroEl || room);
    if (ROOM) ['world-championships', 'sports-complex', 'athlete-directory'].forEach(function (id) { show(document.getElementById(id), false); });
    ['.sports30-inline-nav', '.sports-master-ribbon'].forEach(function (s) { show($(s), false); });
    $$('#site-primary > .wrap').forEach(function (w) {
      if (/Global Championship Atlas|Match night/.test(w.textContent) && !w.querySelector('#f1-current-season')) show(w, false);
    });
    return true;
  }

  function apply() {
    if (!build()) return;
    var k = activeKey();
    document.documentElement.setAttribute('data-sport', k);

    // 0) shared rows: F1-only links and the hero line follow the open sport
    $$('.lll-sr-more a').forEach(function (a) { var h = a.getAttribute('href') || ''; if (/f1-|circuits-stadiums/.test(h)) show(a, k === 'f1'); });
    var hp = $('#main-content p');
    if (hp) {
      if (!hp.dataset.orig) hp.dataset.orig = hp.textContent;
      var nm = { olympics: 'the Olympic Games', worldcup: 'the FIFA World Cup', nfl: 'the NFL', pl: 'the Premier League', f1: 'Formula 1', wrc: 'the World Rally Championship', nba: 'the NBA', mlb: 'Major League Baseball', tdf: 'the Tour de France', motogp: 'MotoGP', cricket: 'cricket', chess: 'chess', tennis: 'tennis', brackets: 'knockout brackets' , laliga: 'La Liga', bundesliga: 'the Bundesliga', seriea: 'Serie A', ligue1: 'Ligue 1', efl: 'the English Football League'}[k];
      hp.textContent = k === 'brackets' ? 'Completed knockout brackets with every score, across the sports we cover.' : 'Champions, results and records for ' + nm + '.';
    }
    $$('#site-primary > .wrap').forEach(function (w) { if (/Olympic data covers/.test(w.textContent)) show(w, false); });
    // 1) season blocks
    show($('#f1-current-season'), k === 'f1');
    show($('#motogp-current-season'), k === 'motogp');
    show($('#motogp-current-teams'), k === 'motogp');

    // 2) F1 gallery: only the F1 tabs, never the all-competition grid
    var exp = $('#lll-sports-expansion');
    show(exp, k === 'f1');
    if (exp && k === 'f1') {
      var hero = $('.lls-hero', exp); show(hero, false);
      $$('.lls-tabs button, .lls-tabs a', exp).forEach(function (b) {
        var isChamp = /^\s*championships\s*$/i.test(b.textContent);
        show(b, !isChamp);
      });
      var cur = $$('.lls-tabs [aria-selected="true"], .lls-tabs .active', exp)[0];
      if (!cur || /^\s*championships\s*$/i.test(cur.textContent)) {
        var f1tab = $$('.lls-tabs button, .lls-tabs a', exp).filter(function (b) { return /2026 f1 grid/i.test(b.textContent); })[0];
        if (f1tab) f1tab.click();
      }
      show($('.lls-controls', exp), false);
    }

    // 3) championship dossiers: only cards of this sport (Brackets shows all)
    var dos = $('#sports-recent-championship-profiles');
    if (dos) {
      var vis = 0;
      $$('article.scr-card', dos).forEach(function (c) {
        var keys = ['brackets'];
        for (var i = 0; i < CARD_KEYS.length; i++) if (CARD_KEYS[i][0].test(c.textContent)) { keys = keys.concat(CARD_KEYS[i][1]); break; }
        var on = keys.indexOf(k) > -1; show(c, on); if (on) vis++;
      });
      show(dos, vis > 0);
    }

    // 4) research hub: only this sport's rooms
    var hub = $('#sports-research-rooms');
    if (hub) {
      var hv = 0;
      $$('.sports-archive-rooms-grid > *', hub).forEach(function (c) {
        var a = c.matches('a') ? c : c.querySelector('a'); var href = a ? a.getAttribute('href') || '' : '';
        var name = href.replace(/\.html.*$/, '').replace(/^.*\//, '');
        var keys = HUB[name]; var on = !!keys && keys.indexOf(k) > -1; show(c, on); if (on) hv++;
      });
      show(hub, hv > 0);
    }
    // loose link rows ("Match night", "Lights out & pit stop", "Drive the season")
    $$('main a[href*="pit-stop"], main a[href*="circuits-stadiums"]').forEach(function (a) {
      if (a.closest('#sports-research-rooms')) return;
      show(a, k === 'f1');
    });

    // 5) comparison: preset to the open sport, hidden where no comparison exists
    var cm = $('#compare-mode');
    if (cm) {
      var want = CMP[k]; show(cm, !!want);
      var sel = $('select', cm);
      if (sel && want && sel.value !== want) { sel.value = want; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    }

    // 6) career reference: only this sport's note
    var cr = $('#sports-career-reference');
    if (cr) {
      var rx = CAREER[k], cv = 0;
      $$('section.lll-reveal', cr).forEach(function (s) { var h = $('h3', s); var on = !!rx && !!h && rx.test(h.textContent); show(s, on); if (on) cv++; });
      show(cr, cv > 0);
    }
  }

  function init() {
    apply();
    var tabs = $('#sports-tabs');
    if (tabs) tabs.addEventListener('click', function () { setTimeout(apply, 60); });
    window.addEventListener('hashchange', function () { setTimeout(apply, 80); });
    // late-rendering blocks (season snapshots, directories) finish after load; re-apply a few times
    [400, 1200, 2600].forEach(function (t) { setTimeout(apply, t); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.addEventListener('load', function () { setTimeout(apply, 50); });
})();
