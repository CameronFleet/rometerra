# The bigger Rome: how the change of size works

The city's size is said once, in `extent.js`: map 1 is today's, map 2 is every city position times 1.25 about (0, 0).
`LIVE` says which one the game uses. People, doors, plots, street widths and buildings keep their size.

Try map 2 with `?map=2` on 127.0.0.1 (never on the live site), or `ROME_MAP=2` in node. It has a save slot of its own,
`via-sacra-1:trial-map2`, so a trial never reads or writes the ordinary save.

## Writing positions

- A place in the city, written in map 1's metres: `city(n)`, `settle({ x, z })`, `spots([[x, z], ...])`.
- On the river's edge: `bank(x, z)` in `geography.js` (the river keeps its width, so the offset from it is kept).
- Beside something: its position plus an ordinary number. Never `city()` an offset, a size or a radius.
- From the approved plan (already in the new metres): as it is, with no helper.
- Heights: `contour` counts in `GRID.step` metres, two bytes a point; width, height, pitch and top only from `GRID`.
- `docs/RAW-METRES.md` lists every place, and what a person has to decide.

## Saves (`mapsave.js`)

The file always holds each place's first metres (Rome as it was on map 1, Ostia as it first was), so every older build can open
it. The real places on a later map stand beside them under `maps`, one entry for each place and version (`rome2`; later
`ostia2`), each believed only while the old position next to it has not changed. To lay Ostia out again, give its definition
`map: { version: 2, bounds, forward, back }` (regions.js); nothing else.

`map-1.js` holds where map 1's houses and great buildings stood. **Run `node tools/freeze-map1.mjs > map-1.js` on the last build
of map 1** (after main and m3 are merged): `tests/mapsave.test.js` fails until it matches.

Things lying in the south of Ostia (its new docks, z over 215) outlast a step back to any older build and the way forward again
(tests/mapsave.test.js).

A save opened on the bigger map and written again before he moves holds the very places it came with (`origins`, mapsave.js), so going
back costs nothing at all.

After a rollback in which he doesn't move, he comes back exactly where he was, with one accepted exception. On ground that was
opened on 22 Dec 2026 every live build so far writes the save a step to the side (`FRESH`, savespot.js), so his place is converted
afresh. All 1,720 such spots on the plan of 22 Dec were tried: 1 to 3 m off for most, 23 m at the most, always on open ground, on
the same side of the river and the city walls, and never more than a 27 m walk away. Two come out beyond a building (accepted, 22 Dec):
first-map (-427, -112), from (-534, -116) to (-535, -139), and (-359, -111), from (-449, -115) to (-450, -137), round the west end of the
Circus Flaminius. `tests/mapsave.test.js` tries them all with a limit of 30 steps. If a plan takes one of these two past it, name it in
the test; don't raise the limit.

On open ground he goes to the nearest free spot on his side of the river and the walls, at about the same height (`CLIMB`): somebody at
the foot of a slope that is a cliff now is not put down on its top.

Inside a great building he keeps his place in it: the same part of it along its own turn, however the plan moved, turned or enlarged
it, and the same for things dropped there. Walls don't grow with a building, so he may land a step or two (2.5 m) aside. If
that is closed too, the same metres from its middle (the Colosseum's sand didn't grow with its walls: all 3,343 spots of today's keep
their place on the modeller's floor). Only if nobody can stand there on the new floor is he put where "walk here" ends (`sites[id].arrive`, else `venues[id]`). A plot whose
middle is no longer the old building's (the Pantheon with its porch: the round room stands 9.7 m behind it), or that only leaves room
round a building of the old size, must say so in the list `both()` reads: `heart: [0, -9.7]`, or `[0, 0]`. Then metres count. `tests/mapsave.test.js` tries every spot.

`packSave` is called `packRegions` here on purpose: a `main.js` from before the bigger map, among this build's files, then can't start,
instead of writing a wrong save. (`docs/ONE-BUILD.md` keeps it from ever happening.)

## Online

A client on map 2 connects to `/mp2`, one on map 1 to `/mp`, so they never meet. `/mp2` is a second process of the same service
(port 5502, `MP_MAP=2`). `tools/rome-mp2/server.patch` adds it to `~/little-stalling-server`; it goes on top of
`tools/one-build/server.patch`. Cacus's numbers are untouched; only where his arena is differs.

When the plan moves a rival's street or the fire pit: `ROME_MAP=2 node tools/export-map.js > tools/rome-mp2/map2.json`, the same file
over `server/rome-mp/map2.json` in the server's folder (or in the patch, if it isn't on yet), and `bun tools/rome-mp2/test.ts`.

## If something is wrong tonight

**Put the older release back. It takes seconds, builds nothing and loses nobody's journey.** Do this first and look for the reason after.

1. `cd ~/little-stalling-server && ./site shell`
2. `cd /srv/www/rome && ls -1 releases && readlink current`. The last line is what is live. Choose the one listed before it.
3. `sudo touch "$(readlink current)" && sudo ln -sfn releases/OLDER current.new && sudo mv -T current.new current` (put its name for OLDER)
4. `exit`, then `./site check`. Reload the game once: it is the old map, and he stands where the old map has that spot.
5. Put the older commit in `ROME_REPO` before anybody runs `./site rome` again, or it sends the bigger map straight back.

Pages already open finish on the bigger map with `/mp2`. Saves made there open in the old build as they are, and go back to the
same spot on the bigger map when it returns. Leave the server part alone: with the old map live it does nothing.

## Going out, in this order

`docs/ONE-BUILD.md` must have been live for a day at least, server and game. Then:

1. **The server part, with the old game still in `ROME_REPO`.** In `~/little-stalling-server`: `git apply --check` and `git apply`
   `~/rome-game-bigger/tools/rome-mp2/server.patch`; copy the game's `tools/rome-mp2/map2.json` over `server/rome-mp/map2.json`;
   `cd test && bash rome.test.sh`; commit; `./site rome`. Players drop out for a second and come back, as at every deploy.
2. **STOP unless both answer `ok`:** `curl https://rometerra.tirothepa.com/mp/up` and `curl https://rometerra.tirothepa.com/mp2/up`.
   If `/mp2/up` doesn't, do not go on. `./site shell`, then `journalctl -u little-stalling-rome-mp2 -n 50`. Nothing is wrong for
   players meanwhile: the old game doesn't use it.
3. Write down what `readlink /srv/www/rome/current` says on the server. That is what to go back to.
4. **The game with `LIVE = 2`** in `ROME_REPO`: `./site rome`. It refuses by itself if `/mp2` is down or if `map2.json` is not this
   game's; if so, nothing has been sent. Then `./site check`.
5. Open the game on a phone with a journey from before: same money, same bag, standing in the same place in Rome. Walk, reload,
   look again.

Pages already open stay on map 1 and `/mp` until they are reloaded.

### Taking the server part away again (days later, never while a map 2 game is live, or its players are offline)

`./site shell`, `sudo systemctl disable --now little-stalling-rome-mp2`; then `git revert` its commit and `./site rome`.

## Before `LIVE = 2`

- The new plan is in (roads, plots, landmarks, places, heights), and the decisions in `docs/RAW-METRES.md` are made.
- `map-1.js` frozen again from the last map 1 build, and that build added to `tests/mapsave.test.js`.
- `map2.json` exported again and the server patch out.
- `tests/fidelity.js`: the monuments changed on purpose are in its second table, each with the reason.
- Tests that name map 1 positions are looked at again (done 23 Dec: `npm test` runs on the live map; tests/known-faults.js lists what it found).

## What the 1.25 trial broke

Unit tests with `ROME_MAP=2` on the first trial (cb44267): 567 passed, 20 failed. This is today's plan spread out; the approved plan
replaces most of it.

Mended since: the Salt Quay and the fishing jetty stood 20 to 30 m from the water (now `bank()`); the altar at Cacus's
fire pit was outside his ring; saves on the bigger map were checked against map 1's edge.

Still wrong on the spread-out plan, for the new plan to settle:

- No house fits Aquila's lot, so his household moves to the next domus and its label is lost.
- Four sprinkled houses overlap the Tabularium, Portunus and Hercules Victor.
- The Temple of Saturn's doorstep and one shop doorway do not join the ground in front of them.
- One bridge end has no street, and an arch at (-243, 190) has a pier in the road.
- The Aventine stair saves 17 m, less than its test asks, and the walk planner no longer chooses a shortcut it should.
- The Capitoline climb is less steep than its test asks where it is measured.
- `clearings.js` does not cover the Ara Martis.

Not faults, but tests that name map 1's metres: the server's copy of the rivals, Aquila's lot, saves parked on named yards or
opened ground, the first-ever courier's save. The plate check (`tests/fidelity.js`) gives 285 of 294 at 1.25, 286 today.

The trial in a page (`tests/map2-trial.js`, 28216e3, WebKit at iPhone size, still today's plan spread out): the map 1 save opened at
(188, -75), he walked 54 m, the file still held map 1's metres with the real place beside them, no page errors, 180 MB on the graphics
card of which 118 MB models. Two pages of the bigger map saw each other online and an old build's page in the same spot saw neither. Eight
places looked at: everything stands on the ground; the quarters are emptier than today, which the new plan is for.

## Places

`places-2.js` holds every place that needs more than a plain 1.25, each with its reason; everything else follows the scale. After a
new plan: `ROME_MAP=2 node tools/check-places.mjs <plan folder> --suggest`, then settle what it prints. It asks of all 146 places
that they stand on open ground, outside buildings, on foot from the Forum, and of some that they are by the water, before a
temple's steps, near each other, or (workplaces and buildings the plan does not list) clear of houses and paving. `tests/places.test.js` asks the same.

Settled last (22 Dec, afternoon) against plan v3.1 (6,167 houses), its terrace walls, rock faces and closed planting included, and on
the street builder's own ground. The six new quest places in the plan (`quest-places.json`) are asked for their room too: a clear,
level circle or box, standing room for six before Castor's steps, and a plot with a door for Prima.

The Aventine has no mound on map 2: the hill is real there, and the name belongs to open ground near the top of its main stair.

Moved out of their own words, more than 20 m from the scaled spot: the Campus course, whose nearest gate is now 124 m from the
Saepta, says "round the amphitheatre" on map 2 (courses.js, quests/text-ink2.js; map 1 keeps "round the Saepta"). The Aventine
stair could not keep its place (level ground, houses on its line, no rock face), so on map 2 it climbs the hill's west side from the
riverside, 11 m up a real slope, and its words say so. The Velabrum gap comes out in the Forum Boarium and says so on map 2.

Moved so that the words stay true: Eros's desk goes with Aquila's house, Aquila waits by the front of the Temple of Saturn, the augur and
his coops are on the Arx (the scaled spot is in the hollow below it), and the Riverward Benches are by the river, not at the Circus
Flaminius.

The spring of the Camenae is on the open ground between the Porta Capena and the Appian Way, so that the walk home with the jar, which
allows no stopping, stays under 700 m (480 m on map 1). It needs a few trees round it: the words call it a grove.

Races: both laps keep their shape and length (Circus 529 m, unchanged; Campus 873 m, now 878 m), so pars and best times stand. The
Circus lap turns 128 m out from the middle and runs 13 m either side of it: the new Circus needs a spina no longer than about
210 m and no wider than about 16 m. The Campus course has moved beside its new bathing place in one piece, with six gates two to seven
metres aside from houses.

Shortcuts, metres of walking saved, map 1 then map 2 (on plan v3.1.1): Velabrum gap 19, 100 (a new place, between two rows of houses that
end too close to walk through); Subura west 62, 120; Basilica scaffold 21, 30; Tiber swim 203, 244; Aventine stair 271, 164 (a new
place, on the west side); Tarpeian descent 66, 141; Subura east 23, 68.

## Known faults of the first build for the phone

All on the bigger map only, and accepted for that build. Take a line out when it is mended.

- **46 lanes end in the open,** away from any door (the plan's `mended.json`, under `ends`, `door` over 8). For plan v3.2.
- **Plain house bases:** where the ground falls away beside a house, its base is one flat colour, up to 6.1 m high, and the grass meets it in a sawtooth edge. It wants courses of stone, with the terrace walls.
- **Side and back doors above the ground:** some are drawn on top of such a base, with only the drop before them. Nobody can use them. To be left out, or made windows, right after this build.
- **Painted words:** the words that come with the new street models (wall notices, price lists, the shops' longer signs) aren't drawn yet. The houses' own one-line boards are.
- **Three views on open slopes hide some of him** (of 2,460): the rock face at (337, -135), which hides his head too, and a terrace wall's pier at (-247, 478) and at (-137, -84). None on a stair.
- **The turn half-way up the Steps to the Asylum,** at (-137, -66), looking up the second stair: the bank of Jupiter's rock covers the lower left half of the picture and his feet on that side. He himself can be seen.

To watch for on the phone: the camera as he walks past the theatre (it rises and comes closer behind a great building), and people appearing when he turns round in a busy street. In the address: `?pool=0`, `48` or `96` (extra walkers round him at most) and `?cull=0` (draw the walkers outside the picture too).

## Memory while loading: an idea kept for later (22 December 2026)
If a phone ever closes the page while the game loads, start here. All figures are the page process alone, in WebKit on a
Mac, on the bigger map with loading by area (8e6f1b2 and the memory branch, 548eec0); three runs.
- Loading peaks at 1,040, 999 and 977 MB. Settled after loading the page holds about 795, and 893 to 898 after four
  sprints across the city (on 6afb2b7). Before the memory branch the peak was 1,217 to 1,283 (6afb2b7).
- In the engine alone, without a browser, most of the peak is space held but empty: the city is built in one go of about a
  second, and nothing is handed back until it ends.
- **Tried, and no use:** handing big arrays back at once and growing them in place (branch `peak-city2`, 8e9757a): 1,088,
  1,020 and 1,078 MB. It had looked better in the engine alone, so only trust runs in the browser.
- **Not tried:** building the city in several steps with short pauses between them, so the browser can clear up in between.
  It would probably lengthen loading, and `city()` in art.js and what follows it in view.js would have to wait for one
  another.
