"""Writes nascar.html from the shared room shell (scripts/t30/room_page.py).
Data: nascar-data.js (small, loads with the page) and nascar-ledgers.js (champion and race-winner ledgers, fetched by
nascar.js only when a ledger section comes near the screen). Both come from prep_nascar.py."""
import os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', 't30'))
from room_page import write_page

STAGES = [
    ('Assembled', 'The stock car as it stands: body shell, splitter, spoiler and four single-lug wheels.'),
    ('Body lifts', 'The composite body shell rises off the chassis; the wheels start to slide out on their hubs.'),
    ('Wheels and aero apart', 'The four wheels move out, the front splitter slides forward and the rear spoiler lifts back.'),
    ('Engine out', 'The V8 slides forward out of the engine bay; the roll cage and the seat begin to rise.'),
    ('Fully exploded', 'Body, cage, seat, engine, splitter, spoiler, side skirts and wheels all sit apart above the chassis rails.'),
]
stage_btns = ''.join('<button type="button" class="nc-st" data-st="%d" aria-pressed="%s">%d · %s</button>' % (i, 'true' if i == 0 else 'false', i + 1, n) for i, (n, _) in enumerate(STAGES))
stage_imgs = ''.join('<img class="nc-exi%s" data-st="%d" src="assets/t33/nascar-ex/stage-%d.webp" alt="Toy stock car model, stage %d of 5: %s" width="720" height="480" decoding="async"%s>'
                     % (' on' if i == 0 else '', i, i, i + 1, n.lower(), '' if i == 0 else ' loading="lazy"') for i, (n, _) in enumerate(STAGES))
stage_data = '|'.join(d for _, d in STAGES)

main = '''<main class="rm-main nc-main" id="main-content">
<section class="rm-hero wrap nc-hero" aria-labelledby="nc-title">
  <p class="eyebrow">Wing 19 · Motorsport</p>
  <h1 id="nc-title">NASCAR Championship</h1>
  <p class="rm-lede">Every champion of NASCAR's three national series, from Red Byron in 1949 to Kyle Larson, Justin Allgaier and Kaden Honeycutt in 2026; every winner of the Daytona 500, Coca-Cola 600, Southern 500 and Brickyard 400; the tracks, the seven car generations, and how a title has been decided in each era.</p>
  <p class="rm-notice" role="note">Read 23 December 2026 from the English Wikipedia articles listed under Sources (CC BY-SA 4.0). Every sentence about the sport is quoted from those articles, every table row is copied from their tables, and every count is worked out from those rows. Anything they do not state is left out.</p>
  <div class="rm-links"><a class="btn" href="f1.html">Formula 1 →</a><a class="btn" href="motogp.html">MotoGP →</a><a class="btn" href="world-rally.html">World Rally →</a></div>
  <ol class="nc-firsts" id="nc-firsts"></ol>
</section>

<section class="rm-sec wrap" aria-labelledby="nc-series-h">
  <h2 id="nc-series-h">Three national series</h2>
  <p>Each card gives the series' first champion, its 2026 champion, the drivers and makes with the most titles, counted from the ledger below, and every name the series has raced under.</p>
  <div class="nc-cards" id="nc-cards"></div>
</section>

<section class="rm-sec wrap" aria-labelledby="nc-champ-h" id="nc-champ">
  <h2 id="nc-champ-h">Season champions</h2>
  <p>One row per season. The gold-lettered bands mark the format each championship was decided under, as the articles label them.</p>
  <div class="nc-tabs" role="tablist" aria-label="Choose a series" id="nc-stabs"></div>
  <div class="nc-tools">
    <label class="nc-search"><span>Find a driver, owner or make</span><input id="nc-q" type="search" autocomplete="off" placeholder="e.g. Petty, Toyota, Hendrick"></label>
    <p class="nc-fine" id="nc-qn" aria-live="polite"></p>
  </div>
  <div class="nc-lead" id="nc-lead"></div>
  <div class="nc-ledger" id="nc-ledger" aria-live="polite"><p class="nc-wait">Loading the season ledgers…</p></div>
</section>

<section class="rm-sec wrap" aria-labelledby="nc-crown-h" id="nc-crown">
  <h2 id="nc-crown-h">Crown jewels: four race-winner ledgers</h2>
  <div class="nc-tabs" role="tablist" aria-label="Choose a race" id="nc-rtabs"></div>
  <div class="nc-race" id="nc-race" role="tabpanel" tabindex="0"><p class="nc-wait">Loading the race ledgers…</p></div>
</section>

<section class="rm-sec wrap" aria-labelledby="nc-fmt-h">
  <h2 id="nc-fmt-h">How a title is decided</h2>
  <ol class="nc-eras" id="nc-eras"></ol>
  <div class="nc-seed" id="nc-seed"></div>
  <div class="nc-lower" id="nc-lower"></div>
</section>

<section class="rm-sec wrap" aria-labelledby="nc-rule-h">
  <h2 id="nc-rule-h">Race procedure</h2>
  <div class="nc-rules" id="nc-rules"></div>
</section>

<section class="rm-sec wrap" aria-labelledby="nc-trk-h">
  <h2 id="nc-trk-h">Track archetypes</h2>
  <div class="nc-arche" id="nc-arche"></div>
  <h3 class="nc-h3">The national-series tracks</h3>
  <p class="nc-fine" id="nc-trk-note"></p>
  <div class="nc-filter" role="group" aria-label="Filter the tracks" id="nc-tf"></div>
  <div class="nc-tracks" id="nc-tracks"></div>
</section>

<section class="rm-sec wrap" aria-labelledby="nc-gen-h">
  <h2 id="nc-gen-h">Seven car generations</h2>
  <ol class="nc-gens" id="nc-gens"></ol>
</section>

<section class="rm-sec wrap" aria-labelledby="nc-ex-h">
  <h2 id="nc-ex-h">Exploded view: the room's stock car</h2>
  <p>The model in this room's diorama, taken apart in five steps. Drag the slider or pick a step.</p>
  <div class="nc-ex" id="nc-ex" data-stages="%s">
    <div class="nc-exstage" data-no-reveal>%s</div>
    <div class="nc-excontrols">
      <input type="range" id="nc-exr" min="0" max="4" step="1" value="0" aria-label="Exploded view step" aria-valuetext="Step 1 of 5: Assembled">
      <div class="nc-stbtns" role="group" aria-label="Exploded view steps">%s</div>
      <p class="nc-excap" id="nc-excap" aria-live="polite"></p>
      <p class="nc-fine">The model is an illustration made in Blender for this room: simplified, not to scale, and not a copy of any real car, team livery or how one is built.</p>
    </div>
  </div>
</section>

<section class="rm-sec wrap" aria-labelledby="nc-src-h"><h2 id="nc-src-h">Sources</h2><ul class="rm-sources" id="nc-src"></ul></section>
</main>''' % (stage_data, stage_imgs, stage_btns)

write_page('nascar', 'NASCAR Championship',
           'NASCAR Cup, O\'Reilly Auto Parts and Truck Series champions 1949–2026, Daytona 500, Coca-Cola 600, Southern 500 and Brickyard 400 winners, tracks, car generations and championship formats.',
           ['t33-rooms.css', 'nascar.css'], ['nascar-data.js', 'nascar.js'], main)
print('nascar.html written')
