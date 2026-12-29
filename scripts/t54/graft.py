# Puts a hall (stage, tools, cards) into an older championship page and leaves everything else of that page as it is. Run: python3 scripts/t54/graft.py olympics fifa-world-cup ...
# The hall comes from scripts/t54/pages/<page>.json through make_pages.py; the pieces stand between the marks hall:… and are replaced on every run. In the JSON: "graft": heading of the older part.
import json,re,sys,os,subprocess
P='scripts/t54/pages/%s.json'
for n in sys.argv[1:]:
    c=json.load(open(P%n));t='zz-graft-'+n;json.dump(c,open(P%t,'w'),ensure_ascii=False)
    try: subprocess.run([sys.executable,'scripts/t54/make_pages.py',t],check=True,capture_output=True);T=open(t+'.html').read()
    finally:
        for f in (P%t,t+'.html'):
            if os.path.exists(f): os.remove(f)
    T=T.replace(t+'.html',n+'.html')
    s=open(n+'.html').read();s=re.sub(r'<!-- hall:(\w+) -->.*?<!-- /hall:\1 -->','',s,flags=re.S)
    a=T.index('<h1>');b=T.index('</div></main>');body=T[a:b];body=re.sub(r'^<h1>.*?</h1>\s*','',body,flags=re.S)
    g=lambda x,e:re.findall(r'(?:src|href)="([^"]+\.%s)"'%e,x);have=set(g(s,'js'));css=set(g(s,'css'))
    js=[x for x in g(T,'js') if x not in have];st=[x for x in g(T,'css') if x not in css]
    hall='<!-- hall:main --><div class="qr eh ss hall-graft" data-keep-ink>'+body+'</div><h2 class="hall-old">%s</h2><!-- /hall:main -->'%c['graft']
    m=re.search(r'<div class="hazard"></div>',s) or re.search(r'</section>\s*(?:<a class="lll-wing-label".*?</a>)?|</header>(?=\s*<section)',s[s.index('<main'):],flags=re.S);assert m,n+': no place for the hall'
    if m.group(0)[:4]!='<div': k=s.index('<main')+m.end();s=s[:k]+'<!-- hall:place -->'+s[k:] if '<!-- hall:place -->' not in s else s;m=re.search('<!-- hall:place -->',s)
    s=s[:m.end()]+hall+s[m.end():]
    s=s.replace('</head>','<!-- hall:css -->'+''.join('<link rel="stylesheet" href="%s">'%x for x in st)+'<!-- /hall:css --></head>',1)
    i=s.rindex('</body>');s=s[:i]+'<!-- hall:js -->'+''.join('<script defer src="%s"></script>'%x for x in js)+'<!-- /hall:js -->'+s[i:]
    open(n+'.html','w').write(s);print(n,len(s),len(js),'scripts',len(st),'styles')
