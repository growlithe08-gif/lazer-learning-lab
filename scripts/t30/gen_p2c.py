"""T33-P2 rooms built from English Wikipedia page summaries (scripts/t30/wiki_summaries.json, read 22 December 2026):
arcade-classics.html (Wing 04) and psychology-lab.html (Wing 11). Entries whose summary is missing are left out, never guessed."""
import os, sys, json, re
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from room_page import write_page, write_data, esc
from arcade_list import GAMES
S = json.load(open(os.path.join(H, 'wiki_summaries.json'), encoding='utf-8'))
def ok(t): return t in S and 'error' not in S[t] and S[t].get('extract')
def sents(e, n=2):
    p = re.split(r'(?<=[a-z0-9\)"])\.\s+(?=[A-Z])', e.strip()); return ('. '.join(p[:n]).rstrip('.') + '.').replace('  ', ' ')
OVR = {  # facts stated in the article's own lead where the opening sentence has another shape
    'Yie_Ar_Kung-Fu': dict(year=1984, maker='Konami', genre='fighting', name='Yie Ar Kung-Fu'),
    'Darkstalkers': dict(year=1994, maker='Capcom', genre='fighting', name='Darkstalkers: The Night Warriors'),
    'Defender_(1981_video_game)': dict(year=1981, maker='Williams Electronics', genre='horizontally scrolling shooter', name='Defender'),
}
games, miss = [], []
for t, ty in GAMES:
    if not ok(t): miss.append(t); continue
    e = S[t]['extract']; o = OVR.get(t)
    if not o:
        m = re.search(r'is an? (\d{4}) ([^.]*?) (?:video )?game (?:developed (?:and published )?by|developed by) ([^.,]+?)(?: for| and|,|\.)', e)
        if not m: miss.append(t); continue
        o = dict(year=int(m.group(1)), genre=m.group(2), maker=m.group(3).replace(', Inc', '').replace(' Inc', ''), name=re.sub(r' \((?:[0-9]{4} )?(?:arcade |video )?game\)$', '', S[t]['title']))
    games.append(dict(id=re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-'), name=o['name'], year=o['year'], maker=o['maker'], genre=o['genre'][:1].upper() + o['genre'][1:] + ' game',
                      type=ty, about=sents(e, 3 if t == 'Darkstalkers' else 2), src=S[t]['url']))
write_data('arcade-classics-data.js', 'LLL_ARCADE', {'read': '22 December 2026', 'games': games})
main = '''<main class="rm-main" id="main-content">
<section class="rm-hero wrap" aria-labelledby="ac-title">
  <p class="eyebrow">Wing 04 · Discovery, Computing &amp; Innovation</p>
  <h1 id="ac-title">Arcade &amp; Fighting Game Classics Hall</h1>
  <p class="rm-lede">From Pong to the fighting games of the 1990s: %d arcade games from %d to %d, each with its year, its maker and the opening of its Wikipedia article.</p>
  <p class="rm-notice" role="note">Every label comes from the lead of the game's English Wikipedia article, read on 22 December 2026. The games and their characters are the property of their makers; this room describes them and does not reproduce them.</p>
  <div class="rm-links"><a class="btn" href="innovation.html">Discovery &amp; Innovation →</a><a class="btn" href="interdisciplinary-lab.html">Interdisciplinary Lab →</a></div>
</section>
<section class="rm-sec wrap" aria-labelledby="ac-tl-h"><h2 id="ac-tl-h">Timeline</h2><p>Grey dots are arcade games; gold dots are fighting games.</p><div id="ac-timeline"></div></section>
<section class="rm-sec wrap" aria-labelledby="ac-h"><h2 id="ac-h">The cabinets</h2><div class="rm-tabs" role="group" aria-label="Filter cabinets" id="ac-filter"></div><p class="rm-sub" id="ac-count" aria-live="polite"></p><div class="rm-grid" id="ac-grid"></div></section>
</main>''' % (len(games), min(g['year'] for g in games), max(g['year'] for g in games))
write_page('arcade-classics', 'Arcade & Fighting Game Classics Hall', 'Arcade and fighting games from Pong to the 1990s fighting games, with the year, maker and the opening of each game’s English Wikipedia article.',
           ['t33-rooms.css'], ['arcade-classics-data.js', 'arcade-classics.js'], main)
print('arcade:', len(games), 'games; missing:', miss)

# ---- psychology lab
P = json.load(open(os.path.join(H, 'psy_list.json'), encoding='utf-8'))
ill, att, pm = [], [], []
for it in P['illusions']:
    if not ok(it['wiki']): pm.append(it['wiki']); continue
    ill.append(dict(it, src=S[it['wiki']]['url'], srcName=S[it['wiki']]['title']))
for it in P['attention']:
    if not ok(it['wiki']): pm.append(it['wiki']); continue
    att.append(dict(name=S[it['wiki']]['title'], text=sents(S[it['wiki']]['extract'], it.get('n', 2)), src=S[it['wiki']]['url'], srcName=S[it['wiki']]['title']))
write_data('psychology-lab-data.js', 'LLL_PSY', {'read': '22 December 2026', 'illusions': ill, 'attention': att})
main = '''<main class="rm-main" id="main-content">
<section class="rm-hero wrap" aria-labelledby="psy-title">
  <p class="eyebrow">Wing 11 · Human Body, Mind &amp; Medicine</p>
  <h1 id="psy-title">Psychology &amp; Cognitive Illusions Lab</h1>
  <p class="rm-lede">%d classic optical illusions, drawn live on this page. Decide what you see first, then press “Show the truth” and check it with guide lines.</p>
  <p class="rm-notice" role="note">The name, credit and explanation under each illusion come from its English Wikipedia article, read on 22 December 2026.</p>
  <div class="rm-links"><a class="btn" href="anatomy.html">Anatomy →</a><a class="btn" href="conditions.html">Conditions &amp; Diseases →</a></div>
</section>
<section class="rm-sec wrap" aria-labelledby="psy-ill-h"><h2 id="psy-ill-h">The illusions</h2><div class="rm-grid" id="psy-illusions"></div></section>
<section class="rm-sec wrap" aria-labelledby="psy-st-h"><h2 id="psy-st-h">Try the Stroop test</h2><p>%s This is a visual test: tap the colour of the ink as fast as you can. Half the items are neutral XXXX strings and half are colour words printed in a different ink; the lab times every answer and compares the two.</p>
<div class="stroop" id="psy-stroop"><p class="stroop-word" aria-live="polite">Ready?</p><div class="stroop-btns" role="group" aria-label="Ink colour"></div><button class="rm-btn stroop-go" type="button">Start 16 words</button><p class="stroop-info rm-sub" aria-live="polite"></p></div></section>
<section class="rm-sec wrap" aria-labelledby="psy-at-h"><h2 id="psy-at-h">Attention and perception</h2><div class="rm-grid" id="psy-attention"></div></section>
</main>''' % (len(ill), esc(sents(S['Stroop_effect']['extract'], 3)) if ok('Stroop_effect') else '')
write_page('psychology-lab', 'Psychology & Cognitive Illusions Lab', 'Classic optical illusions drawn live with a “show the truth” overlay, a timed Stroop test and the attention slips psychologists study, with what Wikipedia says about each one.',
           ['t33-rooms.css'], ['psychology-lab-data.js', 'psychology-lab.js'], main)
print('psychology:', len(ill), 'illusions,', len(att), 'attention cards; missing:', pm)
