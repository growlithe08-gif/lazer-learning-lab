# T21 design council: blind peer review and the Chairman's ruling

Date: 15 December 2026. Scope: the T21 brief (Blender toy-diorama reform, campus walk and map, plinth masters with
dialogue, release). Most of T21 had already been built and tested when the council was asked for, so the council
reviewed that build against the brief and ruled on what to change before release. The five positions were written
in one session; the blind review strips the role names and has each position answer the others as anonymous text.

Measured facts the council worked from:

- 952 Blender models (500 zoo, 269 fossil, 183 machine) rendered at 6 angles, plus a stride frame for animals; 147
  characters at 5 frames plus a portrait. New assets: 1,255 files, 34 MB. The T20 zip was 42 MB.
- Model audit (qa/blender/t21/meshy-audit.json): render triangles median 3,904 to 7,572 per group, maximum 9,088;
  none over 15,000. Every model carries base colour, roughness and metal. 90 models sit above the floor on purpose
  (whales, fish, sharks, bats, mounted fossil casts); none sinks into it.
- Renders took about 2 h 50 min on 4 CPU cores. No Meshy API key, no GitHub remote, and no Unreal Editor exist in
  this sandbox.

## Submissions

**A.** What breaks. The zip grows by about 34 MB, to roughly 76 MB; if every creature sheet loaded with the page,
phones would stall on the zoo's 500 exhibits. A second full render pass would cost about three more hours and
could still fail mid-run. The plinth sits inside 148 different page layouts, and one bad margin overflows at 375 px.
A QA check written against old data ("MotoGP 2010 not marked") now fails because the data improved; checks like this
must follow the data, not freeze it.

**B.** First principles. Cohesion comes from three shared things, not from polygon detail: one material (matte clay,
roughness 0.45 to 0.85), one light (warm key, cool fill, contact shadow) and one camera language (3/4 view, the same
lens for every exhibit). Reuse means one source per thing. A character is one Blender model, from which the walking
sheet and the portrait are both cut, and the same holds for the zoo still and its turntable. Any second drawing path
for the same subject is a cohesion bug.

**C.** Upside. The masters are the best discovery device the Lab has: each knows its room, and the Study Room
master can compare wings. On the campus, a master who notices you, waves and steps aside makes the walk feel
inhabited. "Recommend what to explore next" should name a real room in the same wing, so curiosity turns into a
click, not a dead end.

**D.** A first-time visitor. "Mini City Map" and "Floating Island" no longer match what I see. A character who
keeps pacing over the text I'm reading is distracting. A quiet "Hello! Tap me to talk." is clear. On a phone the
dialogue must not cover the options I need to press, and Esc or a close button must always work. Masters that
wander off when I walk up to them would be confusing.

**E.** Execution. Ship what is rendered; do not re-render. Gate the release on Playwright at 1280 and 375 across
index, city-walk, city-isometric, hangar, animals, fossils, study-room and one room per wing, with 0 errors, 0
overflow, no Docent/Beam overlap and a working first dialogue option; then rebuild_all --checks, the 26-check QA,
the frozen hashes, one local commit and the zip.

## Blind peer review

- On A: B agrees on bloat but notes that the sheets load only when a modal opens, so the page weight is unchanged.
  E accepts the zip size as the cost of the brief. D asks that nothing new loads until the visitor asks.
- On B: A warns that "one source" fails where a fallback exists. Without WebGL the old drawn sprite must still
  appear, and it must also be the Blender still. C agrees and adds that the campus explorer should come from the same
  figure kit.
- On C: A objects to free campus wandering because it risks overlaps and walking into lamps. E accepts wandering
  only inside a small radius with the same collision rules as the explorer. D wants masters to stop when the
  visitor comes near.
- On D: B agrees that renamed rooms must be renamed everywhere: titles, the cast data and the header links. E asks
  for the reduced-motion path to be tested, not assumed.
- On E: A adds two gates, a check that the master hit-boxes stay clickable while they move and a model-budget
  audit. C asks that the Study Room's cross-wing path is tested, not only a single room.

## The Chairman's ruling (locked rules for Part B)

1. **No second render pass.** Ship the 952 models and 147 characters as rendered. Model budget, as Meshy sets it for
   web assets: at most 15,000 render triangles a model, PBR material on every part, the base on the floor unless
   the animal swims or flies or the cast is mounted. The audit is kept in qa/blender/t21/meshy-audit.json.
2. **One source per subject.** Character sheet and portrait come from one Blender model. The zoo still, the turntable
   and the no-WebGL fallback use the same Blender sheet. Nothing new loads until a modal or the campus is opened.
3. **Masters run one State Tree:** Idle, then Greet, Patrol, Talk and Yield.
   - On the plinth, Patrol is a few steps along the plinth top and back. Talk is a calm nod while the master's own
     conversation is open. The other master waits; after the talk both yield back to place and bow. Greet has a
     cool-down.
   - On campus, Patrol stays within 0.4 of home under the explorer's own collision rules. Masters stop when the
     visitor comes within 0.9. Yield means stepping aside when the visitor walks straight at them, and walking
     home after a talk.
   - Secondary motion is a damped lean spring (stiffness 60, damping 9, at most about 5 degrees).
   - Under reduced motion nobody moves, and the states only decide facing.
4. **The dialogue tells the stage what happens.** The dialogue box sends one open/close event that the plinth and the
   campus both use; nothing polls the page.
5. **Names follow the build.** "Campus Walk" and "Campus Map" everywhere. QA checks follow the data: the MotoGP check
   now asserts sourced 2010 results and the one unmatched 2012 rider.
6. **Release gates:** Playwright at 1280 and 375 (pages listed under E, plus the Study Room cross-wing path and the
   reduced-motion campus) with 0 JS errors, 0 horizontal overflow, 0 .jpg files in the zip, no Docent/Beam overlap
   and working dialogue options. Then rebuild_all --checks, the 26-check QA, the 7 frozen hashes, one local commit
   (no remote exists), and the zip with index.html at its root.
7. **Out of this release:** a Meshy cloud pass (no API key), GitHub push or PR (no remote; the GitHub connector did
   not connect), Unreal Editor work (no editor in the sandbox). The State Tree and Control Rig ideas are applied in
   the web code instead.
