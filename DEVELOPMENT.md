# Development notes

These additional checks document specific releases. Some rely on external services or local capture tools. For a clean checkout, start with the [README](README.md).

## Verification commands

Run `npm run webkit` once after a clean install to download Playwright WebKit inside the project. Chromium checks use installed Google Chrome. Browser tests use isolated profiles and temporary local ports.

| Command | Checks |
| --- | --- |
| `npm test` | Rules, reachability, migration, battle and puzzle outcomes |
| `npm run round13move` | Chrome 1440 × 900 and WebKit iPhone 15 / iPhone 13 sizes: diagonal keys, tap-to-walk across a plaza (few turns), the joystick (walk, run, HUD clearance, Settings toggle saved across reload), drag-to-orbit and tap-to-walk beside it, and orbiting next to shop, insula and temple walls with the camera eye never inside a building. Old fixture saves load. Screenshots to `OUT` (default `screenshots/round13-move`) |
| `npm run round10` | WebKit iPhone 13 at 390 × 844 and 2× scale. Saves 23 [phone captures](screenshots/round10/) or writes to `OUT`. Exercises the opening, Skills, equipment rotation, a weapon swap, drop and recovery, paid work and street combat. Checks the models of all droppable items. Test-only random draws force a miss, a critical hit, a maximum roll and simultaneous incoming and outgoing hits with a block. |
| `npm run round13legion` | The Muster Line: Journal → Walk there → Decimus, all six orders in WebKit at 390 × 844 (touch) and Chrome at 1440 × 900 (keyboard), an early step and a chase that break ranks, leave and resume after a reload, rewards, frame timings. Screenshots and `report.json` in [screenshots/round13/legion](screenshots/round13/legion/) or `OUT` |
| `npm run round9` | WebKit iPhone 13 at 390 × 844 and 2× scale. Saves to [screenshots/round9](screenshots/round9/) or `OUT`. Replays the 260 px upward drag and return at seven landmarks. Checks the arena image, every interior camera, the equipped save from `ceac67b`, gear clearance, attacks, projectile flight and recovery |
| `npm run armoury` | WebKit Ludus reward, merchant stock, healing and ranged kit |
| `npm run atlas` | WebKit map pin, grid, examination, drop and undo, equipment, deposits of kit and goods, reload, 25 locations and three index layers |
| `npm run rivals` | WebKit high-level fighter against the stronger rival in all twelve zones with accelerated ticks |
| `npm run fidelity` | Recalculate the registration checklist |
| `CAPTURE=1 node tests/compare.js` | Render the game map beside the coloured ROMA plan |
| `npm run opening` | WebKit first visit, bread guidance, handover and Continue at 393 × 659 |
| `npm run wards` | WebKit audio signal and mute, settings, courier post, ride, random interaction and reload |
| `npm run mobile` | Normal-speed WebKit and Chromium portrait touch journeys |
| `npm run long` | Four full rules simulations across both combat styles and a full accelerated WebKit board journey |
| `npm run record` | Build, serve dist on loopback HTTPS with a temporary OpenSSL certificate, record four WebKit videos and measure frame intervals |
| `npm run backup` | WebKit save download, restart, import, street withdrawal and second bath ending |
| `npm run walk` | WebKit shop, bath entry, shortcut, gestures and rival districts |
| `npm run city` | WebKit pin and reload, meals, kit, pace, touch sizes, rooftop targeting and four interior exchanges |
| `npm run vaults` | Eight WebKit views of the bath rooms, including checks for blocked light and Lucius’s teal clothing |
| `npm run tour` | WebKit landmark views from prepared approach positions |
| `npm run controls` | Chrome world picking, camera and touch controls |
| `npm run playtest` | Chrome grain story, equipment, reload and restart |
| `node tests/launch.js` | Phone launcher and QR with a simulated private address, bound only to loopback |

Prefix the atlas, vaults, opening, wards, mobile, city, tour, walk, long, record or playtest command with `CAPTURE=1` to refresh its screenshots. The record command also refreshes the WebM files and timing data in [recordings](recordings/). Those commands normally write to the ignored `.playtest` folder. Use `AUDIT=1 npm run round9` to run the geometry and rig checks without refreshing screenshots.

### Round 11 checks

**Settings → Testing** can grant items or set a skill to the start of levels 1–99. This changes your active save. Back up first. A successful change records its first use and marks the journey **TEST SAVE**, including in exported backups. Restore a clean backup to return to an unmarked journey.

Run `npm run round11-before` with commit 1af1a41 available locally to reproduce the baseline. Run `npm run round11` for the current iPhone 13 WebKit checks. Both accept an OUT directory. See [the historical notes](FACTS.md) for dialogue sources.

### First Day in Rome

Begin starts the optional tutorial. Tap Skip, hold anywhere or press Escape to leave a camera pass. Quests offers the tutorial and individual flyovers on existing journeys. Settings → Restart / New game offers a backup before erasing the local journey. See the [recording script and filenames](assets/narration/README.md) before adding narration.

