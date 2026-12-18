/* Research Log pages: research-log.html?c=<code> loads notes-<code>.js (made by sources/notes/build-notes.py),
   which calls FIELD_NOTES_LOAD({...}). Photos: save notes-<code>-<name>.jpg in this folder; until then a small
   dashed box shows the exact filename. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const slug = s => {const raw=String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(raw.length<=160)return raw;let h=5381;for(const c of raw)h=((h*33)^c.charCodeAt(0))>>>0;return raw.slice(0,148).replace(/-$/,'')+'-'+h.toString(36);};
  const code = (new URLSearchParams(location.search).get('c') || '').trim().toLowerCase().replace(/[^a-z]/g, '');
  const body = document.getElementById('fn-body'), toc = document.getElementById('fn-toc');
  const country = typeof COUNTRIES !== 'undefined' && COUNTRIES.find(c => c.code === code);

  function fail(msg) {
    body.innerHTML = `<div class="fn-fallback" role="status" style="max-width:520px;margin:24px auto;padding:20px 22px;border:1px solid #2a3558;border-radius:14px;background:#141A2E;color:#e8ecf7"><h2 style="margin:0 0 8px;font:700 1.25rem Georgia,serif;color:#D4AF37">Research Log not found</h2><p style="margin:0 0 14px">${msg}</p><a class="btn" href="countries.html" style="display:inline-block">Browse all countries</a> <a href="map.html" style="margin-left:10px">Open the World Map</a></div>`;
  }
  if (!code || !country) return fail(code ? 'We could not find a country with the code “' + esc(code) + '”. Check the link, or pick a country from the Atlas.' : 'No country was chosen. Pick one from the Atlas to open its Research Log.');
  document.getElementById('fn-title').innerHTML = `${esc(country.name)} <span class="scan">Research Log</span>`;
  document.getElementById('fn-eyebrow').textContent = `Research Log · Case No. ${country.case}`;
  document.getElementById('fn-lede').textContent = country.teaser || '';
  document.title = `${country.name} Research Log — Lazer Learning Lab`;

  const photo = (people, caption, legacy) => {
    let file = `notes-${code}-${slug((people && people.length ? people : [caption]).join(' '))}.jpg`;
    if (legacy && !(window.lllImageExists && window.lllImageExists(file)) && window.lllImageExists && window.lllImageExists(legacy)) file = legacy;   // slot renamed in T8az: an already-saved photo under the old name still shows
    const ok = window.lllImageExists && window.lllImageExists(file);
    return `<figure class="fn-fig${ok ? '' : ' awaiting'}"><img data-curator-file="${file}" src="${ok ? file : (window.LLL_AWAITING_PHOTO || 'images/countries/awaiting-photo.svg')}" alt="${ok ? esc(caption) : esc(caption)}" loading="lazy" onerror="this.onerror=null;this.closest('figure').classList.add('awaiting');this.src='images/countries/awaiting-photo.svg'">
      <span class="fn-fig-empty" aria-hidden="true"></span><figcaption>${esc(caption)}</figcaption></figure>`;
  };
  // Source-controlled curator image slots: saving this exact JPG path replaces
  // the quiet gradient fallback automatically. Never request visitor uploads.
  const curatorImage=(file,caption)=>`<figure class="fn-curator-image museum29-country-photo${(window.lllImageExists&&window.lllImageExists(file))?'':' awaiting'}"><img data-curator-file="${file}" src="${(window.lllImageExists&&window.lllImageExists(file))?file:(window.LLL_AWAITING_PHOTO||'images/countries/awaiting-photo.svg')}" alt="${esc(caption)}" loading="lazy" onerror="this.onerror=null;this.closest('figure').classList.add('awaiting');this.src='images/countries/awaiting-photo.svg'"><div class="museum29-country-photo-fallback" role="img" aria-label="${esc(caption)} — photograph under curation"><span aria-hidden="true">◇</span><strong>${esc(caption)}</strong><small>ARCHIVE PHOTOGRAPH</small></div><figcaption class="visually-hidden">${esc(caption)}</figcaption></figure>`;
  const countryImage=(name,caption)=>curatorImage(`images/countries/${code}/${name}.jpg`,caption);
  /* one .jpg per species, site-wide: animal-<canonical-slug>.jpg (the flat-photo guard also accepts <canonical-slug>.jpg) */
  const wildLink = (a, N) => { const c = window.LLL_ANIMAL_CANON || {}, sl = c[String(a[1] || '').trim().toLowerCase()]; return sl ? `<a class="fn-wild" href="animals.html?species=${encodeURIComponent(sl)}&from=${encodeURIComponent(code)}&country=${encodeURIComponent(N)}" title="Open ${esc(a[0])} in the Wildlife wing">${esc(a[0])} <span aria-hidden="true">🐾</span></a>` : esc(a[0]); };
  const animalFile = a => { const c = window.LLL_ANIMAL_CANON || {}; return 'animal-' + (c[String(a[1] || '').trim().toLowerCase()] || slug(a[0])) + '.jpg'; };
  /* food and drinks: one .jpg per dish/drink site-wide (food-<slug>.jpg / drink-<slug>.jpg, qa/t8cg_food_dedupe.py); a photo saved under the old per-country name still shows */
  const entryImage=(group,name,caption)=>{
    if(group!=='food'&&group!=='drinks') return countryImage(group+'-'+slug(name),caption);
    const cm=(window.LLL_FOOD_CANON&&window.LLL_FOOD_CANON[group]||{})[name]||slug(name);
    const flat=(group==='food'?'food-':'drink-')+cm+'.jpg', legacy=`images/countries/${code}/${group}-${slug(name)}.jpg`;
    return curatorImage((window.lllImageExists&&!window.lllImageExists(flat)&&window.lllImageExists(legacy))?legacy:flat,caption);
  };
  /* entries are [emoji, name, story] (hand-written), [emoji, name] (description not yet sourced) or the older 4-6 field form */
  const more = (arr, label) => { const n = arr.filter(r => r.length < 3); return n.length ? `<p class="fn-more"><span class="fn-k">${label}</span> ${n.map(r => esc(r[1])).join(' · ')} <span class="fn-more-note">— descriptions Not yet sourced.</span></p>` : ''; };
  const rich = arr => arr.filter(r => r.length >= 3);
  const story = (r, legacy) => r.length === 3 ? `<p class="fn-story">${esc(r[2])}</p>` : r.length < 3 ? '<p class="fn-story">Not yet sourced.</p>' : legacy();
  const facts = obj => (typeof obj === 'string' || Array.isArray(obj)) ? `<p>${esc(Array.isArray(obj) ? obj.join(', ') : obj)}</p>` : `<dl class="ally-facts fn-facts">${Object.entries(obj).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  const fun = t => t ? `<p class="fn-fun"><strong>💡 Fun Fact</strong> ${esc(t)}</p>` : '';
  // Older Bhutan/Norway dossiers use structured arrays; recent dossiers use written prose.
  // Render both without reducing or dropping any of the original country text.
  const paragraph = value => value == null ? '' : `<p>${esc(value)}</p>`;
  const orderedEntries = (value, format) => {
    if (typeof value === 'string') return paragraph(value);
    if (Array.isArray(value)) return `<ol class="fn-steps">${value.map(format).join('')}</ol>`;
    if (value && typeof value === 'object') return facts(value);
    return '';
  };
  const descriptiveEntries = (value, format) => {
    if (typeof value === 'string') return paragraph(value);
    if (Array.isArray(value)) return `<ul class="fn-list">${value.map(format).join('')}</ul>`;
    if (value && typeof value === 'object') return facts(value);
    return '';
  };
  const chipOrParagraph = value => typeof value === 'string' ? paragraph(value) :
    Array.isArray(value) ? `<div class="fn-chips">${value.map(x => `<span class="ally-chip plain">${esc(x)}</span>`).join('')}</div>` : '';
  const bulletOrParagraph = value => typeof value === 'string' ? paragraph(value) :
    Array.isArray(value) ? `<ul class="fn-list">${value.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';

  let notesLoaded = false;
  window.FIELD_NOTES_LOAD = function (d) {
    // Only the requested dossier is allowed to update the Research Log page.
    if (!d || d.code !== code) return;
    notesLoaded = true;
    const N = d.displayName || d.name, S = [];
    const sec = (id, title, html) => S.push({ id, title, html: `<section class="fn-sec" id="${id}"><h2>${title}</h2>${html}</section>` });

    // History: significant historical figures only. Event timelines belong in the Time Machine.
    const h = d.history || {};
    const EVENT_WORDS = /\b(history|constitution|treaty|war|wars|battle|revolution|independence|emancipation|colonial|colonisation|empire|dynasty|kingdom|valley|mosque|city|peoples?|legend|foundation|accord|pact|agreement|conflict|era|period|movement|massacre|genocide|occupation|migration|reform|civilisation|civilization|culture|sugar|after|before|since|republic|union|federation|settlement|ruins?|temple|castle|fort|bridge|island|mountain)\b|\d/i;
    const isFigure = nm => !!nm && !EVENT_WORDS.test(nm) && /^[A-ZÀ-Þ]/.test(nm.trim());
    const figs = [];
    (h.blocks || []).forEach(b => { if (b.figure) (b.figure.people || []).filter(isFigure).forEach(p => { if (!figs.some(f => f.n === p)) figs.push({ n: p, cap: ((b.figure.captions || {})[p]) || b.figure.caption || '' }); }); });
    const leaders = ((d.people || {}).leaders || []).filter(r => r && isFigure(r[0]));
    const lead = leaders.filter(r => !figs.some(f => f.n === r[0]));
    const names = figs.map(f => f.n).concat(leaders.map(r => r[0]));
    const mentions = t => names.some(n => t.indexOf(n) >= 0 || (n.split(' ').length > 1 && t.indexOf(n.split(' ').slice(-1)[0]) >= 0));
    const figBtn = (n, cap) => `<button type="button" class="fn-fig-open" data-fn-fig="${esc(n)}" data-fn-cap="${esc(cap || '')}" aria-haspopup="dialog">${esc(n)}</button>`;
    const figHtml = figs.map(f => `<div class="fn-hfig"><h3>${figBtn(f.n, f.cap)}</h3>${photo([f.n], f.cap || f.n)}</div>`).join('') +
      (lead.length ? `<ul class="fn-people">${lead.map(r => `<li><strong>${figBtn(r[0], r[1])}</strong> ${esc(r[1] || '')}</li>`).join('')}</ul>` : '');
    const paras = (h.blocks || []).filter(b => b.p && mentions(b.p)).map(b => `<p>${esc(b.p)}</p>`).join('');
    sec('history', `History of ${esc(N)} ${esc(d.flagEmoji || '')}`,
      (figHtml || paras ? paras + figHtml : `<p class="fn-sub">Significant historical figures for ${esc(N)}: Not yet sourced.</p>`) +
      `<p class="fn-sub">Looking for events and dates? The <a href="time-machine.html">Time Machine</a> holds the timelines; this chapter follows the people.</p>`);

    // Land
    const L = d.land || {};
    if (L.facts) sec('land', `The Land of ${esc(N)}`, countryImage('landscape','Landscape of '+N) + facts(L.facts) +
      (L.shape ? `<h3>📐 Shape of the Country</h3>${typeof L.shape === 'string' ? paragraph(L.shape) : paragraph(L.shape.text) + facts(Object.fromEntries(Object.entries(L.shape).filter(([k]) => k !== 'text')))}` : '') +
      (L.geography ? `<h3>🏔️ Geography &amp; Landscape</h3><p>${esc(L.geography)}</p>` : '') +
      (L.regions ? `<h3>🌎 Major Regions</h3>${descriptiveEntries(L.regions, r => `<li><strong>${esc(r[0])}</strong> — ${esc(r[1])}</li>`)}` : '') +
      (L.climate ? `<h3>🌦️ Climate &amp; Nature</h3><p>${esc(L.climate)}</p>` : '') + fun(L.funFact));

    // Flag
    const F = d.flag || {};
    if (F.intro) sec('flag', `${esc(N)}'s Flag ${esc(d.flagEmoji || '')}`,
      `<div class="fn-flag"><img src="${(window.lllImageExists&&window.lllImageExists('images/countries/'+code+'/flag.jpg'))?'images/countries/'+code+'/flag.jpg':'flags/'+code+'.png'}" alt="Flag of ${esc(country.name)}" onerror="this.onerror=()=>{this.replaceWith(Object.assign(document.createElement('div'),{className:'flag',textContent:'${country.flag}'}))};this.src='flags/${code}.png'"></div><p>${esc(F.intro)}</p>` +
      (F.history ? `<h3>Flags Through History</h3>${orderedEntries(F.history, r => `<li><strong>${esc(r[0])}</strong> <span class="fn-when">${esc(r[1])}</span> — ${esc(r[2])}</li>`)}` : '') +
      (F.looks ? `<h3>What the Flag Looks Like</h3>${descriptiveEntries(F.looks, r => `<li>${esc(r[0])} <strong>${esc(r[1])}</strong> — ${esc(r[2])}</li>`)}${F.ratio ? `<p><strong>Ratio:</strong> ${esc(F.ratio)}</p>` : ''}` : '') +
      (F.meaning ? `<h3>Meaning of the Colors and Symbols</h3>${descriptiveEntries(F.meaning, r => `<li>${esc(r[0])} <strong>${esc(r[1])}</strong> — ${esc(r[2])}</li>`)}${F.meaningOutro ? `<p>${esc(F.meaningOutro)}</p>` : ''}` : '') +
      (F.why ? `<h3>Why It Mattered</h3><p>${esc(F.why)}</p>` : '') + fun(F.funFact));

    // Currency
    const C = d.currency || {};
    if (C.intro) sec('currency', `Currency of ${esc(N)} 💵`, countryImage('currency','Currency of '+N) + `<p>${esc(C.intro)}</p>` +
      `<h3>What It Looks Like</h3>${C.facts && C.facts !== C.intro ? facts(C.facts) : ''}` +
      (C.coins ? `<p><span class="fn-k">Coins:</span> ${esc(C.coins)}</p>` : '') + (C.banknotes ? `<p><span class="fn-k">Banknotes:</span> ${esc(C.banknotes)}</p>` : '') +
      (C.design ? `<p>${esc(C.design)}</p>` : '') + (C.update ? `<div class="fn-update"><h4>🆕 Current Update</h4><p>${esc(C.update)}</p></div>` : '') +
      (C.represents ? `<h3>What the Currency Represents</h3><p>${esc(C.represents)}</p>` : '') +
      (C.why ? `<h3>🌍 Why It Matters</h3>${bulletOrParagraph(C.why)}` : '') + fun(C.funFact));

    // Passport
    const P = d.passport || {};
    if (P.intro) sec('passport', `Passport of ${esc(N)} 🛂`, countryImage('passport','Passport of '+N) + `<p>${esc(P.intro)}</p><h3>🎨 Passport Design &amp; Identity</h3>` +
      (P.looks ? `<p>${esc(P.looks)}</p>` : '') + (P.tech ? `<p>${esc(P.tech)}</p>` : '') +
      (P.types ? descriptiveEntries(P.types, r => `<li>${esc(r[0])} <strong>${esc(r[1])}</strong> — ${esc(r[2])}</li>`) : '') +
      (P.represents ? `<h3>What It Represents</h3>${chipOrParagraph(P.represents)}` : '') +
      (P.strength ? `<h3>🌍 Global Strength &amp; Ranking</h3><p>${esc(P.strength)}</p>` : '') +
      (P.valuable ? `<h3>💡 Why It's Valuable</h3>${chipOrParagraph(P.valuable)}` : '') +
      (P.outro ? `<p>${esc(P.outro)}</p>` : '') + `<div class="visa-box" id="fn-visa"></div>`);

    // People
    const Pe = d.people || {};
    const plist = (t, sub, rows) => rows && rows.length ? `<h3>${t}</h3>${sub ? `<p class="fn-sub">${sub}</p>` : ''}<ul class="fn-people">${rows.map(r => `<li><strong>${esc(r[0])}</strong> ${esc(r[1])}${photo([r[0]], r[0])}</li>`).join('')}</ul>` : '';
    if (Pe.home) sec('people', esc(Pe.title || `Famous People of ${N}`),
      plist('Homegrown Stars (Born and Raised)', '', Pe.home) +
      plist('Famous Descent', 'Born or raised abroad, with family roots here.', Pe.descent) +
      plist('Political &amp; Global Leaders', 'Figures who shaped the country\'s statehood, government and place in the world.', Pe.leaders));

    // Thanks
    const T = d.thanks || {};
    if (T.items) sec('thanks', `Things You Can Thank ${esc(N)} For`, (T.intro ? `<p>${esc(T.intro)}</p>` : '') +
      T.items.map(it => `<div class="fn-item fn-thanks"><h4>${esc(it.emoji || '')} ${esc(it.title)}${it.tagline ? ` <span class="fn-tag">— ${esc(it.tagline)}</span>` : ''}</h4>
        ${it.by ? `<p class="fn-sub">${esc(it.by)}</p>` : ''}<p><span class="fn-k">What it is:</span> ${esc(it.what)}</p>${it.why ? `<p><span class="fn-k">Why it matters:</span> ${esc(it.why)}</p>` : ''}
        ${it.caption ? photo(it.people, it.caption, it.legacyFile) : ''}</div>`).join('') +
      (T.outro ? `<p class="fn-outro">${esc(T.outro)}</p>` : ''));

    // Wildlife
    const W = d.wildlife || {};
    if (W.animals) sec('wildlife', `Wildlife of ${esc(N)} 🐾`, (W.intro ? `<p>${esc(W.intro)}</p>` : '') +
      `<div class="fn-grid">${W.animals.map(a => `<div class="fn-item">${curatorImage(animalFile(a), a[0] + ' in ' + N)}<h4>${wildLink(a, N)} <em class="fn-sci">${esc(a[1])}</em></h4><p class="fn-sub">${esc(a[2])}</p>
        <p><span class="fn-k">Where found:</span> ${esc(a[3])}</p><p><span class="fn-k">Reality:</span> ${esc(a[4])}</p></div>`).join('')}</div>`);

    if (d.food) sec('food', 'Food 🍽️', `<div class="fn-grid">${rich(d.food).map((r, i) => `<div class="fn-item">${entryImage('food',r[1]||r[0],(r[1]||r[0])+' in '+N)}<h4>${esc(r[0])} ${i + 1}. ${esc(r[1])}</h4>${story(r, () => `<p><span class="fn-k">What it is:</span> ${esc(r[2])}</p><p><span class="fn-k">What it contains:</span> ${esc(r[3])}</p><p><span class="fn-k">The origin:</span> ${esc(r[4])}</p><p><span class="fn-k">Why it became popular:</span> ${esc(r[5])}</p>`)}</div>`).join('')}</div>${more(d.food, 'Also eaten:')}`);
    if (d.drinks) sec('drinks', 'Drinks 🥤', `<div class="fn-grid">${rich(d.drinks).map((r, i) => `<div class="fn-item">${entryImage('drinks',r[1]||r[0],(r[1]||r[0])+' in '+N)}<h4>${esc(r[0])} ${i + 1}. ${esc(r[1])}</h4>${story(r, () => `<p><span class="fn-k">What it is:</span> ${esc(r[2])}</p><p><span class="fn-k">What it contains:</span> ${esc(r[3])}</p><p><span class="fn-k">The origin:</span> ${esc(r[4])}</p><p><span class="fn-k">Why it became popular:</span> ${esc(r[5])}</p>`)}</div>`).join('')}</div>${more(d.drinks, 'Also drunk:')}`);
    if (d.places) sec('places', `🗺️ Places to Visit — ${esc(N)}`, `<div class="fn-grid">${rich(d.places).map((r, i) => `<div class="fn-item">${entryImage('places',r[1]||r[0],(r[1]||r[0])+' in '+N)}<h4>${esc(r[0])} ${i + 1}. ${esc(r[1])}</h4>${story(r, () => `<p><span class="fn-k">What it is:</span> ${esc(r[2])}</p><p><span class="fn-k">What to see:</span> ${esc(r[3])}</p><p><span class="fn-k">Why visit:</span> ${esc(r[4])}</p>`)}</div>`).join('')}</div>${more(d.places, 'Also worth visiting:')}`);

    // Baseline dossiers: sections whose research is not done yet are shown openly, never guessed.
    (d.pending || []).forEach(x => { if (!document.getElementById(x.id)) sec(x.id, esc(x.title), `<p class="fn-nys"><span class="fn-nys-tag">Not yet sourced</span> ${esc(String(x.text).replace(/^Not yet sourced\.\s*/, ''))}</p>`); });
    toc.innerHTML = `<a class="btn btn-travel fn-back" href="countries.html">← Countries</a>` + S.map(s => `<a href="#${s.id}">${s.title.replace(/<[^>]+>/g, '')}</a>`).join('');
    const gdoc = u => /^https:\/\/docs\.google\.com\//.test(u || '') ? u : '';
    const docUrl = gdoc(country.doc) || gdoc(d.doc);
    const docBox = docUrl ? `<aside class="fn-gdoc"><span>Extended notes</span><a class="btn btn-travel" href="${esc(docUrl)}" target="_blank" rel="noopener noreferrer">Open Extended Google Doc Field Notes →</a></aside>` : '';
    const baseBox = d.baseline ? `<aside class="fn-baseline"><strong>Baseline dossier.</strong> The catalogue facts below are checked against the Lab's datasets; narrative sections marked <em>Not yet sourced</em> are open research, not guesses.</aside>` : '';
    body.innerHTML = docBox + baseBox + S.map(s => s.html).join('') +
      `<footer class="fn-sign"><p><strong>Signed, Lazer0502</strong> · Checked ${esc(d.checked || '')}</p>
        <p>© 2026 Lazer Learning Lab. All Rights Reserved. Images belong to their owners and are used for education. See the <a href="policy.html">Editorial Policy &amp; Disclaimer</a>.</p></footer>`;
    if (typeof renderVisaExplorer === 'function') renderVisaExplorer(document.getElementById('fn-visa'), { passport: code, fixed: true });
    if (typeof addPassportStamp === 'function') addPassportStamp(code);   // reading the notes stamps the passport, like opening a doc did
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  };

  const s = document.createElement('script');
  s.src = `notes-${code}.js`;
  s.onerror = () => fail(`The research log for ${esc(country.name)} aren't available yet.`);
  s.onload = () => { if (!notesLoaded) fail(`The research log for ${esc(country.name)} could not be loaded correctly.`); };
  document.body.appendChild(s);

  /* Wing 05 Personal Profile Card for every historical figure under "History of <Country>" (full-screen via lll-profile-modal.js) */
  (function () {
    if (typeof document.addEventListener !== 'function') return;
    let M = null, last = null;
    const ensure = () => { if (M) return M;
      M = document.createElement('div'); M.className = 'pt-modal fn-fig-modal'; M.hidden = true;
      M.innerHTML = '<div class="pt-backdrop" data-fnf-close></div><div class="pt-card fn-fig-card" role="dialog" aria-modal="true" aria-labelledby="fnf-title" tabindex="-1"><button type="button" class="pt-close" data-fnf-close aria-label="Close">×</button><div class="fnf-body"></div></div>';
      document.body.appendChild(M);
      M.addEventListener('click', e => { if (e.target.closest('[data-fnf-close]')) close(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && !M.hidden) close(); });
      return M; };
    const close = () => { if (!M) return; M.hidden = true; document.body.classList.remove('pt-modal-open'); if (last && last.focus) try { last.focus(); } catch (e) {} };
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-fn-fig]'); if (!b) return;
      const n = b.dataset.fnFig, cap = b.dataset.fnCap || '', N = country.name;
      last = b; const m = ensure();
      m.querySelector('.fnf-body').innerHTML = `<p class="fn-sub">Wing 05 · Countries · ${esc(N)}</p><h3 id="fnf-title">${esc(n)}</h3>` + photo([n], cap || n) +
        `<p>${cap ? esc(cap) : 'Not yet sourced'}</p><dl class="fnf-facts"><dt>Country</dt><dd>${esc(N)}</dd><dt>Birth, death and offices</dt><dd>${/\d/.test(cap) ? 'As in the note above; anything further is ' : ''}<a href="policy.html#editorial-standard">Not yet sourced</a></dd></dl>` +
        `<p><a class="btn" href="countries.html#${esc(code)}">Open ${esc(N)}'s country card ↗</a></p>`;
      m.hidden = false; document.body.classList.add('pt-modal-open'); m.querySelector('.fn-fig-card').focus();
    });
  })();
})();
