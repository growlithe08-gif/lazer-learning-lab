/* Museum Questboard: 5 districts, 21 wings and every room in them, read live from campus-map.js (scripts/campus_map.py) with each room's
   question from room-hooks.js. Nothing about the campus is typed here, so a new room or wing appears by itself.
   A room is ticked by the visitor. Three rooms earn a wing's seal; every room turns the seal gold. Progress stays in this browser. */
(() => {
  'use strict';
  const C = window.LLL_CAMPUS, HOOK = window.LLL_ROOM_HOOKS || {}, $ = id => document.getElementById(id); if (!C || !$('quest-wings')) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), pad = n => String(n).padStart(2, '0'), NEED = 3;
  const wings = C.wings, dist = n => C.districts[n - 1], total = wings.reduce((a, w) => a + w.rooms.length, 0), files = new Set(wings.flatMap(w => w.rooms.map(r => r[1])));
  const KEY = 'lll_questboard_v2', OLD = 'lll_immersive_eight_wing_journal_v1', RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* the first board numbered its quests by position; these are the rooms those numbers opened */
  const WAS = 'solar-system,map,map,time-machine,chronicle-corridor,lost-worlds,gallery,awards-ceremonies,screen-archive,innovation,anatomy,fact-or-fiction,countries,map,connections,nba,f1,premier-league,makers,moments,in-memoriam,library,connections,quotes,michelin,culture-culinary,michelin'.split(',');
  const read = k => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return Array.isArray(v) ? v : null; } catch { return null; } };
  let done = new Set(read(KEY) || (read(OLD) || []).filter(x => /^\d-\d$/.test(x)).map(x => (WAS[+x[0] * 3 + +x[2]] || '') + '.html')); done = new Set([...done].filter(f => files.has(f)));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch { /* private window: the board still works for this visit */ } };
  const got = w => w.rooms.filter(r => done.has(r[1])).length, seal = w => { const n = got(w); return n === w.rooms.length ? 2 : n >= Math.min(NEED, w.rooms.length) ? 1 : 0; };
  const asked = +new URLSearchParams(location.search).get('wing'); let active = wings.find(w => w.n === asked) || wings[0];
  function drawWings() {
    $('quest-wings').innerHTML = C.districts.map(d => `<section class="qb-dist" style="--a:${esc(d.accent)};--c:${esc(d.color)}"><h3><span>District ${esc(d.roman)}</span> ${esc(d.name)}</h3><div class="qb-seals">${wings.filter(w => w.district === d.n).map(w => { const s = seal(w), n = got(w); return `<button type="button" class="qb-seal s${s}" data-wing="${w.n}" aria-pressed="${w === active}"><i aria-hidden="true"><b>${w.n}</b></i><span><small class="qb-sr">Wing ${w.n}</small>${esc(w.name)}<em>${n} of ${w.rooms.length} rooms${s === 2 ? ' · gold seal' : s ? ' · seal earned' : ''}</em></span></button>`; }).join('')}</div></section>`).join('');
  }
  const mission = (r, i) => `<article class="mission${done.has(r[1]) ? ' is-done' : ''}"><span class="eyebrow">Room ${pad(i + 1)}</span><h3>${esc(r[0])}</h3><p>${esc(HOOK[r[1]] || '')}</p><div class="mission-links"><a href="${esc(r[1])}">Enter room</a><label><input type="checkbox" data-quest="${esc(r[1])}"${done.has(r[1]) ? ' checked' : ''}> Explored</label></div></article>`;
  function drawDetail() {
    const w = active, d = dist(w.district), rooms = w.rooms.map((r, i) => [r, i]), top = rooms.slice(0, 6), rest = rooms.slice(6), open = $('quest-wing-detail').querySelector('details')?.open && $('quest-wing-detail').dataset.wing === String(w.n);
    const el = $('quest-wing-detail'); el.dataset.wing = w.n; el.style.setProperty('--a', d.accent); el.style.setProperty('--c', d.color);
    el.innerHTML = `<p class="eyebrow">District ${esc(d.roman)} · Wing ${pad(w.n)}</p><h2>${esc(w.name)}</h2><p class="qb-hook">${esc(w.hook)}</p><p>${esc(w.director.name)}, ${esc(w.director.role)}: “${esc(w.director.line)}”</p><p><a href="${esc(w.entrance)}">Go to the wing entrance</a></p><div class="mission-grid">${top.map(([r, i]) => mission(r, i)).join('')}</div>${rest.length ? `<details${open ? ' open' : ''}><summary>${rest.length} more room${rest.length === 1 ? '' : 's'} in this wing</summary><div class="mission-grid">${rest.map(([r, i]) => mission(r, i)).join('')}</div></details>` : ''}`;
  }
  function drawProgress() {
    const n = done.size, s = wings.filter(seal).length, g = wings.filter(w => seal(w) === 2).length;
    $('quest-count').textContent = `${s} of ${wings.length} seals`; $('quest-progress').setAttribute('aria-valuemax', wings.length); $('quest-progress').setAttribute('aria-valuenow', s); $('quest-progress-fill').style.width = s / wings.length * 100 + '%';
    $('quest-status').textContent = `${n} of ${total} rooms explored${g ? ` · ${g} gold seal${g === 1 ? '' : 's'}` : ''}. ${s === wings.length ? 'Every wing has its seal.' : 'Three rooms earn a wing its seal.'}`;
  }
  function drawJournal() { const L = wings.filter(got); $('quest-journal').innerHTML = L.length ? L.map(w => `<div><h3>Wing ${pad(w.n)} · ${esc(w.name)}</h3>${w.rooms.filter(r => done.has(r[1])).map(r => `<label><input type="checkbox" data-quest="${esc(r[1])}" checked> ${esc(r[0])}</label>`).join('')}</div>`).join('') : '<p>Rooms you tick on the board are listed here.</p>'; }
  const refresh = () => { drawWings(); drawDetail(); drawProgress(); drawJournal(); };
  const again = sel => document.querySelector(sel)?.focus({ preventScroll: true });
  $('quest-wings').addEventListener('click', e => { const b = e.target.closest('[data-wing]'); if (!b) return; active = wings.find(w => w.n === +b.dataset.wing); refresh(); again(`[data-wing="${active.n}"]`); $('quest-wing-detail').scrollIntoView({ behavior: RM ? 'instant' : 'smooth', block: 'nearest' }); });
  [$('quest-wing-detail'), $('quest-journal')].forEach(el => el.addEventListener('change', e => { const i = e.target.closest('input[data-quest]'); if (!i) return; const f = i.dataset.quest; if (i.checked) done.add(f); else done.delete(f); save(); refresh(); again(`#${el.id} input[data-quest="${CSS.escape(f)}"]`); }));
  $('quest-surprise').addEventListener('click', () => { const all = wings.flatMap(w => w.rooms.map(r => [w, r])), left = all.filter(x => !done.has(x[1][1])), P = left.length ? left : all, [w, r] = P[Math.floor(Math.random() * P.length)]; active = w; refresh(); const i = $('quest-wing-detail').querySelector(`input[data-quest="${CSS.escape(r[1])}"]`), D = i?.closest('details'); if (D) D.open = true; i?.closest('.mission').scrollIntoView({ behavior: RM ? 'instant' : 'smooth', block: 'center' }); i?.focus({ preventScroll: true }); });
  $('quest-copy').addEventListener('click', () => { const text = `Lazer Learning Lab · Museum Questboard\n${wings.filter(seal).length}/${wings.length} seals, ${done.size}/${total} rooms explored\n` + wings.filter(got).map(w => `Wing ${pad(w.n)} ${w.name}: ${w.rooms.filter(r => done.has(r[1])).map(r => r[0]).join(', ')}`).join('\n'), no = () => { $('quest-copy-status').textContent = 'Copying is not available in this browser.'; }; if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => { $('quest-copy-status').textContent = 'Journal copied.'; }).catch(no); else no(); });
  $('quest-reset').addEventListener('click', () => { if (done.size && confirm('Clear every room you have ticked on this board?')) { done.clear(); save(); refresh(); } });
  refresh(); window.LLL_IMMERSIVE_QUESTBOARD_READY = true; window.LLL_QUESTBOARD = { wings: wings.length, rooms: total, state: () => ({ done: done.size, seals: wings.filter(seal).length, active: active.n }) };
})();
