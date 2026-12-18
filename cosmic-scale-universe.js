(() => {
  'use strict';
  /* Landmarks in metres, ascending. Values are rounded teaching figures (diameter/length/height unless noted). */
  const OBJ = [
    ['Planck length', 1.616e-35, 'A scale built from G, ħ and c. A theoretical limit of current physics, not a measured object.'],
    ['Proton', 1.7e-15, 'A proton is about 1.7 femtometres across (radius ≈ 0.84 fm).'],
    ['Gold nucleus', 1.4e-14, 'Heavy nuclei are around ten femtometres across.'],
    ['Hydrogen atom', 1.06e-10, 'About one ångström across; the Bohr radius is 5.3×10⁻¹¹ m.'],
    ['Water molecule', 2.8e-10, 'Roughly 0.3 nanometres.'],
    ['DNA double helix (width)', 2e-9, 'About 2 nanometres wide, but metres long when uncoiled in a cell.'],
    ['Typical protein', 5e-9, 'Many proteins are a few to tens of nanometres.'],
    ['Coronavirus particle', 1e-7, 'SARS-CoV-2 particles are roughly 100 nm across.'],
    ['Bacterium (E. coli)', 2e-6, 'About 2 micrometres long.'],
    ['Red blood cell', 7.5e-6, 'About 7–8 micrometres across.'],
    ['Human hair (width)', 7e-5, 'Typically 50–100 micrometres.'],
    ['Grain of sand', 5e-4, 'Around half a millimetre; sand grains range from 0.06 to 2 mm.'],
    ['Ant', 5e-3, 'A few millimetres to a centimetre, depending on species.'],
    ['Golf ball', 4.27e-2, 'The standard minimum diameter is 42.67 mm.'],
    ['Human hand', 0.19, 'An adult hand is roughly 17–20 cm long.'],
    ['Human (reference)', 1.7, 'About 1.7 m: the reference for person-sized.'],
    ['Car', 4.5, 'A typical family car is 4–5 m long.'],
    ['Blue whale', 25, 'Adults commonly reach 25–30 m, the largest animals known.'],
    ['Football pitch', 105, 'The usual length of a full-size pitch is about 105 m.'],
    ['Eiffel Tower', 330, 'About 330 m with antennas.'],
    ['Burj Khalifa', 828, 'The tallest building in the world at 828 m.'],
    ['Mount Everest (height)', 8849, 'Height above sea level, 8,849 m.'],
    ['Moon', 3.474e6, 'The Moon is about 3,474 km across.'],
    ['Earth', 1.2742e7, 'Earth’s mean diameter is about 12,742 km.'],
    ['Earth–Moon distance', 3.844e8, 'About 384,400 km on average.'],
    ['Sun', 1.39e9, 'The Sun is about 1.39 million km across.'],
    ['Earth–Sun distance (1 AU)', 1.496e11, 'One astronomical unit, about 150 million km.'],
    ['Neptune’s orbit (radius)', 4.5e12, 'About 30 AU from the Sun.'],
    ['One light-year', 9.461e15, 'The distance light travels in a year.'],
    ['Proxima Centauri', 4.0e16, 'The nearest known star beyond the Sun is about 4.2 light-years away.'],
    ['Milky Way (diameter)', 9.5e20, 'Roughly 100,000 light-years across.'],
    ['Andromeda Galaxy (distance)', 2.4e22, 'About 2.5 million light-years from us.'],
    ['Laniakea Supercluster', 4.9e24, 'About 520 million light-years across.'],
    ['Observable universe (diameter)', 8.8e26, 'About 93 billion light-years across. The universe may be much larger than the part we can see.']
  ].map(a => ({ name: a[0], m: a[1], blurb: a[2], L: Math.log10(a[1]) }));
  const LMIN = OBJ[0].L, LH = Math.log10(1.7), LMAX = OBJ[OBJ.length - 1].L;
  /* Piecewise log axis so the human sits exactly in the middle: left half Planck→human, right half human→universe. */
  const toT = L => L <= LH ? 0.5 * (L - LMIN) / (LH - LMIN) : 0.5 + 0.5 * (L - LH) / (LMAX - LH);
  const toL = t => t <= 0.5 ? LMIN + (t / 0.5) * (LH - LMIN) : LH + ((t - 0.5) / 0.5) * (LMAX - LH);
  const sup = n => String(n).replace(/-/, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const sci = m => { const e = Math.floor(Math.log10(m)), c = m / Math.pow(10, e); return (Math.abs(e) <= 3 ? +m.toPrecision(3) + ' m' : (c.toPrecision(2) + ' × 10' + sup(e) + ' m')); };
  const times = r => { const e = Math.log10(r); if (e < 3) return r.toPrecision(2); if (e < 6) return (r / 1e3).toPrecision(2) + ' thousand'; if (e < 9) return (r / 1e6).toPrecision(2) + ' million'; return '10' + sup(Math.round(e)); };
  const $ = id => document.getElementById(id);
  const slider = $('csu-slider'); if (!slider) return;
  const chips = $('csu-chips'), dots = $('csu-dots'), marker = $('csu-marker');
  slider.min = 0; slider.max = 1000; slider.step = 1; slider.value = 500;
  OBJ.forEach((o, i) => {
    const d = document.createElement('span'); d.className = 'csu-dot' + (o.name.startsWith('Human (') ? ' me' : ''); d.style.left = (toT(o.L) * 100) + '%'; d.title = o.name; dots.appendChild(d);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'csu-chip'; b.textContent = o.name; b.dataset.i = i;
    b.onclick = () => { slider.value = Math.round(toT(o.L) * 1000); update(); slider.focus(); };
    chips.appendChild(b);
  });
  function update() {
    const t = slider.value / 1000, L = toL(t), m = Math.pow(10, L);
    let near = 0; OBJ.forEach((o, i) => { if (Math.abs(o.L - L) < Math.abs(OBJ[near].L - L)) near = i; });
    const o = OBJ[near], diff = Math.abs(o.L - L);
    const exact = diff < 0.12;
    $('csu-name').textContent = exact ? o.name : 'Between landmarks';
    $('csu-size').textContent = sci(exact ? o.m : m);
    $('csu-log').textContent = 'Order of magnitude: 10' + sup(Math.round(L)) + ' m';
    let vs;
    if (Math.abs(L - LH) < 0.12) vs = 'This is the human reference.';
    else { const r = Math.pow(10, Math.abs((exact ? o.L : L) - LH)); vs = L < LH ? 'A human is about ' + times(r) + ' times larger.' : 'About ' + times(r) + ' times larger than a human.'; }
    const lower = OBJ.filter(x => x.L <= L).pop(), upper = OBJ.find(x => x.L > L);
    $('csu-vs').textContent = (exact ? o.blurb : 'Nearest landmarks: ' + (lower ? lower.name : '—') + ' below, ' + (upper ? upper.name : '—') + ' above.') + ' ' + vs;
    marker.style.left = (t * 100) + '%';
    slider.setAttribute('aria-valuetext', (exact ? o.name : 'Between landmarks') + ', ' + sci(exact ? o.m : m));
    document.querySelectorAll('.csu-chip').forEach((c, i) => c.classList.toggle('on', exact && i === near));
    // Zoom picture: the human stays fixed; the selection is drawn on a log-ratio scale
    const dl = (exact ? o.L : L) - LH, px = 60 * Math.pow(1.35, Math.abs(dl) / 1.0);
    const sz = Math.max(6, Math.min(300, dl === 0 ? 60 : (dl > 0 ? 60 + dl * 8 : Math.max(6, 60 + dl * 1.6))));
    const orb = $('csu-orb'); orb.style.width = orb.style.height = sz + 'px';
    orb.classList.toggle('big', dl > 0); const bu = window.LLL_SCALE_ART && window.LLL_SCALE_ART.url ? window.LLL_SCALE_ART.url(o.name) : ''; orb.style.backgroundImage = bu ? 'url(' + bu + ')' : ''; orb.classList.toggle('bl', !!bu); $('csu-orb-label').textContent = exact ? o.name : 'selection';
    const cmp = $('csu-compare'); if (cmp && window.LLL_SCALE_ART) cmp.innerHTML = '<p class="sa-lead">' + (exact ? 'Compared with you' : 'Nearest landmark, compared with you') + '</p>' + window.LLL_SCALE_ART.compare(o.name, o.m);
  }
  slider.addEventListener('input', update);
  update();
})();
