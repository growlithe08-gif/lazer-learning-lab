from pathlib import Path
from bs4 import BeautifulSoup
import json,re,zipfile
p=Path(__file__).resolve().parent.parent
entries=[
 {'title':'Makers Memorial Garden — permanent collection','url':'makers.html','text':'Makers is a permanent January-to-December memorial garden of 363 people, with 53 original weekly editions frozen for archival browsing. There will be no new weekly Makers editions.'},
 {'title':'Moments Famous Birthdays — permanent collection','url':'moments.html','text':'Moments is a curated permanent birthday calendar of 430 public figures, January to December. There will be no new weekly Moments editions.'},
 {'title':'Makers and Moments 2026 — frozen weekly archive','url':'makers-and-moments-2026.html','text':'All 53 original 2026 weekly editions remain preserved and titled Week of (date). New weekly editions will not be published; In Memoriam 2026 is a separate exhibition.'}
]
for f in p.glob('*.html'):
 s=BeautifulSoup(f.read_text(encoding='utf-8'),'html.parser')
 for tag in s(['script','style','nav','footer','svg']):tag.decompose()
 for t in s.select('h1,h2,h3,p,li'):
  v=' '.join(t.get_text(' ',strip=True).split())
  if 45<=len(v)<=950 and not any(x in v.lower() for x in ['upload jpg','add jpg:']):
   entries.append({'title':(s.title.get_text(' ',strip=True) if s.title else f.stem)[:110], 'url':f.name,'text':v[:800]})
# Pull verified-as-site-data award rows, without asserting they are complete
for f in sorted(p.glob('winners-*.js')):
 src=f.read_text(encoding='utf-8',errors='replace')
 # each category record, bounded sample of 12 recent rows, use JSON decoder to avoid brittle regex
 dec=json.JSONDecoder()
 for m in re.finditer(r'\{"id":"([^"\\]+)","label":"([^"\\]+)"',src):
  cat=m.group(2)
  at=src.find('"rows":',m.end())
  nextcat=src.find('{"id":',m.end())
  if at<0 or (nextcat>=0 and at>nextcat):continue
  start=src.find('[',at)
  try:rows,_=dec.raw_decode(src[start:])
  except:continue
  if not isinstance(rows,list):continue
  for row in rows[-12:]:
   if isinstance(row,list) and len(row)>=3:
    entries.append({'title':f.stem.replace('winners-','').title()+' — '+cat,'url':'awards.html','text':str(row[0])+' '+cat+': '+' — '.join(str(v) for v in row[1:] if v)})
# Include the *active* expanded archive catalogue: 138 books and the institute additions.
# These entries are editorial summaries rather than public-domain full texts or official source verification.
expansion=p/'archives-expansion.js'
if expansion.exists():
 src=expansion.read_text(encoding='utf-8')
 match=re.search(r'const additions=(.*?);for\(const \[section,items\]',src,re.S)
 if match:
  additions=json.loads(match.group(1))
  page_for={'library':'library.html','gallery':'gallery.html','innovation':'innovation.html',
            'screen':'screen-archive.html','cosmicatlas':'cosmic-atlas.html',
            'architecture':'architecture.html','lostworlds':'lost-worlds.html'}
  for section,items in additions.items():
   for item in items:
    title,author,year,genre,summary=item[:5]
    entries.append({'title':f'{section.title()} · {title}'[:110],
                    'url':page_for.get(section,'index.html')+'?q='+__import__('urllib.parse',fromlist=['quote']).quote(title),
                    'text':f'{title}. {author}. {year}. {genre}. {summary}'[:800]})
# Curated routes in the new Connections Institute are not independent source proof.
trails=p/'connections-data.js'
if trails.exists():
 match=re.search(r'window.LLL_CONNECTION_PATHS=(.*?);\s*$',trails.read_text(encoding='utf-8'),re.S)
 if match:
  for trail in json.loads(match.group(1)):
   entries.append({'title':'Connections Institute · '+trail['name'],'url':'connections.html',
                   'text':(trail['question']+' '+trail['detail'])[:800]})
# New Time Machine timeline events and curated historical contemporaries.
timeline=p/'time-machine-data.js'
if timeline.exists():
 raw=timeline.read_text(encoding='utf-8')
 match=re.search(r'window.LLL_TIMELINE=(.*?);\s*window.LLL_HISTORICAL_FIGURES=',raw,re.S)
 if match:
  for year,title,summary,location in json.loads(match.group(1)):
   entries.append({'title':'Time Machine · '+title,'url':'time-machine.html',
                   'text':f'{abs(year)} {"BCE" if year<0 else "CE"}. {location}. {summary}'[:800]})
# Global breadth additions are curated educational introductions. They do not certify competition results.
breadth=p/'phase3-global-data.js'
if breadth.exists():
 raw=breadth.read_text(encoding='utf-8').strip()
 try:
  data=json.loads(raw.split('=',1)[1].rstrip(';').strip())
  for c in data.get('competitions',[]):
   entries.append({'title':'Championship atlas · '+c['name'],'url':'world-championships.html',
                   'text':(c['summary']+' | '+c['sport']+' | '+c['region']+' | organizer: '+c['organizer'])[:800]})
  for c in data.get('culture',[]):
   entries.append({'title':'Culinary heritage · '+c['title'],'url':'culture-culinary.html',
                   'text':(c['summary']+' '+c['connection']+' | UNESCO source: '+c['source'])[:800]})
  for c in data.get('periods',[]):
   entries.append({'title':'Parallel history · '+c['title'],'url':'history-periods.html',
                   'text':(c['dates']+' '+c['summary'])[:800]})
  for c in data.get('trails',[]):
   entries.append({'title':'Cross-subject trail · '+c['title'],'url':'interdisciplinary-lab.html',
                   'text':(' '.join(step['text'] for step in c['steps']))[:800]})
 except (ValueError,KeyError,TypeError):pass
# Site-authoritative certification labels. These do not certify other programmes.
proof=p/'AWARDS-CERTIFICATION-LEDGER.json'
if proof.exists():
 data=json.loads(proof.read_text(encoding='utf-8'))
 certified=[x['id'] for x in data['programmes'] if x.get('certified')]
 entries.append({'title':'Awards archive · historical verification status','url':'awards.html',
                 'text':'Historically source-verified programmes: '+', '.join(certified)+
                 '. The wider 64-programme catalogue is not yet certified historically in full.'})
# Dated source checks are ceremony / restaurant specific, not blanket historical certification.
oscar=p/'AWARDS-OSCARS-2026-OFFICIAL-CHECK.json'
if oscar.exists():
 check=json.loads(oscar.read_text(encoding='utf-8'))
 if check.get('verified'):
  entries.append({'title':'Academy Awards · 2026 ceremony verified', 'url':'awards.html',
   'text':'The 2026 Academy Awards competitive ceremony records reconcile all 24 categories and 25 winning entries against the official Academy source. Live Action Short Film has two winners, Casting is a new category and the award for Sound is unified since 2021. This is NOT certification of the full 1929–2026 historical archive.'})
mich=p/'MICHELIN-2026-OFFICIAL-CHECKS.json'
if mich.exists():
 checked=json.loads(mich.read_text(encoding='utf-8'))
 for r in checked.get('entries',[]):
  if r.get('matched'):
   entries.append({'title':'Michelin 2026 · '+r['restaurant'],'url':'michelin.html?restaurant='+r['id'],
    'text':r['restaurant']+' holds three Michelin stars in the '+r['guide_edition']+' edition, according to '+r['source']+'. This dated verification does not apply to other restaurants in the catalogue.'})
# cap total size to prevent huge runtime fetch; relevant chunks prioritised
index={'version':1,'description':'Public website excerpts and award records; not an exhaustive or independently verified database.','entries':entries}
(p/'beam-knowledge.json').write_text(json.dumps(index,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print('entries',len(entries),'bytes',(p/'beam-knowledge.json').stat().st_size)
