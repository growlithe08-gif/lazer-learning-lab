# Handoff

Read this first, then `CLAUDE.md`, `PRODUCT.md`, `DESIGN.md` and the user's briefs, saved word for word in `qa/briefs/`. `README.md` is an old log; where it disagrees with this file, this file wins. Rewrite this file after every response that changes files.

## Goal
A museum website for students and families that feels made by a professional studio. No flat graphics in any walkable room. One set of shared models everywhere; only the theme differs, and every room gets the same effort. Rich, sourced data, and no guessing.

## Where everything is
| What | Where |
|---|---|
| Project | GitHub `growlithe08-gif/lazer-learning-lab`, branch `main` (GitHub reports it as **public**; only the owner can change that); in a cloud session `/home/user/lazer-learning-lab` |
| Newest zip | `lazer-learning-lab-T100.zip` (1 Jan 2027). `dist/` is not in git: rebuild with `python3 qa/tools/mkzip.py <tag>` |
| Curators' `.jpg` photos | Only on the user's computer |
| Old copy, do not use | `/home/user/lazer` |

## Where we are now
**PAUSED by the user on 30 December 2026** because the weekly limit is close. Do not go on until the user says so. Everything up to T99 is committed and pushed; no follow-up is scheduled.

**T100, 1 January 2027 (done during the pause at the user's request): photo slots.** Rule of the user: a `.jpg` slot only for prominent things one can find on the internet (food, drinks, known people, paintings, sights, logos, scenes from musicals, posters, flags, inventions, chemicals, animals), never for ideas, rules or stories. It stands in `qa/photo-slot-rules.json`; a new room gets no slots until it is listed there. 2,162 slots of automatic room cards are gone (their drawn pictures stay), 539 are new: every mythology figure (`myth-….jpg`, the page always asked for them), all 78 Formula 1 circuits, and the athlete cards of chess, cycling and motorcycle racing (`qa/athlete-slots.json`). The folder check no longer flags `flags/`. No file name has been changed or removed since 25 December. Brief 23 asks for `assets/myth/<slug>.jpg`, but the names `myth-<slug>.jpg` in the top folder already exist: keep them, or the user's photos stop working. **Open:** some food photos of the user are still flagged; probably older names (`country-xx-food-….jpg`, retired before 25 December). Waiting for examples. Checked: folder check with sample files at 1280 and 375 px, labels on eight pages; no full sweep.

**New briefs for after the weekly reset** are saved word for word in `qa/briefs/2026-12-30-after-weekly-reset-briefs.md` (not started; the user said "dont have to do it now"). In the order received: (1) finish the sweep, In Memoriam and its companion; (2) Campus Walk with college architecture; (3) nothing may float in any 3D room; (4) flat rooms become walkable; (5) all remaining briefs, a preview card before a room opens, short labels, update check with currency converter and rankings, photo staging; (6) lighter pages, starting with `f1.html`; (7) exam questions for all 21 wings; (8) one visual pass over all wings.

**Second set, same rule:** `qa/briefs/2026-12-30-after-weekly-reset-briefs-2.md` (not started). (9) phone feed, laptop landing, VS Code tasks, sitemap and robots; (10) phone version by device capability; (11) laptop version, and joystick or keyboard by kind of input; (12) open checks and gaps in this file; (13) eight Google exam forms without collecting email addresses; (14) request forms that open an email; (15) policy page on international frameworks with APA 7 citations, and a better balance of regions, starting with Michelin.
To settle when they start: brief 14 names the Gmail address only as `https://google.com...`, so the exact compose link has to be looked up; the owner's Netlify address is not known yet.

**Third set, same rule:** `qa/briefs/2026-12-31-quarantine-script-brief.md` (not started). (16) a script that moves unused photos and old audit reports into `_quarantine/`, with a dry run as the default and a way back; it never deletes anything. Notes: the photo manifest script is `qa/build-photo-manifest.py`, not `scripts/`; `_quarantine/` must also be kept out of git, the zip and the public site; the curators' `.jpg` files exist only on the user's computer, so the real run has to happen there.

**Fourth set, same rule:** `qa/briefs/2026-12-31-mythology-folklore-briefs.md` (not started). (17) ten missing creatures and more regions for the Mythology room; (18) Folklore and Fairy Tales, Wing 07 Room 09; (19) its companion about tale types; (20) a shard for South Asia; (21) eight regional folklore clusters; (22) further entries, only with an item in Wikidata and a readable source; (23) a picture slot on every card and four kinds of figures; (24) figures of the 12 old traditions; (25) figures of 14 more regions.
Notes: many names stand in several of these briefs, so make one list of ids first. The archive already holds 324 cards; the ten missing ones are kumiho, manticore, yeti, Camazotz, strix, Baba Yaga, draugr, jiangshi, chupacabra and the Beast of Gévaudan. **Jiangshi is asked for by the user but not named in any of these briefs: add it to the Chinese cards.** Some people are listed as deities although they were real (Machig Labdrön, for example), and some figures belong to living religions: use the wording and tags of the World Religions rooms. The photo manifest script is `qa/build-photo-manifest.py`.

**Fifth set, same rule:** `qa/briefs/2027-01-02-destinations-agents-sound-briefs.md` (not started). (26) Destinations Atlas with hotels, parks, aquariums, zoos, cruise lines and Michelin on one map, in shards; (27) ten more agent files; (28) less template-like texts, optional sound (muted at first), light and textures of the shared 3D halls; (29) cheaper models for simple agent tasks. Number 29 has no "only when the pause is lifted", but it needs number 27 first.
Notes: 28 changes the shared 3D engine, so it needs the full page sweep and pictures of many halls afterwards. 26 needs official sites, most of which this environment's network settings block. Photos for new places follow `qa/photo-slot-rules.json`.

**Sixth set, same rule:** `qa/briefs/2027-01-02-country-inventions-brief.md` (not started). (30) inventions and contributions of all 195 countries beside the research logs, whose own text stays untouched; countries without a confirmed source are left out and listed for the next batch. Photo slots for inventions follow `qa/photo-slot-rules.json`.

**Seventh set, same rule:** `qa/briefs/2027-01-02-weather-landforms-parks-shows-briefs.md` (not started). (31) season and weather bar for the wildlife halls and every walkable outdoor room, closed enclosures, more natural disasters, "Looking for..." links; (32) landforms and carved monuments, with companion room, Wing 10; (33) themed zones for Parks, Zoo and Campus Walk, entrance atrium with rooms and rides to preview, hotel brands as branch buttons; (34) talent and reality competition shows, with companion room, Wing 20; (35) culinary competitions, with companion room, Wing 09.
Notes: do 33 together with 26 (same Destinations Atlas). 31 to 33 change shared 3D or the campus, so they need the full sweep. 31 covers natural disasters only; a room about human-made ones was offered on 2 January and not answered. Photo slots follow `qa/photo-slot-rules.json`.

**When the work goes on, do this first:**
1. **Run the full page sweep.** It has not finished since T97 (428 pages, 0 problems). T98 (seven sports) and T99 (People Registry, Lost Days) passed only their own checks: page checks, walking, touch and labels at 375 px. The cloud machine sleeps between replies and stops the sweep, so wait for it within the same reply.
2. **In Memoriam (Wing 07, Room 02)** has only been researched; nothing of it is in the repository. Keep the garden scene and the user's 54 chosen people (`in-memoriam-data.js`; the page still says 47). They come almost only from film, television and music, while the brief asks for a balance of fields and continents. The idea: a second list of people from 2026 taken from Wikidata, with exact dates, plus filters for month, field and region.
3. **Its companion about obituaries:** the reading of sources was cut off by the usage limit, and nothing was reported. Start it again.

**Finished in this batch (T99):** Wing 07, Room 01: a hall for the People Registry, and the new companion room Lost Days about old and new calendars and very great ages. **Next in the queue:** Wing 07, Room 02: In Memoriam with its companion about obituaries, then Makers and Moments, Makers, Moments, the weekly page, the Accessibility Lab, Mythical Creatures, Folklore, Languages.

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
| T54 | First twenty mathematics rooms, all in walnut, slate and brass. **Number Theory** (threads on a clock, factor finder, sieve board, powers, Goldbach, partitions) and **Sieves, Remainders and Clock Puzzles** (two clocks, Euclid step by step, sieve to 400, Sunzi, two jugs). **Algebra** (turn and flip a triangle or square, missing corner, Khayyam’s curves, a formula for each degree, which rules hold) and **Group Tables, Discriminants and the Fifth Degree** (three group tables, solution counts, taking swaps apart, Latin squares). **Geometry** (three surfaces, Zhao Shuang’s pieces, temple puzzle, π by polygons, posts and a lid, five solids) and **Curvature, Model Worlds and Repeating Patterns** (two bends, peeling a ball, two discs, turns that fit, all 17 patterns). **Calculus** (cutting line to tangent, bars, slopes and areas, equal slices, π from Kerala, four endless sums) and **Limits, Power Series and the Gibbs Spike** (ε and δ as a game, power series and their wall, waves, a curve without a slope, Achilles). **Linear Algebra** (a matrix that bends a grid, arrows that do not turn, counting rods, rank, one Gram–Schmidt step) and **Singular Values, Condition Numbers and Least Squares** (turn, stretch, turn; a picture in layers; a wobbling crossing; the Hilbert matrix; a line to fit). **Probability** (Galton board, nine shapes of chance, urns, a square of chances, the tea experiment, a weather chain) and **Base Rates, Averages and Confidence Intervals** (a thousand people and a test, averages that grow bells, intervals that miss, a belief about a coin, twenty useless sweets). **Combinatorics** (seven bridges, teams and podiums, the number triangle in colour, the cheapest net, colouring, random crowds) and **Euler’s Number, Twin Maps and Bottlenecks** (eight solids, a frame with holes, a map and its twin, flow and cut). **Topology** (a strip with an ant and scissors, a square to glue, a sorter for surfaces, seven knots and links, the number of knots) and **Three Moves, Three Colours and Loops** (Reidemeister moves, colouring by hand, crossings to turn over, linking number, loops on a doughnut and a ball). **Logic** (your own sentences with switches and truth tables, all 256 classic arguments, Hilbert’s hotel, sizes of infinity, nine axioms to switch off) and **The Diagonal, the Paradox and the Secret Numbers** (the missing row, a catalogue of catalogues, formulas as numbers and back, Gödel’s sentence and its three conditions). **Algorithms** (five Turing machines, four sorts, shortest ways, halving, the fewest coins, a sorter for hard tasks) and **Halting, Growth and Hard Puzzles** (five kinds of growth, a machine to build, the judge and the contrary program, 3-SAT as clique, vertex cover and subset sum, the 3n + 1 question). **Biochemistry** (a protein motor, twenty side chains, a chain to type and weigh, three pictures of an enzyme, three blockers, EC classes, energy of one sugar) and **Enzyme Speed, Teamwork and Bending Chains** (Michaelis–Menten, noisy measurements, oxygen in blood, a computed map of bends). In At the Table: **Street Food, Hawker Craft and High-Heat Wok Cookery** (put ingredients in the right order, pans and fires, steel against iron, burner power, the journey of the spit) and **Seasoned Steel, Dancing Drops and the Breath of the Wok** (flame, portion and tossing, layers on steel, a drop on a hot plate, smoking oils). In the Wrestling Room: a hall with a ring of true size, jointed toy wrestlers in seven styles, masks, four roles, the five acts on a brass rail and a cut-open floor for falls; match-up builder, crowd curve and fall calculator, 16 cards, 25 wrestlers. 275 cards, 212 people |
| T55 | **The Hardness Scale** rebuilt as a basalt hall: ten crystals on a ramp that changes from rank to real measurements, a scratch bench for 16 things, the Vickers stamp, a mystery stone, kyanite, superhard materials and the table of 32 materials. New room, **Fracture, Cleavage and Tenacity:** seven minerals split along their true planes, a pull from any side, six ways to give way, crack lengths, the Cullinan split |
| T56 | **Lasers of Every Kind** rebuilt: a bench where twelve lasers take turns, a doubling crystal, atoms on three or four steps, flashes, an electron slalom, safety classes and all 66 kinds. New: **Masers, Optical Cavities and Atomic Clocks** (two mirrors to move, ammonia maser, atom fountain, box of light, comb, a race of four clocks). New: **The Referee and Officials Room** (13 sports, 108 signals drawn and acted out by a jointed toy official, 76 of them in the exact words of the rule books, crews, tools, duties, a guessing game) and **Sightlines, Reaction Time and Advantage** (offside from the side line, a real reaction test, whistle or wait, the diagonal, a finish camera). New: **Medicines, Drugs and Treatment Modalities** (49 medicines, 9 ways to treat, drawers by ATC letter, name endings, seven ways in) and **Pharmacokinetics, Receptor Binding and Therapeutic Windows** (keys and blockers, the toll at the liver, half-lives, the window, all in made-up units) |
| T57 | New: **Natural Disasters, Hazard Physics and Preparedness** and **Return-Period Probability, Intensity Scales and Building Resilience** (Wing 10, Rooms 12 and 13). **Simulation Arena:** football, basketball, field hockey, rugby, badminton, tennis, volleyball, cricket, athletics, swimming and judo, with 45 sequences to watch and 32 drills to play on courts of the right size. **Airport Terminal:** 14 more halls, so all 17 hubs have their own; Zurich and San Francisco are new. **Profile audit** with a script. **Michelin:** How the Guide Works and two desks in the hall. **Makers:** 173 new biographies. **Moments:** before and after, original documents. **Time Machine:** The Same Year, 773 sourced entries in ten tracks, two year clocks in the hall |
| T58 | **CAF Champions League:** seven shapes of the cup since 1964, a tool that decides a tie over two matches by three rules, all 62 finals sorted by how they were won, the African group tiebreaks, a map with a ring for every title, 26 cards and 8 people. **UEFA European Championship:** every tournament from 1960 to the plans for 2032 on a map, two real groups in which points were not enough, the 15 pairings for the best third-placed teams, golden and silver goals, all 25 shoot-outs, the way to 2028, 23 cards and 13 people |
| T59 | **The Particle Zoo:** a round hall of slate and copper; all 17 elementary particles on a tower that lights up force by force, a bench for quarks and antiquarks (charge, baryon number, colour), a band that cannot be torn, masses in steps of ten, 15 lives from shortest to longest, fermions and bosons on a shelf, the full table, 33 cards and 19 people. New: **Cloud Chambers, Bubble Chambers and Particle Detectors:** a detector cut open with a track you bend by field, momentum and charge, which layer stops what, mystery particles, a spiral of bubbles, blue light in water, ice and air, five big machines, 20 cards and 12 people. |
| T60 | **Units of Measurement:** a round limestone vault with the Kibble balance in the middle and seven plinths; a web from constants to units, a tool that takes any of the 22 named units apart or builds a new one, the two steps of the Kibble balance, 24 prefixes, a converter for 12 units beside the SI, full tables, 22 cards and 10 people. New: **Dimensional Analysis and Unit Conversion Failures:** two units on one beam, a formula checker, the Mars probe day by day, the fuel sum of Flight 143, dimensionless groups from any set of quantities, smooth or swirling flow, 15 cards and 7 people. |
| T61 | **Refractive Indices:** a dark round hall; a bench for any two of 21 materials and empty space with bending, trapped light and the angle without glare, how much is reflected, a prism of 11 materials with its true spread of colours, the fire of gems, five crystals that show everything twice, a race of light, measured lists, 33 cards and 10 people. New: **Metamaterials, Cloaking and Negative Refraction:** glass against a made material with a negative index, tuning a split ring, how small the pieces must be, a flat lens, a cloak to switch on and off, 16 cards and 7 people. |
| T62 | **Heat Capacities:** the same heat for any two of 23 substances, by kilogram or by mole; the Debye and Einstein curves with real measurements for nine solids; six gases from 40 to 1,000 K; hot metal in cold water; Joule’s falling weight; full lists, 31 cards and 9 people. New: **Phase Transitions, Latent Heat and Supercooling:** heating a kilogram of water or carbon dioxide at up to five pressures, the map of states for both, heat of melting and boiling for 11 substances, supercooled water, boiling on a mountain, the vanishing border in a sealed tube, 15 cards and 7 people. |
| T63 | **Thermal Conductivity:** touch any two of 19 materials at any temperature, heat through a slab, a wall built from ten kinds of layers, wax on seven rods, heat against electricity, full lists, 30 cards and 8 people. New: **Superfluidity, Cryogenics and Absolute Zero:** a ladder from 300 K to 38 pK, helium cooled by a pump, steps that never reach zero, a cloud of rubidium that becomes one, ways of cooling, 18 cards and 10 people. |
| T64 | **Elements in Earth's Crust:** nine elements by weight, number and room, three kinds of crust, all 77 listed elements on two scales, linked tetrahedra, metal in a block of rock, rare earths, a trip down, 32 cards and 7 people. New: **Goldschmidt's Classification and Ore Deposits:** follow 77 elements into core, rock and air, metal against rock, rock for one ring, four ways to an ore, gold in a river, 21 cards and 8 people. |
| T65 | **Wildlife Institute: Conservation Pavilion:** ten herds year by year, a test for the Red List, a forest in pieces, frogs counted by marking, founders over generations, 24 cards. **How Animals Move:** a running belt with five animals and coloured footprints, five gaits, walking on other worlds, dinosaur tracks, eleven measured pairs of wings, 21 cards and 6 people. |
| T66 | **Animals A–Z:** a round gallery with 26 letter alcoves and a living toy animal in each, a turning stage, a finder by everyday and Latin name, class, home and Red List, weights side by side, 26 cards. **Camouflage, Mimicry and Warning Signals:** animals hidden on four kinds of ground, find the moth, a hundred years of soot, painting against the light, how many fakes a warning can bear, Müller's sum, 25 cards and 7 people. |
| T67 | **Animal Profile:** any of 2,720 animals on a turning stage, its ladder of names, a cube of water as heavy as it is beside a person, day and night dial, its call, a comparison with another of its class, 15 cards and 5 people. **Sensory Worlds:** one meadow for you, a bee, a viper and a bat, timing an echo, thirteen hearing ranges with a tone, a picture made of warmth, sharp eyes, 19 cards and 6 people. |
| T68 | **Fossil Files:** a skeleton on its steel frame, a quarry, a workbench, 269 files by name, country, rock, layer and kind, length beside a person, map of finds, digging game, famous mistakes, 18 cards and 10 people. **How Fossils Form:** five places to die, how long until mud covers it, four atomic clocks, famous sites, 20 cards and 6 people. |
| T69 | **The Lost Worlds:** one stage, twelve worlds from Ediacara to the mammoth steppe, a globe and a map with drifting continents, where six cities once lay, air and warmth, 16 cards and 4 people. **Mass Extinctions:** a cliff with five dark layers, how many of a hundred kinds were lost, how life came back, suspects side by side, today, 15 cards and 6 people. |
| T70 | **The Fastest Animals:** a race of any two of 23, km/h against body lengths, sprint and stamina, records that shrank, seven tables, 15 cards and 2 people. **Drag and Streamlines:** a flow tunnel with five bodies, the Reynolds number from bacterium to whale, what drag costs, 15 cards and 6 people. **The Heaviest Land Mammals:** a weighbridge for 14 animals, counted in people, two side by side, extinct giants, a table of 25, 14 cards and 2 people. **The Square–Cube Law:** grow or shrink anything, a bone for a giant, energy and pulse by weight, 13 cards and 6 people. |
| T72 | **The Largest Birds:** any two of 23 birds beside a person, wings on a bar, eggs, three rankings, the old tables, 16 cards and 1 person. **Bones, Air Sacs and Flight:** two breaths step by step, what a wing can carry, a loop over the waves, rod against tube, 13 cards and 3 people. |
| T73 | **The Largest Fish:** two of 21 fish in a tank with a diver, a mouth, a column of depths, rivers, extinct giants, three rankings, the old table, 18 cards and 2 people. **Why Fish Don’t Sink:** gas, oil or jelly at any depth, how fast a shark must swim, a ladder of pressure, 15 cards and 5 people. |
| T74 | **Photo Checker:** a folder on your own computer compared with 18,336 slots. **Staging script** for open-licence photographs. **Security header** without inline scripts, contact address, 213 links, credits. |
| T75 | **Massage, Sauna and Floating:** seventeen practices, any two side by side with tradition and studies apart, a filter by kind and result, four visits step by step, 15 cards and 7 people. **Heat, Cold and Floating in the Body:** blood and sweat in any climate, how much of you floats, pulse and breath, cold water minute by minute, 15 cards and 3 people. |
| T76 | **World Religions:** six families, 30 profiles, 394 branches, food rules with inheritance, comparison, texts and stories, plans from the street to the centre, 15 cards and 17 people. **Sacred Space:** direction of prayer from any place, echo by Sabine's law, copied books, 15 cards and 3 people. |
| T77 | **The Innovation Archive:** 18 inventions with a tree of what they needed, a line of time, two engines, 18 cards and 9 people; bench and archive kept. **Patents, Priority Disputes and Co-Invention:** seven pairs, dates side by side, two rules, 12 cards and 5 people. |
| T78 | **Fact or Fiction:** a sorting desk for the cards of all 21 wings, missed cards, 14 cards and 5 people. **Primary Sources and Hoaxes:** seven claims, six tests, a carbon clock, 15 cards and 8 people. |
| T79 | **Comics, Manga & Graphic Novels** and **Children’s Literature:** two halls and a catalogue of 679 figures and series that loads shelf by shelf. **Panels, Reading Direction and Dots** and **Page Turns, Gutters and Colour Plates** beside them. |
| T80 | **First Aid, CPR & AED Fundamentals:** seventeen emergencies step by step after the Singapore guidelines of 2026, 85 drawings, 10 cards and 6 people. **Recoil, Airway and Shock:** the physics behind it, 12 cards and 4 people. |
| T81 | **Interdisciplinary Lab:** a ring of 21 wings with 31 bridges, 12 cards, 10 people, twelve missions. **Feedback and Emergence:** loops, flocks, stripes and clocks, 13 cards and 8 people. |
| T82 | **First Aid for every country:** a searchable choice of 195 countries, numbers for 107, ILCOR and six councils side by side. |
| T83 | **Arcade** with four games of our own and 26 cabinets, **CRT Screens**, **Transistor Counts** (27 chips, 426 in lists), **Printing Chips with Light**; emergency numbers for 162 countries. |
| T84 | **Wing 04 is finished:** ten more rooms, from consoles to compilers, each pair with a hall of its own and tools that reckon in the page. |
| T85 | **Wing 05 begins:** six rooms with true coastlines: country logs, recognition, comparison at true scale, projections, globe and map, meridians. |
| T86 | **Wing 05 goes on:** eight rooms on fairness, sources, remembering and borders. |
| T87 | **Capitals, heights and time:** six rooms with a hall each. |
| T88 | **Festivals and the sky:** eight rooms with a hall each. |
| T89 | **Holi, dyes, Obon, lanterns:** four rooms with a hall each. |
| T90 | **Altar, cut paper, lamp, flames:** four rooms with a hall each. |
| T91 | **Museum and tables:** four rooms with a hall each. |
| T92 | **Words, venues, roofs:** three rooms with a hall each. |
| T93 | **Olympics, World Cup, leagues:** ten rooms with a hall each. |
| T94 | **Boards, basketball and the three American leagues:** eleven rooms. |
| T95 | **Tennis to AFC Champions League:** ten halls and four laboratories. |
| T96 | **Swing to East and West:** eleven laboratories and one hall. |
| T97 | **The last cups of Wing 06:** seven halls and seven companions. |
| T98 | **Simulation Arena:** seven more sports. Wing 06 complete. |
| T99 | **Wing 07 begins:** People Registry and Lost Days. |

## How the work goes on (the user's order of 28 December 2026)
**Work through all briefs automatically, without asking and without stopping after each room.** This replaces the line "stop after this run to report" in the briefs. Before the context runs full: update this file, then compact and go on. Questions, contradictions and gaps are not asked in between; they are collected in the next section. Still needed first: the user's word for anything that deletes work, costs money, publishes elsewhere or uses secrets.

## Clarifications and conflicts, collected for the user
Nothing here stops the work. Each line says what was unclear and what was done.
- **Diamond's fire (Room 35):** the brief credits a low Abbe number; measured it is 55, near crown glass (64). The room explains it mainly by the strong bend.
- **Moissanite (Room 35):** Wikipedia gives a second index of 2.967, the measurement 2.689. The measurement is used.
- **The Vasa (Room 34):** the brief lists it as a unit mix-up; the uneven rulers were real but did not sink it. The room says so.
- **Leap second (Room 33):** the brief calls it a debate; its end was settled on 15 October 2026. The room shows the decision.
- **Dulong and Petit (Room 37):** Wikipedia gives 1839 and 1819; 1819 is used.
- **Diamond's conductivity (Room 39):** Wikipedia's pages give 895 to 1,350, 1,000 and 2,200 for natural stones. The tool uses 1,000; the card names the higher values.
- **Why the pavilion is a page of its own (Room 01, Wing 03):** the brief asks for more inside the zoo page. A second 3D hall there would overload phones, so it stands next door and both link to each other. Say so if you want it inside.
- **Arabian oryx:** near threatened in one place of its page, vulnerable since 2011 in another. The room uses the first and names both.
- **California condor, 1987:** 22 or 27 birds on the same page. The room uses 22 and names both.
- **Speeds of cheetah, ostrich and falcon** differ between pages. The surely measured value stands first.
- **2,720 or 2,770 animals:** the brief says 2,770. The index holds 2,720.
- **Emperor penguin:** its page now says endangered; our A–Z data (Red List edition of 2022) still says near threatened. The new card uses the first.
- **The word “aposematic”:** one page gives 1877 and 1890 for it. The room uses 1890.
- **Longest life of the Asian elephant:** Wikidata lists 65.4 years, Wikipedia 86. The profile shows the first with its source, the card the second.
- **How well a dog smells:** one page gives anything from 100,000 to 100 million times. The card says so.
- **Eagle's eye:** four to eight times as sharp, from popular books.
- **The word dinosaur:** 1842 on one page, 1841 on another. The room uses 1842.
- **First Tyrannosaurus:** 1900 in Wyoming on one page, 1902 in Montana on another. The file says 1902.
- **Patagotitan:** our text says about 37 m, a newer estimate 31 m. The file shows 31.
- **Adolf Seilacher's birthday:** 24 February or 15 March 1925 on the same page. Only the year is given.
- **Burgess Shale without oxygen?** Older texts say yes, newer studies no. The card says so.
- **Mazon Creek:** the article puts it up to 10° north of the equator, the drift model 5° south.
- **Late Devonian losses:** 40 % in one article, 70 % or more in another. The room names both.
- **End of Hell Creek:** the article says 65.5 million years, others 66.0. The room uses 66.
- **Peregrine falcon:** 389 km/h comes from a television film; radar has shown 184 at most. The room names both.
- **Black marlin:** 129 km/h in the old table, 36 as a limit from its muscles.
- **Hippopotamus record:** 4.5 tonnes in the list, 2.66 on its own page.
- **Paraceratherium:** 15 to 20 tonnes in the article, 12 to 15 in some newer estimates.
- **California condor in 1987:** 27 birds in the article of the condor, 22 in another count. The room uses 27.
- **Vorombe titan:** the brief lists it as its own species; genes put it with Aepyornis. The room says so.
- **Giant sunfish:** the brief says 2022 for the Azores record; it was caught in late 2021 and reported in 2022.
- **Bluefin tuna:** a length of 3.84 m for the record fish is marked as unverified in the article and left out.
- **Megalodon:** 14.2 to 24.3 m depending on the method; the model has 14.2 m, the ranking the highest value, both say so.
- **148 banners:** the brief expects about 148 without transparency; 138 were found.
- **World Religions:** three briefs speak of the existing room. There is none yet; an older brief asked for it. It will be a new room in Wing 05, World and Cultures.
- **Zip name:** the housekeeping brief asks for a zip T70. That number was taken; the zip gets the newest number.
- **What studies found:** the brief wants what studies support for every entry. For abhyanga, lomilomi, hammam, sentō and both kinds of yoga the pages read name no study, so that line is left out there.
- **The page on abhyanga** carries a warning about its accuracy. Only what it says about the tradition is used.
- **World Religions did not exist** as a room, although the briefs speak of expanding it. The older brief puts it into Wing 19; it stands in Wing 05, World & Cultures, because Wing 19 is motorsport and cycling. Please say if it should move.
- **Shia Muslims:** the brief says 10 to 15 %, the article 10 to 13 %. The room says that estimates range from 10 to 15 %.
- **Move of the direction of prayer to Mecca:** one article says 623, two say 624. The room says 624.
- **Navayana, True Buddha School, Sant Nirankari:** what others say about them stands there only where a source says it.
- **Kilby's filing date**, 6 February 1959, is called uncertain by the article itself.
- **Report on Newton and Leibniz:** dated 1712, printed early in 1713. The room says 1712.
- **Napoleon's height:** 1.67 m by one article, 1.70 m by another. The room gives both.
- **Hitler Diaries, Dawson:** the 2016 study points to Charles Dawson; it is not a confession.
- **Danger Dan:** the brief names Lesley-Anne and Monica Choong. The publisher and the authors’ own page say Lesley-Anne and Monica **Lim**. The room says Lim.
- **Six kinds of panel step:** no open encyclopedia lists them; the source is a study guide to McCloud’s book.
- **Kate Kane, Loki, Venom, Cable:** more than one first appearance is counted. The cards name both.
- **1777**, the Singapore line for non-emergency ambulances, ends on 1 January 2027. It is not on the page.
- **CPR for children:** Europe, USA, Singapore, Australia and New Zealand teach different numbers of breaths. The steps after a course show 15 to 2, the card names the others.
- **BE-FAST:** the brief asks for both. Singapore suggests FAST; studies disagree on which finds more strokes. The page says so.
- **Two clocks of Huygens:** one article says 1665, another 1666. The page names both.
- **Kingfisher train:** the well-known figures about saved energy have no good source and are left out.
- **Numbers left out because sources disagree:** Laos (1195 or 195), Morocco (150 or 15), Samoa (911 or 996), fire in Pakistan (1122 or 16), ambulance in Sri Lanka (1990 or 110).
- **Malaysia, fire:** the brief and Malaysia's own page say 999, the UK's page 994. The room shows 999 and names the other.
- **Norway:** 112 is the police there; the ambulance has 113. The room shows 113 for Norway although the EU/EEA entry says 112.
- **Choking:** Australia and New Zealand advise against belly thrusts and teach chest thrusts. The slides show belly thrusts, the card names the difference.
- **How long to cool a burn:** ILCOR names no time. The step keeps 20 minutes, as Australia and New Zealand teach.
- **Intel 4004:** 2,300 or 2,250 transistors, depending on the article. The curve uses 2,250.
- **Space Invaders:** 360,000 or 750,000 cabinets. The card names both.
- **Playable tributes:** the brief asks for them; names, figures and rules are our own, no existing game is copied.
- **Tetris:** 520 million for all versions, 100 million for the one for phones. The ranking can show both.
- **Razr V3:** 110 million by Motorola, 130 in later articles. Both are named.
- **Amazon** is missing in the list of technology firms, because Fortune counts it among shops. The hall includes it and says so.
- **iPhone XR:** 77.4 million alone, 150.7 with the XS models.
- **Grace Hopper and COBOL:** often called its mother; Jean Sammet denied it. Both are told.
- **Tissot's circles:** 1859 and 1871 in one article, 1859 and 1881 in another. The room says 1859.
- **Conference of 1884:** 25 or 26 states, depending on the article. The votes add up to 25.
- **Vatican City:** 0.44 or 0.49 square kilometres. The rooms say about half a square kilometre.
- **Mount Everest:** rock 8,844 metres, snow 8,848. Since 2010 China and Nepal accept both.
- **Kazungula:** about 135 metres of common border in the article on the town.
- **Baarle:** 22 Belgian pieces inside the Netherlands, 26 pieces in all, depending on what is counted.
- **Highest point of Tuvalu:** 7 metres in the table, 5 in the text of the same article.
- **Naypyidaw:** 6 November 2005 in the text, another date in the box. The room gives only the year.
- **Equation of time:** 16 min 33 s or 16 min 25 s at most, depending on the year and the article. The page works it out for 2027.
- **Kiribati:** the change of the date line is given as the end of 1994 and as 1995; both mean the same night.
- **Who invented the salad toss (yusheng):** Singapore and Malaysia both claim it. The room says so.
- **Name of the pupil who wanted the elixir:** Peng Meng or Feng Meng, depending on the article. The room uses Peng Meng.
- **Number of dumplings for Moon viewing in Japan:** not stated in the source, so not given.
- **First man-made dye:** one article calls mauveine “one of the first”, another “the first commercial” one. The room says: the first to be sold on a large scale.
- **First procession of Hola Mohalla:** 1701; one author names a rally of 1680. Both are given.
- **Awa Odori since 1586:** popular belief without proof. Both are given.
- **Age of the Day of the Dead:** old Mexican custom or brought from Spain. Both views are given with names.
- **Miracle of the oil:** in the Talmud, not in the Books of the Maccabees. Both are given.
- **Benin works returned by the Smithsonian:** 39 announced in March 2022, 29 signed over on 11 October. The room gives the 29.
- **The Castle:** begun in 1847 or 1849, depending on the part of the article; finished in 1855.
- **Number of museums:** 21 or 19 with a zoo, within the same article. The room gives no number.
- **Fenway Park:** the older table had 37,755 seats, today’s article says 37,555 at night and 37,105 by day. The table now has 37,555.
- **Maracanã 1950:** 199,854 officially, 173,850 paying. Both are in the room.
- **Wembley’s arch:** 133 or 134 metres within the same article. The room says about 133.
- **Hillsborough:** the report counted 95 dead; the number today is 97. The room gives 97.
- **First whistle:** the article on whistles is partly marked as disputed, so the room only says about 1878.
- **Teams at the Games of 2026:** the archive has 93, today’s article says 92. The hall uses the archive.
- **Teams in 1896:** 13 in the archive, 14 by the IOC.
- **World Cup final of 1930:** the article gives two numbers of spectators, 68,346 and 93,000. The room gives none.
- **Dortmund’s terrace:** 24,454 or 25,000 within the same article. The room gives 24,454.
- **Ball with 32 pieces:** one article names Eigil Nielsen in 1962, another the firm Select. The room asks the question.
- **Italy 2004–05 and France 1992–93:** no champion, as in the archive.
- **La Masia:** 1978 in the fact box, 20 October 1979 for the house itself.
- **Goal-line cameras:** 2.6 or 3.6 millimetres for the same system.
- **Fastest slapshot:** two articles name different holders and years. The room gives none.
- **Fastest pitch:** 105.1 mph when it was thrown, 105.8 after a later correction. The room gives none.
- **La Paz stadium:** 3,582 metres in the article, 3,637 in many lists. The room gives 3,582.
- **Semi-final of 1992:** 21 runs from one ball in the article on the rain rule, 22 on many lists.
- **The Ashes urn:** 10.5 or 15 centimetres high within the same article. The room gives no height.
- **Tennis in France before 1925:** only for members of French clubs. The towers leave these years out.
- **Lisbon 1967:** born within 10 miles of the ground, one player 30 miles away.
- **Semi-final of 1992:** the articles disagree about the runs before the rain (22 or 23 from 13 balls). The room names only the 13 balls.
- **Altitude sickness:** from 1,500, 2,000 or 2,500 metres within the same article. The room says “above about 2,500 for many people”.
- **Clubs in the Asian cup:** 24 in the brief, 32 (16 and 16) in today’s article. The room gives 16 and 16.
- **Reverse swing:** two different inventors are named. The room says “bowlers from Pakistan”.
- **Isabelino Gradín’s year of birth:** 1897 (Wikipedia) or 1894 (Wikidata). The card gives only the year of death.
- **Intercontinental Cup of 1967:** five or six players sent off, depending on the article. The card gives no number.
- **Hourglasses in chess:** 1860, 1861 or 1862. The room says “around 1860”.
- **Clubs of Oceania:** Auckland City has 13 or 14 titles, depending on the article. The room gives no number.
- **Two dead flies of Reykjavík:** some say there was only one.
- **Size of the big American wrestling ring:** about 20 feet, as in The Ring Laboratory; not looked up again.
- **Cervantes:** died on 22 April 1616 and was buried on the 23rd, according to the article read. The room says “probably already on the 22nd”.
- **Shigechiyo Izumi:** claimed 120 years, about 105 according to a study of 1987. The room names only the doubt.
- **Year of Goldschmidt's classification (Room 42):** the brief says 1923. No page that could be read names a year, so the room gives none.
- **Gold in the crust (Room 41):** 1.3 milligrams in a tonne in the newer average, 4 in the older list. Both are shown.
- **Merensky Reef (Room 42):** 46 cm thick on one page, 30 to 90 cm on another. Both are shown.
- **The cold record (Room 40):** 38 picokelvin at Bremen is dated 2018 in one place and 2021 in another. The room gives no year.
- **Liquid nitrogen, mercury and helium:** some pages differ by a few hundredths of a kelvin. The room rounds.
- **NIST, BIPM and the Particle Data Group:** their sites cannot be reached from here. Public copies of their tables are used where they exist, otherwise Wikipedia.
- **Done on your word (T74):** Crimea stands with Ukraine on the older world maps too (`world-data.js`); all 213 names in Constitutions in Force lead to their articles.

## Still open for the user
**Please check these gaps**
1. **Rooms without a brief:** many rooms on the site were never named in any brief. They are listed under "Rooms on the site that no brief covers" below, by wing. Wings 10, 11, 12, 13, 14, 15, 16, 17, 18, 19 and 21 are nearly empty of briefs under their own site numbers.
2. **Wing 06 Rooms 28 and 29** are built. The brief asks for no companion rooms, so there are none.
3. **Linear Algebra** was built from its older brief (wing 17, Room 05), because the message of 27 December left it out. Send a new brief only if you want something changed.
4. **Media, Information Literacy and Archival Preservation** (brief wing 19, Room 10): its companion is named in the introduction but has no text of its own.
5. **Doubles:** some briefs ask for a topic that already has a finished room (Periodic Table again in brief wing 13; Solar System, Stars, Telescopes and Spaceflight in brief wing 15). They will be merged into the finished rooms, as decided, unless the user says otherwise.

**Only the owner can do these**
6. **Contact address:** done, `lazerlearninglab@gmail.com` stands in `policy.html` (`id="project-contact"`).
7. **Photos:** the curators' `.jpg` files are only on the user's computer.
8. **Repository:** GitHub reports it as public. Only the owner can change that, if it is not wanted.
9. **Real devices:** try the site on a phone and a laptop. Every test so far ran on a software graphics card.

**Settled:** Mathematics goes in Wing 02. The Biochemistry brief of 27 December replaces the one whose start was missing (brief wing 13, Room 07). Street Food and the Wrestling roles brief are complete. **The user has allowed work to continue from batch to batch without asking (27 December).** Order: the maths rooms, Biochemistry, Street Food, Wrestling, then the remaining briefs from Wing 02 onward, the landing page last.

## Every brief so far, and what is built
<!-- ledger start -->
✅ built and checked, ⬜ still to build. **218 of 466 rooms in the numbered briefs are built.** This list is made by `scripts/t54/brief_ledger.py`.

**Built from earlier briefs that carry no room number**
- ✅ Airport Terminal: all 17 hubs in halls of their own (`airport-terminal`)
- ✅ Eighteen sports simulators with Watch and Play (`sports-sim`)
- ✅ Michelin, Makers, Moments and Time Machine upgrades (`michelin, makers, moments, time-machine`)
- ✅ Eight-rule profile-card audit with a script (`qa/tools/names_audit.js`)
- ✅ Planes, tanks and ships: Hangar (`hangar`)
- ✅ Study Room (`study-room`)
- ✅ Exam Hall (`exam`)
- ✅ Solar System (also Wing 15 Room 01) + Orbits, Gaps and the Frost Line (`solar-system, solar-orbits`)
- ✅ The Milky Way (`milky-way`)
- ✅ The Observatory (`observatory`)
- ✅ Scale of the Universe (`cosmic-scale-universe`)
- ✅ Questboard, World Museum, Library, Musicals theatre (`questboard, gallery, library, musicals`)
- ✅ Campus Walk and Map, 21 wing entrances, Zoo, Grand Atrium

**Brief wing 01**
- 05 ✅ Meteor Showers (`cosmos-meteor-showers.html`) · ✅ Planetary Rings & Shepherd Moons (`planetary-rings.html`)
- 06 ✅ Impact Craters on Earth (`cosmos-impact-craters.html`) · ✅ Lagrange Points & Halo Orbits (`lagrange-points.html`)
- 07 ✅ Telescopes in Space (`cosmos-space-telescopes.html`) · ✅ Gravitational Waves & Interferometers (`gravitational-waves.html`)
- 08 ✅ The Largest Stars (`cosmos-largest-stars.html`) · ✅ Pulsars, Magnetars & Neutron Stars (`neutron-stars.html`)
- 09 ✅ The Brightest Stars (`cosmos-brightest-stars.html`) · ✅ Stellar Spectra & The Hertzsprung–Russell Diagram (`stellar-spectra.html`)
- 10 ✅ First into Orbit (`cosmos-first-orbital-launches.html`) · ✅ Orbital Mechanics & Hohmann Transfers (`orbital-mechanics.html`)

**Brief wing 02**
- 01 ✅ Periodic Table (`periodic-table.html`) · ✅ Allotropes & Crystal Lattices (`allotropes-lattices.html`)
- 02 ✅ Nobel Prize Hall & Laureate Archive (`nobel-science-history.html`) · ✅ Failed Experiments & Null Results (`failed-experiments.html`)
- 03 ✅ The Hardness Scale (`phys-hardness.html`) · ✅ Fracture, Cleavage & Tenacity (`fracture-cleavage.html`)
- 04 ✅ Lasers of Every Kind (`phys-lasers.html`) · ✅ Masers, Optical Cavities & Atomic Clocks (`masers-clocks.html`)
- 05 ✅ The Particle Zoo (`phys-particles.html`) · ✅ Cloud Chambers, Bubble Chambers & Particle Detectors (`particle-detectors.html`)
- 06 ✅ Units of Measurement (`phys-si-units.html`) · ✅ Dimensional Analysis & Unit Conversion Failures (`dimensional-analysis.html`)
- 07 ✅ Refractive Indices (`phys-refractive-indices.html`) · ✅ Metamaterials, Cloaking & Negative Refraction (`metamaterials.html`)
- 08 ✅ Heat Capacities (`phys-heat-capacities.html`) · ✅ Phase Transitions, Latent Heat & Supercooling (`phase-transitions.html`)
- 09 ✅ Thermal Conductivity (`phys-thermal-conductivity.html`) · ✅ Superfluidity, Cryogenics & Absolute Zero (`superfluidity.html`)
- 10 ✅ Elements in Earth's Crust (`phys-crust-elements.html`) · ✅ Goldschmidt Geochemical Classification & Ore Deposits (`ore-deposits.html`)

**Brief wing 03**
- 01 ✅ Wildlife Institute (`wildlife-institute.html`) · ✅ Animal Locomotion & Biomechanics (`animal-locomotion.html`)
- 02 ✅ Animals A–Z (`animals-az.html`) · ✅ Animal Camouflage, Mimicry & Warning Signals (`animal-camouflage.html`)
- 03 ✅ Animal profile (`animal.html`) · ✅ Sensory Worlds & Animal Perception (Umwelt) (`animal-senses.html`)
- 04 ✅ Fossil Files (`fossils.html`) · ✅ Taphonomy, Lagerstätten & How Fossils Form (`how-fossils-form.html`)
- 05 ✅ The Lost Worlds (`lost-worlds.html`) · ✅ Mass Extinctions & Post-Crisis Recoveries (`mass-extinctions.html`)
- 06 ✅ The Fastest Animals (`wild-fastest-animals.html`) · ✅ Drag, Reynolds Number & Streamlining in Nature (`drag-streamlines.html`)
- 07 ✅ The Heaviest Land Mammals (`wild-heaviest-land-mammals.html`) · ✅ Square–Cube Law & Megafaunal Scaling Limits (`square-cube-law.html`)
- 08 ✅ The Largest Birds (`wild-largest-birds.html`) · ✅ Hollow Bones, Air Sacs & Avian Flight Mechanics (`bird-flight-bones.html`)
- 09 ✅ The Largest Fish (`wild-largest-fish.html`) · ✅ Buoyancy, Swim Bladders & Cartilaginous Lift (`fish-buoyancy.html`)

**Brief wing 04**
- 01 ✅ The Innovation Archive (`innovation.html`) · ✅ Patents, Priority Disputes & Independent Co-Invention (`patents-priority.html`)
- 02 ✅ Fact or Fiction (`fact-or-fiction.html`) · ✅ Primary Sources, Hoaxes & How Claims Get Checked (`sources-hoaxes.html`)
- 03 ✅ Interdisciplinary Lab (`interdisciplinary-lab.html`) · ✅ Systems Feedback Loops & Emergent Complexity (`feedback-emergence.html`)
- 04 ✅ Arcade & Fighting Game Classics Hall (`arcade-classics.html`) · ✅ CRT Raster Displays, Scanlines & Sprite Hardware (`crt-sprites.html`)
- 05 ✅ Transistor Counts (`tech-transistors.html`) · ✅ Photolithography, EUV Optics & Silicon Cleanrooms (`chip-lithography.html`)
- 06 ✅ Best-Selling Game Consoles (`tech-game-consoles.html`) · ✅ Cartridges, Optical Discs & Flash Storage in Consoles (`console-media.html`)
- 07 ✅ Best-Selling Video Games (`tech-video-games.html`) · ✅ Game Engines, Physics Loops & Frame Pacing (`game-engines.html`)
- 08 ✅ The Best-Selling Mobile Phones (`tech-best-selling-phones.html`) · ✅ Cellular Generations, Base Stations & Handover Physics (`phone-networks.html`)
- 09 ✅ The Largest Technology Companies (`tech-largest-companies.html`) · ✅ Subsea Fibre Cables, Data Centres & Internet Exchange Points (`undersea-cables.html`)
- 10 ✅ A Timeline of Programming Languages (`tech-programming-languages.html`) · ✅ Compilers, Interpreters & Virtual Machines (`compilers.html`)

**Brief wing 05**
- 01 ✅ 195 Country Research Logs (`countries.html`) · ✅ Sovereignty, Microstates & International Recognition Criteria (`sovereignty.html`)
- 02 ✅ The Atlas Comparison Lab · Compare Countries (`atlas-comparison-lab.html`) · ✅ Map Projections, Area Distortion & The Tissot Indicatrix (`map-projections.html`)
- 03 ✅ World Map (`map.html`) · ✅ Prime Meridians, Geodetic Datums & How Earth Gets Gridded (`prime-meridians.html`)
- 04 ✅ Global Breadth (`global-breadth.html`) · ✅ Sampling Bias, Geographic Balance & How Global Datasets Skew (`sampling-bias.html`)
- 05 ✅ Research Log (`research-desk.html`) · ✅ Archival Citation Trails, Revisions & Primary Evidence Logs (`citation-trails.html`)
- 06 ✅ The World Discovery Challenge (`field-notes-challenge.html`) · ✅ Spaced Repetition, Retrieval Practice & The Testing Effect (`testing-effect.html`)
- 07 ✅ Land Borders (`world-land-borders.html`) · ✅ Enclaves, Exclaves, Condominiums & Tripoints (`enclaves.html`)
- 08 ✅ Capitals by Population (`world-capitals.html`) · ✅ Planned Capitals, Split Seats & Capital Relocations (`planned-capitals.html`)
- 09 ✅ Highest and Lowest Points (`world-elevation-extremes.html`) · ✅ Hypsometry, Vertical Datum & How Elevations Get Measured (`measuring-heights.html`)
- 10 ✅ Time Zones by Country (`world-time-zones.html`) · ✅ Solar Time, Equation of Time & The International Date Line (`solar-time.html`)
- 11 ✅ Festivals Around the World (`world-festivals.html`) · ✅ Lunisolar, Solar & Lunar Calendars and How Festival Dates Drift (`calendars.html`)
- 12 ✅ Halloween: Traditions, Characters, Films & Music (`halloween.html`) · ✅ Cross-Quarter Days, Harvest Thresholds & Autumn Lantern Customs (`turning-points.html`)
- 13 ✅ Lunar New Year & the Twelve Animals (`lunar-new-year.html`) · ✅ Sexagenary Cycles, Heavenly Stems & Earthly Branches (`cycle-of-sixty.html`)
- 14 ✅ Mid-Autumn Festival: Chang’e, Hou Yi & the Moon (`mid-autumn-festival.html`) · ✅ Harvest Moons, Ecliptic Tilt & Autumn Moonrise Timing (`harvest-moon.html`)
- 15 ✅ Holi: the Festival of Colours (`holi.html`) · ✅ Natural Botanical Pigments, Mordants & Dye Chemistry (`plant-colours.html`)
- 16 ✅ Obon: the Festival of the Ancestors (`obon.html`) · ✅ Traditional Timber Lanterns, Paper Screens & Night-River Optics (`lanterns-and-water.html`)
- 17 ✅ Día de los Muertos: the Day of the Dead (`dia-de-los-muertos.html`) · ✅ Cut-Paper Craft, Natural Marigold Pigments & Tiered Altar Geometry (`cut-paper.html`)
- 18 ✅ Hanukkah: the Festival of Lights (`hanukkah.html`) · ✅ Olive-Oil Lamps, Wicks & Capillary Flame Physics (`oil-lamps.html`)
- 19 ✅ Smithsonian Virtual Museum (`smithsonian.html`) · ✅ Open-Access Museum Digitization, 3D Photogrammetry & Provenance Standards (`digitization.html`)

**Brief wing 06**
- 01 ✅ Simulation Arena (`sports-sim.html`) · ✅ Sports Analytics, Expected Goals (xG) & Win-Probability Models (`expected-goals.html`)
- 02 ✅ Cross-Sport Glossary (`glossary.html`) · ✅ Scoring Systems, Tiebreakers & Tournament Brackets (`tables-and-brackets.html`)
- 03 ✅ Venues Atlas (`venues-atlas.html`) · ✅ Stadium Acoustics, Retractable Roofs & Bowl Sightlines (`stadium-sightlines.html`)
- 04 ✅ The Olympic Games (`olympics.html`) · ✅ Photo-Finish Slit Cameras, Electronic Timing & False-Start Sensors (`photo-finish.html`)
- 05 ✅ FIFA World Cup (`fifa-world-cup.html`) · ✅ Footballs, Panel Aerodynamics & Knuckleball Wake Physics (`footballs.html`)
- 06 ✅ Premier League (`premier-league.html`) · ✅ Goal-Line Technology, Semi-Automated Offside & Multi-Camera Optical Tracking (`goal-line.html`)
- 07 ✅ La Liga (`la-liga.html`) · ✅ Positional Play (Juego de Posición), Pressing Traps & Half-Space Geometry (`positional-play.html`)
- 08 ✅ Serie A (`serie-a.html`) · ✅ Catenaccio, Libero Sweepers & Rest-Defence Marking (`catenaccio.html`)
- 09 ✅ Bundesliga (`bundesliga.html`) · ✅ Gegenpressing, Vertical Transition Speed & 50+1 Club Governance (`counter-press.html`)
- 10 ✅ Ligue 1 (`ligue-1.html`) · ✅ Youth Academies, Clairefontaine Development & Player Export Pipelines (`football-schools.html`)
- 11 ✅ English Football League (`efl.html`) · ✅ Promotion, Relegation & The Football Pyramid Economics (`football-pyramid.html`)
- 12 ✅ NBA (`nba.html`) · ✅ Shot-Clock Geometry, Three-Point Spacing & Salary-Cap Aprons (`three-pointers.html`)
- 13 ✅ MLB (`mlb.html`) · ✅ Pitch Design, Seam-Shifted Wake & Statcast Ball-Flight Physics (`pitch-lab.html`)
- 14 ✅ NFL (`nfl.html`) · ✅ Route Trees, Coverage Shells & Clock-Management Math (`route-trees.html`)
- 15 ✅ NHL (`nhl.html`) · ✅ Ice-Sheet Refrigeration, Skate-Blade Glide & Slapshot Flex Physics (`ice-lab.html`)
- 16 ✅ Tennis (`tennis.html`) · ✅ Court Surfaces, Restitution Coefficients & String-Bed Snapback Physics (`court-lab.html`)
- 17 ✅ Cricket: T20 World Cup and IPL (`cricket.html`) · ✅ Swing Bowling, Pitch Deterioration & Duckworth–Lewis–Stern (DLS) Resource Math (`swing-lab.html`)
- 18 ✅ World Boxing Championship (`boxing-championship.html`) · ✅ Punch Biomechanics, Glove Padding & 10-Point Must Scoring Math (`punch-lab.html`)
- 19 ✅ Professional Wrestling Hall (`wrestling.html`) · ✅ Ring-Mat Spring Suspension, Bump Force Distribution & Match-Structure Pacing (`ring-lab.html`)
- 20 ✅ UFC Championship Room (`ufc.html`) · ✅ Takedown Leverage, Joint-Lock Torque & Unified Rules Judging (`lever-lab.html`)
- 21 ✅ Athlete Registry (`athlete-registry.html`) · ✅ Name Authority Control, Transliteration & Cross-Language Entity Resolution (`one-name.html`)
- 22 ✅ Field Hockey World Cups (`field-hockey.html`) · ✅ Water-Based Synthetic Turf, Bow-Curve Sticks & Drag-Flick Mechanics (`turf-lab.html`)
- 23 ✅ UEFA Champions League (`champions-league.html`) · ✅ Swiss-Model League Phases, Coefficient Seeding & Away-Goals Abolition (`swiss-table.html`)
- 24 ✅ UEFA Europa League (`europa-league.html`) · ✅ Two-Legged Knockout Ties, Extra-Time Fatigue & Squad Rotation Math (`two-legs.html`)
- 25 ✅ UEFA Conference League (`conference-league.html`) · ✅ Coefficient Redistribution, National-Association Pathways & Cross-Border Fixture Travel (`long-trips.html`)
- 26 ✅ Copa Libertadores (`copa-libertadores.html`) · ✅ High-Altitude Stadiums, Air Density & South American Knockout Travel (`thin-air.html`)
- 27 ✅ AFC Champions League Elite (`afc-champions-league.html`) · ✅ East–West Zonal Brackets, Monsoon Humidity & Trans-Asian Flight Fatigue (`east-and-west.html`)
- 28 ✅ CAF Champions League (brief of 27 December) (`caf-champions-league.html`) · no companion in the brief
- 29 ✅ UEFA European Championship (brief of 27 December) (`euro.html`) · no companion in the brief
- 30 ✅ Copa América (`copa-america.html`) · ✅ Straight-to-Penalties Knockouts, Round-Robin Liguillas & Guest-Nation Invitations (`straight-to-penalties.html`)
- 31 ✅ Africa Cup of Nations (`afcon.html`) · ✅ Biennial vs. Quadrennial Tournament Cycles, Club-Release Windows & Group-Stage Harmattan Heat (`dust-and-calendars.html`)
- 32 ✅ AFC Asian Cup (`asian-cup.html`) · ✅ Trans-Continental Qualifying Rounds, Time-Zone Shifts & 24-Team Group Tiebreakers (`level-on-points.html`)
- 33 ✅ WNBA Championship (`wnba.html`) · ✅ Basketball Size-6 vs. Size-7 Ball Physics, Arc Geometry & WNBA Collective Bargaining Structure (`smaller-ball.html`)
- 34 ✅ EuroLeague (`euroleague.html`) · ✅ FIBA vs. NBA Court Geometry, Goaltending Rules & Final Four Single-Weekend Variance (`two-courts.html`)
- 35 ✅ World Chess Championship (`chess.html`) · ✅ Elo Rating Math, Time-Control Increment Curves & Opening-Tree Transpositions (`number-behind-the-name.html`)
- 36 ✅ Continental Champions (`continental-hall.html`) · ✅ Intercontinental Club Brackets, Calendar-Year vs. Split-Season Alignment & Confederation Slot Math (`two-calendars.html`)

**Brief wing 07**
- 01 ✅ People Registry (`people.html`) · ✅ Biographical Dates, Old Style vs. New Style Calendars & Lifespan Verification (`lost-days.html`)
- 02 ⬜ In Memoriam · ⬜ Obituaries, Archival Necrologies & How Historical Legacies Get Reassessed
- 03 ⬜ Makers and Moments — All Weeks of 2026 · ⬜ ISO 8601 Week Numbering, Leap Weeks & Annual Editorial Ledgers
- 04 ⬜ Makers of the Moment · ⬜ Peer Review, Preprint Servers & How Contemporary Research Gets Verified
- 05 ⬜ Moments in the Making · ⬜ Time Capsules, Contemporary Collecting & Archiving Living History
- 06 ⬜ Weekly Makers and Moments · ⬜ Editorial Fact-Checking, Errata Ledgers & Weekly Release Cadence
- 08 ⬜ Mythical Creatures of the World · ⬜ Composite Anatomy, Fossil Bones & How Mythical Beasts Were Reconstructed
- 07 ⬜ Accessibility, Empathy & Culture Lab · ⬜ Contrast Ratios, Tactile Paving & Universal Design Standards
- 09 ⬜ Folklore & Fairy Tales Around the World · ⬜ Tale-Type Indexing (ATU), Motif Numbers & Oral Transmission Drift
- 10 ⬜ Languages & Writing Systems of the World · ⬜ Decipherment, Bilingual Stelae & Lost-Script Cryptanalysis

**Brief wing 08 → site wing 8**
- 01 ⬜ The Story Museum · ⬜ Narrative Architecture, Frame Tales & Non-Linear Story Structures
- 02 ⬜ Literary Classics & Great Books · ⬜ Literary Translation, Meter Preservation & Competing Editions
- 03 ⬜ Poetry, Verse Forms & Poetics · ⬜ Acoustic Prosody, Quantitative vs. Stress Meter & Tone-Pattern Verse
- 04 ⬜ Drama, Theatre & Stage Traditions · ⬜ Stage Acoustics, Proscenium Sightlines & Revolving-Stage Mechanics
- 05 ⬜ Philosophy & History of Ideas · ⬜ Formal Logic, Syllogisms & Thought-Experiment Structure
- 06 ✅ Children's Literature & Illustrated Books (`childrens-books.html`) · ✅ Picture-Book Page Turns, Gutter Geometry & Woodblock/Lithograph Colour Separation (`picture-book-press.html`)
- 07 ✅ Comics, Manga & Graphic Novels (`comics.html`) · ✅ Panel Closure, Reading Direction & Screentone Halftone Physics (`comic-panels.html`)
- 08 ⬜ Essays, Letters, Diaries & Non-Fiction Prose · ⬜ Paper-Making, Rag Pulp, Iron-Gall Ink & Archival Letterfolding
- 09 ⬜ Reference Works, Encyclopedias & Libraries · ⬜ Classification Schemes, Card Catalogues & Knowledge-Tree Architecture
- 10 ⬜ Speculative, Science Fiction & Mystery Traditions · ⬜ Locked-Room Geometry, Fair-Play Clue Graphs & Scientific Extrapolation

**Brief wing 09 → site wing 9**
- 01 ⬜ National Dishes of the World · ⬜ Maillard Browning, Caramelization & Simmer-Emulsion Kitchen Physics
- 02 ⬜ Spices, Herbs & Aromatic Trade Routes · ⬜ Volatile Essential Oils, Fat vs. Water Solubility & Tempering (Tadka / Tumis) Physics
- 03 ⬜ Fermented Foods, Pickles & Preservation Traditions · ⬜ Water Activity (a_w), Salt Brines & Lactic-Acid pH Thresholds
- 04 ⬜ Breads, Flatbreads & Staple Grains of the World · ⬜ Gluten Networks, Starch Gelatinization & Clay-Oven Hearth Heat
- 05 ⬜ Tea, Coffee, Cacao & Botanical Infusions · ⬜ Extraction Yield, Grind-Size Surface Area & Water Mineral Buffering
- 06 ⬜ Noodles, Pasta & Dumplings of the World · ⬜ Alkaline Kansui Salts, Extrusion Dies & Pleated Wrapper Steam Physics
- 07 ⬜ Street Food, Hawker Centres & Night Markets · ⬜ Wok Hei Burner Flux, Exhaust Plumes & Communal Stall Acoustics
- 08 ⬜ Sweets, Confectionery & Pastry Craft · ⬜ Sucrose Phase Diagrams, Chocolate Polymorphs & Laminated Butter Layers
- 09 ⬜ Kitchen Tools, Vessels & Cooking Hearths · ⬜ Thermal Conductivity, Volumetric Heat Capacity & Radiative Hearth Geometry
- 10 ⬜ Dining Customs, Tableware & Shared Meals · ⬜ Chopstick Lever Mechanics, Ceramic Glazes & Communal Serving Geometry

**Brief wing 10 → site wing 20**
- 01 ⬜ World Music Atlas & Musical Instruments · ⬜ Hornbostel–Sachs Classification, Resonator Bodies & Harmonic Overtones
- 02 ⬜ Scales, Tuning Systems & Musical Intervals · ⬜ The Pythagorean Comma, Wolf Fifths & Well-Temperament Circulations
- 03 ⬜ Rhythm, Meter & Time Cycles Around the World · ⬜ Polyrhythm, Euclidean Pulse Spacing & Timeline Bell Patterns
- 04 ⬜ Musical Notation, Scores & Graphic Systems · ⬜ Pitch-vs.-Time Grids, Tablature Fingerings & Engraved Score Legibility
- 05 ⬜ Vocal Traditions, Choirs & Oral Song · ⬜ Vocal Tract Formants, Overtone Filtering & Choir Intonation Locking
- 06 ⬜ Recording Formats, Microphones & Studio Acoustics · ⬜ Polar Pickup Patterns, Room RT60 Decay & Analog-to-Digital Sampling
- 07 ⬜ Dance, Movement & Choreographic Traditions · ⬜ Labanotation, Centre-of-Mass Turning Physics & Floor-Spring Biomechanics
- 08 ⬜ Electronic Music, Synthesizers & Digital Audio · ⬜ Subtractive Filters, FM Sidebands & MIDI Serial Protocol Timing
- 09 ⬜ Film Scores, Sound Design & Foley Craft · ⬜ Optical Soundtracks, Timecode Frame Sync & Acoustic Foley Pit Surfaces
- 10 ⬜ Concert Halls, Opera Houses & Architectural Acoustics · ⬜ Schroeder Diffusers, Early Decay Time (EDT) & Lateral Energy Fraction

**Brief wing 11 → site wing 14**
- 01 ⬜ World Painting & Masterworks Gallery · ⬜ Mineral Pigments, Binders, Ground Preparation & Infrared Underdrawing
- 02 ⬜ Sculpture, Carving & Cast Bronze Traditions · ⬜ Lost-Wax Bronze Casting, Piece-Mould Metallurgy & Stone Tool Marks
- 03 ⬜ Printmaking, Woodblock, Etching & Lithography · ⬜ Matrix Polarity, Registration Marks (Kentō) & Ink-Film Transfer Physics
- 04 ⬜ Ceramics, Porcelain & Kiln Traditions · ⬜ Clay Vitrification, Reduction Firing & Glaze Chemistry (Seger Cones & Celadon Iron)
- 05 ⬜ Textiles, Weaving, Dyeing & Dress Traditions · ⬜ Loom Shed Geometry, Warp/Weft Interlacements & Resist-Dye Diffusion
- 06 ⬜ Architecture, Structural Systems & Sacred Spaces · ⬜ Catenary Thrust Lines, Timber Joinery (Dougong / Kigumi) & Passive Tropical Ventilation
- 07 ⬜ Photography, Optics & Darkroom History · ⬜ Aperture Diffraction, Silver-Halide Characteristic Curves & Scheimpflug Tilt-Shift Optics
- 08 ⬜ Calligraphy, Typography & Book Arts · ⬜ Punchcutting, Movable Type Metallurgy & Grid Proportion Systems
- 09 ⬜ Glasswork, Mosaics & Stained Glass · ⬜ Soda–Lime–Silica Viscosity, Gold-Ruby Nanoparticles & Tessera Tilt Optics
- 10 ⬜ Design, Industrial Craft & Everyday Objects · ⬜ Ergonomic Grip Geometry, Draft Angles & Injection-Mould Parting Lines

**Brief wing 12 → site wing 2**
- 01 ⬜ Classical Mechanics, Motion & Forces · ⬜ Free-Body Diagrams, Non-Inertial Frames & Coriolis Deflection
- 02 ⬜ Thermodynamics, Heat Engines & Entropy · ⬜ Maxwell–Boltzmann Speed Distributions, Statistical Microstates & Maxwell's Demon
- 03 ⬜ Electricity, Magnetism & Maxwell's Equations · ⬜ Waveguides, Impedance Matching & Hertzian Dipole Radiation
- 04 ⬜ Optics, Waves & Photonics · ⬜ Thin-Film Interference, Bragg Gratings & Total Internal Reflection in Optical Fibres
- 05 ⬜ Quantum Mechanics, Wavefunctions & Atomic Structure · ⬜ Bell Inequalities, Entanglement & Quantum Decoherence Scales
- 06 ⬜ Relativity, Spacetime & Gravitation · ⬜ Gravitational Redshift, Satellite Clock Synchronization & LIGO Interferometry
- 07 ⬜ Nuclear, Particle Physics & The Standard Model · ⬜ Cloud Chambers, Magnetic Track Curvature & Binding Energy per Nucleon
- 08 ⬜ Condensed Matter, Semiconductors & Superconductivity · ⬜ Bravais Crystal Lattices, Brillouin Zones & Cooper-Pair Flux Pinning
- 09 ⬜ Fluid Mechanics, Turbulence & Aerodynamics · ⬜ Boundary-Layer Separation, Kutta–Joukowski Circulation & Kolmogorov Energy Cascades
- 10 ⬜ Acoustics, Vibrations & Resonance · ⬜ Chladni Nodal Plates, Driven Damped Q-Factors & Acoustic Metamaterial Bandgaps

**Brief wing 13 → site wing 2**
- 01 ⬜ Periodic Table & Chemical Elements · ⬜ Aufbau Orbital Filling, Relativistic Heavy-Element Shifts & Island-of-Stability Nuclear Shells
- 02 ⬜ Chemical Bonding, VSEPR Shapes & Molecular Symmetry · ⬜ Molecular Orbital Diagrams, Hybridization Limits & Point-Group Character Tables
- 03 ⬜ Chemical Reactions, Kinetics & Equilibrium · ⬜ Transition-State Theory, Activation Barriers & Catalytic Reaction Coordinates
- 04 ⬜ Acids, Bases, pH & Electrochemistry · ⬜ Titration Buffer Regions, Pourbaix Stability Diagrams & Nernst Half-Cell Potentials
- 05 ⬜ Organic Chemistry, Functional Groups & Synthesis · ⬜ Stereochemistry, Cahn–Ingold–Prelog Priority & Retrosynthetic Disconnection
- 06 ⬜ Analytical Chemistry, Spectroscopy & Chromatography · ⬜ Beer–Lambert Absorbance, NMR Chemical Shifts & Van Deemter Column Efficiency
- 07 ✅ Biochemistry, Enzymes & Biomolecules (`biochemistry.html`) · ✅ Michaelis–Menten Kinetics, Allosteric Cooperativity & Ramachandran Angles (`enzyme-kinetics.html`)
- 08 ⬜ Polymers, Materials Chemistry & Alloys · ⬜ Binary Phase Diagrams, Lever-Rule Microstructures & Glass-Transition (T_g) Viscoelasticity
- 09 ⬜ Atmospheric, Environmental & Geochemistry · ⬜ Henry's Law Gas Partitioning, Carbonate Buffering & Radiometric Decay Clocks
- 10 ⬜ Green Chemistry, Catalysis & Sustainable Processes · ⬜ Atom Economy, E-Factor Waste Accounting & Supercritical Fluid Phase Envelopes

**Brief wing 14 → site wing 3 and 11**
- 01 ⬜ Cell Biology, Organelles & Microscopy · ⬜ Abbe Diffraction Limit, Fluorescence Stokes Shifts & Cryo-EM Resolution
- 02 ⬜ Genetics, DNA Replication & Gene Regulation · ⬜ Genetic Code Redundancy, Wobble Pairing & Epigenetic Chromatin Remodelling
- 03 ⬜ Evolution, Natural Selection & Phylogenetics · ⬜ Hardy–Weinberg Equilibrium, Genetic Drift & Molecular-Clock Calibration
- 04 ⬜ Microbiology, Viruses & Immunology · ⬜ Baltimore Viral Classification, V(D)J Recombination & Herd-Immunity Thresholds
- 05 ⬜ Botany, Plant Physiology & Photosynthesis · ⬜ C3, C4 & CAM Carbon Fixation, RuBisCO Photorespiration & Cohesion–Tension Xylem Sap
- 06 ⬜ Zoology, Animal Physiology & Comparative Anatomy · ⬜ Countercurrent Heat & Gas Exchange, Kleiber's Metabolic Scaling & Circulatory Circuit Topology
- 07 ⬜ Ecology, Biomes & Food Webs · ⬜ Lindeman's 10% Trophic Transfer, Lotka–Volterra Predator–Prey Cycles & Island Biogeography
- 08 ⬜ Neurobiology, Neurons & Sensory Systems · ⬜ Hodgkin–Huxley Action Potentials, Nernst–Goldman Membrane Potentials & Saltatory Myelination
- 09 ⬜ Developmental Biology, Morphogenesis & Regeneration · ⬜ French-Flag Morphogen Gradients, Turing Reaction–Diffusion Patterns & Hox Colinearity
- 10 ⬜ Palaeontology, Fossilization & Deep-Time Life · ⬜ Taphonomic Preservation Bias, Biostratigraphic Index Fossils & Mass-Extinction Selectivity

**Brief wing 15 → site wing 1**
- 01 ✅ Solar System, Planets & Small Bodies (`solar-system.html`) · ✅ Keplerian Orbital Elements, Kirkwood Resonances & Frost-Line Condensation (`solar-orbits.html`)
- 02 ⬜ Stars, Stellar Evolution & The H–R Diagram · ⬜ Hydrostatic Equilibrium, p–p Chain vs. CNO Cycle & Chandrasekhar Degeneracy
- 03 ⬜ Galaxies, Large-Scale Structure & Cosmology · ⬜ Friedmann Expansion Equations, Cosmic Microwave Background Acoustic Peaks & Rotation-Curve Dark Matter
- 04 ⬜ Exoplanets, Astrobiology & Habitability · ⬜ Transit Photometry Depth, Radial-Velocity Doppler Wobble & Transmission Spectroscopy
- 05 ⬜ Telescopes, Observatories & Multi-Wavelength Astronomy · ⬜ Angular Resolution (1.22 λ / D), Adaptive-Optics Wavefronts & Radio Baseline Interferometry
- 06 ⬜ Spaceflight, Rockets & Orbital Mechanics · ⬜ Tsiolkovsky Mass Ratios, Hohmann vs. Bi-Elliptic Transfers & Oberth Burn Geometry
- 07 ⬜ Constellations, Sky Cultures & Celestial Navigation · ⬜ Axial Precession, Spherical-Triangle Sight Reduction & Star-Compass Azimuths
- 08 ⬜ Timekeeping, Calendars & Astronomical Cycles · ⬜ Equation of Time, Metonic Intercalation & Atomic Caesium Hyperfine Transitions
- 09 ⬜ Eclipses, Transits & Celestial Mechanics · ⬜ Saros Cycles, Lunar-Node Inclination (5.145°) & Umbral–Antumbral Cone Geometry
- 10 ⬜ Space Weather, Magnetospheres & Aurorae · ⬜ Parker Spiral Solar Wind, Magnetopause Pressure Balance & Forbidden-Line Auroral Emissions

**Brief wing 16 → site wing 10**
- 01 ⬜ Plate Tectonics, Earthquakes & Fault Systems · ⬜ P- and S-Wave Travel-Time Curves, Moment Magnitude (M_w) Scaling & Elastic Rebound
- 02 ⬜ Volcanoes, Magma Systems & Igneous Rocks · ⬜ Bowen's Reaction Series, Silica-Chain Viscosity & Plinian Column Buoyancy
- 03 ⬜ Minerals, Crystals & Gemology · ⬜ Mohs Relative Scratch Scaling, Bragg X-Ray Diffraction & Pleochroic Birefringence
- 04 ⬜ Atmosphere, Weather Systems & Meteorology · ⬜ Geostrophic Wind Balance, Clausius–Clapeyron Moisture Scaling & Skew-T Thermodynamic Soundings
- 05 ⬜ Oceans, Currents & Marine Geology · ⬜ Ekman Spiral Transport, Thermohaline Overturning & Deep-Water vs. Shallow-Water Wave Dispersion
- 06 ⬜ Rivers, Glaciers & Landform Geomorphology · ⬜ Hjulström Sediment Thresholds, Meander Sinuosity & Glen's Flow Law for Glacial Ice
- 07 ⬜ Climate Systems, Paleoclimate & Carbon Cycles · ⬜ Milankovitch Orbital Forcing, Radiative Equilibrium (T_e) & Ice-Core δ¹⁸O Thermometry
- 08 ⬜ Soil Science, Pedology & Nutrient Cycles · ⬜ USDA Soil-Texture Triangles, Cation Exchange Capacity (CEC) & Nitrogen-Fixation Stoichiometry
- 09 ⬜ Hydrology, Groundwater & Watersheds · ⬜ Darcy's Law Hydraulic Conductivity, Confined vs. Unconfined Drawdown & Rational-Method Urban Runoff
- 10 ⬜ Natural Hazards, Remote Sensing & Earth Observation · ⬜ NDVI Spectral Reflectance, InSAR Phase-Unwrapping Deformation & Tsunami Shallow-Water Celerity

**Brief wing 17 → site wing 2 (user, 27 Dec)**
- 01 ✅ Number Theory, Primes & Modular Arithmetic (`number-theory.html`) · ✅ Sieve of Eratosthenes, Euclidean Algorithm Bézout Coefficients & Chinese Remainder Lattice (`sieve-remainders.html`)
- 02 ✅ Algebra, Equations & Abstract Structures (`algebra.html`) · ✅ Cayley Group Multiplication Tables, Polynomial Discriminants & Galois Solvability by Radicals (`groups-discriminants.html`)
- 03 ✅ Geometry, Symmetry & Non-Euclidean Spaces (`geometry.html`) · ✅ Gaussian Curvature (K = κ_1 κ_2), Parallel-Postulate Models & Wallpaper Symmetry Groups (`curvature-symmetry.html`)
- 04 ✅ Calculus, Limits & Infinite Series (`calculus.html`) · ✅ Epsilon–Delta Limits, Taylor Radius of Convergence & Fourier Partial-Sum Gibbs Overshoot (`limits-series.html`)
- 05 ✅ Linear Algebra, Matrices & Vector Spaces (`linear-algebra.html`) · ✅ Singular Value Decomposition (U Σ V^T), Condition Numbers & Least-Squares Projection (`singular-values.html`)
- 06 ✅ Probability, Statistics & Inference (`probability.html`) · ✅ Bayes' Theorem Base-Rate Trees, Central Limit Convolution & Confidence-Interval Coverage (`bayes-intervals.html`)
- 07 ✅ Combinatorics, Graph Theory & Networks (`combinatorics.html`) · ✅ Euler Characteristic (V − E + F = 2), Planar Duals & Max-Flow Min-Cut Networks (`euler-flows.html`)
- 08 ✅ Topology, Knots & Manifolds (`topology.html`) · ✅ Reidemeister Moves, Tricolourability & Fundamental Group Loops (`knot-moves.html`)
- 09 ✅ Logic, Set Theory & Foundations of Mathematics (`logic.html`) · ✅ Cantor Diagonalization, Russell's Paradox & Gödel Arithmetization (`diagonal-paradox.html`)
- 10 ✅ Algorithms, Computability & Complexity (`algorithms.html`) · ✅ Turing Machine State Tapes, Asymptotic Growth Curves & NP-Completeness Reductions (`halting-growth.html`)

**Brief wing 18 → site wing 12 and 4**
- 01 ⬜ Mechanical Engineering, Simple Machines & Mechanisms · ⬜ Involute Gear Tooth Profiles, Four-Bar Grashof Linkages & Cam Dwell Kinematics
- 02 ⬜ Civil Engineering, Bridges & Geotechnical Foundations · ⬜ Beam Bending Moment Diagrams, Soil Consolidation Settlement & Suspension Cable Catenaries
- 03 ⬜ Electrical Engineering, Circuits & Power Grids · ⬜ Three-Phase Phasor Balance, Transformer Impedance & High-Voltage Transmission Losses
- 04 ⬜ Computer Architecture, Digital Logic & Microprocessors · ⬜ Ripple-Carry vs. Carry-Lookahead Adders, Pipelined Hazards & Cache Associativity
- 05 ⬜ Control Systems, Robotics & Mechatronics · ⬜ PID Feedback Damping, Denavit–Hartenberg Arm Kinematics & Kalman State Estimation
- 06 ⬜ Aerospace Engineering, Flight & Propulsion · ⬜ Brayton Turbofan Bypass Ratios, Breguet Range Equation & Stability Axes (Roll, Pitch, Yaw)
- 07 ⬜ Chemical & Process Engineering · ⬜ McCabe–Thiele Distillation Trays, Shell-and-Tube LMTD Heat Exchangers & CSTR vs. PFR Residence Times
- 08 ⬜ Biomedical Engineering, Prosthetics & Medical Imaging · ⬜ Beer–Lambert X-Ray Attenuation, Larmor MRI Precession & Pulse-Echo Ultrasound Impedance
- 09 ⬜ Telecommunications, Information Theory & Wireless Networks · ⬜ Shannon–Hartley Channel Capacity, Hamming Error-Correction Parity & OFDM Subcarrier Orthogonality
- 10 ⬜ Energy Systems, Renewables & Grid Storage · ⬜ Shockley–Queisser Bandgap Limits, Betz Wind-Rotor Ceiling & Round-Trip Storage Efficiency

**Brief wing 19 → site wing 8, 13, 17 and 21**
- 01 ⬜ World Philosophy, Ethics & Epistemology · ⬜ Valid vs. Sound Syllogisms, Epistemic Justification Loops & Normative Decision Matrices
- 02 ⬜ World Religions, Sacred Texts & Ritual Architecture · ⬜ Sacred-Space Orientation Geometry, Acoustic Reverberation & Manuscript Transmission Lineages
- 03 ⬜ World Literature, Poetics & Narrative Forms · ⬜ Prosodic Meter Systems, Narrative Focalization & Oral-Formulaic Memory Architecture
- 04 ⬜ World History, Historiography & Primary Sources · ⬜ Archival Provenance Chains, Radiocarbon vs. Documentary Cross-Dating & Source Corroboration Matrices
- 05 ⬜ Archaeology, Excavation & Material Culture · ⬜ Harris Matrix Stratigraphy, Typological Seriation & Lidar Sub-Canopy Survey
- 06 ⬜ Linguistics, Writing Systems & World Languages · ⬜ Articulatory Vowel Trapezoids, Comparative Sound Laws & Grapheme-to-Phoneme Script Taxonomy
- 07 ⬜ Law, Constitutions & Civic Institutions · ⬜ Separation-of-Powers Checks, Burden-of-Proof Standards & Proportional vs. Majoritarian Seat Allocation
- 08 ⬜ Economics, Trade Networks & Monetary Systems · ⬜ Comparative Advantage Opportunity Ratios, Quantity Equation (M V = P Y) & Double-Entry Balance-Sheet Clearing
- 09 ⬜ Cartography, Map Projections & Urban Geography · ⬜ Tissot's Indicatrix Distortion Ellipses, Geodetic Datums (WGS 84 vs. SVY21) & Urban Central-Place Hexagons
- 10 ⬜ Media, Information Literacy & Archival Preservation · ⬜ Signal vs. Noise, Metadata Schemas and Preservation (named in the introduction only)

**At the Table, vinyl, wrestling, officials and medicines**
- ⬜ At the Table — Wine Styles, Service & Production-to-Cellar Pipeline · ⬜ Tannin–Protein Binding, Acid–Fat Cutting & Residual-Sugar Balance
- ⬜ At the Table — Cheese Families, Affinage & Board Pairing · ⬜ Casein Coagulation, Rennet vs. Acid Curds & Rind Flora Ripening
- ⬜ At the Table — Fermented Drinks: Beer, Cider, Perry, Mead, Rice Wines & Kombucha · ⬜ Parallel Multiple Fermentation (Kōji / Nuruk / Qū) vs. Single-Step Sugar Fermentation
- ⬜ At the Table — Distilled Spirits, Fortified Hybrids, Liqueurs & Bitters · ⬜ Pot-Still Congener Retention vs. Column-Still Rectification & Charred-Oak Extraction
- ⬜ At the Table — Tea, Coffee & Bean-to-Bar Chocolate Flights · ⬜ Polyphenol Oxidation, Maillard Roast Curves & Cocoa-Butter Polymorphs
- ⬜ At the Table — Luxury Tasting Flights, Pasture-Raised & Age-Transformed Craft · ⬜ Fatty-Acid Melting Curves, Dry-Aging Enzymatic Proteolysis & Glutamate × Inosinate Umami Synergy
- ⬜ At the Table — Fermented Condiments & Umami Pantry · ⬜ Halophilic Proteolysis, Acetic-Acid Acetobacter Oxidation & Glutamate–Salt Balance
- ⬜ Wing 10 · Music — Vinyl Records, Turntables & Physical Playback Formats · ⬜ RIAA Equalization Curve, 45°/45° Stereo Groove Modulation & Inner-Groove Distortion
- ⬜ Wrestling Room — Regional Ring Lineages · ⬜ Two-Out-of-Three Falls, Round-Clock Recovery & Kayfabe Heat-Cycle Geometry
- ✅ At the Table — Street Food, Hawker Craft & High-Heat Wok Cookery (`street-food.html`) · ✅ Wok Seasoning, Leidenfrost Cushioning & Wok Hei Pyrolysis (`wok-hei.html`)
- ✅ Wrestling Room — Alignment Roles & In-Ring Archetypes (`wrestling.html`) · ✅ Match Pacing Arcs & Safe Breakfall Force Distribution (`wrestling.html`)
- ✅ The Referee & Officials Room (`referee-room.html`) · ✅ Sightlines, Reaction Latency & Advantage-Window Timing (`sightlines.html`)
- ✅ Medicines, Drugs & Treatment Modalities (`medicines.html`) · ✅ Pharmacokinetics, Receptor Binding & Therapeutic Window Curves (`pharmacokinetics.html`)
- ✅ Natural Disasters, Hazard Physics & Preparedness (site wing 10) (`natural-hazards.html`) · ✅ Return-Period Probability, Intensity Scales & Building Resilience (`return-periods.html`)

### Rooms on the site that no brief covers
**145 rooms.** They exist, but none of the briefs received so far asks for a rebuild. Please check whether a brief is missing.
- **07 People & Legacies (3):** The Oldest People Ever Verified; The Moonwalkers; Time Person of the Year
- **08 Library, Language & Connections (7):** Virtual Dictionary; Quotes; The Connections Institute; Discovery Crossroads; The Best-Selling Books; The Most Spoken Languages; Christmas Characters & Santa’s Reindeer
- **09 At the Table (8):** The Five Flavour Profiles & Culinary Pairing Lab; Cultural Culinary Routes; Coffee Producers; Wine Producers; Cocoa Production by Country; Rice Production by Country; Potato Production by Country; The Scoville Scale
- **10 Earth, Oceans & Climate (11):** Astral Earth; Summits Above 8,000 Metres; The Seven Summits; Islands of the World; Longest River Systems; Great Lakes of the World; Deserts of the World; The Five Oceans; The Deepest Trenches; Great Earthquakes; The Largest Volcanic Eruptions
- **11 Human Body, Mind & Medicine (11):** Conditions & Diseases; Psychology & Cognitive Illusions Lab; The Bones of the Skeleton; Hormones of the Body; Causes of Death Worldwide; Life Expectancy by Country; Child Mortality; Doctors per Person; The Largest Hospitals; Massage, Sauna and Floating; Heat, Cold and Floating in the Body
- **12 Engineering, Aviation & Megastructures (9):** Hangar Registry; Aircraft & Airlines; Airline Alliances; The Architecture Archive; Airport Atlas; The Tallest Buildings; The Longest Suspension Bridges; The Longest Tunnels; The Tallest Dams
- **13 Time Machine & Chronicles (9):** Chronicle Corridor; Parallel Histories; The Oldest Cities; The Oldest Universities; The Largest Cities in History; The Far Future; The Longest-Reigning Monarchs; The Oldest Buildings Still Standing; The Pyramids of Egypt
- **14 Visual Arts & World Museum of Antiquities (10):** Record Prices for Paintings; The Most-Visited Art Museums; The Largest Art Museums; The Tallest Statues; Record Prices for Sculptures; Record Prices for Photographs; Stolen Paintings; Giant Stones of the Ancient World; The Pyramids of Egypt; The Paintings of Vermeer
- **15 Screen, Awards & Prizes (21):** Academy Awards Complete Ledger; The Screen Archive; Awards Ceremony Archive; 30 Awards; Eight Awards Rooms; Eight Awards; Historical Awards Research; 2026 Awards Category Research; Active Award Categories; 30 remaining awards; Awards Gap Ledger; Actor & Critics Choice 2025–2026; Award Categories; Awards Coverage Desk; Awards Inventory Explorer; Awards provenance & catalogue QA; Booker Prize; International Booker Prize; Golden Globes 2024–2026; Oscars & BAFTA Film 2024–2025; Pritzker Architecture Prize
- **16 Conquerors, Empires & Military History (10):** Conquerors, Empires & Great Campaigns; Military Vehicles & Forces; The Largest Empires; The Deadliest Wars; Armed Forces of the World; Battles by Casualties; Military Spending; Aircraft Carriers in Service; The Nuclear-Armed States; The Arms Trade
- **17 Global Brands & Industry (10):** Iconic Global Companies; Economic Sciences Time Gallery; Global Brands Hall; The World’s Stock Exchanges; The Largest Banks; Money of the World; The Oldest Companies; The Most Valuable Brands; The Largest Companies by Revenue; Trillion-Dollar Companies
- **18 Destinations & Journeys (9):** Wonders of the World; Expedition Route Studio; Global Expeditions; Global Learning Journeys; Destinations Atlas: Parks, Aquariums, Zoos & Cruise Lines; The Most Visited Countries; The Most Visited Museums; The Most Visited Cities; World Heritage in Danger
- **19 Motorsport, Cycling & Endurance (9):** Circuit of the Americas; Mexico City Grand Prix 2026; Lights Out & Pit Stop Challenge; MotoGP World Championship; MotoGP Heritage Paddock; World Rally Championship; Tour de France; Giro d'Italia; Vuelta a España
- **20 Music, Theatre & Performing Arts (10):** Broadway Design Gallery; Tony Awards 2025–2026; 2026 Latin Grammy Categories; Soundtrack, Classical & Film Score Listening Room; Best-Selling Albums; Best-Selling Singles; Highest-Grossing Concert Tours; The Best-Selling Music Artists; The Longest-Running Broadway Shows; Christmas Songs
- **21 Laws, Treaties & World Order (8):** Alliances; The Peace Laureates Hall; Independence Days; International Courts; Members of the United Nations; The Rome Statute; The UN Security Council; Members of the European Union
<!-- ledger end -->

## Limits
**Every limit known today, grouped by room. The ones from the latest batch come first.** Bold words name the limit.

**For the whole site:** nothing has been tried on a real phone or in High graphics; all tests ran on a software graphics card. `qa/run-all.sh` was not run, and `qa/check-figures.py` cannot run here.

### Latest batch: Wing 07 begins: People Registry hall and Lost Days (T99)
- **Filters by world region and by kind of name**, asked for in the brief, are not built: the registry has no field for either.
- **Balance:** nearly eight in ten people in the registry come from the Oscar lists. The room says so. New people from other fields were not added.
- **3,170 people have no birthday** in our file, and 205 born before 1926 have no date of death. They are left out of the timeline.

### Seven more sports in the Simulation Arena; Wing 06 is complete (T98)
- **Real squads and a whole random match** are asked for in the briefs of the leagues, and a seat picker in the brief of the arena. The table has three seats and invented players instead; that part is not built.
- **Rules of wrestling and of cycling groups** were not compared with their Wikipedia articles in this batch, because the reader stopped earlier. The rule about crashes was.
- **Drawing at high graphics and on real devices** has not been tried.

### Wing 06: seven more halls and their seven companion rooms (T97)
- **Wikipedia refused many requests** on 29 December (error 429). A first script did not wait between them; it now waits at least 65 seconds and gives up after six refusals.
- **Sums** about penalties, dust, tired players and sprints are simple ones of our own, and every page says so.
- **No check by a second reader** for the cards of T92 to T96 yet. For T97 a first check was done against the sources.

### Wing 06: eleven laboratories and the hall of the Athlete Registry (T96)
- **Registry:** the register is not a list of everybody who ever played. Men’s football holds only players of national teams, women’s football everybody with an entry.
- **The same person twice:** some riders who also drove Formula One have two numbers, such as John Surtees.
- **Sums** about falls, blows, tired legs and heat are simple ones of our own, and every page says so.
- **No accuracy check by a second reader** for the cards of T92 to T96 yet.

### Wing 06: ten more halls and four laboratories (T95)
- **Play it yourself** and random matches with squads are still only in the Multi-Sport Simulation Arena. Since T98 it also has baseball, American football, ice hockey, boxing, mixed martial arts, wrestling and cycling.
- **Awards and standings season by season** were not added; what the archives already had is unchanged.
- **Boxing towers** use whole years of the World Boxing Council only. Other associations are in the archive below.
- **Sums in the laboratories** are simple ones of our own. Every page says what is estimated.
- **No accuracy check by a second reader** for the cards of T92 to T95 yet.

### Wing 06: six board rooms, basketball, baseball, American football and ice hockey (T94)
- **Play it yourself:** the league briefs ask for a match to steer and a random match with squads. The Multi-Sport Simulation Arena has basketball and, since T98, baseball, American football and ice hockey.
- **Awards season by season** (most valuable player and so on) are not in the new halls. What the archives already had is unchanged.
- **How many shots go in** in Shot Clock and Three-Pointers is our own rounded curve, and the page says so.
- **No accuracy check by a second reader** for the cards of T92, T93 and T94 yet.

### Wing 06: Olympic Games, World Cup and six leagues (T93)
- **Play it yourself:** the briefs ask for a match to steer in every league room. That exists once, in the Multi-Sport Simulation Arena, and the rooms link to it. It was not copied eight times.
- **Current squads and tables** in the archives were not renewed in this step; they carry their own dates.
- **Winning times over 100 metres:** automatic where known. For 1932 to 1948 and 1952 the sources differ by up to three tenths for women.
- **No accuracy check by a second reader** for the cards of T92 and T93 yet.

### Wing 06: words, venues, roofs (T92)
- **Not checked by a second reader:** the cards of T91’s two sports rooms were; those of T92 were not yet.
- **The C-value figures** (6, 9 and 12 centimetres) are the usual ones among builders of stadiums, from general knowledge. The guide they come from has no Wikipedia article, and its text costs money.
- **Echo, roof, kick, voices:** simple formulas of our own choice of values. The page says so.
- **Span of the dome in Singapore** and the time Toronto’s roof takes were not in the text that could be read, so they are left out.

### Wing 05 finished; Wing 06 begun (T91)
- **Rights of the Smithsonian’s pictures:** the brief asks for a filter by CC0 or restricted. The museum’s own site (all si.edu addresses) is outside this session’s network settings, so nothing could be checked, and the room makes no claim. If you allow `si.edu`, `airandspace.si.edu`, `naturalhistory.si.edu`, `asia.si.edu`, `americanhistory.si.edu`, `americanart.si.edu`, `postalmuseum.si.edu` in the environment’s settings, it can be added.
- **Numbers and sizes** of the eighteen things come from Wikidata and Wikipedia, not from the museum’s own records.
- **The Death of Cleopatra:** its article could not be opened; the card rests on Wikidata and general knowledge of the artist’s life.
- **All sums in the two sports rooms** are simple models of our own. No league or firm uses them. The page says so, and that they are not meant for betting.
- **The Venues Atlas** still shows lines such as “Not in the venue file”. They go when that room is rebuilt.

### Wing 05: Día de los Muertos, cut paper, Hanukkah and flames (T90)
- **Oaxaca, the Huasteca and Pomuch:** the brief names them, but no readable source described their customs, so the new hall leaves them out. The archive mentions Oaxaca.
- **Two and seven steps of an altar:** no source says what each stands for. The page says that this is told differently from place to place.
- **Oil lamp:** the surface tension of olive oil and the way it thickens in the cold are our own assumptions. The page says so.
- **Temperatures of a flame** are left out: that part of the article is marked as unreliable.
- **The cards of T86 to T90,** except those on Holi and plant colours, have not been read by a second checker yet.

### Wing 05: Holi, plant colours, Obon and lanterns (T89)
- **Shades of the dyes** follow a simple rule (alum brighter, iron darker, cotton paler). They are not measured; the page says so.
- **UNESCO and the dances of Obon:** the brief mentions an entry of 2022. No readable source was found, so the room does not mention it.
- **The fire signs 妙 and 法:** only the first is drawn. The page says so.
- **The cards on Obon, lanterns and the rooms of T86 to T88** have not been read by a second checker yet.

### Wing 05: four festivals and what the sky has to do with them (T88)
- **Wu Gang:** the Wikipedia article is marked as disputed. The new hall therefore tells the Vietnamese story of Cuội instead. The older archive on the Mid-Autumn page still has a card on Wu Gang, made before; please decide whether it should go.
- **Holi and Diwali** can differ by a day from place to place. The page says so.
- **New Year before 1968:** worked out for today’s time zones; clocks and calendars were partly different then.
- **The texts of T86 to T88** have not been read by a second checker yet.

### Wing 05: capitals, heights and time (T87)
- **The twelve huge capitals:** the list gives no year for its figures. The page says so.
- **Heights of ten capitals** are missing in Wikidata and stay blank.
- **Summer time:** governments sometimes change it at short notice. The tables are those of version 2026f. For a new version run `python3 scripts/t54/build_zones.py`.
- **Texts of the six rooms:** not yet read by a second checker.

### Wing 05: fairness, sources, quiz and borders (T86)
- **71 of the 195 research logs are short** (about 550 words, the longest have 6,000). Many of those say in their own file that they were written from general knowledge. The Research Desk shows the lengths openly; the texts were left alone, as agreed.
- **No dish for Vietnam and Mozambique, no restaurant in Africa:** that is how it stands in the lists we took over. Global Breadth says so.
- **Dated clues in the challenge** exist for 113 countries. The others get other clues.
- **Texts of the eight new rooms, and of World Map and Prime Meridians:** not yet read by a second checker.
- **Languages and compilers:** some statements about compilers could not be compared with the articles by the checker; the ones about COBOL, Prolog, A-0 and compiling at run time were compared afterwards and are right.

### Wing 05 begins: countries and maps (T85)
- **Facts in the six new rooms:** checked by a second reader and corrected in T86, except World Map and Prime Meridians.
- **Outlines:** the free map draws the very smallest countries roughly, some far too large or too small. For comparisons each outline is brought to its true area. Scattered island states show only their larger islands.
- **Life expectancy and income by purchasing power** are not in the new comparison, because the World Bank cannot be reached from here. The old study desk still asks for them when a visitor is online.
- **South Africa:** our research says 11 official languages. Since 2023 sign language is the twelfth. The country research is on the list of things to leave alone, so this is only noted here.

### Wing 04 finished (T84)
- **Research spending** is missing for Amazon, Foxconn, Microsoft, Meta, TSMC, Sony, Dell, Broadcom and Oracle, because no page of theirs with the figure could be read. The room says so. The figures for Apple, Samsung and Tencent come from press reports, those for Alphabet and Nvidia from extracts of their filings.
- **Phone sales:** the list on Wikipedia bears a warning since June 2025 that its figures are disputed. The room takes its own figures from the articles on each phone and says which are doubtful.
- **Loading times, wavering signals, loop times and the 84 channels** are examples of ours, marked as such in the rooms.

### arcade, screens, chips (T83)
- **The tube filter, the lithography steps and the dust** are simple pictures of ours, not measurements.
- **33 countries still have no emergency number,** 13 more have none for an ambulance, because sources disagree or no government page was found.

### first aid for every country (T82)
- **Government sites cannot be opened from here** (network settings), and Firecrawl ran out of credits after one page (Thailand). All other numbers were read as search results limited to government sites, mostly the UK's travel advice, not on the full page.
- **Countries without a number:** see T83, where 55 more were added. The room says so and asks visitors to find out on the spot.
- **The texts of ILCOR, ERC and ANZCOR** were read in extracts, not in full. ANZCOR's depths come from its document of 2021.
- **The changed medical wording was not read by a trainer.**
- **Comics:** all openings are fetched, but the catalogue was not rebuilt from them; `qa/comics/leads.json` is not in git.

### interdisciplinary lab (T81)
- **Bridges between wings** are only shown where a story or two rooms explain them. For most pairs the page says that no bridge is built yet.

### first aid (T80)
- **First Aid was not read by a doctor or trainer.** Please let somebody with a valid certificate look at it before you point people to it.
- **Topics from older texts:** bleeding, burns, bones, heat and poison rest on the Singapore texts of 2020 and 2021, because the 2026 edition refers back to them. Several hospital and council sites could be read only through search results.
- **Heart, burns, stroke:** wording follows the official texts, not the newest single studies.

### comics and children's books (T79)
- **First appearances** come from the fact boxes of the articles. For part of the world and shōnen shelves the articles are still being read, so some cards have no date yet.
- **Shōnen, world and book shelves** were not yet read by a verifier.
- **Firecrawl** is out of credits until the evening of 29 December (UTC). Wikipedia allows only about 50 openings at a time, then a long pause.

### fact or fiction and hoaxes (T78)
- **Ruflo connector:** not reachable. This environment's network does not allow its host (403 from the proxy). Its board and memory cannot be used; its roles work as ordinary helpers.
- **About 700 filler cards** are left out of the game. They are still in the card files.
- **The cards of the game** carry no source of their own; only the 14 cards up close do.

### innovation and priority (T77)
- **Watt's engine** used half as much coal by one passage of the article and a quarter by another. The tool shows the half.
- **Patent numbers on the old bench** were still not compared with patent offices; its note says so.

### world religions and sacred space (T76)
- **The articles were read in part:** long pages come to the readers cut after about 40,000 characters, the rest as a summary. Statements that could not be found were reworded or taken out; well-known dates of the main profiles without a place in the main article (for example 70, 1492, 1941 to 1945) stayed.
- **Branches show no own number of members** unless a source gave one. They say within which group they are counted.
- **The echo** uses rounded textbook values for walls and a room shaped like a cube.

### massage, sauna, floating and the body; banners (T75)
- **Medical words:** both rooms describe, they do not advise. A physician has not read them.
- **The curve of pulse and breath** shows the idea; only its highest point, about six breaths a minute, comes from papers.
- **Read only in a page summary, not word for word:** the link between sauna and heart, who should avoid massage, what the US medicines agency says about cold chambers.
- **Indonesian pijat** has no article of its own that could be read. The card speaks of urut in Singapore and Malaysia.

### housekeeping, photo tools and security (T74)
- **These technical checks do not replace legal advice** under Singapore's PDPA or on copyright.
- **Outside connections kept** in the header, although the brief wants none: World Bank (atlas comparison), Wikipedia (Dictionary, Gallery) and jsDelivr (circuit outlines). Without them those features stop. Say so if they should go.
- **Staging script:** downloads were tested only with made-up files; here the picture server cannot be reached.
- **A sliding window inside the function** forgets everything when the server sleeps. Before Beam goes online, switch on the platform limit and a spending limit.

### largest fish and buoyancy (T73)
- **Densities** (flesh 1,076, oil 860, jelly 1,015 kg on each cubic metre) are rounded textbook values, not read in the articles.
- **The shark's speed** is our sum with fins of a usual size.
- **Weights of whale shark and basking shark** are estimates of the list; nobody has weighed fish of that size.

### largest birds and how birds are built (T72)
- **Standing heights** of bustards, swans, pelicans, eagles and the albatross are our estimates for the model; the table leaves them out.
- **Wing areas** of the examples are round values of ours, except for Argentavis.
- **The brief also names** northern and dwarf cassowary, southern royal albatross and egg mass for every species: not in the comparison yet.

### speed, drag, weight and scaling (T70)
- **Body lengths** of six runners are our own round values (springbok, greyhound, wildebeest, ostrich, dragonfly, marlin).
- **Drag coefficients** are rounded textbook values; the one for the penguin is our estimate. The Reynolds numbers of fruit fly and trout were worked out by us.
- **The threads in the flow tunnel** are drawn after the rules for each kind of flow, not simulated.
- **In the race** only the ratio of the two speeds is real; nobody gets tired.
- **Pulse by weight** uses a common rule of thumb, not a source from the pages read.
- **Read only in a page summary, not word for word:** cheetah collars, wildebeest by odometer, feet and ears of the elephant, giraffe and hippopotamus in numbers, the viscosity of honey.

### lost worlds and mass extinctions (T69)
- **Air and warmth:** numbers only for the periods whose article gives one (oxygen for five of thirteen periods).
- **Recovery times:** none found for the Devonian and the Triassic; the curve is dashed there. Those for the Permian seas and the Cretaceous were read only in a page summary.
- **The curve between fall and recovery** is our own shape.
- **Continents:** olive areas are blocks of crust, not dry land; ancient shorelines are not in the model.
- **Animals in the scenes** stand closer together than in life and are all about the same size. Plants are types, not species.
- **Lengths of 91 fossils** (S to Z and a few more) are still to be compared with their articles; Wikipedia limited our requests.

### fossil files and how fossils form (T68)
- **Paleobiology Database:** named in the brief, but this environment's network does not allow it. Lineage and sizes come from Wikidata and Wikipedia instead.
- **No weights** in the fossil files on purpose: the values on Wikidata were badly outdated (Diplodocus 113 tonnes).
- **Lengths of fossils from K to Z** were not yet compared with their articles, because Wikipedia limited our requests. They come from Wikidata alone, except the best known ones.
- **Not in the data, so not shown:** how complete a skeleton is, dates with error bands.
- **The steps on the desk** of How Fossils Form are our own simple picture, not measured times.
- **The skeleton in the hall** is a general two-legged hunter.

### animal profile and sensory worlds (T67)
- **Not in the data, so not shown:** top speed, body length, social life, assessment year for every animal, and life in the wild as against zoos. The comparison therefore uses weight, wingspan, age, time in the womb or egg, young and birth weight.
- **Measurements** exist for a small part of the animals only. They come from Wikidata, where single values can be wrong; ten impossible ones were dropped.
- **Animals on the stage** are all about the same size, from about two dozen building plans, mostly with a likely colour. Only the cubes of water are to scale.
- **Calls** are made by the computer. Those of dinosaurs are guesses.
- **Colours for bee, viper and bat** are translations. The hare's fur is taken at 33 °C everywhere, an eagle's eye at four times ours.
- **Read only in a page summary, not word for word:** parts of the bee, spider, tick and bird vision pages.

### A–Z gallery and camouflage (T66)
- **Homes in the finder** are the usual ones of an animal's group, not of each species. So a red wolf also turns up under ice and tundra.
- **Letter animals** come from common building plans: the markhor has no twisted horns, the okapi no striped legs.
- **Read only in a page summary, not word for word:** how fast a cuttlefish changes, its skin and eyes; hares that stay brown; masses of platypus and snow leopard.
- **How easily an animal is seen** on the bench is our own simple score. The curve for borrowed warnings is a toy.
- **Not included from the brief:** the rhyme about coral snakes (not on the page that was read); body length and social life for each of the 2,720 animals (not in the data).

### conservation and movement (T65)
- **Where the numbers come from:** Wikipedia pages and their wikitext; wings from C. J. Pennycuick's measurements in the R package "flying". The Red List site and Catalogue of Life could not be reached.
- **The Red List test is shortened.** The real rules ask for more conditions.
- **Leg length** is taken as shoulder height; for the giraffe 1.8 m is our own assumption. Gaits change at Froude numbers 0.5 and 2.5, a middle value; real animals differ.
- **Not included from the brief:** wing numbers for falcon, swift and bat (no measured wing area at hand); population trends for each species beyond the ten herds; no mouse on the belt, because no speed could be found.
- **The zoo itself was not changed.** It already has the timber gate, ditches, mixed paddocks, passes and calls the brief asks for.

### crust and ores (T64)
- **Where the numbers come from:** averages by Rudnick and Gao (2014), Gale and others (2013) and McDonough and Sun (1995) from the Python package "pyrolite"; radii of ions from "mendeleev". USGS could not be reached.
- **Slips in that package, worked around:** nitrogen stands in the row for sodium in two tables; phosphorus and nitrogen in the meteorite table are a thousand times too small. Both were left out or put right.
- **Room taken by each element** is a simple sum with ions as balls. The step from upper to lower crust at 12 km is a round figure.
- **Not included from the brief:** rhodium has no crust value in the lists; the page "Late veneer" does not exist, so later arrival of gold with meteorites is not claimed; no temperature is given for porphyry ores.
- **Read only in a page summary, not word for word:** radius of the inner core.

### conduction and cold (T63)
- **Where the numbers come from:** conductivities of metals and crystals from Wikipedia's list, building materials from the ASHRAE tables in the Python package "ht", density and heat capacity from the CRC Handbook, gases and liquids from "CoolProp". NIST could not be reached.
- **Simple sums:** touch assumes perfect contact and skin as one thick layer at 33 °C; the rods lose heat evenly to the air; the wall uses the usual values for still air. In the hall slow rods are shown warming faster than they would.
- **Not included from the brief:** engine oil and liquid mercury have no card of their own (no dependable value at hand); wood along the grain and graphite in two directions are not shown for the same reason.
- **Helium below 2.18 K:** the reference table ends there, so the pumping tool shows only that it is superfluid.
- **Read only in a page summary, not word for word:** natural and enriched diamond (2,200 and 3,320), titanium, graphene on a support, aerogel on Mars rovers, negative temperatures.

### heat and phase transitions (T62)
- **Where the numbers come from:** the NIST websites could not be reached. The values are from the CRC Handbook and the NIST-JANAF tables of 1998 as contained in the public Python package "chemicals", and from the reference equations in "CoolProp". The texts rest on Wikipedia, read on 28 December, and one date on Wikidata.
- **One Debye temperature does not fit everywhere:** for diamond at room temperature the curve gives 4.1 and the measurement 6.1. The room shows both and says so. The Debye temperatures were read only in a page summary.
- **Two years for one law:** Wikipedia's page on Dulong and Petit says 1839 at the top and 1819 below. The room uses 1819, like the brief and the page on Dulong.
- **Simple sums:** the heating bench uses the values at 25 °C throughout and stops at the first melting or boiling point; mixing leaves out steam and the vessel; supercooled water is taken with 4.2 kJ per degree all the way down.
- **Not included:** steam, granite, concrete and fused silica from the brief have no card. Steam is among the gases, granite, concrete and glass are in the lists.
- **Heating curves:** carbon dioxide starts at the moment of melting or vanishing, because no heat capacity of dry ice was at hand. Only ordinary ice is on the map of water.
- **Read only in a page summary, not word for word:** the paragraph on slippery ice.

### refraction and metamaterials (T61)
- **Indices are measured values,** worked out from published formulas in the refractiveindex.info database. The NIST site was not read. Everything else comes from Wikipedia, read on 28 December.
- **Not every material was measured over all colours:** glycerol, carbon disulfide and the infrared glass have no Abbe number, and only the measured part is used. Ice is measured at −7 °C, some crystals at "room temperature".
- **Wikipedia is wrong or unclear in places:** it gives moissanite a second index of 2.967; the measurement says 2.689, and the room uses that. 
- **Diamond's fire:** the brief explains it by a low Abbe number. Measured, it is 55, not much below crown glass (64). The strong bend does most of the work, and the room says so.
- **Olive oil** has only a rounded value (1.47); it is a card, but not on the bench.
- **Read only in a page summary, not word for word:** size of the first cloak, date and place of the carpet cloak, the 40-nanometre details of the silver film, Kepler's 1611, the double refraction table (the room uses measurements instead).
- **Simple models:** the answer of the copper rings is a textbook curve with the ring's tone set to 1, not a real sample; the paths round the cloak are those of a perfect cloak.
- **Drawn larger:** the prism in the hall spreads colours four times too wide. The chart on the page is true.
- **David R. Smith's year of birth** is not given on his page, so none is shown.

### Units and dimensional analysis (T60)
- **All facts come from Wikipedia,** read on 28 December. The brief asks for BIPM and NIST; their own sites were not read, because this session's network does not allow them.
- **Read only in a page summary, not word for word:** the four rulers of the Vasa and the heavier left side, the values of hour, litre, tonne and the others beside the SI, the 2021 talks on the radian.
- **The Vasa is not a unit disaster.** The brief lists it among the mix-ups; the article names too much weight high up as the cause. The room says so.
- **Newer than the brief:** the leap second is not only under debate. On 15 October 2026 its end was settled for 20 May 2027. The room shows this.
- **Added to the brief's cases:** Korean Air Cargo Flight 6316 (metres and feet), told briefly because eight people died.
- **Sources disagree:** 17 or 20 countries at the Metre Convention (the room says 17, the number that signed), the number of member states today (not shown), the month of Osborne Reynolds's birth (only the year is shown), the energy of the first atomic bomb test (Taylor's own page says about 20, the test's page 25 thousand tonnes; the room shows the latter).
- **Rounded by us:** the viscosity of water and air in the flow tool, gravity in the Kibble balance (9.80665 m/s²).
- **Made up for the model:** all sizes and distances; the two paths past Mars are drawn far too wide apart.
- **Firecrawl's daily credits ran out** during this batch, and Wikipedia's text interface limits this address after a few requests. The page readers worked.

### Particle Zoo and detectors (T59)
- **All facts come from Wikipedia,** read on 28 December (quark masses on 22 December). The Particle Data Group's own site could not be reached, so its yearly tables were not compared directly, and the pages quote different editions.
- **Read only in a page summary, not word for word:** the differences of the neutrino masses, how often Higgs, W and Z decay in each way, some sizes and dates of detectors.
- **Sources disagree:** the uncertainty of the muon's magnetism (two pages, two values), the lifetime of the Lambda, and the day of birth or death of Charpak, Wu and Chowdhuri; for these three only years are shown.
- **The quiz uses older values** for W and Higgs (`phys-particles-data.js`) than the room. Not changed.
- **Made up for the model:** all sizes, colours and distances. In the hall the detector's layers are thicker and closer than in reality, and the way a muon bends back outside the coil is only hinted at. The energy an electron loses in the bubble spiral is our own round number; the curve of the band between quarks has no scale.
- **Not modelled:** the real detectors ATLAS and CMS are cards and table rows, not separate 3D models.
- **A later brief overlaps:** "Nuclear, Particle Physics & The Standard Model" with cloud chambers (still open in the list) covers much of the same ground.

### CAF Champions League and European Championship (T58)
- **All facts come from Wikipedia,** read on 27 and 28 December. The regulations of CAF and UEFA were not read. Some parts were seen in a page summary and not word for word: 17 of the 25 shoot-outs, most scores of the two example groups, the minute of Trezeguet's goal (103), the 2020 final's scorers (not shown). Cross-checks fit: the 25 shoot-outs add up to the 197 of 256 kicks the page states, both groups give the page's own table, all 15 pairings are allowed ones, and 58 finals over two matches give the ledger's totals.
- **Away goals by era in Africa:** no page gives the year the rule came in. The room shows only what the finals prove: not used in 1967, decisive in 2009 and 2014, in force in 2026. The rule "count the wins" is worked out from 1967 and 1971.
- **Clubs in the season 2026–27:** the page gives 64, 61 and 68 (possible) in different places; the room uses 61, the number confirmed.
- **Four pages disagree with themselves** about a stadium's places or opening year; the cards say so (Casablanca, Radès, Accra).
- **The CAF practice groups are invented,** and each pair meets once instead of twice.
- **The final of 2019** is told by its dates and rulings only.
- **Maps:** the outlines come from Natural Earth. It draws Crimea as part of Russia; in the two football rooms it belongs to Ukraine. **The site's older world maps (`world-data.js`) were not changed.** Europe is shown with today's borders for all years.
- **Host cities of 2020** come from Wikidata as countries, not as a list of eleven cities.
- **Cups, shirts and stadiums** are toy designs. Shirt colours are simple and were not checked against a source.

### Hazards, simulators, airports, audit, Michelin to Time Machine (T57)
- **Hazards:** the official pages the brief names (USGS, NOAA, Smithsonian, NEA, SCDF) cannot be opened from this machine. The room links to them, but the facts come from Wikipedia. "Drop, cover and hold on", the family plan and some advice lines carry no source number: they are the brief's own wording. The mangrove and slope tools use toy values. The rooms show no live alerts.
- **Simulators:** speeds, reaction times and opponents are invented so that every drill can be won. Some measures come from the brief alone, because the page read did not give them: the FIBA backboard, the tennis tramlines, the swimming flags, the hockey circle of 14.63 m. The judo rule on yuko rests on one page. The simulators belong to the arena; the sport rooms link to it.
- **Airports:** facts come from Wikipedia. Where a page disagrees with itself, the card says so (Incheon's opening, Schiphol's height, Frankfurt's Terminal 3, Sydney's long runway). **The brief says The Orchard opened in 2022; the page says 10 November 2023, and the card follows the page.** San Francisco's double-cantilever roof is modelled from the brief; no page read describes it. The brief asked for Zurich and San Francisco, which the site did not have; New York and Istanbul, which no brief named, got halls as well so that none is left on the general hall. Boards and gates are examples, never live.
- **B-52:** the exact day of the B-52A's first flight (the brief's 5 August 1954) could not be confirmed, because the Air Force and Boeing pages cannot be opened here. The card gives 15 April 1952 for the prototype and 1954 for the B-52A.
- **Profile audit, before and after:** 299,968 names in 69 files. Rule 1 (headline) 1, 0: the entry called only "m" is Mathilda Bargel (Q105716687, by its Dutch, Slovenian and Asturian labels). Rule 2 (only middle names added) 18, 0. Rule 3 (repeats the headline) 1, 0. Rule 4 (transgender and non-binary people) 0 confirmed, 0; seven entries share a name with someone else and were compared by hand by birth year where there was one; three (two called Fred, one Onyx) have too little to compare. Rule 5: 40 cards got their original script, 84 of the 409 people on room cards still have no second spelling. Rule 6 (empty words) 180, 2; the two left stand for "no such salt" in the chemistry table. Rule 7 (no source) 0, 0. Rule 8 0, 0 on the rooms looked at. People without a shared label in Wikidata: 0 of 308.
- **The four legal names (T74):** M. C. Escher, Lord Byron, Neto and Danhausen show and find their legal names, as decided. The second Neto (born 1966) got his, José Ferreira Neto.
- **Michelin:** the first year is given only for guides whose year was read; Brazil and Mexico are missing for that reason. The brief lists value for money among the five questions. The guide's newer pages name harmony of flavours in its place; the room says so. Pages of the guide itself were read as search excerpts, not in full.
- **Makers:** the 173 texts are short and use only what Wikidata and the archive line state. Eleven dates of passing were corrected by Wikidata. Eichmann stays on 1 June 1962 although Wikidata says 31 May: he died around midnight.
- **Moments:** Trevithick has no original document, because no page read names one. Röntgen's has no link. Several links to libraries were taken from Wikipedia and could not be opened from here.
- **The Same Year:** ten tracks, 773 entries. Before 1500 there is little. Dates such as "2nd century" sit in the middle of the period for sorting only. The fourteen World Wonders and the hall's older timeline are left out, because their rows carry no source link.

### Lasers, Officials, Medicines (T56)
- **Sources the briefs name that were not read:** NIST and RP Photonics (lasers); World Aquatics, ITF, ICC playing conditions, FIA and the MMA rules (officials); the WHO list itself, the ATC index, PubChem, DrugBank and HSA Singapore (medicines). Those facts come from Wikipedia. Firecrawl's daily credits ran out during the work; they return on 28 December at about 17:00 UTC.
- **Rule books read directly:** IFAB Law 5, MCC Law 2, FIVB hand signals (**2017 edition**), FIH 2026, IJF January 2026 and three World Rugby signals. **Only read as search excerpts:** FIBA 2024, FIVB rules 2025–2028, World Rugby's other signals, World Boxing (February 2024) and World Athletics (December 2021 edition).
- **Signals left out because no text was found:** football's advantage, free kick and penalty signals (IFAB shows them only as pictures), the badminton service judge, Olympic wrestling, MMA hand signals, some FIBA signals.
- **Read only in a page summary, not word for word:** some dates in Medicines (Löfgren 1943, Mahalanabis 1971, Mathé 1958, the surgery and radiation dates, the 208 and 523 names of the WHO list) and in the racing flags (red, white, black, chequered).
- **Therapeutic index figures** are left out, because the page carries an accuracy tag. Ether has no entry, because its history page was not found.
- **The ammonia maser** is dated 1953, as its page says; the brief says 1954. The card names both.
- **The quantum cascade laser** stands at 5 µm as an example. The section with its exact range carries an accuracy tag.
- **The toy official** has short arms and simple hands. The words under each picture are the authority.
- **Medicines:** no doses, no way of making or getting anything. The notice stands at the top of both pages, on every plaque and card, and at the end.

### Mathematics rooms (T54)
- **The Riemann hypothesis: wording checked again on 27 December 2026 and left as it is.** The user asked for softer words unless a primary formal-proof archive confirms the proof. It does: the Lean FRO and the Mathlib Initiative wrote on 21 November 2026, "We hereby certify that both the statement and the proof of the Riemann Hypothesis are correct" (leanprover-community.github.io/blog/posts/riemann-hypothesis/). The Clay Mathematics Institute's notice of 23 December calls it "formally verified". There is no journal review yet, and mathematicians are still working to understand the proof; the room says so. Wikipedia still has a sentence that no proof has been accepted. **Look again before launch.**
- **Most facts rest on Wikipedia.** MacTutor, which the briefs name first, is not on this environment's list of allowed websites, so it could not be read. The user can add `mathshistory.st-andrews.ac.uk` in the environment settings.
- **Twin primes:** the gap of 246 is the figure for 2014. A post on social media speaks of 240 today; no solid source was found.
- **Tartaglia:** "Fontana" is often given as his family name, but his Wikipedia page calls it disputed. It is searchable and not shown as a legal name.
- **Triangles on the saddle** in the 3D room are drawn by eye. The numbers on the slate wall and in the tools are exact.
- **The two-posts picture** in Geometry exaggerates the bend. The angles written on it are right for a ground of length 1.
- **Peeling a ball:** 36 per cent is exact for strips of this shape and for nothing else.
- **Did Kerala discover calculus?** The room gives both views and does not decide.
- **The correction term** in the π tool, N/(4N² + 1), is from general knowledge of the Kerala school; the source only says that Madhava added a correction.
- **Planimeter:** the wheel turns are not simulated; the arms and the traced edge are.
- **Counting-rod task:** the three equations are our own; no worked example from the Nine Chapters could be read.
- **Years that sources give differently:** the word “matrix” (1848 or 1850), Cayley’s work on matrices (1856 or 1858), and least squares by Legendre (1805 or 1806). The room leaves out the first two and uses 1805.
- **Intervals** use a known spread, so the 95 per cent is exact; the t-curve is shown in the Probability room, not used here.
- **3D Galton board** shows 100 balls; with more balls each one stands for one per cent.
- **The weather, illness, test, coin and sweets are made up**, and the pages say so.
- **Königsberg** is simplified: four lands, seven bridges, invented houses.
- **Inclusion and exclusion** has no source link; it is shown as plain arithmetic.
- **Number of knots** by crossings comes from a summary of the Wikipedia table, not from the table itself.
- **The double doughnut** in the hall is made of two rings pushed together, so a seam can be seen.
- **Axioms** are given in plain words. What is lost without each one is general knowledge of set theory, not taken from the source page.
- **Sign numbers** in the formula tool follow Nagel and Newman; only the example 0 = 0 was read on the source page.
- **Reports of 2026 about P and NP:** a page summary mentions new claims about related questions. They could not be read in the text itself, so the room leaves them out.
- **Primes, sudoku, the 3n + 1 question and the towers of Hanoi** are described from general knowledge, without a source link.
- **Section names** in `scripts/t54/pages/*.json` must not be `build`, `find`, `list`, `count`, `kinds`, `stage`, `panel`, `history`, `debates`, `made` or `one`: the kit uses these ids.
- **Map of protein bends** is computed from bond lengths and atom sizes, so it is a little coarser than published maps.
- **Biochemistry numbers without a source link:** masses of the twenty side chains, ring sizes of the motor, half-full point of myoglobin, example EC numbers. They are textbook values.
- **David Baker:** his page reports an apology in December 2026 over data in a 2026 paper. The room names only his Nobel Prize of 2024.
- **Street Food:** cooking times at the desk are rules of thumb for the game. Pan or pot and kind of heat on the cards are our own sorting. The drinks are the brief’s suggestions, with a drink without alcohol first. The first hawker centre of Singapore, its licences and its year could not be read, so they are left out.
- **Wok room:** the wok is a simple heat sum (1.5 kg of steel, 40 per cent of the flame). In the drop curve only the points at 168 and 202 °C are measured. Sources give the start of floating as 193 °C, and 257 °C on copper.
- **Ring hall:** both rooms of the brief share one 3D hall inside the existing page, numbered 1 and 2 in the list at the top, with the roster and titles after them. The marks from 1 to 5, the cheer bars and the crowd curve are our own. The fall is a simple sum with an even stopping distance (6 cm in a ring, 6 mm on concrete). Powerhouse, brawler and striker have no page of their own, so their cards rest on general pages.
- **Wrestlers’ names:** birth or legal names come from Wikipedia. Several facts were read in a page summary, not in the full text (El Santo’s years as rudo, Mildred Burke’s title of 1937, Lou Thesz’s 3,749 days, the masks of 1952).
- **Kilowatts of a wok burner:** the source gives figures in BTU and kW that do not fit together, so the room shows only its own conversion.
- **Number tools have ends:** factors up to 1,000,000,000,000; Euclid up to 999,999; the sieve up to 400; partitions up to 59.
- **Exhibits, colours and card pictures** are our own drawings, not copies of historic objects.
- **Firecrawl's credits ran out on 27 December** and come back daily. Wikipedia itself allows this shared connection only about one article in several minutes. The page-reading helper works.

### The Hardness Scale and Fracture, Cleavage and Tenacity (T55)
- **Everyday picks** (fingernail 2.5, copper coin 3.5, knife or glass 5.5, file 6.5) follow the brief. Wikipedia gives copper 2.5 to 3 and ordinary steel 4 to 4.5; the page says so.
- **Kyanite:** the source gives two sets of numbers for the hardness along the blade; both are shown.
- **Diamond’s toughness** is 5.3 on one page and 7 to 10 on another. The room uses 5.3.
- **Cleavage explorer** is a flat cut, so minerals with three or four planes show two. The crack sum leaves out that metals stretch first.
- **Examples for flexible and elastic:** gypsum comes from its own page; elastic mica is general knowledge.

### Nobel Prize Hall, Failed Experiments and Null Results (T53)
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
- **Contact address:** `lazerlearninglab@gmail.com` in `policy.html` (`id="project-contact"`).
- **Sport lists:** about 960 people have no name in any shared Wikidata label, so they are counted but not listed.
- **Unwritten texts:** Musicals: 93 longer dossiers and revision notes are not written; 54 of 93 articles are fetched. Makers: 363 people, 358 with a text; the five without one are perpetrators and stand only in the list.
- **Terms questions** ("Which term does this describe?") exist for nine wings only.
- **Some wings lean on few sets of data** (Wing 16 has two), so their papers are less varied. All 21 wings still filled a 40-question paper with no repeats when tested.
- **Haneda's hall** follows its architects (white hanging roof), not the brief's timber vault.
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
- **Wildlife rooms:** `wildlife-institute.html`, `wild-room.js`, `wild-room-data.js`; `animal-locomotion.html`, `motion-room.js`, `motion-room-data.js`; both halls `room3d-animals.js` (living animals through `lll-creature3d.js`); sums `wild-sums.js` (`LLL_WILDSUM`). Pictures `assets/wild/`, `assets/motion/`; slots `wild-<id>.jpg`, `motion-<id>.jpg`.
- **A–Z and camouflage rooms:** `animals-az.html`, `az-room.js`, `az-room-data.js`, hall `room3d-azhall.js`, finder `az-pages.js` with `az-find-data.js` (generated by `scripts/t54/build_azfind.cjs`); `animal-camouflage.html`, `camo-room.js`, `camo-room-data.js`, hall `room3d-camo.js`, sums `camo-sums.js`. Pictures `assets/azroom/` (taken from the hall itself), `assets/camo/`; slots `azroom-<id>.jpg`, `camo-<id>.jpg`. Do not run `qa/build-az-pages.py` again: it would overwrite the new page.
- **Animal profile and senses:** `animal.html`, `specimen-room.js`, `specimen-room-data.js`, profile text `az-profile-t9b.js`, `az-life-data.js` (generated by `scripts/t54/build_azlife.py` from `qa/az/wikidata-life.json`, fetched by `scripts/t54/fetch_azlife.py`); `animal-senses.html`, `senses-room.js`, `senses-room-data.js`; both halls in `room3d-specimen.js`; calls in `zoo-sound.js`. Pictures `assets/specimen/`, `assets/senses/`; slots `specimen-<id>.jpg`, `senses-<id>.jpg`.
- **Fossil rooms:** `fossils.html`, `fossil-room.js`, `fossil-room-data.js`, `fossil-life-data.js` (generated by `scripts/t54/build_fossils.py` from `qa/fossils/wikidata.json`, fetched by `scripts/t54/fetch_fossils.py`), digging game `fossil-dig.js`; `how-fossils-form.html`, `tapho-room.js`, `tapho-room-data.js`; both halls in `room3d-fossils.js`. Pictures `assets/fossilroom/`, `assets/tapho/`; slots `fossil-<id>.jpg` (as before), `fossilroom-<id>.jpg`, `tapho-<id>.jpg`. `fossil-eras.js` is no longer loaded by any page.
- **Deep time:** `lost-worlds.html`, `lost-room.js`, `lost-room-data.js`; `drift.js`, `drift-data.js` (generated by `scripts/t54/build_drift.py` from `qa/drift/`); `mass-extinctions.html`, `extinct-room.js`, `extinct-room-data.js`; both halls in `room3d-lostworlds.js`. Pictures `assets/lostroom/`, `assets/extinct/`; slots `lostroom-<id>.jpg`, `extinct-<id>.jpg`. No longer used by any page: the five `lostworlds-*.svg`, `lost-worlds-explorer.js`, `lost-worlds-t25.js`, `lost-worlds-t25.css`. They were left in place.
- **Speed and weight:** `wild-fastest-animals.html`, `fast-room.js`, `fast-room-data.js`, table data `wild-fastest-animals-data.js`; `drag-streamlines.html`, `drag-room.js`, `drag-room-data.js`; halls `room3d-speed.js`. `wild-heaviest-land-mammals.html`, `heavy-room.js`, `heavy-room-data.js`, table data `wild-heaviest-land-mammals-data.js`; `square-cube-law.html`, `scaling-room.js`, `scaling-room-data.js`; halls `room3d-heavy.js`. Pictures `assets/fastroom/`, `assets/dragroom/`, `assets/heavyroom/`, `assets/scaleroom/`; slots `<name>-<id>.jpg`.
- **Birds:** `wild-largest-birds.html`, `bigbird-room.js`, `bigbird-room-data.js`, table data `wild-largest-birds-data.js`; `bird-flight-bones.html`, `flight-room.js`, `flight-room-data.js`; halls `room3d-birds.js`. Pictures `assets/bigbird/`, `assets/flightroom/`; slots `<name>-<id>.jpg`.
- **Fish:** `wild-largest-fish.html`, `bigfish-room.js`, `bigfish-room-data.js`, table data `wild-largest-fish-data.js`; `fish-buoyancy.html`, `float-room.js`, `float-room-data.js`; halls and fish models `room3d-fish.js` (`R3.fishModel`, twelve plans). Pictures `assets/bigfish/`, `assets/floatroom/`; slots `<name>-<id>.jpg`.
- **Photo tools:** `photo-folder-scan.js`, `photo-folder-scan.css`, `scripts/t54/stage_open_photos.py`, `scripts/t54/slot_qids.cjs`, `qa/slot-qids.json`, `photo-credits.js`, `photo-credits-data.js`. **Security:** `_headers`, `netlify.toml`, `lll-security.js`, `page-*.js`, `netlify/functions/beam.mjs`, `qa/check-inline-scripts.py`.
- **Bathhouse:** `bodywork.html`, `bath-room.js`, `bath-room-data.js`; `heat-cold-float.html`, `thermo-room.js`, `thermo-room-data.js`; halls `room3d-bath.js`; wrapping tables `room-tables.css`. Pictures `assets/bathroom/`, `assets/thermoroom/`; slots `<name>-<id>.jpg`.
- **World Religions:** `world-religions.html`, `faith-room.js`, `faith-data.js` (profiles, food rules, words), `faith-room-data.js` (buildings, people); on demand `faith-tree-1..6.js`, `faith-texts-1..6.js`, `faith-stories.js`, built by `scripts/t54/build_faith.py` from `scripts/t54/religions/`. **Sacred Space:** `sacred-space.html`, `sacred-room.js`, `sacred-room-data.js`. Halls `room3d-faith.js`; pictures `assets/faithroom/`, `assets/sacredroom/`.
- **Innovation:** `innovation.html`, `invent-room.js`, `invent-room-data.js`, `invent-room.css`, older `innovation-workshop.js` and `archives.js`; `patents-priority.html`, `priority-room.js`, `priority-room-data.js`; halls `room3d-invent.js`; pictures `assets/inventroom/`, `assets/priorityroom/`. `make_pages.py` knows `raw` now: markup that an older script fills.
- **Fact or Fiction:** `fact-or-fiction.html`, `verdict-room.js`, `verdict-room-data.js`, `verdict-room.css`; `sources-hoaxes.html`, `hoax-room.js`, `hoax-room-data.js`; halls `room3d-verdict.js`; pictures `assets/verdictroom/`, `assets/hoaxroom/`.
- **Comics and books:** `comics.html`, `comic-room.js`, `comic-room-data.js`; `comic-panels.html`, `gutter-room.js`, `gutter-room-data.js`; `childrens-books.html`, `book-room.js`, `book-room-data.js`; `picture-book-press.html`, `press-room.js`, `press-room-data.js`; halls `room3d-comics.js`, `room3d-books.js`; catalogue `cast-catalog.js`, `cast-catalog.css`, `comic-cast-*.js`, `book-cast-*.js`, made by `scripts/t54/build_cast.py` from `scripts/t54/comics/*.txt`, `overrides.json` and `qa/comics/facts.json`. To add a figure: one line in the text file, then `fetch_comics.py`, then `build_cast.py`.
- **First Aid:** `first-aid.html`, `first-aid.js`, `aid-room-data.js`, `aid-pics.js` (drawings), `aid-room.css`; `cpr-physics.html`, `cpr-physics.js`, `pulse-room-data.js`; hall `room3d-aid.js`; pictures `assets/aidroom/`, `assets/pulseroom/`.
- **Interdisciplinary Lab:** `interdisciplinary-lab.html`, `bridge-room.js`, `bridge-room-data.js`, `interdisciplinary-lab.js` (missions); `feedback-emergence.html`, `loop-room.js`, `loop-room-data.js`; hall `room3d-bridge.js`; pictures `assets/bridgeroom/`, `assets/looproom/`.
- **Country numbers:** `aid-country.js`, `emergency-numbers-data.js` (generated), `scripts/t54/build_emergency.py`, `qa/aid/official-numbers.txt`, `qa/aid/second-witness.txt`, `qa/aid/wikidata-emergency.json`. `make_pages.py` knows `top` now: markup above the notice.
- **Arcade:** `arcade-classics.html`, `arcade-room.js`, `arcade-room-data.js`, `arcade-play.js` (the games), `arcade-room.css`; `crt-sprites.html`, `tube-room.js`, `tube-room-data.js`; hall `room3d-arcade.js`; pictures `assets/arcaderoom/`, `assets/tuberoom/`. **Chips:** `tech-transistors.html`, `chip-room.js`, `chip-room-data.js`, `tech-transistors-data.js` (long lists); `chip-lithography.html`, `litho-room.js`, `litho-room-data.js`; hall `room3d-chip.js`; pictures `assets/chiproom/`, `assets/lithoroom/`.
- **Halls:** `room3d-console.js`, `room3d-game.js`, `room3d-phone.js`, `room3d-firm.js`, `room3d-lang.js` (two halls each). **Pages and texts:** `tech-game-consoles.html` + `console-room*.js`, `console-media.html` + `media-room*.js`, `tech-video-games.html` + `game-room*.js`, `game-engines.html` + `engine-room*.js`, `tech-best-selling-phones.html` + `phone-room*.js`, `phone-networks.html` + `cell-room*.js`, `tech-largest-companies.html` + `firm-room*.js`, `undersea-cables.html` + `cable-room*.js`, `tech-programming-languages.html` + `lang-room*.js`, `compilers.html` + `compiler-room*.js`. The long lists stay in the `tech-…-data.js` files. Shared style: `arcade-room.css`.
- **Halls:** `room3d-atlas.js`, `room3d-atlas2.js`, `room3d-atlas3.js`. **Pages:** `countries.html` + `country-room*.js`, `sovereignty.html` + `state-room*.js`, `atlas-comparison-lab.html` + `compare-room*.js`, `map-projections.html` + `projection-room*.js`, `map.html` + `map-room*.js`, `prime-meridians.html` + `meridian-room*.js`. **Shared:** `atlas-data.js`, `atlas-room.css`, `scripts/t54/build_atlas.cjs`.
- **Halls:** `room3d-balance.js`, `room3d-desk.js`, `room3d-quiz.js`, `room3d-border.js`. **Pages:** `global-breadth.html`, `sampling-bias.html`, `research-desk.html`, `citation-trails.html`, `field-notes-challenge.html`, `testing-effect.html`, `world-land-borders.html`, `enclaves.html`. **Made by scripts:** `balance-data.js`, `log-index-data.js`, `quiz-dates-data.js` from `scripts/t54/build_balance.cjs`, `build_logindex.cjs`, `build_quizdates.cjs`.
- **Halls:** `room3d-civic.js`, `room3d-height.js`, `room3d-clock.js`. **Pages:** `world-capitals.html`, `planned-capitals.html`, `world-elevation-extremes.html`, `measuring-heights.html`, `world-time-zones.html`, `solar-time.html`. **Made by scripts:** `zone-data.js`, `capital-data.js` from `scripts/t54/build_zones.py`. **For the festivals:** `sky-dates.js`.
- **Halls:** `room3d-feast.js`, `room3d-hallow.js`, `room3d-zodiac.js`, `room3d-moonfeast.js`. **Pages:** `world-festivals.html`, `calendars.html`, `halloween.html`, `turning-points.html`, `lunar-new-year.html`, `cycle-of-sixty.html`, `mid-autumn-festival.html`, `harvest-moon.html`. **Dates:** `sky-dates.js`.
- **Halls:** `room3d-holi.js` (Holi, Plant Colours), `room3d-obon.js` (Obon, Lanterns and Water). **Pages:** `holi.html`, `plant-colours.html`, `obon.html`, `lanterns-and-water.html`. A part that is added to a hall by hand and is to move needs `c.R.live(mesh)`.
- **Halls:** `room3d-muertos.js` (Día de los Muertos, Cut Paper), `room3d-hanukkah.js` (Hanukkah, Oil Lamps). **Pages:** `dia-de-los-muertos.html`, `cut-paper.html`, `hanukkah.html`, `oil-lamps.html`.
- **Halls:** `room3d-smith.js` (Smithsonian, Digitization), `room3d-tables.js` (Expected Goals, Tables and Brackets). **Pages:** `smithsonian.html`, `digitization.html`, `expected-goals.html`, `tables-and-brackets.html`.
- **Halls:** `room3d-stadia.js` (three halls). **Pages:** `glossary.html`, `venues-atlas.html`, `stadium-sightlines.html`. **Rooms:** `words-room.js`, `venue-room.js`, `bowl-room.js` with their `-data.js`.
- **Halls:** `room3d-olympia.js`, `room3d-football.js`, `room3d-league.js`. **Engine of the leagues:** `league-room.js` with `league-room-pl.js`, `-ll`, `-sa`, `-bl`, `-l1`, `-el`. **Tool:** `scripts/t54/graft.py`.
- **Halls:** `room3d-tactic.js`, `room3d-hoops.js`, `room3d-league.js` (styles 6 to 9). **Engines:** `board-room.js`, `hoops-room.js`, `league-room.js`. **Data:** `board-room-*.js`, `hoops-room-data.js`, `league-room-nb.js`, `-mb`, `-nf`, `-nh`.
- **Halls:** `room3d-league.js` (grounds 10 to 14, cups 10 to 19), `room3d-lab.js`. **Engines:** `league-room.js` (several lists), `lab-room.js`. **Data:** `league-room-tn.js`, `-ck`, `-bx`, `-uf`, `-fh`, `-cl`, `-eo`, `-co`, `-ta`, `-ac`, `lab-room-pi.js`, `-ic`, `-ct`, `board-room-rt.js`.
- **Scenes:** `room3d-lab2.js`, `room3d-lab3.js`, `room3d-lab4.js` (not used yet). **Engines:** `lab-room2.js`, `lab-room3.js`. **Counted data:** `registry-facts.js`. **Data:** `lab-room-sw.js`, `-pu`, `-rg`, `-lv`, `-tf`, `-al`, `-re`, `-nm`, `-ss`, `-tl`, `-lt`, `-ew`.
- **Data:** `league-room-cm.js`, `-an`, `-as`, `-wn`, `-eu`, `-ch`, `-cc`; `lab-room-kn.js`, `-ha`, `-tb`, `-sb`, `-fn`, `-eo`, `-ca`. **Engines:** `league-room.js`, `lab-room4.js`. **Scenes:** `room3d-league.js`, `room3d-lab4.js`. **Not linked yet:** `sport-lab-d.js`.
- **Sports:** `sport-lab-d.js`. **Changed:** `sport-lab-core.js`, `sport-lab.js`, `room3d-sportlab.js`, `sports-sim.js`, `sports-sim.html`.
- **Data:** `lab-room-pr.js`, `lab-room-os.js`, `people-facts.js` (counted). **Engine:** `lab-room5.js`. **Scene:** `room3d-lab5.js`.
- **Crust and ore rooms:** `phys-crust-elements.html`, `crust-room.js`, `crust-room-data.js`; `ore-deposits.html`, `ores-room.js`, `ores-room-data.js`; both halls `room3d-crust.js`; sums `crust-sums.js` (`LLL_CRUSTSUM`); table `crust-tables-data.js` (`LLL_CRUSTTAB`, generated). Pictures `assets/crust/`, `assets/ores/`; slots `crust-<id>.jpg`, `ores-<id>.jpg`. `phys-crust-elements-data.js` holds the older list; page and quiz use it: keep it.
- **Conduction and cold rooms:** `phys-thermal-conductivity.html`, `conduct-room.js`, `conduct-room-data.js`; `superfluidity.html`, `cold-room.js`, `cold-room-data.js`; both halls `room3d-conduct.js`; sums for both `cold-sums.js` (`LLL_COLDSUM`). Pictures `assets/conduct/`, `assets/cold/`; slots `conduct-<id>.jpg`, `cold-<id>.jpg`. `phys-thermal-conductivity-data.js` holds the older list; page and quiz use it: keep it.
- **Heat rooms:** `phys-heat-capacities.html`, `heat-room.js`, `heat-room-data.js`; `phase-transitions.html`, `phase-room.js`, `phase-room-data.js`; both halls `room3d-heat.js`; sums for both `heat-sums.js` (`LLL_HEATSUM`); tables `heat-tables-data.js` (generated: `scripts/t54/build_heat.py`, needs the Python packages CoolProp and chemicals). Pictures `assets/heatroom/`, `assets/phases/`; slots `heatroom-<id>.jpg`, `phases-<id>.jpg`. `phys-heat-capacities-data.js` holds the older lists shown on the page: keep it.
- **Refraction rooms:** `phys-refractive-indices.html`, `refraction-room.js`, `refraction-room-data.js`; `metamaterials.html`, `metamaterials-room.js`, `metamaterials-room-data.js`; both halls `room3d-refraction.js`; sums for both `optics-sums.js` (`LLL_OPTSUM`); measured indices `optics-media-data.js` (generated: `python3 -I scripts/t54/build_optics.py <download folder>`). Pictures `assets/refraction/`, `assets/metamaterials/`; slots `refraction-<id>.jpg`, `metamaterials-<id>.jpg`. `phys-refractive-indices-data.js` holds the older list of 67 materials; the page and the quiz use it: keep it.
- **Units rooms:** `phys-si-units.html`, `units-room.js`, `si-room-data.js`; `dimensional-analysis.html`, `dimensions-room.js`, `dimensions-room-data.js`; both halls `room3d-units.js`; sums for both `si-sums.js` (`LLL_SISUM`: exponents, chains, prefixes, dimensionless groups). Pictures `assets/si/`, `assets/dimensions/`; slots `si-<id>.jpg`, `dimensions-<id>.jpg`. `phys-si-units-data.js` is no longer used by the page but still feeds the quiz: keep it.
- **Particle rooms:** `phys-particles.html`, `particle-room.js`, `particle-room-data.js`; `particle-detectors.html`, `detector-room.js`, `detector-room-data.js`; both halls `room3d-particles.js`; sums for both `particle-sums.js` (`LLL_PARTSUM`). Pictures `assets/particles/`, `assets/detectors/`; slots `particles-<id>.jpg`, `detectors-<id>.jpg`. `phys-particles-data.js` is no longer used by the page but still feeds the quiz (`lab-facts.js`): keep it.
- **Football cups:** `caf-champions-league.html`, `caf-room.js`, `caf-room-data.js`; `euro.html`, `euro-room.js`, `euro-room-data.js`; shared `room3d-cups.js` (both halls and the sums, `R3.CUP`), `cups-kit.js` (the group tool), `football-maps-data.js` (made by `scripts/t54/build_fmaps.py`). Finals stay in `comp/*.js`. A page description with `"comp"` keeps the ledger, tables and rulebook. Pictures `assets/cafcup/`, `assets/eurocup/`; slots `cafcup-<id>.jpg`, `eurocup-<id>.jpg`.
- **Hazards:** `natural-hazards.html`, `hazards.js`, `hazards-data.js`; **return periods:** `return-periods.*`, `resilience-data.js`; both halls `room3d-hazards.js`; pictures `assets/hazards/`, `assets/resilience/`.
- **Simulators:** `sport-lab.js` (page part), `sport-lab-core.js` (flight and bodies), `sport-lab-a.js`, `-b.js`, `-c.js` (the sports), `room3d-sportlab.js`, `sports-sim.*`.
- **Airports:** `room3d-airport-halls.js` (three halls), `room3d-airport-halls2.js` (fourteen), `airport-halls-data.js` (facts and sources), `airport-hubs-data.js`, `airport-hub-scenes.js`.
- **Name audit:** `qa/tools/names_audit.js` (reads only, prints counts for each rule; `--list 20` shows cases) and `qa/tools/names_audit_wikidata.py` (makes the two optional lists; keep the `gender` one outside the repository).
- **Michelin:** `station-michelin-guide.js`, desks in `room3d-michelin.js`. **Makers:** texts in `scripts/t54/makers/bios.txt`, shipped in `makers-moments-evergreen-data.js`. **Moments:** `was`, `then`, `orig` in `moments-before-data.js`. **Time Machine:** `station-anchors.js`, `time-anchors-data.js`, clocks in `room3d-time.js`. After a room's history changes, run `node scripts/t54/build_anchors.cjs`.
- **Beam's function:** `netlify/functions/beam.mjs` now uses `beam-rag.js` and the passages in `/beam-rag/`, like the page does.
- **Lasers:** `phys-lasers.html`, `lasers-room.js`, `lasers-data.js` (the table of 66 stays in `phys-lasers-data.js`). **Masers:** `masers-clocks.*`, `masers-data.js`. Both halls: `room3d-lasers.js`. Pictures `assets/lasers/`, `assets/masers/`; slots `lasers-<id>.jpg`, `masers-<id>.jpg`.
- **Officials:** `referee-room.*`, `officials-data.js` (`LLL_SPORTS` holds crews, tools, duties and signals; a pose names two arms from `R3.OFF.A`). **Sightlines:** `sightlines.*`, `sightlines-data.js`. Both halls: `room3d-officials.js`, which uses the jointed figure in `room3d-wrestling.js` (new options `legs` and `sleeve`). Pictures `assets/officials/`, `assets/sight/`.
- **Medicines:** `medicines.*`, `medicines-data.js`. **Pharmacokinetics:** `pharmacokinetics.*`, `pharmaco-data.js`. Both halls: `room3d-medicines.js`. Pictures `assets/medicines/`, `assets/pharmaco/`.
- **Shared parts changed:** `room-dossiers.js` and `room-math-kit.js` take an optional `notice`, `scripts/t54/make_pages.py` too; `room3d-mathhall.js` takes an optional `top` colour for the plinths; new styles at the end of `solar-room.css`.
- **All mathematics rooms** share `room-math-kit.js` (sliders, number fields, slate charts, tables, camera row, cards, the walk) and `room3d-mathhall.js` (hall, plinths, slate wall, desk, cameras). A room needs a page description `scripts/t54/pages/<page>.json`, a data file, a scene `room3d-*.js`, a script, card drawings `scripts/t54/cards/<page>.js` and an entry in `scripts/t54/rooms.json`. Then run `scripts/t54/make_pages.py <page>`, `node scripts/t54/draw_cards.js <page> <folder>`, `scripts/t54/register.py`, render the art, and rebuild.
- **Number Theory:** `number-theory.*`, `numbers-data.js`, `room3d-numbers.js`; pictures `assets/numbers/`, slots `number-<id>.jpg`. **Sieves:** `sieve-remainders.*`, `remainders-data.js`, `room3d-remainders.js`; `assets/remainders/`, `remainder-<id>.jpg`.
- **Algebra:** `algebra.*`, `algebra-data.js`, `room3d-algebra.js`; `assets/algebra/`, `algebra-<id>.jpg`. **Group Tables:** `groups-discriminants.*`, `groups-data.js`, `room3d-groups.js`; `assets/groups/`, `groups-<id>.jpg`.
- **Geometry:** `geometry.*`, `geometry-data.js`, `room3d-geometry.js` (also the hyperbolic drawing tools); `assets/geometry/`, `geometry-<id>.jpg`. **Curvature:** `curvature-symmetry.*`, `curvature-data.js`, `room3d-curvature.js` (all 17 pattern types); `assets/curvature/`, `curvature-<id>.jpg`.
- **Calculus:** `calculus.*`, `calculus-data.js`, `room3d-calculus.js`; `assets/calculus/`, `calculus-<id>.jpg`. **Limits:** `limits-series.*`, `limits-data.js`, `room3d-limits.js`; `assets/limits/`, `limits-<id>.jpg`.
- **Linear Algebra:** `linear-algebra.*`, `linear-data.js`, `room3d-linear.js`; `assets/linear/`, `linear-<id>.jpg`. **Singular values:** `singular-values.*`, `singular-data.js`, `room3d-singular.js`; `assets/singular/`, `singular-<id>.jpg`.
- **Probability:** `probability.*`, `probability-data.js`, `room3d-probability.js`; `assets/probability/`, `probability-<id>.jpg`. **Base rates:** `bayes-intervals.*`, `bayes-data.js`, `room3d-bayes.js`; `assets/bayes/`, `bayes-<id>.jpg`.
- **Combinatorics:** `combinatorics.*`, `combinatorics-data.js`, `room3d-combinatorics.js`; `assets/combinatorics/`, `combinatorics-<id>.jpg`. **Euler’s number:** `euler-flows.*`, `eulerflows-data.js`, `room3d-eulerflows.js`; `assets/eulerflows/`, `eulerflows-<id>.jpg`.
- **Topology:** `topology.*`, `topology-data.js`, `room3d-topology.js` (`R3.TOPO` finds crossings and strands from the curves); `assets/topology/`, `topology-<id>.jpg`. **Three moves:** `knot-moves.*`, `knotmoves-data.js`, `room3d-knotmoves.js`; `assets/knotmoves/`, `knotmoves-<id>.jpg`.
- **Logic:** `logic.*`, `logic-data.js`, `room3d-logic.js`; `assets/logic/`, `logic-<id>.jpg`. **The diagonal:** `diagonal-paradox.*`, `diagonal-data.js`, `room3d-diagonal.js`; `assets/diagonal/`, `diagonal-<id>.jpg`.
- **Algorithms:** `algorithms.*`, `algorithms-data.js`, `room3d-algorithms.js`; `assets/algorithms/`, `algorithms-<id>.jpg`. **Halting:** `halting-growth.*`, `halting-data.js`, `room3d-halting.js`; `assets/halting/`, `halting-<id>.jpg`.
- **Biochemistry:** `biochemistry.*`, `biochem-data.js`, `room3d-biochem.js`; `assets/biochem/`, `biochem-<id>.jpg`. **Enzyme speed:** `enzyme-kinetics.*`, `kinetics-data.js`, `room3d-kinetics.js` (`R3.KIN` builds the chain and finds collisions); `assets/kinetics/`, `kinetics-<id>.jpg`.
- **Street Food:** `street-food.*`, `streetfood-data.js`, `room3d-streetfood.js`; `assets/streetfood/`, `streetfood-<id>.jpg`. **Wok room:** `wok-hei.*`, `wokhei-data.js`, `room3d-wokhei.js` (`R3.WH.sim` works out the wok second by second); `assets/wokhei/`, `wokhei-<id>.jpg`.
- **Hardness Scale:** `phys-hardness.html`, `hardness-room.js`, `hardness-data.js`, `phys-hardness-data.js` (the old table, unchanged); `assets/hardness/`, `hardness-<id>.jpg`. **Fracture:** `fracture-cleavage.*`, `fracture-data.js`; `assets/fracture/`, `fracture-<id>.jpg`. Both halls are in `room3d-hardness.js` (`R3.GEM` builds crystals, `R3.CLV` the planes).
- **Ring hall:** `wrestling-arts.js`, `wrestling-arts-data.js`, `room3d-wrestling.js` (`R3.WRA.figure` is a jointed toy person that can be reused; `WRA.fall`, `WRA.mood`); `assets/ringarts/`, `ringarts-<id>.jpg`. `scripts/t54/add_wrestling.py` puts the hall into `wrestling.html`; change its text there and run it again.
- **Rooms outside Wing 02** made with this kit carry `wing` and `after` in `scripts/t54/rooms.json` and `wing` in their page file.
- **Ledger of briefs:** add a finished room to `DONE` in `scripts/t54/brief_ledger.py` and run it.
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
- **Next briefs, in the order received:** `2026-12-25-every-room-briefs.md` (Wing 01 to Wing 06 Room 12), `2026-12-25-wing06-rooms-13-27-briefs.md`, `2026-12-25-wings06-19-table-landing-briefs.md` (Wing 06 Room 27 onward, At the Table, vinyl, wrestling, landing page). `2026-12-27-nobel-maths-biochem-streetfood-wrestling-briefs.md` (Nobel, done; Number Theory, Algebra, Geometry, Calculus, Biochemistry, Street Food, Wrestling roles), `2026-12-27-maths-second-set-briefs.md` (Probability, Combinatorics, Topology, Logic, Algorithms). All in `qa/briefs/`.

## Where the new briefs' rooms go (decided: keep the 21 wings)
08 stays 08; 09 stays 09; 10 music to Wing 20; 11 arts to 14; 12 physics and 13 chemistry to 02; 14 biology to 03 and 11; 15 astronomy to 01; 16 Earth to 10; 18 engineering to 12 and 04; 19 humanities to 08, 13, 17 and 21. Merge topics that already have a room (Periodic Table, National Dishes, Mythology, Languages). Never overwrite the rooms now in those slots.

## New rules from these briefs
- **No "bonus" or "+1" labels anywhere on the site.** Companion rooms are ordinary rooms, numbered in one unbroken run within their wing. The site has no such label today.
- The landing page lists all 21 wings, and opening a wing plays a calm 380 to 440 ms transition (instant under reduced motion). The older version of that brief says Wings 01 to 19 and 225 rooms; the site has 21 wings and 264 rooms, and the last brief also says 21.
- The regional wrestling gallery goes inside the existing wrestling room. No new wing for it.

## What changed in the latest response
- **People Registry (hall, registry unchanged):** a slider for every second year from 1750 to 2026 shows how many of our people were alive, with names that lead to their pages. All numbers are counted by `scripts/t54/people_facts.cjs`.
- **Lost Days (new):** turns old dates into new ones, shows who changed when, and explains how a great age is checked.

## What was checked
All on 29 Dec 2026, for the rooms of T99 (earlier batches passed the same list).
- **Pages at 1280 and 375 px:** every slider at both ends and every button; no blank or broken value, 0 script errors, 0 missing files, 0 sideways overflow, no double ids, contrast at least 4.5:1, buttons 44 px or taller, card frames 480 and 313 px wide.
- **3D:** all stops reachable, accepted at 375 px, all five build stages, every exhibit still under reduced motion.
- **Counted, not guessed:** the draft said that most of our people were alive around 1950. Counting shows 1976.
- **Unreadable names:** the links to people were yellow on yellow. Fixed before publishing.
- **Calendar sums** tested with Newton, Washington, the October Revolution and the change of 1582, including the days of the week.
- **Search, names audit and slot check:** nothing new, 0 leaks.
- **Every page after the batch before:** 428 pages after T97, 0 problems. The sweeps for T98 were cut short, once by a restart of the machine and once by me because pages had changed; the sweep after T99 covers both.
- **Every page after T99:** the check of the whole site was still running when this was saved.
- **Not run:** `qa/run-all.sh`, High graphics, real devices.

## Prompt audit of 27 December 2026: what is left
Applied: 2, 3, 4, 5, 8, 9, 10, 11, 13 and the four decisions 14 to 17. Their effect on daily work has not been measured.
- **Left alone on the user's word** (they lie under `~/.claude` and may be overwritten by a sync): `session-start-hook/SKILL.md:98` (remove the `async` line, which contradicts lines 79 and 181) and `:61, 156, 162, 166` (plain wording); `deep-research/SKILL.md:10, 60, 123`.
- **Still open, harmless:** two copies of Impeccable and Emil Kowalski's skill (project and plugin); the outdated alias `craft` in Impeccable; whether the timeout warning in `deep-research:123` is real.
- **An update of a vendor's skill** (Taste, Emil, Figma, Impeccable) would undo the changes made in this project.

## What comes next, in this order
Follow the full wording in `qa/briefs/`, not this summary. The user has allowed work to go on without asking before each batch.

0. **Start here:** Room 02 starts at line 209 of `2026-12-25-wings06-19-table-landing-briefs.md`. The page `in-memoriam.html` already has a garden scene (`room3d-garden.js`). Look at that first, and keep it.
1. **The room-by-room briefs,** in the order above, each with a companion room if its brief asks for one. The landing page brief comes last, because its room counts depend on the rest.
2. **More hangar machines,** if wanted. The simulators, the audit, Michelin to Time Machine and the airports are done.
3. **Zeus-standard research** for every room's records, with captioned photo slots.
4. **Backlog:** longer musicals, page weight (`f1.html` 5.5 MB), real-device test, Sports Arena, Four Seasons room, campus snow, re-rendered page dioramas.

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
- Scripts allowed since 27 December: `scripts/t35` to `scripts/t54`. New rooms keep using `scripts/t54`.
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
