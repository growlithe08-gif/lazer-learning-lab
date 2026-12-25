# User briefs, 25 December 2026, sent while the zoo was being built

Saved word for word: airport and hangar, real-counterpart airports with the 5-stage standard, and the dual-mode sports simulators.

---

Inspect the full Airport and Hangar source files before editing (`airport-terminal.html`, `departures.js`, `hangar-variants-data.js`, `hangar-variants.css`, and their 3D builders in `lll3d-src/` and `qa/blender/`). Keep the toy-style notice ("models and animations are not 1:1 with real life") on every plaque and footer, log all new work under Week of December 30, 2026 (30 December 2026 / 2026-12-30) while leaving prior weeks and factual read dates untouched, and stop after this run to report counts and open questions.
1. Airport Terminal (`airport-terminal.html`, `departures.js`, 15 Hub Landmarks)

* Keep each of the 15 hub airports visually distinct with its own roofline, interior landmark, and sky mood rather than repeating one shell.
* Upgrade every service point into bevelled, interactive 3D booths: check-in counters (issuing a dated session boarding pass for the chosen route), security lanes, gate podiums, duty-free/concession kiosks, and the moving baggage carousel.
* Add gentle, continuous Disney-style secondary motion even when the visitor stands still (split-flap departures board clicks, slow taxiing aircraft past the glass, rotating radar dish, gently swaying terminal banners; disabled under `prefers-reduced-motion`).
* Keep airside apron asphalt, brushed aluminium fuselages, and low-glare curtain-wall glass rendered with PBR roughness contrast and selective focal lighting (bright gate bays and landmark core, softer perimeter shadows).

2. Planes (Commercial Airliners & Military Aircraft)

* Separate the aviation floor into distinct bays (commercial airliners, fighters/interceptors, bombers/transports, and rotorcraft/experimental) rather than one flat row.
* Build each airframe through our 5-stage craft pipeline and interactive Exploded View / Build-Stage slider (1. Blueprint shapes and simple colouring, 2. Clay sculpt, 3. PBR aluminium/composite/canopy glass, 4. Control surfaces, landing gear, and intake/nozzle detail, 5. Selective overhead hangar spotlights), separating fuselage, wings, engines/nacelles, tail surfaces, and cockpit/canopy.
* Add continuous idle motion (slow fan-blade/propeller spin, beacon pulse, subtle control-surface trim; off under `prefers-reduced-motion`).

3. Tanks & Armoured Vehicles

* Stage tanks on textured concrete and gravel plinths with weathered rolled-homogeneous-steel roughness, rubber track pads, tow cables, hatches, and periscope optics.
* Wire the 5-stage Exploded View slider to lift the turret ring, main gun barrel and mantlet, hull glacis/side skirts, powerpack/engine deck, and track-and-roadwheel suspension cleanly with labelled callouts.
* Add smooth ease-in/ease-out turret traverse with slight anticipation/settle and gentle idle exhaust shimmer (respecting `prefers-reduced-motion`).

4. Ships & Naval Vessels

* Stage battleships, aircraft carriers, submarines, and ocean liners in recessed dark-water basins with planar reflections, subtle surface ripples, and projected caustics along the basin wall (plus a balanced/low fallback on the Graphics toggle).
* Wire the 5-stage Exploded View slider to separate hull, armoured belt/deck, superstructure/bridge island, main turrets or flight-deck elevators, and funnels/propulsion shafts.
* Keep gentle idle buoyancy bobbing, slow radar sweep, and wake ripples running while stationary (off under `prefers-reduced-motion`).

5. Deep Research Cards, Controls & Verification Gate

* Apply our Zeus-grade card structure across every aircraft, tank, and ship variant using batched Firecrawl and Wikidata SPARQL lookups: Identity & Designation (common service name as headline; factory/project code inside), Role & Era, Manufacturer/Shipyard & Country, Dimensions/Displacement/Powerplant/Range/Crew (using exact published units), Service History & Dated Turning Points, Primary Sources, Stated Variant Accounts where published figures disagree, and inline captioned `<figure>` slots placed right beneath the paragraph mentioning each craft or variant.
* Omit blank fields cleanly: zero "Not yet verified", "Not yet established", or "Not on record" labels anywhere on exhibit views (keeping verification explanations solely in `policy.html`).
* Run walkable flood-fill reachability from each room's start point so every gate, booth, plinth, and basin walkway is reachable; verify click-free WASD/arrow walking plus drag-orbit, scroll-zoom, Q/E rotate, Reset Camera, and touch controls; pass `python3 scripts/rebuild_all.py --checks` and Playwright checks at 1280px and 375px (0 JS errors, 0 horizontal overflow, 0 non-photo 404s); commit and push to main; package a clean zip at the archive root excluding `.claude/`, `qa/`, `scripts/`, `beam-server/`, `lll3d-src/`, `netlify/`, `.mcp.json`, internal `.md` docs, `.jpg` files, and raw working audit CSV/JSON dumps.

Inspect the full Airport and Blender/Three.js asset pipeline before editing (`airport-terminal.html`, `departures.js`, `room3d-airport.js`, `lll3d-src/`, and `qa/blender/`). Keep the plain-language notice on every room plaque and footer ("models and animations are toy-style interpretations and not 1:1 with real life"), log all new work under Week of December 30, 2026 (30 December 2026 / 2026-12-30) while leaving prior weeks and factual read dates untouched, and stop after this run to report exact changes and open questions.
1. Real-Counterpart Architecture for All 15 Hub Airports
Model each hub terminal after its actual building layout, roof structure, material palette, and signature interior feature (sourced from architectural references via Firecrawl rather than guessing dimensions or gate letters):

* Derive each terminal's plan shape (pier, satellite, linear, X-shaped, or vaulted concourse), roof geometry (diagrid, undulating waves, barrel vaults, cantilevered eaves, or steel arches), primary finishes (terrazzo, timber slats, exposed steel trusses, low-iron curtain glass), and real terminal/concourse lettering directly from verified airport references.
* Anchor each hub's signature real-world space along the main sightline — for example, Singapore Changi's glass vortex dome and terraced indoor planting linking the terminals, London Heathrow's curved wave roof and long glazed concourse, Tokyo Haneda's timber-and-steel vaulted departure hall, Amsterdam Schiphol's central plaza and airside piers, Paris Charles de Gaulle's circular concrete-and-glass ring with crossing escalator tubes, Istanbul's vaulted ceiling skylights, and Sydney's harbour-facing concourse — while giving every remaining hub in the 15-hub list its own verified real-world architectural counterpart (never reusing a generic shell with swapped accent colours).
* Match each airport's local sky mood, airside apron layout, jetbridge geometry, split-flap/digital departures board style, and interactive service booths (check-in counters issuing a dated session boarding pass, security lanes, gate podiums, concession kiosks, and moving baggage carousel).

2. Universal 5-Stage Modelling Standard Across Every 3D Asset on the Site
Apply one consistent modelling workflow to every new and reformed 3D asset — buildings, airport terminals, habitats, animals, humanoids, vehicles, ships, antiquities, kitchen machines, and props — and expose all five stages inside the interactive Build Process / Exploded View slider:

1. Stage 1 — Blueprint Shapes & Scale Blocking: clean primary volumes with flat diagnostic colours, verified against real-world proportions (humanoid height, doorway clearance, enclosure trench depth, wingspan, and hull beam) before adding detail.
2. Stage 2 — Clay Form Transformation: bevelled edges, organic curves, recessed niches, wheel arches, and jointed limb shoulders/haunches in matte clay (no un-bevelled boxes, floating hoops, or inside-out shells).
3. Stage 3 — Real-World PBR Materials: calibrated albedo, roughness, normal/bump, and metalness maps (brushed aluminium, rolled steel, weathered asphalt, terrazzo, warm timber, carved stone, low-glare glass, animal coat/scales, and water caustics/reflections with High / Balanced / Low quality scaling).
4. Stage 4 — Fine Structural & Functional Detail: mullions, jetbridge bellows, control surfaces, hatches, rigging, recessed bronze inscription plates, mouldings, signage, and working booth counters.
5. Stage 5 — Selective Focal Lighting: never light an entire room evenly; aim warm key spotlights at the hero subject with soft rim separation and darker surrounding circulation lanes so the visitor's eye goes straight to the brightest spot.

3. Animation, Reachability & Verification Gate

* Animate every living or mechanical asset using Disney's Illusion of Life: ease-in / ease-out velocity curves, anticipation pull-backs before turns or leaps, and continuous idle secondary motion while stationary (hair, ears, tails, fish fins, fan blades, radar sweeps, terminal banners, and taxiing aircraft; disabled under `prefers-reduced-motion`).
* Omit blank fields cleanly (zero "Not yet verified", "Not yet established", or "Not on record" labels on exhibit views; policy explanations stay solely in `policy.html`).
* Run walkable flood-fill reachability from every room's start point, verify click-free WASD/arrow walking plus drag-orbit, scroll-zoom, Q/E rotate, Reset Camera, and touch controls, pass `python3 scripts/rebuild_all.py --checks` and Playwright checks at 1280px and 375px (0 JS errors, 0 horizontal overflow, 0 non-photo 404s), commit and push to main, and package a clean zip at the archive root excluding `.claude/`, `qa/`, `scripts/`, `beam-server/`, `lll3d-src/`, `netlify/`, `.mcp.json`, internal `.md` docs, `.jpg` files, and raw working audit CSV/JSON dumps.

Inspect all sports rooms, lazy-loaded athlete/title ledgers, and `stadium-sim.js` / `sports-sim-chess.js` in full before editing. Keep the plain-language notice on every room plaque and footer ("models and animations are toy-style interpretations and not 1:1 with real life"), follow the one-championship-per-room rule with zero duplicated title tables across rooms, log all new work under Week of December 30, 2026 (30 December 2026 / 2026-12-30) while leaving prior weeks and factual read dates untouched, and stop after this run to report exact counts and open questions.
1. Dual-Mode Simulator Standard Across Every Sport
Build every sports simulator on the shared Three.js / R1 pipeline (`opts.scene3d`, 5-stage craft pipeline, selective focal lighting on the playing surface, ease-in/ease-out Disney motion with continuous idle movement when paused, and High / Balanced / Low quality toggle; respecting `prefers-reduced-motion`):

* Watch Mode (Seat Preview + Random Match): Open with a slow cinematic flyover around the venue bowl, court, track, or arena. Clicking any seat or grandstand section previews the sightline from that exact angle before returning to the live feed. Run the match using official current teams, drivers, fighters, or players from the room's verified roster, and display a clear, permanent notice on screen that simulated outcomes are randomly generated rather than real results or predictions.
* Play Mode (Direct Control, No Seat Picker): Drop straight into action with click-free WASD / arrow-key movement plus context action keys (and 44px+ touch buttons on `375px` phones). For team ball/puck sports, use EA-style auto-switch control of whichever player holds or is nearest the ball/puck, with pass, shoot/strike, sprint, and manual player-switch controls.

2. Room-by-Room Approach (Venue, Simulator & Unique Scope)

* Formula 1 (`f1`): Keep the 78 circuit cards with F1DB layout histories and 1950–2026 standings. Watch: flyover of the selected circuit with grandstand preview and random Grand Prix simulation (pit windows, tyre compounds, DRS/overtake states). Play: cockpit/chase lap and race control with throttle, brake, steering, and pit call.
* NASCAR (`nascar.html`): Keep Cup (1949–2026), O'Reilly Auto Parts Series (2026 sponsor name), Truck Series (Craftsman through 2026; FedEx Freight starting 2027), and the four crown-jewel ledgers. Watch: banked oval/road flyover, spotter-stand/grandstand seat preview, and random stage race with cautions and overtime. Play: drafting, bump-draft/lane line, pit strategy, and restart timing.
* MotoGP: Keep 500cc/990cc/800cc/1000cc (noting the 2027 850cc shift), Moto2, Moto3, and MotoE. Watch: circuit flyover with corner-bank seat preview and random Tissot Sprint or feature race. Play: lean-angle cornering, braking markers, and wet flag-to-flag bike swap.
* Association Football (World Cup, domestic leagues & continental cup rooms): Scope each room's venue finder and trophy ledger strictly to its own competition (one championship per room). Watch: bowl flyover, tier/corner seat preview, and random 90-minute match (plus extra time / shootout where the competition uses it). Play: EA-style nearest/on-ball control with short/through pass, shot power, tackle, sprint, and switch.
* Basketball (NBA, WNBA, EuroLeague): Hardwood court with planar sheen and shot clocks above both backboards. Watch: bowl flyover, courtside/upper-deck seat preview, and random four-quarter game with 24s shot clock. Play: EA-style on-ball/nearest-defender control with pass, jump shot/layup release timing, steal/block, and switch.
* American Football (NFL / AFL lineages): Floodlit gridiron bowl with yard markers and goalposts. Watch: stadium flyover, sideline/end-zone seat preview, and random four-quarter drive simulation. Play: pick play concept, snap, control QB or ball carrier (and nearest defender on defense), pass to open receiver route, juke/sprint, and tackle.
* Baseball (MLB / Negro Leagues record / international): Asymmetric diamond, dirt infield, warning track, and outfield wall. Watch: ballpark flyover, behind-home-plate/bleacher seat preview, and random 9-inning game with pitch count and bullpen changes. Play: pitch type/location selection when fielding, swing timing/zone control when batting, and baserunning advance/hold.
* Ice Hockey (NHL / WHA / international): Glossy ice sheet with planar reflections, boards, glass, and trapezoid. Watch: arena flyover, glass/upper-bowl seat preview, and random three-period game (plus 3-on-3 OT and shootout for regular season vs. continuous 5-on-5 OT for playoffs). Play: EA-style skater control with pass, wrist/slap shot, body check, poke check, and line change.
* Field Hockey: Water-based synthetic turf pitch with four 15-minute quarters (adopted 20 March 2014). Watch: pitch flyover, stand seat preview, and random match including penalty-corner routines. Play: EA-style stick control with push pass, hit/drag flick, tackle, and switch.
* Tennis: Dedicated court surfaces per tournament (grass, red clay, outdoor hard). Watch: stadium court flyover, umpire/baseline seat preview, and random match using the tournament's exact set and tiebreak rules. Play: court positioning, topspin/slice/lob/drop shot selection, and serve aim/power meter.
* Cricket: Oval ground with central pitch strip, boundary rope, and sightscreens. Watch: ground flyover, pavilion/boundary seat preview, and random Test, ODI, or T20 match with overs and wickets. Play: line/length bowling meter, shot direction/timing batting control, and call-run / hold decision.
* Boxing (`boxing-championship.html`): Canvas ring under selective overhead rig lights; keep all 1,818 WBA, WBC, IBF, WBO, and The Ring world champions exclusively in this room. Watch: arena flyover, ringside/balcony seat preview, and random scheduled-round bout with judges' scorecards. Play: choose any renowned fighter from the roster, manage stamina/guard, throw jab/cross/hook/uppercut, slip/weave, and clinch.
* MMA (`ufc.html`): Octagonal cage under overhead rig spotlights; keep all 14 UFC title lineages exclusively in this room. Watch: arena flyover, cage-side/bowl seat preview, and random 3- or 5-round bout under Unified Rules. Play: choose fighter, strike at range, shoot takedown/defend sprawl, advance ground position, and attempt submission/escape.
* Professional Wrestling (`wrestling.html`): Ring, entrance ramp, and swappable enclosures for Steel Cage, Hell in a Cell, Elimination Chamber, and WarGames (with zero MMA or boxing belts listed inside wrestler profiles). Watch: arena flyover, hard-cam/ramp seat preview, and random exhibition across the 31 match types (labeled clearly as random entertainment simulation). Play: grapple, strike, Irish whip, signature/finisher meter, pin/submission escape, and match-specific win conditions (climb cage, retrieve suspended belt, eliminate over top rope).
* Cycling (Grand Tours & Monuments): Road stages, mountain switchbacks, and velodrome track. Watch: helicopter/roadside flyover, climb/finish-line seat preview, and random stage with peloton breaks and jersey standings. Play: cadence/effort pacing, slipstream drafting behind riders, and timed final sprint.
* Chess (`chess.html`): Carved timber tournament hall with weighted Staunton pieces. Watch: hall overview, spectator-gallery seat preview, and random legal engine-vs-engine game with clock. Play: full legal chess against selectable strength levels and time controls (Classical, Rapid, Blitz, Bullet, Armageddon, Chess960).
* Olympic Games: Track-and-field stadium and aquatic venue linked to the Olympic archive. Watch: bowl flyover, finish-line/pool-deck seat preview, and random heat-to-final event. Play: rhythm/timing sprints, jump/throw release angle, and swim stroke cadence.

3. Profile-Card Checklist (Audit Every Athlete, Driver, Fighter & Wrestler Card)
Check every generated and hand-edited profile card against all eight rules below before finishing:

1. Stage / ring / billing name first: Headline the name visitors actually search (e.g., Hulk Hogan, not Terry Bollea). Show `Birth / legal name: ...` inside the card only when it differs; when someone competes under their real name (e.g., John Cena), print it once as the headline with no redundant legal-name line.
2. Dual-key room search: Confirm every sports room has a working room-level search bar indexing the public name, full legal name, and recorded former ring names or aliases.
3. One championship, one room: Keep boxing belts in `boxing-championship.html`, UFC titles in `ufc.html`, wrestling titles in `wrestling.html`, and single-competition trophies in their own competition room, linking across rooms instead of duplicating belt tables.
4. Exact era and unit fidelity: State exact published units and rule eras (kg/lb, km/mi, 1950s shared F1 drives credited to each sharing driver, pre-merger AFL/ABA/WHA kept distinct from NFL/NBA/NHL, and distinct wrestling title lineages never merged).
5. No invented stats or scripted W-L-D: Omit wrestler win-loss-draw records (scripted format) and omit finishing-move lines whenever the fetched source names none; never estimate missing career totals.
6. Zero placeholder loopholes: Never print "Not yet verified", "Not yet established", or "Not on record" on any exhibit card — omit missing fields cleanly and keep verification explanations solely in `policy.html`.
7. Inline captioned media & Zeus structure: Place any `<figure>` photo slot immediately beneath the paragraph that mentions the person, venue, or milestone (never as an uncontextualized strip), using uniform uncropped `object-fit: contain` frames.
8. Cross-link integrity & dates: Link to `people-registry-data.js` only where a matching slug exists, leaving verified birth/death dates (including Zaiyu Hasegawa) untouched.

4. Verification & Release Gate

* Run `python3 scripts/rebuild_all.py --checks`, walkable flood-fill checks on every updated venue, and Playwright checks at 1280px and 375px (0 JS errors, 0 horizontal overflow, 0 non-photo 404s).
* Commit and push to main, package a clean zip at the archive root excluding `.claude/`, `qa/`, `scripts/`, `beam-server/`, `lll3d-src/`, `netlify/`, `.mcp.json`, internal `.md` docs, `.jpg` files, and raw working audit CSV/JSON dumps, and update `handoff.md` before stopping to report.
