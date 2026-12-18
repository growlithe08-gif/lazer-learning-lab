/* Chef / Michelin personal dossiers — athlete-style interaction, own data schema.
   Data sources: LLL_HIGH42_PEOPLE, MICHELIN_CHEFS / michelin-chef-extensions.
   Sports rooms must never load this; Michelin / At-the-Table rooms only.
   Dated 18 November 2026. */
(() => {
  'use strict';
  const people = Array.isArray(window.LLL_HIGH42_PEOPLE) ? window.LLL_HIGH42_PEOPLE.slice() : [];
  // Merge extension chefs if present
  if (Array.isArray(window.MICHELIN_CHEFS)) {
    window.MICHELIN_CHEFS.forEach(c => {
      if (!people.some(p => p.id === c.id || (p.name && c.name && p.name.toLowerCase() === c.name.toLowerCase()))) {
        people.push({
          id: c.id,
          name: c.name,
          born: c.born || null,
          birthplace: c.nationality || null,
          nationality: c.nationality || null,
          specialty: (c.bio || '').slice(0, 120),
          biography: c.bio || '',
          sources: [],
          milestones: [],
          restaurants: (c.other || []).map(o => ({ name: o.restaurant || o.name, city: null, country: null, role: o.note || '', fromYear: null, source: null }))
        });
      }
    });
  }
  window.LLL_CHEF_DIRECTORY = people;

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',"'":'&#39;' }[c]));
  }

  function openChef(id) {
    const p = people.find(x => x.id === id || (x.name && x.name.toLowerCase() === String(id).toLowerCase()));
    if (!p) return;
    let modal = document.getElementById('chef-field-note');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'chef-field-note';
      modal.className = 'lll-field-note chef-field-note';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal);
    }
    const rests = (p.restaurants || []).map(r =>
      `<li><strong>${esc(r.name)}</strong>${r.city ? ' · ' + esc(r.city) : ''}${r.country ? ', ' + esc(r.country) : ''}${r.role ? ' — ' + esc(r.role) : ''}</li>`
    ).join('') || '<li>No restaurant rows in archive yet</li>';
    const miles = (p.milestones || []).map(m =>
      `<li><span class="year">${esc(m[0])}</span> ${esc(m[1] || '')}</li>`
    ).join('') || '';
    modal.innerHTML = `
      <div class="lll-field-note-panel">
        <button type="button" class="lll-field-note-close" aria-label="Close">×</button>
        <p class="eyebrow">MICHELIN WING · CHEF DOSSIER</p>
        <h2>${esc(p.name)}</h2>
        <p class="meta">${[p.born, p.birthplace, p.specialty].filter(Boolean).map(esc).join(' · ')}</p>
        <p class="bio">${esc(p.biography || '')}</p>
        ${miles ? `<h3>Career milestones</h3><ul class="milestones">${miles}</ul>` : ''}
        <h3>Restaurants on record</h3>
        <ul class="restaurants">${rests}</ul>
        <p class="note">Own Michelin / At-the-Table schema — not athlete data. Sources preserved where present.</p>
      </div>`;
    modal.hidden = false;
    modal.querySelector('.lll-field-note-close').onclick = () => { modal.hidden = true; };
    modal.onclick = e => { if (e.target === modal) modal.hidden = true; };
  }

  window.LLL_openChef = openChef;

  // Deep-link: ?chef=id or data-chef clicks
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-chef], a[href*="chef="]');
    if (!a) return;
    let id = a.getAttribute('data-chef');
    if (!id && a.href) {
      try { id = new URL(a.href, location.href).searchParams.get('chef'); } catch (_) {}
    }
    if (id) {
      e.preventDefault();
      openChef(id);
    }
  });

  // Optional hall mount
  function mountHall(targetId) {
    const target = document.getElementById(targetId || 'chef-directory');
    if (!target || !people.length) return;
    const list = people.map(p =>
      `<button type="button" class="chef-chip" data-chef="${esc(p.id)}">${esc(p.name)}${p.birthplace||p.nationality?` <span class="chef-nat">${esc(p.nationality||p.birthplace)}</span>`:''}</button>`
    ).join('');
    target.innerHTML = `
      <div class="mega-chef-heading">
        <span class="eyebrow">MICHELIN · PERSONAL DOSSIERS</span>
        <h2>Chef Hall</h2>
        <p>Global Michelin chef list — not limited to one city or edition. Athlete-style dossiers with Michelin / At-the-Table data only.</p>
      </div>
      <div class="chef-chip-row">${list}</div>`;
  }
  window.LLL_mountChefHall = mountHall;

  // Auto-mount if #chef-directory exists
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => mountHall());
  } else {
    mountHall();
  }
})();
