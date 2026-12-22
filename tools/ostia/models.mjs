// Ostia's buildings, ships and street furniture: one function each, drawn by tools/ostia/bake.mjs into ostia-town.js.
// Metres; the front looks along +z; the middle of the footprint is at 0, 0 (ostia.js gives the same width and depth).
// The evidence for what is built is at the top of ostia.js; colours and small fittings are guessed throughout.
import { atticBase, ionic, lionHead, brazier, hanging, gable, garland, oxSkull } from '../landmarks/kit.js'
import { P, C, dim, mix, pi, lamp, faces, face, shop, door, win, slit, walls, slope, ridge, pitched, lean, awning, band, wallLamp, stones, rowsOf, archway, spandrel, merlons, amphora, sack, hull, rope } from './parts.mjs'
const both = [-1, 1]
const range = (n) => Array.from({ length: n }, (_, i) => i)

// ------------------------------------------------------------------------------------------------ houses
function houseA(b) { // two floors, a shop below, an upper room jutting over the street (maenianum)
  const w = 14.4, d = 11.6, z = -0.9, F = z + d / 2
  walls(b, 0, z, w, d, 0, 4, P.plaster, { f: [shop(-4.1, 4.2, 0.12, 2.8, 0), door(0.4, 1.5, 0.12, 2.7), win(4.6, 1.7, 1, 1.1, P.teal)], b: [door(3, 1.2), win(-3, 1.9), win(0, 1.9)], l: [win(1, 1.9, 0.9, 1.1, P.teal), win(-3, 1.9)], r: [win(-2, 1.9), win(2.6, 1.9)] })
  walls(b, 0, z, w, d, 4, 7.4, P.plaster, { f: [win(-4.6, 4.9, 1, 1.3, P.teal), win(-1.9, 4.9, 1, 1.3, P.teal)], b: [win(-3, 5), win(0.5, 5), win(4, 5)], l: [win(-2, 5), win(2.4, 5)], r: [win(-2, 5, 0.9, 1.1, P.teal), win(2.4, 5, 0.9, 1.1, P.teal)] }, { socle: null })
  b.box(-1.6, 3.92, F + 0.06, w - 3, 0.16, 0.14, P.wood, 'fblrtd')
  // the jutting room, on brackets
  const J = [[3.6, 6.4]]
  for (const [x, W] of J) {
    walls(b, x, F + 0.55, W, 1.1, 4, 7.4, P.plaster, { f: [win(-1.7, 4.8, 1.2, 1.4), win(1.7, 4.8, 1.2, 1.4)] }, { socle: null, sides: 'frl' })
    b.box(x, 3.78, F + 0.55, W + 0.1, 0.24, 1.2, P.wood, 'fblrd')
    if (b.fine) for (let i = 0; i < 5; i++) { const X = x - W / 2 + 0.2 + (i * (W - 0.4)) / 4; b.limb([X, 2.95, F + 0.05], [X, 3.8, F + 1], 0.09, 0.09, P.wood, 5) }
    for (const s of both) b.box(x + s * (W / 2 - 0.05), 4, F + 1.1, 0.16, 3.4, 0.12, P.wood, 'flr')
  }
  band(b, 0, z, w + 0.02, d + 0.02, 6.86, 0.44, P.teal, C.gold, 'blr')
  pitched(b, 0, z + 0.2, w, d + 0.4, 7.4, { along: 'x' })
  b.at(3.6, 0, F + 0.2, () => pitched(b, 0, 0, 6.5, 2.2, 7.4, { along: 'z', rise: 0.36, out: 0.4, end: 0.5 }))
  awning(b, -4.1, F, 4.9, 3.5, 1.6)
  wallLamp(b, 1.75, 2.75, F)
  lamp(b, -4.1, 2.4, F - 0.7, 4, 0, 0)
  b.box(4.6, 0, F + 0.4, 2.2, 0.45, 0.55, P.travertine)
}
function houseB(b) { // a tall back and a low front with a terrace, a pergola and a stair outside
  const back = -3.6
  walls(b, 0, back, 14.4, 7.2, 0, 7.6, P.plaster, { f: [win(-4.6, 4.7, 1, 1.4, P.red), door(-1.4, 1.2, 4.02, 2.3), win(1.8, 4.7, 1, 1.4, P.red), win(5, 4.7, 1, 1.4, P.red)], b: [door(-3, 1.2), win(0.5, 1.9), win(4, 1.9), win(-4, 4.9), win(0, 4.9), win(4, 4.9)], l: [win(0, 1.9), win(0, 4.9, 1, 1.2, P.red)], r: [win(-1, 1.9), win(1.4, 4.9, 1, 1.2, P.red)] })
  walls(b, 1.1, 3.4, 12, 6.8, 0, 3.9, P.plaster, { f: [shop(-3.6, 3.6, 0.12, 2.7, 2), door(0, 1.4, 0.12, 2.6), shop(3.6, 3.6, 0.12, 2.7, 1)], l: [win(1, 1.8)], r: [win(-1.6, 1.8), win(1.8, 1.8)] }, { sides: 'flr' })
  // terrace, parapet, pergola
  b.box(1.1, 3.9, 3.4, 12.3, 0.16, 7.1, P.stucco, 'flrd')
  const n = b.fine ? 5 : 1
  for (let i = 0; i < n; i++) b.box(1.1 - 6 + (12 * (i + 0.5)) / n, 4.0, 3.4, 12 / n - 0.03, 0.07, 6.8, b.fine ? b.jit(0xd8a877, 0.08) : 0xd8a877, 't')
  b.flag(1, () => { b.box(1.1, 4.05, 6.66, 12, 0.8, 0.3, P.plaster); b.box(6.95, 4.05, 3.4, 0.3, 0.8, 6.8, P.plaster) })
  b.box(1.1, 4.85, 6.66, 12.2, 0.12, 0.44, P.stucco); b.box(6.95, 4.85, 3.4, 0.44, 0.12, 6.9, P.stucco)
  for (const x of [-3.9, 0.6, 5.1]) for (const z of [1.2, 5.8]) b.box(x, 4.06, z, 0.17, 2.5, 0.17, P.wood, 'fblr')
  for (const z of [1.2, 5.8]) b.box(0.6, 6.5, z, 10, 0.16, 0.16, P.wood)
  if (b.fine) for (let i = 0; i < 9; i++) b.box(-3.9 + i * 1.12, 6.64, 3.5, 0.1, 0.1, 5.6, P.wood)
  b.sway(0.03, () => { for (let i = 0; i < (b.fine ? 22 : 6); i++) b.blob(-3.8 + b.rand() * 8.8, 6.75, 1.2 + b.rand() * 4.6, 0.75 + b.rand() * 0.4, 0.26, 0.7, b.jit([P.leaf, P.leafDark, 0x8aa04a][i % 3], 0.12), b.fine ? 5 : 4) })
  // stair up the open side
  const S = b.fine ? 13 : 4
  for (let i = 0; i < S; i++) b.box(-6.15, 0, 6.6 - (6.5 * (i + 0.5)) / S, 1.7, (3.95 * (i + 1)) / S, 6.5 / S, b.fine ? b.jit(P.travertine, 0.05) : P.travertine, 'flrt')
  band(b, 0, back, 14.42, 7.22, 7.02, 0.46, P.red, P.stucco, 'fblr')
  pitched(b, 0, back, 14.4, 7.2, 7.6, { along: 'x' })
  awning(b, -2.5, 6.8, 4.2, 3.4, 1.5)
  awning(b, 4.7, 6.8, 4.2, 3.4, 1.5)
  wallLamp(b, 1.1, 2.9, 6.8)
  for (const x of [-2.5, 4.7]) lamp(b, x, 2.3, 6.1, 3.6, 0, 0)
  if (b.fine) for (const x of [-3, 2.4, 6]) { b.at(x, 4.07, 6.1, () => b.lathe([[0.16, 0], [0.26, 0.34], [0.22, 0.4], [0, 0.36]], 7, P.clay)); b.blob(x, 4.75, 6.1, 0.3, 0.34, 0.3, P.leaf, 5) }
}
function houseC(b) { // a small gabled house, its workroom open to the street
  walls(b, 0, -0.3, 9.4, 8, 0, 4.4, P.plaster, { f: [shop(-2.1, 3.5, 0.12, 2.6, 4), door(2.3, 1.2, 0.12, 2.4)], b: [win(-2, 1.9), door(2, 1.1)], l: [win(-1.8, 1.9, 0.9, 1, P.ochre), win(1.8, 1.9, 0.9, 1, P.ochre)], r: [win(-1.6, 1.9, 0.9, 1, P.ochre)] }, { socle: P.navy })
  pitched(b, 0, -0.3, 9.4, 8, 4.4, { along: 'z', rise: 0.4, vent: false })
  // loft window in the gable
  b.lit(1.4, () => b.box(0, 4.75, 3.66, 1.1, 0.95, 0.1, 0x5e3320, 'f'))
  for (const s of both) b.box(s * 0.72, 4.7, 3.7, 0.36, 1.05, 0.1, P.ochre)
  b.box(0, 5.72, 3.72, 1.5, 0.13, 0.2, P.wood)
  b.box(0, 4.32, 3.78, 9.4, 0.18, 0.14, P.wood)
  awning(b, -2.1, 3.7, 4, 3.3, 0.9, 0.35, false)
  wallLamp(b, 0.75, 2.6, 3.7)
  lamp(b, -2.1, 2.2, 3, 3.4, 0, 0)
  amphora(b, 3.75, 0, 3.98, 0.95); amphora(b, 4.2, 0, 4, 0.9, P.clayPale)
}
function houseD(b) { // narrow and tall: a workshop below, two rooms over it, a wooden balcony on the street
  const w = 9.4, d = 7.6, z = -0.5, F = z + d / 2
  walls(b, 0, z, w, d, 0, 3.6, P.plaster, { f: [shop(2.2, 3.6, 0.12, 2.6, 3), door(-2.6, 1.3, 0.12, 2.4, P.stucco)], b: [win(-2, 1.9), door(2, 1.1)], l: [win(0, 1.9, 0.9, 1, P.teal)], r: [win(1, 1.9, 0.9, 1, P.teal)] }, { socle: P.red })
  walls(b, 0, z, w, d, 3.6, 6.6, P.plaster, { f: [door(-2.6, 1.1, 3.75, 2.1, P.stucco), win(0.2, 4.5, 1, 1.2, P.teal), win(2.9, 4.5, 1, 1.2, P.teal)], b: [win(-2, 4.5), win(2, 4.5)], l: [win(-1.6, 4.5, 1, 1.1, P.teal), win(1.6, 4.5, 1, 1.1, P.teal)], r: [win(-1.6, 4.5, 1, 1.1, P.teal), win(1.6, 4.5, 1, 1.1, P.teal)] }, { socle: null })
  b.box(-1.2, 3.55, F + 0.55, 6.6, 0.16, 1.2, P.wood, 'fblrtd')
  for (const x of [-4.4, -2.2, 0, 2]) { b.box(x, 3.7, F + 1.08, 0.11, 0.95, 0.11, P.wood, 'fblr'); if (b.fine) b.limb([x, 2.9, F + 0.05], [x, 3.6, F + 0.95], 0.08, 0.08, P.wood, 5) }
  b.box(-1.2, 4.62, F + 1.08, 6.5, 0.1, 0.14, P.wood)
  if (b.fine) for (let i = 0; i < 17; i++) b.box(-4.3 + i * 0.39, 3.7, F + 1.08, 0.05, 0.92, 0.05, P.pale, 'fblr')
  b.sway(0.05, () => { for (const [x, c, W] of [[-1.1, 0xc23a28, 1.1], [0.9, P.linen, 0.8]]) b.both(() => b.quad([x - W / 2, 3.75, F + 1.17], [x + W / 2, 3.75, F + 1.17], [x + W / 2, 4.74, F + 1.16], [x - W / 2, 4.74, F + 1.16], c)) })
  band(b, 0, z, w + 0.02, d + 0.02, 6.12, 0.42, P.ochre, P.red)
  pitched(b, 0, z, w, d, 6.6, { along: 'x', rise: 0.42, out: 0.75 })
  wallLamp(b, -1.6, 2.6, F); lamp(b, 2.2, 2.3, F - 0.7, 3.6, 0, 0)
}
function yard(b) { // a back yard: a low wall, a lean-to with a hutch, jars, wood, a line of herbs
  for (const [x, z, w, d] of [[0, -3.3, 9, 0.35], [-4.3, 0, 0.35, 6.9], [4.3, 0, 0.35, 6.9], [-2.9, 3.3, 3.1, 0.35], [2.9, 3.3, 3.1, 0.35]]) { b.flag(1, () => b.box(x, 0, z, w, 1.35, d, P.plaster, 'fblr')); b.box(x, 0, z, w + 0.06, 0.45, d + 0.06, P.wine, 'fblr'); b.box(x, 1.35, z, w + 0.18, 0.13, d + 0.2, 0xcf6a40) }
  for (const s of both) b.box(s * 1.35, 0, 3.3, 0.42, 1.75, 0.46, P.travertine)
  for (const x of [-3.9, -0.7]) b.box(x, 0, -0.9, 0.16, 2, 0.16, P.wood, 'fblr')
  b.at(-2.3, 0, -2.05, () => slope(b, (u, s, h) => [2 * (2 * u - 1), 2 + 0.5 * s + h, 1.45 - 2.6 * s], 4, 2.6))
  b.box(-3, 0, -2.4, 1.6, 0.9, 1, P.pale); if (b.fine) for (let i = 0; i < 5; i++) b.box(-3.6 + i * 0.3, 0.12, -1.88, 0.05, 0.66, 0.05, P.wood)
  for (let i = 0; i < 3; i++) amphora(b, 1.1 + i * 0.55, 0, -2.8, 0.95, b.jit(P.clay, 0.1))
  if (b.fine) for (let r = 0; r < 2; r++) for (let i = 0; i < 5 - r; i++) b.limb([3.1, 0.18 + r * 0.32, -2.4 + (i + r / 2) * 0.38], [4, 0.18 + r * 0.32, -2.4 + (i + r / 2) * 0.38], 0.17, 0.16, b.jit(P.pale, 0.14), 6)
  else b.box(3.5, 0, -1.6, 0.9, 0.6, 1.9, P.pale)
  b.sway(0.04, () => { b.limb([-3, 0, 1.6], [-2.9, 1.9, 1.6], 0.16, 0.12, 0x9a7a5a, 5); b.blob(-2.9, 2.7, 1.6, 1.35, 1, 1.25, b.jit(0x7f9640, 0.1), 7); if (b.fine) b.blob(-2.1, 2.3, 2, 0.8, 0.6, 0.8, 0x6a8338, 6) })
  b.sway(0.02, () => { for (let i = 0; i < 5; i++) b.blob(3.3, 0.22, 0 + i * 0.62, 0.32, 0.26, 0.3, b.jit([P.leaf, 0x8c9950][i % 2], 0.12), 5) })
  b.lathe([[0.42, 0], [0.4, 0.55], [0.46, 0.6], [0.36, 0.6], [0.34, 0.48], [0, 0.48]], b.fine ? 8 : 5, [P.tufa, P.tufa, P.tufa, P.tufa, 0x24505a])
}
function domus(b) { // an atrium house: shops and a tall door on the street, the hall's roof open in the middle, a garden behind
  const front = 12, H = 5.2, z0 = 1.6, D = 20.6 // the block from z −8.7 to 11.9; the garden behind it
  walls(b, 0, z0, 26.6, D, 0, H, P.plaster, {
    f: [shop(-10.2, 4.2, 0.12, 2.8, 1), shop(-5.2, 4.2, 0.12, 2.8, 0), shop(5.2, 4.2, 0.12, 2.8, 3), shop(10.2, 4.2, 0.12, 2.8, 2), { ...door(0, 2.3, 0.3, 3.5, P.stucco) }],
    l: [win(-7, 2.4), win(-2, 2.4), win(3, 2.4)], r: [win(-6, 2.4), win(0, 2.4), win(5, 2.4)], b: [door(0, 1.8)],
  })
  const F = z0 + D / 2
  // the great door: pilasters, gilt capitals, a small pediment
  for (const s of both) { b.box(s * 1.85, 0, F + 0.12, 0.6, 4.1, 0.3, P.stucco, 'flr'); b.box(s * 1.85, 4.1, F + 0.16, 0.8, 0.26, 0.4, C.gold, 'flrtd'); b.box(s * 1.85, 0, F + 0.2, 0.76, 0.3, 0.44, P.travertine) }
  b.box(0, 4.36, F + 0.2, 4.9, 0.42, 0.46, P.red); b.box(0, 4.78, F + 0.22, 5.2, 0.14, 0.62, P.stucco, 'fblrtd')
  b.tri([-2.6, 4.92, F + 0.4], [2.6, 4.92, F + 0.4], [0, 5.95, F + 0.4], P.teal)
  for (const s of both) b.both(() => b.quad([s * 2.75, 4.9, F + 0.5], [0, 6, F + 0.5], [0, 6.22, F + 0.5], [s * 2.95, 5.02, F + 0.5], P.stucco)), b.both(() => b.quad([s * 2.95, 5.02, F + 0.5], [0, 6.22, F + 0.5], [0, 6.22, F - 0.3], [s * 2.95, 5.02, F - 0.3], P.stucco))
  b.box(0, 0, F + 0.35, 3.4, 0.22, 0.5, P.travertine)
  // front range: a pitched roof; behind it the hall, four slopes falling inwards to the opening
  pitched(b, 0, F - 2.5, 26.6, 5, H, { along: 'x', rise: 0.42 })
  const hx = 7.6, hz0 = -7.6, hz1 = 6.4, mid = (hz0 + hz1) / 2, oh = 7, hx2 = 2, hz2 = 2.3
  walls(b, 0, mid, hx * 2, hz1 - hz0, H, oh, P.plaster, { b: [win(-3, 5.7, 0.9, 0.8), win(3, 5.7, 0.9, 0.8)] }, { socle: null })
  band(b, 0, mid, hx * 2 + 0.02, hz1 - hz0 + 0.02, oh - 0.5, 0.42, P.wine, C.gold)
  const inY = oh - 1.15, zz = (hz1 - hz0) / 2
  for (const s of both) {
    // tiles falling towards the middle: trapezia
    slope(b, (u, t, h) => { const W = hx2 + (hx - hx2) * t; return [s * (W * (1 - 2 * u)) * -1, inY + (oh + 0.35 - inY) * t + h, mid - s * (hz2 + (zz - hz2) * t)] }, 13, zz - hz2)
    slope(b, (u, t, h) => { const W = hz2 + (zz - hz2) * t; return [s * (hx2 + (hx - hx2) * t), inY + (oh + 0.35 - inY) * t + h, mid + s * (W * (1 - 2 * u))] }, 12, hx - hx2)
    b.box(s * (hx2 - 0.05), inY - 0.3, mid, 0.2, 0.3, hz2 * 2, P.wood, 'fblrtd'); b.box(0, inY - 0.3, mid + s * (hz2 - 0.05), hx2 * 2, 0.3, 0.2, P.wood, 'fblrtd')
    b.box(s * (hx + 0.05), oh, mid, 0.34, 0.5, zz * 2 + 0.4, P.stucco); b.box(0, oh, mid + s * (zz + 0.05), hx * 2 + 0.4, 0.5, 0.34, P.stucco)
    // side rooms' lean-to roofs
    b.at(s * 10.5, 0, mid, () => lean(b, 0, 0, hz1 - hz0, 5.7, H, 0.26, { sides: false }), (s * pi) / 2)
  }
  b.box(0, 0.1, mid, 3.4, 0.35, 3.8, P.travertine); b.box(0, 0.45, mid, 2.8, 0.03, 3.2, P.teal, 't')
  // garden court: a wall, columns inside it, a few trees over the top
  const gz = -10.35
  walls(b, 0, gz, 26.6, 3.3, 0, 2.9, P.plaster, { b: [door(5, 1.2)] }, { sides: 'blr' })
  b.quad([-13.3, 0.12, gz + 1.65], [13.3, 0.12, gz + 1.65], [13.3, 0.12, gz - 1.65], [-13.3, 0.12, gz - 1.65], 0x7d8a45)
  b.box(0, 2.9, gz - 1.5, 26.9, 0.16, 0.56, 0xd9683c); for (const s of both) b.box(s * 13.15, 2.9, gz, 0.56, 0.16, 3.4, 0xd9683c)
  b.sway(0.05, () => { for (const [x, r] of [[-9, 1.5], [-3.4, 1.2], [2.6, 1.35], [9.4, 1.6]]) { b.limb([x, 0, gz + 0.2], [x, 2.6, gz + 0.2], 0.16, 0.11, P.wood, 5); b.blob(x, 3.5, gz + 0.2, r, r * 0.85, r * 0.9, b.jit(P.leaf, 0.12), 7); if (b.fine) b.blob(x + 0.8, 3, gz + 0.3, r * 0.6, r * 0.5, r * 0.6, P.leafDark, 6) } })
  for (const [x, w] of [[-10.2, 4.7], [-5.2, 4.7], [5.2, 4.7], [10.2, 4.7]]) awning(b, x, F, w - 0.2, 3.45, 1.35, 0.5, x < -6 || x > 6)
  for (const s of both) wallLamp(b, s * 2.55, 3, F)
  for (const x of [-10.2, -5.2, 5.2, 10.2]) lamp(b, x, 2.4, F - 0.8, 3.6, 0, 0)
  lamp(b, 0, 2.6, mid, 6, 0, 0)
}
function tabernae(b) { // five shops under one roof, a loft over each
  const w = 20.6, d = 6, z = -0.7, F = z + d / 2, bay = w / 5
  const X = (i) => -w / 2 + bay * (i + 0.5)
  walls(b, 0, z, w, d, 0, 4.6, P.plaster, { f: range(5).flatMap((i) => [shop(X(i), 3.1, 0.12, 2.6, [2, 1, 0, 3, 4][i]), win(X(i), 3.45, 0.9, 0.7)]) }, { sides: 'flrb', socle: P.wine })
  for (let i = 0; i <= 5; i++) { b.box(-w / 2 + bay * i, 0, F + 0.06, 0.62, 4.6, 0.22, P.tufa, 'flr'); b.box(-w / 2 + bay * i, 3.0, F + 0.1, 0.78, 0.2, 0.32, P.travertine) }
  b.box(0, 4.4, F + 0.1, w + 0.3, 0.2, 0.3, P.wood, 'flrd')
  lean(b, 0, z, w, d, 4.6, 0.3)
  // No two fronts alike: a striped awning, a plain one let down low, a tiled pent roof, wares hung out, boards propped open.
  awning(b, X(0), F, 3.5, 3.35, 1.7, 0.6)
  b.at(X(1), 0, F, () => { slope(b, (u, s, h) => [1.75 * (2 * u - 1), 3.05 + 0.4 * s + h, 1.05 - 1.05 * s], 3.5, 1.15); for (const s of both) b.limb([s * 1.6, 2.3, 0], [s * 1.6, 3, 0.95], 0.06, 0.06, P.wood, 4) })
  b.at(X(2), 0, F, () => { b.box(0, 2.95, 0.34, 3.4, 0.08, 0.08, P.wood); for (let i = 0; i < 7; i++) b.sway(0.03, () => { const x = -1.45 + i * 0.48; b.blob(x, 2.55 - (i % 3) * 0.12, 0.34, 0.12, 0.26, 0.12, [0x8a3a2a, 0xe0a13a, 0x6f8a3c][i % 3], 5) }) })
  awning(b, X(3), F, 3.7, 3.2, 1.25, 0.95)
  b.at(X(4), 0, F, () => { for (const s of both) b.at(s * 1.66, 0.1, 0.05, () => { b.box(s * 0.4, 0, 0.16, 0.8, 2.6, 0.07, 0x9a5a34, 'fblr'); for (const y of [0.5, 1.9]) b.box(s * 0.4, y, 0.21, 0.74, 0.12, 0.05, P.oak, 'f') }, s * -0.5); b.box(0.1, 0, 1, 2, 0.5, 0.6, P.pale); for (let i = 0; i < 4; i++) b.blob(-0.6 + i * 0.44, 0.6, 1, 0.19, 0.14, 0.2, b.jit(P.rope, 0.12), 6) })
  for (const i of [1, 3]) wallLamp(b, X(i) - bay / 2, 2.75, F + 0.05)
  for (let i = 0; i < 5; i++) lamp(b, X(i), 2.3, F - 0.8, 3.4, 0, 0)
}
function tavern(b) { // two counters on the corner, a gallery over them
  const w = 19, d = 12.4, z = -1, F = z + d / 2
  walls(b, 0, z, w, d, 0, 4, P.plaster, { f: [shop(-6.4, 4.4, 0.12, 2.9, 1), door(-2.6, 1.6, 0.12, 2.8, P.red), shop(1.6, 4.6, 0.12, 2.9, 2), shop(6.9, 3.4, 0.12, 2.9, 0)], r: [shop(-3.4, 4, 0.12, 2.9, 1), win(1.6, 1.9), win(4.4, 1.9)], l: [win(-3, 1.9), win(1, 1.9)], b: [door(0, 1.3), win(-4, 1.9), win(4, 1.9)] }, { socle: P.navy })
  walls(b, 0, z - 1.4, w, d - 2.8, 4, 7.7, P.plaster, { f: [door(-6.6, 1.1, 4.1, 2.3), win(-3.8, 5, 1, 1.3, P.red), door(-1, 1.1, 4.1, 2.3), win(1.8, 5, 1, 1.3, P.red), door(4.4, 1.1, 4.1, 2.3), win(7.2, 5, 1, 1.3, P.red)], r: [win(-2, 5, 1, 1.3, P.red), win(2, 5, 1, 1.3, P.red)], l: [win(-2, 5), win(2, 5)], b: [win(-5, 5), win(0, 5), win(5, 5)] }, { socle: null })
  // the gallery: a floor on beams, posts, a rail with crossed bars, its own tiled roof
  const gz = F - 0.55
  b.box(0, 3.86, gz + 0.3, w + 0.3, 0.24, 3.5, P.wood, 'fblrtd')
  for (let i = 0; i < 7; i++) { const x = -w / 2 + 0.2 + (i * (w - 0.4)) / 6; b.box(x, 4.1, F + 0.62, 0.17, 2.6, 0.17, P.wood, 'fblr'); if (b.fine && i < 6) { const e = (w - 0.4) / 6; b.both(() => { b.limb([x, 4.2, F + 0.62], [x + e, 5.05, F + 0.62], 0.04, 0.04, P.pale, 4); b.limb([x, 5.05, F + 0.62], [x + e, 4.2, F + 0.62], 0.04, 0.04, P.pale, 4) }) } }
  b.box(0, 5.08, F + 0.62, w, 0.12, 0.16, P.wood); b.box(0, 6.7, F + 0.62, w + 0.2, 0.2, 0.2, P.wood)
  b.at(0, 0, 0, () => slope(b, (u, s, h) => [(w / 2 + 0.4) * (2 * u - 1), 6.75 + 0.95 * s + h, F + 1.15 - 3.6 * s], w + 0.8, 3.7))
  band(b, 0, z - 1.4, w + 0.02, d - 2.78, 7.12, 0.46, P.navy, C.gold, 'blr')
  pitched(b, 0, z - 1.4, w, d - 2.8, 7.7, { along: 'x' })
  // the side counter's awning, jars sunk in the front counters, benches
  b.at(w / 2, 0, z + 3.4, () => awning(b, 0, 0, 4.6, 3.5, 0.9, 0.4, false), pi / 2)
  if (b.fine) {
    for (const x of [-6.6, 1.3]) for (let i = 0; i < 3; i++) b.at(x - 1 + i * 0.95, 1.22, F + 0.02, () => b.lathe([[0.27, 0], [0.27, 0.05], [0.19, 0.05], [0.17, -0.02], [0, -0.02]], 9, [P.clay, P.clay, P.clay, C.dark]))
    for (const [x, W] of [[-6.8, 3.4], [7.4, 2.6]]) { b.box(x, 0.42, 6.7, W, 0.1, 0.5, P.pale, 'fblrtd'); for (const s of both) b.box(x + s * (W / 2 - 0.2), 0, 6.7, 0.12, 0.42, 0.42, P.wood) }
    for (const x of [-8.6, 3.95]) amphora(b, x, 0, F + 0.35, 1)
    for (let i = 0; i < 5; i++) b.blob(-3.6 + 0.5 * i, 3.55, F + 0.25, 0.14, 0.24, 0.14, [0x8a3a2a, 0xb5653f][i % 2], 5)
  }
  for (const x of [-4, -0.95, 4.6]) wallLamp(b, x, 2.85, F)
  for (const x of [-6.4, 1.6, 6.9]) lamp(b, x, 2.5, F - 0.8, 4.4, 0, 0)
  for (const x of [-6, 0.4, 6.2]) { b.at(x, 6.62, F + 0.2, () => hanging(b, 0.9, 0.9)); lamp(b, x, 5.7, F + 0.2, 3.4, 1, 0) }
  lamp(b, w / 2 - 0.7, 2.4, z + 3.4, 3, 0, 0)
}
function bakery(b) { // mills in an open front, the oven's dome beside them
  walls(b, -2.6, -1.4, 10, 9.6, 0, 4.6, P.plaster, { b: [win(-2, 2), win(2, 2)], l: [win(0, 2)], f: [{ ...shop(-2.6, 3.8, 0.12, 2.7, 0) }, door(1.6, 1.4)] }, { socle: P.wine })
  pitched(b, -2.6, -1.4, 10, 9.6, 4.6, { along: 'z', rise: 0.38 })
  // oven under its own roof
  b.at(5.1, 0, -2.2, () => {
    b.box(0, 0, 0, 4.8, 1.2, 6, P.tufa); b.lathe([[2.25, 1.2], [2.15, 2], [1.6, 2.8], [0.7, 3.25], [0.35, 3.3], [0.35, 4.3], [0.45, 4.4], [0, 4.4]], b.fine ? 12 : 7, [0xb96a45, 0xb96a45, 0xa65a3a, 0xa65a3a, P.tufa, P.tufa, P.tufa])
    b.box(0, 1.2, 2.3, 2.3, 1.7, 1.2, P.tufa); b.lit(1.5, () => b.box(0, 1.35, 2.92, 1.2, 0.95, 0.06, [0.9, 0.2, 0.03], 'f')); b.box(0, 2.35, 2.95, 1.7, 0.2, 0.3, P.travertine)
    for (const s of both) b.box(s * 0.72, 1.2, 2.95, 0.24, 1.2, 0.3, P.travertine)
  })
  lamp(b, 5.1, 1.9, 1.6, 4.5, 1, 3.6)
  // two hourglass mills in the yard, and firewood
  for (const x of [-5.6, -1.4]) b.at(x, 0, 5, () => { b.lathe([[0.95, 0], [0.95, 0.4], [0.7, 0.42], [0.35, 1], [0.62, 1.55], [0.5, 1.55], [0, 1.3]], b.fine ? 9 : 6, [P.tufaDark, P.tufa, 0x6e625a, 0x7a6d63, 0x6e625a, 0x54463c]); b.box(0, 0.95, 0, 2.3, 0.12, 0.12, P.wood, 'fblrtd') })
  if (b.fine) for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) b.limb([3.6 + (i + r / 2) * 0.42, 0.2 + r * 0.34, 3.2], [3.6 + (i + r / 2) * 0.42, 0.2 + r * 0.34, 5.6], 0.19, 0.18, b.jit(P.pale, 0.15), 6)
  else b.box(4.5, 0, 4.4, 2, 0.9, 2.4, P.pale)
  awning(b, -5.2, 3.4, 4.2, 3.4, 1.2, 0.5, false)
  wallLamp(b, -2.6, 2.7, 3.4); lamp(b, -5.2, 2.3, 2.6, 3.6, 0, 0)
}
function fullery(b) { // treading vats in front, dyed cloth drying on the flat roof
  walls(b, 0, -1.4, 17.4, 11, 0, 4.8, P.plaster, { f: [shop(-5.4, 4.6, 0.12, 2.9, 3), door(-0.8, 1.6), win(2.8, 1.9, 1.1, 1.2, P.teal), win(6, 1.9, 1.1, 1.2, P.teal)], b: [win(-5, 2.2), win(0, 2.2), door(5, 1.3)], l: [win(-2, 2.2), win(2, 2.2)], r: [win(-2, 2.2), win(2, 2.2)] }, { socle: P.teal })
  b.box(0, 4.8, -1.4, 17.7, 0.2, 11.3, P.stucco, 'fblrd')
  for (let i = 0; i < 4; i++) b.box(-6.5 + i * 4.35, 4.93, -1.4, 4.3, 0.08, 11, b.jit(0xd8a877, 0.08), 't')
  b.flag(1, () => { for (const s of both) { b.box(s * 8.55, 5, -1.4, 0.3, 0.75, 11, P.plaster); b.box(0, 5, -1.4 + s * 5.35, 17.4, 0.75, 0.3, P.plaster) } })
  for (let j = 0; j < 3; j++) {
    const z = -5 + j * 3.4
    for (const s of both) b.box(s * 6.6, 5, z, 0.16, 2.3, 0.16, P.wood, 'fblr')
    b.box(0, 7.2, z, 13.4, 0.08, 0.08, P.wood)
    b.sway(0.06, () => { for (let i = 0; i < 5; i++) { const c = [0xc23a28, 0xf2e3c0, 0x2b8290, 0xe0a13a, 0x7a3560, 0xf2e3c0][(i + j * 2) % 6], x = -5.2 + i * 2.6; b.both(() => { const m = b.fine ? 3 : 1; for (let k = 0; k < m; k++) b.quad([x - 1.1, 7.18 - (1.75 * (k + 1)) / m, z + 0.1 * Math.sin(k + 1)], [x + 1.1, 7.18 - (1.75 * (k + 1)) / m, z + 0.1 * Math.sin(k + 1.6)], [x + 1.1, 7.18 - (1.75 * k) / m, z + (k ? 0.1 * Math.sin(k + 0.6) : 0)], [x - 1.1, 7.18 - (1.75 * k) / m, z + (k ? 0.1 * Math.sin(k) : 0)], b.jit(c, 0.05)) }) } })
  }
  for (let i = 0; i < 3; i++) b.at(1.4 + i * 2.6, 0, 5.4, () => { b.box(0, 0, 0, 2.2, 0.75, 1.9, P.tufa); b.box(0, 0.6, 0, 1.8, 0.17, 1.5, [0x9fc7c0, 0xc7564a, 0x3f7f98][i], 't') })
  awning(b, -5.4, 4.1, 5, 3.55, 1.5); wallLamp(b, 0.7, 2.8, 4.1); lamp(b, -5.4, 2.4, 3.3, 3.8, 0, 0)
}
function smithy(b) { // an open forge under a tiled roof on posts, bars of metal by the wall
  walls(b, 0, -2.6, 13.4, 4.2, 0, 4.2, P.plaster, { f: [door(-4.6, 1.3)], b: [win(-3, 2), win(3, 2)] }, { socle: 0x54463c })
  pitched(b, 0, 0, 13.4, 9.4, 4.2, { along: 'x', rise: 0.4, tag: 1 })
  for (const x of [-6.4, -2.1, 2.1, 6.4]) { b.box(x, 0, 4.3, 0.34, 4.3, 0.34, P.wood, 'fblr'); b.box(x, 0, 4.3, 0.6, 0.35, 0.6, P.travertine) }
  b.box(0, 4.1, 4.3, 13.4, 0.3, 0.34, P.wood, 'fblrd')
  b.box(3.4, 0, -0.4 + 0.3, 3, 1.05, 1.8, P.tufa); b.lit(1.7, () => { b.box(3.4, 1.05, 0, 1.7, 0.16, 1, [1.1, 0.28, 0.04], 'fblrt'); if (b.fine) for (let i = 0; i < 4; i++) b.at(2.9 + i * 0.35, 1.15, 0, () => b.lathe([[0.12, 0], [0.16, 0.16], [0, 0.55]], 5, [C.ember, C.flame])) })
  b.at(3.4, 0, -0.35, () => b.lathe([[1.2, 2.3], [0.5, 3.6], [0.42, 6.8], [0, 6.8]], b.fine ? 8 : 5, P.tufa, 0, 2 * pi, pi / 8))
  b.at(0.2, 0, 1.7, () => { b.lathe([[0.42, 0], [0.38, 0.7]], 7, P.wood); b.box(0, 0.7, 0, 1, 0.3, 0.42, P.iron); b.box(0.62, 0.8, 0, 0.4, 0.14, 0.2, P.iron) })
  b.box(-4.2, 0, 1.2, 2.6, 0.9, 1, P.pale); if (b.fine) for (let i = 0; i < 6; i++) b.box(-5.2 + i * 0.4, 0.9, 1.2, 0.22, 0.14, 0.8, [P.iron, P.copper, 0xc8c0b0][i % 3])
  b.box(6, 0, 1.4, 0.8, 0.8, 2, 0x5a4b40)
  lamp(b, 3.4, 1.9, 0.6, 7, 1, 4.6); wallLamp(b, -3, 2.7, -0.5)
}
function kiln(b) { // a potter's yard: a domed kiln and a drying shed
  b.at(-2.8, 0, -0.6, () => { b.lathe([[2.9, 0], [2.8, 1.6], [2.3, 2.9], [1.3, 3.7], [0.8, 3.8], [0.7, 4.7], [0, 4.7]], b.fine ? 12 : 8, [0xb06a48, 0xb96f4c, 0xa8603f, 0x9c5638, P.tufa, 0x3a241c]); b.box(0, 0, 2.6, 1.9, 1.7, 1.2, P.tufa); b.lit(1.5, () => b.box(0, 0.1, 3.22, 1, 1, 0.05, [1, 0.24, 0.03], 'f')) })
  for (const x of [1.6, 5.4]) for (const z of [-3.6, 3]) b.box(x, 0, z, 0.24, 3.4, 0.24, P.wood, 'fblr')
  b.at(3.5, 0, -0.3, () => pitched(b, 0, 0, 4, 6.8, 3.4, { along: 'z', rise: 0.36, vent: false }))
  for (let j = 0; j < 2; j++) { b.box(3.5, 0.8 + j * 1.1, -0.6, 3, 0.09, 5.4, P.pale, 'fblrtd'); for (let i = 0; i < (b.fine ? 8 : 2); i++) amphora(b, 2.6 + (i % 2) * 1.6, 0.89 + j * 1.1, -2.8 + (i >> 1) * 1.4, 0.72, b.jit(P.clayPale, 0.1)) }
  lamp(b, -2.8, 0.9, 3.4, 5, 1, 4)
}
function hut(b) { // reed and driftwood
  walls(b, 0, 0, 6.2, 4.8, 0, 2.2, 0xc7a268, { f: [door(-1.2, 1.2, 0, 1.8)], l: [win(0, 1, 0.7, 0.6)] }, { socle: null })
  if (b.fine) for (let i = 0; i < 13; i++) b.limb([-3.1 + i * 0.52, 0, 2.44], [-3.1 + i * 0.52, 2.2, 2.44], 0.05, 0.05, b.jit(0xa8834c, 0.15), 4)
  for (const s of both) { const m = b.fine ? 7 : 2; for (let i = 0; i < m; i++) for (let j = 0; j < 2; j++) { const x0 = -3.6 + (7.2 * i) / m, x1 = x0 + 7.2 / m + 0.05, y = (t) => 1.95 + 2.3 * t + (b.fine ? 0.12 * ((i + j) % 2) : 0), z = (t) => s * 3.1 * (1 - t); b.both(() => b.quad([x0, y(j / 2), z(j / 2)], [x1, y(j / 2), z(j / 2)], [x1, y((j + 1) / 2) + 0.1, z((j + 1) / 2)], [x0, y((j + 1) / 2) + 0.1, z((j + 1) / 2)], b.jit(P.reed, 0.16), 0.75, 0.75, 1.05, 1.05)) } }
  for (const s of both) b.both(() => b.tri([s * 3.1, 2.1, -2.5], [s * 3.1, 2.1, 2.5], [s * 3.1, 4.1, 0], 0xb98f55))
  b.limb([-3.8, 4.3, 0], [3.8, 4.3, 0], 0.16, 0.16, 0x9a7f44, 5)
  if (b.fine) { b.box(1.6, 0, 2.55, 1.5, 0.5, 0.4, P.pale); for (let i = 0; i < 3; i++) amphora(b, 2.7, 0, 2.0 + i * 0.01, 0.8) }
  wallLamp(b, 0, 1.75, 2.42, 0.9)
}

// ------------------------------------------------------------------------------------------------ warehouses and the grain office
const TUFA = { color: P.tufa, vary: 0.09, joint: 0.05, sunk: 0.045, rough: 0.02, jointShade: 0.6 }
function store(b, W, D, eave, { bays, gables = 2, gate = true, tint = P.plaster }) {
  const F = D / 2 - 0.5, w = W - 1, d = D - 1, e = w / bays, plinth = 0.7
  // tufa blocks below, plaster above, a pilaster at each bay
  const mid = (bays - 1) / 2, X = (i) => -w / 2 + e * (i + 0.5)
  const holesF = range(bays).filter((i) => !(gate && i === mid)).map((i) => [X(i) - 1.15, X(i) + 1.15, plinth, 3.6])
  if (gate) holesF.push([-1.9, 1.9, plinth, 5.4])
  const F4 = faces(0, 0, w, d), low = rowsOf(plinth, 3.6, 0.72), o = { ...TUFA }
  b.box(0, 0, 0, W, plinth, D, P.travertine, 'fblrt')
  if (b.fine) for (const [x, z, a, c] of [[0, D / 2, W, 0], [0, -D / 2, W, pi], [W / 2, 0, D, pi / 2], [-W / 2, 0, D, -pi / 2]]) for (let i = 1, n = Math.round(a / 1.8); i < n; i++) b.at(x, 0, z, () => b.box(-a / 2 + (a * i) / n, 0.02, 0, 0.05, plinth - 0.06, 0.02, dim(P.travertine, 0.55), 'f'), c)
  stones(b, F4.f, low, 1.5, o, holesF)
  stones(b, F4.b, rowsOf(plinth, 3.6, 0.95), 2.2, { ...o, plain: true }, range(bays).filter((i) => i % 2).map((i) => [X(i) - 1.1, X(i) + 1.1, plinth, 3.6]))
  stones(b, F4.l, rowsOf(plinth, 3.6, 0.95), 2.2, { ...o, plain: true }); stones(b, F4.r, rowsOf(plinth, 3.6, 0.95), 2.2, { ...o, plain: true })
  const high = range(bays).filter((i) => !(gate && Math.abs(i - mid) < 0.6)).map((i) => slit(X(i), eave - 2, 0.62, 1.1)), side = range(Math.round(d / 5)).map((i, _, a) => slit(-d / 2 + ((i + 0.5) * d) / a.length, eave - 2, 0.62, 1.1))
  walls(b, 0, 0, w, d, 3.6, eave, tint, { f: high, b: range(bays).map((i) => slit(X(i), eave - 2, 0.62, 1.1)), l: side, r: side }, { socle: null })
  // doors: heavy, barred, up a step off the quay
  for (const i of range(bays)) {
    if (!(gate && i === mid)) leaf(b, X(i), plinth, F, 2.3, 2.9)
    if (i % 2) leaf(b, -X(i), plinth, -F, 2.2, 2.9, pi)
  }
  for (let i = 0; i <= bays; i++) for (const s of both) if (!(gate && s > 0 && Math.abs(i - bays / 2) < 0.6)) { b.box(-w / 2 + e * i, plinth, s * (F + 0.1), 0.7, eave - plinth - 0.3, 0.34, b.fine ? b.jit(P.tufa, 0.05) : P.tufa, 'fblr'); b.box(-w / 2 + e * i, eave - 0.34, s * (F + 0.12), 0.9, 0.24, 0.46, P.travertine) }
  band(b, 0, 0, w + 0.04, d + 0.04, eave - 0.62, 0.5, P.wine, C.gold, 'fblr', 1.1)
  b.frame([[0.05, eave - 0.12, 0.7], [0.4, eave], [0.4, eave + 0.16], [0, eave + 0.2]], -w / 2, w / 2, -d / 2, d / 2, P.stucco, 5)
  for (let g = 0; g < gables; g++) pitched(b, 0, -d / 2 + (d / gables) * (g + 0.5), w, d / gables, eave + 0.14, { along: 'x', rise: 0.38, out: gables > 1 ? 0.35 : 0.8, pitch: 0.95, row: 1.5, color: P.plaster })
  if (gate) { // the great gate, under a pediment of its own
    const G = F + 0.42, h = 3.5
    for (const s of both) { b.box(s * 2.5, plinth, F + 0.2, 1.2, 5.6, 0.7, P.travertine, 'flr'); b.box(s * 2.5, 6.3, F + 0.25, 1.45, 0.3, 0.9, C.gold) }
    spandrel(b, 0, 1.95, plinth, 1.9, 2.8, 6.4, G - 0.1, 1, P.stucco, 0.5)
    archway(b, 0, plinth, 1.9, 2.8, F - 0.1, G, { ring: 0.55, n: 9 })
    for (const s of both) b.box(s * 0.94, plinth, F + 0.02, 1.86, 4.9, 0.12, 0x8d4a2b, 'f')
    if (b.fine) for (const s of both) for (const y of [1, 2, 3]) { b.box(s * 0.94, plinth + y - 0.2, F + 0.1, 1.7, 0.16, 0.08, P.iron); b.box(s * 0.22, plinth + 1.5, F + 0.14, 0.12, 0.5, 0.1, C.gold) }
    b.box(0, 6.6, F + 0.3, 6.6, 0.75, 1.1, P.red, 'flr'); b.box(0, 7.35, F + 0.35, 7.1, 0.2, 1.4, P.stucco, 'flrtd')
    b.tri([-3.4, 7.55, F + 0.8], [3.4, 7.55, F + 0.8], [0, 9.15, F + 0.8], P.teal)
    for (const s of both) { b.both(() => { b.quad([s * 3.6, 7.5, F + 1], [0, 9.2, F + 1], [0, 9.5, F + 1], [s * 3.9, 7.62, F + 1], P.stucco); b.quad([s * 3.9, 7.62, F + 1], [0, 9.5, F + 1], [0, 9.5, F - 1.6], [s * 3.9, 7.62, F - 1.6], 0xd9683c) }) }
    if (b.fine) { b.at(0, 8.15, F + 0.82, () => modiusSeal(b)); b.at(0, 9.4, F + 0.9, () => b.palmette(1, 0.95, 0.12, C.gold, 5, true, P.red)) }
    // steps
    for (let i = 0; i < 4; i++) b.box(0, 0, F + 0.7 - i * 0.05, 4.6, plinth - i * 0.0 - 0.02, 0.4, P.travertine, 'flrt')
    for (const s of both) { b.at(s * 3.6, plinth, F + 0.32, () => 0); wallLamp(b, s * 2.5, 3.9, F + 0.5) }
  }
  for (const i of [1, bays - 2]) wallLamp(b, X(i) + e / 2, 3.1, F + 0.2)
}
const modiusSeal = (b) => { b.relief(range(10).map((i) => [Math.cos((i * pi) / 5) * 0.52, Math.sin((i * pi) / 5) * 0.52]), 0.12, C.gold, 0.85); for (const x of [-0.18, 0, 0.18]) b.box(x, -0.3, 0.12, 0.08, 0.6, 0.06, P.red, 'f') } // three ears of wheat
function leaf(b, x, y, z, w, h, turn = 0) {
  b.at(x, y, z, () => {
    b.box(0, 0, -0.16, w, h, 0.1, P.oak, 'f'); b.box(0, h, 0.02, w + 0.7, 0.36, 0.34, P.wood)
    if (!b.fine) return
    for (const s of both) { b.box(s * w * 0.25, 0.05, -0.06, w * 0.46, h - 0.1, 0.08, s < 0 ? 0x96502e : 0x8b4828, 'flrt'); for (const t of [0.14, 0.5, 0.86]) b.box(s * w * 0.25, h * t - 0.07, 0, w * 0.44, 0.14, 0.06, P.iron) }
    b.box(0, h * 0.62, 0.06, w * 0.7, 0.16, 0.1, P.pale)
    for (const s of both) b.box(s * (w / 2 + 0.1), 0, -0.05, 0.2, h, 0.24, P.travertine)
  }, turn)
}
function horrea(b) { store(b, 46, 26, 6.6, { bays: 7, gables: 2 }) }
function horreaSmall(b) { store(b, 40, 22, 6, { bays: 7, gables: 1 }) }
function magazzini(b) { // the block behind the pillared walk
  const w = 41.4, d = 19.2, H = 7.2
  walls(b, 0, 0, w, d, 0, H, P.plaster, { f: [...range(7).map((i) => shop(-w / 2 + (w * (i + 0.5)) / 7, 3.6, 0.12, 2.9, i))], b: range(5).map((i) => slit(-16 + i * 8, 4.8, 0.7, 1.1)), l: range(3).map((i) => slit(-6 + i * 6, 4.8, 0.7, 1.1)), r: range(3).map((i) => slit(-6 + i * 6, 4.8, 0.7, 1.1)) }, { socle: P.wine })
  if (b.fine) for (const x of [-10, 0, 10]) leaf(b, x, 0, -d / 2 - 0.02, 2.4, 3, pi)
  band(b, 0, 0, w + 0.04, d + 0.04, H - 0.66, 0.5, P.teal, C.gold, 'fblr', 1)
  pitched(b, 0, 0, w, d, H, { along: 'x', rise: 0.3, pitch: 0.95, row: 1.5 })
  for (const i of [0, 2, 4, 6]) lamp(b, -w / 2 + (w * (i + 0.5)) / 7, 2.5, d / 2 - 0.7, 4, 0, 0)
}
// A walk on square tufa pillars. d deep; its back leans on the building behind.
function walk(b, w, d, H, n, front, colour) {
  const X = (i) => (i / (n - 1) - 0.5) * (w - 1), z = d / 2 - 0.5
  for (let i = 0; i < n; i++) {
    b.box(X(i), 0, z, 1, 0.34, 1, P.travertine)
    if (b.fine) for (let j = 0; j < 6; j++) b.box(X(i), 0.34 + (j * (H - 0.9)) / 6, z, 0.78 - (j % 2) * 0.02, (H - 0.9) / 6 - 0.03, 0.78 - (j % 2) * 0.02, b.jit(colour ?? P.tufa, 0.07), 'fblrt')
    else b.box(X(i), 0.34, z, 0.76, H - 0.9, 0.76, colour ?? P.tufa, 'fblr')
    b.box(X(i), H - 0.56, z, 1.06, 0.2, 1.06, P.travertine, 'fblrtd'); b.box(X(i), H - 0.36, z, 0.9, 0.1, 0.9, C.gold, 'fblr')
  }
  b.box(0, H - 0.26, z, w, 0.62, 0.72, front, 'fblrd'); b.box(0, H + 0.36, z + 0.02, w + 0.3, 0.14, 0.95, P.stucco, 'fblrtd')
  if (b.fine) for (let i = 0, m = Math.round(w / 1.1); i < m; i++) { const x = -w / 2 + ((i + 0.5) * w) / m; b.at(x, H + 0.05, z + 0.37, () => b.relief([[0, -0.17], [0.17, 0], [0, 0.17], [-0.17, 0]], 0.05, C.gold)) }
  const rise = 0.3, e = w / 2 + 0.35
  slope(b, (u, s, h) => [e * (2 * u - 1), H + 0.5 + rise * (d + 0.5) * s + h, d / 2 + 0.5 - (d + 0.5) * s], 2 * e, d + 0.5)
  if (b.fine) for (let i = 0; i < n * 2 - 1; i++) b.at((i / (n * 2 - 2) - 0.5) * (w - 1), H + 0.42 + (rise * d) / 2, 0, () => b.box(0, 0, 0, 0.16, 0.18, d + 0.4, P.wood, 'flrd'), 0, 1, Math.atan(rise))
  for (const s of both) b.flag(1, () => { const T = [[(s * w) / 2, H + 0.36, d / 2 - 0.2], [(s * w) / 2, H + 0.36, -d / 2], [(s * w) / 2, H + 0.4 + rise * d, -d / 2]]; b.both(() => b.tri(...T, P.plaster)) })
}
function storesPorch(b) { walk(b, 42, 4.2, 4.3, 10, P.red); for (const i of [1, 3, 5, 7]) { const x = ((i + 0.5) / 9 - 0.5) * 41; b.at(x, 4.4, 0.2, () => hanging(b, 1.3, 1)); lamp(b, x, 3.1, 0.2, 5, 1, 4) } }
function officePorch(b) {
  walk(b, 26, 4, 4.7, 6, P.teal, P.stucco)
  // a pediment over the middle way
  b.tri([-3.4, 5.2, 2], [3.4, 5.2, 2], [0, 7, 2], P.red)
  for (const s of both) b.both(() => { b.quad([s * 3.5, 5.14, 2.15], [0, 7, 2.15], [0, 7.34, 2.15], [s * 3.95, 5.26, 2.15], P.stucco); b.quad([s * 3.95, 5.26, 2.15], [0, 7.34, 2.15], [0, 7.34, -1.9], [s * 3.95, 5.26, -1.9], 0xd9683c) })
  if (b.fine) { b.at(0, 5.85, 2.02, () => modiusSeal(b)); b.at(0, 7.3, 2.05, () => b.palmette(1.1, 1, 0.12, C.gold, 7, true, P.red)); for (const s of both) b.at(s * 3.8, 5.3, 2.05, () => b.palmette(0.7, 0.65, 0.1, C.gold, 5, true, P.red)) }
  for (const x of [-7.6, 0, 7.6]) { b.at(x, 4.8, 0.2, () => hanging(b, 1.4, 1.1)); lamp(b, x, 3.4, 0.2, 5.5, 1, 4.4) }
}
function office(b) { // the quaestor's grain office
  const w = 25.4, d = 13.6, H = 7.6
  walls(b, 0, 0, w, d, 0, H, P.plaster, { f: [{ ...door(0, 2.6, 0.15, 3.8, P.stucco) }, { u0: -9.8, u1: -4.6, v0: 0.15, v1: 3.1, kind: 'shop', goods: 4 }, { u0: 4.6, u1: 9.8, v0: 0.15, v1: 3.1, kind: 'shop', goods: 1 }, win(-9, 5.6, 1.1, 1.2), win(9, 5.6, 1.1, 1.2)], b: [win(-8, 5, 1, 1.2, P.teal), win(0, 5, 1, 1.2, P.teal), win(8, 5, 1, 1.2, P.teal), door(0, 1.5), win(-8, 2, 1, 1.2), win(8, 2, 1, 1.2)], l: [win(-3, 2.2, 1, 1.2), win(3, 2.2, 1, 1.2), win(-3, 5, 1, 1.2, P.teal), win(3, 5, 1, 1.2, P.teal)], r: [win(-3, 2.2, 1, 1.2), win(3, 2.2, 1, 1.2), win(-3, 5, 1, 1.2, P.teal), win(3, 5, 1, 1.2, P.teal)] }, { socle: P.red, sh: 1.3 })
  for (const s of both) for (const t of both) { b.box(s * (w / 2 - 0.3), 0, t * (d / 2 - 0.3), 0.9, H - 0.6, 0.9, P.stucco, 'fblr'); b.box(s * (w / 2 - 0.3), H - 0.9, t * (d / 2 - 0.3), 1.1, 0.3, 1.1, C.gold) }
  band(b, 0, 0, w + 0.04, d + 0.04, H - 0.62, 0.56, P.teal, C.gold, 'fblr', 0.9)
  b.frame([[0.05, H - 0.06, 0.7], [0.45, H + 0.06], [0.45, H + 0.24], [0, H + 0.28]], -w / 2, w / 2, -d / 2, d / 2, P.stucco, 5)
  pitched(b, 0, 0, w, d, H + 0.2, { along: 'x', rise: 0.36, out: 0.85 })
  for (const x of [-7.2, 0, 7.2]) lamp(b, x, 2.6, d / 2 - 0.8, 4.5, 0, 0)
}

// ------------------------------------------------------------------------------------------------ temples
// n columns across, `side` free ones behind each corner, half-columns along the cella after that. H: column height.
function temple(b, { X, bay, H, base, n, free, cella, field, sky, steps = 9, stairW, order = 'ionic', wallCol = P.stucco, colour = P.stucco, frieze = 'garland', lite = false, cheeks = true, seg = 12, blockLen = 1.8 }) {
  const k = H / 8.23, Z1 = 0, zc = -free * bay, Z0 = zc - cella, top = base + H, r = 0.475 * k * (order === 'doric' ? 1.12 : 1), r1 = r * 0.85
  const E = X + 0.86 * k, front = Z1 + 0.86 * k
  const st = P.travertine, W = stairW ?? E - (cheeks ? 1 : 0)
  // podium with moulded foot and cap
  if (base > 0.3) {
    const foot = [[0.24, 0, 0.8], [0.24, 0.18], [0.1, 0.32, 0.9], [0, 0.38, 0.75]], cap = [[0, base - 0.36, 0.7], [0.18, base - 0.24], [0.18, base - 0.06], [0.14, base]]
    if (b.fine) { b.frame(foot, -E, E, Z0 - 0.86 * k, front, st, 2, 'blrf'); b.frame(cap, -E, E, Z0 - 0.86 * k, front, st, 2, 'blrf') }
    const m = faces(0, (Z0 - 0.86 * k + front) / 2, 2 * E, front - Z0 + 0.86 * k)
    for (const q of 'fblr') stones(b, m[q], rowsOf(b.fine ? 0.38 : 0, b.fine ? base - 0.36 : base, 0.6), blockLen, { color: st, vary: 0.06, joint: 0.05, sunk: 0.04, plain: !b.fine })
    const nx = b.fine ? 5 : 1, nz = b.fine ? 8 : 1
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) b.quad([-E + (2 * E * i) / nx, base, Z0 - 0.86 * k + ((front - Z0 + 0.86 * k) * (j + 1)) / nz], [-E + (2 * E * (i + 1)) / nx, base, Z0 - 0.86 * k + ((front - Z0 + 0.86 * k) * (j + 1)) / nz], [-E + (2 * E * (i + 1)) / nx, base, Z0 - 0.86 * k + ((front - Z0 + 0.86 * k) * j) / nz], [-E + (2 * E * i) / nx, base, Z0 - 0.86 * k + ((front - Z0 + 0.86 * k) * j) / nz], b.fine ? b.jit(0xf0d6aa, 0.05) : 0xf0d6aa)
    const S = b.fine ? steps : 3, T = steps * 0.34
    for (let i = 0; i < S; i++) b.box(0, 0, front + T - ((i + 0.5) * T) / S, 2 * W, (base * (i + 1)) / (S + (b.fine ? 0 : 0)), T / S + 0.01, b.fine ? b.jit(i % 2 ? 0xf3dcb4 : 0xe9cd9f, 0.03) : 0xe9cd9f, 'flrt')
    if (cheeks) for (const s of both) { b.box(s * (W + 0.5), 0, front + T / 2, 1, base, T + 0.1, st, 'flrt'); b.box(s * (W + 0.5), base - 0.02, front + T / 2, 1.16, 0.16, T + 0.24, P.stucco) }
  }
  const column = (x, z, ry, kind) => b.at(x, base, z, () => {
    const wall = kind === 'wall', a0 = wall ? -pi / 2 : 0, a1 = wall ? pi / 2 : 2 * pi
    if (!b.fine) { b.lathe([[r * 1.3, 0], [r * 1.05, 0.4 * k], [r1, H - 0.5 * k], [r1 * 1.5, H - 0.3 * k], [r1 * 1.5, H]], wall ? 4 : 7, colour, a0, a1); return }
    if (order === 'doric') {
      b.shaft(r, r1, H - 0.75 * k, seg, colour, { a0, a1, rings: 1, deep: 0.1, sharp: true })
      b.lathe([[r1, H - 0.75 * k, 0.8], [r1 * 1.05, H - 0.62 * k], [r1 * 1.5, H - 0.32 * k]], seg, colour, a0, a1); b.box(0, H - 0.32 * k, wall ? r * 0.5 : 0, r1 * 3.2, 0.32 * k, wall ? r1 * 1.8 : r1 * 3.2, colour, 'fblrtd')
      b.lathe([[r1 * 1.02, H - 0.84 * k], [r1 * 1.1, H - 0.78 * k]], seg, C.gold, a0, a1)
      return
    }
    if (lite || (wall && order === 'ionic')) { // small columns: scored, not cut, with plain scrolls
      const m = 5, h0 = 0.4 * k, h1 = H - r1 * 1.5
      b.box(0, 0, 0, r * 2.7, h0 * 0.4, r * 2.7, colour); b.lathe([[r * 1.3, h0 * 0.4], [r * 1.05, h0]], 8, colour, a0, a1)
      const w = (a1 - a0) / (wall ? m : 2 * m)
      for (let i = 0; i < (wall ? m : 2 * m); i++) { b.lathe([[r, h0], [r1, h1]], 1, colour, a0 + i * w, a0 + (i + 0.62) * w); b.lathe([[r * 0.93, h0, 0.66], [r1 * 0.93, h1, 0.66]], 1, colour, a0 + (i + 0.62) * w, a0 + (i + 1) * w) }
      b.lathe([[r1 * 1.08, h1 - 0.03], [r1 * 1.25, h1 + r1 * 0.5]], 8, C.gold, a0, a1)
      const Z = r1 * 1.15
      for (const s of both) for (const f of wall ? [1] : both) b.at(s * r1 * 1.25, h1 + r1 * 0.75, f * Z, () => b.relief(Array.from({ length: 7 }, (_, i) => [Math.cos((i * 2 * pi) / 7) * r1 * 0.66, Math.sin((i * 2 * pi) / 7) * r1 * 0.66]), r1 * 0.2, colour, 0.6, 0.75), f > 0 ? 0 : pi)
      b.box(0, h1 + r1 * 0.72, wall ? Z / 2 : 0, r1 * 2.5, r1 * 0.5, wall ? Z : 2 * Z, colour, 'fblrd'); b.box(0, h1 + r1 * 1.2, wall ? Z / 2 : 0, r1 * 3, r1 * 0.3, wall ? Z + 0.1 : 2 * Z + 0.1, colour, 'fblrtd')
      return
    }
    atticBase(b, r, 0.46 * k, colour, { n: wall ? 6 : seg, a0, a1 })
    b.at(0, 0.46 * k, 0, () => b.shaft(r, r1, H - 0.46 * k - r1 * 1.26, seg, colour, { a0, a1, rings: 1 }))
    b.at(0, H - r1 * 1.26, 0, () => ionic(b, r1, colour, C.gold, kind))
  }, ry)
  for (let i = 0; i < n; i++) { const x = -X + (2 * X * i) / (n - 1), edge = i === 0 || i === n - 1; column(x, Z1, edge && i === 0 ? -pi / 2 : 0, edge && order === 'ionic' ? 'corner' : 'free') }
  for (const s of both) for (let i = 1; i < free; i++) column(s * X, Z1 - i * bay, (s * pi) / 2, 'free')
  const half = Math.max(1, Math.round(cella / bay))
  for (const s of both) for (let i = 0; i <= half; i++) column(s * X, zc - (cella * i) / half, (s * pi) / 2, 'wall')
  if (b.fine) for (let i = 1; i < n - 1; i++) column(-X + (2 * X * i) / (n - 1), Z0, pi, 'wall')
  // the room: smooth stucco scored like masonry, a tall red door ajar
  const F4 = faces(0, (zc + Z0) / 2, 2 * X, cella), rows = rowsOf(base, top, 0.75), dw = Math.min(1.15, X * 0.3), dh = Math.min(H * 0.62, 5)
  const so = { plain: lite, color: wallCol, vary: 0.03, joint: 0.04, sunk: 0.03, jointShade: 0.8 }
  const doorHole = [-dw, dw, base, rows.reduce((a, y) => (Math.abs(y - base - dh) < Math.abs(a - base - dh) ? y : a), rows[1])]
  stones(b, F4.f, rows, blockLen, so, [doorHole])
  for (const q of 'blr') stones(b, F4[q], rows, blockLen, so)
  if (b.fine) {
    const t = doorHole[3], zi = zc - 2.2
    b.quad([-X * 0.8, base, zi], [X * 0.8, base, zi], [X * 0.8, t + 0.5, zi], [-X * 0.8, t + 0.5, zi], 0x9c2b22)
    b.box(0, base, zi + 0.6, 1, 0.9, 0.8, P.wine); b.at(0, base + 0.9, zi + 0.6, () => god(b, 1.5))
    for (const s of both) { b.box(s * (dw + 0.16), base, zc + 0.05, 0.34, t - base, 0.26, P.stucco); b.at(s * dw, base, zc - 0.1, () => { b.box((-s * dw) / 2, 0, 0, dw * 0.95, t - base - 0.1, 0.1, 0x8d4a2b, 'fblrt'); for (const y of [0.3, 1.4, 2.5]) if (y < t - base - 0.6) b.box((-s * dw) / 2, y, 0.06, dw * 0.66, 0.8, 0.05, 0xa5552f) }, s * 1.15) }
    b.box(0, t, zc + 0.08, 2 * dw + 0.9, 0.3, 0.36, field); b.box(0, t + 0.3, zc + 0.12, 2 * dw + 1.2, 0.16, 0.5, P.stucco)
  }
  // architrave, painted frieze, cornice
  const y = (v) => top + v * k, S = 1.6
  b.frame([[-0.4 * k, y(0)], [0.4 * k, y(0)], [0.4 * k, y(0.3)], [0.46 * k, y(0.3)], [0.46 * k, y(0.62)], [0.56 * k, y(0.7)], [0.56 * k, y(0.76)], [0.43 * k, y(0.76)]], -X, X, Z0, Z1, [colour, colour, dim(colour, 0.7), colour, C.gold, colour, colour], b.fine ? 3 : 99)
  b.frame([[0.43 * k, y(0.76), 0.85], [0.43 * k, y(1.44), 0.9]], -X, X, Z0, Z1, field, b.fine ? 3 : 99)
  b.frame([[0.43 * k, y(1.44), 0.7], [0.55 * k, y(1.52)], [0.55 * k, y(1.72), 0.62], [0.92 * k, y(1.72), 0.8], [0.92 * k, y(1.96)], [0.96 * k, y(1.98)]], -X, X, Z0, Z1, [colour, dim(sky, 1), colour, colour, colour], b.fine ? 3 : 99)
  b.frame([[0.96 * k, y(1.98)], [0.3 * k, y(2.02)]], -X, X, Z0, Z1, colour, 99, 'fb')
  const gutter = [[0.96 * k, y(1.98), 0.85], [1.1 * k, y(2.2)], [1.1 * k, y(2.27)], [0.98 * k, y(2.27)], [0.98 * k, y(2.05), 0.7]]
  b.frame(gutter, -X, X, Z0, Z1, colour, b.fine ? 4 : 99, 'lr')
  if (b.fine) for (const [cx, cz, ry, len, m] of [[0, Z1, 0, 2 * X, Math.max(3, Math.round(X / 0.8 / k))], [0, Z0, pi, 2 * X, Math.max(3, Math.round(X / 0.8 / k))], [X, (Z0 + Z1) / 2, pi / 2, Z1 - Z0, Math.round((Z1 - Z0) / 1.6 / k)], [-X, (Z0 + Z1) / 2, -pi / 2, Z1 - Z0, Math.round((Z1 - Z0) / 1.6 / k)]]) b.at(cx, 0, cz, () => {
    const w = len / m
    if (frieze === 'garland') {
      for (let i = 0; i < m; i++) b.at(-len / 2 + (i + 0.5) * w, y(1.3), 0.44 * k, () => { garland(b, w * 0.78, 0.32 * k, 0.12 * k, [[1.14, 1.14, 0.86], [1.05, 0.86, 0.5]], 4); b.relief([[0.12, 0], [0, 0.12], [-0.12, 0], [0, -0.12]].map((p) => [p[0] * k, p[1] * k]), 0.08, C.gold, 0.55) })
      for (let i = 0; i <= m; i++) b.at(-len / 2 + i * w, y(1.12), 0.43 * k, () => b.relief([[0.16, 0.2], [0, 0.26], [-0.16, 0.2], [-0.1, -0.26], [0.1, -0.26]].map((p) => [p[0] * k, p[1] * k]), 0.1, P.stucco, 0.6))
    } else for (let i = 0; i <= m; i++) for (const o of [-0.13, 0, 0.13]) b.box(-len / 2 + i * w + o * k, y(0.8), 0.46 * k, 0.1 * k, 0.62 * k, 0.1 * k, frieze === 'triglyph' ? P.stucco : C.gold, 'flr')
    const q = Math.round(len / ((lite ? 0.9 : 0.6) * k)), p = len / q
    for (let i = 0; i < q; i++) b.box(-len / 2 + (i + 0.5) * p, y(1.54), 0.64 * k, p * 0.55, 0.17 * k, 0.18 * k, colour, 'flrd')
  }, ry)
  const sl = 0.29, cols = b.fine ? Math.round((Z1 - Z0 + 1.9 * k) / 0.75) : 5, gy = y(2.12)
  const rake = [[0.36 * k, y(1.5), 0.6], [0.5 * k, y(1.56), 0.85], [0.5 * k, y(1.72), 0.6], [0.9 * k, y(1.72), 0.8], [0.9 * k, y(1.95)], ...gutter]
  gable(b, { X, Z0, Z1, slope: sl, cols, rows: b.fine ? Math.max(3, Math.round(X / 0.95)) : 1, ridge: b.fine ? Math.round(cols / 2) : 1, shades: C.tiles, ledge: y(2), field: sky, fieldOut: 0.36 * k, fieldTop: y(1.5), roofY: gy, eave: { y: y(1.97), inset: 0.98 * k }, rake: b.fine ? rake : [rake[0], rake[3], rake[4], gutter[1], gutter[3]], colors: b.fine ? [colour, sky, colour, colour, colour, C.gold, colour, colour, colour, colour] : [colour], steps: b.fine ? 3 : 1, dentil: b.fine && !lite ? { out: 0.5 * k, y: y(1.56), pitch: 0.42 * k, size: 0.22 * k, h: 0.17 * k, color: colour } : null })
  const apex = y(2.27) + sl * (X + 1.1 * k)
  for (const f of [1, -1]) b.at(0, 0, f > 0 ? Z1 : Z0, () => {
    if (!b.fine) { b.both(() => b.quad([-0.5 * k, apex, 0.9 * k], [0.5 * k, apex, 0.9 * k], [0.3 * k, apex + 1.1 * k, 0.9 * k], [-0.3 * k, apex + 1.1 * k, 0.9 * k], C.gold)); return }
    b.at(0, apex - 0.06, 0.9 * k, () => { b.box(0, 0, 0, 0.8 * k, 0.16 * k, 0.4 * k, colour); b.at(0, 0.16 * k, 0, () => b.palmette(1.4 * k, 1.25 * k, 0.15 * k, C.gold, lite ? 5 : 7, true, C.red)) })
    for (const s of both) b.at(s * (X + 0.8 * k), y(2.2), 0.82 * k, () => { b.box(0, 0, 0, 0.5 * k, 0.2 * k, 0.5 * k, colour); b.at(0, 0.2 * k, 0, () => b.palmette(0.9 * k, 0.85 * k, 0.12 * k, C.gold, lite ? 3 : 5, true, C.red), (s * pi) / 4) })
  }, f > 0 ? 0 : pi)
  if (b.fine) for (const s of both) for (let i = 1; i < cols; i += lite ? 3 : 2) b.at(s * (X + 1.03 * k), y(2.25), Z1 + 0.98 * k + ((Z0 - Z1 - 1.96 * k) * (i + 0.5)) / cols, () => b.antefix(0.44 * k, 0.48 * k, 0.09, 0xf39a5c), (s * pi) / 2)
  return { top, base, front, T: steps * 0.34, W, zc, Z0 }
}
function god(b, h) { b.at(0, 0, 0, () => { b.lathe([[0.3, 0], [0.24, 0.5], [0.3, 0.72], [0.1, 0.8]], 7, [0.95, 0.55, 0.14]); b.blob(0, 0.93, 0, 0.13, 0.15, 0.13, [0.95, 0.55, 0.14], 7); b.limb([0.26, 0.7, 0], [0.42, 0.9, 0.12], 0.05, 0.05, [0.95, 0.55, 0.14], 5) }, 0, h) }
function tempietti(b) { // four alike on one podium (known: size, podium, six columns to each porch, stairs from the south)
  const W = 33.5, D = 11.55, pz = -1.5, base = 1.2, F = pz + D / 2
  const foot = [[0.2, 0, 0.8], [0.2, 0.16], [0, 0.28, 0.8]], cap = [[0, 0.92, 0.7], [0.16, 1.02], [0.16, 1.16], [0.1, 1.2]]
  if (b.fine) { b.frame(foot, -W / 2 + 0.2, W / 2 - 0.2, pz - D / 2, F, P.travertine, 3); b.frame(cap, -W / 2 + 0.2, W / 2 - 0.2, pz - D / 2, F, P.travertine, 3) }
  const m = faces(0, pz, W - 0.4, D)
  for (const q of 'fblr') stones(b, m[q], b.fine ? [0.28, 0.6, 0.92] : [0, base], 1.4, { color: P.tufa, vary: 0.09, joint: 0.045, sunk: 0.035, plain: !b.fine })
  const nx = b.fine ? 16 : 1, nz = b.fine ? 5 : 1
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x0 = -W / 2 + 0.1 + ((W - 0.2) * i) / nx, x1 = x0 + (W - 0.2) / nx, z0 = pz - D / 2 - 0.1 + ((D + 0.2) * j) / nz, z1 = z0 + (D + 0.2) / nz; b.quad([x0, base, z1], [x1, base, z1], [x1, base, z0], [x0, base, z0], b.fine ? b.jit(0xecd2a6, 0.06) : 0xecd2a6) }
  // three stairs in front
  for (const x of [-8.1, 0, 8.1]) { const S = b.fine ? 6 : 2; for (let i = 0; i < S; i++) b.box(x, 0, F + 2.6 - ((i + 0.5) * 2.4) / S, 4.4, (base * (i + 1)) / S, 2.4 / S + 0.01, b.fine ? b.jit(i % 2 ? 0xf3dcb4 : 0xe4c796, 0.03) : 0xe9cd9f, 'flrt'); for (const s of both) b.box(x + s * 2.5, 0, F + 1.4, 0.6, base, 2.7, P.travertine, 'flrt') }
  const looks = [[P.red, 0x1f6f80, 'garland'], [0x1f6f80, P.red, 'rods'], [0xc98a22, 0x1f4c66, 'garland'], [0x5c7a35, 0x8c2a24, 'rods']]
  looks.forEach(([field, sky, frieze], i) => {
    const x = (i - 1.5) * 8.1
    b.at(x, base, F - 1.5, () => temple(b, { X: 2.55, bay: 2, H: 4.6, base: 0, n: 4, free: 1.02, cella: 5.3, field, sky, frieze, wallCol: 0xe6cfa2, colour: [1.0, 0.92, 0.68], lite: true, blockLen: 1.3 }))
    lamp(b, x, base + 3.2, F - 2.6, 4.2, 1, 0)
    b.at(x, base + 4.4, F - 2.5, () => hanging(b, 1.1, 0.8))
  })
  for (const x of [-4.05, 4.05, -12.4, 12.4]) { b.at(x, base, F - 0.45, () => brazier(b, 0.8)); lamp(b, x, base + 1.7, F - 0.45, 4.5, 1, 4.4) }
}
function hercules(b) { // six columns across, on a tall podium (known); its order and colours guessed
  b.at(0, 0, 8.6, () => temple(b, { X: 5.9, bay: 2.36, H: 7, base: 2.3, n: 6, free: 3, cella: 11.4, field: 0xb0301f, sky: 0x1f5a72, order: 'doric', frieze: 'triglyph', steps: 10, seg: 14 }))
  for (const s of both) { b.at(s * 6.1, 2.44, 11.6, () => brazier(b, 0.95)); lamp(b, s * 6.1, 4.4, 11.6, 5, 1, 5) }
  for (const x of [-2.4, 2.4]) lamp(b, x, 6.4, 4.4, 4.5, 0, 0)
}
function templeA(b) {
  b.at(0, 0, 6.2, () => temple(b, { X: 4.35, bay: 2.75, H: 6.8, base: 2, n: 4, free: 2, cella: 8.6, field: 0x1f6f80, sky: 0xb0301f, steps: 9, seg: 14 }))
  for (const s of both) { b.at(s * 4.95, 2.14, 9, () => brazier(b, 0.9)); lamp(b, s * 4.95, 4, 9, 5, 1, 5) }
  b.at(0, 8.4, 3.4, () => hanging(b, 2, 1.1)); lamp(b, 0, 6.6, 3.4, 4.5, 1, 0)
}
function templeB(b) {
  b.at(0, 0, 5.8, () => temple(b, { X: 3.7, bay: 2.5, H: 6, base: 1.6, n: 4, free: 2, cella: 7.6, field: 0xc98a22, sky: 0x2b8290, frieze: 'rods', steps: 8, seg: 12, colour: [1.08, 1.0, 0.76] }))
  for (const s of both) { b.at(s * 4.2, 1.74, 8.2, () => brazier(b, 0.8)); lamp(b, s * 4.2, 3.4, 8.2, 4.5, 1, 4.5) }
  lamp(b, 0, 5.4, 3, 4, 0, 0)
}

// ------------------------------------------------------------------------------------------------ walls and gates
function wall(b) { // the new wall: small tufa blocks set in a net outside (known), rubble and an earth bank inside
  const L = 11, t = 3, H = 6.3, z = t / 2
  b.box(0, 0, 0, L, 0.7, 3.4, P.travertine, 'fbt')
  if (b.fine) {
    for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) { // a net of diamonds, three tones
      const x = -L / 2 + ((i + (j % 2) * 0.5) * L) / 16, y = 0.7 + (j * (H - 1.3)) / 9, w = L / 16, h = (2 * (H - 1.3)) / 9
      if (x + w > L / 2 + 0.01) continue
      const y1 = Math.min(y + h, H - 0.6), c = b.jit([0xb08f66, 0xa3835c, 0xbe9d74][(i * 7 + j * 3) % 3], 0.07)
      b.block((u, v, k) => [u, v, z + k], [[x, y + h / 2 > y1 ? y1 : y + h / 2], [x + w / 2, y], [x + w, y + h / 2 > y1 ? y1 : y + h / 2], [x + w / 2, y1]], c, 0.035, 0.03, 0, 0.6)
    }
    b.quad([-L / 2, 0.7, z - 0.04], [L / 2, 0.7, z - 0.04], [L / 2, H - 0.6, z - 0.04], [-L / 2, H - 0.6, z - 0.04], 0x8d7050)
  } else b.quad([-L / 2, 0.7, z], [L / 2, 0.7, z], [L / 2, H - 0.6, z], [-L / 2, H - 0.6, z], 0xa58660)
  for (let i = 0; i < (b.fine ? 5 : 1); i++) { const n = b.fine ? 5 : 1, x = -L / 2 + (L * (i + 0.5)) / n; b.box(x, H - 0.6, 0, L / n, 0.6, t + 0.16, b.fine ? b.jit(P.tufa, 0.06) : P.tufa, 'fbd') }
  for (let j = 0; j < 3; j++) for (let i = 0; i < (b.fine ? 4 : 1); i++) { const n = b.fine ? 4 : 1; b.quad([-L / 2 + (L * (i + 1)) / n, 0.7 + (j * 5) / 3, -z], [-L / 2 + (L * i) / n, 0.7 + (j * 5) / 3, -z], [-L / 2 + (L * i) / n, 0.7 + ((j + 1) * 5) / 3, -z], [-L / 2 + (L * (i + 1)) / n, 0.7 + ((j + 1) * 5) / 3, -z], b.fine ? b.jit(0xb59468, 0.09) : 0xb59468) }
  b.quad([-L / 2, H, z], [L / 2, H, z], [L / 2, H, -z], [-L / 2, H, -z], 0xcaa87a)
  merlons(b, -L / 2, z - 0.3, L / 2, z - 0.3, H, P.tufa)
  b.box(0, H, -z + 0.15, L, 0.35, 0.3, P.tufaDark, 'fbt')
  if (b.fine) for (const x of [-3.7, 0, 3.7]) b.box(x, 0, -z - 0.12, 0.8, 5.2, 0.26, P.tufa, 'blrt')
}
function towerTop(b, H, R, sq) {
  b.at(0, H, 0, () => brazier(b, 1.2)); lamp(b, 0, H + 1.6, 0, 6, 1, 0)
}
function roundTower(b) {
  const n = b.fine ? 20 : 12, H = 9.4
  if (b.fine) {
    const rows = rowsOf(0.8, H - 0.5, 0.86)
    b.courses((u, v, h) => { const a = u / 3.8, r = 3.8 + h; return [Math.sin(a) * r, v, Math.cos(a) * r] }, -pi * 3.8, pi * 3.8, rows, 1.19, { ...TUFA, vary: 0.1, plain: false })
  } else b.lathe([[3.8, 0.8], [3.8, H - 0.5]], n, 0xa9895f)
  b.lathe([[4.1, 0], [4.1, 0.6], [3.8, 0.8]], n, P.travertine)
  b.lathe([[3.8, H - 0.5, 0.7], [4.05, H - 0.3], [4.05, H], [3.3, H], [3.3, H - 0.6], [0, H - 0.6]], n, [P.travertine, P.travertine, P.travertine, P.tufaDark, 0xcaa87a])
  for (let i = 0; i < 12; i++) b.at(0, H, 0, () => b.box(0, 0, 3.7, 1.1, 1, 0.6, b.fine ? b.jit(P.tufa, 0.06) : P.tufa), (i * pi) / 6)
  if (b.fine) for (let i = 0; i < 6; i++) b.at(0, 5.6, 0, () => { b.box(0, 0, 3.8, 0.34, 1.3, 0.1, 0x35201a, 'f') }, (i * pi) / 3 + 0.3)
  towerTop(b, H - 0.6)
}
function squareTower(b) {
  const W = 7, H = 10
  for (const q of 'fblr') stones(b, faces(0, 0, W, W)[q], rowsOf(0.8, H - 0.6, 0.86), 1.75, { ...TUFA, vary: 0.1 }, q === 'f' ? [] : [])
  b.box(0, 0, 0, W + 0.7, 0.8, W + 0.7, P.travertine)
  b.box(0, H - 0.6, 0, W + 0.5, 0.6, W + 0.5, P.travertine, 'fblrtd')
  for (const a of range(4)) b.at(0, 0, 0, () => { merlons(b, -W / 2, W / 2, W / 2, W / 2, H, P.tufa); for (const x of [-1.6, 1.6]) { b.box(x, 6, W / 2 + 0.02, 0.6, 1.4, 0.06, 0x35201a, 'f'); b.box(x, 7.4, W / 2 + 0.05, 1, 0.24, 0.16, P.travertine) } }, (a * pi) / 2)
  towerTop(b, H)
}
const old = { color: 0xa88a62, vary: 0.13, joint: 0.06, sunk: 0.06, rough: 0.05, jointShade: 0.55 }
function oldWall(b, H = 5.9, ragged = 0) { // the fort's wall: big tufa blocks, two and a half centuries old
  const L = 12
  for (const q of 'fb') stones(b, faces(0, 0, L, 2.2)[q], rowsOf(0, H, 0.62), (i) => (i % 2 ? 1.05 : 1.9), old)
  for (const q of 'lr') stones(b, faces(0, 0, L, 2.2)[q], rowsOf(0, H, 0.62), 1.1, old)
  b.quad([-L / 2, H, 1.1], [L / 2, H, 1.1], [L / 2, H, -1.1], [-L / 2, H, -1.1], 0x9a7d58)
  if (!b.fine) for (const [q, w] of Object.values(faces(0, 0, L, 2.2)).filter((_, i) => i % 2 === 0)) for (let j = 0, m = Math.round(H / 1.25); j < m; j++) for (let i = 0; i < 4; i++) { const u = -w / 2 + (w * (i + (j % 2) * 0.5)) / 4, k = Math.min(w / 2, u + w / 4 - 0.12), y = (H * j) / m; b.quad(q(u, y + 0.1, 0.05), q(k, y + 0.1, 0.05), q(k, y + H / m, 0.05), q(u, y + H / m, 0.05), b.jit(0xb2946a, 0.1)) }
  const n = b.fine ? 6 : 2
  for (let i = 0; i < n; i++) if (b.rand() > (ragged ? 0.2 : 0.45)) b.box(-L / 2 + (L * (i + 0.5)) / n, H, (b.rand() - 0.5) * 0.4, L / n - 0.1, 0.4 + b.rand() * (ragged ? 1 : 0.4), 1.7, b.jit(0xa88a62, 0.12))
  if (b.fine) b.sway(0.02, () => { for (let i = 0; i < 5; i++) b.blob(-5 + b.rand() * 10, H + 0.1, (b.rand() - 0.5) * 1.6, 0.4, 0.28, 0.35, b.jit(P.leafDark, 0.15), 5) })
}
const oldWallLow = (b) => oldWall(b, 2.6, 1)
// A gate: two piers `pier` wide and the arch between them. Local +z looks out of town.
function gatehouse(b, { span, pier, deep, spring, H, half, stone = TUFA, towers = 0, crown = P.travertine, name, merlon = true }) {
  const inner = span / 2, W = span / 2 + pier, y1 = H
  for (const s of both) {
    const cx = s * (inner + pier / 2), h = towers ? H + towers : H
    const F = faces(cx, 0, pier, deep)
    for (const q of 'fblr') stones(b, F[q], rowsOf(0, h, 0.72), 1.5, stone)
    b.box(cx, 0, 0, pier + 0.24, 0.6, deep + 0.4, P.travertine, 'fblrt')
    if (towers) {
      b.box(cx, h - 0.1, 0, pier + 0.5, 0.45, deep + 0.5, P.travertine, 'fblrtd')
      if (b.fine) for (const [x0, z0, x1, z1] of [[-pier / 2, deep / 2, pier / 2, deep / 2], [pier / 2, deep / 2, pier / 2, -deep / 2], [pier / 2, -deep / 2, -pier / 2, -deep / 2], [-pier / 2, -deep / 2, -pier / 2, deep / 2]]) merlons(b, cx + x0, z0, cx + x1, z1, h + 0.35, P.tufa, { w: 0.8, gap: 0.6, h: 0.85, t: 0.5 })
      else b.box(cx, h + 0.3, 0, pier, 0.6, deep, P.tufa)
      for (const f of both) { b.box(cx, h - 2.6, f * (deep / 2 + 0.03), 0.7, 1.4, 0.06, 0x35201a, 'fb'); b.box(cx, h - 1.2, f * (deep / 2 + 0.06), 1.2, 0.26, 0.2, P.travertine) }
    }
  }
  const z0 = -deep / 2 + 0.35, z1 = deep / 2 - 0.35
  for (const [z, s] of [[z1, 1], [z0, -1]]) spandrel(b, 0, inner + 0.02, 0, half, spring, y1, z, s, dim(P.tufa, 0.95), 0.8)
  archway(b, 0, 0, half, spring, z0, z1, { ring: 0.85, n: 11, color: crown })
  if (half < inner - 0.05) for (const s of both) b.box(s * (half + (inner - half) / 2), 0, 0, inner - half, spring, deep - 0.7, P.travertine, 'fblr')
  b.box(0, y1, 0, span + 0.1, 0.34, deep - 0.2, P.travertine, 'fbtd')
  if (merlon) for (const z of [z1 - 0.2, z0 + 0.2]) merlons(b, -inner, z, inner, z, y1 + 0.34, P.tufa, { w: 0.8, gap: 0.6, h: 0.85, t: 0.5 })
  // leaves of the gate, folded back
  if (b.fine) for (const s of both) b.at(s * (half - 0.1), 0, z0 + 0.5, () => { b.box(0, 0.1, 1.4, 0.14, spring - 0.2, 2.6, 0x8a4a2a); for (const y of [0.8, 2.2, 3.6]) if (y < spring - 0.4) b.box(-s * 0.09, y, 1.4, 0.06, 0.18, 2.5, P.iron) })
  for (const s of both) { const x = s * (half + 0.62), z = deep / 2; wallLamp(b, x, spring - 1, z, 1.2); if (b.fine) b.at(0, 0, 0, () => wallLamp(b, -x, spring - 1, z, 1.2), pi); lamp(b, x, spring - 0.85, -z - 0.75, 3.2, 1, 2.6) }
}
function gateRoma(b) {
  gatehouse(b, { span: 7.6, pier: 4.4, deep: 7, spring: 4.3, H: 8.9, half: 3.1, towers: 3 })
  // the panel with the inscription (the lettering is ostia-signs.js); the winged statues found here are of about AD 90
  for (const s of both) b.at(0, 0, 0, () => {
    b.box(0, 7.4, 3.3, 7.2, 1.3, 0.5, P.stucco, 'flrtd'); b.box(0, 8.7, 3.34, 7.5, 0.2, 0.6, C.gold); b.box(0, 7.22, 3.34, 7.5, 0.18, 0.56, C.gold)
  }, s > 0 ? 0 : pi)
}
function gateTown(b) { gatehouse(b, { span: 7, pier: 4.4, deep: 6, spring: 3.9, H: 7.6, half: 2.8, towers: 2.4 }); }
function postern(b) { gatehouse(b, { span: 5.4, pier: 2.2, deep: 4.4, spring: 3.4, H: 7.2, half: 2.4 }) }
function quayGate(b) { gatehouse(b, { span: 9, pier: 2.2, deep: 4.4, spring: 3.3, H: 8.2, half: 3.9 }) }
function oldGate(b) { gatehouse(b, { span: 9.6, pier: 2.4, deep: 3.2, spring: 2.7, H: 7.3, half: 4.05, stone: old, crown: 0xc2a47a, merlon: false }) }
function fence(b) { // the temples' court wall, 6 m of it
  walls(b, 0, 0, 6, 0.5, 0, 2.3, P.plaster, {}, { socle: P.red, sides: 'fblr', sh: 0.8 })
  if (b.fine) { const m = (s) => (u, t, h) => [(3.05) * (2 * u - 1) * s, 2.3 + 0.32 * t + h, s * 0.48 * (1 - t)]; for (const s of both) slope(b, m(s), 6.1, 0.6, { pitch: 0.6 }) } else b.box(0, 2.3, 0, 6.1, 0.26, 0.8, 0xc55230)
}

// ------------------------------------------------------------------------------------------------ ships
const mast = (b, x, y0, h, r = 0.16) => b.limb([x, y0, 0], [x, y0 + h, 0], r, r * 0.6, P.pale, b.fine ? 7 : 4)
const eye = (b, x, y, z, s) => b.fine && b.at(x, y, z, () => { b.relief(range(8).map((i) => [Math.cos((i * pi) / 4) * 0.34, Math.sin((i * pi) / 4) * 0.2]), 0.04, P.stucco, 0.9); b.relief(range(6).map((i) => [Math.cos((i * pi) / 3) * 0.12, Math.sin((i * pi) / 3) * 0.12]), 0.08, P.navy, 0.8) }, s > 0 ? 0 : pi)
function barge(b, load = 0) { // a river barge (codicaria): broad, low, a short mast forward for the tow rope
  b.sway(-1, () => {
    hull(b, { L: 16, B: 4.8, H: 1.35, rise: 0.8, stern: 0.9, blunt: true, color: 0x8a4e2e, wale: 0xc98a3a, deckAt: 0.42 })
    mast(b, 2.6, 0.7, 5.2, 0.17); rope(b, [2.6, 5.7, 0], [7.8, 1.9, 0], 0.1); rope(b, [2.6, 5.7, 0], [-7, 2, 0], 0.3)
    b.box(-5.6, 0.8, 0, 2.6, 1.6, 2.8, P.pale, 'fblr'); if (b.fine) { b.box(-4.28, 0.9, 0, 0.06, 1.2, 0.8, P.oak, 'r'); for (const s of both) b.box(-5.6, 1.4, s * 1.42, 0.7, 0.5, 0.05, 0x3a211a) }
    for (const s of both) b.both(() => b.quad([-7.1, 2.2, s * 1.7], [-4.1, 2.2, s * 1.7], [-4.1, 3, 0], [-7.1, 3, 0], P.reed))
    b.limb([-7.4, 2.1, 0.8], [-9.6, -0.6, 1.4], 0.07, 0.07, P.pale, 5); b.at(-9.4, -0.5, 1.35, () => b.box(0, 0, 0, 0.9, 1, 0.08, P.wood))
    if (load) { const n = b.fine ? 5 : 3; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) sack(b, -2.6 + i * (4 / n) * 1.1 + j * 0.2, 0.78, -1.1 + j * 1.05, 0.2 * i, 1.15); for (let i = 0; i < n - 1; i++) sack(b, -2.3 + i * (4 / n) * 1.1, 1.22, -0.55, 0.4 * i, 1.15); for (let i = 0; i < (b.fine ? 10 : 4); i++) amphora(b, 4.2 + (i % 5) * 0.52, 0.76, -0.5 + ((i / 5) | 0) * 0.65, 1, b.jit(P.clay, 0.1)) }
    else { for (let i = 0; i < 3; i++) sack(b, -1.6 + i * 0.9, 0.78, 1.1, i, 1.1); if (b.fine) coil(b, 5.4, 0.78, -0.7, 0.45) }
  })
  if (b.fine) for (const x of [-6.8, 6.8]) rope(b, [x, 1.9, 2], [x * 0.92, 0.65, 4.6], 0.15) // to the quay's posts
  lampOnPole(b, -4, 3.1, 1.3, 0.8); if (load === 0) plank(b, 0, 2.2, 1.3, 4.4)
}
const bargeLoaded = (b) => barge(b, 1)
const plank = (b, x, z0, y0, z1) => { b.both(() => b.quad([x - 0.45, y0, z0], [x + 0.45, y0, z0], [x + 0.45, 0.92, z1], [x - 0.45, 0.92, z1], P.pale)); if (b.fine) for (let i = 1; i < 6; i++) { const t = i / 6; b.box(x, y0 + (0.92 - y0) * t, z0 + (z1 - z0) * t, 0.86, 0.06, 0.09, P.wood) } }
const lampOnPole = (b, x, h, z, y) => { b.box(x, y, z, 0.09, h - y, 0.09, P.wood, 'fblr'); b.at(x, h, z, () => { b.lathe([[0.1, -0.06], [0.2, 0.04], [0.16, 0.12], [0, 0.14]], 6, C.bronze); b.lit(1.6, () => b.at(0, 0.12, 0, () => b.lathe([[0.08, 0], [0.1, 0.1], [0, 0.36]], 5, C.flame))) }); lamp(b, x, h + 0.3, z, 4, 1, 0) }
const coil = (b, x, y, z, r) => b.at(x, y, z, () => b.lathe([[r, 0], [r * 1.08, 0.1], [r, 0.2], [r * 1.02, 0.3], [r * 0.8, 0.36], [r * 0.5, 0.3], [r * 0.45, 0]], b.fine ? 10 : 6, P.rope))
function corbita(b, sail = 0) { // a round-bellied merchantman: goose-head stern, one great square sail and a small one forward
  b.sway(-1, () => {
    const L = 21, B = 6.8
    hull(b, { L, B, H: 2.9, rise: 1.9, stern: 2.6, color: 0x7e452a, wale: 0xe0a13a, deckAt: 0.3, keel: -0.9 })
    // stern post curling into a gilt goose's head
    const G = [1.15, 0.66, 0.14]; let p = [-10.3, 4.8, 0]
    for (const q of [[-11.1, 6, 0], [-10.9, 7.1, 0], [-10, 7.6, 0]]) { b.limb(p, q, 0.24, 0.17, G, b.fine ? 6 : 4); p = q }
    b.blob(-9.7, 7.55, 0, 0.42, 0.22, 0.2, G, 6)
    b.limb([10.2, 4.3, 0], [12.2, 5.8, 0], 0.17, 0.1, P.pale, 5)
    // cabin and rail aft
    b.box(-6.3, 2.2, 0, 4, 2.1, 4, P.pale, 'fblrt'); b.box(-6.3, 4.3, 0, 4.5, 0.18, 4.5, 0xc55230, 'fblrtd')
    if (b.fine) { b.box(-4.28, 2.3, 0.6, 0.05, 1.6, 0.9, P.oak, 'r'); for (const s of both) { b.lit(1.4, () => b.box(-6.3, 3, s * 2.02, 0.8, 0.6, 0.05, 0x5e3320)); b.box(-6.3, 4.48, s * 2.1, 4.3, 0.7, 0.08, 0xe9d2a4) } b.box(-8.3, 4.48, 0, 0.08, 0.7, 4.2, 0xe9d2a4) }
    mast(b, 0.6, 2, 10.6, 0.26); mast(b, 8, 3, 5, 0.13)
    const Y = sail ? 11.6 : 9.6
    b.limb([0.75, Y, -5.4], [0.75, Y, 0], 0.09, 0.16, P.pale, 5); b.limb([0.75, Y, 5.4], [0.75, Y, 0], 0.09, 0.16, P.pale, 5)
    const n = b.fine ? 8 : 3, m = b.fine ? 5 : 2
    if (sail) b.both(() => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = (u, v) => [0.95 + 1.8 * Math.sin(Math.min(1, v * 1.02) * pi * 0.85) * (1 - 0.5 * (2 * u - 1) ** 2), Y - 6.6 * v, 5.1 * (2 * u - 1) * (1 - 0.1 * v)]; b.quad(q(i / n, j / m), q((i + 1) / n, j / m), q((i + 1) / n, (j + 1) / m), q(i / n, (j + 1) / m), i === n - 1 || i === 0 ? P.red : b.jit(P.linen, 0.04)) } })
    else for (let i = 0; i < n; i++) b.at(1, Y - 0.35 - 0.1 * (i % 2), -4.6 + (9.2 * (i + 0.5)) / n, () => b.lathe([[0.16, -0.6], [0.34, -0.2], [0.34, 0.25], [0.16, 0.6]], b.fine ? 6 : 4, P.linen), 0, 1, pi / 2)
    for (const s of both) { for (const x of [-1.6, 0, 1.4]) rope(b, [0.6, Y + 0.6, 0], [x, 3.6, s * 3.2], 0, 0.035); eye(b, 8.2, 3.1, s * 1.82, s); b.limb([-8.8, 4.2, s * 2], [-11, -0.7, s * 2.7], 0.09, 0.09, P.pale, 5); b.at(-10.8, -0.5, s * 2.65, () => b.box(0, 0, 0, 1, 1.7, 0.1, P.wood)) }
    rope(b, [0.6, Y + 1, 0], [10.4, 4.4, 0], 0.2); rope(b, [0.6, Y + 1, 0], [-9.6, 5, 0], 0.2)
    // hatch, sacks and jars on deck
    b.box(3.6, 2.1, 0, 2.6, 0.5, 2.6, P.oak); if (b.fine) for (let i = 0; i < 6; i++) sack(b, 2.7 + (i % 3) * 0.85, 2.6, -0.5 + ((i / 3) | 0) * 0.9, i, 1.1)
    if (b.fine) for (let i = 0; i < 6; i++) amphora(b, -2.4 + (i % 3) * 0.5, 2.1, 1.3 + ((i / 3) | 0) * 0.5, 0.95, b.jit(P.clay, 0.1))
    band(b, 0, 0, 0.01, 0.01, 0, 0.01, P.red, P.red, '')
  })
  lampOnPole(b, -8.4, 6.6, 0, 4.4)
}
const corbitaSail = (b) => corbita(b, 1)
function coaster(b) { // a small trader, its sail brailed up
  b.sway(-1, () => {
    hull(b, { L: 12.4, B: 4.1, H: 1.75, rise: 1.2, stern: 1.6, color: 0x5f6f58, wale: 0xd9b45a, deckAt: 0.36 })
    mast(b, 0.6, 1, 7, 0.17); b.limb([0.75, 6.6, -3.3], [0.75, 6.6, 3.3], 0.1, 0.1, P.pale, 5)
    for (let i = 0; i < (b.fine ? 6 : 2); i++) b.at(0.95, 6.3, -2.6 + 5.2 * ((i + 0.5) / (b.fine ? 6 : 2)), () => b.lathe([[0.12, -0.45], [0.27, 0], [0.12, 0.45]], b.fine ? 6 : 4, 0xe3b88a), 0, 1, pi / 2)
    for (const s of both) { rope(b, [0.6, 7.6, 0], [-1.2, 2.2, s * 2], 0); rope(b, [0.6, 7.6, 0], [1.6, 2.2, s * 2], 0); eye(b, 4.9, 1.95, s * 1.06, s); b.limb([-5.2, 2.6, s * 1.2], [-6.8, -0.5, s * 1.7], 0.07, 0.07, P.pale, 4) }
    b.box(-3.6, 1.2, 0, 2, 1.1, 2.2, P.pale); b.box(-3.6, 2.3, 0, 2.3, 0.12, 2.5, P.reed)
    for (let i = 0; i < (b.fine ? 8 : 2); i++) amphora(b, 1.9 + (i % 4) * 0.5, 1.15, -0.4 + ((i / 4) | 0) * 0.7, 0.95, b.jit(P.clayPale, 0.1))
  })
  if (b.fine) for (const x of [-4.6, 4.6]) rope(b, [x, 2.4, 1.4], [x, 0.65, 4], 0.15)
}
const small = (b, L, B, c, w) => hull(b, { L, B, H: 0.86, rise: 0.75, stern: 0.6, color: c, wale: w, deckAt: 0.55, keel: -0.2 })
function skiff(b) { b.sway(-1, () => { small(b, 5.4, 1.9, 0x9a5a34, 0x3f8794); for (const x of [-0.9, 0.7]) b.box(x, 0.62, 0, 0.3, 0.08, 1.7, P.pale); b.limb([-1.4, 0.9, 0.5], [2, 1, -0.3], 0.05, 0.04, P.pale, 4); if (b.fine) coil(b, 1.7, 0.4, 0, 0.25) }); if (b.fine) rope(b, [2.4, 1.4, 0], [3.4, 0.7, 2.6], 0.2) }
function fishingBoat(b) { // drawn up on the sand on two logs
  b.at(0, 0.3, 0, () => { b.flag(1, () => small(b, 5.6, 2, 0xffffff, 0xd9b45a)); for (const x of [-0.9, 0.8]) b.box(x, 0.6, 0, 0.3, 0.08, 1.7, P.pale); for (const s of both) eye(b, 1.95, 0.75, s * 0.62, s); b.limb([0.4, 0.4, 0], [0.7, 3.2, 0], 0.07, 0.05, P.pale, 5); b.limb([-1.4, 2.4, 0.2], [2.4, 3, -0.1], 0.06, 0.05, P.pale, 4); if (b.fine) b.at(0.5, 2.62, 0.05, () => b.lathe([[0.08, -1.5], [0.17, 0], [0.08, 1.4]], 6, P.red), 0, 1, 0, -pi / 2 + 0.15) })
  for (const x of [-1.5, 1.5]) b.limb([x, 0.12, -1.3], [x, 0.12, 1.3], 0.13, 0.13, P.wood, 6)
}
function wreck(b) { // ribs in the sand
  const n = 7
  for (let i = 0; i < n; i++) { const x = -3 + i, w = 1.45 * (1 - ((i - 3) / 4.4) ** 2), h = 1.5 + 0.7 * Math.sin(i * 2.1); for (const s of both) { b.limb([x, 0, s * w * 0.5], [x, h * 0.55, s * w], 0.1, 0.09, 0x75604c, 5); if (h > 1.3) b.limb([x, h * 0.55, s * w], [x + 0.1, h, s * w * 1.05], 0.09, 0.06, 0x6a5646, 5) } }
  b.box(0, 0, 0, 7, 0.26, 0.4, 0x6a5646); for (const [x, s] of [[-1, 1], [1.4, -1]]) b.at(x, 0.5, s * 1.35, () => b.box(0, 0, 0, 3, 0.36, 0.08, 0x7f6a54), 0.05)
}
function stocks(b) { // a hull half planked on the boatyard's stocks
  for (const x of [-3.6, 0, 3.6]) { b.box(x, 0, 0, 0.5, 0.9, 3.4, P.oak); for (const s of both) b.limb([x, 0, s * 2.1], [x, 1.9, s * 1.5], 0.12, 0.1, P.wood, 5) }
  b.at(0, 1.1, 0, () => {
    hull(b, { L: 10, B: 3.6, H: 0.9, rise: 0.7, stern: 0.7, color: 0xc48a52, wale: 0xd9a368, deckAt: 0.9, keel: -0.2 })
    for (let i = 0; i < 9; i++) { const x = -4 + i, w = 1.75 * (1 - Math.abs(x / 5.2) ** 2.6) ** 0.6; for (const s of both) b.limb([x, 0.7, s * w * 0.94], [x, 2 + Math.abs(x) * 0.12, s * w * 1.05], 0.09, 0.08, 0xb0763f, 4) }
  })
  if (b.fine) for (let i = 0; i < 4; i++) b.box(-3 + i * 1.6, 0.02, 2.1, 1.3, 0.1, 0.3, 0xd2a066, 'fblrt', i)
  lampOnPole(b, 5.2, 2.6, 2, 0)
}

// ------------------------------------------------------------------------------------------------ things on the quay and in the streets
function crane(b) { // a treadwheel crane: two legs, a wheel, a sling of sacks over the water (local −z)
  b.box(0, 0, 0.3, 4.2, 0.3, 4, P.oak); for (const s of both) { b.limb([s * 1.5, 0.3, 1], [s * 0.25, 8.6, -3.2], 0.2, 0.15, P.pale, 6); b.limb([s * 1.4, 0.3, 1.9], [0, 8.4, -3.1], 0.05, 0.05, P.rope, 3) }
  for (const t of [0.3, 0.55, 0.8]) { const y = 0.3 + 8.3 * t, z = 1 - 4.2 * t, w = 1.5 - 1.25 * t; b.box(0, y, z, 2 * w, 0.16, 0.16, P.wood, 'fblrtd') }
  const R = 1.55, n = b.fine ? 12 : 8
  b.at(2.05, 1.95, 0.6, () => { for (const x of [-0.42, 0.42]) for (let i = 0; i < n; i++) { const a = (i / n) * 2 * pi, c = ((i + 1) / n) * 2 * pi, q = (t, r) => [x, Math.sin(t) * r, Math.cos(t) * r]; b.both(() => b.quad(q(a, R - 0.2), q(c, R - 0.2), q(c, R), q(a, R), P.wood)); if (i % 3 === 0) b.limb(q(a, 0), q(a, R - 0.1), 0.06, 0.06, P.pale, 4) } for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * 2 * pi; b.at(0, Math.sin(a) * (R - 0.08), Math.cos(a) * (R - 0.08), () => b.box(0, 0, 0, 0.84, 0.06, 0.5, b.jit(P.pale, 0.08), 'fblrtd'), 0, 1, -a + pi / 2) } })
  b.limb([-1.3, 1.95, 0.6], [2.6, 1.95, 0.6], 0.14, 0.14, P.oak, 6)
  b.at(0, 8.35, -3.2, () => { b.blob(0, 0, 0, 0.3, 0.42, 0.3, P.wood, 6) }); b.limb([0.1, 8, -3.2], [0.1, 3.9, -3.3], 0.035, 0.035, P.rope, 3); b.limb([-0.1, 8, -3.2], [0, 2, 0.6], 0.03, 0.03, P.rope, 3)
  b.sway(0.03, () => { b.limb([0.1, 3.9, -3.3], [-0.4, 3.1, -3.3], 0.03, 0.03, P.rope, 3); b.limb([0.1, 3.9, -3.3], [0.6, 3.1, -3.3], 0.03, 0.03, P.rope, 3); for (const [x, y] of [[-0.3, 2.6], [0.45, 2.6], [0.1, 3]]) sack(b, x, y, -3.3, 1.4, 1.1) })
  lampOnPole(b, -1.9, 2.7, 1.9, 0.3)
}
function sacks(b) { const n = b.fine ? 12 : 4; for (let i = 0; i < n; i++) { const l = i < n * 0.55 ? 0 : i < n * 0.9 ? 1 : 2, k = i - [0, Math.ceil(n * 0.55), Math.ceil(n * 0.9)][l], m = b.fine ? [3, 2, 1][l] : 2; sack(b, -0.88 + l * 0.3 + (k % m) * 0.88, l * 0.4, -0.55 + l * 0.2 + ((k / m) | 0) * 0.62, (b.rand() - 0.5) * 0.4, 1.08, b.jit([P.sack, 0xcfa86c, 0xe3c48e][i % 3], 0.05)) } if (b.fine) b.at(1.15, 0, 0.7, () => { b.lathe([[0.3, 0], [0.36, 0.3], [0.32, 0.6], [0.24, 0.62]], 8, P.sack); b.blob(0, 0.6, 0, 0.26, 0.12, 0.26, P.grain, 7) }) }
function amphorae(b) { // standing in a wooden rack, some lying
  const n = b.fine ? 5 : 3; for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) amphora(b, -1.1 + (i * 2.2) / (n - 1) + (j % 2) * 0.18, 0, -0.55 + j * 0.5, 0.95 + b.rand() * 0.1, b.jit([P.clay, P.clayPale, 0xb5653f][(i + j) % 3], 0.07), (b.rand() - 0.5) * 0.12, b.rand() * 3)
  b.box(0, 0.42, 0.72, 2.9, 0.1, 0.08, P.wood); b.box(0, 0.42, -0.82, 2.9, 0.1, 0.08, P.wood); for (const s of both) { b.box(s * 1.42, 0, 0.72, 0.1, 0.7, 0.1, P.wood); b.box(s * 1.42, 0, -0.82, 0.1, 0.7, 0.1, P.wood) }
}
function crate(b, x, y, z, s, ry) { b.at(x, y, z, () => { b.box(0, 0, 0, 1, 0.8, 0.8, P.pale); if (b.fine) { for (const f of both) { for (const u of [-0.42, 0.42]) b.box(u, 0, f * 0.42, 0.12, 0.8, 0.05, P.wood, 'fblr'); b.box(0, 0.34, f * 0.415, 0.9, 0.1, 0.03, P.wood, 'fbtd') } b.box(0, 0.8, 0, 1.06, 0.05, 0.86, b.jit(P.plank, 0.08)) } }, ry, s) }
function crates(b) { crate(b, -0.62, 0, 0, 1.1, 0.06); crate(b, 0.62, 0, -0.1, 1.05, -0.1); crate(b, -0.1, 0.9, -0.05, 0.95, 0.25); if (b.fine) { amphora(b, 1.1, 0, 0.62, 0.9); coil(b, -0.9, 0.93, 0.05, 0.2) } }
function ropes(b) { coil(b, 0, 0, 0, 0.52); coil(b, 0.05, 0.34, 0.03, 0.4) }
function bollard(b) { b.lathe([[0.24, 0], [0.2, 0.75], [0.3, 0.85], [0.28, 1], [0, 1.04]], b.fine ? 8 : 5, P.oak); if (b.fine) b.lathe([[0.27, 0.3], [0.3, 0.38], [0.27, 0.46]], 8, P.rope) }
function dolia(b) { for (let i = 0; i < 3; i++) b.at(-1.35 + i * 1.35, 0, 0, () => { b.lathe([[0.32, 0], [0.62, 0.5], [0.66, 0.9], [0.42, 1.3], [0.4, 1.36], [0.48, 1.42], [0.34, 1.44], [0, 1.3]], b.fine ? 10 : 6, [P.clay, P.clayPale, P.clay, P.clay, P.clay, P.clay, C.dark]); if (i === 1) b.lathe([[0.52, 1.44], [0.5, 1.52], [0, 1.54]], b.fine ? 9 : 5, P.pale) }) }
function timber(b) { for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) b.limb([-2.4 + b.rand() * 0.2, 0.22 + r * 0.38, (i - (3 - r) / 2) * 0.44], [2.3 + b.rand() * 0.2, 0.22 + r * 0.38, (i - (3 - r) / 2) * 0.44], 0.21, 0.2, b.jit([0xb58a58, 0xa3784a, 0xc49a66][(r + i) % 3], 0.06), b.fine ? 7 : 4) }
const wheel = (b, x, y, z, R) => b.at(x, y, z, () => { b.lathe([[0, -0.06], [R, -0.06], [R, 0.06], [0, 0.06]], b.fine ? 12 : 7, [P.plank, P.oak, P.plank]); if (b.fine) b.lathe([[0.16, 0.06], [0.14, 0.18], [0, 0.18]], 6, P.iron) }, 0, 1, pi / 2)
function cart(b, L) { b.box(0, 0.86, 0, L, 0.14, 1.5, P.pale, 'fblrtd'); for (const s of both) { b.box(0, 1, s * 0.74, L, 0.44, 0.08, P.wood); wheel(b, 0, 0.62, s * 0.92, 0.62) } b.box(-L / 2, 1, 0, 0.08, 0.44, 1.46, P.wood); b.limb([0, 0.62, -0.9], [0, 0.62, 0.9], 0.07, 0.07, P.oak, 5) }
function ox(b, x, z, c) { b.at(x, 0, z, () => { b.blob(0, 1.12, 0, 0.98, 0.46, 0.42, c, 8); b.blob(0.6, 1.3, 0, 0.42, 0.42, 0.36, c, 7); b.blob(1.18, 1.32, 0, 0.36, 0.26, 0.22, c, 7); b.blob(1.46, 1.24, 0, 0.15, 0.16, 0.17, 0xe3c7a4, 6); for (const s of both) { b.limb([1.12, 1.5, s * 0.14], [1.16, 1.62, s * 0.46], 0.06, 0.03, P.stucco, 4); b.limb([1.16, 1.62, s * 0.46], [1.2, 1.86, s * 0.48], 0.03, 0.01, P.stucco, 4); for (const X of [-0.62, 0.6]) b.limb([X, 0.9, s * 0.24], [X, 0, s * 0.24], 0.13, 0.09, dim(c, 0.86), 5); b.box(1.36, 1.36, s * 0.18, 0.08, 0.08, 0.05, C.dark, 'fblr') } b.limb([-0.95, 1.3, 0], [-1.05, 0.5, 0], 0.04, 0.03, dim(c, 0.6), 4) }) }
function oxcart(b) { b.at(-1.7, 0, 0, () => { cart(b, 2.8); for (let i = 0; i < 8; i++) sack(b, -0.85 + (i % 4) * 0.55, 1.02 + ((i / 4) | 0) * 0.02, -0.32 + ((i / 4) | 0) * 0.62, 1.5, 1.05); for (let i = 0; i < 3; i++) sack(b, -0.6 + i * 0.6, 1.42, 0, 1.4, 1.05) }); b.limb([-0.4, 0.95, 0], [2.6, 1.25, 0], 0.07, 0.06, P.wood, 5); b.box(2.2, 1.62, 0, 0.16, 0.14, 1.9, P.oak); ox(b, 1.5, -0.55, 0xc9a27a); ox(b, 1.55, 0.55, 0x9c6b48) }
function handcart(b) { b.at(0, -0.2, 0, () => { cart(b, 1.7); for (const s of both) b.limb([0.8, 0.95, s * 0.6], [1.9, 0.85, s * 0.5], 0.05, 0.05, P.wood, 4) }, 0, [1, 1, 0.8]); for (let i = 0; i < 5; i++) amphora(b, -0.6 + i * 0.3, 0.85, (i % 2 ? 0.2 : -0.2), 0.8, b.jit(P.clayPale, 0.08), 0.1) }
function scales(b) { // the public balance: a tall post, a long beam, two pans, bronze weights
  b.box(0, 0, 0, 4.2, 0.3, 1.3, P.travertine); b.box(0, 0.3, 0, 0.9, 0.3, 0.9, P.stucco); b.lathe([[0.2, 0.6], [0.14, 2], [0.13, 3.6], [0.24, 3.72], [0.1, 3.9]], b.fine ? 8 : 5, [C.bronze, C.bronze, C.gold, C.gold])
  b.at(0, 3.55, 0, () => { b.limb([-1.75, 0, 0], [0, 0, 0], 0.05, 0.09, C.gold, 5); b.limb([1.75, 0, 0], [0, 0, 0], 0.05, 0.09, C.gold, 5); for (const s of both) { for (let i = 0; i < 3; i++) { const a = (i * 2 * pi) / 3; b.limb([s * 1.72, 0, 0], [s * 1.72 + Math.sin(a) * 0.55, -1.75, Math.cos(a) * 0.55], 0.02, 0.02, C.bronze, 3) } b.at(s * 1.72, -1.95, 0, () => b.lathe([[0, 0], [0.42, 0.05], [0.62, 0.2], [0.56, 0.2], [0.38, 0.1], [0, 0.08]], b.fine ? 10 : 6, C.bronze)) } }, 0, 1, 0, 0.09)
  b.at(0, 4, 0, () => b.palmette(0.6, 0.6, 0.08, C.gold, 5, true, P.red)); sack(b, -1.7, 1.55, 0, 0.3, 1.05); if (b.fine) for (let i = 0; i < 4; i++) b.at(1.5 + (i % 2) * 0.4, 1.78 + (i > 1 ? 0.24 : 0), -0.1, () => b.lathe([[0.17, 0], [0.18, 0.18], [0.06, 0.24], [0.06, 0.32], [0, 0.32]], 7, P.iron))
}
function modius(b) { for (const [x, s] of [[-0.75, 1], [0.05, 0.8], [0.75, 0.62]]) b.at(x, 0, 0, () => { b.lathe([[0.42, 0], [0.38, 0.62], [0.42, 0.66], [0.34, 0.66], [0.34, 0.56], [0, 0.6]], b.fine ? 10 : 6, [C.bronze, C.gold, C.gold, C.bronze, P.grain]) }, 0, s) }
function cippus(b) { b.box(0, 0, 0, 0.9, 0.22, 0.62, P.tufa); b.box(0, 0.2, 0, 0.74, 1.5, 0.44, P.travertine); b.at(0, 1.7, 0.22 - 0.44, () => b.at(0, 0, 0, () => b.lathe([[0.37, 0], [0.37, 0.44]], b.fine ? 8 : 5, P.travertine, pi / 2, (3 * pi) / 2), 0, 1, pi / 2)) }
function altar(b) { b.box(0, 0, 0, 1.6, 0.25, 1.4, P.travertine); b.box(0, 0.25, 0, 1.1, 0.85, 0.95, P.stucco); b.box(0, 1.1, 0, 1.4, 0.2, 1.22, P.travertine, 'fblrtd'); if (b.fine) { for (const s of both) { b.at(s * 0.58, 1.3, 0, () => b.at(0, 0.1, -0.56, () => b.lathe([[0, 0], [0.13, 0], [0.13, 1.12], [0, 1.12]], 7, P.stucco), 0, 1, pi / 2)); b.at(0, 0.82, s * 0.48, () => garland(b, 0.8, 0.22, 0.09, [P.leaf, 0xc23a28], 5), s > 0 ? 0 : pi) } } b.lit(1.5, () => { for (const [x, z, h] of [[0, 0, 0.6], [0.16, 0.08, 0.4], [-0.15, 0.06, 0.42]]) b.at(x, 1.3, z, () => b.lathe([[0.1, 0], [0.14, 0.16], [0, h]], 5, [C.ember, C.flame])) }); lamp(b, 0, 1.9, 0, 4, 1, 3.6) }
function puteal(b) { b.lathe([[1.1, 0], [1.1, 0.16], [0.82, 0.18], [0.78, 0.86], [0.92, 0.94], [0.92, 1.06], [0.62, 1.06], [0.6, 0.5], [0, 0.5]], b.fine ? 12 : 7, [P.tufa, P.tufa, P.travertine, P.travertine, P.travertine, P.stucco, P.tufaDark, 0x24505a]); for (const s of both) b.box(s * 0.85, 1.06, 0, 0.13, 1.5, 0.13, P.wood, 'fblr'); b.box(0, 2.5, 0, 2.1, 0.15, 0.15, P.wood); b.limb([0, 2.5, 0], [0, 1.5, 0], 0.025, 0.025, P.rope, 3); b.at(0, 1.15, 0, () => b.lathe([[0.15, 0], [0.2, 0.34], [0, 0.3]], b.fine ? 7 : 4, P.wood)) }
function statue(b) { b.box(0, 0, 0, 1.7, 0.3, 1.7, P.travertine); b.box(0, 0.3, 0, 1.15, 1.5, 1.15, P.stucco); b.box(0, 1.8, 0, 1.45, 0.2, 1.45, P.travertine, 'fblrtd'); b.at(0, 2, 0, () => { const c = [0.42, 0.24, 0.1]; b.lathe([[0.42, 0], [0.34, 0.9], [0.42, 1.35], [0.36, 1.6], [0.12, 1.72]], b.fine ? 9 : 5, c); b.blob(0, 1.96, 0, 0.19, 0.24, 0.2, c, 7); b.limb([0.36, 1.5, 0], [0.62, 1.5, 0.4], 0.1, 0.08, c, 5); b.limb([-0.36, 1.5, 0], [-0.42, 0.95, 0.2], 0.1, 0.08, c, 5); if (b.fine) for (let i = 0; i < 4; i++) b.limb([-0.4 + i * 0.1, 1.45 - i * 0.05, 0.3], [0.3, 0.6 - i * 0.12, 0.4], 0.05, 0.05, [0.5, 0.3, 0.13], 4) }) }
function fasti(b) { // a whitened board under a little roof: the town's calendar (the oldest piece found is for this very year)
  for (const s of both) b.box(s * 1.3, 0, 0, 0.18, 2.9, 0.18, P.wood, 'fblr'); b.box(0, 0.9, 0, 2.6, 1.6, 0.1, P.stucco); for (const y of [0.84, 2.48]) b.box(0, y, 0, 2.7, 0.1, 0.18, P.red); for (const s of both) b.both(() => b.quad([-1.6, 2.75, s * 0.55], [1.6, 2.75, s * 0.55], [1.6, 3.1, 0], [-1.6, 3.1, 0], b.jit(0xcf5935, 0.05)))
}
function sundial(b) { b.lathe([[0.42, 0], [0.42, 0.18], [0.22, 0.24], [0.18, 1.1], [0.3, 1.2], [0.3, 1.28], [0, 1.28]], b.fine ? 9 : 5, P.travertine); b.at(0, 1.28, 0, () => { b.lathe([[0.1, 0], [0.42, 0.34], [0.42, 0.42], [0.34, 0.42], [0.05, 0.1]], b.fine ? 8 : 5, P.stucco, pi * 0.5, pi * 1.5); b.limb([0, 0.42, -0.36], [0, 0.42, 0.02], 0.025, 0.015, C.bronze, 3) }) }
function bench2(b) { b.box(0, 0.42, 0, 2.3, 0.14, 0.62, P.travertine, 'fblrtd'); for (const s of both) b.box(s * 0.8, 0, 0, 0.3, 0.42, 0.5, P.stucco) }
function lampPost(b) { b.box(0, 0, 0, 0.6, 0.24, 0.6, P.travertine); b.at(0, 0.24, 0, () => { b.lathe([[0.1, 0], [0.07, 1.7], [0.12, 1.76], [0.36, 1.98], [0.38, 2.08], [0.28, 2.06], [0, 2]], b.fine ? 8 : 5, [C.bronze, C.bronze, C.bronze, C.gold, C.bronze, C.dark]); b.lit(1.6, () => { for (const [x, z, h] of [[0, 0, 0.62], [0.12, 0.05, 0.4], [-0.11, 0.06, 0.42]]) b.at(x, 2, z, () => b.lathe([[0.1, 0], [0.14, 0.16], [0, h]], 5, [C.ember, C.flame])) }) }); lamp(b, 0, 2.6, 0, 5, 1, 5) }
function stall(b, draw) { for (const x of both) for (const z of both) b.box(x * 2, 0, z * 1.15, 0.13, 2.75 - z * 0.25, 0.13, P.wood, 'fblr'); b.at(0, 0, 0, () => awning(b, 0, -1.45, 4.4, 3.05, 2.9, 0.5, false)); b.box(0, 0.82, 0.35, 3.9, 0.12, 1.4, P.pale, 'fblrtd'); b.box(0, 0, 0.35, 3.7, 0.82, 1.2, P.wood, 'fblr'); draw(); b.at(1.9, 2.35, 1.1, () => hanging(b, 0.35, 0.8)); lamp(b, 1.9, 2, 1.2, 4, 1, 3) }
const heap = (b, x, z, c, n = 9, r = 0.12) => { b.box(x, 0.94, z, 0.86, 0.14, 0.9, P.plank); if (!b.fine) return b.box(x, 1.08, z, 0.7, 0.16, 0.7, c); for (let i = 0; i < n; i++) b.blob(x - 0.25 + (i % 3) * 0.25, 1.14 + (i > 5 ? 0.05 : 0), z - 0.27 + ((i / 3) | 0) * 0.27, r, r, r, b.jit(c, 0.1), 5) }
const stallFood = (b) => stall(b, () => { heap(b, -1.45, 0.4, 0xd23b22); heap(b, -0.48, 0.4, 0xe9a92c); heap(b, 0.48, 0.4, 0x86a13a); heap(b, 1.45, 0.4, 0xd99145) })
const stallFish = (b) => stall(b, () => { for (let i = 0; i < (b.fine ? 14 : 4); i++) b.at(-1.6 + (i % 7) * 0.53, 1, 0.1 + ((i / 7) | 0) * 0.5, () => { b.blob(0, 0, 0, 0.09, 0.07, 0.24, b.jit([0x9fb8bf, 0xc7cfc6, 0xd98a72][i % 3], 0.08), 6); b.both(() => b.tri([0, 0, -0.2], [0.11, 0, -0.36], [-0.11, 0, -0.36], 0x8fa3aa)) }, b.rand() * 0.6); b.box(0, 0.94, 0.35, 3.7, 0.04, 1.2, P.leafDark, 't') })
const stallCloth = (b) => stall(b, () => { for (let i = 0; i < 7; i++) b.box(-1.5 + i * 0.5, 0.94, 0.3, 0.44, 0.16 + (i % 3) * 0.13, 0.9, [P.red, P.linen, P.teal, P.ochre, 0x7a3560, P.linen, P.navy][i]); b.sway(0.04, () => { for (const [x, c] of [[-1.3, 0x7a3560], [0, P.teal], [1.2, P.ochre]]) b.both(() => b.quad([x - 0.45, 1.5, -1.2], [x + 0.45, 1.5, -1.2], [x + 0.45, 2.9, -1.2], [x - 0.45, 2.9, -1.2], c)) }) })
const stallMetal = (b) => stall(b, () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 3 - (i % 2); j++) b.box(-1.5 + i * 0.62, 0.94 + j * 0.13, 0.3, 0.5, 0.12, 0.9 - j * 0.12, [P.copper, 0xcfc9bb, P.iron, C.bronze][i]); for (let i = 0; i < 3; i++) b.at(1 + i * 0.36, 0.94, 0.4, () => b.lathe([[0.1, 0], [0.16, 0.16], [0.09, 0.3], [0.13, 0.36]], b.fine ? 7 : 4, [P.copper, C.gold, C.bronze][i])); b.box(-1.2, 0, 1.25, 1.1, 0.3, 0.5, P.copper); b.box(-1.2, 0.3, 1.25, 0.8, 0.2, 0.4, 0xcfc9bb) })
const stallBank = (b) => stall(b, () => { b.box(0, 0.94, 0.35, 3, 0.05, 0.9, P.teal, 'flrt'); for (let i = 0; i < 8; i++) b.at(-1.2 + i * 0.32, 0.99, 0.25 + (i % 2) * 0.24, () => b.lathe([[0.09, 0], [0.09, 0.06 + (i % 3) * 0.06], [0, 0.06 + (i % 3) * 0.06]], b.fine ? 7 : 4, i % 3 ? C.gold : 0xd8d4c8)); b.box(1.45, 0.94, 0.3, 0.6, 0.42, 0.5, P.oak); b.box(1.45, 1.36, 0.3, 0.64, 0.07, 0.54, C.gold); b.at(-1.55, 0.94, 0.3, () => { b.limb([0, 0, 0], [0, 0.7, 0], 0.03, 0.03, C.bronze, 4); b.limb([-0.3, 0.66, 0], [0.3, 0.66, 0], 0.02, 0.02, C.gold, 4) }) })
function ropewalk(b) { for (let i = 0; i <= 5; i++) { const x = -14 + i * 5.6; for (const s of both) b.limb([x, 0, s * 0.6], [x, 1.25, s * 0.1], 0.07, 0.06, P.wood, 4); b.box(x, 1.2, 0, 0.12, 0.12, 1.1, P.wood) } if (b.fine) for (const z of [-0.35, 0, 0.35]) for (let i = 0; i < 5; i++) rope(b, [-14 + i * 5.6, 1.34, z], [-14 + (i + 1) * 5.6, 1.34, z], 0.12, 0.045); b.at(14.4, 0, 0, () => { b.lathe([[0.1, 0], [0.1, 1]], 5, P.oak); b.lathe([[0.55, 0.6], [0.55, 0.7], [0, 0.72]], b.fine ? 10 : 6, P.wood) }); coil(b, -14.7, 0, 0, 0.4) }
function washing(b) { for (const s of both) b.box(s * 2.9, 0, 0, 0.13, 2.5, 0.13, P.wood, 'fblr'); b.box(0, 2.38, 0, 5.8, 0.035, 0.035, P.rope); b.sway(0.07, () => { for (let i = 0; i < 6; i++) { const x = -2.35 + i * 0.94, h = 0.8 + ((i * 7) % 4) * 0.18; b.both(() => { for (let k = 0; k < 2; k++) b.quad([x - 0.37, 2.38 - (h * (k + 1)) / 2, k ? 0.05 : -0.04], [x + 0.37, 2.38 - (h * (k + 1)) / 2, k ? -0.05 : 0.05], [x + 0.37, 2.38 - (h * k) / 2, k ? 0.05 : 0], [x - 0.37, 2.38 - (h * k) / 2, k ? -0.04 : 0], [P.linen, 0xc23a28, P.linen, 0xe3b46a, 0x2b8290, P.linen][i]) }) } }) }
function garden(b) { b.box(0, 0, 0, 8.4, 0.14, 6.4, 0x8a6442, 'fblrt'); for (const s of both) { if (b.fine) for (let i = 0; i < 15; i++) b.limb([-4.4 + i * 0.63, 0, s * 3.4], [-4.4 + i * 0.63, 0.85, s * 3.4], 0.04, 0.04, P.pale, 3), i % 2 || 0; b.box(0, 0.6, s * 3.4, 9, 0.07, 0.07, P.wood); b.box(s * 4.4, 0.6, 0, 0.07, 0.07, 6.8, P.wood) } b.sway(0.02, () => { for (let r = 0; r < 6; r++) { const x = -3.4 + r * 1.36; if (!b.fine) { b.box(x, 0.14, 0, 0.7, 0.4, 5.4, [0x6f9048, 0x7f9c4e, 0x5f8040][r % 3], 'flrt'); continue } for (let i = 0; i < 6; i++) { const z = -2.5 + i, c = [0x6f9048, 0x8fae52, 0x5f8040, 0x7f9c4e, 0x9aa653, 0x55763a][r]; r % 3 === 2 ? b.at(x, 0.1, z, () => b.lathe([[0.18, 0], [0.24, 0.5], [0, 1.15]], 5, b.jit(c, 0.12))) : b.blob(x, 0.32, z, 0.33, 0.27, 0.33, b.jit(r === 4 ? 0x7d3b5a : c, 0.12), 6) } } }) }
function milestone(b) { b.box(0, 0, 0, 0.9, 0.35, 0.9, P.travertine); b.lathe([[0.32, 0.35], [0.29, 2], [0.2, 2.1], [0, 2.12]], b.fine ? 10 : 6, P.stucco) }
function fishRack(b) { for (const s of both) for (const z of both) b.limb([s * 1.8, 0, z * 0.6], [s * 1.8, 1.9, z * 0.1], 0.06, 0.05, P.wood, 4); b.box(0, 1.8, 0, 3.9, 0.07, 0.07, P.wood); b.box(0, 1.2, 0.2, 3.9, 0.07, 0.07, P.wood); for (let j = 0; j < 2; j++) for (let i = 0; i < (b.fine ? 11 : 4); i++) b.at(-1.65 + (i * 3.3) / (b.fine ? 10 : 3), [1.55, 0.95][j], j * 0.2, () => b.blob(0, 0, 0, 0.09, 0.24, 0.04, b.jit([0xb7c1bd, 0xd9b48c][i % 2], 0.1), 5)) }
function nets(b) { for (const x of [-2.8, 0, 2.8]) b.limb([x, 0, 0], [x, 2.2, 0], 0.07, 0.05, P.wood, 4); b.sway(0.04, () => { const n = b.fine ? 14 : 4; for (let i = 0; i < n; i++) { const F = (t) => [-2.8 + 5.6 * t, 2.1 - 0.35 * Math.abs(Math.sin(t * pi * 2)), 0], p = F(i / n), q = F((i + 1) / n); b.both(() => b.fine && i % 1 === 0 ? (b.quad([p[0], 0.25, 0.25 * Math.sin(i)], [p[0] + 0.06, 0.25, 0.25 * Math.sin(i)], [p[0] + 0.06, p[1], 0], [p[0], p[1], 0], 0x8d7a52), b.quad([p[0], 0.25, 0], [p[0] + 0.05, 0.25, 0], [q[0] + 0.05, q[1], 0], [q[0], q[1], 0], 0x9d8a60)) : b.quad([p[0], 0.4, 0], [q[0], 0.4, 0], q, p, 0x8d7a52)) } if (b.fine) for (const y of [0.6, 1.0, 1.4, 1.75]) b.both(() => b.quad([-2.8, y, 0.02], [2.8, y, 0.02], [2.8, y + 0.05, 0.02], [-2.8, y + 0.05, 0.02], 0x8d7a52)) }); for (let i = 0; i < 6; i++) b.blob(-2.5 + i, 0.2, 0.15, 0.12, 0.12, 0.12, P.red, 5) }
function fireRing(b) { for (let i = 0; i < 8; i++) { const a = (i * pi) / 4; b.blob(Math.sin(a) * 0.65, 0.1, Math.cos(a) * 0.65, 0.2, 0.16, 0.18, b.jit(P.tufaDark, 0.1), 5) } for (const a of [0, 1.1, 2.2]) b.limb([Math.sin(a) * 0.5, 0.06, Math.cos(a) * 0.5], [-Math.sin(a) * 0.5, 0.22, -Math.cos(a) * 0.5], 0.08, 0.07, 0x54382a, 5); b.lit(1.6, () => { for (const [x, z, h] of [[0, 0, 0.8], [0.18, 0.1, 0.5], [-0.17, 0.08, 0.55], [0, -0.18, 0.5]]) b.at(x, 0.15, z, () => b.lathe([[0.13, 0], [0.18, 0.2], [0, h]], 5, [C.ember, C.flame])) }); lamp(b, 0, 0.9, 0, 6, 1, 6.5) }
// ---- trees and what grows
function pine(b) { // the umbrella pine of this coast
  b.limb([0, 0, 0], [0.35, 3.6, 0.1], 0.34, 0.24, 0x8a5636, b.fine ? 7 : 4); b.limb([0.35, 3.6, 0.1], [0.1, 6.6, 0], 0.24, 0.18, 0x7e4e32, b.fine ? 7 : 4)
  if (b.fine) for (let i = 0; i < 5; i++) { const a = i * 1.26; b.limb([0.15, 5.6, 0], [Math.sin(a) * 2.2, 7.5, Math.cos(a) * 2.2], 0.12, 0.07, 0x7e4e32, 4) }
  b.sway(0.05, () => { const L = b.fine ? [[0, 8.5, 0, 2.2], [1.9, 7.9, 0.5, 1.9], [-1.7, 8, 0.9, 1.9], [0.4, 7.8, -2, 1.9], [-0.9, 7.8, -1.5, 1.7], [0.5, 7.7, 2.1, 1.8], [2.2, 7.6, -1.1, 1.4]] : [[0, 8.1, 0, 3.4], [0.9, 8.6, 0.4, 2]]; L.forEach(([x, y, z, r], i) => b.blob(x, y, z, r, r * 0.46, r, b.jit([0x5f7d3a, 0x4d6b34, 0x6d8c40][i % 3], 0.08), b.fine ? 8 : 7)) })
}
function cypress(b) { b.limb([0, 0, 0], [0, 1.2, 0], 0.2, 0.18, 0x7e4e32, 5); b.sway(0.06, () => b.at(0, 0.7, 0, () => b.lathe(b.fine ? [[0.2, 0], [0.85, 0.9], [0.98, 2.3], [0.78, 4.4], [0.4, 6.2], [0, 7.4]] : [[0.3, 0], [0.95, 1.8], [0.55, 5], [0, 7.4]], b.fine ? 8 : 5, b.fine ? [0x35562f, 0x3f6335, 0x35562f, 0x466c3a, 0x4d7540] : 0x3f6335))) }
function fig(b) { b.limb([0, 0, 0], [0.2, 1.7, 0], 0.22, 0.16, 0x9a7a5a, b.fine ? 6 : 4); if (b.fine) for (const [x, z] of [[1, 0.4], [-0.9, 0.5], [0, -1]]) b.limb([0.2, 1.5, 0], [x, 2.6, z], 0.12, 0.07, 0x9a7a5a, 4); b.sway(0.04, () => { const L = b.fine ? [[0, 3.4, 0, 1.4], [1, 2.9, 0.4, 1.1], [-1, 3, 0.5, 1.1], [0.1, 2.9, -1, 1.1]] : [[0, 3.1, 0, 1.9]]; L.forEach(([x, y, z, r], i) => b.blob(x, y, z, r, r * 0.78, r, b.jit([0x7f9640, 0x6a8338, 0x8fa64a][i % 3], 0.08), 7)) }) }
function reeds(b) { // tall stems bending over, brown heads
  b.sway(0.1, () => { for (let i = 0; i < (b.fine ? 22 : 6); i++) { const a = b.rand() * 6.3, r = Math.sqrt(b.rand()) * 1.2, x = Math.sin(a) * r, z = Math.cos(a) * r, h = 1.3 + b.rand() * 1.1, w = b.fine ? 0.045 : 0.11, l = (b.rand() - 0.5) * 0.9, k = (b.rand() - 0.5) * 0.7, c = b.jit([0xa9a95a, 0xc2b36c, 0x8b9a4c][i % 3], 0.1); b.both(() => { if (b.fine) b.quad([x - w, -0.1, z], [x + w, -0.1, z], [x + w * 0.8 + l * 0.3, h * 0.65, z + k * 0.3], [x - w * 0.8 + l * 0.3, h * 0.65, z + k * 0.3], c, 0.65, 0.65, 0.95, 0.95); b.tri(b.fine ? [x - w * 0.8 + l * 0.3, h * 0.65, z + k * 0.3] : [x - w, -0.1, z], b.fine ? [x + w * 0.8 + l * 0.3, h * 0.65, z + k * 0.3] : [x + w, -0.1, z], [x + l, h, z + k], c, 0.95, 0.95, 1.1) }); if (b.fine && i % 4 === 0) b.blob(x + l * 0.5, h * 0.93, z + k * 0.5, 0.055, 0.2, 0.055, 0x8a5a36, 4) } }) }
function tuft(b) { b.sway(0.05, () => { for (let i = 0; i < (b.fine ? 8 : 3); i++) { const a = i * 2.4, x = Math.sin(a) * 0.12, z = Math.cos(a) * 0.12, o = 0.4 + (i % 3) * 0.16; b.both(() => b.tri([x - 0.07, -0.05, z], [x + 0.07, -0.05, z + 0.03], [Math.sin(a) * o, 0.5 + (i % 4) * 0.14, Math.cos(a) * o], b.jit([0xb7ad62, 0x9aa254, 0xc7b873][i % 3], 0.1), 0.75, 0.75, 1.1)) } }) }
function bush(b) { // mastic and rosemary: ragged, many-pointed, never a boulder
  const G = [0x7c8c46, 0x66793c, 0x93a052, 0x586b36]
  b.sway(0.03, () => { const n = b.fine ? 26 : 9; for (let i = 0; i < n; i++) { const a = i * 2.4, t = Math.sqrt((i + 0.5) / n), o = t * 0.95, h = (1.05 - 0.55 * t) * (0.8 + b.rand() * 0.4), w = b.fine ? 0.2 : 0.42, x = Math.sin(a), z = Math.cos(a), p = [x * o * 0.45, 0, z * o * 0.45]; b.both(() => b.quad([p[0] - z * w * 0.4, -0.05, p[2] + x * w * 0.4], [p[0] + x * o * 0.45 - z * w, h * 0.55, p[2] + z * o * 0.45 + x * w], [x * o * 1.1, h, z * o * 1.1], [p[0] + x * o * 0.45 + z * w, h * 0.6, p[2] + z * o * 0.45 - x * w], b.jit(G[i % 4], 0.1), 0.55, 0.9, 1.15, 0.9)) } })
}
function vine(b) { b.box(0, 0, 0, 5.8, 0.16, 0.7, 0x94693f, 'fblrt'); for (const x of [-2.6, 0, 2.6]) b.box(x, 0, 0, 0.09, 1.55, 0.09, P.wood, 'fblr'); b.box(0, 1.35, 0, 5.8, 0.05, 0.05, P.wood); b.sway(0.02, () => { for (let i = 0; i < (b.fine ? 8 : 3); i++) { const n = b.fine ? 8 : 3; b.blob(-2.6 + (5.2 * i) / (n - 1), 1.15 + 0.1 * (i % 2), 0, b.fine ? 0.5 : 1, 0.38, 0.36, b.jit([0x7f9640, 0x6a8338, 0x93a24a][i % 3], 0.1), 5) } }) }
function salt(b) { b.lathe([[0.95, 0], [0.6, 0.5], [0, 0.95]], b.fine ? 9 : 6, [1.15, 1.12, 1.02]); if (b.fine) { b.limb([0.9, 0, 0.5], [0.3, 1.5, 0.2], 0.04, 0.04, P.wood, 4) } }
// ---- the ground's own stones: always drawn alike
function kerb(b) { b.box(-0.5, -0.1, 0, 0.97, 0.21, 0.36, b.jit(0xb9a88c, 0.05), 'fbt'); b.box(0.5, -0.1, 0, 0.97, 0.2, 0.36, b.jit(0xa99879, 0.05), 'fbt') }
function flags(b) { b.quad([-2, 0.012, 2], [2, 0.012, 2], [2, 0.012, -2], [-2, 0.012, -2], 0x9c7f58); let z = -2; for (const d of [1.2, 1.5, 1.3]) { let x = -2; for (const w of d === 1.5 ? [1.1, 1.7, 1.2] : [1.6, 1, 1.4]) { b.quad([x + 0.03, 0.035, z + d - 0.03], [x + w - 0.03, 0.035, z + d - 0.03], [x + w - 0.03, 0.035, z + 0.03], [x + 0.03, 0.035, z + 0.03], b.jit([0xd9bf92, 0xcfb285, 0xe2caa0][(b.rand() * 3) | 0], 0.05)); x += w } z += d } }
function quayEdge(b) { // 4 m of the quay's face, its coping and a mooring ring
  b.box(0, -2, 0.7, 4, 2, 1.1, 0x6f5d44, 'b')
  for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) b.box(-1 + i * 2 + (j % 2 ? 0 : 0.02), -1.9 + j * 0.6, 0.62, 1.96, 0.57, 1.1, b.jit([0xa08a66, 0x8f7b5b, 0xae9870][(i + j) % 3], 0.06), 'b')
  b.box(0, -0.12, 0.5, 3.96, 0.24, 1.2, b.jit(0xd9c49a, 0.04), 'fbt'); b.box(0, -1.3, 0.02, 0.4, 0.4, 0.1, P.iron, 'b')
}
function wharf(b) { // 4 m of the timber landing: piles, a beam, planks
  for (const x of [-1.9, 0.1]) { b.limb([x, -2.2, 0.2], [x, 0.5, 0.16], 0.17, 0.16, P.oak, b.fine ? 6 : 4); b.limb([x + 0.9, -2.2, 0.9], [x + 0.9, -0.1, 0.9], 0.14, 0.14, P.oak, 4) }
  b.box(0, -0.34, 0.38, 4, 0.24, 0.2, P.wood, 'fb'); b.box(0, -2, 1, 4, 2, 0.1, 0x4c3a2b, 'b')
  const n = b.fine ? 9 : 1; for (let i = 0; i < n; i++) b.box(-2 + (4 * (i + 0.5)) / n, -0.1, 1.5, 4 / n - 0.04, 0.17, 2.6, b.jit([P.pale, 0xa87e52, 0x98683e][i % 3], 0.07), 'fbtlr')
}
// ---- tombs
function tombA(b) { b.box(0, 0, 0, 5.6, 0.5, 5.6, P.travertine); for (const q of 'fblr') stones(b, faces(0, 0, 4.6, 4.6)[q], rowsOf(0.5, 4, 0.6), 1.3, { color: P.tufa, vary: 0.08, joint: 0.045, sunk: 0.04 }); b.frame([[0, 3.9, 0.8], [0.4, 4.15], [0.4, 4.45], [0, 4.5]], -2.3, 2.3, -2.3, 2.3, P.stucco, 9); b.box(0, 2.1, 2.33, 2.6, 1.2, 0.12, P.stucco); for (const x of both) for (const z of both) { b.box(x * 1.4, 4.5, z * 1.4, 0.5, 2, 0.5, P.stucco, 'fblr') } b.box(0, 6.5, 0, 3.7, 0.3, 3.7, P.red, 'fblrtd'); b.at(0, 6.8, 0, () => b.lathe([[2.5, 0], [0, 1.6]], 4, b.jit(0xcf5935, 0.06), 0, 2 * pi, pi / 4)); b.at(0, 4.5, 0, () => god(b, 1.4)); lamp(b, 0, 1.2, 3, 2.6, 0, 0) }
function tombB(b) { b.box(0, 0, 0, 7.6, 0.3, 5.6, P.travertine); walls(b, 0, 0, 6.8, 4.8, 0.3, 3, P.plaster, { f: [door(0, 1.2, 0.3, 2)] }, { socle: P.red }); pitched(b, 0, 0, 6.8, 4.8, 3, { along: 'x', rise: 0.42, out: 0.4 }); b.box(-2, 1.3, 2.44, 1.1, 0.9, 0.1, P.stucco); wallLamp(b, 1.4, 1.9, 2.4) }
function tombC(b) { b.box(0, 0, 0, 4.8, 0.4, 4.8, P.travertine); b.lathe([[2, 0.4], [2, 3.2, 0.95], [2.3, 3.4], [2.3, 3.8], [1.9, 3.85], [0.9, 5.2], [0.3, 6.2], [0, 7.1]], b.fine ? 14 : 8, [P.tufa, P.stucco, P.stucco, P.stucco, 0x7c8c46, 0x6f8a3c, 0x5f7d3a]); b.lathe([[2.02, 2.5], [2.02, 2.95]], b.fine ? 14 : 8, P.wine) }
// ---- animals and what people carry
function gull(b) { b.blob(0, 0, 0, 0.13, 0.12, 0.34, P.stucco, 6); b.blob(0, 0.07, 0.3, 0.09, 0.09, 0.1, P.stucco, 6); b.at(0, 0.05, 0.38, () => b.lathe([[0.03, 0], [0, 0.12]], 4, C.gold), 0, 1, pi / 2); for (const s of both) b.both(() => { b.quad([s * 0.08, 0.05, 0.16], [s * 0.08, 0.05, -0.14], [s * 0.55, 0.05, -0.14], [s * 0.55, 0.05, 0.12], 0xc9c4b8); b.tri([s * 0.55, 0.05, 0.12], [s * 0.55, 0.05, -0.14], [s * 0.98, 0.05, -0.16], 0x6a645e) }) }

// ---- the street types: one function each (width, depth, seed, options), front along +z, middle of the plot at 0, 0.
// Plain stand-ins until the shared street models come. To swap one in, change its function here and run bake.mjs: plots,
// streets, doors and collisions are all in ostia.js and stay put. `look` picks a stand-in; its seed is bake.mjs's own.
const standIn = (looks) => (b, w, d, seed, { look = Object.keys(looks)[0] } = {}) => {
  const [draw, W, D] = looks[look]
  return w === W && d === D ? draw(b) : b.at(0, 0, 0, () => draw(b), 0, [w / W, 1, d / D])
}
export const insula = standIn({ jutting: [houseA, 14.4, 13.4], terrace: [houseB, 14.6, 14], gabled: [houseC, 9.8, 8.8], balcony: [houseD, 9.8, 8.8] })
export const atriumHouse = standIn({ plain: [domus, 27, 24] })
export const thermopolium = standIn({ corner: [tavern, 20, 15] })
export const bakehouse = standIn({ plain: [bakery, 16, 13] })
export const fullonica = standIn({ plain: [fullery, 18, 14] })
export const workshop = standIn({ smithy: [smithy, 14, 10], shops: [tabernae, 21, 7.4], potter: [kiln, 12, 9] })
export const warehouse = standIn({ large: [horrea, 46, 26], small: [horreaSmall, 40, 22], portico: [magazzini, 42, 19.8] })
const typed = (type, w, d, seed, look) => [(b) => type(b, w, d, seed, { look }), w, d]

export const models = {
  houseA: typed(insula, 14.4, 13.4, 1, 'jutting'), houseB: typed(insula, 14.6, 14, 1, 'terrace'), houseC: typed(insula, 9.8, 8.8, 1, 'gabled'), houseD: typed(insula, 9.8, 8.8, 1, 'balcony'), yard: [yard, 9, 7], domus: typed(atriumHouse, 27, 24, 1, 'plain'), tabernae: typed(workshop, 21, 7.4, 1, 'shops'), tavern: typed(thermopolium, 20, 15, 1, 'corner'), bakery: typed(bakehouse, 16, 13, 1, 'plain'), fullery: typed(fullonica, 18, 14, 1, 'plain'), smithy: typed(workshop, 14, 10, 1, 'smithy'), kiln: typed(workshop, 12, 9, 1, 'potter'), hut: [hut, 7, 5.6],
  horrea: typed(warehouse, 46, 26, 1, 'large'), horreaSmall: typed(warehouse, 40, 22, 1, 'small'), magazzini: typed(warehouse, 42, 19.8, 1, 'portico'), storesPorch: [storesPorch, 42, 4.2], office: [office, 26, 14], officePorch: [officePorch, 26, 4],
  tempietti: [tempietti, 33.5, 14.6], hercules: [hercules, 15.4, 27], templeA: [templeA, 13, 21], templeB: [templeB, 11, 19],
  wall: [wall, 11, 3.4], roundTower: [roundTower, 8, 8], squareTower: [squareTower, 8, 8], oldWall: [oldWall, 12, 2.6], oldWallLow: [oldWallLow, 12, 2.6], gateRoma: [gateRoma], gateTown: [gateTown], postern: [postern], quayGate: [quayGate], oldGate: [oldGate], fence: [fence, 6, 0.6],
  tombA: [tombA, 6, 6], tombB: [tombB, 8, 6], tombC: [tombC, 5, 5],
  barge: [(b) => barge(b)], bargeLoaded: [bargeLoaded], corbita: [(b) => corbita(b)], corbitaSail: [corbitaSail], coaster: [coaster], skiff: [skiff], fishingBoat: [fishingBoat], wreck: [wreck], stocks: [stocks],
  crane: [crane], sacks: [sacks], amphorae: [amphorae], crates: [crates], ropes: [ropes], bollard: [bollard], dolia: [dolia], timber: [timber], oxcart: [oxcart], handcart: [handcart], scales: [scales], modius: [modius], cippus: [cippus], altar: [altar], puteal: [puteal], statue: [statue], fasti: [fasti], sundial: [sundial], bench: [bench2], lampPost: [lampPost],
  stallFood: [stallFood], stallFish: [stallFish], stallCloth: [stallCloth], stallMetal: [stallMetal], stallBank: [stallBank], ropewalk: [ropewalk], washing: [washing], garden: [garden], milestone: [milestone], fishRack: [fishRack], nets: [nets], fireRing: [fireRing],
  pine: [pine], cypress: [cypress], fig: [fig], reeds: [reeds], tuft: [tuft], bush: [bush], vine: [vine], salt: [salt],
  kerb: [kerb], flags: [flags], quayEdge: [quayEdge], wharf: [wharf],
  gull: [gull], sackLoad: [(b) => sack(b, 0, 0, 0, pi / 2, 0.95)], jarLoad: [(b) => amphora(b, 0, 0, 0, 0.85, P.clay, pi / 2, 0)],
}
