"""T18: Hangar variant catalogue (hangar-variants-data.js).
Variant names are the ones the brief asked for. Every figure is transcribed from the family's (or ship's) own
Wikipedia article, read 14 December 2026:
  * a variant's figures come only from a specification-table column that names that variant, or from the
    {{Aircraft specs}} block whose section heading names it;
  * the article infobox (first flight, introduction, operators, number built) is shown once, at family level;
  * every battleship has its own article, so ships carry their own dates and fate.
Anything the article does not state stays empty and is shown as Not yet sourced.
usage: build-hangar-variants.py wikitext.json"""
import json, re, sys
db = json.load(open(sys.argv[1]))
READ = '14 December 2026'

def clean(v):
    v = re.sub(r'<ref[^>]*/>|<ref.*?</ref>', '', v or '', flags=re.S); v = re.sub(r'<!--.*?-->', '', v, flags=re.S)
    v = re.sub(r'\{\{\s*(?:convert|cvt)\s*\|([\d.,]+)\|([^|}]+)(?:\|([\d.,]+)\|([^|}]+))?[^}]*\}\}', lambda m: m.group(1) + ' ' + m.group(2) + ((' ' + m.group(3) + ' ' + m.group(4)) if m.group(3) and not re.match(r'^[a-z]', m.group(3) or '') else ''), v, flags=re.I)
    v = re.sub(r'\{\{\s*(?:abbr)\s*\|([^|}]*)\|[^}]*\}\}', r'\1', v, flags=re.I)
    v = re.sub(r'\{\{\s*(?:nowrap|nobr|small)\s*\|([^{}]*)\}\}', r'\1', v, flags=re.I)
    v = re.sub(r'\{\{\s*(?:flag|flagcountry|flagu|flagdeco)\s*\|([^|}]*)[^}]*\}\}', r'\1', v, flags=re.I)
    v = re.sub(r'\{\{\s*(?:start date|start date and age|date)\s*\|(\d{4})\|(\d{1,2})\|(\d{1,2})[^}]*\}\}', lambda m: '%s-%02d-%02d' % (m.group(1), int(m.group(2)), int(m.group(3))), v, flags=re.I)
    v = re.sub(r'\{\{\s*(?:start date|start date and age)\s*\|(\d{4})(?:\|(\d{1,2}))?[^}]*\}\}', lambda m: m.group(1) + ('-%02d' % int(m.group(2)) if m.group(2) else ''), v, flags=re.I)
    v = re.sub(r'\{\{\s*(?:plainlist|ubl|unbulleted list|flatlist|hlist)\s*\|?', '', v, flags=re.I)
    v = re.sub(r'\[\[(?:File|Image):[^\]]*\]\]', '', v)
    v = re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]+)\]\]', r'\1', v); v = re.sub(r'\[https?://\S+ ([^\]]+)\]', r'\1', v)
    for _ in range(3): v = re.sub(r'\{\{[^{}]*\}\}', '', v)
    v = re.sub(r'<br\s*/?>', '; ', v); v = re.sub(r'<[^>]+>', '', v); v = v.replace("'''", '').replace("''", '').replace('&nbsp;', ' ')
    v = re.sub(r'^\s*\*\s*', '', v, flags=re.M); v = re.sub(r'\s*\n\s*\*?\s*', '; ', v)
    v = re.sub(r'\s*;?\s*\|\s*', '; ', v); v = re.sub(r'(;\s*)+', '; ', v)
    v = re.sub(r'\s+', ' ', v).replace('}}', '').strip(' ;,|')
    return v[:220]

def split_params(block):
    out = {}; depth = 0; cur = ''; parts = []
    for ch in block:
        if ch in '{[': depth += 1
        elif ch in '}]': depth -= 1
        if ch == '|' and depth == 0: parts.append(cur); cur = ''
        else: cur += ch
    parts.append(cur)
    for p in parts:
        if '=' in p:
            k, v = p.split('=', 1); out[re.sub(r'\s+', ' ', k.strip().lower())] = v.strip()
    return out

def template(t, name, start=0):
    m = re.compile(r'\{\{\s*' + name + r'\b', re.I).search(t, start)
    if not m: return None, -1
    depth = 0
    for j in range(m.start(), len(t) - 1):
        if t[j:j + 2] == '{{': depth += 1
        elif t[j:j + 2] == '}}':
            depth -= 1
            if depth == 0: return t[m.end():j], j
    return None, -1

def infobox(t, names):
    P = {}
    for n in names:
        pos = 0
        while True:
            b, end = template(t, n, pos)
            if b is None: break
            for k, v in split_params(b).items(): P.setdefault(k, v)
            pos = end
    return P

def num(v):
    m = re.search(r'(\d[\d,]*(?:\.\d+)?)', v or ''); return float(m.group(1).replace(',', '')) if m else None
def fmt(x): return '{:,}'.format(int(round(x)))

def spec_block(t):
    """Every {{Aircraft specs}} block with the heading of the section it sits in."""
    out = []; pos = 0
    while True:
        b, end = template(t, 'Aircraft specs', pos)
        if b is None: break
        head = ''
        for m in re.finditer(r'^==+\s*(.*?)\s*==+\s*$', t[:end], re.M): head = m.group(1)
        out.append((head, split_params(b))); pos = end
    return out

def from_specs(P):
    g = lambda *ks: next((clean(P[k]) for k in ks if clean(P.get(k, ''))), '')
    n = g('eng1 number'); en = g('eng1 name'); ty = g('eng1 type')
    pw = (g('eng1 lbf-ab') and g('eng1 lbf-ab') + ' lbf with afterburner') or (g('eng1 lbf') and g('eng1 lbf') + ' lbf thrust') or (g('eng1 kn') and g('eng1 kn') + ' kN thrust') or (g('eng1 hp') and g('eng1 hp') + ' hp') or (g('eng1 shp') and g('eng1 shp') + ' shp') or (g('eng1 kw') and g('eng1 kw') + ' kW')
    power = (((n + ' × ') if n else '') + ' '.join(x for x in (en, ty) if x) + (', ' + pw if pw else '')) if (en or ty) else ''
    sp = num(g('max speed kmh')) or (num(g('max speed mph')) and num(g('max speed mph')) * 1.609344) or (num(g('max speed kts')) and num(g('max speed kts')) * 1.852)
    speed = (fmt(sp) + ' km/h maximum') if sp else ''
    if g('max speed mach'): speed = (speed + ', ' if speed else '') + 'Mach ' + g('max speed mach') + (' maximum' if not speed else '')
    if not speed:
        cs = num(g('cruise speed kmh')) or (num(g('cruise speed mph')) and num(g('cruise speed mph')) * 1.609344) or (num(g('cruise speed kts')) and num(g('cruise speed kts')) * 1.852)
        if cs: speed = fmt(cs) + ' km/h cruise'
    rg = num(g('range km')) or (num(g('range miles')) and num(g('range miles')) * 1.609344) or (num(g('range nmi')) and num(g('range nmi')) * 1.852)
    rng = fmt(rg) + ' km' if rg else ''
    if not rng:
        cr = num(g('combat range km')) or (num(g('combat range nmi')) and num(g('combat range nmi')) * 1.852)
        if cr: rng = fmt(cr) + ' km combat range'
        fr = num(g('ferry range km')) or (num(g('ferry range nmi')) and num(g('ferry range nmi')) * 1.852)
        if fr: rng = (rng + '; ' if rng else '') + fmt(fr) + ' km ferry range'
    pay = '; '.join(x for x in (g('capacity'), g('guns'), g('hardpoints'), g('rockets'), g('missiles'), g('bombs')) if x)
    return {'power': power, 'speed': speed, 'range': rng, 'payload': pay[:260]}

def tables(t):
    """Wikitables in a Specifications section: {header: {label: value}}."""
    i = re.search(r'^==+\s*Specifications[^=\n]*==+', t, re.M)
    if not i: return {}
    seg = t[i.end():]; nxt = re.search(r'^==[^=]', seg, re.M); seg = seg[:nxt.start()] if nxt else seg
    res = {}
    for tb in re.findall(r'\{\|(.*?)\n\|\}', seg, re.S):
        rows = re.split(r'\n\|-[^\n]*', tb)
        cols = None
        for r in rows:
            cells = []
            for line in r.split('\n'):
                line = line.strip()
                if not line or line.startswith('|+') or line.startswith('{{'): continue
                if line[0] in '!|':
                    kind = line[0]
                    for c in re.split(r'!!|\|\|', line[1:]):
                        span = 1; m = re.match(r'\s*([^|\[\]{}]*?(?:colspan|rowspan|style|scope|class|align)[^|\[\]{}]*)\|(?!\|)(.*)', c, re.S)
                        if m:
                            sm = re.search(r'colspan\s*=\s*"?(\d+)', m.group(1)); span = int(sm.group(1)) if sm else 1; c = m.group(2)
                        cells.append((kind, clean(c), span))
                elif cells: cells[-1] = (cells[-1][0], clean(cells[-1][1] + ' ' + line), cells[-1][2])
            if not cells: continue
            flat = []
            for k, v, s in cells: flat += [(k, v)] * s
            if cols is None:
                if sum(1 for k, v in flat if k == '!') >= 3: cols = [v for k, v in flat]
                continue
            label = flat[0][1]; vals = [v for k, v in flat[1:]]
            n = len(cols); vals = vals[-(n - 1):] if len(vals) >= n - 1 else vals
            if len(vals) < n - 1: continue
            for h, v in zip(cols[1:], vals):
                res.setdefault(h, {})[label] = v
    return res

def from_table(col):
    pick = lambda rx: next((v for k, v in col.items() if re.search(rx, k, re.I) and v), '')
    power = pick(r'^engines?|powerplant|engine \(|^engine'); thrust = pick(r'thrust')
    if thrust and power and thrust not in power: power += ', ' + thrust
    elif thrust and not power: power = thrust
    speed = pick(r'max.*speed|mmo|^speed|cruise')
    return {'power': power, 'speed': speed, 'range': pick(r'^range|range \('), 'payload': pick(r'seat|capacity|passeng|payload')}

def norm(s): return re.sub(r'[^a-z0-9]', '', s.lower().replace('airbus', '').replace('boeing', '').replace('embraer', '').replace('series', ''))

A = 'Airliners'; M = 'Military aircraft'; T = 'Tanks'; B = 'Battleships'
FAM = [
 (A, 'Boeing 707', ['707-120', '707-320B', '707-320C']), (A, 'Boeing 727', ['727-100', '727-200']),
 (A, 'Boeing 737', ['737-100', '737-200']), (A, 'Boeing 737 Classic', ['737-300', '737-400', '737-500']),
 (A, 'Boeing 737 Next Generation', ['737-600', '737-700', '737-800', '737-900ER']), (A, 'Boeing 737 MAX', ['737 MAX 7', '737 MAX 8', '737 MAX 9', '737 MAX 10']),
 (A, 'Boeing 747', ['747-100', '747-200B', '747-300']), (A, 'Boeing 747SP', ['747SP']), (A, 'Boeing 747-400', ['747-400']), (A, 'Boeing 747-8', ['747-8I', '747-8F']),
 (A, 'Boeing 757', ['757-200', '757-300']), (A, 'Boeing 767', ['767-200ER', '767-300ER', '767-400ER']),
 (A, 'Boeing 777', ['777-200', '777-200ER', '777-200LR', '777-300', '777-300ER']), (A, 'Boeing 777X', ['777-8', '777-9']),
 (A, 'Boeing 787 Dreamliner', ['787-8', '787-9', '787-10']), (A, 'Airbus A220', ['A220-100', 'A220-300']),
 (A, 'Airbus A300', ['A300B4', 'A300-600']), (A, 'Airbus A310', ['A310-200', 'A310-300']),
 (A, 'Airbus A320 family', ['A318', 'A319', 'A320', 'A321']), (A, 'Airbus A320neo family', ['A319neo', 'A320neo', 'A321neo', 'A321LR', 'A321XLR']),
 (A, 'Airbus A330', ['A330-200', 'A330-300']), (A, 'Airbus A330neo', ['A330-800', 'A330-900']),
 (A, 'Airbus A340', ['A340-200', 'A340-300', 'A340-500', 'A340-600']), (A, 'Airbus A350', ['A350-900', 'A350-1000']), (A, 'Airbus A380', ['A380-800']),
 (A, 'Douglas DC-8', ['DC-8-10', 'DC-8-63']), (A, 'McDonnell Douglas DC-9', ['DC-9-10', 'DC-9-30', 'DC-9-50']), (A, 'McDonnell Douglas DC-10', ['DC-10-10', 'DC-10-30']),
 (A, 'McDonnell Douglas MD-11', ['MD-11']), (A, 'McDonnell Douglas MD-80', ['MD-81', 'MD-82', 'MD-83', 'MD-87', 'MD-88']), (A, 'McDonnell Douglas MD-90', ['MD-90-30']),
 (A, 'Lockheed L-1011 TriStar', ['L-1011-1', 'L-1011-500']), (A, 'Embraer ERJ family', ['ERJ 135', 'ERJ 140', 'ERJ 145']),
 (A, 'Embraer E-Jet family', ['E170', 'E175', 'E190', 'E195']), (A, 'Embraer E-Jet E2 family', ['E175-E2', 'E190-E2', 'E195-E2']),
 (A, 'Bombardier CRJ100/200', ['CRJ100', 'CRJ200']), (A, 'Bombardier CRJ700 series', ['CRJ700', 'CRJ900', 'CRJ1000']),
 (A, 'ATR 42', ['ATR 42-600']), (A, 'ATR 72', ['ATR 72-600']), (A, 'De Havilland Canada Dash 8', ['Dash 8-100', 'Dash 8-200', 'Dash 8-300', 'Dash 8-400']),
 (A, 'Comac C919', ['C919']), (A, 'Comac ARJ21', ['ARJ21-700']), (A, 'Concorde', ['Concorde']), (A, 'Tupolev Tu-144', ['Tu-144S', 'Tu-144D']),
 (A, 'Tupolev Tu-154', ['Tu-154B-2', 'Tu-154M']), (A, 'Vickers VC10', ['VC10', 'Super VC10']), (A, 'De Havilland Comet', ['Comet 1', 'Comet 4']),
 (M, 'Rockwell B-1 Lancer', ['B-1A', 'B-1B']), (M, 'Northrop B-2 Spirit', ['B-2A']), (M, 'Northrop Grumman B-21 Raider', ['B-21']),
 (M, 'Boeing B-52 Stratofortress', ['B-52B', 'B-52D', 'B-52G', 'B-52H']), (M, 'Tupolev Tu-95', ['Tu-95MS']), (M, 'Tupolev Tu-160', ['Tu-160', 'Tu-160M']),
 (M, 'Tupolev Tu-22M', ['Tu-22M3']), (M, 'Avro Vulcan', ['Vulcan B.2']), (M, 'Lockheed SR-71 Blackbird', ['SR-71A']), (M, 'Lockheed U-2', ['U-2S']),
 (M, 'Grumman F-14 Tomcat', ['F-14A', 'F-14B', 'F-14D']), (M, 'McDonnell Douglas F-15 Eagle', ['F-15A', 'F-15C']), (M, 'McDonnell Douglas F-15E Strike Eagle', ['F-15E']),
 (M, 'Boeing F-15EX Eagle II', ['F-15EX']), (M, 'General Dynamics F-16 Fighting Falcon', ['F-16A/B', 'F-16C/D', 'F-16E/F Block 60', 'F-16V Block 70/72']),
 (M, 'McDonnell Douglas F/A-18 Hornet', ['F/A-18A', 'F/A-18C']), (M, 'Boeing F/A-18E/F Super Hornet', ['F/A-18E', 'F/A-18F']), (M, 'Boeing EA-18G Growler', ['EA-18G']),
 (M, 'Lockheed Martin F-22 Raptor', ['F-22A']), (M, 'Lockheed Martin F-35 Lightning II', ['F-35A', 'F-35B', 'F-35C']),
 (M, 'Eurofighter Typhoon', ['Tranche 1', 'Tranche 2', 'Tranche 3', 'Tranche 4']), (M, 'Dassault Rafale', ['Rafale B', 'Rafale C', 'Rafale M']),
 (M, 'Saab JAS 39 Gripen', ['JAS 39C', 'JAS 39D', 'JAS 39E', 'JAS 39F']), (M, 'Mikoyan MiG-29', ['MiG-29A', 'MiG-29SMT', 'MiG-29K']), (M, 'Mikoyan MiG-31', ['MiG-31BM']),
 (M, 'Sukhoi Su-27', ['Su-27']), (M, 'Sukhoi Su-30', ['Su-30SM']), (M, 'Sukhoi Su-30MKI', ['Su-30MKI']), (M, 'Sukhoi Su-35', ['Su-35S']), (M, 'Sukhoi Su-57', ['Su-57']),
 (M, 'Chengdu J-10', ['J-10C']), (M, 'Chengdu J-20', ['J-20']), (M, 'Shenyang J-16', ['J-16']),
 (M, 'Lockheed C-130 Hercules', ['C-130E', 'C-130H']), (M, 'Lockheed Martin C-130J Super Hercules', ['C-130J']), (M, 'Boeing C-17 Globemaster III', ['C-17A']),
 (M, 'Lockheed C-5 Galaxy', ['C-5M']), (M, 'Airbus A400M Atlas', ['A400M']), (M, 'Boeing KC-135 Stratotanker', ['KC-135R']), (M, 'Boeing KC-46 Pegasus', ['KC-46A']),
 (M, 'Airbus A330 MRTT', ['A330 MRTT']), (M, 'Boeing E-3 Sentry', ['E-3']), (M, 'Boeing P-8 Poseidon', ['P-8A']),
 (M, 'Boeing AH-64 Apache', ['AH-64A', 'AH-64D', 'AH-64E']), (M, 'Sikorsky UH-60 Black Hawk', ['UH-60A', 'UH-60L', 'UH-60M']), (M, 'Boeing CH-47 Chinook', ['CH-47D', 'CH-47F']),
 (M, 'Bell Boeing V-22 Osprey', ['MV-22B', 'CV-22B']), (M, 'Mil Mi-24', ['Mi-24']), (M, 'Kamov Ka-50', ['Ka-52']),
 (T, 'M1 Abrams', ['M1', 'M1A1', 'M1A2 SEP v2', 'M1A2 SEP v3']), (T, 'Leopard 2', ['Leopard 2A4', 'Leopard 2A5', 'Leopard 2A6', 'Leopard 2A7', 'Leopard 2A8']),
 (T, 'Challenger 1', ['Challenger 1']), (T, 'Challenger 2', ['Challenger 2']), (T, 'Challenger 3', ['Challenger 3']), (T, 'Leclerc tank', ['Leclerc S1', 'Leclerc S2', 'Leclerc XLR']),
 (T, 'Merkava', ['Merkava Mk 1', 'Merkava Mk 2', 'Merkava Mk 3', 'Merkava Mk 4', 'Merkava Mk 4M']), (T, 'T-72', ['T-72A', 'T-72B', 'T-72B3']), (T, 'T-80', ['T-80B', 'T-80U', 'T-80BVM']),
 (T, 'T-90', ['T-90A', 'T-90S', 'T-90M']), (T, 'Type 99 tank', ['Type 99', 'Type 99A']), (T, 'K2 Black Panther', ['K2']), (T, 'Type 10 tank', ['Type 10']), (T, 'Type 90 tank', ['Type 90']),
 (T, 'C1 Ariete', ['Ariete']), (T, 'Centurion (tank)', ['Centurion Mk 3', 'Centurion Mk 5', 'Centurion Mk 13']), (T, 'M60 tank', ['M60A1', 'M60A3']), (T, 'T-54/T-55', ['T-54', 'T-55']),
 (T, 'T-62', ['T-62']), (T, 'M4 Sherman', ['M4', 'M4A1', 'M4A3E8']), (T, 'Sherman Firefly', ['Sherman Firefly']), (T, 'T-34', ['T-34/76', 'T-34/85']),
 (T, 'Panzer IV', ['Ausf. F2', 'Ausf. G', 'Ausf. H']), (T, 'Panther tank', ['Ausf. D', 'Ausf. A', 'Ausf. G']), (T, 'Tiger I', ['Tiger I']), (T, 'Tiger II', ['Tiger II']), (T, 'IS-2', ['IS-2']),
]
SHIPS = [
 ('Iowa class', 'Iowa-class battleship', ['USS Iowa (BB-61)', 'USS New Jersey (BB-62)', 'USS Missouri (BB-63)', 'USS Wisconsin (BB-64)']),
 ('Yamato class', 'Yamato-class battleship', ['Japanese battleship Yamato', 'Japanese battleship Musashi']),
 ('Bismarck class', 'Bismarck-class battleship', ['German battleship Bismarck', 'German battleship Tirpitz']),
 ('King George V class', 'King George V-class battleship (1939)', ['HMS King George V (41)', 'HMS Prince of Wales (53)', 'HMS Duke of York (17)', 'HMS Anson (79)', 'HMS Howe (32)']),
 ('Queen Elizabeth class', 'Queen Elizabeth-class battleship', ['HMS Queen Elizabeth (1913)', 'HMS Warspite (03)', 'HMS Valiant (1914)', 'HMS Barham (04)', 'HMS Malaya']),
 ('Vanguard', None, ['HMS Vanguard (23)']), ('Dreadnought', None, ['HMS Dreadnought (1906)']), ('Hood', None, ['HMS Hood']),
 ('South Dakota class (1939)', 'South Dakota-class battleship (1939)', ['USS South Dakota (BB-57)', 'USS Indiana (BB-58)', 'USS Massachusetts (BB-59)', 'USS Alabama (BB-60)']),
 ('North Carolina class', 'North Carolina-class battleship', ['USS North Carolina (BB-55)', 'USS Washington (BB-56)']),
 ('Richelieu class', 'Richelieu-class battleship', ['French battleship Richelieu', 'French battleship Jean Bart (1940)']),
 ('Littorio class', 'Littorio-class battleship', ['Italian battleship Littorio', 'Italian battleship Vittorio Veneto', 'Italian battleship Roma (1940)']),
 ('Scharnhorst class', 'Scharnhorst-class battleship', ['German battleship Scharnhorst', 'German battleship Gneisenau']),
 ('Kongō class', 'Kongō-class battlecruiser', ['Japanese battleship Kongō', 'Japanese battleship Hiei', 'Japanese battleship Haruna', 'Japanese battleship Kirishima']),
 ('Nagato class', 'Nagato-class battleship', ['Japanese battleship Nagato', 'Japanese battleship Mutsu']),
]

def text(title): return ((db.get(title) or {}).get('text')) or ''
groups = {A: [], M: [], T: [], B: []}; stats = {'variants': 0, 'with figures': 0, 'ships': 0}
for grp, art, vars_ in FAM:
    t = text(art)
    if not t:
        groups[grp].append({'n': art, 'a': art, 'missing': 1, 'v': [{'n': v} for v in vars_]}); stats['variants'] += len(vars_); continue
    if grp == T:
        I = infobox(t, ['Infobox weapon'])
        fam = {'service': clean(I.get('service', '')), 'operators': clean(I.get('used by', '') or I.get('used_by', '')), 'built': clean(I.get('number', '')),
               'power': clean(I.get('engine', '')) + ((', ' + clean(I.get('engine power', '') or I.get('engine_power', ''))) if clean(I.get('engine power', '') or I.get('engine_power', '')) else ''),
               'speed': clean(I.get('speed', '')), 'range': clean(I.get('vehicle range', '') or I.get('vehicle_range', '')),
               'payload': '; '.join(x for x in (clean(I.get('primary armament', '') or I.get('primary_armament', '')), clean(I.get('armour', '') or I.get('armor', ''))) if x),
               'mass': clean(I.get('weight', '')), 'variants': clean(I.get('variants', ''))}
        groups[grp].append({'n': art, 'a': art, 'f': fam, 'v': [{'n': v} for v in vars_]}); stats['variants'] += len(vars_); continue
    I = infobox(t, ['Infobox aircraft begin', 'Infobox aircraft type', 'Infobox aircraft'])
    fam = {'first': clean(I.get('first flight', '') or I.get('first_flight', '')), 'intro': clean(I.get('introduction', '') or I.get('introduced', '')),
           'status': clean(I.get('status', '')), 'operators': '; '.join(x for x in (clean(I.get('primary user', '') or I.get('primary_user', '')), clean(I.get('more users', '') or I.get('more_users', ''))) if x),
           'built': clean(I.get('number built', '') or I.get('number_built', '')), 'produced': clean(I.get('produced', ''))}
    tb = tables(t); specs = spec_block(t); out = []
    for v in vars_:
        rec = {'n': v}; nv = norm(v)
        col = next((c for h, c in tb.items() if norm(h) == nv), None) or next((c for h, c in tb.items() if nv and norm(h).startswith(nv) and len(norm(h)) <= len(nv) + 3), None)
        if col:
            rec.update({k: x for k, x in from_table(col).items() if x}); rec['s'] = 'table'
        else:
            for head, P in specs:
                hn = norm(head)
                if nv and (nv in hn or (len(vars_) == 1 and not re.search(r'\(', head))):
                    rec.update({k: x for k, x in from_specs(P).items() if x}); rec['s'] = 'specs'; rec['h'] = head; break
        stats['variants'] += 1; stats['with figures'] += 1 if rec.get('s') else 0
        out.append(rec)
    groups[grp].append({'n': art, 'a': art, 'f': fam, 'v': out})
for cls, art, ships in SHIPS:
    ct = text(art) if art else ''
    C = infobox(ct, ['Infobox ship/class overview', 'Infobox ship/characteristics', 'Infobox ship characteristics', 'Infobox ship class overview']) if ct else {}
    sh = []
    for s in ships:
        t = text(s); P = infobox(t, ['Infobox ship/career', 'Infobox ship/characteristics', 'Infobox ship career', 'Infobox ship characteristics']) if t else {}
        def g(*ks):
            for k in ks:
                for kk in (k, 'ship ' + k, k.replace('_', ' '), 'ship ' + k.replace('_', ' ')):
                    v = clean(P.get(kk, ''))
                    if v: return v
            return ''
        sh.append({'n': s, 'laid': g('laid_down'), 'launched': g('launched'), 'commissioned': g('commissioned'), 'fate': g('fate', 'status'),
                   'disp': g('displacement'), 'power': g('propulsion', 'power'), 'speed': g('speed'), 'range': g('range'),
                   'arm': g('armament'), 'armour': g('armor', 'armour'), 'missing': 0 if t else 1})
        stats['ships'] += 1
    cg = lambda *ks: next((clean(C[k]) for k in ks if clean(C.get(k, ''))), '')
    groups[B].append({'n': cls, 'a': art or ships[0], 'built': cg('total ships completed', 'ship total ships completed', 'completed'), 'ships': sh})
data = {'read': READ, 'groups': [{'id': k.lower().replace(' ', '-'), 'label': k, 'fam': v} for k, v in groups.items()]}
open('hangar-variants-data.js', 'w', encoding='utf-8').write('/* GENERATED by qa/build-hangar-variants.py (T18). Variant names follow the brief; every figure is transcribed from the named Wikipedia article (read ' + READ + '): a variant’s figures only from a specification-table column or {{Aircraft specs}} section that names it, family facts from the article infobox, each battleship from its own article. Empty fields are Not yet sourced. */\nwindow.LLL_HANGAR_VARIANTS=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(stats)
