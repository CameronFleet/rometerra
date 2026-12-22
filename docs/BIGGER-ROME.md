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

## Online

A client on map 2 connects to `/mp2`, one on map 1 to `/mp`, so they never meet. `/mp2` is a second process of the same service
(port 5502, `MP_MAP=2`). `tools/rome-mp2/server.patch` adds it to `~/little-stalling-server` (`git apply`); without it,
map 2 players are offline and nothing else is wrong. Cacus's numbers are untouched; only where his arena is differs.

When the plan moves a rival's street or the fire pit, run `ROME_MAP=2 node tools/export-map.js > tools/rome-mp2/map2.json`, copy
that over `server/rome-mp/map2.json` in the patched server, and check with `bun tools/rome-mp2/test.ts`.

### Going out, in this order

1. Server repository: `git apply` the patch, commit, `./site rome` **with the old game still in ROME_REPO**. This sends the new
   unit `little-stalling-rome-mp2`, the new Caddy block and the same old game. Players on `/mp` are dropped for a second and
   come back, as at every deploy. Check `https://rometerra.tirothepa.com/mp/up` and `/mp2/up` both answer `ok`.
2. The game with `LIVE = 2`: `./site rome` again. Pages already open stay on map 1 and `/mp` until they are reloaded.

### Coming back

1. The game first: `./site rome` with the previous build. Saves open in it as they are.
2. The server can stay. To remove it: `sudo systemctl disable --now little-stalling-rome-mp2`, `git revert` the patch, `./site rome`.

Never take the server part back while a map 2 game is live, or its players are offline.

## Before `LIVE = 2`

- The new plan is in (roads, plots, landmarks, places, heights), and the decisions in `docs/RAW-METRES.md` are made.
- `map-1.js` frozen again from the last map 1 build, and that build added to `tests/mapsave.test.js`.
- `map2.json` exported again and the server patch out.
- `tests/fidelity.js`: the monuments changed on purpose are in its second table, each with the reason.
- Tests that name map 1 positions are looked at again (`ROME_MAP=2 npm test` shows which).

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

The trial in a page (`tests/map2-trial.js`) has not been run yet.

## Places

`places-2.js` holds every place that needs more than a plain 1.25, each with its reason; everything else follows the scale. After a
new plan: `ROME_MAP=2 node tools/check-places.mjs <plan folder> --suggest`, then settle what it prints. It asks of all 146 places
that they stand on open ground, outside buildings, on foot from the Forum, and of some that they are by the water, before a
temple's steps, near each other, or (workplaces and buildings the plan does not list) clear of houses and paving. `tests/places.test.js` asks the same.

Races: both laps keep their shape and length (Circus 529 m, unchanged; Campus 873 m, now 877 m), so pars and best times stand. The
Circus lap turns 128 m out from the middle and runs 13 m either side of it: the new Circus needs a spina no longer than about
210 m and no wider than about 16 m. The Campus course has moved beside its new bathing place in one piece, with five gates two to five
metres aside from houses.

Shortcuts, metres of walking saved, map 1 then map 2 (straight on the plan's ground): Velabrum gap 19, 34; Subura west 62, 120;
Basilica scaffold 21, 30; Tiber swim 203, 244; Aventine stair 271, 31; Tarpeian descent 66, 55; Subura east 23, 39.
