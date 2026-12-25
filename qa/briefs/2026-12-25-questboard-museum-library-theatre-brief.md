# User brief, 25 Dec 2026 (word for word; search links on names removed)

Start with the Questboard rebuild first to clear the last 9-wing / 27-room mismatch, then go straight into the Louvre Museum, Admont Abbey Library, and Musicals theatre rebuild in the same plan.
Answers to Your Three Questions

1. Policy takedown contact: use a dedicated project alias (keep a single clearly marked project contact slot such as `corrections@[your-domain]` or the repo's GitHub Issues URL until I swap in my final inbox before launch — never a personal email or phone number).
2. Mercedes 2026 Constructors' total: use 736 points, matching Kimi Antonelli (442 pts) + George Russell (294 pts) from the official formula1.com 2026 Drivers' table (and update the season page where it reads 734 so both match).
3. Roster additions: yes — add Kareem Abdul-Jabbar to the NBA list (headline: Kareem Abdul-Jabbar; birth name inside card: Ferdinand Lewis Alcindor Jr.) and Dwayne "The Rock" Johnson to the wrestling list (headline: The Rock; legal name inside card: Dwayne Douglas Johnson), indexing both public and legal names in room search.

Execution Order

1. Rebuild `immersive-questboard.js` onto the live 5-district, 21-wing `campus_map` (keeping the Wing 19 Motorsport entrance and current campus wing numbering intact).
2. Rebuild the three walkable rooms next:
   * Museum (`gallery.html` / `gallery-museum.css`): Louvre-inspired glass pyramid arrival court descending into vaulted stone bays with selective spotlights across statues (noting original polychrome pigments), global paintings, and antiquities.
   * Library (`library-abbey.js` / `library-hall-scene.js`): Admont Abbey-inspired triple-bay ivory-and-gold barrel-vaulted hall with tall daylight windows, two-tier recessed bookcases, rolling ladders, and carved globe stands.
   * Musicals (`room3d-theatre.js` / `musicals-playbill.js`): lobby box office, tiered auditorium with seat-view preview and sunken orchestra pit, plus revolving turntable stage swapping the three craft scenes (kept separate from the Act I / Act II spoiler-toggled plot synopsis and Song-to-Story running order).
3. Log updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30), verify 0 JS errors, 0 horizontal overflow, and full flood-fill reachability at 1280px and 375px, run `python3 scripts/rebuild_all.py --checks`, commit and push to `main`, package a clean zip at the archive root, and update `handoff.md` before stopping to report.
