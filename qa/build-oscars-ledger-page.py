#!/usr/bin/env python3
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
s=open('curators.html',encoding='utf8').read()
s=s.replace('data-lab-page="curators.html"','data-lab-page="oscars-ledger.html"').replace('Meet the Curators · Lazer Learning Lab','Academy Awards Complete Ledger · Lazer Learning Lab')
s=s.replace('content="Beam, the nine Wing Directors and a Room Curator for every room, each in an outfit that matches the exhibit."','content="Every Academy Award nomination and winner from the 1st ceremony to the 98th: search and filter by film, nominee, category and year, with every result clickable."')
s=s.replace('lazer-learning-lab.netlify.app/curators.html','lazer-learning-lab.netlify.app/oscars-ledger.html')
s=s.replace('data-lab-wing="00"','data-lab-wing="03"')
s=s.replace('<link href="museum-cast.css" rel="stylesheet"/>','<link href="museum-cast.css" rel="stylesheet"/><link href="oscars-ledger.css" rel="stylesheet"/>')
i=s.index('<main'); j=s.index('</main>')+7
main='''<main id="main"><a class="lll-wing-label" href="wing-experiences.html?wing=3" aria-label="Wing 03 · Arts &amp; Entertainment"><b>03</b><span>WING · Arts &amp; Entertainment</span></a><section class="oc-hero"><span class="oc-kick">WING 03 · ARTS &amp; ENTERTAINMENT · OSCARS</span><h1>Academy Awards Complete Ledger</h1><p>Every nomination and every winner of the Oscars, from the first ceremony to the 98th. Search a film or a person, filter by ceremony, category or field, and click any film, nominee, category or year to follow it through the whole history.</p><p><a href="awards.html">Awards Wing</a> · <a href="awards-categories.html">Awards Categories</a> · <a href="nobel-peace-history.html">Peace Laureates Hall</a></p></section><div id="oc-root"></div></main>'''
s=s[:i]+main+s[j:]
s=s.replace('<script defer src="museum-cast.js"></script>','<script defer src="oscars-ledger-data.js"></script><script defer src="oscars-ledger.js"></script><script defer src="museum-cast.js"></script>')
open('oscars-ledger.html','w',encoding='utf8').write(s); print('oscars-ledger.html written')
