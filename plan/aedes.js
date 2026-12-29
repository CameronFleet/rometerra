// The small temples and shrines: where they stand, whose they are, their solid parts. Metres, front at +z.
//
// GODS. The temples are built empty. Choose a god for each: housed('tuscan', 'fortuna', { x, z, yaw, flip, tints }) gives the temple, the god in its room and the god's sign in its gable, ready to put down.
//   hercules: club, lion's skin over his head, drinking cup. Sign: club and cup on red. For cattle and olive dealers, porters, the river side.
//   fortuna:  horn of plenty, rudder on a ball, crown. Sign: horn and rudder on blue. Anywhere; she had small shrines all over Rome.
//   mercury:  winged hat, purse, staff with two snakes. Sign: the staff on yellow. For shopkeepers and markets.
//   silvanus: pine wreath, pruning hook, a cloak full of fruit, his dog. Sign: hook and pine cone on green. For edges, gardens and hills; best in the yard with the tree.
//   The compitum has its own gods, the two Lares, and takes no other. The far version of a god is only four triangles; it may be left out.
// TINTS. [walls, roof, paint]: paint is the door leaves, the gable's ground (not on `tuscan`), the panels and gate of `sacellum`, the banners of `row`. Columns stay white.
// JOINS. `row` has blind party walls at u = +/-4.5 and the joined houses' own section (front 4.3, back -2.6, eaves 6.7): put it 0.05 m from any neighbour, as the other 9 m units; `flip` swaps door and altar.
// WALKING. Podiums, steps and rooms are closed: visitors stop at the foot of the steps or at the altar (`doors`). Every way there is 2.4 m clear, at the gate of `sacellum` too.
// GUILD. `row` suits a neighbourhood or crossroads club: its notice says the club is open again. Not builders: theirs was among the few guilds left open in 64 BC. The building itself is a guess.
//   `tuscan`: 2.5 m between the lowest step and the altar; its altar stands at the very front of the plot, so keep the street before it open.
const N = Math.PI
export const place = { tuscan: { god: [0, 1.2, -3.15], sign: [0, 5.86, 1.44] }, sacellum: { god: [0, 0.44, -3.2], sign: [0, 4.66, -1.22] }, row: { god: [0, 0.6, 2.0], sign: [0, 5.13, 4.48] } }
export const GODS = ['hercules', 'fortuna', 'mercury', 'silvanus']
export const housed = (piece, god, { x = 0, y = 0, z = 0, yaw = 0, flip = false, tints } = {}) => {
  const at = ([u, v, w]) => ({ x: x + w * Math.sin(yaw), y: y + v, z: z + w * Math.cos(yaw), yaw, flip }) // both stand on the middle line, so a flip doesn't move them
  return [{ piece, x, y, z, yaw, flip, tints }, { piece: god, ...at(place[piece].god) }, { piece: god + 'Sign', ...at(place[piece].sign) }]
}
const white = [0xf6ecd6, 0xffffff, 0x9c3024], cream = [0xf0dcb4, 0xf6e6dc, 0x2f6f80], straw = [0xe9cfa6, 0xffffff, 0x8a2f28], rose = [0xe2ab8c, 0xf2ddd0, 0x35607a], ochre = [0xdfb468, 0xffffff, 0x7c2a24], sand = [0xe6c08c, 0xffffff, 0x2f7f8c], pale = [0xf2e2c4, 0xf4e4d8, 0x4f6b3a]
const block = (x, z, w, d, to, from = 0) => [x, z, w, d, from, Math.max(to, 1.2)] // everything here is closed: at least 1.2 high, so nobody steps up on a low podium
const temple = [{ from: [0.55, 0.3, 1], aim: [0, 3.2, 0.4], fit: 13, wide: 28 }, { from: [0.06, 0.05, 1], aim: [0, 3.6, 0], fit: 10.5, wide: 22 }, { from: [-0.7, 0.5, -1], aim: [0, 3, -1], fit: 13.5, wide: 28 }]
const yard = [{ from: [0.4, 0.5, 1], aim: [0, 1.9, 0], fit: 13, wide: 26 }, { from: [0.05, 0.1, 1], aim: [0, 2.3, 0], fit: 10.5, wide: 22 }, { from: [-0.7, 0.55, -1], aim: [0, 2, 0], fit: 13.5, wide: 28 }]
const house = [{ from: [0.4, 0.22, 1], aim: [0, 3.5, 1], fit: 11.5, wide: 26 }, { from: [0.05, 0.05, 1], aim: [0, 2.9, 4], fit: 7.5, wide: 18 }, { from: [-0.6, 0.6, -1], aim: [0, 2.8, 0], fit: 12.5, wide: 26 }]
const cross = [{ from: [0.6, 0.28, 1], aim: [0, 2, 0], fit: 6, wide: 13 }, { from: [-0.8, 0.16, 0.5], aim: [0, 2, 0], fit: 5.6, wide: 12 }, { from: [0.5, 0.2, -1], aim: [0, 2, 0], fit: 6, wide: 13 }, { from: [0.05, 0.08, 1], aim: [0, 2.3, 0], fit: 4.4, wide: 10 }]
export default {
  r: 11,
  views: temple,
  kinds: [
    { name: 'An old temple, here for Fortuna', put: housed('tuscan', 'fortuna', { tints: white }), people: [[1.5, 4.6, 3.5], [-1.2, 7.7, 2.7]] },
    { name: 'A walled shrine, here for Hercules', views: yard, put: housed('sacellum', 'hercules', { tints: cream }), people: [[0.9, 3.9, 3.4], [2.2, 0.3, 3.6]] },
    { name: 'A guild’s shrine-house, for joined rows', views: house, put: housed('row', 'mercury', { tints: straw }), people: [[-0.6, 6.4, 3], [2.5, 6.6, 3.1]] },
    { name: 'A crossroads shrine, for the Lares', r: 6, views: cross, put: [{ piece: 'compitum', tints: white }], people: [[0.3, 3.2, 3], [-3.1, -0.8, 1.6]] },
    { name: 'Two altars and a holy tree', r: 7, views: [{ from: [0.2, 0.3, 1], aim: [0, 1.6, 0], fit: 9.5, wide: 16 }, { from: [0.25, 0.25, 1], aim: [3.2, 2.2, 0], fit: 5, wide: 11 }, { from: [-0.2, 0.3, 1], aim: [-2.6, 0.9, 0], fit: 4.6, wide: 10 }], put: [{ piece: 'altar', x: -3.6 }, { piece: 'altarRound', x: -1.2 }, { piece: 'tree', x: 2.6 }], people: [[-2.4, 1.7, 3.6], [0.7, 1.9, 2.4]] },
    { name: 'The four gods', r: 7, views: [{ from: [0, 0.1, 1], aim: [0, 1.75, 0], fit: 8.6, wide: 13 }, { from: [0.1, 0.05, 1], aim: [-1.95, 1.4, 0], fit: 4.2, wide: 9 }, { from: [-0.1, 0.05, 1], aim: [1.95, 1.4, 0], fit: 4.2, wide: 9 }], put: GODS.flatMap((g, i) => [{ piece: g, x: -3 + 2 * i }, { piece: g + 'Sign', x: -3 + 2 * i, y: 3.2 }]) },
    { name: 'In a row of houses and shops', r: 36, put: [{ of: 'vicus', piece: 'end', x: -33.4, flip: true, tints: pale }, { of: 'vicus', piece: 'plain', x: -21.3, tints: sand }, ...housed('row', 'hercules', { x: -10.7, tints: cream }), { of: 'thermopolium', piece: 'row', x: -1.65, tints: rose }, { of: 'vicus', piece: 'plain3', x: 8.95, tints: straw }, ...housed('row', 'silvanus', { x: 19.55, flip: true, tints: ochre }), { of: 'vicus', piece: 'plainb', x: 30.15, tints: white }],
      views: [{ from: [0.3, 0.2, 1], aim: [-2, 3.6, 0], fit: 40, wide: 74 }, { from: [-0.5, 0.14, 1], aim: [-10.7, 3.4, 2], fit: 16, wide: 34 }, { from: [0.45, 0.16, 1], aim: [19.5, 3.6, 2], fit: 16, wide: 34 }, { from: [-0.2, 0.7, -1], aim: [-2, 3, 0], fit: 42, wide: 78 }], people: [[-11, 6.6, 3], [-8, 7, 2.6], [-1.6, 6.4, 3], [19, 6.7, 3.2], [9, 7, 0.4]] },
    { name: 'At a street corner', r: 40, put: [{ of: 'vicus', piece: 'corner', x: -12, z: -11, tints: sand }, { of: 'vicus', piece: 'plain', x: -24.05, z: -11, tints: rose }, { of: 'vicus', piece: 'plainb', x: -12, z: -23.05, yaw: N / 2, tints: pale }, ...housed('tuscan', 'mercury', { x: 9, z: -13, tints: ochre }), { of: 'vicus', piece: 'end', x: 20.6, z: -11, tints: cream }, ...housed('sacellum', 'silvanus', { x: 13, z: 15, yaw: N, tints: straw }), { of: 'vicus', piece: 'plain3', x: -10, z: 16, yaw: N, tints: straw }, { piece: 'compitum', x: 0.6, z: 1.4, yaw: 0.35, tints: white }, { piece: 'tree', x: -4.6, z: 7.4 }, { piece: 'altar', x: 4.6, z: 5.8, yaw: N }],
      views: [{ from: [0.35, 0.3, 1], aim: [0, 2, -4], fit: 22, wide: 46 }, { from: [-0.12, 0.16, 1], aim: [2.4, 2.8, -3], fit: 13, wide: 30 }, { from: [-0.3, 0.4, -1], aim: [4, 2, 3], fit: 24, wide: 46 }], people: [[0.2, 4.7, 3], [-2.4, 1.2, 1.4], [6.2, -4.4, 3.5], [11.6, 9.4, 0.2], [-5, -3.4, 0.6], [4.8, 7.3, 3]] },
  ],
  signs: { row: [{ text: 'COLLEGIVM\nRESTITVTVM', x: 3.52, y: 2.68, z: 4.36, w: 1.4, h: 0.95, ink: '#8f2018', ground: '#fff4dc' }] },
  boxes: { // [u, v, width, depth, from, to, turn]
    tuscan: [block(0, -2.57, 7.4, 8.86, 1.2), block(0, 2.55, 5.85, 1.7, 1.2), block(0, -4.13, 6.5, 4.86, 7.2, 1.2), ...[-3.05, -1.22, 1.22, 3.05].map((x) => block(x, 1.25, 0.65, 0.65, 4.9, 1.2)), ...[-1, 1].map((s) => block(s * 3.05, -0.25, 0.65, 0.65, 4.9, 1.2)), block(0, -2.25, 8.6, 9.5, 7.3, 4.8), block(0, 6.2, 1.55, 1.12, 1.6)],
    sacellum: [block(0, -3.45, 5.1, 5.1, 0.44), block(0, -0.72, 2.5, 0.4, 0.44), block(0, -3.45, 4.8, 4.3, 5.7), ...[-1, 1].flatMap((s) => [block(s * 4.7, -0.1, 0.4, 11.5, 1.75), block(s * 3.15, 5.5, 2.95, 0.4, 1.75), block(s * 1.53, 5.5, 0.56, 0.56, 2.9), block(s * 3.7, -5.67, 1.9, 0.4, 1.75), block(s * 2.4, 5.25, 1.3, 0.14, 1.4)]), block(0, 2.3, 1.1, 0.78, 1.5), block(-3.1, 0.45, 1.7, 1.7, 3), block(4.25, 0.6, 0.55, 2.2, 0.6), block(4.22, 3.67, 0.5, 1.1, 1.2)],
    row: [block(0, -0.75, 9, 3.7, 8), block(-3.35, 2.7, 2.3, 3.2, 8), block(3.35, 2.7, 2.3, 3.2, 8), block(0, 2.7, 4.6, 3.2, 8, 4.35), block(0, 2.8, 4.4, 3.4, 0.6), block(0, 4.8, 3.95, 0.75, 0.6), block(0, 4.78, 5.7, 1, 6, 4.4), block(2.62, 5.08, 0.78, 0.62, 1.5), block(3.85, 4.54, 1.15, 0.46, 0.52), ...[-1, 1].map((s) => block(s * 4.38, -4.28, 0.24, 3.35, 2.2)), block(0, -5.83, 9, 0.24, 2.2), block(-2.93, -4.0, 2.7, 2.85, 3.4), block(3.65, -5.25, 0.95, 0.55, 1.1)],
    compitum: [block(0, -0.4, 3, 2.75, 1.04), block(0, 1.4, 2, 0.9, 1.04), block(0, -0.95, 2.4, 1.35, 3.4, 1.04), block(-1.04, 0.69, 0.4, 0.4, 3.1, 1.04), block(1.04, 0.69, 0.4, 0.4, 3.1, 1.04), block(0, -0.35, 3.3, 3, 4.4, 3), block(-1.72, -0.945, 0.48, 0.78, 1.4), block(1.72, -0.945, 0.48, 0.78, 1.4)],
    altar: [block(0, 0, 1.42, 1.14, 1.55)], altarRound: [block(0, 0, 1.35, 1.35, 1.2)], tree: [block(0, 0, 1.65, 1.65, 3), block(0, 1.12, 0.8, 0.52, 0.9)],
  },
  doors: { tuscan: [[0, 4.5], [0, 7.85]], sacellum: [[0, 0.7], [0, 3.85]], row: [[0, 6.3], [2.62, 6.45], [-3.5, 5.4]], compitum: [[0, 2.95], [-3, -0.95], [3, -0.95], [0, -2.95]], altar: [[0, 1.65]], altarRound: [[0, 1.75]], tree: [[0, 2.45]] }, // where a visitor stands: 1 m or more from anything solid
}
