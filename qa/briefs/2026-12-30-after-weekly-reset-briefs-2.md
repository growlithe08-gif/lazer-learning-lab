# Second set of briefs received 30 December 2026, to start only after the weekly reset

The user's wording, unchanged.

---

These as well

Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, netlify.toml, _headers, scripts/t54/stage_open_photos.py, and scripts/t54/check_live_updates.py (or create it if not yet written) in full before editing. Add responsive phone-vs-laptop landing framing, VS Code task definitions for the local update and photo-staging scripts, and a build-generated sitemap.xml + robots.txt for Netlify hosting. Keep all 21 wings in unbroken ascending room order with zero "bonus" or "+1" labels anywhere, keep the plain-language notice ("models and animations are toy-style interpretations and not 1:1 with real life") on plaques and footers, stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. Phone App-Style Feed vs. Calm Laptop Landing
- On narrow screens (max-width: 768px), frame the landing discovery view as a calm, vertical snap-scrolling single-card deck (one room card per viewport with short title, wing badge, one-line core idea, and 44px+ "Quick look" and "Enter room" buttons) plus a compact bottom bar (Explore, Search, Map, Saved) respecting env(safe-area-inset-bottom). Disable scroll snapping under prefers-reduced-motion: reduce.
- On desktop/laptop screens (min-width: 1024px), open calmly onto the search bar, a single "Surprise room" button, and the 5 campus districts (expanding into the 21 wings in ascending order) so the initial viewport is never crowded with hundreds of room links at once.
- Clicking any room card opens the 2-3 line summary sheet first before entering the 3D hall, with Escape/close focus return and >= 4.5:1 contrast (!important paper ink on light cards and pressed buttons).

2. VS Code Tasks & Netlify Publish Exclusion
- Add .vscode/tasks.json inside the existing project workspace with named manual tasks for:
  - Checking staged live updates (python3 scripts/t54/check_live_updates.py)
  - Dry-running Wikidata P18 open-licence photo staging (python3 scripts/t54/stage_open_photos.py --dry-run)
  - Running the full local site rebuild (python3 scripts/rebuild_all.py)
- Ensure netlify.toml publishes only the built site output and excludes staging-photos/, qa/, scripts/, and .vscode/ from public deployment while keeping existing security headers intact (zero 'unsafe-eval').

3. Sitemap & Robots Generation
- Add scripts/t54/build_sitemap.py wired into scripts/rebuild_all.py to emit sitemap.xml and robots.txt from the canonical ascending room manifest (root, all 21 wing pages, policy.html, and every public room HTML page; zero staging, QA, or test pages). Read the production origin from a single config constant or SITE_URL environment variable (defaulting to a clear placeholder origin documented in handoff.md until the owner sets their live Netlify URL).

4. Verification Gate
- Run python3 scripts/rebuild_all.py alone, validate sitemap.xml as well-formed XML with zero duplicate or broken local paths, test phone (375x812) and laptop (1280x800) landing layouts in Playwright (0 JS errors, 0 horizontal overflow, 0 CSP violations, reduced motion respected), update handoff.md, and report.
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the root landing page plus shared navigation/3D boot scripts in full before editing. Build the dedicated phone experience for narrow touch devices without creating any new wings, without adding any "bonus" or "+1" labels anywhere, keeping all 21 wings in unbroken ascending room order, keeping the plain-language notice ("models and animations are toy-style interpretations and not 1:1 with real life") on plaques and footers, stamping updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leaving terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. How We Ensure a Phone Gets the Phone Version (Accurate Capability Detection)
- Never rely on fragile User-Agent string sniffing alone (which misclassifies tablets, privacy browsers, and desktop-site toggles).
- Resolve the active profile in one shared helper (window.LLL_DEVICE_PROFILE) combining:
  - Viewport and pointer media queries: (max-width: 768px) and (pointer: coarse) / (hover: none).
  - Hardware signals when exposed by the browser: navigator.deviceMemory (e.g., <= 4 GB), navigator.hardwareConcurrency (<= 4 cores), and WebGL RENDERER string (catching software renderers and low-tier mobile GPUs), plus navigator.connection?.saveData when present.
  - Explicit user override stored in localStorage (Auto / Phone View / Laptop View and Low / Balanced / High 3D quality) so anyone on a small laptop or large tablet can switch manually at any time.
- Re-evaluate cleanly on orientationchange and matchMedia change listeners without reloading mid-interaction or breaking Back/Forward scroll restoration.

2. What Differs on Phone and Why
- Single-card vertical discovery feed (scroll-snap-type: y mandatory, disabled under prefers-reduced-motion: reduce): shows one room at a time (transparent room model preview, wing badge, short choppy title, one-line core idea, and two 44px+ buttons: "Quick look" and "Enter room"). Why: dumping hundreds of room cards onto a 375px screen causes scroll fatigue, whereas one focused card per swipe gives effortless discovery.
- Thumb-zone bottom navigation bar (Explore, Search, Map, Saved) with env(safe-area-inset-bottom) padding and viewport-fit=cover. Why: top corners are awkward to reach one-handed on modern phones.
- Click-to-preview bottom sheet before entering any 3D hall (2-3 short lines, key topics, explicit "Enter room" button, swipe-down or Escape close with focus return). Why: prevents accidental heavy WebGL loads on mobile data when a visitor only wanted to check what a room covers.
- Conservative 3D defaults on phone (defaulting Auto quality to Low or Balanced based on deviceMemory/cores, capped devicePixelRatio <= 1.5, lazy-loaded data shards, and touch controls >= 44px x 44px). Why: protects battery, heat, and WebGL context stability on phones.

3. Step-by-Step Execution Order
1. Add the shared capability helper and localStorage override switcher first so both CSS (data-lll-view="phone") and 3D boot read one source of truth.
2. Build the snap-scrolling phone card deck, bottom navigation bar, and 2-3 line preview sheet using explicit classes and !important paper ink (>= 4.5:1 contrast on light paper cards and pressed buttons; text inside grid cells wrapped in <span>).
3. Wire conservative DPR cap and Low/Balanced Auto quality defaults into the 3D boot path without changing any room geometry, grounding, or camera rules (k.occluders on overhead roofs, cyl() horizontal rods at y - length / 2, no mesh.material.userData reads inside tickers, userData.outlineParameters = { visible: false } on custom ShaderMaterials, both sides with ink lines off on open models).
4. Serve locally on 127.0.0.1:8798, run python3 scripts/rebuild_all.py alone, test in Playwright under emulated mobile profiles (375x812 coarse pointer, 390x844 touch, and prefers-reduced-motion: reduce), verify reach.js alone with ?gl=force&gfx=low&season=off#<canvasId> and room_accept.js at 375px (0 JS errors, 0 CSP violations, 0 horizontal overflow, intact .ss-fig .hg-plate frames), update handoff.md, and report.
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the root landing page plus shared navigation/3D boot scripts in full before editing. Build the dedicated laptop and desktop experience for wider fine-pointer systems without creating any new wings, without adding any "bonus" or "+1" labels anywhere, keeping all 21 wings in unbroken ascending room order, keeping the plain-language notice ("models and animations are toy-style interpretations and not 1:1 with real life") on plaques and footers, stamping updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leaving terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. How We Ensure a Higher-End Laptop Gets the Higher-End Version (Accurate Capability Detection)
- Share the exact same window.LLL_DEVICE_PROFILE resolver rather than branching on User-Agent strings.
- Select data-lll-view="desktop" when (min-width: 1024px) and (pointer: fine) / (hover: hover) match (unless the user manually picked Phone View in the switcher).
- Gate High 3D graphics automatically only when real hardware capability checks pass: navigator.deviceMemory >= 8 (when reported), navigator.hardwareConcurrency >= 6, non-software WebGL RENDERER (excluding SwiftShader, llvmpipe, and basic fallback renderers), and saveData !== true. Fall back gracefully to Balanced when a wide laptop uses integrated/low-memory graphics or a software renderer, while still letting the user pick High / Balanced / Low manually in localStorage.
- Add a lightweight runtime frame-time guard during the first few seconds inside a 3D hall: if sustained frame time exceeds ~50 ms (< 20 fps) under Auto High, step down quietly to Balanced with a subtle non-blocking note rather than stuttering.

2. What Differs on Laptop/Desktop and Why
- Calm, uncluttered opening screen: show a quiet top header, global search bar, a single "Surprise room" button, and the 5 campus districts (expanding cleanly into the 21 wings in ascending order instead of dumping hundreds of room links onto the first viewport). Why: gives wide-screen visitors immediate orientation without visual overload.
- Calm 380-440 ms wing-entry threshold transition (GPU-composited opacity and gentle 1.0 -> 0.985 settle with a material-palette placard showing Wing XX, title, and ascending room count; instant 0-100 ms cross-fade under prefers-reduced-motion: reduce, plus pageshow/popstate scroll restoration). Why: reinforces the feeling of stepping from one museum wing into another without jarring jumps.
- Click-to-preview room card before entering (2-3 crisp lines, key topics, explicit "Enter room" button, Escape close with focus return) paired with full keyboard navigation (click-free WASD/arrow walk, Shift to run, drag-orbit, scroll-zoom, Q/E rotate, Reset Camera) and richer High-tier lighting/shadow/texture scaling (DPR up to 2.0) when hardware passes the check. Why: takes advantage of precision mouse/keyboard control and desktop GPU headroom while keeping navigation calm.

3. Step-by-Step Execution Order
1. Extend window.LLL_DEVICE_PROFILE with the fine-pointer desktop tier check, software-renderer exclusion, and Auto runtime frame-time step-down guard.
2. Build the calm 5-district opening view, single "Surprise room" action, 21-wing ascending expansion, 380-440 ms wing-entry placard, and click-to-preview room card (explicit classes with !important paper ink >= 4.5:1 contrast on light paper cards and pressed buttons; grid-cell text wrapped in <span>).
3. Wire High/Balanced/Low DPR and lighting scaling into the shared 3D engine while preserving every room invariant (k.occluders on overhead roofs, cyl() horizontal rods at y - length / 2, no mesh.material.userData reads inside tickers, userData.outlineParameters = { visible: false } on custom ShaderMaterials, both sides with ink lines off on open models).
4. Serve locally on 127.0.0.1:8798, run python3 scripts/rebuild_all.py alone, verify desktop profiles in Playwright (1280x800 and 1440x900 fine pointer, verifying that software WebGL selects Balanced under Auto rather than falsely claiming High, while manual High toggle persists across reload), confirm 0 JS errors, 0 CSP violations, 0 horizontal overflow, and intact .ss-fig .hg-plate frames, update handoff.md, and report.
Input-control gating (driven by pointer capability, not viewport width alone):
- Expose inputMode ("touch" when pointer: coarse / hover: none matches, "pointer" when pointer: fine / hover: hover matches, overridable via localStorage) inside window.LLL_DEVICE_PROFILE and mirror it to data-lll-input="touch|pointer" on <html>.
- When data-lll-input="touch" (phones and touch-first tablets): mount a single left-thumb virtual joystick (44px+ hit target, touch-action: none, pointer capture, returning to zero on pointercancel/touchend) plus right-side drag-to-look and tap buttons; do not render WASD, Arrow, Shift, or Q/E keyboard keycap prompts anywhere in the DOM.
- When data-lll-input="pointer" (laptops and desktops, even in a narrow split-screen window): mount click-free WASD/arrow walking, Shift to run, drag-orbit, scroll-zoom, Q/E rotate, and Reset Camera; do not render or mount any on-screen virtual joystick or touch D-pad.
- On hybrid touch-screen laptops (both fine and coarse pointers available), default to "pointer" and switch cleanly only if the user taps the screen or selects Touch Controls in the switcher.
- Verify in Playwright with both coarse-pointer mobile (joystick visible, 0 WASD keycap badges) and fine-pointer desktop at both 1280x800 and 700x800 (WASD active, 0 joystick nodes visible).
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and scripts/t54/brief_ledger.py in full before editing. Resolve the open technical and factual gaps logged in handoff.md without creating any new wings and without adding any "bonus" or "+1" labels anywhere on the site. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

Plugins & roles to use:
- Ruflo Ai Team (team-coordinator as sole writer for shared manifests, data.js, scripts/t54/brief_ledger.py, and handoff.md; researcher verifying summary-only lines via Wikidata mul + en and Firecrawl Wikipedia tool with 62-65 s backoff on HTTP 429 and unchanged user agent; builder fixing isolated data/script files; verifier running sweeps sequentially on this 4-core host; use local role helpers if the remote proxy returns 403).

1. Finish Pending Full-Site Sweep (T98-T99)
- Run pw_all.js sequentially in three parts within this same reply at 1280px and 375px covering every page (including T98's seven added sports in Simulation Arena and T99's People Registry and Lost Days). Confirm 0 JS errors and 0 horizontal overflow.

2. Close Open Data & Ledger Gaps in handoff.md
- Complete the second-reader check on cards from T86-T90 and T92-T97 that were previously flagged as unchecked or summary-only; reword or omit any claim not confirmed by a readable source rather than guessing.
- Rebuild the comics catalogue from the already-fetched article openings so missing first-appearance dates on the world and shonen shelves are filled where confirmed (omitting blank fields cleanly).
- Add explicit note/filter wiring in People Registry for the 3,170 entries without birthdays and 205 pre-1926 entries without death dates so timeline totals state exact counted sample sizes openly.
- Resolve the brief-ledger note on brief wing 19 Room 10 (Media, Information Literacy and Archival Preservation) by ensuring its companion entry text matches its heading cleanly, and keep existing finished rooms merged rather than overwritten where later briefs repeat a topic.
- Flag any room still needing external human review (first-aid.html, cpr-physics.html, medicines.html, bodywork.html) inside handoff.md without inventing clinical claims.

3. Verification Gate
- Run python3 scripts/rebuild_all.py alone, then qa/check-no-public-slots-dom.js 8798 in four split parts, update handoff.md with exact verified counts, and report.
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, exam.html, study-room.html, and the question-bank modules in full before editing. Build an 8-version Exam Form system linked to the owner's Google account (lazerlearninglab@gmail.com) covering General (all 21 wings), the 5 Campus Districts, targeted Wing quizzes, and targeted Room quizzes, collecting quiz responses strictly without collecting respondent email addresses. Do not create any new wings and do not add any "bonus" or "+1" labels anywhere. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave locked date stamps untouched.

1. Eight Distinct Form Versions (Exported Question Sets + One-Click Google Apps Script)
- Because local CLI tools cannot authenticate directly into Google Drive, generate:
  1. qa/forms/exam-forms-bank.json containing 8 distinct, non-overlapping quiz versions drawn strictly from verified site datasets (respecting the eight-rule profile naming standard and omitting birth names of transgender and non-binary people):
     - Form 01: General Museum Exam — Balanced Mix Across All 21 Wings
     - Form 02: District I Exam (Astronomy, Physics, Chemistry, Maths & Earth)
     - Form 03: District II Exam (Wildlife, Fossils, Human Body & Health)
     - Form 04: District III Exam (Computing, Invention, Engineering & Aviation)
     - Form 05: District IV Exam (Countries, History, Religions, Books, Comics & Table)
     - Form 06: District V Exam (Sports, Officials, Music, Arts & World Order)
     - Form 07: Wing-Targeted Exam (with a required dropdown letting the visitor select any of Wing 01 through Wing 21 and routing via Google Forms section branching to that wing's questions)
     - Form 08: Room-Targeted Exam (with a dropdown selecting from core rooms across the ascending manifest and routing to that room's targeted questions)
  2. scripts/t54/create_exam_forms.gs (Google Apps Script for the owner to run once while signed in as lazerlearninglab@gmail.com): creates all 8 Google Forms as quizzes (form.setIsQuiz(true)), explicitly calls form.setCollectEmail(false) and form.setRequireLogin(false) so responses are recorded without collecting email addresses or forcing sign-in, sets point values and answer keys, and logs the 8 live responder URLs as JSON ready to paste into exam-forms-config.js.

2. Exam Hall Integration (exam.html)
- Add a clean selector on exam.html letting visitors choose General, District (I-V), Wing-targeted (01-21), or Room-targeted Google Form mode, reading live URLs from exam-forms-config.js (when a URL slot is not yet pasted by the owner, display a clear local setup note and keep the existing in-page 40-question Exam Hall simulator working offline with zero broken links).
- Keep light paper cards and pressed buttons at >= 4.5:1 contrast with explicit classes and !important paper ink, 44px+ tap targets at 375px, and text inside grid cells wrapped in <span>.

3. Verification Gate
- Run python3 scripts/rebuild_all.py alone, validate qa/forms/exam-forms-bank.json for zero duplicate stems and zero blank answers, test exam.html at 1280px and 375px (0 JS errors, 0 horizontal overflow, 0 CSP violations), update handoff.md with the 3-step owner activation note for lazerlearninglab@gmail.com, and report.
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, policy.html, and _headers / netlify.toml in full before editing. Build structured, client-side request forms for content removal, factual correction, attribution/licence update, and privacy/name-display requests that compose a pre-filled email addressed to lazerlearninglab@gmail.com when the visitor clicks Send. Do not create any new wings and do not add any "bonus" or "+1" labels anywhere. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave locked date stamps untouched.

1. Structured Request Composer (No Backend Secrets, Zero Silent Data Collection)
- Mount a clean request drawer/section linked from policy.html and room footers with a Request Type selector:
  - Factual or date correction
  - Content, photo, or citation removal request
  - Copyright, licence, or attribution update
  - Name display or privacy request
- Include structured template fields:
  - Sender's reply email address (validated client-side and included inside the formatted message body so the owner knows where to reply)
  - Page URL / room title / card or slot ID
  - Exact quote or item to review
  - Requested change or reason for removal
  - Supporting source URL or APA 7th edition reference (optional)
  - Good-faith accuracy confirmation checkbox
- When the visitor clicks Send:
  1. Generate a clean, standardized plain-text message body with a clear subject line ([Lazer Learning Lab] <Request Type> — <Room/Page>).
  2. Provide a primary Gmail compose action (https://google.com..., opened safely with rel="noopener noreferrer") alongside a standard mailto:lazerlearninglab@gmail.com fallback and a one-click "Copy formatted request" button (so visitors who do not use Gmail in the browser can still send immediately, explaining plainly that clicking Send opens their email composer rather than silently posting to a server).

2. Security, Contrast & Verification Gate
- Never interpolate unsanitized user text into innerHTML (use textContent and encodeURIComponent strictly). Keep existing CSP intact (zero 'unsafe-eval').
- Style form fields, labels, and pressed buttons with explicit classes and !important paper ink (>= 4.5:1 contrast) and 44px+ touch targets at 375px.
- Serve locally on 127.0.0.1:8798, run python3 scripts/rebuild_all.py alone, test all four request templates and URL encoding in Playwright at 1280px and 375px (0 JS errors, 0 horizontal overflow, 0 CSP violations), update handoff.md, and report.
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, policy.html, station-michelin-guide.js, and room data modules across the site in full before editing. Update policy documentation to reference widely recognized international frameworks and APA 7th edition citation standards rather than anchoring policy language to a single country's domestic law, and rebalance rooms (such as Michelin) where Singapore examples outweigh comparable global regions. Preserve the exact phrase "Republic of Singapore" wherever country-name entries appear in the 195-country dataset, and leave "names read 9 December 2026", the Dec 9 changelog order, the 195-country research, and "Read 23 December 2026" source dates untouched. Do not create any new wings and do not add any "bonus" or "+1" labels anywhere. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES).

1. Policy Framework & APA 7th Edition Citations (policy.html)
- Rewrite policy guidance in policy.html (keeping #project-contact set to lazerlearninglab@gmail.com, and checking existing legal pages without breaking locked historical stamps) around internationally recognized frameworks rather than single-country framing:
  - Universal Declaration of Human Rights (Article 19 information access and Article 27 cultural/scientific participation and authorial credit)
  - Berne Convention for the Protection of Literary and Artistic Works & Creative Commons (CC0, CC BY 4.0, CC BY-SA 4.0) attribution and notice-and-action removal principles
  - OECD Privacy Guidelines and widely adopted international data-minimization principles (explicitly noting that technical policy copy is informational and does not replace formal legal counsel in any visitor's jurisdiction)
- Standardize bibliographic and source citations in policy.html and room-dossiers.js helper formatters to APA 7th edition (Author/Organization. (Year, Month Day). Title. Site/Publisher. URL), preserving every existing source URL and "Read 23 December 2026" stamp intact.

2. Global Representation Balance Audit (Michelin & Cross-Room Check)
- Audit room-by-room example counts across Europe, East Asia, South Asia, Southeast Asia, the Middle East, Africa, the Americas, and Oceania so the host's location never skews coverage.
- In Michelin (station-michelin-guide.js and paired data files), rebalance examples so France, Japan, Italy, Spain, Germany, the United Kingdom, the United States, Mexico, Brazil, Thailand, Hong Kong/Macau, South Korea, and Singapore each receive proportional, verified edition-dated representation (omitting any unverified edition year cleanly rather than guessing).
- Apply the same proportional check to dining, religion, heritage, and emergency-guidance examples so global framing comes first and regional examples sit side by side on equal footing.

3. Verification Gate
- Run python3 scripts/rebuild_all.py alone, run qa/check-no-public-slots-dom.js 8798 on modified pages, inspect policy.html and Michelin cards at 1280px and 375px (contrast >= 4.5:1 with !important paper ink, 0 JS errors, 0 horizontal overflow, 0 non-photo 404s), log before/after regional balance counts in handoff.md, and report.
