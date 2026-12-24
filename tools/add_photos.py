#!/usr/bin/env python3
"""Add your photographs to Lazer Learning Lab in one go.

Every photo slot on the site has an exact file name (photo-checker.html lists them all, about 43,000).
This script takes a folder of your photos, matches each one to its slot by file name, and saves it in the right place:
  * it accepts .jpg/.jpeg, and also .png/.webp/.gif/.bmp/.tif when Pillow is installed (pip install Pillow);
  * it saves a web-sized JPEG (longest side 1600 px by default), turned the right way up;
  * it removes hidden camera data (EXIF/GPS location, IPTC, XMP) before the photo goes on the web;
  * it never overwrites a photo already on the site unless you pass --overwrite;
  * it marks the slots as found in the Photo Checker and in the image index, so the pages show the photo at once;
  * photos that fit no slot (or cannot be read, or repeat a slot another photo already filled) are listed in the
    Photo Checker under Invalid, beside Missing, with the reason and the closest slot name, so you can rename or delete them.

Name each photo exactly as its slot (for example  animal-anglerfish.jpg  or  wonder-petra.png ); case, spaces and
underscores do not matter. If your files have other names, give a two-column CSV (your file, slot file name) with --map.

Usage, from the site folder (the one with index.html):
  python3 add_photos.py --list-needed                 write photos-needed.csv: every empty slot with what it should show
  python3 add_photos.py PHOTOS_FOLDER --dry-run       show what would happen, change nothing
  python3 add_photos.py PHOTOS_FOLDER                 add the photos
Options: --site FOLDER (if not run from the site folder), --map FILE.csv, --overwrite, --max-edge 1600,
         --quality 86, --background "#10162a" (fill behind transparent logos), --fuzzy (accept a close name match).
After adding photos, upload the whole site folder again (Netlify Drop)."""
import argparse, csv, difflib, io, json, os, re, shutil, sys, unicodedata
from datetime import datetime, timezone

IMG_EXT = {'.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.tif', '.tiff'}
try:
    from PIL import Image, ImageOps   # optional
except Exception:
    Image = None


def norm(name):
    """File name to a matching key: no folder, no extension, lower case, accents removed, spaces/underscores as hyphens."""
    base = os.path.splitext(os.path.basename(name))[0]
    base = unicodedata.normalize('NFKD', base).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', base).strip('-')


def strip_jpeg_metadata(data):
    """Remove EXIF/XMP (APP1), IPTC/Photoshop (APP13), other private APPn blocks and comments from a JPEG, keeping
    JFIF (APP0), the colour profile (APP2) and Adobe colour data (APP14). Returns None if this is not a JPEG."""
    if data[:2] != b'\xff\xd8':
        return None
    out, i = bytearray(b'\xff\xd8'), 2
    while i + 4 <= len(data):
        if data[i] != 0xFF:
            return None
        marker = data[i + 1]
        if marker == 0xDA:   # start of scan: the rest is image data
            out += data[i:]
            return bytes(out)
        if marker in (0x01,) or 0xD0 <= marker <= 0xD7:
            out += data[i:i + 2]; i += 2; continue
        seglen = int.from_bytes(data[i + 2:i + 4], 'big')
        seg = data[i:i + 2 + seglen]
        keep = not ((0xE1 <= marker <= 0xEF and marker not in (0xE2, 0xEE)) or marker == 0xFE)
        if keep:
            out += seg
        i += 2 + seglen
    return None


def convert(src, max_edge, quality, background):
    """Return the bytes of a clean web JPEG for the photo at src, or raise ValueError."""
    raw = open(src, 'rb').read()
    if Image is None:
        if os.path.splitext(src)[1].lower() not in ('.jpg', '.jpeg'):
            raise ValueError('needs Pillow to convert this file type (pip install Pillow), or save it as .jpg')
        clean = strip_jpeg_metadata(raw)
        if clean is None:
            raise ValueError('not a valid JPEG file')
        return clean
    try:
        im = Image.open(io.BytesIO(raw)); im.load()
    except Exception as e:
        raise ValueError('cannot read this image (%s)' % e.__class__.__name__)
    im = ImageOps.exif_transpose(im)   # turn it the right way up before the camera data is dropped
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
        bg = Image.new('RGB', im.size, background)
        bg.paste(im, mask=im.split()[-1])
        im = bg
    elif im.mode != 'RGB':
        im = im.convert('RGB')
    if max(im.size) > max_edge:
        im.thumbnail((max_edge, max_edge), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'JPEG', quality=quality, optimize=True, progressive=True)   # no exif= argument: nothing hidden is written
    return buf.getvalue()


def load_manifest(site):
    p = os.path.join(site, 'photo-checker-manifest.json')
    if not os.path.exists(p):
        sys.exit('photo-checker-manifest.json was not found in %s. Run this from the site folder (the one with index.html) or pass --site.' % site)
    return json.load(open(p, encoding='utf-8'))


def recount(m):
    secs = {}
    for r in m['rows']:
        s = secs.setdefault(r['section'], {'total': 0, 'found': 0, 'missing': 0, 'invalid': 0, 'planned': 0})
        s['total'] += 1
        st = r.get('status', 'missing')
        s[st if st in s else 'missing'] += 1
    m['bySection'] = dict(sorted(secs.items()))
    m['counts'] = {k: sum(v[k] for v in secs.values()) for k in ('found', 'missing', 'invalid', 'planned')}
    m['counts'] = {'required': len(m['rows']), **m['counts']}
    m['generatedAt'] = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')


def save_manifest(site, m):
    json.dump(m, open(os.path.join(site, 'photo-checker-manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    js = os.path.join(site, 'photo-checker-manifest.js')
    if os.path.exists(js):
        open(js, 'w', encoding='utf-8').write('/* same data as photo-checker-manifest.json, loadable over file:// (updated by add_photos.py) */\n'
                                              'window.LLL_PHOTO_MANIFEST=' + json.dumps(m, ensure_ascii=False, separators=(',', ':')) + ';\n')


def add_to_image_index(site, paths):
    p = os.path.join(site, 'lll-image-index.js')
    if not os.path.exists(p) or not paths:
        return 0
    s = open(p, encoding='utf-8').read()
    m = re.search(r'window\.LLL_IMAGE_INDEX=new Set\((\[.*?\])\);', s, re.S)
    if not m:
        print('  note: lll-image-index.js has an unexpected layout; it was left as it is'); return 0
    have = json.loads(m.group(1))
    new = sorted(set(have) | set(paths))
    body = '[\n' + ',\n'.join(json.dumps(x) for x in new) + '\n]' if new else '[]'
    s = s[:m.start(1)] + body + s[m.end(1):]
    open(p, 'w', encoding='utf-8').write(s)
    return len(new) - len(have)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('photos', nargs='?', help='folder with your photos (searched with all its subfolders)')
    ap.add_argument('--site', default='.', help='the site folder (default: this folder)')
    ap.add_argument('--list-needed', nargs='?', const='photos-needed.csv', metavar='FILE', help='write the empty slots to a CSV and stop')
    ap.add_argument('--map', help='CSV with two columns: your photo file name, slot file name')
    ap.add_argument('--dry-run', action='store_true', help='show what would happen; change nothing')
    ap.add_argument('--overwrite', action='store_true', help='replace photos that are already on the site')
    ap.add_argument('--fuzzy', action='store_true', help='also accept a single close match of the name (shown in the report)')
    ap.add_argument('--max-edge', type=int, default=1600)
    ap.add_argument('--quality', type=int, default=86)
    ap.add_argument('--background', default='#10162a', help='colour behind transparent images (default: the site navy)')
    a = ap.parse_args()
    site = os.path.abspath(a.site)
    m = load_manifest(site)
    rows = m['rows']

    if a.list_needed:
        with open(a.list_needed, 'w', newline='', encoding='utf-8') as fh:
            w = csv.writer(fh); w.writerow(['slot file name', 'section', 'what the photo should show', 'where it appears', 'also accepted as'])
            n = 0
            for r in rows:
                if r.get('status') != 'found':
                    w.writerow([os.path.basename(r['path']), r['section'], r['subject'], r.get('exhibit', ''),
                                ' '.join(os.path.basename(x) for x in r.get('acceptedPaths', [])[1:])]); n += 1
        print('wrote %s: %d empty slots of %d' % (a.list_needed, n, len(rows))); return
    if not a.photos:
        ap.error('give the folder with your photos, or --list-needed')
    if not os.path.isdir(a.photos):
        sys.exit('photo folder not found: %s' % a.photos)

    key = {}
    for r in rows:
        for acc in [r['path']] + list(r.get('acceptedPaths') or []):
            key.setdefault(norm(acc), r)
    mapping = {}
    if a.map:
        for row in csv.reader(open(a.map, newline='', encoding='utf-8-sig')):
            if len(row) >= 2 and row[0].strip() and not row[0].lower().startswith(('your', 'photo', 'file')):
                mapping[norm(row[0])] = norm(row[1])

    files = sorted(os.path.join(d, f) for d, _, fs in os.walk(a.photos) for f in fs
                   if os.path.splitext(f)[1].lower() in IMG_EXT and not f.startswith('.'))
    if Image is None:
        print('Pillow is not installed: only .jpg/.jpeg photos can be added (pip install Pillow to add PNG, WebP and others).')
    done, report, placed, seen = 0, [], [], {}
    for src in files:
        k = mapping.get(norm(src), norm(src))
        r = key.get(k); how = 'name'
        if r is None:
            close = difflib.get_close_matches(k, key.keys(), n=2, cutoff=0.88)
            if a.fuzzy and len(close) == 1:
                r, how = key[close[0]], 'close name (%s)' % close[0]
            else:
                report.append([src, '', 'invalid', 'fits no slot' + ('; did you mean %s?' % ' or '.join(close) if close else ''), close[0] if close else '']); continue
        target = r['path']
        if target in seen:
            report.append([src, target, 'invalid', 'another photo already filled this slot: %s' % os.path.basename(seen[target]), '']); continue
        dest = os.path.join(site, target)
        if os.path.exists(dest) and not a.overwrite:
            report.append([src, target, 'skipped', 'already on the site (use --overwrite to replace)']); continue
        try:
            data = convert(src, a.max_edge, a.quality, a.background)
        except ValueError as e:
            report.append([src, target, 'invalid', str(e), '']); continue
        seen[target] = src
        if not a.dry_run:
            os.makedirs(os.path.dirname(dest) or site, exist_ok=True)
            tmp = dest + '.part'
            open(tmp, 'wb').write(data); os.replace(tmp, dest)
            r['status'] = 'found'
        placed.append(target); done += 1
        report.append([src, target, 'would add' if a.dry_run else 'added', 'matched by ' + how + '; %d KB' % (len(data) // 1024)])

    invalid = [{'file': os.path.relpath(x[0], a.photos).replace(os.sep, '/'), 'slot': x[1], 'reason': x[3], 'closest': (x[4] + '.jpg') if len(x) > 4 and x[4] else '',
                'kb': os.path.getsize(x[0]) // 1024} for x in report if x[2] == 'invalid']
    if not a.dry_run:   # the Photo Checker's Invalid list always shows the latest run
        m['uploadsInvalid'] = invalid; m['uploadsCheckedAt'] = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
        m['counts']['uploadsInvalid'] = len(invalid)
    if (placed or invalid or 'uploadsInvalid' in m) and not a.dry_run:
        recount(m); m['counts']['uploadsInvalid'] = len(invalid); save_manifest(site, m)
        n_idx = add_to_image_index(site, placed)
        print('Photo Checker and image index updated (%d new index entries, %d invalid photo(s) listed).' % (n_idx, len(invalid)))
    rep = os.path.join(site if not a.dry_run else '.', 'add-photos-report.csv')
    with open(rep, 'w', newline='', encoding='utf-8') as fh:
        w = csv.writer(fh); w.writerow(['your photo', 'slot', 'result', 'details']); w.writerows([x[:4] for x in report])
    skipped = sum(1 for x in report if x[2] == 'skipped')
    print('%s %d photo(s); %d invalid; skipped %d already on the site. Details: %s' % ('Would add' if a.dry_run else 'Added', done, len(invalid), skipped, rep))
    if not a.dry_run:
        c = m['counts']; print('Slots filled: %d of %d (%d still empty).' % (c['found'], c['required'], c['missing']))
        if os.path.exists(os.path.join(site, 'qa', 'build-photo-manifest.py')):
            print('This is the project folder: python3 scripts/rebuild_all.py will refresh every generated list from the files on disk.')
        print('Next: upload the site folder again (Netlify Drop).')


if __name__ == '__main__':
    main()
