"""T33-P2 destinations.html (Wing 18): theme-park operators and their parks, single parks, aquariums, zoos and cruise lines.
Data: scripts/t30/dest_data.py (English Wikipedia, read 22 December 2026). Gold marks only the leader of each measurable column."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from room_page import write_page, write_data
G = {}; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dest_data.py'), encoding='utf-8').read(), G)
write_data('destinations-data.js', 'LLL_DEST', {'read': '22 December 2026', 'chains': G['CHAINS'], 'parks': G['PARKS'], 'aqua': G['AQUA'], 'zoos': G['ZOOS'], 'cruise': G['CRUISE']})
n_parks = sum(len(c['parks']) for c in G['CHAINS'])
main = '''<main class="rm-main" id="main-content">
<section class="rm-hero wrap" aria-labelledby="ds-title">
  <p class="eyebrow">Wing 18 · Destinations &amp; Journeys</p>
  <h1 id="ds-title">Destinations Atlas: Parks, Aquariums, Zoos &amp; Cruise Lines</h1>
  <p class="rm-lede">Where do families travel to be amazed? This room lists every park run by five big theme-park operators (%d parks), compares %d famous single parks, the %d largest aquariums by water volume, %d celebrated zoos and %d cruise lines by fleet size.</p>
  <p class="rm-notice" role="note">Figures come from English Wikipedia, read on 22 December 2026, with the year each figure refers to. In every comparison table, gold marks only the leader of a measurable column, such as the most rides or the biggest tank. The Lab is not affiliated with any operator listed here.</p>
  <div class="rm-links"><a class="btn" href="brands.html">Global Brands Hall →</a><a class="btn" href="wonders.html">World Wonders →</a><a class="btn" href="passport.html">Passport →</a></div>
</section>
<section class="rm-sec wrap" aria-labelledby="ds-chains-h"><h2 id="ds-chains-h">Theme-park operators and every park they run</h2><p>Open an operator to see each park, where it is and the year it opened.</p><div id="ds-chains"></div></section>
<section class="rm-sec wrap" aria-labelledby="ds-parks-h"><h2 id="ds-parks-h">Single parks compared</h2><p>Tap a column heading to sort. Attendance is in millions of visitors for the year shown.</p><div class="rm-tablewrap" id="ds-parks" tabindex="0" role="region" aria-label="Table, scrolls sideways on small screens"></div><p class="rm-key"><b>Gold</b> = the leader in that column.</p></section>
<section class="rm-sec wrap" aria-labelledby="ds-aqua-h"><h2 id="ds-aqua-h">The largest aquariums by water volume</h2><p>Volumes are in litres, converted from US gallons where the source gives gallons (1 US gallon = 3.78541 litres).</p><div class="rm-tablewrap" id="ds-aqua" tabindex="0" role="region" aria-label="Table, scrolls sideways on small screens"></div></section>
<section class="rm-sec wrap" aria-labelledby="ds-zoo-h"><h2 id="ds-zoo-h">Celebrated zoos</h2><p>Animal and species counts are for the year shown.</p><div class="rm-tablewrap" id="ds-zoos" tabindex="0" role="region" aria-label="Table, scrolls sideways on small screens"></div></section>
<section class="rm-sec wrap" aria-labelledby="ds-cruise-h"><h2 id="ds-cruise-h">Cruise lines by fleet</h2><p>Ships in service on the date shown.</p><div class="rm-tablewrap" id="ds-cruise" tabindex="0" role="region" aria-label="Table, scrolls sideways on small screens"></div></section>
</main>''' % (n_parks, len(G['PARKS']), len(G['AQUA']), len(G['ZOOS']), len(G['CRUISE']))
write_page('destinations', 'Destinations Atlas: Parks, Aquariums, Zoos & Cruise Lines',
           'Every park run by Six Flags, Disney, Universal, LEGOLAND and SeaWorld, plus famous single parks, the largest aquariums, celebrated zoos and cruise lines, compared with sources.',
           ['t33-rooms.css'], ['destinations-data.js', 'destinations.js'], main)
print('destinations.html', n_parks, 'operator parks')
