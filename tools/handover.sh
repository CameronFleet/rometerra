#!/bin/bash
# Copies street types that have passed review into the game's `models` branch (tools/street/), and commits there.  tools/handover.sh insula ...
cd "$(dirname "$0")/.."; g=~/rome-game-models/tools/street; mkdir -p $g/{kit,models,plan,sources}
for k in kit parts mesh forum crowd theatre circus baths villa hall temple holitorium gates; do git cat-file -e HEAD:kit/$k.js 2>/dev/null && git show HEAD:kit/$k.js | sed "s#\.\./gallery/plan/#../plan/#" > $g/kit/$k.js; done; for p in $(grep -hoE "\.\./plan/[a-z0-9]+\.js" $g/kit/*.js | sort -u); do cp gallery/plan/${p##*/} $g/plan/; done; git show HEAD:HOUSE.md > $g/HOUSE.md  # only what is committed
for id in "$@"; do sed "s#\.\./gallery/plan/#../plan/#" models/$id.js > $g/models/$id.js;  # the plans sit one folder up there
  cp gallery/plan/$id.js $g/plan/; for p in $(grep -hoE "from '\./[a-z0-9]+\.js'" gallery/plan/$id.js | grep -oE "[a-z0-9]+\.js"); do cp gallery/plan/$p $g/plan/; done  # with the plan it shares
  if [ -f sources/$id.md ]; then cp sources/$id.md $g/sources/; else f=$(grep -lE "^#.*\`$id\`" sources/*.md | head -1); [ -n "$f" ] && cp $f $g/sources/ || echo "no source sheet: $id"; fi; done
cd ~/rome-game-models || exit 1
node -e 'Promise.all(process.argv.slice(1).map(i=>import(process.cwd()+"/tools/street/models/"+i+".js"))).then(l=>l.forEach(m=>console.log(Object.keys(m.default.pieces).length)))' "$@" && git add tools/street && git commit -qm "Street types: $*

Co-Authored-By: Claude Code <noreply@anthropic.com>" || { echo "NOT handed over"; exit 1; }
git log --oneline -1
