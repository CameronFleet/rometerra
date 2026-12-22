#!/bin/bash
# tools/trial-go.sh <build>: names a build that passed (tools/trial.sh) in LATEST, in one step.
PHONE=${PHONE:-/private/tmp/claude-502/s/747421856495/scratchpad/stream/phone}
R=$PHONE/saves/$1.ready; [ -s "$R" ] || { echo "$1 has not passed"; exit 1; }
cp "$R" "$PHONE/.LATEST" && mv "$PHONE/.LATEST" "$PHONE/LATEST" && echo "$1" > "$PHONE/saves/last"
echo "READY: $(head -2 "$PHONE/LATEST" | tr '\n' ' ')"
