/* Avatar Customizer: renders into any element with data-lllx-avatar. The choice is saved once and used in every Explorer Game Mode room. */
(function () {
  'use strict';
  var X = window.LLLX; if (!X) return;
  function mount(host) {
    host.classList.add('lllx');
    host.innerHTML = '<div class="lllx-av"><canvas width="400" height="460" aria-label="Your explorer preview"></canvas><div class="lllx-av-controls"></div></div><p class="lllx-msg" role="status" aria-live="polite"></p>';
    var cv = host.querySelector('canvas'), ctl = host.querySelector('.lllx-av-controls'), msg = host.querySelector('.lllx-msg'), tick = 0, dir = 1;
    function preview() { var c = cv.getContext('2d'); c.clearRect(0, 0, 400, 460); plinth(c); c.save(); X.drawAvatar(c, 200 + 0, 400, 5.2, X.getAvatar(), 0, dir); c.restore();  if (v3 && v3.set) v3.set(X.getAvatar()); }
    /* T23: the preview is the Blender clay explorer (explorer-core.js avatar sheets); it redraws once the sheets have loaded */
    var v3 = null; document.addEventListener('lllx:sprites', function () { if (cv.isConnected) preview(); });
    function plinth(c) { /* T14: museum plinth under a warm key light */
      var S = window.LLL_STUDIO, kg = c.createRadialGradient(120, 60, 10, 120, 60, 420); kg.addColorStop(0, 'rgba(255,227,176,.16)'); kg.addColorStop(1, 'rgba(255,227,176,0)'); c.fillStyle = kg; c.fillRect(0, 0, 400, 460);
      var pg = c.createLinearGradient(0, 396, 0, 440); pg.addColorStop(0, '#2a3560'); pg.addColorStop(1, '#141a2e'); c.fillStyle = pg; c.beginPath(); c.ellipse(200, 412, 130, 26, 0, 0, 6.2832); c.fill();
      c.strokeStyle = 'rgba(216,180,106,.55)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(200, 404, 130, 24, 0, Math.PI, 6.2832); c.stroke();
      if (S) S.contact(c, 200, 404, 92, 16, .5);
    }
    function chips(label, key, list) {
      var cur = X.getAvatar()[key];
      return '<fieldset><legend>' + label + '</legend><div class="lllx-chips">' + list.map(function (o) { return '<button type="button" class="lllx-chip" data-k="' + key + '" data-v="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '">' + X.esc(o[1]) + '</button>'; }).join('') + '</div></fieldset>';
    }
    function swatches(label, key, list, names) {
      var cur = X.getAvatar()[key];
      return '<fieldset><legend>' + label + '</legend><div class="lllx-chips">' + list.map(function (c, i) { var col = Array.isArray(c) ? c[0] : c; return '<button type="button" class="lllx-sw" data-k="' + key + '" data-v="' + i + '" style="background:' + col + '" aria-label="' + (names ? names[i] : label + ' ' + (i + 1)) + '" aria-pressed="' + (cur === i) + '"></button>'; }).join('') + '</div></fieldset>';
    }
    function build() {
      ctl.innerHTML = swatches('Skin tone', 'skin', X.SKINS) + chips('Hair style', 'hair', X.OPTIONS.hair) + swatches('Hair colour', 'hairColor', X.HAIRC) + chips('Hat', 'hat', X.OPTIONS.hat) + chips('Outfit style', 'outfit', X.OPTIONS.outfit) + swatches('Colour palette', 'color', X.COLORS) + chips('Explorer badge or accessory', 'badge', X.OPTIONS.badge) +
        '<div class="lllx-bar"><button type="button" class="lllx-btn" data-act="flip">↔ Turn around</button><button type="button" class="lllx-btn" data-act="random">🎲 Surprise me</button></div>';
      preview();
    }
    ctl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.act === 'flip') { dir = -dir; preview(); return; }
      if (b.dataset.act === 'random') { var r = function (n) { return Math.floor(Math.random() * n); }; X.setAvatar({ skin: r(6), hair: X.OPTIONS.hair[r(5)][0], hairColor: r(8), hat: X.OPTIONS.hat[r(5)][0], outfit: X.OPTIONS.outfit[r(4)][0], color: r(8), badge: X.OPTIONS.badge[r(6)][0] }); build(); msg.textContent = 'New look saved.'; return; }
      var k = b.dataset.k, v = b.dataset.v; X.setAvatar((function (o) { o[k] = /^(skin|hairColor|color)$/.test(k) ? +v : v; return o; })({}));
      build(); var again = ctl.querySelector('[data-k="' + k + '"][data-v="' + v + '"]'); if (again) again.focus(); msg.textContent = 'Saved on this device. Your explorer will look like this in every room.';
    });
    build();
  }
  document.querySelectorAll('[data-lllx-avatar]').forEach(mount);
  X.mountAvatar = mount;
})();
