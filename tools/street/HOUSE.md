# Building models for Rometerra: how we work

A phone-first Three.js game set in Rome, 49 BC, mixed with the imperial plan (Cameron's choice, 17 Dec). Cameron asked for these buildings to be remodelled "against real accounts in text or archeology", with one focused modeller each. House style: `~/rome-bakeoff/final/a` (his blind pick). Look at `~/tiro/assets/rome-game/bakeoff/design-a-1.png` and `design-a-2.png` before you start.

## One world, and room to invent (Cameron, 22 Dec, after seeing the insula: "10x better... Feel free to take creative liberty")
- The game must feel like **one holistic place**, not good models beside old ones. Everything here shares one palette, one stone, one tile, one way of drawing wear, light and lamps. Reuse the shared parts before you invent a new way to draw the same thing. Look at your building beside its neighbours, on paving, with people, not only on a plinth.
- **Where the evidence runs out, be brave.** Choose the guess that gives character and tells a story: somebody lives, works or prays here, and it shows. The leaning block on its props is the example. Then label it guessed.
- Real, well-documented landmarks stay recognisably themselves: creative freedom fills the gaps, it doesn't move the columns.

## Sky, light and ground: the target look for the whole game (Cameron on the street scene, 22 Dec: "Wonderful my man nice work")
**Reference pictures:** `reference/street-*.jpg`. **Reference scene:** `models/street.js` with `gallery/plan/street.js`. **Settings, frozen:** `reference/look-2026-12-22.js`. Match these; don't change them without asking the lead.

| | Day | Dusk | Night |
|---|---|---|---|
| Sky top / middle / horizon and haze | 5aa3cf / 9fd0de / f3dfc4 | 4a5a92 / c98396 / e39a72 | 0c1430 / 1c2a52 / 2a3457 |
| Sun or moon, strength | fff0d4, 2.95 | ff8f56, 1.35 | 9db6f2, 0.75 |
| Sky light above / below, strength | cfe4ff / f6c8a6, 1.28 | 9d9ad8 / 8a5048, 1.12 | 6076b8 / 3a2b30, 1.02 |
| Sun stands towards | -86, 142, 65 | -160, 40, 60 | 90, 130, 70 |
| Lamps | off | 1 | 1.1 |

Ground: earth d8b586, grass 94aa62. Basalt 6a6765, 5c5a5a, 757069, 625c58 on joints 8f7b62; kerb c9b38c; footway dcc497. Haze starts 50 m behind what you look at and is full 300 m behind it.

`gallery/look.js` holds all of it, for the gallery and the game: no textures, no extra lights, one draw for the sky.
- **Three looks:** day (the default), dusk and night (only when a quest asks). No day-and-night cycle. Day keeps the game's sun direction, with a warmer, stronger sun and cooler, weaker sky light than before, so shaded sides read blue-brown, not grey.
- **Sky:** deep blue overhead, pale at the horizon where it meets the haze, flat painted clouds lit from the sun's side; a warm bank at dusk; stars and a moon at night.
- **Ground:** `grain(material, kind)` on any flat colour: 0 earth (damp and dust patches, small stones), 1 grass (dry patches, tufts, flowers), 2 paving (patches only). It fades out before it could shimmer.
- **Streets:** warm grey basalt with pale joints, ruts a shade darker, pale kerbs, sand-coloured footways, 5 m wide in the old quarters. `models/street.js` is the reference scene: put your building in it.
- **Lamplight** belongs in the model (`lamp`), warm orange, pooling at doors and counters. Windows glow; walls don't.

## Size (the city is growing by about a quarter; people, doors and tiles stay as they are)
- Put a building's main dimensions at the top of its draw function as named numbers (width, depth, storeys, storey height, bays, bay width), and work out everything else from them: windows, columns, roofs, wear, `boxes`, `doors` and `floor`. The plan can import them from a small `size` export of the model.
- To grow a building, change those numbers and add a bay, a storey or a court. Never scale a mesh: doors, steps, tiles and columns would grow with it. Then review it again.

## Files
- `kit/kit.js`: the mesh builder and classical parts (Attic base, Ionic, Corinthian, gable, tiles, garland, brazier, lamps, bake). `kit/parts.js`: walls with openings, shops, doors, windows, roofs, awnings (made for Ostia). Shared by everyone: **you may add new functions at the end; don't change what existing ones draw.** Put things only you need in your own file.
- `models/<id>.js`: yours. `gallery/plan/<id>.js`: yours, no three.js. `sources/<id>.md`: yours. `gallery/data/<id>.js` is made by the baker.
- Don't touch: `gallery/shell.js`, `shell.css`, `index.html`, `tools/` (tell the lead if something there is broken), other buildings' files.

```js
// models/<id>.js   (runs in Node only)
export default { id, kind: 'street' | 'grand', name, sub /* where, which period */, notes: [{ kind: 'known'|'likely'|'guessed', text /* <= 35 words, plain English */ }],
  pieces: { <name>: { w, d, h, draw(b) {...}, borrow?: 0.6 /* far version takes its colours from the near one */, cell?, reach?, ground?, versions? } } }
```
`b.level` is 2 (near), 1 (middle), 0 (far); `b.fine` is level 2. Draw the same outline at every level. `b.flag(1|2|3, fn)`: what fn draws takes the instance's wall / roof / cloth tint (draw it near white: `P.plaster`; tiles in their own colour). `lamp(b, x, y, z, power, halo)`: lamplight worked into the model, and a halo at dusk. Lamps ignore `b.at`: give model coordinates.

```js
// gallery/plan/<id>.js   (plain data and small functions; the game will read it)
export default { before: 'file.jpg'?, r /* radius of the yard and shadows */, views: [{ from: [x,y,z], aim: y or [x,y,z], fit /* metres across a phone screen */, wide /* on a laptop */ }],
  kinds: [{ name, put: [{ piece, x, z, yaw, flip, tints: [walls, roofs, cloth] }], r?, views?, people? }],   // street types: each variant, then a joined row
  outside: [{ piece, ... }],                                                                                  // grand ones
  people: [[x, z, yaw, y]],  signs: { piece: [{ text, x, y, z, w, h, yaw, ink, ground }] },
  boxes: { piece: [[u, v, width, depth, from, to, turn?]] },   // solid, for walls and the camera
  pit?: [[x, z], ...],   // outline of a court dug below the ground: the gallery cuts that hole in its flat ground (leave out if there is none)
  doors: { piece: [[u, v]] }, floor?: height of steps and porches outside: (u, v) => m, or for street types { piece: (u, v) => m },
  inside: { put?, r, views: [{ name, at: [x, z], look: [x,y,z], y?, fov?, floor? }], entrances: [{ name, at: [x, z] }], quests: [{ name, at: [x, z], why }], people,
            floor: (x, z) => height or null where nobody can stand, light: { day: { lamp, hemiI, sunI, sunFrom, ... }, dusk: {...} } } }
```

## Rules
- Metres. Ground y = 0. Front faces +z. Footprint centred on x = z = 0. People are 2.2 m tall (chunky citizens), so doors and shop counters are a little generous.
- Everything is made in code: no downloads, no image files, no generated images. At most a few painted signs through `plan.signs`.
- Flat-shaded, matt, vertex colours, warm and saturated, sturdy shapes that read at 393 px wide. Real pitched roofs with tiles; no roof on stepped blocks.
- Nothing floats, nothing clips, no bare backs, no missing undersides where a player can look up, no see-through walls.
- Nothing in code, notes or names that says who or what made it.

### Street types
Rome has 931 fixed lots, nearly all **14 x 12 m** (582) or **10 x 12 m** (316), width by depth, each standing free and turned to its street. The player stops outside a working shop counter.
- 3-4 variants. **At least two must fit inside 14 x 12, eaves, balconies and awnings included, and one inside 10 x 12.** Others may be free-width units (3 m steps) with flat party walls at u = +/-w/2 that join into a row, for Ostia and later.
- On the lot variants the shopfront or counter is centred on x = 0 at the front (+z), with 1.5 m clear in front of it inside the lot. Finished backs and sides.
- Triangles: near <= 6,000 (tall blocks and warehouses <= 10,000), middle <= 1,200, far <= 200. Each is drawn hundreds of times, so spend triangles where they show. Agreed exceptions, for rare big pieces only: horreum `court` (near 12,000), bakery `works` (10,000 / 1,300), domus `grand` (18,000 / 2,900 / 400, a handful in the city).
- **Republican walls:** tufa blocks, opus incertum or early reticulate, timber and mud-brick upper floors, stucco. No brick-faced concrete, no imperial brick apartment blocks. Most good evidence (Pompeii, Ostia, Ara Coeli) is later: say so in the notes.
- **Republican columns are white or stone-coloured all the way down.** The painted red or yellow lower third came later: Mau (Pompeii, 443-4) calls it "abhorrent to the taste of the Tufa Period". This goes for temples of the time too.
- `kinds` in the plan: each variant alone, then one row of 4-6 mixed and tinted.
- They must look different from each other at a glance on a phone: outline, roof, what sticks out, what is on the pavement.

### Grand buildings
Shown as they really were when built (or at the best-attested phase: say which and why), because the game keeps the imperial plan. Exterior `outside`: near <= 60,000 triangles (Colosseum, Circus, Caracalla <= 90,000), far <= 4,000 (those three 6,000), <= 4 MB held; `versions: ['near', 'far']`. Interior `inside`, its own scene at close to real size: <= 120,000 triangles in all, <= 25 MB held, `versions: ['near']`; you may split it into pieces.
- **One floor height for each (x, z)** inside: steps, ramps, podiums and tiers of seats are fine; a walkable floor above another is not. Put upper storeys beside the main floor, or make them look-only.
- Inside: 3+ entrances if the real one had them, 4-6 named viewpoints (at least two that make you say wow), 3-6 quest spots with a reason, no dead ends, lamps by dusk.
- The exterior keeps the centre, facing and footprint of the plan (`~/rome-game/FIDELITY.md`: 1 plan pixel = 1.5 m), but may be more truthful in height and shape.

### Light inside walk-in landmarks (agreed with the game's builder, 22 Dec)
- **The sun never moves.** The game draws its shadows once and keeps them. A room may have its own light colours and strengths, blended in as the player passes the doors: give `inside.light` for day, dusk and night, in the same shape as the looks in `gallery/look.js`.
- **No real shadows to rely on inside:** shade coffers, niches and corners in the vertex colours. The player keeps his own soft spot of shadow.
- A patch or shaft of sunlight is painted: its own piece, bright rather than lit, so that it can fade at dusk and be gone at night. Give its centre and radius in the plan. If the sun could not fall there in January to April, say so in the notes.
- A light `shut` piece (doors closed) stands in until the room is loaded; the threshold is solid until then. All grand buildings share 40 MB, at most two near at once.

### Hills (agreed with the game's builder, 22 Dec)
- Cart roads 8%, at most 12%; foot streets 12%, up to 20% for short stretches; open ground at most 25%. Anything steeper is stairs, a wall or ground nobody can enter. Roads are level from side to side. Every quarter on a hill has a cart road.
- All rises are multiples of 0.65 m. Steps 16.25 x 40 cm, a landing about every 12, stairs at least 3 m wide. People walk on a smooth slope; the steps are drawn.
- Terrace walls 2 to 4 m, in pieces of 5, 10 and 20 m (never longer: they fade one by one), face 0.5 m into the ground, a level cap 1.8 m deep behind it that nobody walks on. Higher slopes are two terraces at least 4 m apart; at least 6 m between two high walls.
- **Walk-in landmarks on a grid:** **ledges:** the game shuts every cell with one of its eight neighbours, diagonals included, more than 0.8 m lower. Keep ways under 0.75 m on the diagonal too (on a slope turned 45 degrees that is 0.53 m of rise per metre), and close the edges he shouldn't cross with `null` or a low wall; `tools/check-grid.mjs` applies this rule. the game walks on whole-metre cells, asked at each cell's middle through `floor`, with no clearance added. 2 m of `floor` in a way always gets through at any angle, so give main ways that where the building allows it (Vitruvius allows a wider middle gap). Run `node tools/check-grid.mjs <id> <yaw in the city>`: ways in, quest spots and main rooms reached on all 16 offsets. Edges where the floor changes by more than a set height are closed too, so stairs must stay below it from cell to cell (0.17 m steps with 0.34 m treads give at most 0.51 a metre straight up, but over 0.7 for a building at 45 degrees to the grid, where a step from cell to cell is diagonal; the game's limit is 0.8, higher only by arrangement). The tool lists ledges between open cells as well: leave a closed strip at least 1.4 m wide along every drop.
- **Gates people walk through** (yards, latrines, courts): 2.4 m clear, open leaves flat against the wall. In the test at every angle, a 1.5 m gate was shut four times out of five.
- **How the game walks:** on 1 m cells, open or closed, with 0.4 m clearance and no step height. Anything open can be walked on, whatever the drop; ways narrower than about 2 m can vanish at an angle. Every drop needs closed cells along it. Behind a terrace wall about 3.2 m from its face is closed.
- Near at most 60 triangles per metre of wall or stair, far a few boxes. Agreed exceptions, as they are rare or short: `niche` walls (88) and the short landings (66).

## Steps
1. **Source sheet first** (`sources/<id>.md`, about a page): dimensions, plan, materials, colours; each marked known / likely / guessed, each with a real reference and link that you opened. Look things up (WebSearch, WebFetch): site reports, Platner & Ashby (LacusCurtius), Digital Augustan Rome, ancient texts. Never invent a citation or a number; if you can't find it, write "not found" and mark your choice as guessed. State the period shown.
2. Build. `node tools/bake.mjs <id> [piece ...]` then `node tools/refresh-list.mjs`.
3. (`tools/sheet.sh out.jpg a.png b.png ...` joins screenshots into one picture, 4 across, so you can look at many at once.) Look: `/private/tmp/claude-502/s/747421856495/scratchpad/heavy.sh node tools/shots.mjs <id> shots/<id>/r1` (see the top of the file for close-ups with `cam:`), then Read the pictures. **All browser runs go through heavy.sh**, under 5 minutes each. It waits for a free slot, so run it in the background if it is slow. Never pkill or killall.
4. Compare with the sources, count repeated parts (columns, arches, steps) in the code and in the picture, fix. At least two rounds: near, middle, far, back, day, dusk; inside for grand ones (`node tools/check-plan.mjs <id>` too, and `node tools/check-bodies.mjs <id>`: where a walking player passes through a lamp stand, door leaf, tub or column; benches meant to be climbed and edges of a hand's width may stay).
5. `git add` your own files only and commit (`git commit -m ... -- <your files>`); others commit in the same repo.
6. Reply to the lead: one line on what's new, 2 facts that shaped it, what's guessed, triangle counts, what still bothers you. Be honest about flaws.

Git commit messages end with: `Co-Authored-By: Claude Code <noreply@anthropic.com>`
