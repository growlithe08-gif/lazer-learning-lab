(function () {
  'use strict';
  const D = (window.LLL_DICTIONARY || []).concat(window.LLL_DICTIONARY_MORE || []).sort((a, b) => a.t.localeCompare(b.t, 'en', { sensitivity: 'base' }));
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const letter = t => t[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  const wings = ['All wings'].concat([...new Set(D.map(x => x.w))]);
  let wing = 'All wings', q = '', L = '';
  $('dict-wings').innerHTML = wings.map(w => `<button type="button" data-w="${esc(w)}" aria-pressed="${w === wing}">${esc(w)}</button>`).join('');
  const letters = [...new Set(D.map(x => letter(x.t)))];
  $('dict-az').innerHTML = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => `<button type="button" data-l="${c}" aria-pressed="false"${letters.includes(c) ? '' : ' disabled'}>${c}</button>`).join('');
  /* T25: the list shows 120 words at a time; when a search finds nothing (or the visitor asks), Wikipedia's summary is fetched as a fallback and labelled as such. */
  const PAGE = 120; let shown = PAGE, hit = [];
  const card = x => `<article class="entry" id="w-${esc(x.t.replace(/\W+/g, '-').toLowerCase())}"><h2>${esc(x.t)}</h2><span class="wing">${esc(x.w.toUpperCase())}</span><p>${esc(x.d)}</p><a href="${esc(x.u)}">See it in the lab →</a></article>`;
  function render(keep) {
    hit = D.filter(x => (wing === 'All wings' || x.w === wing) && (!L || letter(x.t) === L) && (!q || (x.t + ' ' + x.d).toLowerCase().includes(q)));
    if (q) { const r = x => { const t = x.t.toLowerCase(); return t === q ? 0 : t.startsWith(q) ? 1 : t.includes(q) ? 2 : 3; }; hit.sort((a, b) => r(a) - r(b)); }
    if (!keep) shown = PAGE;
    $('dict-count').textContent = hit.length.toLocaleString('en-GB') + (hit.length === 1 ? ' word' : ' words') + ' of ' + D.length.toLocaleString('en-GB');
    const more = hit.length > shown ? `<p class="dict-more"><button type="button" id="dict-more">Show ${Math.min(PAGE, hit.length - shown)} more (${(hit.length - shown).toLocaleString('en-GB')} left)</button></p>` : '';
    const wiki = q.length > 1 ? `<div class="dict-wiki" id="dict-wiki"><p>${hit.length ? 'Not the word you meant?' : 'No word in the Lab dictionary matches “' + esc(q) + '”.'} <button type="button" id="dict-wiki-go">Look up “${esc(q)}” on Wikipedia</button></p><div id="dict-wiki-out" aria-live="polite"></div></div>` : '';
    $('dict-list').innerHTML = hit.slice(0, shown).map(card).join('') || '<p>No word matches. Try fewer letters, or another wing.</p>';
    after.innerHTML = more + wiki;
  }
  const after = document.createElement('div'); after.id = 'dict-after'; $('dict-list').after(after);
  after.addEventListener('click', async e => {
    if (e.target.id === 'dict-more') { shown += PAGE; render(true); return; }
    if (e.target.id !== 'dict-wiki-go') return;
    const out = $('dict-wiki-out'), term = q; e.target.disabled = true; out.textContent = 'Asking Wikipedia…';
    try {
      const r = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(term.replace(/ /g, '_')) + '?redirect=true', { headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      if (!j.extract || j.type === 'disambiguation') { out.innerHTML = '<p>Wikipedia has no single article for “' + esc(term) + '”' + (j.type === 'disambiguation' ? ' (it lists several meanings)' : '') + '. Try a more exact spelling.</p>'; return; }
      const url = (j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page) || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(j.title || term));
      out.innerHTML = '<article class="entry dict-wiki-entry"><h2>' + esc(j.title || term) + '</h2><span class="wing">FROM WIKIPEDIA</span><p>' + esc(j.extract) + '</p><p class="dict-wiki-src">Text from the English Wikipedia article “' + esc(j.title || term) + '”, available under CC BY-SA 4.0. Not written or checked by the Lab.</p><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Read the full article →</a></article>';
    } catch (err) { out.innerHTML = '<p>Wikipedia could not be reached just now (' + esc(err.message || 'network') + '). Check the spelling or try again later.</p>'; }
    finally { e.target.disabled = false; }
  });
  $('dict-q').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); render(); });
  $('dict-wings').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; wing = b.dataset.w; $('dict-wings').querySelectorAll('button').forEach(n => n.setAttribute('aria-pressed', String(n === b))); render(); });
  $('dict-az').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; L = L === b.dataset.l ? '' : b.dataset.l; $('dict-az').querySelectorAll('button').forEach(n => n.setAttribute('aria-pressed', String(n.dataset.l === L))); render(); });
  $('dict-random').addEventListener('click', () => {
    const x = D[Math.floor(Math.random() * D.length)]; wing = 'All wings'; L = ''; q = ''; $('dict-q').value = ''; render();
    const el = document.getElementById('w-' + x.t.replace(/\W+/g, '-').toLowerCase()); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('flash'); el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); setTimeout(() => el.classList.remove('flash'), 1800); }
  });
  const day = Math.floor(Date.now() / 864e5), w = D[day % D.length];
  $('wotd').innerHTML = `<small>WORD OF THE DAY</small><b>${esc(w.t)}</b> — ${esc(w.d)}`;
  render();

  /* T12 flashcards: ten cards from the chosen wing. Tap a card (or press Space) to flip it; the back gives the Lab's own definition. */
  const host = $('wotd') && $('wotd').closest('section');
  if (host && D.length) {
    const sec = document.createElement('section'); sec.className = 'dict-cards'; sec.setAttribute('data-no-lift', ''); sec.setAttribute('aria-labelledby', 'dict-cards-h');
    sec.innerHTML = '<div class="dict-cards-head"><h2 id="dict-cards-h">Practise with flashcards</h2><p>Ten words at a time from the wing you pick above. Say the meaning out loud, then turn the card.</p></div>'
      + '<div class="dict-card-stage"><button type="button" class="dict-card" aria-describedby="dict-card-hint"><span class="dict-card-in"><span class="dict-card-face dict-card-front"></span><span class="dict-card-face dict-card-back"></span></span></button></div>'
      + '<p class="dict-card-hint" id="dict-card-hint">Tap the card or press Space to turn it over.</p>'
      + '<div class="dict-card-bar"><button type="button" data-c="prev">← Previous</button><span class="dict-card-n"></span><span class="dict-card-sr" aria-live="polite"></span><button type="button" data-c="next">Next →</button><button type="button" data-c="deal">New deck</button><a class="dict-card-go" href="#">See it in the Lab →</a></div>';
    host.after(sec);
    const card = sec.querySelector('.dict-card'), front = sec.querySelector('.dict-card-front'), back = sec.querySelector('.dict-card-back'), n = sec.querySelector('.dict-card-n'), sr = sec.querySelector('.dict-card-sr'), go = sec.querySelector('.dict-card-go');
    let deck = [], i = 0;
    const deal = () => { const pool = D.filter(x => wing === 'All wings' || x.w === wing).slice(); for (let k = pool.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [pool[k], pool[j]] = [pool[j], pool[k]]; } deck = pool.slice(0, 10); i = 0; show(); };
    const show = () => {
      const x = deck[i]; if (!x) return; card.classList.remove('is-flipped'); card.setAttribute('aria-pressed', 'false');
      front.innerHTML = '<small>' + esc(x.w.toUpperCase()) + '</small><b>' + esc(x.t) + '</b><em>What does it mean?</em>';
      back.innerHTML = '<small>' + esc(x.t) + '</small><span>' + esc(x.d) + '</span>';
      card.setAttribute('aria-label', x.t + '. Card ' + (i + 1) + ' of ' + deck.length + '. Press to turn over.');
      n.textContent = (i + 1) + ' of ' + deck.length; go.href = x.u;
    };
    card.addEventListener('click', () => { const on = card.classList.toggle('is-flipped'); card.setAttribute('aria-pressed', String(on)); sr.textContent = on ? deck[i].t + ': ' + deck[i].d : ''; });
    sec.querySelector('.dict-card-bar').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; if (b.dataset.c === 'deal') deal(); else { i = (i + (b.dataset.c === 'next' ? 1 : -1) + deck.length) % deck.length; show(); } });
    $('dict-wings').addEventListener('click', e => { if (e.target.closest('button')) deal(); });
    deal();
  }
})();
