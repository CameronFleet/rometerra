#!/bin/bash
# Joins screenshots into one sheet to look at.  tools/sheet.sh out.jpg a.png b.png ...   (4 across, 393 px each)
out=$1; shift; n=$#; cols=$(( n<4 ? n : 4 )); in=(); f=""; i=0
for p in "$@"; do in+=(-i "$p"); f+="[$i:v]scale=393:660:force_original_aspect_ratio=decrease,pad=393:660[s$i];"; i=$((i+1)); done
lay=""; for ((k=0;k<n;k++)); do lay+="$(( (k%cols)*393 ))_$(( (k/cols)*660 ))|"; done
s=""; for ((k=0;k<n;k++)); do s+="[s$k]"; done
if [ $n -eq 1 ]; then ffmpeg -v error -y "${in[@]}" -vf scale=393:-1 "$out"; else ffmpeg -v error -y "${in[@]}" -filter_complex "$f${s}xstack=inputs=$n:layout=${lay%|}:fill=black" -frames:v 1 -update 1 -q:v 3 "$out"; fi
