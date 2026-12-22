// The Curia Julia, the Senate house, as Augustus dedicated it in 29 BC on Caesar's plan. Outside: `body` (side and back walls, rear piers), `front` (front wall, front piers, porch), `roof`, `shut` (doors closed,
// windows dark). Inside: `hall`, `hallfront` (the front wall's inner face), `ceiling`; `sunlight` and `shafts` by day only. All measures come from D in gallery/plan/curia.js.
import { gable, brazier, garland } from '../kit/kit.js'
import { C, dim } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import { D, tierTop, benchAt, platformTop, seats } from '../gallery/plan/curia.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, max } = Math
const { STONE: S, range, faceTo, under, on, pane, skin, lamp, bar, run } = K
const F = D.floor, R = D.room, B = D.body, P = D.porch, W = D.window, T = D.platform, G = D.buttress, DR = D.door, SIDES = [1, -1]
const near = (b) => b.level === 2, mirror = (b, s, fn) => b.at(0, 0, 0, fn, 0, [s, 1, 1])
const STUCCO = [1.1, 1.03, 0.8], MARBLE = S.luna, IVORY = S.ivory, TRAV = S.travertine, BRONZE = 0x7a5630, BRASS = 0x9a6c34, DARK = 0x3a241c, GILT = S.gilt, WOOD = 0x7d452a, GLASS = 0x46565e
const TILE = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c], ROSE = 0xbf5a4c, SKYBLUE = 0x4f7f90, FIELD = 0x47717f
const CEIL = F + R.high, MID = F + D.cornice // the ceiling, and the cornice half way up
const poly = (b, m, pts, h, color) => { for (let i = 1; i < pts.length - 1; i++) b.tri(m(...pts[0], h), m(...pts[i], h), m(...pts[i + 1], h), color) }
const round = (r, n, x = 0, y = 0, q = r) => range(n).map((i) => [x + cos((i * tau) / n) * r, y + sin((i * tau) / n) * q])
const disc = (b, m, u, v, r, color, h = 0.1, n = 12) => on(b, m, u, v, 0, () => b.at(0, 0, 0, () => b.lathe([[r, 0, 0.7], [r * 0.94, h], [r * 0.7, h * 0.75, 0.75], [r * 0.3, h * 0.8], [r * 0.2, h * 1.7], [0, h * 1.9]], n, color), 0, 1, pi / 2))
// ------------------------------------------------------------------------------------------------------------ outside
// Stucco cut to look like big white blocks with deep joints. Near: a dark ground and one flat block after another; further off a plain wall.
function blocks(b, m, u0, u1, v0, v1, { holes = [], course = 1.0, long = 2.4 } = {}) {
  if (!near(b)) return skin(b, m, u0, u1, v0, v1, STUCCO, { holes, du: 99, dv: 99, vary: 0 })
  skin(b, m, u0, u1, v0, v1, dim(STUCCO, 0.7), { holes, du: 99, dv: 99, h: -0.03, vary: 0 })
  const n = Math.round((v1 - v0) / course), d = (v1 - v0) / n, g = 0.035
  for (let i = 0; i < n; i++) {
    const p = v0 + i * d, q = p + d; let spans = [[u0, u1]]
    for (const o of holes) if (o[3] > p + 0.02 && o[2] < q - 0.02) spans = spans.flatMap(([a, c]) => (o[1] <= a || o[0] >= c ? [[a, c]] : [[a, o[0]], [o[1], c]].filter(([x, y]) => y - x > 0.05)))
    for (const [a, c] of spans) { const cuts = [a]; for (let u = u0 + (i % 2 ? long / 2 : long); u < c; u += long) if (u > a + long * 0.25 && u < c - long * 0.25) cuts.push(u); cuts.push(c); for (let k = 0; k < cuts.length - 1; k++) pane(b, m, cuts[k] + (k ? g : 0), cuts[k + 1] - (k < cuts.length - 2 ? g : 0), p + g, q - g, 0, b.jit(STUCCO, 0.03)) }
  }
}
// A pier at a corner of the house, mirrored by the caller: front face at z, reaching back; `marble`: its front wears the slabs of the facade.
function pier(b, z0, z1, marble) {
  const E = D.X - 0.2, w = E - B.x, x = B.x + w / 2, h = G.high, l = (z1 - z0) / 2, zc = (z0 + z1) / 2
  for (const [m, a, f] of [[faceTo(x, z1), w / 2, 1], [faceTo(E, zc, pi / 2), l, 0], [faceTo(x, z0, pi), w / 2, 0]]) {
    const v = marble && f ? D.marble : 0.9
    if (marble && f) slabs(b, m, -a, a, [], 1)
    blocks(b, m, -a, a, v, h, { course: 1.2, long: 2.4 })
    if (b.level) skin(b, m, -a, a, 0, 0.9, TRAV, { h: 0.06, du: 3 })
  }
  // a sloping cap of travertine under a small cornice
  if (b.level) { const c = 0.18; b.box(x, h, zc, w + 2 * c, 0.3, 2 * l + 2 * c, TRAV, 'fbrd') }
  const y = h + (b.level ? 0.3 : 0), c = b.level ? 0.18 : 0, X = E + c, a = z0 - c, e = z1 + c, t = y + 0.95
  b.quad([X, y, e], [X, y, a], [B.x, t, a], [B.x, t, e], TILE[0]); b.tri([B.x, y, e], [X, y, e], [B.x, t, e], STUCCO); b.tri([X, y, a], [B.x, y, a], [B.x, t, a], STUCCO)
}
// The marble foot of the front: tall veined slabs in white frames.
function slabs(b, m, u0, u1, holes, n) {
  if (b.level < 2) skin(b, m, u0, u1, 0, D.marble, MARBLE, { holes, du: 99, dv: 99, vary: 0 }); else skin(b, m, u0, u1, 0.9, D.marble, MARBLE, { holes, du: 2.4, dv: 2.9, vary: 0.02 })
  if (!b.level) { if (n > 1) for (const s of SIDES) for (const [p, q, c] of [[1.25, 4.6, S.bardiglio], [4.95, 8.95, S.pavonazzetto]]) pane(b, m, s > 0 ? DR.half + 1.6 : u0 + 0.3, s > 0 ? u1 - 0.3 : -DR.half - 1.6, p, q, 0.05, c); return }
  for (let i = 0; i < n; i++) {
    const a = u0 + ((u1 - u0) * i) / n + 0.22, c = u0 + ((u1 - u0) * (i + 1)) / n - 0.22
    for (const [p, q, k] of [[1.25, 4.6, 0], [4.95, 8.95, 1]]) if (!holes.some((o) => a < o[1] + 0.5 && c > o[0] - 0.5 && p < o[3] + 0.7)) if (b.level < 2) pane(b, m, a, c, p, q, 0.05, S[k ? 'pavonazzetto' : 'bardiglio']); else K.framed(b, m, a, c, p, q, dim(IVORY, 0.9), K.marbled(b, k ? 'pavonazzetto' : 'bardiglio', 0.3, 0.03), { t: 0.12, h: 0.03 })
  }
}
function body(b) {
  const mid = (B.back + R.front) / 2, l = (R.front - B.back) / 2, H = B.eave
  for (const s of SIDES) mirror(b, s, () => {
    const m = faceTo(B.x, mid, pi / 2), rear = [l - G.deep, l + 1, -1, G.high], front = [-l - 1, -l + G.deep - (B.front - G.set - R.front), -1, G.high]
    blocks(b, m, -l, l, 0.9, H, { course: 1.2, long: 2.6, holes: b.level === 2 ? [rear, front] : [] })
    if (near(b)) skin(b, m, -l, -l + G.deep - (B.front - G.set - R.front), 0.9, G.high, STUCCO, { du: 9, dv: 4 }) // behind the front pier: seen only while the front is faded
    if (b.level) skin(b, m, -l, l, 0, 0.9, TRAV, { h: 0.06, du: 3 }); else pane(b, m, -l, l, 0, 0.9, 0, TRAV)
    pier(b, B.back, B.back + G.deep, false)
    if (b.level) { K.slab(b, R.x, B.x, B.back, R.front, H, dim(TRAV, 0.75)); pane(b, faceTo(R.x, mid, -pi / 2), -l + 1, l, CEIL, H, 0, dim(STUCCO, 0.8)); pane(b, faceTo((R.x + B.x) / 2, R.front), (R.x - B.x) / 2, (B.x - R.x) / 2, 0, H, 0, dim(STUCCO, 0.85)) } // the last one shows only while the front is faded
  })
  const m = faceTo(0, B.back, pi), q = D.rear, holes = SIDES.map((s) => [s * q.x - q.half, s * q.x + q.half, F, F + q.high])
  blocks(b, m, -B.x, B.x, 0.9, H, { course: 1.2, long: 2.6 }); pane(b, m, -B.x, B.x, 0, 0.9, b.level ? 0.06 : 0, TRAV)
  if (b.level) for (const [a, c, p, t] of holes) { backDoor(b, (u, v, h) => m(u, v, h + 0.06), a, c, p, t); bar(b, m, a - 0.36, p - 0.1, c + 0.36, p - 0.1, 0.2, 0.34, TRAV) }
  if (b.level) K.slab(b, -R.x, R.x, B.back, R.back, H, dim(TRAV, 0.75))
}
function backDoor(b, m, a, c, p, t) { // two shut leaves of bronze-studded wood in a stone frame
  const u = (a + c) / 2, w = (c - a) / 2
  pane(b, m, a, c, p, t, 0.05, WOOD); if (near(b)) { pane(b, m, u - 0.03, u + 0.03, p, t, 0.075, DARK); for (const s of SIDES) for (const [y, z] of [[0.08, 0.36], [0.42, 0.66], [0.72, 0.94]]) K.framed(b, m, u + s * w * 0.5 - w * 0.36, u + s * w * 0.5 + w * 0.36, p + (t - p) * y, p + (t - p) * z, dim(WOOD, 0.62), dim(WOOD, 1.12), { t: 0.09, h: 0.075 }); for (const s of SIDES) disc(b, (x, y, h) => m(x, y, h + 0.07), u + s * 0.24, p + 1.5, 0.12, BRASS, 0.04, 8) }
  for (const s of SIDES) bar(b, m, u + s * (w + 0.18), p - 0.1, u + s * (w + 0.18), t, 0.36, 0.14, MARBLE)
  bar(b, m, a - 0.36, t + 0.2, c + 0.36, t + 0.2, 0.4, 0.15, MARBLE); bar(b, m, a - 0.5, t + 0.5, c + 0.5, t + 0.5, 0.2, 0.3, IVORY)
}
function front(b) {
  const m = faceTo(0, B.front), H = B.eave, door = [-DR.half, DR.half, 0, F + DR.high], r = W.half, e = r + 0.42, rows = (H - D.marble) / 10, low = D.marble + rows, top = D.marble + 7 * rows
  const wins = W.at.map((c) => [c - e, c + e, low, top])
  slabs(b, m, -B.x, B.x, b.level ? [door] : [], 9)
  if (b.level) skin(b, m, -B.x, B.x, 0, 0.9, TRAV, { h: 0.05, du: 5, holes: [door] })
  blocks(b, m, -B.x, B.x, D.marble, H, { course: 1.04, long: 2.3, holes: b.level ? wins : [] })
  if (b.level) run(b, m, -B.x, B.x, [[0, D.marble - 0.3, 0.7], [0.1, D.marble - 0.24], [0.1, D.marble], [0.34, D.marble + 0.1, 0.8], [0.34, D.marble + 0.32], [0, D.marble + 0.42]], [IVORY, MARBLE, IVORY, MARBLE, TRAV], { step: 7 })
  for (const c of W.at) {
    const q = (u, v, h) => m(u + c, v, h)
    if (!b.level) { poly(b, q, [[-r, W.sill], [r, W.sill], [r, W.spring], [r * 0.6, W.spring + r * 0.85], [-r * 0.6, W.spring + r * 0.85], [-r, W.spring]], 0.04, GLASS); continue }
    for (const s of SIDES) pane(b, q, s < 0 ? -e : r, s < 0 ? -r : e, W.sill, W.spring, 0, STUCCO)
    pane(b, q, -e, e, low, W.sill, 0, STUCCO); K.overArch(b, q, r, W.spring, e, top, STUCCO, { n: 12 }); K.wedges(b, q, r, 0.4, W.spring, TRAV, { n: 11, h: 0.1, other: dim(TRAV, 0.9) })
    for (const s of SIDES) bar(b, q, s * (r + 0.2), W.sill, s * (r + 0.2), W.spring, 0.4, 0.1, TRAV)
    bar(b, q, -e - 0.15, W.sill - 0.12, e + 0.15, W.sill - 0.12, 0.26, 0.3, TRAV)
    K.archWay(b, (u, v, h) => q(u, v + W.sill, h), r, W.spring - W.sill, 0.6, IVORY, IVORY, 8); b.quad(q(-r, W.sill, 0), q(r, W.sill, 0), q(r, W.sill, -0.6), q(-r, W.sill, -0.6), IVORY)
    grille(b, (u, v, h) => q(u, v, h - 0.5), 1)
  }
  for (const s of SIDES) mirror(b, s, () => {
    const z = (R.front + B.front) / 2, l = (B.front - R.front) / 2
    pane(b, faceTo(B.x, z, pi / 2), -l, l, b.level ? G.high : 0, H, 0, STUCCO)
    pane(b, faceTo(B.x, B.front - G.set / 2, pi / 2), -G.set / 2, G.set / 2, 0, G.high + 1.3, 0, STUCCO) // the front wall stands a little proud of the pier
    pier(b, B.front - G.set - G.deep, B.front - G.set, true)
    if (b.level) K.slab(b, 0, B.x, R.front, B.front, H, dim(TRAV, 0.75))
    if (b.level) pane(b, faceTo(0, R.front, pi), -B.x, 0, CEIL, H, 0, dim(STUCCO, 0.8))
  })
  if (b.level) K.doorway(b, (u, v, h) => m(u, v + F, h), DR.half, DR.high, B.front - R.front, { faces: 'f', t: 0.44, lintel: 0.62, sill: S.bardiglio })
  porch(b)
}
function grille(b, q, side) { // bronze bars before the panes; side 1 from outside, -1 from inside
  const r = W.half, n = 4
  if (side > 0) { pane(b, q, -r, r, W.sill, W.spring, -0.06, GLASS); poly(b, q, [[-r, W.spring], [r, W.spring], ...range(7).slice(1).map((i) => [cos((i * pi) / 7) * r, W.spring + sin((i * pi) / 7) * r])], -0.06, GLASS) }
  if (b.level < 2) return
  for (let i = 1; i < n; i++) { const u = -r + (2 * r * i) / n; pane(b, q, u - 0.045, u + 0.045, W.sill, W.spring + sqrt(r * r - u * u), 0, BRASS) }
  for (const v of [0.18, 0.4, 0.62, 0.8]) { const y = W.sill + (W.spring + r - W.sill) * v, w = y > W.spring ? sqrt(max(0, r * r - (y - W.spring) ** 2)) : r; pane(b, q, -w, w, y - 0.045, y + 0.045, 0.012, BRASS) }
}
function porch(b) {
  const top = F + P.high, zf = P.z + 0.42, X = P.x - 0.25, N = near(b)
  // floor and steps
  if (b.level) K.paving(b, { x0: -P.x, x1: P.x, z0: B.front, z1: P.edge, y: F, nx: N ? 12 : 1, nz: N ? 2 : 1, color: () => b.jit(TRAV, 0.05) }); else K.slab(b, -P.x, P.x, B.front, P.edge, F, TRAV)
  if (b.level) for (let i = 0; i < D.steps; i++) { const z = P.edge + D.tread * i, y = F - D.step * (i + 1); pane(b, faceTo(0, z), -P.x, P.x, y, y + D.step, 0, dim(TRAV, 0.82)); if (i < D.steps - 1) K.slab(b, -P.x, P.x, z, z + D.tread, y, b.jit(TRAV, 0.03)) }
  else b.quad([-P.x, 0, D.stepFoot], [P.x, 0, D.stepFoot], [P.x, F, P.edge], [-P.x, F, P.edge], TRAV)
  for (const s of SIDES) mirror(b, s, () => {
    const x = P.x + P.cheek / 2, z = (B.front + D.stepFoot) / 2, d = D.stepFoot - B.front
    b.box(x, 0, z, P.cheek, 1.05, d, IVORY, b.level ? 'flr' : 'fr'); b.box(x, 1.05, z, P.cheek + 0.12, 0.16, d + 0.12, MARBLE, b.level ? 'flrt' : 'frt')
    if (N) b.at(x, 1.21, D.stepFoot - 0.42, () => brazier(b, 0.62))
  })
  if (N) for (const s of SIDES) lamp(b, s * (P.x + P.cheek / 2), 2.4, D.stepFoot - 0.42, 5, 0.9)
  // four columns, and flat ones on the wall behind them
  const o = { h: P.high, r: P.r, base: P.r * 0.95, cap: P.r * 1.15, style: 'ionic', fluted: true, sides: 9 }
  for (const x of P.cols) { b.at(x, F, P.z, () => K.column(b, o)); if (N) b.at(x, F, B.front + 0.03, () => K.pilaster(b, { w: 0.74, h: P.high, out: 0.14, cap: 0.45, base: 0.36 })) }
  // beam with a smooth band for the name, gutter, ceiling, tiled roof leaning on the wall
  const k = P.beam, prof = b.level ? [[0, top, 0.75], [0, top + 0.2], [0.05, top + 0.22], [0.05, top + 0.76], [0.14, top + 0.8, 0.75], [0.4, top + 0.86, 0.75], [0.4, top + k], [0.48, top + k + 0.1], [0.3, top + k + 0.12]] : [[0, top, 0.8], [0.03, top + 0.78], [0.45, top + 0.86], [0.45, top + k + 0.1]]
  const col = b.level ? [IVORY, MARBLE, MARBLE, IVORY, IVORY, MARBLE, GILT, MARBLE] : MARBLE, l = (zf - B.front) / 2
  b.frame(prof, -X, X, B.front, zf, col, 6, 'flr')
  if (N) { K.teeth(b, faceTo(0, zf), -X, X, top + 0.08, 0.95, { teeth: 0.46, out: 0.36 }); K.coffers(b, under(0, top, 0), -X, X, B.front, zf, { nu: 11, nv: 2, deep: 0.22, rim: 0.16, back: SKYBLUE }) }
  else pane(b, under(0, top, 0), -X, X, B.front, zf, 0, IVORY)
  const y0 = top + k + 0.1, y1 = P.top + 0.2, z0 = zf + 0.42, z1 = B.front, x = X + 0.42, map = (u, s, h) => [-x + 2 * x * u, y0 + (y1 - y0) * s + h, z0 + (z1 - z0) * s]
  if (N) b.tiles(map, 22, 3, TILE, { cover: 0.4, high: 0.11 }); else b.quad(map(0, 0, 0), map(1, 0, 0), map(1, 1, 0), map(0, 1, 0), TILE[2])
  for (const s of SIDES) mirror(b, s, () => b.both(() => b.tri([x - 0.03, y0 - 0.12, z0], [x - 0.03, y0 - 0.12, z1], [x - 0.03, y1 - 0.02, z1], IVORY)))
  if (N) for (const s of SIDES) { // lamps on long bronze arms
    const x = s * 3.42, y = F + 3.35, z = B.front; K.torch(b, x, y, z + 0.32, 0, { power: 5, halo: 0.8 })
    b.box(x, y - 0.95, z + 0.05, 0.2, 0.7, 0.1, BRASS, 'flrtd'); b.limb([x, y - 0.8, z + 0.1], [x, y - 0.62, z + 0.52], 0.045, 0.04, BRASS, 5); b.limb([x, y - 0.62, z + 0.52], [x, y - 0.1, z + 0.72], 0.04, 0.05, BRASS, 5); b.limb([x, y - 0.3, z + 0.1], [x, y - 0.1, z + 0.7], 0.03, 0.03, BRASS, 4)
  }
  if (b.level) { // the whitened notice board
    const m = faceTo(-5.35, B.front), y = F + 1.25; bar(b, m, -1.2, y + 0.8, 1.2, y + 0.8, 1.75, 0.13, WOOD); pane(b, m, -1.06, 1.06, y + 0.07, y + 1.53, 0.15, [1.12, 1.08, 0.94]); bar(b, m, -1.35, y + 1.74, 1.35, y + 1.74, 0.16, 0.26, dim(WOOD, 0.8))
    if (N) for (const [c, w] of [[-0.53, 0.8], [0.53, 0.8]]) for (let i = 0; i < 5; i++) pane(b, m, c - w / 2, c + w / 2 - (i === 4 ? 0.35 : (i % 2) * 0.09), y + 0.2 + i * 0.16, y + 0.26 + i * 0.16, 0.17, 0x6b4a3c)
  }
}
function roof(b) {
  const y = B.eave, X = B.x, sl = B.slope, zb = B.back, zf = B.front, o = 1.02
  // the cornice on its consoles, right round and up the gables
  const prof = b.level ? [[0, y - 1.15, 0.7], [0.14, y - 1.08], [0.14, y - 0.72, 0.6], [0.82, y - 0.62, 0.6], [0.82, y - 0.3], [0.98, y - 0.14], [0.98, y], [0, y + 0.02]] : [[0, y - 1.0, 0.8], [0.9, y - 0.6, 0.75], [0.98, y], [0, y + 0.02]]
  b.frame(prof, -X, X, zb, zf, b.level ? [IVORY, IVORY, TRAV, MARBLE, MARBLE, IVORY, dim(TRAV, 0.9)] : MARBLE, 9)
  if (near(b)) for (const [m, l, f] of [[faceTo(0, zf), X, 1], [faceTo(X, (zb + zf) / 2, pi / 2), (zf - zb) / 2], [faceTo(-X, (zb + zf) / 2, -pi / 2), (zf - zb) / 2], [faceTo(0, zb, pi), X]]) { const n = f ? 22 : 16; for (let i = 0; i < n; i++) { const u = -l + ((i + 0.5) * 2 * l) / n; b.quad(m(u - 0.15, y - 1.02, 0.3), m(u + 0.15, y - 1.02, 0.3), m(u + 0.15, y - 0.64, 0.72), m(u - 0.15, y - 0.64, 0.72), TRAV); b.quad(m(u - 0.15, y - 1.02, 0.14), m(u + 0.15, y - 1.02, 0.14), m(u + 0.15, y - 1.02, 0.3), m(u - 0.15, y - 1.02, 0.3), dim(TRAV, 0.6)); for (const s of SIDES) { const q = [m(u + s * 0.15, y - 1.02, 0.14), m(u + s * 0.15, y - 1.02, 0.3), m(u + s * 0.15, y - 0.64, 0.72), m(u + s * 0.15, y - 0.64, 0.14)]; b.quad(...(s < 0 ? q : q.reverse()), dim(TRAV, 0.8)) } } }
  const rake = [[0.12, y - 0.52, 0.65], [0.28, y - 0.46], [0.28, y - 0.2, 0.6], [0.84, y - 0.14, 0.7], [0.84, y + 0.06], [1.0, y + 0.18], [1.0, y + 0.3], [0.76, y + 0.32]]
  if (near(b)) gable(b, { X, Z0: zb, Z1: zf, slope: sl, rake, colors: [IVORY, IVORY, TRAV, MARBLE, MARBLE, GILT, MARBLE], ledge: y, field: FIELD, fieldOut: 0.02, fieldTop: y - 0.5, eave: { y: y - 0.02, inset: 0.96 }, roofY: y + 0.14, cols: 20, rows: 7, back: 7, ridge: 14, shades: TILE, dentil: { out: 0.32, y: y - 0.44, pitch: 0.86, size: 0.28, h: 0.24, color: TRAV }, steps: 4, cover: 0.42 })
  else {
    const Y = (q) => y + 0.24 + sl * (X + o - q), a = zb - o, c = zf + o
    for (const [z, s] of [[zf + 0.05, 1], [zb - 0.05, -1]]) b.at(0, 0, z, () => b.tri([-X - 0.6, y, 0], [X + 0.6, y, 0], [0, Y(0) - 0.4, 0], FIELD), s > 0 ? 0 : pi)
    for (const s of SIDES) mirror(b, s, () => {
      const n = b.level ? 13 : 4; for (let i = 0; i < n; i++) { const p = c + ((a - c) * i) / n, q = c + ((a - c) * (i + 1)) / n; b.quad([X + o, Y(X + o), p], [X + o, Y(X + o), q], [0, Y(0), q], [0, Y(0), p], b.level ? dim(TILE[2], i % 2 ? 0.92 : 1.05) : TILE[i % 2 ? 2 : 3]) }
      for (const [z, f] of [[c, 1], [a, -1]]) { const q = [[0, Y(0) - 0.62, z], [X + o, y, z], [X + o, Y(X + o), z], [0, Y(0), z]]; b.quad(...(f > 0 ? q : q.reverse()), MARBLE) }
      b.quad([X + o, y - 0.1, c], [X + o, y - 0.1, a], [X + o, Y(X + o), a], [X + o, Y(X + o), c], MARBLE)
      for (const [z, f] of [[c, 1], [a, -1]]) { const w = f > 0 ? zf : zb, q = [[0, Y(0) - 0.62, w], [X + o, y, w], [X + o, y, z], [0, Y(0) - 0.62, z]]; b.quad(...(f > 0 ? q : q.reverse()), dim(IVORY, 0.7)) }
    })
  }
  // the gable's picture, as on Augustus's coin: somebody seated between two animals
  if (b.level) b.at(0, y + 0.06, zf + 0.1, () => gablePicture(b)); else { const m = faceTo(0, zf + 0.12); const c = dim(IVORY, 0.92); poly(b, m, [[-0.75, y], [0.75, y], [0.6, y + 1.9], [0, y + 2.9], [-0.6, y + 1.9]], 0, c); for (const s of SIDES) poly(b, m, [[s * 3 - 1.1, y], [s * 3 + 1.1, y], [s * 3 + 1.2, y + 0.9], [s * 3 - s * 0.9, y + 1.6], [s * 3 - 1.2, y + 0.9]].slice(0, 5), 0, c) }
  // on the roof, from the same coin: Victory on her globe, an armed figure at each end
  const ridge = y + 0.3 + sl * (X + 0.96)
  b.at(0, ridge, zf + 0.35, () => { b.box(0, -0.35, 0, 1.0, 0.6, 1.0, MARBLE, 'fblrt'); b.blob(0, 0.72, 0, 0.5, 0.5, 0.5, SKYBLUE, near(b) ? 10 : b.level ? 6 : 4); b.at(0, 1.2, 0, () => victory(b, near(b) ? 1 : 0), 0, 2.7) })
  for (const s of SIDES) b.at(s * (X + 0.35), y + 0.3, zf + 0.35, () => { b.box(0, -0.2, 0, 0.9, 0.7, 0.9, MARBLE, 'fblrt'); b.at(0, 0.5, 0, () => K.figure(b, 'general', { stone: BRASS, robe: BRASS, cloak: dim(BRASS, 0.85), metal: GILT, leather: BRONZE, fine: 0.5 }), 0, [-s * 2.3, 2.3, 2.3]) })
}
function gablePicture(b) {
  const g = IVORY, q = MARBLE
  b.at(0, 0, 0.12, () => { // on a high-backed throne, wrapped in a cloak, a staff in one hand
    b.box(0, 0, 0, 1.7, 0.18, 0.75, q, 'flrt'); b.box(0, 0.18, -0.05, 1.45, 0.95, 0.35, g, 'flr'); b.box(0, 1.13, -0.1, 1.35, 1.35, 0.14, g, 'flrt'); for (const s of SIDES) b.blob(s * 0.66, 2.55, -0.08, 0.13, 0.13, 0.13, GILT, 6)
    b.at(0, 0.18, 0.28, () => b.lathe([[0.52, 0, 0.7], [0.46, 0.5], [0.5, 1.0], [0.3, 1.18]], 9, [q, g, q]), 0, [1, 1, 0.62]); b.blob(0, 1.72, 0.12, 0.4, 0.62, 0.28, q, 8); b.limb([-0.42, 1.3, 0.42], [0.3, 2.2, 0.2], 0.13, 0.1, GILT, 5); b.blob(0, 2.62, 0.18, 0.22, 0.28, 0.23, q, 8); b.blob(0, 2.74, 0.1, 0.25, 0.22, 0.24, dim(GILT, 0.8), 7)
    for (const s of SIDES) b.limb([s * 0.36, 2.1, 0.15], [s * 0.7, 1.6, 0.4], 0.12, 0.09, q, 5); b.limb([0.74, 0.18, 0.45], [0.74, 2.95, 0.45], 0.045, 0.045, GILT, 4)
  })
  for (const s of SIDES) b.at(s * 3.1, 0, 0.16, () => { // a lion walking towards the throne
    b.blob(0, 0.95, 0, 0.98, 0.38, 0.26, g, 8); b.blob(-0.92, 1.28, 0.08, 0.42, 0.46, 0.3, dim(GILT, 0.95), 8); b.blob(-1.14, 1.3, 0.24, 0.24, 0.26, 0.24, g, 6)
    for (const [x, t] of [[-0.7, -0.14], [-0.35, 0.14], [0.45, -0.12], [0.78, 0.16]]) b.limb([x, 0.85, 0.05], [x + t, 0, 0.08], 0.15, 0.1, g, 5, false)
    b.limb([0.95, 1.05, 0], [1.6, 0.72, 0.03], 0.06, 0.05, g, 4)
  }, 0, [s, 1, 1])
}
// One raised wing, the right-hand one, the shoulder at the origin: a strong front edge and long feathers behind it.
function wing(b, fine) {
  const lead = [[0, 0.02], [0.13, 0.2], [0.24, 0.33], [0.3, 0.56]], tips = [[0.06, -0.2], [0.17, -0.2], [0.27, -0.1], [0.35, 0.04], [0.4, 0.2], [0.42, 0.38], [0.39, 0.56]]
  const L = (t) => { const x = t * 3, i = Math.min(2, Math.floor(x)), f = x - i; return [lead[i][0] + (lead[i + 1][0] - lead[i][0]) * f, lead[i][1] + (lead[i + 1][1] - lead[i][1]) * f] }, n = tips.length
  b.both(() => {
    if (!fine) { b.quad([0, 0.02, 0], [...tips[1], -0.02], [...tips[4], -0.04], [...lead[2], 0], GILT); b.tri([...lead[2], 0], [...tips[4], -0.04], [...lead[3], -0.03], GILT); return }
    for (let i = 0; i < n; i++) { const p = L(i / n), q = L((i + 1) / n), t = tips[i], z = -0.012 * (i % 2), c = i % 2 ? dim(GILT, 0.8) : GILT, w = 0.034, d = [t[0] - p[0], t[1] - p[1]], l = Math.hypot(...d), x = (-d[1] / l) * w, y = (d[0] / l) * w, k = 0.8; b.quad([...p, z + 0.012], [p[0] + d[0] * k - x, p[1] + d[1] * k - y, z], [p[0] + d[0] * k + x, p[1] + d[1] * k + y, z], [...q, z + 0.012], c); b.tri([p[0] + d[0] * k - x, p[1] + d[1] * k - y, z], [...t, z], [p[0] + d[0] * k + x, p[1] + d[1] * k + y, z], c) }
  })
  if (fine) for (let i = 0; i < 3; i++) b.limb([...lead[i], 0.012], [...lead[i + 1], 0.012], 0.034 - i * 0.007, 0.028 - i * 0.008, GILT, 4, i === 2)
}
// Victory, 1 tall, gilded, wings up, a wreath held out and a standard in the other hand, as on the coin.
function victory(b, fine = 1) {
  K.figure(b, 'lady', { stone: GILT, robe: GILT, cloak: dim(GILT, 0.84), metal: GILT, fine: fine > 1 ? 2 : fine ? 1 : 0.5 })
  for (const s of SIDES) b.at(s * 0.05, 0.72, -0.07, () => wing(b, fine), s * 0.42, [s, 1, 1])
  if (!b.level || !fine) return
  b.at(0.235, 0.7, 0.19, () => b.both(() => { const n = fine > 1 ? 12 : 8; for (let i = 0; i < n; i++) { const p = (i * tau) / n, q = ((i + 1.25) * tau) / n; b.quad([cos(p) * 0.07, sin(p) * 0.07, 0], [cos(p) * 0.12, sin(p) * 0.12, 0.01], [cos(q) * 0.125, sin(q) * 0.125, 0.02], [cos(q) * 0.08, sin(q) * 0.08, 0.01], i % 2 ? 0x8f9a3a : 0x6f8a3c) } }))
  // a cavalry standard: a red cloth with a gilt fringe hanging from a crossbar
  b.limb([-0.25, 0.3, 0.17], [-0.31, 1.3, 0.12], 0.013, 0.012, GILT, 4); b.box(-0.303, 1.17, 0.12, 0.33, 0.022, 0.022, GILT, 'fblrtd'); b.at(-0.312, 1.3, 0.12, () => b.lathe([[0.028, 0], [0, 0.09]], 4, GILT))
  b.both(() => { for (const [x, X, z, Z, k] of [[-0.455, -0.355, 0.135, 0.15, 1], [-0.355, -0.25, 0.15, 0.135, 0.86], [-0.25, -0.15, 0.135, 0.15, 1]]) { b.quad([x, 0.94, z], [X, 0.94, Z], [X, 1.17, 0.135], [x, 1.17, 0.135], dim(C.red, k)); b.quad([x, 0.9, z], [X, 0.9, Z], [X, 0.94, Z], [x, 0.94, z], GILT) } })
}
// ------------------------------------------------------------------------------------------------------------ inside
// One wall in two storeys: a dark foot, coloured slabs between flat columns, a frieze, Vitruvius's cornice at half height, plain panels with gilt shields above, and the crown under the ceiling.
function wall(b, m, u0, u1, cuts, { holes = [], doors = holes, high = cuts, skipLow = () => false, skipHigh = () => false } = {}) {
  const foot = 1.58, cap = MID - 0.95, top = MID + 0.42, crown = CEIL - 0.95, HUE = [['giallo', 'porphyry'], ['pavonazzetto', 'serpentine']]
  skin(b, m, u0, u1, F, foot, () => K.marbled(b, 'africano', 0.4, 0.03), { holes, du: 1.7, dv: 9 })
  skin(b, m, u0, u1, foot, cap, MARBLE, { holes, du: 3.5, dv: 3.5 }); skin(b, m, u0, u1, cap, MID, S.porphyry, { du: 3.5, h: 0.0 }); skin(b, m, u0, u1, top, crown, IVORY, { holes, du: 3.5, dv: 2.6, vary: 0.025 })
  let spans = [[u0, u1]]; for (const o of doors) if (o[2] < foot) spans = spans.flatMap(([a, c]) => (o[1] <= a || o[0] >= c ? [[a, c]] : [[a, o[0] - 0.36], [o[1] + 0.36, c]])) // the foot's moulding stops at the doors
  for (const [a, c] of spans) run(b, m, a, c, [[0, foot - 0.06, 0.8], [0.09, foot], [0.09, foot + 0.1], [0, foot + 0.16]], [IVORY, MARBLE, IVORY], { step: 9, ends: 'lr' })
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i] + 0.52, c = cuts[i + 1] - 0.52, [p, q] = HUE[i % 2], u = (a + c) / 2
    if (c - a < 0.7) continue
    if (!skipLow(u)) {
      K.framed(b, m, a, c, 2.0, 6.2, dim(q === 'porphyry' ? S.serpentine : S.porphyry, 1), K.marbled(b, p, 0.25, 0.03), { t: 0.13 })
      K.framed(b, m, a, c, 6.5, cap - 0.22, dim(IVORY, 0.86), S[q], { t: 0.1 }); if (c - a > 1.6) { const y = (6.5 + cap - 0.22) / 2; poly(b, (x, v, h) => m(x + u, v + y, h), round(0.72, 14), 0.085, K.marbled(b, p, 0.3, 0.02)) }
    }
  }
  for (let i = 0; i < high.length - 1; i++) {
    const a = high[i] + 0.52, c = high[i + 1] - 0.52, u = (a + c) / 2
    if (c - a >= 0.7 && !skipHigh(u)) {
      const y0 = top + 0.75, y1 = crown - 0.7
      for (const [x, v, x2, v2] of [[a, y0, c, y0], [a, y1, c, y1], [a, y0, a, y1], [c, y0, c, y1]]) bar(b, m, x - (v === v2 ? 0.07 : 0), v, x2 + (v === v2 ? 0.07 : 0), v2, 0.14, 0.05, 0xd9a55a)
      if (c - a > 1.6) disc(b, m, u, (y0 + y1) / 2, 0.86, i % 2 ? [BRASS, GILT, ROSE, GILT, GILT] : [BRASS, GILT, SKYBLUE, GILT, GILT], 0.16, 14)
    }
  }
  for (const c of cuts) on(b, m, c, foot + 0.1, 0, () => K.pilaster(b, { w: 0.62, h: cap - foot - 0.1, out: 0.16, shaft: S.cipollino, white: MARBLE, base: 0.34, cap: 0.72 }))
  for (const c of high) on(b, m, c, top, 0, () => K.pilaster(b, { w: 0.5, h: crown - top, out: 0.1, shaft: MARBLE, white: IVORY, base: 0.25, cap: 0.5, flutes: 2 }))
  K.swags(b, m, u0 + 0.1, u1 - 0.1, cap + 0.08, MID - cap - 0.16, { wide: 1.7, color: GILT, disc: GILT, h: 0.04 })
  run(b, m, u0, u1, [[0.04, MID - 0.06, 0.7], [0.12, MID], [0.12, MID + 0.1, 0.65], [0.5, MID + 0.18, 0.7], [0.5, MID + 0.32], [0.56, MID + 0.4], [0, MID + 0.43]], [MARBLE, IVORY, IVORY, MARBLE, GILT, MARBLE], { step: 4 })
  K.teeth(b, m, u0, u1, MID - 0.62, 0.95, { teeth: 0.5, out: 0.42 })
  run(b, m, u0, u1, [[0.02, crown, 0.75], [0.1, crown + 0.08], [0.1, crown + 0.3], [0.2, crown + 0.36, 0.65], [0.6, crown + 0.6, 0.7], [0.6, crown + 0.78], [0.72, CEIL]], [IVORY, SKYBLUE, IVORY, MARBLE, MARBLE, GILT], { step: 4 })
}
const Z0 = R.back, Z1 = R.front, MZ = (Z0 + Z1) / 2, LZ = (Z1 - Z0) / 2
function hall(b) {
  floorOf(b); benches(b); platform(b)
  const bays = range(8).map((i) => -LZ + 0.4 + (i * (2 * LZ - 0.8)) / 7)
  for (const s of SIDES) wall(b, faceTo(s * R.x, MZ, (-s * pi) / 2), -LZ, LZ, bays)
  // the far wall: a door and a famous picture on each side, Victory in the middle, the golden shield over her
  const m = faceTo(0, Z0), q = D.rear
  wall(b, m, -R.x, R.x, [-8.4, -7.05, -2.45, 2.45, 7.05, 8.4], { doors: SIDES.map((s) => [s * q.x - q.half, s * q.x + q.half, F, F + q.high]), skipLow: (u) => abs(u) < 7, skipHigh: (u) => abs(u) < 2 })
  for (const s of SIDES) { backDoor(b, (u, v, h) => m(u, v, h + 0.03), s * q.x - q.half, s * q.x + q.half, F, F + q.high); pane(b, m, s * q.x - 1.95, s * q.x + 1.95, 5.05, 8.5, 0.05, GILT); on(b, m, s * q.x, 6.77, 0.05, () => (s < 0 ? eaglePicture(b) : nemea(b))) }
  K.framed(b, m, -1.95, 1.95, 2.0, 8.5, S.giallo, 0x8c2f35, { t: 0.2 })
  shield(b, m)
  for (const [x, z] of D.stands) { b.at(x, F, z, () => K.lampStand(b, 2.5)); lamp(b, x, F + 2.9, z, 7, 1) }
}
function shield(b, m) { // the golden shield the Senate gave Augustus in 27 BC, its four virtues written on it (the words are a sign in the plan)
  const y = MID + 4.1; on(b, m, 0, y, 0, () => b.at(0, 0, 0, () => b.lathe([[1.62, 0, 0.7], [1.6, 0.16], [1.4, 0.24], [1.34, 0.12, 0.7], [0, 0.15]], 28, [dim(GILT, 0.8), GILT, dim(GILT, 0.7), GILT]), 0, 1, pi / 2))
  for (let i = 0; i < 16; i++) { const a = (i * tau) / 16; on(b, m, cos(a) * 1.5, y + sin(a) * 1.5, 0.2, () => b.relief(round(0.07, 6), 0.07, MARBLE)) }
}
function floorOf(b) {
  const A = D.aisle, bed = 0x8d7a66, w = 0.36
  // the aisle: big squares of yellow and purple-veined marble, each with a lozenge of the other, between dark edges
  const n = 3, x0 = -A + w, side = (2 * (A - w)) / n, zf = D.to, zb = T.front + 2 * D.tread, m = Math.round((zf - zb) / side), d = (zf - zb) / m, tone = (i, j) => ((i + j) % 2 ? 'giallo' : 'pavonazzetto')
  K.paving(b, { x0, x1: -x0, z0: zb, z1: zf, y: F, nx: n, nz: m, joint: 0.03, bed, color: (i, j) => K.marbled(b, tone(i, j), 0.35, 0.03) })
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = x0 + (i + 0.5) * side, z = zb + (j + 0.5) * d, r = side * 0.36; b.quad([x, F + 0.02, z + r], [x + r, F + 0.02, z], [x, F + 0.02, z - r], [x - r, F + 0.02, z], K.marbled(b, tone(i + 1, j), 0.35, 0.03)) }
  for (const s of SIDES) for (let j = 0; j < 8; j++) { const a = zb + ((zf - zb) * j) / 8, c = a + (zf - zb) / 8; K.slab(b, s > 0 ? A - w + 0.03 : -A, s > 0 ? A : -A + w - 0.03, a, c, F, K.marbled(b, 'africano', 0.4, 0.03)) }
  // the cross-ways at both ends
  for (const [z0, z1, nz] of [[D.to, Z1, 2], [Z0, D.from, 4]]) K.paving(b, { x0: -R.x, x1: R.x, z0: z0 + (z0 === Z0 ? 0 : 0.03), z1, y: F, nx: 14, nz, joint: 0.03, bed, color: (i, j) => ((i + j) % 2 ? K.marbled(b, 'luna', 0.3, 0.03) : K.marbled(b, 'bardiglio', 0.4, 0.04)), keep: (x, z) => !(abs(x) < T.x - 0.7 && z < T.front - 0.7) })
  for (const s of SIDES) K.slab(b, s > 0 ? A : -T.x - 0.02, s > 0 ? T.x + 0.02 : -A, D.from - 0.12, D.from, F + 0.005, S.africano)
}
function benches(b) {
  const l = (D.to - D.from) / 2, zc = (D.to + D.from) / 2
  for (const s of SIDES) mirror(b, s, () => {
    for (let k = 0; k < 3; k++) {
      const x0 = D.tiers[k], x1 = k < 2 ? D.tiers[k + 1] : R.x, y = tierTop(k), m = faceTo(x0, zc, -pi / 2)
      for (let j = 0; j < 7; j++) { const a = -l + (2 * l * j) / 7, c = a + (2 * l) / 7; pane(b, m, a, c, y - D.rise, y - 0.07, 0, K.marbled(b, 'pavonazzetto', 0.4, 0.03)); K.slab(b, x0 - 0.05, x1, zc + a, zc + c - 0.02, y, b.jit(MARBLE, 0.035)) }
      pane(b, m, -l, l, y - 0.07, y, 0.05, IVORY); pane(b, under(0, y - 0.07, 0), x0 - 0.05, x0, D.from, D.to, 0, dim(IVORY, 0.6))
      for (const [z, f] of [[D.to, 0], [D.from, pi]]) pane(b, faceTo((x0 + x1) / 2, z, f), (x0 - x1) / 2, (x1 - x0) / 2, F, y, 0, dim(MARBLE, 0.95))
      // a wooden bench on turned feet along the back of the step
      const bx = benchAt(k), w = D.bench.deep, h = D.bench.high
      for (const [a, c] of D.bench.runs) {
        b.box(bx, y + h - 0.1, (a + c) / 2, w, 0.1, c - a, b.jit(WOOD, 0.05), 'fblrt'); pane(b, under(0, y + h - 0.1, 0), bx - w / 2, bx + w / 2, a, c, 0, dim(WOOD, 0.45)); pane(b, faceTo(bx - w / 2 + 0.12, (a + c) / 2, -pi / 2), -(c - a) / 2 + 0.1, (c - a) / 2 - 0.1, y + h - 0.2, y + h - 0.1, 0, dim(WOOD, 0.7))
        for (let i = 0; i <= 5; i++) b.box(bx - w / 2 + 0.1, y, a + 0.14 + ((c - a - 0.28) * i) / 5, 0.11, h - 0.1, 0.11, dim(BRASS, 0.9), 'fbl')
        if (k < 2) pane(b, faceTo(bx + w / 2 - 0.01, (a + c) / 2, -pi / 2), -(c - a) / 2, (c - a) / 2, y, y + h - 0.1, 0, dim(IVORY, 0.5))
      }
    }
  })
  // cushions, and what people leave behind
  seats.forEach(([x, z, yaw, y, k], i) => {
    const q = (i * 7 + k * 3) % 10, c = [0xa53a30, 0xd39a3c, 0x7c2733, 0x3f7480][(i * 5 + k) % 4]
    if (q < 5) b.box(x, y, z, 0.38, 0.08, 0.62, b.jit(c, 0.05), 'fblrt')
    if (q === 7) b.at(x, y + 0.05, z, () => { b.limb([0, 0, -0.17], [0, 0, 0.17], 0.05, 0.05, S.ivory, 5); b.box(0.14, -0.05, 0.05, 0.02, 0.02, 0.4, BRASS, 'flrt') }, 0.4)
    if (q === 9) b.box(x, y, z, 0.24, 0.04, 0.32, 0x8a5a34, 'fblrt', 0.3)
  })
}
function platform(b) {
  const x = T.x, y = platformTop, zf = T.front
  K.paving(b, { x0: -x, x1: x, z0: Z0, z1: zf, y, nx: 5, nz: 4, joint: 0.025, bed: 0x6d4a40, color: (i, j) => K.marbled(b, (i + j) % 2 ? 'giallo' : 'luna', 0.3, 0.03) })
  for (const s of SIDES) { const m = faceTo(s * x, (Z0 + zf) / 2, (s * pi) / 2), l = (zf - Z0) / 2; pane(b, m, -l, l, F, y - 0.1, 0, S.porphyry); pane(b, m, -l, l, y - 0.1, y, 0.05, MARBLE); K.slab(b, s > 0 ? x : -x - 0.05, s > 0 ? x + 0.05 : -x, Z0, zf, y, MARBLE) }
  for (let i = 0; i < 3; i++) { const z = zf + D.tread * i, h = y - D.step * (i + 1); pane(b, faceTo(0, z), -x, x, h, h + D.step, 0, i % 2 ? IVORY : S.giallo); if (i < 2) K.slab(b, -x, x, z, z + D.tread, h, MARBLE) }
  for (const s of SIDES) for (let i = 0; i < 2; i++) pane(b, faceTo(s * x, zf + D.tread * (i + 0.5), (s * pi) / 2), -D.tread / 2, D.tread / 2, F, y - D.step * (i + 1), 0, IVORY)
  // the consuls' chairs: folding, ivory, no backs
  for (const [cx, cz] of D.chairs) b.at(cx, y, cz, () => {
    for (const z of [-0.24, 0.24]) for (const s of SIDES) { b.limb([s * 0.36, 0, z], [-s * 0.02, 0.27, z], 0.045, 0.04, IVORY, 6, false); b.limb([-s * 0.02, 0.27, z], [-s * 0.36, 0.52, z], 0.04, 0.05, IVORY, 6, false); b.blob(s * 0.38, 0.04, z, 0.08, 0.045, 0.06, GILT, 6) }
    b.box(0, 0.5, 0, 0.86, 0.07, 0.62, IVORY, 'fblrtd'); b.box(0, 0.57, 0, 0.74, 0.1, 0.54, 0x8a2436, 'fblrt'); for (const s of SIDES) b.at(s * 0.43, 0.535, 0.32, () => b.blob(0, 0, 0, 0.06, 0.06, 0.03, GILT, 6))
  })
  // the altar, a small fire on it
  { const { z, w, d, high } = D.altar; b.at(0, y, z, () => { b.box(0, 0, 0, w + 0.18, 0.16, d + 0.18, MARBLE); b.box(0, 0.16, 0, w, high - 0.34, d, IVORY); b.box(0, high - 0.18, 0, w + 0.16, 0.18, d + 0.16, MARBLE, 'fblrtd'); b.at(0, high - 0.24, d / 2 + 0.02, () => garland(b, w * 0.86, 0.26, 0.055, [0x6f8a3c, 0x88983f, 0xb0503a], 8)); for (const s of SIDES) b.at(s * (w / 2 - 0.02), high, 0, () => b.limb([0, 0.05, -d / 2], [0, 0.05, d / 2], 0.07, 0.07, MARBLE, 6)); b.lit(1.6, () => b.lathe([[0.16, high], [0.2, high + 0.12], [0.1, high + 0.3], [0, high + 0.5]], 6, [C.ember, C.ember, C.flame])) }); lamp(b, 0, y + high + 0.5, z + 0.1, 5, 0.9) }
  // Victory on her globe
  { const { z, w, d, high } = D.statue; b.at(0, y, z, () => {
    b.frame([[0.14, 0], [0.14, 0.2], [0, 0.32, 0.75], [0, high - 0.4], [0.05, high - 0.36, 0.75], [0.16, high - 0.2], [0.16, high]], -w / 2, w / 2, -d / 2, d / 2, [MARBLE, IVORY, S.porphyry, MARBLE, MARBLE, MARBLE], 9); b.box(0, high - 0.01, 0, w + 0.32, 0.01, d + 0.32, MARBLE, 't')
    K.framed(b, faceTo(0, d / 2), -w / 2 + 0.16, w / 2 - 0.16, 0.5, high - 0.58, GILT, MARBLE, { t: 0.06, h: 0.03 })
    b.blob(0, high + 0.5, 0, 0.56, 0.56, 0.56, SKYBLUE, 14); b.at(0, high + 0.5, 0, () => b.lathe([[0.575, -0.05], [0.59, 0], [0.575, 0.05]], 16, GILT), 0, 1, 0, 0.4)
    b.at(0, high + 1.02, 0.05, () => victory(b, 2), 0, 3.3)
  }) }
  // spoils of Egypt, one heap on each side
  const [l, r] = D.spoils
  b.at(l[0], y, l[1], () => { plinth(b, 1.05, 0.85, S.bardiglio); b.at(0, 0.85, 0, () => obelisk(b)); b.at(0.36, 0.0, 0.62, () => b.at(0, 0.36, 0, () => b.lathe([[0.36, 0, 0.7], [0.33, 0.06], [0, 0.12]], 12, [GILT, S.serpentine]), 0.3, 1, pi / 2 - 0.3)) })
  b.at(r[0], y, r[1], () => { plinth(b, 1.05, 0.85, S.bardiglio); b.at(0, 0.85, 0, () => crocodile(b)); b.at(0, 0.85, -0.32, () => K.trophy(b, { metal: BRASS, gold: GILT, cloth: 0x2b7f86, shield: C.wine }), 0, 2.2) })
}
const plinth = (b, w, h, c) => { b.box(0, 0, 0, w, h, w, c); b.box(0, h - 0.12, 0, w + 0.12, 0.12, w + 0.12, MARBLE, 'fblrtd') }
function obelisk(b) { // pink granite with a gilded tip and three rows of signs
  const h = 2.5, c = S.pinkGranite; b.box(0, 0, 0, 0.56, 0.18, 0.56, BRASS)
  b.lathe([[0.32, 0.18], [0.22, h - 0.3]], 4, c, 0, tau, pi / 4); b.lathe([[0.22, h - 0.3], [0, h]], 4, GILT, 0, tau, pi / 4)
  for (let i = 0; i < 7; i++) { const y = 0.42 + i * 0.25, t = (y - 0.18) / (h - 0.48), z = (0.32 - 0.1 * t) * 0.7071 + 0.012, q = dim(c, 0.5); if (i % 3 === 0) b.quad([-0.07, y, z], [0.07, y, z], [0.07, y + 0.05, z - 0.003], [-0.07, y + 0.05, z - 0.003], q); else if (i % 3 === 1) b.tri([-0.08, y, z], [0.08, y, z], [0, y + 0.14, z - 0.007], q); else for (const s of SIDES) b.quad([s * 0.05 - 0.02, y, z], [s * 0.05 + 0.02, y, z], [s * 0.05 + 0.02, y + 0.13, z - 0.006], [s * 0.05 - 0.02, y + 0.13, z - 0.006], q) }
}
function crocodile(b) { // bronze gone green, across the front of its base
  const c = 0x4f7d68, k = dim(c, 0.8)
  b.at(0, 0, 0.26, () => { b.blob(0, 0.17, 0, 0.4, 0.13, 0.15, c, 8); b.limb([-0.34, 0.17, 0], [-0.62, 0.15, 0.05], 0.09, 0.05, c, 6); b.box(-0.66, 0.19, 0.05, 0.26, 0.05, 0.13, c); b.box(-0.66, 0.1, 0.05, 0.24, 0.05, 0.12, k, 'fblrtd'); b.limb([0.3, 0.17, 0], [0.66, 0.13, -0.05], 0.1, 0.03, c, 6); for (const x of [-0.24, 0.24]) for (const s of SIDES) b.limb([x, 0.12, s * 0.1], [x - 0.05, 0, s * 0.2], 0.05, 0.04, k, 4); for (let i = 0; i < 7; i++) b.at(-0.28 + i * 0.12, 0.27 - abs(i - 3) * 0.018, 0, () => b.lathe([[0.045, 0], [0, 0.08]], 4, k)); for (const s of SIDES) b.blob(-0.5, 0.23, 0.04 + s * 0.05, 0.03, 0.03, 0.03, GILT, 5) })
}
// ---- the two pictures Pliny saw, 3.6 by 3.1 with the frame, flat colours only. In both: u from -1.7 to 1.7, v from -1.5 to 1.5.
const sheet = (b, sky, ground, line) => { const m = (u, v, h) => [u, v, h]; pane(b, m, -1.78, 1.78, -1.56, 1.56, 0.03, sky); poly(b, m, [[-1.78, -1.56], [1.78, -1.56], [1.78, line], [0.6, line + 0.16], [-0.7, line - 0.05], [-1.78, line + 0.1]], 0.05, ground); return m }
const head = (b, m, u, v, r, skin, hair, dir = 1) => { poly(b, m, round(r * 1.12, 10, u - dir * r * 0.22, v + r * 0.2), 0.09, hair); poly(b, m, round(r * 0.86, 10, u + dir * r * 0.12, v - r * 0.08, r), 0.11, skin); b.both(() => poly(b, m, [[u + dir * r * 0.9, v - r * 0.2], [u + dir * r * 1.25, v - r * 0.12], [u + dir * r * 0.9, v + r * 0.25]], 0.11, skin)) }
const stroke = (b, m, a, c, w, h, color) => { const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, x = (-(c[1] - a[1]) / l) * w, y = ((c[0] - a[0]) / l) * w; b.both(() => b.quad(m(a[0] - x, a[1] - y, h), m(c[0] - x * 0.8, c[1] - y * 0.8, h), m(c[0] + x * 0.8, c[1] + y * 0.8, h), m(a[0] + x, a[1] + y, h), color)) }
function man(b, m, u, base, { hair, beard, cloak, tunic, dir }) {
  const skin = 0xc98058; for (const s of SIDES) stroke(b, m, [u + s * 0.12, base], [u + s * 0.1, base + 0.6], 0.065, 0.08, skin)
  poly(b, m, [[u - 0.3, base + 0.42], [u + 0.3, base + 0.42], [u + 0.25, base + 1.15], [u + 0.2, base + 1.36], [u - 0.2, base + 1.36], [u - 0.25, base + 1.15]], 0.08, tunic)
  poly(b, m, dir > 0 ? [[u - 0.36, base + 0.3], [u, base + 0.34], [u + 0.24, base + 1.34], [u - 0.22, base + 1.38]] : [[u, base + 0.34], [u + 0.36, base + 0.3], [u + 0.22, base + 1.38], [u - 0.24, base + 1.34]], 0.1, cloak)
  head(b, m, u, base + 1.6, 0.2, skin, hair, dir); if (beard) poly(b, m, [[u + dir * 0.02 - 0.12, base + 1.5], [u + dir * 0.08, base + 1.28], [u + dir * 0.02 + 0.16, base + 1.5]], 0.125, beard)
}
function eaglePicture(b) { // Philochares: the old father and his grown son, an eagle over them with a snake
  const m = sheet(b, 0x9fc4c0, 0xc79a56, -0.95)
  man(b, m, -0.72, -1.2, { hair: 0xe9e2d2, beard: 0xe9e2d2, cloak: 0x8a2f3a, tunic: 0xeedfb8, dir: 1 }); man(b, m, 0.6, -1.2, { hair: 0x4a2a1c, cloak: 0x2f6a78, tunic: 0xeedfb8, dir: -1 })
  stroke(b, m, [-0.52, 0.0], [-0.08, -0.12], 0.06, 0.12, 0xc98058); stroke(b, m, [0.4, 0.0], [-0.04, -0.12], 0.06, 0.125, 0xc98058)
  const e = 0x5a3522, g = 0x7a4a2a; poly(b, m, [[-0.16, 0.82], [0.16, 0.74], [0.24, 1.0], [0.1, 1.14], [-0.1, 1.1]], 0.09, e)
  b.both(() => { for (const s of SIDES) for (const [x, y, k] of [[1.25, 1.42, e], [1.2, 1.18, g], [0.95, 0.98, e]]) b.tri(m(s * 0.08, 0.86, 0.08), m(s * x, y, 0.08), m(s * 0.1, 1.12, 0.08), k) })
  poly(b, m, round(0.1, 8, 0.2, 1.2), 0.11, 0xe8dcc0); poly(b, m, [[0.28, 1.16], [0.4, 1.12], [0.28, 1.24]], 0.115, 0xd99a2c)
  const sn = [[-0.5, 0.5], [-0.28, 0.72], [-0.05, 0.56], [0.18, 0.74], [0.42, 0.55], [0.62, 0.7]]; for (let i = 0; i < 5; i++) stroke(b, m, sn[i], sn[i + 1], 0.045, 0.115, 0x3f7a3a)
}
function nemea(b) { // Nicias: Nemea with a palm branch on her lion, an old man with a stick beside her, a little two-horse chariot over his head
  const m = sheet(b, 0xe6c795, 0x8f9a58, -0.98), L = 0xc98a3a, q = 0x9c5a28
  for (const x of [-1.15, -0.85, 0.1, 0.38]) stroke(b, m, [x, -1.3], [x + 0.05, -0.6], 0.085, 0.07, dim(L, 0.85))
  poly(b, m, round(0.95, 14, -0.42, -0.5, 0.34), 0.085, L); poly(b, m, round(0.42, 12, -1.22, -0.18, 0.44), 0.095, q); poly(b, m, round(0.24, 10, -1.32, -0.2, 0.26), 0.11, L); stroke(b, m, [0.45, -0.45], [0.8, -0.05], 0.035, 0.08, L)
  poly(b, m, [[-0.55, -0.85], [-0.05, -0.95], [0.12, -0.2], [0.08, 0.45], [-0.32, 0.45], [-0.42, -0.1]], 0.11, 0x2f7480); poly(b, m, [[-0.3, -0.25], [0.12, -0.25], [0.08, 0.42], [-0.32, 0.42]], 0.12, 0xf0e0be)
  head(b, m, -0.12, 0.68, 0.2, 0xe0a57c, 0x5a2f1c, -1); stroke(b, m, [-0.3, 0.3], [-0.72, 0.42], 0.05, 0.13, 0xe0a57c); stroke(b, m, [-0.72, 0.3], [-0.86, 1.25], 0.02, 0.125, 0x5f7a34)
  for (let i = 0; i < 5; i++) for (const s of SIDES) stroke(b, m, [-0.76 - i * 0.02, 0.6 + i * 0.13], [-0.76 - i * 0.02 + s * 0.17, 0.74 + i * 0.13], 0.03, 0.12, 0x6f8a3c)
  man(b, m, 1.12, -1.26, { hair: 0xe9e2d2, beard: 0xe9e2d2, cloak: 0x8a4a2c, tunic: 0xeedfb8, dir: -1 }); stroke(b, m, [0.72, -1.3], [0.86, 0.1], 0.03, 0.13, 0x5a3522)
  K.framed(b, m, 0.55, 1.65, 0.78, 1.42, 0x7a4a2a, 0xf0dcb0, { t: 0.05, h: 0.07 }); for (const x of [0.82, 1.0]) { poly(b, m, round(0.17, 8, x, 1.05, 0.08), 0.11, 0x8c3a28); stroke(b, m, [x - 0.12, 1.08], [x - 0.2, 1.24], 0.035, 0.112, 0x8c3a28); stroke(b, m, [x - 0.08, 1.0], [x - 0.14, 0.86], 0.018, 0.112, 0x8c3a28) } poly(b, m, round(0.1, 8, 1.36, 0.95), 0.112, 0xb07a2c); stroke(b, m, [1.36, 1.05], [1.42, 1.3], 0.05, 0.114, 0x2f6a78)
}
function hallfront(b) {
  const m = faceTo(0, Z1, pi), r = W.half, e = r + 0.3, door = [-DR.half, DR.half, 0, F + DR.high], top = W.spring + r + 0.35
  wall(b, m, -R.x, R.x, [-8.4, -4.35, 4.35, 8.4], { high: [-8.4, -7.05, -2.35, 2.35, 7.05, 8.4], doors: [door], holes: [door, ...W.at.map((c) => [-c - e, -c + e, W.sill, top])], skipLow: (u) => abs(u) < 4, skipHigh: () => true })
  K.doorway(b, (u, v, h) => m(u, v + F, h), DR.half, DR.high, 0.02, { faces: 'f', t: 0.4, lintel: 0.6 })
  for (const c of W.at) {
    const q = (u, v, h) => m(u - c, v, h)
    for (const s of SIDES) pane(b, q, s < 0 ? -e : r, s < 0 ? -r : e, W.sill, W.spring, 0, IVORY)
    K.overArch(b, q, r, W.spring, e, top, IVORY, { n: 12 }); K.archWay(b, (u, v, h) => q(u, v + W.sill, h), r, W.spring - W.sill, 0.5, MARBLE, MARBLE, 10); b.quad(q(-r, W.sill, 0), q(r, W.sill, 0), q(r, W.sill, -0.5), q(-r, W.sill, -0.5), MARBLE)
    K.wedges(b, q, r, 0.24, W.spring, GILT, { n: 13, h: 0.06, other: 0xd9a55a }); for (const s of SIDES) bar(b, q, s * (r + 0.12), W.sill, s * (r + 0.12), W.spring, 0.24, 0.06, 0xd9a55a)
    pane(b, q, -r, r, W.sill, W.spring, -0.56, 0x5d7893); poly(b, q, [[-r, W.spring], [r, W.spring], ...range(9).slice(1).map((i) => [cos((i * pi) / 9) * r, W.spring + sin((i * pi) / 9) * r])], -0.56, 0x5d7893)
    grille(b, (u, v, h) => q(u, v, h - 0.44), -1)
  }
  // the light of the two lamp stands by the door, whose halos belong to `hall`
  for (const [x, z] of D.stands.slice(2)) { lamp(b, x, F + 2.9, z - 0.35, 5, 0); lamp(b, x * 0.55, F + 8.5, z - 5, 2.6, 0) }
  // the bronze leaves, folded back flat against the wall
  for (const s of SIDES) b.at(s * (DR.half + 0.06), F, Z1 - 0.24, () => b.at(0, 0, 0, () => leaf(b), 0, [s, 1, 1]))
}
// One leaf of the great door, hinged at the origin and reaching along +x; both faces worked.
function leaf(b) {
  const w = DR.half - 0.02, h = DR.high - 0.05
  b.box(w / 2, 0.03, 0, w, h - 0.03, 0.14, BRONZE, 'fblrt')
  for (const f of SIDES) for (const [v0, v1] of [[0.3, 2.55], [2.85, 5.6]]) {
    b.box(w / 2, v0, f * 0.09, w - 0.34, v1 - v0, 0.05, BRASS, f > 0 ? 'flrtd' : 'blrtd'); b.box(w / 2, v0 + 0.2, f * 0.125, w - 0.74, v1 - v0 - 0.4, 0.03, dim(BRONZE, 0.78), f > 0 ? 'f' : 'b')
    b.at(w / 2, (v0 + v1) / 2, f * 0.14, () => b.relief(round(0.3, 8), 0.12, GILT, 0.6), f > 0 ? 0 : pi)
  }
  for (const f of SIDES) for (const y of [0.17, 2.7, 5.72]) for (let i = 0; i < 5; i++) b.at(0.16 + (i * (w - 0.32)) / 4, y, f * 0.07, () => b.relief(round(0.06, 4), 0.06, GILT), f > 0 ? 0 : pi)
}
function ceiling(b) {
  const o = 0.7; K.coffers(b, under(0, CEIL, 0), -R.x + o, R.x - o, Z0 + o, Z1 - o, { nu: 6, nv: 8, deep: 0.62, rim: 0.34, steps: 2, stone: 0xb9733a, back: S.night, boss: null })
  for (const [x0, x1, z0, z1] of [[-R.x, R.x, Z0, Z0 + o], [-R.x, R.x, Z1 - o, Z1], [-R.x, -R.x + o, Z0 + o, Z1 - o], [R.x - o, R.x, Z0 + o, Z1 - o]]) pane(b, under(0, CEIL, 0), x0, x1, z0, z1, 0, 0xa8632f)
  const U = (2 * (R.x - o)) / 6, V = (2 * (LZ - o)) / 8; for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const x = -R.x + o + (i + 0.5) * U, z = Z0 + o + (j + 0.5) * V; b.at(x, CEIL + 0.6, z, () => { for (let k = 0; k < 8; k++) { const a = (k * tau) / 8; b.tri([0, -0.16, 0], [sin(a) * 0.62, 0, cos(a) * 0.62], [sin(a + 0.4) * 0.22, -0.02, cos(a + 0.4) * 0.22], GILT); b.tri([0, -0.16, 0], [sin(a - 0.4) * 0.22, -0.02, cos(a - 0.4) * 0.22], [sin(a) * 0.62, 0, cos(a) * 0.62], dim(GILT, 0.82)) } }) }
}
// The two lictors beside the door: citizens in togas with their rods, tied with red straps. No axe: inside the city they carried none.
function lictors(b) {
  const cloth = [1.04, 0.95, 0.76], fold = dim(cloth, 0.74), skin = 0xbc754f, hair = 0x2a1610
  for (const [i, [x, z]] of D.lictors.entries()) b.at(x, F, z, () => {
    if (!b.level) { b.box(0, 0, 0, 0.78, 1.5, 0.45, cloth, 'flrt'); b.box(0, 1.5, 0, 0.5, 0.46, 0.42, i ? skin : 0x8d4832, 'flrt'); return }
    b.lathe([[0.45, 0.06, 0.65], [0.41, 0.75], [0.44, 1.2], [0.3, 1.5], [0, 1.55]], 8, [fold, cloth, cloth, cloth], 0, tau, pi / 8)
    for (const s of SIDES) b.box(s * 0.16, 0, 0.12, 0.18, 0.1, 0.42, 0x5a3322, 'fblrt')
    b.limb([0.3, 1.42, 0.18], [-0.26, 0.62, 0.4], 0.1, 0.13, dim(cloth, 0.88), 5, false); b.limb([-0.2, 0.42, 0.38], [0.34, 0.8, 0.26], 0.05, 0.07, fold, 4, false) // the folds across the chest
    const f = i ? skin : 0x8d4832; b.box(0, 1.52, 0.01, 0.5, 0.45, 0.43, f, 'fblr'); b.box(0, 1.79, 0, 0.54, 0.2, 0.48, hair, 'fblrt'); b.box(0, 1.55, -0.12, 0.54, 0.3, 0.24, hair, 'blr'); for (const s of SIDES) b.box(s * 0.11, 1.68, 0.225, 0.06, 0.08, 0.01, hair, 'f')
    b.limb([-0.4, 1.36, 0.05], [-0.42, 0.98, 0.38], 0.1, 0.075, f, 5)
    b.at(-0.44, 0.86, 0.42, () => { // held upright against the left shoulder
      for (let k = 0; k < 7; k++) { const a = (k * tau) / 6, r = k < 6 ? 0.085 : 0; b.limb([sin(a) * r, 0, cos(a) * r], [sin(a) * r, 1.55 + (k % 3) * 0.05, cos(a) * r], 0.045, 0.045, k % 2 ? 0xc49a5a : 0xa97c42, 4) }
      for (const y of [0.18, 0.5, 0.82, 1.14, 1.42]) b.lathe([[0.137, y], [0.145, y + 0.035], [0.137, y + 0.075]], 8, C.red)
    }, 0, 1, -0.16)
  })
}
function shut(b) { // the great door closed; the windows are dark in `front` already
  if (!near(b)) return pane(b, faceTo(0, B.front), -DR.half, DR.half, F, F + DR.high, 0.05, BRONZE)
  for (const s of SIDES) b.at(s * DR.half, F, (R.front + B.front) / 2, () => leaf(b), 0, [-s, 1, 1])
  b.box(0, F, (R.front + B.front) / 2 + 0.09, 0.14, DR.high - 0.05, 0.1, GILT, 'flr')
}
// ---- Painted light, by day. A January noon: the sun stands due south, 28 degrees high, so it comes in over the right shoulder of somebody looking at the front and lands on the north-west wall.
const FALL = 0.752, hit = (c, du, y, x = -R.x + 0.2) => { const t = c + du - x; return [x, y - t * FALL, Z1 - t] }
const arch = (u) => W.spring + sqrt(max(0, W.half ** 2 - u * u))
function sunlight(b) { // bright panes
  const m = faceTo(0, Z1, pi)
  for (const c of W.at) { const q = (u, v, h) => m(u - c, v, h), r = W.half; pane(b, q, -r, r, W.sill, W.spring, -0.52, 0xfff1cf); poly(b, q, [[-r, W.spring], [r, W.spring], ...range(9).slice(1).map((i) => [cos((i * pi) / 9) * r, W.spring + sin((i * pi) / 9) * r])], -0.52, 0xfdf6e2) }
}
function shafts(b) { // light added to the wall, and faint beams in the air
  const n = 8, r = W.half, low = 2.1
  for (const c of W.at) {
    for (let i = 0; i < n; i++) { const p = -r + (2 * r * i) / n, q = p + (2 * r) / n, a = hit(c, p, W.sill), d = hit(c, q, W.sill), e = hit(c, q, arch(q)), f = hit(c, p, arch(p)), cl = (v) => [v[0], max(low, v[1]), v[2]]; b.both(() => b.quad(cl(a), cl(d), cl(e), cl(f), [0.17, 0.125, 0.06])) }
    for (const u of [-0.5, 0.4]) { const A = [c + u, W.sill, Z1 - 0.1], E = [c + u, arch(u), Z1 - 0.1], p = hit(c, u, W.sill), q = hit(c, u, arch(u)), mid = (g, h) => g.map((v, i) => v + (h[i] - v) * 0.85); b.both(() => b.quad(A, mid(A, p), mid(E, q), E, [0.022, 0.018, 0.011], 1, 0.05, 0.05, 1)) }
  }
}
export default {
  id: 'curia', kind: 'grand', name: 'Curia, the Senate House', sub: 'Roman Forum, about 27 BC, two years after it opened',
  notes: [
    { kind: 'known', text: 'In January 49 BC this house did not exist. The old one had burned in 52 BC, and the job of rebuilding it went to Faustus, son of the dictator Sulla. How far he had come is not certain.' },
    { kind: 'known', text: 'Caesar tells how the Senate met in the city in the first days of January 49 BC and passed its emergency decree against him. After that it met outside the city line, where Pompey could come.' },
    { kind: 'likely', text: 'The first session of a year belonged to Jupiter’s temple on the Capitol, where the new consuls made their sacrifice. So the debate of 1 January was probably held up there.' },
    { kind: 'known', text: 'Caesar was given the task of a new house in 44 BC and perhaps began it. Augustus opened it in 29 BC. We show it about 27 BC, with the golden shield just hung.' },
    { kind: 'known', text: 'The brick hall in the Forum today is Diocletian’s, from about AD 300: 25.20 by 17.61 metres inside. Ours is as wide and a little less deep.' },
    { kind: 'likely', text: 'That Augustus’s house had the same plan, the three windows and a door 5.90 metres high. All three are measured on the later building.' },
    { kind: 'likely', text: 'The porch with four columns, Victory on the roof and IMP CAESAR on the beam come from a coin of Augustus. Not everybody agrees that the coin shows this building.' },
    { kind: 'likely', text: 'Augustus lists a Chalcidicum beside his Curia. It may be this porch, or a colonnade towards Caesar’s forum. Scholars disagree.' },
    { kind: 'known', text: 'Inside stood a Victory from Tarentum among spoils of Egypt, and a golden shield for the courage, mercy, justice and piety of Augustus.' },
    { kind: 'known', text: 'Pliny describes two pictures on the walls: Nemea seated on a lion, and an old father with his grown son under an eagle that carries a snake.' },
    { kind: 'likely', text: 'Low steps on both long sides and a platform between two doors, as in the later hall. That one held about 300 seats; ours has 96, so that you can walk about.' },
    { kind: 'likely', text: 'The ledge half way up the walls. Vitruvius advises it for senate houses: without it, he says, voices rise and are lost.' },
    { kind: 'likely', text: 'The lictors’ rods have no axes. Inside the city the axes were left out, a promise that no magistrate could put a citizen to death without appeal.' },
    { kind: 'guessed', text: 'The floor. The famous one of coloured marble is some 300 years younger, so we laid a simpler pattern in stones that Augustus used in his own forum.' },
    { kind: 'guessed', text: 'The marble on the walls, the painted ceiling, the benches and small gilt shields, and the notice board. The later hall’s marble was torn off in 1562.' },
    { kind: 'guessed', text: 'The obelisk, the crocodile and the captured armour. Spoils of Egypt hung here, but nobody lists them. Where the pictures and the shield hung is also our choice.' },
    { kind: 'guessed', text: 'The height: 18 metres inside. The later hall is about 21, half its length and width together, as Vitruvius asks.' },
  ],
  pieces: {
    body: { w: 24, d: 30, h: 20, versions: ['near', 'mid', 'far'], cell: 0.4, draw: body },
    front: { w: 24, d: 10, h: 20, versions: ['near', 'mid', 'far'], cell: 0.3, reach: 7, draw: front },
    roof: { w: 24, d: 30, h: 28, versions: ['near', 'mid', 'far'], cell: 0.4, draw: roof },
    lictors: { versions: ['near', 'mid', 'far'], cell: 0.16, reach: 5, draw: lictors },
    shut: { versions: ['near', 'mid', 'far'], cell: 0.3, draw: shut },
    hall: { versions: ['near'], cell: 0.34, reach: 12, strength: 0.75, draw: hall },
    hallfront: { versions: ['near'], cell: 0.34, reach: 12, strength: 0.75, draw: hallfront },
    ceiling: { versions: ['near'], cell: 0.4, reach: 12, strength: 0.6, draw: ceiling },
    sunlight: { versions: ['near'], strength: 0.001, draw: sunlight }, shafts: { versions: ['near'], strength: 0.001, draw: shafts },
  },
}
