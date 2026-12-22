// The Temple of Antoninus and Faustina on the Sacra Via, soon after AD 161, at about 0.4 of its size. `podium` (with the steep stair and its altar), `temple` (cipollino columns, room, beam with the griffins), `roof`, `things` (statues, fires, the empress on her throne).
// All measures come from D in gallery/plan/mark1.js.
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import { STONE as S, faceTo, pane, on } from '../kit/forum.js'
import { C, dim, mix, lamp, bar } from '../kit/parts.js'
import { garland, brazier } from '../kit/kit.js'
import { D } from '../gallery/plan/mark1.js'
const pi = Math.PI, { max, min } = Math, SIDES = [1, -1], near = (b) => b.level === 2
const P = D.podium, ST = D.stair, R = D.room, B = D.beams, Y0 = P.high + D.cols.h
const MARBLE = [1.12, 1.07, 0.86], PALE = S.luna, IVORY = S.ivory, SEA = 0x9db795, GILT = [1.12, 0.7, 0.18], BLUE = 0x35607a, RED = 0x8f3a32

const stub = (b, h, c, y = 0) => { b.box(0, y, 0, h * 0.3, h * 0.84, h * 0.22, c, 'fblr'); b.box(0, y + h * 0.84, 0, h * 0.13, h * 0.16, h * 0.13, c, 'fblr') } // a statue seen from far
function podium(b) {
  const L = b.level, o = { h: P.high, stone: MARBLE, trim: PALE, course: 0.48, block: 1.8, base: { high: 0.4, out: 0.2 }, cap: { high: 0.3, out: 0.17 }, top: null, vary: 0.04 }
  T.podium(b, { x0: -P.x, x1: P.x, z0: P.back, z1: P.front, ...o, sides: 'blr', joins: { r: 'l', l: 'r' } })
  for (const s of SIDES) { // the blocks beside the stair, each for a statue
    const [x0, x1] = s > 0 ? [ST.half, P.x] : [-P.x, -ST.half]; T.podium(b, { x0, x1, z0: P.front, z1: ST.foot - 0.05, ...o, sides: s > 0 ? 'fr' : 'fl', joins: s > 0 ? { r: 'r', f: 'l' } : { l: 'l', f: 'r' } })
    const m = faceTo(s * ST.half, (P.front + ST.foot) / 2, (-s * pi) / 2), l = (ST.foot - P.front) / 2; K.ashlar(b, m, -l, l - (s > 0 ? 0 : 0), 0, P.high, MARBLE, { course: 0.48, block: 1.8, vary: 0.04 })
    K.slab(b, min(x0, s > 0 ? x0 : x0 - 0.15), max(x1, s > 0 ? x1 + 0.15 : x1), P.front, ST.foot + 0.1, P.high, PALE)
  }
  T.steps(b, { x0: -ST.half, x1: ST.half, z: P.front, n: ST.n, tread: ST.tread, stone: IVORY, long: 1.7 })
  K.paving(b, { x0: -P.x - 0.15, x1: P.x + 0.15, z0: P.back - 0.15, z1: P.front, y: P.high, nx: near(b) ? 8 : 1, nz: near(b) ? 5 : 1, joint: near(b) ? 0.012 : 0, bed: 0xa89a78, color: () => b.jit(IVORY, L ? 0.05 : 0) })
  // the altar half way up
  const A = D.altar; b.at(0, 0, A.z, () => { b.box(0, 0, 0, A.w + 0.3, 1.0, A.d + 0.28, PALE, 'flrt'); b.at(0, 1.0, 0, () => { K.pedestal(b, A.w, 0.95, A.d, { stone: MARBLE, trim: PALE, foot: 0.12, crown: 0.12 }); if (near(b)) K.swags(b, faceTo(0, A.d / 2 - 0.07), -A.w / 2 + 0.12, A.w / 2 - 0.12, 0.3, 0.42, { wide: 0.55 }) }) })
}
const spots = T.prostyle({ xs: D.cols.xs, z: D.cols.z, gap: D.cols.gap, deep: D.cols.deep })
function temple(b) {
  const L = b.level
  for (const q of spots) T.at(b, q, P.high, () => { // smooth green-veined shafts, each of one stone, white capitals
    if (L < 2) return T.rowColumn(b, D.cols.h, D.cols.r, SEA, PALE)
    const { h, r } = D.cols, o = K.orderOf(h, r), t = r * 0.87, H = h - o.cap, n = 10
    b.box(0, 0, 0, r * 2.72, o.base * 0.32, r * 2.72, PALE); b.lathe([[r * 1.32, o.base * 0.32, 0.75], [r * 1.34, o.base * 0.6], [r * 1.1, o.base * 0.75, 0.6], [r * 1.05, o.base, 0.8]], 8, PALE)
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const f = (k) => r + (t - r) * (k / 3) ** 1.5, y = (k, q) => (k === 0 ? o.base : k === 3 ? H : o.base + ((H - o.base) * k) / 3 + ((q * 5) % 3) * 0.16), a = (i * 2 * pi) / n, c = ((i + 1) * 2 * pi) / n, V = (e, k, q) => [Math.sin(e) * f(k), y(k, q % n), Math.cos(e) * f(k)]; b.quad(V(a, j, i), V(c, j, i + 1), V(c, j + 1, i + 1), V(a, j + 1, i), b.jit((i + j * 2) % 5 === 0 ? 0x7f9c7c : (i * 3 + j) % 4 === 0 ? 0xc3cfae : SEA, 0.05)) }
    b.at(0, H, 0, () => K.capital(b, t, o.cap, PALE))
  })
  T.room(b, { x: R.x, z0: R.back, z1: R.front, y: P.high, h: D.cols.h, door: R.door, thick: R.thick, pillar: 0.52, pillars: { b: 3, r: 0, l: 0 }, plinth: 0.42, course: 0.7, block: 1.6, stone: MARBLE, trim: PALE, out: 0.08, frame: { t: 0.2, lintel: 0.34 } })
  T.entablature(b, { x0: -B.x, x1: B.x, z0: B.back, z1: B.front, y: Y0, high: B.high, stone: PALE, pale: IVORY, trim: S.shade, frieze: L ? BLUE : mix(BLUE, PALE, 0.35), teeth: 0.5, porch: { z: R.front, thick: 0.5, nu: 5, nv: 2, back: BLUE, deep: 0.14, room: { x: R.x, back: R.back } } })
  const m = faceTo(0, B.front), v = (t) => Y0 + B.high * t
  K.flatLetters(b, m, 'DIVO·ANTONINO·ET', 0, v(0.405), 0.24, 6.2, { color: GILT, h: 0.03, out: 0.02 }); K.flatLetters(b, m, 'DIVAE·FAVSTINAE·EX·S·C', 0, v(0.07), 0.24, 7.0, { color: 0x8a3a1c, h: 0.05, out: 0.02 })
  // the frieze that artists have copied ever since: griffins in pairs about a lampstand
  for (const s of L ? 'lrb' : '') { const [q, l] = T.sideOf({ x0: -B.x, x1: B.x, z0: B.back, z1: B.front }, s, v(0.375)), n = Math.round((2 * l) / 1.62), w = (2 * l) / n; for (let i = 0; i < n; i++) on(b, q, -l + (i + 0.5) * w, 0, 0.025, () => griffins(b, w, B.high * 0.27)) }
  // the empress in the half-dark of her room
  const y = P.high; if (!L) return pane(b, faceTo(0, R.front - R.thick, 0, y), -R.door.half, R.door.half, 0, R.door.high, 0, 0x4a3028)
  const z0 = R.back + 0.35, z1 = R.front - R.thick, X = 1.9
  pane(b, faceTo(0, z0, 0, y), -X, X, 0, 5.2, 0, RED); for (const s of SIDES) pane(b, faceTo(s * X, (z0 + z1) / 2, (-s * pi) / 2, y), -(z1 - z0) / 2, (z1 - z0) / 2, 0, 5.2, 0, dim(RED, 0.85)); K.slab(b, -X, X, z0, z1, y + 0.01, S.bardiglio); pane(b, K.under(0, y + 5.2, 0), -X, X, z0, z1, 0, dim(C.wood, 0.7)); pane(b, faceTo(0, z1, pi, y), -X, -R.door.half, 0, 5.2, 0, RED); pane(b, faceTo(0, z1, pi, y), R.door.half, X, 0, 5.2, 0, RED); pane(b, faceTo(0, z1, pi, y), -R.door.half, R.door.half, R.door.high, 5.2, 0, RED)
}
function griffins(b, w, h) { // two of them, sitting up, a paw raised to the lamp between them; h the frieze's height
  const g = [1.14, 1.06, 0.8], d = 0.03, k = h
  if (b.level < 2) { for (const s of SIDES) { const q = [[s * 0.1 * w, 0.05 * k, d], [s * 0.42 * w, 0.05 * k, d], [s * 0.36 * w, 0.62 * k, d], [s * 0.16 * w, 0.95 * k, d]]; b.quad(...(s > 0 ? q : q.reverse()), g) } return }
  const f = (pts, c, s) => { const q = pts.map(([x, y, z = d]) => [s * x * w, y * k, z]); if (s < 0) q.reverse(); q.length === 4 ? b.quad(...q, c) : b.tri(...q, c) }
  for (const s of SIDES) {
    f([[0.17, 0.05], [0.4, 0.05], [0.38, 0.4], [0.17, 0.62, 0.06]], g, s) // body
    f([[0.13, 0.55, 0.06], [0.23, 0.5, 0.06], [0.2, 0.95, 0.05], [0.13, 0.9, 0.05]], g, s); f([[0.075, 0.76], [0.14, 0.7, 0.06], [0.14, 0.86, 0.06]], GILT, s); f([[0.14, 0.9], [0.19, 0.9], [0.18, 1.0]], g, s) // neck, beak, ear
    f([[0.23, 0.42, 0.07], [0.31, 0.36, 0.05], [0.47, 0.97, 0.03], [0.3, 0.86, 0.05]], dim(g, 0.82), s); f([[0.23, 0.46, 0.08], [0.3, 0.7, 0.06], [0.33, 0.99, 0.04], [0.24, 0.8, 0.06]], g, s) // wing
    f([[0.07, 0.4], [0.17, 0.24], [0.19, 0.36], [0.08, 0.48]], g, s); f([[0.13, 0.04], [0.23, 0.04], [0.21, 0.34], [0.17, 0.34]], dim(g, 0.9), s); f([[0.4, 0.06], [0.47, 0.3], [0.44, 0.5], [0.43, 0.3]], g, s) // paw, foreleg, tail
  }
  f([[-0.035, 0.03], [0.035, 0.03], [0.018, 0.62], [-0.018, 0.62]], GILT, 1); f([[-0.05, 0.62], [0.05, 0.62], [0.035, 0.76], [-0.035, 0.76]], GILT, 1); f([[-0.03, 0.76], [0.03, 0.76], [0, 1.0]], C.ember, 1)
}
function roof(b) {
  const L = b.level, o = { X: B.x, z0: B.back, z1: B.front, y: D.eave, slope: D.slope, out: D.out }
  T.roof(b, { ...o, stone: PALE, trim: IVORY, line: GILT, field: BLUE, cols: 6, rows: 3, teeth: 0.5, eaves: false, picture: (s) => { // the empress carried up by an eagle
    if (!L) return; const g = GILT
    if (s !== 'f') return b.at(0, 0.62, 0, () => b.lathe([[0.42, 0], [0.32, 0.08], [0, 0.12]], near(b) ? 10 : 6, [g, PALE]), 0, 1, pi / 2)
    for (const e of SIDES) { b.both(() => { for (let i = 0; i < (near(b) ? 4 : 2); i++) { const t = i / 4, x = 0.18 + t * 0.85; b.quad([e * x, 0.62 + t * 0.1, 0.08], [e * (x + 0.3), 0.62 + t * 0.06, 0.06], [e * (x + 0.42), 0.18 - t * 0.05, 0.05], [e * (x + 0.12), 0.12, 0.07], i % 2 ? dim(g, 0.8) : g) } }) }
    K.swell(b, [[0, 0.06, 0.14, 0.12], [0, 0.4, 0.2, 0.2], [0, 0.7, 0.1, 0.16]], g); b.at(0, 0.5, 0.12, () => K.figure(b, 'lady', { stone: PALE, robe: IVORY, cloak: 0xa8504a, fine: 0, spear: false }), 0, 0.95)
    if (near(b)) for (const e of SIDES) b.at(e * 2.35, 0.02, 0.1, () => { b.lathe([[0.16, 0], [0.09, 0.12], [0.2, 0.3], [0, 0.36]], 7, IVORY); b.limb([0, 0.3, 0], [e * 0.1, 0.52, 0], 0.05, 0.01, C.ember, 4) })
  } })
  const top = T.ridgeOf(o)
  b.at(0, top - 0.22, B.front + 0.05, () => { // the four-horse chariot of the coins
    b.box(0, -0.1, -0.25, 2.5, 0.34, 1.5, IVORY, 'fblrt'); const g = GILT, was = b.level; if (L === 2) b.level = 1
    for (const [i, x] of [-0.84, -0.28, 0.28, 0.84].entries()) if (L) b.at(x, 0.24, 0.02, () => K.horse(b, { coat: g, lift: i % 2 ? 1 : -1 }), 0, 0.68)
    if (!L) { b.box(0, 0.24, 0.1, 1.9, 0.75, 0.7, g, 'fblrt'); return b.at(0, 0.5, -0.7, () => stub(b, 1.35, g)) }
    b.level = was; b.box(0, 0.5, -0.78, 0.62, 0.42, 0.34, dim(g, 0.85), 'fblr'); b.at(0, 0.62, -0.78, () => K.figure(b, 'toga', { stone: g, robe: g, cloak: dim(g, 0.8), fine: 0 }), 0, 1.15)
  })
  for (const s of SIDES) b.at(s * (B.x - 0.05), D.eave + 0.2, B.front + 0.05, () => { if (!L) return stub(b, 1.3, GILT, 0.3); b.box(0, -0.05, 0, 0.62, 0.36, 0.62, IVORY, 'fblrt'); b.at(0, 0.3, 0, () => { K.figure(b, 'lady', { stone: GILT, robe: GILT, cloak: dim(GILT, 0.8), fine: 0, spear: false }); if (L) b.both(() => { for (const e of SIDES) { b.quad([e * 0.05, 0.62, -0.07], [e * 0.2, 0.4, -0.16], [e * 0.4, 0.86, -0.2], [e * 0.1, 0.84, -0.08], dim(GILT, 0.9)); b.tri([e * 0.1, 0.84, -0.08], [e * 0.4, 0.86, -0.2], [e * 0.34, 1.12, -0.2], GILT) } }) }, s * 0.35, 1.3) })
}
function things(b) {
  const L = b.level
  for (const s of SIDES) b.at(s * (ST.half + P.x) / 2, P.high, 3.6, () => { if (!L) return stub(b, 2.25, PALE); K.pedestal(b, 0.82, 0.5, 0.82, { stone: IVORY, trim: PALE }); b.at(0, 0.5, 0, () => K.figure(b, s > 0 ? 'lady' : 'toga', { stone: PALE, robe: IVORY, cloak: s > 0 ? 0xa8504a : 0x6b3a5a, spear: false }), -s * 0.12, 1.75) })
  b.at(0, 1.95, D.altar.z, () => { if (L) { b.box(0, 0, 0, 0.75, 0.05, 0.5, 0x5a4a40, 'fblrt'); b.lit(1.6, () => { for (const [x, h] of [[0, 0.5], [0.17, 0.3], [-0.18, 0.34]]) b.at(x, 0.04, 0, () => b.lathe([[0.08, 0], [0.13, h * 0.3], [0, h]], 5, [C.ember, C.flame])) }) } else b.lathe([[0.16, 0], [0, 0.45]], 4, C.ember) }); lamp(b, 0, 2.5, D.altar.z, 6, 1.1)
  // Faustina enthroned, seen through the open door
  if (L) b.at(0, P.high, -3.12, () => { const g = [1.16, 1.02, 0.74]; b.box(0, 0, 0, 1.25, 0.62, 0.8, PALE, 'flrt'); b.at(0, 0.62, 0, () => { b.box(0, 0, -0.2, 0.95, 1.75, 0.16, GILT, 'fblrt'); b.box(0, 0, 0, 0.9, 0.66, 0.5, GILT, 'flrt'); b.at(0, 0, 0.08, () => { b.lathe([[0.4, 0, 0.7], [0.36, 0.5], [0.3, 0.72], [0, 0.78]], near(b) ? 9 : 6, g); b.lathe([[0.24, 0.68], [0.29, 1.15], [0.2, 1.36], [0, 1.42]], near(b) ? 9 : 6, dim(g, 0.95)); b.blob(0, 1.6, 0.02, 0.14, 0.18, 0.15, g, 5); b.at(0, 1.72, -0.03, () => b.lathe([[0.16, -0.08], [0.15, 0.02], [0.08, 0.1], [0, 0.12]], 6, dim(g, 0.62))); b.limb([-0.28, 1.2, 0.02], [-0.44, 0.9, 0.25], 0.08, 0.06, g, 5); b.limb([-0.46, 0.05, 0.3], [-0.46, 1.8, 0.3], 0.025, 0.025, GILT, 4); b.limb([0.28, 1.2, 0.02], [0.3, 0.8, 0.35], 0.08, 0.06, g, 5) }) }) })
  if (L) for (const s of SIDES) b.at(s * D.room.door.half, P.high, D.room.front - 0.2, () => T.leaf(b, D.room.door.half - 0.02, D.room.door.high, { rows: 3, studs: false, ring: false, thick: 0.07 }), s > 0 ? pi / 2 + 0.03 : pi / 2 - 0.03, [0.45, 1, s])
  lamp(b, 0, P.high + 2.6, -2.55, 5, 0)
  if (near(b)) { const m = faceTo(0, R.front, 0, P.high); for (const s of SIDES) on(b, m, s * 2.42, 4.2, 0.05, () => garland(b, 1.6, 0.42, 0.09, [0x5f7a34, 0x7f8c3a, 0x4d6b34], 7)) }
  for (const s of SIDES) K.torch(b, s * 1.35, P.high + 2.4, R.front, 0, { power: 4, halo: 0.8 })
}
export default {
  id: 'mark1', kind: 'grand', name: 'Temple of Antoninus and Faustina', sub: 'Sacra Via, as it was soon after AD 161',
  notes: [
    { kind: 'known', text: 'It wasn’t there in 49 BC. The Senate voted this temple to the empress Faustina when she died, in AD 141. Twenty years later her husband Antoninus Pius joined her in it.' },
    { kind: 'known', text: 'The two lines tell the story. Hers, on the lower beam, came first: “to the goddess Faustina”. “To the god Antoninus and” was squeezed in above it later.' },
    { kind: 'known', text: 'The columns are single pieces of cipollino, a green-veined marble from the Greek island of Euboea, 17 metres high. They still stand. Ours are 6.5 metres.' },
    { kind: 'known', text: 'Griffins and lampstands run along the sides under the roof. Artists have copied this frieze since the sixteenth century.' },
    { kind: 'known', text: 'A steep stair with an altar in the middle of it. Remains of the altar are still there.' },
    { kind: 'likely', text: 'A chariot and winged Victories on the roof, statues beside the stair, and Faustina on a throne inside. They are known from coins.' },
    { kind: 'known', text: 'A church moved in by the Middle Ages, and that saved the temple. Its door hangs high above the steps today: that was the ground before the excavations, not the Roman street.' },
    { kind: 'guessed', text: 'The blue and gilding, the picture in the gable, and which figures stand by the stair. The room is much shorter than the real one.' },
  ],
  pieces: { podium: { w: 9.7, d: 9, h: 12, cell: 0.16, draw: podium }, temple: { cell: 0.17, draw: temple }, roof: { cell: 0.18, draw: roof }, things: { cell: 0.12, reach: 6, draw: things } },
}
