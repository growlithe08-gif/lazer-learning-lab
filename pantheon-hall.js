/* T8co: Mythology Pantheon Hall: twelve isometric tradition emblems; tapping one filters the archive below to that tradition. */
(function () {
  'use strict';
  var arch = document.getElementById('myth-archive'), T = window.LLL_MYTH_TRAD || []; if (!arch || !T.length || !window.LLL_SPR) return;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var sec = document.createElement('section'); sec.className = 'emb-hall'; sec.setAttribute('aria-labelledby', 'ph-h');
  sec.innerHTML = '<span class="emb-kick">THE PANTHEON HALL</span><h2 id="ph-h">Twelve Traditions, Twelve Emblems</h2><p>Each tradition has its own emblem on a plinth: a temple, an eagle standard, Thor&rsquo;s hammer, a pyramid and eye, a lotus, a dragon chasing a pearl, a torii gate, a ziggurat, a carved standing stone, a sword in stone, a canoe and a temple spire. Tap one to filter the archive below.</p><div class="emb-row">' + T.map(function (t) { return '<button type="button" class="emb-item" data-t="' + t.id + '">' + LLL_SPR.svg(t.id, t.n + ' emblem', '#2a2250') + '<b>' + esc(t.n) + '</b><small>' + esc(t.r) + '</small></button>'; }).join('') + '</div>';
  arch.parentNode.insertBefore(sec, arch);
  sec.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (!b) return; var chip = arch.querySelector('#mya-t [data-t="' + b.dataset.t + '"]'); if (chip) chip.click(); arch.scrollIntoView({ block: 'start' }); });
})();
