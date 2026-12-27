# Puts the ring hall (two rooms of the brief) into wrestling.html, before the roster. Safe to run again. Run: python3 scripts/t54/add_wrestling.py
import re
p='wrestling.html';s=open(p).read()
s=re.sub(r'<!-- ring hall start -->.*?<!-- ring hall end -->\n?','',s,flags=re.S);s=re.sub(r'<!-- ring css -->.*?<!-- /ring css -->','',s,flags=re.S);s=re.sub(r'<!-- ring js -->.*?<!-- /ring js -->','',s,flags=re.S)
sec=lambda k,i,sid,h,lead,note:'<section class="qr-card-box" id="wa-%s" aria-labelledby="wa-h%d"><h3 id="wa-h%d">%s</h3><p class="qr-lead" id="wa-s%d">%s</p><div id="wa-%s"></div><p class="qr-small">%s</p></section>\n'%(k,i,i,h,i,lead,sid,note)
hall='''<!-- ring hall start --><div class="wrap wa-hall"><nav class="wa-nav" aria-label="In this room"><ol><li><a href="#wa-room1">Roles and Ways to Wrestle</a></li><li><a href="#wa-room2">Five Acts and the Safe Fall</a></li><li><a href="#wr-roster-sec">The roster</a></li><li><a href="#wr-titles-sec">Championships</a></li><li><a href="#wr-hof-sec">WWE Hall of Fame</a></li><li><a href="#wr-prof-sec">Featured wrestlers</a></li><li><a href="#wr-enc-sec">Styles and match types</a></li></ol></nav>
<div class="qr eh ss" data-keep-ink>
<section id="wa-room1" aria-labelledby="wa-t1"><h2 id="wa-t1">Roles and Ways to Wrestle</h2>
<p class="qr-lead ss-lede">Wrestling is sport and theatre at once. Every wrestler plays a part, good or bad, and every one of them moves in their own way.</p>
<div class="lllx-stage mk-stage" id="wa-stage"><canvas id="wa-canvas" tabindex="0" role="application" aria-label="Ring hall. Walk with the arrow keys or W A S D, or tap. Press E at an exhibit to use it."></canvas></div>
<div class="qr-panel ss-clock mk-panel" id="wa-panel"></div>
<p class="qr-small">Walk with the arrow keys or W A S D, hold Shift to run, drag to look around, scroll to zoom, or tap a place to go there. Q and E turn the camera. Everything is also listed below.</p>
'''+sec('one',1,'crowd','Cheer or boo?','Before anyone throws a punch, the crowd must know whose side it is on.','The bars are drawn by feeling, not measured.')+'''</section>
<section id="wa-room2" aria-labelledby="wa-t2"><h2 id="wa-t2">Five Acts and the Safe Fall</h2>
'''+sec('two',2,'acts','A match in five acts','A good match is built like a story. Stretch and shrink the acts, and see how loud the hall gets.','Real matches bend these rules all the time. The curve is our own drawing.')+sec('three',3,'drop','Why a flat fall hurts less','You cannot avoid the blow. But you can make it last longer and spread it over more skin.','A simple sum: the floor gives way evenly, by 6 cm in a ring and 6 mm on concrete. Even trained wrestlers get hurt. Do not try this at home.')+'''</section>
<section class="qr-card-box" id="wa-cards" aria-labelledby="wa-hc"><h2 id="wa-hc">Up close</h2><div class="ss-tools"><div class="ss-search"><label class="ss-lab" for="wa-find">Search</label><input type="search" id="wa-find" autocomplete="off" placeholder="Try mask, heel, Japan or giant"></div><div id="wa-kinds"></div></div><p class="qr-small" id="wa-count" role="status"></p><div class="qr-stops ss-list" id="wa-list"></div><article class="ss-profile" id="wa-card" hidden></article></section>
<section class="qr-card-box" id="wa-past" aria-labelledby="wa-hp"><h2 id="wa-hp">What happened when</h2><div id="wa-history"></div></section>
<section class="qr-card-box" id="wa-open" aria-labelledby="wa-hq"><h2 id="wa-hq">Good questions</h2><div class="ss-debs" id="wa-debates"></div></section>
<section class="qr-card-box" id="wa-made" aria-labelledby="wa-hm" hidden><h2 id="wa-hm">How the hall was made</h2><p>The ring has the true size of 20 by 20 feet. The wrestlers are toys and show nobody in particular. The marks from 1 to 5 are our own.</p><div class="qr-panel ss-made" id="wa-build" hidden></div></section>
<section class="qr-card-box" aria-labelledby="wa-hs"><h2 id="wa-hs">Sources for the ring hall</h2><details class="qr-det"><summary>All sources for these two rooms</summary><ol class="ss-src" id="wa-src"></ol></details><p class="qr-small">Read 27 December 2026. Models and animations are toy-style interpretations and not 1:1 with real life.</p></section>
</div></div><!-- ring hall end -->
'''
a='<section class="ar-sec wrap" id="wr-roster-sec"';assert s.count(a)==1;s=s.replace(a,hall+a)
s=s.replace('</head>','<!-- ring css --><link rel="stylesheet" href="explorer.css"><link rel="stylesheet" href="lll3d.css"><link rel="stylesheet" href="quiet-rooms.css"><link rel="stylesheet" href="solar-room.css"><!-- /ring css --></head>',1)
J=[x for x in ['lll-iso.js','explorer-core.js','lll-roam-light.js','explorer-roam.js','lll3d.js','explorer-avatar.js','wrestling-arts-data.js','quiet-panel.js','room-dossiers.js','room3d-quiet.js','room3d-mathhall.js','room3d-wrestling.js','room-math-kit.js','wrestling-arts.js'] if 'src="%s"'%x not in s]
a='<script defer src="wrestling.js"></script>';assert s.count(a)==1;s=s.replace(a,a+'<!-- ring js -->'+''.join('<script %ssrc="%s"></script>'%('' if x=='lll-iso.js' else 'defer ',x) for x in J)+'<!-- /ring js -->')
open(p,'w').write(s);print('ring hall in place',len(s))
