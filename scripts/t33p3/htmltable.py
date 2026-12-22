"""Small HTML table reader for Wikipedia (Parsoid) markup: expands rowspan/colspan,
keeps superscript exponents as ^n, drops reference marks. Used by the T33-P3 prep scripts."""
import re, html as H

def _strip_refs(c):
    c = re.sub(r'\sdata-mw="[^"]*"', '', c)
    c = re.sub(r'<sup[^>]*class="[^"]*(?:reference|noprint)[^"]*"[^>]*>.*?</sup>', '', c, flags=re.S)
    c = re.sub(r'<span class="mwe-math-mathml-a11y".*?</span>', '', c, flags=re.S)
    c = re.sub(r'<style.*?</style>', '', c, flags=re.S)
    c = re.sub(r'<span[^>]*data-sort-value[^>]*></span>', '', c)
    c = re.sub(r'<span[^>]*display:\s*none[^>]*>.*?</span>', '', c, flags=re.S)
    return c

def _mathml(e):
    tag = e.tag.split('}')[-1]; kids = list(e)
    if tag in ('mn', 'mi', 'mo', 'mtext'): return e.text or ''
    if tag == 'msup': return _mathml(kids[0]) + '^(' + _mathml(kids[1]) + ')'
    if tag == 'annotation': return ''
    return ''.join(_mathml(k) for k in kids)

def text(c):
    """Cell HTML to plain text; <sup>n</sup> becomes ^n and MathML powers become a^(b)."""
    c = re.sub(r'\sdata-mw="[^"]*"', '', c)
    if '<math' in c:
        import xml.etree.ElementTree as ET
        conv = lambda k: _mathml(ET.fromstring(re.sub(r'\s(id|about|typeof|data-mw)="[^"]*"', '', k.group())))
        c = re.sub(r'<math.*?</math>', lambda k: '\x00' + conv(k) + '\x01', c, flags=re.S)
        c = re.sub(r'<span class="mwe-math-mathml-a11y"[^>]*>\x00(.*?)\x01</span>', r'\1', c, flags=re.S)
        c = re.sub(r'<mjx-container.*?</mjx-container>|<svg.*?</svg>|<img[^>]*mwe-math-fallback[^>]*>', '', c, flags=re.S)
        c = c.replace('\x00', '').replace('\x01', '')
    c = _strip_refs(c)
    while '<sup' in c:
        c2 = re.sub(r'<sup[^>]*>((?:(?!<sup).)*?)</sup>', lambda k: '^{' + re.sub(r'<[^>]+>', '', k.group(1)) + '}', c, flags=re.S)
        if c2 == c: break
        c = c2
    c = re.sub(r'<br[^>]*>', ', ', c)
    t = re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', c))).strip()
    t = re.sub(r'\^\{([0-9.]+)\}', r'^\1', t)
    t = re.sub(r'\s+([,.;:)])', r'\1', t).replace('( ', '(')
    return t

def links(c):
    return [H.unescape(x) for x in re.findall(r'href="https://en\.wikipedia\.org/wiki/([^"#?]+)"', _strip_refs(c))]

def tables(h):
    """Every <table> in document order as a list of rows; each row a list of (html, text)."""
    out = []
    for t in re.findall(r'<table[^>]*>(.*?)</table>', h, re.S):
        grid = {}; rows = re.findall(r'<tr[^>]*>(.*?)</tr>', t, re.S)
        for ri, r in enumerate(rows):
            ci = 0
            for attrs, cell in re.findall(r'<t[dh]([^>]*)>(.*?)</t[dh]>', r, re.S):
                while (ri, ci) in grid: ci += 1
                rs = int((re.search(r'rowspan="(\d+)"', attrs) or [0, 1])[1]); cs = int((re.search(r'colspan="(\d+)"', attrs) or [0, 1])[1])
                for dr in range(rs):
                    for dc in range(cs): grid[(ri + dr, ci + dc)] = cell
                ci += cs
        n = max([k[0] for k in grid] + [-1]) + 1
        out.append([[ (grid[(i, j)], text(grid[(i, j)])) for j in range(max([k[1] for k in grid if k[0] == i] + [-1]) + 1) if (i, j) in grid] for i in range(n)])
    return out
