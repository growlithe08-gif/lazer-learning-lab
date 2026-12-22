#!/usr/bin/env python3
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
s=open('curators.html',encoding='utf8').read()
s=s.replace('data-lab-page="curators.html"','data-lab-page="glossary.html"').replace('data-lab-wing="00"','data-lab-wing="06"')
s=s.replace('Meet the Curators · Lazer Learning Lab','Cross-Sport Glossary · Lazer Learning Lab')
s=s.replace('content="Beam, the nine Wing Directors and a Room Curator for every room, each in an outfit that matches the exhibit."','content="Hat-trick, grand slam, clean sheet, pole position and more: plain-English definitions of sports terms that change meaning from one sport to the next."')
s=s.replace('lazer-learning-lab.netlify.app/curators.html','lazer-learning-lab.netlify.app/glossary.html')
s=s.replace('<link href="museum-cast.css" rel="stylesheet"/>','<link href="museum-cast.css" rel="stylesheet"/><link href="glossary.css" rel="stylesheet"/>')
i=s.index('<main'); j=s.index('</main>')+7
main='''<main id="main" class="gl-page"><a class="lll-wing-label" href="wing-experiences.html?wing=6" aria-label="Wing 06 · Sports &amp; Champions"><b>06</b><span>WING · Sports &amp; Champions</span></a><section class="gl-hero"><span class="gl-kick">WING 06 · SPORTS &amp; CHAMPIONS · FIELD GUIDE</span><h1>Cross-Sport Glossary</h1><p>The same word can mean very different things in different sports. A hat-trick is three goals in football, three wickets in a row in cricket, and pole, win and fastest lap in Formula 1. Search a term, or filter by sport, to see every meaning side by side. Ask Beam, the Chief Guide, for any term and Beam will answer from this page.</p></section><div id="gl-app"><noscript>The glossary needs JavaScript to search; the terms are listed in glossary-data.js.</noscript></div><p class="gl-note">Definitions are written for the Lab in plain English. Rules change between seasons, so check the governing body of a sport for official wording. <a href="f1.html#db">F1 Databank</a> · <a href="f1.html">Formula 1</a> · <a href="sports.html">All sports</a></p></main><script src="glossary-data.js"></script><script src="glossary.js"></script>'''
s=s[:i]+main+s[j:]
open('glossary.html','w',encoding='utf8').write(s); print('glossary.html written')
