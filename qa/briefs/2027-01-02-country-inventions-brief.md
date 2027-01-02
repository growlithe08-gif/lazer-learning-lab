# Brief received 2 January 2027, to start only after the pause

The user's wording, unchanged.

---

Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, countries.html, country-room.js, country-room-data.js, and scripts/t54/brief_ledger.py in full before editing. Extend the existing 195 Country Research Logs (site wing 5, Room 01) in place with a sourced Inventions & Global Contributions section covering all 195 countries (do not create any new wings, do not add any "bonus" or "+1" labels anywhere on the site, and preserve the existing 195-country research text untouched by appending this as a structured companion block / lazy-loaded shard). Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the existing 195-country research prose, and "Read 23 December 2026" source dates untouched.

Use the tiered Ruflo Ai Team routing (team-coordinator and right-hand on inherit/Opus as sole writers for data.js, scripts/t54/brief_ledger.py, shared manifests, and handoff.md; collector and researcher on sonnet; bookkeeper and follow-up on haiku; fall back to local role helpers with the same tiers if the remote ruflo-ai-team proxy still returns 403).

1. Lazy-Loaded 195-Country Inventions & Global Contributions Shard
- Store entries in on-demand regional JSON/JS shards (loaded only when a visitor opens a country log or filters by contribution category so initial 375px mobile payload stays light).
- Aim for verified, source-grounded inventions, everyday commercial innovations, scientific/medical breakthroughs, agricultural domestications, engineering methods, writing/mathematical systems, or cultural formats across all 195 countries (including everyday consumer formats such as Guatemala's Menú Ronald kids'-meal precursor created by Yolanda Fernández de Cofiño in 1974, which inspired McDonald's Happy Meal—distinguishing clearly between the 1974 Guatemala precursor and the 1979 US national rollout).
- Never invent or force an unverified claim just to fill a row: if a country's entry cannot be confirmed against both a Wikidata item (reading mul and en labels; wait 62-65 s on HTTP 429 and never change the user agent) and a readable primary/encyclopedic source during this run, omit the unverified claim cleanly and log the country code in follow-up for the next resumable batch (zero "Not yet verified", "Not yet established", or "Not on record" strings).

2. Entry Schema & Attribution Rules
For each verified contribution:
- Title (with original-language name and romanization where relevant) and category tag (Everyday Product & Food Format, Science & Medicine, Engineering & Computing, Agriculture & Domestication, Arts, Craft & Design, Civic & Legal Concept).
- Year, era, or archaeological date range (noting clearly when sources differ or when an idea had independent co-inventors, cross-linking to patents-priority.html where relevant).
- Key creator(s), community, or collective origin (enforcing the eight-rule profile naming standard on real individuals: publicly known name as headline; hide middle-name-only legal names while keeping them searchable in room-dossiers.js; show "Birth / legal name: ..." only when substantially different; omit birth names of transgender and non-binary people on purpose).
- Concise original-prose summary explaining what it is, how it spread globally, and APA 7th edition citation link.

3. UI, Contrast & Verification Gate
- Add a Category filter and search box across country name, contribution title, creator, and alternate spellings inside countries.html, keeping light paper cards and pressed buttons at >= 4.5:1 contrast with explicit classes and !important paper ink, 44px+ tap targets at 375px, grid-cell text wrapped in <span>, and the plain-language toy-style notice on plaques and footers.
- Never run python3 scripts/rebuild_all.py beside a page sweep or 3D check on this 4-core host. Run rebuild_all.py alone, run qa/check-no-public-slots-dom.js 8798 on countries.html, verify reach.js alone with ?gl=force&gfx=low&season=off#<canvasId> and room_accept.js at 375px, inspect 1280px and 375px screenshots (0 JS errors, 0 horizontal overflow, intact .ss-fig .hg-plate frames), log exact country coverage count in handoff.md, and report.
