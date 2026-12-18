# T11 research notes (10 December 2026)

Web research behind the T10/T11 3D and polish passes. Every decision below cites what drove it. Sources are listed at the end.

## 1. Families and children on museum websites
- The Science Museum Group's Wonderlab+ project tested with families. Some neurodivergent and assistive-technology users found movement overwhelming, so the team added a "turn off animation" option.
  **Decision:** every 3D room keeps its 2D view switch, the Atrium keeps its "Portal swirl" switch, and all 3D motion (clouds, Ferris wheel, balloons, lanterns, islets) stops when the device asks for reduced motion.
- NN/g's research on children's sites, and design write-ups for kids' sites, both stress clear, signposted navigation and one obvious next step.
  **Decision:** the Atrium hero now has a single gold primary action ("Explore the nine doors"), and the other routes are quieter.
- Older museum-usability studies (Marty and Twidale, 2004) list floating overlays and unclear entry points among common museum-site problems.
  **Decision:** the Room Master greeting is now a short hello by the guide's portrait, with the room description one tap away under "Meet me". Beam's bubble opens beside Beam so it no longer covers the other buttons.

## 2. Accessibility of 3D on the web
- WebGL meshes cannot take keyboard focus. The usual fix is keyboard controls on the canvas, plus a non-3D route to the same content.
  **Decision:** the rooms keep W A S D, arrow keys and E/Enter/Space, a live status line announces what you are next to, and every room's content can be reached from the 2D view and the page itself.
- WCAG 2.2 says focus indicators need at least 3:1 contrast against what is next to them. A navy ring on navy fails.
  **Decision:** a site-wide gold focus ring with a dark halo, visible on navy and on gold.
- Target size: WCAG 2.2 AA asks for at least 24 by 24 CSS px; AAA asks for 44 by 44. The site's floating controls and buttons stay at 40 px or more.

## 3. The 3D look: toon shading and outlines
- three.js documents OutlineEffect for permanent ink outlines with WebGLRenderer. Forum and tutorial sources agree that toon materials with a gradient map are cheap on low-end devices, and that full-screen post-process outlines cost much more.
  **Decision:** MeshToonMaterial with a 4-step nearest-filtered gradient, plus OutlineEffect. No post-process passes.
  Far backdrop layers use flat or toon colours mixed toward the horizon, skip the fog, and have no outline. This gives depth without extra passes.

## 4. The follow camera
- Third-person camera write-ups (Game Developer, Unreal, Unity Cinemachine, Godot spring arm) agree on two hard problems:
  - Smooth following: eased lag, not a rigid attachment.
  - Collision: pull the camera in front of whatever would hide the character.
  **Decision:** eased follow (lerp), an auto-swing behind the explorer when walking forward, and a raycast from the explorer to the camera that pulls the camera in front of buildings.
  Signs fade when the camera is close and keep a roughly constant size on screen.
- These sources also recommend changing pitch, distance and FOV together, and limiting zoom. Zoom is clamped to 3.5–13 units.

## Still open (later passes)
- Bespoke 3D scenes for the Zoo, Airport, Time Machine, Michelin, Gallery and Library rooms. Each needs its own subject research before modelling, so that nothing shown is guessed.
- A real-device check on phones (only headless SwiftShader was used here).

## Sources
- Three.js accessibility (Medium): https://medium.com/@piplev/three-js-accessibility-c4f45d83f2c6
- three.js forum, Accessibility for 3D websites: https://discourse.threejs.org/t/accessibility-for-3d-websites/87092
- BOIA, Making your web animations accessible: https://www.boia.org/blog/making-your-web-animations-accessible-5-tips
- W3C, What's new in WCAG 2.2: https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- WebAIM, WCAG 2.2 overview: https://webaim.org/standards/wcag/wcag22
- three.js docs, OutlineEffect: https://threejs.org/docs/pages/OutlineEffect.html
- Three.js From Zero, stylized NPR: https://masterallarts.pages.dev/learn/threejs-from-zero/s4-09-stylized-npr/
- Game Developer, third-person camera problems and solutions: https://www.gamedeveloper.com/design/third-person-camera-view-in-games-a-record-of-the-most-common-problems-in-modern-games-solutions-taken-from-new-and-retro-games
- Unreal Engine, Six ingredients for a dynamic third person camera: https://www.unrealengine.com/es-ES/tech-blog/six-ingredients-for-a-dynamic-third-person-camera
- Unity Cinemachine Third Person Follow: https://docs.unity3d.com/Packages/com.unity.cinemachine@2.9/manual/Cinemachine3rdPersonFollow.html
- Godot SpringArm3D: https://docs.godotengine.org/en/latest/tutorials/3d/spring_arm.html
- NN/g, Children's websites usability issues: https://nngroup.com/articles/childrens-websites-usability-issues
- Science Museum Group, Wonderlab+ user-centred design: https://transformingpractice.sciencemuseumgroup.org.uk/wonderlab-a-user-centered-design-process-for-a-website-that-is-open-for-all/
- Marty and Twidale (2004), museum website usability: https://marty.cci.fsu.edu/preprints/marty_fm2004.pdf
