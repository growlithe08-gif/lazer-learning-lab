#!/usr/bin/env python3
"""Refresh outdated results from their open sources, then rebuild.  Run from anywhere:
  python3 scripts/refresh_results.py f1 --download        newest F1DB release (CC BY 4.0) -> F1 Databank + profiles
  python3 scripts/refresh_results.py f1 --csv-dir DIR      an already unzipped f1db-csv folder
  python3 scripts/refresh_results.py oscars FILE.csv       DLu/oscar_data oscars.csv -> Oscars ledger + People Registry
  python3 scripts/refresh_results.py michelin FILE.csv     michelin-my-maps CSV -> MICHELIN World Atlas
  python3 scripts/refresh_results.py airports FILE.csv     OurAirports airports.csv -> Airports World Atlas
  python3 scripts/refresh_results.py people                rebuild only the People Registry
Quick fixes that cannot wait for a dataset go in data-refresh-overrides.js instead (see README, 'How to update results in 2 minutes')."""
import os, subprocess, sys, tempfile, urllib.request, zipfile, shutil
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.chdir(ROOT)
PY = sys.executable
def sh(*a):
    print('>', ' '.join(a)); r = subprocess.run(list(a)); 
    if r.returncode: sys.exit('step failed: ' + ' '.join(a))
def rebuild(): sh(PY, 'scripts/rebuild_all.py', '--checks')
def arg(flag):
    return sys.argv[sys.argv.index(flag) + 1] if flag in sys.argv else None
cmd = sys.argv[1] if len(sys.argv) > 1 else ''
if cmd == 'f1':
    d = arg('--csv-dir')
    if '--download' in sys.argv:
        d = tempfile.mkdtemp(prefix='f1db-'); z = os.path.join(d, 'f1db-csv.zip')
        print('downloading the latest F1DB release ...'); urllib.request.urlretrieve('https://github.com/f1db/f1db/releases/latest/download/f1db-csv.zip', z)
        zipfile.ZipFile(z).extractall(os.path.join(d, 'x')); d = os.path.join(d, 'x')
    if not d: sys.exit('give --download or --csv-dir DIR')
    sh(PY, 'qa/build-f1-databank.py', d); sh(PY, 'qa/build-f1-profiles.py', d); sh('node', 'qa/build-people-registry.js'); rebuild()
    print('\nF1 refreshed. If data-refresh-overrides.js still lists a race that F1DB now has, it is ignored automatically; delete the entry when convenient.')
elif cmd == 'oscars':
    f = sys.argv[2]; sh(PY, 'qa/build-oscars-ledger.py', f); sh('node', 'qa/build-people-registry.js', f); rebuild()
elif cmd == 'michelin':
    f = sys.argv[2]; sh(PY, 'qa/build-michelin-world.py', f); rebuild()
elif cmd == 'airports':
    f = sys.argv[2]; sh(PY, 'qa/build-airports-world.py', f); rebuild()
elif cmd == 'people':
    sh('node', 'qa/build-people-registry.js'); rebuild()
else:
    print(__doc__)
