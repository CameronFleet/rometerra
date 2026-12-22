// The Temple of the deified Vespasian and Titus, squeezed in against the Tabularium: begun by Titus after AD 79, finished by Domitian about 87. `podium` (with the steps running up between the front columns), `temple` (six tall columns, room, beams),
// `frieze` (the priests' tools and ox skulls, on the beams and in the gable), `roof` (with the eagle that carries an emperor to heaven), `people` (a priest and three helpers holding the same tools), `cella` (father and son as gods).
// All measures come from D in gallery/plan/vespasian.js. y = 0 is the lot's floor; the foundation goes on below it, because the ground beside Concord lies 3.9 m lower.
import { oxSkull, garland } from '../kit/kit.js'
import { C, dim, mix, lamp, bar } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import { D, standing } from '../gallery/plan/vespasian.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, max, min } = Math
const { STONE: S, range, faceTo, under, pane, skin, on } = K
const P = D.podium, ST = D.stair, R = D.room, B = D.beams, DR = R.door, SIDES = [1, -1]
const MARBLE = [1.2, 1.15, 0.94], IVORY = S.ivory, PLUM = 0x6d3558, WINE = 0x8f3440, GOLD = 0xe9ae4a, GILT = S.gilt, BRONZE = 0x8a5a2c, WOOD = 0x7d452a, WHITE = [1.14, 1.1, 0.94], BONE = [1.2, 1.12, 0.86], STEEL = 0xa9adb0, PEP = S.peperino, FLESH = 0xbc754f
const near = (b) => b.level === 2
// ------------------------------------------------------------------------------------------------------------ podium and steps
function podium(b) {
  const h = D.high, o = { h, stone: MARBLE, trim: IVORY, foot: 1, footStone: PLUM, course: 0.62, block: 2, base: { high: 0.46, out: 0.26 }, cap: { high: 0.34, out: 0.2 }, top: null }
  T.podium(b, { x0: -P.x, x1: P.x, z0: P.back, z1: ST.front, ...o, sides: 'blr' })
  for (const s of SIDES) { // the blocks that close the steps at the sides, each with a lampstand
    const [a, c] = s > 0 ? [ST.half, P.x] : [-P.x, -ST.half]; T.podium(b, { x0: a, x1: c, z0: P.front, z1: ST.front, ...o, sides: 'f', joins: { f: s > 0 ? 'l' : 'r' } })
    const m = s > 0 ? faceTo(a, 0, -pi / 2) : faceTo(c, 0, pi / 2), z = (u) => s * u; K.ashlar(b, m, min(z(P.front), z(ST.front)), max(z(P.front), z(ST.front)), 0, h, MARBLE, { course: 0.8, block: 2 })
    K.slab(b, s > 0 ? a : a - 0.18, s > 0 ? c + 0.18 : c, P.front, ST.front + 0.18, h, IVORY)
    b.at(s * 5.72, h, 9.15, () => { if (b.level) { b.box(0, 0, 0, 0.8, 0.2, 0.8, PLUM, 'fblrt'); b.lathe([[0.26, 0.2], [0.14, 0.4], [0.1, 1.1], [0.42, 1.42], [0.46, 1.56], [0, 1.5]], near(b) ? 9 : 5, [BRONZE, BRONZE, BRONZE, GILT, BRONZE]); b.lit(1.6, () => b.lathe([[0.22, 1.52], [0.27, 1.68], [0.13, 1.98], [0, 2.28]], 5, [C.ember, C.ember, C.flame])) } else b.lathe([[0.12, 0], [0.42, 1.5], [0, 2.1]], 4, [BRONZE, C.ember]) })
    lamp(b, s * 5.72, h + 2.0, 9.15, 7, 1.1)
  }
  T.steps(b, { x0: -ST.half, x1: ST.half, z: P.front, n: D.steps, stone: MARBLE })
  for (const x of D.cols.xs) if (abs(x) < 5) { const w = 2 * D.pier.half; b.box(x, 0.7, (P.front + D.pier.front) / 2, w, h - 0.7, D.pier.front - P.front, MARBLE, 'flrt'); if (b.level) { b.box(x, h - 0.2, (P.front + D.pier.front) / 2 + 0.03, w + 0.12, 0.2, D.pier.front - P.front + 0.06, IVORY, 'flrtd'); pane(b, faceTo(x, D.pier.front), -0.34, 0.34, h - 0.95, h - 0.32, 0.012, PLUM) } }
  K.paving(b, { x0: -P.x - 0.18, x1: P.x + 0.18, z0: P.back - 0.18, z1: P.front, y: h, nx: near(b) ? 8 : 1, nz: near(b) ? 9 : 1, joint: near(b) ? 0.012 : 0, color: (i, j) => b.jit(!b.level ? mix(IVORY, GOLD, 0.2) : (i + j) % 2 ? mix(IVORY, GOLD, 0.45) : IVORY, b.level ? 0.04 : 0), bed: dim(S.travertine, 0.6), keep: near(b) ? (x, z) => z > R.front - 1 : undefined })
  if (near(b)) for (const [x0, x1, z0, z1] of [[-P.x - 0.18, P.x + 0.18, P.back - 0.18, R.back], [-P.x - 0.18, -R.x, R.back, 0.2], [R.x, P.x + 0.18, R.back, 0.2]]) K.slab(b, x0, x1, z0, z1, h - 0.014, IVORY)
  // the foundation below the lot's floor: rough grey stone where the hill falls away
  for (const s of 'fblr') { const [m, l] = T.sideOf({ x0: -P.x - 0.2, x1: P.x + 0.2, z0: P.back - 0.2, z1: ST.front + 0.2 }, s, -D.below); K.ashlar(b, m, -l, l, 0, D.below, PEP, { course: 0.8, block: 2.2, vary: 0.09 }) }
}
// ------------------------------------------------------------------------------------------------------------ columns, room, beams
function temple(b) {
  const c = D.cols
  for (const [x, z] of [...c.xs.map((x) => [x, c.z]), [5.55, c.back], [-5.55, c.back]]) b.at(x, D.high, z, () => (near(b) ? K.column(b, { ...K.orderOf(c.h, c.r), shaft: MARBLE, white: MARBLE, rich: z === c.z }) : T.rowColumn(b, c.h, c.r, MARBLE)))
  T.room(b, { x: R.x, z0: R.back, z1: R.front, y: D.high, h: c.h, door: DR, thick: R.thick, stone: MARBLE, trim: IVORY, course: 1.0, block: 2.6, pillar: 0.8, pillars: { l: 3, r: 3, b: 3 }, panels: { sides: 'blr', foot: 0.95, mid: 2.5, low: PLUM, high: 0xe8c07a }, vary: 0.03 })
  for (const s of SIDES) { const w = faceTo(s * 3.55, R.front, 0, D.high); pane(b, w, -1.15, 1.15, 0.95, 2.5, 0.028, PLUM); pane(b, w, -1.15, 1.15, 2.65, 6.6, 0.028, 0xe8c07a); if (near(b)) for (const v of [2.57, 6.67]) bar(b, w, -1.15, v, 1.15, v, 0.14, 0.07, IVORY); if (near(b)) K.torch(b, s * 2.1, D.high + 2.7, R.front, 0, { power: 5, halo: 0.8 }); else lamp(b, s * 2.1, D.high + 3.0, R.front + 0.5, 5, 0.8) }
  T.entablature(b, { x0: -B.x, x1: B.x, z0: B.back, z1: B.front, y: D.top, high: B.high, stone: MARBLE, pale: IVORY, trim: S.shade, frieze: PLUM, out: D.lean, teeth: 0.5, porch: { z: R.front + 0.05, thick: 0.84, nu: 5, nv: 2, back: PLUM } })
  const u = under(0, D.top, 0); for (const s of SIDES) pane(b, u, s > 0 ? R.x - 0.1 : -B.x, s > 0 ? B.x : 0.1 - R.x, B.back, R.front + 0.05, 0, IVORY); pane(b, u, -B.x, B.x, B.back, R.back + 0.1, 0, IVORY)
  if (b.level < 2) pane(b, under(0, b.level ? D.top + B.high * 0.42 : D.top + 0.02, 0), 0.84 - B.x, B.x - 0.84, R.front + 0.05, B.front - 0.84, 0.02, dim(mix(PLUM, IVORY, 0.3), 1.15))
}
// ------------------------------------------------------------------------------------------------------------ the tools of sacrifice, each about 1 tall, its middle at the origin, in front of z = 0
const TOOLS = {
  skull(b) { b.at(0, -0.02, 0, () => oxSkull(b, 0.92, BONE)); if (near(b)) for (const s of SIDES) b.limb([s * 0.5, 0.2, 0.06], [s * 0.56, -0.42, 0.05], 0.035, 0.05, GILT, 4) },
  jug(b) { b.at(0, -0.48, 0.02, () => b.lathe([[0.15, 0], [0.09, 0.08], [0.27, 0.34], [0.25, 0.52], [0.09, 0.7], [0.1, 0.84], [0.17, 0.94]], near(b) ? 8 : 5, GILT, -pi / 2, pi / 2)); b.limb([0.1, 0.38, 0.06], [0.34, 0.26, 0.06], 0.035, 0.035, GILT, 4, false); b.limb([0.34, 0.26, 0.06], [0.24, -0.04, 0.06], 0.035, 0.03, GILT, 4, false) },
  dish(b) { b.at(0, 0, 0, () => b.lathe([[0.46, 0, 0.8], [0.44, 0.09], [0.36, 0.05], [0.16, 0.05], [0.14, 0.13], [0, 0.17]], near(b) ? 14 : 8, [GILT, GILT, GOLD, GILT, GILT]), 0, 1, pi / 2) },
  axe(b) { b.limb([-0.2, -0.5, 0.06], [0.14, 0.5, 0.06], 0.045, 0.04, GOLD, 4); b.at(0.08, 0.32, 0.08, () => { b.quad([-0.1, -0.12, 0.04], [0.3, -0.3, 0.02], [0.36, 0.14, 0.02], [-0.02, 0.12, 0.04], STEEL); b.quad([0.3, -0.3, 0.02], [0.38, -0.3, 0], [0.45, 0.16, 0], [0.36, 0.14, 0.02], WHITE); b.box(-0.17, -0.09, 0, 0.18, 0.18, 0.1, STEEL, 'flrtd') }, 0, 1, 0, -0.1) },
  knife(b) { b.limb([-0.16, -0.5, 0.06], [-0.04, -0.12, 0.06], 0.055, 0.045, GILT, 5); b.tri([-0.14, -0.1, 0.07], [0.12, -0.14, 0.07], [0.2, 0.5, 0.05], STEEL); b.tri([-0.14, -0.1, 0.07], [0.2, 0.5, 0.05], [-0.02, 0.18, 0.06], WHITE) },
  cap(b) { b.at(0, -0.34, 0, () => b.lathe([[0.3, 0, 0.8], [0.32, 0.2], [0.24, 0.42], [0.07, 0.52], [0.03, 0.56], [0.02, 0.86], [0, 0.88]], near(b) ? 8 : 5, [WHITE, WHITE, WHITE, WINE, WINE, WINE], -pi / 2, pi / 2), 0, [1, 1, 0.5]); for (const s of SIDES) b.limb([s * 0.29, -0.3, 0.03], [s * 0.2, -0.52, 0.03], 0.03, 0.02, WHITE, 3) },
}
const FLAT = { skull: [BONE, 0.62, 0.6], jug: [GILT, 0.4, 0.8], dish: [GILT, 0.74, 0.74], axe: [STEEL, 0.4, 0.8], knife: [WHITE, 0.24, 0.85], cap: [WHITE, 0.5, 0.6] }
function tool(b, map, u, v, what, k, h = 0.02) {
  if (!b.level && what === 'skull') { const q = (x, y) => map(u + x * k * 0.92, v + y * k * 0.92, h + 0.03); b.quad(q(-0.14, -0.5), q(0.14, -0.5), q(0.34, 0.2), q(-0.34, 0.2), BONE); b.quad(q(-0.6, 0.16), q(0.6, 0.16), q(0.78, 0.46), q(-0.78, 0.46), BONE); return }
  if (!b.level && what === 'axe') { const q = (x, y) => map(u + x * k, v + y * k, h + 0.03); b.quad(q(-0.24, -0.5), q(-0.15, -0.5), q(0.18, 0.5), q(0.09, 0.5), GOLD); b.quad(q(0.05, 0.2), q(0.45, 0.05), q(0.52, 0.5), q(0.12, 0.44), STEEL); return }
  if (b.level) return on(b, map, u, v, h, () => b.at(0, 0, 0, () => TOOLS[what](b), 0, k)); const [c, w, t] = FLAT[what]; b.quad(map(u, v - (t * k) / 2, h + 0.03), map(u + (w * k) / 2, v, h + 0.03), map(u, v + (t * k) / 2, h + 0.03), map(u - (w * k) / 2, v, h + 0.03), c) }
function frieze(b) {
  if (!b.level) for (const s of 'fblr') { const [m, w] = T.sideOf({ x0: -B.x, x1: B.x, z0: B.back, z1: B.front }, s); pane(b, m, -w, w, D.top + B.high * 0.35, D.top + B.high * 0.68, 0.024, PLUM) }
  const v = D.top + B.high * 0.515, k = B.high * 0.3, len = (B.front - B.back) / 2, seq = ['skull', 'jug', 'axe', 'dish', 'knife', 'cap', 'skull', 'dish', 'axe', 'jug', 'knife', 'cap', 'skull', 'jug', 'dish', 'skull']
  for (const s of 'lr') { const [m] = T.sideOf({ x0: -B.x, x1: B.x, z0: B.back, z1: B.front }, s); seq.forEach((what, i) => { const u = ((i + 0.5) / seq.length - 0.5) * 2 * (len - 0.05); tool(b, m, s === 'l' ? -u : u, v, what, k) }) }
  const [q, w] = T.sideOf({ x0: -B.x, x1: B.x, z0: B.back, z1: B.front }, 'b'); if (b.level) ['skull', 'jug', 'axe', 'skull', 'dish', 'knife', 'cap', 'skull'].forEach((what, i) => tool(b, q, ((i + 0.5) / 8 - 0.5) * 2 * (w - 0.1), v, what, k))
  // the front carries the words that were read here in the Middle Ages: "To the deified Vespasian Augustus, the Senate and People of Rome"
  K.letters(b, faceTo(0, B.front), 'DIVO·VESPASIANO·AVGVSTO·S·P·Q·R', 0, D.top + B.high * 0.4, 0.44, 10.6, { color: GILT, h: 0.04, out: 0.03 })
  // the same tools, very large, in the gable
  const m = faceTo(0, B.front + 0.08); tool(b, m, 0, D.eave + 0.98, 'skull', 1.55); for (const [x, y, what, size] of [[-1.75, 0.72, 'jug', 1.15], [1.75, 0.72, 'axe', 1.2], [-3.2, 0.5, 'dish', 0.8], [3.2, 0.5, 'cap', 0.78]]) tool(b, m, x, D.eave + y, what, size)
}
function eagle(b) { // 1 tall, wings up, standing on a globe
  const g = GILT, L = b.level, n = near(b) ? 7 : 4
  b.blob(0, 0.14, 0, 0.17, 0.15, 0.17, L ? 0x3d5f86 : GILT, near(b) ? 8 : 4)
  b.at(0, 0.28, 0, () => b.lathe([[0.05, 0, 0.7], [0.17, 0.2], [0.16, 0.36], [0.08, 0.5], [0, 0.52]], n, g), 0, [1, 1, 0.8], 0.12); b.blob(0, 0.84, 0.08, 0.075, 0.08, 0.09, L ? WHITE : g, n); b.limb([0, 0.84, 0.14], [0, 0.79, 0.25], 0.04, 0.008, GOLD, 3)
  for (const s of SIDES) { if (L) b.limb([s * 0.07, 0.42, 0.02], [s * 0.08, 0.26, 0.05], 0.05, 0.03, g, 3, false); b.both(() => { // each wing: a strong arm, long feathers fanning up and out
    if (!L) return b.quad([s * 0.08, 0.5, 0], [s * 0.72, 0.62, -0.1], [s * 0.86, 1.12, -0.14], [s * 0.12, 0.74, 0], g)
    const N = near(b) ? 7 : 4; for (let i = 0; i < N; i++) { const t = i / (N - 1), a = 1.2 - t * 1.75, r = [s * (0.34 - 0.24 * t), 0.78 - 0.22 * t, -0.05 - 0.01 * i], l = 0.52 - 0.12 * t, e = [r[0] + s * cos(a) * l, r[1] + sin(a) * l, r[2] - 0.06], x = -s * sin(a) * 0.075, y = cos(a) * 0.075; b.quad([r[0] - x * 0.7, r[1] - y * 0.7, r[2]], [e[0] - x, e[1] - y, e[2]], [e[0] + x * 0.5, e[1] + y * 0.5, e[2]], [r[0] + x * 0.7, r[1] + y * 0.7, r[2]], i % 2 ? g : dim(g, 0.8)) }
    b.quad([s * 0.1, 0.52, 0.02], [s * 0.3, 0.68, -0.03], [s * 0.4, 0.88, -0.04], [s * 0.08, 0.74, 0.03], dim(g, 1.1)) }) }
  b.both(() => b.quad([-0.06, 0.34, -0.12], [0.06, 0.34, -0.12], [0.13, 0.1, -0.26], [-0.13, 0.1, -0.26], dim(g, 0.8)))
}
function roof(b) {
  const o = { X: B.x, z0: B.back, z1: B.front, y: D.eave, slope: D.slope, out: D.out }
  T.roof(b, { ...o, stone: MARBLE, trim: IVORY, line: GILT, field: PLUM, cols: 11, rows: 4, teeth: 0.5, eaves: false }); T.eaveLeaves(b, o, { color: IVORY, gap: 1.2 })
  b.at(0, D.ridge - 0.35, B.front - 0.25, () => { b.box(0, 0, 0, 1.5, 0.85, 1.2, MARBLE, 'fblrt'); if (b.level) b.box(0, 0.85, 0, 1.64, 0.12, 1.34, IVORY, 'fblrtd'); b.at(0, b.level ? 0.97 : 0.85, 0, () => eagle(b), 0, 2.5) })
  b.at(0, D.ridge - 0.15, B.back - 0.1, () => T.acroterion(b, 1.4, 1.3, { stone: MARBLE }), pi)
  for (const s of SIDES) b.at(s * (B.x - 0.3), D.eave + 0.15, B.front - 0.15, () => T.acroterion(b, 1.15, 1.35, { stone: MARBLE }))
}
// ------------------------------------------------------------------------------------------------------------ people: the tools of the frieze, in use
function people(b) {
  for (const { x, y, z, what } of standing) b.at(x, y, z, () => {
    if (what === 'priest') { T.person(b, { toga: WHITE, tunic: WINE, pose: 'speak', hair: 0x9a9086 }); if (b.level) b.at(0, 1.95, 0, () => b.lathe([[0.27, -0.1], [0.27, 0.06], [0.16, 0.24], [0.03, 0.3], [0.02, 0.5], [0, 0.52]], near(b) ? 8 : 5, WHITE)); return } // his cap has a small olive stick on top
    T.person(b, { tunic: what === 'axe' ? 0xb98a5c : WHITE, pose: what === 'axe' ? 'staff' : 'hold', hair: what === 'dish' ? 0x6b3a22 : 0x2a1610 }); if (!b.level) return
    if (what === 'axe') b.at(-0.5, 1.98, 0.36, () => { b.box(0.14, -0.12, 0, 0.34, 0.26, 0.06, STEEL, 'fblrtd'); b.box(-0.1, -0.07, 0, 0.16, 0.16, 0.1, STEEL, 'fblrtd') }); else b.at(0, 1.0, 0.5, () => (what === 'jug' ? b.lathe([[0.1, 0], [0.06, 0.05], [0.18, 0.22], [0.16, 0.34], [0.06, 0.45], [0.11, 0.58]], near(b) ? 8 : 5, GILT) : b.lathe([[0.06, 0], [0.24, 0.05], [0.26, 0.09], [0, 0.06]], near(b) ? 10 : 6, GILT)))
  }, x > 0 ? -0.2 : 0.2)
}
// ------------------------------------------------------------------------------------------------------------ the room, seen from its door
function cella(b) {
  const x = R.x - 0.75, z0 = R.back + 0.75, z1 = R.front - R.thick, y = D.high, top = 8.2, d = DR
  if (!b.level) { pane(b, faceTo(0, z1 - 0.4, 0, y), -d.half, d.half, 0, d.high, 0, 0x4a2c36); return }
  K.paving(b, { x0: -x, x1: x, z0, z1, y: y + 0.01, nx: 6, nz: 5, color: (i, j) => b.jit((i + j) % 2 ? S.giallo : S.pavonazzetto, 0.05), joint: near(b) ? 0.02 : 0 })
  for (const [m, l] of [[faceTo(0, z0, 0, y), x], [faceTo(-x, (z0 + z1) / 2, pi / 2, y), (z1 - z0) / 2], [faceTo(x, (z0 + z1) / 2, -pi / 2, y), (z1 - z0) / 2]]) { skin(b, m, -l, l, 0, 1.25, S.africano, { du: 4, vary: 0.03 }); skin(b, m, -l, l, 1.25, 6.2, 0xc98a52, { du: 4, dv: 6, vary: 0.04 }); skin(b, m, -l, l, 6.2, top, IVORY, { du: 5, vary: 0.02 }); K.run(b, m, -l, l, [[0, 6.1], [0.14, 6.22], [0.14, 6.4], [0, 6.46]], [GILT, IVORY, IVORY], { step: 30 }) }
  skin(b, faceTo(0, z1, pi, y), -x, x, 0, top, 0xc98a52, { holes: [[-d.half, d.half, 0, d.high]], du: 5, dv: 6, vary: 0.02 }); K.joists(b, under(0, y + top, 0), -x, x, z0, z1, { n: 6, deep: 0.3, wide: 0.28 })
  for (const s of SIDES) { b.at(s * d.half, y, z1, () => T.leaf(b, d.half - 0.02, d.high, { rows: 3, studs: false, ring: false }), s > 0 ? pi / 2 + 0.05 : pi / 2 - 0.05, [1, 1, s]); for (const z of near(b) ? [-2.6, -4.8, -7.0] : [-7.0]) b.at(s * (x - 0.6), y, z, () => T.rowColumn(b, 6.1, 0.28, S.pavonazzetto, IVORY)); b.at(s * 2.0, y, -4.6, () => K.lampStand(b, 2.0)); lamp(b, s * 2.0, y + 2.5, -4.6, 7, 0.6) }
  b.at(0, y, D.statue.z, () => { b.box(0, 0, 0, 4.0, 0.3, 2.0, PLUM, 'flrt'); b.box(0, 0.3, 0, 3.6, 0.95, 1.7, IVORY, 'flr'); b.box(0, 1.25, 0, 3.8, 0.18, 1.85, MARBLE, 'fblrtd')
    for (const s of SIDES) b.at(s * 0.82, 1.43, 0, () => { K.figure(b, 'king', { stone: [1.16, 1.06, 0.82], robe: s < 0 ? WHITE : 0xe8d0b0, cloak: s < 0 ? PLUM : WINE, metal: GILT, fine: near(b) ? 2 : 1 }); b.at(0, 0.985, 0, () => b.lathe([[0.07, 0], [0.066, 0.03]], 8, GILT)) }, s * -0.1, 3.2) })
}
export default {
  id: 'vespasian', kind: 'grand', name: 'Temple of Vespasian', sub: 'Foot of the Capitol, as Domitian finished it about AD 87',
  notes: [
    { kind: 'known', text: 'None of this stood here in 49 BC. The emperor Vespasian died in AD 79 and was declared a god; his son Titus began this temple, and his other son Domitian finished it.' },
    { kind: 'known', text: 'Vespasian joked even when he was dying. “Woe’s me,” he said, “methinks I’m turning into a god.” The senate agreed.' },
    { kind: 'known', text: 'Three corner columns still stand, 15.2 metres high. For centuries people thought they belonged to a temple of Jupiter the Thunderer.' },
    { kind: 'known', text: 'Look up at the side beams: ox skulls and the tools of sacrifice. A helmet-like cap, a knife, an axe, a dish and a jug. A piece of the real frieze survives.' },
    { kind: 'known', text: 'There was too little room between the Tabularium and the road. So the builders let the steps run up between the front columns.' },
    { kind: 'known', text: 'The temple blocked a stairway that had led up into the Tabularium. Nobody seems to have asked the clerks.' },
    { kind: 'known', text: 'The words on the front name only Vespasian, though Titus was worshipped here too. A visitor copied them down in the early Middle Ages; today only a few later letters survive.' },
    { kind: 'known', text: 'Remains of the pedestal at the back of the room show where the statues stood: father and son, both gods by then.' },
    { kind: 'guessed', text: 'The colours, the eagle on the roof and the giant tools in the gable. An eagle was said to carry a dead emperor up to heaven.' },
    { kind: 'guessed', text: 'The priest and his helpers on the steps. They hold the jug, the dish and the axe you can find again in the stone above them.' },
  ],
  pieces: {
    podium: { w: 13, d: 20, h: 3, versions: ['near', 'mid', 'far'], cell: 0.28, draw: podium },
    temple: { w: 13, d: 16, h: 14, versions: ['near', 'mid', 'far'], cell: 0.26, draw: temple },
    frieze: { versions: ['near', 'mid', 'far'], cell: 0.12, reach: 4, draw: frieze },
    roof: { w: 13, d: 16, h: 19, versions: ['near', 'mid', 'far'], cell: 0.26, draw: roof },
    people: { versions: ['near', 'mid', 'far'], cell: 0.16, reach: 5, draw: people },
    cella: { versions: ['near', 'mid', 'far'], cell: 0.26, draw: cella },
  },
}
