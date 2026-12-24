# Handoff

Read this first, then `CLAUDE.md`. Continue from here; do not compact. Rewritten after every response.

## Goal
A museum site that feels made by a professional studio. **No flat graphics in any walkable room**: every one is real 3D and different from the others. Rich, sourced data in every room.

## Where we are now
Phase R2 (real 3D rooms), 24 Dec 2026. Progress lines go in What's New, "Week of December 30, 2026".

| Walkable room | State |
|---|---|
| Airport (15 hubs + every country) | 3D, done |
| Wildlife zoo | 3D, done: animals are jointed models, no picture cards |
| Michelin hall, Michelin chef's counter | 3D, done |
| Gallery, Library | still flat (`station-hall.js`) |
| In Memoriam | still flat (`station-garden.js`) |
| Musicals | still flat (`musicals-playbill.js`) |
| Study room, Exam | still flat (`study-room.js`; exam to confirm) |
| Time Machine | still flat (`station-scale.js`, `station-timenpc.js`) |

## Files we are working on now
- `room3d-airport.js`, `room3d-michelin.js`: the rooms. Pattern for the next ones: `opts.scene3d(k)` plus `solids3`, `bounds3`, `mood`, `camPitch`, `camDist`, `start`, passed to `X.Roam.create`.
- `lll3d-src/`: `build.js` (modelling helpers), `creature.js` (animals), `r1.js` (materials, light, snow), `lll3d.js` (engine). Bundle: `NODE_DIR=<folder with three@0.170.0 and esbuild@0.24.0> bash scripts/build_lll3d.sh`.
- `lll-creature3d.js` (animal body plans), `zoo-walk.js` (zoo scene).
- `qa/blender/build_rooms_r2.py` writes `assets/3d/airport.glb` and `michelin.glb`.
- Add `?gl=force&gfx=balanced&season=off` to a page to see its 3D in a headless browser.

## What changed
- **195 countries:** the site's figure was already 195 everywhere except the Dictionary line in What's New. It said 194 because Turkey the country was dropped (same name as the bird). The Lynx constellation was dropped the same way. Both entries added; the line now says 195 countries, 88 constellations, 3,802 words.
- **Airport, zoo, Michelin:** rebuilt in 3D, as in the table.
- **All 3D rooms:** true sky colours (a flat navy layer had covered them), finer wood, stone and metal, and name labels fade when the camera passes close.
- **Airport gate 5** can now be reached; its spot used to sit inside the shop.

- **Phones:** the walking hint no longer covers the action button.
- **Checked:** 296 pages at two widths, 0 errors; campus 74 of 74; no leaked file names; walking works without a click; every gate, desk and table reachable (LHR, SIN, one ordinary airport, both Michelin rooms). Zip: `dist/lazer-learning-lab-T33-P3f.zip`.

## What failed or is not verified
- Checked only with a software graphics card. Speed on real phones and laptops is unknown.
- Animals of related species share a body plan; they are stylised, not exact.
- Zoo enclosures far from the explorer are empty plinths until you walk closer (the nearest 12 are built).
- Running all of `qa/t25/build-dict.js` output into the site would change 220 animal entries; only the two new entries were added.

## What comes next
1. R2, the rooms still flat above, in table order.
2. Sports Arena: watch mode (random result, clearly labelled, seat view) and play mode; football first.
3. Four Seasons room in the nature wing.
4. Campus-walk snow, Blender re-renders.
5. Room reform, weakest wings first (10, 2, 1, 20, 17, 18).
6. Backlog: sports parity, destinations data, exploded views, zoo terrain, sound, more People profiles.
