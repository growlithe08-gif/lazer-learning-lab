# User briefs, 27 December 2026 (second set): Lasers go-ahead, Wing 06 Rooms 28 and 29, Referee & Officials, Medicines

Saved word for word. The user's prompt-audit instructions from the same message are already carried out and left out here.

The Lasers brief itself is in `2026-12-25-every-room-briefs.md`. No earlier draft for Wing 06 Rooms 28 and 29 was ever filed, so nothing was replaced.

---

Yes, go ahead with Lasers of Every Kind and its sequential companion room (Masers, Optical Cavities and Atomic Clocks) in unbroken ascending order inside Wing 02, with zero "bonus" or "+1" labels.

Also file these two corrected Wing 06 briefs in qa/briefs/ (replacing the earlier metrology/horology draft for those two slots) and queue them after Lasers:
- Wing 06 Room 28 — CAF Champions League: tournament history (1964 African Cup of Champions Clubs to modern CAF Champions League format), qualifying rounds, group stage, two-legged knockouts, away-goals rules by era, record clubs and players (enforcing site naming rules with Wikidata mul and en labels), venue/stadium notes, and neutral discussion of format changes.
- Wing 06 Room 29 — UEFA European Championship: tournament history (1960 European Nations' Cup to 24-team modern finals), qualifying paths, group tiebreakers, knockout extra time and penalties, golden/silver goal eras, record nations and players (enforcing site naming rules with Wikidata mul and en labels), and neutral discussion of host expansion.

Before changing the Riemann hypothesis wording again, double-check the exact primary source behind the 20 November 2026 note; if it is not confirmed by a primary institutional/formal-proof archive (e.g., Lean/Isabelle repository or journal notice), describe it cautiously as an announced claim under review rather than a settled proof.

Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30), keep the toy-style model notice on plaques and footers, run the standard rebuild, slot check, reachability, and 1280px/375px checks, update handoff.md, and stop to report.

---

Read the handoff notes, CLAUDE.md, PRODUCT.md, DESIGN.md, and the exact briefs in qa/briefs/ in full before editing. Add The Referee & Officials Room and its ordinary sequential companion room (Sightlines, Reaction Latency & Advantage-Window Timing) inside the existing sports wing, numbered strictly in one unbroken ascending run (Room NN, Room NN+1) with zero "bonus" or "+1" labels anywhere on the site and zero new wings. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched, and stop after this run to report.

1. The Referee & Officials Room (Live Sport Toggle)
- Research (batched IFAB, FIBA, FIVB, World Rugby, ITF, ICC, BWF, World Aquatics, World Athletics, FIH, IJF, and World Boxing/combat rulebooks plus Wikidata SPARQL reading both mul and en labels; use Firecrawl Wikipedia tool on 429 and wait 62-65 s without changing the user agent):
  - Build a single interactive room with a live sport toggle switching across every sport present on the site (football, basketball, volleyball, rugby union, tennis, cricket, badminton, swimming, track and field, field hockey, judo, boxing/MMA/wrestling, and motorsport race control).
  - For each selected sport, cover:
    - Officiating crew structure (centre referee, assistant referees/linespeople, fourth/table officials, timekeepers, judges, TMO/VAR/Hawk-Eye/photo-finish review officials).
    - Equipment carried or stationed (whistle tone types, discipline cards/paddles, flags, coin, stopwatch/shot-clock controls, scorebooks, headsets, gauges/calipers, start pistols/strobes).
    - Official hand signals and gesture meanings (rendered cleanly with captions and exact rulebook wording, covering start/stop, scoring, restarts, advantage, fouls/infractions, substitutions, timeouts, and cautions/ejections).
    - Key pre-match and live duties officials monitor (pitch/court/ring safety checks, kit clashes and mandatory protective gear, boundary lines, clock stops, concussion/blood protocols, restart distance, and captain communication).
  - Enforce site naming rules on any historical referee/official profile cards: publicly known name as headline; hide legal names that only add middle names while indexing them in room-dossiers.js; show "Birth / legal name: ..." only when substantially different; omit birth names of transgender and non-binary people on purpose; index public name, searchable legal name, aliases, original scripts, and romanized variants.
  - Keep plain-language copy on plaques and footers noting that 3D models and animations are toy-style interpretations and not 1:1 with real life, and omit blank fields cleanly.
- 3D scene (room3d-*.js + station-*.js via X.Roam.create), craft & tools:
  - Build a warm oiled-oak, honed-slate, and brushed-brass officiating gallery arranged around a central equipment tray, signal-demonstration plinth, officiating-crew positioning floor plan, and video-review desk using scene3d(k), solids3, bounds3, mood, camPitch, camDist, camBox, start, and k.occluders on overhead roofs.
  - Anchor horizontal cyl() rods with y - length / 2, keep shader uniform lists outside mesh.material.userData, set userData.outlineParameters = { visible: false } on any custom ShaderMaterial, and draw both sides with ink lines off on open models.
  - Give light paper cards and pressed buttons explicit classes with !important paper ink (>= 4.5:1 contrast), wrap text inside grid cells in <span> so glossary links never break lines, and wire the Sport Toggle + Signal Search & Category Filter (Scoring, Restart, Foul/Infraction, Discipline, Review/Clock).

2. Companion Sequential Room — Sightlines, Reaction Latency & Advantage-Window Timing
- Cover parallax error when judging offside or boundary lines from an angle (diagonal positioning system), human visual-to-whistle reaction delay, and how officials weigh immediate advantage against calling a stop.
- Build a matching oiled-oak, slate, and brass bench hall with an interactive Viewer-Angle Parallax & Advantage-Window Explorer and dossier cards through room-dossiers.js.

3. Assets, Controls & Verification Gate
- Render room cards and cast art (qa/blender/t21/cast.py <page>, qa/blender/t16/render_all.py rooms <page>, then scripts/t33p3/pack_cast_fixed.py) using only supported guide badges (backpack, compass, goggles, scarf, star).
- Serve locally on 127.0.0.1:8798, run python3 scripts/rebuild_all.py, run qa/check-no-public-slots-dom.js 8798 <pages>, verify reachability alone with node qa/tools/reach.js "<page>?gl=force&gfx=low&season=off#<canvasId>", accept both rooms at 375px with qa/tools/room_accept.js, inspect top/bottom/card screenshots and .ss-fig .hg-plate frames at 1280px and 375px, and update the handoff file before finishing.

---

Read the handoff notes, CLAUDE.md, PRODUCT.md, DESIGN.md, and the exact briefs in qa/briefs/ in full before editing. Add Medicines, Drugs & Treatment Modalities and its ordinary sequential companion room (Pharmacokinetics, Receptor Binding & Therapeutic Window Curves) inside the existing biology/health science wing, numbered strictly in one unbroken ascending run (Room NN, Room NN+1) with zero "bonus" or "+1" labels anywhere on the site and zero new wings. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched, and stop after this run to report.

1. Medicines, Drugs & Treatment Modalities
- Display a clear, plain-language notice at the top of the page, on every plaque, and in the footer stating that this room is strictly educational reference material and must not be treated as medical advice, diagnosis, or personal dosing guidance, alongside the standard notice that 3D models and animations are toy-style interpretations and not 1:1 with real life. Never include personal dosing schedules, self-prescription advice, or instructions for obtaining or misusing controlled substances.
- Research (batched WHO Model List of Essential Medicines / ATC Classification / PubChem / DrugBank public summaries / Health Sciences Authority [HSA] Singapore public classifications / Wikidata SPARQL reading both mul and en labels; use Firecrawl Wikipedia tool on 429 and wait 62-65 s without changing the user agent):
  - Organize systematically across both treatment modalities (small-molecule drugs, biologics and monoclonal antibodies, vaccines and toxoids, nucleic-acid therapies including mRNA and gene therapy, cell therapies, surgery, radiation therapy, physical/occupational rehabilitation, and psychotherapy) and major ATC therapeutic classes (analgesics and antipyretics, anti-inflammatories, antimicrobials—antibiotics, antivirals, antifungals, antiparasitics—cardiovascular and antihypertensive agents, endocrine and metabolic medicines including insulin, respiratory bronchodilators and inhaled corticosteroids, gastrointestinal agents, neurological and psychiatric medicines, oncology chemotherapeutics and targeted inhibitors, immunosuppressants, anaesthetics, antidotes, and fluids/electrolytes).
  - For every medicine entry, list:
    - Scientific / International Nonproprietary Name (INN) alongside everyday lay term(s) where used (for example, paracetamol / acetaminophen, acetylsalicylic acid / aspirin, salbutamol / albuterol, adrenaline / epinephrine), plus ATC code and original script/romanization where relevant.
    - Active ingredient(s) and general formulation composition (distinguishing active pharmaceutical ingredient from inactive excipients such as binders, buffers, or lipid carriers without giving synthesis or compounding recipes).
    - Plain-language mechanism of action (target enzyme, receptor, ion channel, pathogen structure, or immune pathway), common dosage form/route (oral tablet/capsule, inhaled, topical, intravenous, intramuscular, subcutaneous), major class-level cautions/interactions (educational overview only), and dated discovery milestones.
  - Enforce site naming rules on discoverer/pharmacologist cards: publicly known name as headline; hide legal names that only add middle names while indexing them in room-dossiers.js; show "Birth / legal name: ..." only when substantially different; omit birth names of transgender and non-binary people on purpose; index public name, searchable legal name, aliases, original scripts, and romanized variants. Omit blank fields cleanly.
- 3D scene (room3d-*.js + station-*.js via X.Roam.create), craft & tools:
  - Build a warm oiled-walnut, honed-limestone, and brushed-brass apothecary-and-pharmacology gallery arranged into five bays (small-molecule apothecary cabinet, biologic/antibody bench, vaccine and mRNA lipid-nanoparticle plinth, treatment-modality wall comparing surgery/radiotherapy/rehab/psychotherapy, and route-of-administration tray) using scene3d(k), solids3, bounds3, mood, camPitch, camDist, camBox, start, and k.occluders on overhead roofs.
  - Anchor horizontal cyl() rods with y - length / 2, keep shader uniform lists outside mesh.material.userData, set userData.outlineParameters = { visible: false } on any custom ShaderMaterial, and draw both sides with ink lines off on open models.
  - Give light paper cards and pressed buttons explicit classes with !important paper ink (>= 4.5:1 contrast), wrap text inside grid cells in <span> so glossary links never break lines, and wire an ATC-Class, Modality & INN/Lay-Term Search Filter.

2. Companion Sequential Room — Pharmacokinetics, Receptor Binding & Therapeutic Window Curves
- Cover absorption, distribution, metabolism, and excretion (ADME), first-pass hepatic metabolism (explaining why some medicines are injected or inhaled instead of swallowed), agonist vs. antagonist vs. partial-agonist receptor curves, and conceptual therapeutic index (abstract illustration only, with zero real-patient dosing calculators).
- Build a matching oiled-walnut, limestone, and brass bench hall with an interactive Conceptual Agonist/Antagonist Curve & First-Pass Route Explorer and dossier cards through room-dossiers.js.

3. Assets, Controls & Verification Gate
- Render room cards and cast art (qa/blender/t21/cast.py <page>, qa/blender/t16/render_all.py rooms <page>, then scripts/t33p3/pack_cast_fixed.py) using only supported guide badges (backpack, compass, goggles, scarf, star).
- Serve locally on 127.0.0.1:8798, run python3 scripts/rebuild_all.py, run qa/check-no-public-slots-dom.js 8798 <pages>, verify reachability alone with node qa/tools/reach.js "<page>?gl=force&gfx=low&season=off#<canvasId>", accept both rooms at 375px with qa/tools/room_accept.js, inspect top/bottom/card screenshots and .ss-fig .hg-plate frames at 1280px and 375px, and update the handoff file before finishing.
