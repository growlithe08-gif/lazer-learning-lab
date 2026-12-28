#!/usr/bin/env python3
"""Puts candidate photographs with an open licence into staging-photos/ for the owner to look at. Nothing goes live by itself.

  python3 scripts/t54/stage_open_photos.py                        dry run (default): shows what would be fetched, downloads and writes nothing
  python3 scripts/t54/stage_open_photos.py --fetch --limit 50     fetches up to 50 pictures into staging-photos/
  python3 scripts/t54/stage_open_photos.py --fetch --room wild-largest-fish
  python3 scripts/t54/stage_open_photos.py --promote-approved staging-photos/credits.csv [--target DIR] [--overwrite]
                                                                  copies the rows with approved=yes next to index.html

A picture is found only through the Wikidata entry of the subject (property P18, "image"), never by a search for words. Which slot
belongs to which entry stands in qa/slot-qids.json (node scripts/t54/slot_qids.cjs). The name must also match a label or alias of the entry
(mul or en). Only Public domain, CC0, CC BY and CC BY-SA pass; everything else is written to staging-photos/rejected.csv with the reason.
On a 429 the script waits 63 seconds. It always sends the same user agent. Progress stands in staging-photos/checkpoint.json, so an
interrupted run goes on where it stopped. Needs Pillow for downloads."""
import argparse, csv, datetime, html, io, json, os, re, shutil, sys, time, unicodedata, urllib.error, urllib.parse, urllib.request
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); UA = 'open-photo-stager/1.0 (python-urllib)'
WD, CO = 'https://www.wikidata.org/w/api.php', 'https://commons.wikimedia.org/w/api.php'; CO2 = 'https://en.wikipedia.org/w/api.php'; WAIT, LONG = 63, 1400
HEAD = '/* Credits of photographs taken over by scripts/t54/stage_open_photos.py. Shown on policy.html by photo-credits.js. */\n'
FIELDS = ['slot_id', 'owning_page', 'card_title', 'wikidata_qid', 'commons_file', 'author', 'licence', 'licence_url', 'source_url', 'fetch_date', 'dimensions', 'approved']

def fold(s): return re.sub(r'[^a-z0-9]+', ' ', ''.join(c for c in unicodedata.normalize('NFKD', re.sub(r'\s*\([^)]*\)$', '', s or '')) if not unicodedata.combining(c)).lower()).strip()
def plain(s): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()
def licence(short, url='', terms=''):
    """(True, clean name) for an allowed licence, else (False, reason). An unknown licence is never allowed."""
    s = re.sub(r'[\s_-]+', ' ', plain(short)).strip().lower()
    if not s: return False, 'no licence given'
    u = (url or '').lower(); a = s + ' ' + plain(terms).lower()
    if re.search(r'\b(nc|noncommercial|non commercial)\b', a) or re.search(r'/by-[a-z-]*nc', u): return False, 'not for commercial use: ' + short
    if re.search(r'\b(nd|noderivs|no derivatives|no derivative works)\b', a) or re.search(r'/by-[a-z-]*nd', u): return False, 'no changes allowed: ' + short
    if 'fair use' in a or 'non free' in a or 'all rights reserved' in a: return False, 'not free: ' + short
    if re.fullmatch(r'(public domain|pd|pd [a-z0-9 .]+|no restrictions)', s): return s != 'no restrictions', 'Public domain' if s != 'no restrictions' else 'licence not on the list: ' + short
    if re.fullmatch(r'cc0( 1\.0)?|cc ?zero', s): return True, 'CC0 1.0'
    m = re.fullmatch(r'cc by( sa)?( \d\.\d)?((?: [a-z]{2,3})?)', s)
    if m: return True, 'CC BY' + ('-SA' if m[1] else '') + (m[2] or '') + (m[3].upper() if m[3] else '')
    return False, 'licence not on the list: ' + short
def bad_file(name, mime, w, h):
    n = name.lower()
    if mime not in ('image/jpeg', 'image/png', 'image/webp', 'image/tiff'): return 'not a photograph format: ' + (mime or 'unknown')
    if re.search(r'\b(flag|coat of arms|logo|icon|seal|emblem|map|placeholder|no image|noimage|blank|locator|diagram)\b', re.sub(r'[_\-.]+', ' ', n)): return 'flag, map, logo or placeholder'
    if min(w or 0, h or 0) < 400: return 'too small: %sx%s' % (w, h)
    return ''

class Net:
    """All requests go through here; the tests put their own in its place."""
    def __init__(self, sleep=time.sleep): self.sleep, self.waits = sleep, 0
    def raw(self, url):
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60) as r: return r.read()
    def get(self, url, tries=5):
        for i in range(tries):
            try: return self.raw(url)
            except urllib.error.HTTPError as e:
                if e.code != 429 or i == tries - 1: raise
                self.waits += 1; print('  429: waiting %d s' % WAIT, flush=True); self.sleep(WAIT)
    def api(self, base, **q): return json.loads(self.get(base + '?' + urllib.parse.urlencode(dict(q, format='json', formatversion=2))))

class Stage:
    def __init__(self, root, out, net): self.root, self.out, self.net = root, out, net; self.ck = {}; self.f = os.path.join(out, 'checkpoint.json')
    def path(self, *p): return os.path.join(self.out, *p)
    def load(self): self.ck = json.load(open(self.f, encoding='utf8')) if os.path.exists(self.f) else {}
    def save(self): os.makedirs(self.out, exist_ok=True); t = self.f + '.tmp'; json.dump(self.ck, open(t, 'w', encoding='utf8'), ensure_ascii=False, indent=0); os.replace(t, self.f)
    def todo(self, room, limit):
        M = json.load(open(os.path.join(self.root, 'photo-checker-manifest.json'), encoding='utf8'))['rows']; Q = json.load(open(os.path.join(self.root, 'qa', 'slot-qids.json'), encoding='utf8')); L = []; free = 0
        for r in M:
            s = r['path']; k = Q.get(s)
            if any(os.path.exists(os.path.join(self.root, p)) for p in r.get('acceptedPaths') or [s]): continue
            if room and room not in (k or {}).get('how', '') and fold(room) != fold(r['exhibit']) and not s.startswith(room + '-'): continue
            if not k: free += 1; continue
            if s in self.ck: continue
            L.append(dict(slot=s, page=r['exhibit'], title=plain(r['subject']).split(' (one ')[0], **k))
        return L, free
    def entries(self, rows):
        """fills qid and image, or reason"""
        for by in ('q', 't'):
            R = [r for r in rows if (by == 'q') == ('q' in r)]
            for i in range(0, len(R), 50):
                P = R[i:i + 50]; a = {'ids': '|'.join(sorted({r['q'] for r in P}))} if by == 'q' else {'sites': 'enwiki', 'titles': '|'.join(sorted({r['t'] for r in P}))}
                E = self.net.api(WD, action='wbgetentities', props='labels|aliases|claims|sitelinks', languages='mul|en', sitefilter='enwiki', **a).get('entities', {}); T = {(e.get('sitelinks') or {}).get('enwiki', {}).get('title'): e for e in E.values()}
                for r in P:
                    e = E.get(r['q']) if by == 'q' else T.get(r['t'])
                    if not e or 'missing' in e: r['why'] = 'no Wikidata entry for this title'; continue
                    r['qid'] = e['id']; N = {fold(v['value']) for v in (e.get('labels') or {}).values()} | {fold(v['value']) for A in (e.get('aliases') or {}).values() for v in A}
                    if by == 't': N.add(fold(r['t']))
                    if r.get('n') and fold(r['n']) not in N: r['why'] = 'name “%s” is not a label or alias of %s' % (r['n'], e['id']); continue
                    C = [c for c in (e.get('claims') or {}).get('P18', []) if c.get('rank') != 'deprecated' and c['mainsnak'].get('snaktype') == 'value']; C.sort(key=lambda c: c.get('rank') != 'preferred')
                    if not C: r['why'] = 'the entry has no picture'; continue
                    r['file'] = C[0]['mainsnak']['datavalue']['value']
    def commons(self, **q):
        """Commons itself, or, where a network blocks it, the English Wikipedia, which serves the records of the same shared files."""
        if not getattr(self, 'other', False):
            try: return self.net.api(CO, **q)
            except urllib.error.HTTPError: raise
            except urllib.error.URLError: self.other = True; print('  Commons cannot be reached from here; asking the English Wikipedia about the same files', flush=True)
        return self.net.api(CO2, **q)
    def files(self, rows):
        R = [r for r in rows if r.get('file')]
        for i in range(0, len(R), 50):
            P = R[i:i + 50]; q = self.commons(action='query', prop='imageinfo', iiprop='url|size|mime|extmetadata', iiurlwidth=LONG, iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|Credit|UsageTerms|ImageDescription', titles='|'.join(sorted({'File:' + r['file'] for r in P}))).get('query', {})
            nm = {n['from']: n['to'] for n in q.get('normalized', [])}; I = {p['title']: p for p in q.get('pages', [])}
            for r in P:
                t = 'File:' + r['file']; p = I.get(nm.get(t, t)) or {}; g = (p.get('imageinfo') or [None])[0] if p.get('imagerepository', 'shared') in ('shared', 'local' if not getattr(self, 'other', False) else 'shared') else None
                if not g: r['why'] = 'the file is not on Wikimedia Commons'; continue
                m = {k: v.get('value', '') for k, v in (g.get('extmetadata') or {}).items()}; ok, l = licence(m.get('LicenseShortName', ''), m.get('LicenseUrl', ''), m.get('UsageTerms', ''))
                if not ok: r['why'] = l; continue
                r['why'] = bad_file(r['file'], g.get('mime'), g.get('width'), g.get('height')); r.update(licence=l, licence_url=m.get('LicenseUrl', ''), author=plain(m.get('Artist') or m.get('Credit')), source=g.get('descriptionurl', ''), size='%sx%s' % (g.get('width'), g.get('height')), get=g.get('thumburl') or g.get('url'), about=plain(m.get('ImageDescription'))[:300])
                if not r['why'] and l.startswith('CC BY') and not r['author']: r['why'] = 'no author given, but the licence asks for one'
    def run(self, a):
        self.load(); L, free = self.todo(a.room, a.limit); dry = not a.fetch; print('%d open slots tied to an entry%s, %d without a certain entry, %d done before' % (len(L), ' for ' + a.room if a.room else '', free, len(self.ck)))
        got = 0; seen = 0
        while L and got < a.limit:
            P, L = L[:50], L[50:]; P = P[:max(1, a.limit)] if dry else P; self.entries(P); self.files(P)
            for r in P:
                if got >= a.limit: break
                seen += 1
                if r.get('why'): print('  no   %-42s %s' % (r['slot'], r['why']))
                else:
                    print('  %s %-42s %s · %s · %s' % ('yes ' if dry else 'save', r['slot'], r['file'], r['licence'], r['author'][:50])); got += 1
                    if not dry:
                        try: self.keep(r)
                        except (urllib.error.URLError, OSError, ValueError) as e: r['why'] = 'download failed: %s' % e; got -= 1; print('       ', r['why']); continue   # not in the checkpoint: tried again next time
                if not dry: self.ck[r['slot']] = {k: r.get(k, '') for k in ('page', 'title', 'qid', 'file', 'author', 'licence', 'licence_url', 'source', 'size', 'why', 'about', 'date')}
            if not dry: self.save()
            if dry and got + seen >= a.limit: break
        if dry: print('dry run: %d looked at, %d would be saved. Nothing was downloaded or written. Add --fetch to do it.' % (seen, got))
        else: self.sheets(); print('%d pictures saved, %d looked at. Open staging-photos/review.html' % (got, seen))
        return got
    def keep(self, r):
        from PIL import Image, ImageOps
        p = self.path(r['slot'])
        if os.path.exists(p): r['why'] = ''; r['date'] = datetime.date.today().isoformat(); return   # never overwrite a staged file
        im = ImageOps.exif_transpose(Image.open(io.BytesIO(self.net.get(r['get']))))
        if im.mode in ('RGBA', 'LA', 'P'): im = im.convert('RGBA'); g = Image.new('RGB', im.size, 'white'); g.paste(im, mask=im.getchannel('A')); im = g
        im = im.convert('RGB'); im.thumbnail((LONG, LONG)); os.makedirs(self.out, exist_ok=True); im.save(p, 'JPEG', quality=86, optimize=True); r['size'] = '%dx%d' % im.size; r['date'] = datetime.date.today().isoformat()
    def sheets(self):
        old = {}; c = self.path('credits.csv')
        if os.path.exists(c): old = {x['slot_id']: x.get('approved', '') for x in csv.DictReader(open(c, encoding='utf-8-sig', newline=''))}   # the owner's marks stay
        R = [dict(slot_id=s, owning_page=v['page'], card_title=v['title'], wikidata_qid=v['qid'], commons_file=v['file'], author=v['author'], licence=v['licence'], licence_url=v['licence_url'], source_url=v['source'], fetch_date=v['date'], dimensions=v['size'], approved=old.get(s, '')) for s, v in sorted(self.ck.items()) if not v['why'] and os.path.exists(self.path(s))]
        json.dump(R, open(self.path('credits.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
        with open(c, 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, FIELDS); w.writeheader(); w.writerows(R)
        with open(self.path('rejected.csv'), 'w', encoding='utf-8-sig', newline='') as f: w = csv.writer(f); w.writerow(['slot_id', 'wikidata_qid', 'commons_file', 'reason']); w.writerows([s, v['qid'], v['file'], v['why']] for s, v in sorted(self.ck.items()) if v['why'])
        e = lambda s: html.escape(str(s), quote=True); link = lambda u, t: '<a href="%s" rel="noopener noreferrer" target="_blank">%s</a>' % (e(u), e(t)) if re.match(r'https?://', u or '') else e(t)
        cards = ''.join('<li><img src="%s" alt="" loading="lazy" width="280" height="210"><div><strong>%s</strong><span>%s</span><span>%s</span><span>by %s</span><span class="l">%s</span><span>%s</span></div></li>' % (e(urllib.parse.quote(r['slot_id'])), e(r['card_title']), e(r['owning_page']), e(r['slot_id']), e(r['author'] or 'unknown'), link(r['licence_url'], r['licence']), link(r['source_url'], 'Page of the file')) for r in R)
        open(self.path('review.html'), 'w', encoding='utf8').write('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Photographs to look at</title><style>body{margin:0;padding:20px;background:#0b1524;color:#f2f6fb;font:16px/1.5 system-ui,sans-serif}ul{list-style:none;margin:0;padding:0;display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(min(100%%,280px),1fr))}li{background:#fbf6e9!important;color:#1c1508!important;border-radius:12px;overflow:hidden}img{display:block;width:100%%;height:210px;object-fit:contain;background:#e4dcc8}li div{display:grid;gap:3px;padding:12px;overflow-wrap:anywhere}li span,li strong,li a{color:#1c1508!important}.l{justify-self:start;border:1px solid #6a5a34;border-radius:99px;padding:1px 9px}</style><h1>%d photographs to look at</h1><p>Write <b>yes</b> in the column “approved” of credits.csv for each one you want, then run the script with --promote-approved.</p><ul>%s</ul></html>' % (len(R), cards))
    def promote(self, f, target, over):
        n = 0; slots = {r['path'] for r in json.load(open(os.path.join(self.root, 'photo-checker-manifest.json'), encoding='utf8'))['rows']}; cp = os.path.join(target, 'photo-credits-data.js'); t = open(cp, encoding='utf8').read() if os.path.exists(cp) else ''; C = json.loads(t[t.index('=') + 1:].strip().rstrip(';')) if '=' in t else {}
        for r in csv.DictReader(open(f, encoding='utf-8-sig', newline='')):
            s = (r.get('slot_id') or '').strip()
            if (r.get('approved') or '').strip().lower() != 'yes': continue
            if s not in slots or os.path.basename(s) != s: print('  skipped, not a slot:', s); continue
            a, b = self.path(s), os.path.join(target, s)
            if not os.path.exists(a): print('  skipped, not staged:', s); continue
            if not licence(r.get('licence', ''), r.get('licence_url', ''))[0]: print('  skipped, licence not allowed:', s, r.get('licence')); continue
            if os.path.exists(b) and not over: print('  kept your own file:', s); continue
            shutil.copyfile(a, b); C[s] = {k: r.get(k, '') for k in ('author', 'licence', 'licence_url', 'source_url', 'commons_file')}; n += 1
        if n: open(cp, 'w', encoding='utf8').write(HEAD + 'window.LLL_PHOTO_CREDITS=' + json.dumps(dict(sorted(C.items())), ensure_ascii=False, indent=1) + ';\n')
        print('%d photographs copied to %s; their credits are in photo-credits-data.js and show on the policy page' % (n, target)); return n

def main(argv=None, net=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); g = p.add_mutually_exclusive_group()
    g.add_argument('--dry-run', action='store_true', help='show only (default)'); g.add_argument('--fetch', action='store_true', help='download into staging-photos/'); g.add_argument('--promote-approved', metavar='CSV')
    p.add_argument('--limit', type=int, default=20); p.add_argument('--room', default='', help='page name or slot prefix, e.g. wild-largest-fish or bigfish'); p.add_argument('--target', default=''); p.add_argument('--overwrite', action='store_true', help='with --promote-approved: replace photographs that are already there'); p.add_argument('--root', default=ROOT, help=argparse.SUPPRESS); a = p.parse_args(argv)
    s = Stage(a.root, os.path.join(a.root, 'staging-photos'), net or Net()); 
    try: return s.promote(a.promote_approved, a.target or a.root, a.overwrite) if a.promote_approved else s.run(a)
    except urllib.error.URLError as e: sys.exit('Stopped: %s. What was saved so far stays; start it again later and it goes on from there.' % e)
if __name__ == '__main__': main()
