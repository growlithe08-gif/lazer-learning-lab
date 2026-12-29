"""Room entrance dioramas: a corner 'toy box' room on a navy plinth, wing
palette walls, and props chosen from the room's subject."""
import math, re
from lib import box, cyl, sph, tor, empty, plinth, GOLD, rng
import props as P
from figure import shade
R = math.radians
# wing -> (wall, floor, floor2, trim)
PAL = {0: ('#24406a', '#d8d0c0', '#bfb5a2', GOLD), 1: ('#1d2b5a', '#2c2a48', '#3a3760', GOLD),
       2: ('#b98a5a', '#8a6a48', '#a07c56', '#f1e6cc'), 3: ('#7a2632', '#6b4630', '#7d5438', GOLD),
       4: ('#1f6b6a', '#d9d4c7', '#c2bcae', '#e8ecf7'), 5: ('#3d6b4a', '#c9b48a', '#b69f74', GOLD),
       6: ('#2f5d8a', '#4c8a3c', '#5a9a48', '#f4f4f4'), 7: ('#d5c5ff', '#3a3350', '#4a4264', GOLD),
       8: ('#5a3d2b', '#3b4b5a', '#465868', GOLD), 9: ('#efe3cc', '#f4f2eb', '#2a2a30', '#8a2c2c')}

def put(fn, x, y, rot=0, s=1.0, *a):
    e = empty((x, y, 0), (0, 0, R(rot))); e.scale = (s, s, s); fn(e, *a); return e
def wall_put(fn, x, z, s=1.0, side='back', *a):
    if side == 'back': e = empty((x, 1.38, z), (0, 0, 0))
    else: e = empty((-1.88, x, z), (0, 0, R(-90)))
    e.scale = (s, s, s); fn(e, *a); return e

def shell(w, r):
    wall, f1, f2, trim = PAL.get(w, PAL[0])
    wall = shade(wall, r.uniform(.9, 1.1))
    plinth(4.6, 3.6, .36, z=-.06)
    style = r.choice(['tiles', 'planks', 'runner']) if w not in (6, 9) else ('turf' if w == 6 else 'tiles')
    box(4.0, 3.0, .08, (0, 0, -.04), f1, bevel=.02)
    if style == 'tiles':
        for i in range(8):
            for j in range(6):
                if (i + j) % 2: box(.5, .5, .012, (-1.75 + i*.5, -1.25 + j*.5, .005), f2, bevel=0)
    elif style == 'planks':
        for j in range(10): box(4.0, .02, .012, (0, -1.35 + j*.3, .005), shade(f1, .8), bevel=0)
    elif style == 'runner':
        box(1.2, 2.8, .015, (.3, -.1, .008), shade(trim if w != 7 else '#8a2c2c', .85), bevel=.005)
    else:
        for j in range(5): box(4.0, .3, .012, (0, -1.2 + j*.6, .005), shade(f1, 1.12), bevel=0)
        box(.05, 3.0, .015, (0, 0, .01), '#f4f4f4', bevel=0)
    box(4.0, .16, 2.3, (0, 1.5, 1.15), wall, bevel=.03)
    box(.16, 3.0, 2.3, (-2.0, 0, 1.15), wall, bevel=.03)
    box(4.0, .2, .3, (0, 1.47, .15), shade(wall, .7), bevel=.02)
    box(.2, 3.0, .3, (-1.97, 0, .15), shade(wall, .7), bevel=.02)
    box(4.04, .2, .06, (0, 1.5, 2.3), trim, bevel=.02, rough=.35, metal=.4)
    box(.2, 3.04, .06, (-2.0, 0, 2.3), trim, bevel=.02, rough=.35, metal=.4)
    return wall

def focal(x, y, energy=1600, size=30, color='#ffe6c0'):
    """A warm spot straight above the hero prop, so the room's subject is its brightest object (focal lighting)."""
    import bpy
    ld = bpy.data.lights.new('focal', 'SPOT'); ld.energy = energy; ld.spot_size = R(size); ld.spot_blend = .45
    ld.color = tuple(int(color[i:i + 2], 16)/255 for i in (1, 3, 5)); ld.shadow_soft_size = .35
    o = bpy.data.objects.new('focal', ld); bpy.context.scene.collection.objects.link(o); o.location = (x, y, 2.9)

# ---------- subject recipes ----------
def T(rx, hero, pool, wall=None):
    return (re.compile(rx, re.I), hero, pool, wall or [])
F = P
THEMES = [
 # T33-P3b festival rooms, Wing 05 (24 Dec 2026); listed first so the film and music words in their titles do not pull the cinema props
 T(r'^halloween', [F.pumpkin], [F.pumpkin_small, F.lamp, F.openbook, F.pumpkin_small], [F.garland]),
 T(r'^lunar-new-year', [F.paper_lantern], [F.coins, F.flag, F.paper_lantern], [F.garland]),
 T(r'^mid-autumn', [F.mooncakes], [F.paper_lantern, F.cup, F.full_moon], [F.garland]),
 T(r'^holi\.', [F.colour_bowls], [F.marigolds, F.torch, F.flag], [F.papel_picado]),
 T(r'^obon', [F.bon_lantern], [F.lamp, F.marigolds, F.bon_lantern], [F.frame]),
 T(r'^dia-de-los-muertos', [F.sugar_skull], [F.marigolds, F.torch, F.marigolds], [F.papel_picado]),
 T(r'^hanukkah', [F.menorah], [F.dreidel, F.coins, F.openbook], [F.frame]),
 T(r'^world-festivals', [F.globe], [F.paper_lantern, F.pumpkin_small, F.menorah, F.colour_bowls], [F.papel_picado]),
 T(r'oscar|screen|film|bafta|actor|globes', [F.camera_film], [F.clapper, F.trophy, F.mic], [F.frame]),
 T(r'tony|musical|broadway', [F.stage], [F.curtain, F.mic, F.trophy], []),
 T(r'grammy|soundtrack|classical', [F.piano], [F.mic, F.trophy, F.openbook], [F.frame]),
T(r'^lang-most-spoken', [F.globe], [F.book, F.chalkboard, F.mic], [F.frame]),
T(r'^christmas-characters', [F.pine], [F.openbook, F.star_deco, F.lamp], [F.portrait_wall]),  # T33-P3 Wing 08
T(r'^christmas-songs', [F.piano], [F.mic, F.pine, F.star_deco], [F.frame]),  # T33-P3 Wing 20
T(r'^earth-volcanic-eruptions', [F.volcano], [F.mountain, F.compass, F.binoculars], []),  # T33-P3 batch F
T(r'^eng-tallest-dams', [F.blueprint], [F.wave, F.wrench, F.column], [F.frame]),
T(r'^art-vermeer-paintings', [F.easel], [F.brush, F.frame, F.bust], [F.portrait_wall]),
T(r'^travel-heritage-in-danger', [F.column], [F.mapscroll, F.globe, F.stamp_pass], [F.frame]),
T(r'^phys-crust-elements', [F.mountain], [F.periodic, F.flask, F.wrench], [F.frame]),  # T33-P3 fill to ten
T(r'^wild-largest-fish', [F.wave], [F.ship, F.binoculars, F.compass], []),
T(r'^world-time-zones', [F.globe], [F.hourglass, F.stopwatch, F.mapscroll], [F.frame]),
T(r'^food-scoville', [F.taste_table], [F.ladle, F.cup, F.flask], [F.frame]),
T(r'^med-largest-hospitals', [F.heart], [F.desk, F.flask, F.chart], [F.frame]),
T(r'^econ-trillion-dollar-companies', [F.coins], [F.chart, F.computer, F.trophy], [F.frame]),
T(r'^music-best-selling-artists', [F.mic], [F.piano, F.trophy, F.star_deco], [F.frame]),
T(r'^stage-longest-broadway', [F.stage], [F.curtain, F.mic, F.trophy], []),
T(r'^law-eu-members', [F.flag], [F.globe, F.podium, F.book], [F.frame]),
 T(r'booker|library|dictionary|quotes|glossary|languages', [F.shelf], [F.openbook, F.quill, F.desk, F.globe], [F.frame]),
 T(r'pritzker|architecture', [F.column], [F.blueprint, F.column, F.trophy], [F.frame]),
 T(r'award', [F.trophy], [F.podium, F.medal, F.openbook, F.trophy, F.mic], [F.frame]),
 T(r'photo-checker', [F.easel], [F.frame, F.camera_film, F.desk], [F.portrait_wall]),
 T(r'gallery|update-guide', [F.easel], [F.bust, F.easel, F.brush], [F.portrait_wall]),
 T(r'^psychology-lab', [F.brain], [F.chalkboard, F.openbook, F.lamp], [F.frame]),  # T33-P2 Wing 11
 T(r'^arcade-classics', [F.computer], [F.gear, F.trophy, F.lamp], []),  # T33-P2 Wing 04
 T(r'^brands', [F.chart], [F.coins, F.globe, F.computer], [F.frame]),  # T33-P2 Wing 17
 T(r'^earth-islands', [F.wave], [F.ship, F.globe, F.tree], [F.frame]),  # T33-P3 Wing 10
 T(r'^earth-rivers', [F.ship], [F.wave, F.compass, F.pine], [F.frame]),  # T33-P3 Wing 10
 T(r'^earth-lakes', [F.wave], [F.ship, F.pine, F.binoculars], [F.frame]),  # T33-P3 Wing 10
 T(r'^earth-deserts', [F.pyramid], [F.compass, F.mapscroll, F.binoculars], [F.frame]),  # T33-P3 Wing 10
 T(r'^earth-oceans', [F.wave], [F.ship, F.globe, F.compass], [F.frame]),  # T33-P3 Wing 10
 T(r'^earth-earthquakes', [F.volcano], [F.chart, F.mountain, F.chart], [F.frame]),  # T33-P3 Wing 10
 T(r'^earth-seven-summits', [F.mountain], [F.flag, F.globe, F.binoculars], [F.frame]),  # T33-P3 Wing 10
 T(r'^earth-trenches', [F.ship], [F.wave, F.telescope, F.mapscroll], [F.frame]),  # T33-P3 Wing 10
 T(r'^art-paintings', [F.easel], [F.frame, F.brush, F.coins], [F.frame]),  # T33-P3 Wing 14
 T(r'^art-museums-visited', [F.column], [F.frame, F.bust, F.pedestal], [F.frame]),  # T33-P3 Wing 14
 T(r'^art-museums-largest', [F.case], [F.column, F.amphora, F.frame], [F.frame]),  # T33-P3 Wing 14
 T(r'^art-statues', [F.bust], [F.pedestal, F.column, F.mountain], [F.frame]),  # T33-P3 Wing 14
 T(r'^art-sculpture', [F.bust], [F.pedestal, F.coins, F.frame], [F.frame]),
 T(r'^art-photo', [F.camera_film], [F.frame, F.coins, F.easel], [F.frame]),
 T(r'^art-stolen', [F.frame], [F.case, F.binoculars, F.torch], [F.frame]),
 T(r'^art-monoliths', [F.column], [F.pyramid, F.mountain, F.wrench], [F.frame]),
 T(r'^art-egypt', [F.pyramid], [F.amphora, F.scroll, F.compass], [F.frame]),
T(r'^number-theory', [F.chalkboard], [F.hourglass, F.book, F.chart], [F.frame]),
T(r'^sieve-remainders', [F.hourglass], [F.scroll, F.chalkboard, F.lamp], [F.frame]),
T(r'^algebra', [F.chalkboard], [F.scroll, F.book, F.case], [F.frame]),
T(r'^groups-discriminants', [F.chart], [F.chalkboard, F.book, F.frame], [F.frame]),
T(r'^geometry', [F.case], [F.globe, F.chalkboard, F.scroll], [F.frame]),
T(r'^curvature-symmetry', [F.globe], [F.chart, F.scroll, F.case], [F.frame]),
T(r'^calculus', [F.chart], [F.chalkboard, F.hourglass, F.book], [F.frame]),
T(r'^limits-series', [F.hourglass], [F.chart, F.chalkboard, F.lamp], [F.frame]),
T(r'^linear-algebra', [F.chalkboard], [F.chart, F.globe, F.book], [F.frame]),
T(r'^singular-values', [F.chart], [F.easel, F.telescope, F.chalkboard], [F.frame]),
T(r'^probability', [F.chart], [F.cup, F.coins, F.chalkboard], [F.frame]),
T(r'^bayes-intervals', [F.chart], [F.tablet, F.coins, F.chalkboard], [F.frame]),
T(r'^combinatorics', [F.mapscroll], [F.chart, F.chessboard, F.chalkboard], [F.frame]),
T(r'^euler-flows', [F.pyramid], [F.chart, F.blueprint, F.chalkboard], [F.frame]),
T(r'^topology', [F.scroll], [F.flask, F.globe, F.chalkboard], [F.frame]),
T(r'^knot-moves', [F.globe], [F.easel, F.tablet, F.chalkboard], [F.frame]),
T(r'^logic', [F.bulb], [F.openbook, F.lamp, F.chalkboard], [F.frame]),
T(r'^diagonal-paradox', [F.scroll], [F.tablet, F.openbook, F.chalkboard], [F.frame]),
T(r'^algorithms', [F.computer], [F.tablet, F.chart, F.chalkboard], [F.frame]),
T(r'^halting-growth', [F.chart], [F.hourglass, F.computer, F.chalkboard], [F.frame]),
T(r'^biochemistry', [F.flask], [F.dna, F.chart, F.chalkboard], [F.frame]),
T(r'^enzyme-kinetics', [F.flask], [F.chart, F.heart, F.chalkboard], [F.frame]),
T(r'^street-food', [F.taste_table], [F.ladle, F.cup, F.lamp], [F.frame]),
T(r'^wok-hei', [F.taste_table], [F.flask, F.chart, F.chalkboard], [F.frame]),
T(r'^fracture-cleavage', [F.case], [F.wrench, F.frame, F.chalkboard], [F.frame]),
T(r'^masers-clocks', [F.pedestal], [F.chart, F.frame, F.chalkboard], [F.frame]),
T(r'^referee-room', [F.trophy], [F.pedestal, F.chart, F.chalkboard], [F.frame]),
T(r'^sightlines', [F.pedestal], [F.chart, F.frame, F.chalkboard], [F.frame]),
T(r'^medicines', [F.flask], [F.case, F.chart, F.chalkboard], [F.frame]),
T(r'^pharmacokinetics', [F.pedestal], [F.chart, F.frame, F.chalkboard], [F.frame]),
T(r'^natural-hazards', [F.pedestal], [F.case, F.chart, F.chalkboard], [F.frame]),
T(r'^return-periods', [F.pedestal], [F.chart, F.frame, F.chalkboard], [F.frame]),
T(r'^caf-champions-league', [F.trophy], [F.ball, F.goal, F.flag], [F.frame]),
T(r'^euro', [F.trophy], [F.flag, F.ball, F.goal], [F.frame]),
T(r'^particle-detectors', [F.pedestal], [F.case, F.computer, F.chart], [F.frame]),
T(r'^dimensional-analysis', [F.pedestal], [F.chalkboard, F.globe, F.chart], [F.frame]),
T(r'^metamaterials', [F.pedestal], [F.computer, F.chalkboard, F.frame], [F.frame]),
T(r'^phase-transitions', [F.mapscroll], [F.pedestal, F.flask, F.case], [F.frame]),
T(r'^superfluidity', [F.pedestal], [F.flask, F.telescope, F.chalkboard], [F.frame]),
T(r'^ore-deposits', [F.pedestal], [F.globe, F.ladle, F.lamp], [F.frame]),
T(r'^wildlife-institute', [F.pedestal], [F.globe, F.case, F.chart], [F.frame]),
T(r'^animal-locomotion', [F.pedestal], [F.chart, F.frame, F.chalkboard], [F.frame]),
T(r'^animals-az', [F.pedestal], [F.globe, F.book, F.case], [F.frame]),
T(r'^animal-camouflage', [F.pedestal], [F.frame, F.globe, F.case], [F.frame]),
T(r'^animal', [F.pedestal], [F.frame, F.book, F.case], [F.frame]),
T(r'^animal-senses', [F.pedestal], [F.flask, F.lamp, F.telescope], [F.frame]),
T(r'^fossils', [F.pedestal], [F.globe, F.case, F.frame], [F.frame]),
T(r'^how-fossils-form', [F.pedestal], [F.case, F.lamp, F.globe], [F.frame]),
T(r'^lost-worlds', [F.globe], [F.pedestal, F.lamp, F.frame], [F.frame]),
T(r'^mass-extinctions', [F.pedestal], [F.case, F.lamp, F.frame], [F.frame]),
T(r'^drag-streamlines', [F.flask], [F.pedestal, F.lamp, F.frame], [F.frame]),
T(r'^square-cube-law', [F.pedestal], [F.globe, F.frame, F.lamp], [F.frame]),
T(r'^bird-flight-bones', [F.pedestal], [F.case, F.frame, F.lamp], [F.frame]),
T(r'^fish-buoyancy', [F.case], [F.pedestal, F.frame, F.lamp], [F.frame]),
T(r'^bodywork', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^heat-cold-float', [F.case], [F.pedestal, F.frame, F.lamp], [F.frame]),
T(r'^world-religions', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^sacred-space', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^innovation', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^patents-priority', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^fact-or-fiction', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^sources-hoaxes', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^comics', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^comic-panels', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^childrens-books', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^picture-book-press', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^first-aid', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^cpr-physics', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^interdisciplinary-lab', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^feedback-emergence', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^crt-sprites', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^chip-lithography', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^console-media', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^game-engines', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^phone-networks', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^undersea-cables', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^compilers', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^countries', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^sovereignty', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^atlas-comparison-lab', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^map-projections', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^map', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^prime-meridians', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^global-breadth', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^sampling-bias', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^research-desk', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^citation-trails', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^field-notes-challenge', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^testing-effect', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^enclaves', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^planned-capitals', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^measuring-heights', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^solar-time', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^calendars', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^turning-points', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^cycle-of-sixty', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^mid-autumn-festival', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^harvest-moon', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^holi', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^plant-colours', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^lanterns-and-water', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^cut-paper', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^oil-lamps', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^smithsonian', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^digitization', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^expected-goals', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^tables-and-brackets', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^glossary', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^venues-atlas', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^stadium-sightlines', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^olympics', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^photo-finish', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^fifa-world-cup', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^footballs', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^premier-league', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^la-liga', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^serie-a', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^bundesliga', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^ligue-1', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^efl', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^goal-line', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^positional-play', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^catenaccio', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^counter-press', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^football-schools', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^football-pyramid', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^nba', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^three-pointers', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^mlb', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^nfl', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^nhl', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^pitch-lab', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^route-trees', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^ice-lab', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^court-lab', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^tennis', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^cricket', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^boxing-championship', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^ufc', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^champions-league', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^europa-league', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^conference-league', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^copa-libertadores', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^afc-champions-league', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^swing-lab', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^punch-lab', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^ring-lab', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^lever-lab', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^turf-lab', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^thin-air', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^athlete-registry', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^one-name', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^swiss-table', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^two-legs', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^long-trips', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^east-and-west', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^copa-america', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^straight-to-penalties', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^afcon', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^dust-and-calendars', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^asian-cup', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^level-on-points', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^wnba', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^smaller-ball', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^euroleague', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^two-courts', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^chess', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^number-behind-the-name', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^continental-hall', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^two-calendars', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^people', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^lost-days', [F.lamp], [F.case, F.frame, F.tree], [F.frame]),
T(r'^failed-experiments', [F.flask], [F.bulb, F.chalkboard, F.case], [F.frame]),
T(r'^allotropes-lattices', [F.periodic], [F.flask, F.case, F.bulb], [F.frame]),
T(r'^phys-hardness', [F.mountain], [F.wrench, F.flask, F.case], [F.frame]),
T(r'^phys-lasers', [F.torch], [F.bulb, F.computer, F.flask], [F.frame]),
T(r'^phys-particles', [F.planet], [F.chalkboard, F.dna, F.flask], [F.frame]),
T(r'^phys-si-units', [F.stopwatch], [F.chalkboard, F.compass, F.hourglass], [F.frame]),
T(r'^war-largest-empires', [F.globe], [F.mapscroll, F.flag, F.compass], [F.frame]),
T(r'^war-death-toll', [F.armour], [F.scroll, F.torch, F.book], [F.frame]),
T(r'^war-armed-forces', [F.flag], [F.armour, F.binoculars, F.compass], [F.frame]),
T(r'^cosmos-meteor-showers', [F.telescope], [F.star_deco, F.binoculars, F.chalkboard], [F.frame]),
T(r'^cosmos-impact-craters', [F.planet], [F.volcano, F.mountain, F.wrench], [F.frame]),
T(r'^cosmos-space-telescopes', [F.satellite], [F.telescope, F.rocket, F.computer], [F.frame]),
T(r'^cosmos-largest-stars', [F.star_deco], [F.planet, F.telescope, F.chalkboard], [F.frame]),
T(r'^econ-stock-exchanges', [F.chart], [F.coins, F.computer, F.globe], [F.frame]),
T(r'^econ-largest-banks', [F.coins], [F.column, F.chart, F.case], [F.frame]),
T(r'^econ-currencies', [F.coins], [F.globe, F.stamp_pass, F.mapscroll], [F.frame]),
    T(r'^law-independence-days', [F.flag], [F.scroll, F.globe, F.quill], [F.frame]),
    T(r'^law-constitutions', [F.openbook], [F.quill, F.scroll, F.column], [F.frame]),
    T(r'^law-international-courts', [F.column], [F.book, F.globe, F.desk], [F.frame]),
    T(r'^body-bones', [F.skeleton], [F.book, F.chalkboard, F.pointer], [F.frame]),
    T(r'^body-hormones', [F.flask], [F.brain, F.heart, F.book], [F.frame]),
    T(r'^med-causes-of-death', [F.heart], [F.chart, F.book, F.globe], [F.frame]),
    T(r'^time-oldest-cities', [F.column], [F.amphora, F.mapscroll, F.hourglass], [F.frame]),
    T(r'^time-oldest-universities', [F.openbook], [F.quill, F.astrolabe, F.book], [F.frame]),
    T(r'^time-largest-cities', [F.pyramid], [F.mapscroll, F.globe, F.chart], [F.frame]),
    T(r'^time-far-future', [F.planet], [F.telescope, F.hourglass, F.star_deco], [F.frame]),
T(r'^tech-transistors', [F.computer], [F.bulb, F.gear, F.chart], [F.frame]),
T(r'^tech-game-consoles', [F.computer], [F.trophy, F.chart, F.lamp], [F.frame]),
T(r'^tech-video-games', [F.computer], [F.trophy, F.star_deco, F.book], [F.frame]),
T(r'^food-coffee-production', [F.globe], [F.chart, F.lamp, F.book], [F.frame]),
T(r'^food-wine-production', [F.amphora], [F.chart, F.globe, F.lamp], [F.frame]),
T(r'^food-national-dishes', [F.globe], [F.mapscroll, F.book, F.star_deco], [F.frame]),
T(r'^music-best-selling-albums', [F.piano], [F.mic, F.trophy, F.star_deco], [F.frame]),  # T33-P3 Wing 20
T(r'^music-best-selling-singles', [F.mic], [F.piano, F.star_deco, F.trophy], [F.frame]),
T(r'^music-concert-tours', [F.stage], [F.mic, F.curtain, F.coins], []),
T(r'^war-battles-casualties', [F.flag], [F.armour, F.mapscroll, F.compass], [F.frame]),  # T33-P3 Wing 16
T(r'^war-military-spending', [F.chart], [F.coins, F.armour, F.flag], [F.frame]),
T(r'^phys-refractive-indices', [F.bulb], [F.flask, F.case, F.chalkboard], [F.frame]),  # T33-P3 Wing 02
T(r'^phys-heat-capacities', [F.flask], [F.torch, F.chalkboard, F.case], [F.frame]),
T(r'^phys-thermal-conductivity', [F.torch], [F.flask, F.wrench, F.case], [F.frame]),
T(r'^wild-fastest-animals', [F.animal], [F.stopwatch, F.tree, F.pine], []),  # T33-P3 Wing 03
T(r'^wild-heaviest-land-mammals', [F.animal], [F.tree, F.fence, F.mountain], []),
T(r'^wild-largest-birds', [F.animal], [F.skeleton_stand, F.tree, F.pine], []),
T(r'^med-life-expectancy', [F.heart], [F.hourglass, F.chart, F.book], [F.frame]),  # T33-P3 Wing 11
T(r'^med-child-mortality', [F.heart], [F.chart, F.book, F.desk], [F.frame]),
T(r'^med-doctors', [F.desk], [F.heart, F.flask, F.book], [F.frame]),
T(r'^law-un-members', [F.globe], [F.flag, F.podium, F.book], [F.frame]),  # T33-P3 Wing 21
T(r'^law-rome-statute', [F.scroll], [F.quill, F.book, F.globe], [F.frame]),
T(r'^law-security-council', [F.podium], [F.globe, F.flag, F.desk], [F.frame]),
T(r'^world-land-borders', [F.mapscroll], [F.globe, F.compass, F.flag], [F.frame]),  # T33-P3 Wing 05
T(r'^world-capitals', [F.globe], [F.flag, F.mapscroll, F.column], [F.frame]),
T(r'^world-elevation-extremes', [F.mountain], [F.compass, F.flag, F.mapscroll], []),
T(r'^econ-oldest-companies', [F.shelf], [F.hourglass, F.book, F.coins], [F.frame]),  # T33-P3 Wing 17
T(r'^econ-valuable-brands', [F.trophy], [F.coins, F.chart, F.star_deco], [F.frame]),
T(r'^econ-largest-companies', [F.chart], [F.coins, F.desk, F.globe], [F.frame]),
T(r'^tech-best-selling-phones', [F.pedestal], [F.computer, F.chart, F.case], [F.frame]),  # T33-P3 Wing 04
T(r'^tech-largest-companies', [F.computer], [F.chart, F.coins, F.desk], [F.frame]),
T(r'^tech-programming-languages', [F.computer], [F.book, F.chalkboard, F.bulb], [F.frame]),
T(r'^food-cocoa-production', [F.cloche_table], [F.ladle, F.cup, F.tree], [F.frame]),  # T33-P3 Wing 09
T(r'^food-rice-production', [F.taste_table], [F.ladle, F.chart, F.tree], [F.frame]),
T(r'^food-potato-production', [F.cloche_table], [F.ladle, F.chart, F.book], [F.frame]),
T(r'^eng-tallest-buildings', [F.column], [F.blueprint, F.wrench, F.chart], [F.frame]),  # T33-P3 Wing 12
T(r'^eng-suspension-bridges', [F.blueprint], [F.wrench, F.column, F.compass], [F.frame]),
T(r'^eng-longest-tunnels', [F.train], [F.blueprint, F.wrench, F.lamp], [F.frame]),
T(r'^time-longest-reigns', [F.bust], [F.scroll, F.hourglass, F.flag], [F.portrait_wall]),  # T33-P3 Wing 13
T(r'^time-oldest-buildings', [F.column], [F.hourglass, F.amphora, F.scroll], [F.frame]),
T(r'^time-egyptian-pyramids', [F.pyramid], [F.hourglass, F.amphora, F.scroll], [F.frame]),
T(r'^nascar', [F.stockcar], [F.tyres, F.flag, F.podium], [F.frame]),  # T33-P3 Wing 19 NASCAR championship room
T(r'^airline-alliances', [F.plane], [F.globe, F.stamp_pass, F.flag], [F.frame]),  # T33-P3 Wing 12 airline alliances
T(r'^travel-tourist-arrivals', [F.globe], [F.stamp_pass, F.mapscroll, F.plane], [F.frame]),  # T33-P3 Wing 18
T(r'^travel-museums', [F.pedestal], [F.case, F.bust, F.stamp_pass], [F.portrait_wall]),
T(r'^travel-city-visitors', [F.globe], [F.compass, F.mapscroll, F.binoculars], [F.frame]),
T(r'^war-aircraft-carriers', [F.ship], [F.plane, F.compass, F.flag], [F.frame]),  # T33-P3 Wing 16
T(r'^war-nuclear-arsenals', [F.rocket], [F.mapscroll, F.flag, F.chart], [F.frame]),
T(r'^war-arms-trade', [F.armour], [F.chart, F.coins, F.globe], [F.frame]),
T(r'^people-oldest-verified', [F.portrait_wall], [F.hourglass, F.book, F.quill], [F.frame]),  # T33-P3 Wing 07
T(r'^people-apollo-astronauts', [F.rocket], [F.planet, F.telescope, F.flag], [F.portrait_wall]),
T(r'^people-time-person', [F.bust], [F.openbook, F.quill, F.camera_film], [F.portrait_wall]),
T(r'^cosmos-brightest-stars', [F.telescope], [F.star_deco, F.planet, F.book], [F.frame]),  # T33-P3 Wing 01
T(r'^cosmos-first-orbital-launches', [F.rocket], [F.satellite, F.flag, F.globe], [F.frame]),
T(r'^lib-best-selling-books', [F.shelf], [F.openbook, F.book, F.quill], [F.frame]),  # T33-P3 Wing 08
 T(r'^earth-summits', [F.mountain], [F.globe, F.compass, F.pine], [F.frame]),  # T33-P3 Wing 10
 T(r'^destinations', [F.globe], [F.compass, F.ship, F.mapscroll], [F.frame]),  # T33-P2 Wing 18
 T(r'solar|astral|planetary-rings|lagrange|gravitational|neutron-stars|stellar-spectra|orbital-mechanics', [F.planet], [F.telescope, F.globe, F.satellite], [F.star_deco]),
 T(r'milky-way', [F.astrolabe], [F.planet, F.star_deco, F.satellite], [F.star_deco]),
 T(r'observatory|cosmic|scale', [F.telescope], [F.planet, F.satellite, F.astrolabe], [F.star_deco]),
 T(r'map|atlas|expedition|journeys|departures|breadth|crossroads|connections', [F.globe], [F.mapscroll, F.compass, F.binoculars, F.flag], [F.frame]),
 T(r'fossil|lost-worlds', [F.dino], [F.skeleton_stand, F.mountain, F.pine], []),
 T(r'conqueror', [F.armour], [F.mapscroll, F.flag, F.globe, F.ship], [F.frame]),
 T(r'time|chronicle|history|periods', [F.hourglass], [F.column, F.amphora, F.pyramid, F.scroll], [F.frame]),
 T(r'animal', [F.animal], [F.tree, F.fence, F.pine], []),
 T(r'airport|aircraft|hangar|airline', [F.plane], [F.lamp, F.flag, F.wrench], []),
 T(r'military', [F.armour], [F.flag, F.ship, F.mapscroll], [F.frame]),
 T(r'anatomy', [F.heart], [F.brain, F.dna, F.chalkboard], []),
 T(r'conditions', [F.heart], [F.flask, F.dna, F.chalkboard], []),
 T(r'accessibility', [F.bust], [F.openbook, F.globe, F.portrait_wall], [F.frame]),
 T(r'periodic|interdisciplinary', [F.periodic], [F.flask, F.flask, F.dna], []),
 T(r'nobel|peace', [F.medal], [F.bust, F.openbook, F.flask], [F.portrait_wall]),
 T(r'econom|compan|wto', [F.chart], [F.coins, F.computer, F.globe], [F.frame]),
 T(r'innovation|fact-or', [F.bulb], [F.gear, F.rocket, F.computer], []),
 T(r'passport|discovery-passport|research-log', [F.stamp_pass], [F.globe, F.mapscroll, F.compass], [F.frame]),
 T(r'countr|alliance|continental|global|wonders|mythology|field-notes', [F.globe], [F.pyramid, F.flag, F.column, F.mountain], [F.frame]),
 T(r'f1|cota|pit-stop|mexico-city|rally|motogp|tour-de', [F.racecar], [F.tyres, F.flag, F.podium], []),
 T(r'chess', [F.chessboard], [F.knight, F.trophy, F.lamp], []),
 T(r'tennis', [F.racket], [F.ball, F.trophy], []),
 T(r'cricket|mlb', [F.bat], [F.ball, F.trophy, F.podium], []),
 T(r'boxing', [F.gloves], [F.podium, F.medal, F.trophy], []),
 T(r'wrestling', [F.trophy], [F.podium, F.mic, F.medal], [F.portrait_wall]),  # 23 Dec 2026: Professional Wrestling Hall
 T(r'ufc', [F.gloves], [F.podium, F.trophy, F.medal], []),  # UFC Championship Room
 T(r'^field-hockey', [F.goal], [F.ball, F.flag, F.trophy], []),  # 22 Dec 2026: competition rooms
 T(r'^(champions-league|europa-league|conference-league|copa-libertadores|afc-champions-league|caf-champions-league)\.', [F.trophy], [F.ball, F.goal, F.flag], [F.portrait_wall]),
 T(r'^(wnba|euroleague)\.', [F.trophy], [F.ball, F.podium, F.medal], []),
 T(r'^(euro|copa-america|afcon|asian-cup)\.', [F.trophy], [F.flag, F.ball, F.globe], []),
 T(r'^(giro-d-italia|vuelta)\.', [F.mountain], [F.flag, F.trophy, F.mapscroll], []),
 T(r'athlete-registry', [F.shelf], [F.openbook, F.medal, F.trophy], [F.frame]),  # Athlete Registry
 T(r'olympic', [F.podium], [F.torch, F.medal, F.flag], []),
 T(r'nba|nfl|nhl|league|liga|bundesliga|serie|efl|fifa|premier|venues|sports', [F.goal], [F.ball, F.trophy, F.flag], []),
 T(r'maker|moment|people|birthday|memoriam|curators', [F.bust], [F.portrait_wall, F.easel, F.quill], [F.portrait_wall]),
 T(r'exam|study|classic-lab|questboard', [F.chalkboard], [F.desk, F.openbook, F.globe], []),
 T(r'flavour', [F.taste_table], [F.flask, F.cup, F.ladle, F.chalkboard, F.flask], [F.frame]),
 T(r'michelin|culinary', [F.cloche_table], [F.cup, F.ladle, F.cloche_table], [F.frame]),
 T(r'city|island|isometric', [F.tree], [F.lamp, F.train, F.pine], []),
 T(r'visit|immersive|wing', [F.column], [F.mapscroll, F.lamp, F.globe], [F.frame]),
]
DEFAULT = T(r'.', [F.case], [F.openbook, F.lamp, F.globe], [F.frame])

def compose(room, seed):
    r = rng(seed)
    key = room['f'] + ' ' + room['t']
    th = next((t for t in THEMES if t[0].search(key)), DEFAULT)
    w = room['w']; shell(w, r)
    _, hero, pool, wall = th
    accents = ['#3f7fc0', '#c0392b', '#3d7a4a', '#c89b4a', '#2f6b6b', '#d0743c']
    hx_, hy = r.uniform(.0, .5), r.uniform(-.2, .3)
    hf = hero[0]
    if hf in (F.trophy, F.medal, F.hourglass, F.astrolabe, F.heart, F.brain, F.bulb, F.stamp_pass, F.gloves, F.racket, F.bat, F.chessboard, F.periodic, F.chart, F.coins):
        put(lambda e: F.pedestal(e, (lambda q: hf(q)) if hf not in (F.chessboard, F.periodic) else None), hx_, hy, r.uniform(-20, 20), 1.0)
        if hf in (F.chessboard, F.periodic):
            e = empty((hx_, hy, 1.0), (0, 0, R(r.uniform(-20, 20)))); e.scale = (.7, .7, .7); hf(e)
    elif hf is F.shelf:
        put(lambda e: F.shelf(e, 2.2, 4, seed), .2, 1.18, 0, 1.0)
    elif hf is F.stage:
        put(F.stage, .2, .6, 0, 1.0); put(lambda e: F.curtain(e, 3.2, 1.9), .2, 1.22, 0, 1.0)
    elif hf is F.goal:
        put(F.goal, .2, 1.0, 0, 1.0); put(F.ball, .3, -.4, 0, 1.2)
    elif hf is F.column:
        for x in (-.9, .3, 1.5): put(F.column, x, 1.05, 0, 1.15)
    elif hf is F.globe:
        put(F.globe, hx_, hy, r.uniform(0, 360), 1.3)
    elif hf is F.plane:
        put(F.plane, .3, 0, r.uniform(-35, -15), 1.4)
    elif hf is F.racecar:
        put(F.racecar, .3, -.1, r.uniform(-30, -10), 1.6)
    elif hf is F.stockcar:
        put(F.stockcar, .3, -.15, r.uniform(-32, -18), 1.45); focal(.3, -.15)
    elif hf in (F.pumpkin, F.paper_lantern, F.mooncakes, F.colour_bowls, F.bon_lantern, F.sugar_skull, F.menorah):
        sc = {F.mooncakes: 1.6, F.colour_bowls: 1.5, F.menorah: 1.35}.get(hf, 1.4)
        put(hf, .25, -.05, r.uniform(-20, 12), sc); focal(.25, -.05)
    elif hf is F.planet:
        put(lambda e: F.planet(e, r.choice(['#d99b6c', '#c8a96a', '#7fb1d6'])), hx_, hy, 0, 1.4)
    elif hf is F.dino:
        put(lambda e: F.dino(e, bone=True), .2, .1, r.uniform(-30, -10), 1.2)
    elif hf is F.animal:
        put(lambda e: F.animal(e, r.choice(['#c89b4a', '#8a6a48', '#d0743c', '#7d8aa0'])), .3, -.1, r.uniform(-40, -10), 1.5)
    else:
        put(hf, hx_, hy, r.uniform(-25, 25), 1.25)
    slots = [(-1.3, .7), (1.45, .85), (-1.2, -.9), (1.55, -.8)]
    r.shuffle(slots); n = r.choice([2, 3, 3]); pl = list(pool); r.shuffle(pl)   # each pool prop at most once while the pool lasts
    for i in range(n):
        f = pl[i % len(pl)]; x, y = slots[i]
        if f is F.trophy or f is F.medal or f is F.astrolabe or f is F.dna:
            put(lambda e, f=f: F.pedestal(e, f), x, y, r.uniform(-30, 30), .75)
        elif f in (F.curtain,):
            continue
        elif f is F.flag:
            put(lambda e: F.flag(e, r.choice(accents)), x, y, r.uniform(-30, 30), 1.0)
        elif f is F.easel:
            put(lambda e: F.easel(e, r.choice(accents)), x, y, r.uniform(-30, 10), 1.0)
        elif f is F.tree:
            put(lambda e: F.tree(e, r.choice(['#4f9a4a', '#6fae4a', '#3f8a5a'])), x, y, 0, 1.2)
        elif f in (F.shelf,):
            put(lambda e: F.shelf(e, 1.2, 3, seed + i), x, 1.2, 0, 1.0)
        else:
            put(f, x, y, r.uniform(-40, 40), r.uniform(.8, 1.0) if f not in (F.openbook, F.mapscroll, F.blueprint, F.coins, F.ball, F.tyres, F.cup) else 1.0)
    for f in wall:
        if f is F.frame:
            for k in range(r.choice([1, 2])):
                wall_put(lambda e: F.frame(e, r.choice(accents), .6, .45), -1.0 + k*1.5 + r.uniform(-.2, .2), 1.5, 1.0, 'back')
        elif f is F.portrait_wall:
            wall_put(lambda e: F.portrait_wall(e, seed), 0, 1.35, 1.0, 'back')
        elif f is F.star_deco:
            for k in range(4): wall_put(lambda e: F.star_deco(e), -1.4 + k*.9, 1.2 + r.uniform(0, .7), r.uniform(.5, 1), 'back')
        elif f in (F.garland, F.papel_picado):  # T33-P3b festival rooms: a string across the back wall and one down the side
            wall_put(f, .1, 1.95, 1.25, 'back'); wall_put(f, .1, 1.85, 1.05, 'side')
    # a lamp or plant to make it feel lived-in
    if r.random() < .6: put(F.lamp, -1.6, 1.1, 0, .9)
    else: put(lambda e: F.pine(e, '#3f7a4a'), -1.55, 1.05, 0, .8)
