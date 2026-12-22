#!/usr/bin/env python3
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
s=open('curators.html',encoding='utf8').read()
s=s.replace('data-lab-page="curators.html"','data-lab-page="update-guide.html"').replace('Meet the Curators · Lazer Learning Lab','Update Guide · Lazer Learning Lab')
s=s.replace('content="Beam, the nine Wing Directors and a Room Curator for every room, each in an outfit that matches the exhibit."','content="How the Lab keeper updates results in two minutes: one overrides file, one rebuild command, and the refresh commands for each open dataset."')
s=s.replace('lazer-learning-lab.netlify.app/curators.html','lazer-learning-lab.netlify.app/update-guide.html')
s=s.replace('<link href="museum-cast.css" rel="stylesheet"/>','<link href="museum-cast.css" rel="stylesheet"/><link href="update-guide.css" rel="stylesheet"/>')
i=s.index('<main'); j=s.index('</main>')+7
C=lambda t:'<code class="ug-code">'+t+'</code>'
main='''<main id="main"><section class="ug-hero"><span class="ug-kick">GRAND ATRIUM · KEEPER'S DESK</span><h1>How to update results in two minutes</h1><p>When a race has been run, a champion crowned or a dataset has a new edition, this is the whole routine. It needs no guesswork: one file to edit, one command to rebuild, one folder to drop on Netlify.</p></section><div id="ug-root">
<h2>The two-minute routine (a new race result or champion)</h2><ol class="ug-steps">
<li><strong>Edit one file.</strong> Open <code>data-refresh-overrides.js</code> and switch on the example line for the race (remove the two slashes). Fill in the winner, team, pole, fastest lap, second, third, laps and time. Names are F1DB ids, the text after the # in a profile link, for example <code>lando-norris</code> and <code>mclaren</code>.</li>
<li><strong>Check it.</strong>'''+C('python3 qa/check-overrides.py')+'''It lists any id it does not know and says which entries are still needed.</li>
<li><strong>Rebuild everything.</strong>'''+C('python3 scripts/rebuild_all.py --checks')+'''This rebuilds the photo manifest, image index, Syllabus and Beam indexes, museum cast, sitemap and integrity manifest, then runs the three fast gates.</li>
<li><strong>Zip and drop.</strong> Zip the project folder so that <code>index.html</code> is at the root of the archive, then drop it on Netlify Drop. For a release, run the full browser suite first: <code>bash qa/run-all.sh</code> (about 35 minutes).</li></ol>
<h2>What the overrides change</h2><p>On the F1 Databank: the calendar and race pages, circuit pages (winners), driver and team career totals, the champion lines and, if you supply them, the standings tables. When the next dataset refresh already contains the race, the override is ignored automatically. The season and Grand Prix tables inside a driver profile, the record book and the leaderboards change at the next dataset refresh, not from an override.</p>
<h2>Refreshing from the open datasets</h2><table class="ug-t"><thead><tr><th>What</th><th>Command</th><th>Source</th></tr></thead><tbody>
<tr><td>F1 (Databank, profiles, calendar, circuits)</td><td><code>python3 scripts/refresh_results.py f1 --download</code></td><td>F1DB release, CC BY 4.0</td></tr>
<tr><td>Oscars ledger and People Registry</td><td><code>python3 scripts/refresh_results.py oscars oscars.csv</code></td><td>DLu/oscar_data, BSD 2-Clause</td></tr>
<tr><td>MICHELIN World Atlas</td><td><code>python3 scripts/refresh_results.py michelin michelin_my_maps.csv</code></td><td>michelin-my-maps, MIT</td></tr>
<tr><td>Airports World Atlas</td><td><code>python3 scripts/refresh_results.py airports airports.csv</code></td><td>OurAirports, public domain</td></tr>
<tr><td>People Registry only</td><td><code>python3 scripts/refresh_results.py people</code></td><td>The Lab's own lists</td></tr>
<tr><td>An award winner (any other award)</td><td>Add one row to the matching <code>winners-*.js</code> file, then <code>python3 scripts/rebuild_all.py --checks</code></td><td>The award's own site</td></tr>
</tbody></table>
<div class="ug-note"><strong>Honest limits.</strong> The F1 override covers the Databank, not the older Formula 1 room tables or the other sports rooms, whose standings live in their own data files. Those are edited in their files and rebuilt with the same command. The download commands need internet access to GitHub; if a download is blocked, download the file by hand and pass its path.</div>
<p><a href="site-directory.html">All rooms</a> · <a href="f1.html#db">F1 Databank</a> · <a href="people.html">People Registry</a></p></div></main>'''
s=s[:i]+main+s[j:]
open('update-guide.html','w',encoding='utf8').write(s); print('update-guide.html written')
