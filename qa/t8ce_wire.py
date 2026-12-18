import re,json,sys
def D(o,**k): return json.dumps(o,separators=(',',':'))
def sub1(path,pat,rep,flags=re.S):
    t=open(path,encoding='utf8').read()
    n,c=re.subn(pat,lambda m:rep(m),t,1,flags=flags)
    if not c: print('NO MATCH',path,pat[:60]); return
    open(path,'w',encoding='utf8').write(n)
def wire(file,wing,wname,title,desc,kw,label,after,beamtitle,beamtext,srch):
    j=lambda s:json.dumps(s)
    # wing-experiences-data: ["Title","file","desc"]
    sub1('wing-experiences-data.js',r'(\["[^"]*","%s","(?:[^"\\]|\\.)*"\])'%re.escape(after),lambda m:m.group(1)+','+D([title,file,desc]))
    # lab-wing-routes
    sub1('lab-wing-routes.js',r'("%s":\{[^}]*\})'%re.escape(after),lambda m:m.group(1)+',"%s":{"number":%d,"name":%s,"home":"wing-experiences.html?wing=%d"}'%(file,wing,j(wname),wing))
    # atrium
    sub1('atrium-wings-data.js',r'(\["[^"]*","%s"\])'%re.escape(after),lambda m:m.group(1)+',%s'%D([label,file]))
    # nav
    sub1('wing-navigation.js',r"('%s')"%re.escape(after),lambda m:m.group(1)+",'%s'"%file) if False else None
    # museum room index
    sub1('museum-room-index.js',r'(\{"file":"%s".*?"keywords":"[^"]*"\})'%re.escape(after),lambda m:m.group(1)+','+D(dict(file=file,title=title,description=desc,wing=wing,keywords=kw)))
    # beam index
    sub1('beam-high43-site-index.js',r'(\{"title":"[^"]*","url":"%s"\})'%re.escape(after),lambda m:m.group(1)+','+D(dict(title=beamtitle,url=file)))
    sub1('beam-knowledge-local.js',r'(\{"title":"[^"]*","url":"%s","text":"(?:[^"\\]|\\.)*"(?:,"releaseGenerated":true)?\})'%re.escape(after),lambda m:m.group(1)+','+D(dict(title=title+' · Lazer Learning Lab',url=file,text=beamtext,releaseGenerated=True)))
    # directory
    sub1('site-directory.html',r'(<a class="dir-link"[^>]*href="%s">.*?</a>)'%re.escape(after),lambda m:m.group(1)+'<a class="dir-link" data-search="%s" href="%s"><span>%s</span><small>Open ↗</small></a>'%(srch,file,title))
