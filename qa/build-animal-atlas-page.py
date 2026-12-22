#!/usr/bin/env python3
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
s=open('curators.html',encoding='utf8').read()
s=s.replace('data-lab-page="curators.html"','data-lab-page="animal-atlas.html"').replace('Meet the Curators · Lazer Learning Lab','Animal A-Z Atlas · Lazer Learning Lab')
s=s.replace('content="Beam, the nine Wing Directors and a Room Curator for every room, each in an outfit that matches the exhibit."','content="An A-Z atlas of 500 animals with scientific class and IUCN conservation status: filter by class, status, biome or letter and open any animal for its dossier."')
s=s.replace('lazer-learning-lab.netlify.app/curators.html','lazer-learning-lab.netlify.app/animal-atlas.html')
s=s.replace('data-lab-wing="00"','data-lab-wing="05"')
s=s.replace('<link href="museum-cast.css" rel="stylesheet"/>','<link href="museum-cast.css" rel="stylesheet"/><link href="animal-atlas.css" rel="stylesheet"/>')
i=s.index('<main'); j=s.index('</main>')+7
main='''<main id="main"><a class="lll-wing-label" href="wing-experiences.html?wing=5" aria-label="Wing 05 · World &amp; Cultures"><b>05</b><span>WING · World &amp; Cultures</span></a><section class="az-hero"><span class="az-kick">WING 05 · WORLD &amp; CULTURES · ANIMALS</span><h1>Animal A-Z Atlas</h1><p>Every animal in the Field Guide Zoo, listed alphabetically with its scientific class and IUCN conservation status. Filter by class, by status, by biome or by letter, then open any animal for its dossier.</p><p><a href="animals.html#station-zoo">Field Guide Zoo</a> · <a href="countries.html">Countries</a></p></section><div id="az-root"></div></main>'''
s=s[:i]+main+s[j:]
s=s.replace('<script defer src="museum-cast.js"></script>','<script defer src="animal-atlas-data.js"></script><script defer src="animal-atlas.js"></script><script defer src="museum-cast.js"></script>')
open('animal-atlas.html','w',encoding='utf8').write(s); print('animal-atlas.html written')
