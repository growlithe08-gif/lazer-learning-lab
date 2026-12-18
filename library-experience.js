/* Immersive shelves, full-edition room bootstrap and browser-local reading lists. */
(() => {
  'use strict';
  const books = (window.LLL_ARCHIVES || {}).library || [];
  const shelves = document.getElementById('library-shelves');
  if (!shelves) return;
  const hall = document.getElementById('library-interior');
  const entry = document.getElementById('library-enter');
  const all = document.getElementById('library-all');
  const search = document.getElementById('archive-search');
  const picker = document.getElementById('library-collection');
  const savedCount = document.getElementById('library-saved-count');
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  let room = 'all', editions = new Set(), saved = [];
  try {
    saved = JSON.parse(localStorage.getItem('lll_library_saved') || '[]');
    if (!Array.isArray(saved)) saved = [];
    saved = saved.filter(index => Number.isInteger(index) && index >= 0 && index < books.length);
  } catch (_) { saved = []; }
  const persist = () => { try { localStorage.setItem('lll_library_saved', JSON.stringify(saved)); } catch (_) {} };
  // One catalogue, many themed halls. Each book has a stable primary shelf.
  const ROOMS = ['Regency & Romance','Gothic & the Uncanny','Mystery & Detection','Voyages & Adventure','Imagined Worlds','Society & History','Stories for Young Readers','Essays & Memoirs','Literary Classics'];
  const category = book => {
    const t = `${book[0]} ${book[3]}`.toLowerCase();
    if (/children|young reader|fairy/.test(t)) return 'Stories for Young Readers';
    if (/detective|mystery/.test(t)) return 'Mystery & Detection';
    if (/gothic|horror|uncanny/.test(t)) return 'Gothic & the Uncanny';
    if (/regency|romance|jane austen/.test(t)) return 'Regency & Romance';
    if (/science fiction|fantasy|dystopia|political future/.test(t)) return 'Imagined Worlds';
    if (/travel|adventure|maritime|voyage/.test(t)) return 'Voyages & Adventure';
    if (/essays|memoir|nonfiction/.test(t)) return 'Essays & Memoirs';
    if (/historical|social history|social commentary|political|modernism/.test(t)) return 'Society & History';
    return 'Literary Classics';
  };

  window.LLL_LIBRARY_ROOM_NAMES = ROOMS.slice();
  window.LLL_LIBRARY_ROOM_CATEGORY = category;
  if (picker) {
    picker.replaceChildren(new Option('All nine reading rooms','all'),...ROOMS.map(label=>new Option(label,label)),new Option('My saved books','Saved'));
  }

  function draw() {
    const rooms = room === 'Saved' || room === 'Full editions'
      ? [room]
      : ROOMS.filter(label => room === 'all' || room === label);
    if (savedCount) savedCount.textContent = `${saved.length} saved · ${editions.size} complete editions`;
    shelves.innerHTML = rooms.map(label => {
      const selected = books.map((book, index) => ({ book, index })).filter(({ book, index }) => {
        if (label === 'Saved') return saved.includes(index);
        if (label === 'Full editions') return editions.has(book[0]);
        return category(book) === label;
      });
      return `<section class="library-shelf" aria-label="${esc(label)}"><h3>${esc(label)} <small class="library-shelf-count">${selected.length} books</small></h3><div class="library-books">${selected.map(({ book, index }) => `
        <div class="library-spine-group"><button class="library-spine ${editions.has(book[0]) ? 'has-full-edition' : ''}" type="button" data-book="${index}" style="--book-tone:${(index * 43 + 185) % 360}" aria-label="Pull out ${esc(book[0])} by ${esc(book[1])}${editions.has(book[0]) ? ', with complete edition' : ''}"><span>${esc(book[0])}</span><small>${esc(book[1])}</small></button>
        <button class="library-save" type="button" data-save="${index}" aria-label="${saved.includes(index) ? 'Remove' : 'Save'} ${esc(book[0])} ${saved.includes(index) ? 'from' : 'to'} your reading list" aria-pressed="${saved.includes(index)}">${saved.includes(index) ? '★' : '☆'}</button></div>`).join('')}</div>${selected.length ? '' : '<p class="library-empty">No books in this room yet.</p>'}</section>`;
    }).join('');
    shelves.querySelectorAll('[data-save]').forEach(button => button.addEventListener('click', () => {
      const index = Number(button.dataset.save);
      saved = saved.includes(index) ? saved.filter(i => i !== index) : [...saved, index];
      persist(); draw(); shelves.querySelector(`[data-save="${index}"]`)?.focus();
    }));
    shelves.querySelectorAll('[data-book]').forEach(button => button.addEventListener('click', () => {
      if (search) { search.value = ''; search.dispatchEvent(new Event('input', { bubbles: true })); }
      document.querySelector(`#archive-grid [data-item="${button.dataset.book}"]`)?.click();
    }));
  }

  function setupEditionRoom() {
    editions = new Set((window.LLL_LIBRARY_EDITIONS || []).map(edition => edition.title));
    if (!editions.size) return;
    if (picker && !picker.querySelector('option[value="Full editions"]')) {
      const option = document.createElement('option');
      option.value = 'Full editions'; option.textContent = `Complete in-site editions (${editions.size})`;
      picker.insertBefore(option, picker.querySelector('option[value="Saved"]'));
    }
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = 'library-full-reader.css';
    document.head.append(css);
    if (!document.getElementById('library-full-reader')) {
      const dialog = document.createElement('dialog');
      dialog.id = 'library-full-reader'; dialog.className = 'library-full-reader';
      dialog.setAttribute('aria-labelledby', 'library-edition-title');
      document.body.append(dialog);
    }
    const script = document.createElement('script');
    script.src = 'library-full-reader.js';
    document.body.append(script);
    const intro = document.querySelector('.archive-hero p');
    if (intro) intro.textContent = `Enter the library hall, choose a shelf and pull out a book. ${editions.size} classics now offer complete in-site editions; other catalogue links lead to external reading sources.`;
    if (!hall.hidden) draw();
  }

  // Keep the original static page functional: enhance it when edition data arrives.
  if (window.LLL_LIBRARY_EDITIONS) setupEditionRoom();

  entry?.addEventListener('click', () => {
    hall.hidden = false;
    entry.closest('.library-door')?.classList.add('entered');
    draw();
    hall.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
  // A local avatar is shared with the passport / wing-map journey, not stored as a new identity.
  if (hall && !hall.querySelector('.library-explorer-invite')) {
    const invite=document.createElement('div');invite.className='library-explorer-invite';
    invite.innerHTML='<span aria-hidden="true">✥</span><div><strong>Your own journey through nine reading rooms</strong><p>Save your favourite volumes and customise the explorer who carries your reading notes between institutes.</p></div><button type="button">Customise my explorer ↗</button>';
    hall.prepend(invite);
    invite.querySelector('button').addEventListener('click',()=>window.LLL_EXPLORER?.open());
  }
  all?.addEventListener('click', () => { room = 'all'; if (picker) picker.value = 'all'; draw(); });
  picker?.addEventListener('change', () => { room = picker.value; draw(); });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (document.getElementById('library-full-reader')?.open) return;
    const detail = document.getElementById('archive-detail');
    if (detail && !detail.hidden) detail.querySelector('.archive-close')?.click();
  });
})();
