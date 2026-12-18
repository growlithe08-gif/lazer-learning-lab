/* Render race-level DNF / FL panel when #f1-race-status exists. Source-backed only. */
(()=>{ 'use strict';
  const data = window.LLL_F1_RACE_STATUS;
  const root = document.getElementById('f1-race-status');
  if (!data || !root) return;
  const races = data.races || [];
  let html = `<p class="eyebrow">F1 · RACE STATUS (SOURCE FILES ONLY)</p>
    <p class="note">${data.note||''}</p>`;
  races.forEach(r => {
    const dnf = (r.dnf||[]).map(d => `<li><strong>${d.driver}</strong> · ${d.team}${d.laps!=null?' · lap '+d.laps:''}</li>`).join('') || '<li>None listed</li>';
    html += `<section class="f1-race-status-card">
      <h3>${r.race}</h3>
      <p>${r.date||''} · ${r.circuit||''} · Finishers ${r.finishers||'—'}</p>
      <p>Fastest lap: <strong>${r.fastestLap||'—'}</strong> · Pole: <strong>${r.pole||'—'}</strong></p>
      <h4>Did not finish</h4><ul>${dnf}</ul>
      ${r.source?`<p class="src"><a href="${r.source}" target="_blank" rel="noopener noreferrer">Source</a></p>`:''}
    </section>`;
  });
  html += `<p class="note">${data.careerFastestLapsNote||''}</p>`;
  root.innerHTML = html;
})();
