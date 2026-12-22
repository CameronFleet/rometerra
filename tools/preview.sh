#!/bin/bash
# Clean preview pictures for Cameron.  tools/preview.sh <id> [cam:... ...]   Saves in ~/tiro/assets/rome-game/models/<id>/
id=$1; shift; out=~/tiro/assets/rome-game/models/$id; mkdir -p "$out"; cd "$(dirname "$0")/.."
/private/tmp/claude-502/s/747421856495/scratchpad/heavy3.sh node tools/shots.mjs "$id" "$out" clean "$@"
[ -f gallery/before/$id.jpg ] && cp gallery/before/$id.jpg "$out/today.jpg"; ls "$out"
