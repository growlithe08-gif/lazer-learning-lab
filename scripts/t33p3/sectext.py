import re, html as H
def sections(h):
    """Return list of (heading, text) from Wikipedia HTML, text = paragraphs + list items, refs removed."""
    h = re.sub(r'<sup[^>]*class="[^"]*reference[^"]*"[^>]*>.*?</sup>', '', h, flags=re.S)
    h = re.sub(r'<style.*?</style>', '', h, flags=re.S)
    parts = re.split(r'<h[234][^>]*>(.*?)</h[234]>', h, flags=re.S)
    out = [('_lead', parts[0])] + [(re.sub('<[^>]+>', '', parts[i]).strip(), parts[i + 1]) for i in range(1, len(parts) - 1, 2)]
    res = []
    for k, v in out:
        txt = ' '.join(H.unescape(re.sub(r'<[^>]+>', '', m)).strip() for m in re.findall(r'<(?:p|li)[^>]*>(.*?)</(?:p|li)>', v, re.S))
        res.append((k, re.sub(r'\s+', ' ', txt).strip()))
    return res
def get(h, k):
    for a, b in sections(h):
        if a == k: return b
    raise KeyError(k)
