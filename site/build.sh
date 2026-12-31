#!/usr/bin/env bash
# Build the personal site view with Blood 0.0.28 ui-preview, then overlay the local shell.
# The Blood source clone stays outside this repo.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
preview_dir="/home/ubuntu/blood-src-v0.0.28/tools/ui-preview"
preview="$preview_dir/build.sh"
pkg="$preview_dir/package.blood"
out="${1:-$here/target}"
# Official ui-preview ffi.symbols omit this site export.
if ! grep -q '"pending_url"' "$pkg"; then
    printf 'error: %s must admit pending_url in ffi.symbols\n' "$pkg" >&2
    exit 1
fi
# Full-page surface. The local shell uses data-height=auto so the host fills the viewport.
export PREVIEW_HEIGHT="${PREVIEW_HEIGHT:-960}"
export BLOOD="${BLOOD:-blood}"
"$preview" "$here/view.blood" "$out"
cp "$here/index.html" "$out/index.html"
cp "$here/"{abi.js,trap.js,host.js,window.js,render.js,editor.js} "$out/"
