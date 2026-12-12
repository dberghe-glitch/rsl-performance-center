#!/bin/zsh
set -eu
cd "$(dirname "$0")"
RSL_NODE="$(command -v node || true)"
if [[ -z "$RSL_NODE" && -x "/Applications/ChatGPT.app/Contents/Resources/node" ]]; then
  RSL_NODE="/Applications/ChatGPT.app/Contents/Resources/node"
fi
if [[ -z "$RSL_NODE" ]]; then
  print "Install Node.js 24 or newer, then run this launcher again."
  exit 1
fi
if [[ ! -f data/rsl.sqlite ]]; then
  "$RSL_NODE" scripts/restore.mjs data/rsl-data.sql data/rsl.sqlite
fi
print "Open http://127.0.0.1:4173 in your browser. Press Control-C to stop."
"$RSL_NODE" scripts/build.mjs
exec "$RSL_NODE" scripts/preview-static.mjs
