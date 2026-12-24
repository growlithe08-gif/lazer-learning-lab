"""Adds title/description/Open Graph tags and decorative-canvas aria to every root .html page, and writes robots.txt + sitemap.xml.
Re-runnable. BASE is the public site URL: change it here and re-run before deploying to a custom domain."""
import re, glob, json, html, sys, os
BASE = 'https://lazer-learning-lab.netlify.app'
rooms = {}
if os.path.exists('qa/rooms-index.json'):
    rooms = {r['file']: r['description'] for r in json.load(open('qa/rooms-index.json'))}
EXTRA = {
 'airport-terminal.html': 'Roam an interactive airport terminal: gates, duty-free and passport stamps for the destination you flew to.',
 'city-isometric.html': 'An isometric city viewer to explore districts and landmarks.',
 'departures.html': 'Pick a destination, get a boarding pass and fly quickly or try the optional stylised 2.5D cockpit for takeoff, cruise and landing.',
 'field-notes.html': 'This page has moved to the Research Log, where every country has its own dossier.',
 'manual.html': 'How to use Lazer Learning Lab: rooms, tools, saving progress and citing sources in class projects.',
 'study-room.html': 'Your Study Room: a shelf of trophies, passport chops and keepsakes, with a save code you can export and import.',
}
def clean(t): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', t))).strip()
for f in sorted(glob.glob('*.html')):
    s = open(f, encoding='utf-8', errors='ignore').read(); o = s
    t = re.search(r'<title>(.*?)</title>', s, re.S); title = clean(t.group(1)) if t else f
    m = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', s)
    desc = html.unescape(m.group(1)).strip() if m else ''
    if not desc: desc = EXTRA.get(f) or rooms.get(f, '')
    if not desc:
        p = re.search(r'<main\b.*?<p[^>]*>(.*?)</p>', s, re.S)
        desc = clean(p.group(1)) if p else ''
    if len(desc) < 40: desc = (desc + ' ' if desc else '') + title + ' in the Lazer Learning Lab, an observatory-themed learning museum.'
    desc = desc[:200].rstrip()
    url = BASE + '/' + ('' if f == 'index.html' else f)
    e = lambda x: html.escape(x, quote=True)
    add = ''
    if not m: add += '<meta name="description" content="%s">\n' % e(desc)
    if 'og:title' not in s:
        add += '<meta property="og:title" content="%s">\n<meta property="og:description" content="%s">\n<meta property="og:type" content="website">\n<meta property="og:url" content="%s">\n' % (e(title), e(desc), e(url))
    if f == 'index.html' and 'google-site-verification' not in s:
        add += '<!-- <meta name="google-site-verification" content="YOUR_CODE_HERE" /> -->\n'
    if add: s = s.replace('</title>', '</title>\n' + add.rstrip('\n'), 1)
    s = re.sub(r'<canvas class="hero-canvas">', '<canvas class="hero-canvas" aria-hidden="true">', s)
    s = re.sub(r'(<meta property="og:url" content=")[^"]*(">)', lambda m: m.group(1) + e(url) + m.group(2), s)
    if s != o: open(f, 'w', encoding='utf-8').write(s)
def _checker_hidden():
    m = re.search(r'missing:(\d+)', open('lll-checker-gate.js', encoding='utf8').read())
    return bool(m) and int(m.group(1)) == 0
import datetime as _dt
_TODAY = '2026-12-30'  # release stamp: Week of December 30, 2026
pages = [p for p in sorted(glob.glob('*.html')) if p not in ('404.html', 'sports.html')]
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for f in pages:
    if f == 'photo-checker.html' and _checker_hidden(): continue   # retired once no tracked photo slot is missing
    if f in ('field-notes.html', 'circuit-drive.html', 'animal-atlas.html'): continue   # redirect pages: the Research Log URLs below replace it
    _head = open(f, encoding='utf-8', errors='ignore').read(4000)
    if 'http-equiv="refresh"' in _head or re.search(r'<meta[^>]+name="robots"[^>]+noindex', _head): continue   # T9c: redirect stubs and noindex pages stay out of the sitemap
    sm.append('  <url><loc>%s</loc><lastmod>%s</lastmod></url>' % (BASE + '/' + ('' if f == 'index.html' else f), _TODAY))
import re as _re
_codes = sorted(set(_re.findall(r'^\s*code:\s*["\']([a-z]{2})["\']', open('data.js', encoding='utf8').read(), _re.M)))
for c in _codes: sm.append('  <url><loc>%s/research-log.html?c=%s</loc></url>' % (BASE, c))
print('country Research Log URLs:', len(_codes))
sm.append('</urlset>'); open('sitemap.xml', 'w').write('\n'.join(sm) + '\n')
open('robots.txt', 'w').write('User-agent: *\nAllow: /*.html$\nAllow: /\nDisallow: /qa/\nDisallow: /beam-server/\nDisallow: /netlify/\nDisallow: /*.json$\nDisallow: /*.csv$\n\nSitemap: %s/sitemap.xml\n' % BASE)
print(len(pages), 'pages')
