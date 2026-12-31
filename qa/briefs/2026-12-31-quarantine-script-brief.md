# Brief received 31 December 2026, to start only after the weekly reset

The user's wording, unchanged.

---

Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and scripts/build-photo-manifest.py in full before editing. Build a safe, opt-in local cleanup script (scripts/t54/quarantine_unused.py) that identifies unreferenced .jpg files and superseded audit logs inside the extracted project folder and moves approved items into a reversible _quarantine/<YYYY-MM-DD>/ folder (never permanently deleting files on disk). Do not create any new wings, do not add any "bonus" or "+1" labels anywhere, stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. Hard-Protected Allowlist (Never Flagged, Never Moved)
Build an explicit protection gate checked before any file can become a candidate:
- All root HTML, CSS, JS, JSON, SVG, and hosting/config files (_headers, netlify.toml, sitemap.xml, robots.txt, policy.html, terms, privacy, cookies, data.js, handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, .vscode/).
- Every file referenced statically OR dynamically via template patterns across HTML, JS, CSS, Python, and manifest files (including lazy-loaded shards such as faith-tree-*.js, faith-texts-*.js, comic-cast-*.js, book-cast-*.js, assets/3d/*.glb, assets/t16/room/*.webp, assets/t21/cast/*, and every slot in the expected photo manifest, normalized case-insensitively so uppercase .JPG mismatches are flagged as rename candidates rather than unused).
- Legacy data files still feeding quizzes or shared tools listed in handoff.md (such as phys-crust-elements-data.js, phys-thermal-conductivity-data.js, phys-heat-capacities-data.js, phys-refractive-indices-data.js, phys-si-units-data.js, phys-particles-data.js, winners-nobel.js, scale-art.js, and assets/t23/scale).
- Active scripts under scripts/t35 through scripts/t54, active tools under qa/tools/, and all brief files under qa/briefs/.

2. Only Two Narrow Candidate Buckets
- Bucket A (Unreferenced raster photos): .jpg / .jpeg / .png files inside photo folders that match zero static references, zero dynamic slot templates, and zero case/extension mismatches (never touching assets/t16/room/*.webp banners).
- Bucket B (Superseded dated audit outputs): old temporary audit reports and screenshots under qa/ whose timestamp is strictly older than the latest verified report of the exact same prefix (always keeping the newest report of each audit type plus handoff.md).

3. Safe Modes & Verification Gate
- Default mode is --dry-run (prints every candidate path, size, bucket, and reason, and writes _quarantine/plan.json without moving a single byte).
- Require explicit --apply --quarantine to move candidates into _quarantine/<YYYY-MM-DD>/ preserving relative paths alongside a restore manifest (_quarantine/<YYYY-MM-DD>/restore.py) that puts every file back in one command. Never call os.remove or shutil.rmtree on user files.
- Test scripts/t54/quarantine_unused.py against a temporary synthetic directory covering: protected quiz data file, dynamic template slot, uppercase .JPG mismatch, truly unreferenced .jpg, newest audit report (kept), and superseded older audit report (quarantined and restored). Remove the temporary directory afterwards, run python3 scripts/rebuild_all.py alone, update handoff.md, and report.
