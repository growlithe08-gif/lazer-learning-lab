/* Extra map layers: Michelin restaurants, stadiums, arenas. Each has its own colour AND ring style so no two layers
   look alike and none matches the older pins (amber, gray, pink, violet, ruby, orange).
   Restaurant = white dot with a thick red ring (a "plate"); Stadium = green, bigger; Arena = blue with white edge. */
(function () {
  'use strict';
  const STADIUMS = [
   ['wembley','Wembley Stadium','London, UK',[51.556,-0.2795],'Football, rugby, concerts'],['oldtrafford','Old Trafford','Manchester, UK',[53.4631,-2.2913],'Manchester United'],
   ['anfield','Anfield','Liverpool, UK',[53.4308,-2.9608],'Liverpool FC'],['bernabeu','Santiago Bernabéu','Madrid, Spain',[40.453,-3.6883],'Real Madrid'],
   ['campnou','Camp Nou','Barcelona, Spain',[41.3809,2.1228],'FC Barcelona'],['allianz','Allianz Arena','Munich, Germany',[48.2188,11.6247],'Bayern Munich'],
   ['sansiro','San Siro','Milan, Italy',[45.4781,9.124],'AC Milan and Inter'],['stadefrance','Stade de France','Saint-Denis, France',[48.9244,2.3601],'National stadium'],
   ['maracana','Maracanã','Rio de Janeiro, Brazil',[-22.9121,-43.2302],'World Cup finals 1950 and 2014'],['azteca','Estadio Azteca','Mexico City, Mexico',[19.3029,-99.1505],'World Cup finals 1970 and 1986'],
   ['metlife','MetLife Stadium','New Jersey, USA',[40.8135,-74.0745],'NFL Giants and Jets'],['sofi','SoFi Stadium','Inglewood, USA',[33.9535,-118.3392],'NFL Rams and Chargers'],
   ['lambeau','Lambeau Field','Green Bay, USA',[44.5013,-88.0622],'NFL Packers'],['yankee','Yankee Stadium','New York, USA',[40.8296,-73.9262],'MLB Yankees'],
   ['fenway','Fenway Park','Boston, USA',[42.3467,-71.0972],'MLB Red Sox'],['dodger','Dodger Stadium','Los Angeles, USA',[34.0739,-118.24],'MLB Dodgers'],
   ['wrigley','Wrigley Field','Chicago, USA',[41.9484,-87.6553],'MLB Cubs'],['mcg','Melbourne Cricket Ground','Melbourne, Australia',[-37.82,144.9834],'Cricket and AFL'],
   ['modi','Narendra Modi Stadium','Ahmedabad, India',[23.0917,72.5975],'Cricket'],['birdsnest','Beijing National Stadium','Beijing, China',[39.9929,116.3965],'2008 Olympics'],
   ['lusail','Lusail Stadium','Lusail, Qatar',[25.4207,51.4906],'2022 World Cup final'],['tokyonat','Japan National Stadium','Tokyo, Japan',[35.678,139.7143],'2020 Olympics']
  ];
  const ARENAS = [
   ['msg','Madison Square Garden','New York, USA',[40.7505,-73.9934],'NBA Knicks, NHL Rangers'],['barclays','Barclays Center','Brooklyn, USA',[40.6826,-73.9754],'Basketball, concerts'],
   ['cryptocom','Crypto.com Arena','Los Angeles, USA',[34.043,-118.2673],'NBA Lakers, Clippers; NHL Kings'],['tdgarden','TD Garden','Boston, USA',[42.3662,-71.0621],'NBA Celtics, NHL Bruins'],
   ['united','United Center','Chicago, USA',[41.8807,-87.6742],'NBA Bulls, NHL Blackhawks'],['chase','Chase Center','San Francisco, USA',[37.768,-122.3877],'NBA Warriors'],
   ['scotia','Scotiabank Arena','Toronto, Canada',[43.6435,-79.3791],'NBA Raptors, NHL Maple Leafs'],['climate','Climate Pledge Arena','Seattle, USA',[47.6221,-122.354],'NHL Kraken, WNBA Storm'],
   ['o2','The O2 Arena','London, UK',[51.503,0.0032],'Concerts, ATP Finals (to 2024)'],['accor','Accor Arena','Paris, France',[48.8387,2.3787],'Indoor sport, concerts'],
   ['rodlaver','Rod Laver Arena','Melbourne, Australia',[-37.8218,144.9783],'Australian Open'],['sis','Singapore Indoor Stadium','Singapore',[1.3009,103.8745],'Indoor sport, concerts'],
   ['saitama','Saitama Super Arena','Saitama, Japan',[35.8947,139.6305],'Indoor sport, concerts']
  ];
  const toItems = a => a.map(r => ({ id: r[0], name: r[1], where: r[2], coords: r[3], note: r[4] }));
  const layers = [
    { id: 'restaurants', label: '🍽️ Show Michelin restaurants', note: '(white dots with a thick red ring)', css: 'rest',
      style: { fill: '#ffffff', stroke: '#e4002b', 'stroke-width': 3, r: 6 }, kind: 'Michelin restaurant',
      get items() { return (window.MICHELIN_RESTAURANTS || []).filter(r => r.coords).map(r => ({ id: r.id, name: r.name, where: r.city + ', ' + r.country, coords: r.coords, note: r.stars ? '★'.repeat(r.stars) : 'In the guide', href: 'michelin.html?restaurant=' + r.id })); } },
    { id: 'stadiums', label: '🏟️ Show stadiums', note: '(large green pins)', css: 'stad', style: { fill: '#3ddc84', stroke: '#ffffff', 'stroke-width': 1.5, r: 7 }, kind: 'Stadium', items: toItems(STADIUMS) },
    { id: 'arenas', label: '🏀 Show arenas', note: '(blue pins with a white edge)', css: 'aren', style: { fill: '#4da3ff', stroke: '#ffffff', 'stroke-width': 2.5, r: 5 }, kind: 'Arena', items: toItems(ARENAS) }
  ];
  window.LLL_MAP_LAYERS = layers; window.LLL_LAYER_ON = window.LLL_LAYER_ON || {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const find = m => { const L = layers.find(l => l.id === m.layer); return L ? [L, L.items.find(i => i.id === m.id)] : [null, null]; };
  window.lllVenueTooltip = (m, tip) => { const [L, it] = find(m); if (it) tip.text(esc(it.name) + ' — ' + esc(L.kind), true); };
  window.lllVenuePanel = m => {
    const [L, it] = find(m), panel = document.getElementById('map-info-panel'); if (!panel || !it) return;
    panel.innerHTML = '<span class="case-tag">' + esc(L.kind) + '</span><h3>' + esc(it.name) + '</h3><p class="fossil-meta"><strong>Where:</strong> ' + esc(it.where) + '</p>' +
      '<p class="fossil-meta"><strong>' + (L.id === 'restaurants' ? 'Stars' : 'Known for') + ':</strong> ' + esc(it.note) + '</p>' +
      (it.href ? '<p><a class="fly-btn primary" href="' + esc(it.href) + '">Open the profile</a></p>' : '');
  };
  window.initVenueToggles = onChange => {
    const w = document.getElementById('toggle-wonders'), host = w && w.closest('label'); if (!host) return;
    let after = host;
    layers.forEach(L => {
      const lb = document.createElement('label'); lb.className = 'map-toggle';
      lb.innerHTML = '<input type="checkbox" id="toggle-' + L.id + '"> ' + L.label + ' <span class="map-toggle-note note-' + L.css + '">' + L.note + '</span>';
      after.after(lb); after = lb;
      lb.querySelector('input').addEventListener('change', e => { window.LLL_LAYER_ON[L.id] = e.target.checked; onChange(); });
    });
  };
})();
