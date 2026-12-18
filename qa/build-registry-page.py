#!/usr/bin/env python3
"""Builds hangar-registry.html (T8dl) from the shell of animals.html."""
import re, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(ROOT, 'animals.html'), encoding='utf-8').read()
head_end = s.index('<main'); main_end = s.index('</main>') + len('</main>')
head = s[:head_end]; tail = s[main_end:]
tail = re.sub(r'<link rel="stylesheet" href="zoo-500\.css"><link rel="stylesheet" href="explorer\.css"><link rel="stylesheet" href="stations\.css">\s*', '', tail)
tail = re.sub(r'<script src="data\.js"></script>\s*<script src="script\.js"></script>\s*', '', tail)
tail = re.sub(r'<script src="explorer-core\.js"></script>.*?<script defer src="zoo-walk\.js"></script>', '', tail, flags=re.S)
assert 'zoo-walk' not in tail and 'explorer-core' not in tail
fn = 'hangar-registry.html'; title = 'Hangar Registry — Lazer Learning Lab'
desc = 'Every tank, fighter aircraft, battleship, jet airliner and early airline on the lists the Lab follows, with country, date and fate. Specifications the lists do not give say Not yet sourced.'
h = head.replace('data-lab-page="animals.html"', 'data-lab-page="%s"' % fn).replace('data-lab-wing="05"', 'data-lab-wing="04"')
h = re.sub(r'<title>.*?</title>', '<title>%s</title>' % title, h)
h = re.sub(r'(<meta name="description" content=")[^"]*', r'\g<1>' + desc, h)
h = re.sub(r'(<meta property="og:title" content=")[^"]*', r'\g<1>' + title, h)
h = re.sub(r'(<meta property="og:description" content=")[^"]*', r'\g<1>' + desc, h)
h = h.replace('lazer-learning-lab.netlify.app/animals.html', 'lazer-learning-lab.netlify.app/' + fn)
h = h.replace('</head>', '<link rel="stylesheet" href="az.css"></head>')
wing = '<a class="lll-wing-label" href="wing-experiences.html?wing=4" aria-label="Wing 04 · Discovery &amp; Innovation"><b>04</b><span>WING · Discovery &amp; Innovation</span></a>'
main = ('<main class="legacy-page-main" id="main-content">' + wing + '<div class="az-wrap"><span class="az-kick">Wing 04 · Hangar</span><h1>Hangar Registry</h1>'
        '<p class="lede">The long lists behind the Hangar: main battle tanks by generation, fighter aircraft, battleships, jet airliners and early airlines. Each row gives what its source list states. '
        'The <a href="hangar.html">Hangar</a> holds the full specification pages for the headline machines; the <a href="aircraft-airlines.html">airline directory</a> holds the modern airlines.</p>'
        '<div id="reg-root"></div></div></main>')
sc = '<script src="hangar-data.js"></script><script src="aviation-data.js"></script><script src="airlines-directory-data.js"></script><script src="registry-data.js"></script><script src="registry-pages.js"></script>'
t = tail.replace('<script defer="" src="release-polish.js"></script>', sc + '<script defer="" src="release-polish.js"></script>', 1)
assert sc in t
open(os.path.join(ROOT, fn), 'w', encoding='utf-8').write(h + main + t); print('wrote', fn)
