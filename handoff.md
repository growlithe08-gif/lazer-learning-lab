# Handoff

Read this first, then `CLAUDE.md`, `PRODUCT.md`, `DESIGN.md` and the user's briefs, saved word for word in `qa/briefs/`. `README.md` is an old log; where it disagrees with this file, this file wins. Rewrite this file after every response.

## Goal
A museum website for students and families that feels made by a professional studio. No flat graphics in any walkable room. One set of shared models everywhere; only the theme differs, and every room gets the same effort. Rich, sourced data, and no guessing.

## Where everything is
| What | Where |
|---|---|
| Project | GitHub `growlithe08-gif/lazer-learning-lab`, branch `main` (GitHub reports it as **public**; only the owner can change that); in a cloud session `/home/user/lazer-learning-lab` |
| Newest zip | `lazer-learning-lab-T40.zip` (25 Dec 2026). It replaces every earlier zip. `dist/` is not in git: rebuild with `python3 qa/tools/mkzip.py <tag>` |
| Curators' `.jpg` photos | Only on the user's computer |
| Old copy, do not use | `/home/user/lazer` |

## Where we are now
**The first Airport and Hangar batch is finished (T40):** 3 of the 15 airports have halls modelled on their real buildings, and 6 machines stand in a walkable hangar. The user asked for airports three at a time, so the other 12 are open. Ask before starting more.

| Batch | What is done |
|---|---|
| T37 to T38 | Zoo, Grand Atrium, Beam's retrieval, Campus Walk and Map, 21 wing entrances, security |
| T39, T39b | Questboard, World Museum, Library, Musicals theatre, athlete names, photo counter, Mythology speed |
| T40 | Airport: Changi (Jewel), Heathrow T5, Haneda T3, working check-in, security and gates. Hangar: walkable hall, six machines, build slider, take-apart slider, sourced cards |

## Files we are working on now
None are half-finished.
- **Airport:** `airport-halls-data.js` (sourced facts), `room3d-airport-halls.js` (roof, floor and landmark per hub, plus the booths all hubs share), `room3d-airport.js`, `airport-terminal.js/.html`, `airport-explorer.css`. A new hub needs an entry in the first two files.
- **Hangar:** `hangar-hall-data.js` (cards), `room3d-hangar.js` (hall and models), `hangar-hall.js` (page logic), `hangar.html/.css`, `hangar.js` (the older catalogue of 183), `assets/hangar/*.webp` (card pictures, rendered from the hall).
- **Next briefs:** `qa/briefs/2026-12-25-every-room-briefs.md` (Study Room, Exam Hall, Wings 01 to 06, room by room, each with a "+1" room) and the plugin order for each.

## What changed in the latest response
- **Airport:** three halls after the real buildings, each with a card where every fact links to its source. In all hubs: check-in or kiosk issues a dated boarding pass (kept in the browser session), security must come before the gate, and the gate opens Departures. X-ray belt, banners and radar move, and stand still under reduced motion.
- **Hangar:** Boeing 747-400, F-16C, B-52H, CH-47F, M1A2 and USS Iowa in five bays, a gravel plinth and a water basin. Slider 1: Blueprint, Clay, Materials, Details, Lighting. Slider 2: labelled parts move apart.
- **Hangar cards:** identity, role, maker, figures, dated history, sources, and "Where accounts differ" where they do. A chart shows the true lengths.
- **Hangar catalogue:** lines that said "Not published" or "Not applicable" are gone; useful text beside them stays. Chinook engine power corrected to 4,777 shp each (Boeing). The page's wing label said Wing 04; it is Wing 12.
- The toy-style line is in both pages' footers. What's New has four new lines.

## What was checked
All on 25 Dec 2026, on the final files unless noted.
- **Every page:** 296 pages at 1280 and 375 px, 0 JavaScript errors, 0 sideways overflow. Two small fixes to the Airport and Hangar pages came during that sweep (a hidden button, button text colour); both pages were then rechecked at both widths and passed.
- **Rebuild and gates:** every rebuild step ok, integrity 0 problems, photo-label leaks 0 on 294 pages, unlinked photos 0, competitions OK.
- **Reachable from the start point:** all 15 airports (Changi 20 of 20, the others 19 of 19 each) and the Hangar 7 of 7.
- **Boarding flow at both widths:** the gate refuses before security, accepts after it, and only then does the Fly button appear.
- **Hangar:** all six cards at both widths; sliders by script and keyboard; reduced motion; walking after "Back to walking"; no-WebGL version. Every machine was looked at in several stages and apart, but not every machine at every stage.
- **Catalogue:** 61 of 183 machine pages and 61 comparisons opened, no "Not published" or "Not applicable" left.
- **All 14 walkable rooms** open without errors on Balanced. Three timed out when four 3D rooms loaded at once and passed when rerun. The airport page before this work stalls the same way beside a second room.

## What failed, or is not verified
- **12 airports still share the older general hall:** they have the new booths, not a building of their own.
- **Haneda differs from the brief:** the brief asks for a timber-and-steel vaulted hall. The architects describe a white hanging roof over a cobalt floor, with the timber in the Nihonbashi bridge and Edo Koji. The model follows the architects.
- **B-52H, Chinook and Iowa cards are shorter:** Wikipedia kept answering 429, so they rest mostly on official pages.
- **The catalogue gives 1952 as the B-52's first flight;** the Air Force page says the B-52A flew in 1954. Left as it was: the earlier date may be the prototype, and this needs a source.
- **Impeccable's launcher did not run** ("Permission denied"), so its critique was done by hand.
- **Speed on real phones and laptops is unknown.** Everything ran on a software graphics card. Campus Walk draws 590 to 790 objects on Low; the Zoo about 1,700 on Low and 2,000 on Balanced beside the tiger moat. High was not looked at.
- **Live Beam** has only run against a mocked AI provider. `BEAM_SERVER_URL` in `beam-config.js` is empty, so the site runs the offline guide.
- **Contact address:** `policy.html` (`id="project-contact"`) still shows `corrections@[your-domain]`. The owner replaces it before launch.
- About 960 people in the sport lists have no name in any shared Wikidata label, so they are counted but not listed.
- `netlify/functions/beam.mjs` expects a `beam-knowledge.json` that is not shipped. Nothing calls it and it is not in the zip.
- Musicals: 93 longer dossiers and revision notes are not written; 54 of 93 articles are fetched. Makers: 793 people, about 300 with text of their own.
- `qa/run-all.sh` (about 35 minutes) was not run.

## What comes next, in this order
Follow the full wording in `qa/briefs/`, not this summary. Ask before starting each batch. **Open question for the user:** does this list come first, or the newer room-by-room briefs (Study Room, Exam Hall, Wings 01 to 06)?

1. **Airports, batch 2:** three more hubs, researched first; then more hangar machines if wanted.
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

- **Global CSS overrides button text colours:** a pressed state needs `!important`. **Photo frames:** `lll-smart-fit.js` sets their width inline (329 px on desktop); fit the figure to it.
- **`rebuild_all.py --checks` seems stuck:** it is the slot check loading every page in turn. Run `rebuild_all.py`, then `qa/check-no-public-slots-dom.js 8798 <pages>` in four parts.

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
- One room: `node qa/tools/room_accept.js makers.html mk-cv 375`. All 14: `allrooms.js <prefix> [names]`.
- Every spot reachable: `reach.js "<page>?gl=force&gfx=low&season=off#<canvasId>"` (without `gl=force` it times out), `reach3.js` for museum, library and theatre, `zoo_reach.js`, `campus_reach.js`.
- Pictures: `room.js "<page>?gl=force&gfx=balanced&season=off" <canvasId> <name> "x,y,yaw,pitch,dist;…"`.
- Every page at 1280 and 375 px: `pw_all.js out.txt <part> <of>`, in three parts.
- Others: `questboard_check.js`, `security_check.js`, `beam50.js live|static`, `names_check.js`, `wing_frames.js`, `campus_map_frames.js`.

**Release order:** `scripts/t33p3/gen_table_rooms.py` if table rooms changed, `scripts/rebuild_all.py --checks` (about 6 minutes), `pw_all.js`, campus checks, commit, push, `qa/tools/mkzip.py <tag>`.

**Other**
- After changing `campus3d.js`, retake the map pictures: `campus_shots.js`, then `campus_pack.py`. Plan: `scripts/campus_map.py` -> `scripts/build_campus.py`.
- Edit Beam's retrieval only in `beam-rag.js`; the builder copies it into the worker.
- Wikipedia: 20 introductions per call, categories through the Wikidata Query Service, or Firecrawl (has credits). On a 429 wait 62 to 65 seconds; never change the user agent.
