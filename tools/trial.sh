#!/bin/bash
# npm run trial -- "what is new" ["second line"] ["third line"]
# Cameron's trial link: builds the committed branch into a folder of its own, puts it through the gate and every unit test, and
# only if all of it passes names it in $PHONE/LATEST, which a job of the coordinator's publishes at five past each even hour.
# BAKE=1 bakes the big buildings first (after a new plan or new buildings). DRY=1 stops before LATEST.
set -uo pipefail
cd "$(dirname "$0")/.."
PHONE=${PHONE:-/private/tmp/claude-502/s/747421856495/scratchpad/stream/phone}; S=${S:-/private/tmp/claude-502/s/747421856495/scratchpad}
export CADDY=${CADDY:-$S/bigger/caddy2119/x/caddy} ROME_MAP=2 PLAYWRIGHT_BROWSERS_PATH=0
no() { echo "NOT READY: $*"; exit 1; }
[ $# -ge 1 ] || no "say what is new, in one to three lines"
[ -z "$(git status --porcelain)" ] || no "there are changes that aren't committed"
C=$(git rev-parse --short HEAD)
mkdir -p "$PHONE/saves"; T=$(mktemp -d "$PHONE/.new-XXXX"); trap '/bin/rm -rf "$T"' EXIT
if [ -n "${BAKE:-}" ]; then "$S/heavy.sh" timeout 280 node tools/stream-bake.js > "$PHONE/saves/bake.log" 2>&1 || no "the bake failed: $PHONE/saves/bake.log"; fi
NEWS=$(printf '%s\n' "$@" | head -3) BUILT=$T/name OUT=$T/f node build-test.js > "$T/log" 2>&1 || no "the build failed: $(grep -m1 Error "$T/log")"
B=$(cat "$T/name"); F=$PHONE/$B
[ -s "$T/f/index.html" ] && [ -d "$T/f/b/$B" ] || no "the folder isn't whole"
odd=$(cd "$T/f" && find . -type f ! -name '*.html' ! -name '*.js' ! -name '*.css' ! -name '*.json' ! -name '*.bin' ! -name '*.png' ! -name '*.jpg' ! -name '*.webp' ! -name '*.svg' ! -name '*.woff2' ! -name '*.mp3' ! -name '*.txt' ! -name '*.webmanifest' | head -1)
[ -z "$odd" ] || no "a kind of file the server doesn't take: $odd"
bad=$(grep -rlE '/Users/|BEGIN [A-Z ]*PRIVATE KEY' "$T/f" | head -1); [ -z "$bad" ] || no "a home folder's path or a key in ${bad#$T/f/}"
[ -e "$F" ] || mv "$T/f" "$F"
# The save made by the build he has now (the publishing job notes which), or by the last one that was ready.
WAS=$(basename "$(cat "$HOME/tiro/logs/rome-trial/last" 2>/dev/null)"); [ -s "$PHONE/saves/$WAS.json" ] || WAS=$(cat "$PHONE/saves/last" 2>/dev/null)
OLD=$PHONE/saves/$WAS.json; FIRST=$PHONE/saves/t716a2610f1d.json # the first he had, in case he hasn't opened it since
[ "$OLD" = "$FIRST" ] || OLD=$OLD,$FIRST
DIR=$F OLD=$OLD KEEP=$PHONE/saves/$B.json SHOT=$PHONE/saves/$B.jpg "$S/heavy.sh" timeout 295 node tests/stream/gate.js > "$PHONE/saves/$B.log" 2>&1; r=$?
grep -E '^(ok|FAIL|GATE)|Error' "$PHONE/saves/$B.log" | cut -c1-200
[ $r = 0 ] && grep -q '^GATE PASSED' "$PHONE/saves/$B.log" || no "$F failed the gate: $PHONE/saves/$B.log"
# Every unit test; one failure is enough. Without ROME_MAP: the suite is written for today's map, and the tests of the bigger
# one ask for it themselves (with it set for all, 78 fail on places that are today's).
env -u ROME_MAP "$S/heavy.sh" timeout 1500 npm test > "$PHONE/saves/$B.units" 2>&1; r=$?
grep -E '^ℹ (tests|pass|fail) ' "$PHONE/saves/$B.units" | tr '\n' ' '; echo
[ $r = 0 ] || { grep '^✖' "$PHONE/saves/$B.units" | sort -u | grep -v 'failing tests' | cut -c1-160 | head -8; no "the units failed: $PHONE/saves/$B.units"; }
{ echo "$F"; echo "$C"; printf '%s\n' "$@" | head -3; } > "$PHONE/saves/$B.ready"
[ -n "${DRY:-}" ] && { echo "PASSED, but LATEST is left alone. To hand it over: tools/trial-go.sh $B"; exit 0; }
PHONE=$PHONE tools/trial-go.sh "$B"
