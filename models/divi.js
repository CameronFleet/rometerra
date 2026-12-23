// The Temple of the Deified Trajan and Plotina, as Hadrian may have finished it about AD 125: six giant columns of grey Egyptian granite with white capitals, four more behind them, six down each side.
// `podium` (with the steps and two fire bowls), `temple` (columns, room, beams), `roof` (griffins in the gable, Trajan on top, a Victory on each corner), `people` (a priest at the incense; two men with a rope round a column).
// Its place, its plan and nearly all its trimmings are debated: sources/divi.md. All measures come from D in gallery/plan/divi.js.
import { C, dim, mix, lamp, bar } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import { D, men, incense } from '../gallery/plan/divi.js'
const pi = Math.PI, { min, max, abs } = Math, { STONE: S, faceTo, under, pane } = K, SIDES = [1, -1]
const P = D.podium, ST = D.stair, R = D.room, B = D.beams, DR = R.door, c = D.cols
const MARBLE = [1.2, 1.17, 0.98], IVORY = S.ivory, GRANITE = 0xb2b5ba, DARK = 0x7d828d, INNER = 0x979ba4, GILT = S.gilt, GOLD = 0xe9ae4a, BRONZE = 0x8a5a2c, GREEN = 0x2f6656, WHITE = [1.14, 1.1, 0.94]
const near = (b) => b.level === 2
function podium(b) {
  const h = D.high, o = { h, stone: MARBLE, trim: IVORY, foot: 1, footStone: DARK, course: 0.8, block: 4, base: { high: 0.5, out: 0.28 }, cap: { high: 0.36, out: 0.2 }, top: null }
  T.podium(b, { x0: -P.x, x1: P.x, z0: P.back, z1: ST.front, ...o, sides: 'blr' })
  for (const s of SIDES) { // the blocks that close the steps, each with a bowl of fire
    const [a, e] = s > 0 ? [ST.half, P.x] : [-P.x, -ST.half]; T.podium(b, { x0: a, x1: e, z0: P.front, z1: ST.front, ...o, sides: 'f', joins: { f: s > 0 ? 'l' : 'r' } })
    const m = s > 0 ? faceTo(a, 0, -pi / 2) : faceTo(e, 0, pi / 2), z = (u) => s * u; K.ashlar(b, m, min(z(P.front), z(ST.front)), max(z(P.front), z(ST.front)), 0, h, MARBLE, { course: 1, block: 4 })
    K.slab(b, s > 0 ? a : a - 0.18, s > 0 ? e + 0.18 : e, P.front, ST.front + 0.18, h, IVORY)
    b.at(s * 10.35, h, 16.1, () => { if (b.level) { b.box(0, 0, 0, 0.9, 0.2, 0.9, DARK, 'fblrt'); b.lathe([[0.28, 0.2], [0.15, 0.45], [0.11, 1.25], [0.5, 1.6], [0.54, 1.76], [0, 1.7]], near(b) ? 8 : 5, [BRONZE, BRONZE, BRONZE, GILT, BRONZE]); b.lit(1.6, () => b.lathe([[0.26, 1.72], [0.32, 1.9], [0.15, 2.25], [0, 2.6]], 5, [C.ember, C.ember, C.flame])) } else b.lathe([[0.12, 0], [0.5, 1.7], [0, 2.4]], 4, [BRONZE, C.ember]) })
    lamp(b, s * 10.35, h + 2.3, 16.1, 8, 1.2)
  }
  T.steps(b, { x0: -ST.half, x1: ST.half, z: P.front, n: D.steps, stone: MARBLE, long: 6.4 })
  const e = 0.18, floor = (x0, x1, z0, z1, nx, nz) => K.paving(b, { x0, x1, z0, z1, y: h, nx: near(b) ? nx : 1, nz: near(b) ? nz : 1, joint: near(b) ? 0.014 : 0, color: (i, j) => b.jit(near(b) && (i + j) % 2 ? mix(IVORY, GRANITE, 0.4) : IVORY, near(b) ? 0.03 : 0), bed: dim(S.travertine, 0.6) })
  if (b.level) { floor(-P.x - e, P.x + e, R.front - 0.3, P.front, 9, 4); for (const s of SIDES) K.slab(b, s > 0 ? R.x - 0.1 : -P.x - e, s > 0 ? P.x + e : 0.1 - R.x, P.back - e, R.front - 0.3, h, IVORY) } else K.slab(b, -P.x - e, P.x + e, P.back - e, P.front, h, IVORY)
}
function temple(b) {
  const giant = (x, z, front) => b.at(x, D.high, z, () => (near(b) && front ? K.column(b, { ...K.orderOf(c.h, c.r), shaft: GRANITE, white: MARBLE, fluted: false, sides: 9 }) : near(b) ? K.column(b, { ...K.orderOf(c.h, c.r), shaft: z === c.second && abs(x) < 9 ? INNER : GRANITE, white: MARBLE, fluted: false, slim: true }) : T.rowColumn(b, c.h, c.r, GRANITE, MARBLE, front ? 4 : 3)))
  for (const x of c.xs) { giant(x, c.z, true); if (abs(x) < 9 && b.level) giant(x, c.second, false) }
  for (const s of SIDES) for (const z of c.sides) giant(s * 10, z, false)
  // the room: white blocks, flat pillars of the same grey granite
  T.room(b, { x: R.x, z0: R.back, z1: R.front, y: D.high, h: c.h, door: DR, thick: R.thick, stone: MARBLE, trim: IVORY, course: 1.75, block: 5, pillar: 0.9, vary: 0.02 })
  for (const s of SIDES) { const m = faceTo(s * R.x, 0, (s * pi) / 2, D.high); for (const z of [-13.0, -9.2, -5.4, -1.6]) { const u = -s * z; bar(b, m, u, 0.7, u, c.h - 1.2, 0.9, 0.14, GRANITE); pane(b, m, u - 0.55, u + 0.55, c.h - 1.2, c.h, 0.2, MARBLE) } }
  { const m = faceTo(0, R.back, pi, D.high); for (const u of [-9.6, -5.9, -2, 2, 5.9, 9.6]) { bar(b, m, u, 0.1, u, c.h - 1.2, 0.95, 0.16, GRANITE); pane(b, m, u - 0.6, u + 0.6, c.h - 1.2, c.h, 0.2, MARBLE) } } // six flat pillars on the back wall
  for (const s of SIDES) { // the straight wall that closes the colonnades at the back
    const [a, e] = s > 0 ? [R.x, B.x - 0.12] : [0.12 - B.x, -R.x]; b.box((a + e) / 2, D.high, R.back + 0.35, e - a, c.h, 0.7, MARBLE, s > 0 ? 'fbr' : 'fbl')
    const w = faceTo(s * 4.4, R.front, 0, D.high); pane(b, w, -1.5, 1.5, 1.0, 8.4, 0.03, b.level ? GREEN : mix(GRANITE, GREEN, 0.35)); if (b.level) { pane(b, w, -1.25, 1.25, 1.25, 8.15, 0.05, MARBLE); pane(b, w, -0.95, 0.95, 1.6, 7.8, 0.07, GRANITE) }
    if (near(b)) K.torch(b, s * 2.75, D.high + 3.3, R.front, 0, { power: 6, halo: 0.9 }); else lamp(b, s * 2.75, D.high + 3.6, R.front + 0.5, 6, 0.9)
    b.at(s * DR.half, D.high, R.front - 0.45, () => T.leaf(b, DR.half - 0.02, DR.high, { rows: 4, studs: false, ring: b.level === 2, thick: 0.1 }), 0, [-s, 1, 1])
  }
  T.entablature(b, { x0: -B.x, x1: B.x, z0: B.back, z1: B.front, y: D.top, high: B.high, stone: MARBLE, pale: IVORY, trim: S.shade, frieze: GREEN, out: D.lean, teeth: 0.8, porch: { z: R.front + 0.02, thick: 1.15, nu: 6, nv: 2, back: GREEN, room: { x: R.x, back: R.back } } })
  if (!b.level) for (const s of 'fblr') { const [m, w] = T.sideOf({ x0: -B.x, x1: B.x, z0: B.back, z1: B.front }, s); pane(b, m, -w, w, D.top + B.high * 0.35, D.top + B.high * 0.68, 0.024, GREEN) } // the frieze keeps its colour from afar
  K.letters(b, faceTo(0, B.front), 'DIVO·TRAIANO·ET·DIVAE·PLOTINAE', 0, D.top + B.high * 0.39, 0.62, 16.5, { color: GILT, h: 0.04, out: 0.03 })
}
// ------------------------------------------------------------------------------------------------------------ the gable: two griffins at a tall lamp
// One griffin seen from the side, 1 tall, looking to +x: a lion's body sitting, one paw raised, an eagle's head, a high wing.
const BODY = [[-0.42, 0], [0.02, 0], [0.04, 0.14], [0.2, 0.0], [0.33, 0.0], [0.27, 0.36], [0.3, 0.56], [0.16, 0.66], [-0.08, 0.46], [-0.36, 0.34], [-0.5, 0.16]]
const HEAD = [[0.12, 0.6], [0.29, 0.52], [0.31, 0.72], [0.45, 0.72], [0.46, 0.8], [0.34, 0.9], [0.27, 0.98], [0.23, 0.88], [0.13, 0.8]]
const PAW = [[0.24, 0.36], [0.45, 0.42], [0.58, 0.56], [0.52, 0.62], [0.4, 0.52], [0.22, 0.48]]
const fan = (b, map, pts, h, color, deep, s = 1) => { // a flat shape standing off the wall, from its middle; near with an edge
  const n = pts.length, m = pts.reduce((q, p) => [q[0] + p[0] / n, q[1] + p[1] / n], [0, 0]), turn = pts.reduce((q, p, i) => q + p[0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * p[1], 0) * s > 0
  const at = (p, e) => map(p[0], p[1], e); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], [a, e] = turn ? [p, q] : [q, p]; b.tri(at(m, h * 1.25), at(a, h), at(e, h), color); if (deep) b.quad(at(a, 0), at(e, 0), at(e, h), at(a, h), dim(color, 0.6)) }
}
const shape = (b, m, pts, h, color, s) => fan(b, m, pts, h, color, near(b), s)
function griffin(b, map, k, s, u0) { // s: 1 looks to the right
  const m = (u, v, h) => map(u0 + s * u * k, v * k, h)
  if (!b.level) { const q = [[-0.42, 0], [0.33, 0], [0.4, 0.8], [0.2, 0.95], [-0.08, 0.46], [-0.5, 0.2]]; shape(b, m, q, 0.1, GILT, s); shape(b, m, [[0.1, 0.5], [-0.62, 1.0], [-0.5, 0.45]], 0.12, GOLD, s); return }
  for (const [pts, h, color] of [[BODY, 0.12, GILT], [PAW, 0.16, GILT], [HEAD, 0.17, GOLD]]) shape(b, m, pts, h, color, s)
  for (let i = 0; i < 4; i++) { const a = 1.95 + i * 0.27, l = 0.68 - i * 0.05, r = [0.08 - i * 0.05, 0.52 - i * 0.03], e = [r[0] + Math.cos(a) * l, r[1] + Math.sin(a) * l], w = 0.075, x = -Math.sin(a) * w, y = Math.cos(a) * w; shape(b, m, [[r[0] - x, r[1] - y], [e[0] - x * 0.8, e[1] - y * 0.8], [e[0] + x * 0.3, e[1] + y * 0.3 + 0.05], [r[0] + x, r[1] + y]], 0.2 + i * 0.015, i % 2 ? GILT : GOLD, s) } // the wing's feathers
  if (near(b)) { const t = [[-0.44, 0.08], [-0.66, 0.12], [-0.72, 0.32], [-0.6, 0.44]]; for (let i = 0; i < 3; i++) { const [p, q] = [m(...t[i], 0.12), m(...t[i + 1], 0.12)]; b.limb(p, q, 0.05, 0.045, GILT, 4, false) } } // tail
}
function gable(b, side) {
  const m = faceTo(0, 0); if (side === 'b') return shape(b, m, [[0, 0.5], [1.5, 1.5], [0, 2.5], [-1.5, 1.5]], 0.08, GILT, 1)
  for (const s of SIDES) griffin(b, m, 2.3, -s, s * 2.35)
  b.at(0, 0.02, 0.22, () => { b.lathe([[0.4, 0], [0.13, 0.3], [0.12, 1.5], [0.42, 1.95], [0.48, 2.1], [0, 2.05]], near(b) ? 8 : 4, [GILT, GOLD, GILT, GOLD, GILT]); b.lathe([[0.3, 2.08], [0.34, 2.3], [0.14, 2.7], [0, 3.05]], near(b) ? 6 : 4, [0xd8662f, 0xe88a3c, 0xf2b45a]) })
}
function roof(b) {
  const o = { X: B.x, z0: B.back, z1: B.front, y: D.eave, slope: D.slope, out: D.out }
  T.roof(b, { ...o, stone: MARBLE, trim: IVORY, line: GILT, field: GREEN, cols: 13, rows: 4, teeth: 0.8, eaves: false, picture: (s) => gable(b, s) })
  b.at(0, D.ridge - 0.35, B.front - 0.2, () => { b.box(0, 0, 0, 1.7, 0.8, 1.4, MARBLE, 'fblrt'); b.at(0, 0.8, 0, () => K.figure(b, 'general', { stone: GILT, robe: GILT, cloak: GOLD, metal: GILT, leather: GILT, fine: 1 }), 0, 2.9) })
  for (const s of SIDES) b.at(s * (B.x - 0.2), D.eave + 0.2, B.front - 0.1, () => { b.box(0, 0, 0, 1.0, 0.5, 1.0, MARBLE, 'fblrt'); b.at(0, 0.5, 0, () => { K.figure(b, 'lady', { stone: GILT, robe: GOLD, cloak: GILT, spear: false, fine: 0 }); T.wings(b, GILT) }, 0, 2.1) })
}
function people(b) {
  const y = D.high, at = (q, fn) => b.at(q.x, y, q.z, fn, q.yaw)
  b.at(incense.x, y, incense.z, () => { if (!b.level) return b.lathe([[0.3, 0], [0.4, 1.0], [0, 1.2]], 4, BRONZE); b.box(0, 0, 0, 0.8, 0.16, 0.8, DARK, 'fblrt'); b.lathe([[0.22, 0.16], [0.12, 0.4], [0.14, 0.75], [0.42, 1.0], [0.44, 1.12], [0, 1.08]], 8, [BRONZE, BRONZE, GILT, GILT, BRONZE]); b.lit(1.2, () => b.lathe([[0.2, 1.08], [0.16, 1.22], [0, 1.34]], 5, [C.ember, C.flame])) })
  lamp(b, incense.x, y + 1.5, incense.z, 4, 0.7)
  at(men.priest, () => T.person(b, { toga: WHITE, tunic: 0x8f3440, pose: 'speak', hair: 0x9a9086 }))
  at(men.rope, () => T.person(b, { tunic: 0xc9744a, pose: 'hold' }))
  at(men.clerk, () => { T.person(b, { tunic: GREEN, pose: 'hold', hair: 0x6b3a22 }); if (b.level) b.at(0, 1.0, 0.46, () => b.box(0, 0, 0, 0.44, 0.05, 0.34, 0xe8c07a, 'fblrtd'), 0, 1, 0.4) })
  if (b.level) b.at(6.1, y, c.z, () => { b.lathe([[0.72, 1.06], [0.77, 1.1], [0.72, 1.14]], near(b) ? 14 : 8, 0xe8c07a); b.limb([-0.73, 1.1, 0], [-1.05, 1.05, 0], 0.035, 0.035, 0xe8c07a, 4) }) // the rope, once round the shaft
}
export default {
  id: 'divi', kind: 'grand', name: 'Temple of the Deified Trajan', sub: 'Behind Trajan’s Column, Hadrian’s work, about AD 125',
  notes: [
    { kind: 'known', text: 'None of this stood here in 49 BC. Trajan died in AD 117 and was declared a god. His heir Hadrian, says his ancient biographer, built him a temple.' },
    { kind: 'likely', text: 'It was a temple for two: Trajan and his wife Plotina. A stone from Hadrian honours both as his deified parents, but it never mentions a temple.' },
    { kind: 'known', text: 'Where the temple stood is still argued. Under the palace here archaeologists found heavy foundations. One team sees its podium and stairs; others say there was no temple on this spot.' },
    { kind: 'known', text: 'What did turn up is huge: pieces of grey granite column up to 2 metres thick, and a white capital 2.07 metres high. Whether they come from the temple isn’t certain.' },
    { kind: 'likely', text: 'Whole, one shaft was nearly 15 metres of a single stone, from a desert quarry in Egypt. One big piece came out of the palace cellars in 1836 and lies by Trajan’s Column.' },
    { kind: 'known', text: 'Hadrian put up buildings everywhere but, his biographer says, wrote his own name on only one: this temple. Other stones in Rome prove the biographer wrong.' },
    { kind: 'known', text: 'The writer Aulus Gellius once sat in the library of Trajan’s temple, looking for something else, and got lost in old edicts about clearing nets out of rivers.' },
    { kind: 'guessed', text: 'Six columns across the front. One scholar draws six; the archaeologist who dug here says at least eight, because the columns are so big. We had room for six.' },
    { kind: 'guessed', text: 'The griffins in the gable. A marble cornice with cupids and griffins was dug up here in the eighteenth century, but nobody knows which building it came from.' },
    { kind: 'guessed', text: 'The words on the front, the side columns, the darker row behind, the green, the statues on the roof, and two men finding out how much rope goes round a column.' },
  ],
  pieces: {
    podium: { w: 23, d: 35, h: 3, versions: ['near', 'mid', 'far'], cell: 0.4, draw: podium },
    temple: { w: 22, d: 27, h: 18, versions: ['near', 'mid', 'far'], cell: 0.4, draw: temple },
    roof: { w: 23, d: 28, h: 25, versions: ['near', 'mid', 'far'], cell: 0.4, draw: roof },
    people: { versions: ['near', 'mid', 'far'], cell: 0.16, reach: 5, draw: people },
  },
}
