// The Temple of Juno Moneta on the Arx, the northern top of the Capitol, vowed by the dictator L. Furius Camillus and dedicated in 344 BC, with the mint at work beside it. Nobody knows what it looked like: this is an old Italic temple, low and wide with deep eaves.
// `temple` (all of the temple, its painted geese on the roof and the coiners' tools in the gable), `yard` (the open workshop, the people, the living geese). All measures come from D in gallery/plan/moneta.js.
import { C, dim, mix, lamp, bar } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import { D, geese, men } from '../gallery/plan/moneta.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, max, min } = Math
const { STONE: S, range, faceTo, under, pane } = K
const P = D.podium, ST = D.stair, R = D.room, B = D.beams, DR = R.door, H = D.shed, SIDES = [1, -1]
const TUFA = mix(S.peperino, 0xb08a5a, 0.6), DARK = dim(TUFA, 0.62), PLASTER = T.STUCCO, CREAM = S.ivory, TEAL = 0x2f7078, CLAY = 0xb5532f, OCHRE = 0xe0ac5c, GILT = S.gilt, BRONZE = 0x8a5a2c, IRON = 0x5f6468, WOOD = 0x7d452a, WHITE = [1.14, 1.1, 0.96], BEAK = 0xe08a30, SOOT = 0x3a241c
const near = (b) => b.level === 2
// ------------------------------------------------------------------------------------------------------------ a goose, 1 tall to the top of its head, looking +z. wings: 0 folded, 1 spread high
function goose(b, wings = 0, down = false) {
  const L = b.level, w = WHITE, g = dim(WHITE, 0.84), n = near(b) ? 6 : 4
  if (!L) { b.both(() => { b.quad([-0.1, 0, 0], [0.1, 0, 0], [0.2, 0.68, 0.05], [-0.2, 0.68, 0.05], g); b.quad([-0.08, 0.6, 0.1], [0.08, 0.6, 0.1], [0.08, 1, 0.2], [-0.08, 1, 0.2], g); if (wings) for (const s of SIDES) b.quad([s * 0.1, 0.42, 0], [s * 0.72, 0.62, -0.1], [s * 0.86, 1.12, -0.14], [s * 0.12, 0.66, 0], w) }); return }
  b.blob(0, 0.44, -0.03, 0.24, 0.23, 0.36, w, n); b.limb([0, 0.46, -0.27], [0, 0.56, -0.5], 0.1, 0.02, g, 4)
  const top = down ? [0, 0.3, 0.62] : [0, 0.92, 0.27], mid = down ? [0, 0.62, 0.42] : [0, 0.7, 0.26]
  b.limb([0, 0.46, 0.18], mid, 0.13, 0.075, w, near(b) ? 5 : 3, false); b.limb(mid, top, 0.075, 0.06, w, near(b) ? 5 : 3, false); b.blob(top[0], top[1], top[2] + 0.03, 0.08, 0.075, 0.11, w, n)
  b.limb([0, top[1] - 0.01, top[2] + 0.08], [0, top[1] - (down ? 0.12 : 0.03), top[2] + 0.22], 0.055, 0.015, BEAK, 4)
  for (const s of SIDES) b.box(s * 0.08, 0, 0, 0.05, 0.28, 0.05, BEAK, 'fblr')
  if (!wings) { if (near(b)) for (const s of SIDES) b.both(() => b.quad([s * 0.17, 0.55, 0.16], [s * 0.21, 0.4, 0.05], [s * 0.1, 0.42, -0.42], [s * 0.08, 0.58, -0.3], g)); return }
  for (const s of SIDES) b.both(() => { // an arm, and long feathers fanning from it
    b.quad([s * 0.1, 0.44, 0.12], [s * 0.46, 0.76, 0.02], [s * 0.42, 0.88, 0], [s * 0.08, 0.62, 0.08], w)
    const N = near(b) ? 5 : 3; for (let i = 0; i < N; i++) { const t = i / (N - 1), a = 1.15 - 1.5 * t, x = 0.42 - 0.24 * t, y = 0.82 - 0.24 * t, l = 0.52 - 0.14 * t, h = 0.09 + 0.04 * (5 - N) / 2, e = [x + cos(a) * l, y + sin(a) * l], p = -sin(a) * h, q = cos(a) * h; b.quad([s * (x - p), y - q, -0.01 * i], [s * (e[0] - p * 0.6), e[1] - q * 0.6, -0.08], [s * (e[0] + p * 0.6), e[1] + q * 0.6, -0.08], [s * (x + p), y + q, -0.01 * i], i % 2 ? g : w) }
  })
}
// ------------------------------------------------------------------------------------------------------------ the coiners' tools of Carisius' coin (46 BC): anvil and die, tongs, hammer; y = 0 the gable's ledge
function tools(b, side) {
  if (side !== 'f') return
  const m = (u, v, h) => [u, v, h], g = GILT, L = b.level
  if (!L) { pane(b, m, -0.62, 0.62, 0.5, 0.95, 0.05, g); pane(b, m, -0.32, 0.32, 0.12, 0.5, 0.05, g); b.tri([-0.4, 1.02, 0.05], [0.4, 1.02, 0.05], [0, 1.7, 0.05], g); b.quad([1.35, 0.14, 0.05], [1.55, 0.14, 0.05], [1.55, 1.1, 0.05], [1.35, 1.1, 0.05], g); b.quad([1.05, 0.85, 0.06], [1.85, 0.85, 0.06], [1.85, 1.15, 0.06], [1.05, 1.15, 0.06], g); b.quad([-1.55, 0.14, 0.05], [-1.3, 0.14, 0.05], [-1.3, 1.2, 0.05], [-1.55, 1.2, 0.05], g); return }
  b.box(0, 0.12, 0.1, 0.62, 0.4, 0.2, g, 'flrt'); b.box(0, 0.5, 0.12, 1.24, 0.42, 0.24, g, 'flrtd'); b.at(0, 0.92, 0.13, () => b.lathe([[0.4, 0], [0.42, 0.12], [0.3, 0.42], [0.1, 0.62], [0, 0.68]], near(b) ? 9 : 5, [CREAM, g, g, g])) // the die, round like a cap
  b.box(1.45, 0.14, 0.08, 0.14, 0.8, 0.1, g, 'flr'); b.box(1.45, 0.86, 0.11, 0.82, 0.3, 0.2, g, 'flrtd')
  for (const s of SIDES) { bar(b, m, -1.45 + s * 0.27, 0.14, -1.45 - s * 0.07, 0.86, 0.1, 0.12, g); bar(b, m, -1.45 - s * 0.06, 0.84, -1.45 - s * 0.2, 1.0, 0.1, 0.12, g); bar(b, m, -1.45 - s * 0.2, 0.98, -1.45 - s * 0.13, 1.24, 0.1, 0.12, g) }
  for (const s of SIDES) for (const [x, y, r] of [[2.35, 0.36, 0.24], [2.95, 0.3, 0.18]]) b.at(s * x, y, 0.02, () => b.lathe([[r, 0], [r, 0.07], [r * 0.7, 0.09], [0, 0.07]], near(b) ? 10 : 6, [g, g, CREAM]), 0, 1, pi / 2) // new coins
}
// ------------------------------------------------------------------------------------------------------------ the temple
function temple(b) { b.at(D.x, 0, 0, () => {
  const h = D.high, L = b.level, o = { h, stone: TUFA, trim: dim(TUFA, 1.12), foot: 1, footStone: DARK, course: 0.62, block: 2.2, base: { high: 0.44, out: 0.26 }, cap: { high: 0.32, out: 0.2 }, top: null, vary: 0.09 }
  // podium of brown tufa, plain blocks beside the steps with a fire bowl on each
  T.podium(b, { x0: -P.x, x1: P.x, z0: P.back, z1: ST.front, ...o, sides: 'blr' })
  for (const s of SIDES) {
    const [a, c] = s > 0 ? [ST.half, P.x] : [-P.x, -ST.half], m = s > 0 ? faceTo(a, 0, -pi / 2) : faceTo(c, 0, pi / 2), z = (u) => s * u
    T.podium(b, { x0: a, x1: c, z0: P.front, z1: ST.front, ...o, sides: 'f', joins: { f: s > 0 ? 'l' : 'r' } }); K.ashlar(b, m, min(z(P.front), z(ST.front)), max(z(P.front), z(ST.front)), 0, h, TUFA, { course: 0.65, block: 2.2 })
    K.slab(b, s > 0 ? a : a - 0.18, s > 0 ? c + 0.18 : c, P.front, ST.front + 0.18, h, dim(TUFA, 1.12))
    b.at(s * 5.9, h, 7.6, () => { if (L) b.lathe([[0.34, 0], [0.12, 0.2], [0.1, 0.8], [0.46, 1.1], [0.5, 1.24], [0, 1.18]], near(b) ? 8 : 5, [BRONZE, BRONZE, BRONZE, GILT, SOOT]); else b.lathe([[0.12, 0], [0.48, 1.2]], 4, BRONZE); b.lit(1.6, () => b.lathe(L ? [[0.24, 1.2], [0.3, 1.38], [0.13, 1.7], [0, 2.0]] : [[0.3, 1.2], [0, 2.0]], near(b) ? 5 : 3, [C.ember, L ? C.ember : C.flame, C.flame])) }); lamp(b, s * 5.9, h + 1.8, 7.6, 6, 1)
  }
  T.steps(b, { x0: -ST.half, x1: ST.half, z: P.front, n: D.steps, stone: mix(TUFA, S.travertine, 0.5) })
  K.paving(b, { x0: -P.x - 0.18, x1: P.x + 0.18, z0: P.back - 0.18, z1: P.front, y: h, nx: near(b) ? 7 : 1, nz: near(b) ? 6 : 1, joint: 0, color: () => b.jit(mix(TUFA, S.travertine, 0.6), L ? 0.05 : 0), bed: DARK })
  for (const s of 'fblr') { const [m, l] = T.sideOf({ x0: -P.x - 0.2, x1: P.x + 0.2, z0: P.back - 0.2, z1: ST.front + 0.2 }, s, -D.below); pane(b, m, -l, l, 0, D.below, 0, DARK) }
  // columns: Ionic, as on a relief from Ostia that is thought to show this temple; wood under white plaster, the foot painted
  for (const q of T.prostyle({ xs: D.cols.xs, z: D.cols.z, gap: D.cols.gap, deep: D.cols.deep })) T.at(b, q, h, () => { T.column(b, { style: 'ionic', h: D.cols.h, r: D.cols.r, corner: q.corner, stone: PLASTER, white: PLASTER, accent: OCHRE, flutes: 0 }); if (L || q.z === D.cols.z) b.lathe([[D.cols.r * 1.05, 0.5], [D.cols.r * 1.02, 1.9]], near(b) ? 12 : L ? 8 : 4, TEAL) })
  // the room: painted plaster, its bronze door shut
  T.room(b, { x: R.x, z0: R.back, z1: R.front, y: h, h: D.cols.h, door: DR, thick: R.thick, stone: PLASTER, trim: CREAM, course: 1.55, block: 3.2, pillar: 0.7, pillars: { l: 2, r: 2, b: 3 }, panels: { sides: 'blr', foot: 0.9, mid: 2.2, low: TEAL, high: OCHRE }, vary: 0.02 })
  for (const s of SIDES) { const w = faceTo(s * 3.75, R.front, 0, h); pane(b, w, -1.3, 1.3, 0.9, 2.2, 0.03, TEAL); pane(b, w, -1.3, 1.3, 2.2, 5.1, 0.03, OCHRE); if (near(b)) bar(b, w, -1.3, 2.2, 1.3, 2.2, 0.12, 0.05, CREAM); if (L) b.at(s * DR.half, h, R.front - R.thick + 0.08, () => T.leaf(b, DR.half, DR.high, { rows: 3, studs: false }), 0, [-s, 1, 1]) }
  if (!L) pane(b, faceTo(0, R.front, 0, h), -DR.half, DR.half, 0, DR.high, 0.05, 0x6b4520)
  // wide beams with painted clay slabs, and the deep eaves on their timber ends
  T.entablature(b, { x0: -B.x, x1: B.x, z0: B.back, z1: B.front, y: D.top, high: B.high, stone: PLASTER, pale: CREAM, trim: S.shade, frieze: TEAL, teeth: 0, out: 0.4, porch: { z: R.front, thick: 0.8, nu: 4, nv: 2, back: CLAY, room: { x: R.x, back: R.back } } })
  if (!L) for (const s of 'flr') { const [m, l] = T.sideOf({ x0: -B.x, x1: B.x, z0: B.back, z1: B.front }, s); pane(b, m, -l, l, D.top + B.high * 0.34, D.top + B.high * 0.7, 0.03, TEAL) }
  if (near(b)) for (const s of 'lr') { const [m, l] = T.sideOf({ x0: -B.x, x1: B.x, z0: B.back, z1: B.front }, s), v = D.top + B.high * 0.51; for (let i = 0; i < 10; i++) { const u = ((i + 0.5) / 10 - 0.5) * 2 * l; b.quad(m(u - 0.2, v, 0.05), m(u, v - 0.2, 0.05), m(u + 0.2, v, 0.05), m(u, v + 0.2, 0.05), i % 2 ? CLAY : CREAM) } }
  K.letters(b, faceTo(0, B.front), 'IVNONI·MONETAE', 0, D.top + B.high * 0.38, 0.36, 6.6, { color: GILT, h: 0.04, out: 0.03 })
  const roof = { X: B.x, z0: B.back, z1: B.front, y: D.eave, slope: D.slope, out: D.out }
  T.roof(b, { ...roof, stone: PLASTER, trim: CLAY, line: OCHRE, field: TEAL, cols: 10, rows: 4, teeth: 0, eaves: false, picture: (s) => tools(b, s) }); T.eaveLeaves(b, roof, { color: CLAY, gap: 0.9, w: 0.42, h: 0.5 })
  if (L < 2) for (const s of SIDES) b.quad(...((q) => (s > 0 ? q : q.reverse()))([[s * B.x, D.eave - 0.1, B.back - 1], [s * (B.x + D.out), D.eave - 0.1, B.back - 1], [s * (B.x + D.out), D.eave - 0.1, B.front + 1], [s * B.x, D.eave - 0.1, B.front + 1]]), dim(WOOD, 0.8))
  if (L) for (const s of SIDES) for (let i = 0, n = near(b) ? 11 : 7; i < n; i++) b.box(s * (B.x + 0.62), D.eave - 0.36, B.back + 0.3 + ((B.front - B.back - 0.6) * i) / (n - 1), 0.95, 0.24, 0.26, WOOD, s > 0 ? 'fbrd' : 'fbld')
  // painted clay geese on the roof: a great one over the gable, one on each corner
  const block = (w, y) => b.box(0, -0.45, 0, w, 0.45 + y, w * 0.8, CLAY, 'fblrt')
  b.at(0, D.ridge, B.front + 0.35, () => { block(1.0, 0.18); b.at(0, 0.18, 0, () => goose(b, 1), 0, 2.3) })
  for (const s of SIDES) b.at(s * (B.x + 0.45), D.eave + 0.42, B.front + 0.45, () => { block(0.7, 0.12); b.at(0, 0.12, 0, () => goose(b, 1), 0, 1.45) }, s * 0.35)
  if (L) b.at(0, D.ridge - 0.1, B.back - 0.3, () => T.acroterion(b, 1.3, 1.2, { stone: CLAY, leafy: OCHRE }), pi)
}) }
// ------------------------------------------------------------------------------------------------------------ the mint's workshop, its people, the geese
function yard(b) {
  const L = b.level, hw = H.w / 2, zm = (H.back + H.front) / 2, dz = H.front - H.back, back = H.high + H.rise * dz, wall = mix(OCHRE, PLASTER, 0.45)
  const Q = (z) => H.high + H.rise * (H.front - z)
  b.at(H.x, 0, 0, () => {
    b.both(() => { b.quad([-hw, 0, H.back], [hw, 0, H.back], [hw, back, H.back], [-hw, back, H.back], wall); for (const s of SIDES) b.quad([s * hw, 0, H.back], [s * hw, 0, H.front], [s * hw, H.high, H.front], [s * hw, back, H.back], wall) })
    b.both(() => { for (const s of SIDES) b.quad([s * (hw + 0.03), 0, H.back], [s * (hw + 0.03), 0, H.front], [s * (hw + 0.03), 0.8, H.front], [s * (hw + 0.03), 0.8, H.back], DARK) }); pane(b, faceTo(0, H.back - 0.03, pi), -hw, hw, 0, 0.8, 0, DARK)
    K.slab(b, -hw, hw, H.back, H.front, 0.03, dim(TUFA, 0.75))
    for (const x of L ? [-hw + 0.1, 0, hw - 0.1] : [-hw + 0.1, hw - 0.1]) b.box(x, 0, H.front, 0.24, H.high, 0.24, WOOD, 'fblr')
    b.box(0, H.high - 0.05, H.front, H.w + 0.3, 0.26, 0.26, WOOD, 'fblrd')
    const e = hw + 0.15, z0 = H.back - 0.3, z1 = H.front + 0.6 // tiles in strips
    const n = L === 2 ? 9 : L ? 5 : 2; for (let i = 0; i < n; i++) { const a = -e + (2 * e * i) / n, c = a + (2 * e) / n; b.quad([a, Q(z1) + 0.24, z1], [c, Q(z1) + 0.24, z1], [c, Q(z0) + 0.24, z0], [a, Q(z0) + 0.24, z0], b.jit(T.TILE[i % 4], 0.04)) }
    if (near(b)) for (let i = 0; i <= n; i++) { const x = -e + (2 * e * i) / n; b.limb([x, Q(z1) + 0.27, z1], [x, Q(z0) + 0.27, z0], 0.1, 0.1, T.TILE[1], 4, false) }
    b.quad([-e, Q(z0) + 0.1, z0], [e, Q(z0) + 0.1, z0], [e, Q(z1) + 0.1, z1], [-e, Q(z1) + 0.1, z1], dim(WOOD, 0.7)); b.quad([-e, Q(z1) + 0.1, z1], [e, Q(z1) + 0.1, z1], [e, Q(z1) + 0.24, z1], [-e, Q(z1) + 0.24, z1], CLAY)
    b.both(() => { for (const s of SIDES) b.quad([s * e, Q(z1) + 0.1, z1], [s * e, Q(z0) + 0.1, z0], [s * e, Q(z0) + 0.24, z0], [s * e, Q(z1) + 0.24, z1], CLAY) })
  })
  // the furnace, its glow and its chimney
  const F = D.forge; b.box(F.x, 0, F.z, 1.7, 1.25, 1.5, CLAY, 'fblrt'); b.box(F.x, 1.25, F.z - 0.35, 1.1, back + 0.9 - 1.25, 0.8, dim(CLAY, 0.85), 'fblrt'); if (L) b.box(F.x, back + 0.9, F.z - 0.35, 1.3, 0.16, 1.0, TUFA, 'fblrtd')
  b.lit(1.7, () => { pane(b, faceTo(F.x, F.z + 0.76), -0.42, 0.42, 0.25, 0.95, 0, C.ember); if (L) pane(b, faceTo(F.x, F.z + 0.77), -0.22, 0.22, 0.28, 0.7, 0, C.flame) }); lamp(b, F.x, 0.9, F.z + 1.3, 6, 1)
  if (!L) { for (const q of [men.hammer, men.feeder]) b.at(q.x, 0, q.z, () => T.person(b, { tunic: q === men.feeder ? WHITE : 0xb98a5c }), q.yaw); for (const q of geese.slice(1, 3)) b.at(q.x, q.y, q.z, () => goose(b), q.turn, 0.92); return }
  const A = D.anvil; b.at(A.x, 0, A.z, () => { b.lathe([[0.4, 0], [0.36, 0.62], [0, 0.62]], near(b) ? 8 : 5, WOOD); b.box(0, 0.62, 0, 0.6, 0.26, 0.34, IRON, 'fblrtd'); b.box(0, 0.88, 0, 0.16, 0.05, 0.16, GILT, 'fblrt') })
  // a table with new silver
  b.at(6.75, 0, -6.6, () => { b.box(0, 0.78, 0, 0.9, 0.08, 1.7, WOOD, 'fblrtd'); for (const z of [-0.7, 0.7]) b.box(0, 0, z, 0.7, 0.78, 0.1, WOOD, 'fblr'); for (const [x, z, h] of near(b) ? [[0.1, -0.5, 0.16], [-0.15, -0.2, 0.24], [0.15, 0.1, 0.12], [-0.05, 0.45, 0.2]] : [[0, 0, 0.18]]) b.at(x, 0.86, z, () => b.lathe([[0.13, 0], [0.13, h], [0, h]], 6, [1.02, 1.04, 1.06])) })
  const M = men; b.at(M.hammer.x, 0, M.hammer.z, () => { T.person(b, { tunic: 0xb98a5c, pose: 'up' }) }, M.hammer.yaw)
  b.at(M.tongs.x, 0, M.tongs.z, () => T.person(b, { tunic: 0x9a4a34, pose: 'hold', hair: 0x6b3a22 }), M.tongs.yaw)
  b.at(M.feeder.x, 0, M.feeder.z, () => { T.person(b, { tunic: WHITE, cloak: TEAL, pose: 'hold', hair: 0x6b3a22 }); b.at(0, 1.02, 0.5, () => b.lathe([[0.14, 0], [0.24, 0.16], [0, 0.12]], near(b) ? 8 : 5, [OCHRE, GILT])) }, M.feeder.yaw)
  geese.forEach((q, i) => b.at(q.x, q.y, q.z, () => goose(b, i === 1 ? 1 : 0, i === 3), q.turn, 0.92))
}
export default {
  id: 'moneta', kind: 'grand', name: 'Temple of Juno Moneta', sub: 'On the Arx, the Capitol’s northern top, dedicated in 344 BC',
  notes: [
    { kind: 'known', text: 'Lucius Furius Camillus vowed this temple in the middle of a battle. A year later it stood on the Arx, says Livy, where the house of Marcus Manlius had been.' },
    { kind: 'likely', text: 'Livy puts Rome’s mint here: he speaks of “the temple and mint of Juno Moneta”. Exactly where it stood isn’t known. From her name come “mint” and “money”.' },
    { kind: 'known', text: 'Soon after the dedication, Livy says, stones rained from the sky and day turned to night. The senate named a dictator just to arrange the prayers.' },
    { kind: 'known', text: 'Anvil, tongs and hammer come from a silver coin of 46 BC, with Moneta’s head on its other side. The thing above the anvil is a die, or the smith god Vulcan’s cap.' },
    { kind: 'likely', text: 'Juno’s geese are said to have saved the Capitol from the Gauls about 390 BC. This temple is some fifty years younger than that story.' },
    { kind: 'guessed', text: 'Nobody knows for sure where the temple stood, or what it looked like. We built an old Italian temple: low, wide, with deep eaves and painted clay.' },
    { kind: 'guessed', text: 'The Ionic columns follow a marble relief from Ostia. It shows geese before a temple with two columns in front, perhaps this one. Our four are a guess.' },
    { kind: 'guessed', text: 'The geese on the roof, the tools in the gable, the words and the colours. The open workshop too: nothing certain of the mint’s first home has been found.' },
  ],
  pieces: {
    temple: { w: 15, d: 19, h: 15, versions: ['near', 'mid', 'far'], cell: 0.26, draw: temple },
    yard: { versions: ['near', 'mid', 'far'], cell: 0.2, reach: 6, draw: yard },
  },
}
