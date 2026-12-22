# T33-P2 Design Thinking record and council ruling

Hierarchy: Beam (Chief Guide) → 5 District Deans → 21 Wing Directors → Room Curators.

## 1. Empathise
Visitors are families and curious readers who arrive on any page, often from search, often on a phone. They need to know where they are, what this room answers, and where to go next. Pain points seen in screenshots before P2: wing labels that disagreed with each other, a dark Arts curtain that cut to bright pink, a greeting toast covering text on phones, and rooms that listed only some of their siblings.

## 2. Define
"A visitor on any page can tell in one glance which district and wing they are in, why the room is worth their time, and how to reach every other room of that wing, without anything covering the content."

## 3. Ideate
- A single campus map (scripts/campus_map.py) that every label, hook panel, entrance and 3D campus is generated from.
- A curiosity hook (one sourced fact plus a question) at the top of every wing and room.
- Wing entrance scenes that end on the wing's own dark tint, so the colour hands over to the room instead of cutting.
- The Director and the full room list on entry; previous / next inside the wing.

## 4. Prototype
Built in P2: 5 districts and 21 wings, 165 rooms indexed, room-hooks.js with 143 hooks, wing-entry.js hook panel, wing-scenes.js end tints, Blender re-render of the campus hero, Campus Walk and Campus Map, and four new rooms (Psychology Lab, Arcade Hall, Global Brands, Destinations) plus the World Museum antiquities section.

## 5. Test: five-member blind council
Each member saw the same 20 screenshots (10 pages × 1280 / 375) and the source, without the others' reports.

| Member | Lens | Score |
|---|---|---|
| 1 | First-visit experience | 6/10 |
| 2 | Visual identity and colour harmony | 6/10 |
| 3 | Accessibility and mobile | 5/10 |
| 4 | Editorial accuracy | 6/10 |
| 5 | Wayfinding and information architecture | 5/10 |

Three members independently found the same top defect: the Psychology Lab and Arcade Hall hook panels named Wing 16 (Conquerors) with a military historian. Cause: both pages were generated from the conquerors.html template after build_campus had synced `data-lab-wing`, so they kept `16`.

## Chairman ruling

### Fixed in P2
1. Wrong wing on two rooms: rebuilt; build_campus.py now fails the build if any page's `data-lab-wing` disagrees with campus_map. (Members 1, 2, 5)
2. Eyebrow wing numbers on 33 pages now follow campus_map (Anatomy and Conditions → 11, F1 / MotoGP / rally / Tour de France → 19, Airports → 12, Alliances → 21, Animals → 03, Continental Hall → 06), and 23 rooms that lacked museum-room-index.js now load it, so the header shows the room instead of "The Grand Atrium". (Member 5)
3. Every unsupported sentence Member 4 listed was rewritten to what the Wikipedia summary says: four hooks, five illusion explanations, the lab and arcade ledes, the "golden-age" filter label, the "fighting boom" meta, and the McGurk heading. The Stroop test now compares neutral XXXX strings with clashing words, matching the source's definition. (Member 4)
4. Checker-shadow drawing redrawn in Adelson's layout: A is a dark square in light, B a light square in the cylinder's shadow, both exactly rgb(120). The page states the two values and would show both numbers if they ever differed. (Member 4)
5. No automatic curator greeting on phones; bottom padding reserved for the fixed controls. (Members 1, 3)
6. Welcome plinth moved from violet (#3a3350 / #2a2540) to navy (#2a3550 / #1b2338). Sliders use the house gold. (Member 2)
7. Sixteen room dioramas (15 competition rooms and Sports Simulation Arena) re-saved or re-rendered with transparency, removing the black box. (Member 2)
8. 44 px tap targets for room link pills, table sort buttons and the hook breadcrumb; the Destinations tables are focusable, labelled scroll regions; the Campus Walk "Jump to" select no longer overflows on phones. (Member 3)
9. Hook panel now shows "Room NN of MM in Wing NN" and links to the previous room, next room and wing entrance. (Member 5)
10. Stroop colours darkened for contrast (yellow #8a6500), "Done" in navy instead of a gold tick, and the intro says it is a visual test. Checker labels drawn at 30 px. (Member 3)
11. "Nine Wing Directory" renamed "21-Wing Directory". (Member 5)

### Referred to the owner for P3 decisions
- Breadcrumb as Grand Atrium › District › Wing › Room in the header (the hook panel already shows District › Wing).
- Hook panel above the diorama on phones (Member 1) versus diorama first (current).
- Grouping Wing 06's 36 rooms by sport inside the room list.
- Shorter navigation name for the World Museum gallery ("Masterworks Gallery") while keeping the full title on the page.
- One headline type system per room hero (Members 2, 8: duplicated titles).
- "City Walk" in the header versus "Campus Walk" in the hero.
- Lab Induction modal length on the index (Member 1).
- "On this page" chip colour per district instead of sky blue (Member 2).
