// The Forum of Augustus with the temple of Mars Ultor, about AD 50. Outside: `temple`, `court` (porticoes, square, roofs), `cliff` (the fire wall and what leans on it) and the three
// shared walls. Seen from within: `halls` (rear walls, half-round courts, passages), `colossus`, `cella`. All measures come from D in gallery/plan/augustus.js.
import { gable, brazier, garland, lionHead } from '../kit/kit.js'
import { C, P, dim, mix, slope, walls as houseWalls, faces, washing, awning } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import { D, BIG, SMALL, colZ, plinths, templeCols, walls } from '../gallery/plan/augustus.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, asin, hypot, atan2, max, min, round } = Math
const { STONE: S, range, faceTo, arcIn, arcOut, under, on, pane, skin, lamp, bar, column, orderOf } = K
const F = D.floor, TOP = F + D.order, BEAM = TOP + D.beam, ATTIC = BEAM + D.attic, POD = D.pod, HIGH = POD + D.height, SIDES = [1, -1]
const ORDER = { ...orderOf(D.order, 0.33), slim: true }, TILE = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c], WHITE = [S.luna, dim(S.luna, 0.93), S.ivory, dim(S.ivory, 0.94)]
const mirror = (b, s, fn) => b.at(0, 0, 0, fn, 0, [s, 1, 1]) // both sides are drawn as the south-east one (+x); s = -1 turns it into its mirror image
const near = (b) => b.level === 2

// ------------------------------------------------------------------------------------------------------------ the temple
function temple(b) {
  const L = b.level, X = 3.5 * D.gap + 0.56, z0 = D.row + 0.56, zb = -35.5, x = D.side, st = D.stair, wall = 35.7 // the great wall slants across the back corners
  // podium: white marble between a foot and a cap; cheek walls run out beside the steps
  for (const s of SIDES) mirror(b, s, () => {
    const len = wall + D.cheek, m = faceTo(x, (D.cheek - wall) / 2, pi / 2)
    K.veneer(b, m, -len / 2, len / 2, [[0, 0.32, S.ivory, 0.1], [0.32, POD - 0.3, S.luna], [POD - 0.3, POD, S.ivory, 0.12]], { du: 2.2 })
    const f = faceTo((st + x) / 2, D.cheek, 0), w = (x - st) / 2
    K.veneer(b, f, -w, w + 0.1, [[0, 0.32, S.ivory, 0.1], [0.32, POD - 0.3, S.luna], [POD - 0.3, POD, S.ivory, 0.12]], { du: 2 })
    pane(b, faceTo(st, (D.front + D.cheek) / 2, -pi / 2), -(D.cheek - D.front) / 2, (D.cheek - D.front) / 2, 0, POD, 0, S.ivory)
    K.slab(b, st, x + 0.12, D.front, D.cheek + 0.12, POD, S.ivory)
    if (!L) return
    // the fountain at the end of each cheek wall
    const [fx, fz] = D.fountain
    b.box(fx, 0, fz, 1.96, 0.62, 1.86, S.ivory, 'flr'); b.box(fx, 0.62, fz, 2.08, 0.12, 1.98, S.luna, 'fblrd')
    K.slab(b, fx - 1.04, fx + 1.04, fz - 0.99, fz + 0.99, 0.74, S.luna); K.slab(b, fx - 0.78, fx + 0.78, fz - 0.8, fz + 0.72, 0.75, 0x4fa3ad)
    if (near(b)) { b.at(fx, 1.5, D.cheek + 0.02, () => lionHead(b, 0.3, S.gilt)); b.limb([fx, 1.4, D.cheek + 0.3], [fx, 0.76, D.cheek + 0.75], 0.04, 0.07, 0xbfe3e6, 5); b.at(fx, POD, D.cheek - 0.95, () => { b.box(0, 0, 0, 1.3, 0.3, 1.3, S.luna, 'fblrt'); b.at(0, 0.3, 0, () => brazier(b, 0.95)) }) }
  })
  // seventeen steps, the altar set in them
  const rise = POD / D.steps, A = D.altar
  if (L) for (let i = 1; i < D.steps + 1; i++) {
    const y = POD - rise * i, z = D.front + D.run * (i - 1), cutA = z + D.run > A.z0 && z < A.z1, spans = cutA ? [[-st, -A.half], [A.half, st]] : [[-st, st]]
    for (const [p, q] of spans) { const n = near(b) ? round((q - p) / 3.2) : 1; for (let k = 0; k < n; k++) { const a = p + ((q - p) * k) / n, c = a + (q - p) / n, col = b.jit(S.luna, 0.03); b.quad([a, y, z], [c, y, z], [c, y + rise, z], [a, y + rise, z], dim(S.ivory, 0.82)); if (i <= D.steps - 1) b.quad([a, y, z + D.run], [c, y, z + D.run], [c, y, z], [a, y, z], col) } }
  } else b.quad([-st, 0, D.front + 5.2], [st, 0, D.front + 5.2], [st, POD, D.front], [-st, POD, D.front], dim(S.ivory, 0.86))
  const az = (A.z0 + A.z1) / 2, ad = A.z1 - A.z0
  b.box(0, 0, az, 2 * A.half, A.h - 0.3, ad, S.ivory); b.box(0, A.h - 0.3, az, 2 * A.half + 0.3, 0.3, ad + 0.3, S.luna, 'fblrtd')
  if (near(b)) {
    b.box(0, 0, az + 0.06, 2 * A.half + 0.24, 0.3, ad + 0.24, S.luna, 'flrt')
    for (const u of [-2, 0, 2]) b.at(u, A.h - 0.62, A.z1, () => garland(b, 1.8, 0.5, 0.13, [0x7f8c3a, C.wine, 0x6f8a3c, C.gold], 7))
    for (const u of [-3, -1, 1, 3]) b.box(u * 0.96, 0.3, A.z1, 0.2, A.h - 0.65, 0.12, S.luna, 'flr')
    b.at(0, A.h, az, () => { b.box(0, 0, 0, 1.5, 0.26, 1.1, S.travertine); for (const [u, r] of [[-0.35, 0.2], [0.05, -0.3], [0.4, 0.5]]) b.at(u, 0.26, 0, () => b.box(0, 0, 0, 0.16, 0.15, 0.95, C.wood), r); b.lit(1.6, () => { for (const [u, h] of [[-0.2, 0.7], [0.15, 1.0], [0.4, 0.55]]) b.at(u, 0.36, 0, () => b.lathe([[0.12, 0], [0.18, h * 0.3], [0, h]], 5, [C.ember, C.flame])) }) })
  }
  // porch and side walks
  if (near(b)) { K.paving(b, { x0: -x, x1: x, z0: D.cellaFront, z1: D.front, y: POD, nx: 14, nz: 6, joint: 0, color: (i, j) => ((i + j) % 2 ? K.marbled(b, 'pavonazzetto', 0.35) : b.jit(S.luna, 0.03)) }); for (const s of SIDES) K.paving(b, { x0: s > 0 ? D.cella : -x, x1: s > 0 ? x : -D.cella, z0: -wall, z1: D.cellaFront, y: POD, nx: 2, nz: 8, joint: 0, color: () => b.jit(S.luna, 0.04) }) }
  else K.slab(b, -x, x, -wall, D.front, POD, S.ivory)
  // columns
  for (const [cx, cz, front] of templeCols) if (L || abs(cx) > 3 * D.gap || front) b.at(cx, POD, cz, () => column(b, { ...orderOf(D.height, D.thick / 2), slim: !front, acanthus: S.luna }))
  for (const s of SIDES) b.at(s * 3.5 * D.gap, POD, -34.9, () => K.pilaster(b, { w: 1.1, h: D.height, out: 0.7 }), 0)
  // beam, carried round the front corners
  const [prof, cols] = K.beamProfile(b, HIGH, D.beams, { out: 0.27 })
  b.frame(prof, -X, X, zb, z0, cols, L ? 3 : 99, 'flr')
  for (const [m, l] of [[faceTo(0, z0), X], [faceTo(X, (zb + z0) / 2, pi / 2), (z0 - zb) / 2], [faceTo(-X, (zb + z0) / 2, -pi / 2), (z0 - zb) / 2]]) K.teeth(b, m, -l, l, HIGH, D.beams, { teeth: 1.0, out: 0.27 })
  const inner = X - 1.12, zi = z0 - 1.12
  if (L) {
    pane(b, faceTo(0, zi, pi), -inner, inner, HIGH, HIGH + 0.5, 0, S.ivory); for (const s of SIDES) mirror(b, s, () => { pane(b, faceTo(inner, (zb + zi) / 2, -pi / 2), -(zi - zb) / 2, (zi - zb) / 2, HIGH, HIGH + 0.5, 0, S.ivory); pane(b, under((inner + X) / 2, HIGH, (zb + z0) / 2), -0.56, 0.56, -(z0 - zb) / 2, (z0 - zb) / 2, 0, S.shade); b.box(2.5 * D.gap, HIGH, (zi + D.cellaFront) / 2, 0.95, 0.5, zi - D.cellaFront, S.ivory, 'lrd') })
    pane(b, under(0, HIGH, z0 - 0.56), -inner, inner, -0.56, 0.56, 0, S.shade)
    // rosettes in the ceiling between columns and wall
    const y = HIGH + 0.5
    K.coffers(b, under(0, y, 0), -2.5 * D.gap + 0.47, 2.5 * D.gap - 0.47, D.cellaFront, zi, { nu: 8, nv: 4, deep: 0.34, rim: 0.24, back: dim(S.ivory, 0.8) })
    for (const s of SIDES) K.coffers(b, under(0, y, 0), s > 0 ? 2.5 * D.gap + 0.47 : -inner, s > 0 ? inner : -2.5 * D.gap - 0.47, zb + 1, zi, { nu: 1, nv: 10, deep: 0.34, rim: 0.22, back: dim(S.ivory, 0.8) })
  }
  // the room's walls from outside, and its doors standing open
  const c = D.cella, y2 = HIGH + 0.6, h = D.door
  for (const s of SIDES) mirror(b, s, () => { const e = s > 0 ? 38.2 : 41, m = faceTo(c, (D.cellaFront - e) / 2, pi / 2), l = (e + D.cellaFront) / 2; K.veneer(b, m, -l, l, [[POD, POD + 0.9, S.ivory, 0.08]]); K.ashlar(b, m, -l, l, POD + 0.9, y2, S.luna, { course: 1.05, block: 2.6, vary: 0.035 }); b.at(c - 0.5, POD, D.cellaFront, () => K.pilaster(b, { w: 1.05, h: D.height, out: 0.16 })) })
  const f = faceTo(0, D.cellaFront)
  if (L) skin(b, f, -c, c, POD, y2, S.luna, { holes: [[-h, h, POD, POD + D.doorHigh]], du: 2, dv: 1.8, vary: 0.035 }); else { pane(b, f, -c, c, POD, y2, 0, S.luna); pane(b, f, -h, h, POD, POD + D.doorHigh, 0.05, 0x4a2c20) }
  if (L) { K.doorway(b, (u, v, k) => f(u, v + POD, k), h, D.doorHigh, D.cellaFront - D.cellaDoor, { faces: 'f', t: 0.55, lintel: 0.9, sill: S.africano }); if (near(b)) for (const s of SIDES) b.at(s * (h - 0.05), POD, D.cellaDoor - 0.02, () => leaf(b, h - 0.12), pi / 2) }
  // gable and white marble tiles
  const y = HIGH + D.beams, sl = 0.27, rake = [[0.24, y - 0.5, 0.6], [0.4, y - 0.46, 0.85], [0.4, y - 0.26, 0.6], [0.82, y - 0.26, 0.8], [0.82, y - 0.03], [0.94, y + 0.1], [0.94, y + 0.2], [0.7, y + 0.22]]
  if (near(b)) gable(b, { X, Z0: zb, Z1: z0, slope: sl, rake, colors: [S.ivory, S.ivory, S.shade, S.luna, S.luna, S.gilt, S.luna], ledge: y, field: 0x3f7480, fieldOut: 0.02, fieldTop: y - 0.5, eave: { y: y - 0.06, inset: 0.9 }, roofY: y + 0.12, cols: 11, rows: 3, back: 3, ridge: 0, shades: WHITE, dentil: { out: 0.4, y: y - 0.46, pitch: 0.7, size: 0.26, h: 0.2, color: S.ivory }, steps: 5, cover: 0.34 })
  else {
    const o = 0.9, yr = (q) => y + 0.18 + sl * (X + o - q), zf = z0 + o
    b.tri([-X - 0.3, y, z0 + 0.1], [X + 0.3, y, z0 + 0.1], [0, yr(0) - 0.45, z0 + 0.1], 0x5a8a94)
    for (const s of SIDES) mirror(b, s, () => { const n = L ? 7 : 2; for (let i = 0; i < n; i++) { const p = zf + ((zb - zf) * i) / n, q = zf + ((zb - zf) * (i + 1)) / n; b.quad([X + o, yr(X + o), p], [X + o, yr(X + o), q], [0, yr(0), q], [0, yr(0), p], WHITE[i % 2]) } b.quad([0, yr(0) - 0.5, zf], [X + o, yr(X + o) - 0.42, zf], [X + o, yr(X + o), zf], [0, yr(0), zf], S.luna); b.both(() => b.quad([0, yr(0) - 0.5, zf], [X + o, yr(X + o) - 0.42, zf], [X + o, yr(X + o) - 0.42, z0 + 0.1], [0, yr(0) - 0.5, z0 + 0.1], S.shade)) })
  }
  if (near(b)) for (let i = 0; i < 4; i++) { const zf = z0 + 0.9, l = (zf + 42) / 4; b.at(0, y + 0.15 + sl * (X + 0.9), -42 + i * l, () => b.both(() => b.lathe([[0.24, 0], [0.24, l]], 4, b.jit(S.ivory, 0.04), pi / 2, (3 * pi) / 2)), 0, 1, pi / 2) }
  // the side walks end in a wall, and the platform is closed behind
  for (const s of SIDES) { const u = (s * (D.cella + 0.1 + x)) / 2, w = (x - D.cella + 0.1) / 2, m = faceTo(u, -35.55); K.veneer(b, m, -w, w, [[POD, POD + 0.9, S.ivory, 0.08], [POD + 0.9, y - 1, S.luna]], { du: 5 }); pane(b, faceTo(u, -35.66, pi), -w, w, POD, y - 1, 0, S.ivory) }
  pane(b, faceTo(0, -wall, pi), -x, x, 0, POD, 0, S.ivory)
  { // behind, the roof runs on to the wall, cut to its line
    const yr = (q) => y + 0.12 + sl * (X + 0.94 - abs(q)), P0 = (q, z) => [q, yr(q), z], e = X + 0.9
    b.quad(P0(e, zb - 0.85), P0(3.2, -42), P0(0, -42), P0(0, zb - 0.85), WHITE[1]); b.quad(P0(0, -42), P0(-10.4, -42), P0(-10.4, -36.6), P0(-e, zb - 0.85), WHITE[1]); b.tri(P0(-e, zb - 0.85), P0(0, zb - 0.85), P0(0, -42), WHITE[1])
  }
  if (L) { pediment(b, y, z0 + 0.42); const top = y + sl * (X + 0.94) + 0.2; b.at(0, top, z0 + 0.5, () => victory(b), 0, 1.9); for (const s of SIDES) b.at(s * (X + 0.45), y + 0.32, z0 + 0.5, () => victory(b), s * 0.2, 1.6) }
  for (const s of SIDES) { lamp(b, s * D.fountain[0], POD + 2.0, D.cheek - 0.95, 7, 1.2); lamp(b, s * 4.4, POD + 3.3, D.cellaFront + 0.9, 5.5, 0.9); if (near(b)) b.at(s * 4.4, POD, D.cellaFront + 0.9, () => K.lampStand(b, 2.9)) }
  lamp(b, 0, A.h + 1.1, az, 4, 0.8)
}
// A bronze door leaf reaching along +x from its hinge, both faces hung with captured arms (Ovid saw them there).
function leaf(b, w) {
  const h = D.doorHigh - 0.08
  b.box(w / 2, 0.03, 0, w, h, 0.16, S.bronze, 'fblrt')
  for (const f of [1, -1]) for (const [i, [v0, v1]] of [[0.35, 2.55], [2.85, 5.05], [5.35, 7.35]].entries()) {
    b.box(w / 2, v0, f * 0.1, w - 0.4, v1 - v0, 0.05, dim(S.bronze, 0.7), f > 0 ? 'flrtd' : 'blrtd')
    b.at(w / 2, (v0 + v1) / 2, f * 0.13, () => { if (i !== 1) for (const e of [-1, 1]) b.at(0, 0, 0, () => b.box(0, -0.95, 0.03, 0.08, 1.9, 0.05, S.gilt, 'flr'), 0, 1, 0, e * 0.7); b.at(0, 0, 0.02, () => b.lathe([[i === 1 ? 0.85 : 0.62, 0], [0.45, 0.13], [0, 0.2]], 8, [S.gilt, C.wine]), 0, i === 1 ? [0.75, 1.0, 1] : 1, pi / 2) }, f > 0 ? 0 : pi)
  }
}
function victory(b) { // 1 tall, gilded, a wreath held out
  K.figure(b, 'lady', { stone: S.gilt, robe: S.gilt, cloak: dim(S.gilt, 0.85), metal: S.gilt, fine: 0 })
  for (const s of [-1, 1]) b.both(() => { b.quad([s * 0.05, 0.66, -0.08], [s * 0.2, 0.42, -0.16], [s * 0.4, 0.86, -0.2], [s * 0.1, 0.84, -0.08], dim(S.gilt, 0.9)); b.tri([s * 0.1, 0.84, -0.08], [s * 0.4, 0.86, -0.2], [s * 0.34, 1.12, -0.2], S.gilt) })
}
// Mars in the middle; to his right Venus with Eros, Romulus seated, the Palatine lying down; to his left Fortune, Roma seated, the Tiber.
function pediment(b, y, z) {
  if (!b.level) return
  const w = { stone: S.luna, robe: S.luna, cloak: S.ivory, metal: S.gilt, fine: 0 }, up = (x, h, what, turn = 0) => b.at(x, y + 0.02, z, () => K.figure(b, what, w), turn, h)
  up(0, 2.2, 'general'); up(-1.5, 1.85, 'lady', 0.2); up(1.5, 1.85, 'lady', -0.2)
  b.at(1.95, y, z + 0.1, () => b.limb([0, 0.7, 0], [0.15, 1.5, 0], 0.05, 0.14, S.gilt, 5)) // Fortune's horn of plenty
  b.at(-2.25, y, z + 0.1, () => K.figure(b, 'hero', w), 0.3, 0.95) // Eros
  for (const s of [-1, 1]) {
    b.at(s * 3.35, y, z, () => { b.box(0, 0, -0.15, 0.6, 0.55, 0.6, S.ivory, 'flrt'); b.limb([0, 0.55, 0], [s * -0.1, 0.55, 0.32], 0.15, 0.12, S.luna, 5); b.limb([s * -0.1, 0.55, 0.32], [s * -0.1, 0.02, 0.34], 0.11, 0.08, S.luna, 5); b.limb([0, 0.5, -0.1], [0, 1.08, -0.05], 0.2, 0.2, S.luna, 6); b.blob(0, 1.28, -0.02, 0.13, 0.16, 0.14, S.luna, 6); if (s > 0) b.at(0, 1.36, -0.02, () => b.lathe([[0.16, 0], [0, 0.2]], 6, S.gilt)); b.limb([s * 0.3, 0, 0.2], [s * 0.3, 1.35, 0.2], 0.03, 0.03, S.gilt, 4) })
    b.at(s * 6.1, y, z, () => { b.limb([s * -1.2, 0.18, 0], [0, 0.26, 0], 0.13, 0.22, S.luna, 6); b.limb([0, 0.24, 0], [s * 0.72 * -0.2, 0.75, 0], 0.2, 0.19, S.luna, 6); b.blob(s * -0.16, 0.94, 0, 0.13, 0.15, 0.13, S.luna, 6); b.limb([0, 0.62, 0.1], [s * 0.6, 0.14, 0.14], 0.07, 0.06, S.luna, 4); b.box(s * 0.7, 0, 0, 0.5, 0.2, 0.4, s > 0 ? 0x5a9aa4 : 0x8a7a52, 'flrt') })
  }
}

// ------------------------------------------------------------------------------------------------------------ the square and its porticoes
// A copy of the Erechtheion's maidens: straight folds, plaits on the shoulders, a basket capital. 1 tall without the capital.
function maiden(b) {
  if (!b.level) return b.quad([-0.19, 0, 0.12], [0.19, 0, 0.12], [0.12, 1, 0.12], [-0.12, 1, 0.12], S.luna)
  const n = 8, white = S.luna, fold = dim(S.luna, 0.5), hair = dim(S.luna, 0.36), h2 = pi / 2
  for (let i = 0; i < n; i++) b.at(0, 0, 0, () => b.lathe([[0.18, 0, 0.8], [0.145, 0.5]], 1, i % 2 ? white : fold, -h2 + (pi * i) / n, -h2 + (pi * (i + 1)) / n), 0, [1, 1, 0.8])
  b.at(0, 0, 0, () => b.lathe([[0.205, 0.45, 0.62], [0.13, 0.62], [0.19, 0.735], [0.05, 0.815]], 5, white, -h2, h2), 0, [1, 1, 0.8]) // the fold over the belt, narrow waist, bust
  b.limb([0.075, 0.5, 0.08], [0.09, 0.25, 0.21], 0.06, 0.062, white, 4, false); b.limb([0.09, 0.25, 0.21], [0.095, 0.02, 0.13], 0.062, 0.04, white, 4, false) // the bent knee
  for (const s of [-1, 1]) { b.limb([s * 0.185, 0.755, 0], [s * 0.225, 0.42, 0.05], 0.045, 0.034, white, 3, false); b.both(() => b.quad([s * 0.1 - 0.025, 0.66, 0.17], [s * 0.1 + 0.025, 0.66, 0.17], [s * 0.065 + 0.025, 0.87, 0.045], [s * 0.065 - 0.025, 0.87, 0.045], hair)) } // plaits over the shoulders
  b.lathe([[0.04, 0.8, 0.7], [0.036, 0.88]], 4, white, -h2, h2)
  b.at(0, 0.92, 0.03, () => { b.lathe([[0, -0.075], [0.058, -0.025], [0.058, 0.035], [0.03, 0.08]], 4, white, -1.25, 1.25); b.lathe([[0.075, -0.07], [0.088, 0.015], [0.05, 0.085]], 3, hair, 0.85, 2.6); b.lathe([[0.075, -0.07], [0.088, 0.015], [0.05, 0.085]], 3, hair, -2.6, -0.85); b.box(0, 0.035, 0.05, 0.1, 0.035, 0.025, hair, 'f') })
}
// A round shield with a god's head: Ammon with ram's horns, or a bearded one with a neck ring. Radius 1, looking +z.
function shield(b, ammon) {
  if (!b.level) { b.quad([-0.8, -0.8, 0.05], [0.8, -0.8, 0.05], [0.8, 0.8, 0.05], [-0.8, 0.8, 0.05], 0x7f9a98); return }
  const n = 8
  b.at(0, 0, 0, () => b.lathe(b.level === 2 ? [[1, 0], [0.92, 0.17], [0.72, 0.06], [0, 0.1]] : [[1, 0], [0.7, 0.14], [0, 0.12]], n, b.level === 2 ? [S.luna, S.gilt, 0x35707a] : [S.luna, 0x35707a]), 0, 1, pi / 2)
  if (!b.level) return
  const hair = dim(S.luna, 0.72)
  b.at(0, 0.1, 0.12, () => b.lathe([[0, -0.36], [0.25, -0.16], [0.28, 0.14], [0, 0.36]], 5, S.luna, 0, tau, 0.63))
  if (b.level < 2) return
  b.both(() => { b.quad([-0.27, 0.0, 0.3], [0, -0.05, 0.42], [0, -0.55, 0.3], [-0.2, -0.36, 0.2], hair); b.quad([0, -0.05, 0.42], [0.27, 0.0, 0.3], [0.2, -0.36, 0.2], [0, -0.55, 0.3], hair); b.quad([-0.3, 0.2, 0.26], [0.3, 0.2, 0.26], [0.22, 0.5, 0.2], [-0.22, 0.5, 0.2], hair) }) // beard and curls
  if (ammon) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const p = (k) => { const a = 0.6 + k * 2.1, r = 0.22 - k * 0.02; return [s * (0.36 + cos(a) * r), 0.12 + sin(a) * r, 0.24 + k * 0.03] }; b.limb(p(i), p(i + 1), 0.1 - i * 0.02, 0.08 - i * 0.02, S.gilt, 3, false) }
  else b.at(0, -0.4, 0.1, () => b.lathe([[0.32, 0], [0.34, 0.1]], 6, S.gilt, -1.5, 1.5))
}
const clear = { from: 10.9, to: 13.2 } // the open upper row between the africano columns
const PED = [BIG.z - 13.9, BIG.z + 13.9]
function portico(b, s) { // one side, drawn for +x
  const L = b.level, z0 = D.headR - (s < 0 ? 0 : 0.2), z1 = D.end, len = z1 - z0, mid = (z0 + z1) / 2, x = D.col
  // three steps and the strip the columns stand on
  for (let i = 0; i < D.up; i++) { const X = D.edge - i * D.tread, y = F - D.step * (i + 1), n = near(b) ? 8 : 1; for (let k = 0; k < n; k++) { const a = z0 + (len * k) / n, c = a + len / n, col = b.jit(S.luna, L ? 0.03 : 0); b.quad([X, y, a], [X, y, c], [X, y + D.step, c], [X, y + D.step, a], dim(S.ivory, 0.8)); if (i < D.up - 1) b.quad([X - D.tread, y, c], [X, y, c], [X, y, a], [X - D.tread, y, a], col) } }
  K.slab(b, D.edge, D.col + 0.6, z0, z1, F, S.luna)
  for (const z of range(D.bays).map(colZ)) b.at(x, F, z, () => column(b, { ...ORDER, shaft: S.giallo, slim: true }))
  { // a small gable over the bay that leads to the side door
    const m = faceTo(x - 0.35, D.pass.z, -pi / 2), w = D.bay * 1.12
    b.tri(m(-w, ATTIC + 0.02, 0), m(w, ATTIC + 0.02, 0), m(0, ATTIC + 1.5, 0), S.porphyry); for (const e of [-1, 1]) bar(b, m, e * (w + 0.2), ATTIC + 0.12, 0, ATTIC + 1.72, 0.32, 0.5, S.gilt); b.tri(m(w, ATTIC, -0.3), m(-w, ATTIC, -0.3), m(0, ATTIC + 1.6, -0.3), S.ivory)
    if (near(b)) on(b, m, 0, ATTIC + 0.62, 0.05, () => eagle(b), 0, 0.5)
  }
  // beam: rich outside, plain towards the walk
  const out = faceTo(x - 0.3, mid, -pi / 2), back = faceTo(x + 0.3, mid, pi / 2), l = len / 2
  K.beam(b, out, -l, l, TOP, D.beam, { teeth: 1.0, step: 2 * D.bay, frieze: S.shade, plain: !near(b) })
  if (L) { pane(b, under(x, TOP, mid), -0.3, 0.3, -l, l, 0, S.shade); pane(b, back, -l, l, TOP, BEAM, 0, S.ivory) }
  // the attic: maidens over the columns, shields between
  const w = faceTo(x - 0.12, mid, -pi / 2), at = (z) => z - mid, base = BEAM + 0.42, girl = 2.2, cap = base + girl + 0.22
  K.veneer(b, w, -l, l, [[BEAM, base, S.ivory, 0.16], [base, cap, dim(S.ivory, 0.66)]], { du: D.bay })
  K.run(b, w, -l, l, L ? [[0.02, cap, 0.7], [0.1, cap + 0.12], [0.1, cap + 0.36], [0.3, cap + 0.44, 0.75], [0.34, cap + 0.6], [0.02, ATTIC]] : [[0.02, cap, 0.7], [0.32, cap + 0.5], [0.02, ATTIC]], [S.luna, S.luna, S.ivory, S.luna, S.ivory], { step: L ? 2 * D.bay : 99 })
  if (near(b)) for (const y of [-1.2, 1.06]) pane(b, w, -l, l, (base + cap) / 2 + 0.02 + y, (base + cap) / 2 + 0.16 + y, 0.04, S.gilt)
  range(D.bays).forEach((i) => {
    const u = at(colZ(i))
    on(b, w, u, base, 0.24, () => { b.at(0, 0, 0, () => maiden(b), 0, girl); if (L) { b.box(0, girl, 0, 0.56, 0.09, 0.44, S.ivory, 'flr'); b.box(0, girl + 0.09, 0, 0.7, 0.14, 0.56, S.luna, 'flrd') } })
    if (L) on(b, w, u, BEAM, 0, () => { b.box(0, 0, 0.27, 0.86, 0.42, 0.54, S.luna, 'flr'); b.box(0, cap - BEAM, 0.26, 0.82, 0.36, 0.52, S.luna, 'f'); b.box(0, cap - BEAM + 0.36, 0.3, 1.0, 0.24, 0.72, S.ivory, 'flrd') })
    if (i === D.bays - 1) return
    const v = (base + cap) / 2 + 0.02, r = 0.76, c = u + D.bay / 2
    on(b, w, c, v, 0.02, () => shield(b, (i + (s < 0)) % 3 !== 2), 0)
  })
  pane(b, faceTo(x + 0.55, mid, pi / 2), -l, l, D.lowEave - 0.3, ATTIC, 0, S.ivory); K.slab(b, x - 0.12, x + 0.55, z0, z1, ATTIC, S.luna)
  // roof of the walk, hidden from the square, draining behind the attic
  const xa = x + 0.55, xb = D.back + 0.02, ya = 9.55, yb = 10.45, tiled = (map, w, o) => K.ribRoof(b, map, w, o)
  tiled((u, t, h) => [xa + (xb - xa) * t, ya + (yb - ya) * t + h, z0 + (z1 - z0) * u], len, { pitch: 3.0, rows: 2, rib: 0.45, high: 0.2 })
  // the rear wall above it: a low stretch with a cornice, and the high front of the half-round court with its open upper row
  const W = faceTo(D.back, 0, -pi / 2), low = (a, c) => { skin(b, W, a, c, 10, D.low - 0.35, S.ivory, { du: L ? 5 : 99, dv: 9 }); K.run(b, W, a, c, L ? [[0, D.low - 0.4, 0.7], [0.1, D.low - 0.3], [0.32, D.low - 0.16, 0.8], [0.34, D.low], [-0.9, D.low + 0.02]] : [[0, D.low - 0.35], [0.32, D.low], [-0.9, D.low]], [S.ivory, S.luna, S.luna, S.shade], { step: 9 }) }
  low(PED[1], z1); low(z0, PED[0])
  const bays = range(11).map((i) => [colZ(1 + i) + 0.42, colZ(2 + i) - 0.42, clear.from, clear.to])
  if (L) skin(b, W, PED[0], PED[1], 10, D.eave - 0.5, S.ivory, { holes: bays, du: 3, dv: 9 }); else { pane(b, W, PED[0], PED[1], 10, D.eave, 0, S.ivory); pane(b, W, PED[0] + 1, PED[1] - 1, clear.from, clear.to, 0.05, 0x5b4438) }
  if (L) for (const [a, c, y0, y1] of bays) { for (const [p, q] of [[a, 1], [c, -1]]) { const k = [W(p, y0, 0), W(p, y0, -0.9), W(p, y1, -0.9), W(p, y1, 0)]; b.quad(...(q > 0 ? k : k.reverse()), S.ivory, 0.95, 0.8, 0.8, 0.95) } b.quad(W(a, y0, 0), W(c, y0, 0), W(c, y0, -0.9), W(a, y0, -0.9), S.luna); b.quad(W(a, y1, -0.9), W(c, y1, -0.9), W(c, y1, 0), W(a, y1, 0), dim(S.ivory, 0.7)); if (near(b)) for (const t of [0.33, 0.67]) pane(b, W, a + (c - a) * t - 0.04, a + (c - a) * t + 0.04, y0, y1, -0.3, S.bronze) }
  if (near(b)) for (let i = 1; i <= 12; i++) on(b, W, colZ(i), 10.55, 0, () => K.pilaster(b, { w: 0.56, h: D.eave - 0.5 - 10.55, out: 0.1, shaft: S.africano, flutes: 2 }))
  K.run(b, W, PED[0], PED[1], L ? [[0, D.eave - 0.55, 0.7], [0.12, D.eave - 0.4], [0.4, D.eave - 0.24, 0.75], [0.44, D.eave - 0.04], [0, D.eave]] : [[0, D.eave - 0.5], [0.4, D.eave - 0.1], [0, D.eave]], [S.ivory, S.luna, S.luna, S.ivory], { step: 7, ends: 'lr' })
  // the round court from outside
  const R = BIG.r + 0.55, top = D.ridge, half = PED[1] - BIG.z
  b.tri(W(PED[0], D.eave, 0.02), W(PED[1], D.eave, 0.02), W(BIG.z, top, 0.02), S.ivory)
  for (const e of [-1, 1]) bar(b, W, BIG.z + e * (half + 0.35), D.eave + 0.1, BIG.z, top + 0.12, 0.42, 0.42, S.luna, -0.1)
  if (near(b)) on(b, W, BIG.z, D.eave + 0.95, 0.03, () => { b.at(0, 0, 0, () => b.lathe([[0.85, 0], [0.8, 0.12], [0.6, 0.05], [0, 0.05]], 14, [S.luna, S.luna, C.wine]), 0, 1, pi / 2); b.at(0, -0.5, 0.05, () => b.box(0, 0, 0, 0.1, 1.0, 0.06, S.gilt, 'flrt')); b.at(0, 0.2, 0.05, () => b.box(0, 0, 0, 0.7, 0.1, 0.06, S.gilt, 'flrtd')) })
  const a1 = asin(min(1, 13.55 / R)), arc = arcOut(BIG.x, BIG.z, R, pi / 2), U = a1 * R, n = [6, 14, 26][L]
  skin(b, arc, -U, U, D.lowEave - 0.4, D.eave - 0.45, mix(S.ivory, S.travertine, 0.35), { du: (2 * U) / n, dv: [9, 9, 1.9][L], vary: L ? 0.05 : 0 })
  K.run(b, arc, -U, U, L ? [[0, D.eave - 0.5, 0.7], [0.2, D.eave - 0.34], [0.5, D.eave - 0.2, 0.75], [0.52, D.eave]] : [[0, D.eave - 0.5], [0.5, D.eave]], [S.ivory, S.luna, S.luna], { step: (2 * U) / n })
  if (near(b)) for (let i = 0; i < 13; i++) { const u = -U + ((i + 0.5) * 2 * U) / 13; on(b, arc, u, D.lowEave, 0, () => K.pilaster(b, { w: 0.5, h: D.eave - 0.5 - D.lowEave, out: 0.12, flutes: 0, shaft: S.luna })) }
  const apex = [D.back + 0.6, top + 0.02, BIG.z], fan = (t, k, h) => { const a = -a1 * 1.03 + 2.06 * a1 * t, q = R + 0.62, p = [BIG.x + q * cos(a), D.eave + 0.02, BIG.z + q * sin(a)], j = min(k, 0.97); return [p[0] + (apex[0] - p[0]) * j, p[1] + (apex[1] - p[1]) * j + h * (1 - 0.7 * k), p[2] + (apex[2] - p[2]) * j] }
  K.ribRoof(b, (t, k, h) => fan(1 - t, k, h), 2 * U, { rows: 3, pitch: 1.7 })
  if (near(b)) b.at(apex[0], apex[1] - 0.2, apex[2], () => b.lathe([[0.75, 0], [0.5, 0.4], [0, 0.6]], 8, 0xf08a52))
  // low roofs over the rooms behind, falling to the shared wall
  const x0 = D.back + 0.9, x2 = 40.12, y1 = D.low - 0.1, y2 = D.lowEave
  tiled((u, t, h) => [x2 + (x0 - x2) * t, y2 + (y1 - y2) * t + h, D.end + (PED[1] - 0.3 - D.end) * u], D.end - PED[1], { pitch: 3.0, rows: 2, rib: 0.45, high: 0.2 })
  { const p = PED[1] - 0.3; b.both(() => b.tri([x0, y2, p], [x2, y2, p], [x0, y1, p], S.ivory)) }
  const m = near(b) ? 14 : 5
  for (let i = 0; i < m; i++) { const f = (k) => { const a = -a1 + (2 * a1 * k) / m; return [min(x2, BIG.x + (R - 0.05) * cos(a)), y2 - 0.1, BIG.z + (R - 0.05) * sin(a)] }, p = f(i), q = f(i + 1); b.quad([p[0], p[1], p[2]], [q[0], q[1], q[2]], [x2, q[1], q[2]], [x2, p[1], p[2]], b.jit(TILE[i % 4], L ? 0.08 : 0)) }
}
function horse(b, step) { // 1 at the shoulder, looking +z, gilded
  const g = S.gilt, d = dim(g, 0.82), n = near(b) ? 7 : 5
  b.at(0, 0.78, 0, () => b.lathe([[0, -0.62], [0.2, -0.54], [0.235, -0.2], [0.21, 0.15], [0.22, 0.45], [0, 0.6]], n, g), 0, 1, pi / 2)
  b.limb([0, 0.86, 0.42], [0, 1.32, 0.68], 0.17, 0.09, g, 6, false); b.limb([0, 1.34, 0.62], [0, 1.16, 0.95], 0.1, 0.055, g, 5); b.both(() => b.quad([0, 0.98, 0.3], [0, 1.02, 0.44], [0, 1.44, 0.66], [0, 1.46, 0.54], d))
  for (const s of [-1, 1]) { b.limb([s * 0.04, 1.4, 0.62], [s * 0.05, 1.5, 0.62], 0.03, 0.005, g, 3); const up = s === step ? 0.42 : 0; b.limb([s * 0.12, 0.74, 0.42], [s * 0.12, 0.38 + up * 0.5, 0.5 + up * 0.5], 0.075, 0.045, g, 5, false); b.limb([s * 0.12, 0.38 + up * 0.5, 0.5 + up * 0.5], [s * 0.12, up * 0.6, 0.44 + up * 0.5], 0.042, 0.05, d, 4); b.limb([s * 0.12, 0.76, -0.44], [s * 0.12, 0.38, -0.56], 0.1, 0.05, g, 5, false); b.limb([s * 0.12, 0.38, -0.56], [s * 0.12, 0, -0.5], 0.045, 0.055, d, 4) }
  b.limb([0, 0.86, -0.58], [0, 0.3, -0.76], 0.06, 0.03, d, 4)
}
function chariot(b) {
  const q = D.chariot, L = b.level
  b.at(0, 0, q.z, () => {
    b.box(0, 0, 0, q.w, 0.26, q.d, S.ivory); b.box(0, 0.26, 0, q.w - 0.6, 0.26, q.d - 0.6, S.luna); b.box(0, 0.52, 0, q.w - 1.2, q.h - 0.8, q.d - 0.9, S.luna); b.box(0, q.h - 0.28, 0, q.w - 0.7, 0.28, q.d - 0.4, S.ivory, 'fblrtd')
    if (near(b)) for (const y of [0.52, q.h - 0.42]) b.frame([[0, y], [0.09, y], [0.09, y + 0.12], [0, y + 0.14]], -q.w / 2 + 0.6, q.w / 2 - 0.6, -q.d / 2 + 0.45, q.d / 2 - 0.45, S.giallo, 9)
    if (near(b)) for (const s of [-1, 1]) K.framed(b, faceTo(s * (q.w / 2 - 0.6), 0, (s * pi) / 2), -2, 2, 0.95, 1.85, S.giallo, S.porphyry)
    const y = q.h, k = 1.75
    if (!L) { b.box(0, y, 0.9, 4.4, 1.9, 2, S.gilt); b.box(0, y, -1.4, 1.6, 3.6, 1.2, S.gilt); return }
    for (const [i, x] of [-1.95, -0.68, 0.68, 1.95].entries()) b.at(x, y, 1.05 + (i % 3 ? 0.12 : 0), () => horse(b, i % 2 ? 1 : -1), x * -0.03, k)
    b.at(0, y, -1.75, () => {
      const g = S.gilt, d = dim(g, 0.8)
      for (const s of [-1, 1]) { b.at(s * 0.95, 0.72, 0, () => b.lathe([[0.72, 0], [0.72, 0.1], [0.55, 0.1], [0.5, 0.05], [0.16, 0.05], [0.12, 0.2], [0, 0.2]], 12, [g, g, d, d, g, g]), 0, [s, 1, 1], 0, -pi / 2); b.at(s * 0.95, 0.72, 0, () => b.lathe([[0.72, 0], [0, 0]], 12, d), 0, 1, 0, -pi / 2) }
      b.box(0, 0.62, 0, 1.7, 0.16, 1.3, g, 'fblrtd')
      for (let i = 0; i < 8; i++) { const a = -1.9 + (3.8 * i) / 8, c = a + 3.8 / 8, h = (t) => 1.0 + 0.45 * cos(t); b.both(() => b.quad([sin(a) * 0.8, 0.75, cos(a) * 0.62], [sin(c) * 0.8, 0.75, cos(c) * 0.62], [sin(c) * 0.86, 0.75 + h(c), cos(c) * 0.68], [sin(a) * 0.86, 0.75 + h(a), cos(a) * 0.68], i % 2 ? g : d)) }
      b.box(0, 0.74, 1.4, 0.12, 0.12, 2.4, d, 'flrtd')
      b.at(-0.2, 0.78, -0.1, () => K.figure(b, 'toga', { stone: g, robe: g, cloak: dim(g, 0.88), fine: 1 }), 0, 2.9)
    })
  })
}
function princeArch(b, s) { // the arch of a prince beside the temple, AD 19
  const a = D.arch, L = b.level, w = a.half + a.pier, h = a.high - 1.9
  b.at(s * a.x, 0, a.z, () => {
    for (const [yaw] of [[0], [pi]]) {
      const m = faceTo(0, yaw ? -a.deep / 2 : a.deep / 2, yaw)
      for (const e of [-1, 1]) skin(b, m, e < 0 ? -w : a.half, e < 0 ? -a.half : w, 0, a.spring, S.luna, { du: 9, dv: L ? 1.3 : 9, vary: 0.04 })
      K.overArch(b, m, a.half, a.spring, w, h, S.luna); K.wedges(b, m, a.half, 0.36, a.spring, S.ivory, { h: 0.07, n: 9 })
      if (L) { for (const e of [-1, 1]) on(b, m, e * (a.half + a.pier / 2), 0, 0, () => K.pilaster(b, { w: 0.52, h: h, out: 0.14, shaft: S.giallo })); K.beam(b, m, -w, w, h, 0.62, { step: 9, ends: 'lr' }); pane(b, m, -w + 0.25, w - 0.25, h + 0.62, a.high - 0.2, -0.12, S.luna); K.framed(b, m, -w + 0.55, w - 0.55, h + 0.78, a.high - 0.35, S.shade, S.luna, { t: 0.1, h: -0.1 }); if (near(b)) for (let i = 0; i < 3; i++) pane(b, m, -1.6, 1.6 - i * 0.35, h + 1.0 + (2 - i) * 0.24, h + 1.1 + (2 - i) * 0.24, -0.05, 0x8a5320) }
    }
    for (const e of [-1, 1]) { b.box(e * (w - 0.05), 0, 0, 0.1, h, a.deep, S.luna, e > 0 ? 'r' : 'l') }
    K.archWay(b, faceTo(0, a.deep / 2), a.half, a.spring, a.deep, S.ivory, S.luna, 8)
    b.box(0, h + 0.6, 0, 2 * w - 0.4, a.high - h - 0.6, a.deep - 0.2, S.luna, L ? 'lrt' : 'fblrt'); b.box(0, a.high - 0.18, 0, 2 * w + 0.1, 0.24, a.deep + 0.3, S.ivory, 'fblrtd')
    b.at(0, a.high + 0.06, 0, () => { b.box(0, 0, 0, 1.2, 0.3, 1.2, S.ivory); b.at(0, 0.3, 0, () => K.figure(b, 'general', { stone: S.gilt, robe: S.gilt, cloak: dim(S.gilt, 0.8) }), 0, 2.4) })
  })
}
function endWall(b) { // the south-west side: marble within, dressed stone and one great gate towards the city
  const L = b.level, z = D.Z, g = D.gate, x0 = 6.875, x1 = 40.12, mid = (x0 + x1) / 2, high = D.shared
  const inside = faceTo(0, D.end - 0.02, pi), top = g.spring + g.half, holes = [[-g.x - g.half, -g.x + g.half, 0, top + 0.6], [-D.caesar.half, D.caesar.half, 0, D.caesar.high]]
  K.veneer(b, inside, -40, 40, [[0, 0.5, S.ivory, 0.1], [0.5, 1.7, 'pavonazzetto'], [1.7, 1.85, S.africano, 0.04], [1.85, TOP - 0.7, 'luna'], [TOP - 0.7, TOP, 'giallo']], { holes, du: 2.5 })
  K.beam(b, inside, -39.9, 39.9, TOP, D.beam, { step: 5 }); K.veneer(b, inside, -40, 40, [[BEAM, ATTIC - 0.5, dim(S.ivory, 0.95)], [ATTIC - 0.5, ATTIC, S.luna, 0.2]], { du: 5 })
  if (near(b)) for (const x of [-17.1, -13.7, -10.3, -6.8, -3.4, 3.4, 6.8, 9.6, 18]) on(b, inside, -x, 0, 0, () => K.pilaster(b, { w: 0.66, h: TOP, out: 0.16, shaft: S.giallo }))
  if (L) K.doorway(b, (u, v, h) => inside(u, v, h), D.caesar.half, D.caesar.high, 0.1, { faces: 'f' })
  // the wall itself, beyond Caesar's forum
  const out = faceTo(mid, z + 0.5), back = faceTo(mid, z - 0.5, pi), hw = (x1 - x0) / 2, gx = g.x - mid
  K.ashlar(b, out, -hw, hw, 0, high - 0.35, S.peperino, { course: 1.14, block: 3, holes: [[gx - g.half - 1.1, gx + g.half + 1.1, 0, 9.6]], bands: [5, 9.8] })
  if (L) pane(b, back, -hw, hw, ATTIC, high - 0.35, 0, S.peperino)
  b.box(mid, high - 0.35, z, 2 * hw, 0.35, 1.3, S.travertine, 'fblrtd')
  // the corner beyond Nerva's forum
  const cz = (34.375 + z + 0.5) / 2, cw = (z + 0.5 - 34.375) / 2
  K.ashlar(b, faceTo(D.X + 0.5, cz, pi / 2), -cw, cw, 0, high - 0.35, S.peperino, { course: 1.14, block: 3, bands: [5, 9.8] }); pane(b, faceTo(D.X - 0.5, cz, -pi / 2), -cw, cw, 0, high - 0.35, 0, S.peperino); b.box(D.X, high - 0.35, cz, 1.3, 0.35, 2 * cw + 0.3, S.travertine, 'fblrtd')
  // the gate: an arch between columns under a gable, an eagle over it
  const m = (u, v, h) => [g.x + u, v, z + 0.5 + h], n = (u, v, h) => inside(-g.x + u, v, h), w = g.half + 1.1
  for (const e of [-1, 1]) skin(b, m, e < 0 ? -w : g.half, e < 0 ? -g.half : w, 0, g.spring, S.luna, { du: 9, dv: 2 })
  K.overArch(b, m, g.half, g.spring, w, 8.2, S.luna, { n: 14 }); K.wedges(b, m, g.half, 0.5, g.spring, S.ivory, { n: 13, h: 0.09, other: S.giallo }); pane(b, m, -w, w, 8.2, 9.6, 0, S.luna)
  K.overArch(b, n, g.half, g.spring, g.half, top + 0.6, S.luna, { n: 14 }); K.wedges(b, n, g.half, 0.5, g.spring, S.ivory, { n: 13, h: 0.06, other: S.giallo })
  K.archWay(b, m, g.half, g.spring, 1.08, S.ivory, S.luna, 10); K.slab(b, g.x - g.half, g.x + g.half, z - 0.6, z + 0.5, 0.012, S.bardiglio)
  if (L) for (const e of [-1, 1]) { b.at(g.x + e * (w - 0.42), 0, z + 0.66, () => { b.box(0, 0, 0.0, 0.9, 1.0, 0.6, S.ivory, 'flrt'); b.at(0, 1.0, 0, () => column(b, { ...orderOf(6.5, 0.24), shaft: S.africano, slim: true })) }); K.torch(b, g.x + e * (w + 0.8), 3.0, z + 0.5, 0) }
  if (!L) for (const e of [-1, 1]) b.box(g.x + e * (w - 0.42), 0, z + 0.66, 0.5, 7.5, 0.4, S.africano, 'flr')
  K.beam(b, (u, v, h) => m(u, v, h + 0.035), -w - 0.05, w + 0.05, 7.52, 0.85, { out: 0.48, step: 9, ends: 'lr' })
  b.tri(m(-w - 0.3, 8.4, 0.3), m(w + 0.3, 8.4, 0.3), m(0, 10.1, 0.3), 0x3f7480); for (const e of [-1, 1]) { bar(b, m, e * (w + 0.55), 8.5, 0, 10.35, 0.34, 0.44, S.luna); const q = [m(e * (w + 0.6), 8.6, 0), m(e * (w + 0.6), 8.6, 0.43), m(0, 10.5, 0.43), m(0, 10.5, 0)]; b.both(() => b.quad(...(e < 0 ? q.reverse() : q), S.ivory)) }
  if (near(b)) b.at(g.x, 8.95, z + 0.82, () => eagle(b), 0, 0.72)
}
function eagle(b) { const g = S.gilt; b.relief([[0.17, -0.5], [0.24, 0.1], [0.12, 0.6], [-0.12, 0.6], [-0.24, 0.1], [-0.17, -0.5]], 0.24, g); b.blob(0.03, 0.72, 0.1, 0.13, 0.14, 0.15, g, 6); for (const s of [-1, 1]) b.relief(s > 0 ? [[1.05, 0.62], [0.5, 0.62], [0.2, 0.4], [0.18, -0.1], [0.6, 0.05]] : [[-0.6, 0.05], [-0.18, -0.1], [-0.2, 0.4], [-0.5, 0.62], [-1.05, 0.62]], 0.12, dim(g, 0.86), 0.7) }
function court(b) {
  const L = b.level, e = D.edge - 2 * D.tread
  // white marble slabs; a grey line follows every second column across
  const z0 = -31, z1 = D.end, slab = mix(dim(S.luna, 0.82), S.travertine, 0.25), ends = (y) => { for (const s of SIDES) { const at = (px) => (s < 0 ? -32.6 - ((18.6 - px) * 4.6) / 7.6 : -42.5 + ((px - 2.3) * 11.2) / 18.5) + 0.25, p = 12.05, q = 18.4, v = (px, pz) => [s * px, y, pz], k = [v(p, -31), v(q, -31), v(q, max(at(q), -33)), v(p, at(p))]; b.quad(...(s > 0 ? k : k.reverse()), slab) } } // on to the two gates
  if (near(b)) K.paving(b, { x0: -e, x1: e, z0, z1, y: 0.03, nx: 10, nz: 16, joint: 0.022, bed: 0xb09a78, keep: (x, z) => (z > D.front || abs(x) > D.side - 1) && z > -31, color: (i, j) => b.jit(i === 0 || i === 9 ? mix(S.luna, S.bardiglio, 0.55) : slab, 0.07) })
  else { const xs = [-e, -e + 3, e - 3, e], zs = [-31, -8, 5, z1 - 5, z1]; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) K.slab(b, xs[i], xs[i + 1], zs[j], zs[j + 1], 0.02, dim(slab, 1.06)) } // cut up, or the shade of the walls would lie over all of it
  ends(L ? 0.028 : 0.02)
  for (const s of SIDES) {
    mirror(b, s, () => portico(b, s)); princeArch(b, s)
    if (L) for (const [i, z] of plinths.entries()) b.at(s * 17.75, 0, z, () => { b.box(0, 0, 0, 1.16, 0.2, 1.16, S.ivory); b.box(0, 0.2, 0, 0.92, 1.1, 0.92, i % 2 ? S.luna : S.ivory); b.box(0, 1.3, 0, 1.1, 0.16, 1.1, S.luna, 'fblrtd'); if (near(b)) pane(b, faceTo(0, 0.46), -0.32, 0.32, 0.55, 1.05, 0.02, 0xc9a06c); b.at(0, 1.46, 0, () => K.figure(b, i % 3 === 1 ? 'toga' : 'general', { stone: S.gilt, robe: S.gilt, cloak: dim(S.gilt, 0.8), fine: 0 }), 0, 2.35) }, (-s * pi) / 2)
  }
  chariot(b); endWall(b)
  { // the south-east walk ends in a marble wall
    const m = faceTo(24.35, D.headR + 0.02), w = 5.2
    K.veneer(b, m, -w, w, [[F, F + 1.1, L ? 'pavonazzetto' : S.ivory], [F + 1.1, TOP, S.luna], [TOP, BEAM, S.ivory]], { du: 3.5 }); pane(b, faceTo(19.15, D.headR - 0.3, -pi / 2), -0.32, 0.32, 0, BEAM, 0, S.ivory)
    if (near(b)) for (const u of [-2.6, 0.2, 3]) K.framed(b, m, u - 1.15, u + 1.15, F + 1.6, TOP - 1, S.giallo, u === 0.2 ? S.porphyry : S.serpentine)
    if (near(b)) for (const u of [-2.6, 0.2, 3]) on(b, m, u, F + 1.75, 0.18, () => b.at(0, 0, 0, () => K.trophy(b, { fine: 0 }), 0, 3))
  }
  if (!L) for (const s of SIDES) mirror(b, s, () => { const m = faceTo(D.back, 0, -pi / 2); pane(b, m, D.headR, D.end, F, BEAM, 0, 0xc9a56c); pane(b, m, colZ(1), colZ(12), F, TOP, 0.05, 0x7b5a44); pane(b, m, colZ(19), colZ(28), F, TOP, 0.05, 0x7b5a44); K.slab(b, D.edge, D.back, D.headR, D.end, F + 0.01, 0xd9a866) })
  for (const s of SIDES) for (const z of [0.4, 24, 38]) lamp(b, s * 21.4, F + 3.1, z, 5.5, 0)
}

// ------------------------------------------------------------------------------------------------------------ the great wall
const cap = (b, m, u0, u1, y) => { K.run(b, m, u0, u1, !b.level ? [[0, y - 0.5], [0.3, y], [-0.62, y + 0.02]] : [[0, y - 0.5, 0.7], [0.14, y - 0.4], [0.3, y - 0.12], [0.3, y], [-0.62, y + 0.02]], [S.travertine, S.travertine, S.travertine, S.shade], { step: 9 }) }
// One straight stretch from (x0, z0) to (x1, z1), 1.2 m thick. Seen from the forum on +z of its own frame. from: [forum side, street side] heights where drawing starts.
const side = (a) => a.side || 0.55 // width of the travertine beside an arch
function stretch(b, [x0, z0], [x1, z1], { from = [0, 0], high = D.cliff, arches = [], ends = '', skirt = 0 } = {}) {
  const l = hypot(x1 - x0, z1 - z0), yaw = -atan2(z1 - z0, x1 - x0), t = D.thickWall / 2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, at = (d) => [cx + sin(yaw) * d, cz + cos(yaw) * d]
  for (const [i, turn] of [[0, 0], [1, pi]]) {
    const [px, pz] = at(i ? -t : t), m = faceTo(px, pz, yaw + turn), e = l / 2 + (ends.includes('x') ? 0 : 0), A = arches.map((a) => ({ ...a, u: (i ? -1 : 1) * (a.at - l / 2) }))
    const holes = A.map((a) => [a.u - a.half - side(a), a.u + a.half + side(a), 0, a.spring + a.half + 0.55]).filter(() => from[i] === 0)
    K.ashlar(b, m, -e - skirt, e + skirt, from[i], high - 0.4, S.peperino, { course: 1.75, block: 5.8, holes, vary: 0.085, bands: [high * 0.335, high * 0.665] }); cap(b, m, -e - skirt, e + skirt, high)
    if (from[i] === 0) for (const a of A) {
      const q = (u, v, h) => m(a.u + u, v, h), w = a.half + side(a)
      for (const s of [-1, 1]) skin(b, q, s < 0 ? -w : a.half, s < 0 ? -a.half : w, 0, a.spring, S.travertine, { du: 9, dv: 0.95, vary: 0.05 })
      K.overArch(b, q, a.half, a.spring, w, a.spring + a.half + 0.55, S.travertine); K.wedges(b, q, a.half, min(0.5, side(a) - 0.02), a.spring, S.travertine, { n: 11, h: 0.1, other: S.shade })
      if (!i) K.archWay(b, q, a.half, a.spring, 2 * t, S.travertine, S.peperino, 9)
      if (!b.level) { pane(b, q, -a.half, a.half, 0, a.spring + a.half * 0.8, 0.05, 0x5a4636) }
    }
  }
  for (const e of [-1, 1]) pane(b, faceTo(cx + cos(yaw) * e * l / 2, cz - sin(yaw) * e * l / 2, yaw + (e * pi) / 2), -t, t, min(...from), high - 0.05, 0, S.peperino)
  return { l, yaw, at }
}
function cliff(b) {
  const L = b.level, H = D.hall, T = D.triple, G = D.single
  const [a0, a1] = D.wedgeL, [c0, c1] = D.wedgeR
  // north-west to south-east: round the hall, the slanting wall with the triple arch, round the back of the temple, the long slant with the single arch
  stretch(b, [-29.9, -40.6], [-18.2, -40.6], { from: [15, 0] })
  stretch(b, [-18.8, -40], [-18.8, -31.9], { from: [15, 0] })
  stretch(b, a0, a1, { arches: [-1, 0, 1].map((k) => ({ at: 4.44 + k * T.gap, half: T.half, spring: T.spring, side: 0.3 })), skirt: 0.35 })
  stretch(b, [-11, -41.9], [-11, -36.7], { from: [0, 12] })
  stretch(b, [-11.6, -42.5], [2.5, -42.5], { from: [12, 0] })
  const l = hypot(c1[0] - c0[0], c1[1] - c0[1]), g = (G.x - c0[0]) / ((c1[0] - c0[0]) / l)
  stretch(b, c0, c1, { arches: [{ at: g, half: G.half, spring: G.spring }], skirt: 0.2 })
  stretch(b, [20.6, -31.4], [30.6, -31.4], { from: [9.5, 7] })
  stretch(b, [30.4, -31.4], [40.1, -28.2], { from: [9.5, 0], high: D.shared, skirt: 0.1 })
  if (L) { const r = -atan2(c1[1] - c0[1], c1[0] - c0[0]), gx = G.x, gz = c0[1] + ((gx - c0[0]) * (c1[1] - c0[1])) / (c1[0] - c0[0]); for (const s of [1, -1]) { const m = faceTo(gx + sin(r) * 0.6 * s, gz + cos(r) * 0.6 * s, r + (s > 0 ? 0 : pi)); K.wedges(b, m, 3.1, 0.7, 6.2, S.travertine, { n: 15, h: 0.05, other: S.peperinoDark }); for (const e of [-1, 1]) { const p = m(e * 3.0, 3, 0); K.torch(b, p[0], p[1], p[2], r + (s > 0 ? 0 : pi)) } } } // a second ring of wedge stones carries the load over the gate
  // the hall of the giant: front and side above the portico, its roof
  const x0 = -29.6, x1 = -18.2, zf = D.headL + 0.35, y1 = 15.6, f = faceTo((x0 + x1) / 2, zf), hw = (x1 - x0) / 2
  const wins = [-3.2, 0, 3.2].map((u) => [u - 0.6, u + 0.6, 11.6, 13.4])
  skin(b, f, -hw, hw, BEAM, y1 - 0.4, S.ivory, { holes: L ? wins : [], du: 4, dv: 3 })
  if (L) { for (const [p, q, v0, v1] of wins) { pane(b, f, p, q, v0, v1, -0.3, 0x4c2f24); for (const t of [0.33, 0.66]) pane(b, f, p + (q - p) * t - 0.03, p + (q - p) * t + 0.03, v0, v1, -0.1, S.bronze); bar(b, f, p - 0.15, v0 - 0.08, q + 0.15, v0 - 0.08, 0.16, 0.12, S.luna); bar(b, f, p - 0.2, v1 + 0.1, q + 0.2, v1 + 0.1, 0.2, 0.16, S.luna) } }
  K.run(b, f, -hw - 0.1, hw + 0.1, [[0, y1 - 0.5, 0.7], [0.4, y1 - 0.2], [0.44, y1]], [S.luna, S.luna], { step: 9, ends: 'lr' })
  const side = faceTo(x0, (zf - 41.2) / 2, -pi / 2), sl = (zf + 41.2) / 2
  skin(b, side, -sl, sl, 8, y1, S.ivory, { du: 4, dv: 4 })
  K.ribRoof(b, (u, t, h) => [x0 - 0.2 + (x1 - x0 - 0.35) * u, y1 + 2 * t + h, zf + 0.45 + (-40.1 - zf - 0.45) * t], x1 - x0, { pitch: 1.9, rows: 2 })
  b.both(() => b.tri([x0, y1, zf], [x0, y1, -40.1], [x0, y1 + 2, -40.1], S.ivory))
  service(b); house(b); yards(b)
}
function service(b) { // working rooms round a small arcaded yard behind the north-west court
  const x0 = -40.1, x1 = -29.9, z0 = -42.9, z1 = -27, x = (x0 + x1) / 2, y = 8.6, L = b.level, m = faceTo(x, z0, pi), w = (x1 - x0) / 2
  const holes = [-3.3, 0, 3.3].map((u) => [u - 1.05, u + 1.05, 0, 3.9]), wins = [-3.3, -1.1, 1.1, 3.3].map((u) => [u - 0.4, u + 0.4, 5.6, 6.9])
  K.ashlar(b, m, -w, w, 0, y - 0.3, S.peperino, { holes: L ? [...holes, ...wins] : [], course: 0.95, block: 2.2, bands: L ? [4.6] : [] })
  K.run(b, m, -w, w, [[0, y - 0.4, 0.7], [0.3, y - 0.15], [0.32, y]], S.travertine, { step: 9 })
  if (L) {
    for (const u of [-3.3, 0, 3.3]) { const q = (a, v, h) => m(u + a, v, h); K.overArch(b, q, 1.05, 2.6, 1.05, 3.9, S.peperino); K.wedges(b, q, 1.05, 0.36, 2.6, S.travertine, { n: 9, h: 0.06 }); K.archWay(b, q, 1.05, 2.6, 1.1, S.travertine, S.tufa, 7); if (u) { pane(b, q, -1.05, 1.05, 0, 3.65, -1.1, C.wood); for (const e of [-0.52, 0.52]) K.framed(b, q, e - 0.42, e + 0.42, 0.3, 2.3, 0x9b5230, 0x7a3a22, { t: 0.1, h: -1.08 }) } else { pane(b, q, -1.05, 1.05, 0, 3.65, -1.1, 0x5a3a2a); if (near(b)) for (let i = 0; i < 8; i++) pane(b, q, -0.95 + i * 0.26, -0.89 + i * 0.26, 0, 3.5, -0.8, P.iron) } }
    for (const [p, q, v0, v1] of wins) { b.lit(near(b) ? 1.6 : 0, () => pane(b, m, p, q, v0, v1, -0.25, 0x80492a)); bar(b, m, p - 0.1, v0 - 0.06, q + 0.1, v0 - 0.06, 0.12, 0.1, S.travertine); pane(b, m, (p + q) / 2 - 0.03, (p + q) / 2 + 0.03, v0, v1, -0.1, P.iron) }
  } else for (const [p, q, , v1] of holes) pane(b, m, p, q, 0, v1, 0.04, 0x4a2c20)
  K.ribRoof(b, (u, t, h) => [x1 + (x0 - x1) * u, y + 1.9 * t + h, z0 - 0.3 + (z1 - z0 + 0.3) * t], 10, { pitch: 1.9, rows: 2 })
  b.both(() => { b.quad([x1, 8, z0], [x1, y, z0], [x1, y + 1.9, z1], [x1, 8, z1], S.ivory); b.quad([x0, y, z1], [x1, y, z1], [x1, y + 1.9, z1], [x0, y + 1.9, z1], S.ivory) })
}
function house(b) { // the neighbour who would not sell: two floors and a shop, leaning on the wall
  const h = D.house, x0 = h.x - h.w / 2, y1 = 3.5, y2 = 6.9, hue = 0xe3a85c, hue2 = 0xd98a62
  b.at(h.x, 0, h.z, () => {
    const F1 = faces(0, 0, h.w, h.d), doors = [[-7.4, -4.4, 2.9, 'shop'], [-2.9, -1.7, 2.6], [0.5, 3.5, 2.9], [5.4, 6.6, 2.6]].map(([u0, u1, v1, kind = 'door']) => ({ u0, u1, v0: 0.1, v1, kind, goods: u0 < 0 ? 1 : 3 })), wins = [-5.9, -2, 2, 6].map((u, i) => ({ u0: u - 0.45, u1: u + 0.45, v0: 4.4, v1: 5.6, kind: 'window', shutter: i % 2 ? P.red : P.teal }))
    houseWalls(b, 0, 0, h.w, h.d, 0, y1, hue, { b: doors }, { sides: 'bl', flag: 0, step: 6 }); houseWalls(b, 0, 0, h.w, h.d, y1, y2, hue2, { b: wins, l: [{ u0: -1.4, u1: -0.5, v0: 4.5, v1: 5.6, kind: 'window', shutter: P.teal }] }, { sides: 'bl', socle: 0, flag: 0, step: 6 })
    b.box(0, y1 - 0.12, 0, h.w + 0.2, 0.24, h.d + 0.2, P.wood, 'bltd')
    // roof falls to the street from the great wall
    const e = h.w / 2 + 0.25, zf = -h.d / 2 - 0.55, zb = h.d / 2 + 0.1
    slope(b, (u, t, k) => [e - 2 * e * u, y2 + 0.05 + 2.3 * t + k, zf + (zb - zf) * t], 2 * e, 10, { pitch: 1.9, row: 2.6 })
    b.both(() => { b.tri([-h.w / 2, y2, -h.d / 2], [-h.w / 2, y2, h.d / 2], [-h.w / 2, y2 + 2.3, h.d / 2], hue2); b.tri([h.w / 2, y2, -h.d / 2], [h.w / 2, y2, h.d / 2], [h.w / 2, y2 + 2.3, h.d / 2], hue2) })
    if (near(b)) b.at(0, 0, 0, () => { awning(b, -5.9, h.d / 2, 3.6, 3.1, 0.95, 0.45, false); awning(b, 2, h.d / 2, 3.6, 3.1, 0.95, 0.45, false) }, pi)
  })
  if (near(b)) { washing(b, [x0 + 0.1, 5.7, -36.5], [18.9, 5.9, -33.9], [[0.25, 0.7, 0.9, 0xb0301f], [0.5, 0.8, 1.0, P.linen], [0.75, 0.6, 0.8, P.teal]]); lamp(b, 25.2, 2.4, -42.9, 4, 0.7); lamp(b, 33.2, 2.4, -42.9, 4, 0.7) }
}
function yards(b) { // rough street paving behind the two gates
  if (b.level < 2) { for (const [x0, x1, z0, z1] of [[-18.1, -11.7, -43.1, -34], [4, 21.9, -43.1, -33]]) if (x0 < 0) K.slab(b, x0, x1, z0, z1, 0.004, 0x6d675f); return }
  const basalt = [0x6a6765, 0x5c5a5a, 0x757069, 0x625c58], line = ([[x0, z0], [x1, z1]], x) => z0 + ((x - x0) * (z1 - z0)) / (x1 - x0)
  const lay = (x0, x1, L) => { const nx = round((x1 - x0) / 1.05); for (let i = 0; i < nx; i++) { const a = x0 + ((x1 - x0) * i) / nx, c = a + (x1 - x0) / nx, end = line(L, (a + c) / 2) + 0.75; for (let z = -43.1 + (i % 2) * 0.35; z < end; z += 0.95) { const q = min(end, z + 0.9); if (q - z < 0.2) continue; const k = () => (b.rand() - 0.5) * 0.14; b.quad([a + 0.05 + k(), 0.012, q + k()], [c - 0.05 + k(), 0.012, q + k()], [c - 0.05 + k(), 0.012, z + k()], [a + 0.05 + k(), 0.012, z + k()], b.jit(basalt[(i * 3 + round(z * 2)) & 3], 0.06)) } } }
  b.quad([-18.1, 0, -31.6], [-11.6, 0, -35.6], [-11.6, 0, -43.1], [-18.1, 0, -43.1], 0x8f7b62); lay(-18.1, -11.7, D.wedgeL)
  b.quad([3.5, 0, -41.4], [21.9, 0, -30.2], [21.9, 0, -43.1], [3.5, 0, -43.1], 0x8f7b62); lay(5.2, 21.9, D.wedgeR)
}

// ------------------------------------------------------------------------------------------------------------ within: the walks and the courts
const statue = (b, map, u, v, h, tall, what, o = {}, turn = 0) => on(b, map, u, v, h, () => { b.box(0, 0, 0, 0.72, 0.16, 0.5, S.ivory, 'flrt'); b.at(0, 0.16, 0, () => K.figure(b, what, { robe: S.ivory, cloak: S.luna, fine: 0, ...o }), turn, tall) })
function wallBay(b, W, z, i, s) { // one bay of the portico's rear wall: a great man in his niche, his name and deeds under him
  K.niche(b, W, z, F + 1.72, 1.06, 2.7, 0.5, { back: i % 2 ? S.porphyry : S.serpentine, deeds: 0.62, gable: true })
  statue(b, W, z, F + 1.72, -0.24, 2.2, s < 0 ? ['king', 'toga', 'priest'][i % 3] : ['general', 'toga', 'general'][i % 3])
}
const slab = (u, w = 0.5) => [u - w, u + w, F + 1.05, F + 1.17] // where the red line of a wall stops for a slab with deeds
const base = [[F, F + 0.3, S.luna, 0.1], [F + 0.3, F + 1.05, 'pavonazzetto']]
function walk(b, s) {
  const W = faceTo(D.back, 0, -pi / 2), z0 = s < 0 ? D.headL : D.headR, z1 = D.end
  // floor: great panels of giallo and africano framed in grey, a bay long
  const xs = [D.col + 0.6, 20.35, 22.75, 23.15, 25.85, 26.25, 28.65, D.back + 0.02], row = (a, c, i) => {
    K.slab(b, xs[0], xs[7], c - 0.4, c, F, b.jit(S.bardiglio, 0.05)); c -= 0.4
    for (let k = 0; k < 7; k++) { const heart = k % 2 === 1; K.slab(b, xs[k], xs[k + 1], a, c, F, heart ? K.marbled(b, (i + (k >> 1)) % 2 ? 'giallo' : 'africano', 0.35) : b.jit(S.bardiglio, 0.05)) }
  }
  row(z0, colZ(0), 1); for (let i = 0; i < D.bays - 1; i++) row(colZ(i), colZ(i + 1), i); row(colZ(28), z1, 0)
  // ceiling of gilded coffers
  K.coffers(b, under(0, BEAM, 0), D.col + 0.3, D.back, z0, z1, { nu: 3, nv: 24, deep: 0.34, rim: 0.3, stone: S.ivory, back: 0x8c2f2c })
  // rear wall where it is closed
  const door = colZ(16), d = D.pass, holes = [[door - d.half, door + d.half, 0, F + d.high]], bay = (i) => [colZ(i) + D.bay / 2 - 0.53, colZ(i) + D.bay / 2 + 0.53, F + 1.72, F + 4.42]
  const solid = [[z0, colZ(1) + 0.42, [0]], [colZ(12) - 0.42, colZ(19) + 0.42, [12, 13, 14, 17, 18]], [colZ(28) - 0.42, z1, []]]
  for (const [a, c, ids] of solid) {
    K.veneer(b, W, a, c, [...base, [F + 1.05, F + 1.17, S.africano, 0.05], [F + 1.17, TOP - 1.0, 'luna'], [TOP - 1.0, TOP, 'giallo']], { holes: [...ids.map(bay), ...ids.map((i) => slab(colZ(i) + D.bay / 2)), ...holes], du: 1.4 })
    for (const i of ids) wallBay(b, W, colZ(i) + D.bay / 2, i, s)
  }
  for (const i of [0, 1, 12, 13, 14, 15, 17, 18, 19, 28]) on(b, W, colZ(i), F, 0, () => column(b, { ...ORDER, shaft: S.giallo, half: true, slim: true }))
  K.beam(b, W, z0, z1, TOP, D.beam, { plain: true, step: 2 * D.bay, frieze: S.shade, out: 0.3 })
  K.doorway(b, (u, v, h) => W(door + u, v + F, h), d.half, d.high, D.wall, { sill: S.africano })
  passage(b)
  // the ten and the eight piers with their half columns
  for (const q of [D.big, D.small]) {
    const I = faceTo(D.back + D.wall, 0, pi / 2), lo = colZ(q.from - 1), hi = colZ(q.from + q.piers)
    for (let i = q.from; i < q.from + q.piers; i++) { b.box(D.back + D.wall / 2, F, colZ(i), D.wall, D.order, 0.74, b.jit(S.cipollino, 0.04)); for (const [m, u] of [[W, colZ(i)], [I, -colZ(i)]]) on(b, m, u, F, 0, () => column(b, { ...ORDER, shaft: S.cipollino, half: true, slim: true })) }
    for (const [z, e] of [[lo + 0.42, -1], [hi - 0.42, 1]]) { const m = faceTo(D.back + D.wall / 2, z, e < 0 ? 0 : pi); pane(b, m, -D.wall / 2, D.wall / 2, F, TOP, 0, S.cipollino) }
    pane(b, under(D.back + D.wall / 2, TOP, 0), -D.wall / 2, D.wall / 2, lo, hi, 0, S.shade)
    K.slab(b, D.back, D.back + D.wall + 0.1, lo + 0.4, hi - 0.4, F, S.cipollino)
    K.beam(b, I, -hi + 0.4, -lo - 0.4, TOP, D.beam, { plain: true, step: 2 * D.bay, out: 0.3, frieze: S.shade })
  }
  bigCourt(b, s); smallCourt(b, s)
}
function passage(b) { // to the neighbours' forums: level with the walk, then three steps down to the door in the shared wall
  const d = D.pass, x0 = D.back + D.wall, x1 = 40.1, w = d.half + 0.25, zc = d.z, roof = 5.6
  for (const e of [-1, 1]) { const m = faceTo((x0 + x1) / 2, zc + e * w, e > 0 ? pi : 0), l = (x1 - x0) / 2; K.veneer(b, m, -l, l, [[0, F + 1.1, 'pavonazzetto'], [F + 1.1, F + 1.25, S.africano, 0.05], [F + 1.25, roof - 0.35, 'giallo'], [roof - 0.35, roof, S.luna, 0.14]], { du: 1.7 }); for (const u of [-2.4, 2.4]) K.framed(b, m, u - 1.1, u + 1.1, F + 1.7, F + 4.2, S.porphyry, S.luna) }
  K.coffers(b, under(0, roof, 0), x0, x1, zc - w, zc + w, { nu: 5, nv: 2, deep: 0.25, back: 0x8c2f2c })
  pane(b, faceTo(x0, zc, pi / 2), -w, w, F + d.high + 0.6, roof, 0.01, S.ivory)
  K.slab(b, x0, d.down, zc - w, zc + w, F, S.bardiglio)
  for (let i = 0; i < 3; i++) { const x = d.down + i * D.tread, y = F - D.step * (i + 1), e = i < 2 ? x + D.tread : x1; b.quad([x, y, zc + w], [x, y, zc - w], [x, y + D.step, zc - w], [x, y + D.step, zc + w], S.shade); K.slab(b, x, e, zc - w, zc + w, y + 0.004, S.luna) }
}
function bigCourt(b, s) {
  const c = BIG, q = D.big, m = arcIn(c.x, c.z, c.r, -pi / 2), U = c.a * c.r, wide = 1.75, step = (U - wide - 0.55) / q.niches, cols = range(q.niches + 1).map((i) => wide + 0.32 + i * step), mids = range(q.niches).map((i) => wide + 0.32 + (i + 0.5) * step)
  const lowS = F + 1.75, lowH = 2.75, upS = 10.05, upH = 2.15, foot = BEAM + 0.5, high = foot + D.upper, all = (f) => [...mids.map((u) => f(-u)), ...mids.map(f)]
  const holes = [...all((u) => [u - 0.52, u + 0.52, lowS, lowS + lowH]), ...all((u) => [u - 0.46, u + 0.46, upS, upS + upH]), [-wide + 0.1, wide - 0.1, F, F + 6.1], ...all((u) => slab(u))]
  // walls: cipollino below, giallo above
  K.veneer(b, m, -U, U, [...base, [F + 1.05, F + 1.17, S.porphyry, 0.05], [F + 1.17, TOP - 1.05, 'luna'], [TOP - 1.05, TOP, 'cipollino']], { curved: true, holes, du: 1.35 })
  K.veneer(b, m, -U, U, [[BEAM, foot, 'pavonazzetto'], [foot, high - 0.7, 'luna'], [high - 0.7, high, 'giallo']], { curved: true, holes, du: 1.6 })
  for (const e of [-1, 1]) for (const u of cols) { on(b, m, e * u, F, 0, () => column(b, { ...ORDER, shaft: S.cipollino, half: true, slim: true })); on(b, m, e * u, foot, 0, () => K.pilaster(b, { w: 0.5, h: D.upper, out: 0.2, shaft: S.giallo })) }
  K.beam(b, m, -U, U, TOP, D.beam, { plain: true, step: 1.35, out: 0.3, frieze: S.shade }); K.beam(b, m, -U, U, high, D.upperBeam, { plain: true, step: 1.35, out: 0.4 })
  mids.forEach((u, i) => { for (const e of [-1, 1]) {
    const k = i * 2 + (e > 0)
    K.niche(b, m, e * u, lowS, 1.04, lowH, 0.5, { back: k % 2 ? S.porphyry : S.serpentine, deeds: 0.62 }); statue(b, m, e * u, lowS, -0.22, 2.25, s < 0 ? (i < 4 ? 'king' : ['toga', 'priest', 'general'][k % 3]) : ['general', 'toga', 'general', 'priest'][k % 4], k % 3 === 0 ? { cloak: 0xb3373a } : {})
    K.niche(b, m, e * u, upS, 0.92, upH, 0.42, { back: 0x2f5f72 }); on(b, m, e * u, upS, -0.16, () => b.at(0, 0, 0, () => K.trophy(b, { fine: 0 }), 0, 1.75))
  } })
  // the great niche, twice as high, between two free columns
  pane(b, m, -wide + 0.1, wide - 0.1, F, F + 6.1, -0.85, s < 0 ? 0x2f5f72 : S.porphyry)
  for (const e of [-1, 1]) { const u = e * (wide - 0.1), k = [m(u, F, 0), m(u, F, -0.85), m(u, F + 6.1, -0.85), m(u, F + 6.1, 0)]; b.quad(...(e < 0 ? k : k.reverse()), S.ivory); on(b, m, e * (wide + 0.02), F, 0.72, () => { b.box(0, 0, 0, 0.86, 1.1, 0.86, S.ivory); b.at(0, 1.1, 0, () => column(b, { ...orderOf(4.9, 0.27), shaft: S.giallo, slim: true })) }) }
  b.quad(m(-wide + 0.1, F + 6.1, -0.85), m(wide - 0.1, F + 6.1, -0.85), m(wide - 0.1, F + 6.1, 0), m(-wide + 0.1, F + 6.1, 0), S.shade)
  on(b, m, 0, F + 6.0, 0, () => { const w = wide + 0.5; b.box(0, 0, 0.5, 2 * w, 0.62, 1.2, S.luna, 'flrd'); b.box(0, 0.62, 0.55, 2 * w + 0.4, 0.2, 1.4, S.ivory, 'flrtd'); b.tri([-w - 0.1, 0.82, 1.0], [w + 0.1, 0.82, 1.0], [0, 1.9, 1.0], S.porphyry); const f = faceTo(0, 1.0); for (const e of [-1, 1]) bar(b, f, e * (w + 0.2), 0.9, 0, 2.0, 0.24, 0.26, S.luna); b.both(() => { for (const e of [-1, 1]) b.quad([e * (w + 0.25), 0.95, 0], [e * (w + 0.25), 0.95, 1.26], [0, 2.1, 1.26], [0, 2.1, 0], S.ivory) }); b.at(0, 1.25, 1.02, () => eagle(b), 0, 0.42) })
  on(b, m, 0, F, 0.05, () => {
    b.box(0, 0, 0, 2.7, 0.24, 1.7, S.luna); b.box(0, 0.24, 0, 2.4, 0.95, 1.4, S.giallo); b.box(0, 1.19, 0, 2.62, 0.18, 1.6, S.luna, 'fblrtd')
    b.at(0, 1.37, 0, () => (s < 0 ? aeneas(b) : romulus(b)))
  })
  // floor of giallo and africano, cut to the curve
  const x0 = D.back + D.wall + 0.1, clamp = K.clampTo(c.x, c.z, c.r + 0.4)
  K.cut(b, { x0, x1: x0 + 8.9, z0: c.z - 13.2, z1: c.z + 13.2, y: F, nx: 6, nz: 11, clamp, color: (i, j) => K.marbled(b, (i + j) % 2 ? 'giallo' : 'africano', 0.4) })
  // coffered ceiling, cut the same way
  const y = D.ceiling, x1 = x0 + 8.9, nx = 5, nz = 14, X = (i) => x0 - 0.15 + ((x1 - x0 + 0.15) * i) / nx, Z = (j) => c.z - 13.2 + (26.4 * j) / nz, inside = (i, j) => [[0, 0], [1, 0], [1, 1], [0, 1]].every(([p, r]) => hypot(X(i + p) - c.x, Z(j + r) - c.z) < c.r - 0.25)
  K.cut(b, { x0: X(0), x1: X(nx), z0: Z(0), z1: Z(nz), y, nx, nz, down: true, clamp, color: (i, j) => (inside(i, j) ? null : S.ivory) })
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (inside(i, j)) K.coffers(b, under(0, y, 0), X(i), X(i + 1), Z(j), Z(j + 1), { nu: 1, nv: 1, deep: 0.4, rim: 0.24, back: S.night })
  // the open upper row over the piers, seen from within: africano columns half sunk in the wall
  const I = faceTo(D.back + D.wall, 0, pi / 2), bays = range(11).map((i) => [-colZ(2 + i) + 0.42, -colZ(1 + i) - 0.42, clear.from, clear.to])
  K.veneer(b, I, -c.z - q.half - 0.2, -c.z + q.half + 0.2, [[BEAM, foot, 'pavonazzetto'], [foot, high, 'luna']], { holes: bays, du: 2.5 })
  for (let i = 1; i <= 12; i++) on(b, I, -colZ(i), foot, 0, () => column(b, { ...orderOf(D.upper, 0.25), shaft: S.africano, half: true, slim: true, plinth: false }))
  K.beam(b, I, -c.z - q.half, -c.z + q.half, high, D.upperBeam, { plain: true, step: 2 * D.bay, out: 0.4 })
  for (const e of [-1, 1]) b.at(c.x + c.r - 1.35, F, c.z + e * 2.75, () => K.lampStand(b, 2.5))
}
function aeneas(b) { // out of burning Troy: his father on his left shoulder, his son by the right hand
  const w = { stone: S.luna, robe: S.ivory, cloak: 0xb3373a, metal: S.gilt }, old = dim(S.ivory, 0.9)
  b.at(0, 0, 0, () => K.figure(b, 'general', { ...w, pose: -1.6, spear: false }), -0.1, 3.3)
  b.at(0.5, 2.55, 0, () => { // Anchises sits there, veiled, the household gods in his lap
    b.limb([0.02, 0, -0.05], [0.04, 0.62, -0.05], 0.24, 0.19, old, 7); for (const k of [0, 1]) { b.limb([-0.08 + k * 0.2, 0.08, 0.05], [-0.12 + k * 0.22, 0.05, 0.42], 0.12, 0.1, old, 5); b.limb([-0.12 + k * 0.22, 0.05, 0.42], [-0.12 + k * 0.22, -0.52, 0.45], 0.1, 0.06, k ? old : S.luna, 5) }
    b.blob(0.04, 0.86, 0, 0.14, 0.18, 0.16, S.luna, 7); b.at(0.04, 0.78, -0.03, () => b.both(() => b.lathe([[0.22, -0.12], [0.19, 0.12], [0, 0.31]], 7, 0xb3373a, 0.95, tau - 0.95)))
    b.box(0.08, 0.2, 0.34, 0.28, 0.26, 0.22, S.gilt); b.limb([0.24, 0.5, 0], [0.24, 0.3, 0.3], 0.07, 0.05, old, 4)
  })
  b.at(-1.08, 0, 0.3, () => K.figure(b, 'toga', { ...w, cloak: S.giallo, fine: 0 }), 0.1, 1.75)
}
function romulus(b) { // striding with the arms of the king he killed over his shoulder
  b.at(-0.3, 0, 0.1, () => K.figure(b, 'general', { stone: S.luna, robe: S.ivory, cloak: 0xb3373a, metal: S.gilt, pose: 1.8 }), 0.12, 3.3)
  b.at(0.42, 1.95, -0.12, () => K.trophy(b, { metal: S.gilt, gold: S.bronze }), 0, 2.2, 0, -0.1)
}
function smallCourt(b, s) {
  const c = SMALL, q = D.small, m = arcIn(c.x, c.z, c.r, -pi / 2), U = c.a * c.r, wide = 1.3, step = (U - wide - 0.5) / q.niches, mids = range(q.niches).map((i) => wide + 0.25 + (i + 0.5) * step), cols = range(q.niches + 1).map((i) => wide + 0.25 + i * step)
  const v = F + 1.75, holes = [...mids.flatMap((u) => [[-u - 0.5, -u + 0.5, v, v + 2.6], [u - 0.5, u + 0.5, v, v + 2.6]]), [-wide + 0.2, wide - 0.2, F + 1.3, F + 5], ...mids.flatMap((u) => [slab(-u, 0.47), slab(u, 0.47)])]
  K.veneer(b, m, -U, U, [...base, [F + 1.05, F + 1.17, S.africano, 0.05], [F + 1.17, TOP - 1.05, s < 0 ? 'luna' : 'pavonazzetto'], [TOP - 1.05, TOP, 'cipollino']], { curved: true, holes, du: 1.5 })
  for (const e of [-1, 1]) for (const u of cols) on(b, m, e * u, F, 0, () => K.pilaster(b, { w: 0.55, h: D.order, out: 0.15, shaft: S.cipollino }))
  K.beam(b, m, -U, U, TOP, D.beam, { plain: true, step: 1.5, out: 0.3, frieze: S.shade })
  for (const [i, u] of mids.entries()) for (const e of [-1, 1]) { K.niche(b, m, e * u, v, 1, 2.6, 0.42, { back: s < 0 ? S.serpentine : 0x2f5f72, deeds: 0.55 }); if (s > 0) on(b, m, e * u, v, -0.14, () => b.at(0, 0, 0, () => K.trophy(b, { fine: 0 }), 0, 2.35)); else if (i % 2 === 0) statue(b, m, e * u, v, -0.2, 2.15, 'toga') ; else on(b, m, e * u, v, -0.2, () => scrolls(b)) }
  K.niche(b, m, 0, F + 1.3, 2 * wide - 0.4, 3.7, 0.5, { back: S.porphyry, gable: true })
  on(b, m, 0, F + 1.3, -0.18, () => b.at(0, 0, 0, () => K.figure(b, s < 0 ? 'lady' : 'general', { cloak: s < 0 ? S.gilt : 0xb3373a, robe: S.ivory }), 0, 3.0))
  const x0 = D.back + D.wall + 0.1, clamp = K.clampTo(c.x, c.z, c.r + 0.4), box = { x0, x1: x0 + 7.4, z0: c.z - 11, z1: c.z + 11, clamp }
  K.cut(b, { ...box, y: F, nx: 5, nz: 9, color: (i, j) => K.marbled(b, (i + j) % 2 ? 'pavonazzetto' : s < 0 ? 'bardiglio' : 'africano', 0.4) })
  K.cut(b, { ...box, y: BEAM, nx: 5, nz: 12, down: true, color: (i, j) => ((i + j) % 2 ? S.ivory : dim(S.ivory, 0.86)) })
  if (s < 0) { // the praetor hears a case: platform, ivory chair, benches
    const x = c.x + c.r - 2.3
    b.box(x, F, c.z, 3.0, 0.68, 6.0, S.ivory, 'fblr'); b.box(x, F + 0.68, c.z, 3.1, 0.1, 6.1, S.luna, 'fblrtd'); for (const e of [-1, 1]) { b.box(x - 1.72, F, c.z + e * 2.3, 0.4, 0.34, 1.0, S.luna, 'fblrt') }
    b.at(x + 0.3, F + 0.78, c.z, () => { for (const e of [-1, 1]) for (const k of [-1, 1]) b.limb([-0.3 * k, 0, e * 0.32], [0.3 * k, 0.62, e * 0.32], 0.05, 0.05, 0xf3e6c8, 4); b.box(0, 0.62, 0, 0.75, 0.1, 0.85, C.wine, 'fblrtd') }); b.at(x - 0.6, F + 0.78, c.z + 1.6, () => { b.box(0, 0.72, 0, 0.7, 0.08, 1.3, C.wood, 'fblrtd'); for (const e of [-1, 1]) b.box(0, 0, e * 0.5, 0.5, 0.72, 0.08, C.wood, 'fblr'); b.limb([0, 0.86, -0.3], [0.05, 0.86, 0.2], 0.06, 0.06, P.linen, 5) })
    for (const e of [-1, 1]) for (const k of [0, 1]) b.at(32.4 + k * 1.3, F, c.z + e * 5.6, () => { b.box(0, 0.44, 0, 0.55, 0.1, 2.4, S.luna, 'fblrtd'); for (const f of [-1, 1]) b.box(0, 0, f * 0.9, 0.42, 0.44, 0.26, S.ivory, 'fblr') })
  } else b.at(33.6, F, c.z, () => { // spoils of war heaped round a trophy
    b.box(0, 0, 0, 2.6, 0.3, 2.6, S.luna); b.at(0, 0.3, 0, () => K.trophy(b), -pi / 2, 3.6)
    for (let i = 0; i < 9; i++) { const a = (i * tau) / 9, r = 0.95 + (i % 2) * 0.18; b.at(cos(a) * r, 0.62, sin(a) * r, () => b.lathe([[0.42, 0], [0.3, 0.08], [0, 0.16]], 8, [S.gilt, [C.wine, S.serpentine, 0x2f5f72][i % 3]]), pi / 2 - a, 1, 1.0) }
    for (let i = 0; i < 5; i++) { const a = i * 1.3; b.limb([cos(a) * 1.1, 0.3, sin(a) * 1.1], [cos(a) * 0.25, 2.5, sin(a) * 0.25], 0.03, 0.02, C.wood, 4) }
  })
}
function scrolls(b) { b.box(0, 0, 0, 0.8, 0.1, 0.4, C.wood, 'flrt'); for (const y of [0.1, 0.72, 1.34]) { b.box(0, y + 0.52, 0, 0.86, 0.07, 0.36, C.wood, 'flrtd'); for (let i = 0; i < 4; i++) b.at(-0.3 + i * 0.2, y + 0.1, 0.14, () => b.box(0, 0, 0, 0.15, 0.15 + ((i * 7) % 3) * 0.06, 0.1, i % 2 ? P.linen : 0xd9b67e, 'flrt')) } }
function halls(b) {
  for (const s of SIDES) {
    mirror(b, s, () => walk(b, s))
    for (const e of [-1, 1]) lamp(b, s * (BIG.x + BIG.r - 1.35), F + 2.9, BIG.z + e * 2.75, 7, 0.9)
    for (const z of [colZ(13), colZ(18.4)]) { K.torch(b, s * (D.back - 0.02), 4.7 + F, z, (-s * pi) / 2, { power: 5, halo: 0.7 }) }
    lamp(b, s * 34.6, 4.2, D.pass.z, 4, 0); for (const e of [-1, 1]) lamp(b, s * 33.8, F + 3.2, SMALL.z + e * 7.4, 6, 0.7)
    for (const e of [-1, 1]) b.at(s * 33.8, F, SMALL.z + e * 7.4, () => K.lampStand(b, 2.6))
  }
}

// ------------------------------------------------------------------------------------------------------------ the giant's hall
function colossus(b) {
  const H = D.hall, x = (H.x0 + H.x1) / 2, w = (H.x1 - H.x0) / 2, zf = D.headL, mid = (H.z + zf) / 2, l = (zf - H.z) / 2, y = H.high
  K.paving(b, { x0: H.x0, x1: H.x1, z0: H.z, z1: zf, y: F, nx: 6, nz: 7, joint: 0, color: (i, j) => K.marbled(b, (i + j) % 2 ? 'giallo' : 'pavonazzetto', 0.5) })
  // the back wall: white marble painted as a blue curtain with red and gold, hung in soft folds
  const back = faceTo(x, H.z), folds = 22, top = 11.9, bot = F + 0.35, g = (i) => (i % 2 ? 0.16 : 0.02)
  pane(b, back, -w, w, F, y, 0, S.luna)
  for (let i = 0; i < folds; i++) { const a = -w + 0.25 + ((2 * w - 0.5) * i) / folds, c = -w + 0.25 + ((2 * w - 0.5) * (i + 1)) / folds, dip = (k) => 0.22 * sin(((k % 5.5) / 5.5) * pi)
    const band = (v0, v1, col) => b.quad(back(a, v0, g(i) + 0.04), back(c, v0, g(i + 1) + 0.04), back(c, v1, g(i + 1) + 0.04), back(a, v1, g(i) + 0.04), col, i % 2 ? 1.05 : 0.78, i % 2 ? 0.78 : 1.05, i % 2 ? 0.78 : 1.05, i % 2 ? 1.05 : 0.78)
    band(bot + 0.9, 4.2, 0x2f78a8); band(4.2, 8, 0x3583b4); band(8, top - 0.5 - dip(i), 0x2f78a8); band(top - 0.5 - dip(i), top, S.gilt); band(bot + 0.55, bot + 0.9, S.gilt); band(bot, bot + 0.55, 0xa8302c)
    for (const v of [2.6, 5.2, 7.8, 10.2]) if ((i + round(v)) % 2) { const m = (a + c) / 2, r = 0.13, d = 0.17; b.quad(back(m, v - r * 1.4, d), back(m + r, v, d), back(m, v + r * 1.4, d), back(m - r, v, d), v % 1 > 0.5 ? S.gilt : 0xb8382f) } }
  bar(b, back, -w, top + 0.08, w, top + 0.08, 0.2, 0.3, S.gilt)
  // side walls: pavonazzetto pilasters, and the two pictures of Alexander
  for (const s of SIDES) {
    const m = faceTo(s > 0 ? H.x1 : H.x0, mid, s > 0 ? -pi / 2 : pi / 2), pic = [-1.75, 1.75, F + 2.1, F + 5.0]
    K.veneer(b, m, -l, l, [[F, F + 0.35, S.luna, 0.1], [F + 0.35, F + 1.2, 'africano'], [F + 1.2, F + 1.35, S.luna, 0.06], [F + 1.35, TOP - 0.6, 'luna'], [TOP - 0.6, TOP, 'giallo']], { du: 1.8 })
    K.beam(b, m, -l, l, TOP, D.beam, { plain: true, step: 3, out: 0.3 }); K.veneer(b, m, -l, l, [[BEAM, y - 0.6, 'luna']], { du: 2.4 })
    for (const u of [-3.9, -2.35, 2.35, 3.9]) { on(b, m, u, F, 0, () => K.pilaster(b, { w: 0.62, h: D.order, out: 0.16, shaft: S.pavonazzetto })); on(b, m, u, BEAM, 0, () => K.pilaster(b, { w: 0.5, h: y - 0.6 - BEAM, out: 0.12, shaft: S.africano })) }
    K.framed(b, m, pic[0], pic[1], pic[2], pic[3], S.gilt, 0xd8b98a, { t: 0.16, h: 0.08 }); picture(b, m, s)
  }
  K.coffers(b, under(0, y, 0), H.x0, H.x1, H.z, zf, { nu: 5, nv: 5, deep: 0.4, rim: 0.3, steps: 2, back: 0x8c2f2c })
  // the front: two giallo columns, the same as the portico's
  const inn = faceTo(x, zf - 0.7, pi), out = faceTo(x, zf)
  for (const c of H.columns) b.at(c, F, zf - 0.35, () => column(b, { ...ORDER, shaft: S.giallo }))
  for (const e of [-1, 1]) b.at(x + e * (w - 0.2), F, zf - 0.35, () => { b.box(0, 0, 0, 0.5, D.order, 0.7, S.giallo, 'fblr') }); b.box(-29.15, F, zf - 0.35, 0.95, D.order, 0.7, S.luna, 'fr')
  K.beam(b, out, -w - 0.8, w + 0.35, TOP, D.beam, { plain: true, step: 3, out: 0.3, frieze: S.shade }); pane(b, under(x, TOP, zf - 0.35), -w, w, -0.35, 0.35, 0, S.shade); K.veneer(b, inn, -w, w, [[TOP, BEAM, 'luna'], [BEAM, y, 'luna']], { du: 2.4 })
  for (const u of [-3.2, 0, 3.2]) b.lit(0.9, () => pane(b, inn, u - 0.6, u + 0.6, 11.4, 12.9, 0.03, 0xcfe0ea))
  // base and statue: a man in a toga drawn over his head, 8 m tall
  b.box(x, F, -38.45, 3.7, 0.3, 2.5, S.luna); b.box(x, F + 0.3, -38.45, 3.3, 1.0, 2.1, S.pavonazzetto); b.box(x, F + 1.3, -38.45, 3.6, 0.22, 2.4, S.luna, 'fblrtd')
  b.at(x, F + 1.52, -38.5, () => genius(b), 0, 8.1)
  for (const s of SIDES) { b.at(x + s * 3.1, F, -37.3, () => K.lampStand(b, 2.7)); lamp(b, x + s * 3.1, F + 3.1, -37.3, 6, 1) }
}
function picture(b, m, s) { // Alexander on his chariot with War in chains, or with Victory and the Twins; painted flat, in a few strokes
  const o = 0.12, y = F + 2.35, man = (u, v, h, c, skinC = 0xd99a6a) => { b.quad(m(u - h * 0.13, v, o), m(u + h * 0.13, v, o), m(u + h * 0.1, v + h * 0.8, o), m(u - h * 0.1, v + h * 0.8, o), c); b.quad(m(u - h * 0.07, v + h * 0.82, o), m(u + h * 0.07, v + h * 0.82, o), m(u + h * 0.06, v + h, o), m(u - h * 0.06, v + h, o), skinC) }
  pane(b, m, -1.55, 1.55, F + 2.3, F + 2.85, 0.115, 0x9a6b3e)
  if (s > 0) { man(0.75, y + 0.65, 1.5, 0xa8302c); for (const u of [-0.9, -0.35]) { pane(b, m, u - 0.32, u + 0.3, y + 0.75, y + 1.2, o, 0xf1e2c4); pane(b, m, u - 0.46, u - 0.24, y + 1.1, y + 1.62, o, 0xf1e2c4); for (const k of [-0.24, 0.16]) pane(b, m, u + k, u + k + 0.1, y + 0.1, y + 0.75, o, 0xe0cda6) } K.wedges(b, (u, v, h) => m(u + 0.75, v, o + h * 0.1), 0.38, 0.1, y + 0.4, 0x6b3a22); pane(b, m, 0.35, 1.2, y + 0.5, y + 0.95, o + 0.01, 0xd09a3c); man(-1.3, y, 1.1, 0x4c3a30) }
  else { man(0, y + 0.1, 1.95, 0xa8302c); man(-0.85, y, 1.6, 0xf1e2c4); man(0.85, y, 1.6, 0xf1e2c4); for (const e of [-1, 1]) b.tri(m(e * 0.2 + 0.2, y + 2.1, o), m(e * 0.55 + 0.2, y + 2.3, o), m(e * 0.3 + 0.2, y + 1.9, o), S.gilt); man(0.2, y + 1.85, 0.62, S.gilt) }
}
function genius(b) { // 1 tall
  const n = 26, st = S.luna, robe = mix(S.ivory, 0xe2b878, 0.6) // marble head, hands and feet; the clothes, on a frame, of cheaper stuff, painted
  for (let i = 0; i < n; i++) b.at(0, 0, 0, () => b.lathe([[0.168, 0.02, 0.7], [0.15, 0.12], [0.128, 0.34], [0.122, 0.52], [0.15, 0.68], [0.145, 0.76], [0.1, 0.82], [0.05, 0.85]], 1, i % 2 ? robe : dim(robe, 0.86), (i * tau) / n, ((i + 1) * tau) / n), 0, [1, 1, 0.74])
  for (const [x, z] of [[-0.075, 0.13], [0.07, 0.1]]) { b.box(x, 0, z, 0.062, 0.028, 0.13, st, 'flrt') }
  // the toga: a deep curve from the right knee to the left shoulder, a second one across the hips, the roll at the chest
  const body = [[0.02, 0.168], [0.12, 0.15], [0.34, 0.128], [0.52, 0.122], [0.68, 0.15], [0.76, 0.145], [0.84, 0.08]], rad = (y) => { let i = 0; while (i < 5 && body[i + 1][0] < y) i++; const [p, q] = [body[i], body[i + 1]]; return p[1] + (q[1] - p[1]) * min(1, max(0, (y - p[0]) / (q[0] - p[0]))) }
  const curve = (k, t) => { let i = min(k.length - 2, Math.floor(t * (k.length - 1))); const f = t * (k.length - 1) - i, c = f * f * (3 - 2 * f); return k[i] + (k[i + 1] - k[i]) * c }
  const drape = (low, top, out, folds, col) => { const n = 14, at = (i, j) => { const t = i / n, a = -1.9 + 3.75 * t, y = curve(low, t) + (curve(top, t) - curve(low, t)) * (j / folds), r = rad(y) + (j === folds ? 0.004 : out + (j % 2 ? 0.016 : 0)); return [sin(a) * r, y, cos(a) * r * 0.74] }; for (let i = 0; i < n; i++) for (let j = 0; j < folds; j++) b.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), j % 2 ? col : dim(col, 0.87)) }
  drape([0.5, 0.33, 0.24, 0.34, 0.6], [0.62, 0.54, 0.5, 0.66, 0.84], 0.014, 8, st); drape([0.6, 0.52, 0.5, 0.62, 0.78], [0.64, 0.6, 0.6, 0.76, 0.845], 0.036, 5, robe)
  for (let i = 0; i < 5; i++) b.limb([0.13 + i * 0.013, 0.8 - i * 0.012, 0.03 - i * 0.012], [0.145 + i * 0.016, 0.1 + i * 0.04, 0.045 - i * 0.016], 0.017, 0.021, i % 2 ? robe : dim(robe, 0.8), 4, false)
  // arms: a dish held out in the right hand, a priest's staff in the left
  b.limb([-0.14, 0.77, 0], [-0.215, 0.62, 0.05], 0.046, 0.04, robe, 8, false); b.limb([-0.215, 0.62, 0.05], [-0.2, 0.63, 0.19], 0.034, 0.024, st, 7); b.blob(-0.2, 0.632, 0.215, 0.026, 0.016, 0.03, st, 7); b.at(-0.2, 0.648, 0.225, () => b.lathe([[0, 0], [0.05, 0.008], [0.056, 0.018], [0, 0.01]], 10, S.gilt))
  b.limb([0.21, 0.6, 0.03], [0.225, 0.5, 0.13], 0.036, 0.025, st, 7); b.blob(0.226, 0.49, 0.145, 0.024, 0.024, 0.026, st, 7); b.limb([0.226, 0.4, 0.15], [0.226, 0.66, 0.15], 0.009, 0.009, S.gilt, 5); for (let i = 0; i < 4; i++) { const p = (k) => [0.226 + 0.03 * sin(k * 1.2), 0.69 - 0.03 * cos(k * 1.2), 0.15]; b.limb(p(i), p(i + 1), 0.009, 0.007, S.gilt, 4) }
  // head under the veil
  b.limb([0, 0.81, 0], [0, 0.875, 0.006], 0.036, 0.034, st, 8, false)
  b.at(0, 0.925, 0.012, () => { b.lathe([[0, -0.066], [0.026, -0.058], [0.043, -0.03], [0.05, 0.005], [0.046, 0.04], [0, 0.064]], 10, st); b.box(0, -0.014, 0.05, 0.012, 0.028, 0.016, st, 'flrd'); for (const s of [-1, 1]) { b.box(s * 0.018, 0.005, 0.043, 0.014, 0.006, 0.008, dim(st, 0.45), 'f'); b.box(s * 0.018, 0.016, 0.045, 0.019, 0.004, 0.01, dim(st, 0.7), 'fd') } b.box(0, -0.03, 0.044, 0.02, 0.004, 0.008, dim(st, 0.5), 'f'); for (let i = -3; i <= 3; i++) b.blob(i * 0.0125, 0.038 - abs(i) * 0.003, 0.043 - abs(i) * 0.004, 0.009, 0.011, 0.01, dim(st, 0.75), 5) })
  b.at(0, 0.8, -0.012, () => b.both(() => b.lathe([[0.105, -0.01, 0.8], [0.084, 0.06], [0.07, 0.12], [0.06, 0.165], [0.03, 0.197], [0, 0.2]], 12, robe, 0.92, tau - 0.92)))
}

// ------------------------------------------------------------------------------------------------------------ the room of Mars
function cella(b) {
  const w = D.cellaIn, z1 = D.cellaDoor, z0 = D.chord, y = POD, top = y + D.room, mid = (z0 + z1) / 2, l = (z1 - z0) / 2, r = (D.apse ** 2 + D.apseDeep ** 2) / (2 * D.apseDeep), az = z0 - D.apseDeep + r, a = asin(D.apse / r)
  const one = 4.5, b1 = 0.75, two = 3.7, t1 = y + one, t2 = t1 + b1, t3 = t2 + two, legs = orderOf(one, 0.26), up = orderOf(two, 0.2)
  { // africano frames round pavonazzetto, parted by strips of pavonazzetto with giallo squares where they cross
    const nx = 7, nz = 7, t = 0.2, W = 10.8 / nx, Q = (z1 + 35) / nz
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x0 = -5.4 + i * W, x1 = x0 + W, p = -35 + j * Q, q = p + Q, pale = () => K.marbled(b, 'pavonazzetto', 0.3); K.slab(b, x0 + t, x1 - t, p + t, q - t, y, K.marbled(b, 'africano', 0.35)); K.slab(b, x0 + 2.1 * t, x1 - 2.1 * t, p + 2.1 * t, q - 2.1 * t, y + 0.02, pale()); if (i) K.slab(b, x0 - t, x0 + t, p + t, q - t, y, pale()); if (j) K.slab(b, x0 + t, x1 - t, p - t, p + t, y, pale()); if (i && j) K.slab(b, x0 - t, x0 + t, p - t, p + t, y, S.giallo) }
    for (const s of SIDES) K.slab(b, s > 0 ? 5.4 - t : -5.4, s > 0 ? 5.4 : t - 5.4, -35, z1, y, S.pavonazzetto); K.slab(b, -5.4 + t, 5.4 - t, z1 - t, z1, y, S.pavonazzetto); K.slab(b, -5.4 + t, 5.4 - t, -35, t - 35, y, S.pavonazzetto)
  }
  for (const s of SIDES) {
    K.slab(b, s > 0 ? 5.4 : -w, s > 0 ? w : -5.4, z0, z1, y + 0.17, S.bardiglio); const q = [[s * 5.4, y, z1], [s * 5.4, y, z0], [s * 5.4, y + 0.17, z0], [s * 5.4, y + 0.17, z1]]; b.quad(...(s < 0 ? q : q.reverse()), S.luna)
    const m = faceTo(s * w, mid, (-s * pi) / 2), zs = range(D.inner).map((i) => D.innerFrom - i * D.innerGap)
    const U = (z) => s * (z - mid), niches = zs.slice(1).map((z) => U(z + D.innerGap / 2))
    const holes = niches.flatMap((u) => [[u - 0.5, u + 0.5, y + 1.3, y + 3.6]])
    K.veneer(b, m, -l, l, [[y, y + 1.0, 'africano'], [y + 1.0, y + 1.12, S.luna, 0.06], [y + 1.12, t1, 'giallo'], [t1, t2, S.luna, 0.08], [t2, t3 - 0.1, 'giallo'], [t3 - 0.1, top, S.luna]], { holes, du: 1.8 })
    niches.forEach((u, i) => { K.niche(b, m, u, y + 1.3, 1, 2.3, 0.4, { back: S.serpentine, gable: true }); statue(b, m, u, y + 1.3, -0.18, 1.9, ['lady', 'general', 'toga'][i % 3]); K.framed(b, m, u - 0.62, u + 0.62, t2 + 0.7, t2 + 2.8, S.gilt, i % 2 ? S.porphyry : S.serpentine) })
    for (const z of zs) { b.at(s * D.innerX, y + 0.17, z, () => column(b, { ...legs, h: one - 0.17, shaft: S.pavonazzetto, slim: true, acanthus: S.gilt })); b.at(s * D.innerX, t2, z, () => column(b, { ...up, shaft: S.pavonazzetto, slim: true })); on(b, m, U(z), y, 0, () => K.pilaster(b, { w: 0.5, h: one, out: 0.1, shaft: S.pavonazzetto })); pegasus(b, s * D.innerX - s * 0.02, t1 - 0.34, z, s) }
    b.box(s * D.innerX, t1, mid, 0.62, b1 - 0.16, 2 * l, S.luna, 'lrd'); b.box(s * D.innerX, t2 - 0.16, mid, 0.86, 0.16, 2 * l, S.ivory, 'lrtd'); b.box(s * D.innerX, t3, mid, 0.56, top - t3, 2 * l, S.luna, 'lrd'); b.box(s * D.innerX, t3 + 0.55, mid, 0.86, 0.18, 2 * l, S.gilt, 'lrtd')
    b.quad(...((q) => (s > 0 ? q : q.reverse()))([[s * w, t2 - 0.02, z1], [s * D.innerX, t2 - 0.02, z1], [s * D.innerX, t2 - 0.02, z0], [s * w, t2 - 0.02, z0]].reverse()), S.shade)
    // eagles and standards, given back by the Parthians
    for (const k of [0, 1]) b.at(s * (3.9 + k * 0.55), y + 0.85, -37.35 + k * 0.3, () => standard(b, k + (s > 0 ? 1 : 0)), -s * 0.2)
    b.at(s * 4.7, y, -34.6, () => K.lampStand(b, 2.5)); lamp(b, s * 4.7, y + 2.9, -34.6, 7, 0.9)
  }
  K.coffers(b, under(0, top, 0), -w, w, z0, z1, { nu: 6, nv: 6, deep: 0.45, rim: 0.3, steps: 2, back: S.night })
  // the wall with the door, from within
  const f = faceTo(0, z1, pi); K.veneer(b, f, -w, w, [[y, y + 1.0, 'africano'], [y + 1.0, y + 1.12, S.luna, 0.06], [y + 1.12, top, 'giallo']], { holes: [[-D.door, D.door, y, y + D.doorHigh]], du: 2 }); K.doorway(b, (u, v, h) => f(u, v + y, h), D.door, D.doorHigh, 0.1, { faces: 'f', t: 0.5, lintel: 0.8 })
  // the wall round the apse, its steps, and the apse
  const g = faceTo(0, z0), spring = y + 6.2, ar = D.apse
  for (const e of [-1, 1]) K.veneer(b, g, e < 0 ? -w : ar, e < 0 ? -ar : w, [[y, y + 1.0, 'africano'], [y + 1.0, y + 1.12, S.luna, 0.06], [y + 1.12, spring, 'giallo']], { du: 3 })
  { // over the apse a flat arch as wide as the room allows
    const rise = top - 0.6 - spring, n = 14, Y = (u) => spring + rise * sqrt(max(0, 1 - (u / ar) ** 2)); for (let i = 0; i < n; i++) { const p = -w + (2 * w * i) / n, q = p + (2 * w) / n, k = (u) => (abs(u) >= ar ? spring : Y(u)); b.quad(g(p, k(p), 0), g(q, k(q), 0), g(q, top, 0), g(p, top, 0), S.luna) }
    const N = 14, m = 6, V = (i, j) => { const t = -a + (2 * a * i) / N, k = (j / m) * (pi / 2), px = sin(t) * r, d = az - cos(t) * r - z0, c = cos(k); return [px * (j === m ? 0 : c), spring + rise * sin(k), z0 + d * c] } // the half dome
    for (let i = 0; i < N; i++) for (let j = 0; j < m; j++) b.quad(V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1), (i + j) % 2 ? S.night : S.gilt)
    for (let i = 0; i < 16; i++) { const p = (k) => { const t = pi - (k * pi) / 16; return g(cos(t) * ar, spring + sin(t) * rise, 0.02) }, o = (k) => { const t = pi - (k * pi) / 16; return g(cos(t) * (ar + 0.42), spring + sin(t) * (rise + 0.42), 0.1) }; b.quad(p(i), p(i + 1), o(i + 1), o(i), i % 2 ? S.gilt : S.porphyry) }
  }
  const m = arcIn(0, az, r, 0), ul = a * r
  K.veneer(b, m, -ul, ul, [[y + 0.8, y + 1.7, 'africano'], [y + 1.7, y + 1.84, S.gilt, 0.05], [y + 1.84, spring - 0.5, 'pavonazzetto'], [spring - 0.5, spring, S.luna, 0.14]], { curved: true, du: 0.9 }); for (const u of [-5.2, -3.1, 3.1, 5.2]) on(b, m, u, y + 0.85, 0, () => K.pilaster(b, { w: 0.5, h: spring - 0.5 - y - 0.85, out: 0.12, shaft: S.giallo }))
  for (let i = 0; i < 5; i++) { const z = -35 - i * D.tread, q = y + i * D.step, half = 5.4; b.quad([-half, q, z], [half, q, z], [half, q + D.step, z], [-half, q + D.step, z], dim(0xf0dfae, 0.86)); K.slab(b, -half, half, i < 4 ? z - D.tread : z0 - 0.1, z, q + D.step, b.jit(0xf6e8bd, 0.03)) }
  for (let i = 0; i < 12; i++) { const p = m(-ul + (2 * ul * i) / 12, 0, 0), q = m(-ul + (2 * ul * (i + 1)) / 12, 0, 0); b.tri([0, y + 0.852, z0 + 0.05], [q[0], y + 0.852, q[2]], [p[0], y + 0.852, p[2]], b.jit(0xf0dfae, 0.04)) }
  // Venus, Mars and the deified Caesar on one long base
  b.at(0, y + 0.85, -38.45, () => {
    b.box(0, 0, 0, 6.3, 0.22, 1.9, S.luna); b.box(0, 0.22, 0, 6.0, 0.9, 1.6, S.porphyry); b.box(0, 1.12, 0, 6.25, 0.18, 1.85, S.luna, 'fblrtd'); for (const u of [-2, 0, 2]) K.framed(b, faceTo(u, 0.8), -0.8, 0.8, 0.34, 1.02, S.gilt, S.serpentine, { t: 0.08 })
    const Y = 1.3
    b.at(0, Y, 0, () => { K.figure(b, 'general', { stone: S.luna, robe: S.luna, cloak: 0xa8302c, fine: 2 }); b.at(0, 0.985, -0.005, () => { b.lathe([[0.075, -0.045], [0.07, 0.03], [0, 0.075]], 9, S.gilt); b.box(0, 0.05, -0.015, 0.026, 0.1, 0.17, 0xa8302c, 'fblrt') }); b.blob(0, 0.893, 0.048, 0.04, 0.045, 0.03, dim(S.luna, 0.6), 7); b.at(0.27, 0.02, 0.1, () => b.at(0, 0.2, 0, () => b.lathe([[0.2, 0], [0.16, 0.04], [0, 0.07]], 12, [S.gilt, 0xa8302c]), -0.2, 1, pi / 2 - 0.12)) }, 0, 3.75)
    b.at(-1.95, Y, 0.05, () => K.figure(b, 'lady', { stone: S.luna, robe: S.ivory, cloak: 0x3b7f97, fine: 2 }), 0.16, 3.3); b.at(-1.05, Y, 0.35, () => K.figure(b, 'hero', { stone: S.luna, robe: S.gilt, metal: S.gilt }), 0.3, 1.35)
    b.at(1.95, Y, 0.05, () => { K.figure(b, 'hero', { stone: S.luna, robe: S.ivory, fine: 2 }); for (let i = 0; i < 8; i++) { const t = (i * tau) / 8; b.at(0, 1.13, 0, () => b.relief([[0.012, 0.015], [0, 0.06], [-0.012, 0.015]], 0.02, S.gilt), 0, 1, 0, t) } b.limb([0, 1.0, 0], [0, 1.12, 0], 0.01, 0.01, S.gilt, 4) }, -0.16, 3.4)
  })
}
function pegasus(b, x, y, z, s) { b.at(x, y, z, () => { for (const e of [-1, 1]) b.at(e * 0.2, 0, 0.27, () => { b.limb([0, -0.14, 0], [e * 0.05, 0.1, 0.06], 0.07, 0.05, S.gilt, 4, false); b.limb([e * 0.05, 0.12, 0.04], [e * 0.1, 0.03, 0.16], 0.045, 0.03, S.gilt, 4); b.both(() => b.tri([0, -0.05, 0], [-e * 0.2, 0.22, -0.02], [0, 0.12, 0], S.gilt)) }) }, (-s * pi) / 2) } // winged horses at the corners of the capitals
function standard(b, k) { // a legion's standard: an eagle, or a row of silver discs
  b.box(0, 0, 0, 0.4, 0.12, 0.4, S.luna, 'fblrt'); b.box(0, 0.1, 0, 0.05, 2.9, 0.05, C.wood, 'fblr')
  if (k % 2) { b.at(0, 3.0, 0, () => eagle(b), 0, 0.5); b.box(0, 2.6, 0, 0.5, 0.06, 0.06, S.gilt, 'fblrtd'); b.quad([-0.22, 2.0, 0.04], [0.22, 2.0, 0.04], [0.22, 2.6, 0.04], [-0.22, 2.6, 0.04], 0xa8302c) }
  else { for (const y of [1.6, 1.95, 2.3]) b.at(0, y, 0.03, () => b.lathe([[0.16, 0], [0.1, 0.06], [0, 0.06]], 8, S.gilt), 0, 1, pi / 2); b.box(0, 2.6, 0, 0.6, 0.07, 0.06, S.gilt, 'fblrtd'); b.at(0, 2.75, 0, () => b.lathe([[0.03, 0], [0.09, 0.12], [0, 0.42]], 4, S.gilt)) }
}

// Stands in for `halls`, `colossus` and `cella` while they are not loaded: rear walls closed, temple doors shut.
const shut = (b) => {
  for (const s of SIDES) mirror(b, s, () => {
    const m = faceTo(D.back + 0.03, 0, -pi / 2), d = D.pass
    K.veneer(b, m, D.headL, D.end, [[F, F + 1.1, S.pavonazzetto], [F + 1.1, TOP - 1, S.ivory], [TOP - 1, TOP, S.giallo], [TOP, BEAM, S.ivory]], { du: 99 })
    // the courts behind drawn curtains, between green piers
    for (const q of [D.big, D.small]) { pane(b, m, colZ(q.from - 1) + 0.42, colZ(q.from + q.piers) - 0.42, F, TOP, 0.05, 0x7a2a2c); for (let i = q.from; i < q.from + q.piers; i++) b.box(D.back - 0.1, F, colZ(i), 0.3, D.order, 0.62, S.cipollino, 'fl') }
    // the side door, shut
    const o = (u, v, h) => m(d.z + u, F + v, h); K.framed(b, o, -d.half - 0.4, d.half + 0.4, 0, d.high + 0.6, S.luna, S.bronze, { t: 0.4, h: 0.06 }); for (const e of [-1, 1]) for (const [v0, v1] of [[0.25, 2.1], [2.4, 4.2]]) K.framed(b, o, e * d.half * 0.5 - 0.62, e * d.half * 0.5 + 0.62, v0, v1, dim(S.bronze, 0.62), S.bronze, { t: 0.14, h: 0.12 }); pane(b, o, -0.03, 0.03, 0, d.high, 0.16, dim(S.bronze, 0.4))
    // floor and ceiling in the colours of the real ones
    K.slab(b, D.edge, D.back + 0.1, D.headR, D.end, F - 0.02, S.bardiglio); for (let i = 0; i < 14; i++) for (const k of [0, 1, 2]) K.slab(b, 20.4 + k * 3.05, 22.95 + k * 3.05, colZ(2 * i) + 0.3, colZ(2 * i + 2) - 0.3, F, (i + k) % 2 ? S.giallo : S.africano)
    pane(b, under(0, BEAM, 0), D.col + 0.3, D.back, D.headR, D.end, 0, S.ivory); for (const k of [0, 1, 2]) pane(b, under(0, BEAM, 0), 20.1 + k * 3.2, 22.6 + k * 3.2, D.headR + 0.3, D.end - 0.3, 0.03, 0x8c2f2c)
  })
  pane(b, faceTo(-24.2, D.headL - 0.1), -5.3, 5.3, F, BEAM, 0, 0x2f78a8); pane(b, faceTo(-24.2, D.headL - 0.1), -5.3, 5.3, F, F + 0.7, 0.03, 0xa8302c) // the giant's hall behind its curtain
  for (const s of SIDES) b.at(s * D.door, POD, D.cellaFront - 0.5, () => leaf(b, D.door - 0.005), 0, [-s, 1, 1])
  pane(b, faceTo(0, D.cellaFront - 0.7), -D.door, D.door, POD, POD + D.doorHigh, 0, dim(S.bronze, 0.3))
}
const wallPiece = (w) => ({ w: w.long, d: 1.3, h: D.shared, versions: ['near', 'far'], cell: 0.35, draw: (b) => K.sharedWall(b, { long: w.long, doors: w.doors, high: D.shared }) })
export default {
  id: 'augustus', kind: 'grand', name: 'Forum of Augustus', sub: 'Imperial forums, as it stood about AD 50', notes: [
    { kind: 'known', text: 'Augustus vowed the temple to Mars the Avenger at Philippi in 42 BC, to avenge Julius Caesar. It opened 40 years later, in 2 BC, not quite finished.' },
    { kind: 'likely', text: 'The great wall, 33 metres high or more, kept out fires. Suetonius says the forum is narrow because Augustus did not dare turn out the neighbours; older streets may also explain its crooked line.' },
    { kind: 'known', text: 'Over the columns stood copies of the maidens of the Erechtheion in Athens. Between them hung shields with the heads of Jupiter Ammon and other bearded gods.' },
    { kind: 'known', text: 'Aeneas, carrying his father out of Troy, faced Romulus across the square. Around them stood the kings of Alba and the great men of Rome, each with his deeds carved below.' },
    { kind: 'known', text: 'A giant of 11 to 12 metres, with marble head, hands and feet, stood before a wall painted as a blue curtain. Who it was, perhaps the guardian spirit of Augustus, is debated.' },
    { kind: 'likely', text: 'Of the two smaller half-round courts, one left traces; the other is assumed. The side doors to the forums of Nerva and Trajan belong 50 years and more after this date.' },
    { kind: 'likely', text: 'The temple pediment is known from a carved relief: Mars in the middle, Venus and Fortune beside him, Romulus and Roma, the Palatine hill and the Tiber.' },
    { kind: 'guessed', text: 'The heights of the walks, the temple’s words, the courts’ roofs, the smaller courts’ use and the leaning house. Debated: Caesar’s statue in the temple, and whether the portico columns were yellow.' },
  ],
  pieces: {
    temple: { w: 25, d: 38, h: 23, versions: ['near', 'far'], cell: 0.3, draw: temple },
    court: { w: 81.25, d: 78, h: 18, versions: ['near', 'far'], cell: 0.36, draw: court },
    cliff: { w: 80, d: 17, h: 23, versions: ['near', 'far'], cell: 0.36, draw: cliff },
    ...Object.fromEntries(Object.values(walls).map((w) => [w.piece, wallPiece(w)])),
    halls: { versions: ['near'], cell: 0.36, reach: 10, strength: 0.75, draw: halls },
    colossus: { versions: ['near'], cell: 0.25, reach: 11, strength: 0.75, draw: colossus },
    cella: { versions: ['near'], cell: 0.25, reach: 11, strength: 0.75, draw: cella },
    shut: { versions: ['near'], cell: 0.5, draw: shut },
  },
}
