#!/usr/bin/env python3
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
s=open('curators.html',encoding='utf8').read()
s=s.replace('data-lab-page="curators.html"','data-lab-page="people.html"').replace('Meet the Curators · Lazer Learning Lab','People Registry · Lazer Learning Lab')
s=s.replace('content="Beam, the nine Wing Directors and a Room Curator for every room, each in an outfit that matches the exhibit."','content="One page for every person in the Lab: drivers, athletes, chefs, Nobel laureates, Oscar nominees and the 2026 In Memoriam list, merged and searchable."')
s=s.replace('lazer-learning-lab.netlify.app/curators.html','lazer-learning-lab.netlify.app/people.html')
s=s.replace('data-lab-wing="00"','data-lab-wing="07"')
s=s.replace('<link href="museum-cast.css" rel="stylesheet"/>','<link href="museum-cast.css" rel="stylesheet"/><link href="people.css" rel="stylesheet"/>')
i=s.index('<main'); j=s.index('</main>')+7
main='''<main id="main"><a class="lll-wing-label" href="wing-experiences.html?wing=7" aria-label="Wing 07 · People &amp; Legacies"><b>07</b><span>WING · People &amp; Legacies</span></a><section class="pp-hero"><span class="pp-kick">WING 07 · PEOPLE &amp; LEGACIES · REGISTRY</span><h1>People Registry</h1><p>Every person in the Lab in one place. A driver who is also an athlete card is one page; a chef who judged MasterChef is one page; a Nobel laureate who was nominated for an Oscar is one page. Search a name, filter by role, or jump by letter, then open any role for its full profile.</p><p><a href="f1.html#db">F1 Databank</a> · <a href="sports.html">Athlete Hall</a> · <a href="michelin.html">Michelin chefs</a> · <a href="oscars-ledger.html">Oscars ledger</a> · <a href="in-memoriam.html">In Memoriam</a></p></section><div id="pp-root"></div></main>'''
s=s[:i]+main+s[j:]
s=s.replace('<script defer src="museum-cast.js"></script>','<script defer src="people-registry-data.js"></script><script defer src="people-dates.js"></script><script defer src="people.js"></script><script defer src="museum-cast.js"></script>')
open('people.html','w',encoding='utf8').write(s); print('people.html written')
