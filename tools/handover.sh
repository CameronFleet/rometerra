#!/bin/bash
# Copies street types that have passed review into the game's `models` branch (tools/street/), and commits there.  tools/handover.sh insula ...
cd "$(dirname "$0")/.."; g=~/rome-game-models/tools/street; mkdir -p $g/{kit,models,plan,sources}
cp kit/kit.js kit/parts.js kit/mesh.js $g/kit/; cp HOUSE.md $g/HOUSE.md
for id in "$@"; do cp models/$id.js $g/models/; cp gallery/plan/$id.js $g/plan/; cp sources/$id.md $g/sources/; done
cd ~/rome-game-models && node -e 'import(process.cwd()+"/tools/street/models/'$1'.js").then(m=>console.log(Object.keys(m.default.pieces)))' && git add tools/street && git commit -qm "Street types: $*

Co-Authored-By: Claude Code <noreply@anthropic.com>" ; git log --oneline -1
