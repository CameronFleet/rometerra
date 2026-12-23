// The Temple of Venus and Roma: Hadrian's double temple on its platform between the Forum and the Colosseum. `yard` (the platform, its four flights, the store rooms for the arena's machines), `walks` (the grey colonnades along both sides),
// `temple` (steps, columns, the two rooms back to back with their goddesses), `roof` (gilded tiles, two gables), `life` (two columns of honour, the altar of the newly married, the silver statues, people).
// All measures come from D in gallery/plan/roma.js. The temple itself is drawn along z, turned a quarter: its +z is Venus' end (+x, the Colosseum), its -z Roma's (-x, the Forum).
import { lowGate } from '../kit/kit.js'
import { C, dim, mix, lamp } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import { D, people as WHO } from '../gallery/plan/roma.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, max, min, round, sqrt } = Math
const { STONE: S, range, faceTo, under, pane, skin, on } = K, SIDES = [1, -1]
const Y = D.yard, R = D.room, W = D.walk, H = D.hall, B = D.beams
const MARBLE = [1.2, 1.17, 0.98], IVORY = S.ivory, GRANITE = 0x9b9da3, GREY = 0x8d97a3, FOOT = 0x867c70, TRAV = S.travertine, GILT = S.gilt, GOLD = [[1.16, 0.8, 0.24], [1.02, 0.66, 0.16], [1.1, 0.73, 0.19], [1.2, 0.86, 0.3]], SILVER = [0.98, 1.04, 1.12], NIGHT = 0x274d78, CRIMSON = 0xa82a30, PORPHYRY = 0x8f3440, SEA = 0x2f7f8c, BUFF = 0xe6c08a, DARK = 0x3a241c, WOOD = 0x7d452a, ROSE = 0xd98a8e, FLESH = [1.14, 1.02, 0.84], BRONZE = 0x8a5a2c
const near = (b) => b.level === 2, mirror = (b, s, fn, z = 1) => b.at(0, 0, 0, fn, 0, [s, 1, z])
const GODS = { roma: { end: -1, wall: PORPHYRY, robe: MARBLE, cloak: CRIMSON }, venus: { end: 1, wall: SEA, robe: [1.08, 1.12, 0.98], cloak: ROSE } }
// ------------------------------------------------------------------------------------------------------------ the platform
function wall(b, map, u0, u1, { l = 1, r = 1, holes = [] } = {}) {
  const h = D.deck, hs = near(b) ? holes : []
  K.ashlar(b, map, u0, u1, 0, h, TRAV, { holes: hs, course: 0.54, block: 2.6, vary: 0.05 })
  let u = u0, left = l
  for (const q of [...hs, null]) { T.mould(b, map, u, q ? q[0] : u1, b.level ? [[0.22, 0, 0.8], [0.22, 0.2], [0.1, 0.32], [0, 0.36]] : [[0.22, 0, 0.8], [0, 0.36]], FOOT, { l: left, r: q ? 0 : r }); if (q) { u = q[1]; left = 0 } }
  T.mould(b, map, u0, u1, b.level ? [[0, h - 0.27, 0.75], [0.15, h - 0.14], [0.2, h - 0.02], [0.2, h]] : [[0, h - 0.27, 0.75], [0.2, h]], IVORY, { l, r })
}
function parapet(b, map, u0, u1, bay = 3.4) { // a low marble screen, sunk panels
  const h = 0.86; if (!b.level) { b.both(() => pane(b, map, u0, u1, 0, h, 0, MARBLE)); return }
  const n = near(b) ? max(1, round((u1 - u0) / bay)) : 1, back = (u, v, o) => map(u, v, o - 0.2)
  pane(b, map, u0, u1, 0, h, 0, MARBLE); b.quad(back(u1, 0, 0), back(u0, 0, 0), back(u0, h, 0), back(u1, h, 0), MARBLE, 0.9, 0.9, 1, 1); b.quad(map(u0, h, 0), map(u1, h, 0), back(u1, h, 0), back(u0, h, 0), IVORY)
  if (near(b)) for (let i = 0; i < n; i++) { const a = u0 + ((u1 - u0) * (i + 0.12)) / n, c = u0 + ((u1 - u0) * (i + 0.88)) / n, m = (a + c) / 2; pane(b, map, a, c, 0.16, 0.7, 0.03, S.shade); b.quad(map(m - 0.5, 0.43, 0.05), map(m, 0.18, 0.05), map(m + 0.5, 0.43, 0.05), map(m, 0.68, 0.05), IVORY) }
}
function yard(b) {
  const { x: X, z: Z, in: I } = Y, h = D.deck, w = D.west.half, E = D.east, s0 = D.south.half
  const holes = D.stores.map((z) => [-z - D.store.half, -z + D.store.half, 0, D.store.high]).sort((p, q) => p[0] - q[0])
  wall(b, faceTo(0, Z), -X, -s0, { r: 0 }); wall(b, faceTo(0, Z), s0, X, { l: 0 }); wall(b, faceTo(0, -Z, pi), -X, X)
  wall(b, faceTo(X, 0, pi / 2), -E.from, E.from, { l: 0, r: 0, holes }); for (const s of SIDES) { const [a, c] = s > 0 ? [E.to, Z] : [-Z, -E.to]; wall(b, faceTo(X, 0, pi / 2), a, c, { l: s > 0 ? 0 : 1, r: s > 0 ? 1 : 0 }); wall(b, faceTo(-X, 0, -pi / 2), s > 0 ? w : -Z, s > 0 ? Z : -w, { l: s > 0 ? 0 : 1, r: s > 0 ? 1 : 0 }) }
  const side = (map, u0, u1) => pane(b, map, u0, u1, 0, h, 0, TRAV) // the cheeks beside the flights
  for (const s of SIDES) { side(faceTo(0, s * w, s > 0 ? pi : 0), s > 0 ? I : -X, s > 0 ? X : -I); side(faceTo(0, s * E.from, s > 0 ? 0 : pi), s > 0 ? I : -X, s > 0 ? X : -I); side(faceTo(0, s * E.to, s > 0 ? pi : 0), s > 0 ? -X : I, s > 0 ? -I : X); side(faceTo(s * s0, 0, (-s * pi) / 2), s > 0 ? D.south.in : -Z, s > 0 ? Z : -D.south.in) }
  const go = (yaw, x0, x1, z) => b.at(0, 0, 0, () => {
    if (b.level) return T.steps(b, { x0, x1, z, n: Y.n, stone: TRAV, long: 5 })
    for (let i = 0; i < Y.n; i++) { const q = z + (Y.n - 1 - i) * D.tread, y = i * D.rise, Q = y + D.rise; b.quad([x0, y, q], [x1, y, q], [x1, Q, q], [x0, Q, q], dim(TRAV, 0.78)); if (i < Y.n - 1) b.quad([x0, Q, q], [x1, Q, q], [x1, Q, q - D.tread], [x0, Q, q - D.tread], TRAV) }
  }, yaw)
  go(-pi / 2, -w, w, I); go(pi / 2, E.from, E.to, I); go(pi / 2, -E.to, -E.from, I); go(0, -s0, s0, D.south.in)
  // the floor: pale slabs with a grey band round the temple
  const pave = (x0, x1, z0, z1, q = 3.2) => { const n = near(b); K.paving(b, { x0, x1, z0, z1, y: h, nx: n ? max(1, round((x1 - x0) / q)) : 1, nz: n ? max(1, round((z1 - z0) / q)) : 1, joint: n ? 0.014 : 0, color: (i, j) => b.jit(n && (i + j) % 2 ? mix(IVORY, 0xb4bcc4, 0.3) : mix(IVORY, 0xb4bcc4, 0.1), n ? 0.03 : 0), bed: dim(TRAV, 0.6) }) }
  const e = 0.18, tx = D.temple.x + 1.1, tz = D.temple.z + 1.1
  pave(-I, I, -Z - e, -tz); pave(-I, -tx, -tz, tz); pave(tx, I, -tz, tz); pave(-I, I, tz, D.south.in); pave(-I, -s0, D.south.in, Z + e); pave(s0, I, D.south.in, Z + e)
  pave(I, X + e, -E.from, E.from); for (const s of SIDES) { const [a, c] = s > 0 ? [E.to, Z + e] : [-Z - e, -E.to], [p, q] = s > 0 ? [w, Z + e] : [-Z - e, -w]; pave(I, X + e, a, c); pave(-X - e, -I, p, q) }
  // low screens where the platform ends
  const up = (x, z, yaw) => faceTo(x, z, yaw, h)
  parapet(b, up(X - 0.1, 0, pi / 2), -E.from + 0.1, E.from - 0.1); for (const s of SIDES) { parapet(b, up(X - 0.1, 0, pi / 2), s > 0 ? E.to + 0.1 : -Z + 0.1, s > 0 ? Z - 0.1 : -E.to - 0.1); parapet(b, up(0, s * (Z - 0.4), s > 0 ? 0 : pi), s > 0 ? 3.5 : -X + 0.1, s > 0 ? X - 0.1 : I) }
  parapet(b, up(0, Z - 0.4, 0), -I, -3.5)
  stores(b)
  for (const s of SIDES) b.at(-Y.in + 0.75, h, s * (w - 0.5), () => bowl(b)), lamp(b, -Y.in + 0.75, h + 2.1, s * (w - 0.5), 6, 1.1)
}
function bowl(b) { // a bronze fire bowl on a tall foot
  if (!b.level) { b.lathe([[0.1, 0], [0.4, 1.5], [0, 2.1]], 4, [BRONZE, C.ember]); return }
  b.box(0, 0, 0, 0.6, 0.16, 0.6, GREY, 'fblrt'); b.lathe([[0.16, 0.16], [0.08, 0.35], [0.08, 1.2], [0.4, 1.45], [0.44, 1.58], [0, 1.5]], near(b) ? 8 : 5, [BRONZE, BRONZE, BRONZE, GILT, BRONZE]); b.lit(1.6, () => b.lathe([[0.2, 1.52], [0.26, 1.7], [0.12, 2.0], [0, 2.3]], 5, [C.ember, C.ember, C.flame]))
}
// The low rooms under the edge that faces the Colosseum, for the arena's stage machines. In one lies a wooden crocodile that didn't quite fit.
function stores(b) {
  const { half: w, high: h } = D.store
  D.stores.forEach((z, i) => b.at(Y.x, 0, z, () => {
    const m = faceTo(0, 0)
    if (!near(b)) { pane(b, m, -w, w, 0, h, 0.24, DARK); if (i === 3) { b.box(0, 0.1, 0.24, 0.8, 0.45, 0.1, 0x5f8a3c, 'fblrt') } return }
    pane(b, m, -w, w, 0, h, -1.1, 0x20140f); for (const s of SIDES) { const q = [m(s * w, 0, -1.1), m(s * w, 0, 0), m(s * w, h, 0), m(s * w, h, -1.1)]; b.quad(...(s > 0 ? q : q.reverse()), TRAV, 0.3, 0.85, 0.85, 0.3); b.box(s * (w + 0.1), 0, 0.02, 0.2, h, 0.12, IVORY, 'fblr') }
    b.quad(m(-w, h, -1.1), m(w, h, -1.1), m(w, h, 0), m(-w, h, 0), TRAV, 0.3, 0.3, 0.6, 0.6); b.box(0, h, 0.03, 2 * w + 0.5, 0.2, 0.16, IVORY, 'fblrtd')
    if (i === 3) crocodile(b)
    else if (i === 1) { for (const [u, r] of [[-0.35, 0.5], [0.45, 0.42]]) b.at(u, r, -0.3, () => { b.lathe([[r, -0.06], [r, 0.06], [r * 0.8, 0.06], [r * 0.8, -0.02]], 10, [dim(WOOD, 0.8), WOOD, WOOD]); for (let k = 0; k < 3; k++) b.box(0, -r * 0.85, 0, 0.09, r * 1.7, 0.06, WOOD, 'f') }, 0, 1, pi / 2) } // two cart wheels
    else for (let k = 0; k < 7; k++) b.box(-w + ((k + 0.5) * 2 * w) / 7, 0, -0.16, 0.07, h, 0.05, BRONZE, 'fl') // barred
  }, pi / 2))
}
function crocodile(b) { // painted boards and leather, jaws open, looking out
  const g = 0x5f8a3c, d = dim(g, 0.75)
  b.box(0, 0.05, -0.55, 0.95, 0.62, 0.9, g, 'flrt'); b.at(0, 0.18, -0.12, () => { b.box(0, 0, 0.12, 0.62, 0.13, 0.42, g, 'flrtd'); b.box(0, 0.13, 0.12, 0.5, 0.02, 0.38, 0xb8404a, 't') })
  b.at(0, 0.48, -0.12, () => { b.box(0, 0, 0.14, 0.62, 0.16, 0.44, g, 'flrtd'); for (const s of SIDES) { b.blob(s * 0.2, 0.22, 0.02, 0.1, 0.1, 0.1, S.ivory, 6); b.blob(s * 0.2, 0.23, 0.1, 0.045, 0.05, 0.04, DARK, 5) } }, 0, 1, -0.3)
  for (const s of SIDES) for (let i = 0; i < 4; i++) for (const [y, v] of [[0.31, 1], [0.5 + i * 0.03, -1]]) { const z = -0.02 + i * 0.1, q = [[s * 0.29, y, z - 0.045], [s * 0.29, y, z + 0.045], [s * 0.28, y + v * 0.09, z]]; b.both(() => b.tri(...q, S.ivory)) }
  for (let i = 0; i < 4; i++) b.both(() => b.tri([-0.3 + i * 0.2, 0.67, -0.4], [-0.16 + i * 0.2, 0.67, -0.4], [-0.23 + i * 0.2, 0.84, -0.42], d))
}
// ------------------------------------------------------------------------------------------------------------ the grey colonnades
// One side: two rows of granite columns under a tiled roof, the middle raised to a gateway. Drawn for +z; the other side is its mirror.
function walks(b) {
  for (const s of SIDES) b.at(0, 0, 0, () => {
    const F = D.deck, y = F + W.h, [z0, z1] = W.rows, x1 = W.xs.at(-1), up = W.gate, g = W.xs[0], o = 0.24, col = (x, z, h) => b.at(x, F, z, () => shaft(b, h))
    for (const e of SIDES) W.xs.forEach((x, i) => { for (const z of [z0, z1]) col(e * x, z, W.h + (i ? 0 : up)) })
    const beams = (a, c, Y0, high, ends) => { // the beams over both rows with the ceiling between them
      const R0 = { x0: a, x1: c, z0: z0 - o, z1: z1 + o }
      for (const f of 'fb' + ends) { const [m, l] = T.sideOf(R0, f, Y0); T.mould(b, m, -l, l, b.level ? [[0, 0], [0, high * 0.62], [0.08, high * 0.68], [0.26, high * 0.86], [0.28, high]] : [[0, 0], [0.02, high * 0.6], [0.28, high]], b.level ? [MARBLE, S.shade, IVORY, IVORY] : [MARBLE, IVORY], { l: ends || f === 'x' ? 1 : 0, r: ends ? 1 : 0, step: 9 }); if (b.level) pane(b, m, -l, l, high * 0.3, high * 0.36, 0.03, S.shade) }
      const u = under(0, Y0, 0); if (!b.level) return pane(b, u, a, c, z0 - o, z1 + o, 0, dim(BUFF, 0.75))
      for (const z of [z0, z1]) { pane(b, u, a, c, z - o, z + o, 0, IVORY); pane(b, faceTo(0, z + (z === z0 ? o : -o), z === z0 ? 0 : pi, Y0), z === z0 ? a : -c, z === z0 ? c : -a, 0, 0.3, 0, IVORY) } pane(b, under(0, Y0 + 0.3, 0), a, c, z0 + o, z1 - o, 0, dim(BUFF, 0.75))
    }
    for (const e of SIDES) mirror(b, e, () => { beams(g + o, x1 + o, y, W.high, 'r'); tiles(b, g + o, x1 + o + 0.28, y + W.high, z0 - o - 0.28, z1 + o + 0.28) })
    const G = y + up, top = G + W.high; beams(-g - o, g + o, G, W.high, 'lr'); gate(b, g + o, top, z0 - o, z1 + o)
  }, 0, [1, 1, s])
}
function shaft(b, h) { // grey Egyptian granite, white marble foot and capital
  const r = W.r, t = r * 0.86, cap = 0.55, base = 0.26
  if (!b.level) { b.lathe([[r, 0], [t, h - cap]], 2, GRANITE, -pi / 2, pi / 2); b.lathe([[t, h - cap], [t * 1.8, h]], 2, MARBLE, -pi / 2, pi / 2); return }
  b.box(0, 0, 0, r * 2.4, base, r * 2.4, MARBLE, near(b) ? 'fblrt' : 'fblr'); b.lathe([[r, base], [t, h - cap]], near(b) ? 7 : 5, b.jit(GRANITE, 0.05)); b.lathe([[t * 1.1, h - cap, 0.7], [t * 1.8, h]], near(b) ? 6 : 5, MARBLE)
}
function tiles(b, x0, x1, y, z0, z1) { // a low ridged roof along x
  const m = (z0 + z1) / 2, t = y + W.rise, n = near(b) ? round((x1 - x0) / 1.7) : 1, c = T.TILE
  for (const e of SIDES) { const za = e > 0 ? z1 : z0; for (let i = 0; i < n; i++) { const a = x0 + ((x1 - x0) * i) / n, d = x0 + ((x1 - x0) * (i + 1)) / n, q = [[a, y, za], [d, y, za], [d, t, m], [a, t, m]]; b.quad(...(e > 0 ? q : q.reverse()), n > 1 ? b.jit(c[i % 4], 0.03) : c[2]); if (near(b)) b.limb([a, y + 0.03, za], [a, t + 0.03, m], 0.07, 0.07, c[0], 3, false) } }
  b.tri([x1, y, z1], [x1, y, z0], [x1, t, m], MARBLE); if (b.level) b.limb([x0, t, m], [x1, t, m], 0.1, 0.1, c[1], 4, false)
}
function gate(b, g, y, z0, z1) { // the raised middle: a gable to the way and one to the temple
  const e = 0.3, h = 0.95, c = T.TILE
  for (const [z, f] of [[z1 + 0.26, 1], [z0 - 0.26, -1]]) {
    const q = [[-g - e, y, z], [g + e, y, z], [0, y + h, z]]; b.tri(...(f > 0 ? q : [q[1], q[0], q[2]]), IVORY)
    if (b.level) { const p = [[-g * 0.72, y + 0.1, z + f * 0.03], [g * 0.72, y + 0.1, z + f * 0.03], [0, y + h * 0.78, z + f * 0.03]]; b.tri(...(f > 0 ? p : [p[1], p[0], p[2]]), NIGHT); if (near(b)) T.star(b, 0, y + 0.36, z + f * 0.05, 0.24, GILT, { faces: [f] }) }
  }
  const n = near(b) ? 4 : 1; for (const s of SIDES) for (let i = 0; i < n; i++) { const a = z0 - 0.26 + ((z1 - z0 + 0.52) * i) / n, d = z0 - 0.26 + ((z1 - z0 + 0.52) * (i + 1)) / n, q = [[s * (g + e), y, d], [s * (g + e), y, a], [0, y + h + 0.05, a], [0, y + h + 0.05, d]]; b.quad(...(s > 0 ? q : q.reverse()), n > 1 ? b.jit(c[i % 4], 0.03) : c[2]) }
}
// ------------------------------------------------------------------------------------------------------------ the temple. From here on +z is an end of the building.
const turned = (b, fn) => b.at(0, 0, 0, fn, pi / 2)
function temple(b) { turned(b, () => {
  const c = D.cols, F = D.floor, X = D.temple.z, Z = D.temple.x
  // four steps all round, as on a Greek temple
  const n = D.temple.n, g = 1
  for (let i = 0; i < n; i++) { const o = (D.temple.n - 1 - i * g) * D.tread, y = D.deck + i * g * D.rise, Q = { x0: -X - o, x1: X + o, z0: -Z - o, z1: Z + o }; for (const f of 'fblr') { const [m, l] = T.sideOf(Q, f, y), k = b.level ? round(l / (near(b) ? 5 : 12)) || 1 : 1, t = i < n - 1 ? g * D.tread : 0; for (let j = 0; j < k; j++) { const a = -l + (2 * l * j) / k, d = a + (2 * l) / k, q = b.jit(MARBLE, near(b) ? 0.03 : 0); b.quad(m(a, 0, 0), m(d, 0, 0), m(d, g * D.rise, 0), m(a, g * D.rise, 0), dim(q, 0.72)); if (t) b.quad(m(a, g * D.rise, 0), m(d, g * D.rise, 0), m(j === k - 1 ? d - t : d, g * D.rise, -t), m(j ? a : a + t, g * D.rise, -t), q) } } }
  const pave = (x0, x1, z0, z1) => K.paving(b, { x0, x1, z0, z1, y: F, nx: near(b) ? max(1, round((x1 - x0) / 2.6)) : 1, nz: near(b) ? max(1, round((z1 - z0) / 2.6)) : 1, joint: near(b) ? 0.014 : 0, color: (i, j) => b.jit((i + j) % 2 && near(b) ? mix(IVORY, S.giallo, 0.3) : IVORY, near(b) ? 0.03 : 0), bed: dim(TRAV, 0.6) })
  for (const s of SIDES) { pave(s > 0 ? R.z : -X, s > 0 ? X : -R.z, -Z, Z); pave(-R.z, R.z, s > 0 ? R.x : -Z, s > 0 ? Z : -R.x) }
  // the columns: ten at each end, twenty down each side
  const col = (x, z, full) => b.at(x, F, z, () => { // from afar only the side that looks out
    if (near(b) && full) return K.column(b, { ...K.orderOf(c.h, c.r), shaft: MARBLE, white: MARBLE, slim: true })
    if (b.level) return midColumn(b, c.r); b.lathe([[c.r * 1.02, 0], [c.r * 0.88, c.h * 0.88], [c.r * 1.7, c.h]], full ? 3 : 2, MARBLE, -pi / 2, pi / 2)
  }, full ? (z > 0 ? 0 : pi) : x > 0 ? pi / 2 : -pi / 2)
  for (const s of SIDES) { for (const x of c.zs) col(x, s * c.x, true); for (const z of c.xs.slice(1, -1)) col(s * c.z, z, false) }
  if (b.level) for (const s of SIDES) for (const u of D.porch) for (const e of SIDES) b.at(e * u, F, s * (R.ante - 0.4), () => midColumn(b, 0.36))
  walls(b)
  // beams, their undersides, and a blue ceiling with gold stars round the rooms
  const y = D.top, E = { x0: -B.z, x1: B.z, z0: -B.x, z1: B.x }, th = 0.86, up = 0.5, blue = [0.34, 0.6, 1.0]
  T.entablature(b, { ...E, y, high: B.high, stone: MARBLE, pale: IVORY, trim: S.shade, frieze: MARBLE, teeth: 1.5 })
  const u = under(0, y, 0), v = under(0, y + up, 0), ix = B.z - th, iz = B.x - th
  for (const s of SIDES) {
    pane(b, u, s > 0 ? ix : -B.z, s > 0 ? B.z : -ix, -B.x, B.x, 0, IVORY); pane(b, u, -ix, ix, s > 0 ? iz : -B.x, s > 0 ? B.x : -iz, 0, IVORY)
    if (b.level) { pane(b, faceTo(s * ix, 0, (-s * pi) / 2, y), -iz, iz, 0, up, 0, IVORY); pane(b, faceTo(0, s * iz, s > 0 ? pi : 0, y), -ix, ix, 0, up, 0, IVORY) }
    pane(b, v, s > 0 ? R.z - 0.1 : -ix, s > 0 ? ix : -R.z + 0.1, -iz, iz, 0, blue); pane(b, v, -R.z + 0.1, R.z - 0.1, s > 0 ? R.x - 0.1 : -iz, s > 0 ? iz : -R.x + 0.1, 0, blue)
    if (near(b)) { const star = (x, z, r = 0.34) => b.quad(v(x + r, z, 0.03), v(x, z + r, 0.03), v(x - r, z, 0.03), v(x, z - r, 0.03), GILT); for (let i = 0; i < 9; i++) star(-10.4 + i * 2.6, s * 23.8); for (let i = 0; i < 4; i++) star(-4.8 + i * 3.2, s * 19.3); for (let i = 0; i < 14; i++) star(s * 10, -18.2 + i * 2.8) }
    b.at(0, 0, 0, () => K.letters(b, faceTo(0, B.x), s > 0 ? 'VENERI·FELICI' : 'ROMAE·AETERNAE', 0, y + B.high * 0.4, 0.44, s > 0 ? 8.6 : 9.6, { color: CRIMSON, h: 0.05, out: 0.03 }), s > 0 ? 0 : pi)
  }
  for (const [who, g] of Object.entries(GODS)) b.at(0, F, 0, () => hall(b, who, g), g.end > 0 ? 0 : pi)
}) }
function midColumn(b, r) { const { h, cap, base } = K.orderOf(D.cols.h, r), t = r * 0.87; b.box(0, 0, 0, r * 2.6, base * 0.7, r * 2.6, MARBLE, 'fblr'); b.lathe([[r, base * 0.7], [t, h - cap]], 7, b.jit(MARBLE, 0.03)); b.lathe([[t * 1.1, h - cap, 0.7], [t * 1.9, h]], 6, MARBLE) }
function walls(b) {
  const F = D.floor, d = R.door, h = R.h, o = { course: 1.4, block: 3.6, vary: 0.035 }, a = R.ante, t = R.thick, dado = (m, u0, u1, l, r) => { T.mould(b, m, u0, u1, b.level ? [[0.12, 0, 0.8], [0.12, 0.66], [0.02, 0.78]] : [[0.12, 0], [0.02, 0.78]], GREY, { l, r }) }
  for (const s of SIDES) {
    const m = faceTo(s * R.z, 0, (s * pi) / 2, F); K.ashlar(b, m, -a, a, 0, h, MARBLE, o); dado(m, -a, a, 1, 1)
    if (b.level) for (let i = 0; i <= 8; i++) { const u = -a + 0.45 + (i * (2 * a - 0.9)) / 8; b.at(...m(u, 0, 0), () => (near(b) ? K.pilaster(b, { w: 0.8, h: D.cols.h, out: 0.1, shaft: IVORY, white: MARBLE, flutes: 0 }) : pane(b, faceTo(0, 0), -0.4, 0.4, 0, D.cols.h, 0.1, IVORY)), (s * pi) / 2) }
    for (const f of SIDES) b.at(0, 0, 0, () => { // an end: the two spurs of the side walls, and the wall with the door
      const w = faceTo(0, R.x, 0, F), i = R.z - t
      if (s > 0) { K.ashlar(b, w, -i, i, 0, h, BUFF, { ...o, holes: [[-d.half, d.half, 0, d.high]] }); dado(w, -i, -d.half - 0.4, 0, 0); dado(w, d.half + 0.4, i, 0, 0); if (b.level) K.doorway(b, w, d.half, d.high, 0.7, { stone: MARBLE, trim: IVORY, faces: 'f' }) }
      pane(b, faceTo(s * i, 0, (-s * pi) / 2, F), s > 0 ? R.x : -a, s > 0 ? a : -R.x, 0, h, 0, BUFF); const p = faceTo(s * (R.z - t / 2), a, 0, F); pane(b, p, -t / 2, t / 2, 0, h, 0, MARBLE); dado(p, -t / 2, t / 2, 1, 1); if (near(b)) b.at(...p(0, 0, 0), () => K.pilaster(b, { w: 0.62, h: D.cols.h, out: 0.1, shaft: IVORY, white: MARBLE, flutes: 0 }))
    }, f > 0 ? 0 : pi)
  }
  for (const f of SIDES) b.at(0, F, 0, () => { // doors stand open; a low gate; torches
    for (const s of SIDES) { b.at(s * d.half, 0, R.x - 0.7, () => T.leaf(b, d.half - 0.05, d.high, { rows: near(b) ? 2 : 1, studs: false, ring: false, bronze: 0x9a6a30 }), s > 0 ? pi / 2 + 0.12 : pi / 2 - 0.12, [1, 1, s]); if (near(b)) K.torch(b, s * 3.3, 3, R.x, 0, { power: 6, halo: 0.9 }); else lamp(b, s * 3.3, 3.3, R.x + 0.5, 6, 0.9) }
    if (near(b)) b.at(0, 0, R.x - 0.25, () => lowGate(b, 2 * d.half - 0.1, 1.05))
  }, f > 0 ? 0 : pi)
}
// ------------------------------------------------------------------------------------------------------------ one room, seen through its door: a coffered vault, purple columns, a round end with the goddess
function hall(b, who, { wall: tint, robe, cloak }) {
  const x = H.half, z0 = H.chord, z1 = R.x - 0.7, r = H.apse, glow = mix(GILT, tint, 0.25)
  for (const s of SIDES) lamp(b, s * 3.4, 2.6, H.statue + 4.2, 16, b.level ? 0.7 : 0); lamp(b, 0, 6.6, H.statue + 4.4, 18, 0)
  if (!b.level) { b.lit(0.55, () => pane(b, faceTo(0, z1 - 0.4), -R.door.half - 0.4, R.door.half + 0.4, 0, R.door.high + 0.3, 0, tint)); b.at(0, 0.5, z1 - 0.3, () => b.lit(0.45, () => goddess(b, who, robe, cloak)), 0, [5.4, 5.9, 1]); return }
  K.paving(b, { x0: -x, x1: x, z0: z0 - r, z1, y: 0.01, nx: near(b) ? 7 : 1, nz: near(b) ? 9 : 1, joint: near(b) ? 0.02 : 0, color: (i, j) => b.jit(near(b) ? [S.giallo, PORPHYRY, S.pavonazzetto][(i + j) % 3] : 0xc98a5a, 0.04) })
  for (const s of SIDES) {
    const m = faceTo(s * x, (z0 + z1) / 2, (-s * pi) / 2), l = (z1 - z0) / 2; skin(b, m, -l, l, 0, 1.1, GREY, { du: 6, vary: 0.03 }); skin(b, m, -l, l, 1.1, H.spring, tint, { du: 3, dv: 4, vary: 0.04 }); K.run(b, m, -l, l, [[0, H.spring - 0.55], [0.5, H.spring - 0.4], [0.5, H.spring - 0.05], [0, H.spring]], [IVORY, GILT, IVORY], { step: 20 })
    for (let i = 0; i < (near(b) ? 4 : 0); i++) b.at(s * (x - 0.36), 0, z0 + 1 + i * 3.1, () => { b.box(0, 0, 0, 0.7, 0.5, 0.7, IVORY, 'fblrt'); b.at(0, 0.5, 0, () => T.rowColumn(b, H.spring - 1.0, 0.24, 0x7a2a38, GILT)) })
  }
  K.vault(b, x, H.spring, z0, z1, { nu: 7, nv: 4, deep: 0.16, rim: 0.12, stone: IVORY, back: tint, boss: GILT })
  // the wall round the round end, then the round end itself with its half dome
  const n = near(b) ? 10 : 6, top = H.spring + x, f = faceTo(0, z0), A = (i, q = r, y = H.dome) => { const a = (pi * i) / n; return [-cos(a) * q, y + sin(a) * q, 0] }, P = (a, k) => { const q = cos(k) * r; return [-cos(a) * q, H.dome + sin(k) * r, z0 - sin(a) * q] }
  for (const s of SIDES) pane(b, f, s > 0 ? r : -x, s > 0 ? x : -r, 0, H.dome, 0, tint); { const e = (i) => { const a = (pi * i) / n; return [-cos(a) * x, max(H.dome, H.spring + sin(a) * x)] }; for (let i = 0; i < n; i++) { const p = A(i), q = A(i + 1), P1 = e(i), Q1 = e(i + 1); b.quad([p[0], p[1], z0], [q[0], q[1], z0], [Q1[0], Q1[1], z0], [P1[0], P1[1], z0], tint) } }
  b.lit(0.2, () => { for (let i = 0; i < n; i++) { const a = (pi * i) / n, c = (pi * (i + 1)) / n, q = (t, y) => [-cos(t) * r, y, z0 - sin(t) * r], w = (y0, y1, col) => b.quad(q(a, y0), q(c, y0), q(c, y1), q(a, y1), col); w(0, 1.1, GREY); w(1.1, H.dome - 0.4, i % 2 ? tint : dim(tint, 0.85)); w(H.dome - 0.4, H.dome, IVORY)
    const K0 = 4; for (let j = 0; j < K0; j++) { const k0 = ((pi / 2) * j) / K0, k1 = ((pi / 2) * (j + 1)) / K0; b.quad(P(a, k0), P(c, k0), P(c, k1), P(a, k1), IVORY); if (near(b) && j < 3) { const s = (u, v) => { const g = P(a + (c - a) * u, k0 + (k1 - k0) * v); return [g[0] * 0.985, H.dome + (g[1] - H.dome) * 0.985, z0 + (g[2] - z0) * 0.985] }; b.quad(s(0.5, 0.12), s(0.88, 0.5), s(0.5, 0.88), s(0.12, 0.5), (i + j) % 2 ? GILT : tint) } } } })
  if (near(b)) K.wedges(b, f, r, 0.4, H.dome, GILT, { n: 12, h: 0.1, other: IVORY })
  b.at(0, 0, H.statue, () => { b.box(0, 0, 0, 5.2, 0.3, 5.0, GREY, 'flrt'); b.box(0, 0.3, 0, 4.7, 0.7, 4.6, IVORY, 'flr'); b.box(0, 1.0, 0, 4.95, 0.18, 4.8, MARBLE, 'fblrtd'); b.at(0, 1.18, -0.2, () => b.lit(0.3, () => goddess(b, who, robe, cloak)), 0, 7.5) })
  for (const s of SIDES) b.at(s * 3.4, 0, H.statue + 4.2, () => { b.lathe([[0.42, 0], [0.12, 0.3], [0.09, 1.8], [0.34, 2.05], [0, 2.0]], 6, BRONZE); b.lit(1.6, () => b.lathe([[0.18, 2.02], [0.22, 2.2], [0, 2.7]], 5, [C.ember, C.flame])) })
}
// A seated goddess, 1 tall with her throne, looking +z. Roma: helmet, globe, long sceptre, her shield beside her, as on Maxentius' coin. Venus: diadem, sceptre, a small winged Cupid on her hand.
function goddess(b, who, robe, cloak) {
  const rome = who === 'roma', n = near(b) ? 10 : 6, w = 0.19, throne = mix(GILT, IVORY, 0.2), hair = 0xb87a34
  if (!b.level) { // flat, just inside the door
    const m = faceTo(0, 0), q = (p, c, h) => b.quad(...p.map(([u, v]) => m(u, v, h)), c); q([[-0.3, 0], [0.3, 0], [0.26, 0.88], [-0.26, 0.88]], throne, 0.02); q([[-0.26, 0.03], [0.26, 0.03], [0.17, 0.42], [-0.17, 0.42]], robe, 0.06); q([[-0.17, 0.4], [0.17, 0.4], [0.13, 0.76], [-0.13, 0.76]], cloak, 0.06); q([[-0.065, 0.76], [0.065, 0.76], [0.065, 0.92], [-0.065, 0.92]], FLESH, 0.08); b.tri(m(-0.1, 0.9, 0.09), m(0.1, 0.9, 0.09), m(0, 1.04, 0.09), rome ? GILT : hair); return
  }
  b.box(0, 0, -0.06, 0.56, 0.05, 0.62, throne, 'flrt'); b.box(0, 0.05, -0.16, 0.5, 0.33, 0.36, throne, 'flr'); b.box(0, 0.38, -0.33, 0.48, 0.5, 0.05, throne, 'fblrt'); b.box(0, 0.44, -0.3, 0.38, 0.4, 0.01, rome ? CRIMSON : SEA, 'f')
  for (const s of SIDES) { b.box(s * 0.25, 0.36, -0.1, 0.05, 0.05, 0.42, GILT, 'fblrtd'); b.box(s * 0.25, 0.05, 0.09, 0.05, 0.31, 0.05, GILT, 'flr'); b.blob(s * 0.215, 0.91, -0.33, 0.04, 0.05, 0.04, GILT, 5) }
  const f = near(b) ? 10 : 6; for (let i = 0; i < f; i++) { const p = -w + (2 * w * i) / f, q = p + (2 * w) / f, k = (j) => (j % 2 ? 0.03 : 0), z = (u) => 0.23 - 0.25 * u * u; b.quad([p * 1.12, 0.04, z(p) + 0.05 + k(i)], [q * 1.12, 0.04, z(q) + 0.05 + k(i + 1)], [q, 0.41, z(q) + k(i + 1) * 0.4], [p, 0.41, z(p) + k(i) * 0.4], i % 2 ? robe : dim(robe, 0.86), 0.75, 0.75, 1, 1); b.quad([p, 0.41, z(p)], [q, 0.41, z(q)], [q * 0.8, 0.47, -0.05], [p * 0.8, 0.47, -0.05], i % 2 ? cloak : dim(cloak, 0.88)) }
  for (const s of SIDES) { b.both(() => b.quad([s * w * 1.12, 0.04, 0.27], [s * w * 1.05, 0.04, -0.05], [s * w * 0.85, 0.46, -0.05], [s * w, 0.41, 0.22], dim(robe, 0.8))); b.limb([s * 0.09, 0.42, -0.02], [s * 0.1, 0.42, 0.2], 0.075, 0.066, cloak, 6); b.box(s * 0.08, 0.05, 0.3, 0.07, 0.035, 0.1, FLESH) }
  b.at(0, 0, -0.06, () => b.lathe([[0.15, 0.4, 0.8], [0.115, 0.52], [0.15, 0.66], [0.145, 0.71], [0.05, 0.765]], n, rome ? [robe, GILT, GILT, GILT] : robe), 0, [1, 1, 0.72]); b.at(0, 0, -0.06, () => b.lathe([[0.122, 0.53], [0.128, 0.55], [0.122, 0.57]], n, rome ? CRIMSON : GILT), 0, [1, 1, 0.75])
  b.limb([-0.14, 0.7, -0.02], [0.13, 0.5, 0.03], 0.035, 0.05, cloak, 5); b.limb([0, 0.75, -0.06], [0, 0.82, -0.05], 0.042, 0.04, FLESH, 6, false); b.blob(0, 0.875, -0.04, 0.066, 0.085, 0.074, FLESH, n)
  b.at(0, 0.895, -0.055, () => b.lathe([[0.082, -0.07, 0.7], [0.088, -0.01], [0.07, 0.05], [0, 0.08]], n - 1, hair, 1, tau - 1))
  if (rome) { b.at(0, 0.91, -0.05, () => { b.lathe([[0.094, 0], [0.088, 0.05], [0.05, 0.095], [0, 0.105]], n, GILT); b.limb([0, 0.1, 0.08], [0, 0.17, -0.02], 0.02, 0.035, CRIMSON, 4); b.limb([0, 0.17, -0.02], [0, 0.02, -0.14], 0.035, 0.02, CRIMSON, 4) }) } else b.at(0, 0.925, -0.045, () => b.lathe([[0.08, -0.012], [0.09, 0.04], [0.06, 0.034]], n, GILT))
  b.box(0, 0.862, 0.03, 0.018, 0.034, 0.024, FLESH, 'flrd'); if (near(b)) for (const s of SIDES) b.box(s * 0.026, 0.888, 0.022, 0.024, 0.012, 0.012, 0x4a3328, 'f')
  const arm = (s, e, h) => { b.limb([s * 0.15, 0.7, -0.06], [s * e[0], e[1], e[2]], 0.045, 0.036, rome ? FLESH : robe, 6); b.limb([s * e[0], e[1], e[2]], [s * h[0], h[1], h[2]], 0.034, 0.026, FLESH, 5) }
  arm(-1, [0.24, 0.56, 0.02], [0.25, 0.56, 0.2]); arm(1, [0.27, 0.6, 0], [0.3, 0.76, 0.1]); b.limb([0.3, 0, 0.1], [0.3, 1.0, 0.1], 0.013, 0.013, GILT, 4); b.blob(0.3, 1.02, 0.1, 0.028, 0.035, 0.028, GILT, 5)
  if (rome) { b.blob(-0.25, 0.65, 0.21, 0.07, 0.07, 0.07, SEA, 8); b.at(-0.25, 0.65, 0.21, () => b.lathe([[0.073, -0.012], [0.073, 0.012]], 8, GILT)); b.at(-0.33, 0.2, 0.12, () => { b.lathe([[0.2, 0], [0.19, 0.03], [0.05, 0.06], [0, 0.09]], n + 2, [GILT, CRIMSON, GILT]) }, -0.35, 1, pi / 2 - 0.15) }
  else b.at(-0.25, 0.58, 0.21, () => { K.figure(b, 'toga', { stone: FLESH, robe: ROSE, cloak: ROSE, spear: false, fine: 0.5 }); T.wings(b, GILT) }, 0.2, 0.24)
}
// ------------------------------------------------------------------------------------------------------------ the roof
function roof(b) { turned(b, () => {
  const o = { X: B.z, z0: -B.x, z1: B.x, y: D.eave, slope: D.slope, out: D.out }
  T.roof(b, { ...o, stone: MARBLE, trim: IVORY, line: GILT, field: NIGHT, tiles: GOLD, cols: 16, rows: 3, teeth: 1.6, eaves: false, picture: (f) => (f === 'f' ? shell(b) : wolf(b)) }); T.eaveLeaves(b, o, { color: GOLD[2], gap: 2.2, w: 0.5, h: 0.5 })
  if (near(b)) for (let i = 0; i < 9; i++) { const l = (2 * B.x + 1.2) / 9, z = -B.x - 0.6 + i * l; b.limb([0, D.ridge + 0.03, z], [0, D.ridge + 0.03, z + l], 0.27, 0.25, GOLD[i % 2], 6, false) }
  for (const f of SIDES) { b.at(0, D.ridge - 0.12, f * (B.x + 0.15), () => { b.box(0, -0.2, 0, 0.9, 0.45, 0.6, MARBLE, 'fblrt'); if (b.level) b.antefix(1.5, 1.05, 0.16, GILT); else b.both(() => b.tri([-0.6, 0.2, 0], [0.6, 0.2, 0], [0, 1.0, 0], GILT)) }, f > 0 ? 0 : pi); if (b.level) for (const s of SIDES) b.at(s * (B.z + 0.1), D.eave + 0.25, f * (B.x + 0.2), () => (b.box(0, -0.2, 0, 0.7, 0.45, 0.6, MARBLE, 'fblrt'), b.at(0, 0.25, 0, () => b.antefix(0.9, 0.85, 0.12, GILT))), f > 0 ? 0 : pi) }
}) }
const flat = (b, x, h, fn, turn = 0) => b.at(x, 0.02, 0.12, () => b.at(0, 0, 0, fn, turn), 0, [h, h, h * 0.5])
function wolf(b) { // Roma's gable: the she-wolf with the twins; Mars with his spear walks up to sleeping Rhea Silvia
  const g = GILT, d = dim(GILT, 0.7), L = (p, q, r, t, c = g) => b.limb(p, q, r, t, c, near(b) ? 6 : 4, true)
  if (!b.level) { const m = faceTo(0, 0.14), q = (p, c) => b.quad(...p.map(([u, v]) => m(u, v, 0)), c); q([[-1.2, 0.8], [1.1, 0.8], [1.1, 1.4], [-1.2, 1.5]], g); q([[-1.9, 1.05], [-1.1, 0.95], [-1.1, 1.6], [-1.7, 1.6]], g); for (const x of [-1.1, 0.85]) q([[x, 0.05], [x + 0.25, 0.05], [x + 0.25, 0.85], [x, 0.85]], g); q([[3.4, 0.05], [4.0, 0.05], [3.9, 1.35], [3.5, 1.35]], CRIMSON); q([[4.9, 0.05], [7.7, 0.05], [7.5, 0.3], [5.2, 0.6]], ROSE); return }
  b.at(0, 0, 0.16, () => {
    L([-1.0, 1.16, 0], [0.95, 1.1, 0], 0.36, 0.33); L([-1.0, 1.2, 0], [-1.42, 1.5, 0.06], 0.27, 0.2, d); b.blob(-1.55, 1.52, 0.12, 0.24, 0.22, 0.18, g, 7); L([-1.62, 1.48, 0.18], [-1.84, 1.2, 0.3], 0.13, 0.08); for (const s of SIDES) b.both(() => b.tri([-1.5 + s * 0.12, 1.66, 0.12], [-1.38 + s * 0.12, 1.66, 0.12], [-1.44 + s * 0.13, 1.92, 0.1], g)) // she looks back at the twins
    for (const [x, z] of [[-0.95, 0.12], [-0.7, -0.05], [0.8, 0.12], [1.02, -0.05]]) { L([x, 1.0, z], [x + 0.06, 0.5, z], 0.15, 0.09); L([x + 0.06, 0.5, z], [x, 0.03, z], 0.085, 0.07) } L([1.22, 1.2, 0], [1.5, 0.55, 0], 0.09, 0.05, d)
    for (const [x, s] of [[-0.3, 1], [0.32, -1]]) { b.blob(x, 0.26, 0.18, 0.2, 0.24, 0.16, 0xd99a72, 6); b.blob(x + s * 0.04, 0.6, 0.18, 0.13, 0.14, 0.13, 0xd99a72, 6); b.limb([x, 0.38, 0.26], [x + s * 0.16, 0.74, 0.24], 0.06, 0.05, 0xd99a72, 4) }
  }, 0, [1.05, 1.05, 0.7])
  flat(b, 3.9, 1.62, () => K.figure(b, 'general', { stone: FLESH, robe: CRIMSON, cloak: CRIMSON, metal: GILT, fine: 1 }), 0.4)
  b.at(5.4, 0, 0.14, () => { b.limb([0, 0.3, 0], [1.0, 0.24, 0], 0.26, 0.24, ROSE, 6); b.limb([1.0, 0.24, 0], [2.3, 0.14, 0.02], 0.22, 0.1, ROSE, 6); b.limb([0, 0.35, 0], [-0.25, 0.62, 0], 0.2, 0.13, FLESH, 5); b.blob(-0.34, 0.82, 0.03, 0.15, 0.17, 0.14, FLESH, 6); b.blob(-0.36, 0.9, -0.03, 0.17, 0.13, 0.13, 0x7a4a2c, 6); b.limb([-0.25, 0.55, 0.05], [-0.62, 0.2, 0.05], 0.07, 0.06, FLESH, 4); b.limb([-0.6, 0.12, 0.02], [-0.1, 0.1, 0.02], 0.12, 0.1, IVORY, 4) }, 0, [1, 1, 0.6])
  // the river and the fig tree on the other side
  b.at(-4.0, 0, 0.1, () => { b.limb([0, 0, 0], [0.15, 1.15, 0], 0.1, 0.07, 0x8a5a2c, 5, false); for (const [x, y, q] of [[0.1, 1.35, 0.4], [-0.3, 1.1, 0.3], [0.5, 1.05, 0.3]]) b.blob(x, y, 0, q, q * 0.75, 0.16, 0x6f8a3c, 7) }); for (let i = 0; i < 4; i++) b.limb([-9 + i * 0.5, 0.1 + i * 0.13, 0.05], [-5 + i * 0.1, 0.1 + i * 0.13, 0.05], 0.06, 0.08, i % 2 ? IVORY : SEA, 4)
}
function shell(b) { // Venus' gable: she stands in a great shell, a Cupid with a garland to each side
  const n = b.level ? 9 : 5, r = 1.95, m = faceTo(0, 0.05); for (let i = 0; i < n; i++) { const a = -1.35 + (2.7 * i) / n, c = -1.35 + (2.7 * (i + 1)) / n, k = (a + c) / 2, p = (t, q, h) => m(sin(t) * q, 0.12 + cos(t) * q * 0.98, h); if (b.level) { b.tri(p(0, 0, 0.05), p(k, r * 1.05, 0.2), p(a, r, 0.05), i % 2 ? GILT : [1.1, 0.8, 0.4]); b.tri(p(0, 0, 0.05), p(c, r, 0.05), p(k, r * 1.05, 0.2), dim(GILT, 0.8)) } else b.tri(p(0, 0, 0.05), p(c, r, 0.05), p(a, r, 0.05), i % 2 ? GILT : dim(GILT, 0.85)) }
  if (!b.level) { b.quad(m(-0.28, 0.05, 0.2), m(0.28, 0.05, 0.2), m(0.18, 1.65, 0.2), m(-0.18, 1.65, 0.2), ROSE); for (const s of SIDES) b.quad(m(s * 4.1 - 0.35, 0.05, 0.1), m(s * 4.1 + 0.35, 0.05, 0.1), m(s * 4.1 + 0.25, 1.1, 0.1), m(s * 4.1 - 0.25, 1.1, 0.1), IVORY); return }
  b.at(0, 0, 0.16, () => flat(b, 0, 1.8, () => K.figure(b, 'lady', { stone: FLESH, robe: ROSE, cloak: IVORY, spear: false })))
  for (const s of SIDES) { flat(b, s * 4.1, 1.15, () => { K.figure(b, 'toga', { stone: FLESH, robe: IVORY, cloak: SEA, spear: false, fine: 0.5 }); T.wings(b, GILT) }, s * -0.3); for (let i = 0; i < 6; i++) { const y = (k) => 0.75 - k * 0.09 - sin((k * pi) / 6) * 0.25, x = (k) => s * (4.6 + k * 0.7); b.limb([x(i), y(i), 0.14], [x(i + 1), y(i + 1), 0.14], 0.11, 0.11, i % 2 ? 0x7f8c3a : 0x5f7a34, 5) } }
}
// ------------------------------------------------------------------------------------------------------------ what stands about on the platform
function life(b) {
  const h = D.deck
  for (const s of SIDES) { // the two columns of honour beside the broad steps: Hadrian and Sabina
    b.at(D.honour[0], h, s * D.honour[1], () => { K.pedestal(b, 1.5, 1.15, 1.5, { stone: IVORY, trim: MARBLE, panel: CRIMSON }); b.at(0, 1.15, 0, () => T.rowColumn(b, 4.6, 0.32, 0xb7c9a4, MARBLE)); b.box(0, 5.75, 0, 0.72, 0.22, 0.72, MARBLE, 'fblrt'); b.at(0, 5.97, 0, () => K.figure(b, s > 0 ? 'king' : 'lady', { stone: GILT, robe: GILT, cloak: dim(GILT, 0.8), metal: GILT, spear: s > 0, fine: near(b) ? 1 : 0.5 }), -pi / 2, 2.1) })
    // the silver emperor and empress by the altar
    b.at(D.silver[0], h, s * D.silver[1], () => { K.pedestal(b, 1.25, 1.0, 1.25, { stone: PORPHYRY, trim: IVORY }); b.at(0, 1.0, 0, () => K.figure(b, s > 0 ? 'toga' : 'lady', { stone: SILVER, robe: SILVER, cloak: dim(SILVER, 0.86), metal: SILVER, spear: false, fine: near(b) ? 1 : 0.5 }), pi / 2, 2.7) })
  }
  b.at(D.altar, h, 0, () => { // the altar: a garland, a small fire, a basket of roses
    K.pedestal(b, 1.3, 1.05, 1.7, { stone: MARBLE, trim: IVORY }); if (!b.level) { b.lathe([[0.25, 1.05], [0, 1.6]], 4, C.ember); return }
    K.swags(b, faceTo(-0.58, 0, -pi / 2), -0.78, 0.78, 0.72, 0.3, { wide: 0.78, color: 0x6f8a3c, disc: ROSE }); b.lathe([[0.3, 1.05], [0.38, 1.16], [0.1, 1.14]], 7, BRONZE); b.lit(1.6, () => b.lathe([[0.18, 1.12], [0.2, 1.26], [0, 1.65]], 5, [C.ember, C.flame])); for (let i = 0; i < 5; i++) b.blob(-0.3 + (i % 2) * 0.16, 1.1, 0.45 + i * 0.08, 0.075, 0.06, 0.075, i % 2 ? ROSE : CRIMSON, 5)
  }); lamp(b, D.altar, h + 1.9, 0, 4, 0.8)
  if (!b.level) return
  const who = (k, fn, y = h) => b.at(WHO[k][0], y, WHO[k][1], fn, WHO[k][2])
  who('bride', () => { K.person(b, { long: true, tunic: MARBLE, cloak: 0xe8903a, bun: true }); if (b.level) b.at(0, 1.98, -0.03, () => b.lathe([[0.3, -0.16], [0.31, -0.02], [0.2, 0.06], [0, 0.08]], 7, 0xe8903a, 0.9, tau - 0.9)) }) // the bride's veil, the colour of flame
  who('groom', () => T.person(b, { toga: [1.14, 1.1, 0.94], tunic: 0xd9b98a, pose: 'hold' }))
  who('flowers', () => { K.person(b, { long: true, tunic: 0x5f8a8a, hair: 0x5a3322, carry: () => { b.lathe([[0.2, -0.05], [0.3, 0.14]], 7, WOOD); for (let i = 0; i < 6; i++) b.blob(sin(i) * 0.17, 0.17, cos(i) * 0.17, 0.08, 0.07, 0.08, [ROSE, CRIMSON, IVORY][i % 3], 4) } }) })
  // a builder with a rod marked in feet measures the door, and the goddess behind it. It won't do
  who('rod', () => { T.person(b, { tunic: 0xb98a5c, pose: 'up', hair: 0x8a8178 }); const n = near(b) ? 8 : 4; for (let i = 0; i < n; i++) b.box(-0.44, 0.05 + (i * 4.6) / n, 0.4, 0.09, 4.6 / n, 0.09, i % 2 ? CRIMSON : IVORY, 'fblr') }, D.floor)
}
export default {
  id: 'roma', kind: 'grand', name: 'Temple of Venus and Roma', sub: 'Between Forum and Colosseum, Hadrian’s temple, about AD 141',
  notes: [
    { kind: 'known', text: 'Two temples under one roof. Roma looks at the Forum, Venus at the Colosseum. They sit back to back, so they have never seen each other.' },
    { kind: 'known', text: 'None of this stood here in 49 BC. Hadrian began it in the AD 120s. Before him, Nero had his entrance hall on this spot, with a bronze giant in it.' },
    { kind: 'known', text: 'Hadrian drew the plans himself and sent them to the architect Apollodorus. His answer: the goddesses are too tall. If they want to get up and go out, they can’t.' },
    { kind: 'likely', text: 'Hadrian was furious, says Cassius Dio, because it was too late to change. He had Apollodorus killed. That part may be legend. Still, never review an emperor’s drawings.' },
    { kind: 'likely', text: 'Apollodorus also wanted rooms underneath, to put the arena’s machines together out of sight. The platform’s Colosseum side has rooms. Whether machines ever stood in them, nobody knows.' },
    { kind: 'known', text: 'Nero’s bronze giant had to go first. Twenty-four elephants moved it, and it travelled standing up.' },
    { kind: 'known', text: 'The round ends and heavy vaults behind the goddesses are younger. Maxentius built them after a fire in AD 307. Hadrian’s rooms had flat timber ceilings.' },
    { kind: 'likely', text: 'About AD 630 Pope Honorius took bronze roof tiles for Saint Peter’s, most say from this temple. We gilded ours. How Hadrian’s own roof was covered isn’t known.' },
    { kind: 'known', text: 'Later the Senate decided to put silver statues of Marcus Aurelius and Faustina here, and an altar where every couple marrying in Rome should make an offering.' },
    { kind: 'known', text: 'Read ROMA backwards and you get AMOR, love, which is Venus’ business. Whether Hadrian meant it, no ancient writer we read says.' },
    { kind: 'known', text: 'Ten columns across the front: no other temple in Rome had that. Ours is half as long, half as wide and half as high as the real one.' },
    { kind: 'guessed', text: 'The she-wolf, and Mars visiting Rhea Silvia, come from a relief of a ten-columned temple. It is older than this one, so what really filled Roma’s gable isn’t known.' },
    { kind: 'guessed', text: 'Venus’ gable, the words over the columns, the goddesses’ colours, where the altar stands, the wooden crocodile, and the man measuring whether Roma fits through her door.' },
  ],
  pieces: {
    yard: { w: 72.5, d: 50, h: 5, versions: ['near', 'mid', 'far'], cell: 0.45, draw: yard },
    walks: { w: 65, d: 50, h: 9, versions: ['near', 'mid', 'far'], cell: 0.4, draw: walks },
    temple: { w: 57, d: 29, h: 14, versions: ['near', 'mid', 'far'], cell: 0.4, draw: temple },
    roof: { w: 57, d: 29, h: 16, versions: ['near', 'mid', 'far'], cell: 0.45, draw: roof },
    life: { versions: ['near', 'mid', 'far'], cell: 0.25, reach: 6, draw: life },
  },
}
