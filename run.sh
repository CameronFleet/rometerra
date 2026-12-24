#!/bin/zsh
# ./run.sh <batch> piece ... : strictly one at a time, lowest priority; waits above load 12, stops when memory or disk runs low
cd /Users/cameronfleet/rome-music; b=$1; shift; export VECLIB_MAXIMUM_THREADS=1 OMP_NUM_THREADS=1
echo "run.sh pid $$"
for p in "$@"; do
  while :; do l=$(sysctl -n vm.loadavg | awk '{print int($2+0.999)}'); [ $l -le 12 ] && break; echo "load $l, waiting"; sleep 20; done
  m=$(memory_pressure -Q | awk '/free percentage/{print int($NF)}'); d=$(df -g / | awk 'NR==2{print $4}')
  if [ ${m:-0} -lt 15 ] || [ $d -lt 9 ]; then echo "STOPPED before $p: memory free $m%, disk $d GB"; exit 3; fi
  echo "$(date +%T) $p (load $l, memory free $m%, disk $d GB)"
  nice -n 19 .venv/bin/python3 batch.py $b $p || echo "FAILED $p"
done; echo "$(date +%T) done"
