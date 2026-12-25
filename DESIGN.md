---
name: Lazer Learning Lab
description: A night-lit toy-museum diorama of 21 learning wings, in obsidian, navy and warm gold.
colors:
  ink-obsidian: "#070A14"
  ink-midnight: "#0B1021"
  ink-slate: "#141A2E"
  ink-raise: "#1B2342"
  museum-gold: "#D8B46A"
  gold-leaf: "#D4AF37"
  gold-soft: "#E8CF85"
  parchment: "#F5F2EB"
  muted-mist: "#BCC5DA"
  celestial: "#4A90E2"
  celestial-hi: "#8FBDF3"
  wing-07-lavender: "#D5C5FF"
typography:
  display:
    fontFamily: "Playfair Display, Georgia, Times New Roman, serif"
    fontWeight: 600
    lineHeight: 1.08
  body:
    fontFamily: "Instrument Sans, Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "JetBrains Mono, ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.08em"
rounded:
  inner: "10px"
  card: "14px"
  pill: "999px"
spacing:
  sp-1: "8px"
  sp-2: "12px"
  sp-3: "16px"
  sp-4: "24px"
  sp-5: "32px"
  sp-6: "48px"
  sp-7: "64px"
components:
  button-primary:
    backgroundColor: "{colors.museum-gold}"
    textColor: "{colors.ink-obsidian}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  button-ghost:
    backgroundColor: "{colors.ink-slate}"
    textColor: "{colors.parchment}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  card:
    backgroundColor: "{colors.ink-slate}"
    textColor: "{colors.parchment}"
    rounded: "{rounded.card}"
    padding: "24px"
  plaque:
    backgroundColor: "{colors.ink-midnight}"
    textColor: "{colors.gold-soft}"
    rounded: "{rounded.inner}"
    padding: "12px 16px"
---

# Design System: Lazer Learning Lab

## Overview

**Creative North Star: "The Night-Lit Toy Museum"**

The Lab is a museum after hours: dark obsidian and navy halls, warm gold lamps, and small handmade dioramas lit like exhibits in a case. Everything a visitor walks through is a toy-scale model, cartoonish rather than realistic, with clear shapes a child can read at a glance and enough detail that an adult keeps looking.

The page around the dioramas stays quiet. Text sits on calm dark surfaces, gold is a hairline or a lamp, never a flood, and motion confirms what the visitor did rather than performing for them. Depth comes from light, not from boxes inside boxes.

Rejected: neon gradients, violet in the Lab's own design, bouncy or springy overshoot, glossy glassmorphism, decorative watermarks, filler copy.

**Key Characteristics:**
- Obsidian and navy grounds, warm gold accents, parchment text.
- Dioramas lit by one warm key light from the upper left with cool bounce in the shadows.
- Every character, vehicle, animal and monument stands on a soft contact shadow.
- Motion is short, eased out, and switched off under reduced motion.

## Colors

A low-key night palette: deep blue-blacks with one warm metal.

### Primary
- **Museum Gold** (#D8B46A): hairline borders, active underlines, focus rings, primary buttons and lamp light in scenes. Gold Leaf (#D4AF37) and Gold Soft (#E8CF85) are its darker and lighter steps.

### Secondary
- **Celestial Blue** (#4A90E2, highlight #8FBDF3): the cool bounce light in scenes and the sky, water and glass accent in the Cosmos and Atlas rooms.

### Tertiary
- **Wing 07 Lavender** (#D5C5FF): reserved for Wing 07's own identity. It never spreads to other wings or to the shell.

### Neutral
- **Ink Obsidian** (#070A14): the deepest ground, behind the page.
- **Ink Midnight** (#0B1021): page background and plaque ground.
- **Ink Slate** (#141A2E): cards and panels.
- **Ink Raise** (#1B2342): raised surfaces and hover fills.
- **Parchment** (#F5F2EB): body text.
- **Muted Mist** (#BCC5DA): secondary text.

### Named Rules
**The Lamp Rule.** Gold is light, not paint. It appears as hairlines, lamps, focus and one primary action per view, never as a large fill.

**The No-Violet Rule.** No violet or lavender in the Lab's own design; Wing 07's lavender is its emblem, not a theme colour.

## Typography

**Display Font:** Playfair Display (with Georgia)
**Body Font:** Instrument Sans (with Inter, system-ui)
**Label/Mono Font:** JetBrains Mono

**Character:** a museum-label serif for names and headings over a plain, friendly sans for reading; the mono is for plaques, coordinates and data.

### Hierarchy
- **Display** (600, clamp(2rem, 5vw, 3.4rem), 1.08): page and room titles.
- **Headline** (600, 1.6–2rem, 1.15): section headings, with the gold bar above.
- **Title** (600, 1.1–1.25rem, 1.3): card and plaque titles.
- **Body** (400, 1rem, 1.6): reading text, kept to about 70ch.
- **Label** (600, 0.75rem, 0.08em, uppercase): kickers, plaque metadata, chips.

## Layout

One centred measure (`min(1120px, 100% - 2 × clamp(14px, 3vw, 32px))`) for reading pages; walkable rooms and dioramas may run full bleed. Spacing follows an 8px rhythm (8, 12, 16, 24, 32, 48, 64). A fixed help rail (64px, 62px on phones) sits at the bottom of every page, and the page pads its bottom by the same amount so nothing hides under it. At 375px everything stacks to one column with no horizontal scroll.

## Elevation & Depth

Depth is lit, not stacked. UI surfaces are mostly flat tonal layers (Midnight → Slate → Raise) with a gold or white hairline; a single soft lift shadow marks things you can press. Scenes carry the depth instead, through the Studio Diorama lighting model below.

### Studio Diorama Lighting (canvas and SVG scenes)
1. **Key light:** warm (#FFE3B0), from the upper left, about 35°. Lit faces are lighter on the upper-left side.
2. **Ambient bounce:** cool navy-blue (#3A5A9A at low alpha) filling shadow sides and the lower edge of large forms.
3. **Contact shadow:** a soft elliptical shadow under every standing thing, darkest at the centre, wider than the footprint, offset slightly down-right.
4. **Atmospheric haze:** distant layers fade toward the room's sky colour and lose contrast.
5. **Speculars:** brushed gold gets a narrow bright streak; glass and water a soft white reflection band; foliage a warm rim on top; terrain strata a lighter top edge per layer.
6. **Vignette:** the frame edge darkens gently so the lit centre reads as the exhibit.

### Shadow Vocabulary
- **Lift** (`box-shadow: inset 0 1px 0 rgb(255 255 255 / .05), 0 16px 36px rgb(0 0 0 / .40)`): cards and pressable panels.
- **Gold glow** (`box-shadow: 0 0 38px rgb(212 175 55 / .22)`): the focused or featured item only.

## Shapes

Soft rectangles: 14px cards, 10px inner panels, pill buttons and chips. Borders are 1px hairlines. Plaques are dark with a gold hairline frame, like a museum label.

## Components

### Buttons
- **Shape:** pill (999px).
- **Primary:** Museum Gold on Ink Obsidian text.
- **Ghost:** Ink Slate with a gold hairline and Parchment text.
- **States:** hover lifts 2px on fine pointers; press scales to 0.985; focus shows a gold ring. All motion uses `cubic-bezier(0.22, 1, 0.36, 1)`.

### Cards / Containers
- **Corner:** 14px. **Background:** Ink Slate. **Border:** white hairline at 8–10%. **Padding:** 24px.

### Plaques
- Ink Midnight ground, gold hairline, Playfair title, mono metadata. Every fact carries a source; a fact without one is left out.

### Help Rail
- Fixed bottom bar: Room and Wing Master chips at left, Explore the Lab and Ask Beam at right, a gold hairline on top.

## Do's and Don'ts

### Do:
- **Do** light every scene with the Studio Diorama model: warm key, cool bounce, contact shadows, haze.
- **Do** keep motion to transform and opacity, 120–320ms, eased out, and drop it under `prefers-reduced-motion`.
- **Do** keep gold to hairlines, lamps and one primary action per view.

### Don't:
- **Don't** use neon gradients, violet, glassmorphism or bounce easing.
- **Don't** float a character, animal or vehicle without a contact shadow.
- **Don't** add watermarks, decorative numbers or filler copy.

## One furniture kit for every 3D room (user's rule, 25 December 2026)

A model in one room is the same model in every other room. Only the theme changes, and every room gets the same effort.

- The kit is `assets/3d/museum.glb`, built by `qa/blender/build_museum.py`. Models: bench, cushion, chair, stool, barstool, armchair, table_round, table_long, desk, counter, lectern, lamp, lamppost, lantern, flame, pendant, candle, stanchion, plant, tree, pine, bush, flowers, openbook, books, globestand, cat, fountain.
- A room sets `k.theme` once (`frame`, `frame2`, `trim`, `cloth`, `shade`, `pot`, each `'material|#colour'`) and places models with `k.put`, `k.lampAt`, `k.lantern`, `k.lamppost`, `k.pendant`, `k.candle`, `k.rope`, `k.globe`, `k.cat`, `k.fountain`, `k.many`. Floor pieces become solid by themselves.
- Never model one of these again inside a room file. If an object is needed in a second room, add it to the kit.
- Materials by name: `wood`, `stone`, `metal`, `iron`, `gold`, `copper`, `cloth`, `panel`, `paint`, `pot`, `leaf`, `fur` and so on each carry their own surface noise (`lll3d-src/r1.js`). Leaves sway. Colours on lit surfaces stay below 1.0, so only `k.lamp()` materials glow.
- Movement (`lll3d-src/pose.js`), after the twelve principles: anticipation, squash and stretch, follow-through, overlapping hair and bags, breathing, blinking, looking about, a wave on greeting. Reduced motion stops all of it.

