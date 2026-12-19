#!/bin/sh
# M1 sweep (W7): every test, one after the other (the machine is shared), each logged to
# .playtest/sweep/<name>.log, with a pass/fail line and the seconds taken in
# .playtest/sweep/summary.txt. NAMES="a b" runs only those. Exit code: number of failures.
cd "$(dirname "$0")/.." || exit 1
mkdir -p .playtest/sweep
names=${NAMES:-"test opening playtest controls mobile boss-solo round14-map round13map round13events round13legion round13move round12 round14-roads round14-card round14-shimmer shared mp m1-games m1-core m1-ink m1-hearth m1-opening m1-mood-mp lemures-solo m1-existing m1-slice m1-oldsave"}
summary=.playtest/sweep/summary.txt
echo "M1 sweep $(date '+%Y-%m-%d %H:%M') on $(git rev-parse --short HEAD) ($(git branch --show-current))" > $summary
fails=0
for n in $names; do
  start=$(date +%s)
  # Generous: the slice runs both sizes; the rest have their own timeouts inside.
  timeout 5400 npm run -s "$n" > ".playtest/sweep/$n.log" 2>&1
  code=$?
  secs=$(( $(date +%s) - start ))
  if [ $code -eq 0 ]; then r=PASS; else r="FAIL($code)"; fails=$((fails + 1)); fi
  printf '%-16s %-9s %5ss\n' "$n" "$r" "$secs" | tee -a $summary
done
echo "failures: $fails" | tee -a $summary
# Screenshot churn from the older tests (screenshots/) is not part of the M1 commit.
git checkout -- screenshots 2>/dev/null
exit $fails
