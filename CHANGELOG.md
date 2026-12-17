# Via Sacra · 17 December 2026

## Round 6 · A courier’s first hour

### Play-test follow-up

| Report | Result |
| --- | --- |
| 1 · Go | The quest strip tracks the first missing supply through wheat, water, baking and handover. Gaius asks for his own loaf before the tablet. |
| 2 · Opening | Begin in the Forum with one goal. Flavia shows a single thread, the action stays within reach and brief prompts teach walking, talking and examining. Dispatches are in the Journal. |
| 3 · Sound | Original Web Audio strings, footsteps, five ambient soundscapes, taps, blows, misses, coins and level-ups start on a gesture. Volume and mute persist. |
| 4 · Rewards | Skill stamps announce levels and recipes, the balance counts up and purses identify gear. The bath decision reveals its reward afterwards. Warning families leaves chalk marks. |
| 5 · Combat | Persistent HP, explicit rival levels, victim-relative damage numbers and falling opponents. Rivals above Lucius’s training are tougher. The first two street purses include food. |
| 6 · Picking | Offset overlapping labels, prioritise rival taps and offer a choice for closely grouped rival bodies. |
| 7 · Camera | Kept Round 5’s obstruction cutaways. Checked a full Horti orbit at 24 angles in WebKit. Added one-handed zoom. Adjusted indoor pitch, framing and floor picking after testing the bath entrance. |
| 8 · Touch | Stronger copper ripple, pressed buttons and audible taps work independently of vibration. |
| 9 · Saves | Continue shows the objective, level and play time. Added a backup shortcut, Home Screen hint, icon, standalone manifest and storage persistence request. |
| 10 · Districts | Extended Round 5’s boats and street detail with quayside cargo, denser housing, gardens, longer views and four furnished bath chambers. |
| 11 · Setting | Wreath standards, simple water basin, courier’s satchel and kit-dependent clothing. Small trades use asses at sixteen to a denarius. Prices are illustrative. |
| 12 · Accessibility | Self-hosted Cinzel headings, adjustable text, reduced motion including travel and camera changes, torch and shield gang symbols. |

### City and progression

- Pedestrians, dogs and carts choose new walkable stretches, pause and favour routes near home. Animated workers and customers accompany neighbourhood exchanges. The enlarged fictional Republican bath has painted barrel vaults, shafts of light, bathers and hot-room steam.
- Six chance encounters offer a short sequence task and a choice. Every third completion pays an extra 15 denarii. Each campaign chapter earns access to another courier post. Funding it requires money and skill, grants supplies or gear and unlocks express travel. Walking remains unrestricted.

### Verification

- 26 rules tests passed. All four 96-stop simulations finished. The accelerated WebKit run completed 3,735 moves with chapter reloads. The two real-time combat models required 2,019–2,169 seconds of combat ticks and 285–299 seconds of work. Adding 1,241 seal turns at an assumed second each gives **59–62 minutes before travel, reading and decisions**. Taking every supply trip on foot adds about 65–67 minutes. Purchases, express travel, hints and play style change the duration.
- WebKit at 393 × 659 followed the grain story from Begin through the first loaf and Continue. A separate test measured nonzero Web Audio output and silence at zero volume, changed text and motion, opened a courier post, rode to it, joined a random event and reloaded. WebKit and Chrome exercised portrait play at 390 × 844 and 375 × 667. Other checks covered walk-in transactions, equipment, rooftop targeting, both bath endings, save export and restore and the QR launcher.
- The static HTTPS recordings cover the [Forum](recordings/forum.webm), [baths and island](recordings/subura.webm) and [quay](recordings/quay.webm). Across [5,534 intervals](recordings/timing.json) between active draws, median frame time was 17 ms in each run. The 95th percentiles were 22, 21 and 21 ms. Four intervals exceeded 50 ms, reaching 73 ms. Measurements exclude open sheets and initial warm-up. A concurrent browser run previously reached 436 ms. Final recordings ran separately.
- Limits include occasional crowd overlap, recurring event types and twelve closed neighbourhood lots. Timing and audio checks used Mac WebKit. Physical iPhone behaviour and uninterrupted human play duration are unverified.

## Round 5 · Neighbourhood life

- Added 586 pedestrian routes, vendors with text calls, carts, dogs, birds, laundry and hearth smoke. There are 65 open neighbourhood buildings out of 77 lots. The 37 new interiors offer stew, linen donations, vase deliveries and a temple offering. The larger public buildings and earlier stories remain.
- Drew Roman SVG controls and item icons in burnt orange and gold. Added a seven-button bar with an item pin, a larger rectangular minimap with faded edges, saved pace, equipment selection, meal preparation, a laurel harvest bonus and a sales premium for the mantle.
- Widened the overhead view after the first pinch test showed mostly paving. Replaced large rival labels at that height with tappable level markers. Checked the gardens at 24 camera angles. After reviewing the Forum recording, adjusted approaches and gave crowds and quest givers room to stand back.
- **23 rules tests passed** including doorways, goods, exchange limits, save migration and combat approaches at five angles. All four campaign simulations completed. The accelerated WebKit run completed all 96 stops in 3,735 moves with chapter reloads. Chrome completed the grain story, trade, ferry and reset.
- **Portrait testing** covered WebKit and Chrome at 390 × 844 and 375 × 667. WebKit also checked both bath endings, travel, backup and restore, all four interior exchanges, quick controls, pin persistence and choosing the intended rival from overhead. Pinch used two synthetic pointers. The Wi-Fi launcher passed its loopback check.
- **Recordings** from the static HTTPS build on loopback cover the [Forum](recordings/forum.webm), [baths and island](recordings/subura.webm) and [quay](recordings/quay.webm). The [5,089 active WebGL frame intervals](recordings/timing.json) exclude open sheets and initial warm-up. Each median was 17 ms. The 95th percentiles were 21, 22 and 21 ms respectively. Two reload intervals exceeded 50 ms, with a maximum of 73 ms.
- **Limits** include repeating street routines, occasional character overlap and twelve closed neighbourhood lots. Timings are from Mac WebKit. Physical iPhone performance, haptics and uninterrupted human play duration remain unverified.

## Round 4 · Streets and doorways

- Expanded the city grid fivefold in each direction. Rebuilt the Forum precinct, theatre tiers, public interiors and approaches. The baths, Curia, Basilica Aemilia, theatre and 28 shops share the street scene. Doors, trading, gathering and overheard dialogue work in place. Long journeys offer an optional shortcut that leaves the last 24 steps to walk.
- Replaced the old HUD and map styling, added hold to examine, touch pulses, equipment slots and three rival districts. The map and Inventory both lead to the crews. Wins leave purses on the ground. Saves migrate coordinates and retain picked and unpicked loot.
- **19 rules tests passed.** Coverage includes every destination pair, the shop thresholds, public entrances, six opponent locations, drops, equipment effects, migrations and save validation. Four 96-stop simulations completed. The accelerated WebKit run made 3,735 moves and reloaded at each chapter. In the ally simulation, 2,019 seconds of real-time combat ticks, 285 seconds of gathering and making and 1,241 seal turns at an assumed second apiece mean about 59 minutes before travel, reading and decisions. Walking every supply run adds roughly 65 minutes. Actual time varies with shortcuts, choices and purchases.
- **Touch and controls.** Exercised 390 × 844 and 375 × 667 layouts in WebKit and Chrome. WebKit checked the striped shop entrance, purchasing, shortcut, bath doorway, both bath endings, all three rival districts, drag, long press, retreat, save export and restore. The pinch check uses two synthetic pointers. Chrome completed the grain investigation, market and ferry checks. The Wi-Fi launcher check used loopback.
- **Recording review.** Fixed rapid taps landing on Close while the map moved into place. Changed approaches so Lucius leaves a rival visible. Reused the street material for loot after measuring a 148 ms frame at the first drop. Adjusted landmark framing after seeing staircases fill the screen. The [Forum](recordings/forum.webm), [baths and island](recordings/subura.webm) and [quay](recordings/quay.webm) runs use real-time WebKit on local HTTPS. [Frame intervals](recordings/timing.json) count active WebGL draws, excluding open sheets. Across 5,309 intervals the median in each run was 17 ms. The 95th percentiles were 21, 22 and 23 ms respectively. The longest frames were 56, 46 and 41 ms. One interval exceeded 50 ms.
- **Limits.** These are browser profiles on a Mac. Physical iPhone performance, vibration and a human hour-long session remain unverified. The city is a compressed interpretation. Private homes and several monuments have exterior scenery only. Foreground structures fade and characters can overlap at some camera angles. Free-roam bouts reset on disengagement, while campaign encounters support mid-fight saves.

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
