// What makes each lot's trade plain (houses.js): the goods on its counter and beside it, its board, or in place of the
// shop a front door or a shrine. Drawn on the front wall's plane (z = 0 is the wall, the counter's opening is 3.4 m wide
// about x = 0, and its top is at 1.22 m from x = -1.6 to 0.65). Also the bridges over the gaps between two houses.
import { P, C, dim, pi, amphora, sack, lamp, washing, fleck, slope, ridge } from './kit/parts.js'
const TOP = 1.22, both = [-1, 1]
export const BOARD = { y: 2.99, h: 0.54, z: 0.86, w: 2.9 } // the painted board over the awning (the words: houses-view.js)
export const LOW = { y: 2.66, h: 0.44, z: 0.42, w: 2.7 } // ... and on a lintel, over a door or a shrine
const RED = 0x7e241b
function board(b, ground = RED) {
  const { y, h, z, w } = BOARD
  b.box(0, y, z, w, h, 0.07, ground, b.level ? 'fblrtd' : 'fb')
  if (!b.level) return
  b.box(0, y + h, z, w + 0.12, 0.08, 0.13, P.ochre, 'fblrtd')
  b.box(0, y - 0.07, z, w + 0.12, 0.07, 0.13, P.ochre, 'fblrtd')
  for (const s of both) {
    b.box(s * (w / 2 + 0.03), y, z, 0.07, h, 0.12, P.ochre, 'fblr')
    b.box(s * (w / 2 - 0.3), y + h - 0.02, z / 2, 0.07, 0.07, z, P.iron, 'lrtd')
    if (b.fine) b.limb([s * (w / 2 - 0.3), y + 0.05, 0.02], [s * (w / 2 - 0.3), y + 0.05, z - 0.03], 0.03, 0.03, P.iron, 4, false)
  }
}
const N = (b, near, mid) => (b.fine ? near : mid)
// A wicker basket, r wide, heaped with fill(i).
function basket(b, x, z, r, h, fill, n = 6, y = 0) {
  b.at(x, y, z, () => {
    b.lathe([[r * 0.78, 0], [r, h], [r * 0.9, h], [0, h * 0.8]], N(b, 8, 5), P.pale)
    if (b.fine) b.lathe([[r * 0.95, h * 0.45], [r * 0.99, h * 0.5], [r * 0.97, h * 0.62]], 8, P.oak)
    if (b.fine) for (let i = 0; i < n; i++) fill(i, r * 0.6 * Math.sin(i * 2.4) * (i ? 1 : 0), h * 0.95 + 0.05 * (i % 2), r * 0.6 * Math.cos(i * 2.4) * (i ? 1 : 0))
    else b.blob(0, h * 0.95, 0, r * 0.8, 0.16, r * 0.8, fill(), 5)
  })
}
const loaf = (b, x, y, z, r = 0.19) => {
  // The round loaf of Pompeii, scored into eight.
  b.at(x, y, z, () => {
    b.lathe([[r * 0.92, 0], [r, r * 0.3], [r * 0.7, r * 0.66], [0, r * 0.74]], b.fine ? 8 : 5, b.fine ? b.jit(0xd08a3c, 0.1) : 0xd08a3c)
    if (b.fine) for (let i = 0; i < 2; i++) b.box(0, r * 0.62, 0, r * 1.5, 0.035, 0.03, 0x96561f, 'fbt', (i * pi) / 2 + 0.4)
  }, fleck(x, z) * 2)
}
function bread(b) {
  board(b)
  if (!b.level) return
  for (let i = 0; i < N(b, 5, 3); i++) loaf(b, -1.35 + (i * 1.75) / N(b, 4, 2), TOP, -0.2 + 0.06 * (i % 2), 0.21)
  if (b.fine) for (let i = 0; i < 4; i++) loaf(b, -1.15 + i * 0.44, TOP, -0.56, 0.2), i < 3 && loaf(b, -0.93 + i * 0.44, TOP + 0.14, -0.5, 0.18)
  basket(b, -2.12, 0.62, 0.36, 0.5, (i, x, y, z) => (i === undefined ? 0xd08a3c : loaf(b, x, y, z, 0.17)))
  // A small hand mill of black lava, and a sack of flour.
  b.at(2.12, 0, 0.62, () => { b.lathe([[0.34, 0], [0.34, 0.34], [0.16, 0.36]], N(b, 9, 5), 0x5b5450); b.lathe([[0.18, 0.36], [0.3, 0.5], [0.3, 0.66], [0.1, 0.6]], N(b, 9, 5), 0x6b625c); if (b.fine) b.limb([0.2, 0.58, 0], [0.62, 0.62, 0.1], 0.03, 0.03, P.wood, 5) })
  sack(b, 2.1, 0, 1.12, 0.5, 0.7, P.linen)
}
function oil(b) {
  board(b, 0x4d5a24)
  if (!b.level) return
  for (let i = 0; i < N(b, 5, 3); i++) { const x = -1.38 + (i * 1.8) / N(b, 4, 2); b.at(x, TOP, -0.34, () => b.lathe([[0.1, 0], [0.2, 0.2], [0.16, 0.36], [0.06, 0.44], [0.1, 0.52]], N(b, 7, 4), i % 2 ? P.clayPale : P.clay)) }
  // Amphorae leaning on the wall, and a bowl of olives.
  for (const [x, z, t] of [[-2.2, 0.32, 0.1], [-1.88, 0.42, -0.12], [2.12, 0.34, 0.08], [2.4, 0.5, -0.08], [-2.08, 0.72, 0.05]].slice(0, N(b, 5, 3))) amphora(b, x, 0, z, 0.92, fleck(x) > 0.5 ? P.clay : P.clayPale, t)
  basket(b, 2.12, 1.05, 0.3, 0.36, (i, x, y, z) => (i === undefined ? 0x58632c : b.blob(x, y, z, 0.11, 0.09, 0.11, b.jit(i % 3 ? 0x5a672c : 0x3d2c38, 0.1), 5)), 9)
}
const fishy = (b, x, y, z, ry, s = 1, c = 0x7fa3b0) => b.at(x, y, z, () => {
  if (!b.fine) return b.blob(0, 0.06, 0, 0.3, 0.07, 0.1, c, 4)
  b.at(0, 0.07, 0, () => b.lathe([[0, -0.3], [0.07, -0.2], [0.105, -0.02], [0.06, 0.18], [0.025, 0.27]], 6, b.jit(c, 0.08)), 0, [1, 1, 0.75], 0, -pi / 2)
  b.both(() => b.tri([0.24, 0.07, 0], [0.42, 0.07, -0.12], [0.42, 0.07, 0.12], dim(c, 0.8)))
}, ry, s)
function fish(b) {
  board(b, 0x1c5468)
  if (!b.level) return
  b.box(-0.47, TOP, -0.38, 2.3, 0.05, 0.78, 0xdfe6e2, 'flrt')
  for (let i = 0; i < N(b, 7, 4); i++) fishy(b, -1.42 + (i * 1.86) / N(b, 6, 3), TOP + 0.05, -0.36 + 0.05 * (i % 2), 1.35 + 0.2 * (i % 3), 1.05, [0x7fa3b0, 0xc77a62, 0x9ab4b4][i % 3])
  basket(b, -2.12, 0.62, 0.4, 0.42, (i, x, y, z) => (i === undefined ? 0x8fb0b8 : fishy(b, x * 0.7, y, z * 0.7, i * 1.3, 0.8, [0x7fa3b0, 0x9ab4b4, 0xb98a78][i % 3])), 6)
  // A tub of live eels and a net on a peg.
  b.at(2.14, 0, 0.62, () => { b.lathe([[0.36, 0], [0.42, 0.52], [0.37, 0.52], [0.36, 0.44]], N(b, 10, 6), P.wood); b.lathe([[0.37, 0.44], [0, 0.44]], N(b, 10, 6), 0x3f8791); if (b.fine) for (const y of [0.1, 0.38]) b.lathe([[0.385 + y * 0.09, y], [0.4 + y * 0.09, y + 0.03], [0.39 + y * 0.09, y + 0.07]], 10, P.iron) })
  if (b.fine) { basket(b, 2.12, 1.16, 0.24, 0.2, (i, x, y, z) => b.blob(x, y, z, 0.07, 0.05, 0.09, b.jit(0x4d4650, 0.1), 4), 8) }
}
const bunch = (b, x, y, z, c, s = 1) => { b.blob(x, y, z, 0.12 * s, 0.24 * s, 0.12 * s, b.fine ? b.jit(c, 0.1) : c, N(b, 5, 4)); if (b.fine) b.box(x, y + 0.18 * s, z, 0.02, 0.3, 0.02, P.rope, 'fr') }
const POTTED = [0x7f9a48, 0x9a6f9c, 0x5f7d3a, 0xc8a13c]
function herbs(b) {
  board(b, 0x54315a)
  if (!b.level) return
  // Bundles drying under the lintel, pots on the counter and by the door.
  b.sway(0.02, () => { for (let i = 0; i < N(b, 7, 4); i++) bunch(b, -1.45 + (i * 2.9) / N(b, 6, 3), 2.42 - 0.08 * (i % 2), 0.02, POTTED[i % 4]) })
  for (let i = 0; i < N(b, 5, 3); i++) b.at(-1.38 + (i * 1.8) / N(b, 4, 2), TOP, -0.32, () => { b.lathe([[0.1, 0], [0.15, 0.2], [0, 0.18]], N(b, 7, 4), P.clay); b.blob(0, 0.32, 0, 0.17, 0.18, 0.17, POTTED[i % 4], N(b, 6, 4)) })
  for (const [x, z, s, i] of [[-2.15, 0.45, 1, 0], [-2.05, 1.0, 0.75, 1], [2.15, 0.45, 1.1, 2], [2.05, 1.05, 0.8, 3]].slice(0, N(b, 4, 4))) b.at(x, 0, z, () => { b.lathe([[0.17, 0], [0.28, 0.36], [0.24, 0.42], [0, 0.38]], N(b, 8, 4), P.clay); b.blob(0, 0.66, 0, 0.32, 0.34, 0.32, POTTED[i], N(b, 6, 4)); if (b.fine) for (let k = 0; k < 6; k++) b.blob(0.24 * Math.sin(k * 1.05), 0.74 + 0.1 * (k % 2), 0.24 * Math.cos(k * 1.05), 0.06, 0.06, 0.06, [0xe9c44a, 0xb68ad0, 0xf2efe0, 0xd86a50][i], 4) }, 0, s)
}
function tavern(b) {
  board(b, 0x8a3b1c)
  if (!b.level) return
  // The mouths of jars sunk in the counter, cups, and a bench and table outside.
  for (let i = 0; i < 3; i++) b.at(-1.28 + i * 0.68, TOP, -0.38, () => { b.lathe([[0.27, 0], [0.27, 0.05], [0.19, 0.05], [0.17, 0.015]], N(b, 10, 6), P.clayPale); b.lathe([[0.18, 0.02], [0, 0.02]], N(b, 10, 6), [0x5b1f26, 0x8a6a2e, 0x6d3a22][i]) })
  if (b.fine) for (let i = 0; i < 4; i++) b.at(-0.95 + i * 0.5, TOP, -0.08, () => b.lathe([[0.05, 0], [0.075, 0.12], [0.06, 0.12], [0, 0.03]], 6, i % 2 ? P.clay : 0xa8412a))
  if (b.fine) for (let i = 0; i < 5; i++) b.at(-1.3 + i * 0.62, 2.3, -0.1, () => { b.lathe([[0, 0], [0.11, 0.08], [0.09, 0.2], [0.05, 0.26], [0.07, 0.31]], 6, i % 2 ? P.clayPale : P.copper); b.box(0, 0.3, 0, 0.02, 0.2, 0.02, P.rope, 'fr') })
  b.at(2.15, 0, 0.78, () => { b.lathe([[0.2, 0], [0.06, 0.08], [0.06, 0.66]], N(b, 7, 4), P.wood); b.lathe([[0.36, 0.66], [0.38, 0.73], [0, 0.73]], N(b, 9, 6), P.pale); if (b.fine) { b.at(0.08, 0.73, 0.05, () => b.lathe([[0.08, 0], [0.12, 0.12], [0.06, 0.24], [0.08, 0.3]], 7, P.clay)); b.at(-0.16, 0.73, -0.08, () => b.lathe([[0.05, 0], [0.07, 0.1], [0, 0.03]], 6, 0xa8412a)) } })
  b.box(-2.15, 0.4, 0.75, 0.42, 0.09, 1.1, P.pale, 'fblrtd')
  for (const s of both) b.box(-2.15, 0, 0.75 + s * 0.42, 0.36, 0.4, 0.1, P.wood)
}
// A tenement: cloth on the counter, washing baskets, a notice of rooms to let.
function insula(b) {
  board(b, 0x2c5b61)
  if (!b.level) return
  const hues = [P.linen, 0xb5402c, 0x2f7f8c, 0xc9922f, 0x7c2f3a]
  for (let i = 0; i < N(b, 5, 4); i++) { const x = -1.38 + (i * 1.8) / N(b, 4, 3); for (let j = 0; j < N(b, 3 - (i % 2), 1); j++) b.box(x, TOP + j * 0.11, -0.36, 0.36, b.fine ? 0.1 : 0.26, 0.42, b.fine ? b.jit(hues[(i + j) % 5], 0.05) : hues[i % 5], 'flrt', b.fine ? (fleck(i, j) - 0.5) * 0.2 : 0) }
  basket(b, -2.12, 0.62, 0.38, 0.46, (i, x, y, z) => (i === undefined ? P.linen : b.blob(x, y, z, 0.17, 0.1, 0.15, hues[i % 2 ? 0 : 2], 5)), 5)
  b.at(2.12, 0, 0.55, () => { b.lathe([[0.17, 0], [0.27, 0.36], [0.23, 0.42], [0, 0.38]], N(b, 7, 4), P.clay); b.blob(0, 0.72, 0, 0.32, 0.38, 0.32, P.leaf, N(b, 6, 4)) })
}
const covered = (b, color, h = 3.02) => { // what stands in the opening instead of the shop
  b.box(0, 0, 0.06, 3.86, h, 0.12, color, 'flrt')
}
// A well-off family's front door: two leaves with bronze studs between half columns, benches for those who wait.
function domus(b) {
  covered(b, 0xe9d3a4)
  const w = 2.3, h = 2.5
  for (const s of both) {
    if (b.level) for (const [y, t] of [[0.12, 0.95], [1.05, 1.75], [1.85, 2.42]]) b.box((s * w) / 4, y, 0.16, w / 2 - 0.16, t - y, 0.08, b.fine ? b.jit(0x7b3d22, 0.05) : 0x7b3d22, 'flrt')
    if (b.fine) { for (const y of [1.0, 1.8]) for (let i = 0; i < 4; i++) b.blob((s * w) / 4 - 0.36 + i * 0.24, y, 0.2, 0.045, 0.045, 0.05, C.gold, 5); b.at(s * 0.2, 1.32, 0.24, () => b.lathe([[0.09, -0.02], [0.12, 0], [0.09, 0.03]], 8, C.gold), 0, 1, pi / 2) }
    // Half columns, painted red below.
    const X = s * 1.62
    if (b.level) { b.box(X, 0, 0.22, 0.52, 0.12, 0.44, P.travertine); b.at(X, 0.12, 0.2, () => b.lathe([[0.21, 0], [0.21, 0.08], [0.18, 0.12]], N(b, 10, 5), P.stucco)) ; b.at(X, 0.24, 0.2, () => b.lathe([[0.175, 0], [0.17, 0.9]], N(b, 10, 5), 0xa8321f)); b.at(X, 1.14, 0.2, () => b.lathe([[0.17, 0], [0.155, 1.24]], N(b, 10, 5), P.stucco)); b.at(X, 2.38, 0.2, () => b.lathe([[0.155, 0], [0.24, 0.1], [0.24, 0.16]], N(b, 10, 5), P.stucco)) }
    else b.box(X, 0, 0.2, 0.36, 2.54, 0.3, P.stucco, 'flr')
    if (b.level) { b.box(s * 2.45, 0, 0.42, 0.95, 0.42, 0.5, P.tufa); b.box(s * 2.45, 0.42, 0.42, 1.02, 0.09, 0.56, P.travertine) }
  }
  b.box(0, 0, 0.12, w, h, 0.1, 0x5f2c1a, 'f')
  if (b.level) b.box(0, 0, 0.3, w + 0.3, 0.14, 0.62, P.travertine)
  b.box(0, 2.56, 0.21, 3.98, 0.64, 0.42, 0xb0301f, b.level ? 'fblrtd' : 'ft')
  if (b.level) b.box(0, 3.2, 0.26, 4.16, 0.12, 0.6, P.travertine, 'fblrtd'), b.box(0, 2.5, 0.23, 4.04, 0.07, 0.48, P.travertine, 'flrd')
  if (b.fine) for (let i = 0; i < 8; i++) for (const s of both) b.blob(s * (0.18 + i * 0.2), 2.44 - 0.16 * Math.sin(((i % 4) / 4) * pi), 0.34, 0.12, 0.09, 0.09, b.jit(i % 3 ? P.leafDark : P.leaf, 0.1), 5) // laurel over the door
  lamp(b, 0, 2.2, 1.1, 3.6, 0, 2.6)
}
// A little shrine of the street: two columns, a gable, a god in a niche and an altar with a flame.
function shrine(b) {
  covered(b, 0xa8321f)
  if (b.level) b.box(0, 0, 0.5, 4.0, 0.16, 1.05, P.travertine), b.box(0, 0.16, 0.42, 3.7, 0.14, 0.82, P.travertine)
  else b.box(0, 0, 0.5, 4.0, 0.3, 1, P.travertine, 'flrt')
  for (const s of both) {
    const X = s * 1.52
    if (b.level) { b.box(X, 0.3, 0.55, 0.46, 0.1, 0.46, P.travertine); b.at(X, 0.4, 0.55, () => { b.lathe([[0.21, 0], [0.21, 0.07], [0.17, 0.12]], N(b, 10, 6), P.stucco); b.lathe([[0.165, 0.12], [0.16, 0.8]], N(b, 10, 6), P.ochre); b.lathe([[0.16, 0.8], [0.145, 1.98]], N(b, 10, 6), P.stucco); b.lathe([[0.145, 1.98], [0.23, 2.12], [0.23, 2.18]], N(b, 10, 6), P.stucco) }) }
    else b.box(X, 0.3, 0.55, 0.3, 2.28, 0.3, P.stucco, 'flr')
    if (b.level) b.box(s * 1.52, 0.3, 0.17, 0.36, 2.28, 0.1, P.ochre, 'flr')
  }
  b.box(0, 2.58, 0.42, 3.9, 0.6, 0.78, P.stucco, b.level ? 'fblrtd' : 'fd')
  // The gable, tiled.
  const G = 3.2, H = 0.86, W = 2.1, z1 = 0.88
  b.tri([-W, G, z1], [W, G, z1], [0, G + H, z1], 0x2f6f86)
  b.flag(2, () => { for (const s of both) b.both(() => b.quad([s * (W + 0.1), G, 0], [s * (W + 0.1), G, z1 + 0.12], [0, G + H + 0.06, z1 + 0.12], [0, G + H + 0.06, 0], 0xcf5935)) })
  if (b.level) { b.box(0, G - 0.04, 0.48, 2 * W + 0.24, 0.1, 0.98, P.travertine, 'fblrtd'); for (const s of both) b.limb([s * (W + 0.08), G + 0.06, z1 + 0.06], [0, G + H + 0.1, z1 + 0.06], 0.07, 0.07, P.travertine, N(b, 5, 3), false); b.at(0, G + 0.36, z1 + 0.01, () => b.lathe([[0.2, -0.02], [0.24, 0.02], [0, 0.05]], N(b, 10, 6), C.gold), 0, 1, pi / 2) }
  // The niche, blue, with the god in bronze.
  b.box(0, 0.8, 0.12, 1.34, 1.62, 0.04, 0x2f7285, 'f')
  if (b.level) { for (const s of both) b.box(s * 0.74, 0.74, 0.18, 0.14, 1.72, 0.12, P.ochre, 'flr'); b.box(0, 2.42, 0.18, 1.62, 0.14, 0.14, P.ochre, 'flrtd'); b.box(0, 0.3, 0.3, 1.3, 0.5, 0.34, P.travertine); b.at(0, 0.8, 0.32, () => { b.lathe([[0.2, 0], [0.16, 0.5], [0.24, 0.8], [0.1, 0.98]], N(b, 8, 5), 0x6f8f62); b.blob(0, 1.12, 0, 0.13, 0.16, 0.13, 0x6f8f62, N(b, 7, 4)); if (b.fine) { b.limb([-0.2, 0.78, 0], [-0.42, 1.1, 0.12], 0.05, 0.04, 0x6f8f62, 5); b.limb([0.2, 0.78, 0], [0.38, 0.5, 0.12], 0.05, 0.04, 0x6f8f62, 5); b.at(0.4, 0.46, 0.14, () => b.lathe([[0.02, 0], [0.12, 0.05], [0.1, 0.07]], 7, C.gold)) } }) }
  // The altar.
  b.at(0.98, 0.3, 0.72, () => { b.box(0, 0, 0, 0.44, 0.1, 0.4, P.travertine); b.box(0, 0.1, 0, 0.34, 0.5, 0.3, P.stucco); b.box(0, 0.6, 0, 0.46, 0.1, 0.42, P.travertine); if (b.level) b.lit(1.7, () => b.at(0, 0.7, 0, () => b.lathe([[0.07, 0], [0.09, 0.1], [0, 0.3]], N(b, 6, 4), C.flame))) })
  if (b.fine) for (let i = 0; i < 9; i++) b.blob(-1.36 + i * 0.34, 2.5 - 0.15 * Math.sin(((i % 4.5) / 4.5) * pi), 0.86, 0.1, 0.08, 0.08, b.jit(i % 3 ? P.leaf : 0xc8432c, 0.1), 5)
  lamp(b, 0.98, 1.3, 1.0, 4, 1, 3)
}
// Between two houses that stand close: a masonry arch across the gap high over the way, with a tiled top and a room's
// window; or a timber bridge with washing. Four metres wide here, stretched to the gap; x across it.
function arch(b) {
  const w = 4, d = 1.5, y0 = 4.5, y1 = 7.1, n = N(b, 8, b.level ? 5 : 3), rise = 0.95
  const Y = (t) => y0 + rise * Math.sin(Math.acos(Math.max(-1, Math.min(1, 1 - 2 * t))))
  for (let i = 0; i < n; i++) {
    const p = i / n, q = (i + 1) / n, X = (t) => -w / 2 + w * t
    b.flag(1, () => { b.quad([X(p), Y(p), d / 2], [X(q), Y(q), d / 2], [X(q), y1, d / 2], [X(p), y1, d / 2], P.plaster); b.quad([X(q), Y(q), -d / 2], [X(p), Y(p), -d / 2], [X(p), y1, -d / 2], [X(q), y1, -d / 2], P.plaster) })
    b.quad([X(p), Y(p), -d / 2], [X(q), Y(q), -d / 2], [X(q), Y(q), d / 2], [X(p), Y(p), d / 2], P.tufa, 0.8, 0.8, 0.8, 0.8)
    if (b.level) for (const s of both) { const Q = [[X(p), Y(p), s * (d / 2 + 0.06)], [X(q), Y(q), s * (d / 2 + 0.06)], [X(q), Y(q) + 0.3, s * (d / 2 + 0.06)], [X(p), Y(p) + 0.3, s * (d / 2 + 0.06)]]; b.quad(...(s > 0 ? Q : [Q[1], Q[0], Q[3], Q[2]]), b.jit(i % 2 ? 0xcdb088 : P.tufa, 0.05)) }
  }
  if (b.level) { for (const s of both) slope(b, (u, t, h) => [s * w * (u - 0.5), y1 - 0.06 + 0.56 * t + h, s * (d / 2 + 0.32) * (1 - t)], w, 1.2, { pitch: 0.62 }); ridge(b, [-w / 2, y1 + 0.58, 0], [w / 2, y1 + 0.58, 0], 0.15) }
  else b.flag(2, () => b.both(() => { for (const s of both) b.quad([-w / 2, y1 - 0.06, s * (d / 2 + 0.3)], [w / 2, y1 - 0.06, s * (d / 2 + 0.3)], [w / 2, y1 + 0.5, 0], [-w / 2, y1 + 0.5, 0], 0xcf5935) }))
  for (const s of both) {
    if (b.level) b.lit(1.7, () => b.box(0, 5.75, s * (d / 2 + 0.01), 0.62, 0.8, 0.04, 0x4c2a1c, s > 0 ? 'f' : 'b')), b.box(0, 6.55, s * (d / 2 + 0.05), 0.86, 0.12, 0.12, P.wood, 'fblrtd'), b.box(0, 5.63, s * (d / 2 + 0.05), 0.86, 0.12, 0.14, P.travertine, 'fblrtd')
    if (b.level) for (const t of both) b.box(t * 0.46, 5.75, s * (d / 2 + 0.05), 0.28, 0.8, 0.06, P.teal, 'fblr')
  }
}
function line(b) {
  const hues = [P.linen, 0xb5402c, 0x2f7f8c, 0xc9922f]
  washing(b, [-2, 6.3, 0.5], [2, 6.0, 0.5], [[0.2, 0.7, 0.9, hues[0], 1], [0.44, 0.62, 0.8, hues[1]], [0.72, 0.74, 0.95, hues[2], 1]], 0.12)
  washing(b, [-2, 5.4, -0.6], [2, 5.7, -0.6], [[0.28, 0.72, 0.8, hues[3]], [0.6, 0.7, 0.9, hues[0], 1]], 0.12)
}
export const pieces = { bread, oil, fish, herbs, tavern, insula, domus, shrine, arch, line }
