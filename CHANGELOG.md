# Via Sacra · 16 December 2026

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
