# Handoff

Read this first, then `CLAUDE.md`, `PRODUCT.md`, `DESIGN.md` and the user's briefs, saved word for word in `qa/briefs/`. `README.md` is an old log; where it disagrees with this file, this file wins. Rewrite this file after every response.

## Goal
A museum website for students and families that feels made by a professional studio. No flat graphics in any walkable room. One set of shared models everywhere; only the theme differs, and every room gets the same effort. Rich, sourced data, and no guessing.

## Where everything is
| What | Where |
|---|---|
| Project | GitHub `growlithe08-gif/lazer-learning-lab`, private, branch `main`; in a cloud session `/home/user/lazer-learning-lab` |
| Newest zip | `lazer-learning-lab-T39b.zip` (25 Dec 2026). It replaces every earlier zip. `dist/` is not in git: rebuild with `python3 qa/tools/mkzip.py <tag>` |
| Curators' `.jpg` photos | Only on the user's computer |
| Old copy, do not use | `/home/user/lazer` |

## Where we are now
T39 is finished, and T39b adds three small fixes. **Next is Airport and Hangar; nothing of it has been built.** The user chose it ahead of the sports simulators.

| Batch | What is done |
|---|---|
| T37 | Zoo, Grand Atrium, Beam's retrieval, shared furniture kit |
| T38 | Campus Walk, Campus Map, 21 wing entrances, Beam server security, policy page |
| T39 | Questboard (21 wings, 263 rooms), World Museum, Library, Musicals theatre, 4,182 athletes restored |
| T39b | T39 plus the museum source for the Terracotta Army's paint, the photo-counter fix and a faster Mythology page |

## Files we are working on now
None are half-finished. Main files of the latest work:
- **Questboard:** `immersive-questboard.js` reads `campus-map.js` and `room-hooks.js`. Short room names: `NAV_NAMES` in `scripts/campus_map.py`.
- **World Museum:** `room3d-gallery.js`, `station-hall.js` (cards and spots, shared with the Library), `gallery-works-data.js`, `gallery-world-paintings.js`, `qa/blender/build_gallery_works.py` -> `assets/3d/gallery.glb`.
- **Library:** `room3d-library.js`. **Theatre:** `room3d-theatre.js`, `musicals-playbill.js`, `musicals.css`.
- **Athlete names:** `scripts/t35/fetch_mul_labels.py`, `fetch_mul_titles.py`, `merge_mul_labels.py`, then `build_names.py`.

For the queued Meteor Showers work: `cosmos-meteor-showers.html` and `cosmos-meteor-showers-data.js` (a generated table with no radiant constellation yet), built by `scripts/t33p3/prep_wing01.py`. Room order is in `scripts/campus_map.py`, hooks in `scripts/room_hooks.py`.

## What changed in the latest response
- Only this file: a section on which plugins to use for research and design. The T39b zip is unchanged. The items below are from the response before.
- The Terracotta Army card now says only what National Museums Liverpool states (lacquer, bright paint showing rank, traces surviving), with a visible link. The list of exact colours, which came only from a travel site, is gone.
- **Photo counter bug fixed** (`qa/build-photo-manifest.py`): every rebuild added the same 168 wonder and airline slots again, so the site said 47,118 photo slots. There are 15,660, unchanged by a second rebuild, and no slot was lost. The two list files went from about 33 MB to 11 MB.
- **World Mythology loads faster:** about 11 seconds to 2 on the test machine. Its 324 cards hold about 32,000 elements; cards off screen now wait (`mythology-archive.css`).
- All three are in What's New.
- The newest brief is saved in `qa/briefs/2026-12-25-airport-first-meteor-rings-brief.md`.
- This file is rewritten, and a new zip is built.

## What was checked
All on 25 Dec 2026.
- **Every page, run from the unpacked T39b zip:** 296 pages at 1280 and 375 px, 0 JavaScript errors, 0 sideways overflow. One page, Mythology, timed out once at 1280 px, which led to the speed fix above. After that sweep only Mythology's stylesheet, `data.js` (one What's New line) and generated files changed. Mythology was then rechecked at both widths: no errors, no overflow, cards open.
- `rebuild_all.py --checks`: every step passed before that last fix (integrity 0 problems, public-slot leaks 0, competitions OK). After it, the rebuild, the integrity check and the slot check on the changed pages passed again.
- **Terracotta card:** text and link show at both widths. **Photo checker:** reads 15,660 at both widths.
- **Reachable from the start point:** museum 102 of 102, library 18 of 18, theatre 15 of 15.
- **Zip:** 5,540 files, `index.html` at the root, none damaged, every file identical to the project, no keys or personal details, no broken links to local files.
- **Checked for T39 and not run again, because nothing they cover changed:** Campus Walk 88 of 88 reachable, all 13 walkable rooms without errors, security 26 of 26, Beam 50 of 50 (mock provider) and 50 of 50 offline, name search, Questboard.

## What failed, or is not verified
- **Speed on real phones and laptops is unknown.** Everything ran on a software graphics card. Campus Walk draws 590 to 790 objects on Low; the Zoo about 1,700 on Low and 2,000 on Balanced beside the tiger moat. High was not looked at.
- **Live Beam** has only run against a mocked AI provider. `BEAM_SERVER_URL` in `beam-config.js` is empty, so the site runs the offline guide.
- **Contact address:** `policy.html` (`id="project-contact"`) still shows `corrections@[your-domain]`. The owner replaces it before launch.
- About 960 people in the sport lists have no name in any shared Wikidata label, so they are counted but not listed.
- `netlify/functions/beam.mjs` expects a `beam-knowledge.json` that is not shipped. Nothing calls it and it is not in the zip.
- Musicals: 93 longer dossiers and revision notes are not written; 54 of 93 articles are fetched. Makers: 793 people, about 300 with text of their own.
- `qa/run-all.sh` (about 35 minutes) was not run.

## What comes next, in this order
Follow the full wording in `qa/briefs/`, not this summary. Ask before starting each batch.

1. **Airport and Hangar** (`2026-12-25-airport-hangar-sports-briefs.md`, first section): 15 hub airports, each after its real building, researched first; planes, tanks and ships with the five-stage Build Process / Exploded View slider, focal lighting and idle motion.
2. **Wing 01:** Meteor Showers in the Zeus profile layout (nine showers, parent body, peak date, ZHR, speed, radiant, interactive zenith-hour sky dome, captioned figure under each paragraph), and a new bonus room, Planetary Rings and Shepherd Moons (`2026-12-25-airport-first-meteor-rings-brief.md`).
3. **Sports simulators:** Watch and Play modes, one sport at a time; then the eight-rule profile-card audit.
4. **Other rooms:** Michelin, Makers and Moments, Study Room, Exam Hall, Time Machine.
5. **Zeus-standard research** for every room's records, with captioned photo slots.
6. **Backlog:** longer musicals, page weight (`f1.html` 5.5 MB), real-device test, Sports Arena, Four Seasons room, campus snow, re-rendered page dioramas.

What's New lines go under "Week of December 30, 2026" (`data.js`, `PATCH_NOTES[0]`).

## Decisions to keep
- **Wings:** the names in `campus_map.py` win over the brief. 15 is a projector beam on a statuette, 19 a racing line under start lights, 20 crimson drapes; movable type is in Wing 08.
- **District accents:** I `#2E6F73`, II `#3B5E8C`, III `#8C6A3E`, IV `#7A3E48`, V `#3F6E52`. Chip text stays in the lighter district colour, because the accents are too dark to read on navy.
- **Theatre:** only staging text is shown there; the plot and its spoiler switch stay on the show's page.
- **Makers:** one month at a time. No garden place for perpetrators of mass atrocity (Hitler, Eichmann, bin Laden, Stalin, Lenin, Mao, Sinwar, Manson); they stay in the list below it.
- **Moments:** 13 researched breakthroughs in `moments-before-data.js`, not the archive of living people's birthdays. Fleming is 3 Sep 1928.
- **Names:** a legal name that only adds middle names is hidden but searchable. Hulk Hogan is Terry Gene Bollea. Birth names of transgender and non-binary people are left out on purpose.
- **F1:** Mercedes' 2026 total is 736, checked against formula1.com.
- Models are never 1:1 and the site says so. Do not recreate specific existing games.
- Leave alone: terms, privacy and cookies pages; "names read 9 December 2026" in `data.js`; the Dec 9 changelog order; "Republic of Singapore"; the 195-country research; "Read 23 December 2026" source dates.
- The user declined to provide the Netlify token and the Perplexity key. Never ask again.

## Problems already solved: do not redo
- **Room froze after a trophy:** the explorer is rebuilt only when their look changes.
- **Black sky far out:** the sky dome follows the camera. **Navy sky:** any custom ShaderMaterial needs `userData.outlineParameters = { visible: false }`.
- **Navy patches on open models:** draw both sides and switch their ink line off.
- **Camera inside furniture:** use `camBox` (it may be a function). **Roofs blocking the view:** push an invisible box to `k.occluders`.
- **Floating horizontal rods:** `cyl()` takes the base height, so a rod turned with `rz` needs `y - length / 2`.
- **Raked floors:** check the tilt direction; the theatre's was backwards.
- **Action button without gold:** use `var(--lx-gold,#d8b46a)`.
- **`eval` is blocked** by the site's security policy; it hid 351 anatomy parts.
- **New page without header or footer styling:** the automatic checks miss this. Look at a screenshot of its top and bottom.
- **`campus_text.py`** rewrites "nine wing" phrases even in comments.
- **Wikidata:** many names are only under the shared "mul" label; always read it as well as English.
- **Photo counts that grow by themselves:** `build-photo-manifest.py` starts from its own last output. It now keeps one row per path.
- **Dictionary:** never write the full output of `qa/t25/build-dict.js`; it would change 220 animal entries.

## Plugins and tools for research and design
- **Research:** Firecrawl (`firecrawl_search`, then `firecrawl_scrape`; `alexandria_library_search` for structured data; the research tools for papers), plus Wikidata SPARQL and the Wikipedia API from scripts. If a call needs a provider's terms accepted, give the user the link and stop.
- **Design, in this order:** Impeccable (direction and critique), Figma (a board, only for a new look), Emil Kowalski's design-engineering skill (motion and polish), unslop (page text), Playwright (proof at 1280 and 375 px). The user's briefs and `DESIGN.md` win over any plugin's own taste.
- Used once: Taste Skill lite (backdrops), Meshy (guidance only; no key, models come from Blender), Director (storyboard). Available but not called in the logged session: 21st.dev, Frontend Design, the Design plugin, deep-research.

## How to work
Run from the project folder. Split slow checks into parallel parts, but do not run the full rebuild beside a page sweep on a 4-core machine.

**Setup**
- Server: `python3 -m http.server 8798 --bind 127.0.0.1`, then `export NODE_PATH=$(npm root -g) S=<folder for screenshots>`.
- 3D engine: `npm install three@0.170.0 esbuild@0.24.0` in a scratch folder, then `NODE_DIR=<that folder> bash scripts/build_lll3d.sh`.
- Blender models: Python 3.11 with `bpy` 5.0.1. Museum models `qa/blender/build_gallery_works.py`, shared kit `qa/blender/build_museum.py`, Makers and Moments `qa/blender/build_rooms_t35.py makers moments`. Preview with `qa/tools/sheet.py <kit> out.png`. Two-point tubes need a POLY spline or they export empty.

**Making a 3D room**
- `room3d-*.js` supplies `scene3d(k)`, `solids3`, `bounds3`, `mood`, `camPitch`, `camDist`, `camBox`, `start`; its `station-*.js` passes them to `X.Roam.create`.
- Units: x = (px - W/2) / 40, z = (py - H/2) / 40. `k.kit('name')` loads `assets/3d/name.glb`.
- `ctx.shot(pos, look)` holds the camera on a seat or exhibit. Also `opts.minPitch`, `opts.block3`, spot option `noTag`.

**Checks** (all in `qa/tools`)
- One room: `node qa/tools/room_accept.js makers.html mk-cv 375`. All 13: `allrooms.js <prefix> [names]`.
- Every spot reachable: `reach.js "<page>?gl=force&gfx=low&season=off#<canvasId>"` (without `gl=force` it times out), `reach3.js` for museum, library and theatre, `zoo_reach.js`, `campus_reach.js`.
- Pictures: `room.js "<page>?gl=force&gfx=balanced&season=off" <canvasId> <name> "x,y,yaw,pitch,dist;…"`.
- Every page at 1280 and 375 px: `pw_all.js out.txt <part> <of>`, in three parts.
- Others: `questboard_check.js`, `security_check.js`, `beam50.js live|static`, `names_check.js`, `wing_frames.js`, `campus_map_frames.js`.

**Release order:** `scripts/t33p3/gen_table_rooms.py` if table rooms changed, `scripts/rebuild_all.py --checks` (about 6 minutes), `pw_all.js`, campus checks, commit, push, `qa/tools/mkzip.py <tag>`.

**Other**
- After changing `campus3d.js`, retake the map pictures: `campus_shots.js`, then `campus_pack.py`. Plan: `scripts/campus_map.py` -> `scripts/build_campus.py`.
- Edit Beam's retrieval only in `beam-rag.js`; the builder copies it into the worker.
- Wikipedia: 20 introductions per call, categories through the Wikidata Query Service, or Firecrawl (has credits). On a 429 wait 62 to 65 seconds; never change the user agent.
