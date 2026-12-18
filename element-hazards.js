/* T25 · Real-world exposure and physiological hazard effects (periodic-table.html).
   Plain-language summaries of what exposure does to the body, plus lab safety and first-aid steps.
   Educational only: no amounts, concentrations, doses or methods. Never a substitute for a
   Safety Data Sheet, a teacher or emergency services.
   Sources (named on the page): CDC/ATSDR Medical Management Guidelines and ToxFAQs; NIOSH Pocket Guide
   to Chemical Hazards; Wikipedia articles "Chlorine", "Fluorine", "Hydrofluoric acid", "Hydrogen sulfide",
   "Carbon monoxide poisoning", "Ammonia", "Sulfur dioxide", "Nitrogen dioxide", "Chemical burn",
   "Pyrophoricity", "Acute radiation syndrome", "Toxic heavy metal". */
(function () {
  'use strict';
  var GAS = {
    Cl2: { n: 'Chlorine', f: 'Cl\u2082', look: 'Yellow-green gas with a sharp bleach-like smell. Heavier than air, so it collects in low places.',
      how: 'Reacts with the moisture in the eyes, nose, throat and lungs to form hydrochloric and hypochlorous acids, which damage the lining of the airways.',
      body: ['Burning eyes, nose and throat; watering eyes', 'Coughing, chest tightness, wheezing and shortness of breath', 'In serious exposures, fluid builds up in the lungs (pulmonary oedema), sometimes hours later'],
      note: 'Used as a weapon in the First World War. Mixing bleach with acids (such as some toilet cleaners) can release it at home.' },
    F2: { n: 'Fluorine', f: 'F\u2082', look: 'Pale yellow gas, the most reactive of all the elements.',
      how: 'Attacks almost everything it touches. On moist tissue it forms hydrofluoric acid; fluoride then soaks deep into the body and binds the calcium and magnesium that the heart and nerves need.',
      body: ['Severe burns to the eyes, skin and airways', 'Coughing, choking and fluid in the lungs', 'Low blood calcium that can upset the heart\u2019s rhythm, even from a skin burn'],
      note: 'Hydrofluoric acid burns may not hurt at first, so people underestimate them. Doctors treat them with calcium gluconate as well as washing.' },
    H2S: { n: 'Hydrogen sulfide', f: 'H\u2082S', look: 'Colourless gas that smells of rotten eggs. Heavier than air; found in sewers, manure pits, oil and gas wells and volcanic areas.',
      how: 'Blocks cytochrome c oxidase, the enzyme cells use to burn oxygen, in the same way cyanide does. Cells, especially in the brain and heart, can no longer use the oxygen they receive.',
      body: ['Eye and throat irritation, headache, nausea and dizziness', 'At higher levels the sense of smell switches off (olfactory paralysis), so the danger seems to disappear', 'Sudden collapse (\u201cknockdown\u201d), stopped breathing and death in severe cases'],
      note: 'Never trust your nose with this gas. Would-be rescuers who go in without breathing apparatus often become victims too.' },
    CO: { n: 'Carbon monoxide', f: 'CO', look: 'Colourless, odourless and tasteless gas made when fuel burns without enough oxygen (boilers, stoves, car engines, generators, barbecues indoors).',
      how: 'Binds to haemoglobin about 200\u2013250 times more strongly than oxygen, forming carboxyhaemoglobin, so the blood carries less oxygen to the body.',
      body: ['Headache, dizziness, nausea, tiredness; often mistaken for flu', 'Confusion, breathlessness, chest pain and fainting', 'Loss of consciousness and death; survivors can have lasting memory and nerve problems'],
      note: 'You cannot see or smell it. A carbon monoxide alarm at home is the only reliable warning. If several people or pets feel ill together indoors, get everyone into fresh air.' },
    NH3: { n: 'Ammonia', f: 'NH\u2083', look: 'Colourless gas with a sharp, choking smell. Lighter than air. Used in fertiliser, refrigeration and some cleaners.',
      how: 'Dissolves very easily in the moisture of the eyes and airways to form an alkaline solution, which causes alkali burns.',
      body: ['Immediate burning of the eyes, nose and throat; coughing', 'Swelling of the throat and airways that can block breathing', 'Eye injuries that can lead to lasting damage'],
      note: 'Never mix bleach with ammonia cleaners: together they release toxic chloramine gases.' },
    SO2: { n: 'Sulfur dioxide', f: 'SO\u2082', look: 'Colourless gas with a sharp smell like a struck match. Released by volcanoes and by burning coal and oil.',
      how: 'Forms sulfurous acid on moist surfaces and makes the airways tighten (bronchoconstriction).',
      body: ['Coughing, sore throat and watering eyes', 'Wheezing and breathlessness; people with asthma react much more strongly', 'In severe exposures, airway and lung damage'],
      note: 'One of the main causes of acid rain and of winter smogs in the past.' },
    NO2: { n: 'Nitrogen dioxide', f: 'NO\u2082', look: 'Reddish-brown gas with a sharp smell. Comes from traffic exhaust, gas stoves and fresh silage.',
      how: 'It dissolves less readily than ammonia, so it gets deep into the lungs before it forms nitric and nitrous acids there.',
      body: ['Mild cough or eye irritation at first, which can seem harmless', 'Hours later, fluid can fill the lungs (delayed pulmonary oedema)', 'Long-term exposure to polluted air worsens asthma'],
      note: 'Farm workers who entered fresh silos got \u201csilo-filler\u2019s disease\u201d from it. Feeling fine straight after exposure does not mean you are safe.' }
  };
  var CLS = {
    burn: { ic: '\ud83d\udd25', n: 'Severe heat burns', how: 'Hot metal, molten salts, flames and fast reactions (such as thermite, or magnesium burning) destroy the layers of the skin. Deep burns destroy nerve endings, so they can hurt less than shallow ones.',
      body: ['Redness, blisters, then white or charred skin in deep burns', 'Fluid loss and shock when large areas are burned', 'Infection and scarring'],
      aid: 'Cool the burn under cool running water for 20 minutes, remove rings and watches, cover loosely with cling film, and get medical help. No ice, butter or creams.' },
    corr: { ic: '\ud83e\uddea', n: 'Corrosive chemicals', how: 'Strong acids (such as sulfuric and hydrochloric acid) coagulate tissue. Strong alkalis (such as sodium hydroxide) dissolve fats and proteins and keep soaking deeper, so they can be worse, especially in the eyes.',
      body: ['Burns that can keep getting worse while the chemical stays on the skin', 'Eye splashes can cause blindness', 'Swallowed corrosives burn the mouth, throat and stomach'],
      aid: 'Flush with lots of running water for at least 15\u201320 minutes, take off contaminated clothing, use the eyewash station for eyes, and get medical help. Do not try to neutralise it on the skin.' },
    pyro: { ic: '\u26a1', n: 'Pyrophoric and water-reactive', how: 'Pyrophoric substances (such as white phosphorus and some very fine metal powders) catch fire by themselves in air. Alkali metals (lithium, sodium, potassium, rubidium, caesium) react with water to give hydrogen and heat, which can ignite or explode.',
      body: ['Burns from the fire and from hot molten metal', 'Corrosive hydroxide forms on wet skin', 'White phosphorus keeps burning inside a wound'],
      aid: 'Never use water on a metal fire; labs keep dry sand and Class D extinguishers. These substances are stored under oil or inert gas and handled only by trained staff.' },
    rad: { ic: '\u2622\ufe0f', n: 'Radioactive', how: 'Ionising radiation knocks electrons off atoms and damages DNA. Alpha particles are stopped by paper or skin but are very harmful if the source is breathed in or swallowed; beta particles need a sheet of plastic or aluminium; gamma rays need thick lead or concrete.',
      body: ['Very high doses cause acute radiation syndrome: nausea, hair loss, damage to bone marrow and the gut', 'Lower doses over time raise the risk of cancer', 'Radioactive dust inside the body keeps irradiating it'],
      aid: 'Radiation workers use time, distance and shielding, wear dosimeters and keep doses as low as reasonably achievable. Never touch an unknown source; report it.' },
    metal: { ic: '\u2620\ufe0f', n: 'Toxic heavy metal', how: 'Metals such as mercury, lead, cadmium, thallium and arsenic (a metalloid) are not used by the body and build up in it, interfering with enzymes, nerves and kidneys. Beryllium dust scars the lungs.',
      body: ['Mercury vapour: tremor, mood changes and memory problems', 'Lead: harm to children\u2019s brain development, anaemia, kidney damage', 'Cadmium: kidney and bone damage; arsenic and thallium: severe poisoning'],
      aid: 'Do not touch spills of mercury or handle these compounds at school; report them. Wash hands after handling any metal samples.' }
  };
  var EL = { F: ['gas:F2', 'corr'], Cl: ['gas:Cl2'], Br: ['corr'], S: ['gas:H2S', 'gas:SO2'], N: ['gas:NH3', 'gas:NO2'], C: ['gas:CO'], O: ['gas:CO'], P: ['pyro'],
    Li: ['pyro', 'corr'], Na: ['pyro', 'corr'], K: ['pyro', 'corr'], Rb: ['pyro', 'corr'], Cs: ['pyro', 'corr'], Fr: ['pyro', 'rad'], Mg: ['burn'], Al: ['burn'],
    Hg: ['metal'], Pb: ['metal'], Cd: ['metal'], Tl: ['metal'], As: ['metal'], Be: ['metal'] };
  var SAFETY = ['Wear safety goggles, gloves and a lab coat; tie long hair back.', 'Work with gases and fumes only in a fume cupboard, with an adult or teacher in charge.', 'Never smell a chemical directly. Waft it towards you only if your teacher says so.', 'Never mix household cleaners, especially bleach with ammonia or with acids.', 'Read the label and the Safety Data Sheet (SDS) before using any chemical.', 'If someone collapses in a pit, tank or sewer, do not go in after them. Call the emergency services.', 'After exposure: move to fresh air, rinse skin or eyes with running water for at least 15 minutes and call the emergency services or a poison centre.'];
  var SRC = 'Sources: CDC/ATSDR Medical Management Guidelines and ToxFAQs; NIOSH Pocket Guide to Chemical Hazards; Wikipedia articles on each substance, \u201cChemical burn\u201d, \u201cPyrophoricity\u201d, \u201cAcute radiation syndrome\u201d and \u201cToxic heavy metal\u201d. General information only, with no amounts or doses. In an emergency, call your local emergency number.';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function li(a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function gasHTML(k, open) {
    var g = GAS[k];
    return '<details class="hz-item hz-gas"' + (open ? ' open' : '') + '><summary><span class="hz-f">' + g.f + '</span> ' + esc(g.n) + ' <small>if inhaled</small></summary>' +
      '<p class="hz-look">' + esc(g.look) + '</p><p><b>What it does:</b> ' + esc(g.how) + '</p><p><b>Effects on the body</b></p>' + li(g.body) + '<p class="hz-note">' + esc(g.note) + '</p></details>';
  }
  function clsHTML(k, open) {
    var c = CLS[k];
    return '<details class="hz-item hz-cls"' + (open ? ' open' : '') + '><summary><span class="hz-ic" aria-hidden="true">' + c.ic + '</span> ' + esc(c.n) + '</summary>' +
      '<p><b>What it does:</b> ' + esc(c.how) + '</p><p><b>Effects on the body</b></p>' + li(c.body) + '<p class="hz-aid"><b>Safety and first aid:</b> ' + esc(c.aid) + '</p></details>';
  }
  function itemHTML(t) { return t.indexOf('gas:') === 0 ? gasHTML(t.slice(4)) : clsHTML(t); }
  function radio(z) { return z === 43 || z === 61 || z >= 83; }

  function css() {
    if (document.getElementById('hz-css')) return;
    var s = document.createElement('style'); s.id = 'hz-css';
    s.textContent = '.hz-sec{margin:28px auto 8px}.hz-sec h2{margin:0 0 6px}.hz-lede{max-width:70ch;color:var(--muted,#b9c2d4)}' +
      '.hz-warn{display:flex;gap:12px;align-items:flex-start;border:1px solid rgba(216,180,106,.55);background:linear-gradient(180deg,rgba(216,180,106,.12),rgba(216,180,106,.04));border-radius:14px;padding:12px 16px;margin:14px 0;color:#f3e6c4}' +
      '.hz-warn b{color:#ffd98a}.hz-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;margin-top:12px;align-items:start}' +
      '.hz-item{color:#e6ecf7;border:1px solid rgba(255,255,255,.12);border-radius:14px;background:#0f1a30;padding:0 14px;box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 6px 0 rgba(0,0,0,.28)}' +
      '.hz-item b,.hz-item summary{color:#fff}.hz-item summary{cursor:pointer;padding:12px 0;font-weight:700;list-style-position:inside;min-height:24px}.hz-item summary small{font-weight:400;opacity:.75}' +
      '.hz-item[open]{padding-bottom:12px}.hz-item p,.hz-item li{font-size:.95rem;line-height:1.55}.hz-item ul{margin:4px 0 8px 1.1em;padding:0}' +
      '.hz-f{display:inline-block;min-width:3.2em;text-align:center;border-radius:8px;padding:1px 6px;background:rgba(216,180,106,.18);color:#ffd98a;font-family:ui-monospace,monospace}' +
      '.hz-look{color:#c9d3e4}.hz-note,.hz-aid{border-left:3px solid #d8b46a;padding-left:10px}.hz-safety{margin-top:16px;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:12px 16px;background:rgba(10,18,36,.6)}' +
      '.hz-safety ol{margin:6px 0 0 1.2em;padding:0}.hz-safety li{margin:3px 0}.hz-src{font-size:.82rem;opacity:.72;margin-top:10px}' +
      '.hz-card{margin-top:16px;border-top:1px solid rgba(255,255,255,.12);padding-top:12px}.hz-card h4{margin:0 0 6px}.hz-card .hz-item{margin:8px 0}' +
      '@media (max-width:520px){.hz-grid{grid-template-columns:1fr}}';
    document.head.appendChild(s);
  }

  function section() {
    var anchor = document.querySelector('.hazard'); if (!anchor || document.getElementById('hz-guide')) return;
    var sec = document.createElement('section'); sec.className = 'section hz-sec'; sec.id = 'hz-guide'; sec.setAttribute('aria-labelledby', 'hz-h');
    sec.innerHTML = '<div class="wrap"><span class="eyebrow">Safety desk</span><h2 id="hz-h">Real-world exposure and hazard effects</h2>' +
      '<p class="hz-lede">What actually happens to the body when someone breathes in a toxic gas or meets a corrosive, burning, self-igniting or radioactive substance, and how labs keep people safe. Open any card to read more.</p>' +
      '<div class="hz-warn" role="note"><span aria-hidden="true">\u26a0\ufe0f</span><p><b>Never try any of this.</b> These summaries explain effects only; they give no amounts or methods. Chemicals belong in a supervised lab with proper safety equipment. In an emergency, call your local emergency number or poison centre.</p></div>' +
      '<h3>Toxic gases if inhaled</h3><div class="hz-grid">' + Object.keys(GAS).map(function (k, i) { return gasHTML(k, i === 0); }).join('') + '</div>' +
      '<h3 style="margin-top:22px">Other hazard types</h3><div class="hz-grid">' + Object.keys(CLS).map(function (k) { return clsHTML(k); }).join('') + '</div>' +
      '<div class="hz-safety"><h3 style="margin:0">Lab safety rules</h3><ol>' + SAFETY.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>' +
      '<p class="hz-src">' + esc(SRC) + '</p></div>';
    anchor.parentNode.insertBefore(sec, anchor.nextSibling);
  }

  function cardHook() {
    var body = document.querySelector('.pt-card-body'); if (!body) return false;
    function add() {
      if (body.querySelector('.hz-card')) return;
      var h = location.hash.replace('#', ''), sym = h && /^[A-Z][a-z]?$/.test(h) ? h : null;
      if (!sym) { var t = body.querySelector('[class*="symbol"]'); sym = t ? t.textContent.trim() : null; }
      if (!sym) return;
      var list = (EL[sym] || []).slice(), z = (typeof ELEMENTS !== 'undefined' ? ELEMENTS : []).filter(function (e) { return e.symbol === sym; })[0];
      if (z && radio(z.z) && list.indexOf('rad') < 0) list.push('rad');
      if (!list.length) return;
      var d = document.createElement('div'); d.className = 'hz-card';
      d.innerHTML = '<h4>Exposure and hazard effects</h4>' + list.map(itemHTML).join('') + '<p class="hz-src">Effects only, no amounts. See the <a href="#hz-guide">safety desk</a> below the table for lab rules and sources.</p>';
      body.appendChild(d);
    }
    new MutationObserver(function () { setTimeout(add, 0); }).observe(body, { childList: true });
    if (body.children.length) add();
    return true;
  }

  /* used by the Element Mixing Bench (station-bench.js) */
  window.LLLHazards = {
    forFormulas: function (fs) { var seen = {}, out = ''; fs.forEach(function (f) { if (GAS[f] && !seen[f]) { seen[f] = 1; out += gasHTML(f); } }); return out; },
    gas: GAS, cls: CLS
  };

  function init() { css(); section(); if (!cardHook()) { var n = 0, iv = setInterval(function () { if (cardHook() || ++n > 40) clearInterval(iv); }, 250); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
