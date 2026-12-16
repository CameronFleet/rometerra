# Via Sacra • 16 December 2026

## Local release

- Built four connected districts, six named Romans, a seven-step grain investigation with two endings, two side errands, public contracts and a trading economy.
- Added a movable 3D camera, animated characters and water, illustrated controls, a live map, journal routing, sound cues and browser autosaves.
- Refined sight lines around stalls, trees and roofs after screenshot review. Adjusted conversation spacing and camera-dependent paths. Finished the Tiber embankment and added returning barges and dialogue after the final decision.
- Added repeat work, phone map shortcuts, bounds checks and save recovery. Fixed a first-frame issue that could miss a pointer event.

## Verification

- **Node 26.15.0** ran eight tests. They cover routes between all stations, corner blocking, speaker access at 72 camera angles, both endings, all recipes, both errands, five contracts, trading, upgrades, failed purchases and invalid saves.
- **Playwright with local Chrome** clicked the terrain and fountain, checked hover feedback, rotated and reset the camera, opened Skills and used touch input at 390 × 844 to talk, navigate and gather.
- **Browser playthrough** followed the public ending from a clean profile at 1280 × 800. It used the map, NPC markers, journal, gathering and repeat actions, oven, kiln and market. It checked a reload mid-story, post-story ferry dialogue and a fresh start at phone width. Ten captures are in [screenshots](screenshots/).
- **Limits** include a single local save, occasional scenery cutaways or overlapping pedestrians, and a finite story. The alternate ending was exercised in the rules tests. Physical mobile devices, Safari and Firefox were not tested.

A separate clean Git export passed an offline npm install from the local cache and all eight Node tests. The server returned the entry page, game script, Three.js modules and both fonts.
