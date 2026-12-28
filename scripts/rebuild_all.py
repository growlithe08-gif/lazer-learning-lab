#!/usr/bin/env python3
"""Rebuild every generated index in one command, from the project root:  python3 scripts/rebuild_all.py [--checks]
Order matters: photo manifest, image index, Syllabus index, museum cast, SEO pack (sitemap.xml), integrity manifest.
--checks also runs the fast gates (integrity, no public slots, unlinked jpgs, competitions, inline scripts). The full browser suite is: bash qa/run-all.sh"""
import os, subprocess, sys, time
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
os.chdir(ROOT)
STEPS = ['build-photo-manifest', 'build-image-index', 'build-syllabus-index', 'build-museum-cast', 'build-npc-dialogue', 'build-seo-pack', 'build-integrity']
CHECKS = ['check-integrity', 'check-no-public-slots', 'check-unlinked-jpgs', 'check-competitions', 'check-inline-scripts']
def run(name):
    t = time.time(); p = subprocess.run([sys.executable, 'qa/%s.py' % name], capture_output=True, text=True)
    tail = (p.stdout.strip().splitlines() or [''])[-1][:110]
    print('%-26s %s  (%.0fs)  %s' % (name, 'ok  ' if p.returncode == 0 else 'FAIL', time.time() - t, tail))
    if p.returncode != 0: print(p.stdout[-1500:], p.stderr[-1500:]); sys.exit(1)
def run_script(path, label):
    t = time.time(); p = subprocess.run([sys.executable, path], capture_output=True, text=True)
    print('%-26s %s  (%.0fs)  %s' % (label, 'ok  ' if p.returncode == 0 else 'FAIL', time.time() - t, (p.stdout.strip().splitlines() or [''])[-1][:110]))
    if p.returncode != 0: print(p.stdout[-1500:], p.stderr[-1500:]); sys.exit(1)
def run_node(script):
    t = time.time(); p = subprocess.run(['node', 'qa/%s.js' % script], capture_output=True, text=True)
    print('%-26s %s  (%.0fs)  %s' % (script, 'ok  ' if p.returncode == 0 else 'FAIL', time.time() - t, (p.stdout.strip().splitlines() or [''])[-1][:110]))
    if p.returncode != 0: print(p.stdout[-1500:], p.stderr[-1500:]); sys.exit(1)
run_node('build-people-dates')   # born and died dates for the People Registry
run_node('build-element-discoverers-data')   # T20: element discoverers with life dates for the Periodic Table
run_node('build-otd-people')   # T20: registry births and deaths by calendar day for On This Day
run_node('build-beam-crosswing')   # T26: Beam's cross-wing records (bite, elements, bench, conditions, UN days, Michelin, F1, MotoGP, fossils, Hangar)
run_script('scripts/build_campus.py', 'build_campus')   # T33-P2: 5 districts, 21 wings, every room (scripts/campus_map.py)
STEPS_PRE, STEPS_POST = STEPS[:-1], STEPS[-1:]
for s in STEPS_PRE: run(s)
run_script('scripts/campus_text.py', 'campus_text')   # T33-P2: wing names and counts in text, after the generated indexes
for s in STEPS_POST: run(s)
if '--checks' in sys.argv:
    for c in CHECKS: run(c)
print('Rebuild complete. Next: bash qa/run-all.sh (full browser QA, about 35 minutes), then zip the folder with index.html at the root.')
