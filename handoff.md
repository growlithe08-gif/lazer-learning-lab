# Handoff: Lazer Learning Lab

Updated 24 December 2026 (session time). Read this before anything else in a new session; it is rewritten at the end of every response.

**How to continue:** do not rely on compacting. Autocompact is off: `autoCompactEnabled: false` is set in `.claude/settings.json` and in user settings. When the context gets long, start a fresh session. It begins by reading `CLAUDE.md` and this file.

## Goal (the user's current asks, in order)

1. **Every room reformed to professional-studio quality.**
   - Deep research and rich data.
   - Careful modelling.
   - Colours and graphics.
   - Immersive and gamified.
   - Use the **Impeccable** skill (`lazer-learning-lab:impeccable`) for all design work.
2. **Country "landscape" image becomes the country's outline on the map.** Done; see below.
3. **A script to add all the user's jpgs.** Done.
   - Photos that fit no slot appear as **Invalid**, beside Missing. The tool side is done; the Photo Checker panel is drafted, not yet wired.
4. **Camera fix.** Easy walking and turning, with no mouse click needed to start walking. The engine source is edited; not yet built, wired or verified.
5. **Sports simulations for every sport.** Not started; see the plan below.
   - **Watch mode:** a random match. First a cinematic panning overview of the seats; clicking a seat previews the view from it. The match plays with official current teams or individuals, and the page states clearly that results are random.
   - **Play mode:** no seat choice. Race, box renowned fighters (the player chooses), or play football with EA-style control of whoever has or is nearest the ball; the same for other ball games.
   - **Also:** chess, Olympics, cycling, and so on.
7. **Rendering quality on all models (R1).** Procedural textures, ambient occlusion, planar reflections, displacement mapping, alpha masks and texture splatting. Water scenes such as the aquarium get caustics and volumetric lighting; deep-sea scenes get emissive materials and bioluminescence. Planned as phase R1 in the three.js engine (`lll3d-src`) and the Blender renders (`qa/blender/t16`, `t21`), ahead of the Sports Arena, which reuses it.
8. **Festive environments.** Every festival gets its own 3D environment. Christmas: snow falls and builds up on roofs, ledges and the ground (accumulation on upward-facing surfaces, growing over time), under true winter light (low cold sun or moonlight against warm windows and lamps). Other festivals get their own: Halloween fog and lanterns, Lunar New Year lanterns, the Mid-Autumn full moon, Holi powder clouds, Obon floating lanterns, Día de los Muertos marigolds and candles.
9. **A Four Seasons room** in the Earth and nature wing: one scene cycling spring, summer, autumn and winter (foliage, light, weather, sky), plus the science of axial tilt.
6. **All progress is stamped Week of December 30, 2026.**
   - The December 23 entry stays as last week's record.
   - "Read 23 December 2026" source dates stay, because they are true.
   - Ask the user if they meant moving last week's 81 lines too.

## Where we are now

**Festive scenes: done and gated.** Built on R1 part 1 (`93a4667`).

- **New `lll3d-src/festive.js`,** exposed as `LLL3D.festive(canvas, kind)`. Each festival room gets a living 3D diorama on a round museum plinth, drawn with the R1 pipeline:

  | Kind | Pages | Scene |
  |---|---|---|
  | christmas | christmas-characters, christmas-songs | Snow village; snow settles as it falls (starts at 35%, full in about 60 s); twinkling tree |
  | halloween | halloween | Fog, flickering jack-o'-lanterns, orange moon |
  | lunar | lunar-new-year | Red lantern strings, fireworks |
  | midautumn | mid-autumn-festival | Full moon, rising lanterns, mirrored pond (High tier) |
  | holi | holi | Colour powder clouds, petals |
  | obon | obon | Tōrō nagashi lanterns drifting on a river, yagura with lanterns |
  | muertos | dia-de-los-muertos | Ofrenda with candles, marigold path, papel picado |
  | hanukkah | hanukkah | Menorah lit for a random night (candles added from the right, shamash raised), dreidels |
  | diwali | world-festivals | Diyas, rangoli, fireworks |

- **Page loader `lll-festive.js` and `lll-festive.css`:**
  - inserts the section after the hero and lazy-loads `lll3d.js`;
  - Pause button;
  - "illustrated scene, not to scale" note;
  - hidden without WebGL.
  - Both generators (`scripts/t33p3/prep_festivals.py` and `prep_christmas.py`) include it, and both were re-run.
  - Christmas data changed only by four stray-space-before-hyphen fixes ("novel -styled" → "novel-styled").
- **Gate:**
  - rebuild rc=0;
  - fest3d renders of all 10 pages, 0 page errors (404s are the expected empty photo slots);
  - fest_check OK;
  - R1 renders OK;
  - walk OK;
  - pw_all 296/0;
  - pw_campus 74/0.
- **Zip:** `dist/lazer-learning-lab-T33-P3e.zip`.

**R2 inventory (next):**
- The only walkable 3D pages are these 10. All but the zoo use the flat generic `defaultRoom()`:

  | Page | Room script |
  |---|---|
  | airport-terminal.html | airport-terminal.js |
  | michelin.html | station-michelin.js, station-michelin-hall.js |
  | gallery.html | station-hall.js |
  | library.html | station-hall.js |
  | in-memoriam.html | station-garden.js |
  | musicals.html | musicals-playbill.js |
  | study-room.html | study-room.js |
  | exam.html | (to confirm) |
  | time-machine.html | station-scale.js, station-timenpc.js |

- Each room names its objects with positions (for example, the airport has shop, desk, booth, gate, exit, board, plaque, landmark and jewel).
- R2 gives each room an `opts.scene3d(ctx)` builder that models those objects as real 3D in the same places, so gameplay is unchanged and every room is unique:
  - **Airport:** check-in counters, glowing departure boards, gate seating, an airliner beyond the glass, a baggage carousel.
  - **Michelin:** a dining room with chandeliers and an open kitchen.
  - **Gallery:** framed works, plinths, skylights.
  - **Library:** stacks, green lamps, ladders.
  - **In Memoriam:** a memorial garden.
  - **Musicals:** a theatre with a proscenium stage and seats.
  - **Study room and Exam:** a study hall.
  - **Time Machine:** a clockwork lab with a portal ring.

## Files worked on

**Country outlines (done)**
- `scripts/t34/extract_ne.py`: one-off Natural Earth extract.
- `scripts/t34/ne_country_extract.json.gz`: 195 countries; 1:50m, or 1:10m for 39 small ones.
- `scripts/t34/gen_country_shapes.py`: writes `country-shapes-data.js` (about 340 KB; 126 KB gzipped).
- `lll-country-shape.js` and `lll-country-shape.css`: the figure.
- `fieldnotes.js`: The Land of … uses the outline.
- `research-log.html`: loads the outline files.

**Australia fix (done)**
- `scripts/t34/fix_world_au.py` changed `world-map-data.js`.
- `AU` had held Ashmore and Cartier Islands, so Australia was missing from the Conquerors and animal-atlas maps, and animal ranges named "Ashmore and Cartier Is.".

**Reveal fix (done)**
- `lll-universal.js`: the T12 reveal threshold went from 0.12 to 0.
- Figures below the first screen never revealed in current Chrome, because a clip-path makes the visible ratio 0. Halloween now 5/5 revealed; the research log reveals.

**Landscape slots (done)**
- `qa/build-photo-manifest.py` drops the 195 `country-xx-landscape.jpg` slots.
- The manifest now has 43,572 slots. It also gained about 168 festival figure slots, so the net drop is only 27.

**Photo tool (done)**
- `tools/add_photos.py` is standalone; run it from the unzipped site folder. It:
  - matches by file name;
  - converts and resizes (needs Pillow for PNG/WebP);
  - turns photos upright;
  - strips EXIF/GPS (a pure-Python fallback works without Pillow);
  - never overwrites unless `--overwrite`;
  - updates the Photo Checker counts and the image index;
  - `--list-needed` writes a CSV of empty slots;
  - records non-matching and unreadable photos in the manifest as `uploadsInvalid`.
- Tested on a scratch copy. Ship it beside the zip, not inside the site.

**What's New**
- `data.js`, top entry Week of December 30: three new lines (outline, Australia, reveal fix).
- Add lines for the camera fix and the Invalid list once they are verified.

**Applied in `9f02699`** (formerly drafts in the scratchpad)
- `keyroute.js`: append to `lll-universal.js`. It routes the keyboard to the on-screen `canvas[data-walk]`.
- `photo-checker-invalid.js`: copy to the site root and add `<script defer src="photo-checker-invalid.js">` to `photo-checker.html`.
- `lll3d-src/lll3d.js` (edited, not built). Rebuild with `NODE_PATH=$S/l3d/node_modules $S/l3d/node_modules/.bin/esbuild lll3d-src/lll3d.js --bundle --minify --format=iife --target=es2019 --legal-comments=eof --outfile=lll3d.js`. The edits:
  - ←→ and Q/R turn smoothly while held;
  - A/D step aside;
  - W/S and ↑↓ walk;
  - Shift runs;
  - the hint text is updated;
  - `cv.dataset.walk = '1'`.
  - The committed bundle was verified byte-identical to a HEAD source build, so the rebuild is safe.
- Still to add `data-walk` (plus the same router) to:
  - `explorer-roam.js` (2D fallback);
  - `lll-campus-walk.js` (campus walk);
  - check `zoo-walk.js`.

## What failed or is unverified

- **Tested only on a software GPU (SwiftShader).** Real-GPU performance on phones and integrated graphics has not been measured; adaptive easing is the safety net.
- **Snow is outdoor-only (the zoo).** The 2D campus walk has no snow yet; it needs a 2D snowfall plus a roof and ground accumulation overlay.
- **Planar reflections on water tanks looked bad,** opaque mirrors hiding the animals, so they were removed. Tanks use caustics instead.
- **Blender side (AO bake, displacement, procedural materials in the `t16`/`t21` renders):** not started.
- **Festive scenes:** each one is a diorama section on its festival page; the 3D walkable rooms get no festival dressing yet (except zoo snow).
- **Four Seasons room:** not started.
- **A "Multiple instances of Three.js" console warning** appears on `animals.html`. The bundle holds one copy of three; the warning is harmless and not caused by R1.

## What comes next

1. Finish this batch: the gate, then apply the drafts, rebuild `lll3d.js`, verify walking with Playwright (key press with no click), run the gate, commit, push, zip, and write a report.
2. **R2: real 3D builds for every walkable room (user, 24 Dec).** No flat rooms: today every explorer room (the airport, Michelin and others) is the generic `defaultRoom()` in `lll3d-src/lll3d.js`, which lays the room's 2D drawing on the floor and raises a few blocks. Every walkable room must be built as real 3D (architecture, furniture, props and characters), each one unique. The 25 explorer rooms list is in `explorer-roam.js` callers.
2. **R1 render pipeline, the rest** (part 1 done; see above). Still to do: festive environments for each festival, campus-walk snow in 2D, the Four Seasons room, Blender re-renders. The original R1 list:
   - ambient occlusion (SAO or N8AO pass) and planar reflections (three's Reflector) on floors and water;
   - procedural textures (noise-based wood, stone and fabric generated in the engine) and displacement on terrain and rocks;
   - alpha-masked foliage and crowds (alphaTest), and texture-splatted terrain (a blend shader over 3 or 4 materials);
   - aquarium: animated caustics projected on the floor and the glass, plus volumetric god-rays (a light-shaft pass);
   - deep-sea: emissive and bioluminescent materials with bloom, and particle plankton;
   - Blender: AO bake, displacement, procedural materials in `props.py`/`rooms.py` re-renders.
   - Keep the toy-diorama look and respect reduced motion and low-end devices (a quality toggle).
2. **Sports Arena, phased.** Impeccable Experience mode, inside the Night-Lit Toy Museum world.
   - **S1:** a three.js stadium engine; procedural bowl, crowd, flyover, seat picking and seat-view preview; football watch (current rosters from the athlete registry, random result, clear notice) and play (control the player who has or is nearest the ball, pass/shoot/switch).
   - **S2:** basketball, tennis, boxing (choose renowned fighters).
   - **S3:** racing: F1, NASCAR, MotoGP, cycling.
   - **S4:** chess, Olympics, the rest.
3. **Room reform** in audit order, using Impeccable critique, polish and bolder per wing.
4. **Backlog:**
   - Sports parity.
   - Destinations metrics.
   - The 5-stage exploded slider.
   - Planet Zoo terrain.
   - WebAudio.
   - People profiles.
