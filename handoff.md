# Handoff

Read this first, then `CLAUDE.md`, `PRODUCT.md` and `DESIGN.md`. `README.md` is a history log: where it disagrees with this file, this file wins. Rewrite this file after every response.

## Goal
A museum website for students and families that feels made by a professional studio. **No flat graphics in any walkable room**: every one is real 3D and different from the others. Rich, sourced data in every room, and no guessing.

## Where everything is
| What | Where |
|---|---|
| **The project (attach this to the new chat)** | GitHub `growlithe08-gif/lazer-learning-lab`, private, branch `main` |
| The same project inside a cloud session | `/home/user/lazer-learning-lab` |
| The website zip for Netlify Drop | `dist/lazer-learning-lab-T36.zip`. Not kept on GitHub; rebuild it with `python3 qa/tools/mkzip.py T36` |
| The curators' `.jpg` photos | Only on the user's computer. They are never in GitHub or the zip. `tools/add_photos.py` puts them in place |
| Old copy, do not use | `/home/user/lazer`. Its only unsaved work (Blender sources) was moved into this repo on 24 Dec |

The zip is the finished website only. It leaves out `qa/`, `scripts/`, `lll3d-src/`, `.claude/` and the `.md` files, so do not develop from it.

Main folders: `assets/3d/` (3D models), `lll3d-src/` (3D engine source, bundled into `lll3d.js`), `room3d-*.js` (one file per 3D room), `scripts/` (builders), `qa/` (checks), `qa/tools/` (room and page testers, zip maker), `qa/blender/` (model sources), `registry/`, `wrestling/`, `ufc/`, `rules/` (sports data).

## Where we are now
25 Dec 2026. What's New lines go under "Week of December 30, 2026" (`data.js`, `PATCH_NOTES[0]`). 296 pages, 21 wings, 5 districts. Every walkable station room is now 3D.

## The user's brief of 24 Dec (tick when verified)
1. [x] **Gallery**: stone and timber halls, plinths, framed bays, velvet stanchions, staffed reception, spotlights.
2. [x] **Library**: arched bookcases, rolling ladders, brass lamps, staffed checkout, open lecterns.
3. [x] **Names.** The headline is the known name; "Birth / legal name" shows inside the card only when it differs. Done on the shared search cards, wrestling roster, People registry, Makers and Moments.
4. [x] **Search.** `lll-room-search.js` on 53 sports, motorsport and music rooms; `people.html` has its own box with the same aliases. "Hulk Hogan", "Terry Bollea", "Bruno Mars" and "Peter Gene Hernandez" each open the right card.
5. [x] **Makers of the Moment**: night garden with 4 sculpted monuments, candles and full cards (`makers.html`).
6. [x] **Moments in the Making**: "One Second Before", 13 tables with two states each (`moments.html`).
7. [ ] **93 Musicals dossiers.** Done: the story is told once, Act II and one-act shows sit behind a spoiler switch, scene captions describe staging only, and the song map lists singers for @@SONG@@ of 93 shows. Still to write, from the articles, in our own words: longer acts (now about 60 words each), the four beats of one-act shows, the dramatic shift each song drives, and revision notes (Anything Goes 1934 vs 1962 and 1987).
8. [x] Candles: sparks rise when one is lit, and fireflies stay with lit candles.
9. [x] **Universal design (25 Dec):** one furniture kit for every 3D room; only the theme differs. The rule is in `DESIGN.md`. Noise on every material, secondary action, glow and lighting are in the engine, so every room has them.

Checks for every item: every spot reachable from the start, labels fade near the camera, hint never overlaps a button, WASD and orbit without a click, 1280 and 375 px, 0 JS errors, 0 sideways overflow, none of the banned phrases, `python3 scripts/rebuild_all.py --checks`, commit, push, zip.

## What changed on 25 Dec
- `assets/3d/museum.glb` (28 models) replaces the separate benches, lamps, trees, tables and plants of 13 rooms. `lll3d-src/std.js` places them.
- **The glow pass had never run:** its line sat inside a comment in `r1.js`. Fixed, with highlights rolled off so only lamps glow.
- New surface noise for cloth, clay, paint, fur, gold and floors; metal reflections; a soft rim light; wind that also moves the ink outline (`lll3d-src/outline.js`).
- New character movement (`lll3d-src/pose.js`) and a speed ramp for the explorer.
- The zoo's street lamps and benches had been planned but never placed in 3D; they are now.
- About 4,900 repeated stock sentences removed from the Makers and Moments archives.

@@CHECKS@@

## What failed, or is not verified
- **Real devices:** everything was tested with a software graphics card. Speed and heat on real phones and laptops are unknown.
- **Makers cards:** 793 people, about 300 with text of their own; the rest show facts only (dates, places, role).
- **Animals** of related species share a body plan; they are stylised.
- **Names:** @@NAMES@@
- **Room dioramas on ordinary pages** are pre-rendered pictures from the older Blender props (`qa/blender/t16/props.py`), not yet from the new kit.
- **The full suite** `qa/run-all.sh` (about 35 minutes) was not run for this build.

## Fix and improve next, in this order
1. **Finish item 7:** write the longer dossiers. Articles are fetched with `scripts/t35/fetch_musicals.py`, singers built with `scripts/t35/build_songmap.py <folder>`.
2. **Re-render the page dioramas and the 21-wing campus** with the shared kit, so pictures and 3D rooms match.
3. **Sourced text for the thin Makers cards.**
4. **Page weight.** `f1.html` loads 5.5 MB from 178 files, the football league rooms 4.9 MB from 167; the middle page loads 1.1 MB from 74. Bundle shared scripts and load data only when needed. `photo-checker.html` loads 18.9 MB, but it is a curator tool.
5. **Test on a real phone and laptop** with the user, then tune the Low, Balanced and High settings.
6. **A fresh audit** of every wing: design, accessibility, data gaps, dead links, repeated text. Report the findings ranked before changing anything large.
7. **Tidy the workflow:** make one command run every gate in parallel; retire old `qa/build-*.py` files that would overwrite good data.
8. **Backlog:** Sports Arena (watch mode with a random, clearly labelled result and seat view; play mode; football first), Four Seasons room, campus-walk snow, Blender re-render of the campus for 21 wings, room reform (wings 10, 2, 1, 20, 17, 18), sports rooms up to NASCAR/F1 standard, destinations data, exploded views, zoo terrain, sound, more People profiles.

## Decisions to keep
- **Makers:** one month at a time. No garden place for perpetrators of mass atrocity (Hitler, Eichmann, bin Laden, Stalin, Lenin, Mao, Sinwar, Manson); they stay in the list below it.
- **Moments:** its archive holds birthdays of living people, so the room uses its own 13 researched breakthroughs in `moments-before-data.js`. Fleming is 3 Sep 1928, not 28 Sep (a later retelling).
- **Names:** a legal name that only adds middle names (John Felix Anthony Cena) is hidden but searchable. Wikidata has Hulk Hogan as "Terry Eugene Bollea"; his Wikipedia article says Terry Gene Bollea, so use Gene.
- Models are never 1:1 and the site says so. Do not recreate specific existing games.
- Leave alone: terms, privacy and cookies pages; "names read 9 December 2026" in `data.js`; the Dec 9 changelog order; "Republic of Singapore"; the 195-country research; "Read 23 December 2026" source dates.

## Problems already solved: do not redo
- **Room froze after earning a trophy:** `lllx:change` rebuilt the explorer without its shadow. The explorer is rebuilt only when their look changes.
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
- **Shared kit:** edit `qa/blender/build_museum.py`, run it with the bpy environment, look at it with `qa/tools/sheet.py museum out.png`.
- **Name lists:** `python3 scripts/t35/build_names.py` after either Wikidata fetcher. Birth names of transgender and non-binary people are left out on purpose.
- **Older name fetcher:** copy `scripts/t35/names-cache/` to a scratch folder, then `python3 scripts/t35/fetch_names.py prio.txt enwiki.jsonl`. It resumes. Wikipedia and Wikidata limit speed: on a 429 wait 62–65 s, and never change the user agent.
- **Firecrawl** ran out of credits on 24 Dec. Use web search until it is topped up.
