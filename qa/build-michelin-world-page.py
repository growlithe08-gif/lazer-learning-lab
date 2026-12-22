#!/usr/bin/env python3
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
s=open('curators.html',encoding='utf8').read()
s=s.replace('data-lab-page="curators.html"','data-lab-page="michelin-world.html"').replace('Meet the Curators · Lazer Learning Lab','MICHELIN Guide World Atlas · Lazer Learning Lab')
s=s.replace('content="Beam, the nine Wing Directors and a Room Curator for every room, each in an outfit that matches the exhibit."','content="Every starred, Bib Gourmand and Selected restaurant in the MICHELIN Guide snapshot of 2 December 2026: search and filter by country, cuisine, price and award."')
s=s.replace('lazer-learning-lab.netlify.app/curators.html','lazer-learning-lab.netlify.app/michelin-world.html')
s=s.replace('data-lab-wing="00"','data-lab-wing="09"')
s=s.replace('<link href="museum-cast.css" rel="stylesheet"/>','<link href="museum-cast.css" rel="stylesheet"/><link href="michelin-world.css" rel="stylesheet"/>')
i=s.index('<main'); j=s.index('</main>')+7
main='''<main id="main"><a class="lll-wing-label" href="wing-experiences.html?wing=9" aria-label="Wing 09 · At the Table"><b>09</b><span>WING · At the Table</span></a><section class="mw-hero"><span class="mw-kick">WING 09 · AT THE TABLE · MICHELIN</span><h1>MICHELIN Guide World Atlas</h1><p>The whole guide in one place: every three-, two- and one-star restaurant, every Bib Gourmand and every Selected restaurant in the snapshot of 2 December 2026. Search by name, city or cuisine, filter by country, price, award or Green Star, and open any restaurant for its dossier.</p><p><a href="michelin.html">Michelin room</a> · <a href="michelin-dubai-2026.html">Dubai 2026</a> · <a href="michelin-hk-macau-2026.html">Hong Kong &amp; Macau 2026</a> · <a href="michelin-malaysia-2026.html">Malaysia 2026</a></p></section><div id="mw-root"></div></main>'''
s=s[:i]+main+s[j:]
s=s.replace('<script defer src="museum-cast.js"></script>','<script defer src="michelin-world-data.js"></script><script defer src="michelin-world.js"></script><script defer src="museum-cast.js"></script>')
open('michelin-world.html','w',encoding='utf8').write(s); print('michelin-world.html written')
