Rometerra's score. `python fetch.py`, then `python batch1.py street|bout|night` and `python batch2.py race|alley|shorts`, then `python manifest.py 1` -> `out/batch-1/` (files + music.json).
`kit.py` sections, loops, songs; `players.py` instruments; `engine.py` sampler and rooms; `theme.py` the tune. Licences: LICENCES.md.

## Later batches
`pieces4.py` to `pieces8.py` hold batches 4 to 8, in the small language of `band.py`. `DRY=1 .venv/bin/python dry.py <batch>` writes the notes (MIDI) without sound. `./run.sh <batch> <piece> ...` renders one at a time and waits when the machine is busy. Then `manifest.py <batch>`, then `verify.py` (every file the list names must exist). A published file that changes gets a new name: option `v` in PIECES, and the same name in `pieces.json`.
