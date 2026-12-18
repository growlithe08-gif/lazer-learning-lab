/* Landing chops on passport.html: a unique SVG chop per country, saved on this device when you land. */
(function () {
  'use strict';
  var X = window.LLLX, g = document.getElementById('chop-grid'); if (!X || !g) return;
  function render() {
    var ch = X.chops(), keys = Object.keys(ch).sort(function (a, b) { return ch[a].name.localeCompare(ch[b].name); });
    document.getElementById('chops-intro').innerHTML = keys.length ? keys.length + ' landing chop' + (keys.length === 1 ? '' : 's') + '. Each one is drawn just for its country. <a href="departures.html">Fly somewhere new</a>.' : 'No landing chops yet. Fly to a country from <a href="departures.html">Departures</a> and land there to earn its custom chop.';
    g.innerHTML = keys.map(function (k) { var c = ch[k]; return '<figure class="chop-item"><div>' + X.chopSVG(k, c.name, c.iata, c.date, 'p' + k) + '</div><figcaption><strong>' + X.esc(c.name) + '</strong><br><small>' + X.esc(c.iata) + ' · ' + X.esc(c.date) + (c.visits > 1 ? ' · ' + c.visits + ' landings' : '') + ' · <a href="airport-terminal.html?code=' + X.esc(k) + '">Roam airport</a></small></figcaption></figure>'; }).join('');
  }
  render(); document.addEventListener('lllx:change', render);
})();
