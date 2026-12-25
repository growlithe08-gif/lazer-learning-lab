# Handoff

Read this first, then `qa/briefs/2026-12-25-user-briefs.md` (the user's latest briefs, word for word), `CLAUDE.md`, `PRODUCT.md` and `DESIGN.md`. `README.md` is an old log: where it disagrees with this file, this file wins. Rewrite this file after every response.

## Goal
A museum website for students and families that feels made by a professional studio. **No flat graphics in any walkable room.** One set of shared models everywhere; only the theme differs, and every room gets the same effort. Rich, sourced data, and no guessing.

## Where everything is
| What | Where |
|---|---|
| **The project** | GitHub `growlithe08-gif/lazer-learning-lab`, private, branch `main`; in a cloud session `/home/user/lazer-learning-lab` |
| Last zip sent to the user | `dist/lazer-learning-lab-T33-P3g.zip` (24 Dec). **Nothing from 25 Dec is in a zip yet.** Make one: `python3 qa/tools/mkzip.py T36` |
| Curators' `.jpg` photos | Only on the user's computer |
| Old copy, do not use | `/home/user/lazer` |

## Where we are now
25 Dec 2026. The user said stop, so work is paused between two jobs: the shared-kit batch is finished and pushed; **the zoo, campus and Atrium briefs have not been started in code.** What's New lines go under "Week of December 30, 2026" (`data.js`, `PATCH_NOTES[0]`).

## Files we are working on now
- Finished: `lll3d-src/{std,pose,outline,r1,room,lll3d}.js`, `qa/blender/build_museum.py`, `room3d-*.js`, `lll-room-search.js`, `people.js`, `musicals.js`, `scripts/t35/*`.
- Next to change: `zoo-walk.js`, a new `qa/blender/build_zoo.py`, `lll-campus-walk.js`, `city-walk.html`, `city-isometric.html`, `index.html`, `beam-guide.js`, `beam-server/`.

## What changed on 25 Dec
- **One furniture kit** (`assets/3d/museum.glb`, 28 models) in all 13 walkable 3D rooms. The rule is in `DESIGN.md`.
- **The glow pass had never run:** its line sat inside a comment in `r1.js`. Fixed, and highlights roll off so only lamps glow.
- Surface noise on every material, metal reflections, rim light, wind in leaves, new character movement (`pose.js`), and furniture you cannot walk through.
- The zoo's street lamps and benches stand in 3D for the first time.
- **Search and names:** one search box on 53 sports, motorsport and music rooms, and aliases on `people.html`. "Hulk Hogan", "Terry Bollea", "Bruno Mars" and "Peter Gene Hernandez" open the right card. Birth names of transgender and non-binary people are left out on purpose.
- About 4,900 repeated stock sentences removed from the Makers and Moments archives; Wikidata facts added.
- **Musicals:** the story is told once, the ending sits behind a spoiler switch, and singers are listed for 52 of 93 shows.
- Candles send up sparks and keep fireflies.

## What was checked
- 296 pages at 1280 and 375 px: 0 JavaScript errors, 0 sideways overflow. 294 pages searched for leaked file names: 0 found. File integrity: 0 problems.
- Campus and wing pages: 74 checked, 0 bad.
- Every spot in all 13 walkable rooms can be reached from the start, including all 3,110 zoo plaques (in the current layout).
- Search box on 53 pages at both widths; 12 name searches plus 2 on the People page, all correct. All 93 musicals open with a spoiler switch and a song list.
- Movement measured with and without reduced motion.

## What failed, or is not verified
- **The zoo is wrong at its core** (user, 25 Dec, and they had sent reference photos on 17 Dec). Pens mix animals that would kill each other: Jaguar with Malayan Tiger; Lions with Cheetah and a house cat. Up to 15 animals share a plot of 8.75 by 5.6 units, behind simple fences, and the booths are plain huts.
- **Bug found, not fixed:** the `HANG` pattern in `zoo-walk.js` matches parts of names, so Bat-Eared Fox, Sloth Bear, Wombat and Numbat hang from branches.
- Speed on real phones and laptops is unknown; everything ran on a software graphics card. The High setting was not looked at after the 25 Dec engine changes.
- Musicals: 93 longer dossiers, song-by-song dramatic shifts and revision notes are not written. 54 of 93 articles are fetched (`scripts/t35/musicals-articles`); the fetcher resumes. *Mame* and *The Lion King* did not parse.
- Names: Wikidata nicknames and pseudonyms are only partly fetched; `scripts/t35/fetch_wikidata_names.py` resumes from `scripts/t35/names-cache/wd`.
- Makers cards: 793 people, about 300 with text of their own.
- Room pictures on ordinary pages still come from the older Blender props, not the new kit.
- `qa/run-all.sh` (about 35 minutes) was not run.

## What comes next, in this order
The full wording is in `qa/briefs/2026-12-25-user-briefs.md`; follow that, not this summary.

1. **Zoo** (the user is most unhappy with this one). Planet Zoo-style gate, plaza and detailed booths; boardwalk; habitats two to three times larger with curved edges and three zones each; no predator with prey; barriers to suit the animal; mossy textures; crowd, animal and water sounds.
2. **Campus.** Call the page "Campus Walk" everywhere. Make it a large campus with hills, slopes and ponds. **Campus Map** becomes isometric, each district in its own colour with its wings highlighted, after the four reference maps.
3. **Grand Atrium** (`index.html`): orient a new visitor in five seconds; 5 district cards; the 21 doors grouped under them; one utility row.
4. **Beam:** retrieval index from the Lab's own data, grounded answers with room links, 50-prompt test on live mock and static fallback. No API keys in client files.
5. **Gallery** after the Louvre, **Library** after Admont Abbey, **Musicals theatre** in three zones, then the other rooms: airport, Michelin, Makers, Study Room, Exam Hall, Time Machine.
6. **Zeus-standard research** for every room's records, captioned photo slots, and the model-scale notice on every room plaque and footer.
7. **Release gate and zip.** The new brief also excludes `AWARDS-30-PROVISIONAL-FULL-DATASET.json` and `.csv`, and `MISSING-COUNTRY-PHOTOS-MANIFEST-2026-11-23.csv`; add them to `qa/tools/mkzip.py`.
8. Then the older backlog: longer musicals, page weight (`f1.html` 5.5 MB), real-device test, Sports Arena, Four Seasons room, campus snow, re-rendered page dioramas.

### Zoo plan already worked out
- **References the user sent on 17 Dec:** sweeping timber canopy on steel posts; stone and brick archway with iron gates; a gate topped with animal silhouettes; mossy rock walls, planters and boardwalk; sunken habitats with cliffs, water, logs and glass viewing bays. The images are in the session transcript, not in the repo.
- **3,110 plaques in 799 pens today.** Group by a compatibility key instead of body shape. Alone: big cats, bears, wild canids, primates, birds of prey, crocodilians, sharks, whales, meat-eating dinosaurs, predatory fish and birds. Together: grazers (3 species), small songbirds and waders (4), penguins (3), rays, peaceful fish (5), plant-eating dinosaurs (2), dog breeds (3). Insects, frogs, snakes and lizards: a terrarium house with one glass case per species.
- **Plot widths in px** (depth 520, now 225): grazers and giants 1040, big predators 880, pools 860, tanks 620 to 1120, aviaries 760, terrarium houses 150 per case, small mammals 480. Streets 190 wide, avenues 180.
- **To dig moats:** drop the ground slabs to y = -3.2, give streets and filler ground 3.2-high blocks, and let each built habitat make its own floor, trench and water. Distant plots stay a simple block until the explorer is near.
- Put Rainforest and Savanna on either side of the plaza, so the first walk leads straight to tigers and grazers.
- Sounds have to be generated with WebAudio (no sound files), start after the first key or tap, and have an off switch.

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
