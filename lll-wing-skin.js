/* Wing skin: each wing's pages carry the accent, roof colour and building emblem of that wing's building on the Floating Island map. */
(function () {
  'use strict';
  var P = { 1: ['#7fc6f5', '#1a3547', '☀'], 2: ['#86d4ea', '#1e3b43', '⚛'], 3: ['#7fd6dc', '#213e40', '❦'], 4: ['#96ecb9', '#1e432d', '⌘'], 5: ['#b9d690', '#333d24', '◎'], 6: ['#ffd48a', '#4b3816', '★'], 7: ['#d5c2f0', '#2e2041', '❋'], 8: ['#ebb6c8', '#40212c', '▤'], 9: ['#f3c98a', '#46351b', '✧'], 10: ['#6fa8e8', '#1d2f44', '◍'], 11: ['#8fe3c8', '#204036', '✚'], 12: ['#a2e6a8', '#214024', '⛭'], 13: ['#d3d58f', '#3c3d24', '⌛'], 14: ['#eeb0a6', '#43231e', '◇'], 15: ['#ecb2d2', '#412032', '✪'], 16: ['#9fc48c', '#2e3928', '⚔'], 17: ['#ecd57f', '#443c1d', '◆'], 18: ['#f6df9a', '#473c1a', '✈'], 19: ['#ffc674', '#4b3516', '⚑'], 20: ['#e2a6be', '#3e232e', '♪'], 21: ['#c4d9a6', '#323b26', '⚖'] };
  function mix(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function f(v) { return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); } return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  var w = parseInt(document.documentElement.getAttribute('data-lab-wing'), 10);
  if (!w) { var m = /[?&]wing=(\d+)/.exec(location.search); if (m) w = +m[1]; }
  if (!w || !P[w]) return;
  var c = P[w][0], s = P[w][1], sym = P[w][2];
  var root = document.documentElement; root.style.setProperty('--wing-color', c); root.style.setProperty('--wing-shade', s); root.style.setProperty('--wing-roof', mix(c, .3)); root.style.setProperty('--wing-wall', mix(s, .22)); root.style.setProperty('--wing-side', mix(s, -.25)); root.classList.add('lll-wing-skin');
  function build() {
    /* T9a: retired. The house emblem crowded the wing number badge; the label keeps its wing colour trim. */
    return;
    var lab = document.querySelector('.lll-wing-label'); if (!lab || lab.querySelector('.lll-wing-emblem')) return;
    var wall = mix(s, .22), side = mix(s, -.25), roof = c, roofTop = mix(c, .3);
    var svg = '<svg class="lll-wing-emblem" viewBox="0 0 60 48" width="46" height="37" aria-hidden="true" focusable="false"><ellipse cx="30" cy="44" rx="26" ry="3.5" fill="rgba(0,0,0,.4)"/>' +
      '<rect x="8" y="18" width="34" height="24" fill="' + wall + '"/><path d="M42 18 L52 13 L52 37 L42 42Z" fill="' + side + '"/>' +
      '<path d="M5 18 L12 9 L52 9 L46 18Z" fill="' + roof + '"/><path d="M5 18 L46 18 L46 21 L5 21Z" fill="' + roofTop + '" opacity=".55"/>' +
      '<rect x="12" y="25" width="7" height="7" fill="rgba(255,236,170,.75)"/><rect x="32" y="25" width="7" height="7" fill="rgba(255,236,170,.75)"/><rect x="22" y="29" width="8" height="13" fill="#0B1021"/><rect x="22" y="29" width="8" height="2" fill="' + c + '"/>' +
      '<text x="26" y="7" text-anchor="middle" font-size="9" fill="' + c + '" font-family="system-ui,sans-serif">' + sym + '</text></svg>';
    lab.insertAdjacentHTML('afterbegin', svg);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
