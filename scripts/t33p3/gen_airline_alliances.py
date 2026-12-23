"""Writes airline-alliances.html from the shared room shell (scripts/t30/room_page.py).
The data file comes from prep_airline_alliances.py; this page only holds the mount points and the fixed copy."""
import os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', 't30'))
from room_page import write_page

STAGES = [
    ('Assembled', 'The airliner as it stands on its display stand.'),
    ('Nose and tail ease away', 'The nose section and the tail cone slide off the cabin barrel.'),
    ('Wings slide outward', 'Both swept wings move out along their roots; the engines hang beneath them.'),
    ('Engines and gear drop clear', 'The engine nacelles and the landing gear drop away from the wings and fuselage.'),
    ('Fully exploded', 'The fin and the tailplanes lift off the tail cone: every main assembly now sits apart.'),
]
stage_btns = ''.join('<button type="button" class="aa-st" data-st="%d" aria-pressed="%s">%d · %s</button>' % (i, 'true' if i == 0 else 'false', i + 1, n) for i, (n, _) in enumerate(STAGES))
stage_imgs = ''.join('<img class="aa-exi%s" data-st="%d" src="assets/t33/airline-ex/stage-%d.webp" alt="Toy airliner model, stage %d of 5: %s" width="720" height="480" decoding="async"%s>'
                     % (' on' if i == 0 else '', i, i, i + 1, n.lower(), '' if i == 0 else ' loading="lazy"') for i, (n, _) in enumerate(STAGES))
stage_data = '|'.join(d for _, d in STAGES)

main = '''<main class="rm-main aa-main" id="main-content">
<section class="rm-hero wrap aa-hero" aria-labelledby="aa-title">
  <p class="eyebrow">Wing 12 · Engineering, Aviation &amp; Megastructures</p>
  <h1 id="aa-title">Airline Alliances</h1>
  <p class="rm-lede">Star Alliance, oneworld and SkyTeam: who belongs to each of the three big airline alliances, how each one is run, what flyers and member airlines gain, what members sign up to, how an airline joins, and every membership change on record since 1997.</p>
  <p class="rm-notice" role="note">Read 23 December 2026 from the English Wikipedia articles on each alliance and on airline alliances in general (CC BY-SA 4.0), and from oneworld's own members page. Every sentence of running text is quoted from those sources; anything they do not state is left out.</p>
  <div class="rm-links"><a class="btn" href="alliances.html">Country alliances →</a><a class="btn" href="aircraft-airlines.html">Aircraft &amp; Airlines →</a><a class="btn" href="airports-atlas.html">Airports Atlas →</a></div>
</section>

<section class="rm-sec wrap" aria-labelledby="aa-glance-h">
  <h2 id="aa-glance-h">The three alliances side by side</h2>
  <div class="aa-cards" id="aa-cards"></div>
  <div class="aa-compare">
    <div class="aa-metrics" role="group" aria-label="Choose a figure to compare" id="aa-metrics"></div>
    <div class="aa-bars" id="aa-bars" aria-live="polite"></div>
    <p class="aa-fine" id="aa-bars-note"></p>
  </div>
</section>

<section class="rm-sec wrap" aria-labelledby="aa-dos-h">
  <h2 id="aa-dos-h">Alliance dossiers</h2>
  <div class="aa-tabs" role="tablist" aria-label="Choose an alliance" id="aa-tabs"></div>
  <div class="aa-panel" id="aa-panel" role="tabpanel" tabindex="0"></div>
</section>

<section class="rm-sec wrap" aria-labelledby="aa-find-h">
  <h2 id="aa-find-h">Which alliance is this airline in?</h2>
  <p>Type any airline: current members, their affiliates, connecting partners, former and suspended members, and announced joiners are all searchable.</p>
  <label class="aa-search"><span>Airline name</span><input id="aa-q" type="search" autocomplete="off" placeholder="e.g. Qatar, Delta, Lufthansa"></label>
  <ul class="aa-hits" id="aa-hits" aria-live="polite"></ul>
</section>

<section class="rm-sec wrap" aria-labelledby="aa-why-h">
  <h2 id="aa-why-h">Why airlines team up</h2>
  <div class="aa-why" id="aa-why"></div>
</section>

<section class="rm-sec wrap" aria-labelledby="aa-ex-h">
  <h2 id="aa-ex-h">Exploded view: the alliance airliner</h2>
  <p>The model in this room's diorama, taken apart in five steps. Drag the slider or pick a step.</p>
  <div class="aa-ex" id="aa-ex" data-stages="%s">
    <div class="aa-exstage" data-no-reveal>%s</div>
    <div class="aa-excontrols">
      <input type="range" id="aa-exr" min="0" max="4" step="1" value="0" aria-label="Exploded view step" aria-valuetext="Step 1 of 5: Assembled">
      <div class="aa-stbtns" role="group" aria-label="Exploded view steps">%s</div>
      <p class="aa-excap" id="aa-excap" aria-live="polite"></p>
      <p class="aa-fine">The model is an illustration made in Blender for this room: simplified, not to scale, and not a copy of any real aircraft type or how one is built.</p>
    </div>
  </div>
</section>

<section class="rm-sec wrap" aria-labelledby="aa-oth-h">
  <h2 id="aa-oth-h">Smaller and former alliances</h2>
  <div class="aa-others" id="aa-others"></div>
</section>

<section class="rm-sec wrap" aria-labelledby="aa-src-h"><h2 id="aa-src-h">Sources</h2><ul class="rm-sources" id="aa-src"></ul></section>
</main>''' % (stage_data, stage_imgs, stage_btns)

write_page('airline-alliances', 'Airline Alliances',
           'Star Alliance, oneworld and SkyTeam: members, how each alliance is run, member benefits and duties, how airlines join, and a dated log of every membership change.',
           ['t33-rooms.css', 'airline-alliances.css'], ['airline-alliances-data.js', 'airline-alliances.js'], main)
print('airline-alliances.html written')
