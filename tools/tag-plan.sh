#!/bin/bash
# The only way to tag a plan version: tools/tag-plan.sh v3.4   (or v3.4-forum for the folder plan/v3.4: tools/tag-plan.sh v3.4-forum plan/v3.4)
# Runs the landing check first and refuses to tag while something new is wrong. Accept a known exception in tools/landing-accepted.json, with its reason.
set -u; cd "$(dirname "$0")/.." || exit 2
v=${1:?which version, for example v3.4}; dir=${2:-plan/$v}
[ -d "$dir" ] || { echo "no folder $dir"; exit 2; }
[ -z "$(git status --porcelain -- "$dir")" ] || { echo "$dir has uncommitted changes: commit them first"; exit 2; }
if git rev-parse -q --verify "refs/tags/plan-$v" >/dev/null; then echo "plan-$v exists already"; exit 2; fi
node tools/check-landing.mjs "$dir"; r=$?
[ $r -eq 0 ] || { echo "not tagged: the landing check gave $r"; exit $r; }
git tag -a "plan-$v" -m "Plan $v, landing check clean" && echo "tagged plan-$v"
