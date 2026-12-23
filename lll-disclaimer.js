/* Not-exhaustive notice for awards and sports pages, plus two lines in every footer: records are not exhaustive, models are not 1:1. */
(() => {
  'use strict';
  try {
    const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const wing = document.documentElement.dataset.labWing;
    const awards = /^(awards|latin-grammy|tony-design|screen-archive)/.test(file);
    const sports = wing === '06' || /^(sports|f1-|motogp|boxing|champion|circuit|cota|stadium|pit-stop|world-champ|global-champ|domestic-league|mexico-city)/.test(file);
    const kind = awards ? 'awards' : sports ? 'sports' : '';
    const text = {
      awards: 'Awards records here are as extensive as we could make them, but they are not an exhaustive list. Official archives are incomplete, some ceremonies were never held, sources disagree, and many rows are still provisional until checked against an official list. Nothing is invented to fill a gap: a missing winner means no confirmed record.',
      sports: 'Sports results, rosters and statistics here are as extensive as we could make them, but they are not an exhaustive list. Official data is incomplete, sources disagree, live seasons keep changing, and figures we could not verify are marked as unconfirmed instead of being estimated.'
    };
    const foot = document.querySelector('.lll-site-footer');
    if (foot && !foot.querySelector('.lll-disc-line')) {
      const p = document.createElement('p'); p.className = 'lll-disc-line';
      p.textContent = 'Awards and sports records are as extensive as possible, not exhaustive. Figures we could not confirm say so, in place of a number.';
      foot.appendChild(p);
      const m = document.createElement('p'); m.className = 'lll-disc-line lll-disc-model';
      m.textContent = 'Every 3D model, diorama, sprite and animation on this site is an illustration: simplified, not to scale, and not a 1:1 copy of the real thing or how it moves.';
      foot.appendChild(m);
    }
    if (!kind) return;
    const main = document.querySelector('main'); if (!main || main.querySelector('.lll-disc')) return;
    const box = document.createElement('aside'); box.className = 'lll-disc'; box.setAttribute('role', 'note');
    box.innerHTML = `<strong>${kind === 'awards' ? 'Awards' : 'Sports'}: not an exhaustive list.</strong> <span>${text[kind]}</span>`;
    const anchor = main.querySelector('.lll-wing-label,.lll-room-chip,h1');
    const host = anchor && anchor.closest('main > *') ;
    if (host && host.parentElement === main) host.after(box); else main.prepend(box);
  } catch (e) {}
})();
