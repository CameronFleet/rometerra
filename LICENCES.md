# What the music is made of

- **Notes, arrangement, code, plucked-string, breath and room models:** written for Rometerra on 24 Dec 2026. No AI music model, no borrowed tune.
- **VSCO 2 Community Edition**, Versilian Studios, https://github.com/sgossner/VSCO-2-CE : CC0 1.0 (LICENSE in the repo, read 24 Dec 2026). Oboe, clarinet, bassoon, horn, trombone, cellos, violas, double bass.
- **Versilian Community Sample Library (VCSL)**, https://github.com/sgossner/VCSL : CC0 1.0 (LICENSE in the repo, read 24 Dec 2026). Folk harp, ocarina, Renaissance organ, frame drums, bass drum, tom, claps, cymbals, wood block, sleigh bells.

CC0 allows commercial use and asks for no credit. `fetch.py` downloads exactly the 918 files used or considered (888 MB, into `samples/`, not in git).
Tools (not shipped): Python, NumPy, SciPy, SoundFile, Mido, Matplotlib, ffmpeg.

Rebuild: `python fetch.py`, then `./deliver.sh`.
