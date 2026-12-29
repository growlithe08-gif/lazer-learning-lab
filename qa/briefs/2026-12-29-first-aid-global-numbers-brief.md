# First Aid: global wording and emergency-number switcher (29 December 2026)

Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the Wing 11 First Aid, CPR & AED Fundamentals room files plus their companion room files in full before editing. Replace Singapore-only emergency numbers inside step text, plaques, and graphic slideshow captions with global wording backed by a country/region emergency-number lookup (do not create any new wings, do not add any "bonus" or "+1" labels anywhere, leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched, stamp updates under Week of December 30, 2026 / 30 December 2026 / 2026-12-30 in data.js PATCH_NOTES, and stop after this run to report).

1. Global Step Copy & Slideshow Captions
- Replace every hardcoded "call 995" in universal CPR, AED, tourniquet, choking, FAST / BE-FAST stroke, seizure, burn, anaphylaxis, heart-attack, heat-illness, and poisoning steps and slideshow slides with "call your local emergency medical number" (inserting the currently selected country's verified medical number dynamically when a visitor picks a region).
- Cite international resuscitation bodies first (ILCOR consensus alongside regional councils including ERC, AHA, SRFAC, Resuscitation Council UK, and Australian and New Zealand Committee on Resuscitation), noting clearly where regional protocols differ slightly.

2. Country / Region Emergency Number Switcher (Reuse Existing 195-Country Data)
- Wire a compact searchable Country / Region selector at the top of the room (defaulting to "International / Local emergency number", with zero IP tracking or external geolocation calls) backed by verified medical/ambulance, police, and fire numbers (including Thailand 1669 medical / 191 police / 199 fire, Singapore 995 ambulance & fire / 999 police, EU / EEA 112, UK 999, US & Canada emergency services, Australia 000, New Zealand 111, Japan 119, South Korea 119, India 112 / 108, Malaysia 999, and Indonesia 118 / 119 / 112, cross-checked against official government sources and Wikidata mul + en labels; omit any unverified country field cleanly rather than guessing).
- Note plainly that 112 works on many GSM mobile networks worldwide and may redirect to local dispatch depending on the country and carrier.

3. Verification Gate
- Keep light paper cards, selector controls, and pressed buttons at >= 4.5:1 contrast with explicit classes and !important paper ink, 44px+ tap targets at 375px, and text inside grid cells wrapped in <span>.
- Serve locally on 127.0.0.1:8798, run python3 scripts/rebuild_all.py, run qa/check-no-public-slots-dom.js 8798 on the two Wing 11 pages, verify switching between International, Thailand, Singapore, UK, and US updates slideshow captions live with 0 JS errors and 0 horizontal overflow at 1280px and 375px, update handoff.md, and stop to report.
