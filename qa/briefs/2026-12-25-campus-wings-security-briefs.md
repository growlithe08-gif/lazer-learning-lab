# User brief, 25 December 2026 (after release T37)

Saved word for word: campus walk and map, 21 wing entrances, launch hardening and policy.

---

Inspect the full campus layout, navigation, and Blender/Three.js builders (`campus_map` / `scripts/wings21.py`, `scripts/build_campus.py`, `city-walk.html`, `lll-campus-walk.js`, `city-isometric.html`, `wing-experiences.html`, `wing-experiences-data.js`, and `qa/blender/`) before editing. Keep the plain-language notice on every room plaque and footer ("models and animations are toy-style interpretations and not 1:1 with real life"), log all new work under Week of December 30, 2026 (30 December 2026 / 2026-12-30) while leaving prior weeks and factual read dates untouched, and stop after this run to report counts, screenshots, and open questions.
1. Hierarchy & Navigation: Districts, Wings, and Rooms

* Keep one source of truth (`campus_map`) driving every menu, breadcrumb (`Grand Atrium > District > Wing > Room`), plaque, room counter (`Room NN of MM`), search index, and sitemap. Never count redirect stubs as rooms.
* Enforce the 4-tier guide hierarchy with complete, clickable profile cards for every role:
   1. Chief Guide: Beam (Atrium orientation and cross-wing search).
   2. 5 District Deans: hosted at each district archway with that district's short motto, wing cards, and cross-wing trail suggestions.
   3. 21 Wing Directors: hosted at each wing entrance; stepping into any wing immediately displays 100% of that wing's rooms with zero hidden rooms (keeping Wing 06's rooms grouped cleanly by sport).
   4. Room Curators: hosted on each room's welcome plinth with the curiosity hook, `Room NN of MM` indicator, and previous/next/wing-entrance links.
* Standardize every user-facing label to "Campus Walk" and "Campus Map" (zero leftover "City Walk" strings).

2. Campus Walk (`city-walk.html` & `lll-campus-walk.js`): Real Landscaped University Grounds
Transform the flat paving between buildings into continuous sculpted collegiate terrain built through our 5-stage craft pipeline (blueprint blocking, clay sculpt, PBR materials, fine detail, and selective focal lighting):

* Slopes, paths & drainage: gentle terraced lawns, stone steps with timber handrails, paved brick/granite walks, accessible ramps beside stairs, and subtle texture splatting blending turf, gravel, stone, and damp shoreline soil.
* Botanical garden & koi/lotus pond: sunken reflecting pond with planar reflections (`Reflector` with Balanced/Low toggle fallback), animated surface ripples, projected caustics, stone footbridge, weeping trees, ferns, and reed beds (`alphaTest` foliage).
* Student cafeteria / dining commons: bevelled timber-and-glass campus canteen pavilion bridging naturally toward Wing 09 (At the Table), with outdoor terrace tables, warm pendant lights, subtle rising steam wisps, and an interactive menu/pass counter.
* Library forecourt & study lawn: stone quadrangle steps fronting the Admont Abbey-inspired Great Library, benches under warm lamp posts, bicycle racks, brass wayfinding signposts per district, and gentle Disney-style idle motion (swaying leaves, water shimmer, drifting lanterns; off under `prefers-reduced-motion`).
* Keep click-free WASD / arrow-key walking (smoothly following terrain elevation without clipping underground or getting trapped in the pond), Shift to run, drag-orbit, scroll-zoom, Q/E rotate, Reset Camera, and mobile touch controls.

3. Isometric Campus Map (`city-isometric.html`): Collegiate Quadrangle Adaptation
Keep the interactive isometric camera angle and blend real collegiate campus planning principles—drawing equally from NUS (ridge-top terraced greens and tropical canopy walkways), Harvard (brick Georgian yard framed by elms and axial paths), Oxford (enclosed limestone quadrangles and cloister lawns), Yale (neo-Gothic stone courts, tower landmarks, and sunken courtyard), and MUS / Monash (open modern landscaped spines linking science, arts, and commons)—into one unified night-lit toy-diorama university:

* Give each of the 5 Districts its own distinct quadrangle geometry and subtle roof-trim accent around the central Grand Atrium (never one identical ring of boxes):
   * District I — Science & Nature Quad (terraced green ridge and observatory dome).
   * District II — Human Body & Engineering Plaza (modern glazed spine and steel courtyard).
   * District III — World, History & Civilisations Crescent (cloistered limestone quad and tower).
   * District IV — Arts, Literature & Human Stories Quarter (brick yard, abbey library roof, and lantern trees).
   * District V — Sports, Gastronomy & Global Commerce Commons (cafeteria commons, stadium silhouette, and harbour promenade).
* Clicking any District zooms smoothly onto its quad and lists its wings; clicking any Wing opens its entrance directly with all rooms listed. Keep a district filter bar and search box accessible on `375px` phones without overlapping the map.

4. Verification & Release Gate

* Omit blank fields cleanly (zero "Not yet verified", "Not yet established", or "Not on record" strings on exhibit views; policy explanations stay solely in `policy.html`).
* Run walkable flood-fill reachability across Campus Walk (confirming every district arch, bridge, cafeteria counter, library forecourt, and wing door is reachable from the Atrium start point without falling into the pond), run `python3 scripts/rebuild_all.py --checks`, and check `1280px` and `375px` in Playwright (`0` JS errors, `0` horizontal overflow, `0` non-photo 404s).
* Commit and push to `main`, package a clean zip at the archive root excluding `.claude/`, `qa/`, `scripts/`, `beam-server/`, `lll3d-src/`, `netlify/`, `.mcp.json`, internal `.md` docs, `.jpg` files, and raw working audit CSV/JSON dumps, and update `handoff.md` before stopping to report.
Inspect `wing-scenes.js`, `wing-entry.css`, `atrium-doors.js`, `city-isometric.html`, and `campus_map` (`scripts/wings21.py`, `scripts/build_campus.py`) before editing. Keep the plain-language notice ("models and animations are toy-style interpretations and not 1:1 with real life") on every plaque and footer, log new work under Week of December 30, 2026 (30 December 2026 / 2026-12-30) while leaving prior weeks and factual read dates untouched, and stop after this run to report and show captured frames.
1. District Color Coding & Campus Map Highlight (No Full-Screen District Transition)

* Do NOT play a blocking entrance animation when selecting a District; keep District selection instant (smooth camera focus + District Dean card + wing list) so visitors never sit through two stacked transitions.
* Assign one muted, high-contrast museum accent color to each District from `campus_map` (never neon, always legible against obsidian/navy surfaces and warm gold lettering) and apply it consistently to the Campus Map ground zone, roof-trim highlight, active filter pill, and room chip border:
   * District I — Science & Nature Quad: deep teal-slate (`#2E6F73`)
   * District II — Human Body & Engineering Plaza: steel cobalt (`#3B5E8C`)
   * District III — World, History & Civilisations Crescent: warm sandstone ochre (`#8C6A3E`)
   * District IV — Arts, Literature & Human Stories Quarter: muted burgundy-rose (`#7A3E48`)
   * District V — Sports, Gastronomy & Global Commerce Commons: forest sage (`#3F6E52`)
* On `city-isometric.html`, hovering or selecting a District illuminates only that District's quadrangle footprint, connecting paths, and wing roof trims while gently dimming the other four districts (selective focal lighting, keeping gold labels readable at both 1280px and 375px).

2. Bespoke Entrance Animation Per Wing (All 21 Wings, 0.9–1.2 s)

* Upgrade `wing-scenes.js` so every wing plays one short, skippable transition (0.9–1.2 s) using Disney ease-in / ease-out curves, a brief anticipation beat, subtle secondary motion, and selective focal lighting, ending on that wing's own dark interior tone (never flashing bright white or neon pink):
   * Wing 01 (Cosmos & Astronomy): starfield parallax opening onto a brass armillary ring.
   * Wing 02 (Matter, Physics & Chemistry): orbital electron rings settling around a warm nucleus glow.
   * Wing 03 (Wildlife, Paleontology & Natural History): carved timber conservatory gates parting onto layered fern silhouettes.
   * Wing 04 (Discovery, Computing & Innovation): copper circuit traces lighting sequentially toward a relay node.
   * Wing 05 (World & Cultures): compass rose needle settling into meridian lines across a dark globe arc.
   * Wing 06 (Sports, Olympics & Simulation Arena): stadium floodlight banks warming up across curved lane lines.
   * Wing 07 (People, Makers & Human Stories): low amber courtyard lanterns kindling one by one along a stone path.
   * Wing 08 (Library, Literature & Philosophy): tall abbey window mullions casting angled daylight across arched shelves.
   * Wing 09 (At the Table): brass cloche lifting slightly under a warm table spotlight with a soft steam curl.
   * Wing 10 (Earth, Oceans & Sky): stratified rock, deep-water wave, and cloud-layer parallax parting cleanly.
   * Wing 11 (Human Body, Medicine & Health): calm rhythmic pulse line resolving into architectural rib arches.
   * Wing 12 (Engineering, Aviation & Megastructures): hangar bay doors sliding apart with soft runway edge lights.
   * Wing 13 (Time, Civilisations & World Heritage): concentric brass astrolabe rings aligning to a single notch.
   * Wing 14 (Masterworks Gallery): skylight glass ribs drawing diagonal daylight across a stone plinth.
   * Wing 15 (Music, Theatre & Performing Arts): deep crimson stage drapes parting smoothly onto warm amber footlights (never cutting to bright pink).
   * Wing 16 (Conquerors, Empires & Military History): brass map dividers sweeping across muted contour lines.
   * Wing 17 (Global Brands & Corporate Titans): precision gear escapement teeth meshing under a showcase spot.
   * Wing 18 (World Destinations, Parks & Cruises): harbour lighthouse beam sweeping across calm dark water ripples.
   * Wing 19 (Economics, Trade & Global Systems): shipping-lane arcs tracing between miniature port beacons.
   * Wing 20 (Languages, Scripts & Communication): movable type blocks aligning softly along a composing stick.
   * Wing 21 (Law, Civics & Global Governance): balanced brass beam settling level under a chamber skylight.
* Guard every animation with timestamp clamping (`k` in `[0, 1]`), a `try/finally` overlay cleanup so a scene can never strand a visitor on a black screen, a click/Esc skip trigger, and instant bypass when `prefers-reduced-motion: reduce` is active or when moving between rooms inside the same wing.

3. Verification Gate

* Capture start, mid, and end frames of all 21 wing scenes plus all 5 District highlight states on `city-isometric.html` in Playwright at 1280px and 375px (`0` JS errors, `0` stuck overlays, `0` horizontal overflow).
* Run `python3 scripts/rebuild_all.py --checks`, commit and push to `main`, and update `handoff.md` before stopping to report.
Audit `_headers`, client-side DOM/import code, `beam-server/`, and `policy.html` before public launch without changing any factual dataset rows:

1. Browser & worker hardening:
   * Verify `_headers` enforces `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (disabling camera, microphone, and geolocation), and `Strict-Transport-Security`, with zero `unsafe-eval`.
   * Audit save-code imports and search/query rendering to confirm strict `JSON.parse` schema allowlisting (ignoring `__proto__`, `constructor`, and `prototype`) and `textContent` escaping on untrusted strings, plus `rel="noopener noreferrer"` on every `target="_blank"` link.
   * In `beam-server/`, add strict origin allowlisting (configured from environment variable, not wildcard `*`), request length caps, and rate-limiting hooks, confirming zero API keys exist in shipped client files or zips.
2. Policy, trademark & corrections updates (`policy.html` and concise footers):
   * Add clear sections in `policy.html` covering: (a) Independent Editorial & Trademark Notice (company, team, league, and show names belong to their respective owners; no endorsement implied), (b) Photo Attribution & Takedown / Corrections Process (dedicated project contact placeholder, review steps, and removal path for copyright or factual disputes), (c) Educational Scope Notices (health non-diagnostic, chemistry non-instructional, sports simulators random and non-betting, toy-style models not 1:1, Beam AI answers checked against cited rooms), and (d) Privacy Statement (no accounts, no tracking cookies, browser-only `localStorage`/`sessionStorage` state, aligned with Singapore PDPA and GDPR principles).
   * Keep zero "Not yet verified", "Not yet established", or "Not on record" labels on exhibit views (keeping policy explanations solely in `policy.html`), log under Week of December 30, 2026 (30 December 2026 / 2026-12-30), run `python3 scripts/rebuild_all.py --checks` and Playwright checks at 1280px and 375px (0 JS errors, 0 horizontal overflow), and update `handoff.md`.
