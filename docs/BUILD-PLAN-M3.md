# Build plan · Milestone M3 (Ostia, and Bread and Water 4.1–4.4)

Spec: `~/tiro/research/rometerra-design-v1.md` §4.3–4.4 (Ostia, the barge), §6.7 (4.1–4.4), §7–8, §13.4–13.6, §14 row M3.
Approved by Cameron 21 Dec 2026, 21:35 ("Lets go do M3"), widened at 21:36 to M3, then M4, plus the blind-test fixes.
Built on `main` f629f9c (live 2961531). Work happens on branch `m3` (`~/rome-game-m3`). Same process as M2: the PM
plans and merges, builders own files on their own branches (at most three at a time), Astra makes models and checks
history, the maker never reviews their own work, old saves keep working.

**The question M3 answers (spec §14):** what do memory and load time do when switching city ↔ region on an iPhone?

## Scope

**In**
- **Ostia**, the first region outside the walls: its own scene contents, loaded on the first trip, disposed on leaving.
- **The barge**: from the Salt quay (Rome) to Ostia's river quay and back. First ride is a short film, later rides a card.
- *Bread and Water* **4.1 The Long Queue, 4.2 Down to Ostia, 4.3 Ships That Never Sailed, 4.4 When the Tiber Rises**
  (the offline quest version of the flood only), with fights, cutscenes, rewards and the Ostia bill of lading.
- In Ostia: a bank, a market with imported metal (existing `IMPORTS`), a few residents, one hostile stretch.
- **City memory diet** (found while measuring; see Architecture).
- **The city look** (Cameron, 21 Dec 21:44: "should be part of the M3 pass anyway"): the W13 brief in `BUILD-PLAN-M2.md`, for Rome
  and, with the same kit, for Ostia.
- **Blind-test fixes** as their own early package, which can ship before Ostia.

**Out:** 4.5–4.7, raids, the shared Flood event, parties and co-op bosses (M4, `docs/BUILD-PLAN-M4.md`), tier 4 gear and Noric
steel, Fasti, tabellae, commissions, saltpans and eels as training (spec bands 25+), everything from M5.

## Story order

| # | Quest | Tier | Story date | Needs (model, `docs/progression/quests.csv`) | Awards |
|---|---|---|---|---|---|
| 4.1 | The Long Queue | Tiro | 25 Jan | The grain story, *Uncle on the Roll* | Scribing 300, Oratory 200 · 20 d |
| 4.2 | Down to Ostia | Miles | 10 Feb | 4.1, Harvest 10 | Harvest 800, Streetwise 600, Athletics 400 · 60 d · barge, Ostia |
| 4.3 | Ships That Never Sailed | Optio | late Mar | 4.2, Streetwise 20, Athletics 15 | Streetwise 2,500, Athletics 1,500, Scribing 1,000, introduction · 150 d · Knot paper |
| 4.4 | When the Tiber Rises | Optio | 15 Apr | 4.3, Harvest 15 | Harvest 2,000, Athletics 1,500, Medicine 1,000 · 150 d |

A save already past a date plays it as a *recollection* (the existing rule): dimmed page, the calendar never goes back.

### What changes from the spec, and why (Cameron's rules of 19–20 Dec)

| Spec | M3 | Why |
|---|---|---|
| 4.1 compares the roll with the funeral register | Kept, as the quest's **one** puzzle, with the guidance layer from its first tap. Then two "dead" men in the queue object: a **street fight** in the open-world combat. Ends on a cutscene ("Three of them came to complain in person") | One puzzle a quest; more combat |
| 4.2 weights puzzle with the modius | **Cut.** Replaced by a **sack carry** from ship to warehouse (Athletics and Harvest) where one short sack is found by picking it up, a **cutscene** at the scales, and a **fight** with the warehouse's hired men | He asked for fewer puzzles and more use of skills |
| 4.2 three-minute barge ride | A film of about 40 s, skippable at any time; later rides a card of a few seconds that hides the load | Three minutes of waiting on a phone is dead time |
| 4.3 stealth-sailing with tides and lantern patrols | **Cut.** A night walk down the beach (`light: 'night'`), lantern men who are **telegraphed foes you may fight or go round** (walk outside the drawn lantern circle; being seen starts the fight, never a fail), then the master of the ship as the quest's main fight, a cutscene of the three ships unloading, and the chest | Stealth with instant failure and timing is the kind of thing he has asked us to remove |
| 4.4 group flood | Offline only: sandbag the Velabrum (Harvest), carry two people out (Athletics), bind a wound (Medicine), a **fight** with looters at the drain's outfall, a cutscene of sacks going *into* the drain | The shared event is M6 |

Nothing is to a beat. Every fight is an `arena.js` fight (tap to attack, rolled blows, telegraphs of at least 1.8 s that you walk
out of; Try again, steadier after two losses, Later). Every quest has a cutscene, a clear next step in the quest log and a pin.

## Scene architecture

Measured first (WebKit, 393×659 @2x, Forum side of the Salt quay, main f629f9c): the city holds **749 MB of vertex arrays in
JavaScript** (218 position, 218 normal, 212 colour, 86 tree crowns), on top of 134 MB uploaded to the GPU at the first spot, which
**only ever grows** as Lucius sees more of the city. The page process sits at 1.2–1.5 GB. A second scene on top of that is
not affordable on a phone, so the order of work is: shrink the city, park it, then add the region.

1. **One renderer, one scene, one root group per world.** `view.js` keeps its camera, sky, Lucius, markers, quest-fight group
   and cutscene camera. Everything that belongs to a place hangs from that place's root group (`rome`, or the region's), and
   the roots are swapped. So quest fights, cutscenes, talk, joystick and camera work in Ostia with no second copy of the code.
   Things that travel are marked (`userData.travels`). **To put something in the world call `view.add(object, { x, z })`**: the
   position decides whose it is; without one it goes to the world he is in. Never `view.scene.add`. Dropped things and quest
   stand-ins follow the same rule. Shadows are drawn once per world with every building in them, not only those near him.
2. **Parking the city.** On leaving, the city's root is detached and every geometry, texture, instance buffer and the shadow map
   is **disposed on the GPU**. The JavaScript arrays stay, so coming back needs no rebuild: three.js uploads again only
   what is in view. Compiled shaders are kept (small, slow to rebuild).
3. **Regions are built on demand and thrown away.** `build()` fills the region's root and returns its contents (contract at the top
   of `ostia-view.js`); leaving frees that whole root, whenever things were added to it, except what the city shares. Nothing of a
   region survives leaving it except its small walk grid. Its code comes with the game (`abroad.js` imports it).
   Its models are one data file, `ostia-town.json`, fetched by `load()` in `ostia-view.js` when he comes near the quay, opens the
   barge card, has a goal in Ostia or has been before (`abroad.js ahead`). The download is stopped when nothing arrives for 10 s, and
   the next try starts afresh. Its version is in its address and in the file, and must match `BAKED` in `ostia-mesh.js` (the bake writes
   both), so two builds never mix. A crossing waits 12 s for it (`artOf`, `regions.js`), then gives up: he stays in, or
   returns to, the city quay with a message, may try again, and a late arrival changes nothing. A new region should do the same:
   code with the game, big data by `fetch`. A module that fails to load can never be asked for again under the same address.
4. **Region coordinates.** A region has its own rectangle outside the city's in the same metres (Ostia: x 2050–2650, z −300–300), so
   `p`, `walkable`, `route`, `nearest`, `elevation` and the fights need no "which world" argument. Everything stays under 3,276 m
   because the server sends positions as int16 tenths of a metre. M4's boss lair uses the same mechanism (x 2800–3100).
5. **Saves.** In a region `s.x, s.z` stay at the city quay he left from, and the optional key `s.abroad = { id, x, z }` says where he
   really is. An older build, or a region that fails to load, opens the save at the quay. The place in the region counts only
   while `x, z` are still exactly that quay, so play done since in an older build is never undone by it. After a failed load
   the key is kept until he walks on. (`s.region` was its name until 22 Dec. 8dad558, which went live with a bare Ostia and no way
   home, reads that one, so it is still read here but never written. `tests/oldbuilds.test.js` takes a save through all three live builds.)
   **An older build can still refuse a save.** f629f9c throws away the whole save for one bag or bank item, piece of kit,
   upgrade, job, ward, voice (`heard`) or street rival it does not know, or a pinned one. So **M3's new ids never go where it
   looks:** `packSave` moves them to one side key, `s.later` (`stow.js`), which an older build carries along unread, and `restore`
   puts them back. `stow.js` holds frozen lists of what f629f9c knows, so a new item needs no work there: add it to its table as
   usual. `tests/stow.test.js` runs the real f629f9c out of git. Limits: while in the older build he does not see those things
   (a new weapon he was wearing is off until he comes back); and a **backup file imported** there, as opposed to a save it
   opens, loses `later` (8dad558 keeps that) and `abroad`, because its import copies only the keys it knows: he is at the quay, and what lay on the ground in Ostia is gone. New quest ids, papers, unlocks and
   flags are safe as they are, but **a new field inside a quest's or a vow's record is not**: f629f9c's cleanV3 deletes that
   quest's progress. Anything new a quest must remember goes in `flags`. 8dad558 is the last build that loses
   `abroad`, and 069587c the last that loses `later`. A new *skill*, a new value for `track` or a bigger story table would still be refused: M3 adds none.
6. **Multiplayer.** In a region the link stays up but no position is sent (as in the drill), because the live server clamps
   positions to the city. Shared presence outside the walls comes with M4's server.
7. **Vertex diet** (`pack.js`): normals and colours of static meshes go from 12 bytes to 4 each, tree crowns from 16 to 8. No visible
   change is allowed (screenshot comparison).

### Budgets (tested by `npm run m3-switch`)

| | Budget |
|---|---|
| City vertex arrays | ≤ 450 MB (was 749) |
| GPU while in Ostia | ≤ 60 MB of buffers, city buffers 0 |
| Ostia | < 150k triangles, < 120 draw calls (spec §13.4) |
| 36 round trips | live GL buffers, textures, programs and three.js geometries level from the 2nd trip to the last; page memory level once settled |
| Switch time (Mac WebKit) | ≤ 1 s each way after the first trip; a card covers it |
| Real iPhone | Cameron's check: ten trips with no reload |

### Measured (W0, 21 Dec, `npm run m3-switch`)

Headless WebKit on the Mac mini at 393×659 @2x. **Not a real iPhone**: good for leaks and relative size only.

| | Live build | `m3` |
|---|---|---|
| City vertex arrays | 749 MB | 449 MB |
| Page process, settled after GC | 1,175–1,221 MB | 878–902 MB |
| GPU buffers after a 12-stop tour of Rome | 368 MB | 221 MB |
| Page + GPU process after the tour | 1,900 MB | 1,467 MB |
| GPU buffers while in the bare Ostia | — | 2–2.5 MB (Rome's all freed) |
| Bare Ostia | — | 27 draw calls, 5.6k triangles, 3 MB of arrays |
| Rome → Ostia, to the first frame drawn | — | 51–74 ms |
| Ostia → Rome, to the first frame drawn | — | 105–231 ms |

Over 24 round trips textures (9 / 20), programs (21) and scene objects did not change and page memory stayed level (882–897 MB in
Ostia). GPU buffers rose 0.5 MB in steps and stopped: Otto's fixed set of poses. Chromium's exact JS heap rose about 0.1 MB a
trip over 12 trips (611.6 → 612.8 MB): small, unexplained, watch it in W8.
Because Ostia is still almost empty, its load time and size must be measured again with W2's art.

**After the graphics merge (22 Dec, `m3-graphics` 2423d53): the city is over budget.** The merged city held **653 MB** of arrays.
Of that, 180 MB came with the last graphics commit: `yards.js` puts 10,850 sheds, stalls, gardens and jars, about 6.9 million
vertices, into the ground tiles. Two savings that cannot be seen brought it to **540 MB**: a vertex names its tree in two spare bytes
instead of carrying the crown's centre and size (100 MB), and boxes standing on the open ground have no underside (13 MB). The budget
stayed at 450, and `npm run m3-switch` failed on it until the trim below.

**The trim (22 Dec, `m3-trim`): 274.3 MB, and nothing drawn has changed.** `dense.js` builds the city with shared corners and an
index: a box keeps 24 corners instead of 36, a stone 60 instead of 108. Where the sun's shadow box never reaches, the faces share
corners too (8 and 20), because only the shadows read a corner's normal. The yards keep every piece, shape and place. The arrays grow
as typed arrays, not number lists, so the page's peak while loading fell from about 2,190 to 1,230 MB (Mac, WebKit; f629f9c: 1,990), and
a playable city takes about as long as f629f9c or a little less. **Code that reads a city mesh must go through `geometry.index`**: nine
position numbers in a row are no longer a triangle (`camera.js index()` was caught by this; `tests/dense.test.js`). Meshes whose
corners have texture coordinates by face (ashlar) must not be built with `share(true)`.

## Work packages

| WP | What | Owner and files | Depends on | Acceptance |
|---|---|---|---|---|
| **W0 spike** | `regions.js`, `pack.js`, city parking, a bare Ostia, the meter and the 24-trip test | PM · `regions.js`, `pack.js`, `ostia.js`, `ostia-view.js`, `view.js`, `world.js`, `landscape.js`, `tests/m3-*` | — | Budgets above |
| **W1 blind-test fixes** | Serious bugs from `~/tiro/research/rometerra-blind-test-2026-12-21.md` | Builder A, branch `m3-fixes` off `main`; no `view.js` | The report | Each bug has a failing test first; ships alone |
| **W2 Ostia's art** | River quay, walls and gate, decumanus, warehouses, four small temples, the grain office, ships, beach, cove; crowd | Astra, then builder B · `ostia-view.js`, `ostia.js` | W0 | Budgets; nobody floats, nothing clips; every road leads somewhere; before and after shots |
| **W3 getting about** | Barge film and card, Ostia's minimap and map page, guidance across regions ("Go" from Rome leads to the barge), bank, imports, district names, audio | Builder C · `barge.js`, `barge-view.js`, `map.js`, `main.js` hooks | W0 | Every quest pin reachable from either side |
| **W4 writing** | `quests/text-bread.js`: all text, papers, facts, in the house voice | Builder A | — | Text tests (banned list, lengths, facts sourced); Astra history check |
| **W5 quests** | `quests/bread-and-water.js`, `bread-view.js`, the 4.1 roll game, carries, props | Builder A | W2–W4 | Linter; each quest played through the UI |
| **W6 fights and films** | Six fights in `arena.js`, five cutscenes | Builder B · `arena.js` tables, `cutscene-set.js` | W2, W5 | `arena-sim` win rates in line with M2 |
| **W7 numbers and saves** | `s.abroad`, unlocks `barge` and `ostia`, model re-run | Builder C · `save-v3.js`, `game.js`, `tools/progression-sim.js` | W5 | Fixture saves from v2, M1 and M2 load; a region save opens in the live build |
| **W10a city look: layout** | Sparse instanced Latin graffiti and dipinti; denser, more varied streets (heights, setbacks, lean-tos, awnings, alleys, *maeniana*); carved Roman-capital signs | Builder B, own branch · `city-look.js`, `signs.js`, hooks in `art.js`, `streetplan.js` | W0 (memory) | 60 fps target at iPhone size; quest spots, routes and collisions unchanged (tests); city arrays still ≤ 450 MB; before and after shots |
| **W10b city look: models** | Tiled pitched roofs (*tegulae*, *imbrices*, eaves, brackets) in place of the stepped supports; more building types (domus, insula, taberna rows, workshops, horrea, baths, popinae); the same kit in Ostia (so it feeds W2) | **Waits for Cameron's pick** in the Opus 5.6 / Astra bake-off, as do W2's landmark models | The pick, W10a | As W10a |
| **W8 playtests** | `m3-series` at both sizes, old saves, `m3-switch`, perf, the sweep | PM | W5–W7 | Green |
| **W9 reviews** | History (Astra) and a fresh blind reviewer | Not the makers | W8 | Top issues fixed and re-tested |

**Drops** (each waits for the coordinator's go before deploy): 1 blind-test fixes · 2 graphics fixes (W1b) · 3 Ostia walkable by barge ·
4 quests 4.1–4.2 · 5 quests 4.3–4.4 · 6 the rest of the city look in Rome and Ostia (M3 complete; may ship earlier if it is ready). Then M4.

What waits for the bake-off: W2's landmark models and W10b only. Everything else goes on without it.

Ostia is only reachable in a shipped build once drop 3's art is in; until then the spike sits behind `?dev=1`.

## Tests
- Unit: `tests/regions.test.js` (grid, routes, no road into nothing, city results unchanged), `tests/pack.test.js`, quest linter, text tests.
- WebKit: `npm run m3-switch` (36 trips, leaks, time), `m3-series`, old saves, the existing sweep.
- `tests/m3-faults.js` (WebKit): the faults the independent review found on 22 Dec, one case each (`ONLY=hang,items`). `tests/stow.test.js`:
  saves to and from the real f629f9c.
- `tests/m3-meter.js` counts WebGL objects itself, so a leak shows even when three.js reports none.
- Headless WebKit on a Mac is **not** an iPhone. It shows leaks and relative size, not iOS's kill limit, thermals or phone load times.

## History notes (for the check)
- Ostia in 49 BC is a walled river-mouth town with quays on the Tiber: **no** Claudian harbour, lighthouse, or brick apartment blocks (all
  imperial). Its new walls were finished about 58 BC. Seagoing ships anchored off the bar and unloaded into barges.
- Caesar sent Valerius to Sardinia and Curio to Sicily after Pompey sailed from Brundisium (17 Mar), so 4.3 cannot be before late March;
  the model's 20 Mar moves to about the 28th.
- The flood of April 49 BC is invented [I]; the great flood on record is 54 BC [H].

## Risks

| Risk | Mitigation |
|---|---|
| iPhone kills the tab on a switch | City diet and parking first; Cameron's ten-trip check at drop 3; fallback: a reload straight into the region from the save (the save format already allows it) |
| City code that assumes Lucius is in Rome (map, pins, street events, shrines) | One question, `regionOf(p)`; W3 owns every caller; the series test walks each quest from both sides |
| Something parked is removed or updated while he is away | `scene.remove` also clears it from the parked list; tested |
| The city look adds geometry to a city that is already heavy | Diet first; new detail is instanced or shares batches; the 450 MB and frame budgets are tests |
| Quest text volume | 4.1–4.2 ship first |
| Shared files `main.js`, `view.js` | One owner each per phase; others send hooks |

## W1b: the graphics fixes (second drop, overnight 21-22 Dec)

Cameron, 21 Dec 22:13: a second blind test nitpicks graphics and area design; fix what it finds overnight. Report (when ready):
`~/tiro/research/rometerra-graphics-test-2026-12-21.md`. Comes straight after W1 and **ahead of new Ostia content**.

- **Order:** every A item, then B, then C as time allows. Items that overlap W10a (graffiti, density, signs) are done once, here.
  Large landmark redesigns still wait for the bake-off pick and are listed as such, not skipped silently.
- **Base:** `m3-fixes` after W1 is merged and reviewed, plus the vertex diet (`pack.js`) from `m3`, so added detail has room.
  The Ostia scene itself does not ship with this drop.
- **Record:** `docs/GRAPHICS-FIXES.md`, one row per item: fixed / not fixed / disagreed, the reason, commit, before and after shot.
- **Shots:** before and after from the same camera position, hour and viewport (`tests/roads-shots.js` pattern, `__cam`), in
  `~/tiro/assets/rome-game/m3/graphics/{before,after}/`. The before set is taken from the live build before any change.
- **Phones must not get worse:** at the `m1-perf` spots and the tour's 12 stops, draw calls, triangles, frame JS time, city arrays and
  GPU buffers are each no higher than the live build's.
- **Also in scope,** noticed by the first blind test: jagged gaps where roads meet, black hatching along kerbs, the untextured cube in
  the Forum.
- Builders split by area of code (roads and ground; buildings and signs; people, props and light), at most three; a reviewer who made
  none of it compares every pair of shots.

## W1 in detail: the blind-test fixes (first drop)

Report: `~/tiro/research/rometerra-blind-test-2026-12-21.md` (Fun 7, Clarity 6, Combat 4, Polish 6, Phone 6). Branch `m3-fixes` off `main`,
without any of the Ostia work, so it can ship on its own. Every bug is reproduced (screenshot or failing test) before it is fixed.

| Package | Branch | Items | Files |
|---|---|---|---|
| **F1 camera** | `fix-camera` | Camera in Lucius's head after the chickens; walls or his back filling the view near buildings; people you talk to out of view (Hilarus, Zoilus, Septimus, Vettia, Pudens) | `view.js`, `boom.js`, `camera.js`, `cutscene.js`, the shots in `quests/` |
| **F2 clarity** | `fix-clarity` | Landscape dialogue; date badge over Eat; "113"; first puzzle move guided and correct; no street cards in the First Day; beginner's map and journal; the twelve letters shortened; the small ones (shop X, Enter on the last line, keyboard walk, journal contradicting the tutorial, STREET THUG sign, place names spilling) | CSS, `guide*.js`, `tutorial.js`, `map.js`, `quest-status.js`, `quests-view.js`, `viacard.js`, `conversation.js`, `main.js`, `world.js` line 351 |
| **F3 combat** | `fix-combat` | Below | `field.js`, `brawl.js`, `arena.js`, `arena-view.js`, `foes.js`, `tests/arena-sim.js`, one new fight in Seven Copies |

### F3: a fight you take part in

*Finding:* one tap, then watch; many misses; 1 HP lost; no story fight after the tutorial in the first five quests.
*Not doing:* the tester's block or heavy-strike button. Cameron had those removed on 20 Dec ("remove that combat system"). The answer has to
be made of what he asked for: walking off telegraphs, in the same open-world combat.

1. **Every rival has a wind-up,** not only quest foes and bosses. One simple shape for level 1–3 (a swing in front of him), a second from
   level 6 or so. The warning is at least 2.4 s in the First Day, never under 1.8 s anywhere.
2. **Walking out of one pays: an opening.** The man is off balance for about 2.4 s; Lucius's blows on him cannot miss and hit half as hard
   again. It is shown over his head. Lucius goes back to his man by himself when the player stands still, so nothing has to be timed.
3. **Standing in one hurts,** more as the story goes on, as a share of Lucius's health: about 10% in the First Day, 20% by the third
   quest, 30–35% from The Open Door.
4. **Fewer empty rounds:** two misses in a row by Lucius are never followed by a third.
5. **A story fight in the first three quests:** in *Seven Copies*, after the posting, the man who has been tearing the copies down.
6. **Shared rivals online** (roads outside the walls, Subura by night) are the server's and keep today's rules until M4's server. Cacus's numbers
   do not change, and openings do not apply to him.

Tested with two scripted players at the level and kit a normal save has at that point: **poor** (taps the man, never moves, eats only when
nearly dead) and **good** (walks out of 9 in 10 wind-ups, eats at half health). Targets over 2,000 fights each:

| Fight | Poor: wins | Poor: health left when he wins | Good: wins | Good: health left |
|---|---|---|---|---|
| First Day | ≥ 98% | 40–75% | 100% | ≥ 80% |
| Seven Copies | 65–85% | under 50% | ≥ 98% | ≥ 60% |
| The Open Door (Ursus) | 30–55% | under 40% | ≥ 95% | ≥ 50% |
| Later quest fights (Appian, Red crew, thief, optio) | 10–40% | — | 85–97% | — |
| A street rival of his own level | 60–85% | under 60% | ≥ 97% | ≥ 60% |

A loss still offers Try again, the steadier try after two, and Later.

## W3 in detail: getting about (branch `ostia-barge`)

- **Who may ride** is one function, `canRide(s)` in `barge.js`, worked out from the save and never stored: anyone past the First Day. It also
  says yes to the unlocks `barge` and `ostia`, and to anyone who has been before. When 4.2 ships, take out `!beginner(s)`: nobody who has
  been loses it, and the way home never asks.
- **In the save:** two story flags, `barge-down` and `barge-up` (the film has been seen). f629f9c and 069587c both carry them.
- **The ride** (`abroad.js` `ride()`): film (its Rome shots hide the download), then `cross()` under its card, then the last shot in Ostia. A
  failed download ends the film at once. Skip, Escape or Enter end it at any moment.
- **Goals in the other world:** `leg(p, goal)` turns one into this world's quay for the arrow, the range line and both maps; `travel()` asks
  `about.over(dest)`, which walks him to the quay and keeps the goal for the far side. Quest code needs no change: put a place's coordinates in
  Ostia and Go works from either side.
- **Maps:** `region-map.js` draws Ostia from `ostia.js`, so a changed plan changes the map. A new region adds a chart there.
- **People** stand on `PLACES` (home-*), one mesh each; their words are in `quests/text-ostia.js`, their facts in `FACTS.md`.
- **Kept in Rome:** street events, street cards, litters, the arrival film, Cacus's announcements. Otto comes along. The date is the story's
  and the light follows the same rules in both. Online, others see him waiting at the Salt Quay.
- Tests: `tests/barge.test.js`, `tests/m3-barge.js`.

## The bake-off pick (Cameron, 22 Dec)

Cameron picked design A, blind ("For sure prefer design A"): Claude Opus 5.6. Final files: `~/rome-bakeoff/final/a`; sources and history: `~/rome-bakeoff/SPEC.md`.
- Opus 5.6 builders lead the landmark models and Ostia's buildings; Astra reviews history and models. W10b and W2's landmark models are no longer waiting.
- **W10c, its own drop:** design A's Temple of Portunus, round temple and Tabularium go into Rome, in place of the statue markers and the generic
  red court. The "Fortuna Virilis" marker goes (an old name for the same temple). Fix the Tabularium stair, which shows 14 steps before a dark wall
  where its note says 66 or 67. Simpler distant versions; inside the city's 450 MB. Quest places, collisions, doors and parked saves keep working.
- Its house style (stonework, tiles, painted friezes, gilding, dusk lamps) is the reference for Ostia and later landmarks.
- Order: combat, memory, then W10c alongside Ostia's region.

## After the first release of the bigger Rome: Tiro's desk (small quest)

Decided by Cameron on 22 December 2026.

- **Where:** Tiro's study in Cicero's house on the Palatine. Both are away. Tiro lies ill at Patrae in Greece; Cicero waits
  outside Rome, because crossing the sacred boundary would cost him his command. The household keeps the house.
- **What the player does:** keeps Tiro's desk in order until he is back, and reads Cicero's letters to him.
- **Letters:** Cicero's real ones of 12 and 27 January 49 BC (Letters to Friends, book 16), in our own words, warm and
  short. Sources go in FACTS.md. Check letter numbers and dates against an edition before writing.
- **Pompey's inscription (COS TERT; Gellius 10.1, quoting a letter of Tiro's):** told by someone in the study, or by a
  letter of Tiro's own. Only the TERT story is attested; the full line on the model and any scholars are ours.
- **Before it goes in:** the coordinator reads the whole text.
- Mind the name: "Tiro" is also the lowest quest rank in the game.
- **From the models lead:** free pegs in the study, listed in the villa's plan file, and each letter a small piece of its
  own to show when it arrives. The letters are Friends 16.11 (12 January) and 16.12 (27 January). A history check is
  running on them and on who of the household was in Rome; no text before its result.
- Tell COS TERT as somebody's memory from three years before. Tiro's own letter stays out unless its date is known; the
  fact card may say that the story comes from a letter of his.
- **Sources so far** (opened by the maker of the villa; an independent check is still running, so no final text yet):
  - Friends 16.11, 12 January 49 BC, "outside Rome", to Tiro ill with a fever at Patrae; Cicero reached the city walls on
    4 January. Friends 16.12, 27 January. https://pages.pomona.edu/~cmc24747/sources/cic_web/cic_fam_16.htm
  - Friends 14.18, 22 January 49 BC, from Formiae to Terentia and Tullia in Rome: Philotimus is to secure the house with
    barricades and a watch, and they are to arrange regular letter-carriers. Same site, cic_fam_14.htm
  - Friends 5.6, 62 BC: the house bought from Crassus for 3.5 million sesterces (Shuckburgh). Same site, cic_fam_5.htm
  - Not of this January: Friends 16.20 (the books and their catalogue; year not given, at Tusculum).
  - Check the translator's name on the pages for books 14 and 16 before quoting. A COS TERT letter shown as arriving in
    January 49 must be marked as our invention.
- So Terentia and Tullia are in Rome on 22 January, and the house has a watch: the household to write for.
- **History check done (22 December):**
  - Tiro at Patrae confirmed; on 12 January (outside Rome) and 27 January (Capua) Cicero tells him not to risk the winter
    crossing. Friends 16.11, 16.12.
  - Terentia and Tullia were in Rome: Cicero wrote to them on 22 and 23 January, and on 27 January says they are in Rome
    and his son at Formiae. They reached Formiae on 2 February; the day they left isn't known. Friends 14.14, 14.18, 16.12;
    Atticus 7.10-18 (https://www.attalus.org/cicero/atticus7.html). So they can be met in the house until 27 January.
  - Cicero came to the edge of the city on 4 January and left before dawn on about 17 or 18 January.
  - The barricades: ordered on 22 January, so never shown before that date (a piece of the model that can be switched on).
  - The house: Platner and Ashby favour the north-east Palatine over the Forum; the exact spot and the view are a guess.
- **Idea:** Tullia or Terentia looks after the desk with the player, and each letter comes to them. After they leave for
  Formiae the house is the servants' alone: the quest must work on both sides of that date.

## After the first release: the Roman Forum's true placement
Agreed with the coordinator on 22 December 2026. The table of differences and the accepted exceptions belong in `~/rome-models/sources/forum-plan.md` (being written with plan v3.4.2).

- **Temple of Saturn:** ours faces south-south-west. The plan designer believes the real front faces roughly north-east; to be confirmed from a source. It also stands about 42 m off its true place at our scale. Turning or moving it means placing the treasury door, two fights, Caesar's soldiers and the film's last shot again, with "The Doors of Saturn" played through and parked saves checked.
- **House of the Vestals:** right place, but less than half its true length and width.

## When plan v3.5.4 is converted (villas, Circus, filled gaps)
Its own step, after the turned Forum (v3.4.2) is through. Per the models lead, from the plan data only: the Circus lot is unchanged, so the old model can stay until the new one is in. With the old model, check in the game:
- the new street runs along a plain wall, because its shops belong to the new arcade;
- the plan's entrances belong to the new model, so check the old one's doors.

### The villas for that step (from the models lead, 22 December 2026)
Not seen in the game yet. Both need `kit/villa.js`. In every villa leave out `valley` and any other painted city: those pieces are for the explorer only.

| | Place, yaw, floor | Triangles near / far / inside |
|---|---|---|
| Clodia (`models` 5248ff2) | (163, 169), -2.094, 24.06 | 29,661 / 583 / 67,382 |
| Scaurus (`models`, commit "Street types: scaurus") | (37, 232), 1.047, 25 | 25,113 / 921 / 56,575 |

- **Clodia:** load the piece `plants` with the rooms, or the beds stand almost empty. `guests` is its own piece; leave it out if living characters lie at the table (one of the nine places is free for the player). Quest ideas: a dinner to overhear, boats that carry dishes, the sign CAVE PAVONEM.
- **Scaurus:** the hall is 14.6 m above the lot, not 9.5 as in the plan; use the model's height. Quest ideas: the house is for sale; Clodius' body in the hall in 52 BC (likely); a gallery with name tags and gaps to match; a sea monster's bones to walk through.
- **Cicero:** use 83cb3fc, which closes a gap under the hall's ceiling.
