/* Inject a detailed room description panel when data exists — 18 Nov 2026 */
(() => {
  'use strict';
  const catalog = window.LLL_ROOM_DESCRIPTIONS;
  if (!catalog) return;
  const page = (document.documentElement.getAttribute('data-lab-page')
    || decodeURIComponent(location.pathname.split('/').pop() || '')).split('?')[0];
  const entry = catalog[page];
  if (!entry) return;
  if (document.getElementById('lll-room-description')) return;

  const panel = document.createElement('section');
  panel.id = 'lll-room-description';
  panel.className = 'lll-room-description';
  panel.setAttribute('aria-label', 'Room description');
  const list = (entry.youWill || []).map(i => `<li>${i}</li>`).join('');
  panel.innerHTML = `<details>
    <summary><span class="eyebrow">ROOM BRIEF</span> <strong class="lll-room-desc-title">${entry.title}</strong></summary>
    <p class="lll-room-desc-summary">${entry.summary}</p>
    ${list ? `<p class="lll-room-desc-label">In this room you can</p><ul class="lll-room-desc-list">${list}</ul>` : ''}
  </details>`;

  const main = document.querySelector('main') || document.body;
  const afterLabel = main.querySelector('.lll-wing-label');
  if (afterLabel && afterLabel.parentElement === main) {
    afterLabel.after(panel);
  } else {
    main.prepend(panel);
  }
})();
