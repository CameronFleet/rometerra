# Via Sacra · 16 December 2026

## Round 3 · Street fights and the balneum

- Added tap-to-attack brawls with veterans of Clodius’s and Milo’s gangs to all 72 combat stops. The tactical route is still playable. Revised the interface, softened foreground cutaways and camera turns, adjusted walking paths, and separated overlapping map labels, overhead hits and the player’s name.
- Added eleven neighbours with individual stories and dress, four walkable bath rooms and a choice about a collector’s list. Earlier saves migrate. The build produces a self-contained `dist/` folder.
- **16 rules tests passed.** These include opposed rolls, maximum hits, timing, healing, knockouts, migration, bath progress, every destination pair and both opponents at all combat stops from five approach angles.
- **Campaign checks** covered four 96-stop simulations. Both political choices finished with each combat system. The live-combat income route lost two fights and recovered. The ally route logged 1,392 seconds of travel, 285 of work and 2,019 of combat ticks. Including 1,241 seal turns at one second each gives about 82 minutes, excluding reading, menus and optional errands. This is a simulation estimate. The accelerated WebKit board playthrough also completed all 96 stops in 3,735 moves.
- **Portrait and desktop checks** passed in WebKit and Chrome at 390 × 844 and 375 × 667. WebKit exercised save export, restart, import, resume, withdrawal and both bath endings. A final check caught a first tap using the outdoor camera before the bath rendered. The indoor camera and walk controls now update immediately and the regression check passed. Chrome completed the grain story, a ferry errand, trading, camera, picking and restart. The QR check used a simulated LAN interface on loopback.
- **Recorded HTTPS checks** ran the static build with a temporary certificate on loopback, including a body tap, attack by name, mid-fight reload, both crews, a bath reload, all four clues, neighbours and the island. [Forum recording](recordings/forum.webm) and [Subura recording](recordings/subura.webm) show normal-speed play. [Timings](recordings/timing.json) measure intervals between WebGL draws while the world is active, excluding open sheets. The saved runs had 17 ms medians, 21 ms at the 95th percentile and 33 / 53 ms maxima respectively. One earlier SE pass had an isolated 177 ms interval. It did not recur in the saved run. WebM playback cadence is separate from rendering cadence.
- **Limits** include no physical iPhone or human hour-long playthrough. Crowded figures can still overlap at some angles. The crews, bystanders, witnesses’ words and bath are fictional. Historical leaders appear through testimony. City geography and costume are simplified.

## Round 2 · The Feud

- Reworked portrait play around a thumb-level quest strip, touch-sized sheets and three map layers. Added the private Wi-Fi launcher, QR, v1 migration, automatic mid-turn saves and backup files.
- Added a 12-chapter campaign, rivalry combat, wax puzzles, five new skills, six new recipes and equipment. The first mission covers the news from Ariminum and the evacuation of Rome. The historical note distinguishes the events of 52 BC from the fictional crews of 49 BC.
- Extended the 3D city to the Campus Martius, the island and the southern hills. Fixed hill picking, an obstructed theatre arrival, a gathering loop at a campaign stop and a test that expected purchased gear to remain on sale.

### Verification

- **11 Node tests passed**, including routing between the 30 destinations, both grain endings, battle loss and retry, puzzles, corrupted saves and migration.
- **WebKit and Chromium touch tests** ran at 390 × 844 and 375 × 667. At normal speed each engine completed 134 moves across four stops on the larger viewport and 30 moves on the smaller one. Tested boards fit without scrolling, with 60 and 53 CSS pixel cells respectively. WebKit also restored a downloaded save after reset and resumed the fight. Six landmark views were captured in WebKit.
- **Long WebKit run** completed all 96 stops with alternating choices. It used the browser UI, fast-forwarded movement and work in the test harness, dispatched most moves as DOM clicks and reloaded between chapters. Two further rules simulations took opposite choices throughout, checking 192 save round trips each.
- **Pacing estimate** for the ally route is about 90 minutes at one second per board move. The pilot made 2,494 combat moves and 1,241 rotations. Its routes and 266 gathering or crafting actions account for another 27.8 minutes at game speeds. This excludes reading, menu use and optional quests. The pilot knows the seal solutions. Human playtime varies.
- **Chrome** completed the original grain story, trading, a reload, post-story dialogue and restart. Camera, picking and touch controls passed separately. The QR launcher was exercised with a simulated private interface on loopback.
- **Limits** include no physical iPhone, live Wi-Fi pairing or hour-long human timing test. The hills, landmarks and dates are compressed for play. Streets and seals reuse mechanics across different layouts. Pedestrians can overlap and scenery can cut away.

## Round 1

Built the initial Forum, gardens, Subura and riverfront, six named Romans, the grain investigation, side errands, contracts, trading, four skills and local saves. The first release passed eight Node tests and a Chrome playthrough.
