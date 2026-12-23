// Fountains, water houses and columns that stand by themselves in the streets (kit-fountains.js says where). Each has a
// face of its own; the three water houses share one body. Metres, y = 0 the street, +z the front.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, pane, slab } from '../kit/forum.js'
import { dim, hipped } from '../kit/parts.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, max, abs } = Math, SIDES = [1, -1], near = (b) => b.level === 2
const TRAV = S.travertine, MARBLE = S.luna, BRICK = 0xb8593c, PALE = 0xd98a5e, TUFA = 0xb7aa8c, TUFA2 = 0x9b8c6e, WATER = 0x4fb3c4, FOAM = 0xd6f3f2, BRONZE = 0xb9803a, GILT = 0xe0a552, WET = 0x5e6a5c, MOSS = 0x6b8242, LEAD = 0x7f8a92, DARK = 0x3f302c, GRANITE = 0xb9654a, WOOD = 0x7d452a
const stone = (b, fn) => b.flag(1, fn)
const n3 = (b, a, c, e) => (near(b) ? a : b.level ? c : e)
const flat = (b, fn) => b.at(0, 0, 0, fn, 0, 1, pi / 2)
// Water falling from (x, y, z) to (x, y1, z + out).
function fall(b, x, y, z, y1, out, w = 0.09) {
  const n = n3(b, 4, 2, 1), p = (t) => [y - (y - y1) * t * t, z + out * t]
  for (let i = 0; i < n; i++) { const [a, c] = p(i / n), [d, e] = p((i + 1) / n); b.both(() => b.quad([x - w, d, e], [x + w, d, e], [x + w, a, c], [x - w, a, c], i % 2 ? WATER : FOAM)) }
}
const ripple = (b, x, y, z, r) => { if (near(b)) b.at(x, y, z, () => b.lathe([[r, 0], [r * 0.6, 0.012], [0, 0.012]], 8, [FOAM, 0xa9e2e6])) }
// A round basin: rim outside at r, water inside.
function basin(b, r, h, color = TRAV, sides = 0) {
  const n = sides || n3(b, 20, 12, 7)
  stone(b, () => { b.lathe([[r, -1], [r, h * 0.2], [r * 0.965, h * 0.28], [r * 0.965, h * 0.78], [r * 1.02, h * 0.86], [r * 1.02, h]].slice(b.level ? 0 : 4).concat(b.level ? [[r * 0.89, h], [r * 0.89, h - 0.3]] : []).map((p, i) => (!b.level && !i ? [r, -1] : p)), n, color) })
  b.lathe([[r * (b.level ? 0.89 : 1), b.level ? h - 0.2 : h], [0, b.level ? h - 0.18 : h]], n, WATER)
}
// A rectangular trough from z0 to z1, front and sides, water in it.
function trough(b, w, z0, z1, h, color = TRAV) {
  const x = w / 2, t = 0.22
  stone(b, () => { b.box(0, -1, (z0 + z1) / 2, w, h + 1, z1 - z0, dim(color, 0.94), b.level ? 'flr' : 'flrt'); if (!b.level) return; for (const [a, c, e, f] of [[-x, x, z1 - t, z1], [-x, -x + t, z0, z1 - t], [x - t, x, z0, z1 - t]]) slab(b, a, c, e, f, h, color); b.quad([x - t, h - 0.14, z1 - t], [-x + t, h - 0.14, z1 - t], [-x + t, h, z1 - t], [x - t, h, z1 - t], dim(color, 0.7)) })
  slab(b, -x + (b.level ? t : 0), x - (b.level ? t : 0), z0, z1 - (b.level ? t : 0), b.level ? h - 0.12 : h + 0.01, WATER)
}
// A lion's or a river god's mask with its spout.
function mask(b, x, y, z, y1, out, r = 0.26, c = BRONZE) {
  b.at(x, y, z, () => { flat(b, () => b.lathe([[r * 1.35, 0], [r * 1.35, 0.07], [r, 0.12], [0, 0.24]], n3(b, 9, 6, 4), [dim(c, 0.8), GILT, c])); if (near(b)) { b.box(0, -r * 0.25, 0.2, r * 0.7, r * 0.5, 0.16, c, 'flrtd'); for (const s of SIDES) b.box(s * r * 0.42, r * 0.28, 0.18, 0.06, 0.05, 0.05, DARK, 'f') } })
  fall(b, x, y - r * 0.2, z + 0.22, y1, out)
}
// ---- The Meta Sudans: a tall cone that sweats water, in a round basin.
function meta(b) {
  basin(b, 4, 0.85, MARBLE)
  const n = n3(b, 14, 9, 6)
  stone(b, () => b.lathe(b.level ? [[1.75, 0], [1.75, 0.9], [1.5, 1.15], [1.42, 1.4], [0.62, 6.3], [0.78, 6.45], [0.78, 6.7], [0.4, 6.85]] : [[1.75, 0], [0.6, 6.8]], n, [MARBLE, TRAV, TRAV, MARBLE, TRAV, TRAV, TRAV]))
  b.lathe([[0.4, 6.8], [0.55, 7.15], [0.3, 7.55], [0, 7.95]].slice(b.level ? 0 : 1), n3(b, 9, 6, 4), [GILT, BRONZE, GILT])
  for (let i = 0, k = n3(b, 14, 9, 3); i < k; i++) { // sheets of water down the cone
    const a = (tau * (i + 0.5)) / k, w = 0.12 + 0.05 * (i % 3), r = (y) => 1.5 - ((y - 1.15) * 0.87) / 5.15 + 0.05, y1 = 6.2 - (i % 3) * 0.6, P = (y, u) => [sin(a) * r(y) + cos(a) * u, y, cos(a) * r(y) - sin(a) * u]
    b.quad(P(1.2, -w), P(1.2, w), P(y1, w * 0.55), P(y1, -w * 0.55), i % 2 ? FOAM : 0xa9e2e6)
    if (b.level) b.quad([sin(a) * 2.3 + cos(a) * w, 0.68, cos(a) * 2.3 - sin(a) * w].map((v, j) => (j === 1 ? v : v)), [sin(a) * 1.55 + cos(a) * w, 1.25, cos(a) * 1.55 - sin(a) * w], [sin(a) * 1.55 - cos(a) * w, 1.25, cos(a) * 1.55 + sin(a) * w], [sin(a) * 2.3 - cos(a) * w, 0.68, cos(a) * 2.3 + sin(a) * w], FOAM)
  }
}
// ---- A water house (castellum): block walls, a blind arch, spouts and a trough; lead pipes go in at the side.
function castle(b) {
  const L = b.level, w = 5, z0 = -3.4, z1 = 0.4, h = 4.2, m = faceTo(0, z1), zm = (z0 + z1) / 2
  stone(b, () => {
    b.box(0, -1.2, zm, w, h + 1.2, z1 - z0, TUFA, L ? 'blr' : 'fblr')
    if (L) { K.ashlar(b, m, -w / 2, w / 2, 0, h, TUFA, { course: near(b) ? 0.7 : 2.1, block: near(b) ? 1.5 : 5 }); b.box(0, -1.2, zm, w, 1.2, z1 - z0, TUFA2, 'f') }
    b.frame(L ? [[0, h - 0.1], [0.2, h + 0.06, 0.75], [0.26, h + 0.3]] : [[0, h], [0.24, h + 0.3]], -w / 2, w / 2, z0, z1, TRAV, 99)
  })
  const r = 1.3, sp = 1.95, n = n3(b, 8, 5, 3), P = (i, q, d) => { const a = (pi * i) / n; return m(-cos(a) * q, sp + sin(a) * q, d) }
  pane(b, m, -r, r, 0.6, sp, 0.03, 0x8f4a36); for (let i = 0; i < n; i++) { b.tri(m(0, sp, 0.03), P(i + 1, r, 0.03), P(i, r, 0.03), 0x7f4230); if (L) { const c = i % 2 ? TRAV : 0xc9b185; b.quad(P(i, r, 0.12), P(i + 1, r, 0.12), P(i + 1, r + 0.38, 0.12), P(i, r + 0.38, 0.12), c); b.quad(P(i, r, 0.03), P(i + 1, r, 0.03), P(i + 1, r, 0.12), P(i, r, 0.12), dim(c, 0.7)) } }
  if (L) for (const s of SIDES) pane(b, m, s * (r + 0.19) - 0.19, s * (r + 0.19) + 0.19, 0.6, sp, 0.12, TRAV)
  trough(b, 3.8, z1, z1 + 1.35, 0.85)
  for (const x of L ? [-0.8, 0, 0.8] : [0]) { mask(b, x, 1.75, z1 + 0.05, 0.8, 0.42, 0.2); ripple(b, x, 0.74, z1 + 0.7, 0.28) }
  if (L) for (const [i, z] of [-0.7, -1.4, -2.1].entries()) { const x = w / 2 + 0.16, y = 2.6 + i * 0.35; b.limb([x, -0.2, z], [x, y, z], 0.12, 0.12, LEAD, n3(b, 6, 4, 3), false); b.limb([x, y, z], [w / 2 - 0.1, y + 0.1, z], 0.12, 0.12, LEAD, n3(b, 6, 4, 3), false); if (near(b)) b.box(x, 1.2, z, 0.34, 0.16, 0.32, dim(LEAD, 0.75)) }
  if (near(b)) for (const [u, v0, v1, q, c] of [[-1.9, 0.7, 2.6, 0.3, MOSS], [1.95, 0.3, 1.8, 0.24, WET], [-1.5, 0.1, 1.2, 0.22, WET]]) b.quad(m(u - q * 0.5, v0, 0.05), m(u + q * 0.5, v0, 0.05), m(u + q, v1, 0.05), m(u - q, v1, 0.05), c)
}
// Its three tops, y = 0 at 4.5.
const tops = {
  tiles(b) { b.flag(2, () => { const w = 5, d = 3.8, z = -1.5, e = 0.45; if (near(b)) hipped(b, 0, z, w, d, 0, { rise: 0.42, out: e, pitch: 1.25, row: 2.2 }); else { const X = w / 2 + e, Z = d / 2 + e, t = Z * 0.42; for (const s of SIDES) { b.quad([-s * X, 0, z + s * Z], [s * X, 0, z + s * Z], [s * 0.6, t, z], [-s * 0.6, t, z], 0xcf5a34); b.tri([s * X, 0, z + s * Z], [s * X, 0, z - s * Z], [s * 0.6, t, z], 0xc55230) } b.box(0, 0, z, 2 * X, 0.02, 2 * Z, WOOD, 'd') } }) },
  arches(b) { // the channel comes in on two brick arches, over its roof
    const L = b.level; b.box(0, 0, -1.5, 5.2, 0.1, 4, TRAV, 'ft')
    for (const s of SIDES) { const m = faceTo(0, -1.5 + s * 0.8, s > 0 ? 0 : pi), n = n3(b, 7, 4, 2); for (const c of [-1.25, 1.25]) { for (let i = 0; i < n; i++) { const f = (k) => [c - cos((pi * k) / n) * 0.8, 0.9 + sin((pi * k) / n) * 0.8], p = f(i), q = f(i + 1); b.quad(m(...p, 0), m(...q, 0), m(q[0], 2.3, 0), m(p[0], 2.3, 0), i % 2 && near(b) ? PALE : BRICK) } for (const [a, e] of [[c - 1.25, c - 0.8], [c + 0.8, c + 1.25]]) pane(b, m, a, e, 0, 2.3, 0, BRICK) } }
    for (const x of [-2.5, 2.5]) b.box(x, 0, -1.5, 0.01, 2.3, 1.6, BRICK, x < 0 ? 'l' : 'r')
    if (L) for (const c of [-1.25, 1.25]) { const n = near(b) ? 7 : 3; for (const s of SIDES) { const q = [[c + s * 0.8, 0, -0.7], [c + s * 0.8, 0, -2.3], [c + s * 0.8, 0.9, -2.3], [c + s * 0.8, 0.9, -0.7]]; b.quad(...(s > 0 ? q : q.reverse()), dim(BRICK, 0.7)) } for (let i = 0; i < n; i++) { const f = (k, z) => [c + cos((pi * k) / n) * 0.8, 0.9 + sin((pi * k) / n) * 0.8, z]; b.quad(f(i, -0.7), f(i + 1, -0.7), f(i + 1, -2.3), f(i, -2.3), dim(BRICK, 0.6)) } }
    b.box(0, 2.3, -1.5, 5.3, 0.9, 2, 0xc9a072); b.box(0, 3.2, -1.5, 5.6, 0.2, 2.3, TRAV)
  },
  vault(b) { const n = n3(b, 9, 6, 4), z = -1.5, f = (i) => { const a = (pi * i) / n; return [cos(a) * 2.6, sin(a) * 1.35] }; for (let i = 0; i < n; i++) { const p = f(i), q = f(i + 1); b.quad([p[0], p[1], z + 1.9], [p[0], p[1], z - 1.9], [q[0], q[1], z - 1.9], [q[0], q[1], z + 1.9], b.jit(0xd9c3a0, 0.05)); for (const s of SIDES) b.tri(...((t) => (s > 0 ? t : t.reverse()))([[0, 0, z + s * 1.9], [p[0], p[1], z + s * 1.9], [q[0], q[1], z + s * 1.9]]), BRICK) } if (b.level) { b.box(0, 0.4, z + 1.92, 0.8, 0.5, 0.04, DARK, 'f'); b.box(0, 1.3, z, 0.5, 0.5, 0.5, TRAV) } },
}
// ---- Alexander's nymphaeum: an apse between two arches on a high base, statues in them, water over steps.
function nymph(b) {
  const L = b.level, w = 7.8, zb = -3.6, zf = -1.4, base = 2.3, top = 7.2, m = faceTo(0, zf), r = 1.35, sp = 4.6, n = n3(b, 10, 6, 4)
  b.box(0, -1.2, (zb + zf) / 2, w, base + 1.2, zf - zb, L ? BRICK : TRAV, 'fblrt')
  b.box(0, base, zb + 0.2, w, top - base, 0.4, BRICK, 'blr')
  // the front wall with its three openings
  const hole = [[-2.75, 0.75, 4.1], [0, r, sp], [2.75, 0.75, 4.1]], edge = [-w / 2, -2, 2, w / 2]
  hole.forEach(([c, q, s], j) => { const a = edge[j], e = edge[j + 1]; stone(b, () => { for (const [x0, x1] of [[a, c - q], [c + q, e]]) pane(b, m, x0, x1, base, top, 0, MARBLE); const k = j === 1 ? n : n3(b, 6, 4, 2); for (let i = 0; i < k; i++) { const f = (t) => [c - cos((pi * t) / k) * q, s + sin((pi * t) / k) * q], p = f(i), g = f(i + 1); b.quad(m(...p, 0), m(...g, 0), m(g[0], top, 0), m(p[0], top, 0), MARBLE); if (L) { b.quad(m(...p, 0), m(...p, -1.75), m(...g, -1.75), m(...g, 0), 0xb06a4c); if (near(b)) { const o = (v) => [c + (v[0] - c) * 1.2, s + (v[1] - s) * 1.2], P = o(p), G = o(g); b.quad(m(...p, 0.05), m(...g, 0.05), m(...G, 0.05), m(...P, 0.05), i % 2 ? TRAV : GILT) } } } }); if (L) for (const t of SIDES) { const x = c + t * q, h = [[x, base, zf], [x, base, zb + 0.4], [x, s, zb + 0.4], [x, s, zf]]; b.quad(...(t > 0 ? h : h.reverse()), 0xb06a4c) } pane(b, faceTo(0, zb + 0.4), c - q, c + q, base, s + q, 0.01, j === 1 ? 0x2f6f7c : 0x9c4632) })
  b.box(0, base, (zb + zf) / 2, w, top - base, zf - zb - 0.01, MARBLE, 'lr')
  stone(b, () => { b.frame(L ? [[0, top - 0.1], [0.25, top + 0.1, 0.75], [0.3, top + 0.4]] : [[0, top], [0.28, top + 0.4]], -w / 2, w / 2, zb, zf, TRAV, 99); b.box(0, top + 0.4, (zb + zf) / 2, w, 0.9, zf - zb - 0.3, MARBLE); if (L) for (const x of [-2, 2, -w / 2 + 0.2, w / 2 - 0.2]) b.at(x, base, zf + 0.22, () => (near(b) ? b.lathe([[0.26, 0], [0.26, 0.14], [0.19, 0.2], [0.16, top - base - 0.5], [0.3, top - base - 0.12], [0.3, top - base]], 7, [TRAV, TRAV, 0xc98d5c, GILT, TRAV]) : b.box(0, 0, 0, 0.34, top - base, 0.34, 0xc98d5c, 'flr'))) })
  // figures
  if (L) { for (const [x, h, c] of [[-0.55, 1, S.ivory], [0.55, 0.92, 0xe2c9a4]]) b.at(x, base, zf - 0.75, () => { b.lathe([[0.38, 0], [0.26, 0.9 * h], [0.36, 1.45 * h], [0.12, 1.7 * h]], n3(b, 7, 4, 3), c); b.blob(0, 1.95 * h, 0, 0.18, 0.23, 0.19, c, n3(b, 6, 4, 3)) }); for (const x of [-2.75, 2.75]) K.on(b, faceTo(0, zf - 0.6), x, base, 0, () => { b.limb([0, 0, 0], [0, 1.5, 0], 0.09, 0.07, WOOD, 4); flat(b, () => b.at(0, 0, -1.25, () => b.lathe([[0.42, 0.1], [0.42, 0.16], [0, 0.32]], n3(b, 8, 5, 3), [BRONZE, GILT]))); b.box(0, 0.75, 0, 0.7, 0.42, 0.3, GILT) }) }
  if (L) b.at(0, top + 1.3, zf - 0.6, () => { // four horses and a car on the attic, gilded
    b.box(0, 0.35, -0.75, 1, 0.75, 0.6, BRONZE, 'fblrt'); b.lathe([[0.2, 0.9], [0.24, 1.6], [0, 2.05]].map(([r, y]) => [r, y]), 4, GILT)
    for (const x of [-1.05, -0.38, 0.38, 1.05]) { b.box(x, 0.62, 0.25, 0.32, 0.46, 1, GILT, 'fblrtd'); b.limb([x, 0.95, 0.6], [x + x * 0.15, 1.6, 0.95], 0.2, 0.12, GILT, 4); b.limb([x + x * 0.15, 1.6, 0.9], [x + x * 0.15, 1.35, 1.25], 0.12, 0.07, GILT, 3); if (near(b)) for (const z of [-0.15, 0.62]) for (const s of SIDES) b.box(x + s * 0.1, 0, z, 0.09, 0.64, 0.1, BRONZE, 'fblr'); else b.box(x, 0, 0.25, 0.1, 0.64, 0.8, BRONZE, 'lr') }
  })
  if (L) b.at(0, base - 0.35, zf + 0.35, () => { b.limb([-0.9, 0.2, 0], [0.35, 0.28, 0], 0.17, 0.28, S.ivory, n3(b, 6, 4, 3)); b.limb([0.35, 0.2, 0], [0.7, 0.85, -0.05], 0.3, 0.24, S.ivory, n3(b, 6, 4, 3)); b.blob(0.76, 1.12, 0, 0.17, 0.21, 0.18, 0xe2c9a4, n3(b, 6, 4, 3)) }) // Ocean, lying at the foot of the niche
  // the water: out under him, over three steps, into the pool
  for (let i = 0; i < 3; i++) { const z = zf + i * 0.55, h = base - 0.35 - i * 0.55; stone(b, () => b.box(0, 0, z + 0.27, 3 + i * 0.5, h, 0.56, TRAV, L ? 'flrt' : 'ft')); b.quad([-1 - i * 0.2, h + 0.015, z + 0.56], [1 + i * 0.2, h + 0.015, z + 0.56], [1 + i * 0.2, h + 0.015, z], [-1 - i * 0.2, h + 0.015, z], WATER); pane(b, faceTo(0, z + 0.56), -1 - i * 0.2, 1 + i * 0.2, i < 2 ? h - 0.55 : 0.6, h + 0.015, 0.015, FOAM) }
  trough(b, 7.4, 0.2, 3.3, 0.75, MARBLE); ripple(b, 0, 0.64, 0.9, 0.9)
}
// ---- The mouth of the great drain: three rings of wedge stones in a tufa wall, water coming out.
function drain(b) {
  const L = b.level, m = faceTo(0, 0.2), r = 1.15, sp = 0.55, h = 3.5, w = 5.2, n = n3(b, 9, 6, 4)
  stone(b, () => {
    b.box(0, -1.2, -0.9, w, h + 1.2, 2.2, TUFA, 'blrt')
    for (const s of SIDES) { if (near(b)) K.ashlar(b, m, ...(s > 0 ? [r, w / 2] : [-w / 2, -r]), 0, sp, TUFA, { course: 0.55, block: 0.8 }); else pane(b, m, ...(s > 0 ? [r, w / 2] : [-w / 2, -r]), 0, sp, 0, TUFA) }
    const k = n3(b, 12, 6, 4), top = (u) => (abs(u) < r ? sp + Math.sqrt(r * r - u * u) : sp); for (let i = 0; i < k; i++) { const a = -w / 2 + (w * i) / k, e = a + w / k; b.quad(m(a, top(a), 0), m(e, top(e), 0), m(e, h, 0), m(a, h, 0), b.jit(i % 3 ? TUFA : TUFA2, L ? 0.06 : 0)) }
    for (let j = 0; j < (L ? 3 : 1); j++) for (let i = 0; i < n; i++) { const q0 = r + j * 0.42, q1 = L ? q0 + 0.4 : r + 1.24, a = (pi * (i + (j % 2) * 0)) / n, e = (pi * (i + 1)) / n, P = (t, q) => m(-cos(t) * q, sp + sin(t) * q, 0.1 - j * 0.02); b.quad(P(a, q0), P(e, q0), P(e, q1), P(a, q1), b.jit((i + j) % 2 ? 0x8d8573 : 0xa59a80, L ? 0.05 : 0)) }
    if (L) b.box(0, h, -0.9, w + 0.24, 0.24, 2.45, TRAV)
  })
  const N = n3(b, 9, 5, 3); for (let i = 0; i < N; i++) { const f = (k, d) => { const a = (pi * k) / N; return m(-cos(a) * r, sp + sin(a) * r, d) }; b.quad(f(i, 0.1), f(i, -1.6), f(i + 1, -1.6), f(i + 1, 0.1), dim(TUFA2, 0.55)) }
  for (const s of SIDES) { const q = [m(s * r, 0, 0.1), m(s * r, 0, -1.6), m(s * r, sp, -1.6), m(s * r, sp, 0.1)]; b.quad(...(s > 0 ? q : q.reverse()), dim(TUFA2, 0.55)) }
  pane(b, m, -r, r, 0, sp + r, -1.6, 0x1f1a1c)
  trough(b, 3.4, 0.2, 2.9, 0.42, TUFA); b.quad([-r, 0.36, 0.3], [r, 0.36, 0.3], [r * 0.95, 0.5, -1.35], [-r * 0.95, 0.5, -1.35], 0x5f9a94)
  if (near(b)) { for (const [x, z, q] of [[-0.6, 0.9, 0.35], [0.5, 1.5, 0.45], [-0.2, 2.1, 0.3]]) ripple(b, x, 0.31, z, q); for (const [u, v, s] of [[-1.9, 3.6, 0.4], [1.6, 3.62, 0.5], [2.3, 0.2, 0.3]]) b.blob(u, v, 0.1, s, s * 0.6, s * 0.8, MOSS, 6); for (const u of [-0.75, 0.2, 0.9]) b.quad(m(u - 0.1, sp + 0.3, 0.13), m(u + 0.1, sp + 0.3, 0.13), m(u + 0.18, sp + 1.6, 0.11), m(u - 0.18, sp + 1.6, 0.11), WET) }
}
// ---- The spring of the Camenae: rocks, a dark cleft, a pool with reeds, and Numa's little bronze shrine beside it.
function spring(b) {
  const L = b.level, R = 0x9a8b6f, q = n3(b, 7, 5, 4), rocks = [[-2.2, 0.7, -1.9, 1.5, 1.5, 1.3], [-0.9, 1.7, -2.6, 1.7, 1.9, 1.2], [0.9, 1.5, -2.6, 1.5, 1.7, 1.2], [2.1, 0.5, -2.1, 1.3, 1.2, 1.2], [-3.1, 0.2, -0.4, 0.9, 0.7, 0.9]]
  stone(b, () => rocks.slice(0, L ? 5 : 3).forEach(([x, y, z, a, c, d], i) => b.at(x, y, z, () => b.lathe([[0, -1], [0.75, -0.65], [1, 0], [0.7, 0.6], [0, 1]].slice(1), q, [dim(R, 0.8), R, b.jit(0xb3a283, 0.05)]), i * 1.3, [a, c, d])))
  if (L) { b.quad([-0.62, 0.3, -1.12], [0.6, 0.3, -1.12], [0.36, 1.75, -1.3], [-0.42, 1.95, -1.3], 0x241d1c); fall(b, 0, 1.1, -1.05, 0.35, 0.5, 0.24); fall(b, 0.3, 0.9, -1.05, 0.35, 0.35, 0.12) }
  b.at(-0.1, 0, 0.9, () => { stone(b, () => b.lathe([[2.35, -0.6], [2.3, 0.34], [1.95, 0.4], [1.95, 0.2]].slice(0, L ? 4 : 3), n3(b, 13, 8, 6), [R, 0xc7b793, dim(R, 0.7)])); b.lathe([[L ? 1.95 : 2.1, L ? 0.28 : 0.41], [0, L ? 0.29 : 0.42]], n3(b, 13, 8, 6), WATER) }, 0.2)
  if (L) for (let i = 0, k = near(b) ? 16 : 6; i < k; i++) { const a = 2.2 + i * 0.27, x = -0.1 + sin(a) * 2.1, z = 0.9 + cos(a) * 2.1, h = 0.8 + 0.5 * abs(sin(i * 7.3)); b.both(() => b.sway(0.03, () => b.tri([x - 0.06, 0.2, z], [x + 0.06, 0.2, z], [x + 0.14 * sin(i), 0.3 + h, z + 0.1], b.jit(i % 3 ? 0x7d9a42 : 0x9aa04e, 0.08)))) }
  if (near(b)) for (const [x, y, z, s] of [[-1.7, 2, -1.6, 0.5], [1.6, 1.9, -1.8, 0.45], [0.2, 3.2, -2.3, 0.6]]) b.blob(x, y, z, s * 1.3, s * 0.7, s, MOSS, 6)
  b.at(2.75, 0, 0.1, () => { // the shrine
    stone(b, () => b.box(0, -0.8, 0, 1.3, 1.75, 1.1, TRAV)); const B = BRONZE
    if (!L) return b.box(0, 0.95, 0, 1, 1.4, 0.8, B)
    for (const s of SIDES) for (const z of [0.34, -0.34]) b.limb([s * 0.45, 0.95, z], [s * 0.45, 2, z], 0.07, 0.06, B, n3(b, 6, 4, 3), false)
    b.box(0, 0.95, -0.36, 0.9, 1.05, 0.04, dim(B, 0.6), 'fb'); b.box(0, 2, 0, 1.15, 0.14, 0.95, GILT)
    for (const s of SIDES) { b.quad(...((t) => (s > 0 ? t : t.reverse()))([[s * 0.64, 2.14, 0.52], [s * 0.64, 2.14, -0.52], [0, 2.52, -0.52], [0, 2.52, 0.52]]), B); b.tri(...((t) => (s > 0 ? t : t.reverse()))([[-0.58, 2.14, s * 0.47], [0.58, 2.14, s * 0.47], [0, 2.49, s * 0.47]]), GILT) }
    b.at(0, 0.95, -0.05, () => { b.lathe([[0.2, 0], [0.13, 0.5], [0.05, 0.66]], n3(b, 6, 4, 3), GILT); b.blob(0, 0.76, 0, 0.1, 0.12, 0.1, GILT, 5) })
  }, -0.35)
}
// ---- A small bath house: `dome` a round hot room and its porch; `hall` a barrel vault with big windows. Both smoke.
function bath(b, kind) {
  const L = b.level, P = 0xe8cfa0, RED = 0x9c4632, n = n3(b, 14, 9, 7)
  if (kind === 'dome') {
    b.at(0, 0, -1.4, () => { b.lathe([[2.5, -1.2], [2.5, 0.9], [2.45, 0.9], [2.45, 3.1]].slice(L ? 0 : 2).map((p, i) => (!L && !i ? [2.5, -1.2] : p)), n, L ? [RED, TRAV, P] : P); stone(b, () => b.lathe(L ? [[2.45, 3.1], [2.7, 3.2], [2.7, 3.4], [2.4, 3.45], [2.0, 4.3], [1.25, 4.85], [0.45, 5.05], [0.45, 5.25], [0, 5.25]] : [[2.7, 3.2], [1.7, 4.6], [0, 5.2]], n, [TRAV, TRAV, TRAV, 0xd98a5e, 0xcf7a52, 0xc86a45, TRAV, DARK])) })
    if (L) for (const a of [-1.15, 1.15, 2.4, -2.4]) b.at(sin(a) * 2.46, 1.7, -1.4 + cos(a) * 2.46, () => { b.box(0, 0, 0.02, 0.75, 0.95, 0.06, DARK, 'f'); if (near(b)) b.box(0, -0.14, 0.05, 0.95, 0.12, 0.16, TRAV, 'flrtd') }, a)
  } else {
    b.box(0, -1.2, -1.3, 6.2, 1.2 + 2.6, 4.4, P, 'fblr'); if (L) for (const s of SIDES) { pane(b, faceTo(0, -1.3 + s * 2.2, s > 0 ? 0 : pi), -3.1, 3.1, 0, 0.8, 0.03, RED); b.box(s * 3.12, 0, -1.3, 0.04, 0.8, 4.4, RED, s > 0 ? 'r' : 'l') }
    const N = n3(b, 10, 6, 4), f = (i, z) => { const a = (pi * i) / N; return [cos(a) * 3.2, 2.6 + sin(a) * 2, z] }
    for (let i = 0; i < N; i++) { stone(b, () => b.quad(f(i, 1), f(i, -3.6), f(i + 1, -3.6), f(i + 1, 1), b.jit(i % 2 ? 0xd98a5e : 0xcf7a52, 0.04))); for (const [z, s] of [[0.9, 1], [-3.5, -1]]) b.tri(...((t) => (s > 0 ? t : t.reverse()))([[0, 2.6, z], f(i, z), f(i + 1, z)]), P) }
    if (L) for (let i = 0, k = n3(b, 8, 4, 2); i < k; i++) { const g = (j, q) => { const a = (pi * j) / k; return [cos(a) * q, 2.7 + sin(a) * q * 0.85, 0.93] }; b.tri([0, 2.7, 0.93], g(i, 1.5), g(i + 1, 1.5), DARK); b.quad(g(i, 1.5), g(i, 1.75), g(i + 1, 1.75), g(i + 1, 1.5), TRAV) }
    if (near(b)) for (const x of [-0.5, 0.5]) b.box(x, 2.7, 0.96, 0.13, 1.2, 0.06, TRAV, 'flr')
  }
  // the porch with its door, and a basin where one washes the dust off
  const z = kind === 'dome' ? 1.05 : 0.9, e = z + 1.25
  b.box(0, 0, z + 0.02, 1.25, 2.3, 0.04, 0x4a2e26, 'f')
  for (const s of SIDES) stone(b, () => (near(b) ? b.at(s * 1.15, 0, e, () => b.lathe([[0.24, 0], [0.24, 0.14], [0.17, 0.2], [0.14, 2.3], [0.24, 2.45], [0.24, 2.6]], 7, [TRAV, TRAV, MARBLE, TRAV, TRAV])) : b.box(s * 1.15, 0, e, 0.32, 2.6, 0.32, MARBLE, 'fblr')))
  b.box(0, 2.6, (z + e) / 2 + 0.1, 3, 0.3, e - z + 0.5, TRAV)
  b.flag(2, () => { for (const s of SIDES) b.quad(...((t) => (s > 0 ? t : t.reverse()))([[s * 1.7, 2.88, e + 0.45], [s * 1.7, 2.88, z - 0.35], [0, 3.6, z - 0.35], [0, 3.6, e + 0.45]]), 0xcf5a34) }); b.tri([-1.5, 2.9, e + 0.34], [1.5, 2.9, e + 0.34], [0, 3.53, e + 0.34], P)
  if (L) { b.at(2.5, 0, e - 0.1, () => { stone(b, () => b.lathe([[0.3, 0], [0.18, 0.2], [0.18, 0.6], [0.62, 0.9], [0.62, 1], [0.5, 1]], n3(b, 9, 6, 4), MARBLE)); b.lathe([[0.5, 0.95], [0, 0.96]], n3(b, 9, 6, 4), WATER) }); K.lamp(b, 0, 2.2, e, 4, 0.8) }
  // the furnace: a chimney behind, and split wood
  const cx = kind === 'dome' ? -1.9 : -2.4; b.box(cx, 0, -3.3, 0.7, 5.4, 0.7, BRICK); if (L) { b.box(cx, 5.4, -3.3, 0.9, 0.16, 0.9, TRAV); if (near(b)) for (let i = 0; i < 6; i++) b.limb([1.4 + (i % 3) * 0.3, 0.14 + (i > 2 ? 0.24 : 0), -4.1], [1.4 + (i % 3) * 0.3, 0.14 + (i > 2 ? 0.24 : 0), -3.4], 0.13, 0.13, i % 2 ? WOOD : 0xa9683c, 5) }
}
// ---- The Colossus: gilded bronze, rays round the head, a rudder on a globe.
function colossus(b) {
  const L = b.level, n = n3(b, 9, 6, 4), G = GILT, D = BRONZE, H = 0x8a5a2c
  stone(b, () => { b.box(0, -1, 0, 5.2, 1.4, 5.2, TRAV); b.box(0, 0.4, 0, 4.4, 2.3, 4.4, MARBLE, 'fblr'); b.box(0, 2.7, 0, 5, 0.35, 5, TRAV, 'fblrtd') })
  if (near(b)) { b.box(0, 0.95, 2.22, 3.2, 1.2, 0.05, TRAV, 'f'); K.flatLetters(b, faceTo(0, 2.26), 'SOLI', 0, 1.25, 0.62, 2, { color: H }) }
  b.at(0, 3.05, 0, () => {
    if (!L) { b.box(0, 0, 0, 1.7, 6, 1.2, D, 'fblr'); b.lathe([[1.1, 6], [1.55, 8.6], [0.6, 10.4]], 5, G); b.blob(0, 11.4, 0, 0.85, 1.05, 0.9, G, 4); b.both(() => b.lathe([[0.9, 11.6], [2, 12.4]], 5, G)); b.limb([-1.6, 9.8, 0], [-2.3, 5, 0.6], 0.4, 0.3, D, 3); return }
    b.limb([-0.6, 0, 0], [-0.55, 3, 0.05], 0.42, 0.55, D, n); b.limb([-0.55, 3, 0.05], [-0.5, 6, 0], 0.55, 0.78, G, n); b.limb([0.75, 0, 0.55], [0.7, 3, 0.45], 0.42, 0.55, D, n); b.limb([0.7, 3, 0.45], [0.5, 6, 0], 0.55, 0.78, G, n)
    for (const [x, z] of [[-0.6, 0.35], [0.75, 0.9]]) b.box(x, 0, z, 0.8, 0.36, 1.5, D)
    b.lathe([[1.45, 5.3], [1.28, 6.2], [1.05, 7], [1.5, 8.8], [1.45, 9.6], [0.55, 10.2], [0.5, 10.8]], n, [D, H, G, G, G, G]) // kilt, belt, chest
    if (near(b)) for (let i = 0; i < 12; i++) { const a = (tau * i) / 12; b.quad([sin(a) * 1.55 - cos(a) * 0.2, 4.7, cos(a) * 1.4 + sin(a) * 0.2], [sin(a) * 1.55 + cos(a) * 0.2, 4.7, cos(a) * 1.4 - sin(a) * 0.2], [sin(a) * 1.42 + cos(a) * 0.3, 5.7, cos(a) * 1.42 - sin(a) * 0.3], [sin(a) * 1.42 - cos(a) * 0.3, 5.7, cos(a) * 1.42 + sin(a) * 0.3], i % 2 ? G : D) }
    b.blob(0, 11.5, 0, 0.8, 1.02, 0.88, G, n); b.blob(0, 11.95, -0.1, 0.95, 0.75, 0.98, D, n); if (near(b)) { b.limb([0, 11.6, 0.78], [0, 11.3, 1.0], 0.1, 0.16, G, 4); for (const s of SIDES) b.box(s * 0.3, 11.62, 0.76, 0.2, 0.1, 0.06, H, 'f') }
    for (let i = 0; i < 7; i++) { const a = -1.35 + (i * 2.7) / 6; b.at(0, 11.7, -0.1, () => b.both(() => b.tri([-0.14, 0.75, 0], [0.14, 0.75, 0], [0, 2.1, 0], i % 2 ? 0xffd98a : G)), 0, 1, 0, a) } // the rays
    b.limb([-1.4, 9.4, 0], [-2.1, 7.3, 0.4], 0.45, 0.36, G, n); b.limb([-2.1, 7.3, 0.4], [-2.2, 5.4, 1.1], 0.34, 0.25, G, n) // his right hand on the rudder
    b.at(-2.25, 0, 1.25, () => { b.blob(0, 0.6, 0, 0.62, 0.62, 0.62, D, n); b.limb([0, 1.1, 0], [0, 6.6, 0], 0.12, 0.1, D, 5); b.box(0, 1.2, 0, 0.16, 2.5, 0.9, H) })
    b.limb([1.4, 9.4, 0], [2.0, 7.4, -0.2], 0.45, 0.36, G, n); b.limb([2.0, 7.4, -0.2], [2.2, 7.2, 1.3], 0.34, 0.25, G, n); b.blob(2.2, 7.65, 1.45, 0.42, 0.42, 0.42, D, n) // a globe in the left
    b.both(() => { b.quad([1.3, 9.7, -0.5], [-1.3, 9.7, -0.5], [-1.5, 1.6, -1.3], [1.6, 1.6, -1.3], H); b.quad([1.3, 9.7, -0.5], [1.6, 1.6, -1.3], [2.3, 2.4, -0.7], [1.9, 7.6, -0.6], dim(H, 0.85)) }) // his cloak
  })
}
// ---- The obelisk of the sundial: red granite, a gilded ball, and the bronze line in the pavement towards the north.
function gnomon(b) {
  const L = b.level, w = 1.9, h = 16.6, k = 0.68, y = 3.3
  stone(b, () => { b.box(0, -1, 0, 3.8, 1.35, 3.8, TRAV); b.box(0, 0.35, 0, 3.2, 0.3, 3.2, TRAV) }); b.box(0, 0.65, 0, 2.5, 2.35, 2.5, GRANITE, 'fblr'); stone(b, () => b.box(0, 3, 0, 2.8, 0.3, 2.8, TRAV, 'fblrtd'))
  const c = (t) => (w / 2) * (1 - t * (1 - k)), at = (s, u, t, o = 0) => faceTo(0, 0, (s * pi) / 2)(u * c(t), y + h * t, c(t) + o)
  for (let s = 0; s < 4; s++) { b.quad(at(s, -1, 0), at(s, 1, 0), at(s, 1, 1), at(s, -1, 1), GRANITE); const q = c(1), f = faceTo(0, 0, (s * pi) / 2); b.tri(f(-q, y + h, q), f(q, y + h, q), f(0, y + h + 1.4, 0), dim(GRANITE, 1.15)) }
  if (L) for (let s = 0; s < 4; s++) { // the carved signs, in three columns near to
    const N = near(b) ? 15 : 5; for (let i = 0; i < N; i++) { const t = 0.05 + (0.86 * i) / N, e = t + (0.86 / N) * 0.62; if (!near(b)) { b.quad(at(s, -0.3, t, 0.02), at(s, 0.3, t, 0.02), at(s, 0.3, e, 0.02), at(s, -0.3, e, 0.02), dim(GRANITE, 0.7)); continue } const p = (i * 5 + s * 3) % 4, g = (u0, u1, t0, t1) => b.quad(at(s, u0, t0, 0.02), at(s, u1, t0, 0.02), at(s, u1, t1, 0.02), at(s, u0, t1, 0.02), dim(GRANITE, 0.62)); if (p === 0) g(-0.35, 0.35, t, t + 0.012), g(-0.1, 0.1, t + 0.016, e); else if (p === 1) g(-0.4, -0.12, t, e), g(0.05, 0.4, t + 0.012, e - 0.006); else if (p === 2) b.tri(at(s, -0.35, t, 0.02), at(s, 0.35, t, 0.02), at(s, 0, e, 0.02), dim(GRANITE, 0.62)); else g(-0.3, 0.3, t, t + 0.01), g(-0.3, 0.3, e - 0.01, e), g(-0.3, -0.12, t, e) }
    if (near(b)) K.flatLetters(b, faceTo(0, 0, (s * pi) / 2), s % 2 ? 'SOLI' : 'AVG', 0, 1.6, 0.5, 1.7, { color: GILT, h: 1.27 })
  }
  b.limb([0, y + h + 1.2, 0], [0, y + h + 2, 0], 0.07, 0.05, BRONZE, 4, false); b.blob(0, y + h + 2.2, 0, 0.36, 0.36, 0.36, GILT, n3(b, 9, 6, 4))
}
// The line and its marks lie on the ground, 5 m long from z = -2 to the north.
function meridian(b) {
  b.box(0, -0.3, -4.55, 1.5, 0.36, 4.9, TRAV, 'fblrt'); b.quad([-0.07, 0.075, -2.2], [0.07, 0.075, -2.2], [0.07, 0.075, -6.9], [-0.07, 0.075, -6.9], GILT)
  if (b.level) for (let i = 0, n = near(b) ? 14 : 5; i < n; i++) { const z = -2.5 - (4.4 * i) / n, w = i % 5 ? 0.3 : 0.62; b.quad([-w, 0.075, z], [w, 0.075, z], [w, 0.075, z - 0.07], [-w, 0.075, z - 0.07], GILT) }
}
// ---- The column of Marcus Aurelius: a band of reliefs winds up it, the emperor on top.
function marcus(b) {
  const L = b.level, y = 4.1, h = 14.2, r = (t) => 1.18 - 0.16 * t, n = n3(b, 14, 9, 6), turns = 9
  stone(b, () => { b.box(0, -1, 0, 4, 1.5, 4, TRAV); b.box(0, 0.5, 0, 3.2, 2.7, 3.2, MARBLE, 'fblr'); b.box(0, 3.2, 0, 3.6, 0.3, 3.6, TRAV, 'fblrtd'); if (near(b)) { pane(b, faceTo(0, 1.6), -1.2, 1.2, 0.9, 2.7, 0.04, TRAV); pane(b, faceTo(0, 1.6), -0.45, 0.45, 0.5, 2.1, 0.07, DARK) } b.at(0, 3.5, 0, () => b.lathe([[1.5, 0], [1.6, 0.18], [1.5, 0.4], [1.25, 0.6]].slice(L ? 0 : 2), n, [TRAV, MARBLE, TRAV])) })
  const N = near(b) ? n * turns : n, P = (a, t, o) => { const q = r(t) + o; return [sin(a) * q, y + h * t, cos(a) * q] }
  if (!near(b)) { stone(b, () => b.at(0, y, 0, () => b.lathe([[r(0), 0], [r(1), h]], n, MARBLE))); if (L) for (let i = 0; i < 7 * 9; i++) { const a = (tau * i) / 9, e = a + tau / 9, t = 0.03 + i / 9 / 7.6, u = t + 1 / 9 / 7.6; b.quad(P(a, t, 0.05), P(e, u, 0.05), P(e, u + 0.028, 0.05), P(a, t + 0.028, 0.05), 0xc9a072) } } else {
    const step = 1 / (turns + 1), T = (i) => (i / n) * step
    stone(b, () => { b.at(0, y, 0, () => b.lathe([[r(0), 0], [r(1), h]], n, dim(MARBLE, 0.9))) })
    for (let i = 0; i < N; i++) { const a = (tau * i) / n, e = (tau * (i + 1)) / n, t = T(i), u = T(i + 1), lip = 0.014; b.quad(P(a, t, 0.1), P(e, u, 0.1), P(e, u + lip, 0.1), P(a, t + lip, 0.1), 0xc9a072); if (i % 2) { const v = t + lip + 0.006, w = (a + e) / 2, g = step * 0.62, c = b.jit(i % 3 ? 0xf0dfc0 : 0xd9a86a, 0.06), H = 0.1; b.quad(P(w - H, v, 0.07), P(w + H, v, 0.07), P(w + H * 0.8, v + g, 0.09), P(w - H * 0.8, v + g, 0.09), c) } }
  }
  stone(b, () => { b.at(0, y + h, 0, () => b.lathe(L ? [[1.02, 0], [1.3, 0.35], [1.42, 0.5]] : [[1.02, 0], [1.42, 0.5]], n, [TRAV, MARBLE])); b.box(0, y + h + 0.5, 0, 2.9, 0.4, 2.9, TRAV, 'fblrtd'); b.at(0, y + h + 0.9, 0, () => b.lathe([[0.95, 0], [0.95, 0.9], [0.5, 1.1]], n3(b, 9, 6, 4), MARBLE)) })
  b.at(0, y + h + 1.9, 0, () => { if (!L) return b.box(0, 0, 0, 0.9, 3, 0.6, BRONZE); b.at(0, 0, 0, () => K.figure(b, 'general', { stone: GILT, robe: BRONZE, cloak: 0x8a5a2c, metal: GILT, spear: near(b), fine: near(b) ? 1 : 0 }), 0, 1.5) })
}
// ---- The Septizodium: a stage front of columns, three storeys, water below. The street goes through its middle.
// Drawn for an opening of 5.1 m: two wings from x = 2.55 to 5.2, z +-1.65, and the upper storeys over the way.
function seven(b) {
  const L = b.level, x0 = 2.55, x1 = 5.2, zf = 1.65, st = [[0, 5.2], [5.2, 9.6], [9.6, 13.4]], cols = [0xc98d5c, 0x9a6f86, 0x7d9a7a]
  for (const s of SIDES) { b.box((s * (x0 + x1)) / 2, -1.5, 0, x1 - x0, 1.5 + st[0][1], 1.5, S.ivory, 'fblr') }
  st.forEach(([y0, y1], j) => {
    if (j) b.box(0, y0, 0, 2 * x1, y1 - y0, 1.2 - j * 0.1, j % 2 ? 0x9c4632 : S.ivory, 'fblr')
    stone(b, () => { b.box(0, y1 - 0.5, 0, 2 * x1 + 0.3, 0.5, 2 * zf + 0.1 - j * 0.3, MARBLE, 'fblrtd'); if (near(b)) b.frame([[0, y1 - 0.08], [0.16, y1 + 0.02]], -x1 - 0.15, x1 + 0.15, -zf - 0.05 + j * 0.15, zf + 0.05 - j * 0.15, TRAV, 99) })
    const h = y1 - y0 - 0.5, list = j ? [-4.9, -2.9, -1, 1, 2.9, 4.9] : [-4.9, -2.9, 2.9, 4.9], z = zf - 0.3 - j * 0.15
    for (const x of near(b) ? list : list.filter((q) => abs(q) > (L ? 2 : 4))) for (const s of SIDES) b.at(x, y0, s * z, () => (near(b) ? b.lathe([[0.27, 0], [0.21, 0.2], [0.17, h - 0.4], [0.29, h]], 6, [TRAV, cols[j], GILT]) : b.box(0, 0, 0, 0.36, h, 0.36, cols[j], s > 0 ? 'flr' : 'blr')))
    if (L && j) for (const s of SIDES) for (const x of near(b) ? [-1.95, 0, 1.95] : [0]) K.on(b, faceTo(0, (s * (1.2 - j * 0.1)) / 2, s > 0 ? 0 : pi), x, y0 + 0.2, 0, () => { b.box(0, 0.1, 0.02, 0.95, h - 1, 0.03, 0x4a5f66, 'f'); b.lathe([[0.26, 0], [0.18, 1.1], [0.24, 1.6], [0.08, 1.8]], 4, x ? S.ivory : GILT); b.blob(0, 2, 0.05, 0.14, 0.18, 0.15, S.ivory, 4) })
  })
  if (L) b.quad([-x0, st[0][1] - 0.5, -zf], [x0, st[0][1] - 0.5, -zf], [x0, st[0][1] - 0.5, zf], [-x0, st[0][1] - 0.5, zf], dim(TRAV, 0.75)) // (seen from under it)
  stone(b, () => b.box(0, 13.4, 0, 2 * x1 - 0.6, 0.7, 1.4, MARBLE))
  for (const s of SIDES) for (const f of SIDES) if (L) b.at((s * (x0 + x1)) / 2, 0, f * 0.76, () => { const m = faceTo(0, 0); pane(b, m, -0.7, 0.7, 0.8, 3.6, 0.02, 0x2f6f7c); stone(b, () => { b.box(0, 0, 0.4, 1.7, 0.7, 0.8, MARBLE, 'flr'); for (const [a, c, e, g] of [[-0.85, 0.85, 0.66, 0.8], [-0.85, -0.7, 0, 0.66], [0.7, 0.85, 0, 0.66]]) slab(b, a, c, e, g, 0.7, TRAV) }); slab(b, -0.7, 0.7, 0, 0.66, 0.6, WATER); mask(b, 0, 2, 0.03, 0.6, 0.22, 0.24) }, f > 0 ? 0 : pi)
}
// ---- The Three Lions, on its lot of 16 x 10: a red wall, three bronze heads under arches, a long trough, two columns.
function lions(b) {
  const L = b.level, w = 13, z0 = -3.6, z1 = -1.6, h = 5.4, m = faceTo(0, z1)
  stone(b, () => { b.box(0, -1.4, 0.3, 14.4, 1.65, 9, TRAV, 'fblrt'); if (L) b.box(0, 0.25, z1 + 0.05, w + 0.2, 0.9, 0.12, MARBLE, 'flrt') })
  b.box(0, 0.25, (z0 + z1) / 2, w, h, z1 - z0, 0xb0523a, 'fblr')
  stone(b, () => { b.frame(L ? [[0, h + 0.15], [0.25, h + 0.3, 0.75], [0.32, h + 0.6]] : [[0, h + 0.25], [0.3, h + 0.6]], -w / 2, w / 2, z0, z1, TRAV, 99); b.box(0, h + 0.6, (z0 + z1) / 2, w + 0.5, 0.02, z1 - z0 + 0.5, TRAV, 't') })
  trough(b, 10.4, z1, z1 + 3.4, 1.15, MARBLE)
  for (const x of [-3.6, 0, 3.6]) {
    const r = 1.25, sp = 3.25, n = n3(b, 8, 5, 3), P = (i, q, d) => { const a = (pi * i) / n; return m(x - cos(a) * q, sp + sin(a) * q, d) }
    pane(b, m, x - r, x + r, 1.2, sp, 0.03, 0x2f6f7c); for (let i = 0; i < n; i++) { b.tri(m(x, sp, 0.03), P(i + 1, r, 0.03), P(i, r, 0.03), 0x2f6f7c); if (L) { b.quad(P(i, r, 0.13), P(i + 1, r, 0.13), P(i + 1, r + 0.34, 0.13), P(i, r + 0.34, 0.13), i % 2 ? MARBLE : GILT); b.quad(P(i, r, 0.03), P(i + 1, r, 0.03), P(i + 1, r, 0.13), P(i, r, 0.13), dim(MARBLE, 0.7)) } }
    if (L) for (const s of SIDES) pane(b, m, x + s * (r + 0.17) - 0.17, x + s * (r + 0.17) + 0.17, 1.2, sp, 0.13, MARBLE)
    b.at(x, 3, z1, () => { // the lion
      const q = n3(b, 10, 6, 4); flat(b, () => b.lathe([[0.95, 0.05], [0.88, 0.3], [0.6, 0.5], [0, 0.6]], q, [0x8a5a2c, 0x9c6a30, BRONZE])); if (near(b)) for (let i = 0; i < 12; i++) { const a = (tau * i) / 12; b.tri([sin(a - 0.24) * 0.8, cos(a - 0.24) * 0.8, 0.3], [sin(a + 0.24) * 0.8, cos(a + 0.24) * 0.8, 0.3], [sin(a) * 1.16, cos(a) * 1.16, 0.12], i % 2 ? 0x8a5a2c : BRONZE) }
      if (!L) return; b.blob(0, -0.02, 0.62, 0.42, 0.44, 0.34, GILT, near(b) ? 7 : 5); b.box(0, -0.36, 0.82, 0.42, 0.3, 0.34, GILT); if (near(b)) { for (const s of SIDES) { b.box(s * 0.2, 0.08, 0.92, 0.12, 0.1, 0.06, DARK, 'f'); b.blob(s * 0.46, 0.46, 0.42, 0.16, 0.18, 0.1, GILT, 5) } b.box(0, -0.02, 0.98, 0.16, 0.12, 0.08, DARK, 'ft') }
    })
    fall(b, x, 2.72, z1 + 0.98, 1.05, 0.75, 0.12); ripple(b, x, 1.05, z1 + 1.75, 0.45)
  }
  for (const s of SIDES) b.at(s * 6.3, 0.25, 0.6, () => { stone(b, () => { b.box(0, 0, 0, 1, 0.5, 1, TRAV); b.at(0, 0.5, 0, () => b.lathe(L ? [[0.42, 0], [0.42, 0.2], [0.33, 0.3], [0.27, 3.5], [0.45, 3.85], [0.45, 4]] : [[0.36, 0], [0.3, 4]], n3(b, 9, 6, 4), [TRAV, TRAV, 0xc98d5c, GILT, TRAV])) }); b.blob(0, 4.95, 0, 0.42, 0.48, 0.42, BRONZE, n3(b, 7, 5, 4)) })
}
export default {
  id: 'kit-fountains', kind: 'grand', name: 'Fountains, water houses and columns',
  pieces: Object.fromEntries(Object.entries({ meta, castle, 'top-tiles': tops.tiles, 'top-arches': tops.arches, 'top-vault': tops.vault, nymph, drain, spring, 'bath-dome': (b) => bath(b, 'dome'), 'bath-hall': (b) => bath(b, 'hall'), colossus, gnomon, meridian, marcus, seven, lions }).map(([k, draw]) => ['fount-' + k, { draw }])),
}
