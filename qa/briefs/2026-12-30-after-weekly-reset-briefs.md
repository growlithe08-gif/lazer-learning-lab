# Briefs received 30 December 2026, to start only after the weekly reset

The user's wording, unchanged.

---

The prompts you see below are to add on once the weekly reset kicks in, js keep in mind, dont have to do it now
Resume work from the 30 December 2026 pause (lazer-learning-lab-T99.zip). Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, in-memoriam.html, in-memoriam-data.js, room3d-garden.js, and qa/briefs/2026-12-25-wings06-19-table-landing-briefs.md (from line 209) in full before editing.

Plugins & roles to use:
- Ruflo Ai Team (team-coordinator as sole writer for data.js, scripts/t54/brief_ledger.py, shared manifests, and handoff.md; researcher read-only; builder on isolated files; verifier sequentially on this 4-core host; if the remote ruflo-ai-team connector still returns 403 from the proxy as noted in T78, run the exact same four roles as local helpers).
- Impeccable (critique), Emil Kowalski design-engineering skill (motion), unslop (plain-language text), and Playwright (proof at 1280px and 375px). DESIGN.md and the briefs win over plugin taste.

Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), add zero "bonus" or "+1" labels, keep all 21 wings in unbroken ascending order, and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. Finish the Pending Full-Site Sweep Within This Same Reply
- Run pw_all.js in three sequential parts at 1280px and 375px so T98 (seven added sports in Simulation Arena) and T99 (People Registry and Lost Days) are covered in full alongside the prior 428 pages (do not background it across turns where the cloud machine sleeps). Confirm 0 JS errors and 0 horizontal overflow.

2. Wing 07 Room 02 — In Memoriam + Companion Room (Obituaries & Archival Necrologies)
- Keep the existing garden scene (room3d-garden.js) and all 54 chosen people in in-memoriam-data.js (updating the page's stale "47" count to match the actual 54 chosen entries).
- Have researcher add a second, balanced 2026 list from Wikidata (reading both mul and en labels; wait 62-65 s on HTTP 429 and never change the user agent) spanning fields and continents with verified dates, wired to month, field, and region filters and the eight-rule profile naming standard (hide middle-name-only legal names while keeping them searchable; omit birth names of transgender and non-binary people on purpose).
- Restart source reading from scratch for the companion room (Obituaries, Archival Necrologies & How Historical Legacies Get Reassessed), building it sequentially right after In Memoriam with room-dossiers.js and the plain-language toy-style notice on plaques and footers.

3. Verification Gate
- Run python3 scripts/rebuild_all.py, qa/check-no-public-slots-dom.js 8798 in four split parts, reach.js alone with ?gl=force&gfx=low&season=off#<canvasId>, and room_accept.js at 375px. Inspect screenshots and .ss-fig .hg-plate frames at 1280px and 375px, update handoff.md, and report.
Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, campus3d.js, scripts/campus_map.py, and scripts/build_campus.py in full before editing. Upgrade Campus Walk in place to bring a warm Harvard Yard and Oxford collegiate-quad architectural character while keeping every existing terrain slope, vista, and all 21 wing entrances (do not add any new wings and do not add any "bonus" or "+1" labels).

Plugins & roles to use:
- Ruflo Ai Team (team-coordinator as sole writer for shared manifests, data.js, and handoff.md; builder on campus3d.js and collegiate architectural props; verifier running campus checks sequentially; use local role helpers if the proxy still returns 403).
- Impeccable (architectural massing and critique), Emil Kowalski design-engineering skill (smooth walk/camera settle and reduced-motion stillness), unslop (plaque copy), and Playwright (proof at 1280px and 375px).

Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES) and leave all locked pages and date stamps untouched.

1. Collegiate Quad Architecture Along Existing Slopes
- Keep the existing terrain heightfield, slopes, winding paths, trees, and 21 wing entrances intact while seating every new element flush on the exact terrain height y(x, z) with foundation plinths extending slightly below grade on sloped ground so zero corners ever hover above a slope.
- Pair red-brick Georgian facades, limestone stringcourses, slate pitched roofs, dormer windows, and wrought-iron gate piers (Harvard Yard mood) with honey-limestone cloister arcades, mullioned bays, quad lawn borders, stone benches, and brass lantern standards (Oxford college quad mood), respecting existing District accents (I #2E6F73, II #3B5E8C, III #8C6A3E, IV #7A3E48, V #3F6E52) and lighter readable chip text on navy.
- Push invisible boxes to k.occluders on any archway or cloister roof so cameras never clip inside stone, anchor horizontal cyl() rods with y - length / 2, set userData.outlineParameters = { visible: false } on any custom ShaderMaterial, and draw both sides with ink lines off on open models.

2. Map Retake & Verification Gate
- After editing campus3d.js, retake the map pictures in exact release order (campus_shots.js, then campus_pack.py; if plan coordinates change, scripts/campus_map.py -> scripts/build_campus.py).
- Run node qa/tools/campus_reach.js, node qa/tools/campus_map_frames.js, and node qa/tools/wing_frames.js; inspect slope seams and gate piers at 1280px and 375px (0 JS errors, 0 horizontal overflow, reduced motion respected), update handoff.md, and report.
Read handoff.md, CLAUDE.md, PRODUCT.md, and DESIGN.md in full before editing. Audit every room3d-*.js scene and shared prop helper across the entire repository so nothing floats or hovers above a floor, bench, plinth, wall mount, or sloped terrain in any 3D room. Keep all 21 wings intact, zero "bonus" or "+1" labels, stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave all locked pages and date stamps untouched.

Plugins & roles to use:
- Ruflo Ai Team (team-coordinator as sole writer for shared helpers, data.js, and handoff.md; verifier running automated bounding-box checks across room batches; builder fixing each flagged scene file cleanly without two builders editing the same file; fall back to local role helpers if the proxy still returns 403).
- Impeccable (visual grounding check) and Playwright (before/after low-angle screenshots at 1280px and 375px).

1. Automated World-Space Grounding Audit Script (qa/tools/grounding_audit.js)
- Compute world-space THREE.Box3 bounds after matrixWorld update on every non-sky, non-particle, non-orbiting exhibit mesh in each room3d-*.js scene.
- Distinguish intentional suspended/orbital/flying objects (explicitly allowlisted with a reason: hanging telescopes, orbiting planets/electrons, flying birds, rising vapour/steam, sky domes) from grounded furniture, plinths, stands, machines, animals, figures, bottles, instruments, and wall brackets.
- Flag any grounded object whose min.y sits more than 0.015 m above its supporting floor, terrain height y(x, z), plinth top, or table surface (plus horizontal cyl() rods missing the y - length / 2 offset when rotated via rz).

2. Fix Every Flagged Float & Verify Visually
- Seat every flagged prop flush onto its exact supporting surface (extending sloped-ground foundations below grade where terrain tilts), never reading mesh.material.userData inside any ticker.
- Run python3 scripts/rebuild_all.py, verify reachability alone with reach.js "<page>?gl=force&gfx=low&season=off#<canvasId>" on modified rooms, capture low floor-level verification shots in Playwright at 1280px and 375px, log before/after float counts in handoff.md, and report.
Read handoff.md, CLAUDE.md, PRODUCT.md, and DESIGN.md in full before editing. Scan every room HTML page across all 21 wings to list any room intended to be walkable that still renders only flat 2D panels/tables without a mounted X.Roam.create 3D hall, and upgrade them in resumable batches into full walkable 3D rooms matching the site's shared models and theme rules ("No flat graphics in any walkable room"). Keep all 21 wings in unbroken ascending order, zero "bonus" or "+1" labels, stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave all locked pages and date stamps untouched.

Plugins & roles to use:
- Ruflo Ai Team (team-coordinator scanning all HTML pages first and assigning isolated room batches to builder; researcher verifying any missing labels/dates via Wikidata mul + en with 62-65 s backoff on 429; verifier running Playwright and reachability sequentially; use local role helpers if the proxy still returns 403).
- Impeccable (hall layout and material critique), Emil Kowalski design-engineering skill (motion and reduced-motion stillness), unslop (plaque copy), and Playwright (proof at 1280px and 375px).

1. Complete Flat-Room Inventory
- Scan every wing's room HTML pages and write a single ordered table distinguishing pages that already mount X.Roam.create + room3d-*.js from pages that still show flat-only views (preserving every existing table, quiz, and interactive control below the new 3D hall).

2. Upgrade Batch by Batch With Shared 3D Architecture
- For each flat room (processing in clean batches so every room gets full studio craft):
  - Build room3d-*.js supplying scene3d(k), solids3, bounds3, mood, camPitch, camDist, camBox, start, and k.occluders on overhead roofs, wired through X.Roam.create with all props seated flush (zero floating meshes, cyl() horizontal rods at y - length / 2, userData.outlineParameters = { visible: false } on custom ShaderMaterials, both sides with ink lines off on open models).
  - Keep light paper cards and pressed buttons at >= 4.5:1 contrast with explicit classes and !important paper ink, wrap grid cell text in <span>, keep the plain-language toy-style notice on plaques and footers, and render assets/t16/room/<page>.webp (preserving RGBA alpha transparency—never converting to RGB) plus assets/t21/cast art via qa/blender/t21/cast.py, qa/blender/t16/render_all.py rooms <page>, and scripts/t33p3/pack_cast_fixed.py using only supported guide badges (backpack, compass, goggles, scarf, star).

3. Verification Gate
- Run python3 scripts/rebuild_all.py, qa/check-no-public-slots-dom.js 8798 <pages> in four split batches, reach.js alone with ?gl=force&gfx=low&season=off#<canvasId>, and room_accept.js at 375px. Inspect top, bottom, interior, and .ss-fig .hg-plate screenshots at 1280px and 375px (0 JS errors, 0 horizontal overflow, 0 non-photo 404s), update handoff.md after every batch, and report.
Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, campus3d.js, scripts/campus_map.py, scripts/build_campus.py, scripts/t54/brief_ledger.py, scripts/t54/stage_open_photos.py, and qa/briefs/ in full before editing. Execute in the priority order below, staying strictly inside the current 5-hour session budget (stop cleanly and save state to handoff.md before touching the weekly usage limit). Keep all 21 wings in unbroken ascending room order with zero "bonus" or "+1" labels anywhere, keep the plain-language notice ("models and animations are toy-style interpretations and not 1:1 with real life") on plaques and footers, stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

Plugins & roles to use:
- Ruflo Ai Team (team-coordinator as sole writer for data.js, scripts/t54/brief_ledger.py, shared manifests, and handoff.md; researcher read-only; builder on isolated files; verifier sequentially on this 4-core host; if the remote ruflo-ai-team connector still returns 403 from the proxy, run the exact same four roles as local helpers).
- Impeccable (direction and critique), Emil Kowalski design-engineering skill (preview drawer and wing-entry motion), unslop (tight, choppy district/wing/room copy), and Playwright (proof at 1280px and 375px). DESIGN.md and the briefs win over plugin taste.

1. Finish Remaining Open Briefs in Order (218 -> 466 in scripts/t54/brief_ledger.py)
- Work straight through every remaining open entry in qa/briefs/ without stopping between batches (starting from Wing 07 Room 02 In Memoriam + Obituaries, then continuing sequentially across the remaining briefs and ending with the 21-wing landing page once room counts are final).
- Keep every fact anchored to a real source and explain briefly why each number or milestone belongs in that room so nothing reads like disconnected trivia. Never invent missing figures, dates, or quotes; omit blank fields cleanly. Enforce the eight-rule profile naming standard (read both mul and en Wikidata labels; hide middle-name-only legal names while keeping them searchable; omit birth names of transgender and non-binary people on purpose; wait 62-65 s on HTTP 429 and never change the user agent).

2. Short, Choppy Labels + Click-to-Preview Room Summary Card (Before Entering)
- Keep the Campus Map intact (same layout and sightlines) and polish Campus Walk along the existing slopes (seating every pier, bench, and lantern below grade on slopes so nothing hovers, pushing invisible boxes to k.occluders under arches, and keeping District accents I #2E6F73, II #3B5E8C, III #8C6A3E, IV #7A3E48, V #3F6E52 with lighter readable chip text on navy).
- Tighten District, Wing, and Room titles and card blurbs across the directory and Campus Walk so they read short, punchy, and scannable (core idea in one crisp line, zero bloated run-on titles).
- Instead of jumping straight into a room on the first click, open a clean preview drawer/card showing the room's title, wing/number, core idea in 2-3 short lines, key topics, and an explicit "Enter room" button (plus Escape / close button, full keyboard focus return, and 44px+ touch targets at 375px). Keep the calm 380-440 ms wing-entry transition (instant under prefers-reduced-motion: reduce).

3. Bottom-Right Update-Check Script, Currency Converter & Rankings
- Because a static browser page cannot safely rewrite or deploy repository files on its own, place a compact, unobtrusive button in the bottom-right corner (never overlapping mobile nav or controls) that opens a status drawer showing the latest checked data stamp and triggers/displays the local feed-updater CLI report generated by a new offline-safe script scripts/t54/check_live_updates.py.
- Wire scripts/t54/check_live_updates.py (opt-in CLI run locally by the owner, writing staged JSON diffs for review rather than blind auto-publishing) to track official public feeds for sports results, global rankings, and reference exchange rates (with SGD as one preset alongside USD, EUR, GBP, JPY, AUD, MYR, THB, and INR).
- Add a clean client-side Currency Converter & Sortable Rankings panel (using cached dated rates and rankings with the exact "as of" date printed plainly beside every figure—never pretending stale cached numbers are live ticks).

4. Open-Licence Photo Staging & Smart Aspect-Ratio Crop Fit
- Extend scripts/t54/stage_open_photos.py so placeholder slots are staged only from verified Wikidata Q-IDs (property P18) and strict open licences (Public domain, CC0, CC BY, CC BY-SA only—never blind free-text scraping and never NC/ND/copyrighted images), scoring candidates by subject match, orientation match (landscape vs. portrait matching the target frame), and minimum resolution into staging-photos/ with full credits.json / credits.csv attribution logs and zero auto-overwrite of existing curator .jpg files.
- Fit promoted and uploaded .jpg photos cleanly to .ss-fig .hg-plate frames (preserving the inline width set by lll-smart-fit.js, using aspect-ratio framing and focal-point object-position so faces and main subjects are never sliced off, and keeping RGBA alpha transparency untouched on assets/t16/room/*.webp).

5. Verification Gate & Remaining 5-Hour Polish Budget
- Never run python3 scripts/rebuild_all.py beside a page sweep or 3D check on this 4-core host. Run rebuild_all.py, qa/check-no-public-slots-dom.js 8798 in four split batches, reach.js alone with ?gl=force&gfx=low&season=off#<canvasId>, room_accept.js at 375px, campus_reach.js, campus_map_frames.js, wing_frames.js, and pw_all.js in three parts at 1280px and 375px (0 JS errors, 0 horizontal overflow, >= 4.5:1 contrast with !important paper ink on light cards and pressed buttons).
- Once every brief and check above passes and if headroom remains in the current 5-hour window (without spilling into the weekly cap), spend the remaining budget strictly on high-impact visual polish: seating any lingering floating props across room3d-*.js, tightening choppy plaque wording with unslop, and trimming heavy page assets (such as f1.html). Update handoff.md, rebuild the zip with python3 qa/tools/mkzip.py <tag>, and stop to report.
Read handoff.md, CLAUDE.md, PRODUCT.md, and DESIGN.md in full before editing. Audit the 15 heaviest HTML/JS/asset bundles on the site (starting with f1.html at ~5.5 MB) and trim initial load weight without removing any data, source links, rooms, or 3D exhibits. Keep all 21 wings in unbroken ascending order, zero "bonus" or "+1" labels, stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

Plugins & roles to use:
- Ruflo Ai Team (team-coordinator as sole writer for shared manifests, data.js, and handoff.md; builder splitting monolithic data arrays into on-demand shards; verifier measuring before/after byte totals and running Playwright sequentially; use local role helpers if the remote proxy returns 403).
- Playwright (proof at 1280px and 375px).

1. Payload Audit & On-Demand Splitting
- Print a ranked table of the 15 largest pages by total transferred bytes (HTML + synchronous JS + CSS + initial images/GLBs).
- Split large historical tables and secondary tabs (such as season-by-season archives in f1.html) into lazy-loaded JSON/JS chunks fetched only when the visitor opens that tab or year filter, keeping initial above-the-fold rendering and search working identically.
- Deduplicate repeated helper code across room scripts and preserve RGBA alpha transparency on every assets/t16/room/*.webp banner (never converting to RGB).

2. Verification Gate
- Run python3 scripts/rebuild_all.py alone, then qa/check-no-public-slots-dom.js 8798 on every modified page, reach.js alone with ?gl=force&gfx=low&season=off#<canvasId>, and room_accept.js at 375px (0 JS errors, 0 horizontal overflow, 0 broken links). Log before/after KB totals in handoff.md and report.
Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, study-room.html, exam.html, and the question-bank modules in full before editing. Expand "Which term does this describe?" questions from the current 9 wings to all 21 wings and balance thin question pools (such as Wing 16) using only verified entries already shipped in the site's own room data files. Keep all 21 wings in unbroken ascending order, zero "bonus" or "+1" labels, stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave all locked pages and date stamps untouched.

Plugins & roles to use:
- Ruflo Ai Team (team-coordinator as sole writer for shared question manifests, data.js, and handoff.md; researcher pulling verified definitions strictly from existing room modules with zero invented claims; builder adding balanced per-wing banks; verifier testing 40-question papers across all 21 wings; use local role helpers if the remote proxy returns 403).
- unslop (tight, unambiguous question stems and distractors) and Playwright (proof at 1280px and 375px).

1. All-21-Wing Term & Concept Coverage
- Generate term-definition questions across all 21 wings from sourced glossary and dossier entries already in the repo, keeping distractors plausible and strictly from the same wing.
- Respect the eight-rule profile naming standard on any person-based question (never exposing hidden middle-name-only legal lines prematurely or birth names of transgender and non-binary people).
- Ensure every wing can draw a 40-question Exam Hall paper with zero duplicate questions and zero blank answers.

2. Verification Gate
- Run python3 scripts/rebuild_all.py alone, verify all 21 wings programmatically for 40 unique questions each, inspect Study Room flashcards and Exam Hall marking at 1280px and 375px (contrast >= 4.5:1 with !important paper ink on light cards and pressed buttons, 44px+ tap targets, 0 JS errors, 0 horizontal overflow), update handoff.md, and report.
Read handoff.md, CLAUDE.md, PRODUCT.md, and DESIGN.md in full before editing. Run one calm visual-direction pass across all 21 wing entrances and representative rooms in each of the five campus districts so the whole site feels crafted by a single museum studio. Keep all 21 wings in unbroken ascending order, zero "bonus" or "+1" labels, stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave all locked pages and date stamps untouched.

Plugins & roles to use:
- Ruflo Ai Team (team-coordinator as sole writer for shared CSS tokens, data.js, and handoff.md; builder updating shared tokens and plaque templates; verifier inspecting screenshots across all five districts; use local role helpers if the remote proxy returns 403).
- Impeccable (visual hierarchy and lighting critique), Emil Kowalski design-engineering skill (subtle hover, drawer, and transition polish with prefers-reduced-motion respected), unslop (short, choppy plaque copy), and Playwright (proof at 1280px and 375px).

1. Unified Studio Feel Across All Five Districts
- Keep the exact District accent palette (I #2E6F73, II #3B5E8C, III #8C6A3E, IV #7A3E48, V #3F6E52) and lighter readable chip text on dark navy grounds.
- Standardize plaque rhythm across rooms: crisp title, one short core-idea line, scannable figures with units, and the plain-language notice ("models and animations are toy-style interpretations and not 1:1 with real life").
- Verify every light paper card, filter tab, and pressed button uses explicit classes with !important paper ink (>= 4.5:1 contrast), grid-cell glossary links stay wrapped in <span>, and .ss-fig .hg-plate photo frames hold steady proportions without slicing off subjects.

2. Verification Gate
- Run python3 scripts/rebuild_all.py alone, run qa/check-no-public-slots-dom.js 8798 in four split batches, capture side-by-side district samples at 1280px and 375px (0 JS errors, 0 horizontal overflow, 0 non-photo 404s), update handoff.md, and report.
