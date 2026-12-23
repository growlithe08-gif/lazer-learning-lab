"""Shared helpers for the T33-P3 rich-profile rooms (23 December 2026).

Every sentence a profile shows is copied from the English Wikipedia article it cites
(structured-contents, retrieved through Wikimedia Enterprise, CC BY-SA 4.0). Nothing is
paraphrased into new claims; empty fields are left out instead of being labelled.
"""
import re, json, gzip, os

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, 'raw', 'wp-rich-batch1.json.gz')


def load():
    return json.load(gzip.open(RAW, 'rt'))


# Family audience: sentences touching on these are left out of every profile.
ADULT = re.compile(r"\b(rap(e|ed|es|ing|ist)|vagina\w*|penis|phall\w*|genital\w*|castrat\w*|sex\w*|incest\w*|seduc\w*|intercourse|naked|nude\w*|orgy|orgies|lust\w*|erotic\w*|prostitut\w*|adulter\w*|testic\w*|semen|masturbat\w*|copulat\w*|impregnat\w*|virgin\w*|breasts?|bestial\w*|homoerotic\w*|pederast\w*|lover|lovers|affair|affairs|mistress\w*|concubine\w*|harlot|brothel|abduct\w* (her|him) to bed|slept with|sleeps with|lay with|lies with|in bed with|drunk\w*|drug\w*|cocaine|suicide|kill(ed|s)? (him|her)self|torture\w*|disembowel\w*|cannibal\w*|decapitat\w*|beheaded|dismember\w*)\b", re.I)
BAD_SEC = re.compile(r"affair|lover|sexual|popular culture|modern culture|in culture|media|gallery|footnote|reference|notes?$|see also|external|further reading|bibliograph|^sources$|citations|chart|certification|track listing|personnel|accolade|box office|^cast|soundtrack|filmography|discography|music video|video game|merchandis|in fiction|other media|adaptations?$|appearances|namesake|list of|controvers|parod|in film|in television|in literature|in music|in art$|modern (portrayal|depiction|usage|influence|reception)|music$|comics|anime|games?$|tv|television|film", re.I)


def fixquotes(v):
    """Wikipedia text loses the spaces around straight double quotes; restore them by tracking open and close."""
    if v.count('"') % 2:
        return v
    out = []; opened = False
    for i, ch in enumerate(v):
        if ch == '"':
            if not opened:
                if out and (out[-1].isalnum() or out[-1] in '.,;:!?'):
                    out.append(' ')
                out.append(ch)
            else:
                out.append(ch)
                if i + 1 < len(v) and v[i + 1].isalnum():
                    out.append(' ')
            opened = not opened
        else:
            out.append(ch)
    return ''.join(out)


def clean(v):
    v = str(v or '')
    v = re.sub(r'\[(\d+|[a-z]|citation needed|note \d+|nb \d+)\]', '', v)
    v = re.sub(r'\s*\(\d{4}-\d{2}-\d{2}\)', '', v)
    v = re.sub(r'(\d+):\s+(\d\d)\b', r'\1:\2', v)
    v = re.sub(r'"\s+([^"]+?)\s+"', r'"\1"', v)
    v = re.sub(r'“\s+', '“', v); v = re.sub(r'\s+”', '”', v)
    v = re.sub(r"\s+([,.;:!?)])", r'\1', v)
    v = re.sub(r"(\w)\s+'s\b", r"\1's", v)
    v = re.sub(r"\(\s*/[^/()]{1,60}/\s*[,;]?\s*", "(", v)
    v = re.sub(r"\(\s*[,;]\s*", "(", v).replace("()", "")
    v = re.sub(r'\(\s+', '(', v)
    v = re.sub(r'(\w) -(?=[A-Za-z])', r'\1-', v)  # 'naturalised -French' -> 'naturalised-French'
    v = re.sub(r'\s+', ' ', v).strip()
    v = fixquotes(v)
    return v


ABBR = ''.join(r'(?<!\b%s\.)' % a for a in ('c', 'ca', 'St', 'Dr', 'Mr', 'Mrs', 'Ms', 'vs', 'No', 'Jr', 'Sr', 'ed', 'p', 'pp', 'fl', 'i.e', 'e.g', 'Mt', 'Ft', 'Gen', 'Sgt', 'Capt', 'Lt', 'Col', 'Rev', 'Prof', 'vol', 'cf', 'approx', 'Inc', 'Co', 'Bros', 'U.S', 'U.K')) + r'(?<!\b[A-Z]\.)'


def sentences(text):
    text = clean(text)
    parts = re.split(ABBR + r'(?<=[.!?])["”’)]?\s+(?=["“(]?[A-Z0-9])', text)
    out = []
    for p in parts:
        p = p.strip()
        if p:
            out.append(p)
    return out


LISTY = re.compile(r'^(The following|Below|Here is|This (is a )?list|See also|Main article|For other uses|Further information|.{0,40}\b(listed|shown|given) below)', re.I)


VAR = re.compile(r"according to (another|other|some|one|a different|an alternative|a later|an earlier) (version|account|tradition|source|myth|story|legend)s?|in (another|other|some|one|a later|an alternative|a different) (version|account|tradition|telling|variant)s?|other (versions|accounts|traditions|sources|authors) (say|state|claim|hold|make|have|tell|describe)|some (sources|accounts|versions|traditions|authors|scholars|myths|stories) (say|state|claim|hold|make|have|tell|describe|suggest|give|place)|variant (versions|traditions|accounts)|in some traditions|another tradition|versions? of the (myth|story|legend|tale) (differ|vary)|accounts (differ|vary)|traditions (differ|vary)|alternatively,|(other|later|different|various) (authors|writers|poets|sources) (give|place|name|locate|offer|record)|give different (locations|accounts|parentage|versions|names|dates|origins)|(is|was) the only (source|author|writer|poet) to|(sources|accounts|versions|traditions|authors) (disagree|conflict|differ|vary)|(conflicting|contradictory|competing|differing|divergent) (accounts|versions|traditions|genealogies|stories)|in other accounts|in a different version|other versions of", re.I)
XADULT = re.compile(r"murder|\bkill|butcher|pickl|corpse|suicid|drunk|\bblood|tortur|naked|nude|kidnap|beaten|\bwhip|hanged|strangl", re.I)


def ok(s):
    return bool(s) and not ADULT.search(s) and len(s) >= 25 and not LISTY.search(s) and not s.rstrip().endswith(':')


STOP = set('this that with from their there which where when were have been into onto upon also than then them they these those about after before over under some such other most more many much only very same each both what whose while during within without among between through against along near says said known called named often usually later early first second third great small large'.split())


def words(s, drop=()):
    return {w.lower() for w in re.findall(r"[A-Za-zÀ-ÿĀ-ž]{4,}", s or '') if w.lower() not in STOP and w.lower() not in drop}


def propers(s, drop=()):
    return {w.lower() for w in re.findall(r"(?<![.!?]\s)(?<!^)\b[A-ZÀ-ÞĀ-Ž][a-zà-ÿā-ž]{3,}", s or '') if w.lower() not in STOP and w.lower() not in drop}


def related(cap, text, drop=()):
    """A caption sits under a paragraph only when both name the same proper noun, or share two distinctive words."""
    return bool(propers(cap, drop) & propers(text, drop)) or len(words(cap, drop) & words(text, drop)) >= 2


def take(text, n=2, maxlen=420):
    out = []
    for s in sentences(text):
        if not ok(s) or len(s) > maxlen:
            continue
        out.append(s)
        if len(out) >= n:
            break
    return ' '.join(out)


def flat(parts, path=()):
    """Yield (path, type, value, extra) in document order."""
    for x in parts or []:
        t = x.get('type')
        if t == 'section':
            yield from flat(x.get('has_parts'), path + (clean(x.get('name')),))
        elif t == 'paragraph':
            yield (path, 'p', clean(x.get('value')), None)
        elif t == 'image':
            im = (x.get('images') or [{}])[0]
            yield (path, 'img', clean(im.get('caption') or x.get('value') or ''), im.get('name'))
        elif t == 'list':
            items = [clean(li.get('value')) for li in x.get('has_parts') or [] if clean(li.get('value'))]
            yield (path, 'list', items, None)


def sections(d):
    return list(flat(d.get('sections')))


def abstract(d):
    return [v for p, t, v, _ in sections(d) if p and p[0] == 'Abstract' and t == 'p']


def infobox(d, prefer=None):
    """First infobox (or the first whose name matches prefer): fields, heads, first image caption."""
    ibs = [ib for ib in d.get('infoboxes') or [] if (ib.get('name') or '').lower().startswith('infobox')]
    if prefer:
        pick = [ib for ib in ibs if re.search(prefer, ib.get('name') or '', re.I)]
        ibs = pick or ibs
    res = {'fields': {}, 'heads': [], 'cap': '', 'name': ''}
    if not ibs:
        return res
    ib = ibs[0]; res['name'] = ib.get('name') or ''

    def walk(parts, sec):
        for x in parts or []:
            t = x.get('type'); nm = clean(x.get('name'))
            if t == 'section':
                if nm:
                    res['heads'].append(nm)
                walk(x.get('has_parts'), nm)
            elif t == 'image' and not res['cap']:
                im = (x.get('images') or [{}])[0]
                res['cap'] = clean(im.get('caption') or x.get('value') or '')
            elif t == 'field' and nm and nm != 'None':
                v = clean(x.get('value'))
                if v and nm not in res['fields']:
                    res['fields'][nm] = v
            elif t == 'list' and nm:
                items = [clean(li.get('value')) for li in x.get('has_parts') or [] if clean(li.get('value'))]
                if items and nm not in res['fields']:
                    res['fields'][nm] = '; '.join(items)
    walk(ib.get('has_parts'), '')
    return res


def rows(fields, keys, cap=10, maxlen=260):
    out = []
    for k in keys:
        lab = k if isinstance(k, str) else k[1]
        key = k if isinstance(k, str) else k[0]
        v = fields.get(key)
        if v and len(v) <= maxlen and not ADULT.search(v) and not re.match(r'^see\b', v, re.I) and lab not in [r[0] for r in out]:
            out.append([lab, v])
        if len(out) >= cap:
            break
    return out


def maint(d):
    return (d.get('version') or {}).get('maintenance_tags') or {}


def slug(s):
    s = s.lower()
    s = re.sub(r"[ʻ'’`]", '', s)
    import unicodedata
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')
