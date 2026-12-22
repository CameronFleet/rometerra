// The Aerarium: the vaults under the Temple of Saturn, a scene of its own in the game's own frame for them: x across, the doors at z = 0, the vaults towards -z, the Forum at z > 0.
// `leaf` (one leaf of the doors by itself, for a scene that swings them), `vault` (floor, walls), `vaulting` (lift it off to look down on the plan), `fittings`, `treasure` (leave it out once Caesar's men have been), `open` (the doors open), `daylight`.
// The temple outside is models/saturn.js. All measures come from VAULT in gallery/plan/aerarium.js, which also says where this frame lies outside.
import { C, P as Q, dim, mix, lamp, bar, amphora } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import * as V from '../kit/villa.js'
import { VAULT } from '../gallery/plan/aerarium.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, max, min, sqrt } = Math
const { STONE: S, range, faceTo, under, pane, skin } = K, SIDES = [1, -1]
const TRAV = S.travertine, IVORY = S.ivory, PEP = S.peperino, BRONZE = 0x6d4c2b, BRIGHT = 0xa67a3e, WOOD = 0x7d452a
const near = (b) => b.level === 2
const VT = VAULT, TU = 0xd6cbb2, TU2 = 0xc2b498, JOINT = 0x7d705c, ALONG = VT.corridor, IN = VT.wall // the rooms' walls stand this far inside the lines of the plan
const inner = ([a, c, d, e]) => (a < 0 ? [a + IN, c, d + IN, e - IN] : [a, c - IN, d + IN, e - IN]), ROOMS = VT.bays.map((q) => inner(q.r))
const course = (b, m, u0, u1, v0, v1, o = {}) => K.ashlar(b, m, u0, u1, v0, v1, TU, { course: 0.52, block: 1.35, vary: 0.1, ...o })
function vault(b) {
  const [vx0, vx1, vz0] = VT.vestibule, [cx0, cx1, cz0] = ALONG, H = VT.spring
  K.paving(b, { x0: -8.6, x1: 8.6, z0: -24.2, z1: 0, nx: 13, nz: 19, color: () => b.jit(mix(PEP, TRAV, 0.35), 0.09), bed: 0x857a66, joint: 0.012 })
  for (const s of SIDES) {
    const face = (x, z0, z1, o) => course(b, faceTo(x, (z0 + z1) / 2, (-s * pi) / 2), -(z1 - z0) / 2, (z1 - z0) / 2, 0, H, o) // a wall of the passage, looking across it
    face(s * vx1, vz0, 0); face(s * cx1, -5 - IN, -4); face(s * cx1, -12.5 - IN, -11 + IN); face(s * cx1, cz0, -19 + IN)
    course(b, faceTo(s * 2.2, vz0, 0), -0.2, 0.2, 0, H + 1.6)
    for (const r of ROOMS.filter((q) => q[0] < 0 === s < 0)) {
      const c = (r[2] + r[3]) / 2, d = (r[3] - r[2]) / 2, L = r[1] - r[0], x = (r[0] + r[1]) / 2, far = x + (s * L) / 2
      course(b, faceTo(far, c, (-s * pi) / 2), -d, d, 0, VT.low + 0.02); course(b, faceTo(x, r[2], 0), -L / 2, L / 2, 0, VT.low + 0.02); course(b, faceTo(x, r[3], pi), -L / 2, L / 2, 0, VT.low + 0.02)
      const N = near(b) ? 11 : 6, m = faceTo(s * cx1, c, (-s * pi) / 2), rise = 0.78, arc = (u) => VT.low + rise * sqrt(max(0, 1 - (u / d) ** 2)) // a flat arch across the bay's mouth
      for (let i = 0; i < N; i++) { const p = -d + (2 * d * i) / N, q = p + (2 * d) / N, k = b.jit(i % 2 ? TU2 : TU, 0.05); b.quad(m(p, arc(p), 0.03), m(q, arc(q), 0.03), m(q, H + 0.02, 0.03), m(p, H + 0.02, 0.03), k); b.quad(m(p, arc(p), -0.4), m(q, arc(q), -0.4), m(q, arc(q), 0.03), m(p, arc(p), 0.03), dim(k, 0.72)) }
    }
  }
  // the inner side of the front wall round the doors, and the end wall with the way to the oil store
  const m = faceTo(0, 0, pi); course(b, m, vx0, -VT.door.half, 0, H); course(b, m, VT.door.half, vx1, 0, H); course(b, m, -VT.door.half, VT.door.half, VT.door.high, H + 2.4, { course: 0.6 }); for (const s of SIDES) course(b, m, s > 0 ? VT.door.half : vx0, s > 0 ? vx1 : -VT.door.half, H, H + 2.4)
  for (const s of SIDES) { const q = [[s * VT.door.half, 0, 0], [s * VT.door.half, 0, 0.8], [s * VT.door.half, VT.door.high, 0.8], [s * VT.door.half, VT.door.high, 0]]; b.quad(...(s > 0 ? q.reverse() : q), TRAV); for (const [u, w] of [[s * (VT.door.half + 0.16), 0.32]]) bar(b, m, u, 0, u, VT.door.high, w, 0.08, BRONZE) } bar(b, m, -1.62, VT.door.high + 0.14, 1.62, VT.door.high + 0.14, 0.28, 0.1, BRONZE); pane(b, under(0, VT.door.high, 0), -VT.door.half, VT.door.half, 0, 0.8, 0, dim(TRAV, 0.7))
  const e = faceTo(0, cz0), W = VT.way; course(b, e, cx0, -W, 0, H); course(b, e, W, cx1, 0, H); course(b, e, -W, W, VT.wayHigh, H); skin(b, e, cx0, cx1, H, H + 2, TU2, { du: 1, dv: 0.7 }); bar(b, e, -W - 0.3, VT.wayHigh + 0.13, W + 0.3, VT.wayHigh + 0.13, 0.28, 0.1, TRAV)
  const [ox0, ox1, oz0, oz1] = VT.oil; for (const s of SIDES) { course(b, faceTo(s * ox1, (oz0 + oz1) / 2, (-s * pi) / 2), -1.5, 1.5, 0, 2.6); const q = [[s * W, 0, cz0 - 0.4], [s * W, 0, cz0], [s * W, VT.wayHigh, cz0], [s * W, VT.wayHigh, cz0 - 0.4]]; b.quad(...(s > 0 ? q.reverse() : q), TU2) } course(b, faceTo(0, oz0), ox0, ox1, 0, 2.6)
  // plain stone between the rooms, for the look from above
  const solid = (x0, x1, z0, z1) => { for (const s of SIDES) K.slab(b, s > 0 ? x0 : -x1, s > 0 ? x1 : -x0, z0, z1, H + 0.01, 0x8f836e) }
  solid(2.4, 9.1, -5 - IN, 0); solid(2, 2.4, -5 - IN, -4); solid(2, 9.1, -12.5 - IN, -11 + IN); solid(2, 9.1, -21, -19 + IN); solid(8.5 - IN, 9.1, -11 + IN, -5 - IN); solid(8.5 - IN, 9.1, -19 + IN, -12.5 - IN); solid(1.6, 9.1, -24.6, -21)
  // the grating of the drain
  const G = VT.drain; b.at(G.x, 0.012, G.z, () => { b.lathe([[G.r + 0.16, 0], [G.r + 0.16, 0.02], [G.r, 0.02], [0, 0.021]], 14, [PEP, PEP, 0x0b0907]); for (let i = -3; i <= 3; i++) { const l = 2 * sqrt(G.r ** 2 - (i * 0.12) ** 2); b.box(i * 0.12, 0.022, 0, 0.045, 0.04, l, 0x4a4744) } b.box(0, 0.03, 0, G.r * 2, 0.045, 0.06, 0x4a4744) })
}
function vaulting(b) {
  const map = (r, x, spring, along, z) => (u, v, h) => { const a = u / r; return along ? [x + (r - h) * sin(a), spring + (r - h) * cos(a), z + v] : [x + v, spring + (r - h) * cos(a), z - (r - h) * sin(a)] }, H = VT.spring // seen from inside, u round the curve
  const lay = (m, r, v0, v1) => { const n = near(b) ? 11 : 7, w = (pi * r) / n; for (let i = 0; i < n; i++) { const u = -(pi * r) / 2 + i * w, L = 1.5; for (let v = v0 - (i % 2 ? L / 2 : 0); v < v1 - 0.01; v += L) { const a = max(v0, v), c = min(v1, v + L), k = b.jit(i % 2 ? TU2 : dim(TU, 0.92), 0.09); if (c - a > 0.05) b.quad(m(u + 0.012, a + 0.012, 0), m(u + w - 0.012, a + 0.012, 0), m(u + w - 0.012, c - 0.012, 0), m(u + 0.012, c - 0.012, 0), k) } pane(b, m, u, u + w, v0, v1, -0.035, JOINT) } }
  lay(map(2.4, 0, H, true, 0), 2.4, -4, 0); lay(map(2, 0, H, true, 0), 2, -21, -4)
  const lune = (m, r0, v, n = near(b) ? 11 : 7, r = r0 + 0.14) => { for (let i = 0; i < n; i++) { const a = (pi * i) / n, c = a + pi / n; b.tri(m(0, v, 0), m(cos(a) * r, v + sin(a) * r, 0), m(cos(c) * r, v + sin(c) * r, 0), TU2) } }
  { const m = faceTo(0, -4, 0), n = 10; for (let i = 0; i < n; i++) { const a = (pi * i) / n, c = a + pi / n; b.quad(m(cos(a) * 2, H + sin(a) * 2, 0), m(cos(a) * 2.4, H + sin(a) * 2.4, 0), m(cos(c) * 2.4, H + sin(c) * 2.4, 0), m(cos(c) * 2, H + sin(c) * 2, 0), TU) } }
  // (each room's vault springs from the back of its walls' tops, a hand's breadth out)
  for (const r of ROOMS) { const s = r[0] < 0 ? -1 : 1, d = (r[3] - r[2]) / 2 + IN, c = (r[2] + r[3]) / 2; lay(map(d, 0, VT.low, false, c), d, r[0], r[1]); lune(faceTo(s * (8.5 - IN), c, (-s * pi) / 2), d, VT.low); const m = faceTo(s * 2.42, c, (s * pi) / 2); for (let i = 0; i < 9; i++) { const u0 = -d + (2 * d * i) / 9, u1 = u0 + (2 * d) / 9, Y = (u) => VT.low + sqrt(max(0, d * d - u * u)), lo = (u) => VT.low + 0.78 * sqrt(max(0, 1 - (u / d) ** 2)); b.quad(m(u0, lo(u0), 0), m(u1, lo(u1), 0), m(u1, Y(u1), 0), m(u0, Y(u0), 0), b.jit(TU2, 0.05)) } for (const z of [r[2] - IN, r[3]]) K.slab(b, r[0], r[1], z, z + IN, VT.low + 0.02, TU2) }
  pane(b, under(0, 2.6, 0), VT.oil[0], VT.oil[1], VT.oil[2], VT.oil[3], 0, dim(TU2, 0.85))
}
const shelf = (b, w, d, levels, h) => { for (const x of SIDES) for (const z of SIDES) b.box((x * w) / 2, 0, (z * d) / 2, 0.09, h, 0.09, 0x4a3220, 'fblrt'); for (let i = 0; i < levels; i++) b.box(0, 0.22 + (i * (h - 0.3)) / (levels - 1), 0, w, 0.06, d, WOOD, 'fblrtd') }
const boards = (levels, h) => range(levels).map((i) => 0.28 + (i * (h - 0.3)) / (levels - 1))
// Every shelf of the money rooms: [x, z, length, yaw, levels, height]; facing the room.
const RACKS = [-1, 1].flatMap((s) => [...range(3).map((i) => [s * 7.9, -10.6 + (i + 0.5) * 1.73, 1.62, (-s * pi) / 2, 3, 1.8]), [s * 5.2, -5.58, 4.4, pi, 3, 1.5], [s * 5.2, -10.42, 4.4, 0, 3, 1.5]])
const THIRD = range(3).map((i) => [-7.9, -18.6 + (i + 0.5) * 1.9, 1.78, pi / 2, 3, 1.8])
const DULL = 0x5f4730, WORN = 0x8f7044 // bronze that nobody polishes
function stand(b, h) { // a lamp on three feet
  for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; b.limb([0, 0.42, 0], [sin(a) * 0.36, 0, cos(a) * 0.36], 0.05, 0.06, DULL, 3, false) }
  b.lathe([[0.07, 0.35], [0.05, h - 0.2], [0.26, h], [0.3, h + 0.1], [0, h + 0.06]], 6, [DULL, DULL, WORN, DULL]); b.lit(1.6, () => b.at(0, h + 0.05, 0, () => b.lathe([[0.1, 0], [0.16, 0.14], [0.08, 0.36], [0, 0.56]], 4, [C.ember, C.ember, C.flame])))
}
function bronze(b, w, h) { // a law cut in bronze, its foot on the origin, facing +z
  b.box(0, 0, 0, w, h, 0.05, DULL, 'fblrt'); const m = faceTo(0, 0.032); pane(b, m, -w / 2 + 0.03, w / 2 - 0.03, 0.03, h - 0.03, 0, 0xb5824a); for (let i = 0; i < 5; i++) pane(b, m, -w / 2 + 0.07, w * (i === 4 ? 0.1 : 0.5) - (i === 4 ? 0 : 0.07), h * (0.8 - i * 0.16), h * (0.8 - i * 0.16) + 0.03, 0.006, 0x4a2c18)
}
function fittings(b) {
  for (const [x, z, w, yaw, n, h] of [...RACKS, ...THIRD]) b.at(x, 0, z, () => shelf(b, w, 0.58, n, h), yaw)
  // the decrees: cupboards of rolls and tablets on three walls
  for (let i = 0; i < 3; i++) b.at(8.2, 0, -17.8 + i * 2.03, () => V.bookcase(b, 1.95, 2.05, { deep: 0.5, nu: 3, nv: 3, seed: i + 2, full: 0.92 }), -pi / 2)
  for (const [z, yaw] of [[-12.75, pi], [-18.75, 0]]) for (const x of [4.1, 6.4]) b.at(x, 0, z, () => V.bookcase(b, 2.2, 2.05, { deep: 0.48, nu: 3, nv: 3, seed: x + z, full: 0.9 }), yaw)
  b.at(7.4, 0, -17.65, () => { V.bookBox(b, 0.25, 0.42, { seed: 2 }); b.at(0.05, 0, 0.62, () => V.bookBox(b, 0.24, 0.38, { open: false })) }); b.at(7.4, 0, -13.75, () => V.bookBox(b, 0.26, 0.42, { seed: 5 }))
  // a few laws on bronze among the rolls
  for (const [x, y, z, yaw, w, h] of [[7.66, 0.84, -16.42, -pi / 2, 0.42, 0.46], [7.66, 1.4, -14.4, -pi / 2, 0.44, 0.44], [5.75, 0.84, -18.22, 0, 0.44, 0.46], [4.75, 1.4, -13.28, pi, 0.42, 0.44], [7.42, 0.0, -15.05, -pi / 2, 0.62, 0.8], [3.35, 0.0, -18.0, 0, 0.6, 0.75]]) b.at(x, y, z, () => bronze(b, w, h), yaw, 1, y ? 0 : -0.16)
  // the chest of silver plate, its lid thrown back
  b.at(VT.chest[0], 0, VT.chest[1], () => { V.chest(b, 1.2, 0.75, 0.74, { open: 1.75, full: [], strap: BRONZE }); for (let i = 0; i < 6; i++) b.at(-0.42 + i * 0.17, 0.6, (i % 2) * 0.24 - 0.12, () => b.lathe([[0.05, 0], [0.03, 0.08], [0.1, 0.16], [0.11, 0.26], [0, 0.18]], 7, 0xd5d8dc)) }, 0)
  // the clerks' corner by the doors: ledger, lamp, and the small scales for weighing coin
  b.at(VT.table.x, 0, VT.table.z, () => { V.table(b, VT.table.d, VT.table.w, 0.8, { legs: WOOD }); b.at(-0.12, 0.81, 0.06, () => V.tablet(b, 0.26, 0.36, { leaf: 2 })); b.at(0.36, 0.81, 0, () => V.scroll(b, 0.34)); b.at(-0.42, 0.81, -0.2, () => V.deskLamp(b, 0.8)) }, pi / 2); lamp(b, -1.95, 1.4, -2.95, 3, 0.4, 2)
  b.at(VT.scales[0], 0, VT.scales[1], () => { b.lathe([[0.26, 0], [0.24, 0.06], [0.05, 0.12], [0.045, 1.75], [0.08, 1.82], [0, 1.9]], 8, BRONZE); b.limb([0, 1.72, -0.46], [0, 1.76, 0], 0.02, 0.035, BRIGHT, 4); b.limb([0, 1.76, 0], [0, 1.68, 0.46], 0.035, 0.02, BRIGHT, 4); for (const s of SIDES) { const y = s > 0 ? 1.68 : 1.72; b.at(0, y - 0.42, s * 0.46, () => { b.both(() => { b.lathe([[0, 0], [0.17, 0.05]], 9, BRIGHT); for (const a of [0.4, 2.5, 4.6]) b.quad([-0.008, 0.42, 0], [0.008, 0.42, 0], [sin(a) * 0.17 + 0.008, 0.05, cos(a) * 0.17], [sin(a) * 0.17 - 0.008, 0.05, cos(a) * 0.17], BRONZE) }) }) } })
  for (const [x, z] of VT.lamps) { b.at(x, 0, z, () => stand(b, 1.5), x); lamp(b, x, 2.05, z, 5, 0.9, 4.5) }
  for (const [x, z] of [[-7.0, -13.1], [7.0, -5.95], [-7.0, -5.95], [4.6, -13.4]]) lamp(b, x, 1.9, z, 3.2, 0, 2.5) // fills the corners the passage lamps don't reach
  // the oil of the god's priests
  for (let i = 0; i < 7; i++) amphora(b, i < 4 ? -1.15 + i * 0.6 : [-1.2, 1.2, 1.2][i - 4], 0, i < 4 ? -23.55 : [-22.9, -22.95, -22.3][i - 4], 0.86, i % 2 ? Q.clay : Q.clayPale, 0, i)
  // army standards in their brackets: between campaigns they were kept here
  for (const s of SIDES) for (const [i, z] of VT.standards.entries()) b.at(s * 1.86, 0, z, () => { const e = 3.0 + i * 0.25; b.limb([0, 0, 0], [0, e, 0], 0.035, 0.03, WOOD, 5); b.box(0, 1.1, 0, 0.14, 0.08, 0.2, DULL, 'fblrtd'); for (let k = 0; k < 3; k++) b.at(-s * 0.05, e - 0.55 - k * 0.42, 0, () => b.lathe([[0.16, -0.03], [0.17, 0.02], [0, 0.07]], 8, [WORN, k % 2 ? DULL : WORN]), 0, 1, 0, s * pi / 2)
    if (i) { b.box(0, e - 0.2, 0, 0.05, 0.05, 0.62, WORN, 'fblrtd') } else { b.blob(0, e + 0.12, 0, 0.09, 0.13, 0.13, 0xd5d8dc, 6); b.both(() => { for (const q of SIDES) b.quad([0, e + 0.2, q * 0.08], [0, e + 0.02, q * 0.08], [0, e + 0.22, q * 0.36], [0, e + 0.46, q * 0.34], 0xc4c8ce) }) } })
}
// A row of bars along a shelf, ends to the room: n across, `rows` deep in height.
function bars(b, w, y, n, rows, color, d = 0.4) {
  const p = w / n; for (let r = 0; r < rows; r++) for (let i = 0; i < n - (r % 2); i++) { const x = -w / 2 + (i + 0.5 + (r % 2) / 2) * p, a = p * 0.46, c = p * 0.34, h = 0.115, Y = y + r * h, k = b.jit(color, 0.12), f = d / 2 - 0.03 * b.rand(), q = -d / 2
    b.quad([x - a, Y, f], [x + a, Y, f], [x + c, Y + h * 0.94, f - 0.02], [x - c, Y + h * 0.94, f - 0.02], k); b.quad([x - c, Y + h * 0.94, f - 0.02], [x + c, Y + h * 0.94, f - 0.02], [x + c, Y + h * 0.94, q], [x - c, Y + h * 0.94, q], k, 1.1, 1.1, 0.8, 0.8); b.quad([x + a, Y, f], [x + a, Y, q], [x + c, Y + h * 0.94, q], [x + c, Y + h * 0.94, f - 0.02], dim(k, 0.72)); b.quad([x - a, Y, q], [x - a, Y, f], [x - c, Y + h * 0.94, f - 0.02], [x - c, Y + h * 0.94, q], dim(k, 0.72)) }
}
const GOLD = [1.25, 0.72, 0.12], SILVER = [0.86, 0.88, 0.92]
function treasure(b) {
  for (const [i, [x, z, w, yaw, n, h]] of RACKS.entries()) b.at(x, 0, z, () => boards(n, h).forEach((y, k) => { const c = i < RACKS.length / 2 ? GOLD : SILVER; bars(b, w - 0.2, y, Math.round(w * 4.2), (i + k) % 4 === 1 ? 1 : 2, c) }), yaw)
  // the third bay: the inner reserve, counted already; three gold bars short
  b.at(...[THIRD[0][0], 0, THIRD[0][1]], () => { bars(b, 1.5, 0.28, 8, 2, GOLD); bars(b, 1.0, 1.78 - 0.75, 5, 1, GOLD) }, pi / 2); b.at(THIRD[1][0], 0, THIRD[1][1], () => { bars(b, 1.55, 0.28, 8, 2, SILVER); bars(b, 1.55, 1.03, 8, 1, 0xc99a3a) }, pi / 2); b.at(THIRD[2][0], 0, THIRD[2][1], () => { bars(b, 1.55, 0.28, 8, 2, SILVER); bars(b, 0.8, 1.03, 4, 1, 0xc99a3a) }, pi / 2)
  const bag = (x, y, z, k) => b.at(x, y, z, () => { const c = b.jit(0xb98a58, 0.1); b.lathe([[0.2, 0, 0.75], [0.23, 0.1], [0.2, 0.28], [0.06, 0.38], [0.1, 0.46], [0, 0.44]], near(b) ? 6 : 5, c); b.box(0, 0.33, 0.07, 0.07, 0.07, 0.03, C.red, 'flr') }, k * 1.3)
  for (const [x, z, many] of VT.piles) { let k = 0; for (let l = 0; l < 4 && k < many; l++) { const n = 4 - l; for (let i = 0; i < n; i++) for (let j = 0; j < n && k < many; j++, k++) { if (n === 4 && i % 3 && j % 3) continue; bag(x + (i - (n - 1) / 2) * 0.456, l * 0.3, z + (j - (n - 1) / 2) * 0.456, k) } } }
  const [a, c, w] = VT.sacks; for (let i = 0; i < 6; i++) b.box(a - 0.14 + i * 0.41, 0, c + 2 * w, 0.36, 0.05, 2.3, b.jit(WOOD, 0.12), 'fblrt') // on boards, off the damp floor
  for (let i = 0; i < 25; i++) if (i !== 17) bag(a + (i % 5) * w, 0.05, c + Math.floor(i / 5) * w, i) // one place empty
}
// One leaf as the game hangs it: the hinge at the origin, reaching to -x, its face to +z, half the bar across its back.
const leaf = (b) => b.at(0, 0, 0, () => { T.leaf(b, VT.door.half - 0.01, VT.door.high - 0.02, { rows: 3 }); b.box(0.63, 1.42, -0.13, 1.24, 0.18, 0.12, WOOD, 'btdlr'); b.box(0.35, 1.36, -0.13, 0.12, 0.3, 0.16, DULL, 'btdlr') }, 0, [-1, 1, 1])
const open = (b) => { for (const s of SIDES) b.at(s * VT.door.half, 0, -0.05, () => T.leaf(b, VT.door.half - 0.01, VT.door.high - 0.02, { rows: 3 }), s > 0 ? pi / 2 + 0.06 : pi / 2 - 0.06, [1, 1, s]) }
function daylight(b) { // what shows through the open doors: sunlit paving, a bright haze, the fronts across the square
  K.paving(b, { x0: -7, x1: 7, z0: 0.8, z1: 9, y: -0.01, nx: 7, nz: 4, color: () => b.jit([1.05, 0.9, 0.66], 0.05), bed: 0xa88a62 }); K.slab(b, -VT.door.half, VT.door.half, 0, 0.82, 0.005, IVORY)
  const m = faceTo(0, 9, pi); pane(b, m, -9, 9, 0, 4.2, 0, [1.1, 0.95, 0.7]); pane(b, m, -9, 9, 4.2, 9, 0, [0.75, 1.05, 1.2]); pane(b, m, -9, 9, 4.0, 4.4, 0.05, [1.2, 1.08, 0.86]); pane(b, m, -9, 9, 0, 0.7, 0.05, [0.95, 0.8, 0.58]) // a sunlit wall across the way, and sky
}
export default {
  id: 'aerarium', kind: 'grand', name: 'The Aerarium, the vaults of the treasury', sub: 'Under the Temple of Saturn, Roman Forum',
  notes: [
    { kind: 'known', text: 'The aerarium: Rome’s public money, kept in the Temple of Saturn and looked after by the quaestors. Army standards and the Senate’s decrees were lodged with it.' },
    { kind: 'known', text: 'In January 49 BC the consul Lentulus came to open the inner treasury and fled on a sudden alarm. Caesar tells it himself. He took the money only that spring.' },
    { kind: 'known', text: 'How Caesar got in is told in two ways. Plutarch: no keys, so smiths were sent for. Dio: soldiers cut through the bolt. Caesar himself mentions neither.' },
    { kind: 'known', text: 'Pliny reports what Caesar carried off: 15,000 bars of gold, 30,000 of silver, and 30 million sesterces in coin.' },
    { kind: 'likely', text: 'The treasury probably lay in the front part of the temple’s podium. A threshold survives there, on the side towards the square.' },
    { kind: 'guessed', text: 'All these rooms: the vaults, the three bays, the priests’ oil, the shelves and the drain in the floor. Nobody knows the treasury’s plan. They follow our story.' },
    { kind: 'guessed', text: 'The standards on the walls, the clerks’ table and the small scales by the doors, and the bronze laws among the rolls.' },
  ],
  pieces: {
    vault: { versions: ['near'], cell: 0.22, ground: 0, draw: vault },
    vaulting: { versions: ['near'], cell: 0.25, ground: 0, draw: vaulting },
    fittings: { versions: ['near'], cell: 0.16, ground: 0.5, draw: fittings },
    treasure: { versions: ['near'], cell: 0.16, ground: 0.6, draw: treasure },
    open: { versions: ['near'], cell: 0.16, ground: 0, draw: open },
    leaf: { versions: ['near'], cell: 0.16, ground: 0, draw: leaf },
    daylight: { versions: ['near'], cell: 0.3, ground: 0, draw: daylight },
  },
}
