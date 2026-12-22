# Graphics round, 21-22 December 2026

Every item of the graphics test (`research/rometerra-graphics-test-2026-12-21.md` in the tiro folder), with what was done.
Same-camera shots: `node tests/gfx-shots.js <folder>` (`ROOT=` for another checkout); the pairs are in
`~/tiro/assets/rome-game/m3/graphics/{before,after}/`.

New files: `drape.js` (floors follow the hills), `ground.js` (the ground's colours), `compita.js` (shrines and altars),
`pack.js` (the vertex diet from the M3 spike, which pays for all of this in memory).

## A: looked broken
| Item | State | What changed |
|---|---|---|
| A1 shrines | fixed | Eight compita with steps, painted niche, two Lares, gable, garland and lamp; eight carved altars with a fire. Off the roadway, solid, beside the old spot, so every rite works where it did. |
| A2 banners | fixed | Two cloths back to back. |
| A3 dark sheets | fixed | No soft shadow for anything wider than 32 m; one small blob under each pier of an arch. |
| A4 feet in the Curia floor | fixed | Not a missing lift: the 28 m floor slab was stretched over a rise at one corner and hung above the floor's true height. `drape.js` splits it. |
| A5 paving through roads | fixed | Same cause. Every flat piece near the ground is split where it leaves the hill by more than 3 cm. |
| A6 fishing pier | fixed | On the Tiber bank at (-237, 115), a jetty on posts over the water; the map pin moves with it. Nysa stays at the quay. |
| A7 Tiber Island | fixed | One pointed oval, stone edge, bank to the water. |
| A8 bridges | fixed | Decks run bank to bank, one material each, abutments, parapets and cutwaters; the wooden one stands on piles. The street carries on over the land. No hump: the walking height stays flat. |
| A9 camera | fixed | Reproduced by walking in and dragging at all four spots (iPhone 25 faulty views of 432, now 0). The view stays at least 7.5 m off and rises when blocked; turned halls use their real outline. A roof in the way fades to 30%, not fully: the code keeps Cameron's rule that buildings fade and never disappear. |
| A10 gates in fields | fixed | They were gates of the old Servian wall, on a red stripe. Now plain tufa gates on the wall's line with broken wall each side and its lowest course in the ground. |

## B: noticeable
| Item | State | What changed |
|---|---|---|
| B1 posts over names | fixed | Name planes sit clear of the post. |
| B2 boards | fixed | Daubed slogan wall, gang colour and brazier; name boards elsewhere. |
| B3 ring | fixed | Lucius stands on the paving's real height; his ring and shadow are drawn ahead of it, so a sloping road can't cut them. |
| B4 gables | fixed | One prism each (four roof helpers), fewer triangles. |
| B5 flicker | fixed | While a building is drawn, a face in another's plane moves out 1.5 cm. |
| B6 plaques | fixed | Framed plain stone. |
| B7 walls | fixed | Tufa blocks with staggered joints from one texture; fewer triangles. |
| B8 temple statue | fixed | The proper statue at small scale. |
| B9 fields | fixed | Soil ridges and separate tufts. |
| B10 beggar | not fixed | Needs its own small model. |
| B11 street card | fixed in the first test's round | |
| B12 labels under the joystick | partly | Direction arrow and date moved in the first test's round; map label priority not done. |
| B13 carts in gate piers | not fixed | Not reproduced; needs a traffic pass. |
| B14 two paving styles | not fixed | By design it changes at the edge of town (paved footways, then gravel verges); the hard line remains. |
| B15 junction gaps | partly | The green gaps are gone with the earth ground; the shapes are unchanged. |
| B16 stubs in the Forum | not fixed | Both streets were laid by hand (M2-W11) to open on to the Forum's paving, so there is no gap to cross, but the rounded ends still show from above. |
| B17 twin roads | not fixed | Needs a route change on the plan. |
| B18 blank walls | partly | Half-columns, dark openings, base and cornice on every portico-type hall (Basilica Julia, Saepta, Villa Publica and others). Castor's flank and the Regia not done. |
| B19 portico roofs | fixed | Tiled walks on beams round an open court; columns on bases, between the panels. |
| B20 Rostra | fixed | Curved platform, six bronze rams, rail and steps. No speaker yet. |
| B21 arena crowd | partly | Heads and shoulders instead of blocks; the empty stand is unchanged. |
| B22 one statue | partly | Four poses. Not halved in number. |
| B23 forums alike | fixed | Own colours and centrepiece: Caesar's horse, Augustus's chariot, Trajan's trophies, the garden of Pacis. |
| B24 house backs | partly | Windows and shutters on every side, and mottoes instead of building types. Heights unchanged. |

## C: nitpicks
C3 mosaics (inlaid squares), C4 fountain jets, C5 river stones, C8 leaf litter and C9 sky fixed. C1 half fixed (the green was lawn showing through the joints). C2, C6 and C7 not done.

## Bigger redesigns
Second step (22 Dec): `yards.js` puts garden plots, sheds, stalls, carts, timber, washing lines, wells, jars, weeds and worn footpaths on the open ground, drawn into the meshes each 120 m square already had, so no extra draw calls; the trees did not move. The minimap and city map use the same earth colours.
R1 first step done: packed earth inside the walls, a colour per region, worn along streets, scrub away from them; green
stays for parks, steep hills, the Campus and outside the walls. R2 to R5 not started. R6: no change (Cameron, 17 December).

## Landmark buildings (22 Dec)
Modelled one by one in `tools/landmarks/`; `node tools/landmarks/bake.mjs` writes the arrays the game loads. `landmarks.js`
holds places, solid ground, step heights and camera boxes; `landmark-view.js` draws them: a version of 2,000 to 5,000
triangles loaded with the city, and the full one (40,000 to 60,000) fetched when he comes near. They take their ground after
the city is laid out, so nothing else moves. Saves both ways: `tests/landmarks.test.js`. Pictures and costs: `tests/landmark-shots.js`.
- Temple of Portunus and the round temple (Forum Boarium): full size, 14 m and 12 m south of their dots on the plan.
- Tabularium: at 0.7 of its size. The front is 73.6 m; between Jupiter's temple and the street from the Porta Fontinalis
  there are 53 m here. Level at 4 m, the Capitol's slope against its left end. `records` keeps its id and is no longer a hall to
  walk into. The stair: 24 of the 66 steps are built, fading to black where they pass out of sight.

## Speed and memory (headless WebKit, iPhone size; not a real iPhone)
Same nine spots as `tests/m1-perf.js`, against f629f9c: 60 frames a second on both; triangles drawn down 30-40% (the ground
and the river are now drawn in pieces, only those in view); draw calls within 6%; city arrays 749 to about 455 MB. Script
time per frame is inside the live build's own spread between runs (4 to 9 ms).

## Saves
New shrines and walls stand on ground that used to be open. `savespot.js` moves a saved Lucius (or a thing he dropped) off
them on loading, and never writes a saved spot the previous build would refuse. A save a build can't read is now put aside
under `<save key>:refused` before a new journey starts.
