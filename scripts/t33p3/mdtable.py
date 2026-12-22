"""Parse the markdown tables Firecrawl returns for Wikipedia list pages (saved in scripts/t33p3/raw/).
Footnote markers are dropped; link text is kept, and the first link of a cell is returned as its URL."""
import re
NOTE = re.compile(r'\[\\\[[^\]]*\\\]\]\((?:[^()\s]|\([^()\s]*\))*\)')
LINK = re.compile(r'\[([^\]]*)\]\((https?://(?:[^()\s]|\([^()\s]*\))+)(?:\s+"[^"]*")?\)')
def section(md, start, end=None):
    s = md.index(start); e = md.index(end, s) if end else len(md); return md[s:e]
def cells(line):
    line = line.strip()
    if line.startswith('|'): line = line[1:]
    if line.endswith('|'): line = line[:-1]
    return [c.strip() for c in line.split(' | ')]
def text(c):
    c = re.sub(r'!\[[^\]]*\]\((?:[^()\s]|\([^()\s]*\))*\)', '', NOTE.sub('', c)); c = LINK.sub(lambda m: m.group(1), c)
    c = c.replace('<br>(', ' (').replace('<br>', ', ').replace('_', '').replace('\\', '')
    return re.sub(r'\s+', ' ', c).replace('( ', '(').strip(' ,')
def links(c):
    # a link to an article that does not exist (a 'redlink' edit page) keeps its text but loses its URL
    return [(m.group(1), None if 'redlink=1' in m.group(2) else m.group(2)) for m in LINK.finditer(NOTE.sub('', c))]
def num(c):
    m = re.search(r'-?[\d,]+(?:\.\d+)?', text(c).replace('\u2212', '-'))
    return float(m.group().replace(',', '')) if m else None
def rows(block):
    out = []
    for l in block.split('\n'):
        if not l.startswith('| ') or l.startswith('| ---'): continue
        out.append(cells(l))
    return out
