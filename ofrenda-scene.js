/* Builds the three-tier ofrenda on the In Memoriam page. Portraits come from the exhibition data. */
(function () {
  'use strict';
  const host = document.getElementById('ofrenda-scene'); if (!host) return;
  const people = (window.LLL_MEMORIAM_2026 || []).slice(0, 9);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const initials = n => n.split(/\s+/).map(w => w[0]).slice(0, 2).join('');
  const colours = ['#e0368a', '#ff9a1f', '#2fb7a6', '#7a4ad8', '#f2c230', '#d9402a', '#3b8fe0'];
  const flags = Array.from({ length: 13 }, (_, i) => `<span class="flag" style="background:${colours[i % colours.length]}"></span>`).join('');
  const candles = n => Array.from({ length: n }, () => '<span class="candle2"></span>').join('');
  const frame = p => `<button type="button" class="frame" data-name="${esc(p.name)}" aria-label="Open the remembrance of ${esc(p.name)}">${esc(initials(p.name))}<small>${esc(p.name)}</small></button>`;
  const top = people.slice(0, 3), mid = people.slice(3, 7), low = people.slice(7, 9);
  const garland = '<div class="garland" aria-hidden="true">' + Array.from({ length: 9 }, () => '<span></span>').join('') + '</div>';
  const petals = Array.from({ length: 22 }, (_, i) => `<span class="petal" style="left:${(i * 4.7 + 3) % 100}%;animation-duration:${7 + (i % 6)}s;animation-delay:${-(i * 0.9)}s"></span>`).join('');
  host.innerHTML = `<div class="ofrenda" id="ofrenda"><div class="bunting" aria-hidden="true">${flags}</div><div class="petals" aria-hidden="true">${petals}</div>
    <div class="tiers" role="group" aria-label="A three-tier ofrenda with portraits, candles, marigolds, pan de muerto and sugar skulls">
      <div class="tier t3">${candles(2)}${top.map(frame).join('')}${candles(2)}${garland}</div>
      <div class="tier t2"><span class="skull" aria-hidden="true"><i></i></span>${candles(1)}${mid.map(frame).join('')}${candles(1)}<span class="skull" aria-hidden="true"><i></i></span>${garland}</div>
      <div class="tier t1"><span class="pan" aria-hidden="true"></span><span class="cup" aria-hidden="true"></span>${candles(2)}${low.map(frame).join('')}${candles(2)}<span class="cup" aria-hidden="true"></span><span class="pan" aria-hidden="true"></span>${garland}</div></div>
    <details class="elements"><summary>What is on an ofrenda?</summary><ul>
      <li><b>Photographs</b> of the people being remembered, placed where everyone can see them.</li>
      <li><b>Candles</b>, often described as lighting the way for the spirits who visit.</li>
      <li><b>Marigolds (cempasúchil)</b>, whose bright colour and scent are traditionally said to guide visitors.</li>
      <li><b>Pan de muerto</b> and a glass of <b>water</b> for the journey.</li>
      <li><b>Papel picado</b>, the cut-paper banners strung above, which sway in the air.</li>
      <li><b>Sugar skulls (calaveras)</b>, a joyful reminder that remembering is a celebration of life.</li></ul>
      <p style="font-size:.85rem;opacity:.85">Practices differ between families and regions. This scene is an interpretive tribute, not a replacement for them.</p></details></div>`;
  const scene = document.getElementById('ofrenda');
  host.addEventListener('click', e => {
    const f = e.target.closest('.frame'); if (!f) return;
    const q = document.getElementById('memorial-search');
    if (q) { q.value = f.dataset.name; q.dispatchEvent(new Event('input', { bubbles: true })); }
    const g = document.getElementById('memorial-gallery'); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  const btn = document.getElementById('memorial-motion');
  const sync = () => scene.classList.toggle('still', btn && btn.getAttribute('aria-pressed') === 'true');
  if (btn) { btn.addEventListener('click', () => setTimeout(sync, 0)); sync(); }
})();
