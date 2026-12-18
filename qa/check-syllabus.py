#!/usr/bin/env python3
"""Syllabus (site-directory.html): every wing heading and room card is a real link, and clicking it lands on the right page."""
import os,sys,threading,http.server,socketserver,functools
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=root)); BASE='http://127.0.0.1:%d'%srv.server_address[1]
threading.Thread(target=srv.serve_forever,daemon=True).start()
fails=[]
def ok(c,m):
    if not c: fails.append(m); print('FAIL',m)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':900}); pg.route('**/*',lambda r: r.abort() if 'googleapis' in r.request.url or 'gstatic' in r.request.url or 'flagcdn' in r.request.url else r.continue_())
    pg.goto(BASE+'/site-directory.html',wait_until='domcontentloaded'); pg.wait_for_timeout(1000)
    heads=pg.evaluate("[...document.querySelectorAll('.dir-wing > h2')].map(h=>({t:h.innerText.replace(/\\s+/g,' '),a:h.querySelector('a')&&h.querySelector('a').getAttribute('href')}))")
    ok(len(heads)==10,'10 wing headings (got %d)'%len(heads))
    for h in heads: ok(bool(h['a']),'heading is a link: '+h['t'])
    cards=pg.evaluate("[...document.querySelectorAll('.dir-wing .dir-link')].map(a=>a.getAttribute('href'))")
    print('wing headings:',len(heads),' room cards:',len(cards))
    for h in heads:
        pg.goto(BASE+'/site-directory.html',wait_until='domcontentloaded'); pg.wait_for_timeout(300)
        pg.click('.dir-wing > h2 a[href="%s"]'%h['a']); pg.wait_for_timeout(250)
        ok(urlparse(pg.url).path.endswith(urlparse(h['a']).path),'heading click -> %s (landed %s)'%(h['a'],pg.url))
    bad=0
    for i,href in enumerate(dict.fromkeys(cards)):
        pg.goto(BASE+'/site-directory.html',wait_until='domcontentloaded'); pg.wait_for_timeout(100)
        pg.click('.dir-wing .dir-link[href="%s"]'%href); pg.wait_for_timeout(250)
        path=urlparse(href).path
        if not urlparse(pg.url).path.endswith(path) and not (path.endswith('animal-atlas.html') and urlparse(pg.url).path.endswith('animals.html')): bad+=1; ok(False,'card click %s landed %s'%(href,pg.url))
    # the Milky Way room specifically, from a card and from search
    pg.goto(BASE+'/site-directory.html',wait_until='domcontentloaded'); pg.click('.dir-wing .dir-link[href="milky-way.html"]'); pg.wait_for_timeout(250)
    ok(pg.url.endswith('/milky-way.html'),'Milky Way card opens milky-way.html')
    pg.goto(BASE+'/site-directory.html',wait_until='domcontentloaded'); pg.fill('#directory-search','milky way'); pg.wait_for_timeout(700)
    res=pg.evaluate("[...document.querySelectorAll('.dir-results a')].map(a=>a.getAttribute('href'))")
    ok('milky-way.html' in res,'search result links to milky-way.html (%s)'%res[:4])
    if 'milky-way.html' in res:
        pg.click('.dir-results a[href="milky-way.html"]'); pg.wait_for_timeout(250); ok(pg.url.endswith('/milky-way.html'),'search result click opens Milky Way')

    # every room in the Syllabus index: searching for its title offers a link to exactly that page, and every anchor it jumps to exists
    import re,json as _j
    pg.goto(BASE+'/site-directory.html',wait_until='domcontentloaded'); pg.fill('#directory-search','a'); pg.wait_for_function("window.LLL_SYLLABUS_INDEX",timeout=15000)
    idx=pg.evaluate("window.LLL_SYLLABUS_INDEX.pages.map(p=>({u:p.u,t:p.t,h:p.h}))")
    pg.goto(BASE+'/site-directory.html',wait_until='domcontentloaded'); pg.wait_for_timeout(600)
    miss=[]
    for p_ in idx:
        pg.fill('#directory-search',p_['t']); pg.wait_for_timeout(120)
        hrefs=pg.evaluate("[...document.querySelectorAll('.dir-results a')].map(a=>a.getAttribute('href').split('#')[0].split('?')[0])")
        if p_['u'].split('#')[0] not in hrefs: miss.append((p_['t'],p_['u']))
    ok(not miss,'search by title offers a link to the exact room for all %d rooms (missing: %s)'%(len(idx),miss[:5]))
    dead=[]
    for p_ in idx:
        try: html=open(os.path.join(root,p_['u'].split('#')[0].split('?')[0]),encoding='utf8').read()
        except Exception: dead.append((p_['u'],'missing page')); continue
        for t,i_ in p_['h']:
            if i_ and ('id="%s"'%i_) not in html and ("id='%s'"%i_) not in html and i_ not in html: dead.append((p_['u'],i_))
    ok(not dead,'every Syllabus anchor id exists on its page (dead: %s)'%dead[:5])
    pg.fill('#directory-search','formula 1 circuits'); pg.wait_for_timeout(500)
    res=pg.evaluate("[...document.querySelectorAll('.dir-results a')].map(a=>a.getAttribute('href'))")
    ok(res and res[0].split('#')[0] in ('f1.html','f1.html#db'),'Formula 1 search: first result is an F1 room (f1.html or the F1 Databank circuits) (%s)'%res[:3])
    pg.click('.dir-results a[href^="f1.html"]'); pg.wait_for_timeout(500); ok(urlparse(pg.url).path.endswith('/f1.html'),'clicking the Formula 1 result opens f1.html')
    b.close()
srv.shutdown()
print('syllabus links: %d cards checked'%len(set(cards)), 'FAILED' if fails else 'all passed'); sys.exit(1 if fails else 0)
