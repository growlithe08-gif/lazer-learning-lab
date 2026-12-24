/* T34: "The Land of ..." shows the country's own outline, as it sits on the map, in place of a landscape photo.
   Data: country-shapes-data.js (scripts/t34/gen_country_shapes.py, Natural Earth 1:50m, public domain).
   lllCountryShape(code, name) returns the figure's HTML, or '' when no outline is on record. */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  let worldPath = null;
  const world = S => worldPath || (worldPath = S.world + Object.values(S.c).map(c => c.loc).join(''));
  const nice = v => { const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * p; };
  const deg = (v, pos, neg) => Math.abs(v).toFixed(1) + '°\u00a0' + (v >= 0 ? pos : neg);
  const fmt = n => n >= 1000 ? n.toLocaleString('en-GB') : String(n);
  let uid = 0;
  window.lllCountryShape = function (code, name) {
    const S = window.LLL_COUNTRY_SHAPES, c = S && S.c[String(code || '').toUpperCase()];
    if (!c) return '';
    const id = 'lcs' + (++uid), N = esc(name || c.n), R = c.rg;
    const V = R || c, pad = R ? 0 : 14, vw = V.w + pad * 2, vh = V.h + pad * 2 + 22;
    const km = nice(V.w * V.km * 0.28), bar = km / V.km;
    const loc = `<svg class="lcs-loc" viewBox="0 0 240 120" role="img" aria-label="Where ${N} is on the world map">
      <rect width="240" height="120" rx="6" class="lcs-loc-sea"/><path d="${world(S)}" class="lcs-loc-land"/>
      <path d="${c.loc}" class="lcs-loc-hit"/>${c.tiny ? `<circle cx="${c.cx}" cy="${c.cy}" r="4.5" class="lcs-loc-dot"/><circle cx="${c.cx}" cy="${c.cy}" r="5.5" class="lcs-loc-ring"/>` : ''}</svg>`;
    return `<figure class="lll-country-shape" data-country="${esc(code)}">
      <div class="lcs-stage">
        <svg class="lcs-shape" viewBox="${-pad} ${-pad} ${vw.toFixed(1)} ${vh.toFixed(1)}" role="img" aria-labelledby="${id}-t">
          <title id="${id}-t">Outline of ${N} as it sits on the map</title>
          <defs>
            <linearGradient id="${id}-g" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#f1d79c"/><stop offset=".55" stop-color="#d8b46a"/><stop offset="1" stop-color="#9c7536"/></linearGradient>
            <pattern id="${id}-d" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" class="lcs-dot"/></pattern>
            <filter id="${id}-s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3.5" stdDeviation="3.2" flood-color="#000" flood-opacity=".55"/></filter>
          </defs>
          ${R ? `<clipPath id="${id}-c"><rect width="${R.w}" height="${R.h}" rx="6"/></clipPath>
          <g clip-path="url(#${id}-c)"><rect width="${R.w}" height="${R.h}" class="lcs-sea"/><path d="${R.nb}" class="lcs-nb"/>
          <path d="${R.t}" class="lcs-land" fill="url(#${id}-g)"/><circle cx="${R.x}" cy="${R.y}" r="9" class="lcs-pin"/></g>`
      : `<rect x="${-pad}" y="${-pad}" width="${vw.toFixed(1)}" height="${vh.toFixed(1)}" fill="url(#${id}-d)"/>
          <path d="${c.p}" class="lcs-land" fill="url(#${id}-g)" filter="url(#${id}-s)" pathLength="1"/>
          <path d="${c.p}" class="lcs-edge" pathLength="1"/>`}
          <g class="lcs-scale" transform="translate(${R ? 8 : 0} ${(V.h + 16).toFixed(1)})"><path d="M0 0H${bar.toFixed(1)}M0 -3V3M${bar.toFixed(1)} -3V3"/><text x="${(bar + 6).toFixed(1)}" y="3.5">${fmt(km)} km</text></g>
        </svg>
        ${loc}
      </div>
      <figcaption><strong>${N} on the map</strong> <span>Centred near ${deg(c.lat, 'N', 'S')}, ${deg(c.lon, 'E', 'W')}.${R ? ` ${N} is too small to draw on its own at this scale, so it is shown with its neighbours, ringed in gold.` : ''}${c.far ? ` Distant islands and overseas areas (${c.far}) are left off the outline; the small map shows them.` : ''}</span>
      <small>Outline from Natural Earth (1:${c.src === '10m' ? '10' : '50'} million), drawn true to shape at its own latitude. North is up.</small></figcaption>
    </figure>`;
  };
})();
