// The old city wall's gates, as pieces that are put together sixteen ways (kit-gates.js says how): two bodies for a wide
// street and two for a narrow one, what stands on top, stubs of the broken wall, and each gate's own sign.
//   gate-wide, gate-ringed: opening 10.35 m, 21.15 wide, 6.75 deep, 9.3 high.  gate-small, gate-double: 5.52, 11.3, 3.6, 6.6.
// +z is one face, -z the other; both are drawn. A body goes 2.5 m into the ground, a stub 1.2, for streets on a slope.
// What is drawn as `stone` takes the gate's own tint (kit-view.js: colours[0]).
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, pane } from '../kit/forum.js'
import { merlons, dim, hipped } from '../kit/parts.js'
import { TUFA, wideGate, faces, arcOf } from '../kit/gates.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, round, max } = Math, SIDES = [1, -1], near = (b) => b.level === 2
export const WIDE = { r: 5.175, spring: 3.3, rise: 3.9, ring: 0.85, z0: -3.375, z1: 3.375, xl: -10.575, xr: 10.575, top: 9.3, course: 1.03, block: 2.4 }
export const SMALL = { r: 2.76, spring: 2.7, rise: 2.35, ring: 0.6, z0: -1.8, z1: 1.8, xl: -5.64, xr: 5.64, top: 6.6, course: 0.94, block: 1.7 }
const GREY = 0xb7aa8c, PALE = 0xcdbf9c, DARK = 0x9b8c6e, MOSS = 0x6b8242, GRASS = 0x8a9a4e, IRON = 0x4c4a48, BRONZE = 0xb9803a, GILT = 0xe0a552, WOOD = 0x7d452a, RED = 0xb5422f
const stone = (b, fn) => b.flag(1, fn)
// Below the street: the piers go on down.
const footing = (b, D, deep = 2.5) => { for (const [a, c] of [[D.xl, -D.r], [D.r, D.xr]]) b.box((a + c) / 2, -deep, (D.z0 + D.z1) / 2, c - a, deep, D.z1 - D.z0, DARK, 'fblr') }
// A second row of wedge stones outside the first, on both faces.
function outerRing(b, D, wide, colors) {
  const L = b.level, A = arcOf(D), n = L === 2 ? 17 : 8
  if (!L) return
  for (const [m] of faces(D)) for (let i = 0; i < n; i++) {
    const t = -1 + (2 * i) / n, u = -1 + (2 * (i + 1)) / n, c = b.jit(colors[i % 2], 0.05), P = (k, q, h) => { const p = A.at(k, q); return m(p[0], p[1], h) }
    b.quad(P(t, D.ring, 0.17), P(u, D.ring, 0.17), P(u, D.ring + wide, 0.17), P(t, D.ring + wide, 0.17), c)
    b.quad(P(t, D.ring + wide, 0.17), P(u, D.ring + wide, 0.17), P(u, D.ring + wide, 0), P(t, D.ring + wide, 0), dim(c, 0.88))
    b.quad(P(t, D.ring, 0.08), P(u, D.ring, 0.08), P(u, D.ring, 0.17), P(t, D.ring, 0.17), dim(c, 0.72))
  }
}
// Stones at the springing that stand out a little, both faces and inside the way.
function impost(b, D, h = 0.32) {
  if (!b.level) return
  for (const s of SIDES) { const w = D.xr - D.r; b.box(s * (D.r + w / 2 - 0.05), D.spring - h, (D.z0 + D.z1) / 2, w + 0.3, h, D.z1 - D.z0 + 0.3, PALE, 'fblrtd') }
}
const body = (D, { double = 0, tones = [GREY, PALE], ring = [PALE, 0xbfae88] } = {}) => (b) => {
  stone(b, () => {
    footing(b, D)
    wideGate(b, D, { tones, ring, n: near(b) ? (D === WIDE ? 15 : 11) : 9 })
    if (double) outerRing(b, D, double, [0xc4b48e, GREY])
    impost(b, D)
  })
  for (const s of SIDES) K.torch(b, s * D.r, D.spring - 0.75, D.z1 - 0.9, (-s * pi) / 2, { power: 5, halo: 0.8 })
}
// ---- What stands on top. y = 0 is the body's own top; w and d its size.
const crown = (w, d, kind) => (b) => {
  const L = b.level, x = w / 2, z = d / 2, big = w > 15
  if (kind === 'walk') stone(b, () => { // a band, a wall walk, battlements on both sides
    b.frame(L ? [[0, -0.05], [0.22, 0.06, 0.8], [0.22, 0.36]] : [[0, 0], [0.22, 0.36]], -x, x, -z, z, PALE, 99)
    b.box(0, 0.36, 0, w + 0.44, 0.02, d + 0.44, DARK, 't')
    const o = L ? { w: big ? 1.5 : 1.05, gap: big ? 1.25 : 0.95, h: big ? 1.25 : 1, t: 0.6 } : { w: big ? 3.9 : 2.6, gap: big ? 3.6 : 2.4, h: 1, t: 0.6 }
    for (const s of SIDES) { if (L) b.box(0, 0.36, s * (z - 0.12), w + 0.3, 0.4, 0.6, GREY, 'fblrt'); merlons(b, -x - 0.1, s * (z - 0.12), x + 0.1, s * (z - 0.12), L ? 0.74 : 0.36, PALE, o) }
  })
  if (kind === 'worn') { // the top courses robbed away in steps, grass and bushes in the breaks
    const steps = big ? [[-10.4, -7.2, 1.6], [-7.2, -3.4, 0.85], [2.2, 5.4, 0.8], [5.4, 7.6, 1.7], [7.6, 10.4, 0.7]] : [[-5.5, -3.7, 1.15], [-3.7, -1.7, 0.55], [2.6, 4.4, 0.6]]
    stone(b, () => { for (const [i, [a, c, h]] of steps.entries()) { const n = near(b) ? max(1, round(h / 0.8)) : 1; for (let j = 0; j < n; j++) b.box((a + c) / 2 + (j ? 0.12 : 0), (h * j) / n, i % 2 ? -0.1 : 0.06, c - a - (j ? 0.24 : 0.02), h / n - (n > 1 ? 0.03 : 0), d - 0.3 - j * 0.2, b.jit(i % 2 ? GREY : PALE, L ? 0.07 : 0), 'fblrt') } })
    if (L) for (const [u, v, r] of big ? [[-2.2, 1.6, 0.62], [0.6, -1.5, 0.45], [6.4, 0.4, 0.55], [-5.2, -1.8, 0.5]] : [[-0.6, 0.7, 0.42], [1.8, -0.6, 0.36], [3.4, 0.5, 0.3]]) b.blob(u, (steps.find(([a, c]) => u > a && u < c)?.[2] || 0) + r * 0.45, v, r * 1.25, r, r, b.jit(r > 0.44 ? MOSS : GRASS, 0.08), near(b) ? 6 : 4)
  }
  if (kind === 'room') { // the watch's room over the way, under tiles
    const w2 = big ? 8.6 : 4.8, h = big ? 2.7 : 2.1, d2 = d - 0.9
    stone(b, () => {
      b.frame(L ? [[0, -0.05], [0.2, 0.06, 0.8], [0.2, 0.34]] : [[0, 0], [0.2, 0.34]], -x, x, -z, z, PALE, 99)
      b.box(0, 0.34, 0, w + 0.4, 0.02, d + 0.4, DARK, 't')
      for (const s of SIDES) for (const q of SIDES) { const a = w2 / 2 + 0.5, e = x + 0.1; b.box((q * (a + e)) / 2, 0.34, s * (z - 0.2), e - a, 0.95, 0.5, GREY, 'fblrt') }
    })
    b.box(0, 0.3, 0, w2, h, d2, 0xe8cfa0, 'fblr')
    if (L) for (const s of SIDES) {
      const m = faceTo(0, (s * d2) / 2, s > 0 ? 0 : pi)
      pane(b, m, -w2 / 2, w2 / 2, 0.32, 0.95, 0.03, 0x9c4632)
      for (const u of big ? [-2.9, 0, 2.9] : [-1.3, 1.3]) { pane(b, m, u - 0.48, u + 0.48, 1.25, 2.3, 0.03, 0x4a2e26); if (near(b)) for (const q of SIDES) b.quad(m(u + q * 0.48 - 0.04, 1.2, 0.05), m(u + q * 0.48 + 0.04, 1.2, 0.05), m(u + q * 0.48 + 0.04, 2.35, 0.05), m(u + q * 0.48 - 0.04, 2.35, 0.05), WOOD) }
    }
    b.flag(2, () => { if (near(b)) hipped(b, 0, 0, w2, d2, h + 0.3, { rise: 0.4, out: 0.5, pitch: big ? 1.1 : 0.9, row: big ? 1.9 : 1.6 }); else { const X = w2 / 2 + 0.5, Z = d2 / 2 + 0.5, y = h + 0.3, t = y + Z * 0.42, r = max(0.1, X - Z), c = 0xcf5a34; for (const s of SIDES) { const q = [[-s * X, y, s * Z], [s * X, y, s * Z], [s * r, t, 0], [-s * r, t, 0]]; b.quad(...q, c); b.tri([s * X, y, s * Z], [s * X, y, -s * Z], [s * r, t, 0], dim(c, 0.92)) } b.box(0, y, 0, 2 * X, 0.02, 2 * Z, WOOD, 'd') } })
  }
  if (kind === 'coping') stone(b, () => { // a moulded coping, a low parapet
    b.frame(L ? [[0, -0.08], [0.16, 0.04, 0.75], [0.34, 0.24, 0.85], [0.34, 0.5], [-0.12, 0.62]] : [[0, 0], [0.34, 0.5]], -x, x, -z, z, PALE, 99)
    b.box(0, L ? 0.6 : 0.5, 0, w - 0.2, 0.02, d - 0.2, DARK, 't')
    for (const s of SIDES) b.box(0, 0.5, s * (z - 0.4), w - 0.5, 0.7, 0.55, GREY, 'fblrt')
  })
}
// ---- The wall beside it, broken down: 2.75 long, 2.2 deep.
const stub = (h, kind) => (b) => {
  const L = b.level, n = near(b) ? max(1, round(h / 0.62)) : 1, w = 2.75
  stone(b, () => {
    b.box(0, -1.2, 0, w, 1.2, 2.2, DARK, 'fblr')
    if (!L) return b.box(0, 0, 0, w, h, 2.1, GREY, 'fblrt')
    for (let j = 0; j < n; j++) {
      const y = (h * j) / n, e = h / n - (n > 1 ? 0.03 : 0), left = j === n - 1 && kind !== 2 ? 0.55 : 1, in1 = 0.02 + (j % 2) * 0.05
      if (n > 1) b.box(0, y, 0, w - 0.1, h / n, 2.04, dim(GREY, 0.55), 'fblr')
      const long = w * left, x0 = -w / 2 + (kind === 1 ? w - long : 0)
      for (let i = 0, k = near(b) && left === 1 ? 2 : 1; i < k; i++) { const a = x0 + (long * (i ? 0.42 + (j % 2) * 0.16 : 0)), c = x0 + long * (k === 2 && !i ? 0.42 + (j % 2) * 0.16 : 1); b.box((a + c) / 2, y, 0, c - a - 0.03, e, 2.2 - in1, b.jit((i + j) % 4 === 1 ? PALE : GREY, 0.07), 'fblrt') }
    }
    for (const [x, z, r, t] of [[1.0, 1.35, 0.42, 0.3], [-0.7, -1.4, 0.34, 1.1]]) if (near(b)) b.box(x, 0, z, r * 1.6, r, r * 1.2, b.jit(PALE, 0.08), 'fblrt', t) // fallen stones
  })
  if (L) b.blob(kind === 1 ? -0.7 : 0.7, h - (kind === 2 ? 0 : h / max(n, 2)) + 0.12, 0.3, 0.52, 0.36, 0.5, b.jit(kind % 2 ? GRASS : MOSS, 0.08), near(b) ? 6 : 4)
}
// ---- Each gate's own sign. The wall's face is z = 0, +z out; y = 0 is the sign's middle unless said otherwise.
const plaque = (b, w, h, c = 0xe9d9b4) => { b.box(0, -h / 2, 0.06, w, h, 0.12, c, 'flrtd'); if (near(b)) b.frame([[0.07, -h / 2, 0.8], [0.07, h / 2]], -w / 2, w / 2, 0, 0.08, dim(c, 0.85), 99, 'lr') }
const flat = (b, fn) => b.at(0, 0, 0, fn, 0, 1, pi / 2) // something turned, its axis out of the wall
const disc = (b, r, colors, n = 12) => flat(b, () => !b.level ? b.lathe([[r, 0.1], [0, r * 0.3]], 6, colors[1]) : b.lathe([[r, 0], [r, 0.1], [r * 0.8, 0.14], [0, r * 0.32]], near(b) ? n : 7, colors))
const signs = {
  horns(b) { // bronze horns on the gate
    if (b.level) disc(b, 0.62, [0x8a5a2c, BRONZE, 0x8a5a2c], 10)
    const n = near(b) ? 6 : b.level ? 3 : 2
    for (const s of SIDES) for (let i = 0; i < n; i++) { const p = (t) => [s * (0.3 + 1.35 * sin(t * 1.9)), 0.15 + 1.75 * t * t + 0.1 * t, 0.3 + 0.55 * sin(t * pi)]; b.limb(p(i / n), p((i + 1) / n), 0.24 * (1 - i / n) + 0.03, 0.24 * (1 - (i + 1) / n) + 0.03, i % 2 ? GILT : BRONZE, near(b) ? 6 : b.level ? 4 : 3, false) }
  },
  plates(b) { // bronze bands and studs up a pier's face, 2 wide, 3.4 high, from y = 0
    for (const y of [0.3, 1.5, 2.7]) { b.box(0, y, 0.05, 2, 0.42, 0.1, BRONZE, 'flrtd'); if (near(b)) for (let i = 0; i < 4; i++) b.at(-0.75 + i * 0.5, y + 0.21, 0.1, () => flat(b, () => b.lathe([[0.1, 0], [0, 0.09]], 5, GILT))) }
  },
  oak(b) { // a wreath of oak leaves
    const n = near(b) ? 14 : b.level ? 9 : 5, g = [0x5f7f34, 0x7d9a42]
    for (let i = 0; i < n; i++) { const a = (tau * i) / n, w = 5.2 / n, P = (u, v, h) => [sin(a) * v + cos(a) * u, cos(a) * v - sin(a) * u, h]; b.quad(P(-w * 0.72, 0.62, 0.1), P(w * 0.72, 0.66, 0.2), P(w * 0.5, 1.12, 0.1), P(-w * 0.62, 1.04, 0.24), b.jit(g[i % 2], 0.08)) }
    if (near(b)) for (let i = 0; i < 7; i++) { const a = (tau * (i + 0.5)) / 7; b.at(sin(a) * 0.74, cos(a) * 0.74, 0.2, () => flat(b, () => b.lathe([[0.1, 0], [0, 0.12]], 4, GILT))) }
  },
  door(b) { // a second way through, 1.5 wide and 2.6 high from y = 0, walled up
    const r = 0.75, y = 1.85, n = near(b) ? 7 : 4, m = faceTo(0, 0)
    stone(b, () => {
      for (let i = 0; i < n; i++) { const P = (k, q, h) => { const a = (pi * k) / n; return m(-cos(a) * q, y + sin(a) * q, h) }, c = b.jit(i % 2 ? PALE : 0xbfae88, 0.05); b.quad(P(i, r, 0.12), P(i + 1, r, 0.12), P(i + 1, r + 0.36, 0.12), P(i, r + 0.36, 0.12), c); b.quad(P(i, r + 0.36, 0.12), P(i + 1, r + 0.36, 0.12), P(i + 1, r + 0.36, 0), P(i, r + 0.36, 0), dim(c, 0.85)) }
      for (const s of SIDES) b.box(s * (r + 0.18), 0, 0.06, 0.36, y, 0.12, PALE, 'flr')
    })
    for (let j = 0, k = near(b) ? 5 : 1; j < k; j++) pane(b, m, -r, r, (j * y) / k, ((j + 1) * y) / k - 0.03, 0.03, b.jit(0x7a6250, 0.09))
    for (let i = 0; i < n; i++) { const a = (pi * i) / n, e = (pi * (i + 1)) / n; b.tri(m(0, y, 0.03), m(cos(a) * r, y + sin(a) * r, 0.03), m(cos(e) * r, y + sin(e) * r, 0.03), 0x6d5646) }
  },
  leaves(b) { // the same way, shut with a door of planks
    const m = faceTo(0, 0), w = 0.85, h = 2.4
    stone(b, () => { for (const s of SIDES) b.box(s * (w + 0.18), 0, 0.08, 0.36, h, 0.16, PALE, 'flr'); b.box(0, h, 0.08, 2.5, 0.42, 0.2, PALE, 'flrtd') })
    const n = near(b) ? 6 : 1
    for (let i = 0; i < n; i++) pane(b, m, -w + (2 * w * i) / n, -w + (2 * w * (i + 1)) / n - (n > 1 ? 0.03 : 0), 0, h, 0.03, b.jit(WOOD, 0.09))
    if (b.level) for (const y of [0.5, 1.75]) b.box(0, y, 0.05, 1.6, 0.13, 0.06, IRON, 'ftd')
  },
  shield(b) { // a round bronze shield
    disc(b, 0.95, [0x8a5a2c, GILT, RED]); if (near(b)) for (let i = 0; i < 8; i++) { const a = (tau * i) / 8; b.box(sin(a) * 0.62, cos(a) * 0.62 - 0.06, 0.22, 0.12, 0.12, 0.08, GILT, 'flrt') }
  },
  spear(b) { // a long spear across two hooks
    b.at(0, 0, 0.22, () => { b.limb([-2.4, 0, 0], [2, 0, 0], 0.07, 0.06, WOOD, near(b) ? 6 : 4, false); b.at(2, 0, 0, () => { for (const s of [0, 1]) b.at(0, 0, 0, () => b.both(() => { b.tri([0, -0.2, 0], [0.9, 0, 0], [0, 0.2, 0], 0xb9bcc0) }), 0, 1, (s * pi) / 2) }) }, 0, 1, 0, 0.32)
    if (b.level) for (const x of [-1.2, 1.1]) b.box(x, x * 0.32 - 0.2, 0.13, 0.12, 0.16, 0.26, IRON, 'flrtd')
  },
  prow(b) { // a ship's beak
    b.at(0, 0, 0, () => K.beak(b, 1.5), 0, [2.2, 2.2, 1.2])
  },
  anchor(b) {
    if (!b.level) { b.box(0, -0.95, 0.15, 0.2, 1.9, 0.02, IRON, 'f'); b.box(0, -0.95, 0.15, 1.3, 0.25, 0.02, IRON, 'f'); return b.box(0, 0.55, 0.16, 1.2, 0.17, 0.02, WOOD, 'f') }
    const c = IRON, n = near(b) ? 6 : 4; b.at(0, 0, 0.15, () => { b.limb([0, -0.95, 0], [0, 0.95, 0], 0.09, 0.08, c, n); b.limb([-0.6, 0.62, 0], [0.6, 0.62, 0], 0.08, 0.08, WOOD, n); for (const s of SIDES) { b.limb([0, -0.95, 0], [s * 0.55, -0.62, 0], 0.09, 0.07, c, n); b.limb([s * 0.55, -0.62, 0], [s * 0.72, -0.2, 0], 0.09, 0.02, c, n) } })
  },
  wheel(b) { // a chariot's wheel
    if (!b.level) { flat(b, () => b.lathe([[0.62, 0.16], [1.02, 0.16]].reverse(), 6, RED)); return b.box(0, -0.1, 0.1, 1.9, 0.2, 0.06, GILT, 'f') }
    const n = near(b) ? 14 : 8, at = (a, r) => [sin(a) * r, cos(a) * r, 0.16]
    for (let i = 0; i < n; i++) b.limb(at((tau * i) / n, 0.95), at((tau * (i + 1)) / n, 0.95), 0.1, 0.1, i % 2 ? RED : 0x9c3a2a, near(b) ? 5 : 3, false)
    for (let i = 0; i < (near(b) ? 8 : 4); i++) b.limb([0, 0, 0.16], at((tau * i) / (near(b) ? 8 : 4), 0.92), 0.055, 0.05, GILT, near(b) ? 4 : 3, false)
    if (near(b)) b.at(0, 0, 0.05, () => disc(b, 0.24, [GILT, BRONZE, GILT], 8))
  },
  snake(b) { // Health's snake, over a bowl
    if (!b.level) { b.box(0, -1.1, 0.1, 1.7, 2.2, 0.04, 0xe9d9b4, 'f'); return b.box(0, -0.75, 0.13, 0.3, 1.6, 0.02, 0x4f7a4a, 'f') }
    const n = near(b) ? 14 : 6, p = (t) => [0.42 * sin(t * 9) * (1 - t * 0.45), -0.75 + 1.7 * t, 0.16 + 0.04 * cos(t * 9)]
    plaque(b, 1.7, 2.2); for (let i = 0; i < n; i++) b.limb(p(i / n), p((i + 1) / n), 0.085, 0.085, i % 2 ? 0x4f7a4a : 0x6c9455, near(b) ? 5 : 3, false)
    if (b.level) b.blob(...p(1), 0.14, 0.1, 0.12, 0x4f7a4a, near(b) ? 6 : 4)
  },
  bird(b) { // the bird of Sancus, an eagle of a kind, wings out
    const c = BRONZE, n = near(b) ? 6 : 4
    if (!b.level) { b.box(0, -0.6, 0.2, 0.5, 1.3, 0.02, GILT, 'f'); for (const s of SIDES) b.both(() => b.tri([0, 0.3, 0.15], [s * 1.6, 0.9, 0.12], [0, -0.3, 0.15], c)); return }
    b.blob(0, -0.1, 0.26, 0.3, 0.52, 0.24, c, n); b.blob(0, 0.52, 0.34, 0.17, 0.2, 0.18, GILT, n); if (near(b)) b.limb([0, 0.5, 0.48], [0, 0.42, 0.66], 0.06, 0.01, 0x8a5a2c, 4)
    for (const s of SIDES) for (let i = 0, k = near(b) ? 5 : 2; i < k; i++) { const a = 0.5 + (i * 1.15) / (k - 1), e = a + 1.0 / k; b.both(() => b.quad([s * 0.2, 0.25, 0.2], [s * (0.2 + 1.5 * sin(a)), 0.25 + 1.25 * cos(a), 0.12], [s * (0.2 + 1.35 * sin(e)), 0.25 + 1.12 * cos(e), 0.12], [s * 0.2, -0.1, 0.2], i % 2 ? GILT : c)) }
  },
  osiers(b) { // bundles of willow rods hung on the wall
    for (const [x, h, a] of [[-0.42, 1.9, 0.3], [0.42, 1.9, -0.3]].slice(0, b.level ? 2 : 1)) b.at(x, -h / 2, 0.24, () => { const n = near(b) ? 7 : 4; b.lathe([[0, 0], [0.25, 0.02], [0.17, h * 0.45], [0.36, h], [0, h + 0.12]], n, [WOOD, 0xb58a45, 0x9aa04e, 0x8c9a45]); if (near(b)) b.lathe([[0.22, h * 0.41], [0.22, h * 0.5]], n, RED) }, 0, 1, 0, a)
  },
  shrine(b) { // a niche with a small figure and a lamp, 1.5 wide, from y = 0
    const m = faceTo(0, 0)
    stone(b, () => { for (const s of SIDES) b.box(s * 0.62, 0, 0.12, 0.26, 1.7, 0.24, PALE, 'flrt'); b.box(0, -0.22, 0.2, 1.7, 0.24, 0.42, PALE, 'flrtd') })
    pane(b, m, -0.5, 0.5, 0, 1.7, 0.03, 0x9c4632)
    for (const s of SIDES) { const t = [m(s * 0.95, 1.7, 0.3), m(s * 0.95, 1.7, 0), m(0, 2.3, 0), m(0, 2.3, 0.3)]; b.both(() => b.quad(...t, 0xcf5a34)) }
    b.tri(m(-0.9, 1.7, 0.26), m(0.9, 1.7, 0.26), m(0, 2.25, 0.26), 0xe9d9b4); b.quad(m(-0.9, 1.7, 0), m(0.9, 1.7, 0), m(0.9, 1.7, 0.26), m(-0.9, 1.7, 0.26), dim(PALE, 0.7))
    if (!b.level) return
    b.at(0, 0.02, 0.14, () => { const n = near(b) ? 7 : 4; b.lathe([[0.24, 0], [0.17, 0.75], [0.2, 0.95], [0.07, 1.06]], n, 0xe9dfc6); b.blob(0, 1.2, 0, 0.13, 0.16, 0.13, 0xd9b48c, n) })
    b.lit(1.4, () => b.at(0.34, 0.04, 0.26, () => b.lathe([[0.05, 0], [0.07, 0.08], [0, 0.26]], near(b) ? 5 : 3, [0xff8a2a, 0xffd25e]))); K.lamp(b, 0.34, 0.3, 0.34, 3, 0.6)
  },
  water(b) { // the river's height, in marks on a tall white slab, from y = 0
    b.box(0, 0, 0.08, 0.9, 3.3, 0.16, 0xe9dfc6, 'flrt'); if (b.level) for (let i = 0; i < (near(b) ? 9 : 4); i++) { const y = near(b) ? 0.35 + i * 0.33 : 0.4 + i * 0.75; pane(b, faceTo(0, 0), i % 2 ? -0.1 : -0.36, 0.36, y, y + 0.07, 0.175, 0x3f7f8c) }
    pane(b, faceTo(0, 0), -0.45, 0.45, 2.35, 2.55, 0.18, RED)
  },
  pines(b) { // boughs of the wood outside
    const n = near(b) ? 11 : b.level ? 7 : 3
    for (let i = 0; i < n; i++) { const a = -1.25 + (2.5 * i) / (n - 1), l = 1.15 - 0.3 * Math.abs(a) * (i % 2), P = (u, v, h) => [sin(a) * v + cos(a) * u, cos(a) * v - sin(a) * u - 0.35, h], w = 0.9 / n + 0.09; b.quad(P(-w * 0.4, 0, 0.06), P(w * 0.4, 0, 0.12), P(w, l * 0.7, 0.26), P(0, l, 0.14), b.jit(i % 2 ? 0x4f7038 : 0x729048, 0.08)); b.quad(P(-w * 0.4, 0, 0.06), P(0, l, 0.14), P(-w, l * 0.66, 0.2), P(-w * 0.7, l * 0.3, 0.1), b.jit(i % 2 ? 0x44622f : 0x65853f, 0.08)) }
    if (b.level) for (const x of [-0.24, 0.05, 0.3]) b.blob(x, -0.42 - (x > 0 ? 0.08 : 0), 0.18, 0.12, 0.19, 0.12, 0x8a5a34, near(b) ? 5 : 4)
  },
  banner(b) { // a red cloth on a pole, hung down 2.6 from y = 0
    b.limb([-0.85, 0, 0.25], [0.85, 0, 0.25], 0.06, 0.06, WOOD, near(b) ? 5 : 3); const m = faceTo(0, 0.25), n = near(b) ? 4 : 1
    b.flag(3, () => b.both(() => b.sway(0.05, () => { for (let i = 0; i < n; i++) pane(b, m, -0.7, 0.7, -2.6 + (2.6 * i) / n, -2.6 + (2.6 * (i + 1)) / n, (i % 2) * 0.03, 0xe9dcc4) })))
    if (b.level) pane(b, m, -0.7, 0.7, -2.5, -2.2, 0.07, GILT)
  },
}
const D2 = (D) => [D.xr - D.xl, D.z1 - D.z0]
export default {
  id: 'kit-gates', kind: 'grand', name: 'Gates of the old city wall',
  pieces: {
    'gate-wide': { draw: body(WIDE) }, 'gate-ringed': { draw: body(WIDE, { double: 0.55 }) },
    'gate-small': { draw: body(SMALL) }, 'gate-double': { draw: body(SMALL, { double: 0.4 }) },
    ...Object.fromEntries([['wide', WIDE], ['small', SMALL]].flatMap(([k, D]) => ['walk', 'worn', 'room', 'coping'].map((t) => [`gate-${t}-${k}`, { draw: crown(...D2(D), t) }]))),
    'gate-stub-high': { draw: stub(4.8, 0) }, 'gate-stub-mid': { draw: stub(3, 1) }, 'gate-stub-low': { draw: stub(1.3, 2) },
    ...Object.fromEntries(Object.entries(signs).map(([k, draw]) => ['gate-' + k, { draw }])),
  },
}
