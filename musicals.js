(() => {
  'use strict';
  const D = window.LLL_MUSICAL_DOSSIER || {}, AW = window.LLL_MUSICAL_AWARDS || {};
  const data = (window.LLL_MUSICALS || []).slice();   /* every musical tracked in the Photo Checker, 1-to-1 */
  const grid = document.getElementById('musicals-grid');
  const search = document.getElementById('musical-search');
  const count = document.getElementById('musical-count');
  if (!grid) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const img = (id, kind, n) => `musical-${id}-${kind}${n ? '-' + n : ''}.jpg`;
  /* A photo tile: the JPG when present, otherwise a labelled placeholder. */
  function tile(m, kind, n, label) {
    const f = img(m.id, kind, n), h = hue(m.title);
    return `<figure class="mu-ph mu-${kind}" style="--h:${h}"><img src="${esc(f)}" alt="${esc(label)}" loading="lazy" onerror="this.remove()"/><figcaption><b>${esc(m.title)}</b><span>${esc(label)}</span></figcaption></figure>`;
  }
  let overlay, lastFocus;
  function close() {
    if (!overlay) return;
    overlay.remove(); overlay = null; document.body.classList.remove('mu-open');
    if (lastFocus) lastFocus.focus();
    if (history.replaceState) history.replaceState(null, '', location.pathname);
  }
  function open(id) {
    const i = data.findIndex(x => x.id === id); if (i < 0) return;
    const m = data[i];
    close(); lastFocus = document.activeElement;
    const dz = D[m.id] || {}, team = dz.team || [], aw = AW[m.id] || [];
    const T = (window.LLL_MUSICAL_TEAMS || {})[m.id];
    const tRows = T ? [['Music', T.music], ['Lyrics', T.lyrics], ['Book', T.book], ['Based on', T.basis], ['Original director', T.director], ['Choreographer', T.choreographer], ['Premiere', T.premiere], ['First production', T.first]]
      : (team.length ? [['Composer', team[0]], ['Lyricist', team[1]], ['Book', team[2]], ['Original director', team[3]]] : []);
    const teamHTML = `<dl class="mu-team">${tRows.filter(r => r[1]).map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>` + (T ? `<p class="mu-note">Source: ${T.url ? `<a href="${esc(T.url)}" target="_blank" rel="noopener noreferrer">${esc(T.src)}</a>` : esc(T.src)}.</p>` : '');
    const awHTML = aw.length ? `<ul class="mu-awards">${aw.map(r => `<li><strong>${esc(r[1])}</strong> · ${esc(r[0])} ${esc(r[2])}${r[3] ? ' · ' + esc(r[3]) : ''}</li>`).join('')}</ul>` : '<p>No Tony or Olivier win for this title is in our Awards wing.</p>';
    const cast0 = dz.cast || [];
    const notable = cast0.length ? cast0.map(n => `<li><strong>${esc(n[0])}</strong> · ${esc(n[1])}<br><span>${esc(n[2])}</span></li>`).join('') : (m.notable || []).map(n => `<li><strong>${esc(n.performer)}</strong> · ${esc(n.role)}<br><span>${esc(n.note)}</span></li>`).join('')
      || '<li><span>No original cast highlights are filed for this title.</span></li>';
    const songs = (m.songs || []).map(s => `<li>${esc(s)}</li>`).join('');
    const DP = (window.LLL_MUSICAL_DEEP || {})[m.id];
    /* T36: the story is told once. Act I stands open; everything from Act II on, and any one-act show, waits behind a spoiler toggle. */
    const acts = (DP && DP.acts) || [], cut = acts.length > 1 ? Math.max(1, acts.findIndex((x, i) => i > 0 && /\b(act\s*(ii|2|two)|1970s|trial)/i.test(x[0]))) : 0;
    const act = x => `<h4 class="mu-act">${esc(x[0])}</h4><p>${esc(x[1])}</p>`;
    const storyHTML = acts.length ? acts.slice(0, cut).map(act).join('') + `<details class="mu-spoiler"><summary>${cut ? 'Act II and the ending' : 'The whole story, in one act'} <small>Spoilers</small></summary>${acts.slice(cut).map(act).join('')}</details>` : `<p>${esc(m.synopsis)}</p>`;
    const SM = (window.LLL_MUSICAL_SONGMAP || {})[m.id], NB = DP && DP.numbers ? Object.keys(DP.numbers).map(k => [k, DP.numbers[k].map(s => [s])]) : [], numbers = SM ? SM.n : NB;
    const people = DP ? (DP.characters || []).filter(c => !/\d{4}|original|cast\)/i.test(c)) : [];
    const mapHTML = numbers.length ? `<h3>Song-to-story map</h3><p class="mu-note">The numbers in the order the story uses them${SM ? ', with the characters who sing them' : ''}.</p>` + numbers.map((g, gi) => `<details class="mu-numbers"${gi ? '' : ' open'}><summary>${esc(/^(musical numbers|)$/i.test(g[0]) ? 'All numbers' : g[0])} <small>${g[1].length} numbers</small></summary><ol class="mu-map">${g[1].map(s => `<li><b>${esc(s[0])}</b>${s[1] ? `<span>${esc(s[1])}</span>` : ''}</li>`).join('')}</ol></details>`).join('') : '';
    const deepHTML = DP ? (DP.context ? `<h3>Setting and context</h3><p>${esc(DP.context)}</p>` : '')
      + (people.length ? `<h3>Key characters</h3><ul class="mu-chars">${people.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : '')
      + mapHTML
      + (DP.legacy ? `<h3>Legacy and impact</h3><p>${esc(DP.legacy)}</p>` : '')
      + `<p class="mu-note">Dossier written from the English Wikipedia article on ${T && T.url ? `<a href="${esc(T.url)}" target="_blank" rel="noopener noreferrer">${esc(m.title)}</a>` : esc(m.title)}, read 21 December 2026${SM ? '; numbers and singers read 25 December 2026' : ''}.</p>` : '';
    /* scene captions describe how the moment looks on stage; the plot is not told a second time */
    const staging = s => String(s || '').split(/(?<=[.!?])\s+(?=[A-Z\u2018\u201c'])/).slice(1).filter(x => /\b(stag|set\b|sets\b|costum|light|lit\b|choreograph|danc|curtain|platform|project|puppet|scener|backdrop|prop|spotlight|revolv|gown|dress|boots|cloak|colour|glitter|smoke|fog|orchestra|chorus|ensemble|company|melod|harmon|rhythm|tap\b|music)/i.test(x) && !/\b(ends the story|dies|death|killed)\b/i.test(x)).join(' ');
    overlay = document.createElement('div');
    overlay.className = 'mu-screen-wrap'; overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true'); overlay.setAttribute('aria-label', m.title + ' synopsis');
    overlay.innerHTML = `
      <div class="mu-seatback">
        <div class="mu-bezel"><div class="mu-screen">
          <div class="mu-statusbar"><span>▶ NOW SHOWING</span><span>${esc(m.year)}</span><button type="button" class="mu-x" aria-label="Close synopsis">✕ Close</button></div>
          <div class="mu-body">
            <div class="mu-left">${tile(m, 'poster', '', 'Poster')}</div>
            <div class="mu-right">
              <h2>${esc(m.title)}</h2>
              <p class="mu-by">${esc(m.composers)}</p>
              <h3>Creative team</h3>${teamHTML}
              <p class="mu-src"><b>Based on:</b> ${esc(m.source)}</p>
              <h3>The story</h3>${storyHTML}
              <h3>About the show</h3><p>${esc(m.history)}</p>
              ${deepHTML}
              <h3>Major award wins in our records</h3>${awHTML}<p class="mu-note">Wins only, from our <a href="awards.html">Awards wing</a>. Nominations are not listed in this room.</p>
              <h3>Notable original / iconic cast</h3><ul class="mu-cast">${notable}</ul>
              ${songs && !numbers.length ? `<h3>Songs often associated</h3><ul class="mu-songs">${songs}</ul>` : ''}
              <p><button type="button" class="mu-playbill" data-playbill="${esc(m.id)}">🎟 Open the Playbill · Red Carpet Screening Room</button></p>
              <h3>How it looks on stage</h3><div class="mu-scenes">${[1, 2, 3].map(n => `<div class="mu-scene">${tile(m, 'scene', n, 'Scene ' + n)}${staging((m.scenes || [])[n - 1]) ? `<p class="mu-scene-ctx">${esc(staging(m.scenes[n - 1]))}</p>` : ''}</div>`).join('')}</div>
            </div>
          </div>
          <div class="mu-controls"><button type="button" data-d="-1">⏮ Previous</button><span>${i + 1} / ${data.length}</span><button type="button" data-d="1">Next ⏭</button></div>
        </div></div>
      </div>`;
    document.body.appendChild(overlay); document.body.classList.add('mu-open');
    requestAnimationFrame(() => overlay && overlay.classList.add('on'));
    overlay.addEventListener('click', e => { if (e.target === overlay || e.target.closest('.mu-x')) close(); });
    overlay.querySelectorAll('[data-d]').forEach(b => b.onclick = () => open(data[(i + +b.dataset.d + data.length) % data.length].id));
    overlay.querySelector('.mu-x').focus();
    const pb = overlay.querySelector('[data-playbill]'); if (pb) pb.addEventListener('click', () => window.LLLPlaybill && window.LLLPlaybill.open(m, D[m.id], AW[m.id] || []));
    if (history.replaceState) history.replaceState(null, '', '?musical=' + encodeURIComponent(id));
  }
  document.addEventListener('keydown', e => {
    if (!overlay) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') overlay.querySelector('[data-d="1"]').click();
    else if (e.key === 'ArrowLeft') overlay.querySelector('[data-d="-1"]').click();
  });
  function render(list) {
    if (count) count.textContent = list.length + ' of ' + data.length + ' musicals';
    grid.innerHTML = list.map(m => `
      <button type="button" class="mu-poster" data-id="${esc(m.id)}" style="--h:${hue(m.title)}" aria-label="${esc(m.title)}, ${esc(m.year)}. Open synopsis">
        <img src="${esc(img(m.id, 'poster'))}" alt="" loading="lazy" onerror="this.remove()"/>
        <span class="mu-year">${esc(m.year)}</span>
        <span class="mu-title">${esc(m.title)}</span>
        <span class="mu-comp">${esc(String(m.composers).split(/\(|,| and /)[0])}</span>
      </button>`).join('') || '<p class="mu-none">No musicals match that search.</p>';
    grid.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', () => open(b.dataset.id)));
  }
  function filter() {
    const q = (search && search.value || '').trim().lllFold();
    render(!q ? data : data.filter(m => [m.title, m.composers, m.source, m.synopsis, m.history, String(m.year), ...(m.songs || []), ...(m.notable || []).map(n => n.performer + ' ' + n.role)].join(' ').lllFold().includes(q)));
  }
  if (search) search.addEventListener('input', filter);
  render(data);
  const p = new URLSearchParams(location.search).get('musical'); if (p) open(p);
})();
