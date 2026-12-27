# Handoff

Read this first, then `CLAUDE.md`, `PRODUCT.md`, `DESIGN.md` and the user's briefs, saved word for word in `qa/briefs/`. `README.md` is an old log; where it disagrees with this file, this file wins. Rewrite this file after every response.

## Goal
A museum website for students and families that feels made by a professional studio. No flat graphics in any walkable room. One set of shared models everywhere; only the theme differs, and every room gets the same effort. Rich, sourced data, and no guessing.

## Where everything is
| What | Where |
|---|---|
| Project | GitHub `growlithe08-gif/lazer-learning-lab`, branch `main` (GitHub reports it as **public**; only the owner can change that); in a cloud session `/home/user/lazer-learning-lab` |
| Newest zip | `lazer-learning-lab-T53.zip` (27 Dec 2026). It replaces every earlier zip. `dist/` is not in git: rebuild with `python3 qa/tools/mkzip.py <tag>` |
| Curators' `.jpg` photos | Only on the user's computer |
| Old copy, do not use | `/home/user/lazer` |

## Where we are now
**Nobel Prize Hall and Laureate Archive (Wing 02 Room 03 on the site) and its companion room, Failed Experiments and Null Results (Room 04), are finished (T53).** Seven new briefs arrived on 27 December and are filed. The next batch waits for the user's go-ahead.

| Batch | What is done |
|---|---|
| T37 to T38 | Zoo, Grand Atrium, Beam's retrieval, Campus Walk and Map, 21 wing entrances, security |
| T39, T39b | Questboard, World Museum, Library, Musicals theatre, athlete names, photo counter, Mythology speed |
| T40 | Airport: Changi (Jewel), Heathrow T5, Haneda T3, working check-in, security and gates. Hangar: walkable hall, six machines, build slider, take-apart slider, sourced cards |
| T41 | Study Room (12 carrels, check-in timer, flashcards, comparison with notes, progress shelf) and Exam Hall (24 desks, papers from the site's tables, marking, history); 15 new Wing 06 briefs filed |
| T42 | The Solar System rebuilt as a walkable orrery (Wing 01 Room 01 and Wing 15 Room 01 briefs merged) and a new room, Orbits, Gaps and the Frost Line, as Wing 01 Room 02 |
| T43 | The Milky Way rebuilt as a walkable room: measured arms, 157 real star clusters, four wavelengths, dark-matter lab, cosmic-year slider, 20 profiles and 7 people |
| T44 | The Observatory rebuilt as a domed hall under a real sky: Hipparcos stars, IAU borders, 88 constellation cards, 21 observatories, skyglow, optics lab. Profile pictures in the Solar System and Milky Way rooms, which had never shown, are fixed |
| T45 | Scale of the Universe rebuilt as a round, stepped hall: a ring that always measures one power of ten, 42 models in true proportion, a 62-step floor ruler, a comparator, a matter-wave tool, all 24 SI prefixes |
| T46 | Meteor Showers rebuilt as a hilltop deck under the real sky: twelve showers, rate for any place and year, counting game, streams traced to their comets. New room, Planetary Rings and Shepherd Moons: eight ring systems with a true shadow, a live gap simulation, resonances, Roche limit |
| T47 | Impact Craters rebuilt as a sunken hall round a cut block of ground: three crater shapes that form and settle, a crater maker, a map and list of 196 craters, 15 cards. New room, Lagrange Points and Halo Orbits: a relief of the forces, a drift lab, true halo orbits, a stability test, 12 cards |
| T48 | Telescopes in Space rebuilt as a cleanroom with 17 craft at about one scale: Webb unfolds, Hubble comes apart, air chart, sharpness test, X-ray mirrors, 114 telescopes listed. New room, Gravitational Waves and Interferometers: an L-shaped laser bench, a merger show, a chirp lab with sound, 285 waves on a chart |
| T49 | The Largest Stars rebuilt as a round hall lit by one of twelve giants, cut open and boiling, with planets' paths, every published size side by side, a size sum and 348 stars listed. New room, Pulsars, Magnetars and Neutron Stars: a sweeping pulsar, 2,799 real pulsars on a chart, make-your-own pulsar, a squeeze tool, 31 magnetars |
| T50 | The Brightest Stars rebuilt as a long hall where twenty stars hang at their true (logarithmic) depth and slide to 10 parsecs on a switch; both rankings, a brightness calculator, a latitude tool. New room, Stellar Spectra and the Hertzsprung–Russell Diagram: 7,005 real stars on a glass staircase, a temperature dial, five computed star lives, a mystery spectrum |
| T51 | First into Orbit rebuilt as a round launch hall: sixteen rockets on one scale, the Earth in the true tracks of the first flights, a map of what each flew over, Newton's cannon. New room, Orbital Mechanics and Hohmann Transfers: a brass transfer table, two- and three-push calculator, fly-it-yourself, Kepler's laws, rocket equation |
| T52 | Periodic Table rebuilt as a stepped slate-and-oak hall with 118 lit bays: a temperature slider from 0 to 6,000 K, six colourings, group and block spotlights, the group 3 switch, a trend chart, and measurements, electrons and discovery dates in every element's card. New room, Allotropes and Crystal Lattices: 14 forms of five elements as ball-and-stick models in pairs, tin pest, a conduction test, all 14 Bravais lattices with a quiz |
| T53 | Nobel Prize Hall rebuilt in oak, slate and brass: six bays whose medals split into the true shares of any year from 1901 to 2026, a searchable card with the official citation for all 1,028 laureates, filters by prize, decade, share, continent and special case, a chart of the wait from discovery to prize. New room, Failed Experiments and Null Results: the floating stone of 1887, eight benches of famous failures, fifteen real aether tests on one scale, a noise-and-repeats explorer, 13 cards |

## Still open for the user
**Questions to answer**
1. **Go-ahead for the next batch.** Suggested: Number Theory, Primes and Modular Arithmetic, with its companion room on the sieve, Euclid's algorithm and the Chinese remainder lattice (Wing 02, after the last room there).
2. **Order of the new briefs.** They arrived together. Suggested order: Number Theory, Algebra, Geometry, Calculus, Biochemistry, Street Food, Wrestling, then back to the Wing 02 rooms that still wait (The Hardness Scale is next in the older list).

**Briefs to send again**
3. **Wing 06 Rooms 28 and 29:** never sent.
4. **Wing 13 Room 07:** the start is missing.

**Only the owner can do these**
5. **Contact address:** replace `corrections@[your-domain]` in `policy.html` before launch.
6. **Photos:** the curators' `.jpg` files are only on the user's computer. The Nobel hall now lists one portrait slot for each of the 1,028 laureates (`laureate-<name>.jpg`).
7. **Repository:** GitHub reports it as public. Only the owner can change that, if it is not wanted.
8. **Real devices:** try the site on a phone and a laptop. Every test so far ran on a software graphics card.

**Settled by the new briefs:** Mathematics goes in Wing 02. Street Food and the Wrestling roles brief have been sent in full.

## Limits
**Every limit known today, grouped by room. The ones from the latest batch come first.** Bold words name the limit.

### Latest batch: Nobel Prize Hall, Failed Experiments and Null Results (T53)
- **Nobel records:** names, years, shares, citations and workplaces come unchanged from the official Nobel Prize data (API 2.1), read through Firecrawl because this machine cannot reach the site itself. Five laureates (three of them organisations) have no birthplace or seat there, so the continent filter leaves them out.
- **Continent of birth** follows today's borders and says nothing about citizenship. Abdulrazak Gurnah was set to Africa by hand; the official data gives no place.
- **Names:** other scripts and spellings come from Wikidata. 41 cards show a birth or legal name; those names were chosen by hand and not checked one by one against a second source. Four laureates use a better-known form than the official data (C. V. Raman, W. B. Yeats, J. M. G. Le Clézio, Ilya Frank), and "Sir" is left out.
- **The wait from discovery to prize** is a sample of 99 prizes, not all of them: every science prize from a year ending in 1, 4 or 7 whose official "Facts" page dates the work. Many dates are rounded or a whole decade. Gabor's date (1947) is from Wikipedia, because the official page says 1951. Laveran (1907) is left out, because the official page says 1889 and other accounts differ. The Harvard list of prize-winning papers is offline until 4 January 2027 and could make this complete.
- **Extra remarks** exist for about 25 laureates only. Everyone else has the official record without a story.
- **Medals** are our own designs. The hall and the ring of years are invented.
- **Fringe-shift curve:** the expected shift is worked out with a simple formula (2Lv²/λc²). It agrees with the published values to within 5 per cent, except for Piccard and Stahel (0.10 against 0.13). When a real test is chosen, the published value is shown.
- **Measured bands** are published upper limits, taken from one Wikipedia table. No single readings are shown.
- **The noise explorer** uses invented numbers and says so.
- **The hundred studies:** 35 lit squares stand for 36 per cent of 97.
- **Bench models** are simplified. The balance tips far more than a real one would.
- **Most facts in Failed Experiments rest on Wikipedia.**
- **Old Nobel files** `nobel-laureate-hall.*`, `nobel-science-history.js`, `nobel-science-history.css` and `nobel-year-status.js` are no longer loaded and were left in place.

### Periodic Table, Allotropes and Crystal Lattices (T52)
- **Second-hand figures:** most facts in both rooms come from Wikipedia. CIAAW's and NIST's own pages were not read. Ionisation energies, radii and electron configurations come from the mendeleev package.
- **Sources differ:** on some melting points and on the electronegativity of about a dozen heavy metals. The page says so.
- **Predicted values:** figures for the heaviest elements are predictions and are marked as such.
- **Missing values:** there is no first ionisation energy for elements 109 to 118.
- **Discovery dates:** the new ones come from one Wikipedia timeline and differ from the older credits for about 20 elements. The cards say so. The older discovery texts were not re-read.
- **Sample colours:** chosen by eye. Every grey metal looks alike.
- **No tapping in 3D:** you cannot pick an element by tapping its bay in the hall. Use the list, the flat table or the chart.
- **Red phosphorus:** shown as a chance arrangement, because it has no fixed pattern.
- **Violet phosphorus:** shown only as the outline of its cell, without its 84 atoms.
- **Worked-out bond lengths:** those of tin and black phosphorus were calculated from the size of the cell.
- **Left-out rows:** where no figure was found, the comparison leaves the row or cell empty.
- **Model sizes:** every model is enlarged to fit, so sizes cannot be compared between models.

### Whole site
- **Black boxes round banner pictures:** 148 older rooms' banner pictures (`assets/t16/room/<page>.webp`) were saved without transparency, so a black box can show behind the small room model. They need to be rendered again and saved with their transparency (about 12 seconds each). Never convert these pictures to RGB.
- **Speed on real phones and laptops is unknown.** Everything ran on a software graphics card. High graphics was not looked at.
- **The full test script** `qa/run-all.sh` (about 35 minutes) was not run in any batch.
- **Live Beam** has only run against a mocked AI provider. `BEAM_SERVER_URL` in `beam-config.js` is empty, so the site runs the offline guide.
- **Contact address:** `policy.html` (`id="project-contact"`) still shows `corrections@[your-domain]`. The owner replaces it before launch.
- **Sport lists:** about 960 people have no name in any shared Wikidata label, so they are counted but not listed.
- **Beam function:** `netlify/functions/beam.mjs` expects a `beam-knowledge.json` that is not shipped. Nothing calls it and it is not in the zip.
- **Unwritten texts:** Musicals: 93 longer dossiers and revision notes are not written; 54 of 93 articles are fetched. Makers: 793 people, about 300 with text of their own.
- **Terms questions** ("Which term does this describe?") exist for nine wings only.
- **Some wings lean on few sets of data** (Wing 16 has two), so their papers are less varied. All 21 wings still filled a 40-question paper with no repeats when tested.
- **12 airports still share the older general hall.** Haneda follows its architects (white hanging roof), not the brief's timber vault.
- **The catalogue gives 1952 as the B-52's first flight;** the Air Force page says the B-52A flew in 1954. Needs a source.
- **Impeccable's launcher did not run** in the T40 batch ("Permission denied"), so critique was by hand again. Figma was not used.

### First into Orbit, Orbital Mechanics
- **First into Orbit:** rocket shapes, colours and stage lengths are simplified; only total heights are sourced. Shavit uses the height of the later Shavit 2. Nuri's tilt is worked out from its height. No orbit figures were found for Naro-1's satellite, so it has no track. For Dong Fang Hong 1 the height and lap time in the source differ by 1.3 minutes; the card says so. Most facts rest on Wikipedia.
- **World tracks** leave out the slow drift of real orbits, so later laps are approximate.
- **Orbital Mechanics:** all sums use round orbits, two bodies and pushes that take no time. Journeys between planets leave out the pull of the planets. The 9.4 km a second for reaching low orbit is a round, unsourced value and the page calls it one. The rocket equation leaves out empty tanks.

### Stars: Brightest, Spectra, Largest, Neutron
- **Brightest Stars:** brightness from 10 parsecs is worked out without dust, so published figures for far stars (Rigel, Betelgeuse) are brighter; the cards give both. Betelgeuse is set at 150 parsecs, the middle of its range. Sources disagree on when Sirius loses first place. Most facts rest on Wikipedia.
- **Spectra:** the places of the dark lines are real, but how dark they are is drawn by hand from the descriptions of the classes. Star lives come from the formulas of Hurley, Pols and Tout (2000), run with cosmic-popsynth; a real star of 15 Suns ends smaller and hotter or cooler depending on the model. The star list misses many faint neighbours.
- **Largest Stars:** sizes of giant stars are uncertain and sources disagree; the room shows the range. Surfaces, colours, dust and the inside of the stars are drawn by eye. Most facts rest on Wikipedia, as the source list shows.
- **Neutron stars:** beams, field lines, cracks and layers are drawn by eye, and the pulsar turns far slower than a real one. Magnet and age use the usual simple formulas, so the Crab comes out about 1,260 years old. Distances of SGR 1806-20 differ between sources; the card gives both. The beat was started and stopped in tests but not listened to.

### Telescopes, Gravitational Waves
- **Craft models:** sizes follow published figures for 12 craft. Compton, XRISM, Spitzer, Roman and Gaia's sunshade are sized by eye. Details are simplified.
- **Air chart:** how far down each kind of light gets is drawn by eye; what is stopped follows NASA.
- **Chirps** use the simplest formula. The last moments and the ringing are a rough rule, so strengths there are approximate. The sound was started and stopped in tests but not listened to.
- **Catalogue of waves:** the list on Wikipedia has slips. Three names and one swapped pair of numbers were put right; the masses of GW190425, one mass of GW241011 and the final mass of GW240915_105151 are left out.
- **Hung mirror** follows the idea of the real suspensions, not a plan.

### Impact Craters, Lagrange Points
- **Crater shapes** are drawn by hand from published cross-sections, with heights stretched; the movement between stages is an artist's version. The crater maker uses one density of ground and leaves out air and sea.
- **Crater list:** 18 of 196 craters have no place on the map and 5 have no width, because the sources read gave none. Wikidata refused the last lookups (too many requests). Upper-limit ages are sorted last.
- **Relief in the Lagrange hall** gives the small body 3 parts in 100 of the mass so that all five points can be seen. Paths near L1 and L2 are scaled to fit it.
- **Lagrange cards:** the spacecraft pictures are simple drawings. NASA and ESA use different words for SOHO's path; the card says so. The dates for Roman, Euclid's arrival, Webb's arrival and Aditya-L1 rest on Wikipedia. The paper on 2020 XL5 was read only as a search excerpt (its site was down).

### Meteor Showers, Planetary Rings
- **Simulated gap** settles at about 25 km where the real Keeler Gap is 42 km, because collisions are only a gentle drag. The page says so.
- **Eta Aquariids:** the peak comes out six hours later than IMO's stated hour, on the same day.
- **Meteor rates** assume the peak rate all night. The dark-sky limits for town and city are round values. The room shows streaks more often than life does.
- **Ring brightness** when turned up is drawn by eye; the narrowest rings and the moons are drawn too large. Many facts rest on Wikipedia, as the source lists show.

### Scale of the Universe, Observatory, Milky Way
- **Scale models:** sizes follow the data, but looks are drawn by eye. Colours of atoms, nuclei and galaxies are invented, and the end points and lines on distance models are thicker than true. Many figures rest on Wikipedia, as the source list shows.
- **Light crossing the universe** is a plain division (93 billion years if space stood still); the page says so.
- **Observatory sky:** positions are for the year 2000, about a third of a degree from today's. The Moon is a rough sum, good to about its own width. Skyglow colours, the Milky Way's brightness and the seeing drawing are drawn by eye. The catalogue stops at magnitude 7, so Bortle classes 1 and 2 show too few stars.
- **Not re-read in T44:** star tales, pronunciations and star patterns for the constellations come from the museum's older files, and the cards show no source for them. Observatory facts rest mostly on Wikipedia, as the source lists show.
- **M102** is disputed; the chart follows the lists that place it in Draco.
- **Milky Way model:** arm shapes beyond the measured part are the same curves carried on. Single stars are random. The colours, brightness and dust clumps are drawn by eye. The sky wall is worked out from the model and is not a photograph.
- **Rotation lab** treats the disc as a ball and uses one halo shape, so its best fit (about 900 billion Suns) is a teaching figure and differs from the published 725 billion.
- **Cosmic year** assumes a circular orbit at one speed and leaves the arms where they are today.
- **Gaia's fourth data set** came out on 2 December 2026; the figures here predate it. Several distances and widths rest on Wikipedia, as the source lists show.

### Solar System, Orbits and the Frost Line
- **Orbits are simple two-body sums.** The planets matched a known equinox, the Mars opposition of October 2020 and Pluto in July 2015. Halley's Comet is right near its 1986 return and drifts decades away from it; it is shown only from 1950 to 2050.
- **Trojan, Kuiper Belt and Oort Cloud dots** are illustrations. Asteroid-belt dots use real distances but evenly spread directions.
- **Three dates rest on Wikipedia alone or with one other page:** Venera 7, Mariner 9, Hayabusa's return. JAXA's own feature page gives July 2010 for Hayabusa where other sources give 13 June.

### Sources and tools to watch
- **The Strasbourg data centre (VizieR, CDS)** could not be reached on 27 December, directly or through Firecrawl.
- **Wikipedia's own servers refuse this address** (too many requests). Use the Wikipedia tool in Firecrawl; it returns whole articles at once.
- **passc.net,** the old Earth Impact Database, is now a gambling site. Never link it; the room uses impact.uwo.ca's Impact Earth database.
- **Build stages swap materials:** never read `mesh.material.userData` in a ticker; keep a list of the uniforms (this raised an error in the star hall, now fixed).

## Files we are working on now
None are half-finished.
- **Nobel Prize Hall:** `nobel-science-history.html`, `nobel-hall-room.js`, `nobel-records-data.js` (1,028 laureates, 1,036 awards, 710 citations, made by `scripts/t53/build_nobel.py`), `nobel-room-data.js` (waits, stories, rules, four people left out, sources), `room3d-laureate.js` (`LLL_ROOM3D.medalFace` draws the medals). Pictures `assets/laureates/medal-<p c m l e k>.webp`. `winners-nobel.js` is still used by other pages.
- **Failed Experiments and Null Results:** `failed-experiments.html`, `failed-experiments.js`, `nulls-data.js` (13 cards, 15 tests, 7 people, sources), `room3d-nulls.js`. Pictures `assets/nulls/*.webp`. Both picture sets come from `scripts/t53/draw_cards.js`; 13 photo slots `nullresult-<id>.jpg`.
- **Shared cards:** `room-dossiers.js` can now show a long list in steps (`max`, "Show more"), share one picture between cards (`pic`), use another photo name (`photo`) and rename the figures heading (`rowsTitle`).
- **Periodic Table:** `periodic-table.html`, `periodic-table-room.js` (hall, views, chart, extra card facts), `elements-room-data.js` (people, history, questions, reaction kinds, sample colours, sources), `element-physics-data.js` (118 rows and the discovery timeline, first made by `scripts/t52/build_elements.py`, names then tidied by hand), `room3d-elements.js`. Still used and unchanged: `station-bench.js`, `bench-chem-data.js`, `element-hazards.js`, `element-discoverers-data.js`, and the flat table, tummy test and card in `script.js`. Links such as `#Fe`, `?mode=tummy` and `#station-bench` still work. The photo slots `element-<name>.jpg` and the discoverers' portraits are as before.
- **Allotropes and Crystal Lattices:** `allotropes-lattices.html`, `allotropes-lattices.js`, `allotropes-data.js` (21 cards, 6 people, sources), `lattice-model.js` (every model worked out from measured cell sizes), `room3d-lattice.js`. Pictures `assets/lattices/*.webp` from `scripts/t52/draw_cards.js`; 21 photo slots `lattice-<id>.jpg`.
- **First into Orbit:** `cosmos-first-orbital-launches.html`, `cosmos-first-orbital-launches.js`, `orbit-first-data.js` (16 flights, 16 rocket heights, 6 people, sources), `cosmos-first-orbital-launches-data.js` (table of 17, unchanged, still loaded), `room3d-launch.js` (`LLL_ROOM3D.SHIPS` holds the rocket shapes). Needs `world-map-data.js` for the land on the globe. Pictures `assets/firsts/*.webp` from `scripts/t51/draw_cards.js`; 16 photo slots `orbit-<id>.jpg`.
- **Orbital Mechanics and Hohmann Transfers:** `orbital-mechanics.html`, `orbital-mechanics.js`, `orbits-data.js` (12 ideas, 3 people, sources), `room3d-transfer.js`. Pictures `assets/orbits/*.webp` from the same script; 12 photo slots `transfer-<id>.jpg`.
- **Shared by both:** `orbit-model.js` (orbit speed, laps, Newton's cannon, Hohmann and bi-elliptic transfers, Kepler's equation, rocket equation).
- **The Brightest Stars:** `cosmos-brightest-stars.html`, `cosmos-brightest-stars.js`, `bright-data.js` (20 stars and the Sun, 3 people, sources), `cosmos-brightest-stars-data.js` (the list of 94, unchanged, still loaded), `room3d-bright.js`. Pictures `assets/bright/*.webp` from `scripts/t50/draw_cards.js`; 21 photo slots `bright-<id>.jpg`.
- **Stellar Spectra and the Hertzsprung–Russell Diagram:** `stellar-spectra.html`, `stellar-spectra.js`, `spectra-data.js` (12 cards, 6 people, sources), `spectra-model.js` (colour to temperature, visible light, dark lines, drawing a strip), `hr-list-data.js` (7,005 stars and five star lives, made by `scripts/t50/build_hr.py`; **CC BY-SA 4.0**, keep the credit), `room3d-spectra.js`. Pictures `assets/spectra/*.webp` from the same script; 12 photo slots `spectral-<id>.jpg`.
- **The Largest Stars:** `cosmos-largest-stars.html`, `cosmos-largest-stars.js`, `stars-data.js` (12 stars with every size found, 3 people, sources), `cosmos-largest-stars-data.js` (the list of 348, unchanged, still loaded), `room3d-stars.js`. Pictures `assets/stars/*.webp` from `scripts/t49/shoot_stars.js`, cropped to 1000 by 570 at (300, 185); 12 photo slots `star-<id>.jpg`.
- **Pulsars, Magnetars and Neutron Stars:** `neutron-stars.html`, `neutron-stars.js`, `neutron-data.js` (12 stars, 4 profiles, sources), `pulsar-list-data.js` (2,799 pulsars from the ATNF catalogue 2.7.0 and 31 magnetars from McGill, made by a script), `pulsar-model.js` (magnet, age, power, squeeze), `room3d-neutron.js`. Pictures `assets/neutron/*.webp` from `scripts/t49/draw_neutron.js`; 12 photo slots `neutron-<id>.jpg`.
- **Telescopes in Space:** `cosmos-space-telescopes.html`, `cosmos-space-telescopes.js`, `scopes-data.js` (17 craft, 3 people, sources), `cosmos-space-telescopes-data.js` (the list, unchanged, still loaded), `scopes-model.js` (sharpness and star patterns), `room3d-scopes.js` (`LLL_ROOM3D.CRAFT` holds the 15 hanging models plus Hubble, in metres). Pictures `assets/scopes/*.webp` from `scripts/t48/shoot_scopes.js`, cropped to 1000 by 570; 17 photo slots `scope-<id>.jpg`.
- **Gravitational Waves and Interferometers:** `gravitational-waves.html`, `gravitational-waves.js`, `waves-data.js` (14 cards, 5 people, sources), `waves-list-data.js` (285 events, made by a script), `waves-model.js` (chirp sums), `room3d-waves.js`. Pictures `assets/waves/*.webp` from `scripts/t48/draw_waves.js`; 14 photo slots `wave-<id>.jpg`.
- **Impact Craters on Earth:** `cosmos-impact-craters.html`, `cosmos-impact-craters.js`, `crater-data.js` (15 craters, 3 people, signs, history, sources), `crater-list-data.js` (196 craters, made by a script from Impact Earth, Wikipedia widths and Wikidata places), `crater-model.js` (size sums and shapes), `room3d-craters.js`. Pictures `assets/craters/*.webp` from `scripts/t47/draw_craters.js`; 15 photo slots `crater-<id>.jpg`. The old `cosmos-impact-craters-data.js` is no longer loaded and was left in place.
- **Lagrange Points and Halo Orbits:** `lagrange-points.html`, `lagrange-points.js`, `lagrange-data.js` (12 cards, 4 people, start values of the halo orbits, sources), `lagrange-model.js` (three-body sums), `room3d-lagrange.js`. Pictures `assets/lagrange/*.webp` from `scripts/t47/draw_lagrange.js`; 12 photo slots `lagrange-<id>.jpg`.
- **Meteor Showers:** `cosmos-meteor-showers.html`, `cosmos-meteor-showers.js`, `meteor-data.js` (12 showers, 11 parents, 5 people, storms, sources), `meteor-model.js` (peak dates, rate, moonlight, stream orbits), `room3d-terrace.js`. Pictures `assets/meteor/*.webp` from `scripts/t46/draw_meteor.js`; 23 photo slots `meteor-<id>.jpg`. The old `cosmos-meteor-showers-data.js` is no longer loaded and was left in place.
- **Planetary Rings and Shepherd Moons:** `planetary-rings.html`, `planetary-rings.js`, `rings-data.js` (8 systems, 8 moons, 6 people, sources), `ring-model.js` (Hill's equations, resonances, Roche limit), `room3d-rings.js`. Pictures `assets/rings/*.webp` from `scripts/t46/draw_rings.js`; 16 photo slots `rings-<id>.jpg`.
- **Scale of the Universe:** `cosmic-scale-universe.html`, `cosmic-scale-universe.js`, `scale-data.js` (42 things, kinds of size, SI prefixes, history, open questions, sources), `room3d-scale.js`. Pictures: `assets/scale/*.webp` from `scripts/t45/draw_figures.js`; 42 photo slots `scale-<id>.jpg`. `scale-art.js` and `assets/t23/scale` stay because other pages use them. Nothing loads `cosmic-scale-universe.css` or `cosmic-scale-lab.*` any more; they were left in place.
- **The Observatory:** `observatory.html`, `observatory.js`, `observatory-data.js` (observatories, people, dated discoveries, sources), `sky-catalogue-data.js` and `sky-constellations-data.js` (made by `scripts/t44/build_sky.js`), `sky-model.js` (time, horizon, planets, Moon, charts, Bortle), `room3d-dome.js`. Pictures: `assets/sky/*.webp` from `scripts/t44/draw_figures.js`; the Milky Way map from `scripts/t44/milky_way_map.py`; 109 photo slots `sky-<id>.jpg`. `sky-model.js` is ready for the later Constellations room (Wing 15 Room 07).
- **The Milky Way:** `milky-way.html`, `milky-way.js`, `galaxy-data.js` (facts and sources), `galaxy-model.js` (arm fits, disc, bar, dust, sky drawing, rotation sums), `galaxy-clusters-data.js` (Harris clusters, Eilers speeds), `room3d-galaxy.js`. Pictures: `assets/milky/*.webp`, made by `node scripts/t43/draw_figures.js`; 20 photo slots `milky-<id>.jpg`.
- **New shared part:** `room-dossiers.js` (search, kinds, profile card with numbered sources). Use it for later rooms.
- **Solar System:** `solar-system.html`, `solar-system.js`, `solar-data.js` (33 profiles, 43 mission dates, history, people, debates, sources), `room3d-orrery.js`.
- **Orbits, Gaps and the Frost Line:** `solar-orbits.html`, `solar-orbits.js`, `kirkwood-data.js` (1,620 real asteroid distances), `room3d-orbits.js`.
- **Shared by both:** `solar-kepler.js` (planet places 1800 to 2050 from JPL elements), `room3d-globes.js` (painted globes, rings, lumpy bodies; reuse these for later astronomy rooms), `solar-room.css`, plus the T41 kit (`room3d-quiet.js`, `quiet-panel.js`, `quiet-rooms.css`).
- **Profile pictures:** `assets/solar/*.webp`, made by `node scripts/t42/shoot_globes.js` from the room's own models. Each profile also has a `solar-<id>.jpg` photo slot (33, listed for the curators).
- **Next briefs, in the order received:** `2026-12-25-every-room-briefs.md` (Wing 01 to Wing 06 Room 12), `2026-12-25-wing06-rooms-13-27-briefs.md`, `2026-12-25-wings06-19-table-landing-briefs.md` (Wing 06 Room 27 onward, At the Table, vinyl, wrestling, landing page). `2026-12-27-nobel-maths-biochem-streetfood-wrestling-briefs.md` (Nobel, done; Number Theory, Algebra, Geometry, Calculus, Biochemistry, Street Food, Wrestling roles). All in `qa/briefs/`.

## Where the new briefs' rooms go (decided: keep the 21 wings)
08 stays 08; 09 stays 09; 10 music to Wing 20; 11 arts to 14; 12 physics and 13 chemistry to 02; 14 biology to 03 and 11; 15 astronomy to 01; 16 Earth to 10; 18 engineering to 12 and 04; 19 humanities to 08, 13, 17 and 21. Merge topics that already have a room (Periodic Table, National Dishes, Mythology, Languages). Never overwrite the rooms now in those slots.

## New rules from these briefs
- **No "bonus" or "+1" labels anywhere on the site.** Companion rooms are ordinary rooms, numbered in one unbroken run within their wing. The site has no such label today.
- The landing page lists all 21 wings, and opening a wing plays a calm 380 to 440 ms transition (instant under reduced motion). The older version of that brief says Wings 01 to 19 and 225 rooms; the site has 21 wings and 264 rooms, and the last brief also says 21.
- The regional wrestling gallery goes inside the existing wrestling room. No new wing for it.

## What changed in the latest response
- **Nobel Prize Hall:** six bays of oak and slate stand in a half circle. Turn the year, and each medal splits into that year's shares while a board names the winners. A light runs round a floor ring of 126 years. A medal and diploma come apart, Nobel's will lies on a desk, and a row of rods shows the growing wait.
- **Below it:** filters by prize, decade, share, continent and special case; a wall of all 1,036 awards cut into shares; the wait chart; laureates by continent; unusual prizes; how the prize works; three questions. The economics prize is named in full and set apart from the five in Nobel's will.
- **Failed Experiments and Null Results (new room):** the sandstone of 1887 floats and turns in front of a slate wall with the expected and the measured shift. Round it: burning metal on a balance, bent flasks, N-rays, hanging plates, polywater, cold fusion, a loose cable and a file drawer.
- **Below it:** the shift explorer, fifteen tests side by side, a noise-and-repeats explorer, a hundred repeated studies, 13 cards and 7 people.
- **Banner pictures:** the ones for Allotropes and Failed Experiments had a black box round them. They are now see-through.
- **Briefs:** all text received on 27 December is saved word for word.

## What was checked
All on 27 Dec 2026.
- **Every page:** 305 pages at 1280 and 375 px, 0 JavaScript errors, 0 sideways overflow.
- **Gates:** rebuild ok, integrity 0 problems, photo-label leaks 0 (static, and in the browser on 303 pages), unlinked photos 0, competitions OK. `qa/check-figures.py` could not run here (its Python version of Playwright is not installed).
- **Official records:** the shares of every prize add up to one. 1,036 awards match the museum's older list one for one.
- **Both rooms at both widths:** all 1,032 cards of the Nobel hall and all 20 of the new room opened with no blank or broken value; every filter, every year from 1901 to 2026, every wait and all 15 tests; targets 44 px or taller; contrast at least 4.5:1; card frames measured (480 px wide on desktop, 313 px on a phone).
- **Search** finds people by other scripts and names: 屠呦呦, محفوظ, Zimmerman, Skłodowska, UNHCR.
- **3D:** all stops reachable (11 and 12), both rooms accepted at 375 px, both take-apart models and all five build stages ran, nothing moves under reduced motion.
- **Numbering:** Wing 02 runs from Room 01 to Room 12 without a gap, and no "bonus" or "+1" label was found.

## What comes next, in this order
Follow the full wording in `qa/briefs/`, not this summary. Ask before starting each batch.

1. **The room-by-room briefs,** in the order above, each with a companion room if its brief asks for one. The landing page brief comes last, because its room counts depend on the rest.
2. **Sports simulators:** Watch and Play modes, one sport at a time; then the eight-rule profile-card audit.
3. **Other rooms:** Michelin, Makers and Moments, Time Machine.
4. **Airports:** three more hubs at a time (12 left), then more hangar machines if wanted.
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

- **Light paper on a dark page:** site rules force `main p`, `main h3` and class-less buttons to pale text with `!important`. Give buttons a class and set paper ink with `!important`; check contrast by number.
- **Profile pictures:** after making a room with cards, open one and measure the frame (`.ss-fig .hg-plate`), or look at it. A collapsed frame raises no error.
- **`reach.js` needs `?gl=force`** in the page name, or it times out. It can also time out beside other 3D checks; run it alone.
- **New room pictures:** a new page needs `assets/t16/room/<page>.webp` and `assets/t21/cast` art, or it raises 404s. Render with `qa/blender/t21/cast.py <page>` and `qa/blender/t16/render_all.py rooms <page>`, then `scripts/t33p3/pack_cast_fixed.py`. Room guides' badges are only backpack, compass, goggles, scarf and star.
- **Glossary links inside a grid cell** become a grid item of their own and break the line. Wrap the cell's text in a `<span>`.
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
