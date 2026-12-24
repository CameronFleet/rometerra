#!/bin/zsh
# ./run.sh <batch> piece piece ... : three at a time, politely
cd ~/rome-music; b=$1; shift; printf '%s\n' "$@" | xargs -P 4 -I{} nice .venv/bin/python batch.py $b {} 
