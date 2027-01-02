# Briefs received 2 January 2027, to start only after the pause

The user's wording, unchanged.

---

Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, the existing Destinations Atlas: Parks, Aquariums, Zoos & Cruise Lines files (Wing 18), and station-michelin-guide.js in full before editing. Expand Destinations Atlas in place (do not create a new wing and do not add any "bonus" or "+1" labels anywhere on the site). Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. Lazy-Loaded Global Ledger Shards (Hotels, Parks, Aquariums, Zoos, Cruise Lines & Michelin)
- Because global hotel, attraction, and Michelin rosters span thousands of properties, split records into on-demand regional JSON/JS shards loaded only when a visitor selects a region or category so 375px mobile load stays light. Populate verified Wikidata + official-directory entries first and support resumable harvesting (reading both mul and en Wikidata labels; wait 62-65 s on HTTP 429 and never change the user agent) without inventing missing ratings, dates, or prices. Omit blank fields cleanly (zero "Not yet verified", "Not yet established", or "Not on record" strings).
- Hotels shard fields: property name, city/country, verified coordinates (lat, lon) for map pinning, official star classification (naming the issuing national or industry scheme plus edition year, distinguishing official hotel stars from Michelin Keys where awarded), room/suite count when published, structured amenity tags (pool, spa/sauna, gym, dining rooms, business/meeting halls, family facilities, step-free accessibility, transit/airport link, EV charging), heritage/opening milestone (for example, The Fullerton Hotel Singapore alongside balanced global historic and modern properties across Europe, Asia, the Americas, Africa, the Middle East, and Oceania), and direct official property booking URL (rel="noopener noreferrer", never affiliate-cloaked links).
- Theme parks, national parks, aquariums, zoos & cruise lines shards: venue/operator name, verified coordinates (lat, lon) for map pinning, key zones/habitats/ships, guest amenities and accessibility notes, seasonal/hours guidance (dated snapshot, never claiming live wait times), and direct official ticket or sailing booking URL (rel="noopener noreferrer").
- Michelin full-directory shards (extending station-michelin-guide.js without skewing toward one country): restaurant name, city/country, verified coordinates (lat, lon), exact edition-dated distinction (One, Two, or Three Michelin Stars, Bib Gourmand, Selected, or Green Star with guide edition year), cuisine style, and direct official restaurant reservation or website link (rel="noopener noreferrer"). Print plainly that guide distinctions change by edition.

2. Interactive Pin Map & Filters
- Plot every loaded hotel, theme/national park, aquarium, zoo, cruise homeport, and Michelin restaurant pin on the room's interactive map using verified (lat, lon) coordinates (keeping Crimea aligned with Ukraine as in football-maps-data.js). Clicking any pin opens a compact card with rating/distinction badge, amenities, and the direct official booking/ticket link (e.g., opening The Fullerton Hotel Singapore's official booking page directly).
- Wire filters for Category (Hotel, Theme Park, National Park, Aquarium, Zoo, Cruise Line, Michelin), Star/Distinction tier, Region, and Amenity tags, keeping light paper cards and pressed buttons at >= 4.5:1 contrast with explicit classes and !important paper ink, and wrapping grid-cell text in <span> so glossary links never break lines.

3. Verification Gate
- Run python3 scripts/rebuild_all.py alone, run qa/check-no-public-slots-dom.js 8798 on modified pages, inspect map pins, amenity filters, and outbound rel="noopener noreferrer" booking links at 1280px and 375px (0 JS errors, 0 horizontal overflow, intact .ss-fig .hg-plate frames), update handoff.md with exact loaded shard counts, and report.
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and existing .claude/agents/ files in full before editing. Keep the existing Ruflo Ai Team agents (team-coordinator, researcher, builder, verifier), commands (/team-remember, /team-start, /team-board, /team-status, /team-review, /team-stop), and council review setup completely intact, and register 10 specialized subagent definitions under .claude/agents/ (with model: inherit, zero generic hype boosters, and single-writer ownership preserved so only team-coordinator edits data.js, scripts/t54/brief_ledger.py, shared manifests, and handoff.md).

Create these 10 focused agent files under .claude/agents/:
1. bookkeeper.md — Tracks ledger totals across scripts/t54/brief_ledger.py, data.js (PATCH_NOTES), shard row counts, photo-manifest row deduplication, and API/credit budgets (read-only audit returning exact diffs to team-coordinator).
2. collector.md — Batches read-only evidence gathering from Wikidata SPARQL (reading both mul and en labels), open-licence Wikimedia Commons P18 metadata, and Firecrawl Wikipedia lookups (waiting 62-65 s on HTTP 429 and never changing the user agent).
3. front-desk.md — Triages incoming owner requests, maps topics to the existing 21 wings in unbroken ascending order (zero "bonus" or "+1" labels, zero new wings), and routes structured removal/correction drafts destined for lazerlearninglab@gmail.com.
4. estimator.md — Measures page byte budgets (HTML, JS, CSS, GLB, WebP), expected build/check runtime on this 4-core host, and shard split thresholds before heavy batches start.
5. follow-up.md — Tracks deferred items, rate-limited 429 retries, missing first-appearance dates, and external human-review flags (such as first-aid.html, cpr-physics.html, medicines.html, bodywork.html) inside a clean queue list for handoff.md.
6. report-builder.md — Compiles concise end-of-batch summaries from verified tool outputs only (never guessing unrun check results or omitting skipped items).
7. deal-checker.md — Audits open licences (accepting only Public domain, CC0, CC BY, CC BY-SA; rejecting NC/ND/missing licences), official outbound booking/ticket URLs (no affiliate cloaking or dead domains like passc.net), and APA 7th edition attribution lines.
8. grant-hunter.md — Catalogues public educational/cultural open-data grants, open-access museum APIs, and public-domain collections with verified eligibility and application windows (read-only research; never submits forms or spends money).
9. trainer.md — Checks Study Room flashcards, 40-question Exam Hall papers across all 21 wings, and the 8 Google Form banks (email collection disabled) for duplicate stems, blank answers, and eight-rule name compliance.
10. right-hand.md — Coordinates cross-track handoffs directly beside team-coordinator, checking that no two builders edit the same file and pausing cleanly before irreversible or public actions.

Verification Gate:
- Confirm all 4 existing Ruflo Ai Team agents and council configs remain untouched, verify valid frontmatter and zero broken relative file paths across all 10 new .claude/agents/*.md files, update handoff.md, and report.
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the shared 3D engine modules (room3d-quiet.js, room3d-mathhall.js, scripts/build_lll3d.sh, and shared CSS tokens) in full before editing. Elevate the site's prose tone, optional Web Audio ambience/foley, and shared 3D rendering pipeline so halls feel hand-crafted by a museum studio rather than synthetic or banded. Keep all 21 wings in unbroken ascending order, zero "bonus" or "+1" labels, stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. Human, Non-Template Writing Pass (with unslop)
- Strip repetitive filler openers, symmetrical three-item buzzword lists, and robotic transition phrases from shared plaque templates, wing introductions, and directory blurbs. Keep copy short, choppy, concrete, and grounded in exact materials, dates, and measurements, preserving the plain-language notice ("models and animations are toy-style interpretations and not 1:1 with real life") on plaques and footers.

2. Optional Museum Sound Engine (Web Audio API, Muted Until User Gesture)
- Add a lightweight shared sound module (zero external audio files or CDN calls, strictly respecting CSP connect-src 'self' and starting muted until the visitor clicks the sound toggle, with volume slider and persisted preference in localStorage):
  - Subtle filtered room-tone bed matched to hall material (warm wooden hall resonance, soft outdoor breeze on Campus Walk, quiet water murmur in aquatic/bathhouse halls).
  - Soft tactile foley on UI interactions: crisp paper card flip, muted brass detent tick on sliders, gentle wooden footstep cadence scaled to walk speed (disabled immediately under prefers-reduced-motion: reduce or when muted).

3. Shared 3D Rendering & Smooth-Gradient Pipeline (High / Balanced / Low Scaled)
- Colour grading: apply ACES Filmic tone mapping with calibrated exposure and subtle warm-key / cool-shadow balance matched to each district's palette (I #2E6F73, II #3B5E8C, III #8C6A3E, IV #7A3E48, V #3F6E52) without crushing dark slate or blowing out light paper plaques.
- Procedural instancing: batch repeated architectural elements (cloister balusters, gallery chairs, lantern posts, shelf brackets, foliage tufts, floor tiles) via THREE.InstancedMesh with deterministic seeded variation in yaw, scale, and tint so draw calls stay low and rows never look copy-pasted.
- Procedural PBR textures: generate cached offscreen-canvas albedo, roughness, and bump/normal maps (wood grain fibers, honed limestone pores, brushed brass micro-streaks, woven canvas weave) with proper repeat wrapping and anisotropy scaled by Low / Balanced / High quality tier.
- Selective emissive bloom & soft volumetric light shafts: apply restrained thresholded bloom strictly to true emitters (filament bulbs, star/laser cores, glowing indicators—never washing out walls or text) on High tier (clean fallback on Balanced/Low), plus soft depth-faded additive dust/light cones beneath skylights and pendant lamps with userData.outlineParameters = { visible: false } so sky and shaders never pick up navy ink artifacts.
- Zero gradient banding (smooth anti-stripe dithering): add subtle triangular/interleaved-gradient noise dithering inside custom sky domes, wall wash shaders, and CSS backdrop gradients so 8-bit displays render smooth transitions with zero visible stripes.
- Preserve every existing 3D invariant: k.occluders on overhead roofs, cyl() horizontal rods at y - length / 2, never read mesh.material.userData inside a ticker (keep uniform arrays), draw both sides with ink lines off on open models, and keep all grounded props seated flush.

4. Verification Gate
- Rebuild the 3D bundle if engine files change (NODE_DIR=<scratch> bash scripts/build_lll3d.sh), run python3 scripts/rebuild_all.py alone, test muted-by-default sound toggle, smooth gradient bands, instanced meshes, and contrast (>= 4.5:1 with !important paper ink on light cards and pressed buttons) in Playwright at 1280px and 375px (0 JS errors, 0 CSP violations, 0 horizontal overflow, prefers-reduced-motion stillness verified), update handoff.md, and report.

Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and all files under .claude/agents/ (including the 4 Ruflo Ai Team agents and the 10 workflow agents) in full before editing. Configure model-tier routing in Ruflo Ai Team so only complex architectural, synthesis, and hard debugging tasks run on the top model (Claude Opus 5.6 / inherit when the parent session is Opus), while routine, bounded, and mechanical tasks route to lighter, lower-cost models supported by this Claude Code environment. Do not create any new wings, do not add any "bonus" or "+1" labels anywhere, keep the existing council setup intact, stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. Three-Tier Model Routing (Check Valid Model IDs First)
Verify the exact model aliases accepted by this Claude Code installation (for example haiku, sonnet, and opus / inherit) before writing any agent frontmatter so zero subagent spawns fail with an invalid model ID. Route each role to the lowest tier that still delivers full accuracy:
- Fast / low-cost tier (haiku): deterministic lookups, path/link checks, slot/ledger counting, HTTP 429 retry loops, duplicate-stem checks, and concise status summaries:
  - bookkeeper (ledger counts, row deduplication, manifest totals)
  - front-desk (wing routing, template formatting for lazerlearninglab@gmail.com)
  - estimator (byte sizes, shard thresholds, runtime estimates)
  - follow-up (queue tracking, retry lists, review flags)
  - report-builder (short summaries compiled strictly from verified tool outputs)
- Balanced / mid tier (sonnet): structured evidence collection, isolated room/shard builds, licence/URL audits, question-bank checks, and sequential test execution:
  - researcher and collector (Wikidata mul + en SPARQL, P18 open-licence checks, Firecrawl Wikipedia reads with 62-65 s backoff on HTTP 429 and unchanged user agent)
  - builder (isolated room3d-*.js, *-data.js, lazy-loaded JSON/JS shards, scripts/t54/pages/<page>.json)
  - verifier (sequential rebuild_all.py, split slot checks, reach.js with ?gl=force, room_accept.js at 375px, 1280px/375px Playwright checks)
  - deal-checker (licence allowlist, official outbound URLs, APA 7th edition citations)
  - grant-hunter (open-access museum APIs and public-domain collections)
  - trainer (Study Room flashcards, 40-question Exam Hall papers, 8 Google Form banks)
- Top tier (inherit / Opus 5.6): cross-system architecture, tricky 3D shader/geometry bugs, conflicting-source resolution, final council sign-off, and single-writer integration into shared files (data.js, scripts/t54/brief_ledger.py, shared manifests, handoff.md):
  - team-coordinator
  - right-hand

2. Token-Saving Rules Inside team-coordinator
- Pass only exact file paths, brief line ranges, and target acceptance criteria to each worker instead of pasting full transcripts or unrelated files.
- Never run a subagent for a single quick grep or one-file read that costs less to inspect directly.
- Escalate a haiku or sonnet task up one tier only after a concrete failed check or conflicting source, never preemptively.
- Keep strict single-writer ownership and never run python3 scripts/rebuild_all.py beside a page sweep or 3D check on this 4-core host. Fall back cleanly to local role helpers using the same model tiers if the remote ruflo-ai-team proxy still returns 403.

3. Verification Gate
- Print a compact routing table (agent file, assigned model tier, effort setting, owned file scope), confirm valid frontmatter on all 14 agent files under .claude/agents/, run one read-only smoke test on a low-tier agent and a mid-tier agent, update handoff.md, and report.
