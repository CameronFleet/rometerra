#!/bin/zsh
# ./run.sh <batch> piece piece ... : one at a time, through the shared queue for heavy jobs
cd /Users/cameronfleet/rome-music; b=$1; shift
for p in "$@"; do /private/tmp/claude-502/s/747421856495/scratchpad/heavy.sh /Users/cameronfleet/rome-music/.venv/bin/python3 batch.py $b $p || echo "FAILED $p"; done
