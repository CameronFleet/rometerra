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
