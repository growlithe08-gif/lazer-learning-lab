# Writes the page of a maths room from pages/<name>.json, using failed-experiments.html as the pattern. Run: python3 scripts/t54/make_pages.py <name> ...
import json,re,sys,html
E=lambda s:html.escape(s,quote=False)
T=open('failed-experiments.html').read()
for n in sys.argv[1:]:
    c=json.load(open('scripts/t54/pages/%s.json'%n));p=c['p'];s=T
    s=s.replace('failed-experiments.html',n+'.html').replace('Failed Experiments and Null Results',E(c['title']))
    d=re.search(r'name="description" content="([^"]*)"',s)[1];s=s.replace(d,html.escape(c['desc']))
    sec=[]
    for i,(sid,h,lead,note) in enumerate(x[:4] for x in c['sections']):
        assert sid not in 'build find list count kinds stage panel history debates made card src canvas'.split(),'section id already used by the page: '+sid
        k=['one','two','three','four','five','six','seven'][i]
        sec.append('<section class="qr-card-box" id="%s-%s" aria-labelledby="%s-h%d"><h2 id="%s-h%d">%s</h2><p class="qr-lead" id="%s-s%d">%s</p><div id="%s-%s"></div>%s</section>'%(p,k,p,i+1,p,i+1,E(h),p,i+1,E(lead),p,sid,'<p class="qr-small">%s</p>'%E(note) if note else ''))
    main='''<h1>%s</h1>
<p class="qr-lead ss-lede">%s</p>
<div class="lllx-stage mk-stage" id="%s-stage"><canvas id="%s-canvas" tabindex="0" role="application" aria-label="%s. Walk with the arrow keys or W A S D, or tap. Press E at an exhibit to use it."></canvas></div>
<div class="qr-panel ss-clock mk-panel" id="%s-panel"></div>
<p class="qr-small">Walk with the arrow keys or W A S D, hold Shift to run, drag to look around, scroll to zoom, or tap a place to go there. Q and E turn the camera. Everything is also listed below.</p>
'''%(E(c['title']),E(c['lede']),p,p,html.escape(c['title']),p)+'\n'.join(sec)+'''
<section class="qr-card-box" id="@-cards" aria-labelledby="@-hc"><h2 id="@-hc">Up close</h2><div class="ss-tools"><div class="ss-search"><label class="ss-lab" for="@-find">Search</label><input type="search" id="@-find" autocomplete="off" placeholder="%s"></div><div id="@-kinds"></div></div><p class="qr-small" id="@-count" role="status"></p><div class="qr-stops ss-list" id="@-list"></div><article class="ss-profile" id="@-card" hidden></article></section>
<section class="qr-card-box" id="@-past" aria-labelledby="@-hp"><h2 id="@-hp">What happened when</h2><div id="@-history"></div></section>
<section class="qr-card-box" id="@-open" aria-labelledby="@-hq"><h2 id="@-hq">Good questions</h2><div class="ss-debs" id="@-debates"></div></section>
<section class="qr-card-box" id="@-made" aria-labelledby="@-hm" hidden><h2 id="@-hm">How the room was made</h2><p>%s</p><div class="qr-panel ss-made" id="@-build" hidden></div></section>
<section class="qr-card-box" aria-labelledby="@-hs"><h2 id="@-hs">Sources</h2><details class="qr-det"><summary>All sources for this room</summary><ol class="ss-src" id="@-src"></ol></details><p class="qr-small">Read %s. Models and animations are toy-style interpretations and not 1:1 with real life.</p></section>
'''.replace('@',p)%(html.escape(c['find']),E(c['made']),c['read'])+'<p class="qr-small">Next door: '+', '.join('<a href="%s.html">%s</a>'%(a,E(b)) for a,b in c['next'])+'.</p>'
    if c.get('comp'): # a competition page keeps its ledger, its tally tables and its rulebook (competition-room.js, sports-rulebook.js)
        q='''<div class="ar-main cu-ledger" data-comp="%s"><section class="qr-card-box" aria-labelledby="cr-ledger-h"><h2 id="cr-ledger-h">Every champion</h2><dl class="ar-facts" id="cr-facts"></dl><p class="ar-sub">%s</p><div id="cr-ledger"><p class="ar-empty">Loading the ledger…</p></div></section><section class="qr-card-box" aria-labelledby="cr-tables-h"><h2 id="cr-tables-h">Records and tallies</h2><div id="cr-tables"></div><p class="ar-sub">Tables from: <span id="cr-src"></span>.</p></section><div id="regulations"></div></div>'''%(c['comp'],c['compsub']);z='<section class="qr-card-box" id="%s-past"'%p;assert z in main;main=main.replace(z,q+z,1)
    if c.get('top'): # ready-made markup between lede and stage, e.g. the country choice of the first aid rooms
        main=main.replace('<div class="lllx-stage',c['top']+'<div class="lllx-stage',1)
    if c.get('notice'):
        q='<p class="md-note" role="note">%s</p>'%E(c['notice']);main=main.replace('<div class="lllx-stage',q+'<div class="lllx-stage',1)+q
    a=s.index('<h1>');b=s.index('</div></main>');s=s[:a]+main+s[b:]
    s=s.replace('<script defer src="nulls-data.js"></script>','<script defer src="%s"></script>'%c['data']).replace('<script defer src="room3d-nulls.js"></script><script defer src="failed-experiments.js"></script>','<script defer src="room3d-mathhall.js"></script><script defer src="%s"></script><script defer src="room-math-kit.js"></script><script defer src="%s"></script>'%(c['scene'],c['script']))
    if c.get('comp'): z='<script defer src="%s"></script>'%c['script'];assert z in s;s=s.replace('</head>','<link rel="stylesheet" href="lll-arena.css"></head>',1).replace(z,z+'<script defer src="competition-room.js"></script><script defer src="sports-rulebook.js"></script>',1)
    for a in c.get('mount',[]): # [section, id of an older tool]: the older tool keeps its own id
        z='<div id="%s-%s"></div>'%(p,a[0]);assert z in s;s=s.replace(z,'<div id="%s"></div>'%a[1])
    for a in c.get('raw',[]): # [section, markup an older script fills]
        z='<div id="%s-%s"></div>'%(p,a[0]);assert z in s;s=s.replace(z,a[1])
    for a in c.get('pre',[]): z=re.search(r'<script[^>]*src="script\.js"[^>]*></script>',s)[0];s=s.replace(z,'<script src="%s"></script>'%a+z,1) # older scripts that must run before script.js
    for a in c.get('post',[]): s=s.replace('</body>','<script defer src="%s"></script></body>'%a,1)
    for a in c.get('css',[]): s=s.replace('</head>','<link rel="stylesheet" href="%s"></head>'%a,1)
    if c.get('wing'):
        w,wn=c['wing'];wn=E(wn);s=s.replace('data-lab-wing="02"','data-lab-wing="%02d"'%w);s=re.sub(r'<a class="lll-wing-label".*?</a>','<a class="lll-wing-label" href="wing-experiences.html?wing=%d" aria-label="Wing %02d · %s"><b>%02d</b><span>WING · %s</span></a>'%(w,w,wn,w,wn),s,count=1,flags=re.S)
    assert 'nulls' not in s and 'nx-' not in s,n
    open(n+'.html','w').write(s);print(n,len(s))
