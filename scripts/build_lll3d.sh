#!/usr/bin/env bash
# T10: bundles lll3d-src/lll3d.js with three.js into one classic script, lll3d.js (no CDN, works offline).
# Needs node_modules with three@0.170.0 and esbuild@0.24.0; NODE_DIR points at the folder that holds node_modules.
set -euo pipefail
cd "$(dirname "$0")/.."
NODE_DIR="${NODE_DIR:-.}"
NODE_PATH="$NODE_DIR/node_modules" "$NODE_DIR/node_modules/.bin/esbuild" lll3d-src/lll3d.js --bundle --minify --format=iife --target=es2019 \
  --legal-comments=eof --outfile=lll3d.js
ls -la lll3d.js
