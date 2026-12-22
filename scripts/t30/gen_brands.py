import json,re,os
H=os.path.dirname(os.path.abspath(__file__))+'/'
exec(open(H+'brands_data.py',encoding='utf-8').read())
R=os.path.abspath(H+'../..')+'/'
js='window.LLL_BRANDS='+json.dumps({'read':'22 December 2026','brands':B},ensure_ascii=False,separators=(',',':'))+';\n'
open(R+'brands-data.js','w',encoding='utf-8').write(js)
t=open(R+'conquerors.html').read()
head=t[:t.index('<main')]; tail=t[t.index('</main>')+7:]
head=head.replace('<link rel="stylesheet" href="conquerors.css">','<link rel="stylesheet" href="brands.css">')
head=re.sub(r'<title>[^<]*</title>','<title>Global Brands Hall · Lazer Learning Lab</title>',head)
desc='Fifty global brands from every inhabited continent: headquarters, founding year, parent company, latest reported revenue with its fiscal year, reach, ambassadors and flagship products, each with its official site.'
head=re.sub(r'(<meta name="description" content=")[^"]*',r'\g<1>'+desc,head)
head=re.sub(r'(<meta property="og:title" content=")[^"]*',r'\g<1>Global Brands Hall',head)
head=re.sub(r'(<meta property="og:description" content=")[^"]*',r'\g<1>'+desc,head)
head=head.replace('data-lab-page="conquerors.html"','data-lab-page="brands.html"')
tail=tail.replace('<script src="world-map-data.js"></script><script src="conquerors-data.js"></script><script defer src="conquerors.js"></script>','<script src="brands-data.js"></script><script defer src="brands.js"></script>')
assert 'brands.js' in tail and 'brands.css' in head
main='''<main class="br-main" id="main-content">
<section class="br-hero wrap" aria-labelledby="br-title">
  <p class="eyebrow">Wing 17 · Global Brands &amp; Industry</p>
  <h1 id="br-title">Global Brands Hall</h1>
  <p class="br-lede">Fifty brands from Europe, East and South Asia, the Americas, Africa, the Middle East and Oceania. Each profile gives the headquarters, the founding year, who owns it, the latest revenue it reported with the fiscal year, how far it reaches, its ambassadors and its flagship products, with a link to the official site.</p>
  <p class="br-notice" role="note">Revenue is shown in the currency the company reports, for the fiscal year named beside it, so figures are not converted or ranked against each other. The Lab is not affiliated with any brand listed here.</p>
  <div class="br-links"><a class="btn" href="global-companies.html">Global companies →</a><a class="btn" href="destinations.html">Destinations atlas →</a><a class="btn" href="economic-ideas.html">Economic ideas →</a></div>
</section>
<a class="lll-wing-label" href="wing-experiences.html?wing=17" aria-label="Wing 17 · Global Brands &amp; Industry"><b>17</b><span>WING · Global Brands &amp; Industry</span></a>
<section class="br-sec wrap" aria-labelledby="br-find-h">
  <h2 id="br-find-h">Find a brand</h2>
  <div class="br-tools">
    <div class="br-chips" role="group" aria-label="Filter by region" id="br-region"></div>
    <div class="br-row">
      <label class="br-field"><span>Category</span><select id="br-cat"></select></label>
      <label class="br-field br-grow"><span>Search</span><input id="br-q" type="search" placeholder="Name, product or city" autocomplete="off"></label>
    </div>
    <p class="br-count" id="br-count" aria-live="polite"></p>
  </div>
  <div class="br-grid" id="br-grid"></div>
</section>
<section class="br-sec wrap" aria-labelledby="br-method-h">
  <h2 id="br-method-h">How these profiles were made</h2>
  <ul class="br-method">
    <li>Headquarters, founding year, owner, revenue, staff numbers and products come from each company's English Wikipedia infobox and lead, read on 21 and 22 December 2026, which in turn cite annual reports.</li>
    <li>Where Wikipedia gave no revenue, the figure comes from the company's own results as reported in the press, and the profile names that source.</li>
    <li>Where a brand belongs to a larger company that does not report it on its own (LINE, Grand Seiko, Xperia, Uniqlo, BBC Film), the profile says so and gives the parent's figure.</li>
    <li>Ambassadors appear only where a source names a signing and its year.</li>
  </ul>
</section>
<div class="br-modal" id="br-modal" hidden>
  <div class="br-scrim" data-close></div>
  <div class="br-dialog" role="dialog" aria-modal="true" aria-labelledby="br-m-title" tabindex="-1">
    <button class="br-x" type="button" data-close aria-label="Close profile">×</button>
    <div id="br-m-body"></div>
  </div>
</div>
</main>'''
open(R+'brands.html','w',encoding='utf-8').write(head+main+tail)
open(R+'brands.css','w',encoding='utf-8').write(open(H+'brands.css.tpl',encoding='utf-8').read())
open(R+'brands.js','w',encoding='utf-8').write(open(H+'brands.js.tpl',encoding='utf-8').read())
print('ok',len(js))
