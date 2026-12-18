#!/usr/bin/env python3
"""Builds animals-az.html and animal.html (T8dl) from the shell of animals.html (head, site header, footer)."""
import re, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(ROOT, 'animals.html'), encoding='utf-8').read()
head_end = s.index('<main'); main_end = s.index('</main>') + len('</main>')
head = s[:head_end]; tail = s[main_end:]
# the tail: keep only the generic site scripts and footer (drop zoo, explorer and station scripts)
tail = re.sub(r'<link rel="stylesheet" href="zoo-500\.css"><link rel="stylesheet" href="explorer\.css"><link rel="stylesheet" href="stations\.css">\s*', '', tail)
tail = re.sub(r'<script src="data\.js"></script>\s*<script src="script\.js"></script>\s*', '', tail)
tail = re.sub(r'<script src="explorer-core\.js"></script>.*?<script defer src="zoo-walk\.js"></script>', '', tail, flags=re.S)
assert 'zoo-walk' not in tail and 'explorer-core' not in tail
def page(fn, title, desc, main, scripts, extra_css='<link rel="stylesheet" href="az.css">'):
    h = head
    h = h.replace('data-lab-page="animals.html"', 'data-lab-page="%s"' % fn)
    h = re.sub(r'<title>.*?</title>', '<title>%s</title>' % title, h)
    h = re.sub(r'(<meta name="description" content=")[^"]*', r'\g<1>' + desc, h)
    h = re.sub(r'(<meta property="og:title" content=")[^"]*', r'\g<1>' + title, h)
    h = re.sub(r'(<meta property="og:description" content=")[^"]*', r'\g<1>' + desc, h)
    h = h.replace('lazer-learning-lab.netlify.app/animals.html', 'lazer-learning-lab.netlify.app/' + fn)
    h = h.replace('</head>', extra_css + '</head>')
    t = tail.replace('<script defer="" src="release-polish.js"></script>', scripts + '<script defer="" src="release-polish.js"></script>', 1)
    out = h + main + t
    open(os.path.join(ROOT, fn), 'w', encoding='utf-8').write(out)
    print('wrote', fn, len(out))
SC = '<script src="world-map-data.js"></script><script src="az-index.js"></script><script src="az-ui.js"></script><script src="az-pages.js"></script>'
wing = '<a class="lll-wing-label" href="wing-experiences.html?wing=5" aria-label="Wing 05 · World &amp; Cultures"><b>05</b><span>WING · World &amp; Cultures</span></a>'
page('animals-az.html', 'Animals A–Z — Lazer Learning Lab',
     'Every animal in the Lab’s A–Z, 2,770 of them, by letter: wild animals, dinosaurs, insects, dog breeds and pets. Each has a profile with diet, lifespan, weight, status and a world map.',
     '<main class="legacy-page-main" id="main-content">' + wing + '<div class="az-wrap"><span class="az-kick">Wing 05 · Animals</span><h1>Animals A–Z</h1><p class="lede">Pick a letter to see every animal that starts with it: wild animals, extinct giants, insects, fish, dog breeds and pets. Each one has its own profile with a quick-facts table and a world map of where it lives, and every one has an enclosure in the <a href="animals.html#station-zoo">walkable zoo</a>. Facts the Lab has not sourced say so.</p><div id="az-index"></div></div></main>', SC)
page('animal.html', 'Animal profile — Lazer Learning Lab',
     'An animal profile from the Lab’s A–Z: diet, activity, lifespan, weight, conservation status, range and a world map.',
     '<main class="legacy-page-main" id="main-content">' + wing + '<div class="az-wrap" id="az-profile" aria-live="polite"><p class="az-muted">Loading the profile…</p></div></main>', SC)
