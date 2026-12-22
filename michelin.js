/* Michelin page: culinary distinction tables (three-, two-, and one-star establishments), chef and restaurant profiles. */
(function () {
  'use strict';
  const CH = window.MICHELIN_CHEFS || [], RS = window.MICHELIN_RESTAURANTS || [], META = window.MICHELIN_META || { statuses: {} }, CHECKS = window.MICHELIN_GUIDE_CHECKS || {};
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const chef = id => CH.find(c => c.id === id), rest = id => RS.find(r => r.id === id);
  const BADGE = { bib: ['🍜', 'Bib Gourmand'], selected: ['✔', 'Selected'], green: ['🌿', 'Green Star'] };
  const stars = n => n ? '★'.repeat(n) : (n === 0 ? '—' : 'not entered');
  const badges = r => (r.status || []).filter(s => BADGE[s]).map(s => `<span class="mich-badge b-${s}">${BADGE[s][0]} ${BADGE[s][1]}</span>`).join('') +
    (r.forkSpoon ? `<span class="mich-badge b-fork" title="Fork and Spoon rating">🍴🥄 ${r.forkSpoon}/5</span>` : '');
  const VER = window.MICHELIN_CHEF_VERIFIED || {};
  const VRS = RS.filter(r => VER[r.id] && VER[r.id].v).map(r => Object.assign({}, r, { stars: VER[r.id].stars })), UNV = RS.filter(r => !(VER[r.id] && VER[r.id].v));
  const WORLD = [...(window.MICHELIN_WORLDWIDE?.restaurants || []), ...(window.MICHELIN_TWO_STAR?.restaurants || [])];
  $('mich-note').textContent = 'Chef rankings use ' + VRS.length + ' of ' + RS.length + ' curated restaurant profiles, each verified against a sourced Michelin file; country rankings use ' + WORLD.length + ' worldwide three- and two-star listing records. Both are dated partial datasets, not career totals or complete worldwide rankings.';

  /* ---------- culinary rankings ---------- */
  let RANK = 'total', MODE = 'chef';
  function tally(keyFn, nameFn, source = RS) {
    const m = {};
    source.forEach(r => { const k = keyFn(r); if (!k || r.stars == null) return; const t = m[k] || (m[k] = { k, g: 0, s: 0, b: 0, n: 0, r: 0 }); if (r.stars === 3) t.g++; else if (r.stars === 2) t.s++; else if (r.stars === 1) t.b++; t.n += r.stars; t.r++; });
    // total-stars order breaks ties by 3-star count; three-star order breaks ties by total stars, then 2-star count
    const key = t => RANK === 'total' ? [t.n, t.r, t.g, t.s] : [t.g, t.s, t.b, t.n];
    const rows = Object.values(m).sort((x, y) => { const a = key(x), b = key(y); for (let i = 0; i < 4; i++) if (a[i] !== b[i]) return b[i] - a[i]; return nameFn(x.k).localeCompare(nameFn(y.k)); });
    let rank = 0, prev = null;
    rows.forEach((r, i) => { const sig = key(r).join('|'); if (sig !== prev) { rank = i + 1; prev = sig; } r.rank = rank; });
    return rows;
  }
  function renderRankings() {
    const mode = MODE, rows = mode === 'chef' ? tally(r => r.chef, id => (chef(id) || {}).name || id, VRS) : tally(r => r.country, c => c, WORLD);
    const nm = k => mode === 'chef' ? (chef(k) || { name: k }).name : k;
    const T = '<th title="Total stars across starred restaurants">Total ★</th><th title="Number of starred restaurants">Starred restaurants</th>', G = '<th title="Three stars">★★★ · Three stars</th>', S = '<th title="Two stars">★★ · Two stars</th>', B = '<th title="One star">★ · One star</th>';
    const cells = r => RANK === 'total' ? `<td class="t">${r.n}</td><td class="t">${r.r}</td><td class="g">${r.g}</td><td class="s">${r.s}</td><td class="b">${r.b}</td>` : `<td class="g">${r.g}</td><td class="s">${r.s}</td><td class="b">${r.b}</td><td class="t">${r.n}</td><td class="t">${r.r}</td>`;
    const body = rows.map(r => `<tr><td class="rk">${r.rank}</td><td>${mode === 'chef' ? `<button type="button" class="mich-link" data-chef="${esc(r.k)}">${esc(nm(r.k))}</button>` : esc(nm(r.k))}</td>${cells(r)}</tr>`).join('');
    $('mich-rankings').innerHTML = `<div class="mich-index-intro"><h2>The culinary index</h2><p>Stars are awarded to restaurants, not chefs. ${mode === 'chef' ? `Chef / group rankings count ${VRS.length} restaurants that we could match to a sourced Michelin dataset file (stars are the dataset value). ${UNV.length ? 'No dataset match, so not counted: ' + UNV.map(r => esc(r.name)).join('; ') + '. ' : ''}They are not career totals.` : `Country rankings count ${WORLD.length} source-linked worldwide three- and two-star restaurants. One-star and other distinctions are not fully indexed, so this is a partial snapshot, not an official world ranking.`}</p></div><div class="sport-controls mich-controls">
        <label>Show <select id="mich-mode" class="sport-select"><option value="chef"${mode === 'chef' ? ' selected' : ''}>Chefs</option><option value="country"${mode === 'country' ? ' selected' : ''}>Countries</option></select></label>
        <label>Rank by <select id="mich-rank" class="sport-select"><option value="total"${RANK === 'total' ? ' selected' : ''}>Most total stars (then starred restaurants)</option><option value="three"${RANK === 'three' ? ' selected' : ''}>Most 3★ restaurants (then 2★, then 1★)</option></select></label></div>
      <div class="sport-table-wrap"><table class="sport-table mich-ranking"><thead><tr><th>#</th><th>${mode === 'chef' ? 'Chef / Group' : 'Country'}</th>${RANK === 'total' ? T + G + S + B : G + S + B + T}</tr></thead><tbody>${body || '<tr><td colspan="7">No restaurants yet.</td></tr>'}</tbody></table></div>`;
  }

  /* ---------- restaurant list ---------- */
  const F = { stars: 'all', status: new Set(), q: '' };
  function list() {
    const hit = RS.filter(r => (F.stars === 'all' || (F.stars === '0' ? r.stars === 0 : r.stars === +F.stars)) &&
      [...F.status].every(s => s === 'fork' ? r.forkSpoon : (r.status || []).includes(s)) &&
      (!F.q || (r.name + ' ' + r.city + ' ' + r.country + ' ' + ((chef(r.chef) || {}).name || '')).lllFold().includes(F.q)));
    const chips = ['all', '3', '2', '1', '0'].map(v => `<button type="button" data-stars="${v}" class="${F.stars === v ? 'on' : ''}">${v === 'all' ? 'All' : v === '0' ? 'No star' : '★'.repeat(+v)}</button>`).join('') +
      '<span class="sep"></span>' + Object.keys(META.statuses).map(s => `<button type="button" data-status="${s}" class="${F.status.has(s) ? 'on' : ''}">${s === 'fork' ? '🍴🥄 ' : BADGE[s][0] + ' '}${META.statuses[s]}</button>`).join('');
    $('mich-restaurants').innerHTML = `<div class="mich-filters">${chips}<input type="search" id="mich-q" placeholder="Search restaurant, city, chef" value="${esc(F.q)}" aria-label="Search"></div>
      <div class="mich-grid">${hit.map(r => `<div class="mich-cell"><button type="button" class="mich-card" data-rest="${esc(r.id)}"><strong>${esc(r.name)}</strong><span class="st">${stars(r.stars)}</span><span>${esc(r.city)}, ${esc(r.country)}</span><span>${esc((chef(r.chef) || {}).name || '')}</span><span class="bd">${badges(r)}</span>${CHECKS[r.id]?`<span class="mich-official-check">${esc(CHECKS[r.id].edition)} checked</span>`:""}</button>${window.LLL_MAP_LINK(r.name, r.city, r.country)}</div>`).join('') || '<p>Nothing matches those filters. Statuses are only shown for restaurants that have been entered with them.</p>'}</div>`;
    const q = $('mich-q'); q.addEventListener('input', () => { F.q = q.value.trim().lllFold(); const p = q.selectionStart; list(); const n = $('mich-q'); n.focus(); n.setSelectionRange(p, p); });
  }

  /* ---------- profiles ---------- */
  const CRIT = [['food', 'Food'], ['price', 'Price (5 = great value)'], ['ambience', 'Ambience'], ['service', 'Service']];
  const rkey = id => 'lll_mich_rate_' + id;
  const getMine = id => { try { return JSON.parse(localStorage.getItem(rkey(id)) || '{}'); } catch (e) { return {}; } };
  function ratingBlock(r) {
    const mine = getMine(r.id), ed = r.ratings || {};
    return `<div class="mich-rate"><div><h4>Editorial ratings</h4>${CRIT.map(c => `<p>${c[1]}: <strong>${ed[c[0]] ? '●'.repeat(ed[c[0]]) + '○'.repeat(5 - ed[c[0]]) : 'not rated yet'}</strong></p>`).join('')}</div>
      <div><h4>Your ratings (saved on this device)</h4>${CRIT.map(c => `<p>${c[1]}: ${[1, 2, 3, 4, 5].map(n => `<button type="button" class="dot ${mine[c[0]] >= n ? 'on' : ''}" data-rate="${esc(r.id)}|${c[0]}|${n}" aria-label="${c[1]} ${n} of 5">●</button>`).join('')}</p>`).join('')}</div></div>`;
  }
  const portrait = (file, label) => `<div class="mich-portrait"><img src="${esc(file)}" alt="${esc(label)}" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div class="mich-ph" hidden></div></div>`;
  function atlasAnchor(r) {
    const matches=window.LLL_MICHELIN_ATLAS?.findCuratedMatches(r) || [];
    if(!matches.length) return '';
    const newest=matches.slice().sort((a,b)=>b.year-a.year)[0];
    return `<a class="mich-curated-atlas-link" href="${esc(window.LLL_MICHELIN_ATLAS.hrefFor(newest))}">Find this restaurant in the ${newest.year} Guide archive →</a>`;
  }
  function showRest(id) {
    const r = rest(id); if (!r) return; const c = chef(r.chef);
    open(`<button type="button" class="mich-back" data-back>← Back</button>
      <div class="mich-head">${portrait('michelin-' + r.id + '.jpg', r.name)}<div><h2>${esc(r.name)}</h2><p class="mich-stars">${stars(r.stars)}</p><p class="bd">${badges(r)}</p>
      <p>${esc(r.city)}, ${esc(r.country)} · <a href="map.html">See the map</a></p>${CHECKS[r.id]?`<p class="mich-guide-source">★ ${CHECKS[r.id].stars}-star distinction checked against the official ${esc(CHECKS[r.id].edition)} Guide: <a href="${esc(CHECKS[r.id].source)}" target="_blank" rel="noopener noreferrer">Read the Full Primary Archive →</a>.</p>`:`<p class="mich-guide-pending">This restaurant’s current star distinction has not yet been individually rechecked against the latest Guide edition.</p>`}${c ? `<p>Chef: <button type="button" class="mich-link" data-chef="${esc(c.id)}">${esc(c.name)}</button></p>` : ''}${atlasAnchor(r)?`<p>${atlasAnchor(r)}</p>`:''}</div></div>
      <div class="mich-facts"><div><span>Stars</span>${stars(r.stars)}</div><div><span>Opened</span>${esc(r.opened || '—')}</div><div><span>City</span>${esc(r.city)}</div><div><span>Country</span>${esc(r.country)}</div></div>
      <h3>Brief history</h3><p>${esc(r.history || 'Not written yet.')}</p>${ratingBlock(r)}`);
  }
  function renderChefDirectory(q = '') {
    const target = $('mich-chefs'); if (!target) return;
    const list = CH.filter(c => (c.name+' '+c.nationality+' '+(RS.filter(r=>r.chef===c.id).map(r=>r.name).join(' '))).lllFold().includes(q.lllFold()));
    target.innerHTML = `<div class="mich-chef-intro"><p class="eyebrow">CURATED CAREERS · THE PEOPLE BEHIND THE KITCHENS</p><h2>Meet the chefs</h2><p>${CH.length} indexed chef profiles, of which ${Object.keys(window.LLL_MICHELIN_CHEF_RESEARCH||{}).length} have a source-linked career chronology. This is not a complete worldwide roster. Their linked restaurants reflect the local catalogue and are not a verified current-employment directory.</p><label for="mich-chef-query">Find a chef or kitchen<input id="mich-chef-query" type="search" value="${esc(q)}" placeholder="Chef, nationality or restaurant"></label><p role="status">Showing ${list.length} chef profiles</p></div><div class="mich-chef-grid">${list.map(c=>{const mine=RS.filter(r=>r.chef===c.id);return `<article class="mich-chef-tile"><p class="eyebrow">${esc(c.nationality||'Culinary professional')}</p><h3>${esc(c.name)}</h3><p>${esc(c.bio||'Profile research continues.')}</p><p class="mich-chef-count">${mine.length} curated restaurant association${mine.length===1?'':'s'}</p><button type="button" data-chef="${esc(c.id)}">Open career dossier →</button></article>`}).join('')}</div>`;
    target.querySelector('#mich-chef-query').addEventListener('input',event=>{const next=event.target.value,idx=event.target.selectionStart;renderChefDirectory(next);const input=$('mich-chef-query');input.focus();try{input.setSelectionRange(idx,idx)}catch(_){}});
  }
  function showChef(id) {
    const c = chef(id); if (!c) return; const mine = RS.filter(r => r.chef === id);
    const n = k => mine.filter(r => r.stars === k).length, total = mine.reduce((t, r) => t + r.stars, 0);
    open(`<button type="button" class="mich-back" data-back>← Back</button>
      <div class="mich-head">${portrait('michelin-chef-' + c.id + '.jpg', c.name)}<div><h2>${esc(c.name)}</h2><p>${esc(c.bio || '')}</p></div></div>
      <div class="mich-stats"><div><b>${n(3)}</b><span>Three-star restaurants</span></div><div><b>${n(2)}</b><span>Two-star restaurants</span></div><div><b>${n(1)}</b><span>One-star restaurants</span></div><div><b>${total}</b><span>Combined restaurant stars</span></div></div>
      <div class="mich-facts"><div><span>Profession</span>${esc(c.profession || 'Chef / culinary professional')}</div><div><span>Birth details</span>${esc(c.born || 'Full birth date not in the source')}</div><div><span>Nationality</span>${esc(c.nationality || 'To be verified')}</div></div>
      <section class="mich-career"><h3>Career history</h3><p>${esc(c.bio || 'A verified career narrative has not yet been added.')}</p><ol class="mich-career-timeline">${((window.LLL_MICHELIN_CHEF_RESEARCH||{})[c.id]?.milestones||[]).length ? window.LLL_MICHELIN_CHEF_RESEARCH[c.id].milestones.map(m=>`<li><strong>${esc(m.year)}</strong><span>${esc(m.event)}</span></li>`).join('') : `<li><strong>Career background</strong><span>${esc(c.careerStart || 'Early career details awaiting reliable sources.')}</span></li><li><strong>Restaurant leadership</strong><span>${mine.length ? esc(mine.map(r=>r.name).join(' · ')) : 'Restaurant leadership information awaiting verification.'}</span></li>`}<li><strong>Recognition method</strong><span>Stars are awarded to restaurants, not individual chefs.</span></li></ol>${(window.LLL_MICHELIN_CHEF_RESEARCH||{})[c.id]?.sources?.length?`<p class="mich-career-sources">Organiser evidence: ${(window.LLL_MICHELIN_CHEF_RESEARCH[c.id].sources).map((src,i)=>`<a href="${esc(src)}" target="_blank" rel="noopener noreferrer">Michelin Guide source ${i+1} ↗</a>`).join(' · ')}</p>`:''}<p class="mich-research-note">Birthdays, employment dates and ownership are not inferred from a restaurant’s star rating. Additional details will be included when documented.</p></section>
      <h3>Restaurants</h3><ul>${mine.map(r => `<li><button type="button" class="mich-link" data-rest="${esc(r.id)}">${esc(r.name)}</button> — ${stars(r.stars)} · ${esc(r.city)} ${atlasAnchor(r)?` · ${atlasAnchor(r)}`:""}</li>`).join('') || '<li>None in the database yet.</li>'}${(c.other || []).map(o => `<li>${esc(o.restaurant)}${o.note ? ' — ' + esc(o.note) : ''}</li>`).join('')}</ul>
      <h3>Shows they have been on</h3><ul>${(c.shows || []).map(s => `<li>${esc(s.title)} — ${esc(s.role)}${s.note ? ' (' + esc(s.note) + ')' : ''}</li>`).join('') || '<li>None added yet.</li>'}</ul>
      <h3>Judging</h3><ul>${(c.judge || []).map(j => `<li>${esc(j)}</li>`).join('') || '<li>None added yet.</li>'}</ul>`);
  }
  function open(html) { $('mich-profile').innerHTML = html; $('mich-profile').hidden = false; $('mich-profile').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  function tab(t) {
    document.querySelectorAll('.mich-tab').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    $('michelin-worldwide').hidden = t !== 'worldwide'; $('mich-chefs').hidden = t !== 'chefs'; $('mich-rankings').hidden = t !== 'rankings'; $('mich-restaurants').hidden = t !== 'restaurants'; $('mich-profile').hidden = true; document.querySelectorAll('.mich-tab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.tab) tab(t.dataset.tab);
    else if (t.dataset.chef) showChef(t.dataset.chef);
    else if (t.dataset.rest) showRest(t.dataset.rest);
    else if (t.hasAttribute('data-back')) $('mich-profile').hidden = true;
    else if (t.dataset.stars) { F.stars = t.dataset.stars; list(); }
    else if (t.dataset.status) { F.status.has(t.dataset.status) ? F.status.delete(t.dataset.status) : F.status.add(t.dataset.status); list(); }
    else if (t.dataset.rate) {
      const [id, k, n] = t.dataset.rate.split('|'), m = getMine(id); m[k] = +n;
      try { localStorage.setItem(rkey(id), JSON.stringify(m)); } catch (x) { /* storage off */ } showRest(id);
    }
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'mich-mode') { MODE = e.target.value; renderRankings(); }
    else if (e.target.id === 'mich-rank') { RANK = e.target.value; renderRankings(); }
  });
  renderRankings(); list(); renderChefDirectory(); tab('worldwide');
  const qs = new URLSearchParams(location.search);
  if (rest(qs.get('restaurant'))) {tab('restaurants');showRest(qs.get('restaurant'));} else if (chef(qs.get('chef'))) {tab('chefs');showChef(qs.get('chef'));}
})();
