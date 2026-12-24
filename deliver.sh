#!/bin/zsh
# Render, encode, and write the two bout layers as separate loops
cd ~/rome-music; O=~/tiro/assets/rome-game/music; mkdir -p $O stems
for n in street bout night; do .venv/bin/python render.py $n & done; wait
enc(){ ffmpeg -y -loglevel error -i out/$1.wav -map_metadata -1 -codec:a libmp3lame -b:a 192k -ar 44100 -ac 2 -id3v2_version 3 -metadata title="$3" -metadata artist="Tiro" -metadata album="Rometerra" -metadata copyright="Own composition; CC0 samples" $O/$2.mp3; }
enc street 1-street "Rometerra: The Street"; enc bout 2-bout "Rometerra: The Bout"; enc night 3-night "Rometerra: The Harbour at Dusk"
.venv/bin/python - <<'P'
import numpy as np,soundfile as sf
a,b=np.load('out/bout_layers.npy');g=.89/np.abs(a+b).max()
sf.write('stems/bout-base.wav',a*g,44100,'PCM_24');sf.write('stems/bout-full.wav',b*g,44100,'PCM_24');sf.write('stems/bout-roll.wav',np.load('out/bout_roll.npy')*g,44100,'PCM_24')
P
cp out/street.mid out/bout.mid out/night.mid stems/
for f in 1-street 2-bout 3-night; do ffmpeg -y -loglevel error -i $O/$f.mp3 out/$f-dec.wav; done
.venv/bin/python check.py out/1-street-dec.wav out/2-bout-dec.wav out/3-night-dec.wav
ls -l $O; for f in $O/*.mp3; do ffprobe -v error -show_entries format=duration,bit_rate:format_tags=title:stream=channels,sample_rate -of csv $f; done
