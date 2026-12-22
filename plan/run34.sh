#!/bin/sh
# run34.sh <scratch folder>: writes v3.4 again from v3.3.3 and draws the check map
cd /Users/cameronfleet/rome-models/plan
rm -rf v3.4; cp -R v3.3.3 v3.4; python3 -I forum34.py v3.4 || exit 1
python3 -I spots34.py v3.4 || exit 1
[ "$2" = forum ] || python3 -I rest34.py v3.4 || exit 1
python3 -I forummap.py v3.4 $1/fm.svg one; cd $1; qlmanage -t -s 1400 -o . fm.svg >/dev/null 2>&1
