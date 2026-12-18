/* Leave a wing: walk back out into the city, or teleport to another wing. Used on wing-experiences.html. */
(function () {
  'use strict';
  const n = +(new URLSearchParams(location.search).get('wing')) || 0;
  const W = ['Cosmos', 'Time & Civilisations', 'Arts & Entertainment', 'Discovery & Innovation', 'World & Cultures', 'Sports & Champions', 'People & Legacies', 'Library & Connections'];
  const C = ['#67d7f0', '#f5b66b', '#efa5d1', '#96e9b1', '#b4d88a', '#fed583', '#d5c5ff', '#9edcf8'];
  const bar = document.createElement('nav'); bar.className = 'wing-exit'; bar.setAttribute('aria-label', 'Leave this wing');
  bar.innerHTML = '<a class="we-walk" href="city-walk.html' + (n ? '?from=' + n : '') + '">Leave the wing · walk the city</a><label>Teleport to <select class="we-tp" aria-label="Teleport to another wing"><option value="">another wing…</option>' + W.map((w, i) => '<option value="' + (i + 1) + '"' + (i + 1 === n ? ' disabled' : '') + '>' + (i + 1) + '. ' + w + '</option>').join('') + '</select></label>';
  const css = document.createElement('style');
  css.textContent = '.wing-exit{position:sticky;top:0;z-index:50;display:flex;gap:14px;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:9px clamp(12px,3vw,30px);background:#07111fee;border-bottom:1px solid #2f5470;font:600 .88rem system-ui,sans-serif}.wing-exit a{color:#ffd27a;text-decoration:none;font-weight:800}.wing-exit label{color:#bcd2e0}.wing-exit select{font:inherit;padding:6px 10px;border-radius:999px;border:1px solid #4a7a96;background:#0a1830;color:#d8ecf7}.wing-exit a:focus-visible,.wing-exit select:focus-visible{outline:3px solid #f4d57e;outline-offset:3px}';
  document.head.appendChild(css); document.body.insertBefore(bar, document.body.firstChild);
  bar.querySelector('.we-tp').addEventListener('change', e => {
    const k = +e.target.value; if (!k) return; const url = 'wing-experiences.html?wing=' + k, r = e.target.getBoundingClientRect();
    if (window.LLLPortal) window.LLLPortal.go(url, C[k - 1], r.left + r.width / 2, r.top + r.height / 2); else location.href = url;
  });
})();
