/* Team profile layer: one clean, full-screen profile for every team name in the league tables.
   Premier League, La Liga, Bundesliga, Serie A, Ligue 1, NBA, MLB and NFL.
   A team name (or tile, or club row) anywhere in the Sports room opens this layer instead of an inline card, so every team shows
   the same fields: city, country, home venue, founding year, honours and roster. Missing data reads "Not in the team file".
   The layer is a profile panel, so lll-profile-modal.js gives it the × / Back / Esc controls and restores the exact scroll position. */
(function () {
  'use strict';
  if (window.LLL_TEAM_PROFILE) return;
  var NS = 'Not in the team file';
  var LEAGUES = {
    pl:         { tab: 'premier-league', label: 'Premier League', sport: 'Football', season: '2026/27' },
    laliga:     { tab: 'la-liga',        label: 'La Liga',        sport: 'Football', season: '2026–27' },
    bundesliga: { tab: 'bundesliga',     label: 'Bundesliga',     sport: 'Football', season: '2026–27' },
    seriea:     { tab: 'seriea',         label: 'Serie A',        sport: 'Football', season: '2026–27' },
    ligue1:     { tab: 'ligue1',         label: 'Ligue 1',        sport: 'Football', season: '2026–27' },
    nba:        { tab: 'nba',            label: 'NBA',            sport: 'Basketball', season: '2026–27' },
    mlb:        { tab: 'mlb',            label: 'MLB',            sport: 'Baseball', season: '2026' },
    nfl:        { tab: 'nfl',            label: 'NFL',            sport: 'American football', season: '2026' }
  };
  var BY_TAB = {}; Object.keys(LEAGUES).forEach(function (k) { BY_TAB[LEAGUES[k].tab] = k; });
  var DOM_KEY = { pl: 'premierLeague', laliga: 'laLiga', bundesliga: 'bundesliga', seriea: 'serieA', ligue1: 'ligue1' };
  var EURO_KEY = { laliga: 'laliga', bundesliga: 'bundesliga', seriea: 'seriea', ligue1: 'ligue1' };
  /* names used by the championship archives for clubs that are listed here under another name */
  var HONOUR_NAMES = {
    'Barcelona': ['FC Barcelona'], 'Atlético Madrid': ['Atlético de Madrid', 'Atlético Aviación'], 'Valencia': ['Valencia CF'], 'Sevilla': ['Sevilla FC'],
    'Bayer 04 Leverkusen': ['Bayer Leverkusen'], 'SV Werder Bremen': ['Werder Bremen'],
    'Inter': ['Inter Milan', 'Ambrosiana-Inter'], 'Milan': ['AC Milan'], 'Roma': ['AS Roma']
  };
  var NFL_NOW = { 'Oakland Raiders': 'Las Vegas Raiders', 'Los Angeles Raiders': 'Las Vegas Raiders', 'Baltimore Colts': 'Indianapolis Colts',
    'St. Louis Rams': 'Los Angeles Rams', 'Washington Redskins': 'Washington Commanders', 'Washington Football Team': 'Washington Commanders' };
  var ALIASES = { 'bournemouth': 'AFC Bournemouth', 'fc barcelona': 'Barcelona', 'atletico de madrid': 'Atlético Madrid', 'valencia cf': 'Valencia', 'sevilla fc': 'Sevilla',
    'bayer leverkusen': 'Bayer 04 Leverkusen', 'werder bremen': 'SV Werder Bremen', 'fc bayern munchen': 'Bayern Munich', 'bayern munchen': 'Bayern Munich',
    'inter milan': 'Inter', 'ac milan': 'Milan', 'as roma': 'Roma', 'as monaco fc': 'AS Monaco', 'psg': 'Paris Saint-Germain', 'marseille': 'Olympique de Marseille', 'lyon': 'Olympique Lyonnais',
    'lille': 'Lille OSC', 'nice': 'OGC Nice', 'rennes': 'Stade Rennais', 'toulouse': 'Toulouse FC', 'strasbourg': 'RC Strasbourg', 'lens': 'RC Lens', 'auxerre': 'AJ Auxerre', 'angers': 'SCO Angers',
    'lorient': 'FC Lorient', 'real betis balompie': 'Real Betis', 'celta de vigo': 'Celta Vigo', 'alaves': 'Deportivo Alavés', 'deportivo alaves': 'Deportivo Alavés', 'rc celta': 'Celta Vigo',
    'rcd espanyol': 'Espanyol', 'rcd mallorca': 'Mallorca', 'athletic bilbao': 'Athletic Club', 'brighton': 'Brighton & Hove Albion', 'san diego chargers': 'Los Angeles Chargers', 'new jersey nets': 'Brooklyn Nets', 'san francisco warriors': 'Golden State Warriors', 'fort wayne pistons': 'Detroit Pistons',
    'la clippers': 'Los Angeles Clippers', 'st louis browns': 'Baltimore Orioles', 'brooklyn robins': 'Los Angeles Dodgers', 'rc deportivo': 'Deportivo La Coruña', 'ca osasuna': 'Osasuna', 'racing club': 'Racing Santander', 'spurs': 'Tottenham Hotspur', 'tottenham': 'Tottenham Hotspur',
    'man city': 'Manchester City', 'man utd': 'Manchester United', 'manchester utd': 'Manchester United', 'newcastle': 'Newcastle United', 'forest': 'Nottingham Forest', 'hull': 'Hull City' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function F() { return window.LLL_TEAM_FACTS || { teams: {}, country: {}, exceptions: {} }; }

  /* the canonical team name for a league, from any spelling used on the page */
  function resolve(lg, name) {
    var T = F().teams[lg] || {}, n = norm(name), k;
    if (T[name]) return name;
    for (k in T) if (norm(k) === n) return k;
    if (ALIASES[n] && T[ALIASES[n]]) return ALIASES[n];
    for (k in T) { var nk = norm(k); if (nk.length > 4 && n.length > 4 && (nk.indexOf(n) === 0 || n.indexOf(nk) === 0)) return k; }
    return null;
  }
  function venueRow(lg, name) {
    if (typeof LEAGUE_VENUES === 'undefined' || !LEAGUE_VENUES[lg]) return null;
    var rows = LEAGUE_VENUES[lg], n = norm(name), i;
    for (i = 0; i < rows.length; i++) if (norm(rows[i].team) === n) return rows[i];
    for (i = 0; i < rows.length; i++) { var t = norm(rows[i].team); if (t && (n.indexOf(t) >= 0 || t.indexOf(n) >= 0)) return rows[i]; }
    return null;
  }

  /* honours drawn from the archives already on the site */
  function honours(lg, name) {
    var out = { label: '', note: '', items: [], count: null };
    if (lg === 'nba' && typeof NBA_CHAMPIONS !== 'undefined') {
      out.label = 'NBA championships'; out.items = NBA_CHAMPIONS.filter(function (r) { return r.franchise === name; }).map(function (r) { return String(r.year); });
      out.note = 'Titles count for today\'s franchise; earlier team names are included.';
    } else if (lg === 'mlb' && typeof MLB_WORLD_SERIES !== 'undefined') {
      out.label = 'World Series titles'; out.items = MLB_WORLD_SERIES.filter(function (r) { return r.franchise === name; }).map(function (r) { return String(r.year); });
      out.note = 'Titles count for today\'s franchise; earlier team names are included. No series was played in 1904 or 1994.';
    } else if (lg === 'nfl' && typeof SUPER_BOWLS !== 'undefined') {
      out.label = 'Super Bowl wins'; out.items = SUPER_BOWLS.filter(function (r) { return (NFL_NOW[r.winner] || r.winner) === name; }).map(function (r) { return 'Super Bowl ' + r.sb + ' (' + String(r.played).slice(0, 4) + ')'; });
      out.note = 'Super Bowl era only (from January 1967); earlier NFL championships are not counted here.';
    } else if (DOM_KEY[lg] && window.LLL_DOMESTIC_LEAGUES) {
      var L = window.LLL_DOMESTIC_LEAGUES.leagues[DOM_KEY[lg]], names = [name].concat(HONOUR_NAMES[name] || []);
      if (L) {
        out.label = lg === 'pl' ? 'Premier League titles' : L.name + ' titles';
        out.items = L.rows.filter(function (r) { return names.indexOf(r.champion) >= 0; }).map(function (r) { return r.season; });
        out.note = lg === 'pl' ? 'Premier League seasons from 1992–93 only; earlier First Division titles are not counted here.' : 'Seasons in which the club is recorded as champion in the Domestic League Title Atlas.';
      }
    }
    out.count = out.items.length;
    return out;
  }

  /* rosters from the squad datasets already on the site */
  function roster(lg, name) {
    var R = { groups: [], manager: '', asOf: '', source: '', state: '' }, i;
    if (lg === 'pl' && typeof PL_CLUBS !== 'undefined') {
      var c = PL_CLUBS.find(function (x) { return norm(x.name) === norm(name); });
      if (c && c.players && c.players.length) {
        var nums = (window.PL_SQUAD_NUMBERS || {})[c.id] || {};
        R.groups = [{ label: 'Squad (league squad-number list)', players: c.players.map(function (p) { return [p, nums[p] || '', '']; }) }];
        R.manager = c.manager || ''; R.asOf = c.squadAsOf || ''; R.state = 'Premier League squad-number list; a dated snapshot, not a live feed.';
      }
    } else if (EURO_KEY[lg] && window.LLL_EURO && window.LLL_EURO.data[EURO_KEY[lg]]) {
      var D = window.LLL_EURO.data[EURO_KEY[lg]], cl = D.clubs.find(function (x) { return norm(x.name) === norm(name); });
      if (cl) {
        R.groups = cl.groups.map(function (g) { return { label: g.label, players: g.players.map(function (p) { return ['' + p[0], '', p[1] || '']; }) }; });
        R.manager = cl.manager || ''; R.asOf = D.squadAsOf || ''; R.source = D.squadSource || ''; R.state = 'Dated squad snapshot; shirt numbers are ' + NS + '.';
      }
    } else if (window.LLL_VERIFIED_ROSTERS && window.LLL_VERIFIED_ROSTERS.data[lg]) {
      var VD = window.LLL_VERIFIED_ROSTERS.data[lg], V = VD[name], vk;
      if (!V) for (vk in VD) if (norm(vk) === norm(name) || ALIASES[norm(vk)] === name) { V = VD[vk]; break; }
      if (V) {
        R.groups = (V.groups || []).map(function (g) { return { label: g.label, players: g.players.map(function (p) { return [p[0], p[1] && p[1] !== '—' ? p[1] : '', p[2] || '']; }) }; });
        R.manager = V.coach && V.coach !== NS ? V.coach : ''; R.asOf = V.asOf || ''; R.source = V.source || ''; R.state = V.state || '';
      }
    }
    return R;
  }

  function fact(label, value, note) {
    var has = value != null && value !== '';
    return '<div class="ltp-fact' + (has ? '' : ' ltp-missing') + '"><dt>' + esc(label) + '</dt><dd>' + esc(has ? value : NS) + (note ? '<small>' + esc(note) + '</small>' : '') + '</dd></div>';
  }

  function build(lg, name) {
    var L = LEAGUES[lg], F0 = F(), row = (F0.teams[lg] || {})[name] || [], ven = venueRow(lg, name), hon = honours(lg, name), ros = roster(lg, name);
    var city = row[1] || (ven && ven.city) || '', venue = row[2] || (ven && ven.venue) || '', founded = row[0] ? String(row[0]) : '';
    var country = F0.exceptions[name] || F0.country[lg] || '';
    var extra = [];
    if (ven && ven.capacity) extra.push('capacity ' + ven.capacity);
    if (ven && ven.opened) extra.push('opened ' + ven.opened);
    var h = '<div class="ltp-card">'
      + '<p class="ltp-eyebrow">' + esc(L.sport) + ' / ' + esc(L.label) + ' / TEAM PROFILE</p>'
      + '<h2 class="ltp-title" tabindex="-1">' + esc(name) + '</h2>'
      + '<p class="ltp-sub">' + esc(L.label) + ' · ' + esc(L.season) + (ros.manager ? ' · ' + (lg === 'nba' || lg === 'nfl' || lg === 'mlb' ? 'Head coach / manager' : 'Manager') + ': ' + (EURO_KEY[lg] ? '<button type="button" class="ltp-namebtn euro-manager" data-euro-name="' + esc(ros.manager) + '">' + esc(ros.manager) + '</button>' : esc(ros.manager)) : '') + '</p>'
      + '<dl class="ltp-facts">'
      + fact('City', city) + fact('Country', country) + fact('Home venue', venue, extra.join(' · ')) + fact('Founded', founded, row[3] || '')
      + fact(hon.label || 'Honours', hon.label ? (hon.count ? String(hon.count) : 'None recorded in the archive') : '')
      + fact('Competition', L.label + ', ' + L.season)
      + '</dl>';
    h += '<h3 class="ltp-h">Honours</h3>';
    if (hon.label && hon.count) h += '<ul class="ltp-chips">' + hon.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    else if (hon.label) h += '<p class="ltp-note">No ' + esc(hon.label.toLowerCase()) + ' are recorded for this team in the site archive.</p>';
    else h += '<p class="ltp-note">' + NS + '.</p>';
    if (hon.note) h += '<p class="ltp-fine">' + esc(hon.note) + '</p>';
    h += '<h3 class="ltp-h">Roster</h3>';
    var total = ros.groups.reduce(function (n, g) { return n + g.players.length; }, 0);
    if (total) {
      h += '<p class="ltp-note">' + total + ' players listed' + (ros.asOf ? ' · snapshot of ' + esc(ros.asOf) : '') + '. ' + esc(ros.state) + '</p>';
      ros.groups.forEach(function (g) {
        if (!g.players.length) return;
        h += '<h4 class="ltp-gh">' + esc(g.label) + ' <span>(' + g.players.length + ')</span></h4><ul class="ltp-roster">'
          + g.players.map(function (p) { return '<li><span class="ltp-no">' + esc(p[1] || '–') + '</span><span class="ltp-nm">' + (EURO_KEY[lg] ? '<button type="button" class="ltp-namebtn euro-player" data-euro-name="' + esc(p[0]) + '">' + esc(p[0]) + '</button>' : esc(p[0])) + '</span>' + (p[2] ? '<span class="ltp-pos">' + esc(p[2]) + '</span>' : '') + '</li>'; }).join('') + '</ul>';
      });
      if (ros.source) h += '<p class="ltp-fine">Source: <a href="' + esc(ros.source) + '" target="_blank" rel="noopener noreferrer">' + esc(ros.source.replace(/^https?:\/\//, '').split('/')[0]) + ' ↗</a></p>';
    } else h += '<p class="ltp-note">' + (lg === 'pl' && !(typeof PL_CLUBS !== 'undefined' && PL_CLUBS.some(function (x) { return norm(x.name) === norm(name); })) ? 'Not in the 2026/27 Premier League, so no current squad is listed.' : 'Roster: ' + NS + '.') + '</p>';
    if (lg === 'pl' || EURO_KEY[lg]) h += '<h3 class="ltp-h">Notable former players</h3><div class="ltp-former" data-club="' + esc(name) + '"><p class="ltp-note">Loading…</p></div>';
    h += '<p class="ltp-fine ltp-src">Founding year and, for the continental leagues, city and ground are the club\'s own recorded details; venues for the Premier League and the North American leagues come from the site\'s home-ground list (Wikipedia stadium pages, October 2026). Honours come from the Lab\'s championship archives.</p></div>';
    return h;
  }

  /* T18: notable former players for football clubs, from the Wikidata club file (club-facts.js, CC0): players whose recorded spells at the club have all ended,
     ranked by how widely their Wikipedia articles are translated. Appearances and goals per club are not in that file, so they read Not in the team file. */
  var cfLoading = null;
  function clubFacts() {
    if (window.LLL_CLUB_FACTS) return Promise.resolve(window.LLL_CLUB_FACTS);
    return cfLoading || (cfLoading = new Promise(function (res) { var sc = document.createElement('script'); sc.src = 'club-facts.js'; sc.onload = function () { res(window.LLL_CLUB_FACTS || null); }; sc.onerror = function () { res(null); }; document.head.appendChild(sc); }));
  }
  function fillFormer(root) {
    var box = root.querySelector('.ltp-former'); if (!box) return;
    clubFacts().then(function (F) {
      var nm = box.getAttribute('data-club'), q = F && (F.names[nm] || F.names[Object.keys(F.names).filter(function (k) { return norm(k) === norm(nm); })[0]]), c = q && F.clubs[q];
      if (!c) { box.innerHTML = '<p class="ltp-note">' + NS + '.</p>'; return; }
      var thisYear = 2026, past = (c.p || []).filter(function (p) { return p[1].length && p[1].every(function (s) { return s[1] != null && s[1] < thisYear; }); }).slice(0, 12);
      if (!past.length) { box.innerHTML = '<p class="ltp-note">' + NS + '.</p>'; return; }
      var yrs = function (s) { return s[0] === s[1] ? String(s[0]) : (s[0] || '?') + '–' + s[1]; };
      box.innerHTML = '<table class="ltp-former-t"><thead><tr><th scope="col">Player</th><th scope="col">Years at the club</th></tr></thead><tbody>'
        + past.map(function (p) { return '<tr><td><a href="people.html#q/' + encodeURIComponent(p[0]) + '">' + esc(p[0]) + '</a></td><td>' + esc(p[1].map(yrs).join(', ')) + '</td></tr>'; }).join('')
        + '</tbody></table><p class="ltp-fine">Players and years at the club: Wikidata (CC0), read 10 December 2026, ranked by the number of Wikipedia language editions with an article on the player. Club appearances and goals are ' + NS + '.</p>';
    });
  }

  var panel;
  function ensure() {
    if (panel && document.body.contains(panel)) return panel;
    panel = document.createElement('div'); panel.id = 'lll-team-detail'; panel.className = 'lll-team-detail'; panel.hidden = true;
    panel.setAttribute('aria-label', 'Team profile');
    document.body.appendChild(panel); return panel;
  }
  function open(lg, name) {
    if (!LEAGUES[lg]) return false;
    var canon = resolve(lg, name);
    if (!canon) return false;
    var el = ensure(); el.innerHTML = build(lg, canon); el.dataset.team = canon; el.dataset.league = lg;
    fillFormer(el);
    el.scrollIntoView();
    return true;
  }

  function activeLeague() {
    var b = document.querySelector('#sports-tabs button.active, #sports-tabs button[aria-selected="true"]');
    return b ? BY_TAB[b.dataset.id] || null : null;
  }
  function clickGuard(e) {
    var t = e.target; if (!t || !t.closest) return;
    var hit = t.closest('[data-open-team],[data-league-team],.pl-club-button[data-club],summary'), lg = null, name = '';
    if (!hit || !hit.closest('#sports-room, #sports-panel, #world-championships')) return;
    if (hit.tagName === 'SUMMARY') {
      var d = hit.parentElement; if (!d || !d.classList.contains('euro-club')) return;
      lg = activeLeague(); name = (hit.textContent.split(' · ')[0] || '').trim();
    } else if (hit.dataset.openTeam != null) { lg = hit.dataset.lllLeague || activeLeague(); name = hit.dataset.openTeam; }
    else if (hit.dataset.leagueTeam != null) { lg = activeLeague(); name = hit.dataset.leagueTeam; }
    else { lg = 'pl'; var c = typeof PL_CLUBS !== 'undefined' && PL_CLUBS.find(function (x) { return x.id === hit.dataset.club; }); name = c ? c.name : (hit.textContent || '').replace(/📷.*/, '').trim(); }
    if (!lg || !LEAGUES[lg] || !resolve(lg, name)) return;   // unknown club: leave the page's own handler alone
    e.preventDefault(); e.stopImmediatePropagation();
    open(lg, name);
  }
  document.addEventListener('click', function (e) {          // manager and player names in a continental club open their own card
    var b = e.target.closest && e.target.closest('#lll-team-detail [data-euro-name]'); if (!b) return;
    var lg = b.closest('#lll-team-detail').dataset.league;
    if (EURO_KEY[lg] && typeof window.openAthlete === 'function') { e.preventDefault(); window.openAthlete(EURO_KEY[lg], b.dataset.euroName); }
  });
  document.addEventListener('click', clickGuard, true);
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.tagName === 'SUMMARY' && e.target.parentElement && e.target.parentElement.classList.contains('euro-club')) { e.preventDefault(); clickGuard(e); }
  }, true);

  /* plain club names in league tables (the La Liga and Premier League tables) become buttons */
  function linkTables(root) {
    (root || document).querySelectorAll('table').forEach(function (t) {
      if (t.dataset.lllTeamLinked === (t.rows.length + '')) return;
      var head = t.rows[0] ? [].map.call(t.rows[0].cells, function (c) { return c.textContent.trim(); }).join('|') : ''; if (!/(^|\|)(Club|Team)(\||$)/i.test(head)) return;
      var wc = t.closest('#world-championships'), on = wc && wc.querySelector('[data-world-sport].active');
      var lg = t.classList.contains('pl-table') ? 'pl' : (on && on.dataset.worldSport === 'la-liga' ? 'laliga' : null); if (!lg) return;
      t.dataset.lllTeamLinked = t.rows.length + '';
      [].forEach.call(t.querySelectorAll('tbody tr'), function (tr) {
        var cell = [].find.call(tr.cells, function (c) { return resolve(lg, c.textContent.trim()); });
        if (!cell || cell.querySelector('button')) return;
        var nm = cell.textContent.trim();
        cell.innerHTML = '<button type="button" class="ally-chip ltp-link" data-open-team="' + esc(nm) + '" data-lll-league="' + lg + '" title="Open ' + esc(nm) + ' team profile">' + esc(nm) + '</button>';
      });
    });
  }
  /* a defunct franchise has no current-team profile: show it as plain text rather than a button that does nothing */
  function demote() {
    var lg = activeLeague(); if (!lg) return;
    [].forEach.call(document.querySelectorAll('#sports-panel button[data-open-team]'), function (b) {
      if (b.dataset.lllLeague || resolve(lg, b.dataset.openTeam)) return;
      var s = document.createElement('span'); s.className = 'ally-chip ltp-static'; s.innerHTML = b.innerHTML; s.title = 'Former franchise: no current-team profile';
      b.replaceWith(s);
    });
  }
  function boot() {
    linkTables(); demote();
    new MutationObserver(function () { linkTables(); demote(); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.LLL_TEAM_PROFILE = { open: open, resolve: resolve, leagues: LEAGUES, build: build };
})();
