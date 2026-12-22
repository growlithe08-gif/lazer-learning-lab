
/* Circuit cards: list every driver or constructor tied on the most wins (Imola: Ferrari and Williams, 8 each). */
function f1Ties(c, col, top) {
  const n = {}; (c.winners || []).forEach(w => { n[w[col]] = (n[w[col]] || 0) + 1; });
  const ties = Object.keys(n).filter(k => n[k] === top[1]).sort((a, b) => a.localeCompare(b));
  return ties.length ? (ties.indexOf(top[0]) >= 0 ? [top[0]].concat(ties.filter(x => x !== top[0])) : ties) : [top[0]];
}
/*LLL-IMG-MANIFEST*/window.LLL_COUNTRY_IMAGE_FILES=window.LLL_IMAGE_INDEX||new Set([]);window.lllImageExists=window.lllImageExists||(p=>window.LLL_COUNTRY_IMAGE_FILES.has(p));window.LLL_AWAITING_PHOTO=window.LLL_AWAITING_PHOTO||"images/countries/awaiting-photo.svg";/*END-LLL-IMG-MANIFEST*/
/* ============================================================
   LAZER LEARNING LAB — SHARED SCRIPT
   Handles: nav, card rendering, particle canvas, scroll reveal,
   count-up stats, card tilt, button ripple, spotlight sampler.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  renderCountries();
  initCountryFilters();
  focusCountryFromHash();
  renderPassport();
  renderQuotes();
  initQuotesSearch();
  renderAnimals();
  initAnimalsSearch();
  renderAlliancesPage();
  renderWTOPage();
  initSportsPage();
  renderLabGuide();
  renderPillars();
  renderFAQ();
  renderFAQ('map-faq-list', typeof MAP_FAQS !== 'undefined' ? MAP_FAQS : [], 'map-faq-a');
  renderMakers();
  renderMoments();
  renderAuthorBio();
  initFactOrFiction();
  initSuggestionLinks();
  initMapPage();
  initFossilsPage();
  initPeriodicTable();
  renderPatchNotes();
  initParticles();
  setLiveCounts();
  initScrollReveal();
  initCountUp();
  initCardTilt();
  initRipple();
  initSpotlight();
});

/* ---------- Mobile nav + shrink-on-scroll ---------- */
function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const tabs = document.querySelector('nav.tabs');
  if (toggle && tabs) {
    toggle.addEventListener('click', () => tabs.classList.toggle('open'));
  }
  const head = document.querySelector('.site-head');
  if (head) {
    window.addEventListener('scroll', () => {
      head.classList.toggle('scrolled', window.scrollY > 30);
    }, { passive: true });
  }
  initUpdatesBadge();
}

/* ---------- "What's New" unseen-update badge (shows on every page) ---------- */
const UPDATES_SEEN_KEY = 'lll_last_seen_update';

function hasUnseenUpdate() {
  try {
    if (typeof PATCH_NOTES === 'undefined' || !PATCH_NOTES.length) return false;
    const lastSeen = localStorage.getItem(UPDATES_SEEN_KEY);
    return lastSeen !== PATCH_NOTES[0].week;
  } catch (e) {
    return false;
  }
}

function markUpdatesSeen() {
  try {
    if (typeof PATCH_NOTES !== 'undefined' && PATCH_NOTES.length) {
      localStorage.setItem(UPDATES_SEEN_KEY, PATCH_NOTES[0].week);
    }
  } catch (e) { /* storage unavailable */ }
}

function initUpdatesBadge() {
  const navLink = document.querySelector('nav.tabs a[href="updates.html"]');
  if (navLink && hasUnseenUpdate() && !navLink.querySelector('.new-badge')) {
    navLink.insertAdjacentHTML('beforeend', ' <span class="new-badge">New</span>');
  }
}

/* ---------- Render patch notes (updates.html) ---------- */
function renderPatchNotes() {
  const wrap = document.getElementById('patch-notes-list');
  if (!wrap || typeof PATCH_NOTES === 'undefined') return;

  wrap.innerHTML = PATCH_NOTES.map((entry, i) => `
    <article class="patch-entry">
      <span class="patch-week">${entry.week}${i === 0 ? ' <span class="patch-latest">Latest</span>' : ''}</span>
      <ul class="patch-list">
        ${entry.changes.map(c => `<li>${c}</li>`).join('')}
      </ul>
    </article>
  `).join('');

  if (scrollRevealReady) wrap.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));

  markUpdatesSeen();
}

/* ---------- Render countries grid ---------- */
/* ---------- Passport stamp storage (localStorage) ---------- */
const PASSPORT_KEY = 'lll_passport_stamps';

function getPassportStamps() {
  try {
    return JSON.parse(localStorage.getItem(PASSPORT_KEY) || '[]');
  } catch (e) {
    return [];
  }
}
function isStamped(code) {
  return getPassportStamps().includes(code);
}
function addPassportStamp(code) {
  const stamps = getPassportStamps();
  if (!stamps.includes(code)) {
    stamps.push(code);
    try { localStorage.setItem(PASSPORT_KEY, JSON.stringify(stamps)); } catch (e) { /* storage unavailable */ }
    // remember the day, so the "visited" stamp can show it
    try { const d = JSON.parse(localStorage.getItem(STAMP_DATES_KEY) || '{}'); if (!d[code]) { d[code] = new Date().toISOString().slice(0, 10); localStorage.setItem(STAMP_DATES_KEY, JSON.stringify(d)); } } catch (e) { /* storage unavailable */ }
  }
}

/* ---------- The "visited" ink stamp (Countries page cards). Same look as the LLL Airways arrival stamp. ---------- */
const STAMP_DATES_KEY = 'lll_stamp_dates';
function stampDateOf(code) {
  try { const d = JSON.parse(localStorage.getItem(STAMP_DATES_KEY) || '{}')[code]; if (!d) return '';
    const [y, m, day] = d.split('-'); return `${day} ${'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[+m - 1]} ${y}`; } catch (e) { return ''; }
}
function visitStampHTML(code, fresh) {
  const c = countryByCode(code); if (!c) return '';
  const ap = typeof AIRPORTS !== 'undefined' && AIRPORTS[code];
  const mid = ap ? ap.iata : code.toUpperCase(), date = stampDateOf(code);
  let name = c.name.toUpperCase(); if (name.length > 16) name = name.slice(0, 15).trim() + '.';
  let h = 0; for (const ch of code) h = h * 31 + ch.charCodeAt(0);
  const tilt = -20 + (h % 15), id = 'vs-' + code + '-' + Math.random().toString(36).slice(2, 7);
  return `<span class="visit-stamp${fresh ? ' fresh' : ''}" style="--tilt:${tilt}deg" role="img" aria-label="Visited ${c.name}${date ? ', stamped ' + date : ''}" title="Visited${date ? ' · stamped ' + date : ''}">
    <svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="${id}" d="M32 100 A68 68 0 1 1 168 100 A68 68 0 1 1 32 100"/></defs>
      <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" stroke-width="5"/>
      <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" stroke-width="2.5"/>
      <text font-size="15" font-weight="700" letter-spacing="2.5" fill="currentColor" font-family="IBM Plex Mono, monospace"><textPath href="#${id}">VISITED · ${name} · LLL ·</textPath></text>
      <text x="100" y="${date ? 100 : 108}" text-anchor="middle" font-size="44" font-weight="700" fill="currentColor" font-family="Space Grotesk, sans-serif">${code.toUpperCase()}</text>
      ${ap ? `<text x="100" y="${date ? 120 : 132}" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor" font-family="IBM Plex Mono, monospace">VIA ${mid}</text>` : ''}
      ${date ? `<text x="100" y="138" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor" font-family="IBM Plex Mono, monospace">${date}</text>` : ''}
    </svg></span>`;
}
function resetPassportStamps() {
  try { localStorage.removeItem(PASSPORT_KEY); } catch (e) { /* storage unavailable */ }
}

function countryFlagHTML(c) {
  const code = c.code, emoji = String.fromCodePoint(...[...code.toUpperCase()].map(ch => 127397 + ch.charCodeAt(0)));
  const local = lllImageExists('images/countries/'+code+'/flag.jpg') ? 'images/countries/'+code+'/flag.jpg' : '';
  const first = local || `flags/${code}.png`;
  return `<img class="flag-img" src="${first}" alt="Flag of ${c.name}" loading="lazy" data-emoji="${emoji}" data-code="${code}"
           onerror="if(!this.dataset.t){this.dataset.t=1;this.src='flags/'+this.dataset.code+'.png'}else{this.replaceWith(Object.assign(document.createElement('div'),{className:'flag-fallback',textContent:this.dataset.emoji,title:'Flag of ${c.name.replace(/'/g,"\\'")}'}))}">`;
}

function countryCardHTML(c) {
  return `
    <article class="card reveal" data-code="${c.code}">
      ${isStamped(c.code) ? visitStampHTML(c.code) : ''}
      <span class="case-tag">Case No. ${c.case}</span>
      ${countryFlagHTML(c)}
      <h3><a class="card-title-link" href="research-log.html?c=${encodeURIComponent(c.code)}">${c.name}</a></h3>
      <div class="region-tags">${regionTagsHTML(c)}</div>
      ${allianceTagsHTML(c.code)}
      <p class="teaser">${c.teaser}</p>
      <a class="btn" href="research-log.html?c=${encodeURIComponent(c.code)}">Open Research Log →</a>
      ${/^https:\/\/docs\.google\.com\//.test(c.doc || '') ? `<a class="btn btn-ghost" href="${c.doc}" target="_blank" rel="noopener noreferrer">Extended Google Doc ↗</a>` : ''}
    </article>
  `;
}

function renderCountries(list) {
  const grid = document.getElementById('countries-grid');
  if (!grid) return;
  const data = list || COUNTRIES;

  grid.innerHTML = data.length
    ? data.map(countryCardHTML).join('')
    : `<p style="color:var(--text-dim);">No countries match your search yet.</p>`;

  if (scrollRevealReady) grid.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));

  // Clicking through to a country's field notes stamps its passport entry
  if (!grid.dataset.bound) {
    grid.dataset.bound = 'true';
    grid.addEventListener('click', (e) => {
      const link = e.target.closest('a.btn[href^="http"]');
      if (!link) return;
      const card = link.closest('.card');
      const code = card && card.dataset.code;
      if (code && !isStamped(code)) {
        addPassportStamp(code);
        card.insertAdjacentHTML('afterbegin', visitStampHTML(code, true));
      }
    });
  }
}

/* ---------- Countries page: search, region filters, random pick ---------- */
/* ---------- Region → continent(s) lookup (supports transcontinental) ---------- */
const CONTINENT_MAP = {
  "Caribbean": ["North America"],
  "Central Africa": ["Africa"],
  "Central America": ["North America"],
  "Central Asia": ["Asia"],
  "Central Europe": ["Europe"],
  "East Africa": ["Africa"],
  "East Asia": ["Asia"],
  "Eastern Europe": ["Europe"],
  "Middle East": ["Asia"],
  "North Africa": ["Africa"],
  "North America": ["North America"],
  "Northern Europe": ["Europe"],
  "Oceania": ["Oceania"],
  "South America": ["South America"],
  "South Asia": ["Asia"],
  "Southeast Asia": ["Asia"],
  "Southeastern Europe": ["Europe"],
  "Southern Africa": ["Africa"],
  "Southern Europe": ["Europe"],
  "Transcontinental (Africa & Asia)": ["Africa", "Asia"],
  "Transcontinental (Europe & Africa)": ["Europe", "Africa"],
  "Transcontinental (Europe & Asia)": ["Europe", "Asia"],
  "West Africa": ["Africa"],
  "Western Europe": ["Europe"]
};
const ALL_CONTINENTS = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania", "Antarctica"];

function getContinents(region) {
  return CONTINENT_MAP[region] || [];
}

/* ---------- Multi-region helpers (supports countries with several tags) ---------- */
function countryRegions(c) {
  return c.regions || (c.region ? [c.region] : []);
}
function getCountryContinents(c) {
  return [...new Set(countryRegions(c).flatMap(r => getContinents(r)))];
}
function regionTagsHTML(c) {
  return countryRegions(c).map(r => `<span class="region">${r}</span>`).join('');
}

function initCountryFilters() {
  const searchInput = document.getElementById('country-search');
  const tagWrap = document.getElementById('region-tags');
  const randomBtn = document.getElementById('random-country-btn');
  if (!searchInput && !tagWrap && !randomBtn) return; // not on countries.html

  let activeRegion = 'All';

  function applyFilters() {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const filtered = COUNTRIES.filter(c => {
      const regions = countryRegions(c);
      const matchesRegion = activeRegion === 'All' || regions.includes(activeRegion);
      const matchesSearch = !q ||
        c.name.toLowerCase().includes(q) ||
        regions.some(r => r.toLowerCase().includes(q)) ||
        c.teaser.toLowerCase().includes(q);
      return matchesRegion && matchesSearch;
    });
    renderCountries(filtered);
  }

  if (tagWrap) {
    const regions = ['All', ...new Set(COUNTRIES.flatMap(c => countryRegions(c)))];
    tagWrap.innerHTML = regions.map(r =>
      `<button class="week-tab${r === 'All' ? ' active' : ''}" data-region="${r}">${r}</button>`
    ).join('');
    tagWrap.querySelectorAll('.week-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        tagWrap.querySelectorAll('.week-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeRegion = btn.dataset.region;
        applyFilters();
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }

  if (randomBtn) {
    randomBtn.addEventListener('click', () => {
      // Reset filters so the picked country is guaranteed visible
      activeRegion = 'All';
      if (tagWrap) {
        tagWrap.querySelectorAll('.week-tab').forEach(b => b.classList.toggle('active', b.dataset.region === 'All'));
      }
      if (searchInput) searchInput.value = '';
      renderCountries(COUNTRIES);

      const pick = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
      const card = document.querySelector(`.card[data-code="${pick.code}"]`);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('spotlight-pick');
        setTimeout(() => card.classList.remove('spotlight-pick'), 1800);
      }
    });
  }
}

/* ---------- Passport photo page: the photo is a file in the site folder (like the F1 circuit photos) ---------- */
const PASSPORT_PHOTO_EXTS = ['jpg', 'jpeg', 'png', 'webp'];
function passportPhotoBase() {
  const f = (typeof PASSPORT_HOLDER !== 'undefined' && PASSPORT_HOLDER.photo) || 'passport-photo.jpg';
  return f.replace(/\.(jpe?g|png|webp)$/i, '');
}
function passportAvatarHTML() {
  return `<svg class="ph-avatar" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="Default explorer avatar"><circle cx="32" cy="32" r="31" fill="#141A2E" stroke="#D4AF37" stroke-width="2"/><circle cx="32" cy="25" r="10" fill="#D4AF37"/><path d="M12 54c3-12 13-17 20-17s17 5 20 17" fill="#D4AF37"/></svg><span>Explorer avatar</span><small>Optional: add your own photo to the site folder and it replaces this avatar.</small>`;
}
function passportPhotoProbe(wrap, alt) {   // probe each extension off-screen so a missing optional photo never shows a broken image
  const base = passportPhotoBase();
  wrap.classList.add('missing');
  wrap.innerHTML = passportAvatarHTML();
  const tryAt = i => {
    if (i >= PASSPORT_PHOTO_EXTS.length) return;
    const probe = new Image();
    probe.onload = () => { wrap.classList.remove('missing'); wrap.innerHTML = `<img src="${probe.src}" alt="${alt}">`; };
    probe.onerror = () => tryAt(i + 1);
    probe.src = `${base}.${PASSPORT_PHOTO_EXTS[i]}`;
  };
  tryAt(0);
}
/* ---------- The visitor's own passport details (name, nationality, photo, signature), saved on this device ---------- */
const PASSPORT_PROFILE_KEY = 'lll_passport_profile';
function getPassportProfile() { try { return JSON.parse(localStorage.getItem(PASSPORT_PROFILE_KEY) || '{}') || {}; } catch (e) { return {}; } }
function savePassportProfile(p) { try { localStorage.setItem(PASSPORT_PROFILE_KEY, JSON.stringify(p)); return true; } catch (e) { return false; } }
function getHomeCode() { try { return localStorage.getItem('lll_home_airport') || 'LLL'; } catch (e) { return 'LLL'; } }
function setHomeCode(code) { try { localStorage.setItem('lll_home_airport', code || 'LLL'); } catch (e) { /* storage off */ } }
// Shrink an uploaded picture to a 300x400 passport-style JPEG so it fits in the browser's storage
function passportPhotoFromFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) return reject(new Error('Please choose an image file (JPG, PNG, WebP…).'));
    const fr = new FileReader();
    fr.onerror = () => reject(new Error('That file could not be read.'));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('That image could not be opened.'));
      img.onload = () => {
        const W = 300, H = 400, r = Math.max(W / img.width, H / img.height);
        const w = img.width * r, h = img.height * r;
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const g = cv.getContext('2d'); g.fillStyle = '#0b1220'; g.fillRect(0, 0, W, H);
        g.drawImage(img, (W - w) / 2, (H - h) / 2.6, w, h);   // centred, nudged up so faces stay in frame
        resolve(cv.toDataURL('image/jpeg', 0.85));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}

function renderPassportId(stamps) {
  const box = document.getElementById('passport-id');
  if (!box) return;
  const D = typeof PASSPORT_HOLDER !== 'undefined' ? PASSPORT_HOLDER : { name: 'Explorer', nationality: 'Lazer Learning Lab' };
  const P = getPassportProfile();
  const H = { name: P.name || D.name, nationality: P.nationality || D.nationality, motto: P.motto || '', photo: P.photo || '' };
  let dates = {}; try { dates = JSON.parse(localStorage.getItem(STAMP_DATES_KEY) || '{}'); } catch (e) { /* storage off */ }
  const days = stamps.map(c => dates[c]).filter(Boolean).sort();
  const fmt = d => { const [y, m, day] = d.split('-'); return `${day} ${'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[+m - 1]} ${y}`; };
  const home = getHomeCode();
  const ap = home !== 'LLL' && typeof AIRPORTS !== 'undefined' && AIRPORTS[home];
  const hc = home !== 'LLL' ? countryByCode(home) : null;
  const homeLabel = hc ? `${hc.flag} ${hc.name}` : '🇦🇶 South Pole, Antarctica';
  const last = stamps.length ? countryByCode(stamps[stamps.length - 1]) : null;
  const mrzName = H.name.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z]+/g, '<');
  const mrzHome = hc ? hc.code.toUpperCase() + '<' : 'LLL';
  const e = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const field = (k, v) => `<div class="pid-field"><dt>${k}</dt><dd>${v}</dd></div>`;
  const photoHTML = `<figure class="passport-photo" data-alt="Passport photo of ${e(H.name)}"></figure>`;
  box.innerHTML = `
    <div class="pid-top"><span>Passport · Passeport</span><button type="button" class="pid-edit-btn" aria-expanded="false">✏️ Customise passport</button></div>
    <div class="pid-body">
      ${photoHTML}
      <dl class="pid-fields">
        ${field('Name', e(H.name))}
        ${field('Nationality', e(H.nationality))}
        ${field('Home country', homeLabel)}
        ${field('Home airport', ap ? `${ap.iata} · ${e(ap.city)}` : 'LLL · South Pole')}
        ${field('Countries stamped', `${stamps.length} of ${COUNTRIES.length}`)}
        ${field('First stamp', days.length ? fmt(days[0]) : '—')}
        ${field('Latest stamp', last ? `${last.flag} ${last.name}${dates[last.code] ? ' · ' + fmt(dates[last.code]) : ''}` : '—')}
        ${H.motto ? `<div class="pid-field pid-sign"><dt>Signature</dt><dd>${e(H.motto)}</dd></div>` : ''}
      </dl>
    </div>
    <p class="pid-mrz" aria-hidden="true">P&lt;${mrzHome}${mrzName}&lt;&lt;${'&lt;'.repeat(Math.max(4, 30 - mrzName.length))}<br>LLL${String(stamps.length).padStart(3, '0')}${'&lt;'.repeat(8)}${COUNTRIES.length}&lt;&lt;FIELD&lt;NOTEBOOK&lt;&lt;&lt;&lt;</p>
    <form class="pid-editor" hidden>
      <h4>Customise your passport</h4>
      <p class="pid-note">Everything here is saved only in this browser on this device.</p>
      <div class="pid-photo-row">
        <label class="btn btn-travel pid-upload">📷 Upload photo<input type="file" accept="image/*" hidden></label>
        <button type="button" class="btn btn-travel pid-photo-remove"${H.photo ? '' : ' disabled'}>Remove photo</button>
        <span class="pid-msg" role="status"></span>
      </div>
      <div class="pid-form-grid">
        <label>Name<input name="name" maxlength="40" value="${e(P.name || '')}" placeholder="${e(D.name)}"></label>
        <label>Nationality<input name="nationality" maxlength="40" value="${e(P.nationality || '')}" placeholder="${e(hc ? hc.name : D.nationality)}"></label>
        <label>Home country<select name="home"><option value="LLL"${home === 'LLL' ? ' selected' : ''}>🇦🇶 South Pole, Antarctica (LLL)</option>${COUNTRIES.slice().sort((a, b) => a.name.localeCompare(b.name)).map(c => `<option value="${c.code}"${c.code === home ? ' selected' : ''}>${c.flag} ${e(c.name)}</option>`).join('')}</select></label>
        <label>Signature or motto<input name="motto" maxlength="60" value="${e(P.motto || '')}" placeholder="Optional"></label>
      </div>
      <div class="pid-actions">
        <button type="submit" class="btn">Save passport</button>
        <button type="button" class="btn btn-travel pid-cancel">Cancel</button>
        <button type="button" class="btn btn-travel pid-reset">Reset to default</button>
      </div>
    </form>`;
  { const pw = box.querySelector('.passport-photo'), alt = (pw.dataset.alt || 'Passport photo').replace(/"/g, '&quot;');
    if (H.photo && /^data:/.test(H.photo)) pw.innerHTML = `<img src="${H.photo}" alt="${alt}">`; else passportPhotoProbe(pw, alt); }

  // ----- editor -----
  const form = box.querySelector('.pid-editor'), btn = box.querySelector('.pid-edit-btn'), msg = box.querySelector('.pid-msg');
  let newPhoto = null;   // undefined = unchanged, '' = removed, data URL = new
  const open = on => { form.hidden = !on; btn.setAttribute('aria-expanded', on); btn.textContent = on ? '✕ Close editor' : '✏️ Customise passport'; };
  btn.addEventListener('click', () => open(form.hidden));
  box.querySelector('.pid-cancel').addEventListener('click', () => renderPassportId(stamps));
  box.querySelector('.pid-upload input').addEventListener('change', async ev => {
    msg.textContent = 'Preparing photo…';
    try {
      newPhoto = await passportPhotoFromFile(ev.target.files[0]);
      box.querySelector('.passport-photo').outerHTML = `<figure class="passport-photo"><img src="${newPhoto}" alt="New passport photo"></figure>`;
      box.querySelector('.pid-photo-remove').disabled = false;
      msg.textContent = 'Photo ready. Press Save passport to keep it.';
    } catch (err) { msg.textContent = err.message; }
  });
  box.querySelector('.pid-photo-remove').addEventListener('click', () => { newPhoto = ''; msg.textContent = 'Photo will be removed when you save.'; });
  box.querySelector('.pid-reset').addEventListener('click', () => {
    try { localStorage.removeItem(PASSPORT_PROFILE_KEY); } catch (err) { /* storage off */ }
    renderPassportId(stamps); renderVisaBox();
  });
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    const f = new FormData(form), next = Object.assign({}, P);
    ['name', 'nationality', 'motto'].forEach(k => { const v = String(f.get(k) || '').trim(); if (v) next[k] = v; else delete next[k]; });
    if (newPhoto === '') delete next.photo; else if (newPhoto) next.photo = newPhoto;
    setHomeCode(f.get('home'));
    if (!savePassportProfile(next)) { msg.textContent = "Couldn't save: this browser's storage is full or turned off. Try a smaller photo."; return; }
    renderPassportId(stamps); renderVisaBox();
  });
}

// The "where can this passport go" explorer under the passport (visa.js + visa-data.js), opened on the home country
function renderVisaBox() {
  const el = document.getElementById('visa-box');
  if (!el || typeof renderVisaExplorer !== 'function') return;
  const home = getHomeCode();
  renderVisaExplorer(el, { passport: home !== 'LLL' ? home : '' });
}

/* ---------- Render passport (passport.html) ---------- */
function renderPassport() {
  const grid = document.getElementById('passport-grid');
  if (!grid) return;

  const stamps = getPassportStamps();
  renderPassportId(stamps);
  renderVisaBox();

  grid.innerHTML = COUNTRIES.map(c => {
    const stamped = stamps.includes(c.code);
    return `
      <article class="passport-slot ${stamped ? 'stamped' : ''} reveal">
        <img class="flag-img" src="flags/${c.code}.png"
             alt="Flag of ${c.name}" loading="lazy"
             onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'flag',textContent:'${c.flag}'}))">
        <h3>${c.name}</h3>
        ${stamped
          ? `<span class="ink-stamp">Visited</span>`
          : `<span class="not-stamped-label">Not yet visited</span>`
        }
      </article>
    `;
  }).join('');
  if (scrollRevealReady) grid.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));

  const total = COUNTRIES.length;
  const count = stamps.filter(code => COUNTRIES.some(c => c.code === code)).length;

  const countLabel = document.getElementById('passport-count');
  if (countLabel) countLabel.textContent = `${count} / ${total} countries stamped`;

  const bar = document.getElementById('passport-bar-fill');
  if (bar) bar.style.width = `${total ? Math.round((count / total) * 100) : 0}%`;

  const celebration = document.getElementById('passport-celebration');
  if (celebration) {
    celebration.style.display = (total > 0 && count === total) ? 'block' : 'none';
  }

  const resetBtn = document.getElementById('passport-reset');
  if (resetBtn && !resetBtn.dataset.bound) {
    resetBtn.dataset.bound = 'true';
    resetBtn.addEventListener('click', () => {
      if (confirm('Reset your passport? This clears every stamp on this device.')) {
        resetPassportStamps();
        renderPassport();
      }
    });
  }
}

/* ---------- Render quotes ---------- */
function quoteCardHTML(q, i) {
  return `
    <article class="plaque reveal">
      <span class="num">No. ${String(i + 1).padStart(2, '0')}</span>
      <blockquote>${q.text}</blockquote>
      <footer>— ${q.author} <span>· ${q.origin}</span></footer>
    </article>
  `;
}

function renderQuotes(list) {
  const grid = document.getElementById('quotes-grid');
  if (!grid) return;
  const data = list || QUOTES;
  grid.innerHTML = data.length
    ? data.map(quoteCardHTML).join('')
    : `<p style="color:var(--text-dim);">No quotes match your search yet.</p>`;
  if (scrollRevealReady) grid.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));
}

function initQuotesSearch() {
  const input = document.getElementById('quotes-search');
  if (!input) return;
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    const filtered = QUOTES.filter(item =>
      item.text.toLowerCase().includes(q) || item.author.toLowerCase().includes(q)
    );
    renderQuotes(filtered);
  });
}

/* ---------- Render animals ---------- */
// Photo under each animal's fact, like the people in Field Notes: save animal-<name>.jpg in the site folder.
function animalFile(a) {
  return 'animal-' + a.name.replace(/\(.*?\)/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.jpg';
}
function animalPhotoHTML(a) {
  const f = animalFile(a);
  return `<figure class="fn-fig animal-fig"><img src="${f}" alt="${a.name}" loading="lazy" onerror="this.closest('figure').classList.add('empty'); this.remove()">
    <span class="fn-fig-empty" aria-hidden="true"></span><figcaption>${a.name}</figcaption></figure>`;
}
function animalCardHTML(a) {
  return `
    <article class="card reveal">
      <span class="case-tag">Specimen #${a.specimen}</span>
      <div class="flag icon-badge">${a.icon}</div>
      <h3>${a.name}</h3>
      <p class="teaser">${a.fact}</p>
      ${animalPhotoHTML(a)}
    </article>
  `;
}

function renderAnimals(list) {
  const grid = document.getElementById('animals-grid');
  if (!grid) return;
  const data = list || ANIMALS;
  grid.innerHTML = data.length
    ? data.map(animalCardHTML).join('')
    : `<p style="color:var(--text-dim);">No specimens match your search yet.</p>`;
  if (scrollRevealReady) grid.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));
}

function initAnimalsSearch() {
  const input = document.getElementById('animals-search');
  if (!input) return;
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    const filtered = ANIMALS.filter(item =>
      item.name.toLowerCase().includes(q) || item.fact.toLowerCase().includes(q)
    );
    renderAnimals(filtered);
  });
}

/* ---------- World Map page (map.html) ---------- */
let mapListCountries = null; // current filtered/sorted list shown below the map
let mapActiveContinent = 'All';

function initMapPage() {
  const mapEl = document.getElementById('world-map');
  if (!mapEl) return; // not on map.html

  renderContinentBoxes();
  mapListCountries = COUNTRIES.slice().sort((a, b) => a.name.localeCompare(b.name));
  renderMapList(mapListCountries);
  initMapSearch();
  initFossilMapToggle();
  initElementMapToggle();
  initF1MapToggle();
  initWonderMapToggle();
  bindMapPanelEvents();
  initWorldMapWidget();
  initMapLocateSearch();
  applyFossilDeepLink();
  applyElementDeepLink();
  applyCircuitDeepLink();
  applyWonderDeepLink();
}

function renderContinentBoxes() {
  const wrap = document.getElementById('continent-boxes');
  if (!wrap) return;

  wrap.innerHTML = ALL_CONTINENTS.map(cont => {
    const count = COUNTRIES.filter(c => getCountryContinents(c).includes(cont)).length;
    return `
      <button class="continent-box${cont === 'All' ? ' active' : ''}" data-continent="${cont}" ${count === 0 ? 'disabled' : ''}>
        <span class="continent-name">${cont}</span>
        <span class="continent-count">${count} ${count === 1 ? 'country' : 'countries'}</span>
      </button>
    `;
  }).join('') + `
      <button class="continent-box active" data-continent="All">
        <span class="continent-name">All</span>
        <span class="continent-count">${COUNTRIES.length} countries</span>
      </button>
  `;

  // Move the "All" button to the front visually via DOM order
  const allBtn = wrap.querySelector('[data-continent="All"]');
  wrap.prepend(allBtn);
  wrap.querySelectorAll('.continent-box').forEach(b => b.classList.toggle('active', b.dataset.continent === 'All'));

  wrap.querySelectorAll('.continent-box').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      wrap.querySelectorAll('.continent-box').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      mapActiveContinent = btn.dataset.continent;
      applyMapFilters();
    });
  });
}

function initMapSearch() {
  const input = document.getElementById('map-search');
  if (!input) return;
  input.addEventListener('input', applyMapFilters);
}

function applyMapFilters() {
  const input = document.getElementById('map-search');
  const q = (input?.value || '').trim().toLowerCase();
  const filtered = COUNTRIES.filter(c => {
    const matchesContinent = mapActiveContinent === 'All' || getCountryContinents(c).includes(mapActiveContinent);
    const matchesSearch = !q || c.name.toLowerCase().includes(q) || countryRegions(c).some(r => r.toLowerCase().includes(q));
    return matchesContinent && matchesSearch;
  }).sort((a, b) => a.name.localeCompare(b.name));
  mapListCountries = filtered;
  renderMapList(filtered);
}

function renderMapList(list) {
  const grid = document.getElementById('map-country-list');
  if (!grid) return;
  grid.innerHTML = list.length
    ? list.map(countryCardHTML).join('')
    : `<p style="color:var(--text-dim);">No countries match yet.</p>`;
  if (scrollRevealReady) grid.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));

  if (!grid.dataset.bound) {
    grid.dataset.bound = 'true';
    grid.addEventListener('click', (e) => {
      const link = e.target.closest('a.btn[href^="http"]');
      if (!link) return;
      const card = link.closest('.card');
      const code = card && card.dataset.code;
      if (code && !isStamped(code)) {
        addPassportStamp(code);
        card.insertAdjacentHTML('afterbegin', visitStampHTML(code, true));
      }
    });
  }
}

/* ---------- Fossil Files helpers (fossils.html + World Map) ---------- */
function countryByCode(code) {
  return COUNTRIES.find(c => c.code === code);
}
function getFossilCountry(f) {
  return countryByCode(f.country);
}
function fossilPhotoSrc(f) {
  return f.photo || `fossil-${f.id}.jpg`;
}
function miniFlagHTML(c) {
  if (!c) return '';
  return `<img class="mini-flag" src="flags/${c.code}.png" alt="" onerror="this.style.display='none'">`;
}
function fossilPhotoHTML(f) {
  return `
    <div class="fossil-photo-wrap">
      <img class="fossil-photo" src="${fossilPhotoSrc(f)}" alt="${f.name} fossil" loading="lazy"
           onerror="this.parentNode.classList.add('missing'); this.style.display='none'; this.nextElementSibling.style.display='flex';">
      <div class="fossil-placeholder">
        <span class="ph-icon">🦴</span>
        <span class="ph-text" aria-hidden="true"></span>
      </div>
    </div>
    ${f.photoCredit ? `<span class="fossil-credit">Photo: ${f.photoCredit}</span>` : ''}
  `;
}
function fossilFactsHTML(f) {
  const c = getFossilCountry(f);
  return `
    <p class="fossil-meta"><strong>Discovered by:</strong> ${f.discoveredBy}${f.year ? ` (${f.year})` : ''}</p>
    ${f.namedBy ? `<p class="fossil-meta"><strong>Named by:</strong> ${f.namedBy}</p>` : ''}
    <p class="fossil-meta"><strong>Found in:</strong> ${miniFlagHTML(c)}${c ? c.name + ' — ' : ''}${f.site}</p>
  `;
}
function fossilEra(f){
  const p=String(f.period||'').toLowerCase();
  if(/ediacaran|cambrian|ordovician|silurian|devonian|carboniferous|permian/.test(p)&&!/cretaceous|jurassic|triassic/.test(p.replace(/permian to early triassic/,''))) return 'Paleozoic';
  if(/triassic|jurassic|cretaceous/.test(p)) return 'Mesozoic';
  return 'Cenozoic';
}
function fossilCardHTML(f) {
  return `
    <article class="card fossil-card reveal" id="fossil-${f.id}">
      ${fossilPhotoHTML(f)}
      <span class="case-tag">${f.group}</span>
      <h3>${f.name}</h3>
      <div class="region-tags"><span class="region fossil-era era-${fossilEra(f).toLowerCase()}">${fossilEra(f)}</span><span class="region">${f.period}</span><span class="region">${f.mya}</span></div>
      ${fossilFactsHTML(f)}
      <p class="teaser">${f.story||f.fact}</p>
      <a class="btn" href="map.html?fossil=${f.id}">📍 View on Map</a>
    </article>
  `;
}

/* ---------- Fossil Files page (fossils.html) ---------- */
function initFossilsPage() {
  const grid = document.getElementById('fossils-grid');
  if (!grid || typeof FOSSILS === 'undefined') return;

  const input = document.getElementById('fossil-search');
  const tagWrap = document.getElementById('fossil-groups');
  const countEl = document.getElementById('fossil-count');
  const sorted = FOSSILS.slice().sort((a, b) => a.name.localeCompare(b.name));
  let activeGroup = 'All';

  if (countEl) countEl.textContent = `${FOSSILS.length} creatures on file`;

  function apply() {
    const q = (input?.value || '').trim().toLowerCase();
    const list = sorted.filter(f => {
      const c = getFossilCountry(f);
      const matchesGroup = activeGroup === 'All' || f.group === activeGroup;
      const haystack = [f.name, f.group, f.period, f.discoveredBy, f.namedBy, f.site, c ? c.name : ''].join(' ').toLowerCase();
      return matchesGroup && (!q || haystack.includes(q));
    });
    grid.innerHTML = list.length
      ? list.map(fossilCardHTML).join('')
      : `<p style="color:var(--text-dim);">No fossils match yet.</p>`;
    if (scrollRevealReady) grid.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));
  }

  if (tagWrap) {
    const groups = ['All', ...new Set(sorted.map(f => f.group))];
    tagWrap.innerHTML = groups.map(g =>
      `<button class="week-tab${g === 'All' ? ' active' : ''}" data-group="${g}">${g}</button>`
    ).join('');
    tagWrap.querySelectorAll('.week-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        tagWrap.querySelectorAll('.week-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeGroup = btn.dataset.group;
        apply();
      });
    });
  }
  if (input) input.addEventListener('input', apply);

  apply();

  // Deep link from the map: fossils.html#fossil-<id>
  if (location.hash) {
    try {
      const target = document.querySelector(location.hash);
      if (target) {
        target.classList.add('revealed');
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          target.classList.add('spotlight-pick');
          setTimeout(() => target.classList.remove('spotlight-pick'), 2200);
        }, 300);
      }
    } catch (e) { /* invalid hash — ignore */ }
  }
}

/* ---------- Periodic Table page (periodic-table.html) ---------- */
// Where each element sits on the 18-column grid. Rows 1–7 are the periods,
// row 8 is a spacer, and rows 9–10 hold the lanthanides and actinides.
function elementGridPos(z) {
  if (z === 1) return { row: 1, col: 1 };
  if (z === 2) return { row: 1, col: 18 };
  if (z <= 4) return { row: 2, col: z - 2 };
  if (z <= 10) return { row: 2, col: z + 8 };
  if (z <= 12) return { row: 3, col: z - 10 };
  if (z <= 18) return { row: 3, col: z };
  if (z <= 36) return { row: 4, col: z - 18 };
  if (z <= 54) return { row: 5, col: z - 36 };
  if (z <= 56) return { row: 6, col: z - 54 };
  if (z <= 71) return { row: 9, col: z - 54 };
  if (z <= 86) return { row: 6, col: z - 68 };
  if (z <= 88) return { row: 7, col: z - 86 };
  if (z <= 103) return { row: 10, col: z - 86 };
  return { row: 7, col: z - 100 };
}

function hexToRgbString(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
}

function ptPhotoSlot(src, placeholderText, caption, credit) {
  return `
    <figure class="pt-figure">
      <div class="pt-photo-wrap">
        <img class="pt-photo" src="${src}" alt="${caption}" loading="lazy"
             onerror="this.parentNode.classList.add('missing'); this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <div class="pt-placeholder">
          <span class="ph-icon">🖼️</span>
          <span class="ph-text">${placeholderText}</span>
        </div>
      </div>
      <figcaption>${caption}${credit ? ` · Photo: ${credit}` : ''}</figcaption>
    </figure>
  `;
}

function elementCardHTML(e, cat) {
  const alsoCats = (e.alsoCategories || []).map(id => ELEMENT_CATEGORIES.find(c => c.id === id)).filter(Boolean);
  const alsoTags = alsoCats.map(a => `<span class="pt-cat-tag pt-cat-also" style="--cat:${a.color}">also ${a.label}</span>`).join('');
  const catNote = e.categoryNote ? `<p class="pt-catnote">${e.categoryNote}</p>` : '';
  const lvl = (typeof TUMMY_LEVELS !== 'undefined') ? TUMMY_LEVELS.find(l => l.id === e.tummy) : null;
  const tummyBox = lvl ? `
    <div class="tummy-box" style="--lvl:${lvl.color}; --lvl-rgb:${hexToRgbString(lvl.color)}">
      <div class="tummy-head">
        <span class="tummy-dot"></span>
        <strong class="tummy-label">${lvl.label}</strong>
        <span class="tummy-q">Is it good for the tummy?</span>
      </div>
      <p class="tummy-effect"><strong>If you ate it:</strong> ${e.tummyEffect}</p>
      ${e.tummyNote ? `<p class="tummy-note">${e.tummyNote}</p>` : ''}
      <p class="tummy-warn">For learning only. Never taste or eat elements.</p>
    </div>` : '';

  const discovererSlot = e.discovererPhoto
    ? ptPhotoSlot(e.discovererPhoto, `Portrait unavailable`, e.discovererName, e.discovererPhotoCredit)
    : `<figure class="pt-figure">
         <div class="pt-photo-wrap pt-nodiscoverer"><span>No single discoverer — known since ancient times</span></div>
         <figcaption>The discoverer</figcaption>
       </figure>`;

  return `
    <div class="pt-card-head">
      <div class="pt-tile">
        <span class="pt-tile-z">${e.z}</span>
        <span class="pt-tile-sym">${e.symbol}</span>
        <span class="pt-tile-mass">${e.mass}</span>
      </div>
      <div class="pt-card-title">
        <span class="pt-cat-tag">${cat.label}</span>${alsoTags}
        <h3 id="pt-card-title">${e.name}</h3>
        ${e.altName ? `<span class="pt-alt">Also spelled ${e.altName}</span>` : ''}
      </div>
    </div>
    ${catNote}
    <div class="pt-photos">
      ${ptPhotoSlot(e.photo, `Element photograph unavailable`, 'The element', e.photoCredit)}
      ${discovererSlot}
    </div>
    ${tummyBox}
    <dl class="pt-facts">
      <dt>Discovered by</dt><dd>${e.discoveredBy}</dd>
      ${ptDiscoverers(e)}
      <dt>Date</dt><dd>${e.year}</dd>
      <dt>Where</dt><dd>${e.where}</dd>
      <dt>How it was discovered</dt><dd>${e.how}</dd>
      <dt>Used today for</dt><dd>${e.uses}</dd>
    </dl>
    ${(e.countries && e.countries.length)
      ? `<div class="pt-actions"><a class="btn" href="map.html?element=${e.symbol}">📍 View on the World Map</a></div>`
      : ''}
  `;
}

function initPeriodicTable() {
  const grid = document.getElementById('pt-grid');
  if (!grid || typeof ELEMENTS === 'undefined') return;

  const legendEl = document.getElementById('pt-legend');
  const search = document.getElementById('pt-search');
  const countEl = document.getElementById('pt-count');
  const modeEl = document.getElementById('pt-mode');
  const titleEl = document.getElementById('pt-legend-title');
  const summaryEl = document.getElementById('pt-legend-summary');
  const noteEl = document.getElementById('pt-legend-note');

  const catById = {};
  ELEMENT_CATEGORIES.forEach(c => { catById[c.id] = c; });
  const levelById = {};
  (typeof TUMMY_LEVELS !== 'undefined' ? TUMMY_LEVELS : []).forEach(l => { levelById[l.id] = l; });
  const hasTummy = Object.keys(levelById).length > 0;

  // The page ships with the "chemical families" wording; the tummy wording lives here
  const familyText = {
    summary: summaryEl ? summaryEl.textContent : '',
    note: noteEl ? noteEl.textContent : ''
  };
  const tummyText = {
    title: 'Is it good for the tummy, or a little too crummy?',
    summary: "Tiles light up green (safe to eat), yellow (a little too crummy: it can make you ill, hurt you over time, or just isn't known to be safe), or red (deadly). Gray means no one has ever had enough of it to test. Click a color to highlight it, and click any tile to see exactly what would happen if you ate it.",
    note: "Ratings describe swallowing the pure element, or its everyday form, like graphite or a metal. Plenty of elements that rate red or yellow are harmless, or even essential, as part of food, and each card says so. This is a simplified guide for learning and fun, not medical advice. Never taste or eat elements. If anyone swallows something harmful, call your local emergency number or poison centre right away."
  };

  let mode = 'family';   // 'family' (chemical families) or 'tummy' (is it good for the tummy?)
  let activeKey = null;  // the highlighted legend item: a family id or a tummy level id
  let openZ = null;
  let lastFocus = null;

  const keyOf = e => (mode === 'tummy' ? e.tummy : e.category);

  /* --- the grid itself (colors are applied by applyColors) --- */
  ELEMENTS.forEach(e => {
    const { row, col } = elementGridPos(e.z);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pt-cell';
    btn.dataset.z = e.z;
    btn.style.gridRow = row;
    btn.style.gridColumn = col;
    const alsoDots = (e.alsoCategories || []).map(id => catById[id]).filter(Boolean)
      .map(a => `<i style="background:${a.color}"></i>`).join('');
    btn.innerHTML = `<span class="pt-z">${e.z}</span><span class="pt-sym">${e.symbol}</span><span class="pt-name">${e.name}</span>${alsoDots ? `<span class="pt-also">${alsoDots}</span>` : ''}`;
    grid.appendChild(btn);
  });

  // The two dashed "57–71" / "89–103" markers that point down to the f-block rows
  [[6, 'lanthanide', '57–71'], [7, 'actinide', '89–103']].forEach(([row, catId, label]) => {
    const ref = document.createElement('button');
    ref.type = 'button';
    ref.className = 'pt-ref';
    ref.dataset.cat = catId;
    ref.style.gridRow = row;
    ref.style.gridColumn = 3;
    ref.title = `${catById[catId].label}s are listed in the row below`;
    ref.textContent = label;
    grid.appendChild(ref);
  });

  function applyColors() {
    grid.querySelectorAll('.pt-cell').forEach(cell => {
      const e = ELEMENTS.find(x => x.z === Number(cell.dataset.z));
      const pick = (mode === 'tummy' && levelById[e.tummy]) ? levelById[e.tummy] : catById[e.category];
      cell.style.setProperty('--cat', pick.color);
      cell.style.setProperty('--cat-rgb', hexToRgbString(pick.color));
      const alsoLabels = (mode === 'family') ? (e.alsoCategories || []).map(id => catById[id].label) : [];
      const alsoText = alsoLabels.length ? `, also ${alsoLabels.join(' and ')}` : '';
      cell.setAttribute('aria-label', `${e.name}, element ${e.z}, ${pick.label}${alsoText}`);
      cell.title = `${e.name} — ${pick.label}${alsoLabels.length ? ` (also ${alsoLabels.join(' and ')})` : ''}`;
    });
    grid.classList.toggle('pt-tummy-mode', mode === 'tummy');
    grid.querySelectorAll('.pt-ref').forEach(ref => {
      const color = mode === 'tummy' ? '#9aa3b5' : catById[ref.dataset.cat].color;
      ref.style.setProperty('--cat', color);
      ref.style.setProperty('--cat-rgb', hexToRgbString(color));
      ref.classList.toggle('pt-ref-off', mode === 'tummy');
    });
  }

  /* --- legend (also acts as a filter) --- */
  function renderLegend() {
    if (legendEl) {
      const items = mode === 'tummy' ? TUMMY_LEVELS : ELEMENT_CATEGORIES;
      legendEl.innerHTML = items.map(c => {
        const n = ELEMENTS.filter(e => keyOf(e) === c.id).length;
        const k = mode === 'family' ? ELEMENTS.filter(e => (e.alsoCategories || []).includes(c.id)).length : 0;
        return `
        <button type="button" class="pt-legend-item" data-key="${c.id}"
                style="--cat:${c.color}; --cat-rgb:${hexToRgbString(c.color)}">
          <span class="pt-swatch"></span>
          <span><strong>${c.label} (${n}${k ? ` + ${k} also` : ''})</strong><em>${c.blurb}</em></span>
        </button>`;
      }).join('');
    }
    if (titleEl) { titleEl.textContent = tummyText.title; titleEl.hidden = mode !== 'tummy'; }
    if (summaryEl) summaryEl.textContent = mode === 'tummy' ? tummyText.summary : familyText.summary;
    if (noteEl) noteEl.textContent = mode === 'tummy' ? tummyText.note : familyText.note;
    if (modeEl) {
      modeEl.querySelectorAll('.pt-mode-btn').forEach(b => {
        const on = b.dataset.mode === mode;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
  }

  /* --- filtering: legend item + search box --- */
  function applyFilters() {
    const q = (search ? search.value : '').trim().toLowerCase();
    let shown = 0;
    grid.querySelectorAll('.pt-cell').forEach(cell => {
      const e = ELEMENTS.find(x => x.z === Number(cell.dataset.z));
      const primaryHit = !activeKey || keyOf(e) === activeKey;
      const alsoHit = !!activeKey && mode === 'family' && (e.alsoCategories || []).includes(activeKey);
      const okKey = primaryHit || alsoHit;
      const levelLabel = (mode === 'tummy' && levelById[e.tummy])
        ? levelById[e.tummy].label
        : [catById[e.category].label].concat((e.alsoCategories || []).map(id => catById[id].label)).join(' ');
      const hay = [e.name, e.altName || '', e.symbol, String(e.z), e.discoveredBy, e.discovererName || '', levelLabel].join(' ').toLowerCase();
      const ok = okKey && (!q || hay.includes(q));
      cell.classList.toggle('dim', !ok);
      cell.classList.toggle('also-hit', ok && alsoHit && !primaryHit);
      if (ok) shown++;
    });
    grid.querySelectorAll('.pt-ref').forEach(ref => {
      ref.classList.toggle('dim', mode === 'family' && !!activeKey && ref.dataset.cat !== activeKey);
    });
    if (legendEl) {
      legendEl.querySelectorAll('.pt-legend-item').forEach(b => {
        b.classList.toggle('active', b.dataset.key === activeKey);
      });
    }
    if (countEl) {
      countEl.textContent = (activeKey || q)
        ? `${shown} of ${ELEMENTS.length} elements match`
        : `${ELEMENTS.length} elements`;
    }
  }

  function toggleKey(id) {
    activeKey = (activeKey === id) ? null : id;
    applyFilters();
  }

  function setMode(m) {
    mode = (m === 'tummy' && hasTummy) ? 'tummy' : 'family';
    activeKey = null;
    applyColors();
    renderLegend();
    applyFilters();
  }

  if (modeEl) {
    modeEl.addEventListener('click', (ev) => {
      const b = ev.target.closest('.pt-mode-btn');
      if (b) setMode(b.dataset.mode);
    });
  }
  if (legendEl) {
    legendEl.addEventListener('click', (ev) => {
      const item = ev.target.closest('.pt-legend-item');
      if (item) toggleKey(item.dataset.key);
    });
  }
  grid.addEventListener('click', (ev) => {
    const ref = ev.target.closest('.pt-ref');
    if (ref) { if (mode === 'family') toggleKey(ref.dataset.cat); return; }
    const cell = ev.target.closest('.pt-cell');
    if (cell) openCard(Number(cell.dataset.z));
  });

  if (search) {
    search.addEventListener('input', applyFilters);
    search.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Enter') return;
      const q = search.value.trim().toLowerCase();
      if (!q) return;
      const exact = ELEMENTS.find(e => e.name.toLowerCase() === q || e.symbol.toLowerCase() === q || String(e.z) === q);
      const firstMatch = grid.querySelector('.pt-cell:not(.dim)');
      const target = exact || (firstMatch && ELEMENTS.find(e => e.z === Number(firstMatch.dataset.z)));
      if (target) openCard(target.z);
    });
  }

  /* --- the discovery card (a popup) --- */
  const modal = document.createElement('div');
  modal.className = 'pt-modal';
  modal.hidden = true;
  modal.innerHTML = `
    <div class="pt-backdrop" data-close="1"></div>
    <div class="pt-card" role="dialog" aria-modal="true" aria-labelledby="pt-card-title" tabindex="-1">
      <button class="pt-close" type="button" aria-label="Close" data-close="1">×</button>
      <div class="pt-card-body"></div>
      <div class="pt-nav">
        <button type="button" class="pt-prev"></button>
        <button type="button" class="pt-next"></button>
      </div>
    </div>`;
  document.body.appendChild(modal);
  const card = modal.querySelector('.pt-card');
  const body = modal.querySelector('.pt-card-body');
  const prevBtn = modal.querySelector('.pt-prev');
  const nextBtn = modal.querySelector('.pt-next');

  function openCard(z) {
    const e = ELEMENTS.find(x => x.z === z);
    if (!e) return;
    const cat = catById[e.category];
    if (openZ === null) lastFocus = document.activeElement;
    openZ = z;

    card.style.setProperty('--cat', cat.color);
    body.innerHTML = elementCardHTML(e, cat);

    const prev = ELEMENTS.find(x => x.z === z - 1);
    const next = ELEMENTS.find(x => x.z === z + 1);
    prevBtn.disabled = !prev;
    nextBtn.disabled = !next;
    prevBtn.textContent = prev ? `← ${prev.name}` : '';
    nextBtn.textContent = next ? `${next.name} →` : '';

    modal.hidden = false;
    document.body.classList.add('pt-modal-open');
    card.scrollTop = 0;
    card.focus();
    try { history.replaceState(null, '', '#' + e.symbol); } catch (err) { /* file:// or sandbox */ }
  }

  function closeCard() {
    if (openZ === null) return;
    modal.hidden = true;
    document.body.classList.remove('pt-modal-open');
    openZ = null;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (err) { /* ignore */ }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  modal.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-close]')) closeCard();
  });
  prevBtn.addEventListener('click', () => openCard(openZ - 1));
  nextBtn.addEventListener('click', () => openCard(openZ + 1));

  document.addEventListener('keydown', (ev) => {
    if (openZ === null) return;
    if (ev.key === 'Escape') { closeCard(); return; }
    if (ev.key === 'ArrowLeft') { openCard(openZ - 1); return; }
    if (ev.key === 'ArrowRight') { openCard(openZ + 1); return; }
    if (ev.key === 'Tab') {
      const focusable = card.querySelectorAll('button:not([disabled])');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (ev.shiftKey && (document.activeElement === first || document.activeElement === card)) {
        ev.preventDefault(); last.focus();
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault(); first.focus();
      }
    }
  });

  /* --- shareable links: periodic-table.html#Fe (symbol, name, or number) --- */
  function openFromHash() {
    let h = '';
    try { h = decodeURIComponent(location.hash.replace('#', '')).trim().toLowerCase(); } catch (err) { return; }
    if (!h) return;
    const e = ELEMENTS.find(x => x.symbol.toLowerCase() === h || x.name.toLowerCase() === h || String(x.z) === h);
    if (e) openCard(e.z);
  }
  window.addEventListener('hashchange', openFromHash);

  setMode(new URLSearchParams(location.search).get('mode') === 'tummy' ? 'tummy' : 'family');
  openFromHash();
}

/* ---------- The hoverable/clickable world map widget itself ---------- */
let mapPanelPinned = false;   // clicking pins the card so its buttons stay clickable
let showFossilMarkers = false;
let showElementMarkers = false;
let showF1Markers = false;
let showWonderMarkers = false;
let mapMarkerMeta = [];       // parallel to the markers passed to the map: {type, code|id}
let worldMapInstance = null;

function panelPinBarHTML() {
  return mapPanelPinned
    ? `<button class="panel-unpin" type="button">📌 Pinned — click to release</button>`
    : '';
}

function updateMapInfoPanel(c) {
  const panel = document.getElementById('map-info-panel');
  if (!panel) return;
  if (!c) {
    panel.innerHTML = `<p class="map-info-placeholder">Hover a country on the map to preview it here. Click one to pin its card.</p>`;
    return;
  }

  const fossilsHere = (typeof FOSSILS !== 'undefined') ? FOSSILS.filter(f => f.country === c.code) : [];
  const chipsHTML = fossilsHere.length
    ? `<div class="fossil-chips">
         <span class="fossil-chips-label">🦴 Fossils found here</span>
         ${fossilsHere.map(f => `<button class="fossil-chip" type="button" data-fossil="${f.id}">${f.name}</button>`).join('')}
       </div>`
    : '';

  const circuitsHere = circuitsInCountry(c.code);
  const circuitRow = circuitsHere.length
    ? `<div class="fossil-chips element-chips"><span class="fossil-chips-label">🏁 Formula 1 circuits here (${circuitsHere.length})</span>${circuitsHere.map(x => `<button class="element-chip circuit-chip" type="button" data-circuit="${x.id}">${x.name}</button>`).join('')}</div>` : '';
  const wondersHere = wondersInCountry(c.code);
  const wonderRow = wondersHere.length
    ? `<div class="fossil-chips element-chips"><span class="fossil-chips-label">🏛️ Wonders of the World here</span>${wondersHere.map(w => `<button class="element-chip wonder-chip" type="button" data-wonder="${w.id}">${w.kind === 'ancient' && !w.standing ? '👻 ' : ''}${w.name}</button>`).join('')}</div>` : '';
  const allyTags = allianceTagsHTML(c.code);
  const allianceRow = allyTags ? `<div class="fossil-chips element-chips"><span class="fossil-chips-label">🤝 Alliances</span>${allyTags}</div>` : '';
  const elementsHere = elementsInCountry(c.code);
  const elementsHereHTML = elementsHere.length
    ? `<div class="fossil-chips element-chips">
         <span class="fossil-chips-label">⚛️ Elements discovered here (${elementsHere.length})</span>
         ${elementChipsHTML(elementsHere, 12)}
       </div>`
    : '';

  panel.innerHTML = `
    ${panelPinBarHTML()}
    <span class="case-tag">Case No. ${c.case}</span>
    <img class="flag-img" src="flags/${c.code}.png"
         srcset="flags/${c.code}.png 2x"
         alt="Flag of ${c.name}" loading="lazy"
         onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'flag',textContent:'${c.flag}'}))">
    <h3>${c.name}</h3>
    <div class="region-tags">${regionTagsHTML(c)}</div>
    <p class="teaser">${c.teaser}</p>
    <div class="panel-actions panel-actions-pair">
      <a class="btn" href="research-log.html?c=${encodeURIComponent(c.code)}">📂 Open Research Log →</a>
      ${/^https:\/\/docs\.google\.com\//.test(c.doc || '') ? `<a class="btn btn-ghost" href="${c.doc}" target="_blank" rel="noopener noreferrer">Extended Google Doc ↗</a>` : ''}
      ${takeMeThereHTML(c.name, c.code)}
    </div>
    ${wonderRow}
    ${chipsHTML}
    ${elementsHereHTML}
    ${circuitRow}
    ${allianceRow}
  `;
}

/* ---------- Element discovery sites (World Map) ---------- */
function elementsInCountry(code) {
  return (typeof ELEMENTS !== 'undefined') ? ELEMENTS.filter(e => (e.countries || []).includes(code)) : [];
}
function elementsAtSite(id) {
  return (typeof ELEMENTS !== 'undefined') ? ELEMENTS.filter(e => (e.sites || []).includes(id)) : [];
}
function siteById(id) {
  return (typeof ELEMENT_SITES !== 'undefined') ? ELEMENT_SITES.find(s => s.id === id) : null;
}
function elementByRef(ref) {
  if (typeof ELEMENTS === 'undefined' || !ref) return null;
  const r = String(ref).toLowerCase();
  return ELEMENTS.find(e => e.symbol.toLowerCase() === r || e.name.toLowerCase() === r) || null;
}
// A row of clickable element chips; long lists show the first few plus a "show all" button
function elementChipsHTML(list, limit) {
  const chips = list.map((e, i) =>
    `<button class="element-chip${i >= limit ? ' chip-extra' : ''}" type="button" ${i >= limit ? 'hidden' : ''} data-element="${e.symbol}">${e.symbol} · ${e.name}</button>`
  ).join('');
  const more = list.length > limit
    ? `<button class="chip-more" type="button">Show all ${list.length}</button>` : '';
  return chips + more;
}

function circuitsInCountry(code) {
  return (typeof F1_DATA !== 'undefined') ? F1_DATA.circuits.filter(c => c.country === code) : [];
}
function circuitById(id) {
  return (typeof F1_DATA !== 'undefined') ? F1_DATA.circuits.find(c => c.id === id) : null;
}
/* ---------- F1 circuit photos: circuit-<id>.(jpg|jpeg|png|webp); stays hidden if no file exists ---------- */
const CIRCUIT_PHOTO_EXTS = ['jpg', 'jpeg', 'png', 'webp'];
function circuitPhotoFail(img) {
  const i = Number(img.dataset.i) + 1;
  if (i >= CIRCUIT_PHOTO_EXTS.length) {
    const wrap = img.parentNode;
    if (wrap.classList.contains('in-panel')) { wrap.style.display = 'none'; return; }   // the small map card just hides the empty slot
    wrap.classList.add('missing');                                                       // the circuit cards show where the photo goes
    wrap.innerHTML = `<div class="circuit-photo-ph"><span class="ph-icon">📷</span><span>Circuit photograph under curation</span></div>`;
    return;
  }
  img.dataset.i = i;
  img.src = `circuit-${img.dataset.id}.${CIRCUIT_PHOTO_EXTS[i]}`;
}
function circuitPhotoHTML(c, cls) {
  const credit = (typeof CIRCUIT_PHOTO_CREDITS !== 'undefined' && CIRCUIT_PHOTO_CREDITS[c.id]) || '';
  return `<div class="circuit-photo${cls ? ' ' + cls : ''}">
    <img data-id="${c.id}" data-i="0" src="circuit-${c.id}.jpg" alt="${c.fullName}" loading="lazy" onerror="circuitPhotoFail(this)">
    ${credit ? `<span class="circuit-photo-credit">Photo: ${credit}</span>` : ''}
  </div>`;
}

function showCircuitInPanel(c) {
  const panel = document.getElementById('map-info-panel');
  if (!panel) return;
  const home = countryByCode(c.country);
  const recent = c.winners.slice(-3).reverse().map(w => `${w[0]} ${w[2]}`).join(' · ');
  panel.innerHTML = `
    ${panelPinBarHTML()}
    <span class="case-tag">Formula 1 circuit${c.on2026 ? ' · 2026 calendar' : ''}</span>
    <h3>${c.name}</h3>
    ${circuitPhotoHTML(c, 'in-panel')}
    <p class="fossil-meta"><strong>Track:</strong> ${c.fullName}</p>
    <p class="fossil-meta"><strong>Where:</strong> ${c.place}, ${c.countryName}</p>
    <p class="fossil-meta"><strong>Grands Prix:</strong> ${c.races}${c.first ? ` (${c.first}${c.last !== c.first ? ' to ' + c.last : ''})` : ''}</p>
    ${c.topDriver ? `<p class="fossil-meta"><strong>Most wins:</strong> ${c.topDriver[0]} (${c.topDriver[1]})</p>` : ''}
    ${c.topTeam ? `<p class="fossil-meta"><strong>Top team:</strong> ${c.topTeam[0]} (${c.topTeam[1]})</p>` : ''}
    ${recent ? `<p class="teaser">Latest winners: ${recent}</p>` : ''}
    <div class="panel-actions">
      <a class="btn" href="f1.html#vh-f1">All circuits ↗</a>
      ${home ? `<button class="btn panel-back" type="button" data-country="${home.code}">← ${home.name}</button>` : ''}
    </div>
  `;
}

/* T20: people named in an element's discovery, with life dates (People Registry, people-dates.js) and a link to their page */
function ptDiscoverers(e) {
  const L = (window.LLL_ELEMENT_DISCOVERERS || {})[e.z];
  if (!L || !L.length) return '';
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const fmt = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] + ' ' + m[1] : ''; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rows = L.map(([n, slug, b, d]) => {
    const life = b ? fmt(b) + ' – ' + (d ? fmt(d) : '') : '<span class="lll-nys">Birth and death dates not given in the source list</span>';
    const name = slug ? `<a href="people.html#p/${encodeURIComponent(slug)}">${esc(n)}</a>` : esc(n);
    return `<li>${name} <span class="pt-life">${life}</span></li>`;
  }).join('');
  return `<dt>The people</dt><dd><ul class="pt-people">${rows}</ul></dd>`;
}
function showElementInPanel(e) {
  const panel = document.getElementById('map-info-panel');
  if (!panel) return;
  const cat = ELEMENT_CATEGORIES.find(x => x.id === e.category);
  const home = (e.countries || [])[0] ? countryByCode(e.countries[0]) : null;
  panel.innerHTML = `
    ${panelPinBarHTML()}
    <span class="case-tag">Element ${e.z} · ${cat ? cat.label : ''}</span>
    <div class="el-mini" style="--cat:${cat ? cat.color : '#9aa3b5'}">
      <span class="el-mini-z">${e.z}</span><span class="el-mini-sym">${e.symbol}</span>
    </div>
    <h3>${e.name}</h3>
    <p class="fossil-meta"><strong>Discovered by:</strong> ${e.discoveredBy}</p>
    <p class="fossil-meta"><strong>Date:</strong> ${e.year}</p>
    <p class="fossil-meta"><strong>Where:</strong> ${e.where}</p>
    <p class="teaser">${e.how}</p>
    <div class="panel-actions">
      <a class="btn" href="periodic-table.html#${e.symbol}">Full card ↗</a>
      ${home ? `<button class="btn panel-back" type="button" data-country="${home.code}">← ${home.name}</button>` : ''}
    </div>
  `;
}

function showSiteInPanel(site) {
  const panel = document.getElementById('map-info-panel');
  if (!panel) return;
  const list = elementsAtSite(site.id);
  const home = countryByCode(site.country);
  panel.innerHTML = `
    ${panelPinBarHTML()}
    <span class="case-tag">Discovery site</span>
    <h3>${site.name}</h3>
    <p class="teaser">${list.length} element${list.length === 1 ? ' was' : 's were'} first found or isolated here. Click one to read its story.</p>
    <div class="fossil-chips element-chips">
      <span class="fossil-chips-label">⚛️ Elements discovered here</span>
      ${elementChipsHTML(list, 12)}
    </div>
    <div class="panel-actions">
      <a class="btn" href="periodic-table.html">Periodic table ↗</a>
      ${home ? `<button class="btn panel-back" type="button" data-country="${home.code}">← ${home.name}</button>` : ''}
    </div>
  `;
}

function showFossilInPanel(f) {
  const panel = document.getElementById('map-info-panel');
  if (!panel) return;
  const c = getFossilCountry(f);
  panel.innerHTML = `
    ${panelPinBarHTML()}
    <span class="case-tag">${f.group} · Fossil File</span>
    ${fossilPhotoHTML(f)}
    <h3>${f.name}</h3>
    <div class="region-tags"><span class="region">${f.period}</span></div>
    ${fossilFactsHTML(f)}
    <p class="teaser">${f.story||f.fact}</p>
    <div class="panel-actions">
      <a class="btn" href="fossils.html#fossil-${f.id}">Full entry ↗</a>
      ${c ? `<button class="btn panel-back" type="button" data-country="${c.code}">← ${c.name}</button>` : ''}
    </div>
  `;
}

function notListedRecognitionCount(entry) {
  return (entry.recognizedBy || []).length;
}

function recognitionHTML(entry) {
  if (typeof RECOGNITION_BODIES === 'undefined' || !entry.recognizedBy) return '';
  const have = entry.recognizedBy;
  const total = RECOGNITION_BODIES.length;
  const n = have.length;
  const chips = RECOGNITION_BODIES.map(b => {
    const yes = have.includes(b.id);
    return `<span class="recog-chip ${yes ? 'yes' : 'no'}" title="${b.label}: ${b.total} ${b.unit}">${yes ? '✓' : '✕'} ${b.short}</span>`;
  }).join('');
  const score = n === 0
    ? `None of the ${total} bodies list it.`
    : `<strong>${n} of ${total}</strong> bodies list it.`;
  return `
    <div class="recog">
      <span class="recog-title">Recognised by other bodies</span>
      <div class="recog-chips">${chips}</div>
      <p class="recog-score">${score} The more that do, the better its chance of being featured if suggested.</p>
      ${entry.recognitionNote ? `<p class="recog-note">${entry.recognitionNote}</p>` : ''}
    </div>
  `;
}

function showNotListedInPanel(entry) {
  const panel = document.getElementById('map-info-panel');
  if (!panel) return;
  const suggestUrl = (typeof SUGGESTION_FORM_URL !== 'undefined' && SUGGESTION_FORM_URL) ? SUGGESTION_FORM_URL : '';
  panel.innerHTML = `
    ${panelPinBarHTML()}
    <span class="case-tag">Not on our roster</span>
    <h3>${entry.name}</h3>
    <p class="teaser">${entry.name} isn't currently one of our 195 country case files. This is a documented, neutral scope decision, applied consistently — not a judgment on the place itself.</p>
    ${recognitionHTML(entry)}
    <div class="panel-actions">
      <a class="btn" href="policy.html#suggestions">How suggestions work ↗</a>
      ${suggestUrl ? `<a class="btn" href="${suggestUrl}" target="_blank" rel="noopener noreferrer">Suggest ${entry.name} ↗</a>` : ''}
    </div>
  `;
}

function clearMapSelection() {
  if (window.astralClearSelection) window.astralClearSelection();   // the 3D globe's highlight
  if (!worldMapInstance) return;
  try {
    // setSelectedRegions/Markers is additive/toggle, not "set to this list" —
    // clearSelectedRegions/Markers is the actual method for wiping selection.
    if (worldMapInstance.clearSelectedRegions) worldMapInstance.clearSelectedRegions();
    if (worldMapInstance.clearSelectedMarkers) worldMapInstance.clearSelectedMarkers();
  } catch (e) { /* ignore */ }
}

function bindMapPanelEvents() {
  const panel = document.getElementById('map-info-panel');
  if (!panel || panel.dataset.bound) return;
  panel.dataset.bound = 'true';
  panel.addEventListener('click', (e) => {
    const unpin = e.target.closest('.panel-unpin');
    if (unpin) {
      mapPanelPinned = false;
      updateMapInfoPanel(null);
      clearMapSelection();
      return;
    }
    const more = e.target.closest('.chip-more');
    if (more) {
      more.parentElement.querySelectorAll('.chip-extra').forEach(x => { x.hidden = false; });
      more.remove();
      return;
    }
    const wChip = e.target.closest('.wonder-chip');
    if (wChip) { const w = wonderById(wChip.dataset.wonder); if (w) { mapPanelPinned = true; showWonderInPanel(w); } return; }
    const cChip = e.target.closest('.circuit-chip');
    if (cChip) {
      const cc = circuitById(cChip.dataset.circuit);
      if (cc) { mapPanelPinned = true; showCircuitInPanel(cc); }
      return;
    }
    const elChip = e.target.closest('.element-chip');
    if (elChip) {
      const el = elementByRef(elChip.dataset.element);
      if (el) { mapPanelPinned = true; showElementInPanel(el); }
      return;
    }
    const chip = e.target.closest('.fossil-chip');
    if (chip && typeof FOSSILS !== 'undefined') {
      const f = FOSSILS.find(x => x.id === chip.dataset.fossil);
      if (f) { mapPanelPinned = true; showFossilInPanel(f); }
      return;
    }
    const back = e.target.closest('.panel-back');
    if (back) {
      const c = countryByCode(back.dataset.country);
      if (c) { mapPanelPinned = true; updateMapInfoPanel(c); }
    }
  });
}

function initFossilMapToggle() {
  const cb = document.getElementById('toggle-fossils');
  if (!cb) return;
  const wanted = new URLSearchParams(location.search).get('fossil');
  if (wanted && typeof FOSSILS !== 'undefined' && FOSSILS.some(f => f.id === wanted)) {
    showFossilMarkers = true;
  }
  cb.checked = showFossilMarkers;
  cb.addEventListener('change', () => {
    showFossilMarkers = cb.checked;
    initWorldMapWidget();
  });
}

function focusCountryOnMap(code) {
  // In the astral (3D) view, fly the globe to the country instead
  if (window.astralIsActive && window.astralIsActive() && window.astralFocusCountry && window.astralFocusCountry(code)) return;
  if (!worldMapInstance) return;
  // Tiny nations are shown as pins, not shapes — there's nothing to zoom to.
  if (typeof MAP_MARKERS !== 'undefined' && MAP_MARKERS[code]) return;
  try {
    if (worldMapInstance.setFocus) {
      worldMapInstance.setFocus({ regions: [code.toUpperCase()], animate: true });
    }
  } catch (e) { /* ignore */ }
}

function initElementMapToggle() {
  const cb = document.getElementById('toggle-elements');
  if (!cb) return;
  const el = elementByRef(new URLSearchParams(location.search).get('element'));
  if (el && (el.countries || []).length) showElementMarkers = true;
  cb.checked = showElementMarkers;
  cb.addEventListener('change', () => {
    showElementMarkers = cb.checked;
    initWorldMapWidget();
  });
}

/* ---------- The Seven Wonders ---------- */
const wonderById = id => (typeof WONDERS !== 'undefined' ? WONDERS.find(w => w.id === id) : null);
const wondersInCountry = code => (typeof WONDERS !== 'undefined' ? WONDERS.filter(w => w.country === code) : []);
// A Google Maps link: a place's name and coordinates, or a whole country
function takeMeThereURL(query) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query); }
// fly = a country code or wonder id: flight.js turns the click into an LLL Airways flight (Ctrl/Cmd-click still opens Maps)
function takeMeThereHTML(query, fly, flyCountry) { return `<a class="btn btn-travel" href="${takeMeThereURL(query)}" target="_blank" rel="noopener noreferrer"${fly ? ` data-fly="${fly}"${flyCountry ? ` data-fly-country="${flyCountry}"` : ''} title="Fly there with LLL Airways (Ctrl- or Cmd-click opens Google Maps)"` : ' title="Opens Google Maps in a new tab"'}>📍 Take me there</a>`; }
function wonderTag(w) {
  if (w.kind === 'new') return 'New Seven Wonders (2007)';
  return w.standing ? 'Ancient wonder · still standing' + (w.honorary ? ' · honorary New Wonder' : '') : 'Ancient wonder · lost';
}
function showWonderInPanel(w) {
  const panel = document.getElementById('map-info-panel');
  if (!panel || !w) return;
  const home = countryByCode(w.country);
  panel.innerHTML = `
    ${panelPinBarHTML()}
    <span class="case-tag">${wonderTag(w)}</span>
    <h3>${w.kind === 'ancient' && !w.standing ? '👻 ' : '🏛️ '}${w.name}</h3>
    <p class="fossil-meta"><strong>Built:</strong> ${w.built}</p>
    <p class="fossil-meta"><strong>Where:</strong> ${w.place}${home ? ', ' + home.name : ''}</p>
    <p class="fossil-meta"><strong>Today:</strong> ${w.status}</p>
    ${w.unesco ? `<p class="fossil-meta"><strong>🏅 UNESCO World Heritage:</strong> ${w.unesco}</p>` : ''}
    <p class="teaser">${w.fact}</p>
    ${w.kind === 'new' || w.honorary ? `<p class="astral-note-small">The New Seven Wonders were picked in a 2007 public vote run by the New7Wonders Foundation, a private organisation. They're not an official UNESCO list.</p>` : ''}
    <div class="panel-actions">
      ${takeMeThereHTML(w.name + ', ' + (home ? home.name : ''), w.id, w.country)}
      ${home ? `<button class="btn panel-back" type="button" data-country="${home.code}">← ${home.name}</button>` : ''}
    </div>
  `;
}
function initWonderMapToggle() {
  const cb = document.getElementById('toggle-wonders');
  if (!cb || typeof WONDERS === 'undefined') return;
  if (wonderById(new URLSearchParams(location.search).get('wonder'))) showWonderMarkers = true;
  cb.checked = showWonderMarkers;
  cb.addEventListener('change', () => { showWonderMarkers = cb.checked; initWorldMapWidget(); });
}
function applyWonderDeepLink() {
  const w = wonderById(new URLSearchParams(location.search).get('wonder'));
  if (w) { mapPanelPinned = true; showWonderInPanel(w); }
}

function initF1MapToggle() {
  const cb = document.getElementById('toggle-f1');
  if (!cb || typeof F1_DATA === 'undefined') return;
  const qs = new URLSearchParams(location.search);
  if (qs.get('f1') || circuitById(qs.get('circuit'))) showF1Markers = true;
  cb.checked = showF1Markers;
  cb.addEventListener('change', () => { showF1Markers = cb.checked; initWorldMapWidget(); });
}

function applyCircuitDeepLink() {
  if (typeof F1_DATA === 'undefined') return;
  const c = circuitById(new URLSearchParams(location.search).get('circuit'));
  if (!c) return;
  mapPanelPinned = true;
  showCircuitInPanel(c);
  focusCountryOnMap(c.country);
}

function applyElementDeepLink() {
  const el = elementByRef(new URLSearchParams(location.search).get('element'));
  if (!el || !(el.countries || []).length) return;
  mapPanelPinned = true;
  showElementInPanel(el);
  focusCountryOnMap(el.countries[0]);
}

function applyFossilDeepLink() {
  if (typeof FOSSILS === 'undefined') return;
  const id = new URLSearchParams(location.search).get('fossil');
  const f = id && FOSSILS.find(x => x.id === id);
  if (!f) return;
  mapPanelPinned = true;
  showFossilInPanel(f);
  focusCountryOnMap(f.country);
}

function initWorldMapWidget() {
  if (window.astralRefreshPins) window.astralRefreshPins();   // keep the 3D globe's pins in step with the layer toggles
  const mapEl = document.getElementById('world-map');
  if (typeof jsVectorMap === 'undefined') {
    if (mapEl) mapEl.innerHTML = `<p style="color:var(--text-dim); padding:40px; text-align:center;">Map failed to load. Check your internet connection and refresh.</p>`;
    return;
  }

  // Re-creating the map (e.g. when the fossil layer is toggled): clear the old one first
  if (mapEl) mapEl.innerHTML = '';
  document.querySelectorAll('.jvm-tooltip').forEach(el => el.remove());

  const values = {};
  COUNTRIES.forEach(c => { values[c.code.toUpperCase()] = c.doc ? 1 : 0.35; });

  // Marker pins: small nations (amber), places outside our roster (gray),
  // then — if toggled on — fossil sites (pink)
  mapMarkerMeta = [];
  const markers = [];
  const smallCodes = (typeof MAP_MARKERS !== 'undefined') ? Object.keys(MAP_MARKERS) : [];
  smallCodes.forEach(code => {
    const c = countryByCode(code);
    markers.push({ name: c ? c.name : code, coords: MAP_MARKERS[code] });
    mapMarkerMeta.push({ type: 'country', code });
  });
  if (typeof NOT_LISTED !== 'undefined') {
    NOT_LISTED.forEach(entry => {
      markers.push({ name: entry.name, coords: entry.coords, style: { initial: { fill: '#8a93a8' } } });
      mapMarkerMeta.push({ type: 'notlisted', id: entry.id });
    });
  }
  if (showFossilMarkers && typeof FOSSILS !== 'undefined') {
    FOSSILS.forEach(f => {
      markers.push({ name: f.name, coords: f.coords, style: { initial: { fill: '#ff4fa0' } } });
      mapMarkerMeta.push({ type: 'fossil', id: f.id });
    });
  }
  if (showF1Markers && typeof F1_DATA !== 'undefined') {
    F1_DATA.circuits.forEach(ci => {
      markers.push({ name: ci.name, coords: ci.coords, style: { initial: { fill: '#ff9f43' } } });
      mapMarkerMeta.push({ type: 'circuit', id: ci.id });
    });
  }
  if (showWonderMarkers && typeof WONDERS !== 'undefined') {
    WONDERS.forEach(w => {
      const ghost = w.kind === 'ancient' && !w.standing;   // lost ancient wonders show as faded "ghost" pins
      markers.push({ name: w.name, coords: w.coords, style: { initial: ghost ? { fill: '#ff3b5c', 'fill-opacity': 0.3, stroke: '#ff3b5c', 'stroke-width': 1.5, r: 6 } : { fill: '#ff3b5c', stroke: '#ffffff', 'stroke-width': 1.5, r: 6 } } });
      mapMarkerMeta.push({ type: 'wonder', id: w.id });
    });
  }
  if (showElementMarkers && typeof ELEMENT_SITES !== 'undefined') {
    ELEMENT_SITES.forEach(s => {
      markers.push({ name: s.name, coords: s.coords, style: { initial: { fill: '#b388ff' } } });
      mapMarkerMeta.push({ type: 'site', id: s.id });
    });
  }

  worldMapInstance = new jsVectorMap({
    selector: '#world-map',
    map: 'world',
    backgroundColor: 'transparent',
    zoomButtons: true,
    regionStyle: {
      initial: { fill: '#5b5560', stroke: '#0e1420', strokeWidth: 0.5 },
      hover: { fill: '#45e8d6', cursor: 'pointer' },
      selected: { fill: '#ffffff' }
    },
    series: {
      regions: [{
        values: values,
        scale: ['#3a4666', '#45e8d6'],
        normalizeFunction: 'polynomial'
      }]
    },
    markers: markers,
    markerStyle: {
      initial: { fill: '#ffc94a', stroke: '#0e1420', 'stroke-width': 1, r: 5 },
      hover: { fill: '#45e8d6', cursor: 'pointer', r: 7 },
      selected: { fill: '#ffffff', r: 7 }
    },
    onRegionTooltipShow(event, tooltip, code) {
      const c = COUNTRIES.find(x => x.code.toUpperCase() === code.toUpperCase());
      if (c) {
        tooltip.text(`${c.name} — ${countryRegions(c).join(' / ')}${c.doc ? '' : ' (Coming Soon)'}`, false);
        if (!mapPanelPinned) updateMapInfoPanel(c);
      }
    },
    onRegionClick(event, code) {
      const c = COUNTRIES.find(x => x.code.toUpperCase() === code.toUpperCase());
      if (!c) return;
      mapPanelPinned = true;
      clearMapSelection();
      if (worldMapInstance.setSelectedRegions) worldMapInstance.setSelectedRegions([code.toUpperCase()]);
      updateMapInfoPanel(c);
      if (c) window.location.href = 'research-log.html?c=' + encodeURIComponent(c.code);
    },
    onMarkerTooltipShow(event, tooltip, index) {
      const meta = mapMarkerMeta[index];
      if (!meta) return;
      if (meta.type === 'fossil') {
        const f = FOSSILS.find(x => x.id === meta.id);
        if (f) {
          tooltip.text(`🦴 ${f.name} — discovered by ${f.discoveredBy}`, false);
          if (!mapPanelPinned) showFossilInPanel(f);
        }
        return;
      }
      if (meta.type === 'circuit') {
        const ci = circuitById(meta.id);
        if (ci) {
          tooltip.text(`🏁 ${ci.name} — ${ci.races} Grand${ci.races === 1 ? '' : 's'} Prix`, false);
          if (!mapPanelPinned) showCircuitInPanel(ci);
        }
        return;
      }
      if (meta.type === 'site') {
        const site = siteById(meta.id);
        if (site) {
          const n = elementsAtSite(site.id).length;
          tooltip.text(`⚛️ ${site.name} — ${n} element${n === 1 ? '' : 's'} discovered here`, false);
          if (!mapPanelPinned) showSiteInPanel(site);
        }
        return;
      }
      if (meta.type === 'wonder') {
        const w = wonderById(meta.id);
        if (w) { tooltip.text(`${w.kind === 'ancient' && !w.standing ? '👻' : '🏛️'} ${w.name} — ${wonderTag(w)}`, false); if (!mapPanelPinned) showWonderInPanel(w); }
        return;
      }
      if (meta.type === 'notlisted') {
        const entry = NOT_LISTED.find(x => x.id === meta.id);
        if (entry) {
          tooltip.text(`${entry.name} — not on our current roster · listed by ${notListedRecognitionCount(entry)} of ${RECOGNITION_BODIES.length} other bodies`, false);
          if (!mapPanelPinned) showNotListedInPanel(entry);
        }
        return;
      }
      const c = countryByCode(meta.code);
      if (c) {
        tooltip.text(`${c.name} — ${countryRegions(c).join(' / ')}${c.doc ? '' : ' (Coming Soon)'}`, false);
        if (!mapPanelPinned) updateMapInfoPanel(c);
      }
    },
    onMarkerClick(event, index) {
      const meta = mapMarkerMeta[index];
      if (!meta) return;
      mapPanelPinned = true;
      clearMapSelection();
      if (worldMapInstance.setSelectedMarkers) worldMapInstance.setSelectedMarkers([index]);
      if (meta.type === 'fossil') {
        const f = FOSSILS.find(x => x.id === meta.id);
        if (f) showFossilInPanel(f);
        return;
      }
      if (meta.type === 'circuit') {
        const ci = circuitById(meta.id);
        if (ci) showCircuitInPanel(ci);
        return;
      }
      if (meta.type === 'site') {
        const site = siteById(meta.id);
        if (site) showSiteInPanel(site);
        return;
      }
      if (meta.type === 'wonder') { showWonderInPanel(wonderById(meta.id)); return; }
      if (meta.type === 'notlisted') {
        const entry = NOT_LISTED.find(x => x.id === meta.id);
        if (entry) showNotListedInPanel(entry);
        return;
      }
      const c = countryByCode(meta.code);
      if (!c) return;
      updateMapInfoPanel(c);
      if (c) window.location.href = 'research-log.html?c=' + encodeURIComponent(c.code);
    }
  });
}

/* ---------- "Locate on Map" search (map.html) — countries and fossils ---------- */
function initMapLocateSearch() {
  const input = document.getElementById('map-locate-input');
  const btn = document.getElementById('map-locate-btn');
  const list = document.getElementById('map-country-datalist');
  if (!input || !list) return;

  const hasFossils = typeof FOSSILS !== 'undefined';
  const hasNotListed = typeof NOT_LISTED !== 'undefined';
  const hasElements = typeof ELEMENTS !== 'undefined';
  const mappable = hasElements ? ELEMENTS.filter(e => (e.countries || []).length) : [];
  const names = COUNTRIES.map(c => c.name)
    .concat(hasFossils ? FOSSILS.map(f => f.name) : [])
    .concat(hasNotListed ? NOT_LISTED.map(n => n.name) : [])
    .concat(mappable.map(e => e.name));
  list.innerHTML = names
    .slice()
    .sort((a, b) => a.localeCompare(b))
    .map(n => `<option value="${n}"></option>`)
    .join('');

  function locate() {
    const query = input.value.trim().toLowerCase();
    if (!query) return;
    const feedback = document.getElementById('map-locate-feedback');

    let c = COUNTRIES.find(x => x.name.toLowerCase() === query);
    let f = (!c && hasFossils) ? FOSSILS.find(x => x.name.toLowerCase() === query) : null;
    let nl = (!c && !f && hasNotListed) ? NOT_LISTED.find(x => x.name.toLowerCase() === query) : null;
    let el = (!c && !f && !nl) ? mappable.find(x => x.name.toLowerCase() === query) : null;
    if (!c && !f && !nl && !el) c = COUNTRIES.find(x => x.name.toLowerCase().includes(query));
    if (!c && !f && !nl && !el && hasFossils) f = FOSSILS.find(x => x.name.toLowerCase().includes(query));
    if (!c && !f && !nl && !el && hasNotListed) nl = NOT_LISTED.find(x => x.name.toLowerCase().includes(query));

    if (!c && !f && !nl && !el) {
      if (feedback) feedback.textContent = `No country, fossil, or element matches "${input.value}".`;
      return;
    }

    mapPanelPinned = true;

    if (el) {
      if (!showElementMarkers) {
        showElementMarkers = true;
        const cb = document.getElementById('toggle-elements');
        if (cb) cb.checked = true;
        initWorldMapWidget();
      }
      showElementInPanel(el);
      focusCountryOnMap(el.countries[0]);
      if (worldMapInstance && worldMapInstance.setSelectedMarkers && (el.sites || []).length) {
        const idx = mapMarkerMeta.findIndex(m => m.type === 'site' && m.id === el.sites[0]);
        if (idx > -1) { clearMapSelection(); worldMapInstance.setSelectedMarkers([idx]); }
      }
      const home = countryByCode(el.countries[0]);
      if (feedback) feedback.textContent = (el.sites || []).length
        ? `Showing ${el.name} — first found in ${siteById(el.sites[0]).name}. Look for its violet pin on the map.`
        : `Showing ${el.name} — found in ${home ? home.name : 'its home country'}; no single city is recorded for it.`;
      return;
    }

    if (nl) {
      showNotListedInPanel(nl);
      if (worldMapInstance && worldMapInstance.setSelectedMarkers) {
        const markerIndex = mapMarkerMeta.findIndex(m => m.type === 'notlisted' && m.id === nl.id);
        if (markerIndex > -1) { clearMapSelection(); worldMapInstance.setSelectedMarkers([markerIndex]); }
      }
      if (feedback) feedback.textContent = `${nl.name} is now highlighted on the map — it isn't part of our 195-country roster, though; see the gray pin, or our Editorial Policy for why.`;
      return;
    }

    if (f) {
      if (!showFossilMarkers) {
        showFossilMarkers = true;
        const cb = document.getElementById('toggle-fossils');
        if (cb) cb.checked = true;
        initWorldMapWidget();
      }
      showFossilInPanel(f);
      focusCountryOnMap(f.country);
      const fc = getFossilCountry(f);
      if (feedback) feedback.textContent = `Showing ${f.name} — found in ${fc ? fc.name : 'its discovery site'}. Look for its pink pin on the map.`;
      return;
    }

    updateMapInfoPanel(c);
    if (feedback) feedback.textContent = `Showing ${c.name}.`;

    // In the astral (3D) view the globe flies to the country instead of the flat map
    if (window.astralIsActive && window.astralIsActive()) {
      clearMapSelection();
      const flown = window.astralFocusCountry && window.astralFocusCountry(c.code);
      if (feedback) feedback.textContent = flown ? `Showing ${c.name} on the globe.` : `${c.name} can't be placed on the globe.`;
      return;
    }
    if (!worldMapInstance) return;
    const isMarker = typeof MAP_MARKERS !== 'undefined' && MAP_MARKERS[c.code];
    if (isMarker) {
      // Small nations are pins, not shapes — highlight the pin (no reliable zoom-to-pin API)
      const markerIndex = Object.keys(MAP_MARKERS).indexOf(c.code);
      if (markerIndex > -1 && worldMapInstance.setSelectedMarkers) {
        clearMapSelection();
        worldMapInstance.setSelectedMarkers([markerIndex]);
      }
      if (feedback) feedback.textContent = `${c.name} is shown as a small marker dot on the map — a zoomed view isn't available for it, but it's now highlighted.`;
    } else if (worldMapInstance.setFocus) {
      worldMapInstance.setFocus({ regions: [c.code.toUpperCase()], animate: true });
      clearMapSelection();
      if (worldMapInstance.setSelectedRegions) worldMapInstance.setSelectedRegions([c.code.toUpperCase()]);
    }
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') locate();
  });
  if (btn) btn.addEventListener('click', locate);
}

/* ---------- "Suggest one" buttons site-wide ---------- */
function initSuggestionLinks() {
  document.querySelectorAll('.suggest-link').forEach(el => {
    if (typeof SUGGESTION_FORM_URL !== 'undefined' && SUGGESTION_FORM_URL) {
      el.href = SUGGESTION_FORM_URL;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
      el.textContent = el.dataset.label || 'Suggest one ↗';
      el.classList.remove('suggest-disabled');
    } else {
      el.removeAttribute('href');
      el.classList.add('suggest-disabled');
      el.textContent = 'Suggestions coming soon';
    }
  });
}

/* ---------- Alliances (alliances.html) and the WTO page (wto.html) ---------- */
function allianceTotal(a) { return a.members.length + (a.outside || []).length; }

// Alliances are grouped by type so 19 tabs stay easy to scan
const ALLIANCE_GROUPS = ['Global', 'Security', 'Economy & trade', 'Regional & cultural'];
function alliancesOrdered() {
  return ALLIANCES.map((a, i) => [a, i])
    .sort((x, y) => ALLIANCE_GROUPS.indexOf(x[0].group) - ALLIANCE_GROUPS.indexOf(y[0].group) || x[1] - y[1])
    .map(x => x[0]);
}

function fmtISODate(iso) {
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}

function allianceChipHTML(code, extra) {
  const c = countryByCode(code);
  if (!c) return '';
  return `<a class="ally-chip" href="research-log.html?c=${code}" title="Open ${c.name}'s Research Log"><img src="flags/${code}.png" alt="" loading="lazy" onerror="this.style.display='none'"><span>${c.name}${extra ? `<em>${extra}</em>` : ''}</span></a>`;
}

// Small tags for a country's alliances (shown on country cards and map panels)
function allianceTagsHTML(code) {
  if (typeof ALLIANCES === 'undefined') return '';
  const tags = [];
  alliancesOrdered().forEach(a => {
    const isMember = a.members.includes(code);
    const isPartner = (a.partners || []).includes(code);
    const isObs = (a.observers || []).includes(code);
    if (a.id === 'un') { if (isObs) tags.push({ a, label: 'UN observer', href: 'alliances.html#un' }); return; }
    if (isMember) tags.push({ a, label: a.short, href: a.page || `alliances.html#${a.id}`, note: (a.memberNotes || {})[code] });
    else if (isPartner) tags.push({ a, label: `${a.short} ${a.partnerNoun || 'partner'}`, href: `alliances.html#${a.id}` });
    else if (isObs) tags.push({ a, label: `${a.short} observer`, href: `alliances.html#${a.id}` });
  });
  if (!tags.length) return '';
  return `<div class="ally-tags">${tags.map(t => `<a class="ally-tag" href="${t.href}" title="${t.a.name}${t.note ? ' — ' + t.note : ''}${t.a.page && t.a.members.includes(code) ? ' — members\' page' : ''}">${t.label}${t.note ? '*' : ''}</a>`).join('')}</div>`;
}

function renderAlliancesPage() {
  const tabs = document.getElementById('alliance-tabs');
  const panel = document.getElementById('alliance-panel');
  if (!tabs || !panel || typeof ALLIANCES === 'undefined') return;

  const nameOf = code => (countryByCode(code) || { name: code }).name;
  const sortCodes = codes => codes.slice().sort((x, y) => nameOf(x).localeCompare(nameOf(y)));
  const chips = (codes, notes) => sortCodes(codes).map(c => allianceChipHTML(c, notes && notes[c])).join('');

  const order = alliancesOrdered();
  tabs.innerHTML = order.map(a =>
    `<button type="button" class="week-tab" role="tab" data-id="${a.id}">${a.icon} ${a.short}</button>`).join('');

  // Filter the tabs by type of alliance
  const groupsEl = document.createElement('div');
  groupsEl.className = 'week-tabs ally-groups';
  groupsEl.id = 'alliance-groups';
  groupsEl.setAttribute('role', 'group');
  groupsEl.setAttribute('aria-label', 'Filter alliances by type');
  groupsEl.innerHTML = ['All'].concat(ALLIANCE_GROUPS).map(g => {
    const n = g === 'All' ? ALLIANCES.length : ALLIANCES.filter(a => a.group === g).length;
    return `<button type="button" class="week-tab${g === 'All' ? ' active' : ''}" data-group="${g}">${g} (${n})</button>`;
  }).join('');
  tabs.parentNode.insertBefore(groupsEl, tabs);
  let currentGroup = 'All';
  function applyGroup(g, selectFirst) {
    currentGroup = g;
    groupsEl.querySelectorAll('.week-tab').forEach(b => b.classList.toggle('active', b.dataset.group === g));
    tabs.querySelectorAll('.week-tab').forEach(b => {
      const a = ALLIANCES.find(x => x.id === b.dataset.id);
      b.hidden = !(g === 'All' || a.group === g);
    });
    if (selectFirst) { const first = order.find(a => g === 'All' || a.group === g); if (first) show(first.id, true); }
  }
  groupsEl.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-group]');
    if (b) applyGroup(b.dataset.group, b.dataset.group !== 'All');
  });

  function countLabel(a) {
    if (a.id === 'un') return `<strong>${a.members.length}</strong><span>member states<br>+ ${a.observers.length} observers</span>`;
    const unit = a.unit || 'members';
    if (a.partners && a.partners.length) return `<strong>${a.members.length}</strong><span>${unit}<br>+ ${a.partners.length} ${a.partnersLabel || 'partners'}</span>`;
    return `<strong>${allianceTotal(a)}</strong><span>${unit}</span>`;
  }

  function panelHTML(a) {
    const outside = (a.outside || []).length
      ? `<h3 class="ally-sub">Members outside our 195-country roster</h3><ul class="wto-list">${a.outside.map(o => `<li><strong>${o.name}</strong>${o.note ? ` — ${o.note}` : ''}</li>`).join('')}</ul>` : '';
    const partners = (a.partners || []).length
      ? `<h3 class="ally-sub">${a.partnersHeading || 'Partner countries'} (${a.partners.length})</h3><div class="ally-chips">${chips(a.partners)}</div>` : '';
    const observers = (a.observers || []).length
      ? `<h3 class="ally-sub">${a.id === 'un' ? 'Non-member observer states' : 'Observers'} (${a.observers.length}${a.id === 'wto' ? ' on our roster' : ''})</h3><div class="ally-chips">${chips(a.observers, a.observerNotes)}</div>` : '';
    const left = (a.left || []).length
      ? `<h3 class="ally-sub">${a.leftHeading || 'Former members'} (${a.left.length})</h3><div class="ally-chips">${a.left.map(l => allianceChipHTML(l.code, l.note)).join('')}</div>` : '';
    const onRoster = a.members.length;
    return `
      <div class="ally-head">
        <span class="ally-icon">${a.icon}</span>
        <div class="ally-title"><h2>${a.name} <span class="ally-short">${a.short}</span></h2><p class="ally-blurb">${a.blurb}</p></div>
        <div class="ally-count">${countLabel(a)}</div>
      </div>
      <dl class="ally-facts">
        <div><dt>Type</dt><dd>${a.kind}</dd></div>
        <div><dt>Founded</dt><dd>${a.founded}</dd></div>
        <div><dt>Headquarters</dt><dd>${a.hq}</dd></div>
        <div><dt>How it decides</dt><dd>${a.decides}</dd></div>
      </dl>
      <div class="ally-cols">
        <div class="ally-col gain"><h3>🎁 What members gain</h3><ul>${a.gains.map(x => `<li>${x}</li>`).join('')}</ul></div>
        <div class="ally-col duty"><h3>📏 What members must follow</h3><ul>${a.duties.map(x => `<li>${x}</li>`).join('')}</ul></div>
      </div>
      <p class="ally-join"><strong>How a country joins:</strong> ${a.join}</p>
      ${a.note ? `<p class="ally-note">${a.note}</p>` : ''}
      ${a.page ? `<p><a class="btn" href="${a.page}">Open the WTO members' page →</a></p>` : ''}
      <h3 class="ally-sub">Members on our roster (${onRoster})</h3>
      <div class="ally-chips">${chips(a.members, a.memberNotes)}</div>
      ${outside}${partners}${observers}${left}
    `;
  }

  function show(id, pushHash) {
    const a = ALLIANCES.find(x => x.id === id) || ALLIANCES[0];
    if (currentGroup !== 'All' && a.group !== currentGroup) applyGroup('All', false);
    tabs.querySelectorAll('.week-tab').forEach(b => {
      const on = b.dataset.id === a.id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    panel.innerHTML = panelHTML(a);
    if (pushHash) { try { history.replaceState(null, '', '#' + a.id); } catch (e) { /* ignore */ } }
  }

  tabs.addEventListener('click', (ev) => {
    const b = ev.target.closest('.week-tab');
    if (b) show(b.dataset.id, true);
  });
  window.addEventListener('hashchange', () => show(location.hash.replace('#', '')));

  // "Which clubs is a country in?"
  const input = document.getElementById('ally-country');
  const list = document.getElementById('ally-country-list');
  const result = document.getElementById('ally-lookup-result');
  if (list) list.innerHTML = COUNTRIES.map(c => `<option value="${c.name}">`).join('');
  function lookup() {
    const q = (input.value || '').trim().toLowerCase();
    if (!q) { result.innerHTML = ''; return; }
    const c = COUNTRIES.find(x => x.name.toLowerCase() === q) || COUNTRIES.find(x => x.name.toLowerCase().startsWith(q));
    if (!c) { result.textContent = `No country matches "${input.value}".`; return; }
    const tags = allianceTagsHTML(c.code);
    const un = c.code === 'ps' || c.code === 'va' ? 'a UN observer state' : 'a UN member state';
    result.innerHTML = `<strong>${c.name}</strong> is ${un}${tags ? ' and belongs to:' : '.'} ${tags}
      <a class="ally-opencard" href="research-log.html?c=${c.code}">Open its Research Log →</a>`;
  }
  if (input) input.addEventListener('input', lookup);

  show(location.hash.replace('#', '') || ALLIANCES[0].id);
}

function renderWTOPage() {
  const stats = document.getElementById('wto-stats');
  if (!stats || typeof WTO_PAGE === 'undefined') return;
  const P = WTO_PAGE;
  const nameOf = code => (countryByCode(code) || { name: code }).name;
  const total = WTO_MEMBERS.length + WTO_OUTSIDE.length;
  const obsTotal = WTO_OBSERVERS.length + WTO_OBSERVERS_OUTSIDE.length;

  stats.innerHTML = [
    [total, 'members'], [obsTotal, 'observers'], ['1995', 'founded'], ['Geneva', 'headquarters']
  ].map(([n, l]) => `<div class="wto-stat"><strong>${n}</strong><span>${l}</span></div>`).join('');
  document.getElementById('wto-gate').innerHTML =
    `This page is written for the ${total} members. Each member's country card and map card links here, and countries that aren't members don't get that link. (A simple website can't truly lock a page, so anyone who has the address can read it.)`;

  const icons = ['⚖️', '🏛️', '🔒', '🔍', '🤝', '🌱'];
  document.getElementById('wto-principles').innerHTML = P.principles.map((p, i) =>
    `<article class="quick-card" style="cursor:default;"><span class="icon">${icons[i % icons.length]}</span><h3>${p[0]}</h3><p>${p[1]}</p></article>`).join('');
  document.getElementById('wto-agreements').innerHTML = P.agreements.map(p =>
    `<article class="quick-card" style="cursor:default;"><span class="icon">📜</span><h3>${p[0]}</h3><span class="lab-stat">${p[1]}</span><p>${p[2]}</p></article>`).join('');
  document.getElementById('wto-forums').innerHTML = P.forums.map(f => `<li><strong>${f[0]}.</strong> ${f[1]}</li>`).join('');
  const steps = arr => arr.map((s, i) => `<li><span class="wto-step-n">${i + 1}</span><div><strong>${s[0]}</strong><span>${s[1]}</span></div></li>`).join('');
  document.getElementById('wto-disputes').innerHTML = steps(P.disputes);
  document.getElementById('wto-join').innerHTML = steps(P.join);
  document.getElementById('wto-uzbek').textContent = P.note_uzbek;
  document.getElementById('wto-mc14').innerHTML = P.mc14.map(t => `<li>${t}</li>`).join('');

  document.getElementById('wto-members-note').textContent = `${WTO_MEMBERS.length} on our roster, plus ${WTO_OUTSIDE.length} that aren't`;
  const sorted = WTO_MEMBERS.slice().sort((a, b) => nameOf(a[0]).localeCompare(nameOf(b[0])));
  document.getElementById('wto-members').innerHTML = sorted.map(([code, d]) => allianceChipHTML(code, d.slice(0, 4))).join('');
  document.getElementById('wto-outside').innerHTML = WTO_OUTSIDE.map(o => `<li><strong>${o.name}</strong> — joined ${o.joined}. Not on our roster.</li>`).join('');
  document.getElementById('wto-observers').innerHTML =
    WTO_OBSERVERS.slice().sort((a, b) => nameOf(a).localeCompare(nameOf(b))).map(c => allianceChipHTML(c)).join('') +
    WTO_OBSERVERS_OUTSIDE.map(o => `<span class="ally-chip plain"><span>${o.name}<em>not on our roster</em></span></span>`).join('');
  const inWTO = new Set(WTO_MEMBERS.map(m => m[0]).concat(WTO_OBSERVERS));
  const neither = COUNTRIES.filter(c => !inWTO.has(c.code)).map(c => c.code);
  document.getElementById('wto-neither').innerHTML = neither.map(c => allianceChipHTML(c, c === 'ps' ? 'speaking rights' : '')).join('');

  // lookup
  const input = document.getElementById('wto-country');
  const list = document.getElementById('wto-country-list');
  const result = document.getElementById('wto-lookup-result');
  if (list) list.innerHTML = COUNTRIES.map(c => `<option value="${c.name}">`).join('');
  const joined = Object.fromEntries(WTO_MEMBERS);
  function lookup() {
    const q = (input.value || '').trim().toLowerCase();
    if (!q) { result.innerHTML = ''; return; }
    const c = COUNTRIES.find(x => x.name.toLowerCase() === q) || COUNTRIES.find(x => x.name.toLowerCase().startsWith(q));
    if (!c) { result.textContent = `No country matches "${input.value}".`; return; }
    let msg;
    if (joined[c.code]) msg = `<strong>${c.name}</strong> is a WTO member (joined ${fmtISODate(joined[c.code])}).`;
    else if (WTO_OBSERVERS.includes(c.code)) msg = `<strong>${c.name}</strong> is a WTO observer, not a member.`;
    else msg = `<strong>${c.name}</strong> is neither a WTO member nor an observer.`;
    result.innerHTML = `${msg} <a class="ally-opencard" href="countries.html#${c.code}">Open its country card →</a>`;
  }
  if (input) input.addEventListener('input', lookup);
}

// countries.html#se scrolls to and lights up that country's card
function focusCountryFromHash() {
  const m = location.hash.match(/^#([a-z]{2})$/i);
  if (!m) return;
  const card = document.querySelector(`.card[data-code="${m[1].toLowerCase()}"]`);
  if (!card) return;
  card.scrollIntoView({ block: 'center', behavior: 'smooth' });
  card.classList.add('card-spotlight');
  setTimeout(() => card.classList.remove('card-spotlight'), 3500);
}

/* ---------- Sports (wing-experiences.html?wing=6) ---------- */
const OLY_STORE = {};   // medallists loaded so far, keyed by edition id (filled by the olympics-N.js files)
function OLY_MEDALLISTS_LOAD(obj) { Object.keys(obj).forEach(k => { OLY_STORE[k] = obj[k]; }); }

function loadOlyEdition(id, done, fail) {
  if (OLY_STORE[id]) { done(); return; }
  const ed = OLY_EDITIONS.find(e => e.id === id);
  if (!ed || !ed.file) { fail(); return; }
  const s = document.createElement('script');
  s.src = ed.file;
  s.onload = () => (OLY_STORE[id] ? done() : fail());
  s.onerror = fail;
  document.head.appendChild(s);
}

function sportChip(code, label, extra) {
  const c = code ? countryByCode(code) : null;
  const text = label || (c ? c.name : '');
  const inner = `<span>${text}${extra ? `<em>${extra}</em>` : ''}</span>`;
  if (!c) return `<span class="ally-chip plain">${inner}</span>`;
  return `<a class="ally-chip" href="countries.html#${code}" title="Open ${c.name}'s card"><img src="flags/${code}.png" alt="" loading="lazy" onerror="this.style.display='none'">${inner}</a>`;
}

function olyRows(scope, by) {
  const agg = {};
  OLY_TABLE.forEach(r => {
    const e = OLY_EDITIONS[r[0]];
    const ok = scope === 'all' || (scope === 'summer' && e.season === 'Summer') || (scope === 'winter' && e.season === 'Winter') || scope === 'e:' + r[0];
    if (!ok) return;
    const a = agg[r[1]] || (agg[r[1]] = { noc: r[1], g: 0, s: 0, b: 0 });
    a.g += r[2]; a.s += r[3]; a.b += r[4];
  });
  const rows = Object.keys(agg).map(k => Object.assign({}, agg[k], { t: agg[k].g + agg[k].s + agg[k].b }));
  if (by === 'total') {
    rows.sort((x, y) => y.t - x.t || y.g - x.g || y.s - x.s || x.noc.localeCompare(y.noc));
    rows.forEach((r, i) => { const p = rows[i - 1]; r.rank = (p && p.t === r.t && p.g === r.g) ? p.rank : i + 1; });
  } else {
    rows.sort((x, y) => y.g - x.g || y.s - x.s || y.b - x.b || x.noc.localeCompare(y.noc));
    rows.forEach((r, i) => { const p = rows[i - 1]; r.rank = (p && p.g === r.g && p.s === r.s && p.b === r.b) ? p.rank : i + 1; });
  }
  return rows;
}

function olyCountryHTML(noc) {
  const info = OLY_NOC[noc] || [noc, '', 'f'];
  const [name, code, kind] = info;
  if (code) return sportChip(code, name);
  return `<span class="ally-chip plain"><span>${name}<em>${kind === 'o' ? 'not on our roster' : 'former or special team'}</em></span></span>`;
}

const MEDAL_ICON = { G: '🥇', S: '🥈', B: '🥉' };

function renderOlympics(root) {
  const eds = OLY_EDITIONS.map((e, i) => ({ e, i })).reverse();
  root.innerHTML = `
    <div class="sport-subtabs" role="tablist">
      <button type="button" class="week-tab active" data-sub="table">🏅 Medal tables</button>
      <button type="button" class="week-tab" data-sub="medallists">👤 Medallists</button>
    </div>

    <div id="oly-pane-table">
      <div class="sport-controls">
        <label>Show <select id="oly-scope" class="sport-select">
          <option value="all">All-time · Summer and Winter</option>
          <option value="summer">All-time · Summer Games</option>
          <option value="winter">All-time · Winter Games</option>
          ${eds.map(x => `<option value="e:${x.i}">${x.e.id} — ${x.e.city}</option>`).join('')}
        </select></label>
        <label>Rank by <select id="oly-rank" class="sport-select">
          <option value="gold">Gold medals first (the usual Olympic ranking)</option>
          <option value="total">Total medals</option>
        </select></label>
        <input type="text" id="oly-find" class="search-input" placeholder="Filter by country…">
      </div>
      <p class="sport-note" id="oly-table-note"></p>
      <div class="sport-table-wrap"><table class="sport-table" id="oly-table">
        <thead><tr><th data-k="rank">#</th><th data-k="name">Country</th><th data-k="g">🥇 Gold</th><th data-k="s">🥈 Silver</th><th data-k="b">🥉 Bronze</th><th data-k="t">Total</th></tr></thead>
        <tbody></tbody></table></div>
      <p class="sport-hint">Click a column heading to sort. Countries with a card link to it.</p>
    </div>

    <div id="oly-pane-med" hidden>
      <div class="sport-controls">
        <label>Games <select id="oly-games" class="sport-select">${eds.map(x => `<option value="${x.e.id}">${x.e.id} — ${x.e.city}</option>`).join('')}</select></label>
        <label>Medal <select id="oly-medal" class="sport-select"><option value="">All medals</option><option value="G">🥇 Gold</option><option value="S">🥈 Silver</option><option value="B">🥉 Bronze</option></select></label>
        <label>Sport <select id="oly-sport" class="sport-select"><option value="">All sports</option></select></label>
        <label>Country <select id="oly-noc" class="sport-select"><option value="">All countries</option></select></label>
        <input type="text" id="oly-q" class="search-input" placeholder="Search athlete or event…">
      </div>
      <p class="sport-note" id="oly-med-note"></p>
      <div class="sport-table-wrap"><table class="sport-table" id="oly-med-table">
        <thead><tr><th data-k="m">Medal</th><th data-k="p">Athlete</th><th data-k="c">Country</th><th data-k="sp">Sport</th><th data-k="ev">Event</th></tr></thead>
        <tbody></tbody></table></div>
      <p class="sport-more"><button type="button" class="btn" id="oly-more" hidden>Show more</button></p>
    </div>`;

  /* ----- medal tables ----- */
  const scopeSel = root.querySelector('#oly-scope');
  const find = root.querySelector('#oly-find');
  const rankSel = root.querySelector('#oly-rank');
  const tbody = root.querySelector('#oly-table tbody');
  const note = root.querySelector('#oly-table-note');
  let sort = { k: 'rank', dir: 1 };

  function drawTable() {
    const scope = scopeSel.value;
    let rows = olyRows(scope, rankSel.value);
    const q = find.value.trim().toLowerCase();
    if (q) rows = rows.filter(r => (OLY_NOC[r.noc] || [r.noc])[0].toLowerCase().includes(q) || r.noc.toLowerCase() === q);
    const keyOf = r => (sort.k === 'name' ? (OLY_NOC[r.noc] || [r.noc])[0] : r[sort.k]);
    rows.sort((a, b) => {
      const x = keyOf(a), y = keyOf(b);
      const cmp = (typeof x === 'string') ? x.localeCompare(y) : x - y;
      return (cmp || a.rank - b.rank) * sort.dir;
    });
    tbody.innerHTML = rows.map(r => `<tr><td>${r.rank}</td><td>${olyCountryHTML(r.noc)}</td><td>${r.g}</td><td>${r.s}</td><td>${r.b}</td><td><strong>${r.t}</strong></td></tr>`).join('')
      || `<tr><td colspan="6">No country matches.</td></tr>`;
    const all = olyRows(scope, rankSel.value);
    const tot = all.reduce((n, r) => n + r.t, 0);
    const gold = all.reduce((n, r) => n + r.g, 0);
    let label = scope === 'all' ? 'Across every Summer and Winter Games' : scope === 'summer' ? 'Across every Summer Games' : scope === 'winter' ? 'Across every Winter Games' : '';
    if (scope.startsWith('e:')) {
      const e = OLY_EDITIONS[Number(scope.slice(2))];
      label = `${e.id} in ${e.city}, ${e.host}${e.events ? ` · ${e.events} medal events` : ''}${e.nocs ? ` · ${e.nocs} teams` : ''}${e.note ? ` · ${e.note}` : ''}`;
    }
    const how = rankSel.value === 'total' ? 'Ranked by total medals, then gold.' : 'Ranked by gold medals first, then silver, then bronze, so a country with more golds can rank above one with more medals in total.';
    note.textContent = `${label}: ${all.length} teams won ${tot.toLocaleString()} medals (${gold.toLocaleString()} gold). ${how}`;
    root.querySelectorAll('#oly-table thead th').forEach(th => {
      th.classList.toggle('sorted', th.dataset.k === sort.k);
      th.dataset.dir = th.dataset.k === sort.k ? (sort.dir === 1 ? '▲' : '▼') : '';
    });
  }
  root.querySelector('#oly-table thead').addEventListener('click', ev => {
    const th = ev.target.closest('th'); if (!th) return;
    const k = th.dataset.k;
    sort = (sort.k === k) ? { k, dir: -sort.dir } : { k, dir: (k === 'name' || k === 'rank') ? 1 : -1 };
    drawTable();
  });
  scopeSel.addEventListener('change', () => { sort = { k: 'rank', dir: 1 }; drawTable(); });
  rankSel.addEventListener('change', () => { sort = { k: 'rank', dir: 1 }; drawTable(); });
  find.addEventListener('input', drawTable);
  drawTable();

  /* ----- medallists ----- */
  const gamesSel = root.querySelector('#oly-games'), medalSel = root.querySelector('#oly-medal');
  const sportSel = root.querySelector('#oly-sport'), nocSel = root.querySelector('#oly-noc');
  const q2 = root.querySelector('#oly-q'), mnote = root.querySelector('#oly-med-note');
  const mbody = root.querySelector('#oly-med-table tbody'), moreBtn = root.querySelector('#oly-more');
  let msort = { k: 'm', dir: 1 }, shown = 200, current = [];
  const ORDER = { G: 0, S: 1, B: 2 };

  function filtered(data) {
    const q = q2.value.trim().toLowerCase();
    return data.rows.map(r => ({ p: r[0], noc: r[1], ev: data.events[r[2]], m: r[3] })).filter(r =>
      (!medalSel.value || r.m === medalSel.value) && (!sportSel.value || r.ev[0] === sportSel.value) &&
      (!nocSel.value || r.noc === nocSel.value) && (!q || r.p.toLowerCase().includes(q) || r.ev[1].toLowerCase().includes(q) || r.ev[0].toLowerCase().includes(q)));
  }
  function drawMed() {
    const data = OLY_STORE[gamesSel.value]; if (!data) return;
    let rows = filtered(data);
    const val = r => ({ m: ORDER[r.m], p: r.p, c: (OLY_NOC[r.noc] || [r.noc])[0], sp: r.ev[0], ev: r.ev[1] })[msort.k];
    rows.sort((a, b) => {
      const x = val(a), y = val(b);
      const cmp = (typeof x === 'string') ? x.localeCompare(y) : x - y;
      return (cmp || (ORDER[a.m] - ORDER[b.m]) || a.ev[0].localeCompare(b.ev[0]) || a.ev[1].localeCompare(b.ev[1])) * msort.dir;
    });
    current = rows;
    mbody.innerHTML = rows.slice(0, shown).map(r => `<tr><td>${MEDAL_ICON[r.m]}</td><td><button type="button" class="ath-name-link" data-ath="oly" data-ath-name="${r.p.replace(/"/g, '&quot;')}" data-ath-noc="${r.noc}">${r.p}</button></td><td>${olyCountryHTML(r.noc)}</td><td>${r.ev[0]}</td><td>${r.ev[1]}</td></tr>`).join('')
      || `<tr><td colspan="5">No medallists match.</td></tr>`;
    const ed = OLY_EDITIONS.find(e => e.id === gamesSel.value);
    mnote.textContent = `${ed.id} in ${ed.city}: showing ${Math.min(shown, rows.length).toLocaleString()} of ${rows.length.toLocaleString()} medal results. Team events list every athlete in the team.`;
    moreBtn.hidden = rows.length <= shown;
    root.querySelectorAll('#oly-med-table thead th').forEach(th => {
      th.classList.toggle('sorted', th.dataset.k === msort.k);
      th.dataset.dir = th.dataset.k === msort.k ? (msort.dir === 1 ? '▲' : '▼') : '';
    });
  }
  function fillFilters() {
    const data = OLY_STORE[gamesSel.value];
    const sports = Array.from(new Set(data.events.map(e => e[0]))).sort();
    const nocs = Array.from(new Set(data.rows.map(r => r[1]))).sort((a, b) => (OLY_NOC[a] || [a])[0].localeCompare((OLY_NOC[b] || [b])[0]));
    sportSel.innerHTML = '<option value="">All sports</option>' + sports.map(s => `<option>${s}</option>`).join('');
    nocSel.innerHTML = '<option value="">All countries</option>' + nocs.map(n => `<option value="${n}">${(OLY_NOC[n] || [n])[0]}</option>`).join('');
  }
  function loadGames() {
    mnote.textContent = 'Loading medallists…'; mbody.innerHTML = ''; moreBtn.hidden = true;
    loadOlyEdition(gamesSel.value, () => { shown = 200; medalSel.value = ''; q2.value = ''; fillFilters(); drawMed(); },
      () => { mnote.textContent = 'Could not load that Games. Check your connection and try again.'; });
  }
  gamesSel.addEventListener('change', loadGames);
  [medalSel, sportSel, nocSel].forEach(el => el.addEventListener('change', () => { shown = 200; drawMed(); }));
  q2.addEventListener('input', () => { shown = 200; drawMed(); });
  moreBtn.addEventListener('click', () => { shown += 200; drawMed(); });
  root.querySelector('#oly-med-table thead').addEventListener('click', ev => {
    const th = ev.target.closest('th'); if (!th) return;
    const k = th.dataset.k;
    msort = (msort.k === k) ? { k, dir: -msort.dir } : { k, dir: 1 };
    drawMed();
  });

  let medLoaded = false;
  root.querySelector('.sport-subtabs').addEventListener('click', ev => {
    const b = ev.target.closest('.week-tab'); if (!b) return;
    root.querySelectorAll('.sport-subtabs .week-tab').forEach(x => x.classList.toggle('active', x === b));
    const med = b.dataset.sub === 'medallists';
    root.querySelector('#oly-pane-table').hidden = med;
    root.querySelector('#oly-pane-med').hidden = !med;
    if (med && !medLoaded) { medLoaded = true; loadGames(); }
  });
}

function tallyChips(rows, keyFn) {
  const t = {};
  rows.forEach(r => { const k = keyFn(r); if (!k) return; t[k.key] = t[k.key] || { count: 0, k }; t[k.key].count++;
    if (!t[k.key].k.code && k.code) t[k.key].k = k; });   // e.g. Kasparov's Soviet-era wins have no flag, his later ones do
  return Object.keys(t).map(k => t[k]).sort((a, b) => b.count - a.count || a.k.label.localeCompare(b.k.label));
}

function renderWorldCup(root) {
  const table = (rows, title) => `
    <h3 class="ally-sub">${title}</h3>
    <div class="sport-table-wrap"><table class="sport-table"><thead><tr><th>Year</th><th>Host</th><th>Winner</th><th>Runner-up</th><th>Final</th></tr></thead><tbody>
    ${rows.slice().reverse().map(r => `<tr><td>${r.year}</td><td>${r.host}</td><td>${sportChip(r.winnerCode, r.winner, r.winner === 'West Germany' ? 'now Germany' : '')}</td><td>${sportChip(r.runnerUpCode, r.runnerUp, r.runnerUp === 'West Germany' ? 'now Germany' : (r.runnerUp === 'Czechoslovakia' ? 'former country' : ''))}</td><td>${r.final}</td></tr>`).join('')}
    </tbody></table></div>`;
  const titles = (rows) => tallyChips(rows, r => ({ key: r.winnerCode, label: r.winner.replace('West Germany', 'Germany'), code: r.winnerCode }))
    .map(t => sportChip(t.k.code, t.k.label, `${t.count} title${t.count > 1 ? 's' : ''}`)).join('');
  root.innerHTML = `
    <p class="sport-note">The men's World Cup has been held ${WORLD_CUP_MEN.length} times (1930 to ${SPORTS_META.worldCupThrough}) and the women's ${WORLD_CUP_WOMEN.length} times. West Germany's titles count for Germany.</p>
    <h3 class="ally-sub">Men's titles by country</h3><div class="ally-chips">${titles(WORLD_CUP_MEN)}</div>
    <h3 class="ally-sub">Women's titles by country</h3><div class="ally-chips">${titles(WORLD_CUP_WOMEN)}</div>
    ${table(WORLD_CUP_MEN, "Men's World Cup, every final")}
    ${table(WORLD_CUP_WOMEN, "Women's World Cup, every final")}`;
}

function renderF1(root) {
  const D = F1_DATA, M = SPORTS_META.f1Round;
  const champRows = D.champions.slice().reverse().map(c => c.inProgress
    ? `<tr class="sport-live"><td>${c.year}</td><td colspan="2">In progress: ${athLink('f1', c.leader, '')} leads the drivers' standings after round ${M[0]} of ${M[1]}${c.leaderPoints != null ? ` (${c.leaderPoints} pts)` : ''}${c.leaderTeam ? `; ${c.leaderTeam} lead the constructors'` : ''}.</td></tr>`
    : `<tr><td>${c.year}</td><td>${athLink('f1', c.driver, c.driverCountry)}</td><td>${c.team ? sportChip(c.teamCountry, c.team) : '<span class="sport-dim">no constructors\' title yet</span>'}</td></tr>`).join('');
  const byCountry = {};
  D.champions.forEach(c => { if (c.driver && c.driverCountry) byCountry[c.driverCountry] = (byCountry[c.driverCountry] || 0) + 1; });
  const countryChips = Object.keys(byCountry).sort((a, b) => byCountry[b] - byCountry[a]).map(k => sportChip(k, null, `${byCountry[k]} driver title${byCountry[k] > 1 ? 's' : ''}`)).join('');
  const countries = Array.from(new Set(D.circuits.map(c => c.country))).sort((a, b) => (countryByCode(a) || { name: a }).name.localeCompare((countryByCode(b) || { name: b }).name));
  root.innerHTML = `
    <p class="sport-note">Every Formula 1 World Championship Grand Prix from 1950 through round ${M[0]} of ${M[1]} of the ${D.champions[D.champions.length - 1].year} season. Live results are updated weekly, as they stood at 11:59 PM Eastern Time each Sunday.</p>
    <div class="sport-actions"><a class="btn" href="map.html?f1=1">🏁 Show the circuits on the World Map</a></div>
    <h3 class="ally-sub">2026 teams — click to open the full team card</h3>
    <p class="sport-note">Historical results are shown through the recorded 2026 Singapore Grand Prix. Team summaries and individual driver finishes are labelled separately; predecessor identities are not silently merged.</p>
    <div class="f1-team-grid" id="f1-team-grid">${F1_TEAMS.map(t => `<button class="f1-team-tile" type="button" data-f1-team="${t.id}"><span class="f1-tile-photo"><img src="${t.id}-logo.jpg" alt="${t.name} logo" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden class="sport-image-placeholder">Exhibit photograph in preparation</span></span><strong>${t.name}</strong><span>${t.drivers.join(' · ')}</span></button>`).join('')}</div>
    <h3 class="ally-sub">2026 drivers · open individual profiles</h3>
    <p class="sport-note">Select a name to open that driver's recorded personal dossier. Team cards above open the constructor history.</p>
    <div class="f1-direct-drivers" aria-label="Clickable Formula 1 driver profiles">${[...new Set(F1_TEAMS.flatMap(t=>[...(t.drivers||[]),...(t.reserve||[])]))].map(name=>athLink('f1',name,'')).join('')}</div>
    <div id="f1-team-detail" aria-live="polite"></div>
    <h3 class="ally-sub">Drivers' titles by country</h3><div class="ally-chips">${countryChips}</div>
    <h3 class="ally-sub">Most race wins</h3>
    <div class="ally-chips">${D.topWinners.map(w => athLink('f1', w[0], w[2], `${w[1]} wins`)).join('')}</div>
    <h3 class="ally-sub">World champions, season by season</h3>
    <div class="sport-table-wrap"><table class="sport-table"><thead><tr><th>Season</th><th>Drivers' champion</th><th>Constructors' champion</th></tr></thead><tbody>${champRows}</tbody></table></div>
    <h3 class="ally-sub">Formula 1 circuit explorer</h3>
    <div class="calendar-view-switch" role="group" aria-label="Circuit browsing mode"><button type="button" class="btn" id="f1-calendar-mode" aria-pressed="false">On the 2026 calendar</button><button type="button" class="btn" id="f1-all-mode" aria-pressed="true">All countries · historical circuits</button></div>
    <p class="sport-note" id="f1-calendar-description">Browse all former and current Grand Prix circuits by country. Choose “On the 2026 calendar” for the official race order.</p>
    <p class="sport-note"><a href="https://www.formula1.com/en/racing/2026" target="_blank" rel="noopener noreferrer">Official 2026 race calendar ↗</a> · This calendar is a dated 2026 snapshot, not live race results.</p>
    <h3 class="ally-sub">Circuits around the world (${D.circuits.length})</h3>
    <div class="sport-controls">
      <label>Country <select id="f1-country" class="sport-select"><option value="">All countries</option><option value="__cal2026">📅 2026 calendar · all 23 rounds in race order</option>${(window.LLL_F1DB&&window.LLL_F1DB.seasons)?`<optgroup label="Race order by season (F1DB)">${window.LLL_F1DB.seasons.map(s=>s[0]).filter(y=>y!==2026).sort((a,b)=>b-a).map(y=>`<option value="__cal${y}">📅 ${y} · rounds in race order</option>`).join('')}</optgroup>`:''}${countries.map(c => `<option value="${c}">${(countryByCode(c) || { name: c }).name}</option>`).join('')}</select></label>
      <input type="text" id="f1-find" class="search-input" placeholder="Search circuits…">
    </div>
    <div class="calendar-view-switch" role="group" aria-label="Sort circuits"><span class="sport-dim">Sort:</span><button type="button" class="btn" id="f1-sort-az" aria-pressed="true">Alphabetical (A–Z)</button><button type="button" class="btn" id="f1-sort-chrono" aria-pressed="false">Chronological (first Grand Prix)</button></div>
    <p class="sport-note" id="f1-count"></p>
    <div class="circuit-grid" id="f1-circuits"></div>`;
  root.querySelector('#f1-team-grid').addEventListener('click', async ev => {
    const tile = ev.target.closest('[data-f1-team]');
    if (!tile) return;
    const t = F1_TEAMS.find(x => x.id === tile.dataset.f1Team);
    if (!t) return;
    const pic = (file, alt) => `<figure class="team-photo"><img src="${file}" alt="${alt}" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><figcaption hidden class="sport-image-placeholder">Exhibit photograph in preparation</figcaption></figure>`;
    const detail = root.querySelector('#f1-team-detail');
    detail.innerHTML = '<p class="sport-dim">Loading team history and circuit results…</p>';
    try { await athLoadF1(); } catch(error) { /* render available team summary if archive unavailable */ }
    // Discard an older click if another team was selected while driver data loaded.
    if (!tile.isConnected) return;
    detail.innerHTML = window.SPORTS_FIELD_NOTES.f1Team(t,pic,athLink);
    // Team record: every driver, win, podium, pole, season and constructors' title (f1-team-ui.js + f1-team-history.js)
    if (window.F1_TEAM_UI) {
      try { await athLoadF1Teams(); } catch (e) { /* the rest of the card still shows */ }
      if (tile.isConnected) { const extra = window.F1_TEAM_UI.html(t.id, athLink); const card = detail.firstElementChild || detail; card.insertAdjacentHTML('beforeend', extra); }
    }
    root.querySelector('#f1-team-close').addEventListener('click',()=>root.querySelector('#f1-team-detail').replaceChildren());
    root.querySelector('#f1-team-detail').scrollIntoView({behavior:'smooth',block:'nearest'});
  });
  const grid = root.querySelector('#f1-circuits'), sel = root.querySelector('#f1-country'), find = root.querySelector('#f1-find');
  // FIA amended 2026 calendar / formula1.com: 23 actual scheduled race rounds.
  // Matches IDs in F1_DATA.circuits; does not use geographical/alphabetical sort.
  const calendar2026 = [
    ['melbourne','6–8 Mar'],['shanghai','13–15 Mar'],['suzuka','27–29 Mar'],
    ['miami','1–3 May'],['montreal','22–24 May'],['monaco','5–7 Jun'],
    ['catalunya','12–14 Jun'],['spielberg','26–28 Jun'],['silverstone','3–5 Jul'],
    ['spa-francorchamps','17–19 Jul'],['hungaroring','24–26 Jul'],['zandvoort','21–23 Aug'],
    ['monza','4–6 Sep'],['madring','11–13 Sep'],['baku','24–26 Sep'],
    ['sepang','2–4 Oct'],['marina-bay','9–11 Oct'],['austin','23–25 Oct'],
    ['mexico-city','30 Oct–1 Nov'],['interlagos','6–8 Nov'],['las-vegas','19–21 Nov'],
    ['lusail','27–29 Nov'],['yas-marina','4–6 Dec']
  ];
  // Official Grand Prix title per circuit: the current title for 2026 venues, otherwise the title used most often there.
  const GP_ADJ={"Argentina": "Argentine", "Australia": "Australian", "Austria": "Austrian", "Belgium": "Belgian", "Brazil": "Brazilian", "Canada": "Canadian", "China": "Chinese", "France": "French", "Switzerland": "Swiss", "Germany": "German", "Hungary": "Hungarian", "India": "Indian", "Italy": "Italian", "Tuscany": "Tuscan", "Japan": "Japanese", "Malaysia": "Malaysian", "Mexico": "Mexican", "Morocco": "Moroccan", "Netherlands": "Dutch", "Portugal": "Portuguese", "Russia": "Russian", "Saudi Arabia": "Saudi Arabian", "South Africa": "South African", "Korea": "Korean", "Spain": "Spanish", "Sweden": "Swedish", "Turkey": "Turkish", "Great Britain": "British", "Styria": "Styrian"};
  const GP_OVERRIDE={indianapolis:'United States'};
  const gpTitleCache={};
  function gpTitle(c){
    if(gpTitleCache[c.id])return gpTitleCache[c.id];
    const names=c.winners.map(w=>w[1]);let base=GP_OVERRIDE[c.id];
    if(!base&&names.length){
      if(calendar2026.some(x=>x[0]===c.id))base=names[names.length-1];
      else{const m={};names.forEach(n=>m[n]=(m[n]||0)+1);base=Object.entries(m).sort((a,b)=>b[1]-a[1])[0][0]}
    }
    const t=base?(GP_ADJ[base]||base)+' Grand Prix':c.name+' Grand Prix (none held yet)';
    return gpTitleCache[c.id]=t;
  }
  let sortMode='az';
  let calendarMode=false;
  const calendarButton=root.querySelector('#f1-calendar-mode');
  const allButton=root.querySelector('#f1-all-mode');
  const description=root.querySelector('#f1-calendar-description');
  function setCalendarMode(on){
    calendarMode=on; calendarButton.setAttribute('aria-pressed',String(on));allButton.setAttribute('aria-pressed',String(!on));
    sel.value=on?'__cal2026':(sel.value==='__cal2026'?'':sel.value);
    description.textContent=on?'Showing all 23 rounds in official 2026 order. Each circuit opens its own photo, winner history and map link.':'Browse all former and current Grand Prix circuits by country. Choose “On the 2026 calendar” for the official race order.';
    draw();
  }
  const sortAz=root.querySelector('#f1-sort-az'),sortCh=root.querySelector('#f1-sort-chrono');
  function setSort(m){sortMode=m;sortAz.setAttribute('aria-pressed',String(m==='az'));sortCh.setAttribute('aria-pressed',String(m==='chrono'));draw()}
  sortAz.addEventListener('click',()=>setSort('az'));sortCh.addEventListener('click',()=>setSort('chrono'));
  calendarButton.addEventListener('click',()=>setCalendarMode(true));
  allButton.addEventListener('click',()=>setCalendarMode(false));
  /* T18: every season's round-by-round track order, read from F1DB races (round, date, circuit) when that dataset is on the page */
  function yearCalendar(y){const F=window.LLL_F1DB;if(!F)return null;return F.races.filter(r=>r[1]===y&&r[5]>=0).sort((a,b)=>a[2]-b[2]).map(r=>{const id=F.circ[r[5]][0];const m=D.circuits.find(c=>c.id===id);return m?{...m,calendarRound:r[2],calendarDate:r[3],calendarYear:y,calendarCount:0,calendarGp:r[13]||''}:null}).filter(Boolean).map((c,i,a)=>(c.calendarCount=a.length,c));}
  function draw() {
    const q = find.value.trim().toLowerCase();
    const ym=/^__cal(\d{4})$/.exec(sel.value), yr=ym&&ym[1]!=='2026'?+ym[1]:null, yList=yr?yearCalendar(yr):null;
    if(yList){const sorted=yList;const list=sorted.filter(c=>!q||(gpTitle(c)+' '+c.name+' '+c.fullName+' '+c.place+' '+c.countryName).toLowerCase().includes(q));
      description.dataset.mode='__cal'+yr;description.textContent='Showing the '+yr+' season: every round in race order, with its official race name and date, from F1DB (CC BY 4.0). Choose All countries to see each circuit’s full winner history.';
      grid.innerHTML=list.map(c=>`<article id="f1-circuit-${c.id}" class="circuit-card" tabindex="-1">${circuitPhotoHTML(c)}<div class="circuit-round-number">Round ${c.calendarRound} of ${c.calendarCount} · ${new Date(c.calendarDate+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</div><h4>${c.calendarGp||gpTitle(c)}</h4><p class="circuit-sub">${c.fullName}</p><p class="circuit-place">${sportChip(c.country, c.countryName)} <span>${c.place}</span></p><a class="circuit-map" href="map.html?circuit=${c.id}">📍 See it on the map</a></article>`).join('')||'<p>No circuits match.</p>';
      const cnt=root.querySelector('#f1-count');if(cnt)cnt.textContent=list.length+' rounds shown in '+yr+' race order.';return;}
    if(!calendarMode&&/^__cal/.test(description.dataset.mode||''))description.textContent='Browse all former and current Grand Prix circuits by country. Choose “On the 2026 calendar” for the official race order.';
    description.dataset.mode='';
    const baseList = calendarMode ? calendar2026.map(([id,date],i)=>{
      const match=D.circuits.find(c=>c.id===id);
      return match ? {...match,calendarRound:i+1,calendarDate:date} : null;
    }).filter(Boolean) : D.circuits;
    const sorted = calendarMode ? baseList : baseList.slice().sort((a,b)=>sortMode==='chrono'?((a.first||9999)-(b.first||9999)||gpTitle(a).localeCompare(gpTitle(b))):(gpTitle(a).localeCompare(gpTitle(b),'en')||a.fullName.localeCompare(b.fullName)));
    const list = sorted.filter(c => (!sel.value || sel.value === '__cal2026' || c.country === sel.value) && (!q || (gpTitle(c) + ' ' + c.name + ' ' + c.fullName + ' ' + c.place + ' ' + c.countryName).toLowerCase().includes(q)));
    grid.innerHTML = list.map(c => `
      <article id="f1-circuit-${c.id}" class="circuit-card${c.on2026 ? ' on-cal' : ''}" tabindex="-1">
        ${circuitPhotoHTML(c)}
        ${calendarMode?`<div class="circuit-round-number">Round ${c.calendarRound} of 23 · ${c.calendarDate}, 2026</div>`:''}
        <h4>${gpTitle(c)}</h4>
        <p class="circuit-sub">${c.fullName}</p>
        <p class="circuit-place">${sportChip(c.country, c.countryName)} <span>${c.place}</span></p>
        <dl>
          <div><dt>Grands Prix</dt><dd>${c.races}${c.first ? ` (${c.first}${c.last !== c.first ? ' to ' + c.last : ''})` : ''}</dd></div>
          ${c.length ? `<div><dt>Lap</dt><dd>${c.length} km${c.turns ? `, ${c.turns} turns` : ''}</dd></div>` : ''}
          ${c.topDriver ? `<div><dt>Driver, most wins</dt><dd>${f1Ties(c, 2, c.topDriver).map(n => `<button type="button" class="ath-name-link" data-ath="f1" data-ath-name="${n}">${n}</button>`).join(' and ')} (${c.topDriver[1]}${f1Ties(c, 2, c.topDriver).length > 1 ? ' each' : ''})</dd></div>` : ''}
          ${c.topTeam ? `<div><dt>Constructor, most wins</dt><dd>${f1Ties(c, 3, c.topTeam).join(' and ')} (${c.topTeam[1]}${f1Ties(c, 3, c.topTeam).length > 1 ? ' each' : ''})</dd></div>` : ''}
          ${c.winners.length ? `<div><dt>Most recent winner</dt><dd><button type="button" class="ath-name-link" data-ath="f1" data-ath-name="${c.winners[c.winners.length-1][2]}">${c.winners[c.winners.length-1][2]}</button> (${c.winners[c.winners.length-1][0]})</dd></div>` : ''}
        </dl>
        ${c.on2026 ? '<span class="circuit-badge">On the 2026 calendar</span>' : ''}
        ${c.winners.length ? `<details data-cid="${c.id}"><summary>Every winner (${c.winners.length})</summary></details>` : '<p class="sport-dim">No race held here yet.</p>'}
        <a class="circuit-map" href="map.html?circuit=${c.id}">📍 See it on the map</a>
      </article>`).join('') || '<p>No circuits match.</p>';
    const cnt=root.querySelector('#f1-count');if(cnt)cnt.textContent=list.length+' of '+D.circuits.length+' circuits shown'+(calendarMode?' in 2026 race order.':(sortMode==='chrono'?', ordered by the year of their first Formula 1 World Championship Grand Prix.':', in alphabetical order of Grand Prix title.'));
  }
  /* winners tables are built when a card is opened (a page of ~75 circuits would otherwise create thousands of rows up front) */
  grid.addEventListener('toggle', e => {
    const d = e.target; if (!d || d.tagName !== 'DETAILS' || !d.open || !d.dataset.cid || d.querySelector('table')) return;
    const c = D.circuits.find(x => x.id === d.dataset.cid); if (!c) return;
    d.insertAdjacentHTML('beforeend', `<table class="sport-table mini"><tbody>${c.winners.slice().reverse().map(w => `<tr><td>${w[0]}</td><td><button type="button" class="ath-name-link" data-ath="f1" data-ath-name="${w[2]}">${w[2]}</button></td><td class="sport-dim">${w[3]}</td></tr>`).join('')}</tbody></table>`);
  }, true);
  sel.addEventListener('change', () => { if (sel.value === '__cal2026') setCalendarMode(true); else if (calendarMode) setCalendarMode(false); else draw(); });
  find.addEventListener('input', draw); draw();
  // Linked wins/podiums open the exact circuit card, including former circuits.
  const requested = new URLSearchParams(location.search).get('circuit');
  if (requested && D.circuits.some(c=>c.id===requested)) {
    const target=grid.querySelector('#f1-circuit-'+requested);
    if (target) requestAnimationFrame(()=>{target.scrollIntoView({behavior:'auto',block:'center'});target.focus({preventScroll:true});target.classList.add('circuit-result-target')});
  }
}

function renderTennis(root) {
  const D = window.LLL_TENNIS;
  const NYS = '<a class="lll-nys" href="policy.html#editorial-standard">outside the Grand Slam title table</a>';
  if (!D) { root.innerHTML = '<div class="sport-note"><p>Tennis data did not load. Rankings and match records sit ' + NYS + '.</p></div>'; return; }
  const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tot = p => p[3] + p[4] + p[5] + p[6];
  const rows = tour => D.players.filter(p => p[1] === tour).sort((a, b) => tot(b) - tot(a) || a[0].localeCompare(b[0]));
  const table = tour => '<div class="sport-table-wrap"><table class="sport-table"><thead><tr><th>#</th><th>Player</th><th>Country</th><th>Australian Open</th><th>French Open</th><th>Wimbledon</th><th>US Open</th><th>Total</th></tr></thead><tbody>' +
    rows(tour).map((p, i) => '<tr><td>' + (i + 1) + '</td><td><button type="button" class="ath-name-link" data-ath="tennis" data-ath-name="' + e(p[0]) + '" title="Open ' + e(p[0]) + '’s profile">' + e(p[0]) + '</button></td><td class="sport-dim">' + e(p[2]) + '</td><td>' + p[3] + '</td><td>' + p[4] + '</td><td>' + p[5] + '</td><td>' + p[6] + '</td><td><strong>' + tot(p) + '</strong></td></tr>').join('') + '</tbody></table></div>';
  const tnLink = n => '<button type="button" class="ath-name-link" data-ath="tennis" data-ath-name="' + e(n) + '" title="Open ' + e(n) + '’s profile">' + e(n) + '</button>';
  const Y = D.yearEnd2026;
  const yearEndHtml = Y ? '<h3 class="ally-sub">2026 season finals and year-end rankings</h3><div class="sport-table-wrap"><table class="sport-table"><tbody>' +
    '<tr><th>Nitto ATP Finals (' + e(Y.atpFinals[3]) + ')</th><td>' + tnLink(Y.atpFinals[0]) + ' def. ' + tnLink(Y.atpFinals[1]) + ', ' + e(Y.atpFinals[2]) + '</td></tr>' +
    '<tr><th>WTA Finals (' + e(Y.wtaFinals[3]) + ')</th><td>' + tnLink(Y.wtaFinals[0]) + ' def. ' + tnLink(Y.wtaFinals[1]) + ', ' + e(Y.wtaFinals[2]) + '</td></tr>' +
    '<tr><th>ATP year-end No. 1</th><td>' + tnLink(Y.atpNo1) + ' · the rest of the ATP year-end top 10 is ' + NYS + '</td></tr>' +
    '<tr><th>WTA year-end top 10</th><td>' + Y.wtaTop10.map((n, i) => (i + 1) + '. ' + tnLink(n)).join(' · ') + '</td></tr></tbody></table></div>' : '';
  root.innerHTML = '<p class="sport-note">The four Grand Slam tournaments, with the all-time singles title leaders and the 2026 champions. Player totals are Grand Slam singles titles through the ' + e(D.asOf) + '. Rankings, weeks at No. 1, match records and season statistics are ' + NYS + '.</p>' +
    '<h3 class="ally-sub">The four Grand Slams</h3><div class="tennis-slams">' + D.slams.map(s =>
      '<article class="tennis-slam" id="slam-' + s.id + '"><h4>' + e(s.name) + '</h4><p class="sport-dim">' + e(s.city) + '</p><dl>' +
      '<div><dt>Founded</dt><dd>' + s.founded + ' <small>' + e(s.foundedNote) + '</small></dd></div>' +
      '<div><dt>Surface</dt><dd>' + e(s.surface) + ' <small>' + e(s.surfaceNote) + '</small></dd></div>' +
      '<div><dt>Venue</dt><dd>' + e(s.venue) + '</dd></div>' +
      '<div><dt>Men’s singles titles leader</dt><dd>' + e(s.menLeader) + '</dd></div>' +
      '<div><dt>Women’s singles titles leader</dt><dd>' + e(s.womenLeader) + '</dd></div>' +
      '<div><dt>2026 champions</dt><dd>Men: ' + tnLink(s.champ2026[0]) + ' · Women: ' + tnLink(s.champ2026[1]) + '</dd></div></dl></article>').join('') + '</div>' + yearEndHtml +
    '<h3 class="ally-sub">Grand Slam singles titles: men</h3>' + table('Men') +
    '<h3 class="ally-sub">Grand Slam singles titles: women</h3>' + table('Women') +
    '<p class="sport-dim">Compare any two players or any two Grand Slams in the comparison tool below.</p>';
}

function renderRally(root) {
  const rows = WRC_CHAMPIONS.slice().reverse();
  const byDriver = tallyChips(WRC_CHAMPIONS, r => ({ key: r.driver, label: r.driver, code: r.country }));
  const byCountry = tallyChips(WRC_CHAMPIONS, r => ({ key: r.country, label: (countryByCode(r.country) || { name: r.country }).name, code: r.country }));
  root.innerHTML = `
    <p class="sport-note">Drivers' world champions from the first official title in 1979 through ${SPORTS_META.wrcThrough}. The championship began in 1973 with a manufacturers' title only, and the 2026 season is still in progress.</p>
    <h3 class="ally-sub">Titles by driver</h3><div class="ally-chips">${byDriver.map(t => athLink('wrc', t.k.label, t.k.code, `${t.count} title${t.count > 1 ? 's' : ''}`)).join('')}</div>
    <h3 class="ally-sub">Titles by country</h3><div class="ally-chips">${byCountry.map(t => sportChip(t.k.code, t.k.label, `${t.count} title${t.count > 1 ? 's' : ''}`)).join('')}</div>
    <h3 class="ally-sub">World champions, year by year</h3>
    <div class="sport-table-wrap"><table class="sport-table"><thead><tr><th>Year</th><th>Drivers' champion</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td>${r.year}</td><td>${athLink('wrc', r.driver, r.country)}</td></tr>`).join('')}</tbody></table></div>`;
}

function renderNBA(root) {
  if (window.SPORTS_LEAGUE_UI) { window.SPORTS_LEAGUE_UI.render('nba', root); return; }
  if (window.SPORTS_FRANCHISE_UI && window.SPORTS_FRANCHISE_UI.renderNBA) { window.SPORTS_FRANCHISE_UI.renderNBA(root); return; }
  const byFr = tallyChips(NBA_CHAMPIONS, r => ({ key: r.franchise, label: r.franchise, code: r.country }));
  root.innerHTML = `
    <p class="sport-note">NBA champions from the first season in 1947 through ${SPORTS_META.nbaThrough}. Team names are shown as they were at the time, and titles are counted for today's franchise. The league's teams are in the United States and Canada.</p>
    <h3 class="ally-sub">Titles by franchise</h3>
    <div class="ally-chips">${byFr.slice(0, 14).map(t => `<span class="ally-chip plain"><span>${t.k.label}<em>${t.count}</em></span></span>`).join('')}</div>
    <div class="sport-controls"><input type="text" id="nba-find" class="search-input" placeholder="Search a team, year, or Finals MVP…"></div>
    <div class="sport-table-wrap"><table class="sport-table" id="nba-table"><thead><tr><th>Year</th><th>Champion</th><th>Runner-up</th><th>Finals MVP</th></tr></thead><tbody></tbody></table></div>`;
  const body = root.querySelector('#nba-table tbody'), find = root.querySelector('#nba-find');
  function draw() {
    const q = find.value.trim().toLowerCase();
    body.innerHTML = NBA_CHAMPIONS.slice().reverse().filter(r => !q || (r.year + ' ' + r.champion + ' ' + r.franchise + ' ' + r.runnerUp + ' ' + r.mvp).toLowerCase().includes(q))
      .map(r => `<tr><td>${r.year}</td><td>${sportChip(r.country, r.champion, r.champion !== r.franchise ? 'now ' + r.franchise : '')}</td><td>${r.runnerUp}</td><td>${r.mvp || '<span class="sport-dim">not awarded yet</span>'}</td></tr>`).join('') || '<tr><td colspan="4">No match.</td></tr>';
  }
  find.addEventListener('input', draw); draw();
}


/* ---------- Batch 2: MLB, Tour de France, MotoGP, Cricket ---------- */
function chipsRow(items, limit, athSport) {
  return `<div class="ally-chips">${items.slice(0, limit || 14).map(t => athSport ? athLink(athSport, t.k.key, t.k.code, String(t.count)) : `<span class="ally-chip plain"><span>${t.k.label}<em>${t.count}</em></span></span>`).join('')}</div>`;
}
function sportTable(id, heads, placeholder) {
  return `<div class="sport-controls"><input type="text" id="${id}-find" class="search-input" placeholder="${placeholder}"></div>
    <div class="sport-table-wrap"><table class="sport-table" id="${id}-table"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody></tbody></table></div>`;
}
function wireTable(root, id, rows, rowHTML, cols) {
  const body = root.querySelector(`#${id}-table tbody`), find = root.querySelector(`#${id}-find`);
  function draw() {
    const q = find.value.trim().toLowerCase();
    body.innerHTML = rows.filter(r => !q || r.search.includes(q)).map(rowHTML).join('') || `<tr><td colspan="${cols}">No match.</td></tr>`;
  }
  find.addEventListener('input', draw); draw();
}

function renderMLB(root) {
  if (window.SPORTS_LEAGUE_UI) { window.SPORTS_LEAGUE_UI.render('mlb', root); return; }
  if (window.SPORTS_FRANCHISE_UI && window.SPORTS_FRANCHISE_UI.renderMLB) { window.SPORTS_FRANCHISE_UI.renderMLB(root); return; }
  const D = MLB_WORLD_SERIES, M = SPORTS_META2;
  const byFr = tallyChips(D, r => ({ key: r.franchise, label: r.franchise }));
  root.innerHTML = `
    <p class="sport-note">The list runs through ${M.mlbThrough}. There was no series in 1904 (the National League champions refused to play) or in 1994 (the season was ended by a players' strike). The 2026 postseason is still under way, so this list will gain a new champion after the World Series. Team names are shown as they were at the time, and titles are counted for today's franchise. The only champions from outside the US are the Toronto Blue Jays (1992 and 1993).</p>
    <h3 class="ally-sub">Titles by franchise</h3>${chipsRow(byFr, 12)}
    ${sportTable('mlb', ['Year', 'Champion', 'Runner-up', 'Games'], 'Search a team or year…')}`;
  const rows = D.slice().reverse().map(r => Object.assign({ search: (r.year + ' ' + r.champion + ' ' + r.franchise + ' ' + r.runnerUp).toLowerCase() }, r));
  wireTable(root, 'mlb', rows, r => `<tr><td>${r.year}</td><td>${sportChip(r.country, r.champion, r.champion !== r.franchise ? 'now ' + r.franchise : '')}</td><td>${r.runnerUp}</td><td>${r.score}</td></tr>`, 4);
}

function renderTdF(root) {
  const D = TDF_WINNERS, M = SPORTS_META2;
  const winners = D.filter(r => r.rider);
  const byRider = tallyChips(winners, r => ({ key: r.rider, label: r.rider, code: r.country }));
  const byCountry = tallyChips(winners, r => ({ key: r.country, label: (countryByCode(r.country) || { name: r.country }).name }));
  root.innerHTML = `
    <p class="sport-note">There have been ${D.length} editions, from 1903 through ${M.tdfThrough}. The race was not held from 1915 to 1918 or from 1940 to 1946, because of the two World Wars. Where a winner was later disqualified for doping, the table says so: Lance Armstrong's seven results (1999 to 2005) were erased and no winner was named, and the titles of 2006 and 2010 went to the riders who finished second.</p>
    <h3 class="ally-sub">2026 final general classification — top 10</h3>
    <p class="sport-note">Official finishing positions and final time gaps, not career totals. Select a rider to open their individual profile, including riders who have never won the Tour. <a href="https://www.letour.fr/en/rankings" target="_blank" rel="noopener noreferrer">Official 2026 standings</a>.</p>
    <div class="sport-table-wrap"><table class="sport-table"><thead><tr><th>Rank</th><th>Rider</th><th>Team</th><th>Time / gap</th></tr></thead><tbody>${TDF_2026_TOP10.map(r=>`<tr><td>${r.rank}</td><td>${athLink('tdf',r.name,r.country)}</td><td>${r.team}</td><td>${r.gap}</td></tr>`).join('')}</tbody></table></div>
    <h3 class="ally-sub">Most Tour wins</h3>${chipsRow(byRider, 8, 'tdf')}
    <h3 class="ally-sub">Wins by country</h3>${chipsRow(byCountry, 10)}
    ${sportTable('tdf', ['Year', 'Winner', 'Notes'], 'Search a rider, year, or country…')}`;
  const rows = D.slice().reverse().map(r => Object.assign({ search: (r.year + ' ' + (r.rider || 'no winner') + ' ' + ((countryByCode(r.country) || {}).name || '')).toLowerCase() }, r));
  wireTable(root, 'tdf', rows, r => `<tr><td>${r.year}</td><td>${r.rider ? athLink('tdf', r.rider, r.country) : '<span class="sport-dim">No official winner</span>'}</td><td class="sport-dim">${r.note}</td></tr>`, 3);
}

function renderMotoGP(root) {
  const D = MOTOGP_CHAMPIONS, M = SPORTS_META2;
  const byRider = tallyChips(D, r => ({ key: r.rider, label: r.rider, code: r.country }));
  const byBike = tallyChips(D, r => ({ key: r.bike, label: r.bike }));
  const byCountry = tallyChips(D, r => ({ key: r.country, label: (countryByCode(r.country) || { name: r.country }).name }));
  root.innerHTML = `
    <p class="sport-note">The list runs through ${M.motogpThrough}. The top class was 500cc until 2001 and has been called MotoGP since 2002; the smaller classes (125cc, Moto3, Moto2) are not counted here.</p>
    <p class="sport-note"><strong>2026 season:</strong> ${M.motogp2026} The title is not settled in this list, so check motogp.com for the current table.</p>
    <h3 class="ally-sub">Most premier-class titles</h3>${chipsRow(byRider, 8, 'moto')}
    <h3 class="ally-sub">Titles by manufacturer</h3>${chipsRow(byBike, 8)}
    <h3 class="ally-sub">Titles by rider's country</h3>${chipsRow(byCountry, 8)}
    ${sportTable('moto', ['Year', 'Champion', 'Bike'], 'Search a rider, bike, or year…')}`;
  const rows = D.slice().reverse().map(r => Object.assign({ search: (r.year + ' ' + r.rider + ' ' + r.bike + ' ' + ((countryByCode(r.country) || {}).name || '')).toLowerCase() }, r));
  wireTable(root, 'moto', rows, r => `<tr><td>${r.year}</td><td>${athLink('moto', r.rider, r.country)}</td><td>${r.bike}</td></tr>`, 3);
  renderMotoSeasons(root);
}

/* MotoGP team seasons: premier-class entry lists 2002-2025 with per-rider results, plus the 2026 grid. Built when opened. */
function renderMotoSeasons(root) {
  const S = window.LLL_MOTOGP_SEASONS; if (!S) return;
  const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const T26 = window.LLL_MOTOGP_TEAMS_2026 || [];
  const years = ['2026'].concat(Object.keys(S.years).sort().reverse()).concat(S.unlisted.slice().reverse());
  const wrap = document.createElement('details'); wrap.className = 'moto-seasons';
  wrap.innerHTML = `<summary>Team seasons and rider line-ups by year</summary><p class="sport-note">Premier-class entry lists for 2002–2025 (${esc(S.note)}) plus the 2026 grid. Years outside 2002–2026 have no entry list here.</p><label>Season <select class="moto-season-pick">${years.map(y => `<option value="${y}">${y}</option>`).join('')}</select></label><div class="moto-season-body"></div>`;
  root.appendChild(wrap);
  const body = wrap.querySelector('.moto-season-body');
  function motoRes(r) {
    if (r.res === undefined) return '';
    if (r.res === null) return ' <span class="moto-res sport-dim">Not in the standings table</span>';
    const x = r.res, pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
    return ` <span class="moto-res">${pl(x.wins, 'win')} · ${pl(x.pod, 'podium')} · ${pl(x.starts, 'start')}${x.shared ? ' with this team' : ''} · season: ${x.pos ? 'P' + x.pos + ', ' : ''}${x.pts} pts</span>`;
  }
  function show(y) {
    let rows, note = '', src = '';
    if (y === '2026') { rows = T26.flatMap(t => t.riders.map(r => ({ team: t.name, make: t.manufacturer, rider: r.name, no: String(r.number), rounds: 'Season in progress' }))); src = T26[0] ? T26[0].source : ''; note = 'Grid as of 12 Nov 2026.'; }
    else if (S.years[y]) { rows = S.years[y].entries; src = S.years[y].source; note = S.years[y].note; }
    else { body.innerHTML = `<p class="sport-dim">${esc(y)}: no premier-class entry list is held for this year.</p>`; return; }
    const teams = [...new Set(rows.map(r => r.team))];
    body.innerHTML = teams.map(t => { const rs = rows.filter(r => r.team === t); return `<section class="moto-season-team"><h4>${esc(t)} <small>${esc(rs[0].make)}</small></h4><ul>${rs.map(r => `<li>${athLink('moto', r.rider, '')} <small>#${esc(r.no)} · rounds ${esc(r.rounds)}</small>${motoRes(r)}</li>`).join('')}</ul></section>`; }).join('') +
      `<p class="ath-src">${note ? esc(note) + ' ' : ''}Source: <a href="${esc(src)}" target="_blank" rel="noopener noreferrer">${esc(src)} ↗</a>. ${S.years[y] && S.years[y].resultsSource ? `Results: <a href="${esc(S.years[y].resultsSource)}" target="_blank" rel="noopener noreferrer">Riders' standings ↗</a>, read 15 December 2026. Points are season totals.` : ''}</p>`;
  }
  wrap.querySelector('select').addEventListener('change', e => show(e.target.value));
  show('2026');
}

function renderCricket(root) {
  const M = SPORTS_META2;
  root.innerHTML = `
    <div class="sport-subtabs" role="tablist">
      <button type="button" class="week-tab active" data-sub="t20">🏆 Men's T20 World Cup</button>
      <button type="button" class="week-tab" data-sub="ipl">🇮🇳 Indian Premier League</button>
    </div>
    <div id="cricket-body"></div>`;
  const body = root.querySelector('#cricket-body');
  function showT20() {
    const D = T20_WORLD_CUPS;
    const byTeam = tallyChips(D, r => ({ key: r.winner, label: r.winner }));
    body.innerHTML = `
      <p class="sport-note">The tournament began in 2007, and the list runs through ${M.t20Through}. India won in 2007, 2024, and 2026, the first team with three titles, and in 2026 it also became the first to successfully defend the title. West Indies is a team made up of several Caribbean countries, so its titles are not counted for any one country. England's titles are counted for the United Kingdom.</p>
      <h3 class="ally-sub">Titles by team</h3>${chipsRow(byTeam, 8)}
      <div class="sport-table-wrap"><table class="sport-table"><thead><tr><th>Year</th><th>Winner</th><th>Runner-up</th><th>Result</th><th>Hosts</th><th>Final played in</th></tr></thead><tbody>
      ${D.slice().reverse().map(r => `<tr><td>${r.year}</td><td>${r.winnerCode ? sportChip(r.winnerCode, r.winner) : '<span class="sport-chip-plain">' + r.winner + '</span>'}</td><td>${r.runnerUp}</td><td>${r.result}</td><td class="sport-dim">${r.host}</td><td class="sport-dim">${r.venue}</td></tr>`).join('')}
      </tbody></table></div>`;
  }
  function showIPL() {
    const D = IPL_CHAMPIONS;
    const byTeam = tallyChips(D, r => ({ key: r.champion.replace('Bengaluru', 'Bangalore'), label: r.champion }));
    body.innerHTML = `
      <p class="sport-note">The Twenty20 franchise league started in 2008, and the list runs through ${M.iplThrough}. Royal Challengers Bengaluru (named Bangalore until 2024) won in 2025 and again in 2026. The Deccan Chargers no longer exist. Teams are clubs rather than national sides, so these titles are not counted in a country's trophy cabinet.</p>
      <h3 class="ally-sub">Titles by team</h3>${chipsRow(byTeam, 8)}
      <div class="sport-table-wrap"><table class="sport-table"><thead><tr><th>Year</th><th>Champion</th><th>Runner-up</th></tr></thead><tbody>
      ${D.slice().reverse().map(r => `<tr><td>${r.year}</td><td>${r.champion}</td><td>${r.runnerUp}</td></tr>`).join('')}
      </tbody></table></div>`;
  }
  const subs = { t20: showT20, ipl: showIPL };
  root.querySelector('.sport-subtabs').addEventListener('click', ev => {
    const b = ev.target.closest('.week-tab'); if (!b) return;
    root.querySelectorAll('.sport-subtabs .week-tab').forEach(x => x.classList.toggle('active', x === b));
    subs[b.dataset.sub]();
  });
  showT20();
}

function renderChess(root) {
  const D = CHESS_MATCHES, M = SPORTS_META2, nx = M.chessNext;
  const ERAS = [['all', 'All years'], ['private', 'Privately organized matches (1886–1946)'], ['fide', 'FIDE championships (1948–1990)'], ['split', 'Two rival titles (1993–2006)'], ['reunified', 'One title again (2006 on)']];
  const won = D.filter(r => r.champion && r.score !== '—' || (r.champion && r.year === '1975'));
  const byPlayer = tallyChips(won, r => ({ key: r.champion, label: r.champion, code: r.code }));
  const byCountry = tallyChips(won.filter(r => r.code), r => ({ key: r.code, label: (countryByCode(r.code) || { name: r.code }).name }));
  root.innerHTML = `
    <p class="sport-note"><strong>2026 result:</strong> Javokhir Sindarov (Uzbekistan) beat the defending champion Gukesh Dommaraju (India) 7½–5½ in Cologny, Geneva, Switzerland. The match was scheduled from 24 November to 12 December 2026 over up to 14 classical games. Sindarov won games 5, 6 and 12, Gukesh won game 11 on 7 December, and the other nine games were drawn; the draw in game 13 on 10 December gave Sindarov the 7½ points he needed, so game 14 and the tiebreaks were not played. Sindarov is the 19th undisputed world champion and the second youngest, after Gukesh. Source: Wikipedia, "World Chess Championship 2026" (read 14 December 2026), citing CNN and chess.com. <a href="https://worldchampionship.fide.com/about" target="_blank" rel="noopener noreferrer">FIDE official championship overview</a>. ${athLink('chess','Javokhir Sindarov','uz')} ${athLink('chess','Gukesh Dommaraju','in')}</p>
    <p class="sport-note">Every open (men's) World Chess Championship since the first official match in 1886. For about 60 years the matches were organized privately; FIDE took over in 1948. From 1993 to 2006 chess had two rival champions, shown here as "Classical" and "FIDE", until a reunification match in 2006. The Soviet Union and Austria-Hungary have no country card, so their champions are shown without a flag. The numbers count each championship event a player won or kept (a drawn match keeps the title).</p>
    <h3 class="ally-sub">Most championship wins</h3>${chipsRow(byPlayer, 9, 'chess')}
    <h3 class="ally-sub">Wins by country (players who have a country card)</h3>${chipsRow(byCountry, 10)}
    <div class="sport-controls">
      <select id="chess-era" class="sport-select">${ERAS.map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select>
      <input type="text" id="chess-find" class="search-input" placeholder="Search a player, year, or city…">
    </div>
    <div class="sport-table-wrap"><table class="sport-table" id="chess-table"><thead><tr><th>Year</th><th>Champion</th><th>Score</th><th>Runner-up</th><th>Played in</th><th>Notes</th></tr></thead><tbody></tbody></table></div>`;
  const rows = D.map(r => Object.assign({ search: (r.year + ' ' + (r.champion || r.defender || '') + ' ' + (r.runnerUp || r.challenger || '') + ' ' + r.place + ' ' + r.title).toLowerCase() }, r)).reverse();
  const body = root.querySelector('#chess-table tbody'), era = root.querySelector('#chess-era'), find = root.querySelector('#chess-find');
  function draw() {
    const q = find.value.trim().toLowerCase();
    body.innerHTML = rows.filter(r => (era.value === 'all' || r.era === era.value) && (!q || r.search.includes(q))).map(r => r.upcoming
      ? `<tr class="chess-next"><td>${r.year}<br><span class="chess-soon">Upcoming</span></td><td>${athLink('chess', r.defender, (CHESS_PLAYERS[r.defender] || {}).code, 'defends')}</td><td class="sport-dim">not played yet</td><td>${athLink('chess', r.challenger, (CHESS_PLAYERS[r.challenger] || {}).code, 'challenger')}</td><td class="sport-dim">${r.place}</td><td class="sport-dim">${r.note}</td></tr>`
      : `<tr><td>${r.year}${r.title ? `<br><span class="sport-dim">${r.title}</span>` : ''}</td><td>${r.champion ? athLink('chess', r.champion, r.code) : '<span class="sport-dim">No result</span>'}</td><td>${r.score || '<span class="sport-dim">knockout</span>'}</td><td>${r.runnerUp ? `${athLink('chess', r.runnerUp, (CHESS_PLAYERS[r.runnerUp] || {}).code)}` : ''}</td><td class="sport-dim">${r.place}</td><td class="sport-dim">${r.note}</td></tr>`).join('') || '<tr><td colspan="6">No match.</td></tr>';
  }
  era.addEventListener('change', draw); find.addEventListener('input', draw); draw();
}

// Everything one country has won, across the sports on this page
function sportsTrophies(code) {
  const out = [];
  let g = 0, s = 0, b = 0;
  OLY_TABLE.forEach(r => { const n = OLY_NOC[r[1]]; if (n && n[1] === code) { g += r[2]; s += r[3]; b += r[4]; } });
  if (g + s + b) out.push(`🏅 <strong>${(g + s + b).toLocaleString()}</strong> Olympic medals (${g.toLocaleString()} gold, ${s.toLocaleString()} silver, ${b.toLocaleString()} bronze)`);
  const wm = WORLD_CUP_MEN.filter(r => r.winnerCode === code).length, wf = WORLD_CUP_WOMEN.filter(r => r.winnerCode === code).length;
  if (wm) out.push(`⚽ <strong>${wm}</strong> men's World Cup title${wm > 1 ? 's' : ''}`);
  if (wf) out.push(`⚽ <strong>${wf}</strong> women's World Cup title${wf > 1 ? 's' : ''}`);
  const fd = F1_DATA.champions.filter(c => c.driverCountry === code && c.driver).length, ft = F1_DATA.champions.filter(c => c.teamCountry === code && c.team).length;
  if (fd) out.push(`🏁 <strong>${fd}</strong> F1 drivers' title${fd > 1 ? 's' : ''}`);
  if (ft) out.push(`🏎️ <strong>${ft}</strong> F1 constructors' title${ft > 1 ? 's' : ''}`);
  const rd = WRC_CHAMPIONS.filter(r => r.country === code).length;
  if (rd) out.push(`🚗 <strong>${rd}</strong> rally world title${rd > 1 ? 's' : ''}`);
  const nb = NBA_CHAMPIONS.filter(r => r.country === code).length;
  if (nb) out.push(`🏀 <strong>${nb}</strong> NBA title${nb > 1 ? 's' : ''} won by its teams`);
  if (typeof MLB_WORLD_SERIES !== 'undefined') {
    const ws = MLB_WORLD_SERIES.filter(r => r.country === code).length;
    if (ws) out.push(`⚾ <strong>${ws}</strong> World Series title${ws > 1 ? 's' : ''} won by its teams`);
    const td = TDF_WINNERS.filter(r => r.country === code && r.rider).length;
    if (td) out.push(`🚴 <strong>${td}</strong> Tour de France title${td > 1 ? 's' : ''} won by its riders`);
    const mg = MOTOGP_CHAMPIONS.filter(r => r.country === code).length;
    if (mg) out.push(`🏍️ <strong>${mg}</strong> MotoGP premier-class title${mg > 1 ? 's' : ''}`);
    const cw = CHESS_MATCHES.filter(r => r.code === code && r.champion && r.score !== '—').length;
    if (cw) out.push(`♟️ <strong>${cw}</strong> World Chess Championship win${cw > 1 ? 's' : ''} by its players`);
    const tw = T20_WORLD_CUPS.filter(r => r.winnerCode === code).length;
    if (tw) out.push(`🏏 <strong>${tw}</strong> men's T20 World Cup title${tw > 1 ? 's' : ''}`);
  }
  return out;
}


// NFL overview: division memberships are stable reference data, not a live season roster.
function renderNFLOverview(root) {
  if (window.SPORTS_LEAGUE_UI) { window.SPORTS_LEAGUE_UI.render('nfl', root); return; }
  if (typeof window.renderNFLHistory === 'function') { window.renderNFLHistory(root); return; }
  const groups = [
    ['AFC East', ['Buffalo Bills','Miami Dolphins','New England Patriots','New York Jets']],
    ['AFC North', ['Baltimore Ravens','Cincinnati Bengals','Cleveland Browns','Pittsburgh Steelers']],
    ['AFC South', ['Houston Texans','Indianapolis Colts','Jacksonville Jaguars','Tennessee Titans']],
    ['AFC West', ['Denver Broncos','Kansas City Chiefs','Las Vegas Raiders','Los Angeles Chargers']],
    ['NFC East', ['Dallas Cowboys','New York Giants','Philadelphia Eagles','Washington Commanders']],
    ['NFC North', ['Chicago Bears','Detroit Lions','Green Bay Packers','Minnesota Vikings']],
    ['NFC South', ['Atlanta Falcons','Carolina Panthers','New Orleans Saints','Tampa Bay Buccaneers']],
    ['NFC West', ['Arizona Cardinals','Los Angeles Rams','San Francisco 49ers','Seattle Seahawks']]
  ];
  const esc = x => String(x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  root.innerHTML = '<p class="sport-note">All 32 NFL franchises, organised by conference and division. Historical playoff results are available in the Brackets tab. Full player rosters, team images, and 2026 standings are not held here.</p>' +
    '<div class="pl-club-grid">' + groups.map(([division, teams]) => '<section class="pl-team-card"><h3>'+esc(division)+'</h3><ul>'+teams.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></section>').join('') + '</div>' +
    '<p><button type="button" class="week-tab" id="nfl-open-brackets">🏆 Open NFL playoff brackets</button></p>';
  root.querySelector('#nfl-open-brackets').addEventListener('click',()=>{
    const tab=document.querySelector('#sports-tabs [data-id="brackets"]');
    if(tab) {tab.click(); const nfl=document.querySelector('#sport-body [data-comp="nfl"]'); if(nfl)nfl.click();}
  });
}

function initSportsPage() {
  const tabs = document.getElementById('sports-tabs');
  const panel = document.getElementById('sports-panel');
  if (!tabs || !panel || typeof OLY_EDITIONS === 'undefined') return;
  const defs = [
    { id: 'olympics', label: '🏅 Olympics', render: renderOlympics, title: 'The Olympic Games', blurb: `Every Summer and Winter Games from 1896 through ${SPORTS_META.olympicsThrough}: medal tables by country and every medallist, sortable by medal, sport, or country.` },
    { id: 'worldcup', label: '⚽ FIFA World Cup', render: renderWorldCup, title: 'FIFA World Cup', blurb: 'Every final of the men\'s and women\'s World Cup, with the countries that lifted the trophy.' },
    { id: 'nfl', label: '🏈 NFL', render: renderNFLOverview, title: 'NFL', blurb: 'Every Super Bowl champion, the reigning champions\' line-up, all 32 teams and their stadiums.' },
    { id: 'premier-league', label: '⚽ Premier League', render: root => window.SPORTS_LEAGUE_UI ? window.SPORTS_LEAGUE_UI.render('premier-league', root) : renderPremierLeague(root), title: 'Premier League', blurb: 'Every Premier League champion, the reigning champions\' line-up, the 20 clubs of 2026–27 and their stadiums.' },
    { id: 'la-liga', label: '⚽ La Liga', render: root => window.LLL_EURO ? window.LLL_EURO.render('laliga', root) : (root.textContent = 'The squad data file did not load. Reload the page to try again.'), title: 'La Liga', blurb: 'All 20 clubs of the 2026–27 season with squads and managers. Open a club to see its players; every name opens a profile card. Shirt numbers are left out: the squad source does not list them.' },
    { id: 'bundesliga', label: '⚽ Bundesliga', render: root => window.LLL_EURO ? window.LLL_EURO.render('bundesliga', root) : (root.textContent = 'The squad data file did not load. Reload the page to try again.'), title: 'Bundesliga', blurb: 'All 18 clubs of the 2026–27 season with squads and head coaches. Open a club to see its players; every name opens a profile card. Shirt numbers and birth dates are left out: the squad sources do not list them.' },
    { id: 'seriea', label: '⚽ Serie A', render: root => window.LLL_EURO ? window.LLL_EURO.render('seriea', root) : (root.textContent = 'The squad data file did not load. Reload the page to try again.'), title: 'Serie A', blurb: 'All 20 clubs of the 2026–27 season with squads and head coaches. Open a club to see its players; every name opens a profile card. Shirt numbers and birth dates are left out: the squad sources do not list them.' },
    { id: 'ligue1', label: '⚽ Ligue 1', render: root => window.LLL_EURO ? window.LLL_EURO.render('ligue1', root) : (root.textContent = 'The squad data file did not load. Reload the page to try again.'), title: 'Ligue 1', blurb: 'All 18 clubs of the 2026–27 season with squads and head coaches. Open a club to see its players; every name opens a profile card. Shirt numbers and birth dates are left out: the squad sources do not list them.' },
    { id: 'tennis', label: '🎾 Tennis', render: renderTennis, title: 'Tennis', blurb: 'The four Grand Slam tournaments and Grand Slam singles titles by player.' },
    { id: 'f1', label: '🏁 Formula 1', render: renderF1, title: 'Formula 1', blurb: 'Every world champion, plus the circuits around the world and who won at each one.' },
    { id: 'rally', label: '🚗 World Rally', render: renderRally, title: 'World Rally Championship', blurb: 'The drivers who became world rally champions, and the countries they came from.' },
    { id: 'nba', label: '🏀 NBA', render: renderNBA, title: 'NBA', blurb: 'Every NBA champion, the reigning champions\' starting five, all 30 teams and their arenas.' },
  ].concat(typeof MLB_WORLD_SERIES === 'undefined' ? [] : [
    { id: 'mlb', label: '⚾ MLB', render: renderMLB, title: 'MLB', blurb: 'Every World Series champion, the reigning champions\' line-up, all 30 teams and their ballparks.' },
    { id: 'tdf', label: '🚴 Tour de France', render: renderTdF, title: 'Tour de France', blurb: 'Every winner of the men\'s Tour de France since 1903, including the titles that were taken away.' },
    { id: 'motogp', label: '🏍️ MotoGP', render: renderMotoGP, title: 'MotoGP World Championship', blurb: 'Every champion of motorcycle racing\'s top class since 1949, and the bikes they rode.' },
    { id: 'cricket', label: '🏏 Cricket', render: renderCricket, title: 'Cricket: T20 World Cup and IPL', blurb: 'Every men\'s T20 World Cup final and every Indian Premier League champion.' },
    { id: 'chess', label: '♟️ Chess', render: renderChess, title: 'World Chess Championship', blurb: 'Every world champion since 1886, with the score of each match and who the challenger was.' },
   ]).concat(typeof window.renderBrackets !== 'function' ? [] : [
    { id: 'brackets', label: '🏆 Brackets', render: window.renderBrackets, title: 'Brackets and league seasons', blurb: 'Historical NFL playoff brackets, World Cup and other knockouts, plus a Premier League season overview (league standings are not knockout brackets).'  },
  ]);
  tabs.innerHTML = defs.map(d => `<button type="button" class="week-tab" role="tab" data-id="${d.id}">${d.label}</button>`).join('');
  const rendered = {};
  function show(id, setHash) {
    const d = defs.find(x => x.id === id) || defs[0];
    tabs.querySelectorAll('.week-tab').forEach(b => { const on = b.dataset.id === d.id; b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    panel.innerHTML = `<div class="sport-head"><h2>${d.title}</h2><p>${d.blurb}</p></div><div id="sport-body"></div>`;
    d.render(panel.querySelector('#sport-body'));
    if (setHash) { try { history.replaceState(null, '', '#' + d.id); } catch (e) { /* ignore */ } }
  }
  tabs.addEventListener('click', ev => { const b = ev.target.closest('.week-tab'); if (b) show(b.dataset.id, true); });
  window.addEventListener('hashchange', () => show(location.hash.replace('#', '')));

  show(window.LLL_ROOM_SPORT || location.hash.replace('#', '') || 'olympics');
}

/* ---------- Live counts: numbers that update themselves from data.js ---------- */
function liveCounts() {
  // Some museum rooms intentionally load the shared effects script without
  // loading the classic directory data. Guard each dataset independently so
  // page setup continues and the final scroll/focus enhancements run.
  const countries = typeof COUNTRIES !== 'undefined' ? COUNTRIES : [];
  const quotes = typeof QUOTES !== 'undefined' ? QUOTES : [];
  const animals = typeof ANIMALS !== 'undefined' ? ANIMALS : [];
  const fossils = typeof FOSSILS !== 'undefined' ? FOSSILS : [];
  const elements = typeof ELEMENTS !== 'undefined' ? ELEMENTS : [];
  const fof = typeof FACT_OR_FICTION !== 'undefined' ? FACT_OR_FICTION : [];
  return {
    countries: countries.length,
    docs: countries.filter(c => c.doc).length,
    quotes: quotes.length,
    animals: animals.length,
    fossils: fossils.length,
    elements: elements.length,
    statements: fof.length
  };
}

// Anything marked data-live="quotes" (plain text) or data-count-from="quotes"
// (the count-up numbers) gets its value from the data, so pages can't go stale.
function setLiveCounts() {
  // Avoid replacing editorial/statistical counts with zero on pages that do
  // not load the classic data bundle at all.
  if (typeof COUNTRIES === 'undefined' && typeof QUOTES === 'undefined' &&
      typeof ANIMALS === 'undefined' && typeof FOSSILS === 'undefined' &&
      typeof ELEMENTS === 'undefined') return;
  const n = liveCounts();
  document.querySelectorAll('[data-live]').forEach(el => {
    if (n[el.dataset.live] != null) el.textContent = n[el.dataset.live];
  });
  document.querySelectorAll('[data-count-from]').forEach(el => {
    if (n[el.dataset.countFrom] != null) el.dataset.target = n[el.dataset.countFrom];
  });
}

/* ---------- "What's in the lab" guide (about.html) ---------- */
function labStat(key) {
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const people = arch => arch.reduce((sum, w) => sum + (w.people || []).length, 0);
  switch (key) {
    case 'countries': {
      const n = liveCounts();
      return `${n.countries} countries · ${n.docs} with full field notes`;
    }
    case 'map': {
      const sites = typeof ELEMENT_SITES !== 'undefined' ? ELEMENT_SITES.length : 0;
      return `${plural(FOSSILS.length, 'fossil site')} · ${plural(sites, 'element site')}`;
    }
    case 'quotes':   return plural(QUOTES.length, 'quote');
    case 'animals':  return plural(ANIMALS.length, 'animal');
    case 'fossils':  return `${plural(FOSSILS.length, 'creature')} · ${new Set(FOSSILS.map(f => f.group)).size} groups`;
    case 'elements': return plural(ELEMENTS.length, 'element');
    case 'makers':   return `${plural(people(MAKERS_ARCHIVE), 'tribute')} · ${plural(MAKERS_ARCHIVE.length, 'week')}`;
    case 'moments':  return `${plural(people(MOMENTS_ARCHIVE), 'birthday')} · ${plural(MOMENTS_ARCHIVE.length, 'week')}`;
    case 'fof': {
      if (window.LLL_FOF_INDEX) { const I = window.LLL_FOF_INDEX; return `${I.total.toLocaleString('en-GB')} statements`; }
      const total = FACT_OR_FICTION.length;
      const t = FACT_OR_FICTION.filter(s => s.isFact).length;
      return t * 2 === total ? `${total} statements · an exact 50/50 split` : `${total} statements · ${t} true, ${total - t} false`;
    }
    case 'passport': return `${plural(COUNTRIES.length, 'stamp')} to collect`;
    case 'anatomy': return '206 bones · 10 body systems';
    case 'alliances': return typeof ALLIANCES !== 'undefined' ? plural(ALLIANCES.length, 'alliance') : '';
    case 'sports': return typeof SPORTS_COVERED !== 'undefined' ? `${SPORTS_COVERED.length} sports · medals and trophies by country` : '';
    case 'updates':  return `${plural(PATCH_NOTES.length, 'week')} logged`;
    default: return '';
  }
}

function renderLabGuide() {
  const grid = document.getElementById('lab-guide');
  if (!grid || typeof LAB_GUIDE === 'undefined') return;
  grid.innerHTML = LAB_GUIDE.map(g => {
    const stat = labStat(g.stat);
    return `
    <a class="quick-card reveal" href="${g.href}">
      <span class="icon">${g.icon}</span>
      <h3>${g.title}</h3>
      ${stat ? `<span class="lab-stat">${stat}</span>` : ''}
      <p>${g.text}</p>
      <span class="go">Open →</span>
    </a>`;
  }).join('');
}

/* ---------- Render mission pillars (about.html) ---------- */
function renderPillars() {
  const grid = document.getElementById('pillars-grid');
  if (!grid) return;

  grid.innerHTML = PILLARS.map(p => `
    <article class="quick-card reveal" style="cursor:default;">
      <span class="icon">${p.icon}</span>
      <h3>${p.title}</h3>
      <p>${p.text}</p>
    </article>
  `).join('');
}

/* ---------- Fact or Fiction game (fact-or-fiction.html) ---------- */
let fofQueue = [];
let fofIndex = 0;

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function initFactOrFiction() {
  const card = document.getElementById('fof-card');
  if (!card || typeof FACT_OR_FICTION === 'undefined' || !FACT_OR_FICTION.length) return;

  fofQueue = shuffleArray(FACT_OR_FICTION);
  fofIndex = 0;
  renderFofCurrent();

  document.getElementById('fof-fact-btn')?.addEventListener('click', () => answerFof(true));
  document.getElementById('fof-fiction-btn')?.addEventListener('click', () => answerFof(false));
  document.getElementById('fof-next-btn')?.addEventListener('click', nextFof);
}

let fofScore = { right: 0, played: 0 };
function paintFofScore() {
  let el = document.getElementById('fof-score');
  if (!el) { const card = document.getElementById('fof-card'); if (!card) return; el = document.createElement('p'); el.id = 'fof-score'; el.setAttribute('aria-live', 'polite'); el.style.cssText = 'margin:0 0 10px;font-weight:700;font-size:.9rem;opacity:.85'; card.insertBefore(el, card.firstChild); }
  el.textContent = 'Score: ' + fofScore.right + ' / ' + fofScore.played + ' · ' + ((window.LLL_FOF_INDEX && window.LLL_FOF_INDEX.total) || FACT_OR_FICTION.length).toLocaleString('en-GB') + ' statements in the bank';
}
function paintFofWing(item) {
  let el = document.getElementById('fof-wing');
  if (!el) { const st = document.getElementById('fof-statement'); if (!st) return; el = document.createElement('span'); el.id = 'fof-wing'; el.style.cssText = 'display:inline-block;margin:0 0 8px;padding:2px 10px;border-radius:999px;border:1px solid currentColor;font-size:.75rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.8'; st.parentNode.insertBefore(el, st); }
  el.textContent = item.wing || 'General knowledge';
}
function renderFofCurrent() {
  const item = fofQueue[fofIndex];
  paintFofScore(); paintFofWing(item);
  const statementEl = document.getElementById('fof-statement');
  const resultEl = document.getElementById('fof-result');
  const choiceRow = document.getElementById('fof-choices');
  const nextBtn = document.getElementById('fof-next-btn');

  if (statementEl) statementEl.textContent = item.statement;
  if (resultEl) { resultEl.style.display = 'none'; resultEl.innerHTML = ''; }
  if (choiceRow) choiceRow.style.display = 'flex';
  if (nextBtn) nextBtn.style.display = 'none';
}

function answerFof(guessedFact) {
  const item = fofQueue[fofIndex];
  const correct = guessedFact === item.isFact;
  fofScore.played++; if (correct) fofScore.right++; paintFofScore();
  const resultEl = document.getElementById('fof-result');
  const choiceRow = document.getElementById('fof-choices');
  const nextBtn = document.getElementById('fof-next-btn');

  if (choiceRow) choiceRow.style.display = 'none';

  if (resultEl) {
    resultEl.style.display = 'block';
    resultEl.className = `fof-result ${correct ? 'correct' : 'incorrect'}`;
    resultEl.innerHTML = `
      <span class="fof-verdict">${correct ? '✅ Nice — you got it!' : '❌ Not quite.'}</span>
      <span class="fof-truth">This statement is ${item.isFact ? 'a FACT' : 'FICTION'}.</span>
      <p class="fof-explanation">${item.explanation}</p>
    `;
  }

  if (nextBtn) nextBtn.style.display = 'inline-flex';
}

function nextFof() {
  fofIndex++;
  if (fofIndex >= fofQueue.length) {
    fofQueue = shuffleArray(FACT_OR_FICTION);
    fofIndex = 0;
  }
  renderFofCurrent();
}

/* ---------- Render site author bio (about.html) ---------- */
function renderAuthorBio() {
  const wrap = document.getElementById('author-bio');
  if (!wrap || typeof AUTHOR_BIO === 'undefined') return;
  const a = AUTHOR_BIO;
  wrap.innerHTML = `
    <article class="bio-card reveal">
      <div class="bio-photo-wrap">
        ${a.photo ? `<img class="bio-photo" src="${a.photo}" alt="${a.name}" loading="lazy"
             onerror="this.parentNode.classList.add('missing'); this.style.display='none'; this.nextElementSibling.style.display='flex';">` : ''}
        <div class="bio-placeholder"${a.photo ? '' : ' style="display:flex"'}>
          <span class="ph-icon">🖼️</span>
          <span class="ph-text">Insert your photo here</span>
        </div>
      </div>
      <div class="bio-content">
        <h3 class="bio-name">${a.name}</h3>
        <span class="bio-role">${a.role}</span>
        <p class="bio-excerpt">${a.bio}</p>
      </div>
    </article>
  `;
}

/* ---------- Render FAQ accordion (about.html) ---------- */
function renderFAQ(listId = 'faq-list', items = (typeof FAQS !== 'undefined' ? FAQS : []), idPrefix = 'faq-a') {
  const list = document.getElementById(listId);
  if (!list) return;
  list.innerHTML = items.map((f, i) => `
    <div class="faq-item reveal">
      <button class="faq-q" aria-expanded="false" aria-controls="${idPrefix}-${i}">
        <span>${f.q}</span>
        <span class="faq-icon">+</span>
      </button>
      <div class="faq-a" id="${idPrefix}-${i}">
        <p>${f.a}</p>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-a');
      const open = item.classList.contains('open');

      // close any other open item for a clean accordion feel
      list.querySelectorAll('.faq-item.open').forEach(other => {
        if (other !== item) {
          other.classList.remove('open');
          other.querySelector('.faq-a').style.maxHeight = null;
          other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
        }
      });

      item.classList.toggle('open', !open);
      btn.setAttribute('aria-expanded', String(!open));
      answer.style.maxHeight = !open ? `${answer.scrollHeight}px` : null;
    });
  });
}

/* ---------- Render Makers of the Moment (makers.html) ---------- */
function tributeCardHTML(m) {
  return `
    <article class="plaque tribute reveal">
      <div class="tribute-photo-wrap">
        <img class="tribute-photo" src="${m.photo}" alt="${m.name}" loading="lazy"
             onerror="this.parentNode.classList.add('missing'); this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <div class="tribute-placeholder">
          <span class="ph-icon">🖼️</span>
          <span class="ph-text">Insert ${m.name.split(' ')[0]}'s photo here</span>
        </div>
      </div>
      <h3 class="tribute-name">${m.name}</h3>
      <span class="tribute-years mono">${m.years} · ${m.knownFor}</span>
      ${m.quote ? `<blockquote class="tribute-quote">${m.quote}</blockquote>` : ''}
      <p class="tribute-text">${m.tribute}</p>
    </article>
  `;
}

function renderMakers() {
  const grid = document.getElementById('makers-grid');
  if (!grid || typeof MAKERS_ARCHIVE === 'undefined' || !MAKERS_ARCHIVE.length) return;

  initWeekTabs();
  showMakersWeek(0); // show "This Week" by default
}

/* ---------- Fill the grid + week label + doc link for a given week index ---------- */
function showMakersWeek(index) {
  const grid = document.getElementById('makers-grid');
  const entry = MAKERS_ARCHIVE[index];
  if (!grid || !entry) return;

  grid.innerHTML = entry.people.map(tributeCardHTML).join('');
  // cards render instantly on tab switch (no scroll-triggered fade, since
  // they're already in view when the tab is clicked)
  if (scrollRevealReady) grid.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));

  const weekLabel = document.getElementById('makers-week');
  if (weekLabel) weekLabel.textContent = entry.week;

  const tabTag = document.getElementById('makers-tab-tag');
  if (tabTag) tabTag.textContent = index === 0 ? 'This Week' : entry.week;

  const docLink = document.getElementById('makers-doc-link');
  if (docLink && entry.doc) docLink.href = entry.doc;

  const wrap = document.getElementById('week-tabs');
  if (wrap) {
    wrap.querySelectorAll('.week-tab').forEach(b => {
      b.classList.toggle('active', parseInt(b.dataset.index, 10) === index);
    });
  }
}

/* ---------- Render Moments in the Making (moments.html) — mirrors Makers ---------- */
function renderMoments() {
  const grid = document.getElementById('moments-grid');
  if (!grid || typeof MOMENTS_ARCHIVE === 'undefined' || !MOMENTS_ARCHIVE.length) return;

  initMomentsWeekTabs();
  showMomentsWeek(0); // show "This Week" by default
}

function showMomentsWeek(index) {
  const grid = document.getElementById('moments-grid');
  const entry = MOMENTS_ARCHIVE[index];
  if (!grid || !entry) return;

  grid.innerHTML = entry.people.map(tributeCardHTML).join('');
  if (scrollRevealReady) grid.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));

  const weekLabel = document.getElementById('moments-week');
  if (weekLabel) weekLabel.textContent = entry.week;

  const tabTag = document.getElementById('moments-tab-tag');
  if (tabTag) tabTag.textContent = index === 0 ? 'This Week' : entry.week;

  const docLink = document.getElementById('moments-doc-link');
  if (docLink && entry.doc) docLink.href = entry.doc;

  const wrap = document.getElementById('moments-week-tabs');
  if (wrap) {
    wrap.querySelectorAll('.week-tab').forEach(b => {
      b.classList.toggle('active', parseInt(b.dataset.index, 10) === index);
    });
  }
}

function initMomentsWeekTabs() {
  const wrap = document.getElementById('moments-week-tabs');
  if (!wrap) return;

  wrap.innerHTML = MOMENTS_ARCHIVE.map((w, i) => {
    const label = i === 0 ? 'This Week' : i === 1 ? 'Last Week' : w.week;
    return `<button class="week-tab${i === 0 ? ' active' : ''}" data-index="${i}">${label}</button>`;
  }).join('');

  wrap.querySelectorAll('.week-tab').forEach(btn => {
    btn.addEventListener('click', () => showMomentsWeek(parseInt(btn.dataset.index, 10)));
  });
}

/* ---------- Side-by-side tabs for every week on file ---------- */
function initWeekTabs() {
  const wrap = document.getElementById('week-tabs');
  if (!wrap) return;

  wrap.innerHTML = MAKERS_ARCHIVE.map((w, i) => {
    const label = i === 0 ? 'This Week' : i === 1 ? 'Last Week' : w.week;
    return `<button class="week-tab${i === 0 ? ' active' : ''}" data-index="${i}">${label}</button>`;
  }).join('');

  wrap.querySelectorAll('.week-tab').forEach(btn => {
    btn.addEventListener('click', () => showMakersWeek(parseInt(btn.dataset.index, 10)));
  });
}

/* ---------- Scroll reveal (IntersectionObserver) ---------- */
let scrollRevealReady = false;

function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal, .section-head, .quick-card, .spotlight');
  targets.forEach(el => el.classList.add('reveal'));

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    targets.forEach(el => el.classList.add('revealed'));
    scrollRevealReady = true;
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const delay = (entry.target.dataset.delay || (i % 6) * 70);
        entry.target.style.transitionDelay = `${delay}ms`;
        entry.target.classList.add('revealed');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => io.observe(el));
  scrollRevealReady = true;
}

/* ---------- Count-up hero stats ---------- */
function initCountUp() {
  const nums = document.querySelectorAll('.count');
  if (!nums.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const animate = (el) => {
    const target = parseInt(el.dataset.target, 10) || 0;
    if (reduced) { el.textContent = target; return; }
    const duration = 900;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  nums.forEach(el => io.observe(el));
}

/* ---------- Card tilt-on-hover ---------- */
function initCardTilt() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || window.matchMedia('(hover: none)').matches) return;

  document.addEventListener('mousemove', (e) => {
    const card = e.target.closest('.card, .plaque');
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(700px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
  });
  document.addEventListener('mouseout', (e) => {
    const card = e.target.closest('.card, .plaque');
    if (card && !card.contains(e.relatedTarget)) card.style.transform = '';
  });
}

/* ---------- Button ripple effect ---------- */
function initRipple() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;
    const circle = document.createElement('span');
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    circle.className = 'ripple';
    circle.style.width = circle.style.height = `${size}px`;
    circle.style.left = `${e.clientX - r.left - size / 2}px`;
    circle.style.top = `${e.clientY - r.top - size / 2}px`;
    btn.appendChild(circle);
    circle.addEventListener('animationend', () => circle.remove());
  });
}

/* ---------- Homepage spotlight: pull a random sample ---------- */
function initSpotlight() {
  const btn = document.getElementById('pull-sample');
  if (!btn) return;
  btn.addEventListener('click', pullSample);
  pullSample();
}

function pullSample() {
  const box = document.getElementById('spotlight-content');
  if (!box) return;
  const pool = [
    ...QUOTES.map(q => ({ type: 'quote', data: q })),
    ...ANIMALS.map(a => ({ type: 'animal', data: a })),
    ...COUNTRIES.map(c => ({ type: 'country', data: c }))
  ];
  const pick = pool[Math.floor(Math.random() * pool.length)];

  box.style.opacity = 0;
  setTimeout(() => {
    if (pick.type === 'quote') {
      box.innerHTML = `
        <div class="big">"${pick.data.text}"</div>
        <div class="who">— ${pick.data.author} · ${pick.data.origin}</div>
      `;
    } else if (pick.type === 'animal') {
      box.innerHTML = `
        <div class="big">${pick.data.icon} ${pick.data.name}</div>
        <div class="who">${pick.data.fact}</div>
      `;
    } else {
      box.innerHTML = `
        <div class="big">${pick.data.flag} ${pick.data.name}</div>
        <div class="who">${pick.data.teaser}</div>
      `;
    }
    box.style.opacity = 1;
  }, 180);
}

/* ---------- Hero particle / laser network canvas ---------- */
function initParticles() {
  const canvas = document.querySelector('.hero-canvas');
  if (!canvas) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  let w, h, particles;
  const COUNT = 46;
  const LINK_DIST = 130;
  const colors = ['69,232,214', '255,79,160'];

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    w = canvas.width = rect.width * devicePixelRatio;
    h = canvas.height = rect.height * devicePixelRatio;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
  }

  function makeParticles() {
    particles = Array.from({ length: COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35 * devicePixelRatio,
      vy: (Math.random() - 0.5) * 0.35 * devicePixelRatio,
      c: colors[Math.floor(Math.random() * colors.length)]
    }));
  }

  function step() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.6 * devicePixelRatio, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.c},0.9)`;
      ctx.fill();
    });
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LINK_DIST * devicePixelRatio) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(69,232,214,${0.12 * (1 - dist / (LINK_DIST * devicePixelRatio))})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    if (!reduced) requestAnimationFrame(step);
  }

  resize();
  makeParticles();
  step();
  window.addEventListener('resize', () => { resize(); makeParticles(); }, { passive: true });
}
