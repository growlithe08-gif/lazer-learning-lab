# Handoff

Read this first, then `CLAUDE.md`, `PRODUCT.md`, `DESIGN.md` and the user's briefs, saved word for word in `qa/briefs/`. `README.md` is an old log; where it disagrees with this file, this file wins. Rewrite this file after every response.

## Goal
A museum website for students and families that feels made by a professional studio. No flat graphics in any walkable room. One set of shared models everywhere; only the theme differs, and every room gets the same effort. Rich, sourced data, and no guessing.

## Where everything is
| What | Where |
|---|---|
| Project | GitHub `growlithe08-gif/lazer-learning-lab`, branch `main` (GitHub reports it as **public**; only the owner can change that); in a cloud session `/home/user/lazer-learning-lab` |
| Newest zip | `lazer-learning-lab-T42.zip` (25 Dec 2026). It replaces every earlier zip. `dist/` is not in git: rebuild with `python3 qa/tools/mkzip.py <tag>` |
| Curators' `.jpg` photos | Only on the user's computer |
| Old copy, do not use | `/home/user/lazer` |

## Where we are now
**Wing 01 Room 01, The Solar System, and its companion room are finished (T42).** The user answered "Keep wings and start": the site keeps its 21 wings, and new rooms go into the wing with the same subject. The next batch waits for the user's go-ahead.

| Batch | What is done |
|---|---|
| T37 to T38 | Zoo, Grand Atrium, Beam's retrieval, Campus Walk and Map, 21 wing entrances, security |
| T39, T39b | Questboard, World Museum, Library, Musicals theatre, athlete names, photo counter, Mythology speed |
| T40 | Airport: Changi (Jewel), Heathrow T5, Haneda T3, working check-in, security and gates. Hangar: walkable hall, six machines, build slider, take-apart slider, sourced cards |
| T41 | Study Room (12 carrels, check-in timer, flashcards, comparison with notes, progress shelf) and Exam Hall (24 desks, papers from the site's tables, marking, history); 15 new Wing 06 briefs filed |
| T42 | The Solar System rebuilt as a walkable orrery (Wing 01 Room 01 and Wing 15 Room 01 briefs merged) and a new room, Orbits, Gaps and the Frost Line, as Wing 01 Room 02 |

## Files we are working on now
None are half-finished.
- **Solar System:** `solar-system.html`, `solar-system.js`, `solar-data.js` (33 profiles, 43 mission dates, history, people, debates, sources), `room3d-orrery.js`.
- **Orbits, Gaps and the Frost Line:** `solar-orbits.html`, `solar-orbits.js`, `kirkwood-data.js` (1,620 real asteroid distances), `room3d-orbits.js`.
- **Shared by both:** `solar-kepler.js` (planet places 1800 to 2050 from JPL elements), `room3d-globes.js` (painted globes, rings, lumpy bodies; reuse these for later astronomy rooms), `solar-room.css`, plus the T41 kit (`room3d-quiet.js`, `quiet-panel.js`, `quiet-rooms.css`).
- **Profile pictures:** `assets/solar/*.webp`, made by `node scripts/t42/shoot_globes.js` from the room's own models. Each profile also has a `solar-<id>.jpg` photo slot (33, listed for the curators).
- **Next briefs, in the order received:** `2026-12-25-every-room-briefs.md` (Wing 01 to Wing 06 Room 12), `2026-12-25-wing06-rooms-13-27-briefs.md`, `2026-12-25-wings06-19-table-landing-briefs.md` (Wing 06 Room 27 onward, At the Table, vinyl, wrestling, landing page). All in `qa/briefs/`.

## Open questions for the user
1. **Go-ahead for the next batch.** Suggested: Wing 01 Room 02 in the briefs, The Milky Way, with its companion room.
2. **Mathematics** (17 in the new briefs) has no wing on the site. Where should it go?
3. **Briefs that are missing or cut off:** Wing 06 Rooms 28 and 29 (never sent); Wing 13 Room 07 (its start is missing); Street Food, Hawker Craft & High-Heat Wok Cookery (stops at "Global street-food and high-heat traditions:"); Wrestling "Alignment Roles & In-Ring Archetypes" (named in the numbering brief, never sent).

## Where the new briefs' rooms go (decided: keep the 21 wings)
08 stays 08; 09 stays 09; 10 music to Wing 20; 11 arts to 14; 12 physics and 13 chemistry to 02; 14 biology to 03 and 11; 15 astronomy to 01; 16 Earth to 10; 18 engineering to 12 and 04; 19 humanities to 08, 13, 17 and 21. Merge topics that already have a room (Periodic Table, National Dishes, Mythology, Languages). Never overwrite the rooms now in those slots.

## New rules from these briefs
- **No "bonus" or "+1" labels anywhere on the site.** Companion rooms are ordinary rooms, numbered in one unbroken run within their wing. The site has no such label today.
- The landing page lists all 21 wings, and opening a wing plays a calm 380 to 440 ms transition (instant under reduced motion). The older version of that brief says Wings 01 to 19 and 225 rooms; the site has 21 wings and 264 rooms, and the last brief also says 21.
- The regional wrestling gallery goes inside the existing wrestling room. No new wing for it.

## What changed in the latest response
- **The Solar System:** a brass orrery with every planet in its real direction for any day from 1950 to 2049; four scale modes (readable, true distances, true sizes, logarithmic); play, speed, day by day, and 43 mission dates with a blinking beacon; class filter. Around it: eight globes on tilted stands, cases for dwarf planets, moons, and asteroids and comets, three spacecraft, a wall of true sizes and a floor line of true distances. Saturn comes apart. 2D view shows the planets too.
- **Below it:** search, 33 profiles and six astronomers, a comparison that marks only the larger figure, the weight and jump lab (W = m × g, 20 worlds), history from Babylon to Newton, five open questions.
- **Corrected:** Haumea's gravity 0.40 to 0.35 m/s² and Makemake's 0.50 to 0.40 (JPL).
- **Orbits, Gaps and the Frost Line:** a live tilted ellipse with sliders for e, i, Ω and ω and eight real presets; twelve equal-area slices; the asteroid chart with the 3:1, 5:2, 7:3 and 2:1 gaps; a movable frost line; five published frost-line estimates; a model of the six elements that comes apart.
- Curator and room picture for the new room rendered with `bpy` 5.3.1 (works on Python 3.13).
- What's New has five new lines.

## What was checked
All on 25 Dec 2026.
- **Every page:** 297 pages at 1280 and 375 px, 0 JavaScript errors, 0 sideways overflow.
- **Gates:** rebuild ok, integrity 0 problems, photo-label leaks 0 (static, and in the browser on 295 pages), unlinked photos 0, competitions OK.
- **Both new rooms at both widths:** every profile opened with no blank or broken value, search (including a name in Devanagari), mission dates, play and pause, comparison, weight lab, orbit presets, all four gaps, frost line. Every control under the rooms is 44 px or taller. Text contrast at least 4.5:1.
- **Walking:** works without a click; all 16 and 5 stops can be reached. Reduced motion holds the orbit still. The 2D view was opened.
- **Planet places** were compared with known events (see the limits below). Kepler periods agree with the listed years to within 1%.

## What failed, or is not verified
- **Orbits are simple two-body sums.** The planets matched a known equinox, the Mars opposition of October 2020 and Pluto in July 2015. Halley's Comet is right near its 1986 return and drifts decades away from it; it is shown only from 1950 to 2050.
- **Trojan, Kuiper Belt and Oort Cloud dots** are illustrations. Asteroid-belt dots use real distances but evenly spread directions.
- **Three dates rest on Wikipedia alone or with one other page:** Venera 7, Mariner 9, Hayabusa's return. JAXA's own feature page gives July 2010 for Hayabusa where other sources give 13 June.
- **Some wings lean on few sets of data** (Wing 16 has two), so their papers are less varied. All 21 wings still filled a 40-question paper with no repeats when tested.
- **Terms questions** ("Which term does this describe?") exist for nine wings only.
- **Impeccable's launcher did not run** in the T40 batch ("Permission denied"), so critique was by hand again. Figma was not used.
- **12 airports still share the older general hall.** Haneda follows its architects (white hanging roof), not the brief's timber vault.
- **The catalogue gives 1952 as the B-52's first flight;** the Air Force page says the B-52A flew in 1954. Needs a source.
- **Speed on real phones and laptops is unknown.** Everything ran on a software graphics card. High graphics was not looked at.
- **Live Beam** has only run against a mocked AI provider. `BEAM_SERVER_URL` in `beam-config.js` is empty, so the site runs the offline guide.
- **Contact address:** `policy.html` (`id="project-contact"`) still shows `corrections@[your-domain]`. The owner replaces it before launch.
- About 960 people in the sport lists have no name in any shared Wikidata label, so they are counted but not listed.
- `netlify/functions/beam.mjs` expects a `beam-knowledge.json` that is not shipped. Nothing calls it and it is not in the zip.
- Musicals: 93 longer dossiers and revision notes are not written; 54 of 93 articles are fetched. Makers: 793 people, about 300 with text of their own.
- `qa/run-all.sh` (about 35 minutes) was not run.

## What comes next, in this order
Follow the full wording in `qa/briefs/`, not this summary. Ask before starting each batch.

1. **Wing 01 Room 02 in the briefs, The Milky Way,** then the other room-by-room briefs, in the order above, each with its companion room. The landing page brief comes last, because its room counts depend on the rest.
2. **Wing 01:** Meteor Showers in the Zeus profile layout (nine showers, parent body, peak date, ZHR, speed, radiant, interactive zenith-hour sky dome, captioned figure under each paragraph), and a new bonus room, Planetary Rings and Shepherd Moons (`2026-12-25-airport-first-meteor-rings-brief.md`).
3. **Sports simulators:** Watch and Play modes, one sport at a time; then the eight-rule profile-card audit.
4. **Other rooms:** Michelin, Makers and Moments, Time Machine.
5. **Airports:** three more hubs at a time (12 left), then more hangar machines if wanted.
6. **Zeus-standard research** for every room's records, with captioned photo slots.
7. **Backlog:** longer musicals, page weight (`f1.html` 5.5 MB), real-device test, Sports Arena, Four Seasons room, campus snow, re-rendered page dioramas.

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

- **Light paper on a dark page:** site rules force `main p`, `main h3` and class-less buttons to pale text with `!important`. Give buttons a class and set paper ink with `!important`; check contrast by number.
- **`reach.js` needs `?gl=force`** in the page name, or it times out.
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
