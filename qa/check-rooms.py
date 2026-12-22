"""Wing 06 championship rooms (one page per championship): strictly isolated, built-in same-championship comparison (teams or athletes, teammates or rivals); Olympics has none (medal table only)."""
import subprocess,sys,time,os,socket,re,json
from playwright.sync_api import sync_playwright
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
s=socket.socket(); s.bind(('127.0.0.1',0)); port=s.getsockname()[1]; s.close()
srv=subprocess.Popen([sys.executable,'-c','import http.server as h,sys;h.ThreadingHTTPServer(("127.0.0.1",int(sys.argv[1])),h.SimpleHTTPRequestHandler).serve_forever()',str(port)],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
BASE='http://127.0.0.1:%d'%port
bad=[]
def ok(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: bad.append(m)
FILES=json.load(open(os.path.join(root,'qa','championship-rooms.json')))
TABFILE={r['tab']:r['file'] for r in FILES}
ROOMS={'worldcup':'FIFA World Cup','nfl':'NFL','premier-league':'Premier League','la-liga':'La Liga','bundesliga':'Bundesliga','seriea':'Serie A','ligue1':'Ligue 1','f1':'Formula 1','rally':'World Rally Championship','nba':'NBA','mlb':'MLB','tdf':'Tour de France','motogp':'MotoGP','cricket':'Cricket','chess':'Chess'}
# words that must not appear in another championship's room (league / series names only)
FOREIGN={'nfl':['NBA','MLB','Formula 1','MotoGP','Premier League'],'nba':['NFL','MLB','Formula 1','MotoGP','Premier League'],'mlb':['NFL','NBA','Formula 1','MotoGP','Premier League'],
 'f1':['NFL','NBA','MLB','MotoGP','Premier League'],'motogp':['NFL','NBA','MLB','Formula 1','Premier League'],'premier-league':['NFL','NBA','MLB','Formula 1','MotoGP'],
 'la-liga':['NFL','NBA','MLB','Formula 1','MotoGP'],'bundesliga':['NFL','NBA','MLB','Formula 1','MotoGP'],'seriea':['NFL','NBA','MLB','Formula 1','MotoGP'],'ligue1':['NFL','NBA','MLB','Formula 1','MotoGP'],
 'rally':['NFL','NBA','MLB','Formula 1','MotoGP'],'tdf':['NFL','NBA','MLB','Formula 1','MotoGP'],'cricket':['NFL','NBA','MLB','Formula 1','MotoGP'],'chess':['NFL','NBA','MLB','Formula 1','MotoGP'],'worldcup':['NFL','NBA','MLB','Formula 1','MotoGP']}
with sync_playwright() as pw:
    b=pw.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':900}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort())
    def paint():
        return pg.evaluate("""()=>{const c=document.getElementById('compare-mode');const vis=!!c&&!c.hidden&&c.offsetParent!==null;
         return {vis,title:vis?(c.querySelector('h2')||{}).innerText:'',rows:vis?c.querySelectorAll('.lll-cmp-table tr').length:0,status:vis?c.querySelector('.lll-cmp-status').innerText:'',
          mates:vis&&!c.querySelector('.mates').hidden,kinds:vis?[...c.querySelectorAll('.lll-cmp-kinds button')].map(b=>b.innerText):[]}}""")
    def mainText():
        return pg.evaluate("(()=>{const m=document.querySelector('main');const t=m.cloneNode(true);t.querySelectorAll('#sports-tabs,#compare-mode,.lll-sr-more,nav,.lll-wing-label,#f1-alltime').forEach(e=>e.remove());return t.innerText})()")
    pg.goto(BASE+'/olympics.html'); pg.wait_for_timeout(3000); o=paint()
    ok(not o['vis'],'Olympics: no team/athlete comparison (medal table only)')
    ok('medal' in pg.inner_text('body').lower(),'Olympics: Medal Table present')
    ok(pg.evaluate("document.querySelectorAll('main table').length")>=1 and 'foo' not in pg.inner_text('main').lower(),'Olympics: table renders')
    pg.goto(BASE+'/tennis.html'); pg.wait_for_timeout(2500)
    ok('outside the Grand Slam title table' in pg.inner_text('main'),'Tennis: scope note names what the title table leaves out')
    for tid,name in ROOMS.items():
        pg.goto(BASE+'/'+TABFILE[tid]); pg.wait_for_timeout(3500); st=paint()
        ok(st['vis'] and name.lower().split()[0] in st['title'].lower(),'%s: built-in comparison present (%s)'%(name,st['title']))
        ok(st['rows']>3,'%s: default pair renders a comparison table (%d rows)'%(name,st['rows']))
        for k in range(len(st['kinds'])):
            pg.evaluate("(i)=>document.querySelectorAll('#compare-mode .lll-cmp-kinds button')[i].click()",k); pg.wait_for_timeout(900)
            q=paint(); ok(q['rows']>3,'%s: %s comparison renders'%(name,st['kinds'][k]))
            if q['mates']:
                for btn,lab in(('mates','teammates'),('rivals','rivals')):
                    pg.click('#compare-mode .'+btn); pg.wait_for_timeout(500); r=paint()
                    ok(r['rows']>3 and 'different' not in r['status'].lower(),'%s %s: %s pair compares (%s)'%(name,st['kinds'][k],lab,r['status'][:60]))
        txt=mainText()
        ok('who won what' not in txt.lower(),'%s room: no "Who Won What" content'%name)
        leaks=[w for w in FOREIGN.get(tid,[]) if re.search(r'\b'+re.escape(w)+r'\b',txt)]
        ok(not leaks,'%s room: no other championship named in its content %s'%(name,leaks))
    # Formula 1 room specifics
    pg.goto(BASE+'/f1.html'); pg.wait_for_timeout(4000)
    ok(pg.evaluate("document.querySelectorAll('.circuit-card').length")>=70,'F1: all-time circuits listed')
    ok(pg.evaluate("document.querySelectorAll('.circuit-card.on-cal').length")==23,'F1: exactly 23 circuits marked for 2026')
    # T25: the drive moved to the Simulation Arena; f1.html keeps one map card per 2026 circuit, each linking to the arena
    ok(pg.evaluate("document.querySelectorAll('#f1-map-grid .f1m-card').length")==23,'F1: 23 circuit map cards present')
    ok(pg.evaluate("document.querySelectorAll('#f1-map-grid a[href*=\"sports-sim.html?sim=kart&track=\"]').length")==23,'F1: every circuit card links to its race in the Simulation Arena')
    ok(pg.evaluate("[...document.querySelectorAll('.circuit-card')].every(c=>!c.querySelector('details')||/Driver, most wins|Most recent winner|Winner, \\d{4}/.test(c.textContent))"),'F1: circuit cards carry most-wins driver and most recent winner')
    ok(pg.evaluate("[...document.querySelectorAll('#f1-current-season tbody tr')].filter(r=>!r.closest('.f1-qatar-class')).map(r=>+r.cells[0].textContent).every((n,i)=>n===i+1)"),'F1: 2026 results in strict round order 1,2,3...')
    ok(not re.search(r'1st win',pg.inner_text('main'),re.I),'F1: no "1st win" labels')
    # removed catch-all pages and the router
    for gone in ['circuits-stadiums','sports-championships','sports-command-centre','sports-comparison-lab','world-championships','global-championships-explorer','domestic-league-atlas','champion-journeys','stadium-night']:
        ok(not os.path.exists(os.path.join(root,gone+'.html')),'%s.html removed'%gone)
    pg.goto(BASE+'/sports.html?sport=nba'); pg.wait_for_timeout(1500); ok(pg.url.split('#')[0].endswith('/nba.html'),'router: sports.html?sport=nba -> nba.html (%s)'%pg.url)
    pg.goto(BASE+'/sports.html#f1'); pg.wait_for_timeout(1500); ok('/f1.html' in pg.url,'router: sports.html#f1 -> f1.html')
    ok(not errs,'no page errors %s'%errs[:2])
    b.close()
srv.kill()
print('ROOM CHECKS FAILED: '+'; '.join(bad[:12]) if bad else 'ALL ROOM CHECKS PASSED'); sys.exit(1 if bad else 0)
