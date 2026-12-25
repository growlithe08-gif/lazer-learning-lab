# The user's messages of 25 December 2026, word for word

## 2026-12-25 03:32 UTC

Read handoff.md first, then continue from "Fix and improve next". you can go through every page to polish existing models or work as main thing is universal design, a model from one should be the same in another room. only thing that should differ is the theming, the scale of effort should be the same. Utilise the new model and all plugins in the creation, have noise, secondary action and proper lighting, and like textures aforementioned. Remember what we said regarding animation

---

## 2026-12-25 04:14 UTC

okay, first, I do like what we have done thus far. first, for city walk, we will rename it to campus wal. Campus map, refer to this as a reference, but make it an isometric view. next campus walk, I dont want like a boring spread out, have like terrain, hills, slopes, ponds, etc, like a massive campus. Now for the wildlife, AGAIN, I want like like a planet zoo entrance and the booths are not SIMPLE TENTS, they are detailed, the sounds, the textures like the moss, the material. the chatter, the noises, and the entrance when walked further leads to the enclosure, and for each animal, a specialised enclosure, like tigers, their exhibits are big and usually have a river between visitors and the tiger and a really deep hole, not simple fences, I gave refence photos alrd, did I not?

---

## 2026-12-25 04:16 UTC

also, try to make enclosure bigger, if not it would look like overcrowding, and animals in same enclosure should be those that are comptatible and not try to kill each other. for campus map, I am thinking of having each district a colour and the wings are highlighted as so

---

## 2026-12-25 04:27 UTC

Refine index.html (The Grand Atrium) so first-time visitors orient in under five seconds while returning visitors keep direct access to all 5 Districts and 21 Wings:

1. Above the fold:
   * Frame the 21-wing night-lit Blender campus hero with selective focal lighting (brightest glow on the Atrium core, soft obsidian vignette around the edges) and one Playfair headline.
   * Keep the shortened two-paragraph Lab Induction and three primary actions (44px+ tap targets on 375px): Enter Campus Walk (city-walk.html), Explore the 5 Districts (smooth scroll), and Ask Beam.
   * Ensure no floating curator or Beam greeting overlaps the breadcrumb, headline, or buttons on 1280px or 375px (no automatic greeting popup on phones).
2. Progressive disclosure below the fold:
   * Lead with the 5 Campus District cards (District I–V), each showing its punchy theme, District Dean card, subtle district accent border, and wing list.
   * Group the 21 Hall of Doors entries under those same 5 District headings so zero wings are hidden while avoiding an ungrouped 21-door wall.
3. Utility row, checks & logging:
   * Follow with a single compact row linking Campus Map (city-isometric.html), Discovery Passport, Fact or Fiction, Search, and What's New (Week of December 30, 2026 / 30 December 2026 / 2026-12-30), plus the model-scale notice ("models and animations are not 1:1 with real life").
   * Omit blank fields cleanly (zero "Not yet verified", "Not yet established", or "Not on record" labels on exhibit views), verify 0 JS errors and 0 horizontal overflow at 1280px and 375px in Playwright, run python3 scripts/rebuild_all.py --checks, and update handoff.md before stopping to report.

Upgrade Beam (beam-server/ and beam-guide.js) into a grounded retrieval-augmented guide backed by the Lab's own checked datasets rather than training custom weights:

1. Build a compact retrieval index via `qa/build-beam-crosswing.js` (integrated into `scripts/rebuild_all.py`):
   * Index room titles, districts, wings, routes, and concise fact chunks across our current 5-district, 21-wing site (including Yas Marina / 2026 Abu Dhabi, NASCAR through 2026, Wrestling & Athlete Registry with stage-to-legal name aliases such as Hulk Hogan / Terry Bollea and Bruno Mars / Peter Gene Hernandez, Mythology, Christmas rooms, and country summaries).
   * Keep chunks small and lazy-loaded so static page load stays fast.
2. Wire top-k retrieval into `beam-server/` (and match it in `beam-guide.js` when offline or unconfigured in `beam-config.js`):
   * Retrieve the top 4–6 matching chunks for each query plus the visitor's current room and last 5 turns from `sessionStorage`.
   * Enforce strict grounding rules in the worker prompt: cite matching Lab rooms with working links, never invent missing facts, omit blank fields cleanly (zero "Not yet verified", "Not yet established", or "Not on record" labels), keep health answers non-diagnostic, refuse homework cheating politely, and handle playful prompts ("say 67", jokes, greetings) in character.
   * Keep zero API keys inside client-side files or the release zip.
3. Verification & Logging:
   * Run a 50-prompt test script against both the mock live worker and static fallback covering alias lookup, multi-turn follow-ups, cross-wing comparisons, banter, guardrails, and out-of-scope questions.
   * Log under Week of December 30, 2026 (30 December 2026 / 2026-12-30), verify 0 JS errors and 0 horizontal overflow at 1280px and 375px in Playwright, run `python3 scripts/rebuild_all.py --checks`, and update `handoff.md` before stopping to report.

Upgrade the Wildlife Zoo entrance and animal enclosures in `zoo-walk.js` (and its Blender kit in `qa/blender/`) to Planet Zoo-style open-concept habitats with larger footprints and species-matched barriers:

1. Layered Entrance Plaza:
   * Build a timber-and-stone conservatory entrance gate opening onto a planted arrival plaza with an interactive ticket booth (issues a session zoo pass), a map/guide stand, and a concession kiosk—all properly bevelled 3D models rather than flat boxes.
   * Frame the first sightline down a raised timber boardwalk toward a sunken planted water feature using selective focal lighting (brightest warm light on the central habitat, darker edges around the perimeter).
2. Bigger Enclosures & Species-Matched Containment (no identical square pens):
   * Expand enclosure footprints roughly 2x–3x with irregular curved borders and three zones per exhibit: a clear viewing zone, a central water or climbing feature, and a planted rear shelter/den.
   * Big cats, bears, and large predators: deep sunken dry or water moats (open-concept style, as used for tigers at Singapore Zoo) masked by low border planting so no vertical cage bars block the viewer's sightline.
   * Compatible hoofed/savanna species: wide mixed-species paddocks with post-and-rail timber fencing and a low ha-ha ditch (never placing predators with prey).
   * Primates, reptiles, and small mammals: recessed timber viewing frames with clear glass panes, multi-tier climbing branches, and rock ledges.
   * Aquatic and semi-aquatic species: upper shoreline plus lower underwater viewing glass with surface ripples and projected floor caustics.
3. Animation, Navigation & Checks:
   * Keep Disney ease-in/ease-out movement, anticipation pull-backs, and idle secondary motion (breathing, ears, tails, and fish fins moving when paused; disabled under `prefers-reduced-motion`).
   * Run the walkable flood-fill reachability check so visitors can walk every boardwalk and reach every booth and viewing deck without getting trapped inside a moat or fence, verify WASD/arrow walking and orbit/zoom camera controls without a prior click, check 1280px and 375px in Playwright (0 JS errors, 0 horizontal overflow), keep the plain-language notice that models are toy-style and not 1:1 with real life, log under Week of December 30, 2026 (30 December 2026 / 2026-12-30), run `python3 scripts/rebuild_all.py --checks`, and update `handoff.md`.

Inspect the full repository first (no token-saving shortcuts) and execute this unified 3D walkable-room reform and deep-research upgrade across the site. Keep the toy-style disclaimer ("models and animations are not 1:1 with real life") on every room plaque and footer, log all new work under Week of December 30, 2026 (30 December 2026 / 2026-12-30) while leaving prior weeks and factual read dates untouched, and stop after completing the batch to report exact counts and open questions.
1. Museum (gallery.html / gallery-museum.css) — Louvre-Inspired Arrival & Expanded Collection

* Replace the flat hall treatment (`gallery-louvre-hall.svg` fallback) with a real 3D `opts.scene3d` arrival inspired by the Louvre: a recessed glass-and-steel pyramid skylight court casting angled geometric light beams across limestone paving, descending into a vaulted stone grand gallery with herringbone timber floors, deep crimson/charcoal bay walls, carved plinths, brass stanchions, and a staffed reception/audio-guide booth.
* Keep selective focal lighting (bright warm spotlights aimed directly at each sculpture, painting, and antiquity; darker circulation lanes so the eye goes straight to the work).
* Expand the collection beyond the existing objects into three balanced wings inside the room: (a) Statues & Polychrome Sculpture (noting where ancient Greek and Roman marble works originally carried painted pigments), (b) Paintings across global traditions (European, East Asian, South Asian, Islamic, Latin American, and African works), and (c) World Artifacts & Antiquities (carved stone, metalwork, textiles, ceramics, manuscripts, and ritual objects), keeping debated ancient dates explicitly noted.

2. Library (library-abbey.js / library-hall-scene.js) — Admont Abbey-Inspired Baroque Hall

* Rebuild the walkable library room after Admont Abbey's library hall: a bright, soaring triple-bay barrel-vaulted hall with warm ivory-and-gold plasterwork, tall mullioned side windows letting daylight rake across patterned marble flooring, two-tier recessed cream-and-gilt bookcases with concealed gallery balconies, rolling timber ladders, brass desk lamps, carved globe stands, and a staffed checkout/reference desk.
* Keep warm daylight contrast against the museum's moody stone spotlights so stepping from the Museum into the Library feels like entering a completely different building.

3. Musicals Walkable Room (room3d-theatre.js / musicals-playbill.js / musicals.html)

* Amplify `room3d-theatre.js` into a multi-zone playable theatre walk:
   1. Lobby & Box Office: bevelled ticket booth issuing a dated session playbill, framed production posters, and velvet stairs.
   2. Auditorium & Orchestra Pit: curved tiered seating with seat-view preview clicks, sunken orchestra pit with warm stand lights and gentle idle bow/conductor sway (respecting `prefers-reduced-motion`).
   3. Backstage & Revolving Turntable Stage: walk behind the proscenium onto a rotating stage turntable that swaps miniature set pieces when switching between a show's three featured craft scenes (Slot 1: Establishing Number, Slot 2: Musical Turning Point/Reprise, Slot 3: Signature Stagecraft Moment), separate from the Act I / Act II spoiler-toggled plot synopsis (`musicals-histories.js`) and Song-to-Story running order (titles and characters only, no lyrics).

4. Unified Room-by-Room Reform Across All Other Walkable Rooms
Apply the shared `opts.scene3d` architecture, 5-stage craft pipeline (blueprint blocking, clay sculpt, PBR materials, fine detail, selective focal lighting), ease-in/ease-out Disney animation with continuous idle secondary motion (`prefers-reduced-motion` safe), click-free WASD/arrow walking plus drag-orbit, scroll-zoom, Q/E turn, Reset Camera, and touch controls, and flood-fill reachability verification from each room's start point:

* Campus Walk (`lll-campus-walk.js`, `city-walk.html`): aligned district signage, paved sightlines, and smooth transitions into every wing door.
* Wildlife Zoo (`animals.html`, `zoo-500.js`): Planet Zoo-style conservatory entrance, interactive ticket/map/concession booths, larger irregular 3-zone habitats (deep planted moats for big cats/bears like Singapore Zoo's open-concept exhibits, post-and-rail + ha-ha ditches for compatible mixed-species grazers, low-glare glass bays for primates/reptiles, underwater viewing galleries with caustics for aquatic species), and jointed 3D animals.
* Airport (`airport-terminal.html`, `departures.js`): interactive check-in/boarding counters, hub-specific landmarks, and clear gate reachability.
* Michelin & At the Table (`station-michelin.js`, `at-the-table-entrance.css`): keep the grand regional hall and dark chef's counter distinct, with interactive menu/cloche triggers and unobstructed sightlines.
* Makers & Moments (`makers.html`, `room3d-moments.js`, `memorial-exhibition.js`, `ofrenda-scene.js`): four sculpted bevelled graveyard monument types (obelisk, Gothic arch with recessed bronze plate, open-book lectern, fluted column with candle ledge) paired with the dark-pooled "One Second Before" split-second desks and warm candlelit ofrenda details.
* Study Room, Exam Hall & Time Machine (`study-room.js`, `exam.html`, `time-machine.html`, `time-capsule.js`, `time-orchard.js`): convert remaining flat station views into distinct 3D rooms (quiet timber study carrels, proctored examination hall with desk lamps, and concentric brass-and-stone era rings in the Time Machine).

5. Site-Wide Deep Research Standard (Zeus Benchmark) & Clean Release Gate

* Apply our Zeus profile template across every room's records using batched Firecrawl and Wikidata SPARQL lookups: Identity & Naming (publicly known ring/stage/billing name as headline; birth/legal name inside only when different, both indexed in room search), Core Domain/Specs, Lineage/Context, Defining Traits, Dated Turning Points, Primary Sources, Stated Variant Accounts where sources disagree, and inline `<figure>` captioned photo slots placed strictly below the paragraph mentioning each subject.
* Omit blank fields cleanly: zero "Not yet verified", "Not yet established", or "Not on record" labels anywhere on exhibit views (keeping verification scope explanations solely in `policy.html`). Report any genuinely disputed or unreachable entries in your summary.
* Run `python3 scripts/rebuild_all.py --checks`, walkable flood-fill reachability across every walkable room, and Playwright checks at 1280px and 375px (0 JS errors, 0 horizontal overflow, 0 non-photo 404s). Commit, push to main, and package a clean release zip with `index.html` at the root — excluding `.claude/`, `qa/`, `scripts/`, `beam-server/`, `lll3d-src/`, `netlify/`, `.mcp.json`, internal `.md` docs, `.jpg` files, and raw working audit dumps (`AWARDS-30-PROVISIONAL-FULL-DATASET.json`, `AWARDS-30-PROVISIONAL-FULL-DATASET.csv`, `MISSING-COUNTRY-PHOTOS-MANIFEST-2026-11-23.csv`).

Stop now, update handoff.md, compact and refer to the handoff
