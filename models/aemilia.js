// The Basilica Aemilia as Lucius Aemilius Paullus rebuilt it from 55 BC, shown finished but for one corner. Outside: `front` (steps, arches, the vaults of the walk), `shops`, `terrace` (over both, with its railing and stair heads), `stair-shut` or `stair-open`,
// `body` (ends and back), `roof` (with the hall's front over the terrace, and all you see looking up), `scaffold`. Within: `hall`, `galleries`, `works`; `sunlight` and `shafts` by day. `shut` closes the doors until the hall is there. All measures come from D in gallery/plan/aemilia.js; what other halls can use is in kit/hall.js.
import { C as COL, dim, mix } from '../kit/parts.js'
import { hanging } from '../kit/kit.js'
import * as K from '../kit/forum.js'
import * as H from '../kit/hall.js'
import { D, bayX, pierX, colX, sideZ, trades, things, poles, lampStands, scaffold } from '../gallery/plan/aemilia.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, max, round } = Math
const { STONE: S, range, faceTo, under, on, pane, skin, lamp, bar, figure, swell } = K
const F = D.floor, SIDES = [1, -1], T1 = F + D.front1, U = T1 + D.beam1, T2 = U + D.front2, U2 = T2 + D.beam3, CEIL = 6.5, GAL = D.terrace, WALL = D.shops
const WHITE = [1.12, 1.06, 0.84], IVORY = S.ivory, TRAV = [1.03, 0.91, 0.66], WARM = 0xeed2a4, OCHRE = 0xe2ab5a, RED = 0x9c3a2c, WINE = 0x7a2a30, BLUE = 0x2f5a78, WOOD = 0x9a5434, CIPO = 0x9db592, GOLD = S.gilt, TUFA = 0xbc9a70
const O1 = F + D.order, B1 = O1 + D.beam, R1 = B1 + D.rail, O2 = R1 + D.order2, B2 = O2 + D.beam2 // hall: top of the lower order, its beam, the rail, upper order, its beam
const mirror = (b, s, fn) => b.at(0, 0, 0, fn, 0, [s, 1, 1])
const wide1 = (k) => (k ? D.bay : D.middle) / 2
const ringTop = (b, y, high, o, sides, z1 = D.front) => { const [p, c] = K.beamProfile(b, y, high, o); b.frame(p, -D.end, D.end, D.back, z1, c, b.level ? 9 : 99, sides) }
const lowBeam = { stone: WHITE, pale: IVORY, frieze: IVORY, out: 0.4 }, highBeam = { stone: WHITE, pale: IVORY, frieze: OCHRE, out: 0.42, plain: true }

// ------------------------------------------------------------------------------------------------------------ the front
const bays = range(15).map((i) => i - 7)
function front(b) {
  const m = faceTo(0, D.front, 0), thick = D.front - D.frontIn, near = b.level === 2
  H.flight(b, faceTo(0, 13.65, 0), -D.end, D.end, F, 3, D.tread, { stone: TRAV, ends: 'lr' })
  K.paving(b, { x0: -D.end, x1: D.end, z0: D.frontIn, z1: 13.65, y: F, nx: near ? 26 : 1, nz: 1, joint: near ? 0.02 : 0, color: () => b.jit(TRAV, near ? 0.05 : 0) })
  H.arcade(b, m, bays.map((k) => ({ u: bayX(k), half: k ? D.half : D.midHalf, spring: k ? D.spring : D.midSpring, wide: wide1(k) })), { y: F, high: D.front1, thick, stone: TRAV, inner: WARM, ends: [-D.end, D.end], ring: WHITE })
  H.piersFront(b, m, pierX, { y: F, high: D.front1, r: 0.31, stone: WHITE, plinth: 0.3, dado: IVORY })
  ringTop(b, T1, D.beam1, lowBeam, 'f')
  H.doricFrieze(b, m, -D.end + 0.25, D.end - 0.25, T1 + 0.33, 0.29, { step: D.bay / 4, field: RED, stone: IVORY, relief: WHITE, gold: GOLD })
  if (!b.level) return
  // the cross vaults of the walk
  for (const k of bays) H.groin(b, bayX(k) - wide1(k), bayX(k) + wide1(k), D.walk, D.frontIn, F + 3.95, 1.22, 0xf3dcb0, { rib: RED })
  for (const x of pierX.slice(1, -1)) for (const [z, y] of [[D.walk, 0], [D.frontIn, pi]]) on(b, faceTo(0, z, y), y ? -x : x, F + 3.8, 0, () => b.box(0, 0, 0.09, 0.62, 0.17, 0.18, IVORY, 'flrd')) // foot stones of the vaults
  for (const k of [-6, -2, 2, 6]) { b.at(bayX(k), F + 5.1, D.endWalk, () => hanging(b, 1.9, 1)); lamp(b, bayX(k), F + 3.2, D.endWalk, 5, 0.8) }
}

// ------------------------------------------------------------------------------------------------------------ the terrace over the walk and the shops
const hutX = bayX(7)
function terrace(b) {
  const near = b.level === 2, y = D.terrace, m = faceTo(0, D.front, 0)
  const free = (x, z) => !(abs(abs(x) - hutX) < 1.4 && z < D.hut)
  K.paving(b, { x0: -D.end, x1: D.end, z0: WALL, z1: D.front, y, nx: near ? 26 : 1, nz: near ? 4 : 1, joint: near ? 0.02 : 0, keep: near ? free : null, color: (i, j) => b.jit(near && (i * 3 + j * 5) % 7 < 2 ? 0xe6cfa4 : TRAV, near ? 0.05 : 0) })
  pane(b, m, -D.end, D.end, U - 0.02, y, 0, WHITE); for (const s of SIDES) { const e = faceTo(s * D.end, 0, (s * pi) / 2); pane(b, e, s > 0 ? -D.front : WALL, s > 0 ? -WALL : D.front, U - 0.02, y, 0, WHITE) }
  // the railing, and the builder's name over the middle arch
  const o = { stone: WHITE, field: WINE, lattice: IVORY, thick: 0.2, post: 0.46, both: true }
  H.rail(b, faceTo(0, D.rail1 + 0.1, 0), pierX.map((x) => max(-26.1, Math.min(26.1, x * 1.0077))), y, D.railHigh, o)
  for (const s of SIDES) { const zs = [WALL + 0.23, 5.35, 8.7, D.rail1]; H.rail(b, faceTo(s * 26.2, 0, (s * pi) / 2), s > 0 ? zs.map((z) => -z).reverse() : zs, y, D.railHigh, o) }
  b.box(0, y + 0.04, D.rail1 + 0.12, 4.5, D.railHigh - 0.06, 0.16, WHITE, b.level ? 'fblrt' : 'fb')
  if (!near) { for (const s of SIDES) b.box(s * hutX, y, (WALL + D.hut) / 2, 2.8, 2.75, D.hut - WALL, OCHRE, 'flrt'); return }
  // stair heads against the wall of the hall
  for (const s of SIDES) {
    const X = s * hutX, w = 1.4, z1 = D.hut, f = faceTo(X, z1, 0, y), hi = 3.1, lo = 2.5, d = z1 - WALL
    skin(b, f, -w, w, 0, lo, OCHRE, { holes: [[-0.65, 0.65, 0, 2.15]], du: 9, dv: 9 }); for (const e of SIDES) { bar(b, f, e * 0.74, 0, e * 0.74, 2.15, 0.18, 0.07, IVORY); const q = faceTo(X + e * w, 0, (e * pi) / 2, y), a = e > 0 ? -z1 : WALL, c = e > 0 ? -WALL : z1; b.quad(q(a, 0, 0), q(c, 0, 0), q(c, e > 0 ? hi : lo, 0), q(a, e > 0 ? lo : hi, 0), OCHRE); pane(b, q, a, c, 0, 0.8, 0.03, WINE); const n = [f(e * 0.65, 0, -d), f(e * 0.65, 0, 0), f(e * 0.65, 2.15, 0), f(e * 0.65, 2.15, -d)]; b.quad(...(e > 0 ? n : n.reverse()), 0xb98a5a, 0.5, 1, 1, 0.5) }
    bar(b, f, -0.95, 2.25, 0.95, 2.25, 0.2, 0.1, IVORY); b.quad(f(-0.65, 2.15, -d), f(0.65, 2.15, -d), f(0.65, 2.15, 0), f(-0.65, 2.15, 0), 0x8a6240); for (const e of SIDES) pane(b, f, e > 0 ? 0.84 : -w, e > 0 ? w : -0.84, 0, 0.8, 0.03, WINE)
    for (let i = 0; i < 6; i++) { const z = -0.12 - i * 0.34, v = -i * 0.25; b.quad(f(-0.65, v, z + (i ? 0 : 0.12)), f(0.65, v, z + (i ? 0 : 0.12)), f(0.65, v, z - 0.34), f(-0.65, v, z - 0.34), dim(TRAV, 1 - i * 0.12)) } pane(b, f, -0.65, 0.65, -1.5, 2.15, -d + 0.02, 0x3a241a)
    H.shed(b, X - w - 0.12, X + w + 0.12, z1 + 0.25, WALL, y + lo - 0.02, y + hi, { rows: 1, pitch: 0.75 }); pane(b, faceTo(X, z1 + 0.25, 0, y), -w - 0.12, w + 0.12, lo - 0.14, lo + 0.03, 0, IVORY); b.quad([X - w - 0.12, y + lo - 0.13, z1], [X + w + 0.12, y + lo - 0.13, z1], [X + w + 0.12, y + lo - 0.13, z1 + 0.25], [X - w - 0.12, y + lo - 0.13, z1 + 0.25], WOOD)
  }
  for (const k of [-3.5, -1.5, 1.5, 3.5]) { const x = k * D.bay; b.box(x, y + 0.38, WALL + 0.5, 2.1, 0.12, 0.5, WHITE, 'flrtd'); for (const e of SIDES) b.box(x + e * 0.75, y, WALL + 0.5, 0.2, 0.38, 0.4, IVORY, 'flr') }
  for (const s of SIDES) K.torch(b, s * 2.1, y + 2.4, WALL, 0)
}
const leafOf = (b, x, z, y, h) => { b.box(x, y, z, 1.3, h, 0.07, 0x7a4429, 'lrt'); for (const t of [0, pi]) { const m = faceTo(x, z, t, y); pane(b, m, -0.65, 0.65, 0, h, 0.04, 0x7a4429); if (b.level === 2) for (const e of SIDES) for (const v of [0.18, h / 2 + 0.08]) K.framed(b, m, e * 0.31 - 0.24, e * 0.31 + 0.24, v, v + h / 2 - 0.28, 0x5a2f1e, 0x8f5535, { t: 0.05, h: 0.055 }) } }
const stairDoors = [[8.52, F, 2.6], [D.hut - 0.08, D.terrace, 2.15]] // [z, floor, height]: in the shop row, on the terrace
function stairShut(b) { for (const s of SIDES) for (const [z, y, h] of stairDoors) leafOf(b, s * hutX, z, y, h) }
function stairOpen(b) { for (const s of SIDES) for (const [z, y, h] of stairDoors) b.at(s * hutX - 0.58, 0, z - 0.68, () => leafOf(b, 0, 0, y, h), pi / 2) }

// A painted portrait on a gilt shield, radius 1: about 60 triangles.
function portrait(b, i) {
  const field = [RED, BLUE][i % 2]; if (!b.level) return b.quad([-0.8, -0.8, 0.05], [0.8, -0.8, 0.05], [0.8, 0.8, 0.05], [-0.8, 0.8, 0.05], field)
  b.both(() => b.at(0, 0, 0, () => b.lathe([[1, 0], [0.92, 0.16], [0.76, 0.08]], 10, [GOLD, dim(GOLD, 0.8)]), 0, 1, pi / 2)); b.at(0, 0, 0, () => b.lathe([[0.78, 0.08], [0, 0.1]], 10, field), 0, 1, pi / 2); b.at(0, 0, -0.03, () => b.lathe([[0, 0], [1, 0]], 6, dim(GOLD, 0.6)), 0, 1, -pi / 2)
  swell(b, [[0, -0.62, 0.42, 0.24], [0, -0.32, 0.32, 0.3], [0, -0.2, 0.12, 0.26]], WHITE, { n: 3, cap: false }); swell(b, [[0, -0.24, 0.12, 0.28], [0, 0.04, 0.2, 0.36], [0, 0.3, 0.17, 0.3]], 0xe9b48c, { n: 3, cap: false }); swell(b, [[0, 0.24, 0.23, 0.36], [0, 0.42, 0.14, 0.24]], i % 4 === 1 ? 0x9a8c7c : 0x5a3420, { n: 3 })
}
// ------------------------------------------------------------------------------------------------------------ the shops
const shopCells = bays.map((k) => ({ k, x: bayX(k), w: 2 * wide1(k) - D.thickShop, loft: ![0, 5, 7].includes(abs(k)), floor: k % 5 ? undefined : TRAV, open: k === 0 ? [2.25, 4.6] : abs(k) === 5 ? [1.42, 4.3] : abs(k) === 7 ? [0.65, 2.6] : [1.2, 3.1], through: k === 0 ? [D.midDoor, D.midDoorHigh] : abs(k) === 5 ? [D.half, D.doorHigh] : null, ...(k === -7 ? { from: -25.72 } : k === 7 ? { to: 25.72 } : {}) }))
function shops(b) {
  const near = b.level === 2
  H.shopRow(b, { cells: shopCells, z0: D.shops, z1: D.walk, y: F, high: 5.1, top: 6.3, front: WARM, dado: RED, plaster: 0xefcf9a, wood: WOOD, fit: (c) => near && fit(b, c.k) })
  if (near) for (const k of bays) if (k % 5) { const x = bayX(k), w = wide1(k) - 0.55; for (const s of SIDES) pane(b, faceTo(0, D.walk, 0), x + s * (w + 0.27) - 0.24, x + s * (w + 0.27) + 0.24, F, F + 1.15, 0.03, WINE) } // painted feet between the shops
  K.paving(b, { x0: -25.72, x1: 25.72, z0: D.walk, z1: D.frontIn, y: F, nx: near ? 24 : 1, nz: near ? 3 : 1, joint: near ? 0.02 : 0, color: (i, j) => b.jit(j === 1 && near ? 0xd9bd8e : TRAV, near ? 0.06 : 0) })
  if (!near) return
  for (const [x, h, v] of [[0, D.midDoor, D.midDoorHigh], [D.side, D.half, D.doorHigh], [-D.side, D.half, D.doorHigh]]) K.doorway(b, faceTo(x, D.shops, 0, F), h, v, D.wall, { stone: WHITE, trim: IVORY, sill: S.africano, t: 0.22, lintel: 0.5 })
  // a board for a game, scratched into the walk
  b.at(9.2, F + 0.012, 11.2, () => { for (let i = 0; i < 4; i++) { const a = (i * pi) / 4; b.quad([-sin(a) * 0.4 - cos(a) * 0.015, 0, -cos(a) * 0.4 + sin(a) * 0.015], [-sin(a) * 0.4 + cos(a) * 0.015, 0, -cos(a) * 0.4 - sin(a) * 0.015], [sin(a) * 0.4 + cos(a) * 0.015, 0, cos(a) * 0.4 - sin(a) * 0.015], [sin(a) * 0.4 - cos(a) * 0.015, 0, cos(a) * 0.4 + sin(a) * 0.015], 0x7a5a3a) } for (let i = 0; i < 12; i++) { const P = (k, r) => [sin((k * tau) / 12) * r, 0.002, cos((k * tau) / 12) * r]; b.quad(P(i, 0.42), P(i + 1, 0.42), P(i + 1, 0.38), P(i, 0.38), 0x7a5a3a) } for (const [x, z, c] of [[0.1, 0.12, WHITE], [-0.2, 0.05, WHITE], [0.02, -0.28, WINE]]) b.at(x, 0, z, () => b.lathe([[0.05, 0], [0.05, 0.04], [0, 0.04]], 5, c)) })
  for (const k of [-6, -4, -3, -2, -1, 1, 2, 3, 4, 6]) lamp(b, bayX(k), F + 2.6, D.walk - 0.7, 5, 0)
}
const heap = (b, x, z, n, c, r = 0.06) => b.at(x, 0, z, () => b.lathe([[r, 0], [r, 0.045 * n], [0, 0.045 * n]], 5, c))
function fit(b, k) { // counter and wares; origin: the middle of the threshold, +z the walk
  if (abs(k) === 7) return H.flight(b, faceTo(0, -4.0, 0), -1.42, 1.42, 3.0, 12, 0.3, { stone: TRAV, ends: '' }) // the stairs up
  const what = trades[k]; if (!what) return
  b.at(0, 0, -0.45, () => {
    const c = b.jit(k % 2 ? WINE : 0x3f6a5c, 0.05)
    b.box(0, 0, 0, 2.1, 0.9, 0.55, c, 'fblr'); b.box(0, 0.9, 0, 2.2, 0.1, 0.66, WHITE, 'fblrtd'); for (const u of [-0.7, 0, 0.7]) K.framed(b, faceTo(u, 0.28, 0, 0.12), -0.28, 0.28, 0, 0.66, GOLD, dim(c, 0.8), { t: 0.04, h: 0.01 })
    b.at(0, 1.0, 0, () => {
      if (what === 'coins' || what === 'scales') {
        b.box(-0.72, 0, 0, 0.42, 0.06, 0.4, WOOD, 'fblrt'); for (let i = 0; i < 6; i++) b.at(-0.72, 0.06, 0, () => heap(b, ((i % 3) - 1) * 0.13, (((i / 3) | 0) - 0.5) * 0.17, 1 + ((i * 7 + k * k) % 4), i % 4 === 1 ? S.greyGranite : i % 3 ? GOLD : 0xc9823a, 0.06))
        for (const [x, z, n] of [[-0.25, 0.1, 3], [-0.1, 0.16, 1], [-0.2, -0.1, 5]]) heap(b, x, z, n, GOLD)
        b.at(0.35, 0, 0, () => { b.lathe([[0.12, 0], [0.03, 0.05], [0.02, 0.62], [0, 0.66]], 5, S.bronze); b.box(0, 0.58, 0, 0.7, 0.03, 0.03, GOLD, 'fbtd'); for (const s of SIDES) b.at(s * 0.33, 0, 0, () => { b.both(() => b.tri([-0.12, 0.26, 0], [0.12, 0.26, 0], [0, 0.58, 0], S.bronze)); b.lathe([[0, 0.2], [0.13, 0.27]], 6, GOLD); b.both(() => b.lathe([[0.13, 0.27], [0, 0.22]], 6, dim(GOLD, 0.7))) }) })
        b.at(0.82, 0, 0.05, () => { b.box(0, 0, 0, 0.3, 0.03, 0.36, WOOD, 'fblrt'); b.box(0, 0.03, 0, 0.22, 0.012, 0.28, 0x3a2a22, 't') })
      } else if (what === 'jewels') { for (const [x, c] of [[-0.7, 0x2f7a6a], [-0.35, RED], [0, 0xe9c98a], [0.35, BLUE]]) { b.at(x, 0, 0, () => { b.lathe([[0.09, 0], [0.07, 0.24], [0.11, 0.3], [0, 0.42]], 6, 0xe8cfa2); b.lathe([[0.1, 0.14], [0.11, 0.2]], 6, GOLD); b.at(0, 0.17, 0.12, () => b.blob(0, 0, 0, 0.04, 0.05, 0.03, c, 5)) }) } b.box(0.78, 0, 0, 0.36, 0.2, 0.3, 0x7a4a2c); b.box(0.78, 0.2, 0, 0.38, 0.05, 0.32, GOLD) }
      else if (what === 'books') for (let i = 0; i < 6; i++) b.at(-0.8 + i * 0.3, 0, 0, () => { if (i % 3 === 2) { b.lathe([[0.13, 0], [0.13, 0.34], [0, 0.34]], 7, 0x7a3a2a); for (const [x, z] of [[0, 0], [0.06, 0.04], [-0.06, 0.03]]) b.limb([x, 0.3, z], [x, 0.5, z], 0.035, 0.035, IVORY, 4) } else for (const [y, x] of [[0.04, -0.05], [0.04, 0.05], [0.11, 0]]) b.limb([x, y, -0.2], [x, y, 0.2], 0.04, 0.04, IVORY, 5) })
      else for (let i = 0; i < 6; i++) b.at(-0.8 + i * 0.32, 0, 0, () => { for (let j = 0; j <= (i * 5) % 4; j++) { b.box(0, j * 0.06, 0, 0.24, 0.05, 0.34, b.jit(WOOD, 0.1), 'fblrt', j * 0.15) } })
    })
  })
  // shelf and strongbox at the back
  b.at(0, 0, -3.95, () => {
    for (const y of [1.6]) { b.box(-0.2, y, 0.2, 1.9, 0.06, 0.36, WOOD, 'fblrtd'); for (let i = 0; i < 4; i++) { const x = -0.95 + i * 0.5, c = [0xd9a66a, 0x9c4a34, 0x4f7a6a, 0xe3c48a][(i + k * k) % 4]; if ((i + k) % 2) b.at(x, y + 0.06, 0.2, () => b.lathe([[0.08, 0], [0.13, 0.14], [0.06, 0.3]], 5, c)); else b.box(x, y + 0.06, 0.2, 0.28, 0.22, 0.26, c, 'flrt') } }
    if (what !== 'books') { b.box(-0.85, 0, 0.45, 0.8, 0.6, 0.55, 0x6a4028, 'flrt'); for (const u of [-0.25, 0.25]) b.box(-0.85 + u, 0, 0.45, 0.07, 0.63, 0.59, S.bronze, 'ft'); b.box(-0.85, 0.3, 0.74, 0.14, 0.16, 0.05, GOLD, 'flrt') }
  })
}

// ------------------------------------------------------------------------------------------------------------ the ends and the back
const gableHoles = [[-5.55, -4.45, 12.75, 14.8], [-3.95, -2.85, 12.75, 15.5], [-2.35, -1.25, 12.75, 14.8]] // [z0, z1, y0, y1]
const backWins = bays.filter((k) => abs(k) !== 5).map(bayX)
const masonry = (b, m, half, sill, spring) => H.blocks(b, m, -half, half, sill, spring + half, { course: 0.55, block: 1.25, round: [spring, half] })
const ledge = (b, m, u0, u1) => b.quad(m(u0, F, 0.06), m(u1, F, 0.06), m(u1, F, 0), m(u0, F, 0), TRAV)
// The painted upper storey of the hall: ochre over a wine-red foot, flat posts, windows. us: windows, posts at ps.
function upperWall(b, m, u0, u1, us, ps) {
  const near = b.level === 2; skin(b, m, u0, u1, U, T2, OCHRE, { du: near ? 4 : 99, dv: 9, vary: 0.03 }); H.flatWindows(b, m, H.windowHoles(us, U + 1.35, U + 3.0, { w: 1.15, pair: false })); if (near) skin(b, m, u0, u1, U, U + 0.8, WINE, { du: 7, h: 0.03, vary: 0.03 }); for (const p of ps) flatPost(b, m, p)
}
const flatPost = (b, m, u) => { bar(b, m, u, U, u, U + 0.8, 0.72, 0.2, IVORY); bar(b, m, u, U + 0.8, u, T2 - 0.24, 0.44, 0.12, WHITE); bar(b, m, u - 0.33, T2 - 0.12, u + 0.33, T2 - 0.12, 0.24, 0.2, WHITE) }
function body(b) {
  const near = b.level === 2
  for (const s of SIDES) {
    const m = faceTo(s * D.end, 0, (s * pi) / 2), u = (z) => -s * z, zs = s > 0 ? sideZ : [...sideZ].reverse()
    // two storeys of arches; the first one is the way into the walk
    const arches = (o) => zs.map((z) => ({ u: u(z), wide: D.bay / 2, ...o(z) })), open = (z) => abs(z - D.endWalk) < 0.1, E = [u(s > 0 ? D.front : D.back), u(s > 0 ? D.back : D.front)]
    H.arcade(b, m, arches((z) => ({ half: D.half, spring: open(z) ? D.endSpring : D.spring, blind: !open(z), fill: masonry })), { y: F, high: D.front1, thick: D.wall, stone: TRAV, inner: WARM, ends: E, ring: WHITE, back: false, n: 8 })
    skin(b, m, ...E, 0, F, TRAV, { holes: [[u(D.endWalk) - 1.2, u(D.endWalk) + 1.2, 0, F]], du: near ? 3 : 99, h: 0.06, vary: 0.04 })
    if (near) ledge(b, m, ...E)
    const posts = [...sideZ.map((z) => z + D.bay / 2), sideZ.at(-1) - D.bay / 2].map(u)
    H.piersFront(b, m, posts, { y: F, high: D.front1, r: 0.27, stone: WHITE, plinth: 0.3, dado: IVORY })
    upperWall(b, m, u(s > 0 ? WALL : D.back), u(s > 0 ? D.back : WALL), sideZ.slice(3).map(u), [4.27, ...sideZ.slice(3).map((z) => z + D.bay / 2), sideZ.at(-1) - D.bay / 2, -13.17].map(u))
    H.doricFrieze(b, m, E[0] + 0.25, E[1] - 0.25, T1 + 0.33, 0.29, { step: D.bay / 4, field: RED, stone: IVORY, relief: WHITE })
    if (near) for (const i of [1, 3, 5]) { const c = u(sideZ[i]); pane(b, m, c - 0.72, c + 0.72, F + 1.35, F + 2.55, -0.29, WINE); pane(b, m, c - 0.64, c + 0.64, F + 1.43, F + 2.47, -0.26, 0xf6ead0); for (let k = 0; k < 5; k++) pane(b, m, c - 0.54, c + 0.5 - ((k * 7 + i) % 4) * 0.13, F + 2.28 - k * 0.18, F + (k ? 2.34 : 2.4) - k * 0.18, -0.235, k ? 0x6a4a3a : RED) } // whitened boards with notices of sales
    // the passage of the walk: floor of the arch, steps down
    H.flight(b, faceTo(s * D.end, D.endWalk, (s * pi) / 2), -1.45, 1.45, F, 3, D.tread, { stone: TRAV })
    K.slab(b, s > 0 ? 25.7 : -D.end, s > 0 ? D.end : -25.7, D.endWalk - 1.2, D.endWalk + 1.2, F, TRAV)
    if (b.level) { const q = faceTo(s * 25.7, D.endWalk, (-s * pi) / 2, F), top = F + D.front1; for (const e of SIDES) pane(b, q, e > 0 ? 1.2 : -1.7, e > 0 ? 1.7 : -1.2, 0, D.endSpring, 0, WARM); K.overArch(b, q, 1.2, D.endSpring, 1.7, top, WARM, { n: 14 }) }
    // the end of the nave above the lower roofs
    const g = m, holes = gableHoles.map(([a, c, y0, y1]) => (s > 0 ? [-c, -a, y0, y1] : [a, c, y0, y1])), top = (z) => 15.2 + 1.8 * (1 - abs(z + 3.4) / 4.6)
    if (b.level) {
      const cuts = [...new Set([-8, 1.2, -3.4, ...gableHoles.flatMap((q) => [q[0], q[1]])])].sort((p, q) => p - q)
      for (let i = 0; i < cuts.length - 1; i++) { const [a, c] = [cuts[i], cuts[i + 1]], q = gableHoles.find((h) => a >= h[0] - 0.01 && c <= h[1] + 0.01), L = s > 0 ? [-c, -a] : [a, c], t = s > 0 ? [top(c), top(a)] : [top(a), top(c)], y = q ? q[3] : U2; if (q) pane(b, g, ...L, U2, q[2], 0, b.jit(TRAV, 0.03)); b.quad(g(L[0], y, 0), g(L[1], y, 0), g(L[1], t[1], 0), g(L[0], t[0], 0), b.jit(TRAV, 0.03)) }
      H.highWindows(b, g, holes, { rows: 4 }); for (const e of [-7.7, 0.9]) bar(b, g, u(e), U2, u(e), 15.1, 0.6, 0.1, IVORY)
      bar(b, g, u(-3.4) - 3.3, 15.68, u(-3.4) + 3.3, 15.68, 0.12, 0.09, IVORY)
    } else { pane(b, g, u(-3.4) - 4.6, u(-3.4) + 4.6, U2, 15.2, 0, TRAV); b.tri(g(u(-3.4) - 4.6, 15.2, 0), g(u(-3.4) + 4.6, 15.2, 0), g(u(-3.4), 17, 0), TRAV); pane(b, g, u(-3.4) - 2, u(-3.4) + 2, 12.8, 15, 0.06, 0x4d6a74) }
    for (const [z0, z1] of [[D.eaveS[0], 1.05], [D.eaveN[0], -7.85]]) { const wall = z0 > 0 ? WALL : D.back, h = (z) => D.eaveY + ((D.shed - D.eaveY) * (z - z0)) / (z1 - z0), q = [m(u(wall), U2 - 0.02, 0), m(u(z1), U2 - 0.02, 0), m(u(z1), h(z1), 0), m(u(wall), h(wall), 0)]; b.quad(...((z0 > 0) === (s > 0) ? q : q.reverse()), TRAV); bar(b, m, u(z0), D.eaveY - 0.02, u(z1), D.shed - 0.02, 0.24, 0.33, IVORY) }
  }
  // the back: green striped columns that once stood open, walled up with tufa between, two gaps left as doors
  const m = faceTo(0, D.back, pi), doors = SIDES.map((s) => [s * D.side - D.half, s * D.side + D.half, F, F + D.doorHigh]), W = [-D.end, D.end], all = [-25.9, ...colX, 25.9]
  skin(b, m, ...W, 0, F, TRAV, { holes: doors.map((q) => [q[0], q[1], 0, F]), du: near ? 3 : 99, h: 0.06, vary: 0.04 }); if (near) ledge(b, m, ...W)
  H.blocks(b, m, ...W, F, T1, { holes: doors, course: 0.9, block: 2.5 })
  upperWall(b, m, ...W, bays.map(bayX), all)
  H.piersFront(b, m, all, { y: F, high: D.front1, r: 0.29, style: 'ionic', stone: CIPO, white: WHITE, fluted: false })
  for (const s of SIDES) { const f = faceTo(s * D.side, D.back, pi, F); K.doorway(b, f, D.half, D.doorHigh, D.wall, { stone: WHITE, trim: IVORY, sill: TRAV, t: 0.24, lintel: 0.5 }); H.flight(b, faceTo(s * D.side, D.back, pi), -1.45, 1.45, F, 3, D.tread, { stone: TRAV }) }
  ringTop(b, T1, D.beam1, lowBeam, 'blr'); ringTop(b, T2, D.beam3, highBeam, 'blr', WALL)
  for (const s of SIDES) if (near) for (const [z, yaw] of [[D.back - 0.02, pi]]) for (const e of SIDES) K.torch(b, s * D.side + e * 1.95, F + 2.6, z, yaw)
  if (near) for (const e of SIDES) K.torch(b, -D.end - 0.02, F + 2.7, D.endWalk + e * 1.7, -pi / 2)
}

// ------------------------------------------------------------------------------------------------------------ roofs, and all you see looking up
const clerestory = range(13).map((i) => (i - 6) * 3.9), highPosts = range(14).map((i) => (i - 6.5) * 3.9)
function roof(b) {
  const near = b.level === 2, X = D.end + 0.28
  H.saddle(b, -D.end, D.end, -8.0, 1.2, D.eave, D.ridge, { out: 0.45, end: 0.28, wood: WOOD, rows: 2, pitch: 1.4 })
  for (const [[z0, wall], z1, yaw] of [[D.eaveS, 1.05, 0], [D.eaveN, -7.85, pi]]) {
    H.shed(b, -X, X, z0, z1, D.eaveY, D.shed, { rows: 2, pitch: 1.5 }); const e = faceTo(0, z0, yaw); pane(b, e, -X, X, D.eaveY - 0.14, D.eaveY + 0.06, 0, IVORY)
    if (b.level) { const q = [[-X, D.eaveY - 0.12, wall], [X, D.eaveY - 0.12, wall], [X, D.eaveY - 0.12, z0], [-X, D.eaveY - 0.12, z0]]; b.quad(...(z0 > 0 ? q : q.reverse()), WOOD) }
  }
  // the hall's own front, over the terrace
  const h = faceTo(0, WALL, 0); upperWall(b, h, -D.end, D.end, bays.filter((k) => k % 5 && abs(k) !== 7).map(bayX), [-26.1, ...pierX.slice(1, -1), 26.1]); ringTop(b, T2, D.beam3, highBeam, 'f', WALL)
  if (near) for (const x of [0, D.side, -D.side]) { const q = faceTo(x, WALL, 0, D.terrace), w = x ? 0.75 : 1.0; pane(b, q, -w, w, 0, 2.7, 0.06, 0x6b3a26); pane(b, q, -0.02, 0.02, 0, 2.7, 0.08, 0x3a1f16); for (const e of SIDES) { bar(b, q, e * (w + 0.12), 0, e * (w + 0.12), 2.7, 0.24, 0.12, IVORY); for (const v of [0.2, 1.45]) K.framed(b, q, e * w * 0.5 - w * 0.36, e * w * 0.5 + w * 0.36, v, v + 1.05, S.bronze, 0x8f5535, { t: 0.05, h: 0.08 }) } bar(b, q, -w - 0.36, 2.84, w + 0.36, 2.84, 0.28, 0.18, IVORY) }
  const outer = H.windowHoles(clerestory, 13.35, 14.85, { w: 0.95, gap: 0.35 })
  for (const [z, yaw] of [[1.05, 0], [-7.85, pi]]) {
    const m = faceTo(0, z, yaw)
    if (!b.level) { pane(b, m, -D.end, D.end, 12.6, D.eave, 0, IVORY); for (const u of clerestory) pane(b, m, u - 1.1, u + 1.1, 13.35, 14.85, 0.05, 0x4d6a74); continue }
    skin(b, m, -D.end, D.end, 12.6, D.eave, IVORY, { du: 3.9, dv: 9 }); H.flatWindows(b, m, outer); for (const u of highPosts) H.leafPilaster(b, m, u, 12.9, D.eave - 0.05, 0.42, { stone: WHITE, leaf: null })
  }
  if (!b.level) return
  // within: the wall over the upper columns, painted fields, the same windows full of light
  for (const [z, yaw] of [[0.8 - 0.25, pi], [-7.6 + 0.25, 0]]) {
    const m = faceTo(0, z, yaw); skin(b, m, -25.7, 25.7, B2, D.eave, 0xf6e2ba, { du: 5, dv: 9 }); H.flatWindows(b, m, outer, { side: 'in' }); pane(b, m, -25.7, 25.7, B2 + 0.3, 13.0, 0.03, BLUE); K.swags(b, m, -25.3, 25.3, B2 + 0.38, 1.0, { wide: 3.9, color: 0x7f9a52, h: 0.05 }); K.run(b, m, -25.7, 25.7, [[0.03, 13.0], [0.1, 13.06], [0.1, 13.16], [0, 13.2]], WHITE, { step: 6 }); for (const u of highPosts) H.leafPilaster(b, m, u, B2, D.eave - 0.45, 0.4, { stone: WHITE })
  }
  H.trusses(b, highPosts, -7.35, 0.55, D.eave - 0.4, 1.7, { x0: -25.9, x1: 25.9, wood: 0xa85a36, boards: [0x2f5f86, 0x3b7196] })
  for (const [z0, z1] of [[0.8, D.hall], [D.backIn, -7.6]]) K.joists(b, under(0, 11.4, 0), -25.7, 25.7, z0, z1, { n: 20, deep: 0.18, wide: 0.26, color: WOOD, back: 0xd9ab6c })
}

// ------------------------------------------------------------------------------------------------------------ the hall
// One small figure of the long frieze, about 40 triangles: x its place, 1 its height. hands: where its hands are.
const SKIN = 0xe0a57c, HAIR = 0x5a3322
function mini(b, x, { dress = 'tunic', c = IVORY, lean = 0, hands = [], step = 1, y = 0, hair = HAIR, turn = 1 } = {}) {
  const long = dress === 'long', X = (t) => x + lean * t, d = 0.13
  if (!long) for (const s of SIDES) { const f = x + s * 0.12 * step; b.quad([f - 0.035, y, d * 0.7], [f + 0.05, y, d * 0.7], [X(0.3) + s * 0.05 + 0.045, y + 0.42, d], [X(0.3) + s * 0.05 - 0.045, y + 0.42, d], SKIN) }
  swell(b, [[x - lean * (long ? 0.4 : 0), y + (long ? 0 : 0.32), long ? 0.15 : 0.13, d * 0.9], [X(0.55), y + 0.56, 0.085, d], [X(0.8), y + 0.75, 0.115, d * 1.1], [X(0.95), y + 0.83, 0.04, d * 0.8]], c, { n: 3, folds: 0.76, cap: false })
  const hx = X(1.05) + turn * 0.02, q = (l, r, v0, v1, z, c) => b.quad([l, y + v0, z], [r, y + v0, z], [r, y + v1, z], [l, y + v1, z], c); q(hx - 0.035, hx + 0.035, 0.78, 0.86, d * 1.1, SKIN); q(hx - 0.075, hx + 0.075, 0.83, 1.0, d * 1.3, SKIN); q(hx - 0.09, hx + 0.09, 0.96, 1.06, d * 1.45, hair); q(turn > 0 ? hx - 0.1 : hx + 0.03, turn > 0 ? hx - 0.03 : hx + 0.1, long ? 0.78 : 0.88, 0.97, d * 1.45, hair) // head in profile, hair behind it
  for (const [px, py] of hands) { const sx = X(0.78) + Math.sign(px) * 0.08, sy = y + 0.74, ex = x + px, ey = y + py, l = Math.hypot(ex - sx, ey - sy) || 1, nx = (-(ey - sy) / l) * 0.034, ny = ((ex - sx) / l) * 0.034; b.quad([sx - nx, sy - ny, d * 1.35], [ex - nx, ey - ny, d * 1.35], [ex + nx, ey + ny, d * 1.35], [sx + nx, sy + ny, d * 1.35], SKIN); }
}
const buckler = (b, x, y, r, c = GOLD, z = 0.2) => { for (let i = 0; i < 8; i++) { const a = (i * tau) / 8, q = ((i + 1) * tau) / 8; b.tri([x, y, z + 0.06], [x + cos(a) * r, y + sin(a) * r, z], [x + cos(q) * r, y + sin(q) * r, z], i % 2 ? c : dim(c, 0.74)) } }
const stick = (b, x0, y0, x1, y1, w, c, z = 0.17) => { const l = Math.hypot(x1 - x0, y1 - y0), nx = (-(y1 - y0) / l) * w, ny = ((x1 - x0) / l) * w; b.quad([x0 - nx, y0 - ny, z], [x1 - nx, y1 - ny, z], [x1 + nx, y1 + ny, z], [x0 + nx, y0 + ny, z], c) }
const RUST = 0xc4552f, SEA = 0x6fa39a, SAFF = 0xe8b04a, ROSE = 0xcf7f74
const scenes = { // each about 4.4 heights wide, centred
  walls(b) { for (const [x, y, w] of [[1.5, 0, 0.62], [0.95, 0, 0.42], [1.35, 0.24, 0.5], [1.72, 0.24, 0.2], [1.62, 0.48, 0.4]]) b.box(x, y, 0.06, w, 0.225, 0.16, b.jit(0xd9b68a, 0.08), 'flrt'); mini(b, 0.55, { c: RUST, lean: 0.08, hands: [[0.32, 0.86], [-0.02, 0.9]] }); b.box(0.72, 0.86, 0.1, 0.34, 0.2, 0.2, 0xe9cda0, 'flrd'); mini(b, 0.0, { c: IVORY, lean: 0.1, hands: [[0.24, 0.5]] }); mini(b, -0.6, { c: SAFF, lean: 0.05, hands: [[0.2, 0.62], [-0.12, 0.98]] }); swell(b, [[-0.72, 0.96, 0.1, 0.16], [-0.72, 1.1, 0.15, 0.2]], 0x9a6a3a, { n: 3 }); mini(b, -1.3, { dress: 'long', c: SEA, hands: [[0.25, 0.68]] }); stick(b, -1.02, 0, -1.02, 1.04, 0.015, GOLD) },
  brides(b) { // two men carry young women off; another runs, her cloak blown into an arch
    for (const [x, c, d] of [[-0.95, RUST, SAFF], [1.1, SEA, ROSE]]) { mini(b, x, { c, lean: 0.12, step: 1.3, hands: [[0.24, 0.72], [-0.1, 0.8]] }); swell(b, [[x - 0.5, 0.52, 0.09, 0.14], [x - 0.22, 0.76, 0.1, 0.22], [x + 0.06, 0.94, 0.1, 0.22], [x + 0.18, 1.0, 0.04, 0.2]], d, { n: 3, folds: 0.76 }); swell(b, [[x + 0.2, 0.98, 0.05, 0.24], [x + 0.3, 1.04, 0.055, 0.22]], HAIR, { n: 2 }); stick(b, x - 0.02, 0.92, x - 0.2, 1.08, 0.03, SKIN, 0.25) }
    mini(b, 0.12, { dress: 'long', c: IVORY, lean: 0.16, hands: [[0.32, 0.92], [-0.2, 0.95]] }); for (let i = 0; i < 5; i++) { const p = (k) => [0.18 + cos(pi - (k * pi) / 5) * 0.36, 0.88 + sin((k * pi) / 5) * 0.2], [x, y] = p(i), [X, Y] = p(i + 1); b.quad([x, y - 0.03, 0.06], [X, Y - 0.03, 0.06], [X, Y + 0.05, 0.06], [x, y + 0.05, 0.06], RUST) }
    mini(b, -1.75, { dress: 'long', c: SEA, lean: 0.08, hands: [[0.3, 0.86]] }); mini(b, 1.85, { dress: 'long', c: SAFF, lean: 0.12, hands: [[0.24, 0.9]] }) },
  tarpeia(b) { // she sinks between the shields that are heaped on her
    mini(b, 0, { dress: 'long', c: IVORY, y: -0.05, hands: [[0.32, 1.02], [-0.32, 1.02]] }); for (const [x, y, r, c] of [[-0.24, 0.2, 0.22, GOLD], [0.26, 0.18, 0.23, RUST], [0.02, 0.12, 0.2, 0x4f86a0], [-0.44, 0.1, 0.17, RUST], [0.5, 0.1, 0.17, GOLD]]) buckler(b, x, y, r, c)
    for (const [x, s, c] of [[-0.85, 1, RUST], [0.85, -1, SEA], [-1.4, 1, SAFF], [1.4, -1, ROSE]]) { mini(b, x, { c, lean: s * 0.1, turn: s, hands: [[s * 0.3, 0.8], [s * 0.16, 0.86]], hair: GOLD }); buckler(b, x + s * 0.3, 0.76, 0.2, abs(x) > 1 ? GOLD : [GOLD, 0x4f86a0][s > 0 ? 1 : 0], 0.21) }
    mini(b, -1.9, { dress: 'long', c: WINE, hands: [[0.22, 0.6]] }); stick(b, -1.68, 0, -1.68, 1.06, 0.016, GOLD) },
  duel(b) { for (const [x, s, c, q] of [[-0.42, 1, RUST, GOLD], [0.42, -1, BLUE, 0xd9643a]]) { mini(b, x, { c: mix(c, WHITE, 0.15), lean: s * 0.12, turn: s, step: 1.6, hands: [[-s * 0.22, 0.9]], hair: GOLD }); stick(b, x - s * 0.42, 0.98, x + s * 0.36, 0.84, 0.014, IVORY, 0.24); buckler(b, x + s * 0.16, 0.56, 0.2, q) } mini(b, -1.25, { c: SAFF, hands: [[0.2, 0.6]] }); mini(b, -1.75, { dress: 'long', c: IVORY, hands: [[0.24, 0.72]] }); mini(b, 1.25, { c: SEA, turn: -1, hands: [[-0.2, 0.62]] }); mini(b, 1.75, { dress: 'long', c: ROSE, turn: -1, hands: [[-0.24, 0.72]] }) },
  wedding(b) { mini(b, -0.2, { dress: 'long', c: SAFF, hands: [[0.2, 0.52]], hair: SAFF }); mini(b, 0.24, { dress: 'long', c: IVORY, turn: -1, hands: [[-0.22, 0.52]] }); for (const [x, s] of [[-0.85, 1], [0.95, -1]]) { mini(b, x, { c: RUST, turn: s, hands: [[s * 0.2, 0.86]] }); stick(b, x + s * 0.22, 0.6, x + s * 0.26, 1.0, 0.02, 0x9a6a3a, 0.2); b.tri([x + s * 0.26 - 0.06, 0.98, 0.21], [x + s * 0.26 + 0.06, 0.98, 0.21], [x + s * 0.27, 1.13, 0.21], SAFF) } mini(b, -1.45, { dress: 'long', c: SEA, hands: [[0.22, 0.62]] }); mini(b, 1.5, { dress: 'long', c: ROSE, turn: -1, hands: [[-0.22, 0.62]] }) },
  farewell(b) { mini(b, -1.1, { dress: 'long', c: WINE, hands: [[0.28, 0.7]], hair: WHITE }); for (const [x, c] of [[-0.3, SAFF], [0.15, RUST]]) { mini(b, x, { c, lean: 0.06, step: 1.2, hands: [[-0.22, 0.66], [0.14, 0.6]] }); stick(b, x + 0.14, 0, x + 0.14, 1.04, 0.014, GOLD, 0.2) } swell(b, [[0.72, 0.44, 0.14, 0.18], [1.05, 0.44, 0.17, 0.2], [1.38, 0.5, 0.15, 0.2], [1.6, 0.68, 0.1, 0.18], [1.78, 0.6, 0.05, 0.14]], 0xeadcc0, { n: 3 }); for (const x of [0.76, 0.9, 1.3, 1.44]) stick(b, x, 0, x, 0.36, 0.035, 0xd6c19c, 0.14); b.tri([1.56, 0.74, 0.18], [1.64, 0.74, 0.18], [1.5, 0.98, 0.16], GOLD); mini(b, -1.7, { dress: 'long', c: SEA, hands: [[0.24, 0.7]] }) },
}
const RUNS = { 1: ['farewell', 'walls', 'duel', 'brides', 'tarpeia', 'wedding', 'walls', 'farewell', 'duel', 'brides', 'tarpeia', 'wedding'], '-1': ['walls', 'duel', 'tarpeia', 'wedding', 'farewell', 'brides', 'walls', 'duel', 'tarpeia', 'wedding', 'farewell', 'brides'] } // Tarpeia always beside the wedding: they are said to share one of the slabs that survive (not checked at the source)
function hall(b) {
  const spots = (z) => colX.map((x) => [x, z])
  // floor: a carpet of coloured slabs in the nave, plainer aisles
  const PALE = mix(S.giallo, WHITE, 0.5), tones = ['africano', PALE, 'cipollino', PALE], hearts = [PALE, 'africano', 'giallo', 'porphyry']
  H.slabs(b, { x0: -25.7, x1: 25.7, z0: -7.05, z1: 0.25, y: F, nx: 14, nz: 2, band: 'pavonazzetto', wide: 0.42, fields: (i, j) => { const k = (i + j * 2 + 40) % 4; return [tones[k], hearts[k], k % 2 ? 'lozenge' : 'round'] } })
  for (const [z0, z1, n] of [[0.25, D.hall, 2], [-11.2, -7.05, 3], [D.backIn, -11.2, 1]]) K.paving(b, { x0: -25.7, x1: 25.7, z0, z1, y: F, nx: 24, nz: n, joint: 0, color: (i, j) => K.marbled(b, (i + j) % 2 ? 'cipollino' : 'pavonazzetto', 0.4, 0.05) })
  for (const s of SIDES) K.slab(b, s * D.side - 1.2, s * D.side + 1.2, D.back, D.backIn, F + 0.005, TRAV)
  // columns: African marble below, Phrygian above, green stripes before the back wall
  H.colonnade(b, [...spots(0.8), ...spots(-7.6)], { y: F, h: D.order, r: D.r, stone: 'africano', white: WHITE, much: 1, mottle: 3 })
  H.colonnade(b, spots(D.row), { y: F, h: D.order, r: 0.29, stone: 'cipollino', white: WHITE, mottle: 2, sides: 8 })
  // the nave's beam with the legends of early Rome
  for (const [z, yaw, s] of [[0.8 - 0.28, pi, 1], [-7.6 + 0.28, 0, -1]]) {
    const m = faceTo(0, z, yaw), k = O1 + 0.23, high = 0.8
    K.run(b, m, -25.7, 25.7, [[0, O1, 0.8], [0, O1 + 0.1], [0.03, O1 + 0.1], [0.03, O1 + 0.2], [0.05, O1 + 0.23]], [WHITE, IVORY, WHITE, GOLD], { step: 5 }); skin(b, m, -25.7, 25.7, k - 0.02, k + high, 0x27506e, { du: 5, vary: 0.02 })
    K.run(b, m, -25.7, 25.7, [[0.02, k + high, 0.8], [0.07, k + high + 0.05], [0.12, k + high + 0.09, 0.75], [0.12, B1 - 0.04], [0, B1]], [IVORY, GOLD, WHITE, WHITE], { step: 5 })
    RUNS[s].forEach((name, i) => on(b, m, (i - 5.5) * 4.2, k + 0.03, 0.02, () => b.at(0, 0, 0, () => scenes[name](b), 0, [0.86, 0.69, 0.9]), 0)) ; for (let i = 0; i <= 12; i++) { const u = (i - 6) * 4.2; pane(b, m, u - 0.05, u + 0.05, k, k + high, 0.04, GOLD) }
    K.beam(b, faceTo(0, z + s * 0.56, s > 0 ? 0 : pi), -25.7, 25.7, O1, D.beam - 0.4, { plain: true, step: 6, stone: WHITE, frieze: OCHRE, out: 0.2 }); pane(b, under(0, O1, 0.8 * (s > 0) - 7.6 * (s < 0)), -25.7, 25.7, -0.28, 0.28, 0, S.shade)
    K.slab(b, -25.7, 25.7, z - (s > 0 ? 0 : 0.56), z + (s > 0 ? 0.56 : 0), B1 - 0.005, IVORY)
  }
  K.beam(b, faceTo(0, D.row + 0.26, 0), -25.7, 25.7, O1, 0.8, { plain: true, step: 6, stone: WHITE, frieze: 0x4f7a62, out: 0.2 }); pane(b, under(0, O1, D.row), -25.7, 25.7, -0.26, 0.26, 0, S.shade); K.slab(b, -25.7, 25.7, D.row - 0.26, D.row + 0.26, O1 + 0.8, IVORY); pane(b, faceTo(0, D.row - 0.26, pi), -25.7, 25.7, O1, O1 + 0.8, 0, IVORY)
  // walls: the side of the shops, the back, both ends
  const door = (x, h, v) => [x - h - 0.02, x + h + 0.02, F, F + v], south = [door(0, D.midDoor, D.midDoorHigh), door(D.side, D.half, D.doorHigh), door(-D.side, D.half, D.doorHigh)], north = south.slice(1)
  for (const [m, holes, fields] of [[faceTo(0, D.hall, pi), south, bays.filter((k) => k && abs(k) !== 5)], [faceTo(0, D.backIn, 0), north, bays.filter((k) => abs(k) !== 5)]]) {
    K.veneer(b, m, -25.7, 25.7, [[F, F + 0.35, 'africano', 0.05], [F + 0.35, F + 1.35, 'cipollino'], [F + 1.35, F + 1.5, 'luna', 0.04], [F + 1.5, CEIL + 0.3, 0xf3d9a8]], { holes, du: 3.5 })
    for (const k of fields) K.framed(b, m, bayX(k) - 1.05, bayX(k) + 1.05, F + 1.8, F + 4.9, WHITE, k % 2 ? 0xc9863c : 0x8c3b3c, { t: 0.13 })
  }
  for (const s of SIDES) {
    const zc = (D.hall + D.backIn) / 2, m = faceTo(s * (D.end - D.wall), zc, (-s * pi) / 2), W = (D.hall - D.backIn) / 2, u = (z) => s * (z - zc)
    K.veneer(b, m, -W, W, [[F, F + 0.35, 'africano', 0.05], [F + 0.35, F + 1.35, 'cipollino'], [F + 1.35, F + 1.5, 'luna', 0.04], [F + 1.5, B1, 0xf3d9a8]], { du: 3 })
    for (const z of [-6.0, -3.4, -0.8]) K.framed(b, m, u(z) - 1.05, u(z) + 1.05, F + 1.8, F + 5.0, WHITE, z === -3.4 ? 0x2f6f73 : 0x8c3b3c, { t: 0.14 })
  }
  // lamps, benches, counters between the green columns, the water clock
  for (const [x, z] of lampStands) { b.at(x, F, z, () => K.lampStand(b, 2.3)); lamp(b, x, F + 2.9, z, 6, 0.9) }
  for (const x of [-12.5, 0, 12.5]) for (const z of [2.4, -9.65]) lamp(b, x, CEIL - 2.1, z, 5, 0)
  for (const x of [-16, 0, 16]) for (const z of [-6.4, -0.4]) lamp(b, x, 9.4, z, 5, 0)
  for (const k of ['benchA', 'benchB', 'benchC', 'benchD']) { const [x, z, w, d, h] = things[k]; b.box(x, F + h - 0.12, z, w, 0.12, d, WHITE, 'fblrtd'); for (const s of SIDES) w > d ? b.box(x + s * w * 0.36, F, z, 0.2, h - 0.12, d * 0.8, IVORY, 'fblr') : b.box(x, F, z + s * d * 0.36, w * 0.8, h - 0.12, 0.2, IVORY, 'fblr') }
  for (const k of [-6, -3, -1, 1, 3, 6]) b.at(bayX(k), F, D.row, () => { b.box(0, 0, 0, 2.3, 0.95, 0.5, WOOD, 'fblr'); b.box(0, 0.95, 0, 2.4, 0.08, 0.62, 0xb8713f, 'fblrtd'); for (const u of [-0.75, 0, 0.75]) pane(b, faceTo(u, 0.25, 0), -0.3, 0.3, 0.15, 0.8, 0.02, 0x7a3f26); for (let i = 0; i < 4; i++) b.at(-0.85 + i * 0.55, 1.03, 0, () => (k + i) % 2 ? b.lathe([[0.1, 0], [0.16, 0.16], [0.07, 0.32], [0.1, 0.38]], 6, [0xb5562f, 0x3f6f73, 0xd9a050][(i + 6 + k) % 3]) : b.box(0, 0, 0, 0.36, 0.14, 0.3, [0x8c3b3c, 0xd9b56a][(i + 6) % 2])) })
  clock(b)
}
// ------------------------------------------------------------------------------------------------------------ the galleries, and all that hangs over the aisles
const inWins = { south: H.windowHoles(bays.filter((k) => k % 5 && abs(k) !== 7).map(bayX), U + 1.35, U + 3.0, { w: 1.15, pair: false }).map(([a, c, v, w]) => [-c, -a, v, w]), north: H.windowHoles(bays.map(bayX), U + 1.35, U + 3.0, { w: 1.15, pair: false }) }
const SOUTH = faceTo(0, D.hall, pi), NORTH = faceTo(0, D.backIn, 0)
function galleries(b) {
  const spots = (z) => colX.map((x) => [x, z])
  H.colonnade(b, [...spots(0.8), ...spots(-7.6)], { y: R1, h: D.order2, r: D.r2, style: 'corinthian', stone: 'pavonazzetto', white: WHITE, mottle: 2, sides: 7, plinth: false })
  for (const [z, yaw, s] of [[0.8 - 0.28, pi, 1], [-7.6 + 0.28, 0, -1]]) {
    const m = faceTo(0, z, yaw); H.rail(b, m, [-25.7, ...colX, 25.7], B1, D.rail, { stone: WHITE, field: RED, thick: 0.4 })
    H.beamBoth(b, -25.7, 25.7, s > 0 ? 0.8 : -7.6, O2, D.beam2, 0.42, { front: { frieze: RED }, back: { frieze: RED } })
    colX.forEach((x, i) => { if ((i + (s > 0 ? 0 : 1)) % 2) on(b, m, s > 0 ? -x : x, B1 + 0.42, 0.09, () => b.at(0, 0, 0, () => portrait(b, i), 0, 0.33)) })
  }
  for (const [z0, z1] of [[0.8, D.hall], [D.backIn, -7.6]]) { K.joists(b, under(0, CEIL, 0), -25.7, 25.7, z0, z1, { n: 20, deep: 0.24, wide: 0.32, color: 0xa85a36, back: 0xe6bd7c }); K.slab(b, -25.7, 25.7, z0, z1, GAL, 0xc9a878) }
  for (const [m, holes] of [[SOUTH, inWins.south], [NORTH, inWins.north]]) { skin(b, m, -25.7, 25.7, 6.8, 11.6, 0xf3d9a8, { du: 6, dv: 9 }); H.flatWindows(b, m, holes, { side: 'in' }) }
  for (const s of SIDES) {
    const zc = (D.hall + D.backIn) / 2, m = faceTo(s * (D.end - D.wall), zc, (-s * pi) / 2), W = (D.hall - D.backIn) / 2, u = (z) => s * (z - zc)
    skin(b, m, -W, W, B1, 11.6, 0xf3d9a8, { du: 3, dv: 9 })
    pane(b, m, u(-3.4) - 4.0, u(-3.4) + 4.0, 7.2, 7.35, 0.08, WHITE); for (const z of [-5.9, -3.4, -0.9]) K.framed(b, m, u(z) - 0.95, u(z) + 0.95, 7.9, 10.8, WHITE, z === -3.4 ? RED : BLUE, { t: 0.14 })
    // the gable end with its three tall windows
    const cuts = [-7.6, 0.8, -3.4, ...gableHoles.flatMap((q) => [q[0], q[1]])].sort((p, q) => p - q), top = (z) => 15.15 + 1.75 * (1 - abs(z + 3.4) / 4.6), hs = gableHoles.map(([a, c, y0, y1]) => (s > 0 ? [u(a), u(c), y0, y1] : [u(c), u(a), y0, y1]))
    for (let i = 0; i < cuts.length - 1; i++) { const [a, c] = [cuts[i], cuts[i + 1]], q = gableHoles.find((h) => a >= h[0] - 0.01 && c <= h[1] + 0.01), [l, r] = s > 0 ? [a, c] : [c, a]; if (q) pane(b, m, u(l), u(r), 11.6, q[2], 0, 0xf6e2ba); b.quad(m(u(l), q ? q[3] : 11.6, 0), m(u(r), q ? q[3] : 11.6, 0), m(u(r), top(r), 0), m(u(l), top(l), 0), 0xf6e2ba) }
    H.highWindows(b, m, hs, { side: 'in', rows: 4 })
  }
  for (const x of [-12.5, 0, 12.5]) for (const z of [2.4, -9.65]) { b.at(x, CEIL, z, () => hanging(b, 2.2, 1.1)); lamp(b, x, CEIL - 2.1, z, 5, 0.6) }
  for (const x of [-16, 0, 16]) for (const z of [-6.4, -0.4]) lamp(b, x, 9.4, z, 5, 0)
}
function clock(b) { // the public water clock: a tank above, a glass drum with a float below, a boy who points at the hours
  const [x, z] = things.clock
  b.at(x, F, z, () => {
    b.lathe([[1.0, 0], [1.0, 0.2], [0.88, 0.26], [0.86, 0.75], [0.98, 0.85], [0.98, 0.95]], 12, [WHITE, WHITE, S.porphyry, WHITE, WHITE]); b.lathe([[0.98, 0.95], [0.84, 0.95], [0.84, 0.8]], 12, WHITE); b.lathe([[0.84, 0.84], [0, 0.84]], 12, 0x4fb0b8)
    b.lathe([[0.42, 0.8], [0.4, 1.9]], 10, [0x6fc3c8]); b.lathe([[0.4, 1.9], [0.39, 2.25]], 10, 0xcfe9e4); for (const y of [0.95, 2.25]) b.lathe([[0.46, y], [0.46, y + 0.1], [0, y + 0.1]], 10, GOLD)
    b.at(0, 2.35, 0, () => { b.lathe([[0.2, 0], [0.16, 0.3], [0.6, 0.55], [0.72, 0.95], [0.64, 1.0], [0, 0.94]], 10, [S.bronze, S.bronze, GOLD, S.bronze, 0x4fb0b8]) })
    for (const s of SIDES) b.limb([s * 0.62, 0.9, -0.3], [s * 0.6, 2.95, -0.2], 0.05, 0.05, S.bronze, 5, false)
    b.at(0.5, 0.95, 0.42, () => { figure(b, 'hero', { stone: 0xc98a4a, robe: 0xc98a4a, cloak: GOLD, spear: false }); b.limb([-0.24, 0.46, 0.16], [-0.42, 0.66, 0.02], 0.012, 0.01, GOLD, 4) }, 0.5, 1.15)
    b.box(-0.62, 0.95, 0.42, 0.34, 1.35, 0.08, WHITE, 'fblrt', 0.4); b.at(-0.62, 0.95, 0.42, () => { for (let i = 0; i < 12; i++) b.box(i % 3 ? 0.05 : 0, 0.1 + i * 0.1, 0.03, i % 3 ? 0.14 : 0.26, 0.022, 0.03, RED, 'f') }, 0.4)
  }, pi / 2)
}

// ------------------------------------------------------------------------------------------------------------ the works
const plank = (b, x0, x1, z0, z1, y) => { const n = max(1, round(x1 - x0 < z1 - z0 ? (x1 - x0) / 0.24 : (z1 - z0) / 0.24)); for (let i = 0; i < n; i++) { const c = b.jit(0xd0995c, 0.09); if (x1 - x0 < z1 - z0) { const w = (x1 - x0) / n; b.box(x0 + (i + 0.5) * w, y, (z0 + z1) / 2 + (i % 2) * 0.1, w - 0.03, 0.06, z1 - z0, c, 'fbtdlr') } else { const w = (z1 - z0) / n; b.box((x0 + x1) / 2 + (i % 2) * 0.1, y, z0 + (i + 0.5) * w, x1 - x0, 0.06, w - 0.03, c, 'fbtdlr') } } }
const pole = (b, p, q, r = 0.065, c = 0xa9713f) => b.limb(p, q, r, r * 0.9, b.jit(c, 0.06), 5, false)
function ladder(b, p, q, side) { const n = round(Math.hypot(q[1] - p[1], q[0] - p[0], q[2] - p[2]) / 0.36), a = side; for (const s of SIDES) pole(b, [p[0] + a[0] * s, p[1], p[2] + a[1] * s], [q[0] + a[0] * s, q[1], q[2] + a[1] * s], 0.04); for (let i = 1; i < n; i++) { const t = i / n, m = p.map((v, k) => v + (q[k] - v) * t); b.limb([m[0] - a[0], m[1], m[2] - a[1]], [m[0] + a[0], m[1], m[2] + a[1]], 0.025, 0.025, 0xc48a52, 3, false) } }
function theScaffold(b) {
  const x = scaffold.x, zs = scaffold.zs, levels = [5.1, 7.05], top = 8.7
  if (!b.level) { for (const z of zs) b.box(x, 0, z, 0.14, top, 0.14, 0xa9713f, 'fbr'); for (const y of levels) b.box(x - 0.3, y, 10, 0.6, 0.12, 6.2, 0xd0995c, 'rtfb'); return }
  for (const z of zs) { pole(b, [x, 0, z], [x, top, z], 0.07); for (const y of levels) pole(b, [x + 0.12, y - 0.07, z], [26.42, y - 0.07, z], 0.05) }
  for (const y of levels) { plank(b, 26.62, 27.12, 6.8, 13.2, y); pole(b, [x + 0.05, y + 0.95, 6.8], [x + 0.05, y + 0.95, 13.2], 0.045); pole(b, [x + 0.05, y - 0.1, 6.7], [x + 0.05, y - 0.1, 13.3], 0.055) }
  pole(b, [x + 0.08, 0.3, 7.0], [x + 0.08, 5.0, 8.75], 0.045); pole(b, [x + 0.08, 0.3, 13.0], [x + 0.08, 5.0, 11.95], 0.045); ladder(b, [27.0, 0, 7.35], [27.0, 5.9, 8.2], [0.18, 0])
  // a hoist on the terrace with a stone on its way up; pots of paint
  pole(b, [24.7, 8.15, 9.7], [27.25, 8.75, 9.7], 0.09); for (const z of [9.1, 10.3]) pole(b, [25.7, 6.95, z], [25.85, 8.45, 9.7], 0.07); pole(b, [24.75, 6.95, 9.7], [24.85, 8.2, 9.7], 0.06); b.at(27.18, 8.55, 9.7, () => b.lathe([[0.13, -0.05], [0.13, 0.05]], 7, WOOD), 0, 1, 0, pi / 2); b.limb([27.18, 6.3, 9.7], [27.18, 8.55, 9.7], 0.02, 0.02, 0xe3cfa0, 3, false); b.box(27.18, 5.8, 9.7, 0.5, 0.5, 0.9, WHITE, 'fblrtd'); b.box(27.18, 5.78, 9.7, 0.53, 0.54, 0.06, 0xc9a86a, 'fblrtd')
  for (const [y, z, c] of [[5.16, 12.2, RED], [5.16, 12.6, BLUE], [7.11, 11.2, OCHRE], [7.11, 8.2, WHITE]]) b.at(26.85, y, z, () => b.lathe([[0.1, 0], [0.14, 0.2], [0.11, 0.2], [0, 0.17]], 6, [0x9a5a38, 0x9a5a38, c]))
}
function works(b) {
  // scaffold round the last column: its flutes were never cut, its paint is still wet
  for (const [x, z] of poles) pole(b, [x, F, z], [x, 6.3, z], 0.06)
  for (const y of [F + 2.35, F + 4.3]) { for (const s of SIDES) { pole(b, [21.5, y - 0.06, 0.8 + s * 0.8], [23.6, y - 0.06, 0.8 + s * 0.8], 0.045); plank(b, 21.45, 23.65, s > 0 ? 1.18 : -0.05, s > 0 ? 1.7 : 0.42, y) } pole(b, [21.71, y + 0.8, -0.1], [21.71, y + 0.8, 1.7], 0.035) }
  ladder(b, [21.1, F, 1.5], [21.6, F + 3.1, 1.5], [0, 0.18])
  // two panels of the frieze wait on timbers
  const [sx, sz] = things.slabs
  for (const [k, z] of [[0, sz - 1.62], [1, sz + 1.62]]) {
    for (const e of [-0.9, 0.9]) b.box(sx, F, z + e, 0.95, 0.4, 0.26, 0x9a5f38, 'fblrt')
    b.at(sx + 0.05, F + 0.4, z, () => {
      b.box(0, 0, 0, 3.0, 1.95, 0.4, WHITE, 'fblrt', 0); const m = faceTo(0, 0.2, 0); pane(b, m, -1.42, 1.42, 0.12, 1.82, 0.01, 0x2f5a78); bar(b, m, -1.5, 0.06, 1.5, 0.06, 0.12, 0.16, WHITE); bar(b, m, -1.5, 1.89, 1.5, 1.89, 0.12, 0.16, IVORY)
      b.at(0, 0.12, 0.212, () => (k ? bigBrides(b) : bigTarpeia(b)), 0, 1.5)
    }, -pi / 2)
  }
  // a block in its sling, a lying shaft, tools
  const [bx, bz, bw, bd, bh] = things.block; b.box(bx, F, bz, bw, bh - 0.2, bd, WHITE, 'fblrt'); for (const e of [-0.35, 0.35]) b.box(bx + e, F - 0.0, bz, 0.07, bh - 0.17, bd + 0.05, 0xc9a86a, 'fbt'); b.limb([bx - 0.2, F + bh - 0.17, bz], [bx + 0.25, F + bh - 0.12, bz + 0.15], 0.03, 0.03, WOOD, 4); b.box(bx + 0.28, F + bh - 0.2, bz + 0.16, 0.12, 0.14, 0.22, 0x5a5a5e, 'fblrt')
  const [cx, cz, cw] = things.shaft; b.at(cx - cw / 2, F + 0.46, cz, () => { for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const P = (k, t) => { const a = (k * tau) / 9; return [t * cw, sin(a) * 0.33, cos(a) * 0.33] }; b.quad(P(i, j / 4), P(i, (j + 1) / 4), P(i + 1, (j + 1) / 4), P(i + 1, j / 4), K.marbled(b, 'africano', 1, 0.07)) } b.both(() => { for (const t of [0, cw]) for (let i = 0; i < 9; i++) { const P = (k) => [t, sin((k * tau) / 9) * 0.33, cos((k * tau) / 9) * 0.33]; b.tri([t, 0, 0], P(i), P(i + 1), S.africano) } }) }); for (const e of [-0.8, 0.8]) b.box(cx + e, F, cz, 0.24, 0.2, 1.0, 0x9a5f38, 'fblrt')
  // the masons' table with the plan of the hall
  const [tx, tz, tw, td, th] = things.drawing; b.at(tx, F, tz, () => {
    for (const s of SIDES) b.box(s * 0.6, 0, 0, 0.12, th - 0.08, td * 0.85, WOOD, 'fblr'); b.box(0, th - 0.08, 0, tw, 0.08, td, 0xb8713f, 'fblrtd'); K.slab(b, -0.62, 0.62, -0.32, 0.32, th + 0.012, 0xf4e6c4)
    const y = th + 0.022; for (const [a, c, d, e] of [[-0.55, 0.55, -0.24, -0.215], [-0.55, 0.55, 0.1, 0.125], [-0.55, 0.55, 0.22, 0.245], [-0.55, -0.53, -0.24, 0.245], [0.53, 0.55, -0.24, 0.245]]) K.slab(b, a, c, d, e, y, WINE); for (let i = 0; i < 9; i++) for (const z of [-0.14, 0.02]) K.slab(b, -0.45 + i * 0.112, -0.42 + i * 0.112, z, z + 0.03, y, WINE)
    b.limb([-0.7, th + 0.03, -0.3], [-0.7, th + 0.03, 0.3], 0.035, 0.035, IVORY, 5); b.at(0.7, th, 0.2, () => b.lathe([[0.06, 0], [0.07, 0.12], [0, 0.1]], 6, 0x9a4a30))
  })
  b.at(23.75, F, sz, () => K.lampStand(b, 2.3)); lamp(b, 23.75, F + 2.9, sz, 6, 0.9)
}
const strong = { deep: 0.13, skin: 0xe6b08a }
function bigTarpeia(b) {
  // upright, arms raised, shields to her waist
  b.at(0, -0.02, 0, () => K.reliefMan(b, { ...strong, dress: 'long', cloth: IVORY, over: SAFF, arms: [[[-0.2, 0.84, 0.13], [-0.27, 1.02, 0.12]], [[0.2, 0.84, 0.12], [0.27, 1.02, 0.12]]], head: { hair: 0x8a4a28 } }))
  for (const [x, y, r, c, z] of [[-0.2, 0.26, 0.2, GOLD, 0.13], [0.22, 0.24, 0.21, RUST, 0.14], [0.0, 0.14, 0.17, 0x4f86a0, 0.19], [-0.36, 0.11, 0.13, RUST, 0.15], [0.4, 0.11, 0.13, GOLD, 0.15]]) buckler(b, x, y, r, c, z)
  for (const [s, c] of [[1, RUST], [-1, SEA]]) b.at(-s * 0.62, 0, 0, () => { K.reliefMan(b, { ...strong, cloth: c, over: WINE, stride: 0.75, arms: [[[0.16, 0.72, 0.15], [0.26, 0.86, 0.15]], [[0.18, 0.66, 0.1], [0.24, 0.74, 0.1]]], head: { on: 'helmet' } }); buckler(b, 0.25, 0.84, 0.17, s > 0 ? 0x4f86a0 : GOLD, 0.17) }, 0, [s, 1, 1])
}
function bigBrides(b) {
  b.at(-0.42, 0, 0, () => { // he strides off with her over his shoulder
    K.reliefMan(b, { ...strong, cloth: RUST, over: WINE, arms: [[[0.14, 0.62, 0.17], [0.05, 0.74, 0.19]], [[0.18, 0.66, 0.1], [0.24, 0.62, 0.1]]] })
    swell(b, [[-0.44, 0.5, 0.075, 0.1], [-0.26, 0.68, 0.09, 0.18], [-0.04, 0.83, 0.085, 0.2], [0.12, 0.96, 0.08, 0.17], [0.17, 1.01, 0.03, 0.14]], SAFF, { n: 6, folds: 0.76 }); K.reliefHead(b, 0.23, 1.02, 0.066, 0.17, { skin: strong.skin, hair: 0x8a4a28 }); K.reliefArm(b, [0.06, 0.92, 0.17], [-0.06, 1.0, 0.17], [-0.17, 1.07, 0.15], 0.028, strong.skin, strong.skin)
  })
  b.at(0.42, 0, 0, () => { // her sister runs, the cloak a sail over her head
    for (let i = 0; i < 7; i++) { const P = (k, r) => [0.0 + cos(pi - (k * pi) / 7) * (0.34 + r), 0.84 + sin((k * pi) / 7) * (0.2 + r), 0.05]; b.quad(P(i, 0), P(i + 1, 0), P(i + 1, 0.055), P(i, 0.055), i % 2 ? RUST : dim(RUST, 0.8)) }
    K.reliefMan(b, { ...strong, dress: 'long', cloth: SEA, over: IVORY, arms: [[[0.18, 0.76, 0.14], [0.33, 0.86, 0.12]], [[-0.18, 0.76, 0.1], [-0.33, 0.86, 0.1]]], head: { hair: 0x4a2a1c } })
  })
}
function shut(b) {
  const leaf = (x, z, yaw, h, v) => { for (const y of [yaw, yaw + pi]) { const m = faceTo(x, z, y, F); pane(b, m, -h, h, 0, v, 0.08, 0x7a4429); if (b.level === 2) { pane(b, m, -0.03, 0.03, 0, v, 0.1, 0x3a1f16); for (const e of SIDES) for (let i = 0; i < 3; i++) K.framed(b, m, e * h * 0.52 - h * 0.38, e * h * 0.52 + h * 0.38, 0.2 + (i * (v - 0.2)) / 3, 0.1 + ((i + 1) * (v - 0.2)) / 3, S.bronze, 0x8f5535, { t: 0.08, h: 0.1 }) } } }
  leaf(0, 4.25, 0, D.midDoor, D.midDoorHigh); for (const s of SIDES) { leaf(s * D.side, 4.25, 0, D.half, D.doorHigh); leaf(s * D.side, -13.15, 0, D.half, D.doorHigh) }
}
// Daylight, by day only: bright panes over the glass of the windows seen from inside, and the sun that comes in high over the Forum, passes under the far beam of the nave and lies along the north aisle.
const RAY = [45.4 / 142, -97.8 / 142], highWins = H.windowHoles(clerestory, 13.35, 14.85, { w: 0.95, gap: 0.35 })
const rays = highWins.map(([a, c, v0]) => { const v1 = 14.0, z = 0.55, P = (y, x) => [[x, y, z], [x + (y - F) * RAY[0], F + 0.03, z + (y - F) * RAY[1]]]; return [P(v0, a), P(v0, c), P(v1, c), P(v1, a)] }).filter((r) => r[1][1][0] < 25.4) // the eaves shade the upper part of each window
function sunlight(b) {
  for (const r of rays) { const p = r.map((q) => q[1]); b.quad(...p, 0xffe7b4) }
}
function shafts(b) { // added light: the bright panes and a few faint sheets. Fades with the roof and the galleries
  H.daylight(b, faceTo(0, 0.55, pi), highWins); H.daylight(b, faceTo(0, -7.35, 0), highWins); H.daylight(b, SOUTH, inWins.south); H.daylight(b, NORTH, inWins.north)
  for (const s of SIDES) { const zc = (D.hall + D.backIn) / 2, m = faceTo(s * (D.end - D.wall), zc, (-s * pi) / 2); H.daylight(b, m, gableHoles.map(([a, c, y0, y1]) => (s > 0 ? [a - zc, c - zc, y0, y1] : [zc - c, zc - a, y0, y1])), { h: -0.185 }) }
  const mid = (p, q) => p.map((v, i) => (v + q[i]) / 2), c = [0.02, 0.017, 0.011]; rays.forEach((r, i) => { if (i % 4 !== 1) return; const a = mid(r[0][0], r[3][0]), e = mid(r[1][0], r[2][0]), o = mid(r[0][1], r[3][1]), p = mid(r[1][1], r[2][1]); b.quad(a, e, mid(e, p), mid(a, o), c, 1, 1, 0.55, 0.55); b.quad(mid(a, o), mid(e, p), p, o, c, 0.55, 0.55, 0, 0) }) }

export default {
  id: 'aemilia', kind: 'grand', name: 'Basilica Aemilia', sub: 'Paullus’ new hall, begun 55 BC, shown nearly done', notes: [
    { kind: 'known', text: 'In 49 BC this was a building site. Paullus began it in 55 BC, partly with Caesar’s money from Gaul; his son opened it in 34 BC. We show it early, all but one corner.' },
    { kind: 'known', text: 'Pliny counted it, with the Forum of Augustus and the Temple of Peace, among the most beautiful works the world had seen. He praised its columns of Phrygian marble.' },
    { kind: 'guessed', text: 'Nobody has found a trace of Pliny’s Phrygian columns here. We put purple-veined ones in the upper row. The dark red African marble of the lower rows was found.' },
    { kind: 'guessed', text: 'How many arches the front had is disputed: Platner and Ashby write fifteen, others count sixteen. We chose fifteen, with a wider one in the middle, so that the main way runs straight in.' },
    { kind: 'likely', text: 'Above the arches ran an open terrace, where people stood to watch the Forum: that is how the Digital Forum Romanum draws Paullus’ building. Others think the front walk came only under Augustus.' },
    { kind: 'known', text: 'Carved panels of Rome’s first days were found here: Tarpeia under the shields, brides carried off, a city wall rising. Their date and first place are not known.' },
    { kind: 'guessed', text: 'The frieze over the columns, its paint, order and repeats are ours. Tarpeia stands beside a scene that some read as a wedding; the two are said to share one real slab.' },
    { kind: 'known', text: 'Ten shops stood between front and hall, with three ways through and stairs at both ends. Money changers worked along this side of the Forum.' },
    { kind: 'likely', text: 'In 78 BC a Lepidus hung portraits of his ancestors on shields in the Basilica Aemilia, probably indoors. The faces and their places on our railing are guessed.' },
    { kind: 'guessed', text: 'The fourth aisle, the back wall, the walk’s cross vaults and the high windows are known or argued from later phases. Whether they stood in 34 BC nobody can say.' },
    { kind: 'likely', text: 'In 159 BC Scipio Nasica gave Rome its first water clock, under a roof. Varro names this basilica; some doubt he means this building. Tank, drum and pointing boy are invented.' },
    { kind: 'guessed', text: 'The real hall was about 90 to 100 metres long and 27 wide. Ours is about half as long. Scaffold, open timbers, wall colours, floor pattern, furniture and lamps are guesses.' },
  ],
  pieces: {
    front: { w: 54, d: 6, h: 6.9, versions: ['near', 'far'], cell: 0.34, reach: 9, draw: front },
    shops: { w: 51.5, d: 8.1, h: 6.9, versions: ['near', 'far'], cell: 0.34, reach: 9, draw: shops },
    body: { w: 54.6, d: 28, h: 17, versions: ['near', 'far'], cell: 0.4, reach: 8, draw: body },
    roof: { w: 53.4, d: 25, h: 17.2, versions: ['near', 'far'], cell: 0.42, reach: 12, draw: roof },
    scaffold: { w: 3, d: 6.6, h: 8.8, versions: ['near', 'far'], cell: 0.2, draw: theScaffold },
    terrace: { w: 53, d: 8.6, h: 10.1, versions: ['near', 'far'], cell: 0.34, reach: 9, draw: terrace },
    'stair-shut': { versions: ['near', 'far'], cell: 0.2, draw: stairShut }, 'stair-open': { versions: ['near', 'far'], cell: 0.2, draw: stairOpen },
    galleries: { versions: ['near'], cell: 0.4, reach: 12, strength: 0.7, draw: galleries },
    hall: { versions: ['near'], cell: 0.4, reach: 12, strength: 0.7, draw: hall },
    works: { versions: ['near'], cell: 0.2, reach: 10, strength: 0.75, draw: works },
    shut: { versions: ['near', 'far'], cell: 0.4, draw: shut },
    sunlight: { versions: ['near'], strength: 0.001, draw: sunlight }, shafts: { versions: ['near'], strength: 0.001, draw: shafts },
  },
}
