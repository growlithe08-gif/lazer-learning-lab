/* Leave a wing: walk back out into the city, or teleport to another wing. Used on wing-experiences.html. */
(function () {
  'use strict';
  const n = +(new URLSearchParams(location.search).get('wing')) || 0;
  const W = ["Cosmos & Astronomy", "Matter, Physics & Chemistry", "Wildlife, Fossils & Natural History", "Discovery, Computing & Innovation", "World & Cultures: 195 Nations", "Sports & Champions", "People & Legacies", "Library, Language & Connections", "At the Table", "Earth, Oceans & Climate", "Human Body, Mind & Medicine", "Engineering, Aviation & Megastructures", "Time Machine & Chronicles", "Visual Arts & World Museum of Antiquities", "Screen, Awards & Prizes", "Conquerors, Empires & Military History", "Global Brands & Industry", "Destinations & Journeys", "Motorsport, Cycling & Endurance", "Music, Theatre & Performing Arts", "Laws, Treaties & World Order"];
  const C = ["#7fc6f5", "#86d4ea", "#7fd6dc", "#96ecb9", "#b9d690", "#ffd48a", "#d5c2f0", "#ebb6c8", "#f3c98a", "#6fa8e8", "#8fe3c8", "#a2e6a8", "#d3d58f", "#eeb0a6", "#ecb2d2", "#9fc48c", "#ecd57f", "#f6df9a", "#ffc674", "#e2a6be", "#c4d9a6"];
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
