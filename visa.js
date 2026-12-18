/* Visa explorer: where a passport can go. Data: visa-data.js (VISA, VISA_DEST, VISA_UPDATED).
   Used on the Passport page (pick any passport; starts on the visitor's home country) and on each Field Notes page
   (fixed to that country). renderVisaExplorer(element, { passport: 'no', fixed: false }) */
(function () {
  const CATS = [
    { k: 'F', label: 'Visa-free', icon: '🟢', note: 'Just show your passport' },
    { k: 'A', label: 'Visa on arrival', icon: '🟢', note: 'Get the visa at the border' },
    { k: 'T', label: 'eTA', icon: '🔵', note: 'Quick online travel authorisation before you fly' },
    { k: 'E', label: 'e-Visa', icon: '🟡', note: 'Apply for the visa online before you go' },
    { k: 'V', label: 'Visa required', icon: '🟠', note: 'Apply at an embassy or consulate first' },
    { k: 'X', label: 'No admission', icon: '🔴', note: 'Entry not allowed (bans or conflict)' }
  ];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const nameOf = code => { const c = typeof COUNTRIES !== 'undefined' && COUNTRIES.find(x => x.code === code); return c ? c.name : (VISA_EXTRA_NAMES[code] || code.toUpperCase()); };
  const flagOf = code => { const c = typeof COUNTRIES !== 'undefined' && COUNTRIES.find(x => x.code === code); return c ? c.flag : '🏳️'; };

  // [{ code, cat, days }] for every destination, sorted by name
  function visaList(pp) {
    const row = typeof VISA !== 'undefined' && VISA[pp]; if (!row) return [];
    return row.split(',').map((t, i) => ({ code: VISA_DEST[i], cat: t[0], days: t.length > 1 ? +t.slice(1) : 0 }))
      .filter(x => x.cat !== '-' && x.cat).sort((a, b) => nameOf(a.code).localeCompare(nameOf(b.code)));
  }
  window.visaList = visaList;
  window.VISA_CATS = CATS;

  window.renderVisaExplorer = function (el, opts) {
    if (!el || typeof VISA === 'undefined') return;
    const o = Object.assign({ passport: '', fixed: false }, opts || {});
    let pp = o.passport && VISA[o.passport] ? o.passport : '', filter = '', query = '';
    const passports = (typeof COUNTRIES !== 'undefined' ? COUNTRIES.map(c => c.code) : Object.keys(VISA)).filter(c => VISA[c]).sort((a, b) => nameOf(a).localeCompare(nameOf(b)));

    function draw() {
      const list = pp ? visaList(pp) : [];
      const count = k => list.filter(x => x.cat === k).length;
      const easy = list.filter(x => 'FAT'.includes(x.cat)).length;
      const q = query.trim().lllFold();
      /* a typed destination searches EVERY category (the category tiles only filter an empty search), and understands common short names */
      const ALIAS = { usa: 'us', 'u.s.a': 'us', america: 'us', 'united states of america': 'us', uk: 'gb', 'u.k': 'gb', britain: 'gb', 'great britain': 'gb', england: 'gb', scotland: 'gb', wales: 'gb',
        uae: 'ae', emirates: 'ae', holland: 'nl', czech: 'cz', korea: 'kr', 'south korea': 'kr', 'north korea': 'kp', russia: 'ru', burma: 'mm', ivory: 'ci', 'ivory coast': 'ci', turkiye: 'tr', swaziland: 'sz', 'east timor': 'tl', macedonia: 'mk', drc: 'cd', 'dr congo': 'cd', vatican: 'va' };
      const matchQ = x => { const n = nameOf(x.code).lllFold(); return n.includes(q) || x.code === q || ALIAS[q] === x.code || (ALIAS[q] && n.includes(String(ALIAS[q]).lllFold())); };
      const searching = !!q;
      const shown = searching ? list.filter(matchQ) : list.filter(x => !filter || x.cat === filter);
      el.innerHTML = `
        <div class="visa-head">
          <h3>🛂 ${o.fixed ? `Where a ${esc(nameOf(pp))} passport can go` : 'Where can this passport go?'}</h3>
          ${o.fixed ? '' : `<label class="visa-pick">Passport <select class="visa-select"><option value="">Choose a country…</option>${passports.map(c => `<option value="${c}"${c === pp ? ' selected' : ''}>${esc(nameOf(c))}</option>`).join('')}</select></label>`}
        </div>
        ${!pp ? `<p class="visa-empty">Pick a passport to see every country it can visit, and how. Set your home country in <strong>Customise passport</strong> above and it opens on yours.</p>` : `
        <p class="visa-score"><strong>${easy}</strong> of ${list.length} destinations without a visa in advance (visa-free, visa on arrival or eTA).</p>
        <div class="visa-tiles" role="group" aria-label="Filter by entry rule">
          ${CATS.map(c => `<button type="button" class="visa-tile cat-${c.k}${filter === c.k ? ' active' : ''}" data-cat="${c.k}" title="${esc(c.note)}"><span class="vt-n">${count(c.k)}</span><span class="vt-l">${c.icon} ${c.label}</span></button>`).join('')}
        </div>
        <div class="search-row visa-search-row"><input type="text" class="search-input visa-search" placeholder="Find a destination…" value="${esc(query)}" autocomplete="off"></div>
        <p class="visa-status">${searching ? `Searching every category for “${esc(query.trim())}”: ` : (filter ? `${CATS.find(c => c.k === filter).label}: ` : '')}${shown.length} ${shown.length === 1 ? 'country' : 'countries'}${filter && !searching ? ' · <button type="button" class="visa-clear">show all</button>' : ''}${searching && filter ? ' · <button type="button" class="visa-clear">clear category filter</button>' : ''}</p>
        <ul class="visa-list">${shown.map(x => { const c = CATS.find(k => k.k === x.cat) || CATS[4];
          return `<li class="cat-${x.cat}"><span class="vl-flag">${flagOf(x.code)}</span><span class="vl-name">${esc(nameOf(x.code))}</span><span class="vl-badge">${c.icon} ${c.label}${x.days ? ` · ${x.days} days` : ''}</span></li>`; }).join('')}</ul>
        <p class="fossil-note">Entry rules for ordinary passports and short tourist visits, from the Passport Index (passportindex.org) via the open passport-index-data dataset, updated ${esc(typeof VISA_UPDATED !== 'undefined' ? VISA_UPDATED : '')}. Rules change often, so always check with the destination's embassy before travelling.</p>`}`;
      const sel = el.querySelector('.visa-select'); if (sel) sel.addEventListener('change', e => { pp = e.target.value; filter = ''; draw(); });
      el.querySelectorAll('.visa-tile').forEach(b => b.addEventListener('click', () => { filter = filter === b.dataset.cat ? '' : b.dataset.cat; draw(); }));
      const clr = el.querySelector('.visa-clear'); if (clr) clr.addEventListener('click', () => { filter = ''; draw(); });
      const inp = el.querySelector('.visa-search');
      if (inp) inp.addEventListener('input', e => { query = e.target.value; const pos = e.target.selectionStart; draw(); const n = el.querySelector('.visa-search'); n.focus(); n.setSelectionRange(pos, pos); });
    }
    el.setPassport = code => { if (VISA[code]) { pp = code; filter = ''; draw(); } };
    draw();
  };
})();
