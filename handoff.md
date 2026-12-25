# Handoff

Read this first, then the briefs word for word in `qa/briefs/` (`2026-12-25-user-briefs.md`, `2026-12-25-airport-hangar-sports-briefs.md`, `2026-12-25-campus-wings-security-briefs.md`), `CLAUDE.md`, `PRODUCT.md` and `DESIGN.md`. `README.md` is an old log: where it disagrees with this file, this file wins. Rewrite this file after every response.

## Goal
A museum website for students and families that feels made by a professional studio. **No flat graphics in any walkable room.** One set of shared models everywhere; only the theme differs, and every room gets the same effort. Rich, sourced data, and no guessing.

## Where everything is
| What | Where |
|---|---|
| **The project** | GitHub `growlithe08-gif/lazer-learning-lab`, private, branch `main`; in a cloud session `/home/user/lazer-learning-lab` |
| Last zip sent to the user | `dist/lazer-learning-lab-T38.zip` (25 Dec): Campus Walk, Campus Map, wing entrances, security and policy, and everything before them |
| Curators' `.jpg` photos | Only on the user's computer |
| Old copy, do not use | `/home/user/lazer` |

## Where we are now
25 Dec 2026. Done: **Wildlife Zoo, Grand Atrium, Beam** (T37) and **Campus Walk, Campus Map, 21 wing entrances, security and policy** (T38). Not started: museum/library/theatre, airport and hangar, sports simulators. Ask before starting the next batch. What's New lines go under "Week of December 30, 2026" (`data.js`, `PATCH_NOTES[0]`).

## Files we are working on now
- **One source for the campus:** `scripts/campus_map.py` (wings, districts, Deans, accents, trails) -> `scripts/build_campus.py` -> `campus-map.js` and `campus-map-places.js`. Never type a wing name or room count by hand.
- **Campus Walk:** `campus3d.js` (terrain, paths, pond, buildings), `campus-walk-page.js` (people, doors, place list), `city-walk.html`, `qa/blender/build_campus_kit.py` -> `assets/3d/campus.glb`. Without WebGL it falls back to `lll-campus-walk.js`.
- **Campus Map:** `campus-map-page.js`, `campus-map.css`, `assets/campus-map/`, `city-isometric.html`. The pictures are photographs of the 3D campus: after changing `campus3d.js`, retake them with `qa/tools/campus_shots.js`, then `qa/tools/campus_pack.py`.
- **Wing entrances:** `wing-scenes.js` (21 scenes); breadcrumb in `lab-wing-wayfinding.js`; hook, "Room NN of MM" and previous/next in `wing-entry.js`.
- **Security:** `_headers`, `beam-server/worker.js`, `policy.html`.
- Next to change: see "What comes next".

## What changed on 25 Dec
- **Campus Walk:** a real 3D campus on a hill: terraces, stone steps, ramps, koi pond and bridge, canteen, Library forecourt, bicycle racks, signposts. 21 Wing Directors at their doors, 5 District Deans at their archways, Beam at the start.
- **Campus Map:** isometric picture of that campus. A district button or click lights only that district in its accent, dims the rest, zooms in and lists its wings and rooms. Search finds wings, rooms and people.
- **District accents:** I `#2E6F73`, II `#3B5E8C`, III `#8C6A3E`, IV `#7A3E48`, V `#3F6E52` on map ground, roof trim, active filter and room chip borders. Chip text keeps the lighter district colour, because the accents are too dark to read on navy.
- **Wing entrances:** one scene per wing of about 1.1 s, skipped by click or Esc, off for reduced motion and when staying inside the wing.
- **Security:** the Beam server takes its allowed sites from `ALLOWED_ORIGIN` (no `*`), caps request size and slows one address after 12 questions a minute. `policy.html` has the trademark, takedown, educational-scope and PDPA/GDPR sections.
- **Anatomy atlas bug fixed:** it used `eval`, which the site's own security policy blocks, so 351 parts would have been missing on the published site.
- **Old wording:** Beam, About, the curators page, the footer and "Leave the wing" still said nine wings or "the city"; they now say 21 wings and Campus Walk.
- **Campus Map page shell:** it had no site header, menu, Beam button or footer styling. The automatic checks do not see this: always look at a screenshot of the top and bottom of a new page.
- **Engine:** water surface, brick and stone textures, Q/E turn (E is "use" beside something), Reset camera button, pinch zoom.
- **Zoo:** timber conservatory gate, plaza, four booths with keepers (the ticket booth prints a session pass), boardwalk to a sunken pond, tram, zone boards. 13 kinds of habitat, 13 units deep and 6 to 30 wide: moats, ha-ha ditches, underwater glass, timber bays, aviaries, lit cases. `homeOf()` in `zoo-walk.js` decides who shares a home. Generated sound with a switch.
- **Atrium:** night campus render, one headline, two short paragraphs, three buttons, five district cards, doors grouped under the same districts, one utility row, everything else folded into "More ways to explore". The induction dialog opens only from its replay buttons. No curator or Beam bubble opens by itself there, nor any Beam bubble on phones.
- **Beam:** retrieval over 1,196 passages and 20,756 people, matched by public, legal, ring or former name. The site and the server worker use the same retrieval code. If nothing matches, Beam says so. Links to newer rooms had been silently dropped; fixed. A request for a missing `beam-knowledge.json` is gone.
- **Engine:** the sky follows the camera, far spots and residents are not drawn, new moss-on-rock and flagstone surfaces, and every 3D room carries the "not 1:1 with real life" line; so does every footer.
- **Awards:** the all-programme search reads the same 30 files as the single programmes, so the raw 16 MB dataset is no longer shipped.
- Earlier on 25 Dec: shared furniture kit, glow fix, room search with aliases, musicals told once with a spoiler switch.

## What was checked
All on 25 Dec 2026, for the T38 zip.
- **296 pages at 1280 and 375 px: 0 JavaScript errors, 0 sideways overflow.** Repeated on the final files. `mythology.html` takes about 10 s to load, the slowest page seen.
- `rebuild_all.py --checks`: every step passed. Integrity 0 problems, unlinked photos 0, competitions OK, public-slot leaks 0. The one hit in the page-by-page scan is `photo-checker.html`, the curators' own tool, which lists file names on purpose.
- **Zip:** 5,526 files, 105.2 MB, no damaged entries, no missing page, script, style or picture, no keys or personal details. Main pages opened from the unzipped copy at both widths.
- **Campus Walk:** all 88 targets (doors, Directors, Deans, gateways, bridge, canteen) can be reached. Opens on a phone, with reduced motion, and without WebGL.
- **Campus Map:** whole campus and all five districts correct at both widths, search works.
- **Wing entrances:** 21 of 21 play in 1.06 to 1.25 s, none sticks, click and Esc skip in under 0.2 s, nothing drawn under reduced motion.
- **Security:** all 26 checks in `security_check.js` pass.
- **Beam:** 50 of 50 on the server worker (mock provider) and 50 of 50 on the offline guide.
- All 13 walkable 3D rooms open without errors. Campus and wing pages: 0 bad.

## What failed, or is not verified
- **Museum Questboard** (`immersive-questboard.html`) still uses nine old wings with old numbers (its Wing 02 is Time Machine, now Wing 13) and 27 rooms, while its headline says 21 wings. It needs rebuilding on the 21-wing plan and a new title.
- `netlify/functions/beam.mjs` still expects `beam-knowledge.json`, which is not shipped. Nothing on the site calls it and it is not in the zip.
- Campus Walk draws 590 to 790 objects and 1.3 to 1.6 million triangles on Low; its speed on real phones is unknown.
- **Live Beam** has only run against a mocked AI provider. `BEAM_SERVER_URL` in `beam-config.js` is empty, so the site runs the offline guide. No key is in any client file.
- **Speed on real phones and laptops is unknown.** Everything ran on a software graphics card: the zoo needs about 1,700 draw calls on Low and 2,000 on Balanced beside the tiger moat. High was not looked at.
- **Registry gaps found:** Kareem Abdul-Jabbar is missing from the NBA list, and Dwayne "The Rock" Johnson is in People but not in the wrestling registry.
- **Two figures disagree:** Mercedes' 2026 constructors' total is 734 on the season page (news sources, 6 December) and 736 in the F1DB databank.
- Zoo: 1,472 habitats make a very long walk; the trams and search are the practical way round. Q and E turn; beside a door, plaque or person E uses it instead.
- Musicals: 93 longer dossiers and revision notes are not written; 54 of 93 articles fetched. Makers: 793 people, about 300 with text of their own.
- `qa/run-all.sh` (about 35 minutes) was not run.

## What comes next, in this order
Follow the full wording in `qa/briefs/`, not this summary. A small job first: rebuild the Museum Questboard on 21 wings.

1. **Museum** after the Louvre, **Library** after Admont Abbey, **Musicals theatre** in three zones.
2. **Airport and Hangar**: 15 hubs, each after its real building (research first); booths; bays for aircraft, tanks and ships; five-stage exploded view.
3. **Sports simulators**: Watch and Play modes, one sport at a time; the eight-rule profile-card audit.
4. **Other rooms**: Michelin, Makers and Moments, Study Room, Exam Hall, Time Machine.
5. **Zeus-standard research** for every room's records with captioned photo slots.
6. Older backlog: longer musicals, page weight (`f1.html` 5.5 MB), real-device test, Sports Arena, Four Seasons room, campus snow, re-rendered page dioramas.

## Decisions to keep
- **Wing scenes that differ from the brief:** the brief's names for Wings 15, 19 and 20 are not the ones in `campus_map.py`, which won. 15 (Screen, Awards and Prizes) is a projector beam on a statuette, 19 (Motorsport) a racing line under start lights instead of shipping lanes, 20 (Music, Theatre and Performing Arts) crimson drapes. Movable type went to Wing 08.
- **Policy contact:** the takedown section holds a placeholder for a dedicated project address. The owner must supply one before public launch; never use their private email.
- **Makers:** one month at a time. No garden place for perpetrators of mass atrocity (Hitler, Eichmann, bin Laden, Stalin, Lenin, Mao, Sinwar, Manson); they stay in the list below it.
- **Moments:** its archive holds birthdays of living people, so the room uses its own 13 researched breakthroughs in `moments-before-data.js`. Fleming is 3 Sep 1928, not 28 Sep (a later retelling).
- **Names:** a legal name that only adds middle names (John Felix Anthony Cena) is hidden but searchable. Wikidata has Hulk Hogan as "Terry Eugene Bollea"; his Wikipedia article says Terry Gene Bollea, so use Gene.
- Models are never 1:1 and the site says so. Do not recreate specific existing games.
- Leave alone: terms, privacy and cookies pages; "names read 9 December 2026" in `data.js`; the Dec 9 changelog order; "Republic of Singapore"; the 195-country research; "Read 23 December 2026" source dates.

## Problems already solved: do not redo
- **Room froze after earning a trophy:** `lllx:change` rebuilt the explorer without its shadow. The explorer is rebuilt only when their look changes.
- **Black sky far from the centre:** the sky dome now follows the camera.
- **Navy patches on open models** (cliffs, leaves): draw both sides and switch their ink line off.
- **Navy sky:** the outline pass inked the sky dome. Any custom ShaderMaterial needs `userData.outlineParameters = { visible: false }`.
- **Camera inside bookcases:** use `camBox`. **Roofs blocking the view:** push an invisible box to `k.occluders`.
- **Arch interiors dark:** winding fixed in `build.js` `ext()`.
- **Horizontal rods floating:** `cyl()` takes the base height, so a rod turned with `rz` needs `y - length / 2`.
- **Start point inside furniture:** always run `reach.js`.
- **Action button without gold:** `--lx-gold` is undefined outside `.lllx`; use `var(--lx-gold,#d8b46a)`.
- **Dictionary 194 countries:** Turkey the country lost to the bird. Never write the full output of `qa/t25/build-dict.js`; it would change 220 animal entries.

## How to work
Run from the project folder.

- **Server:** `python3 -m http.server 8798 --bind 127.0.0.1`. Then `export NODE_PATH=$(npm root -g) S=<folder for screenshots>`.
- **One room:** `node qa/tools/room_accept.js makers.html mk-cv 375` (movement, errors, overflow, hint overlap).
- **Reachability:** `node qa/tools/reach.js "makers.html?gl=force&gfx=low&season=off#mk-cv"`. Other months: `PRE='LLL_MAKERS_GARDEN.build(6)'` in front. Without `gl=force` it times out.
- **Candle, card and lamp actions, reduced motion, no-3D view:** `node qa/tools/makers_moments_flow.js`.
- **Screenshots of a room:** `node qa/tools/room.js "<page>?gl=force&gfx=balanced&season=off" <canvasId> <name> "x,y,yaw,pitch,dist;…"`.
- **Every page at two widths:** `node qa/tools/pw_all.js out.txt`. **Campus:** `node qa/tools/pwc-1280-0.js` and its three siblings.
- **Slow checks:** `rebuild_all.py --checks` used to spend 16 minutes in the public-slot scan; that scan now runs in three parallel parts. Do not run it beside `pw_all.js` on a 4-core machine.
- **Order for a release:** `python3 scripts/t33p3/gen_table_rooms.py` if table rooms changed, `python3 scripts/rebuild_all.py --checks`, `qa/check-no-public-slots-dom.js 8798 <pages>` in three parts, `pw_all.js`, campus, commit, push, zip.
- **3D engine:** `NODE_DIR=<folder with three@0.170.0 and esbuild@0.24.0> bash scripts/build_lll3d.sh`. A new session must `npm install` those two in a scratch folder first.
- **Blender models:** a Python 3.11 environment with `bpy` 5.0.1, then `python qa/blender/build_rooms_t35.py makers moments`.
- **A 3D room:** `room3d-*.js` supplies `scene3d(k)`, `solids3`, `bounds3`, `mood`, `camPitch`, `camDist`, `camBox`, `start`; its `station-*.js` passes them to `X.Roam.create`.
- **All 3D rooms in one go:** `node qa/tools/allrooms.js <prefix> [names]`; movement: `node qa/tools/motion.js`; zoo reachability: `node qa/tools/zoo_reach.js`; names and search: `node qa/tools/names_check.js` and `... pages 0 3`.
- **Zoo:** `node qa/tools/zoo_reach.js` (every plaque and booth), `node qa/tools/zoo_pens.js` (who shares a home). Preview the kit by rendering it in Blender; two-point tubes need a POLY spline or they export empty.
- **Campus and wings:** `node qa/tools/campus_reach.js`, `campus_map_frames.js`, `wing_frames.js`, `security_check.js` (all in `qa/tools`).
- **Beam:** `node qa/tools/beam50.js [live|static] [-v]`, 50 prompts. Edit retrieval only in `beam-rag.js`; the builder copies it into the worker.
- **Night campus:** `T16_BLEND=x.blend python qa/blender/t16/render_all.py campus` (about 8 minutes), then `T16_OUT=out python qa/blender/t16/campus_night.py x.blend`.
- **Shared kit:** edit `qa/blender/build_museum.py`, run it with the bpy environment, look at it with `qa/tools/sheet.py museum out.png`.
- **Name lists:** `python3 scripts/t35/build_names.py` after either Wikidata fetcher. Birth names of transgender and non-binary people are left out on purpose.
- **Older name fetcher:** copy `scripts/t35/names-cache/` to a scratch folder, then `python3 scripts/t35/fetch_names.py prio.txt enwiki.jsonl`. It resumes. Wikipedia and Wikidata limit speed: on a 429 wait 62–65 s, and never change the user agent.
- **Firecrawl** ran out of credits on 24 Dec. Use web search until it is topped up.
