# Lazer Learning Lab

A static, self-contained educational site: plain HTML, CSS and JavaScript with no build step and no external frameworks.

## Publish
Drag this folder (or the zip) onto Netlify Drop. `netlify.toml` keeps `qa/`, `beam-server/` and `netlify/` out of the public site.

## Where progress lives
Visitor progress (Passport chops, trophies, exam scores) stays in the visitor's own browser under `lll_explorer_v1`. The Lab Save Code export on the Passport and the Study Room backs it up.

## Photos
Every curator `.jpg` lives in the site root, in the same folder as `index.html` (no subfolders). Photo slots are tracked in `photo-checker-manifest.json`; `photo-checker.html` lists the exact filename for each one and notices a newly saved file on its own (on focus and every 10 seconds, or press "Scan every slot"), updating the missing count live. The naming rules live in `qa/flatten.py` and are mirrored in `lll-photo-guard.js`; `qa/check-flat.py` proves they agree. `circuits-stadiums.html` is the venue room (F1 all-time circuits and drive, MotoGP, stadiums and arenas). A photo may also be saved without its wing prefix (`anglerfish.jpg`); the Photo Checker reads `photo-checker-manifest.js`, so it works from `file://`. Rebuild the manifest with `qa/build-photo-manifest.py`; `qa/build-f1-circuits.js` rebuilds `f1-circuits-alltime.js`.

**No build step for drop-in slots.** Animals, Fossils, Gallery, Library covers, Musicals, Makers & Moments, Michelin and the country dossiers / research logs request their real `.jpg` directly. Save the file at the exact path, drag the folder onto Netlify, and it appears; until then the slot reads "Awaiting verified photo". A found slot is removed from the Photo Checker list entirely (there are no Found rows), and the Awaiting frame is removed from the exhibit, country and animal pages as soon as the `.jpg` loads.

Other slots (Sports, F1 and similar) still read `lll-image-index.js`. After adding those, and whenever you want the Photo Checker counts and the hide-when-complete gate refreshed, run from this folder:

    python3 qa/build-photo-manifest.py
    python3 qa/build-image-index.py
    python3 qa/build-syllabus-index.py
    python3 qa/build-seo-pack.py

The Photo Checker stays visible while any tracked slot is missing and hides itself once none are. The `.jpg` counters are **live**: `lll-checker-gate.js` (generated from `qa/gate-template.js` by `build-image-index.py`) holds the build baseline and merges it with the files the browser sees (`lll_photo_canon_v1` = exact names confirmed by the Photo Checker, `lll_photo_live_v1` = names pages saw load). Any element with `data-lll-photo-found`, `data-lll-photo-missing` or `data-lll-photo-tracked` is filled from it, the Scholar's Exam `.jpg` question reads `LLL_PHOTO_LIVE.stats().found`, and at `missing === 0` the Atrium card, nav links and the checker page retire themselves with no rebuild. `qa/check-live-photos.py` drops real files over http and file:// to prove it.

**Team profiles.** `lll-team-profile.js` (+ `lll-team-facts.js`, `lll-team-profile.css`) is the one full-screen profile for every team in the Sports league tables (Premier League, La Liga, Bundesliga, Serie A, Ligue 1, NBA, MLB, NFL): city, country, home venue, founding year, honours, roster. `qa/check-team-profiles.py` clicks every team and checks the fields, layout, × and exact `scrollY` restore.

## Checks
From this folder (needs Python Playwright with Chromium): `python3 qa/check-tabs.py`, `check-figures.py`, `check-labs.py`, `check-rosters.py`, `check-quests.py`, `check-exam.py`, `check-photo-gate.py`, `check-live-photos.py`, `check-zoo-plaques.py`, `check-team-profiles.py`, `check-dropin.py`, `check-links.py` and `audit-names.py`. `node qa/check-country-navigation.js` checks Country Cards and the World Map routing.

## Biographies (T8au)
`figure-bios.js` is built from `qa/figure-bios.txt` by `python3 qa/build-figure-bios.py` (one line per person: name|born|died|nationality). `figure-cards.js` fills the Born, Died and Nationality rows from it. Add a line to give a new name its dates; names without a line read Not yet sourced.

## Michelin maps
`michelin-maps.js` builds each restaurant's Google Maps search link; every Michelin card calls `LLL_MAP_LINK(name, city, country)`.

## Wing 06 championship rooms (T8ax)
One page per championship, generated from the proven Sports engine by `qa/build-championship-rooms.py` (run it, then `qa/build-photo-manifest.py`, `qa/build-image-index.py`, `qa/build-syllabus-index.py`, `qa/build-seo-pack.py`). `sports.html` is only a router that forwards old `?sport=`, `?tab=` and `#` links to the matching room; `_redirects` forwards the removed catch-all pages. Tennis has no verified data and says so.

## Wing skin, Cosmos rooms and speed (T8ax)
`lll-wing-skin.js/.css` read each wing's colour and symbol (the same values the Floating Island uses for its buildings) and add the isometric building emblem and trim to every wing page. `qa/build-cosmos-rooms.py` generates `astral.html` and `solar-system.html`; `milky-way-observatory.js` adds the observatory sprite, brightest stars and Messier selection to `milky-way.html`. `lll-fit.js` and `lll-contrast-fix.js` are time-sliced (about 8 ms per slice) and the F1 circuit winners tables are built on open. `lll-nys.js` turns every "Not yet sourced" into a link to `policy.html#editorial-standard`. QA scripts use threaded local servers.

## T8ay notes
`qa/t8ay-figures.py` writes the significant-figures history of the 71 baseline country dossiers (re-run it after `qa/build-missing-notes.js`, which regenerates those files). `tennis-data.js` feeds the Tennis room and the `tennis` compare mode in `lll-compare-mode.js`. `cosmic-atlas.html` was merged into `solar-system.html` (301 in `_redirects`). `LLL_ISO.orb` and `LLL_ISO.sat` in `lll-iso.js` draw planets and satellites in the Floating Island style.

## T8az notes
`qa/t8az_apply_stories.py` (with `t8az_s1/s2/s3.py` and `t8az_drinks.py`) rewrites country landmark, food and drink entries; `qa/t8az_baseline.py` holds flag and landscape notes for the 71 baseline dossiers; `qa/t8az-captions.py` makes every photo caption single-subject. `qa/build-animal-canon.py` writes `animal-canon.js` and the 741 shared `animal-<species>.jpg` slots. `gallery-museums.js` maps each of the 54 works to its museum (stolen works show Former collection). `qa/t8az_myth_rows.py` is the source of `mythology-archive-data.js` and `qa/myth-slots.json` (run the manifest, image-index, syllabus and SEO builders afterwards). `qa/t8az_desc.py` holds rewritten Innovation and Lost Worlds descriptions. Library (138) and Musicals (62) descriptions are still one sentence each.

## T8ba notes
`in-memoriam-data.js` holds the In Memoriam entries (new entries carry an `age` field; photos are `images/memorials/<slug>.jpg`, tracked as `memorial-<slug>.jpg`). `library-descriptions.js` and `musicals-histories.js` patch the 138 book and 62 musical descriptions by exact title (sources `qa/t8ba_books.py`, `qa/t8ba_musicals.py`).


## T8bb notes
`stadium-explorer.js` is mounted by `#league-stadium-mount[data-room]` on the eight domestic league rooms; `league-venues.js` adds their grounds. `qa/t8bb_data*.py`, `t8bb_enrich.py` and `t8bb_inject.py` write the baseline-country food, drink and places entries (do not re-run `t8bb_inject.py` after `t8bb_enrich` has been applied, it would drop the enrichment sentences). `qa/t8bb_econ.py` holds the Economic Ideas laureate notes.

## T8cc notes
Airport sprites: `airport-sprites.js`. Athlete wiring: `lll-athlete-links.js`, with team-to-athlete swap in `lll-profile-modal.js`. Search: `awards-search.js`, `sports-room-search.js`. `qa/check-unlinked-jpgs.py` writes `photo-unlinked-data.js` for the Photo Checker box. Fossil stories live in `FOSSIL_STORIES` at the end of the fossil block in `data.js` (source dicts: `qa/t8cc_fossil_b*.py`). The 71 baseline country dossiers were NOT deepened in T8cc.

## T8cd notes
Adds efl.html, tennis profile cards, E-key modals, Michelin Restaurant Walk, 88 constellation sprites, Beam curator, wing building heroes and isometric room stages. Airports, aircraft and military catalogues are deferred.

## T8ce notes
- New rooms: aircraft-airlines, military-vehicles, airports-atlas (partial: 341 airports, not 47,242), all on lll-catalogue.js.
- Security: _headers and netlify.toml (CSP keeps 'unsafe-inline'), lll-security.js, integrity-manifest.json (corruption detector, not tamper-proof). Regenerate with qa/build-integrity.py last.
- Anatomy: three-lite.js offline fallback. astral.js still needs the CDN.
- Dossiers: 15 of 71 baseline countries deepened (qa/t8ce_dos1.py, qa/t8ce_inject.py).
- Deferred: island rework, card-interactivity audit, full airport set, championship rooms other than F1.

## T8cf notes
- Placeholders are text-free (images/countries/awaiting-photo.svg, lll-immersive.css tail).
- Musicals: musicals-extra.js (31 added), musicals-scenes.js (extended synopsis + scene context); the manifest builder reads both. Scene lines for some later titles are short and need an editorial pass.
- Global Airport Terminals: airport-hubs-data.js (15 hubs), ?hub=IATA on airport-terminal.html.
- global-companies.html: data from qa/t8cf_companies.py; revenue figures are rounded, no market caps.
- PL squads: qa/build-photo-manifest.py indexes every player in pl-squads-2026-11-21.js.
- Not done: FIFA national team cards and multi-year rosters, every-Olympian profiles, Makers and Moments bios (793 entries with empty biography), remaining baseline dossiers.

## T8cg notes
- FIFA: `fifa-wc-data.js` (22 champion squads from `qa/t8cg_wc_squads.py`, Wikipedia squad pages, fetched 2026-11-27) and `lll-wc-team.js/.css` (team card, searchable team grid, player profile section via `LLL_WC_PROFILE.section`, hooked in `athletes.js`). Loaded on `fifa-world-cup.html` only. Teams outside the finals, 2026 squads and managers are Not yet sourced.
- Musicals: scene lines for the 31 added shows live in `qa/t8cg_scenes.py` and are merged into `musicals-scenes.js`.
- Makers: first 100 entries have `biography` and `bioBatch:1` in `makers-moments-evergreen-data.js` (`qa/t8cg_makers_bios.py`, written from general knowledge, not fetched per person).
- Dossiers: `qa/t8cg_dos2.py` (25 baseline countries in case order; inject with `qa/t8ce_inject.py t8cg_dos2`). Cases 96-120 are not baseline, they were already full dossiers. History figures open a profile card (`fieldnotes.js`, `lll-fig-open.css`); photo slots keep the `notes-<cc>-<slug>.jpg` names.
- Not done: Makers 101-793 biographies, 31 baseline dossiers.

- T8cg (this round, 1 Dec): F1 Qatar GP, tennis year-end, `standings-2026-27.js` (+`lll-standings.js`), filename-free placeholders, `qa/t8cg_food_dedupe.py` (+`food-canon.js`, `qa/food-slots.json`: one `food-/drink-<slug>.jpg` per dish), `qa/t8cg_masterchef.py` (+`masterchef-data.js`, `lll-masterchef.js`), `lll-winner-links.js`, `lll-country-links.js`.
- Not done in T8cg: Björn Frantzén is recorded as a guest judge on MasterChef Ireland (Season 2) and MasterChef Sweden, per the project owner, not a Singapore judge (Bjorn Shen is listed for Singapore); the F1 career, year, pole and team tables now run through Qatar (round 22), with Qatar fastest laps Not yet sourced; most baseline food descriptions are one or two sentences; search audit only covered 'an' queries on 53 pages.


## T8ci (2 December 2026): research and gap-elimination pass
- Done: 49 venue capacities; Southampton deduction resolved; League One and League Two tables; people, inventions and wildlife for the 31 baseline dossiers; Henley passport ranks for all 71 baseline passport notes; award ledger gaps for Golden Melody, MAMA, Melon, Seoul Drama, Obie, Drama Desk, Soul Train, Golden Joystick and American Comedy; label standard (Not yet established = undecided future events, No award given = no prize or ceremony, Not yet sourced = past fact not confirmed); F1 career, year, pole and team tables through Qatar; Floating Island and Changi Jewel art.
- Not done (honest list): 2025 MotoGP rounds 14-22 rider rounds and 2002-2015 MotoGP entry lists (no reachable source with the tables); Rose d'Or winners; Obie and Seoul Drama years the sources did not list; BET and other ledger gaps; Qatar fastest laps and penalties; Wikimedia photo pre-loading (no network from the build shell); Zoo, Gallery, Library, Michelin Walk, F1, Stadiums and Constellations scene upgrades; a full 126-page manual sweep (automated QA only); detailed rewrites of short descriptions site-wide (the new dossier wildlife lines are one sentence each).
- New dossier content is written from established general knowledge, with conservation statuses flagged for IUCN recheck.

## T8cl (2 December 2026)
- Done: Venues Atlas (venues-atlas.html, venue-atlas-data.js, venue-profile.js/.css) with 323 venues and clickable Venue Profile Cards; Stadium Simulator (stadium-sim.js/.css) for football, basketball, boxing and racing with Mode 1 broadcast and Mode 2 user control; F1 2026 points audit through Qatar (constructors, driver-year rows and win list all agree).
- Capacities: Wikipedia list pages read 1 Dec 2026 (MLB, NBA, Premier League, La Liga, French stadiums, tennis, MGM Grand Garden Arena). Serie A and Bundesliga extractions failed, so those grounds carry Not yet sourced capacities, as do cricket grounds, MotoGP circuits and most boxing venues. Opened years, surfaces, roofs and events for rows not on those pages are general knowledge and not individually source-verified.
- Not done (honest list): simulators for baseball, American football, tennis, cricket and rugby (those venues show no simulator button); World Cup 2026 and every league's full venue list (only the grounds named in the atlas); real recorded line-ups (football classic mode uses each nation's champion squad, with placeholders where the site has none); a classic basketball game.

## T8ck (4 December 2026)
- Done: five Makers and Moments death dates corrected and moved to the right weeks; Red Bull vs McLaren tie cited to FIA Section A Article A2.1.4(c) (the rule is not numbered 7.2 in the 2026 documents; the countback is from the site's own win list, not a published FIA table); runner-up finals listed on World Cup team cards; lowercase .jpg check; flight cockpit input-focus guard; CSP re-read (only cdn.jsdelivr.net is used for scripts, fonts and flagcdn images are allowed).
- Not done (honest list): runner-up squads 1930-2022 (rosters not sourced, labelled Not yet sourced); MotoGP 2002-2015 season race winners and 2025 rounds 14-22; Rose d'Or; and all of the new large builds in the brief (Venues Atlas and venue profile cards, dual-mode stadium simulator, Griffith Observatory page with 88 constellation dossiers, dig-site fossils, wonders room, time-machine merge with Newton's Garden, inventor's workshop, hangar pages, awards gala and Nobel hall, makers and mythology emblems, 500-species zoo with biomes).

## T8cj (3 December 2026)
Done: 62 musicals' Scene 1-3 captions rewritten (musicals-scenes.js, mirrored in Photo Checker briefs); wildlife text in the 31 baseline dossiers expanded to 2-3 sentences (qa/t8cj_wild.json); biographies added for every dated Makers and Moments entry (qa/t8cj_makers.py; written from general knowledge, flagged "not individually source-verified"; 12 wrong birth years corrected, day-level mismatches left for review); 85 World Cup team cards (fifa-wc-teams.js); all 88 constellation figures; Michelin Counter/Walk interiors (lll-iso-room.js); Stadium Explorer isometric venue art; Olympian name links verified on olympics-2/6/8/9 games; tennis slots already registered (28).
Not done / honest limits: Wikimedia photo pre-load (no shell network); historic World Cup squads other than champions and all 2026 squads (Not yet sourced); the official FIA Red Bull/McLaren tie order (rule-based only, not checked against a published table); MotoGP 2025 rounds 14-22 and 2002-2015 entry lists; Rose d'Or winners; zoo, gallery and library scenes were already at the layered finish and not changed further; makers calendar dates that look off by a day (e.g. Hal Blaine, Billingsley, Wieniawski, Leonardo, Michelangelo) are listed for editorial review, not changed.

## T8cm (pass 2, released 2 December 2026)
- Done: F1 Circuit Explorer cards (official Grand Prix title, A-Z default, chronological toggle, 78 circuits, no circuit jpgs in root); F1 2026 + all-time head-to-head; Current season / all-time panel on every Wing 06 compare lab (real standings for football clubs and NBA teams, otherwise Not yet sourced); Stadium Simulator baseball, American football, tennis, cricket and three classic NBA Finals games; Serie A / Bundesliga / Test cricket / MotoGP / boxing capacity fill (venue-atlas-data.js) and 19 added grounds (341 venues); Field Guide Zoo (zoo-500-data.js, zoo-500.js/.css, qa/build-zoo-500.py) and Fossil dig-site (fossil-dig.js/.css).
- Honest limits: zoo sprites are code-drawn body-plan illustrations (not species-accurate plates); only 217 of 500 species have an IUCN category (editor's knowledge, not re-read live), the rest read Not yet sourced; zoo diets are group-level; biomes are a simplified grouping, with only 14 polar and 33 cavern species available in the dossiers; cricket player names are numbered placeholders; tennis/cricket/baseball/NFL simulations are not replays of real matches; capacities not on the Wikipedia/Bundesliga.com pages read Not yet sourced (Wolfsburg, Berlin Olympiastadion, Millerntor, Brno, Balaton, Misano, Aragon, Red Bull Ring, Sachsenring, Newlands, Trent Bridge, Headingley, Edgbaston, Kingsmead, Kensington Oval, Sabina Park, Basin Reserve, WACA, Sophia Gardens, Tokyo Dome, Thomas & Mack, Caesars Palace, Kingdom Arena, AT&T Stadium, Araneta); the 500 zoo plaques reuse dossier text, so no new species photos were added (the existing animal-<slug>.jpg slots are shared).

## T8cn (Pass 3, 2 December 2026)

Built and tested this pass: zero-leak gate (`qa/check-no-public-slots.py`, in `run-all.sh`), working Syllabus search in both search bars, The Curators (Beam, 9 Wing Curators, a Room Curator per room, showcase in the Grand Atrium and `curators.html`), Griffith Observatory Milky Way with 88 dossiers, Wing 05 Wonders, unified Time Machine (Newton's Garden is an era; `newtons-garden.html` redirects), local flags (no black squares), de-duplicated food photo slots, venue capacities, iconic cricketers.

Honest limits:
- Constellation asterisms and deep-sky objects that could not be confirmed read "Not yet sourced".
- Wing Curators follow the site's real nine wings, so "Quantum Physicist" and "Field Naturalist" are Room Curators, not Wing Curators. All characters are fictional.
- Wonders photo slots are placeholders until photos are supplied.
- The Cricket XIs are iconic names, not real match line-ups; the cricket sim was syntax-checked and not browser-tested.
- Capacities for Millerntor, Brno, Balaton Park, Sachsenring and several cricket grounds are still "Not yet sourced". Red Bull Ring, Aragón and Misano figures are circuit infobox totals, not per-event.

Why earlier asks were not done: in earlier passes the large builds (Masters, Griffith redesign, Wonders, Time Machine merge) were each listed under "Not done" and deferred in favour of data fixes, so they never reached the top of a pass. This pass built them first.

The Hangar: there is no hangar page. Only a "Hangar Chief Mechanic" Room Curator exists. A real Hangar room is not built yet and is the recommended next pass. The Floating Island was left untouched.

## T8co (2 December 2026) — Pass 4

- **Hangar** (`hangar.html`, Wing 04): 28 machines, dossiers, comparison tool. Generated by `qa/build-hangar.py`. Specs are compiled from general references and not individually verified; accuracy, fuel and armour often read "Not yet sourced".
- **Inventor's Workshop** (`innovation.html`): 24 inventions; patent numbers unchecked.
- **Awards Gala** (`awards-gala.js`, injected into all `awards*.html`) and **Nobel Prize Hall** (`nobel-laureate-hall.js`): curated notes for about 33 laureates only; the rest show "Citation not yet sourced" plus an official-archive link.
- **Makers & Mythology emblems** (`makers-emblems.js`, `pantheon-hall.js`).
- **On This Day**: `qa/history/01..12.txt` (`day|E/B/D|year|text`) → `qa/build-history.py` → `history-data.js`; UI in `on-this-day.js/.css`, hosted at `#otd-app` on `birthday.html` and `makers.html`. 1,836 entries over all 366 days, from general knowledge, not individually source-checked; each date links to Wikipedia. Quiet dates have fewer entries by design. Run `python3 qa/build-history.py` after editing any text file (it rejects uncertainty markers).
- **Cricket Simulator**: browser-tested in Mode 1 and Mode 2 at 1280 and 375.

## T8cp (3 December 2026) — Pass 5: data wings

- **F1 Databank** (`f1-databank.html`): built by `qa/build-f1-databank.py` from F1DB (CC BY 4.0, f1db/f1db). bigdataf1.com cannot be bulk-copied, so the same open dataset is presented in the same shape (standings, tables, record book, leaderboards). Not copied from bigdataf1.
- **F1 profiles** (`qa/build-f1-profiles.py` → `f1-profiles-data.js`, lazy loaded): per-driver, per-team and per-circuit profiles from F1DB. Checked against bigdataf1's Lando Norris page (debut, first win, hat tricks, 2025 podium record, 2026 teammate head-to-head all agree). Headline totals use F1DB's own numbers; 36 totals differ by one in the 1950s shared-car drives. Laps led is not in F1DB and reads Not yet sourced.
- **People Registry** (`people.html`): `qa/build-people-registry.js` merges F1DB drivers, the Athlete Hall, Michelin and MasterChef chefs, Nobel laureates, In Memoriam 2026 and Oscar nominees (oscar_data ids). Merge rule: exact folded name within the Lab's own lists; Oscar nominees merge with another list only when listed in `SAME` in the script (verified same person), because of homonyms. Deep links: `athletes.js` opens `?ath=<sport>&name=<name>`; the Oscars ledger accepts `#q=` and `#c=`.
- **Not done yet**: full MLB, cricket, football and basketball career data (open sources could not be downloaded: GitHub access for new repositories was unavailable and cricsheet.org is blocked from the build shell), the 9,000-airport atlas, the room polish audit and a single refresh workflow.
- **Animal A-Z Atlas** (`animal-atlas.html`): `qa/build-animal-atlas.py`. a-z-animals.com could not be mirrored (blocked from the build shell); the atlas covers only the Lab's 500 species. 47 statuses read Not yet sourced; statuses come from the editor's knowledge and were not re-read live.
- **MICHELIN World Atlas** (`michelin-world.html`): `qa/build-michelin-world.py` from ngshiheng/michelin-my-maps (MIT). Community snapshot; inspectors' description text is deliberately not copied.
- **Academy Awards Ledger** (`oscars-ledger.html`): `qa/build-oscars-ledger.py` from DLu/oscar_data (BSD 2-Clause), ceremonies 1 to 98. Other award bodies (Grammys, BAFTA, Emmys and so on) are not in this ledger yet.
- **Search**: homepage wing search lists clickable hits (`wings-world.js`, `lll-search-hits.css`).

## T8cs (2 December 2026): airport terminals and the one-file refresh

### How to update results in 2 minutes
1. Open `data-refresh-overrides.js` and add one entry. For a new Grand Prix, add a race to `f1.races` with the year, round, winner, team and any of pole, fastestLap, second, third, laps and time. Ids are the F1DB slugs (the text after `#d/` or `#c/` in a profile link). For a decided title, add `f1.champions[year]`; for new tables, add `f1.standings`. Commented examples are in the file.
2. Run `python3 qa/check-overrides.py` to confirm every id resolves.
3. Run `python3 scripts/rebuild_all.py --checks`. It rebuilds the photo manifest, image index, Syllabus index, museum cast, SEO pack and sitemap and integrity file, then runs the fast gates.
4. Zip the folder with `index.html` at the root and drop it on Netlify.

Once F1DB publishes the same result, `python3 scripts/refresh_results.py f1 --download` (or `--csv-dir DIR`) rebuilds from the new data; delete the override then. Other subcommands: `oscars FILE`, `michelin FILE`, `airports FILE`, `people`.

### Airports
- `airport-hub-scenes.js` holds the 15 hub scenes used by `airport-terminal.js`; gate numbers are illustrative and the board shows sample routes only.
- The worldwide list needs OurAirports `airports.csv` (public domain, ourairports.com/data), which this build shell could not fetch. Run `python3 scripts/refresh_results.py airports airports.csv`; until then the 341 curated airports ship.
- Limits: the override covers the F1 Databank; other sports rooms and award winners still take edits in their own data files (`winners-*.js`).

## T8ct (2 December 2026)
- The OurAirports `airports.csv` did not reach the build session, so the atlas still ships the 341 curated airports. Run `python3 scripts/refresh_results.py airports airports.csv` with the file to make the full list live.
- Polish audit: `E` on every gate, board, plaque and landmark of the 15 hubs; a 138-page overflow, error and contrast sweep at 1280 and 375. Fixed chip and tab contrast (`venue-profile.css`, `zoo-500.css`) and fossil layer colours (`fossil-dig.js`).

## T8cu (2 December 2026)
- Wing 01 Cosmos has five rooms; the constellation sprites are built by `python3 qa/constellation-stars.py` from the principal-star positions listed in that file (35 constellations). Add a constellation by adding its stars and lines there.
- `glossary-data.js` holds the Cross-Sport Glossary; add a term as one line.
- Born and died dates: add a verified line to `people-dates-overrides.js`, then `python3 scripts/rebuild_all.py` (it runs `node qa/build-people-dates.js`).
- Airports: still waiting for OurAirports `airports.csv` (see T8ct).

## T8cv (2 December 2026)
- Wildlife: 13 biomes (`zoo-500-t8cv.js` overlay re-homes species, fixes archetypes, adds markings and tile colours), photo modal with corner sprite and Field fact, WWF/IUCN/Re:wild/Fauna & Flora/WCS links, research-log deep links (`animals.html?species=&from=&country=`) with a return prompt, `policy.html#wildlife-links`.
- UN observances: `un-observances-data.js`, `un-observances.js/.css` (Wing 05, `alliances.html#un-observances`) and a UN box in On This Day. Alliances: 31 in `data.js`.
- The Curators: `curators.html`, `curators-data.js`; `masters.html` is a redirect stub; generator wording updated in `qa/build-museum-cast.py`.
- Constellations: `constellation-dossier-t8cv.js` (alpha, Messier, asterisms, DSO, myth links); fossils: brush and collection in `fossil-dig.js`.
- Honest limits: OurAirports is blocked in the build environment, so the ~9,000-airport import is replaced by a link-out; Messier, Bayer-alpha and myth links are entered from the editor's knowledge and not live-checked; 53 constellations still use schematic sprites; sprite silhouettes were improved through palette, markings and archetype fixes, not redrawn one by one.

## T8cw (9 December 2026)
- **Fossil sprites:** `fossil-sprites.js` draws a distinct isometric sprite for each of the 269 fossils (about 40 body plans tuned per species; stylised, not reconstructions). Used by `fossil-dig.js` in the grid, chips and cards. Tap on a phone reveals and opens a fossil.
- **Fact or Fiction:** `fact-or-fiction-to-5000.js` (built by `qa/build-fof-5000.js` from the Lab's own datasets) takes the bank to 5,195 statements. `node qa/check-fof-unique.js` fails if there are fewer than 5,000, any duplicates or any entry lacking statement, flag, explanation or wing. Statements are checked against the Lab's records, not outside sources.
- **Constellations:** `qa/constellation-stars.py` plus `qa/constellation-stars-ext.py` build `constellation-exact.js` for all 88 constellations. Star positions are from the editor's recall and are not yet cross-checked against an external catalogue.
- From this pass on, release notes, the README and `sitemap.xml` carry 9 December 2026 (`_TODAY` in `qa/build-seo-pack.py`).
- **T8cx:** `qa/check-fof-unique.js` joins `qa/run-all.sh` (24 checks). Fact or Fiction shows a score and a wing tag. Nine small constellations (Equ, Vul, Aps, Ant, Cae, Lac, Men, Tel, For) gained fainter stars with provisional positions.
- **T8cz (airlines):** `airlines-directory-data.js` (built by `qa/build-airlines-t8da.js` from `qa/t8da-*.txt`: 65 new airlines, 35 new aircraft, terminal rosters for 15 hubs), `aviation-merge.js` (merges into `LLL_AVIATION`, derives years/flights estimate/terminals), `aircraft-airlines-room.js` (new airline fields, hubs, fleet backlinks), `lll-catalogue.js/.css` (photo frame with placeholder, `html` fields, `extra` block, hashchange), `airlines-leaderboard.js`, `airport-terminals.js` (rosters on `airport-terminal.html` and `departures.html`). Tail-logo slots: `airline-tail-<id>.jpg` in `qa/build-photo-manifest.py`.
- **T8cz (zoo):** `zoo-exhibits.js` (live roaming exhibits per biome room), `zoo-500-profile.js` (diets, weird facts, 6 statuses, fossil diets; built by `qa/build-zoo-profile.js`), `zoo-500.js` (zoo map, room view, A-Z atlas, split modal), `fossil-dig.js` split modal, `animal-atlas.html` now a redirect stub to `animals.html#az`, 28 people dates in `people-dates-overrides.js` (editor recall; rest stay 'Not yet sourced').
- **T8cy:** `fossil-dig.js` / `fossil-dig.css`: the fossil modal shows the photo slot (`f.photo`, e.g. `fossil-allosaurus.jpg`) in the main frame, the sprite in the corner, and a text-free camera-icon placeholder when no photo exists. Mirrors `zoo-500.js`.

## Claude Code skills and Figma MCP

`.claude/skills/` holds five project skills: `impeccable` (design detector and playbooks; run `.claude/skills/impeccable/scripts/impeccable detect --json <files>`), `design-taste-frontend-lite`, `emil-design-eng`, `playwright-skill` and `figma-use`. `.mcp.json` registers the Figma MCP server (`https://mcp.figma.com/mcp`, which needs a Figma sign-in). `netlify.toml` returns 404 for `/.claude/*` and `/.mcp.json`, so none of this is served.

## T9a (10 December 2026)

- What's New is rewritten as release-level entries, each dated "Week of <Wednesday>".
- Curriculum: Wing 06 rooms have their own "Sport & Physical Education" section (`wings.html#sport`).
- Newton's Garden is the Scientific Revolution era of the Time Machine (`time-machine.html#era-1666`); `_redirects` sends the old URL there.
- Wing 09 is one room, `michelin.html`, with Leaderboards, Directory and Editions tabs (`michelin-unified.js/.css`, built once by `qa/build-michelin-unified.py`). The old edition pages and `michelin-world.html` are redirect stubs plus 301s in `_redirects`. Chef dossiers render inside `people.html` (`people-chef-dossier.js`).
- The Hall of Doors (`index.html`) gets architectural doors and drawn wing emblems (`atrium-doors-t9a.css`). The house icon no longer covers wing emblems (`lll-wing-hero.js`, `lll-wing-skin.js`).
- Airports Atlas is a 3D globe (`airports-globe.js/.css`, land from `world-data.js`); `airports-map.js` is no longer loaded.

## T9b (10 December 2026)

- **Fixtures:** `sports-fixtures.js/.css` adds "Every match, in order" to the Premier League, La Liga, Serie A, Bundesliga, Ligue 1 and EFL rooms. Data: `fixtures-<league>.js` (lazy-loaded), built by `qa/build-fixtures.py <dir>` from openfootball football.json (CC0; download `<season>/<code>.json` files into one dir named `<season>.<code>.json`). Past matches without a score in the source show Not yet sourced; 2019-20 curtailments carry a note.
- **Club files:** `club-facts.js` from `qa/build-club-facts.py` (Wikidata, CC0; sources in `qa/sources/wikidata-club*.json`). 271 fixture names map to 245 clubs; Rennes, Livorno and SPAL are unmatched. Only 57 clubs have sponsors recorded on Wikidata.
- **F1:** season calendars in `f1-databank.js` show F1DB's official race name (title sponsor included) with the short name underneath.
- **Animals:** `az-profile-t9b.js/.css` replaces the profile on `animal.html` with 13 sections. `az-taxa.js` (from `qa/build-az-taxa.py`, Wikidata CC0) gives classification and IUCN category for 2,622 animals. Wikidata mass/length/lifespan were tested and rejected (egg or juvenile values without qualifiers). a-z-animals.com could not be reached from the build environment; all prose is the Lab's own, assembled from the fields held.
- **Hangar Registry:** `registry-wd-data.js` (from `qa/build-registry-wd.py`) adds Aircraft carriers (463) and Airliner models and variants (626) tabs to `hangar-registry.html`.
