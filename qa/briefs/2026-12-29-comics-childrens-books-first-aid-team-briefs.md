Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the exact brief for brief wing 08 slot 07 (site wing 8: Comics, Manga & Graphic Novels) in qa/briefs/ in full before editing. Build Comics, Manga & Graphic Novels and its ordinary sequential companion room (Panel Closure, Reading Direction & Screentone Halftone Physics) inside site wing 8, numbered strictly in one unbroken ascending run (Room NN, Room NN+1) with zero "bonus" or "+1" labels anywhere on the site and zero new wings. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched, and stop after this run to report.

1. Site Wing 8 — Comics, Manga & Graphic Novels
- Copyright and reference hygiene: write all character, series, and tradition summaries in concise original prose. Never copy verbatim publisher biographies, never bundle copyrighted comic panels, covers, or trademarked publisher logos, and link out cleanly to official directories (including https://marvel.com and https://dc.com) alongside verified encyclopedic sources.
- Research (batched Wikidata SPARQL reading both mul and en labels / Grand Comics Database public summaries / Firecrawl Wikipedia tool on 429, waiting 62-65 s without changing the user agent):
  - Cover global sequential-art traditions with balanced depth across Asia, Europe, North America, and Latin America:
    - Japanese manga (magazine serialization, tankobon collected volumes, shonen, shojo, seinen, josei, and kodomomuke editorial demographics).
    - Korean manhwa and vertical-scroll webtoons, plus Chinese, Taiwanese, Hong Kong, and Singaporean/Malaysian manhua and graphic novels (including regional Southeast Asian milestones such as Sonny Liew and Lat).
    - American comic books and graphic novels (Golden, Silver, Bronze, and Modern ages; superhero universes including Marvel and DC alongside independent and underground comix).
    - Franco-Belgian bandes dessinees (ligne claire clear-line school vs. expressive/sci-fi anthology traditions), Italian fumetti, British anthology comics (e.g., 2000 AD), Indian comics and graphic novels, and Argentine/Mexican historietas.
  - Build a lazy-loaded Global Character Catalogue split into on-demand JSON/JS shards by publisher/tradition (loaded only when a visitor opens or filters a shard so initial 375px mobile payload stays light):
    - Separate fictional character fields from real-person creator fields: alias/character name as headline (with original script and romanization), civilian/alter-ego identity, mantle/legacy holder links where multiple characters share a title, publisher/imprint, tradition/region, first appearance (issue/chapter title, cover date, year), and credited writer(s) and artist(s).
    - Apply the eight-rule profile naming standard strictly to real-world creators, editors, and translators (publicly known or pen name as headline; hide middle-name-only legal names while indexing them in room-dossiers.js; show "Birth / legal name: ..." only when substantially different; omit birth names of transgender and non-binary people on purpose; index original scripts and romanized variants). Omit blank fields cleanly (zero "Not yet verified", "Not yet established", or "Not on record" strings).
  - Keep plain-language copy on plaques and footers noting that 3D models and animations are toy-style interpretations and not 1:1 with real life.
- 3D scene (room3d-*.js + station-*.js via X.Roam.create), craft & tools:
  - Build a warm oiled-oak, honed-slate, and brushed-brass draughtsman's gallery arranged around five plinths (angled drawing board with dip-pen nibs and ink bottle, four-plate CMYK colour-separation stand, reading-flow layout table comparing left-to-right grid vs. right-to-left manga spread vs. vertical scroll, screentone dot-sheet rack, and magazine-to-collected-volume trim-size shelf) using scene3d(k), solids3, bounds3, mood, camPitch, camDist, camBox, start, and k.occluders on overhead roofs.
  - Anchor horizontal cyl() rods with y - length / 2, keep shader uniform lists outside mesh.material.userData, set userData.outlineParameters = { visible: false } on any custom ShaderMaterial, and draw both sides with ink lines off on open models.
  - Give light paper cards and pressed buttons explicit classes with !important paper ink (>= 4.5:1 contrast), wrap text inside grid cells in <span> so glossary links never break lines, and wire a Tradition/Publisher Shard Loader + Character/Creator Search Filter.

2. Companion Sequential Room (Site Wing 8) — Panel Closure, Reading Direction & Screentone Halftone Physics
- Cover how gutter width and transition type guide reader inference ("closure") between static panels, how left-to-right Western pages, right-to-left manga spreads (eye flow from top-right to bottom-left), and infinite vertical webtoons alter pacing and reveal timing at page turns, and how adhesive dot-matrix screentones and CMYK halftone screen angles prevent moire interference in print.
- Build a matching oiled-oak, slate, and brass bench hall with an interactive Reading-Order Stepper (LTR / RTL / Vertical Scroll) & Halftone Screen-Angle Moire Explorer and dossier cards through room-dossiers.js.

3. Assets, Controls & Verification Gate
- Render room cards and cast art (qa/blender/t21/cast.py <page>, qa/blender/t16/render_all.py rooms <page>, then scripts/t33p3/pack_cast_fixed.py) using only supported guide badges (backpack, compass, goggles, scarf, star).
- Serve locally on 127.0.0.1:8798, run python3 scripts/rebuild_all.py, run qa/check-no-public-slots-dom.js 8798 <pages>, verify reachability alone with node qa/tools/reach.js "<page>?gl=force&gfx=low&season=off#<canvasId>", accept both rooms at 375px with qa/tools/room_accept.js, inspect top/bottom/card screenshots and .ss-fig .hg-plate frames at 1280px and 375px (0 JS errors, 0 horizontal overflow, 0 non-photo 404s), and update handoff.md before finishing.
Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the Comics, Manga & Graphic Novels room files in full before editing. Populate the lazy-loaded Marvel Universe JSON/JS shard only (do not rebuild the 3D hall, do not create any new wings, and do not add any "bonus" or "+1" labels anywhere on the site). Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched, and stop after this run to report.

- Harvest verified notable Marvel characters, teams, solo leads, antagonists, and legacy mantle holders via Wikidata SPARQL (reading both mul and en labels; on 429 wait 62-65 s without changing the user agent) cross-checked against public encyclopedic debut records and linked to https://marvel.com.
- Separate fictional fields (alias/hero or villain headline, civilian/alter-ego name, linked legacy mantle holders, imprint, first appearance issue title, cover date, year, concise original-prose summary) from real-world writer/artist/editor credits.
- Apply the eight-rule profile naming standard to real creators (public or pen name as headline; hide middle-name-only legal names while indexing them; show "Birth / legal name: ..." only when substantially different; omit birth names of transgender and non-binary people; index original scripts and romanized variants). Omit blank fields cleanly and never copy verbatim publisher bios, covers, panels, or trademarked logos.
- Keep the shard lazy-loaded on demand so 375px initial load stays light, run python3 scripts/rebuild_all.py and qa/check-no-public-slots-dom.js 8798, check contrast (>= 4.5:1) and 0 JS errors / 0 overflow at 1280px and 375px, update handoff.md, and stop to report.
Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the Comics, Manga & Graphic Novels room files in full before editing. Populate the lazy-loaded DC Universe JSON/JS shard only (do not rebuild the 3D hall, do not create any new wings, and do not add any "bonus" or "+1" labels anywhere on the site). Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched, and stop after this run to report.

- Harvest verified notable DC characters across Justice League/Society lineages, Gotham, Metropolis, cosmic casts, Vertigo-era milestones, and legacy mantle holders via Wikidata SPARQL (reading both mul and en labels; on 429 wait 62-65 s without changing the user agent), linked to https://dc.com.
- Separate fictional fields (alias/headline, civilian/alter-ego name, linked mantle holders, imprint, first appearance issue title, cover date, year, concise original-prose summary) from real-world writer/artist/editor credits.
- Apply the eight-rule profile naming standard to real creators (omit birth names of transgender and non-binary people; hide middle-name-only legal names while keeping them searchable). Omit blank fields cleanly and never copy verbatim publisher bios, covers, panels, or trademarked logos.
- Keep the shard lazy-loaded on demand, run python3 scripts/rebuild_all.py and qa/check-no-public-slots-dom.js 8798, check contrast (>= 4.5:1) and 0 JS errors / 0 overflow at 1280px and 375px, update handoff.md, and stop to report.
Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the Comics, Manga & Graphic Novels room files in full before editing. Populate the lazy-loaded Japanese Shonen & Seinen manga JSON/JS shard only (do not rebuild the 3D hall, do not create any new wings, and do not add any "bonus" or "+1" labels anywhere on the site). Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched, and stop after this run to report.

- Cover major shonen and seinen magazine pillars—explicitly including One Piece (Eiichiro Oda), Naruto (Masashi Kishimoto), and Bleach (Tite Kubo) alongside other verified Wikidata-documented series—with each parent series linked to its notable main cast and supporting factions.
- Record original Japanese script, romanization, magazine, editorial demographic (shonen / seinen), serialization span, first chapter/volume appearance, and concise original-prose summaries via Wikidata SPARQL (mul + en labels; wait 62-65 s on 429 without changing the user agent).
- Apply the eight-rule profile naming standard to real mangaka and editors (pen name as headline where used; hide middle-name-only legal names while indexing them; omit birth names of transgender and non-binary people). Omit blank fields cleanly and never copy manga panels, covers, or publisher blurbs.
- Keep the shard lazy-loaded on demand, run python3 scripts/rebuild_all.py and qa/check-no-public-slots-dom.js 8798, check contrast (>= 4.5:1) and 0 JS errors / 0 overflow at 1280px and 375px, update handoff.md, and stop to report.
Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the Comics, Manga & Graphic Novels room files in full before editing. Populate the lazy-loaded Japanese Shojo, Josei & Kodomomuke manga JSON/JS shard only (do not rebuild the 3D hall, do not create any new wings, and do not add any "bonus" or "+1" labels anywhere on the site). Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched, and stop after this run to report.

- Harvest verified classic and modern shojo, josei, and kodomomuke series and notable characters via Wikidata SPARQL (mul + en labels; wait 62-65 s on 429 without changing the user agent), linking each character to its parent series, magazine lineage, original Japanese script, romanization, and first chapter/volume appearance.
- Apply the eight-rule profile naming standard to real creators and editors (pen name as headline where used; hide middle-name-only legal names while indexing them; omit birth names of transgender and non-binary people). Omit blank fields cleanly and write concise original-prose summaries with zero copied artwork or blurbs.
- Keep the shard lazy-loaded on demand, run python3 scripts/rebuild_all.py and qa/check-no-public-slots-dom.js 8798, check contrast (>= 4.5:1) and 0 JS errors / 0 overflow at 1280px and 375px, update handoff.md, and stop to report.
Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the Comics, Manga & Graphic Novels room files in full before editing. Populate the lazy-loaded Manhwa/Webtoon & Manhua / Singapore & Malaysia Graphic Novels JSON/JS shard only (do not rebuild the 3D hall, do not create any new wings, and do not add any "bonus" or "+1" labels anywhere on the site). Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched, and stop after this run to report.

- Harvest verified Korean print manhwa and vertical-scroll webtoons alongside Chinese, Taiwanese, Hong Kong, Singaporean, and Malaysian manhua and graphic novels (including Sonny Liew and Lat) via Wikidata SPARQL (mul + en labels; wait 62-65 s on 429 without changing the user agent).
- Record original script (Hangul, Traditional/Simplified Chinese, Malay, English), romanization, format (print volume vs. vertical scroll), publication dates, notable characters linked to parent works, and concise original-prose summaries.
- Apply the eight-rule profile naming standard to real creators (omit birth names of transgender and non-binary people; hide middle-name-only legal names while indexing them). Omit blank fields cleanly and never copy panels, covers, or verbatim blurbs.
- Keep the shard lazy-loaded on demand, run python3 scripts/rebuild_all.py and qa/check-no-public-slots-dom.js 8798, check contrast (>= 4.5:1) and 0 JS errors / 0 overflow at 1280px and 375px, update handoff.md, and stop to report.
Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the Comics, Manga & Graphic Novels room files in full before editing. Populate the lazy-loaded European, South Asian, Latin American & Independent Comics JSON/JS shard only (do not rebuild the 3D hall, do not create any new wings, and do not add any "bonus" or "+1" labels anywhere on the site). Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched, and stop after this run to report.

- Harvest verified notable series and characters across Franco-Belgian bandes dessinees (ligne claire and anthology traditions), Italian fumetti, British anthologies (including 2000 AD), Indian comics and graphic novels (including Amar Chitra Katha and indie works), Argentine/Mexican historietas, and US independent graphic novels via Wikidata SPARQL (mul + en labels; wait 62-65 s on 429 without changing the user agent).
- Separate fictional character fields from real-world creator credits under the eight-rule profile naming standard (omit birth names of transgender and non-binary people; hide middle-name-only legal names while indexing them). Omit blank fields cleanly and write concise original-prose summaries with zero copied panels, covers, or logos.
- Keep the shard lazy-loaded on demand, run python3 scripts/rebuild_all.py and qa/check-no-public-slots-dom.js 8798, check contrast (>= 4.5:1) and 0 JS errors / 0 overflow at 1280px and 375px, update handoff.md, and stop to report.
Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the exact brief for brief wing 08 slot 06 (site wing 8: Children's Literature & Illustrated Books) in qa/briefs/ in full before editing. Build Children's Literature & Illustrated Books and its ordinary sequential companion room (Picture-Book Page Turns, Gutter Geometry & Woodblock/Lithograph Colour Separation) inside site wing 8, numbered strictly in one unbroken ascending run (Room NN, Room NN+1) with zero "bonus" or "+1" labels anywhere on the site and zero new wings. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched, and stop after this run to report.

1. Site Wing 8 — Children's Literature & Illustrated Books (Lazy-Loaded Series Shards)
- Write every series, book, and character description in concise original prose. Never quote copyrighted book passages, reproduce illustrations, or bundle cover art.
- Split catalogue entries into lazy-loaded JSON/JS shards by format so 375px mobile load stays light:
  - Illustrated chapter books & hybrid diary/comedy series: Geronimo Stilton (crediting Elisabetta Dami cleanly alongside the series title and expressive display typography), Diary of a Wimpy Kid (Jeff Kinney), Captain Underpants / Dog Man (Dav Pilkey), Dork Diaries (Rachel Renee Russell), Treehouse series (Andy Griffiths & Terry Denton), and Tom Gates (Liz Pichon).
  - Middle-grade & YA fantasy, mythology & adventure series: Harry Potter (J. K. Rowling), Percy Jackson & the Olympians and companion series (Rick Riordan, cross-linked to the Mythology room), The Chronicles of Narnia (C. S. Lewis), His Dark Materials (Philip Pullman), Earthsea (Ursula K. Le Guin), Howl's Moving Castle (Diana Wynne Jones), Artemis Fowl (Eoin Colfer), and A Series of Unfortunate Events (Lemony Snicket headline, Daniel Handler searchable/shown per Rule 3).
  - Classic children's novels & global/Singapore series: Alice's Adventures in Wonderland, The Wind in the Willows, Matilda / The BFG (Roald Dahl), Anne of Green Gables (L. M. Montgomery), Moomins (Tove Jansson), Pippi Longstocking (Astrid Lindgren), The Little Prince (Antoine de Saint-Exupery), Kiki's Delivery Service (Eiko Kadono), Journey to the West youth editions, and Singapore children's series (Sherlock Sam by A. J. Low, The Diary of Amos Lee by Adeline Foo, Danger Dan by Lesley-Anne & Monica Choong).
  - Early readers & picture books: Beatrix Potter, Eric Carle, Maurice Sendak, Dr. Seuss (pen name headline, legal name handled per the eight-rule standard), Dick Bruna (Miffy), and Raymond Briggs.
- Record title, original language/script, publication span, verified book count, format band, notable characters (name, role, first book appearance), and creator credits under the eight-rule profile naming standard (Wikidata mul + en labels; wait 62-65 s on 429 without changing the user agent; omit birth names of transgender and non-binary people). Omit blank fields cleanly and keep the toy-style notice on plaques and footers.

2. 3D Hall, Companion Room & Verification Gate
- Build a warm oiled-oak, honed-limestone, and brushed-brass reading room and companion print-geometry hall (page-turn reveal timing, binding gutter allowance, and spot-colour vs. CMYK separation) using scene3d(k), solids3, bounds3, mood, camPitch, camDist, camBox, start, and k.occluders on overhead roofs. Anchor horizontal cyl() rods with y - length / 2, keep shader uniform lists outside mesh.material.userData, set userData.outlineParameters = { visible: false } on any custom ShaderMaterial, and draw both sides with ink lines off on open models.
- Give light paper cards and pressed buttons explicit classes with !important paper ink (>= 4.5:1 contrast), wrap text inside grid cells in <span>, render cast art (qa/blender/t21/cast.py <page>, qa/blender/t16/render_all.py rooms <page>, then scripts/t33p3/pack_cast_fixed.py) using only supported guide badges (backpack, compass, goggles, scarf, star), run python3 scripts/rebuild_all.py, qa/check-no-public-slots-dom.js 8798 <pages>, reach.js with ?gl=force, and room_accept.js at 375px, inspect 1280px and 375px screenshots (including .ss-fig .hg-plate), update handoff.md, and stop to report.
Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the lazy-loaded JSON/JS shard modules and card renderers for Comics, Manga & Graphic Novels (site wing 8 slot 07) and Children's Literature & Illustrated Books (site wing 8 slot 06) in full before editing. Extend the existing fictional character profile schema in place across all loaded shards without rebuilding either 3D hall, without creating any new wings, and without adding any "bonus" or "+1" labels anywhere on the site. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched, and stop after this run to report.

1. Extended Fictional Character Profile Schema (Lazy-Loaded Shards Only)
Keep every new field inside the on-demand JSON/JS shards so initial 375px mobile load stays light, and write all descriptions in fresh, plain original prose (never copying wiki infoboxes, publisher blurbs, book excerpts, or comic panels):
- Identity & aliases: headline character name (with original script and romanization where relevant), civilian/alter-ego name, common nicknames, and cross-links to other mantle holders where a title passes between characters. Keep fictional alter-ego fields strictly separate from real-person creator legal-name fields.
- Role & personality: story role tag (protagonist, rival, mentor, antagonist, comic relief, ensemble lead), 3-5 concise personality trait tags, and one short original-prose sentence describing how the character acts in the story.
- Abilities, skills & gear (three distinct arrays so grounded characters never show awkward empty power blocks):
  - powers: innate or supernatural abilities (omitted cleanly when none apply).
  - skills: trained or everyday capabilities (e.g., navigation, deduction, journalism, swordsmanship, drawing).
  - gear: signature tools, vehicles, instruments, or items.
- Series, books & appearances: parent series link, debut issue/chapter/book title with date/year, notable story arcs or books (premise-level by default, placing any major plot turns behind a closed-by-default spoiler toggle matching the site's theatre spoiler pattern), and adaptation medium tags (print comic/manga, prose book, animation, live-action film/series, stage).
- Factions & links: crew, team, school/house, family, or organization tags linked to matching entries inside the same shard.
- Omit blank fields cleanly (zero "Not yet verified", "Not yet established", "Not on record", or "N/A" strings).

2. Real-Creator Separation, UI & Contrast Rules
- Continue applying the eight-rule profile naming standard strictly to real-world writers, artists, editors, and translators (public or pen name as headline; hide middle-name-only legal names while keeping them searchable; show "Birth / legal name: ..." only when substantially different; omit birth names of transgender and non-binary people on purpose; index original scripts and romanized variants via room-dossiers.js).
- Wire Role, Trait, Ability/Skill Type, Medium, and Faction filters into the existing shard search bar, keep light paper cards and pressed buttons at >= 4.5:1 contrast with explicit classes and !important paper ink, wrap grid cell text in <span> so glossary links never break lines, and keep the plain-language toy-style notice on plaques and footers.

3. Verification Gate
- Serve locally on 127.0.0.1:8798, run python3 scripts/rebuild_all.py, run qa/check-no-public-slots-dom.js 8798 <affected-pages>, test shard loading, filter controls, and the closed-by-default spoiler toggle at 1280px and 375px (verifying .ss-fig .hg-plate frame dimensions, 44px+ touch targets, 0 JS errors, and 0 horizontal overflow), update handoff.md, and stop to report.
You can refer to https://www.dc.com/characters and https://www.marvel.com/comics/characters and https://myanimelist.net/character.php and https://heroes-and-villain.fandom.com/wiki/Category:Harry_Potter_characters and https://rickriordan.com/characters/ and https://geronimostilton.fandom.com/wiki/Category:Characters and https://diary-of-a-wimpy-kid.fandom.com/wiki/Category:Characters as samples for characters to take, the list can add, Illustrated Chapter Books & Hybrid Diary/Comedy Series (6)

* Geronimo Stilton (Elisabetta Dami)
* Diary of a Wimpy Kid (Jeff Kinney)
* Captain Underpants / Dog Man (Dav Pilkey — listed together on one entry)
* Dork Diaries (Rachel Renée Russell)
* Treehouse series (Andy Griffiths & Terry Denton)
* Tom Gates (Liz Pichon)

Middle-Grade & YA Fantasy, Mythology & Adventure Series (8)

* Harry Potter (J. K. Rowling)
* Percy Jackson & the Olympians and companion series (Rick Riordan)
* The Chronicles of Narnia (C. S. Lewis)
* His Dark Materials (Philip Pullman)
* Earthsea (Ursula K. Le Guin)
* Howl's Moving Castle (Diana Wynne Jones)
* Artemis Fowl (Eoin Colfer)
* A Series of Unfortunate Events (Lemony Snicket / Daniel Handler)

Classic Children's Novels & Global / Singapore Series (12)

* Alice's Adventures in Wonderland
* The Wind in the Willows
* Matilda (Roald Dahl)
* The BFG (Roald Dahl)
* Anne of Green Gables (L. M. Montgomery)
* Moomins (Tove Jansson)
* Pippi Longstocking (Astrid Lindgren)
* The Little Prince (Antoine de Saint-Exupéry)
* Kiki's Delivery Service (Eiko Kadono)
* Journey to the West youth editions
* Sherlock Sam (A. J. Low — Singapore)
* The Diary of Amos Lee (Adeline Foo — Singapore)
* Danger Dan (Lesley-Anne & Monica Choong — Singapore)

Early Readers & Picture-Book Creators (6)

* Beatrix Potter
* Eric Carle
* Maurice Sendak
* Dr. Seuss
* Dick Bruna (Miffy)
* Raymond Briggs

Feel free to add more
Read handoff.md, CLAUDE.md, PRODUCT.md, and DESIGN.md in full first. Use the Ruflo Ai Team commands, skills, and agents below for lazer-learning-lab only, keeping strict single-writer ownership over shared files and zero "bonus" or "+1" labels anywhere on the site. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. Save Approved Context (/team-remember)
Store only approved rules and paths from handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and qa/briefs/:
- Keep all 21 wings intact with unbroken ascending room order (no "bonus" or "+1" labels anywhere; wrestling entries stay inside wrestling.html).
- Public contact address in policy.html (#project-contact): lazerlearninglab@gmail.com.
- Eight-rule profile standard: public/ring/stage/pen name as headline; hide legal names that only add middle names while keeping them searchable; show "Birth / legal name: ..." only when substantially different; omit birth names of transgender and non-binary people on purpose; read both mul and en Wikidata labels; wait 62-65 s on HTTP 429 and never change the user agent.
- Shared 3D and UI rules: scene3d(k), k.occluders on overhead roofs, cyl() horizontal rods at y - length / 2, no mesh.material.userData reads inside tickers, userData.outlineParameters = { visible: false } on custom ShaderMaterials, both sides with ink lines off on open models, explicit classes with !important paper ink (>= 4.5:1 contrast) on light paper cards and pressed buttons, and text inside grid cells wrapped in <span>.
- Never store .env files, credentials, tokens, keys, local curator .jpg files, or the external Wikidata gender-check file. Never ask for a Netlify token or Perplexity key.

2. Plan & Assign Roles (/team-start)
Launch one team run for the active queue item in handoff.md using the four built-in agents:
- team-coordinator: split work into bounded non-overlapping tasks and track status via /team-board and /team-status. It is the sole writer allowed to edit data.js (PATCH_NOTES), scripts/t54/brief_ledger.py, shared manifests, and handoff.md.
- researcher: collect source-grounded facts, dates, and Wikidata mul/en labels for one room or lazy-loaded shard at a time (read-only; never edits shared files or invents missing values).
- builder: produce bounded room/shard artifacts in isolated files only (room3d-*.js, *-data.js, scripts/t54/pages/<page>.json, or lazy-loaded JSON/JS shards), never touching files owned by another builder.
- verifier: run acceptance checks sequentially on this 4-core host (never running python3 scripts/rebuild_all.py beside a page sweep or 3D check): qa/check-no-public-slots-dom.js 8798 <pages> in four split batches, reach.js alone with ?gl=force&gfx=low&season=off#<canvasId>, room_accept.js at 375px, and 1280px/375px screenshot checks including .ss-fig .hg-plate frames and contrast.

3. Review & Lifecycle (/team-review and /team-stop)
- Run /team-review against the acceptance criteria before marking any task complete, update handoff.md whenever files change, and use /team-stop cleanly without deleting evidence if a rate limit or context limit requires pausing.
- Start with a quick read-only /team-start check on the top open entry in handoff.md, print /team-board, and then continue through the queue automatically (asking only before irreversible or public actions).
Read handoff.md, CLAUDE.md, PRODUCT.md, and DESIGN.md in full before delegating anything. Verify that the ruflo-ai-team connector (ruvnet/ruflo) is connected and active. Configure it as our tenant-isolated team coordinator for this repository only, keeping strict single-writer ownership over shared files and obeying every project rule (zero "bonus" or "+1" labels anywhere, unbroken ascending room order within the 21 wings, Week of December 30, 2026 / 30 December 2026 / 2026-12-30 in data.js PATCH_NOTES, and leaving terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched).

1. Approved Context & Security Boundaries
- Store only approved repository rules and brief pointers from handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and qa/briefs/ inside Ruflo's tenant-isolated memory.
- Never store or send .env files, credentials, tokens, private keys, personal contact details beyond the public policy email (lazerlearninglab@gmail.com), local curator .jpg files, or the external Wikidata gender-check file kept outside the repository.
- Respect the user's standing preferences: never ask for a Netlify token or Perplexity key, and continue from batch to batch automatically (asking only before irreversible or public actions).

2. Role Split & File Ownership (Zero Collisions)
- Research track (read-only): batch Wikidata SPARQL queries (reading both mul and en labels) and Firecrawl Wikipedia lookups (waiting 62-65 s on HTTP 429 and never changing the user agent), returning evidence-backed facts and numbered sources only. Enforce the eight-rule profile naming standard (hide middle-name-only legal names while keeping them searchable; omit birth names of transgender and non-binary people on purpose).
- Room & shard track (isolated files only): assign each worker a separate room or lazy-loaded JSON/JS shard file (room3d-*.js, *-data.js, scripts/t54/pages/<page>.json). Never let two workers edit the same file at once.
- Lead integrator (single writer only): merge verified outputs into shared manifests, data.js (PATCH_NOTES), scripts/t54/brief_ledger.py, and handoff.md.

3. Machine & Verification Rules (4-Core Host)
- Never run python3 scripts/rebuild_all.py beside a page sweep or 3D check.
- Run qa/check-no-public-slots-dom.js 8798 <pages> in four split batches, run reach.js alone with ?gl=force&gfx=low&season=off#<canvasId>, check light-card and pressed-button contrast (>= 4.5:1 with !important paper ink) plus .ss-fig .hg-plate frames at 1280px and 375px, and record exact evidence-backed results in handoff.md after every batch that changes files.

4. Smoke Test Before Real Work
- Run one read-only dry-run delegation across the research and audit roles on the current top entry in handoff.md (checking its brief path and open source questions without editing any files yet), report the connector status and role handoff output, and then proceed with the queue.
Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and check qa/briefs/ first in case any related draft exists. Build First Aid, CPR & AED Fundamentals and its ordinary sequential companion room (Chest-Wall Recoil, Airway Tilt Geometry & Biphasic Defibrillation Waveforms) inside Wing 11 (Human Body, Mind & Medicine), numbered strictly in one unbroken ascending run (Room NN, Room NN+1) with zero "bonus" or "+1" labels anywhere on the site and zero new wings. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched, and stop after this run to report.

Use the Ruflo Ai Team roles (team-coordinator as sole writer for data.js, scripts/t54/brief_ledger.py, shared manifests, and handoff.md; researcher read-only; builder on isolated room files; verifier sequentially on this 4-core host).

1. Wing 11 — First Aid, CPR & AED Fundamentals
- Place a clear, plain-language notice at the top of both pages, on every plaque and card, and in the footer stating that this room is educational reference material only, is not medical advice, and does not replace hands-on certified training or calling emergency services (995 for SCDF ambulance/fire and 999 for police in Singapore, with international equivalents noted for visitors), alongside the standard notice that 3D models and animations are toy-style interpretations and not 1:1 with real life.
- Research (batched Singapore Resuscitation and First Aid Council [SRFAC], ILCOR, AHA, ERC, and Singapore Civil Defence Force public guidelines plus Wikidata SPARQL reading both mul and en labels; use Firecrawl Wikipedia tool on 429 and wait 62-65 s without changing the user agent):
  - Stamp the exact guideline edition year on every card and note clearly where regional councils differ slightly (for example, back-blow and abdominal-thrust sequencing in choking, or BE-FAST vs. FAST screening tools).
  - Keep invasive clinical procedures (needle decompression, surgical airways, prescription drug administration) strictly out of lay cards (mentioned only by name as paramedic/hospital scope).
  - Cover every core module and acute emergency across Adult, Child, and Infant age tabs and Lay Bystander vs. Trained Responder tabs:
    1. Scene safety, speakerphone activation (995 in Singapore), and checking responsiveness plus normal vs. agonal breathing.
    2. Hands-only vs. conventional CPR (100-120 compressions/min, full recoil, 30:2 single-rescuer ratio for trained responders, pediatric ratios and two-thumb encircling infant technique, switching compressors roughly every 2 minutes).
    3. Automated External Defibrillator (AED) use (power on, voice prompts, drying wet skin, handling heavy chest hair only if pads will not adhere, adult vs. pediatric pads, avoiding direct placement over implanted pacemaker bumps or medication patches, clearing everyone during rhythm analysis and shock delivery, resuming compressions immediately).
    4. Severe bleeding control & commercial windlass tourniquet application (direct firm pressure with clean dressing, trained wound packing for junctional sites, commercial windlass tourniquet placed high and tight or proximal to life-threatening limb bleeding when direct pressure fails, twisting the windlass until bright-red bleeding stops, locking the rod, recording the exact time applied, and leaving removal strictly to emergency clinicians—explicitly warning against improvised wire, cord, or shoelaces).
    5. Airway obstruction / choking (effective cough vs. silent severe obstruction across conscious adults/children, pregnancy/chest-thrust adaptation, infants under 1 year using back slaps and chest thrusts rather than abdominal thrusts, and transitioning to CPR if unresponsive).
    6. Recovery position (breathing, unresponsive person without suspected spinal trauma, continuous breathing checks).
    7. Stroke recognition using both FAST (Face, Arms, Speech, Time to call 995) and BE-FAST (adding Balance and Eyes / sudden vision changes, noting sensitivity trade-offs discussed in stroke guidelines).
    8. Seizure response (clearing hard objects, cushioning the head, timing duration, turning gently onto the side once convulsing stops, calling 995 for prolonged/repeated seizures, first-time seizure, injury, water setting, or breathing difficulty—never restraining or putting objects in the mouth).
    9. Burn and scald cooling (cool running tap water, removing loose rings/watches before swelling, loose non-stick wrap, and flagging chemical, electrical, airway/facial, circumferential, and large-area burns for urgent emergency care—never ice, butter, oil, or toothpaste).
    10. Additional acute emergencies: suspected heart attack, anaphylaxis (assisting with the person's own prescribed epinephrine auto-injector into the outer mid-thigh), fractures/sprains and suspected spinal trauma, fainting, heat illness/heatstroke rapid cooling, conscious hypoglycaemia fast-acting sugar (only when awake and able to swallow safely), poisoning (keeping container label, never inducing vomiting), and regional marine stings/envenomations (distinguishing vinegar/hot-water approaches by venom type).
- Consistent card layout and step-by-step graphic slideshow on every topic card:
  - Method name (with guideline edition stamp, age group, and responder scope).
  - How to do it properly (clear numbered sequence of single-sentence, active-verb steps).
  - How it helps (plain-language physiological rationale).
  - What not to do (explicit common myths and hazardous mistakes).
  - Relevant details (warning signs requiring immediate 995 escalation, equipment notes, and regional council variations).
  - Interactive Step-by-Step Graphic Slideshow rendered as clean original vector/canvas instructional diagrams (Previous / Next, step indicator dots, keyboard Left/Right support, play/pause auto-step disabled under prefers-reduced-motion, captions matching every numbered step, and 44px+ touch controls at 375px).
- Enforce the eight-rule profile naming standard on any cited resuscitation or medicine pioneers (publicly known name as headline; hide middle-name-only legal names while indexing them in room-dossiers.js; show "Birth / legal name: ..." only when substantially different; omit birth names of transgender and non-binary people; index original scripts and romanized variants). Omit blank fields cleanly.

2. 3D Scene (room3d-*.js + station-*.js via X.Roam.create)
- Build a warm oiled-oak, honed-limestone, and brushed-brass training gallery arranged around five plinths (CPR torso manikin with depth/recoil dial, wall-mounted AED cabinet and pad-placement torso, limb bleeding-control sleeve with windlass tourniquet rod, burn-cooling basin and recovery-position mat, and FAST / BE-FAST stroke-signage bench) using scene3d(k), solids3, bounds3, mood, camPitch, camDist, camBox, start, and k.occluders on overhead roofs.
- Anchor horizontal cyl() rods with y - length / 2, keep shader uniform lists outside mesh.material.userData, set userData.outlineParameters = { visible: false } on any custom ShaderMaterial, and draw both sides with ink lines off on open models.
- Give light paper cards, slideshow buttons, and pressed states explicit classes with !important paper ink (>= 4.5:1 contrast), and wrap text inside grid cells in <span> so glossary links never break lines.

3. Companion Sequential Room (Wing 11) — Chest-Wall Recoil, Airway Tilt Geometry & Biphasic Defibrillation Waveforms
- Cover why full chest recoil restores negative intrathoracic pressure and venous return between compressions, how head-tilt/chin-lift lifts the tongue base off the posterior pharyngeal wall, and how truncated exponential biphasic AED waveforms reverse current polarity to terminate fibrillation at lower energy than older monophasic pulses.
- Build a matching oiled-oak, limestone, and brass bench hall with an interactive Compression Rate (cpm) / Recoil-Fraction & Monophasic-vs.-Biphasic Waveform Explorer (educational physics illustration only, never personal treatment instructions) and dossier cards through room-dossiers.js.

4. Assets, Controls & Verification Gate
- Render room cards and cast art (qa/blender/t21/cast.py <page>, qa/blender/t16/render_all.py rooms <page>, then scripts/t33p3/pack_cast_fixed.py) using only supported guide badges (backpack, compass, goggles, scarf, star).
- Serve locally on 127.0.0.1:8798, run python3 scripts/rebuild_all.py, run qa/check-no-public-slots-dom.js 8798 <pages>, verify reachability alone with node qa/tools/reach.js "<page>?gl=force&gfx=low&season=off#<canvasId>", accept both rooms at 375px with qa/tools/room_accept.js, inspect top/bottom/card/slideshow screenshots and .ss-fig .hg-plate frames at 1280px and 375px (0 JS errors, 0 horizontal overflow, 0 non-photo 404s), update handoff.md, and stop to report.
