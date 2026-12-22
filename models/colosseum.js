// The Colosseum as finished under Titus and Domitian, about AD 81 to 96. One building to walk round and into.
// Its numbers live in gallery/plan/colosseum.js, so the floor the game walks on and the stone drawn here can't drift apart.
import { C, P, dim, mix, lamp, fleck, pi } from '../kit/parts.js'
import { corinthian } from '../kit/kit.js'
import { size, A, B, D, edge, mid, on, wide, ranks, walks, porch, climb, stairY, box as BOX, boxY, seatY, number, roman, PORCH, posts } from '../gallery/plan/colosseum.js'
const { sin, cos, abs, min, max } = Math
const N = size.bays, S = size.floor, WAY = size.way, H = 0.6 // H: thickness of the passages' walls
const STONE = [1.14, 0.88, 0.54], PALE = [1.2, 1.02, 0.72], DEEP = [0.82, 0.55, 0.29], SHADE = 0xb98f66, MARBLE = [1.0, 0.93, 0.8], ROSE = 0xe2b08a, HONEY = 0xefcf9c, PLASTER = 0xf3dcb0
const RED = 0xa8301f, WINE = 0x7a231f, TEAL = 0x2b7f86, NAVY = 0x22506f, SAFFRON = 0xf0b045, GILT = 0xe8b04a, DARK = 0x3a211a, WOOD = P.wood, GREEN = 0x5d8a6a
const cross = (i) => ((i % 20) + 20) % 20 === 0, wrap = (i) => ((i % N) + N) % N
// A point in bay i: u from its left side (0) to its right (1), height y, depth d. o: the same with metres from the middle.
const at = (i, u, y, d) => { const p = on(edge[i], d), q = on(edge[i + 1], d); return [p[0] + (q[0] - p[0]) * u, y, p[1] + (q[1] - p[1]) * u] }
const off = (i, o, y, d) => at(i, 0.5 + o / wide(i, d), y, d)
// A moulding or wall run round the building. profile: [d, y, shade?] from low to high. inward: seen from the sand.
function run(b, profile, color, { from = 0, to = N, inward = false, step = 1, vary = 0, skip } = {}) {
  for (let j = 0; j < profile.length - 1; j++) {
    const [d, y, k = 1] = profile[j], [e, Y, K = 1] = profile[j + 1], c = Array.isArray(color) && !(typeof color[0] === 'number' && color[0] < 9) ? color[j % color.length] : color
    for (let i = from; i < to; i += step) {
      if (skip?.(i)) continue
      const p = (u, d, y) => at(wrap(i + (u ? step - 1 : 0)), u, y, d), q = vary ? b.jit(c, vary) : c
      if (inward) b.quad(p(1, d, y), p(0, d, y), p(0, e, Y), p(1, e, Y), q, k, k, K, K)
      else b.quad(p(0, d, y), p(1, d, y), p(1, e, Y), p(0, e, Y), q, k, k, K, K)
    }
  }
}
// A wall with an arch through it, in bay i at depth d, from y0 to y1. back: seen from the inside of the building.
function pierced(b, i, d, y0, y1, half, sill, crown, color, { n = 8, back = false, side } = {}) {
  const spring = crown - half, put = (p, q, r, s, ...k) => (back ? b.quad(q, p, s, r, color, k[1], k[0], k[3], k[2]) : b.quad(p, q, r, s, color, ...k))
  const w = side ?? wide(i, d) / 2
  for (const s of w > half + 0.01 ? [-1, 1] : []) { const l = s < 0 ? -w : half, r = s < 0 ? -half : w; put(off(i, l, y0, d), off(i, r, y0, d), off(i, r, y1, d), off(i, l, y1, d), 0.9, 0.9, 1, 1) }
  if (sill > y0 + 0.01) put(off(i, -half, y0, d), off(i, half, y0, d), off(i, half, sill, d), off(i, -half, sill, d))
  const P = (k) => { const a = pi - (pi * k) / n; return [cos(a) * half, spring + sin(a) * half] }
  for (let k = 0; k < n; k++) { const [x, y] = P(k), [X, Y] = P(k + 1); put(off(i, x, y, d), off(i, X, Y, d), off(i, X, y1, d), off(i, x, y1, d)) }
}
// The way through an arch: jambs and the curve above, from depth d0 (outside) to d1.
function reveal(b, i, d0, d1, half, sill, crown, color, { n = 8, floor, lip = 0 } = {}) {
  const spring = crown - half
  for (const s of [-1, 1]) { const f = (d, y) => off(i, s * half, y, d); s < 0 ? b.quad(f(d0, sill), f(d1, sill), f(d1, spring), f(d0, spring), color, 1, 0.8, 0.8, 1) : b.quad(f(d1, sill), f(d0, sill), f(d0, spring), f(d1, spring), color, 0.8, 1, 1, 0.8) }
  for (let k = 0; k < n; k++) {
    const a = (pi * k) / n, c = (pi * (k + 1)) / n, f = (q, d) => off(i, cos(q) * half, spring + sin(q) * half, d)
    b.quad(f(a, d1), f(a, d0 - lip), f(c, d0 - lip), f(c, d1), color, 0.76, 0.95, 0.95, 0.76)
  }
  if (floor !== undefined) b.quad(off(i, -half, sill, d0), off(i, half, sill, d0), off(i, half, sill, d1), off(i, -half, sill, d1), floor)
}
// The raised ring of stones round an arch.
function archivolt(b, i, half, crown, color, n = 8, t = 0.27, h = 0.09, edge = true) {
  const spring = crown - half
  for (let k = 0; k < n; k++) {
    const a = (pi * k) / n, c = (pi * (k + 1)) / n, f = (q, r, d) => off(i, cos(q) * r, spring + sin(q) * r, d), q = b.jit(k === n / 2 || k === n / 2 - 1 ? PALE : color, 0.05)
    b.quad(f(a, half, -h), f(a, half + t, -h), f(c, half + t, -h), f(c, half, -h), q)
    if (edge) b.quad(f(a, half + t, -h), f(a, half + t, 0), f(c, half + t, 0), f(c, half + t, -h), q, 0.95, 0.85, 0.85, 0.95)
  }
}
// Stand something on the building's outline at angle a and depth d, facing out.
const stand = (b, a, d, y, fn, s = 1, turn = 0) => { const [x, z] = on(a, d); b.at(x, y, z, fn, a + turn, s) }
// ---------------------------------------------------------------------------------------------- the orders
const HALF = [-pi / 2, pi / 2]
function halfColumn(b, a, order, y0, y1, r) {
  const n = order ? 5 : 6, h = y1 - y0, cap = order ? (order === 1 ? 0.62 : 0.95) : 0.5, foot = 0.5
  stand(b, a, 0, y0, () => {
    b.box(0, 0, r * 0.3, r * 2.8, foot * 0.42, r * 2.2, STONE, 'flrt')
    b.lathe(order > 1 ? [[r * 1.34, foot * 0.42], [r * 1.02, foot, 0.7]] : [[r * 1.34, foot * 0.42, 0.8], [r * 1.3, foot * 0.75], [r * 1.02, foot, 0.7]], n, PALE, ...HALF)
    const c = b.jit(PALE, 0.03)
    b.lathe(order > 1 ? [[r, foot, 0.86], [r * 0.86, h - cap]] : [[r, foot, 0.86], [r * 0.99, h * 0.4], [r * 0.86, h - cap]], n, c, ...HALF)
    const y = h - cap, q = r * 0.86
    if (!order) {
      b.lathe([[q * 1.02, y, 0.7], [q * 1.12, y + 0.1], [q * 1.45, y + 0.3]], n, PALE, ...HALF)
      b.box(0, y + 0.3, r * 0.42, r * 2.7, 0.2, r * 2.1, PALE, 'flrd')
    } else if (order === 1) {
      b.lathe([[q * 1.02, y, 0.7], [q * 1.3, y + 0.28]], n, STONE, ...HALF)
      for (const s of [-1, 1]) b.at(s * r * 1.02, y + 0.22, r * 0.96, () => { // the scroll, seen from the front
        b.lathe([[r * 0.52, -r * 0.9, 0.7], [r * 0.52, 0], [0, 0, 0.5]], 6, [STONE, PALE])
      }, 0, 1, pi / 2)
      b.box(0, y + 0.36, r * 0.42, r * 2.5, 0.26, r * 1.9, PALE, 'flrd')
    } else {
      b.lathe([[q * 1.05, y, 0.62], [q * 1.42, y + cap * 0.4], [q * 1.1, y + cap * 0.42, 0.6], [q * 1.75, y + cap * 0.8]], n, [PALE, SHADE, PALE], ...HALF)
      b.box(0, y + cap * 0.8, r * 0.48, r * 2.9, cap * 0.2, r * 2.2, PALE, 'flrd')
    }
  })
}
// Marble gods, heroes and athletes for the upper arches, about 2.7 m with the block they stand on.
function statue(b, a, d, y, kind, color = [1.2, 1.06, 0.82]) {
  const low = y > 12, n = low ? 5 : 6 // the higher row is plainer
  stand(b, a, d, y, () => {
    b.box(0, 0, 0, 1.0, 0.4, 0.8, DEEP, 'flrt')
    b.at(0, 0.4, 0, () => {
      const robe = kind % 3
      b.lathe(robe ? [[0.36, 0, 0.7], [0.29, 0.9], [0.38, 1.45], [0.13, 1.72]] : [[0.24, 0, 0.7], [0.24, 0.85], [0.37, 1.45], [0.13, 1.72]], n, color, 0, 2 * pi, 0.3)
      b.at(0, 1.92, 0.03, () => b.lathe([[0.09, -0.24, 0.7], [0.19, -0.02], [0.13, 0.18], [0, 0.22]], low ? 4 : 5, color))
      const s = kind % 2 ? 1 : -1
      b.limb([s * 0.34, 1.45, 0], [s * 0.62, robe === 1 ? 1.95 : 1.0, 0.22], 0.12, 0.08, color, 4, false)
      b.limb([-s * 0.34, 1.45, 0], [-s * 0.4, 0.85, 0.26], 0.12, 0.09, color, 4, false)
      if (robe === 1) b.box(s * 0.62, 0.05, 0.24, 0.07, 2.35, 0.07, GILT, 'flrt')
      else if (robe === 0) b.at(-s * 0.4, 0.5, 0.36, () => b.lathe([[0.5, 0, 0.72], [0, 0.13, 1.1]], 9, 0xc08a3a), 0, 1, pi / 2 - 0.22) // a round shield leaning on the leg
    }, 0, 1.05)
  })
}
// Letters of red paint, cut under the architrave.
function numeral(b, i, y, h) {
  const text = roman(number(i)), w = { I: 0.17, V: 0.36, X: 0.36, L: 0.3 }, gap = 0.07
  let full = -gap
  for (const c of text) full += w[c] + gap
  const s = min(1, 2.7 / full) * (h / 0.44)
  let x = (-full * s) / 2
  const bar = (x0, y0, x1, y1, t = 0.085 * s) => b.quad(off(i, x0 - t / 2, y0, -0.03), off(i, x0 + t / 2, y0, -0.03), off(i, x1 + t / 2, y1, -0.03), off(i, x1 - t / 2, y1, -0.03), RED)
  for (const c of text) {
    const e = x + w[c] * s, m = (x + e) / 2, t = 0.05 * s
    if (c === 'I') bar(m, y, m, y + h)
    if (c === 'V') bar(m, y, x + t, y + h), bar(m, y, e - t, y + h)
    if (c === 'X') bar(x + t, y, e - t, y + h), bar(e - t, y, x + t, y + h)
    if (c === 'L') bar(x + t, y, x + t, y + h), b.quad(off(i, x, y, -0.03), off(i, e, y, -0.03), off(i, e, y + 0.085, -0.03), off(i, x, y + 0.085, -0.03), RED)
    x = e + gap * s
  }
}
const [, T1, T2, T3, TOP] = size.tiers
const ENTAB = [ // underside, architrave, frieze and cornice of each storey: [out, height below the cornice's top, shade?]
  [[0, 1.5, 0.6], [0.16, 1.5, 0.8], [0.2, 1.05], [0.12, 1.02, 0.8], [0.12, 0.62], [0.3, 0.5, 0.75], [0.68, 0.38, 0.8], [0.74, 0.02], [0, 0]],
  [[0, 1.6, 0.6], [0.16, 1.6, 0.8], [0.22, 1.12], [0.12, 1.08, 0.8], [0.12, 0.66], [0.32, 0.52, 0.75], [0.68, 0.38, 0.8], [0.74, 0.02], [0, 0]],
  [[0, 1.5, 0.6], [0.16, 1.5, 0.8], [0.22, 1.05], [0.12, 1.02, 0.8], [0.12, 0.64], [0.34, 0.5, 0.75], [0.68, 0.38, 0.8], [0.74, 0.02], [0, 0]],
]
const entab = (k) => ENTAB[k].map(([o, y, s = 1]) => [-o, size.tiers[k + 1] - y, s])
const TINT = [PALE, STONE, PALE, STONE, STONE, DEEP, PALE, DEEP]
const gateFrame = (b, k, fn) => b.at(0, 0, 0, fn, (k * pi) / 2) // k: 0 south, 1 east, 2 north, 3 west; +z is out
const reach = (k) => (k % 2 ? A : B)

function outside(b) {
  if (!b.level) return outsideFar(b)
  // the ground: a travertine pavement with a kerb, posts at its edge, two steps
  const E = -size.paving
  run(b, [[E, -0.3], [E, 0.05, 0.8]], DEEP)
  for (const [d, e] of [[E, E + 1], [E + 1, -3.6], [-3.6, -0.7]]) run(b, [[d, 0.05], [e, 0.05]], d === E ? DEEP : 0xe6cb9d, { vary: 0.06 })
  run(b, [[-0.7, 0.05, 0.7], [-0.7, 0.15], [-0.35, 0.15, 0.8], [-0.35, S], [0, S, 0.9]], [STONE, PALE, STONE, PALE], { vary: 0.03 })
  for (const [k, a] of posts.entries()) stand(b, a, -size.posts, 0.05, () => b.lathe([[0.3, 0, 0.8], [0.25, 1.1], [0, 1.3]], 4, b.jit(STONE, 0.06), 0, 2 * pi, pi / 4), 1, fleck(k) * 0.12)
  // three storeys of arches
  for (let i = 0; i < N; i++) {
    const axis = cross(i), wall = b.jit(STONE, 0.035)
    for (let k = 0; k < 3; k++) {
      const [sill, crown] = size.arch[k], half = axis && !k ? size.gate : size.half, base = size.tiers[k], top = size.tiers[k + 1] - ENTAB[k][0][1], c = axis && !k ? 5.75 : crown, n = k === 2 ? 6 : axis && !k ? 10 : 8
      pierced(b, i, 0, k ? base + 1.4 : base, top, half, k ? base + 1.4 : sill, c, wall, { n })
      reveal(b, i, 0, size.wall, half, sill, c, b.jit(k ? HONEY : STONE, 0.03), { n, lip: k < 2 ? 0.09 : 0.02, floor: k ? undefined : 0xe3c698 })
      archivolt(b, i, half, c, STONE, n, axis && !k ? 0.3 : 0.26, k < 2 ? 0.09 : 0.02, k < 2)
      for (const s of [-1, 1]) { // the block the arch springs from
        const w = wide(i, 0) / 2, l = s < 0 ? -w + 0.4 : half - 0.05, r = s < 0 ? -half + 0.05 : w - 0.4, y = c - half
        b.quad(off(i, l, y - 0.24, k < 2 ? -0.11 : 0), off(i, r, y - 0.24, k < 2 ? -0.11 : 0), off(i, r, y, -0.13), off(i, l, y, -0.13), PALE)
        if (k < 2) b.quad(off(i, l, y - 0.24, 0), off(i, r, y - 0.24, 0), off(i, r, y - 0.24, -0.11), off(i, l, y - 0.24, -0.11), DEEP)
        const e = s < 0 ? r : l, q = [off(i, e, y - 0.24, -0.11), off(i, e, y - 0.24, 0.1), off(i, e, y, 0.1), off(i, e, y, -0.13)]
        s < 0 ? b.quad(...q, STONE) : b.quad(q[1], q[0], q[3], q[2], STONE)
      }
      halfColumn(b, edge[i], k, k ? base + 1.4 : base, top, k ? 0.42 : 0.46)
      if (k) { // parapet and pedestals over the cornice, floor and back wall behind
        const y = base, Y = base + 1.4
        b.quad(at(i, 0, y, 0), at(i, 1, y, 0), at(i, 1, Y - 0.2, 0), at(i, 0, Y - 0.2, 0), wall, 0.75, 0.75, 1, 1)
        if (k === 1) b.quad(at(i, 0, Y - 0.2, 0), at(i, 1, Y - 0.2, 0), at(i, 1, Y - 0.2, -0.1), at(i, 0, Y - 0.2, -0.1), DEEP)
        else b.quad(at(i, 0, Y - 0.35, 0), at(i, 1, Y - 0.35, 0), at(i, 1, Y - 0.2, -0.1), at(i, 0, Y - 0.2, -0.1), DEEP)
        b.quad(at(i, 0, Y - 0.2, -0.1), at(i, 1, Y - 0.2, -0.1), at(i, 1, Y, -0.1), at(i, 0, Y, -0.1), PALE)
        b.quad(at(i, 0, Y, -0.1), at(i, 1, Y, -0.1), at(i, 1, Y, 0), at(i, 0, Y, 0), PALE)
        b.quad(off(i, -half, Y, 0), off(i, half, Y, 0), off(i, half, Y, 5.2), off(i, -half, Y, 5.2), DEEP, 0.9, 0.9, 0.6, 0.6)
        stand(b, edge[i], 0, y, () => { b.box(0, 0, 0.32, 1.24, 1.22, 0.76, STONE, 'flr'); b.box(0, 1.2, 0.34, 1.36, 0.2, 0.84, PALE, 'flrt') })
        const hue = k === 1 ? 0xc98a58 : 0xb9774c
        b.quad(at(i, 0, Y, 5.2), at(i, 1, Y, 5.2), at(i, 1, top, 5.2), at(i, 0, top, 5.2), hue, 0.8, 0.8, 0.55, 0.55)
        b.quad(at(i, 0, top - 0.2, 5.2), at(i, 1, top - 0.2, 5.2), at(i, 1, top - 0.2, size.wall), at(i, 0, top - 0.2, size.wall), HONEY, 0.5, 0.5, 0.7, 0.7)
        if (!(axis && k === 1)) statue(b, mid(i), 0.85, Y, (fleck(i, k) * 60) | 0)
        lamp(b, ...at(i, 0.5, top - 1.3, 3.7), 1.9, 0)
      }
    }
    if (!axis) numeral(b, i, 5.66, 0.4)
  }
  for (let k = 0; k < 3; k++) run(b, entab(k), TINT)
  attic(b)
  corridor(b)
  for (let k = 0; k < 4; k++) gateFrame(b, k, () => porchAt(b, reach(k), k))
  for (const [x, z] of PORCH) { const s = abs(z) > 10 ? [x, z + Math.sign(z) * 0.9] : [x + Math.sign(x) * 0.9, z]; lamp(b, s[0], 3.2, s[1], 1.8, 0) }
}
// The fourth storey: a low band, pilasters, windows and bronze shields by turns, three brackets to a bay with the masts of the awning, and the rim.
function attic(b) {
  const y0 = T3, foot = y0 + 1.5, cap = TOP - 2.1
  run(b, [[0, y0, 0.8], [0, foot - 0.15], [-0.14, foot - 0.12, 0.8], [0, foot]], [STONE, STONE, PALE])
  for (let i = 0; i < N; i++) {
    const wall = b.jit(STONE, 0.035), w = i % 2 === 0
    const open = [0.62, y0 + 3.6, y0 + 5.1], [h, a, c] = open
    if (w) { // the window: a hole with a dark room behind and a frame
      const g = wide(i, 0) / 2, q = (l, r, y, Y) => b.quad(off(i, l, y, 0), off(i, r, y, 0), off(i, r, Y, 0), off(i, l, Y, 0), wall)
      q(-g, -h, foot, cap); q(h, g, foot, cap); q(-h, h, foot, a); q(-h, h, c, cap)
      const e = (o, y, d) => off(i, o, y, d)
      b.quad(e(-h, a, 0), e(-h, a, 0.7), e(-h, c, 0.7), e(-h, c, 0), DEEP); b.quad(e(h, a, 0.7), e(h, a, 0), e(h, c, 0), e(h, c, 0.7), DEEP)
      b.quad(e(-h, c, 0.7), e(h, c, 0.7), e(h, c, 0), e(-h, c, 0), SHADE); b.quad(e(-h, a, 0), e(h, a, 0), e(h, a, 0.7), e(-h, a, 0.7), PALE)
      b.lit(i % 6 ? 0 : 1.6, () => b.quad(e(-h, a, 0.7), e(h, a, 0.7), e(h, c, 0.7), e(-h, c, 0.7), DARK))
      const bar = (l, r, y, Y) => b.quad(e(l, y, -0.08), e(r, y, -0.08), e(r, Y, -0.08), e(l, Y, -0.08), PALE)
      bar(-h - 0.22, h + 0.22, a - 0.2, a); bar(-h - 0.22, h + 0.22, c, c + 0.2); bar(-h - 0.22, -h, a, c); bar(h, h + 0.22, a, c)
      const s = off(i, 0, y0 + 0.85, 0) // the small windows of the band below
      b.quad(off(i, -0.3, y0 + 0.45, -0.02), off(i, 0.3, y0 + 0.45, -0.02), off(i, 0.3, y0 + 1.1, -0.02), off(i, -0.3, y0 + 1.1, -0.02), DARK)
    } else {
      b.quad(at(i, 0, foot, 0), at(i, 1, foot, 0), at(i, 1, cap, 0), at(i, 0, cap, 0), wall)
      stand(b, mid(i), 0.03, y0 + 4.35, () => b.at(0, 0, 0, () => b.lathe([[1.12, 0, 0.6], [1.12, 0.12], [0.98, 0.2], [0.9, 0.15, 0.8], [0.3, 0.3], [0, 0.42]], 10, [0x9a5f28, GILT, 0x9a5f28, 0xc98a38, GILT]), 0, 1, pi / 2))
    }
    stand(b, edge[i], 0, foot, () => { // pilaster
      const h = cap - foot
      b.box(0, 0, 0.08, 1.0, 0.3, 0.34, PALE, 'flrt'); b.box(0, 0.3, 0.06, 0.78, h - 1.0, 0.24, PALE, 'flr')
      b.box(0, h - 0.72, 0.1, 0.9, 0.36, 0.36, STONE, 'flrd'); b.box(0, h - 0.38, 0.14, 1.12, 0.38, 0.44, PALE, 'flrd')
    })
    for (let m = 0; m < size.masts; m++) { // bracket and mast
      const u = (m + 0.5) / 3 + (m - 1) * -0.035, y = TOP - 3.35, [x, , z] = at(i, u, 0, 0), a = mid(i)
      b.at(x, 0, z, () => {
        b.quad([-0.2, y, 0], [0.2, y, 0], [0.2, y + 0.35, 0.72], [-0.2, y + 0.35, 0.72], DEEP, 0.7, 0.7, 0.8, 0.8)
        b.box(0, y + 0.35, 0.34, 0.44, 0.3, 0.76, PALE, 'flr')
        b.box(0, y + 0.65, 0.5, 0.15, size.mastTop - y - 0.65 - (m === 1 ? 0 : 0.9), 0.15, m === 1 ? 0x7a4426 : 0x8d5531, m === 1 ? 'flrb' : 'flr')
      }, a)
    }
  }
  run(b, [[0, cap, 0.6], [-0.18, cap, 0.8], [-0.22, cap + 0.5], [-0.12, cap + 0.55, 0.8], [-0.12, cap + 1.1], [-0.38, cap + 1.3, 0.75], [-0.86, cap + 1.45, 0.8], [-0.94, TOP], [porch.wall, TOP]], [PALE, STONE, PALE, STONE, STONE, DEEP, PALE, PALE])
}
// The corridor on the ground, all the way round behind the arches: painted walls, a vault, and in every bay a door, a panel or a stair.
const VAULT = [[1.9, 5.45], [2.55, 6.2], [3.95, 6.6], [5.35, 6.2], [6, 5.45]]
function corridor(b) {
  const O = size.wall, I = size.ring, top = 5.45, high = 6.85
  for (const [d, e] of [[O, 3.3], [3.3, 4.6], [4.6, I]]) run(b, [[d, S, 0.95], [e, S, 0.95]], 0xe4c594, { vary: 0.1 })
  for (let i = 0; i < N; i++) {
    const axis = cross(i), k = i % 4, w = wide(i, I) / 2
    pierced(b, i, O, S, axis ? high : top, axis ? size.gate : size.half, S, axis ? 5.75 : 5.33, PLASTER, { back: true, n: axis ? 10 : 8 })
    for (const s of [-1, 1]) { // red skirting on the piers
      const h = (axis ? size.gate : size.half) + 0.02, g = wide(i, O) / 2, l = s < 0 ? -g : h, r = s < 0 ? -h : g
      b.quad(off(i, r, S, O + 0.03), off(i, l, S, O + 0.03), off(i, l, 1.5, O + 0.03), off(i, r, 1.5, O + 0.03), WINE); b.quad(off(i, r, 1.5, O + 0.04), off(i, l, 1.5, O + 0.04), off(i, l, 1.6, O + 0.04), off(i, r, 1.6, O + 0.04), SAFFRON)
    }
    const skirt = (h) => { for (const s of [-1, 1]) { const l = s < 0 ? -w : h, r = s < 0 ? -h : w; b.quad(off(i, l, S, I - 0.03), off(i, r, S, I - 0.03), off(i, r, 1.5, I - 0.03), off(i, l, 1.5, I - 0.03), WINE); b.quad(off(i, l, 1.5, I - 0.04), off(i, r, 1.5, I - 0.04), off(i, r, 1.6, I - 0.04), off(i, l, 1.6, I - 0.04), SAFFRON) } }
    if (axis) { // a square hall where the passage crosses, with a flat ceiling
      pierced(b, i, I, S, high, WAY, S, size.wayTop, PLASTER, { n: 10 }); skirt(WAY)
      reveal(b, i, I, size.back, WAY, S, size.wayTop, PALE, { n: 10, floor: 0xe3c698 })
      b.quad(at(i, 0, high, I), at(i, 1, high, I), at(i, 1, high, O), at(i, 0, high, O), PALE, 0.8, 0.8, 0.8, 0.8)
      for (let q = 0; q < 3; q++) for (let r = 0; r < 2; r++) { const u = 0.18 + q * 0.32, d = 2.7 + r * 1.9, f = (du, dd) => at(i, u + du * 0.11, high - 0.03, d + dd * 0.75 + 0.35); b.quad(f(-1, 1), f(1, 1), f(1, -1), f(-1, -1), (q + r) % 2 ? NAVY : RED) }
      for (const u of [0, 1]) for (let q = 0; q < 4; q++) { const [d, y] = VAULT[q], [e, Y] = VAULT[q + 1], f = (d, y) => at(i, u, y, d); u ? b.quad(f(e, Y), f(d, y), f(d, high), f(e, high), PLASTER) : b.quad(f(d, y), f(e, Y), f(e, high), f(d, high), PLASTER) }
    } else {
      for (let q = 0; q < 4; q++) { const [d, y] = VAULT[q], [e, Y] = VAULT[q + 1], c = i % 2 ? PLASTER : 0xeccfa0; b.quad(at(i, 0, Y, e), at(i, 1, Y, e), at(i, 1, y, d), at(i, 0, y, d), c, 0.86, 0.86, 0.86, 0.86) }
      if (i % 2) for (let q = 0; q < 4; q++) { const [d, y] = VAULT[q], [e, Y] = VAULT[q + 1], t = 0.13; b.quad(at(i, 0, Y - 0.05, e), at(i, t, Y - 0.05, e), at(i, t, y - 0.05, d), at(i, 0, y - 0.05, d), RED) }
      if (i === climb.bay) {
        pierced(b, i, I, S, top, climb.half, S, 4.1, PLASTER); skirt(climb.half); archRing(b, i, I, climb.half, 4.1, RED)
        reveal(b, i, I, size.back, climb.half, S, 4.1, PALE, { floor: 0xe3c698 })
      } else if (k === 0) { // a painted panel with a hanging garland
        b.quad(at(i, 0, S, I), at(i, 1, S, I), at(i, 1, top, I), at(i, 0, top, I), PLASTER, 0.9, 0.9, 1, 1); skirt(0)
        const f = (l, r, y, Y, c, e) => b.quad(off(i, l, y, I - e), off(i, r, y, I - e), off(i, r, Y, I - e), off(i, l, Y, I - e), c)
        f(-1.35, 1.35, 1.95, 4.5, SAFFRON, 0.03); f(-1.22, 1.22, 2.08, 4.37, i % 8 ? TEAL : NAVY, 0.05); f(-0.5, 0.5, 2.8, 3.8, PALE, 0.07); f(-0.38, 0.38, 2.92, 3.68, RED, 0.09)
      } else { // an arch with a door, or a stair behind a low gate
        const half = 1.15, c = 3.9, deep = k === 2 ? 8.8 : I + 0.45
        pierced(b, i, I, S, top, half, S, c, PLASTER, { n: 6 }); skirt(half); archRing(b, i, I, half, c, k === 2 ? RED : 0x3f7f63, 6)
        reveal(b, i, I, deep, half, S, c, k === 2 ? HONEY : STONE, { n: 6, floor: DEEP })
        b.quad(off(i, -half, S, deep), off(i, half, S, deep), off(i, half, c, deep), off(i, -half, c, deep), k === 2 ? 0x5a3524 : 0x6b3c22)
        if (k === 2) {
          for (let s = 0; s < 5; s++) { const d = I + 0.7 + s * 0.42, y = S + s * 0.3; b.quad(off(i, -half, y, d), off(i, half, y, d), off(i, half, y + 0.3, d), off(i, -half, y + 0.3, d), PALE, 0.8, 0.8, 1, 1); b.quad(off(i, -half, y + 0.3, d), off(i, half, y + 0.3, d), off(i, half, y + 0.3, d + 0.42), off(i, -half, y + 0.3, d + 0.42), STONE) }
          const f = (l, r, y, Y, c) => b.quad(off(i, l, y, I + 0.12), off(i, r, y, I + 0.12), off(i, r, Y, I + 0.12), off(i, l, Y, I + 0.12), c) // the gate
          f(-half, half, S + 0.1, S + 0.2, C.bronze); f(-half, half, S + 1.1, S + 1.22, GILT)
          for (let q = 0; q < 7; q++) { const x = -half + 0.14 + (q * (2 * half - 0.28)) / 6; f(x - 0.035, x + 0.035, S + 0.1, S + 1.15, C.bronze) }
        } else for (const s of [-1, 1]) { // two leaves of a door
          const f = (l, r, y, Y, c, e) => b.quad(off(i, l, y, deep - e), off(i, r, y, deep - e), off(i, r, Y, deep - e), off(i, l, Y, deep - e), c)
          f(s < 0 ? -1.02 : 0.05, s < 0 ? -0.05 : 1.02, S + 0.12, 2.75, 0x9b5530, 0.06); f(s < 0 ? -1.02 : 0.05, s < 0 ? -0.05 : 1.02, 1.5, 1.66, P.iron, 0.08); f(s * 0.22 - 0.05, s * 0.22 + 0.05, 1.2, 1.4, GILT, 0.09)
        }
      }
    }
    if (i % 2 === 0) { // a torch on every second pier
      const p = at(i, 0.0, 3.0, O + 0.25)
      b.at(p[0], 0, p[2], () => { b.limb([0, 2.55, 0.2], [0, 3.05, -0.05], 0.05, 0.1, C.bronze, 4, false); b.lit(1.7, () => b.at(0, 3.0, -0.05, () => b.lathe([[0.13, 0], [0.16, 0.14], [0, 0.5]], 4, [C.ember, C.flame]))) }, edge[i])
      lamp(b, ...at(i, 0.0, 3.35, O + 0.75), 3.4, i % 4 === 2 ? 0.8 : 0)
    } else lamp(b, ...at(i, 0.0, 3.35, O + 0.95), 2, 0)
  }
}
function archRing(b, i, d, half, crown, color, n = 8, t = 0.2) {
  const spring = crown - half
  for (let k = 0; k < n; k++) { const a = (pi * k) / n, c = (pi * (k + 1)) / n, f = (q, r) => off(i, cos(q) * r, spring + sin(q) * r, d - 0.04); b.quad(f(a, half), f(a, half + t), f(c, half + t), f(c, half), color) }
}
// The marble porch before a gate on the axes: two columns, a beam, and gilded bronze above it.
function porchAt(b, Z, k) {
  const z = Z + 1.75, y = 5.95
  for (const s of [-1, 1]) b.at(s * 2.95, 0.05, z, () => {
    b.box(0, 0, 0, 0.94, 0.9, 0.94, STONE); b.box(0, 0.9, 0, 1.04, 0.14, 1.04, PALE, 'fblrtd')
    b.lathe([[0.42, 1.04, 0.8], [0.44, 1.16], [0.33, 1.3, 0.7], [0.32, 2.6], [0.275, 5.05]], 9, [PALE, PALE, MARBLE, MARBLE])
    b.at(0, 5.05, 0, () => corinthian(b, 0.275, 0.85, PALE, GILT, { rich: false }))
  })
  const w = 7.1, d = 2.5, c = Z + 1.1
  b.box(0, y, c, w, 0.5, d, PALE, 'flrd'); b.box(0, y + 0.5, c, w - 0.16, 0.42, d - 0.08, k % 2 ? 0x9c3a2a : 0x2f6f78, 'flr'); b.box(0, y + 0.92, c + 0.12, w + 0.5, 0.2, d + 0.36, DEEP, 'flrd'); b.box(0, y + 1.12, c + 0.16, w + 0.76, 0.26, d + 0.5, PALE, 'flrt')
  for (const s of [-1, 0, 1]) b.at(s * 2.4, y + 0.71, Z + 1.1 + d / 2 - 0.03, () => b.lathe([[0.2, 0], [0, 0.1]], 8, GILT), 0, 1, pi / 2) // roundels on the frieze
  b.box(0, y + 1.38, c, 5.4, 0.5, d - 0.6, STONE, 'flrt')
  b.at(0, y + 1.88, c + 0.05, () => (k % 2 ? trophy(b) : quadriga(b)), 0, k % 2 ? 1.1 : 1.2)
}
function quadriga(b) {
  const G = b.jit(GILT, 0.02), G2 = dim(GILT, 0.78)
  for (const [x, t] of [[-1.2, -0.12], [-0.42, -0.04], [0.42, 0.04], [1.2, 0.12]]) b.at(x, 0, 0.3, () => {
    b.at(0, 1.02, 0, () => b.lathe([[0, -0.62, 0.8], [0.27, -0.55], [0.24, 0.1], [0.27, 0.45], [0, 0.6]], 5, G), 0, 1, pi / 2)
    b.limb([0, 1.15, 0.45], [0, 1.78, 0.72], 0.2, 0.12, G, 5, false); b.limb([0, 1.85, 0.66], [0, 1.6, 1.06], 0.14, 0.08, G, 5)
    for (const s of [-1, 1]) { b.limb([s * 0.14, 0, -0.5], [s * 0.15, 0.95, -0.42], 0.05, 0.1, G2, 4, false); b.limb([s * 0.14, s * t > 0 ? 0.3 : 0, s * t > 0 ? 0.78 : 0.46], [s * 0.15, 0.95, 0.4], 0.05, 0.1, G2, 4, false) }
  }, t)
  b.at(0, 0, -0.75, () => {
    b.box(0, 0.45, 0, 1.0, 0.75, 0.62, G, 'fblrt')
    for (const s of [-1, 1]) b.at(s * 0.56, 0.42, 0, () => b.lathe([[0.42, 0], [0.42, 0.08], [0.1, 0.12], [0, 0.12]], 8, G2), 0, 1, 0, -s * pi / 2)
    b.at(0, 1.1, 0, () => { b.lathe([[0.3, 0, 0.8], [0.26, 0.5], [0.33, 0.95], [0.1, 1.15]], 6, G); head(b, 1.33, G); b.limb([0.3, 0.9, 0], [0.7, 1.35, 0.3], 0.1, 0.06, G, 4, false); b.limb([-0.3, 0.9, 0], [-0.45, 0.45, 0.4], 0.1, 0.06, G, 4, false) })
  })
}
// Arms on a post, with a shield on each side.
function trophy(b) {
  b.box(0, 0, 0, 0.8, 0.3, 0.8, PALE, 'fblrt')
  b.limb([0, 0.3, 0], [0, 2.3, 0], 0.09, 0.07, C.bronze, 5); b.box(0, 1.55, 0, 1.5, 0.1, 0.1, C.bronze, 'fbtdlr')
  b.at(0, 0.95, 0, () => b.lathe([[0.22, 0, 0.8], [0.34, 0.6], [0.14, 0.8]], 6, GILT)); b.at(0, 2.12, 0, () => b.lathe([[0.2, 0], [0.18, 0.22], [0, 0.42]], 6, GILT))
  for (const s of [-1, 1]) b.at(s * 0.72, 1.25, 0.12, () => b.lathe([[0.46, 0], [0.36, 0.08], [0, 0.18]], 8, [GILT, s > 0 ? RED : TEAL]), s * 0.25, 1, pi / 2)
  for (const s of [-1, 1]) b.limb([s * 1.5, 0, 0], [s * 1.0, 1.9, 0], 0.05, 0.03, C.bronze, 4, false)
}
function outsideFar(b) {
  run(b, [[-size.paving, 0.02], [0, 0.2]], 0xe3c79a, { step: 2 })
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < 3; k++) {
      const base = size.tiers[k], top = size.tiers[k + 1], half = cross(i) && !k ? 2.3 : 1.5, [sill, crown] = size.arch[k], spring = crown - half
      b.quad(at(i, 0, base, 0), at(i, 1, base, 0), at(i, 1, top, 0), at(i, 0, top, 0), STONE, 0.88, 0.88, 0.95, 0.95)
      const f = (o, y, e = 0.06) => off(i, o, y, -e), c = [0x8a5e40, 0x9a6844, 0x94603e][k]
      b.lit(k ? 0.55 : 0.8, () => { b.quad(f(-half, sill), f(half, sill), f(half, spring), f(-half, spring), c, 1, 1, 0.8, 0.8); b.quad(f(-half, spring), f(half, spring), f(half * 0.62, crown - half * 0.2), f(-half * 0.62, crown - half * 0.2), c, 0.8, 0.8, 0.6, 0.6) })
      if (k) b.quad(f(-0.4, sill, 0.12), f(0.4, sill, 0.12), f(0.26, sill + 2.9, 0.12), f(-0.26, sill + 2.9, 0.12), [0.82, 0.66, 0.46])
      stand(b, edge[i], 0, base, () => { const h = top - base - 1.4, r = 0.46; if (k) return b.quad([-r, 0, 0.3], [r, 0, 0.3], [r, h, 0.3], [-r, h, 0.3], PALE); b.quad([-r, 0, 0], [0, 0, r * 1.2], [0, h, r * 1.1], [-r, h, 0], PALE); b.quad([0, 0, r * 1.2], [r, 0, 0], [r, h, 0], [0, h, r * 1.1], PALE) })
    }
    const y0 = T3
    b.quad(at(i, 0, y0, 0), at(i, 1, y0, 0), at(i, 1, TOP - 2, 0), at(i, 0, TOP - 2, 0), STONE)
    stand(b, edge[i], -0.1, y0 + 1.5, () => b.quad([-0.45, 0, 0], [0.45, 0, 0], [0.45, 7, 0], [-0.45, 7, 0], PALE))
    if (i % 2) stand(b, mid(i), -0.1, y0 + 4.35, () => { b.quad([-1.05, 0, 0], [-0.52, -0.92, 0], [0.52, -0.92, 0], [1.05, 0, 0], 0xc98a38); b.quad([-1.05, 0, 0], [1.05, 0, 0], [0.52, 0.92, 0], [-0.52, 0.92, 0], GILT) })
    else b.quad(off(i, -0.65, y0 + 3.6, -0.08), off(i, 0.65, y0 + 3.6, -0.08), off(i, 0.65, y0 + 5.1, -0.08), off(i, -0.65, y0 + 5.1, -0.08), DARK)
    stand(b, mid(i), -0.5, TOP, () => { b.quad([-0.14, -3, 0], [0.14, -3, 0], [0.1, 4.6, 0], [-0.1, 4.6, 0], 0x7a4426) })
  }
  for (let k = 0; k < 3; k++) { const y = size.tiers[k + 1]; run(b, [[0, y - 1.5, 0.75], [-0.7, y - 0.35], [-0.7, y]], [DEEP, PALE], { step: 2 }) }
  run(b, [[0, TOP - 2.1, 0.75], [-0.9, TOP - 0.6], [-0.9, TOP]], [DEEP, PALE]); run(b, [[-0.9, TOP], [porch.wall, TOP]], PALE)
  for (const a of posts) stand(b, a, -size.posts, 0.1, () => b.quad([-0.26, 0, 0], [0.26, 0, 0], [0.2, 1.25, 0], [-0.2, 1.25, 0], STONE))
  for (const [k, i] of [0, 20, 40, 60].entries()) stand(b, mid(i), 0, 0, () => { // the porches, and the gilded groups on them
    for (const s of [-1, 1]) b.quad([s * 2.95 - 0.36, 0, 2], [s * 2.95 + 0.36, 0, 2], [s * 2.95 + 0.3, 5.95, 2], [s * 2.95 - 0.3, 5.95, 2], MARBLE)
    b.box(0, 5.95, 1.1, 7.4, 1.4, 2.6, k % 2 ? 0xc09a80 : 0x9fae9f, 'flrt'); b.quad([-1.3, 7.3, 1.2], [1.3, 7.3, 1.2], [0.9, 9.6, 1.2], [-0.9, 9.6, 1.2], GILT)
  })
  for (let i = 0; i < N; i += 2) lamp(b, ...at(i, 0, 3, -1), 1.5, 0)
}

// ---------------------------------------------------------------------------------------------- the inside
const END = ranks[1].d - 3 * ranks[1].deep // where the passages' vaults stop and the walls stand open to the sky
// Half-width kept free of seats at depth d before gate k.
const free = (k, d) => (d > ranks[1].d ? (k % 2 ? WAY + H : BOX.half) : d > END ? WAY + H : 0)
const VOM = [{ rank: 1, from: 8, to: 11, half: 0.95 }, { rank: 2, from: 2, to: 5, half: 0.95 }] // rows cut by the stair openings
// The stretches of bay i that a row covers, as [left, right]: functions of depth giving u.
function spans(i, d, rank, row) {
  let out = [[() => 0, () => 1]]
  const k = Math.round(i / 20) % 4, w = free(k, d)
  if (w && (i % 20 < 6 || i % 20 > 14)) {
    const a = (k * pi) / 2, c = (u, d) => { const [x, , z] = at(i, u, 0, d); return x * cos(a) - z * sin(a) }
    const cut = (v) => (d) => { const p = c(0, d), q = c(1, d); return min(1, max(0, (v - p) / (q - p))) }
    out = [[() => 0, cut(-w)], [cut(w), () => 1]].filter(([l, r]) => r(d) - l(d) > 1e-4 || r(d - 0.5) - l(d - 0.5) > 1e-4)
  }
  const v = VOM.find((q) => q.rank === rank && row >= q.from && row < q.to), notch = rank === 2 && row === 0 && i % 4 === 0
  if ((v && i % 4 === 2) || notch) { const h = notch ? climb.aisle : i === climb.bay && rank === 1 ? climb.half : v.half; out = [[() => 0, (d) => 0.5 - h / wide(i, d)], [(d) => 0.5 + h / wide(i, d), () => 1]] }
  return out
}
const inQuad = (b, i, [l, r], d, y, e, Y, c, k = 1, K = 1) => b.quad(at(i, r(d), y, d), at(i, l(d), y, d), at(i, l(e), Y, e), at(i, r(e), Y, e), c, k, k, K, K)
const RANK = [ // riser and tread of each rank
  [MARBLE, [1.02, 0.96, 0.86]], [0xdfb488, 0xecc79a], [0xe8b062, 0xf4c87e], [0xcc7e52, 0xdc986a], [0x8a5130, 0xa66a3e],
]
function inside(b) {
  if (!b.level) return insideFar(b)
  for (let i = 0; i < N; i++) for (const [n, r] of ranks.slice(0, 4).entries()) for (let k = 0; k < r.rows; k++) {
    const d = r.d - r.deep * k, e = d - r.deep, y = r.y + r.rise * k, low = k ? y - r.rise : n === 0 ? y : walks[n - 1].y
    for (const s of spans(i, (d + e) / 2, n, k)) {
      if (k || !n) { if (k) inQuad(b, i, s, d, low, d, y, RANK[n][0], 0.66, 1) }
      inQuad(b, i, s, d, y, e, y, b.jit(RANK[n][1], 0.025), 1, 0.8)
    }
  }
  // the walks between the ranks and the walls behind them
  for (let i = 0; i < N; i++) {
    const w = (d, y, e, Y, c, k, K, dm = (d + e) / 2, rank, row) => { for (const s of spans(i, dm, rank, row)) inQuad(b, i, s, d, y, e, Y, c, k, K) }
    w(walks[0].d0, 4, walks[0].d1, 4, 0xe9cfa2); w(30.5, 4, 30.5, 5, b.jit(0x8d3328, 0.05), 0.75, 1, 30.4)
    w(walks[1].d0, 10, 20.6, 10.5, RANK[1][0], 0.7, 1); w(20.6, 10.5, 19.4, 10.5, 0xe9cfa2)
    w(19.4, 10.5, 19.4, 11.6, b.jit(0x3f7a72, 0.05), 0.75, 1, 19.3, 2, 0)
    w(11.3, 16, 11.3, 16.55, RANK[2][0], 0.7, 1); w(11.3, 16.55, 10.2, 16.55, 0xe3c490)
    // low parapets before the second and third rank, with a pale rail
    for (const [d, y, c, n] of [[30.5, 5, 0xf6dfc0, 1], [19.4, 11.6, 0xf0d3a0, 2]]) for (const s of spans(i, d - 0.1, n, 0)) { inQuad(b, i, s, d, y, d, y + 0.42, c); inQuad(b, i, s, d, y + 0.42, d - 0.14, y + 0.42, PALE); b.quad(at(i, s[0](d - 0.14), y, d - 0.14), at(i, s[1](d - 0.14), y, d - 0.14), at(i, s[1](d - 0.14), y + 0.42, d - 0.14), at(i, s[0](d - 0.14), y + 0.42, d - 0.14), c, 0.8, 0.8, 1, 1) }
    highWall(b, i)
    if (i % 4 === 0) aisle(b, i)
    if (i % 4 === 2) { vomitorium(b, i, 1, i === climb.bay); vomitorium(b, i, 2, false) }
  }
  colonnade(b)
  podium(b)
  sand(b)
  for (let k = 0; k < 4; k++) gateFrame(b, k, () => passage(b, k))
  stair(b)
  gateFrame(b, 2, () => emperor(b)); gateFrame(b, 0, () => tribune(b))
  light(b)
}
// The tall wall behind the citizens' seats: doors over the stairs, windows between.
function highWall(b, i) {
  const d = 10.2, y = 16.55, Y = 20.2, u = (o) => 0.5 - o / wide(i, d) // from the sand, left and right change places
  const f = (l, r, a, c, col, e = 0, k = 1) => b.quad(at(i, u(l), a, d + e), at(i, u(r), a, d + e), at(i, u(r), c, d + e), at(i, u(l), c, d + e), col, k, k)
  const w = wide(i, d) / 2, door = i % 4 === 2
  f(-w, w, y, y + 1.1, WINE, 0, 0.8); f(-w, w, y + 1.1, y + 1.24, SAFFRON); f(-w, w, y + 1.24, Y - 0.35, b.jit(0xd98a5c, 0.04)); f(-w, w, Y - 0.35, Y, PALE)
  b.quad(at(i, 1, Y, d + 0.22), at(i, 0, Y, d + 0.22), at(i, 0, Y, d), at(i, 1, Y, d), PALE); b.quad(at(i, 1, Y - 0.35, d), at(i, 0, Y - 0.35, d), at(i, 0, Y, d + 0.22), at(i, 1, Y, d + 0.22), PALE, 0.7, 0.7)
  if (door) { f(-0.78, 0.78, y, y + 2.55, PALE, 0.05); f(-0.58, 0.58, y, y + 2.35, 0x8c4b2a, 0.07); f(-0.03, 0.03, y, y + 2.35, DARK, 0.09); for (const h of [0.5, 1.7]) f(-0.58, 0.58, y + h, y + h + 0.12, P.iron, 0.09); for (const s of [-0.16, 0.16]) f(s - 0.05, s + 0.05, y + 1.1, y + 1.3, GILT, 0.1) }
  else if (i % 2) { f(-0.62, 0.62, y + 1.5, y + 2.75, PALE, 0.05); b.lit(1.2, () => f(-0.46, 0.46, y + 1.66, y + 2.6, DARK, 0.07)); f(-0.04, 0.04, y + 1.66, y + 2.6, PALE, 0.09); f(-0.46, 0.46, y + 2.08, y + 2.16, PALE, 0.09) }
  else { f(-0.5, 0.5, y + 1.5, y + 2.8, TEAL, 0.05); f(-0.38, 0.38, y + 1.62, y + 2.68, 0xf3dcb0, 0.06) }
  b.quad(at(i, 1, 22, 6.6), at(i, 0, 22, 6.6), at(i, 0, porch.y, 6.6), at(i, 1, porch.y, 6.6), 0xc98f66, 0.7, 0.7)
}
// Half-steps up through the rows.
function aisle(b, i) {
  const h = climb.aisle, put = (d, e, y0, y, c) => {
    const f = (o, y, d) => off(i, o, y, d)
    b.quad(f(h, y0, d), f(-h, y0, d), f(-h, y, d), f(h, y, d), c, 0.75, 0.75); b.quad(f(h, y, d), f(-h, y, d), f(-h, y, e), f(h, y, e), b.jit(PALE, 0.03))
    b.quad(f(-h, y0, d), f(-h, y0, e), f(-h, y, e), f(-h, y, d), c, 0.7, 0.7, 0.9, 0.9); b.quad(f(h, y0, e), f(h, y0, d), f(h, y, d), f(h, y, e), c, 0.7, 0.7, 0.9, 0.9)
  }
  for (const [n, r] of [[1, ranks[1]], [2, ranks[2]], [3, ranks[3]]]) for (let k = n === 2 ? 1 : 0; k < r.rows; k++) {
    const d = r.d - r.deep * (k + 0.5), y = r.y + r.rise * k
    if (cross(i) && d > END - 0.9) continue
    put(d, d - r.deep / 2, y, y + r.rise / 2, RANK[n][1])
  }
  // the steep bit through the wall
  const q = ranks[2], w = walks[1].y
  for (let k = 0; k < 6; k++) { const d = q.d - 0.24 * k, y = w + 0.275 * (k + 1), e = k === 5 ? 17.6 : d - 0.24, m = off; b.quad(m(i, h, y - 0.275, d), m(i, -h, y - 0.275, d), m(i, -h, y, d), m(i, h, y, d), PALE, 0.7, 0.7); b.quad(m(i, h, y, d), m(i, -h, y, d), m(i, -h, y, e), m(i, h, y, e), 0xf3dcb0) }
  for (const s of [-1, 1]) { const f = (y, d) => off(i, s * h, y, d), p = [f(w, 19.4), f(w, 18.5), f(12.02, 18.5), f(12.02, 19.4)]; s < 0 ? b.quad(...p, STONE, 0.7, 0.7) : b.quad(p[1], p[0], p[3], p[2], STONE, 0.7, 0.7) }
}
// An opening where a stair comes out among the seats: walled on three sides. open: the one Lucius climbs.
function vomitorium(b, i, n, open) {
  const v = VOM[n - 1], r = ranks[n], h = open ? climb.half : v.half, d0 = r.d - r.deep * v.from, d1 = r.d - r.deep * v.to
  const fl = r.y + r.rise * (v.from - 1), f = (o, y, d) => off(i, o, y, d), t = 0.2, rail = 0.8
  const seat = (d) => r.y + r.rise * (v.from - 1 + (d0 - d) / r.deep), top = (d) => seat(d) + rail, end = r.y + r.rise * v.to
  for (const s of [-1, 1]) {
    const q = (a, c, e, g, col, ...k) => (s < 0 ? b.quad(a, c, e, g, col, ...k) : b.quad(c, a, g, e, col, ...(k.length ? [k[1], k[0], k[3], k[2]] : [])))
    const low = open ? S : fl
    q(f(s * h, open ? stairY(d0) : low, d0), f(s * h, open ? stairY(d1) : low, d1), f(s * h, top(d1), d1), f(s * h, top(d0), d0), 0xeccb98, 0.9, 0.7, 0.9, 1) // inner face
    const o = s * (h + t)
    q(f(o, seat(d1) - 0.5, d1 - t), f(o, seat(d0) - 0.5, d0), f(o, top(d0), d0), f(o, top(d1), d1 - t), 0xeccb98, 0.8, 0.8, 1, 1) // outer face
    q(f(s * h, top(d0), d0), f(s * h, top(d1), d1), f(o, top(d1), d1 - t), f(o, top(d0), d0), PALE) // rail
    q(f(o, seat(d0) - 0.5, d0), f(s * h, seat(d0) - 0.5, d0), f(s * h, top(d0), d0), f(o, top(d0), d0), PALE, 0.8, 0.8) // its end
  }
  const T = top(d1)
  b.quad(f(-h - t, end - 0.1, d1 - t), f(h + t, end - 0.1, d1 - t), f(h + t, T, d1 - t), f(-h - t, T, d1 - t), 0xeccb98, 0.8, 0.8); b.quad(f(h, T, d1), f(-h, T, d1), f(-h - t, T, d1 - t), f(h + t, T, d1 - t), PALE)
  if (open) { // the vault's mouth
    const y = stairY(d1), c = y + 2.95, hh = climb.half
    pierced(b, i, d1, y, T, hh, y, c, 0xeccb98, { back: true, side: hh }); return
  }
  b.quad(f(h, fl, d1), f(-h, fl, d1), f(-h, T, d1), f(h, T, d1), 0xeccb98, 0.8, 0.8)
  b.quad(f(h, fl, d0), f(-h, fl, d0), f(-h, fl, d1), f(h, fl, d1), DEEP, 1, 1, 0.7, 0.7)
  b.lit(1.3, () => b.quad(f(0.62, fl, d1 + 0.04), f(-0.62, fl, d1 + 0.04), f(-0.62, fl + 1.95, d1 + 0.04), f(0.62, fl + 1.95, d1 + 0.04), DARK))
  b.quad(f(0.8, fl + 1.95, d1 + 0.07), f(-0.8, fl + 1.95, d1 + 0.07), f(-0.8, fl + 2.17, d1 + 0.07), f(0.8, fl + 2.17, d1 + 0.07), PALE)
}
// The stair Lucius climbs, under its sloping vault, and the screens round the seats he may walk on.
function stair(b) {
  const i = climb.bay, h = climb.half, f = (o, y, d) => off(i, o, y, d), run_ = (climb.to - climb.from) / climb.steps, rise = (climb.y1 - climb.y0) / climb.steps
  const mouth = ranks[1].d - ranks[1].deep * 11
  for (let k = 0; k < climb.steps; k++) {
    const d = climb.from + run_ * k, y = climb.y0 + rise * k
    b.quad(f(-h, y, d), f(h, y, d), f(h, y + rise, d), f(-h, y + rise, d), STONE, 0.75, 0.75); b.quad(f(-h, y + rise, d), f(h, y + rise, d), f(h, y + rise, d + run_), f(-h, y + rise, d + run_), b.jit(PALE, 0.03))
  }
  const n = 8, m = 8, base = (d) => climb.y0 + ((climb.y1 - climb.y0) * (d - climb.from)) / (climb.to - climb.from), sp = 1.65
  for (let j = 0; j < m; j++) {
    const d = climb.from + ((mouth - climb.from) * j) / m, e = climb.from + ((mouth - climb.from) * (j + 1)) / m, c = j % 2 ? PLASTER : 0xeccfa0
    for (const s of [-1, 1]) for (const [lo, hi, col] of [[-0.1, 0.95, WINE], [0.95, 1.05, SAFFRON], [1.05, sp, c]]) {
      const p = [f(s * h, base(d) + lo, d), f(s * h, base(e) + lo, e), f(s * h, base(e) + hi, e), f(s * h, base(d) + hi, d)]
      s < 0 ? b.quad(...p, col) : b.quad(p[1], p[0], p[3], p[2], col)
    }
    for (let k = 0; k < n; k++) { const a = (pi * k) / n, q = (pi * (k + 1)) / n, g = (t, d) => f(cos(t) * h, base(d) + sp + sin(t) * h, d); b.quad(g(a, e), g(a, d), g(q, d), g(q, e), c, 0.85, 0.85, 0.85, 0.85) }
  }
  // the wall round the vault at the foot, where the opening in the corridor is taller
  for (let k = 0; k < 8; k++) { const a = (pi * k) / 8, q = (pi * (k + 1)) / 8, lo = (t) => [cos(t) * h, S + sp + sin(t) * h], hi = (t) => [cos(t) * h, 2.8 + sin(t) * h]; const [x, y] = lo(a), [X, Y] = lo(q), [u, v] = hi(a), [U, W] = hi(q); b.quad(f(x, y, 7.5), f(u, v, 7.5), f(U, W, 7.5), f(X, Y, 7.5), PLASTER) }
  for (const d of [11, 16.5]) { const [x, y, z] = f(1.15, base(d) + 1.9, d); b.lit(1.6, () => b.at(x, y, z, () => b.lathe([[0.1, 0], [0.13, 0.1], [0, 0.4]], 4, [C.ember, C.flame]))); lamp(b, ...f(0.6, base(d) + 2.1, d), 3, 0.7) }
  // marble screens with a bronze rail: before the block and its landing, up its far side, and between it and the stair
  const front = ranks[1].d - climb.row * ranks[1].deep, y = ranks[1].y + ranks[1].rise * climb.row, side = climb.half + 0.2, end = 0.5 + side / wide(i, front)
  for (let j = climb.first; j <= i; j++) {
    const to = j === i ? end : 1, g = (u, y, e) => at(j, u * to, y, front + e), q = (y0, y1, e, c, back) => (back ? b.quad(g(0, y0, e), g(1, y0, e), g(1, y1, e), g(0, y1, e), c, 0.8, 0.8) : b.quad(g(1, y0, e), g(0, y0, e), g(0, y1, e), g(1, y1, e), c, 0.8, 0.8))
    q(y - 0.5, y + 0.8, 0.03, MARBLE); q(y - 0.1, y + 0.8, -0.12, MARBLE, true); b.quad(g(1, y + 0.8, 0.03), g(0, y + 0.8, 0.03), g(0, y + 0.8, -0.12), g(1, y + 0.8, -0.12), GILT)
    for (const u of [0.25, 0.75]) { const w = 0.2, p = (s, y) => g(u + (s * w) / (wide(j, front) * to), y, 0.05); b.quad(p(1, y + 0.02), p(-1, y + 0.02), p(-1, y + 0.6), p(1, y + 0.6), 0xc7825c) }
  }
  const screen = (point, a, list) => {
    const n = [cos(a) * 0.1, -sin(a) * 0.1]
    for (const [d, e, y, Y] of list) {
      const p = point(d), r = point(e), g = (v, s, y) => [v[0] + n[0] * s, y, v[1] + n[1] * s]
      for (const s of [-1, 1]) { const c = [g(p, s, y - 0.55), g(r, s, Y - 0.55), g(r, s, Y + 0.85), g(p, s, y + 0.85)]; s < 0 ? b.quad(...c, MARBLE, 0.8, 0.8) : b.quad(c[1], c[0], c[3], c[2], MARBLE, 0.8, 0.8) }
      b.quad(g(p, 1, y + 0.85), g(p, -1, y + 0.85), g(r, -1, Y + 0.85), g(r, 1, Y + 0.85), GILT)
      b.quad(g(p, 1, y - 0.55), g(p, -1, y - 0.55), g(p, -1, y + 0.85), g(p, 1, y + 0.85), MARBLE, 0.8, 0.8)
    }
  }
  const q = ranks[2], [, w1, w2] = walks, up = [[w1.d0, q.d, w1.y, w1.y], [q.d, w2.d0, q.y, w2.y], [w2.d0, w2.d1, w2.y, w2.y]]
  screen((d) => on(edge[climb.first], d), edge[climb.first], [[front, w1.d0, y, w1.y], ...up])
  screen((d) => on(edge[i], d), edge[i], [[climb.to, w1.d0, climb.y1 + 0.3, w1.y], ...up])
  screen((d) => { const p = f(side, 0, d); return [p[0], p[2]] }, mid(i), [[front, climb.to, y + 0.1, climb.y1]])
}
// The gallery at the top: columns of green and rose stone, wooden benches for the women, a flat roof with standing room.
function colonnade(b) {
  const { y, top, roof, wall } = porch, r = ranks[4]
  run(b, [[6.6, y], [r.d, y, 0.85]], 0xdfb48a, { inward: true })
  for (let k = 0; k < r.rows; k++) { const d = r.d - r.deep * k, Y = r.y + r.rise * k; run(b, [[d, k ? Y - r.rise : y, 0.6], [d, Y], [d - r.deep, Y, 0.8]], RANK[4], { inward: true, vary: 0.05 }) }
  run(b, [[wall + 0.5, 26.2, 0.7], [wall, 26.2, 0.7], [wall, 27.4], [wall, 27.55], [wall, top, 0.8]], [WOOD, WINE, SAFFRON, 0xd98a5c], { inward: true })
  run(b, [[wall, top], [6.75, top]], 0x8a5638, { vary: 0.08 }) // ceiling, seen from below
  run(b, [[6.75, top, 0.8], [6.8, top + 0.45], [6.7, top + 0.47, 0.8], [6.7, top + 0.8], [7.05, top + 0.95, 0.75], [7.1, roof]], [PALE, STONE, 0xa8432e, DEEP, PALE], { inward: true })
  run(b, [[7.1, roof], [wall, roof, 0.9]], 0xd79a6a, { inward: true, vary: 0.05 }); run(b, [[wall, roof, 0.8], [wall, TOP]], STONE, { inward: true })
  for (let i = 0; i < N; i++) {
    stand(b, edge[i], 6.25, y, () => {
      const c = i % 2 ? 0x7f9f82 : 0xc98f82, h = top - y
      b.box(0, 0, 0, 0.8, 0.22, 0.8, PALE, 'fblrt'); b.lathe([[0.38, 0.22, 0.8], [0.29, 0.46, 0.8], [0.29, h * 0.4], [0.245, h - 0.85]], 7, [PALE, c, c])
      b.lathe([[0.25, h - 0.85, 0.7], [0.4, h - 0.5], [0.3, h - 0.48, 0.6], [0.5, h - 0.16]], 7, [PALE, SHADE, PALE]); b.box(0, h - 0.16, 0, 0.84, 0.16, 0.84, PALE, 'fblrd')
    })
    if (i % 2) { const f = (o, y) => off(i, -o, y, wall + 0.06); b.lit(0.9, () => b.quad(f(-0.45, 28.4), f(0.45, 28.4), f(0.45, 29.6), f(-0.45, 29.6), DARK)) }
    const u = (s, y) => at(i, 0.5 + s * 0.5, y, 7) // rail round the roof
    b.quad(u(1, roof + 0.62), u(-1, roof + 0.62), u(-1, roof + 0.74), u(1, roof + 0.74), C.bronze); b.quad(u(0.03, roof), u(-0.03, roof), u(-0.03, roof + 0.7), u(0.03, roof + 0.7), C.bronze); b.quad(u(1, roof), u(0.95, roof), u(0.95, roof + 0.7), u(1, roof + 0.7), C.bronze)
  }
}
// The wall round the sand: marble panels, small doors to the service passage, a roller of ivory and a net on gilded posts.
function podium(b) {
  const y = ranks[0].y, d = D
  for (let i = 0; i < N; i++) {
    for (const s of spans(i, d - 0.2, 0, 0)) {
      inQuad(b, i, s, d + 0.12, S - 0.1, d + 0.12, 0.62, DEEP, 0.8, 1); inQuad(b, i, s, d + 0.12, 0.62, d, 0.68, PALE); inQuad(b, i, s, d, 0.62, d, y - 0.12, MARBLE, 0.85, 1)
      inQuad(b, i, s, d, y - 0.12, d + 0.14, y, DEEP, 0.7, 0.8); inQuad(b, i, s, d + 0.14, y, d + 0.14, y + 0.12, PALE); inQuad(b, i, s, d + 0.14, y + 0.12, d - 0.2, y + 0.12, PALE); b.quad(at(i, s[0](d - 0.2), y, d - 0.2), at(i, s[1](d - 0.2), y, d - 0.2), at(i, s[1](d - 0.2), y + 0.12, d - 0.2), at(i, s[0](d - 0.2), y + 0.12, d - 0.2), PALE)
    }
    const m = on(mid(i), d), clear = (x, z) => (z > 0 || z < 0) && !(abs(x) < BOX.half + 0.25) && !(abs(z) < WAY + H + 0.25 && abs(x) > 10), w = wide(i, d)
    if (!clear(...on(edge[i], d)) || !clear(...on(edge[i + 1], d))) continue
    const f = (l, r, a, c, col, e) => b.quad(off(i, -l, a, d + e), off(i, -r, a, d + e), off(i, -r, c, d + e), off(i, -l, c, d + e), col)
    if (i % 4 === 1) { f(-0.72, 0.72, S, 2.5, PALE, 0.14); f(-0.55, 0.55, S, 2.35, 0x8c4b2a, 0.17); f(-0.55, 0.55, 0.8, 0.92, P.iron, 0.19); f(-0.55, 0.55, 1.8, 1.92, P.iron, 0.19) }
    else { f(-w * 0.4, w * 0.4, 0.86, 2.48, 0xd9a066, 0.03); f(-w * 0.35, w * 0.35, 0.98, 2.36, i % 4 === 3 ? 0x3d7a6c : 0x9c3a2e, 0.05); if (i % 4 === 3) f(-0.22, 0.22, 1.42, 1.9, GILT, 0.07) }
    // roller, posts and net
    const g = (u, y, e) => at(i, u, y, d + e)
    for (let k = 0; k < 4; k++) { const a = (k * pi) / 2 + 0.6, c = a + pi / 2, R = 0.13, p = (t, u) => g(u, y + 0.27 + sin(t) * R, 0.1 + cos(t) * R); b.quad(p(a, 1), p(a, 0), p(c, 0), p(c, 1), k % 2 ? 0xfff6e2 : 0xf0dfba) }
    const post = (u, t) => g(u, y + 0.3 + 1.75 * t, 0.05 + 0.75 * t * t)
    for (const [t, T] of [[0, 0.5], [0.5, 1]]) b.limb(post(0, t), post(0, T), 0.065 * (1.2 - t), 0.065 * (1.2 - T), GILT, 3, false)
    const line = (p, q, h = 0.022) => b.quad(p, q, [q[0], q[1] + h, q[2]], [p[0], p[1] + h, p[2]], 0xf0c878)
    for (const t of [0.35, 0.68, 0.98]) line(post(1, t), post(0, t), t > 0.9 ? 0.05 : 0.022)
    for (let k = 0; k < 3; k++) { const u = k / 3, U = (k + 1) / 3; line(post(u, 0.12), post(U, 0.98)); line(post(U, 0.12), post(u, 0.98)) }
  }
  // chairs of the senators, a few already set out
  for (let i = 3; i < N; i++) if (fleck(i, 3) < 0.4 && i % 20 > 3 && i % 20 < 17) for (const k of [0, 2]) { const r = ranks[0]; stand(b, mid(i) + (fleck(i, k) - 0.5) * 0.02, r.d - r.deep * (k + 0.62), r.y + r.rise * k, () => chair(b, fleck(i, k + 5) > 0.5 ? RED : WINE), 1, pi) }
}
function chair(b, c) { // a folding seat with a cushion
  for (const s of [-1, 1]) { b.limb([s * 0.26, 0, -0.2], [s * 0.26, 0.42, 0.2], 0.04, 0.04, GILT, 3, false); b.limb([s * 0.26, 0, 0.2], [s * 0.26, 0.42, -0.2], 0.04, 0.04, GILT, 3, false) }
  b.box(0, 0.42, 0, 0.62, 0.12, 0.5, c)
}
// The floor of the show: boards under sand, raked in rings, and the lids of the lifts.
function sand(b) {
  const a = A - D, c = B - D, steps = [1.01, 0.93, 0.915, 0.8, 0.785, 0.62, 0.605, 0.4, 0.2, 0], hue = [0xdca968, 0xf3cf93, 0xeabd7a, 0xf3cf93, 0xebc07e, 0xf3cf93, 0xefc887, 0xedc482, 0xf0ca8a]
  const n = 80, p = (i, f) => { const t = (i / n) * 2 * pi; return [a * f * sin(t), S, c * f * cos(t)] }
  for (let j = 0; j < steps.length - 1; j++) for (let i = 0; i < n; i++) { const q = b.jit(hue[j], 0.02), f = steps[j], g = steps[j + 1]; if (g) b.quad(p(i, f), p(i + 1, f), p(i + 1, g), p(i, g), q); else b.tri(p(i, f), p(i + 1, f), [0, S, 0], q) }
  const flat = (x, z, w, d, y, col, r = 0) => b.at(x, S + y, z, () => b.quad([-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], col), r)
  const lid = (x, z, w, d, r) => { flat(x, z, w, d, 0.02, 0x8a5434, r); flat(x, z, w - 0.16, d - 0.16, 0.035, DARK, r); for (let k = 0; k < 4; k++) { const o = (k - 1.5) * ((w - 0.2) / 4); flat(x + cos(r) * o, z - sin(r) * o, (w - 0.2) / 4 - 0.05, d - 0.2, 0.05, k % 2 ? 0xb97f4c : 0xc78d56, r) } }
  // 28 lifts in a ring and 20 platforms along the middle: most lie under the sand, a few are swept bare or half bare
  const drift = (x, z, w, d, r, k) => { // sand blown back over a corner of the lid
    const e = [-1, -0.45, 0.1, 0.55, 1].map((t, n) => [t * (w / 2 + 0.12), -d / 2 + d * (0.15 + 0.62 * fleck(k * 7 + n))])
    b.at(x, S + 0.065, z, () => { for (let n = 0; n < 4; n++) { const [p, q] = [e[n], e[n + 1]]; b.quad([p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], 0, -d / 2 - 0.12], [p[0], 0, -d / 2 - 0.12], 0xefc887) } }, r)
  }
  for (const k of [3, 6, 10, 17, 22, 25]) { const t = ((k + 0.5) / 28) * 2 * pi, x = (a - 3.6) * sin(t), z = (c - 3.6) * cos(t); lid(x, z, 1.5, 1.1, t); if (k !== 6) drift(x, z, 1.5, 1.1, t, k) }
  for (const [k, s] of [[1, 1], [4, -1], [8, 1], [9, -1]]) { lid((k - 4.5) * 4.4, s * 1.35, 2.2, 1.5, 0); if (k !== 9) drift((k - 4.5) * 4.4, s * 1.35, 2.2, 1.5, 0, k + 40) }
}
// ---- In the frame of a gate: z runs outwards from the middle, x across.
const facing = (b, x0, x1, y0, y1, z, c, k = 1) => b.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], c, k, k) // looks to the sand (-z)
function arched(b, half, crown, x1, y1, z, c, n = 10) { // a wall looking to the sand with an arch in it
  const sp = crown - half
  for (const s of [-1, 1]) facing(b, min(s * half, s * x1), max(s * half, s * x1), S, y1, z, c)
  for (let k = 0; k < n; k++) { const a = (pi * k) / n, q = (pi * (k + 1)) / n; b.quad([cos(a) * half, sp + sin(a) * half, z], [cos(q) * half, sp + sin(q) * half, z], [cos(q) * half, y1, z], [cos(a) * half, y1, z], c) }
}
function passage(b, k) {
  const R = reach(k), z0 = R - size.back, z1 = k === 0 ? BOX.front : R - END, sp = size.wayTop - WAY, n = 10, m = Math.round((z0 - z1) / 2.55)
  const hue = [TEAL, RED, NAVY, 0x3f7f63][k]
  for (let j = 0; j < m; j++) {
    const z = z0 + ((z1 - z0) * j) / m, e = z0 + ((z1 - z0) * (j + 1)) / m, c = j % 2 ? PLASTER : 0xf0d6a6
    for (const [l, r] of [[-WAY, -0.8], [-0.8, 0.8], [0.8, WAY]]) for (const [p, q] of [[z, (z + e) / 2], [(z + e) / 2, e]]) b.quad([l, S - 0.015, p], [r, S - 0.015, p], [r, S - 0.015, q], [l, S - 0.015, q], b.jit(0xe4c594, 0.09))
    for (const s of [-1, 1]) {
      const w = (y, Y, col, o = 0, p = z, q = e) => { const x = s * (WAY - o); s < 0 ? b.quad([x, y, p], [x, y, q], [x, Y, q], [x, Y, p], col) : b.quad([x, y, q], [x, y, p], [x, Y, p], [x, Y, q], col) }
      w(S, 1.5, WINE); w(1.5, 1.6, SAFFRON); w(1.6, sp, c); const g = (z - e) * 0.2; w(1.9, 3.05, hue, 0.03, z - g, e + g); w(2.02, 2.93, PALE, 0.05, z - g - 0.12, e + g + 0.12)
    }
    for (let q = 0; q < n; q++) {
      const a = (pi * q) / n, t = (pi * (q + 1)) / n, f = (a, z, r = WAY) => [cos(a) * r, sp + sin(a) * r, z]
      b.quad(f(a, e), f(a, z), f(t, z), f(t, e), (q + j) % 2 ? 0xe9cb98 : c, 0.92, 0.92, 0.92, 0.92)
      if (q > 0 && q < n - 1) { const g = (z - e) * 0.24, u = (t - a) * 0.2, r = WAY - 0.03; b.quad(f(a + u, e + g, r), f(a + u, z - g, r), f(t - u, z - g, r), f(t - u, e + g, r), q % 2 ? hue : 0xf7e7c4) } // stucco coffers
    }
  }
  for (const f of k === 0 ? [0.2, 0.5, 0.8] : [0.25, 0.75]) { // torches on the walls
    const z = z0 + (z1 - z0) * f
    b.lit(1.7, () => { for (const s of [-1, 1]) b.at(s * (WAY - 0.16), 3.15, z, () => b.lathe([[0.1, 0], [0.13, 0.12], [0, 0.42]], 4, [C.ember, C.flame])) })
    const a = (k * pi) / 2, x = WAY - 0.7
    for (const s of [-1, 1]) { b.limb([s * WAY, 2.75, z], [s * (WAY - 0.16), 3.18, z], 0.04, 0.08, C.bronze, 4, false); lamp(b, s * x * cos(a) + z * sin(a), 3.3, -s * x * sin(a) + z * cos(a), 2.6, 0.7) }
  }
  if (k === 0) return
  // the mouth: the wall over the vault, then the passage's walls rising with the seats, open to the sky
  const Z = R - END, r = ranks[1], y3 = r.y + 3 * r.rise
  arched(b, WAY, size.wayTop, WAY + H, y3 + 0.7, Z, 0xeccb98); b.quad([WAY + H, y3 + 0.7, Z], [-WAY - H, y3 + 0.7, Z], [-WAY - H, y3 + 0.7, Z + 0.2], [WAY + H, y3 + 0.7, Z + 0.2], PALE); b.quad([-WAY - H, y3, Z + 0.2], [WAY + H, y3, Z + 0.2], [WAY + H, y3 + 0.7, Z + 0.2], [-WAY - H, y3 + 0.7, Z + 0.2], 0xeccb98)
  for (let q = 0; q < 10; q++) { const a = (pi * q) / 10, t = (pi * (q + 1)) / 10, f = (a, r) => [cos(a) * r, sp + sin(a) * r, Z - 0.05]; b.quad(f(t, WAY), f(t, WAY + 0.3), f(a, WAY + 0.3), f(a, WAY), q % 2 ? 0xb5452f : PALE) }
  const tops = [[END, END + 0.9, y3 - 0.5], [END + 0.9, END + 1.8, y3 - 1], [END + 1.8, ranks[1].d, y3 - 1.5]]
  if (k !== 2) tops.push([30.5, 31.4, 4], ...[3, 2, 1, 0].map((q) => [D - 1.15 * (q + 1), D - 1.15 * q, 2.8 + 0.4 * q]))
  for (const [d, e, y] of tops) for (const s of [-1, 1]) b.box(s * (WAY + H / 2), S, R - (d + e) / 2, H, y + 0.75 - S, e - d, 0xeccb98, s < 0 ? 'rbt' : 'lbt'), b.box(s * (WAY + H / 2), y, R - (d + e) / 2, H, 0.75, e - d, 0xeccb98, s < 0 ? 'l' : 'r'), b.box(s * (WAY + H / 2), y + 0.75, R - (d + e) / 2, H + 0.12, 0.1, e - d, PALE, 'fblrt')
  const last = k === 2 ? BOX.to : D + 0.4, fl = S - 0.015 // a hair under the sand that spills over it
  b.quad([-WAY, fl, Z], [WAY, fl, Z], [WAY, fl, R - last], [-WAY, fl, R - last], 0xe6c48e)
  if (k === 2) return
  for (const s of [-1, 1]) { // red skirting, a bronze gate folded back, and a gilded or dark figure on each end
    const x = s * (WAY - 0.02), f = (z, y) => [x, y, z], p = [f(Z, S), f(R - D, S), f(R - D, 1.5), f(Z, 1.5)]
    s < 0 ? b.quad(...p, WINE) : b.quad(p[1], p[0], p[3], p[2], WINE)
    const zc = R - 34.2, gx = s * (WAY - 0.1)
    for (const y of [0.45, 1.7, 2.9]) b.box(gx, y, zc, 0.08, 0.12, 2.1, GILT, 'fblrtd')
    for (let q = 0; q < 8; q++) b.box(gx, S + 0.05, zc - 1 + (q * 2) / 7, 0.07, 2.75, 0.07, C.bronze, 'fblrt')
    b.box(s * (WAY + H / 2), 3.65, R - D + 0.42, 1.0, 0.55, 1.0, PALE)
    b.at(s * (WAY + H / 2), 4.2, R - D + 0.42, () => (k === 3 ? victory(b, s) : mercury(b, s)), pi)
  }
}
function victory(b, s) {
  b.lathe([[0.42, 0, 0.7], [0.25, 0.75], [0.33, 1.15], [0.11, 1.4]], 8, GILT); head(b, 1.58, GILT)
  b.limb([-s * 0.28, 1.2, 0.05], [-s * 0.55, 1.85, 0.25], 0.09, 0.06, GILT, 4, false); b.limb([s * 0.28, 1.2, 0.05], [s * 0.42, 0.75, 0.25], 0.09, 0.06, GILT, 4, false)
  for (const t of [-1, 1]) for (let k = 0; k < 3; k++) b.at(t * 0.08, 1.15, -0.2 - k * 0.03, () => b.both(() => { // three long feathers a side, swept up and back
    const a = 1.12 - k * 0.3, l = 1.15 - k * 0.24, p = [cos(a) * l * t, sin(a) * l], n = [-sin(a) * 0.2 * t, cos(a) * 0.2], c = k % 2 ? GILT : 0xffd67a
    b.quad([-n[0] * 0.5, -n[1] * 0.5, 0], [p[0] * 0.7 - n[0], p[1] * 0.7 - n[1], -0.1], [p[0] * 0.7 + n[0], p[1] * 0.7 + n[1], -0.1], [n[0] * 0.5, n[1] * 0.5, 0], c); b.tri([p[0] * 0.7 - n[0], p[1] * 0.7 - n[1], -0.1], [p[0], p[1], -0.14], [p[0] * 0.7 + n[0], p[1] * 0.7 + n[1], -0.1], c)
  }))
  b.at(-s * 0.58, 2.02, 0.28, () => b.both(() => b.lathe([[0.2, -0.04], [0.26, 0], [0.2, 0.04]], 8, 0x6f8a3c)), 0, 1, pi / 2)
}
const head = (b, y, c) => b.at(0, y, 0, () => b.lathe([[0.08, -0.22, 0.7], [0.17, -0.04], [0.14, 0.13], [0, 0.2]], 6, c))
function mercury(b, s) {
  const c = 0x6b4a34
  b.lathe([[0.26, 0, 0.7], [0.24, 0.75], [0.35, 1.2], [0.12, 1.42]], 7, c); b.at(0, 1.6, 0, () => b.lathe([[0.08, -0.2], [0.17, 0], [0.26, 0.05], [0.12, 0.18], [0, 0.22]], 6, c))
  b.limb([s * 0.3, 1.2, 0], [s * 0.42, 0.7, 0.3], 0.09, 0.07, c, 4, false); b.limb([-s * 0.3, 1.2, 0], [-s * 0.5, 0.85, 0.35], 0.09, 0.07, c, 4, false); b.limb([-s * 0.5, 0.3, 0.38], [-s * 0.5, 1.5, 0.38], 0.03, 0.03, GILT, 4)
}
const fenceX = (b, x0, x1, y, z, c = GILT) => { // a low bronze balustrade across
  b.box((x0 + x1) / 2, y + 0.72, z, x1 - x0, 0.1, 0.12, c, 'fblrtd'); b.box((x0 + x1) / 2, y + 0.05, z, x1 - x0, 0.07, 0.08, c, 'fblrt')
  const n = Math.max(1, Math.round((x1 - x0) / 0.55)); for (let i = 0; i <= n; i++) b.box(x0 + ((x1 - x0) * i) / n, y, z, 0.08, 0.75, 0.08, c, 'fblr')
}
// The emperor's box, over the end of the north passage.
function emperor(b) {
  const R = B, y = BOX.y, W = BOX.half, zb = R - BOX.to, zf = BOX.front, w = BOX.way
  const rise = (y - S) / BOX.steps, tread = (BOX.to - BOX.from) / BOX.steps
  for (let k = 0; k < BOX.steps; k++) { const z = R - BOX.from - tread * k, h = S + rise * k; b.quad([-w, h, z], [w, h, z], [w, h + rise, z], [-w, h + rise, z], MARBLE, 0.75, 0.75); b.quad([-w, h + rise, z], [w, h + rise, z], [w, h + rise, z - tread], [-w, h + rise, z - tread], b.jit([1.0, 0.95, 0.84], 0.02)) }
  for (const s of [-1, 1]) { // the stair's cheeks
    const a = R - BOX.from, f = (x, y, z) => [s * x, y, z], q = (p, r, t, u, c) => (s > 0 ? b.quad(r, p, u, t, c) : b.quad(p, r, t, u, c))
    q(f(w, S, a), f(w, S, zb), f(w, y + 0.7, zb), f(w, S + 0.75, a), 0xeccb98); q(f(w, S + 0.75, a), f(w, y + 0.7, zb), f(WAY, y + 0.7, zb), f(WAY, S + 0.75, a), PALE); b.quad(f(s > 0 ? w : WAY, S, a), f(s > 0 ? WAY : w, S, a), f(s > 0 ? WAY : w, S + 0.75, a), f(s > 0 ? w : WAY, S + 0.75, a), 0xeccb98)
  }
  b.box(0, y, (zb + zf) / 2, 2 * W, 0.001, zb - zf, [0.98, 0.9, 0.78], 't')
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) b.box(-W + 0.72 * 2 * (i + 0.5), y + 0.012, zf + ((zb - zf) / 4) * (j + 0.5), 1.4, 0.004, (zb - zf) / 4 - 0.05, i % 3 ? 0x7f9f82 : 0x8f3b35, 't')
  // walls below it, with a gilded eagle on blue
  const wall = (z) => { facing(b, -W, W, S - 0.1, y - 0.2, z, MARBLE, 0.85); facing(b, -W - 0.12, W + 0.12, y - 0.2, y + 0.06, z - 0.12, PALE); b.quad([-W - 0.12, y + 0.06, z - 0.12], [-W - 0.12, y + 0.06, z + 0.1], [W + 0.12, y + 0.06, z + 0.1], [W + 0.12, y + 0.06, z - 0.12], PALE); b.quad([-W - 0.12, y - 0.2, z - 0.12], [W + 0.12, y - 0.2, z - 0.12], [W + 0.12, y - 0.2, z], [-W - 0.12, y - 0.2, z], DEEP) }
  wall(zf)
  facing(b, -2.05, 2.05, 0.75, 3.75, zf - 0.03, GILT); facing(b, -1.92, 1.92, 0.88, 3.62, zf - 0.05, NAVY)
  for (const s of [-1, 1]) { facing(b, min(s * 2.35, s * 4), max(s * 2.35, s * 4), 0.75, 3.75, zf - 0.03, GILT); facing(b, min(s * 2.47, s * 3.88), max(s * 2.47, s * 3.88), 0.88, 3.62, zf - 0.05, 0x8f2f28); b.at(s * 3.18, 2.25, zf - 0.05, () => b.lathe([[0.46, 0], [0.36, 0.1], [0.12, 0.08], [0, 0.18]], 10, GILT), 0, 1, -pi / 2) }
  b.at(0, 1.25, zf - 0.06, () => { eagle(b) }, pi)
  for (const s of [-1, 1]) { const f = (z, y) => [s * W, y, z], p = [f(zf, S), f(zb, S), f(zb, y), f(zf, y)]; s > 0 ? b.quad(p[1], p[0], p[3], p[2], MARBLE, 0.85, 0.85) : b.quad(...p, MARBLE, 0.85, 0.85); b.at(s * (W - 0.12), 0, (zb + zf) / 2, () => fenceX(b, -(zb - zf) / 2 + 0.3, (zb - zf) / 2, y, 0), pi / 2) }
  fenceX(b, -W + 0.1, W - 0.1, y, zf + 0.12)
  for (const s of [-1, 1]) facing(b, min(s * WAY, s * W), max(s * WAY, s * W), y, 5.42, zb, 0x8d3328), b.box(s * (WAY + W) / 2, 5.42, zb + 0.06, W - WAY, 0.12, 0.2, PALE, 'fblrt')
  for (const s of [-1, 1]) b.at(s * (WAY + W) / 2, 5.54, zb + 0.06, () => { b.box(0, 0, 0, 0.34, 0.2, 0.3, WINE); b.lathe([[0.1, 0.2, 0.7], [0.3, 0.42], [0.1, 0.62]], 7, MARBLE); head(b, 0.8, MARBLE) }, pi) // portraits of the family
  canopy(b, W - 0.45, zf + 0.45, zb - 0.5, y, 0x6d2a4f, 0x8a3a62)
  // the throne, clear of the stair's head
  b.at(-2.55, y, zb - 2.2, () => { b.box(0, 0, 0, 1.9, 0.22, 1.9, MARBLE); b.box(0, 0.22, 0, 1.0, 0.5, 0.85, GILT); b.box(0, 0.72, 0.36, 1.0, 1.15, 0.14, GILT); b.box(0, 0.72, -0.05, 0.84, 0.14, 0.7, 0x6d2a4f); for (const s of [-1, 1]) b.box(s * 0.46, 0.72, -0.04, 0.12, 0.34, 0.74, 0xffd67a); b.box(0, 0.95, 0.27, 0.7, 0.78, 0.05, 0x6d2a4f, 'b') })
  for (const x of [2.1, 3.1]) b.at(x, y, zb - 2.2, () => chair(b, 0x6d2a4f), 0.15, 1.25)
}
function eagle(b) {
  const g = 0xffd67a
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) b.at(s * 0.12, 1.15 - k * 0.05, 0.02, () => b.relief(s > 0 ? [[0, -0.12], [1.55 - k * 0.24, 0.02], [1.65 - k * 0.24, 0.16], [0, 0.12]] : [[0, 0.12], [-1.65 + k * 0.24, 0.16], [-1.55 + k * 0.24, 0.02], [0, -0.12]], 0.1, k % 2 ? GILT : g, 0.8, 0.75), 0, 1, 0, s * (0.5 - k * 0.3))
  b.relief([[0.2, 0.75], [0.3, 1.15], [0.17, 1.45], [-0.17, 1.45], [-0.3, 1.15], [-0.2, 0.75]], 0.24, g); b.at(0.06, 1.62, 0.05, () => b.relief([[0.28, -0.04], [0.12, 0.17], [-0.12, 0.15], [-0.14, -0.15], [0.1, -0.15]], 0.16, g))
  b.at(0, 0.3, 0, () => b.relief([[0.3, 0], [0.16, 0.5], [-0.16, 0.5], [-0.3, 0]], 0.14, GILT))
}
// A cloth roof on four slim columns, with a fringe.
function canopy(b, w, z0, z1, y, cloth, light) {
  const h = 3.5, m = (z0 + z1) / 2, d = (z1 - z0) / 2
  for (const s of [-1, 1]) for (const z of [z0, z1]) b.at(s * w, y, z, () => { b.box(0, 0, 0, 0.5, 0.16, 0.5, PALE); b.lathe([[0.2, 0.16, 0.8], [0.15, 0.3], [0.13, h - 0.5]], 7, [GILT, 0x3d7a6c]); b.lathe([[0.14, h - 0.5, 0.7], [0.3, h - 0.08], [0, h]], 7, GILT) })
  const Y = y + h, top = [0, Y + 1.15, m], e = 0.3, q = [[-w - e, z0 - e], [w + e, z0 - e], [w + e, z1 + e], [-w - e, z1 + e]]
  b.flag(3, () => b.both(() => {
    for (let k = 0; k < 4; k++) { const [x, z] = q[k], [X, Z] = q[(k + 1) % 4], M = [(x + X) / 2, Y + 0.12, (z + Z) / 2]; b.tri([X, Y, Z], [x, Y, z], [top[0] * 0.5 + x * 0.25 + X * 0.25, Y + 0.48, m * 0.5 + z * 0.25 + Z * 0.25], cloth); b.tri([x, Y, z], top, [top[0] * 0.5 + x * 0.25 + X * 0.25, Y + 0.48, m * 0.5 + z * 0.25 + Z * 0.25], light); b.tri(top, [X, Y, Z], [top[0] * 0.5 + x * 0.25 + X * 0.25, Y + 0.48, m * 0.5 + z * 0.25 + Z * 0.25], cloth) }
  }))
  for (let k = 0; k < 4; k++) { const [x, z] = q[k], [X, Z] = q[(k + 1) % 4], n = k % 2 ? 6 : 10; b.both(() => { for (let i = 0; i < n; i++) { const f = (t, y) => [x + (X - x) * t, y, z + (Z - z) * t]; b.quad(f((i + 1) / n, Y - 0.1), f(i / n, Y - 0.1), f(i / n, Y + 0.06), f((i + 1) / n, Y + 0.06), GILT); b.tri(f((i + 1) / n, Y - 0.1), f((i + 0.5) / n, Y - 0.42), f(i / n, Y - 0.1), i % 2 ? cloth : 0xffd67a) } }) }
  b.at(0, top[1] - 0.05, m, () => b.lathe([[0.1, 0], [0.18, 0.16], [0, 0.4]], 6, GILT))
}
// The box opposite, for the magistrate who gives the show: over the south gate.
function tribune(b) {
  const W = BOX.half, zf = BOX.front, zb = B - END, y = 6.35
  arched(b, WAY, size.wayTop, W, y - 0.25, zf, MARBLE)
  for (let k = 0; k < 10; k++) { const a = (pi * k) / 10, q = (pi * (k + 1)) / 10, f = (a, r) => [cos(a) * r, size.wayTop - WAY + sin(a) * r, zf - 0.07]; b.quad(f(q, WAY), f(q, WAY + 0.34), f(a, WAY + 0.34), f(a, WAY), k % 2 ? 0xb5452f : PALE) }
  for (const s of [-1, 1]) { facing(b, min(s * 2.95, s * 3.95), max(s * 2.95, s * 3.95), 0.8, 3.2, zf - 0.03, GILT); facing(b, min(s * 3.07, s * 3.83), max(s * 3.07, s * 3.83), 0.92, 3.08, zf - 0.05, 0x8f2f28) }
  b.box(0, y - 0.25, zf + 0.08, 2 * W + 0.3, 0.3, 0.5, PALE, 'fblrtd')
  b.quad([-W, y, zb + 0.9], [W, y, zb + 0.9], [W, y, zf], [-W, y, zf], 0xf0d6b0)
  for (const s of [-1, 1]) { // sides down to the podium and the first rows
    const f = (z, y) => [s * W, y, z], q = (a, c, e, g) => (s > 0 ? b.quad(c, a, g, e, MARBLE, 0.85, 0.85) : b.quad(a, c, e, g, MARBLE, 0.85, 0.85))
    q(f(zf, S), f(B - 30.5, S), f(B - 30.5, y), f(zf, y)); b.box(s * (W - 0.12), y, (zf + B - 30.5) / 2 + 0.15, 0.24, 0.8, B - 30.5 - zf - 0.1, MARBLE); 
    const g = (z, y) => [s * W, y, z]; q(g(B - 30.5, 4.9), g(zb, 4.9), g(zb, y), g(B - 30.5, y)); b.box(s * (W - 0.12), y, B - 29.1, 0.24, 0.8, 2.8, MARBLE)
  }
  fenceX(b, -W + 0.25, W - 0.25, y, zf + 0.15)
  canopy(b, W - 0.6, zf + 0.75, B - 31, y, 0xa8301f, 0xc54a30)
  for (const x of [-1.1, 0, 1.1]) b.at(x, y, zf + 2.6, () => { b.box(0, 0, 0, 0.95, 0.16, 0.95, MARBLE); b.at(0, 0.16, 0, () => chair(b, WINE), 0, 1.2) })
}
function light(b) { // braziers on the podium's corners and lamps in the gallery
  for (const [x, z] of [[-4.9, -1], [4.9, -1], [-4.9, 1], [4.9, 1]].map(([x, s]) => { const e = 33.4; return [x, s * (B - e) * Math.sqrt(1 - (x / (A - e)) ** 2)] })) {
    b.at(x, 3.6, z, () => { b.lathe([[0.3, 0], [0.12, 0.15], [0.12, 0.8], [0.42, 1.1], [0.36, 1.12, 0.6], [0, 1.05, 0.5]], 7, [C.bronze, C.bronze, GILT, C.bronze, DARK]); b.lit(1.7, () => { for (const [u, v, h] of [[0, 0, 0.75], [0.16, 0.06, 0.5], [-0.13, -0.1, 0.55]]) b.at(u, 1.05, v, () => b.lathe([[0.14, 0], [0.18, h * 0.3], [0, h]], 5, [C.ember, C.flame])) }) })
    lamp(b, x, 5.4, z, 5, 1.6)
  }
  for (let i = 0; i < N; i += 4) { lamp(b, ...at(i, 0, 28.4, 4.4), 3.2, 0.8); lamp(b, ...at(i + 2, 0.5, 19, 11.4), 2.4, 0.6); lamp(b, ...at(i + 2, 0.5, 9.6, 21.6), 1.6, 0) }
  for (const k of [1, 3]) for (const s of [-1, 1]) { const x = (k === 1 ? 1 : -1) * (A - 33); lamp(b, x, 3.4, s * 1.7, 2.6, 0) }
}
function insideFar(b) {
  const o = { inward: true, step: 2 }
  run(b, [[D, S], [D, 2.8]], 0xb06a50, o); run(b, [[D, 2.8], [31.4, 4.2]], MARBLE, o); run(b, [[31.4, 4, 0.7], [30.5, 5]], 0x8d3328, o)
  run(b, [[30.5, 5], [20.6, 10.5]], 0xd1a979, o); run(b, [[20.6, 10.5], [19.4, 11.8, 0.9]], 0x3f7a72, o); run(b, [[19.4, 11.6], [11.3, 16.5]], 0xc49e6c, o)
  run(b, [[10.8, 16.55, 0.8], [10.2, 20.2]], 0xb9694a, o); run(b, [[10.2, 20.2], [6.6, 22.6]], 0xcf8a60, o); run(b, [[6.4, 22.6, 0.8], [6.4, 31]], 0x8a5a44, o)
  run(b, [[7, 31], [7, 32.2], [porch.wall, 32.2]], [PALE, 0xd79a6a], o); run(b, [[porch.wall, 32.2], [porch.wall, TOP]], STONE, o)
  for (let i = 0; i < N; i += 2) stand(b, edge[i], 6.6, porch.y, () => b.quad([0.36, 0, 0], [-0.36, 0, 0], [-0.36, 7.8, 0], [0.36, 7.8, 0], i % 4 ? 0x9fb796 : 0xe0b3a2))
  const n = 24, p = (i, f) => [(A - D) * 1.02 * f * sin((i / n) * 2 * pi), S, (B - D) * 1.02 * f * cos((i / n) * 2 * pi)]
  for (let i = 0; i < n; i++) b.tri(p(i, 1), p(i + 1, 1), [0, S, 0], 0xf0ca8a)
  b.box(0, S, -(BOX.front + BOX.front + 5) / 2, 8.6, 3.9, 5, MARBLE); b.box(0, 7.7, -BOX.front - 2.3, 8, 0.8, 4.6, 0x6d2a4f, 'fblrtd'); b.box(0, 5, BOX.front + 2.5, 8.6, 1.4, 5, MARBLE); b.box(0, 9.9, BOX.front + 2.3, 7.6, 0.8, 4.2, 0xa8301f, 'fblrtd')
}
// ---------------------------------------------------------------------------------------------- the awning
// Ropes from the mast heads to an oval cable high over the edge of the sand, and striped sails hung between them. All the way out round the ring,
// but shorter on the sun's side, so that the sand stays bright (by day about a fifth of it lies in their shade, and never the middle).
const RING = 34, HEAD = size.mastTop - 0.4, SUN = 73 // the bay under the sun, as the building stands in the city
const sag = (t) => HEAD - 6 * t - 4 * t * (1 - t)
export const drawn = (i) => { const k = min(abs(i - SUN), N - abs(i - SUN)); return k <= 14 ? 0.62 : k < 24 ? 0.62 + (k - 14) * 0.038 : 1 }
const HUES = [0xbf2f1c, 0xf6e3b8, 0xe8962a, 0xf6e3b8] // red, cream, saffron, cream: a stripe is two bays wide. Dusky blue is on the hem
function awning(b) {
  const near = b.level === 2, step = near ? 1 : 2, m = (i) => mid(wrap(i)), at3 = (i, t, drop = 0) => { const [x, z] = on(m(i), -0.55 + (RING + 0.55) * t); return [x, sag(t) - drop, z] }
  const lerp = (p, q, t) => p.map((v, k) => v + (q[k] - v) * t), n = near ? 4 : 2, end = (i) => 0.05 + (drawn(wrap(i)) - 0.05) * 0.95, rope = (i) => drawn(wrap(i)) // the cable keeps just past the sails, so no bare ropes draw lines of shadow on the sand
  for (let i = 1; i <= N; i += step) {
    const j = i + step, stripe = ((i + 1) >> 1) % 4, hue = HUES[stripe], hem = stripe % 2 ? 0x35588c : 0x8d1f1c
    if (near) {
      for (let k = 0; k < 4; k++) b.limb(at3(i, (rope(i) * k) / 4), at3(i, (rope(i) * (k + 1)) / 4), 0.055, 0.055, 0xb98b56, 3, false)
      b.limb(at3(i, rope(i)), at3(j, rope(j)), 0.11, 0.11, 0x8a5a34, 4, false)
    }
    // the edge of the sail runs smoothly from rope to rope, however far each side is out
    const p = (k, s) => { const at = (i) => at3(i, 0.05 + ((end(i) - 0.05) * k) / n, 0.1); if (s !== 1) return at(s ? j : i); const q = lerp(at(i), at(j), 0.5); q[1] -= 0.1 + 0.5 * sin((pi * (k + 0.35)) / (n + 0.7)); return q }
    const e = (s, d) => { const q = p(n, s); return [q[0], q[1] - d, q[2]] }
    b.flag(3, () => b.both(() => {
      for (let k = 0; k < n; k++) if (near) { b.quad(p(k, 0), p(k, 1), p(k + 1, 1), p(k + 1, 0), hue, 0.97, 1, 1, 0.97); b.quad(p(k, 1), p(k, 2), p(k + 1, 2), p(k + 1, 1), hue, 1, 0.94, 0.94, 1) } else b.quad(p(k, 0), p(k, 2), p(k + 1, 2), p(k + 1, 0), hue)
      if (near) { b.quad(e(0, 0.75), e(1, 0.95), e(1, 0), e(0, 0), hem); b.quad(e(1, 0.95), e(2, 0.75), e(2, 0), e(1, 0), hem) } else b.quad(e(0, 0.8), e(2, 0.8), e(2, 0), e(0, 0), hem)
    }))
    if (near && i % 2) { const [x, y, z] = e(0, 0.7); b.limb([x, y, z], [x, y - 0.55, z], 0.05, 0.2, 0xe0a53c, 4) } // gilt weights along the hem
  }
}

// Until the inside is loaded: bronze doors across the four passages and the stair, at the back of the corridor. Drawn with the outside and the plain far bowl.
function shut(b) {
  for (const i of [0, 20, 40, 60, climb.bay]) {
    const stairs = i === climb.bay, h = stairs ? climb.half : WAY, top = stairs ? 4.1 : size.wayTop, sp = top - h, d = size.back - 0.3, n = 10
    const f = (o, y, e = 0) => off(i, o, y, d - e), q = (l, r, y, Y, c, e) => b.quad(f(l, y, e), f(r, y, e), f(r, Y, e), f(l, Y, e), c)
    q(-h, h, S, sp, 0x6b3c22, 0)
    for (let k = 0; k < n; k++) { const a = (pi * k) / n, c = (pi * (k + 1)) / n; b.tri(f(0, sp), f(cos(a) * h, sp + sin(a) * h), f(cos(c) * h, sp + sin(c) * h), k % 2 ? 0x8a5a2c : 0x7a4d26) }
    q(-h, h, sp - 0.12, sp + 0.12, GILT, 0.08)
    for (const s of [-1, 1]) for (const [y, Y] of [[0.12, 0.46], [0.54, 0.9]]) { const l = s < 0 ? -h * 0.9 : h * 0.08, r = s < 0 ? -h * 0.08 : h * 0.9, H = sp - S; q(l, r, S + H * y, S + H * Y, 0x9b5f30, 0.05); q(l + 0.14, r - 0.14, S + H * y + 0.14, S + H * Y - 0.14, 0x7a4d26, 0.07) }
    for (const s of [-1, 1]) q(s * h * 0.16 - 0.07, s * h * 0.16 + 0.07, 1.35, 1.65, GILT, 0.11)
  }
}

export default {
  id: 'colosseum', kind: 'grand', name: 'The Colosseum', sub: 'Flavian Amphitheatre, finished under Titus and Domitian, AD 80s',
  notes: [
    { kind: 'known', text: 'Eighty arches on each of three storeys, with Doric, Ionic and Corinthian half-columns, and a closed fourth storey with 240 brackets for the masts of an awning.' },
    { kind: 'known', text: '76 of the 80 entrances were numbered, in letters painted red. The four on the axes had no number.' },
    { kind: 'known', text: 'Shown at 0.71 of its real size, 135 m long, to fit the city. All 80 arches are kept; each is still 3 m wide. Seats, steps, doors and gates are full size.' },
    { kind: 'known', text: 'Rank decided the seat: senators by the sand, women high up under the colonnade. Only the Vestals sat below.' },
    { kind: 'likely', text: 'Knights sat above the senators, then citizens, then the poor. About 160 stone posts stood round a wider pavement than the city leaves room for here.' },
    { kind: 'likely', text: 'Under Domitian, lifts brought animals up from rooms below. Of the 28 round the edge and 20 platforms in the middle, a few lids show through the sand. The rooms are not shown.' },
    { kind: 'likely', text: 'Two boxes faced each other across the short axis. We put the emperor on the north; others say south. Who sat opposite is not certain.' },
    { kind: 'known', text: 'Marines spread the awning in the reign of Commodus, a century later. A poet describes theatre awnings in saffron, red and dusky blue.' },
    { kind: 'guessed', text: 'The crowd is imagined: this building did not exist in 49 BC. It sits by rank, as Augustus ordered a generation later. Cloak colours, and the Vestals in the south box, are ours.' },
    { kind: 'guessed', text: 'Nobody knows how the awning was rigged or how far it reached. We stretched it and made its stripes bold for the show, and kept it short on the sun’s side to leave the sand bright.' },
    { kind: 'guessed', text: 'The net round the sand, the patterns on the walls and which gods stood in the arches.' },
    { kind: 'guessed', text: 'The south gate opens straight on to the sand for the game. The passages on the long axis really did; those on the short axis led to the boxes.' },
    { kind: 'guessed', text: 'To fit people: the box over the south gate is raised, one outer corridor stands for two, and rows are fewer and larger. The stair behind arch LXXI and its screened seats are ours.' },
  ],
  pieces: {
    outside: { w: 135, d: 111, h: 39, draw: outside, versions: ['near', 'far'], reach: 7 },
    inside: { w: 131, d: 107, h: 34.6, draw: inside, versions: ['near', 'far'], reach: 9 },
    awning: { w: 134, d: 110, h: 39, draw: awning, versions: ['near', 'far'], strength: 0.5 },
    shut: { w: 121, d: 97, h: 6, draw: shut, versions: ['near'] },
  },
}
