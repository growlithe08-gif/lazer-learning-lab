# Handoff

Read this first, then `CLAUDE.md`. Continue from here; do not compact. Rewritten after every response.

## Goal
A museum site that feels made by a professional studio. **No flat graphics in any walkable room**: every one is real 3D and different from the others. Rich, sourced data in every room.

## Where we are now
Phase R2 (real 3D rooms), 24 Dec 2026. What's New lines go under "Week of December 30, 2026".

Every walkable room is now 3D: airport, zoo, Michelin (2), Gallery, Library, In Memoriam, Musicals theatre, Study Room, Time Machine (2). Exam has no walkable room.

## The user's brief of 24 Dec, in order (tick when verified)
1. [x] built, final gate pending. **Gallery:** stone and warm timber, plinths, framed bays, velvet stanchions, a staffed reception and audio-guide desk, spotlights on featured works instead of flat light.
2. [x] built, final gate pending. **Library:** arched multi-tier bookcases, rolling ladders, warm brass table lamps, a staffed checkout counter, open folio lecterns.
3. [ ] **Names on every wrestler, boxer, athlete and artist card:** headline is the name the public knows (Hulk Hogan, Bruno Mars). "Birth / legal name: …" goes inside the card only when it differs. Never repeat the same name.
4. [ ] **Search:** every sports room has a working search bar; stage, ring, nickname, legal and earlier ring names all find the card ("Hulk Hogan" and "Terry Bollea"; "Bruno Mars" and "Peter Gene Hernandez").
5. [ ] **Makers of the Moment** as a sculpted night graveyard: Blender GLB kit of 4 monuments (stepped obelisk on tiered plinth; Gothic arch headstone with recessed bronze plate; slanted open-book lectern on a fluted pedestal; fluted column with a candle ledge), winding gravel paths, displaced mossy ground, wrought-iron gates, gnarled trees, low amber lanterns, drifting leaves. Walk up: place a lit candle and open the full card.
6. [ ] **Moments in the Making** as "One Second Before": a dark-pooled table per moment, one warm task lamp, one sculpted prop. State 1: confirmed date, place, unresolved problem. State 2: the lamp changes tone, the documented turning point, links to 2–3 rooms. Idle motion: steam, pendulum, lamp pulse.
7. [ ] **Checks for all of it:** flood-fill reachability from the start, labels fade near the camera, hint never overlaps a button, WASD without a click, orbit and zoom, 1280 and 375 px, 0 JS errors, 0 overflow, no "Not yet verified / Not yet established / Not on record", `python3 scripts/rebuild_all.py --checks`, commit, push, zip.
8. The user likes the candle lighting: build on it.

9. [ ] **93 Musicals dossiers:** the synopsis and the three featured scenes must never repeat the same summary.
   - Full synopsis. Two-act shows: Act I (setting, inciting incident, curtain hook), then Act II (consequences, climax, ending) inside a collapsible spoiler toggle. One-act shows: one arc (Opening, Escalation, Turning Point, Resolution).
   - Written in our own words, strictly from the English Wikipedia plot section. No invented scenes, no lyrics.
   - Song-to-Story Map: numbers in act order with character or singer and the dramatic shift each drives.
   - Revision note where a documented revision or revival changed book, score or staging (e.g. Anything Goes 1934 vs 1962 and 1987). Leave out any field the source does not cover.

**Zip rule:** files at the archive root; leave out `.claude/`, `qa/`, `scripts/`, `beam-server/`, `lll3d-src/`, `netlify/`, `.mcp.json`, internal `.md` files and `.jpg` files.

## Decisions made on 24 Dec (keep)
- **Makers of the Moment** (`makers.html`, `LLL_PEOPLE_ARCHIVE.makers`, 363 people who died): the garden shows one month at a time with a month picker. No candle garden place for perpetrators of mass atrocity (Hitler, Eichmann, bin Laden, Stalin and the like); they stay in the list below.
- **Moments in the Making** (`moments.html`): that archive holds birthdays of living people, so "One Second Before" uses its own 13 researched breakthroughs in `moments-before-data.js`; the birthday list stays below, unchanged.
- Dates used: Galileo 7 Jan 1610 Padua; Jenner 14 May 1796 Berkeley; Trevithick 21 Feb 1804 Penydarren; Champollion 14 Sep 1822 Paris; Foucault 8 Jan 1851 Paris (hmdb.org marker 178148); Mendeleev 6 Mar 1869 St Petersburg; Bell 10 Mar 1876 Boston; Röntgen 8 Nov 1895 Würzburg; Wrights 17 Dec 1903 10:35 Kill Devil Hills; Fleming 3 Sep 1928 London (not 28 Sep, a later retelling); Watson and Crick 28 Feb 1953 Cambridge; Bell Burnell 28 Nov 1967 Cambridge; Apollo 11 20 Jul 1969 20:17 UTC.
- **Names:** Wikidata called Hulk Hogan "Terry Eugene Bollea"; his article says Terry Gene Bollea, so the article wins. `scripts/t35/fetch_names.py` reads infoboxes one at a time (Wikipedia and Wikidata both rate-limit: wait 65 s on 429). Output so far is in the session scratchpad `names/`.
- A legal name is hidden when it only adds middle names to the headline (John Felix Anthony Cena), but it is still searchable.

## Files we are working on now
- `room3d-*.js`: one file per room set. Pattern: `opts.scene3d(k)` with `solids3`, `bounds3`, `mood`, `camPitch`, `camDist`, `camBox` (keeps the camera out of solid walls), `start`, passed to `X.Roam.create`.
- `lll3d-src/`: `build.js` (modelling), `room.js` (`k.room`: floors, flames, steam, walls that step aside, walkers, text cards), `creature.js`, `r1.js`, `lll3d.js`. Bundle: `NODE_DIR=<folder with three@0.170.0 and esbuild@0.24.0> bash scripts/build_lll3d.sh`.
- `qa/blender/build_rooms_r2.py` writes the GLB kits in `assets/3d/`.
- See a room headless: add `?gl=force&gfx=balanced&season=off`; `window.LLL_ROOM_QA[canvasId]` has `teleport`, `view`, `blocked`, `opts`.

## What changed
- Six rooms rebuilt in 3D (list above).
- The Dictionary has all 195 countries and 88 constellations.

## Problems already solved: do not redo
- **Room froze after earning a trophy:** `lllx:change` rebuilt the explorer without its shadow. Fixed in `lll3d.js`; the explorer is rebuilt only when their look changes.
- **Navy sky in every room:** the outline pass inked the sky dome. Any custom ShaderMaterial needs `userData.outlineParameters = { visible: false }`.
- **Camera inside bookcases:** use `camBox`. **Stall roofs blocking the view:** push an invisible box to `k.occluders`.
- **Arch interiors dark:** outline winding; fixed in `build.js` `ext()`.
- **Horizontal rods floating:** `cyl()` takes the base height, so a rod turned with `rz` needs `y - length / 2`.
- **Start point inside furniture (Michelin hall):** always run the flood-fill test.
- **Dictionary 194:** Turkey the country lost to the bird. Never write the full output of `qa/t25/build-dict.js`; it would change 220 animal entries.

## What failed or is not verified
- Checked only with a software graphics card. Speed on real phones and laptops is unknown.
- Animals of related species share a body plan; they are stylised, not exact.

## What comes next
After the brief above: Sports Arena (watch and play, football first), Four Seasons room, campus-walk snow, room reform (wings 10, 2, 1, 20, 17, 18), backlog.
