# Handoff

Read this first, then the briefs word for word in `qa/briefs/` (`2026-12-25-user-briefs.md` and `2026-12-25-airport-hangar-sports-briefs.md`), `CLAUDE.md`, `PRODUCT.md` and `DESIGN.md`. `README.md` is an old log: where it disagrees with this file, this file wins. Rewrite this file after every response.

## Goal
A museum website for students and families that feels made by a professional studio. **No flat graphics in any walkable room.** One set of shared models everywhere; only the theme differs, and every room gets the same effort. Rich, sourced data, and no guessing.

## Where everything is
| What | Where |
|---|---|
| **The project** | GitHub `growlithe08-gif/lazer-learning-lab`, private, branch `main`; in a cloud session `/home/user/lazer-learning-lab` |
| Last zip sent to the user | `dist/lazer-learning-lab-T37.zip` (25 Dec): zoo, Atrium, Beam and everything before them |
| Curators' `.jpg` photos | Only on the user's computer |
| Old copy, do not use | `/home/user/lazer` |

## Where we are now
25 Dec 2026. Three briefs are done: **Wildlife Zoo, Grand Atrium, Beam**. The page is called "Campus Walk" everywhere. Nothing has been started from the campus, museum/library/theatre, airport and hangar, or sports simulator briefs. What's New lines go under "Week of December 30, 2026" (`data.js`, `PATCH_NOTES[0]`).

## Files we are working on now
- Zoo: `zoo-walk.js` (plan, who shares a home, booths, search), `zoo-scene3d.js` (3D grounds and habitats), `zoo-sound.js`, `qa/blender/build_zoo.py` -> `assets/3d/zoo.glb`.
- Atrium: `index.html`, `atrium-night.css`, `beam-welcome.js`, `qa/blender/t16/campus_night.py`.
- Beam: `beam-rag.js`, `qa/lib-beam-rag.js` (called by `qa/build-beam-crosswing.js`), `beam-rag/*.json`, `beam-server/worker.js`, `lab-assistant.js`, `beam-guide.js`.
- Next to change: `lll-campus-walk.js`, `city-walk.html`, `city-isometric.html`.

## What changed on 25 Dec
- **Zoo:** timber conservatory gate, plaza, four booths with keepers (the ticket booth prints a session pass), boardwalk to a sunken pond, tram, zone boards. 13 kinds of habitat, 13 units deep and 6 to 30 wide: moats, ha-ha ditches, underwater glass, timber bays, aviaries, lit cases. `homeOf()` in `zoo-walk.js` decides who shares a home. Generated sound with a switch.
- **Atrium:** night campus render, one headline, two short paragraphs, three buttons, five district cards, doors grouped under the same districts, one utility row, everything else folded into "More ways to explore". The induction dialog opens only from its replay buttons. No curator or Beam bubble opens by itself there, nor any Beam bubble on phones.
- **Beam:** retrieval over 1,196 passages and 20,756 people, matched by public, legal, ring or former name. The site and the server worker use the same retrieval code. If nothing matches, Beam says so. Links to newer rooms had been silently dropped; fixed. A request for a missing `beam-knowledge.json` is gone.
- **Engine:** the sky follows the camera, far spots and residents are not drawn, new moss-on-rock and flagstone surfaces, and every 3D room carries the "not 1:1 with real life" line; so does every footer.
- **Awards:** the all-programme search reads the same 30 files as the single programmes, so the raw 16 MB dataset is no longer shipped.
- Earlier on 25 Dec: shared furniture kit, glow fix, room search with aliases, musicals told once with a spoiler switch.

## What was checked
- **296 pages at 1280 and 375 px: 0 JavaScript errors, 0 sideways overflow.** Five pages timed out in the crowded sweep and passed when rerun alone. `mythology.html` takes about 11 s to finish loading; the others about 3 to 4 s.
- `rebuild_all.py`: every step passed. Integrity 0 problems, public-slot leaks 0, unlinked photos 0, competitions OK. The page scan for leaked file names found none on the public pages; its one hit is `photo-checker.html`, the curators' own tool, which lists file names on purpose.
- **Zoo:** 1,472 habitats, 3,089 animals, 0 hunters, apes, bears or crocodilians sharing a home. All 3,114 plaques, booths and keepers can be reached from the gate. Walking works without a click, all four booths open, the pass prints, sound starts and stops; 1280 px and 375 px, with and without reduced motion. The page still opens without WebGL.
- **Atrium:** nothing floats over the headline or buttons at 1280x800, 375x812 and 375x667; buttons are 50 px tall; Ask Beam opens Beam.
- **Beam:** 50 of 50 prompts on the server worker (mock provider) and 50 of 50 on the offline guide in a browser.
- All 13 walkable 3D rooms open without errors after the engine changes. Campus and wing pages: 0 bad.

## What failed, or is not verified
- **Live Beam** has only run against a mocked AI provider. `BEAM_SERVER_URL` in `beam-config.js` is empty, so the site runs the offline guide. No key is in any client file.
- **Speed on real phones and laptops is unknown.** Everything ran on a software graphics card: the zoo needs about 1,700 draw calls on Low and 2,000 on Balanced beside the tiger moat. High was not looked at.
- **Registry gaps found:** Kareem Abdul-Jabbar is missing from the NBA list, and Dwayne "The Rock" Johnson is in People but not in the wrestling registry.
- **Two figures disagree:** Mercedes' 2026 constructors' total is 734 on the season page (news sources, 6 December) and 736 in the F1DB databank.
- Zoo: 1,472 habitats make a very long walk; the trams and search are the practical way round. "Q/E turn" from the briefs is Q and R in the engine, because E is "use".
- Musicals: 93 longer dossiers and revision notes are not written; 54 of 93 articles fetched. Makers: 793 people, about 300 with text of their own.
- `qa/run-all.sh` (about 35 minutes) was not run.

## What comes next, in this order
Follow the full wording in `qa/briefs/`, not this summary.

1. **Campus Walk and Campus Map**: a hilly campus with slopes and ponds; the map isometric, each district in its own colour with its wings highlighted, after the four reference maps.
2. **Museum** after the Louvre, **Library** after Admont Abbey, **Musicals theatre** in three zones.
3. **Airport and Hangar**: 15 hubs, each after its real building (research first); booths; bays for aircraft, tanks and ships; five-stage exploded view.
4. **Sports simulators**: Watch and Play modes, one sport at a time; the eight-rule profile-card audit.
5. **Other rooms**: Michelin, Makers and Moments, Study Room, Exam Hall, Time Machine.
6. **Zeus-standard research** for every room's records with captioned photo slots.
7. Older backlog: longer musicals, page weight (`f1.html` 5.5 MB), real-device test, Sports Arena, Four Seasons room, campus snow, re-rendered page dioramas.

### Campus findings
- `city-walk.html` and `city-isometric.html` both draw a flat pre-rendered picture through `lll-campus-walk.js`; neither is real 3D. `island.js` and `city3d.js` are loaded by no page.
- The 21 wing buildings exist as Blender sources (`qa/blender/t16/buildings21.py`, `campus21.py`); district colours are in `campus-map.js`. The 3D engine already walks on hills through `groundY`, as in the Makers garden.
- Idea: build one terrain scene and use it for both, with the map as an isometric picture of it plus clickable pins, so phones without 3D still get it.
- The four campus reference images were sent on 25 Dec 04:14 UTC: road map with numbered pins, isometric block map with colour accents, illustrated college quads, wooded campus with a river.

## Decisions to keep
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
- **Order for a release:** `python3 scripts/t33p3/gen_table_rooms.py` if table rooms changed, `python3 scripts/rebuild_all.py --checks`, `qa/check-no-public-slots-dom.js 8798 <pages>` in three parts, `pw_all.js`, campus, commit, push, zip.
- **3D engine:** `NODE_DIR=<folder with three@0.170.0 and esbuild@0.24.0> bash scripts/build_lll3d.sh`. A new session must `npm install` those two in a scratch folder first.
- **Blender models:** a Python 3.11 environment with `bpy` 5.0.1, then `python qa/blender/build_rooms_t35.py makers moments`.
- **A 3D room:** `room3d-*.js` supplies `scene3d(k)`, `solids3`, `bounds3`, `mood`, `camPitch`, `camDist`, `camBox`, `start`; its `station-*.js` passes them to `X.Roam.create`.
- **All 3D rooms in one go:** `node qa/tools/allrooms.js <prefix> [names]`; movement: `node qa/tools/motion.js`; zoo reachability: `node qa/tools/zoo_reach.js`; names and search: `node qa/tools/names_check.js` and `... pages 0 3`.
- **Zoo:** `node qa/tools/zoo_reach.js` (every plaque and booth), `node qa/tools/zoo_pens.js` (who shares a home). Preview the kit by rendering it in Blender; two-point tubes need a POLY spline or they export empty.
- **Beam:** `node qa/tools/beam50.js [live|static] [-v]`, 50 prompts. Edit retrieval only in `beam-rag.js`; the builder copies it into the worker.
- **Night campus:** `T16_BLEND=x.blend python qa/blender/t16/render_all.py campus` (about 8 minutes), then `T16_OUT=out python qa/blender/t16/campus_night.py x.blend`.
- **Shared kit:** edit `qa/blender/build_museum.py`, run it with the bpy environment, look at it with `qa/tools/sheet.py museum out.png`.
- **Name lists:** `python3 scripts/t35/build_names.py` after either Wikidata fetcher. Birth names of transgender and non-binary people are left out on purpose.
- **Older name fetcher:** copy `scripts/t35/names-cache/` to a scratch folder, then `python3 scripts/t35/fetch_names.py prio.txt enwiki.jsonl`. It resumes. Wikipedia and Wikidata limit speed: on a 429 wait 62–65 s, and never change the user agent.
- **Firecrawl** ran out of credits on 24 Dec. Use web search until it is topped up.
