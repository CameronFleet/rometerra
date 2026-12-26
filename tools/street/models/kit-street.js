// What stands about in the streets and squares: market stalls, the bankers' table at the Forum, statues on their blocks, street
// fountains, shrines at the crossroads, altars, boundary stones, banners, and the places where Lucius works (kiln, oven, forge, loom
// and others). Where each stands: kit-street.js. Metres, y = 0 the ground, +z the front. Known and guessed: FACTS.md, "In the streets".
import * as K from '../kit/forum.js'
import { STONE as S, figure, pedestal, letters, lyingLion, faceTo, pane } from '../kit/forum.js'
import { P, C, dim, pi, lamp, fleck, amphora, sack, rope, awning, hipped, slope } from '../kit/parts.js'
import { brazier, garland, hanging } from '../kit/kit.js'
import { models as Q } from '../kit/props.js'
const tau = 2 * pi, both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i), { sin, cos, abs, floor, max, min } = Math
const near = (b) => b.level === 2, n3 = (b, a, c, e) => (near(b) ? a : b.level ? c : e)
const BOARD = 0xb98a58, OAK = 0x6d3c24, BASKET = 0xc99b58, SILVER = [0.86, 0.9, 0.92], SILVER2 = [0.62, 0.68, 0.74], TIN = 0x9aa3a6, GILT = 0xe0a552, BRONZE = 0x9a6a30, COPPER = 0xc8683a, MARBLE = [1.1, 1.05, 0.86], TUFA = 0xb79a72, TUFA2 = 0x9c805c, WATER = 0x4fb3c4, FOAM = 0xd6f3f2, INK = 0x3a2820, PAINT = 0x1f5b66, WINE = 0x7c2320
// ---------------------------------------------------------------- goods and small parts
// A fruit that lies on others: its under side is never seen.
const ball = (b, x, y, z, r, c) => b.at(x, y, z, () => b.lathe([[r * 0.86, -r * 0.45], [r * 0.9, r * 0.35], [0, r * 0.95]], 5, c), x * 9)
const top = (b, x, y, z, r, c, n = 7) => b.at(x, y, z, () => b.lathe([[r, 0], [0, 0.01]], n, c))
function basket(b, x, y, z, r = 0.3, h = 0.24, fill = null, lump = 0.07) { // wicker: two bands, a rolled rim, what lies in it heaped up
  b.at(x, y, z, () => {
    const n = n3(b, 9, 5, 4)
    b.lathe(near(b) ? [[r * 0.72, 0], [r * 0.86, h * 0.45], [r * 0.9, h * 0.5], [r, h * 0.94], [r * 1.06, h], [r * 0.9, h]] : [[r * 0.72, 0], [r, h]], n, near(b) ? [BASKET, 0x9a6f38, BASKET, 0xdcb272, 0x9a6f38] : BASKET)
    if (!fill) return top(b, 0, h - 0.03, 0, r * 0.92, 0x6b4524, n)
    if (!near(b)) return b.at(0, h - 0.02, 0, () => b.lathe([[r * 0.92, 0], [0, 0.12]], n, Array.isArray(fill[0]) || fill.length === undefined ? fill : fill[0]))
    top(b, 0, h - 0.02, 0, r * 0.92, dim(fill[0], 0.6), n)
    for (const [k, R] of [[5, 0.62], [1, 0]]) for (const i of range(k)) { const a = (i / k) * tau + r * 9; ball(b, sin(a) * r * R, h + (R ? 0.02 : 0.08), cos(a) * r * R, lump, b.jit(fill[i % fill.length], 0.1)) }
  })
}
function tray(b, x, y, z, w, d, fill, lump = 0.08, tilt = 0.16) { // a shallow wooden tray, tilted to the buyer, fruit in rows
  b.at(x, y, z, () => {
    if (!near(b)) return b.box(0, 0, 0, w, 0.16, d, b.level ? dim(fill[0], 0.92) : fill[0], 'flrt')
    b.box(0, 0, 0, w, 0.05, d, BOARD, 't'); for (const s of both) { b.box(s * (w / 2), 0, 0, 0.04, 0.13, d + 0.04, 0x8a5a34, 'fblrt'); b.box(0, 0, s * (d / 2), w, 0.13, 0.04, 0x8a5a34, 'fbt') }
    const m = max(2, floor(w / (lump * 2.1))), k = max(2, floor(d / (lump * 2.1)))
    for (const i of range(m)) for (const j of range(k)) ball(b, -w / 2 + (w * (i + 0.5)) / m, 0.07 + lump * 0.6, -d / 2 + (d * (j + 0.5)) / k, lump, b.jit(fill[(i * 2 + j) % fill.length], 0.12))
  }, 0, 1, tilt)
}
const jug = (b, x, y, z, s, c, handle = true) => b.at(x, y, z, () => { b.lathe([[0.09, 0], [0.17, 0.12], [0.16, 0.24], [0.07, 0.36], [0.07, 0.42], [0.11, 0.46]], n3(b, 7, 4, 3), c); if (handle && near(b)) { b.limb([0.08, 0.42, 0], [0.2, 0.38, 0], 0.018, 0.018, c, 3, false); b.limb([0.2, 0.38, 0], [0.16, 0.2, 0], 0.018, 0.018, c, 3, false) } }, x * 9, s)
const dish = (b, x, y, z, r, c, up = 0) => b.at(x, y, z, () => b.both(() => b.lathe(near(b) ? [[r * 0.35, 0], [r * 0.8, 0.02], [r, 0.07], [r * 0.7, 0.04], [0, 0.035]] : [[r, 0.03], [0, 0.03]], n3(b, 9, 5, 4), c)), 0, 1, up)
const cup = (b, x, y, z, s, c) => b.at(x, y, z, () => { b.lathe([[0.055, 0], [0.018, 0.03], [0.02, 0.07], [0.085, 0.1], [0.095, 0.19], [0.075, 0.19], [0, 0.12]], 7, c); for (const e of both) b.limb([e * 0.09, 0.17, 0], [e * 0.12, 0.11, 0], 0.012, 0.012, c, 3, false) }, x * 7, s)
function balance(b, x, y, z, s = 1) { // a small pair of scales on a stand
  b.at(x, y, z, () => {
    b.lathe([[0.12, 0], [0.11, 0.03], [0.022, 0.06], [0.018, 0.66], [0, 0.7]], n3(b, 6, 4, 3), BRONZE); if (!b.level) return
    b.limb([-0.32, 0.62, 0], [0.32, 0.64, 0], 0.014, 0.014, BRONZE, 3)
    for (const e of both) { const Y = 0.63 + e * 0.01; if (near(b)) for (const k of range(3)) { const a = (k * tau) / 3; b.both(() => b.tri([e * 0.31, Y, 0], [e * 0.31 + sin(a) * 0.1, Y - 0.3, cos(a) * 0.1], [e * 0.31 + sin(a) * 0.1 + 0.008, Y - 0.3, cos(a) * 0.1], 0x6a4520)) } dish(b, e * 0.31, Y - 0.34, 0, 0.12, GILT) }
  }, 0, s)
}
const coins = (b, x, y, z, n, c, r = 0.045) => b.at(x, y, z, () => b.lathe([[r, 0], [r, 0.018 * n], [0, 0.018 * n + 0.003]], n3(b, 7, 4, 3), c))
function drape(b, x0, x1, y0, y1, z, c, folds = 8, s = 1) { // cloth hanging in folds, seen from both sides
  if (!b.level) return b.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], c)
  const n = near(b) ? folds : max(2, folds >> 1), U = (i) => x0 + ((x1 - x0) * i) / n, o = (i, k) => z + s * (i % 2 ? 0.07 : 0) * k, hem = (i) => y0 + (i % 2 ? 0 : 0.05)
  b.both(() => { for (const i of range(n)) { b.quad([U(i), hem(i), o(i, 1)], [U(i + 1), hem(i + 1), o(i + 1, 1)], [U(i + 1), y1, o(i + 1, 0.25)], [U(i), y1, o(i, 0.25)], i % 2 ? c : dim(c, 0.86)); if (near(b)) b.quad([U(i), hem(i) - 0.05, o(i, 1.1)], [U(i + 1), hem(i + 1) - 0.05, o(i + 1, 1.1)], [U(i + 1), hem(i + 1), o(i + 1, 1)], [U(i), hem(i), o(i, 1)], GILT) } })
}
// ---------------------------------------------------------------- stalls: 4.2 wide, 3 deep; the keeper stands behind the board at z = -0.35
function counter(b, w, { cloth = null, y = 0.92, z = 0.85, d = 0.95 } = {}) { // boards on two trestles, seen under unless a cloth hangs before them
  if (!b.level) { b.box(0, 0, z, w, y, d, cloth || 0x8a5a34, 'fblr'); return b.box(0, y, z, w + 0.1, 0.08, d + 0.1, BOARD, 'fblrt') }
  const n = near(b) ? 4 : 1; for (const i of range(n)) b.box(0, y - 0.07, z - d / 2 + (d * (i + 0.5)) / n, w - (i % 2) * 0.07, 0.07, d / n - (near(b) ? 0.02 : 0), b.jit(BOARD, 0.09), 'fblrtd')
  for (const s of both) { const x = s * (w / 2 - 0.45); for (const e of both) b.limb([x, 0, z + e * d * 0.44], [x, y - 0.07, z + e * 0.12], 0.05, 0.045, OAK, 4, false); if (near(b)) b.box(x, 0.32, z, 0.05, 0.07, d * 0.62, OAK, 'lrt') }
  if (near(b)) b.box(0, 0.36, z, w - 0.9, 0.06, 0.06, OAK, 'fbt')
  if (cloth) drape(b, -w / 2 + 0.02, w / 2 - 0.02, 0.3, y + 0.004, z + d / 2 + 0.01, cloth, 14)
}
const poles = (b, w, z0, z1, h0, h1, r = 0.055) => { for (const s of both) { b.limb([s * w, 0, z0], [s * w, h0, z0], r, r * 0.85, OAK, n3(b, 6, 4, 3), false); b.limb([s * w, 0, z1], [s * w, h1, z1], r, r * 0.85, OAK, n3(b, 6, 4, 3), false) } }
// The cloth overhead sags between its poles and hangs over the front in scallops.
function canvas(b, w, z0, z1, y0, y1, colours, { strips = 8, sag = 0.16, lip = 0.32, tie = true } = {}) {
  const X = w / 2, n = n3(b, strips, strips, 2), m = n3(b, 4, 2, 1), y = (u, t) => y0 + (y1 - y0) * t - sag * sin(t * pi) * (0.55 + 0.45 * sin(u * pi)) - 0.05 * sin(u * pi)
  b.sway(0.05, () => b.both(() => { for (const i of range(n)) { const a = i / n, c = (i + 1) / n, k = colours[i % colours.length], pt = (u, t) => [-X + w * u, y(u, t), z0 + (z1 - z0) * t]
    for (const j of range(m)) b.quad(pt(a, (j + 1) / m), pt(c, (j + 1) / m), pt(c, j / m), pt(a, j / m), k)
    const p = pt(a, 1), q = pt(c, 1), h = (p[1] + q[1]) / 2 - lip
    if (b.level) b.quad([p[0], h + 0.06, z1 + 0.04], [q[0], h + 0.06, z1 + 0.04], q, p, dim(k, 0.94)); if (near(b)) b.tri([p[0], h + 0.06, z1 + 0.04], [(p[0] + q[0]) / 2, h - 0.08, z1 + 0.05], [q[0], h + 0.06, z1 + 0.04], dim(k, 0.9)) } }))
  if (!b.level) return
  b.limb([-X - 0.12, y0 - 0.02, z0], [X + 0.12, y0 - 0.02, z0], 0.04, 0.04, OAK, 4); b.limb([-X - 0.12, y1 - 0.03, z1], [X + 0.12, y1 - 0.03, z1], 0.04, 0.04, OAK, 4)
  if (tie && near(b)) for (const s of both) { b.limb([s * X, y0 - 0.04, z0], [s * X, y1 - 0.04, z1], 0.03, 0.03, OAK, 4); b.limb([s * X, y1 - 0.5, z1], [s * (X - 0.42), y1 - 0.05, z1], 0.026, 0.026, OAK, 3) }
}
// A cloth over a ridge pole, falling to both sides.
function tent(b, w, z0, z1, ye, yr, colours) {
  const zm = (z0 + z1) / 2, X = w / 2 + 0.12, n = n3(b, 8, 4, 2)
  b.sway(0.04, () => b.both(() => { for (const [z, s] of [[z0, -1], [z1, 1]]) for (const i of range(n)) { const u = (k) => -X + (2 * X * k) / n, k = colours[(i + (s > 0 ? 0 : 1)) % colours.length], h = (yr + ye) / 2 - 0.12; b.quad([u(i), h, (zm + z) / 2], [u(i + 1), h, (zm + z) / 2], [u(i + 1), yr, zm], [u(i), yr, zm], k); b.quad([u(i), ye, z], [u(i + 1), ye, z], [u(i + 1), h, (zm + z) / 2], [u(i), h, (zm + z) / 2], dim(k, 0.95)); if (near(b)) b.quad([u(i), ye - 0.24, z + s * 0.03], [u(i + 1), ye - 0.24, z + s * 0.03], [u(i + 1), ye, z], [u(i), ye, z], GILT === k ? WINE : dim(k, 0.85)) } }))
  if (b.level) { b.limb([-X - 0.15, yr + 0.01, zm], [X + 0.15, yr + 0.01, zm], 0.045, 0.045, OAK, 4); for (const s of both) for (const z of [z0, z1]) b.limb([s * w / 2, ye - 0.03, z], [s * w / 2, yr, zm], 0.032, 0.032, OAK, 3, false) }
}
// Reed mats on a light frame.
function mats(b, w, z0, z1, y0, y1) {
  const n = n3(b, 12, 5, 2), X = w / 2 + 0.2
  b.both(() => { for (const i of range(n)) { const a = -X + (2 * X * i) / n, c = -X + (2 * X * (i + 1)) / n, o = near(b) ? (i % 2) * 0.035 : 0, e = near(b) ? fleck(i, 3) * 0.2 : 0; b.quad([a, y1 + o - e * 0.1, z1 + e], [c, y1 + o - e * 0.1, z1 + e], [c, y0 + o, z0], [a, y0 + o, z0], [0xcdb06a, 0xb8984f, 0xd9bf7e][i % 3]) } })
  if (b.level) for (const t of [0.04, 0.5, 0.94]) b.limb([-X, y0 + (y1 - y0) * t - 0.05, z0 + (z1 - z0) * t], [X, y0 + (y1 - y0) * t - 0.05, z0 + (z1 - z0) * t], 0.035, 0.035, OAK, 3)
}
const board = (b, text, c = WINE) => { // a painted name board: a banner between the front poles
  b.box(0, 2.62, 1.36, 2.9, 0.46, 0.06, c, 'fblrtd'); if (near(b)) { for (const y of [2.6, 3.06]) b.box(0, y, 1.37, 3, 0.05, 0.09, GILT, 'fblrtd'); letters(b, (u, v, h) => [u, v, 1.395 + h], text, 0, 2.7, 0.27, 2.5, { color: GILT, h: 0.012, out: 0 }) } }
const stalls = {
  fruit(b) { // figs, pears, pomegranates, apples; nuts and dates in baskets
    poles(b, 2, -1.25, 1.15, 2.95, 2.45); canvas(b, 4.2, -1.3, 1.45, 2.98, 2.45, [0xb0301f, P.linen]); counter(b, 3.9, {})
    for (const [i, f] of [[0x6d3b5a, 0x7f4a52], [0xc3c04a, 0xb0b03e, 0xd2b24e], [0xb6362a, 0xc9502e], [0xd9972e, 0xc8792a]].entries()) tray(b, -1.42 + i * 0.95, 0.93, 0.85, 0.82, 0.8, f, i === 2 ? 0.105 : 0.085)
    for (const [x, z, f] of [[-1.55, 1.55, [0x8c5f34, 0x7a4e2a]], [-0.85, 1.62, [0x5a2f22, 0x6e3a26]], [1.5, 1.58, [0x7f9a48, 0x93aa52]]]) basket(b, x, 0, z, 0.32, 0.34, f, 0.075)
    if (near(b)) { for (const s of both) for (const i of range(5)) b.blob(s * 1.72, 2.12 - i * 0.12, 1.1 + (i % 2) * 0.05, 0.07 - i * 0.006, 0.07, 0.07, b.jit(0x5b2f52, 0.1), 5); garland(b, 0, 0, 0, [P.leaf], 1) }
    basket(b, -1.5, 0, -1.05, 0.36, 0.42, [0xb6362a, 0xc9502e], 0.09); basket(b, -0.7, 0, -1.1, 0.32, 0.36)
  },
  fish(b) { // on fig leaves over wet stone, a tub with eels, a cleaver and its block
    poles(b, 2, -1.2, 1.1, 2.7, 2.9); tent(b, 4, -1.35, 1.3, 2.35, 3.05, [0x2b7280, P.linen]); counter(b, 3.9, { y: 0.9 }); b.box(-0.35, 0.9, 0.85, 3, 0.09, 0.9, MARBLE, 'fblrt')
    if (b.level) for (const i of range(near(b) ? 15 : 5)) b.at(-1.6 + (near(b) ? i % 5 : i) * 0.55, 1.02, near(b) ? 0.56 + floor(i / 5) * 0.29 : 0.85, () => { const k = [[0x9fb8bf, 0.24], [0xd98a72, 0.2], [0xc7cfc6, 0.26]][near(b) ? floor(i / 5) : i % 3], l = k[1]; b.blob(0, 0, 0, 0.075, 0.055, l, b.jit(k[0], 0.08), 6); if (near(b)) { b.both(() => b.tri([0, 0, -l * 0.85], [0.1, 0, -l * 1.5], [-0.1, 0, -l * 1.5], dim(k[0], 0.8))); b.box(0.045, 0.02, l * 0.62, 0.02, 0.02, 0.02, INK, 'fblrt') } }, 0.25 + (fleck(i, 2) - 0.5) * 0.5)
    if (near(b)) for (const i of range(9)) b.at(-1.65 + i * 0.33, 0.995, 1.28, () => b.both(() => b.quad([-0.17, 0, -0.05], [0, -0.08, 0.16], [0.17, 0, -0.05], [0, 0.01, -0.2], b.jit(0x5f7f3a, 0.15))), i)
    b.box(1.5, 0.9, 0.85, 0.62, 0.2, 0.6, 0x9a6238, 'fblrt'); if (near(b)) b.at(1.5, 1.12, 0.9, () => { b.box(0, 0, 0, 0.3, 0.02, 0.16, SILVER2, 'fblrt'); b.limb([0.15, 0.01, 0.05], [0.33, 0.03, 0.05], 0.022, 0.02, OAK, 4) }, 0.4)
    b.at(-1.45, 0, 1.75, () => { b.lathe([[0.42, 0], [0.46, 0.46], [0.4, 0.46], [0.4, 0.38], [0, 0.38]], n3(b, 10, 6, 4), [0x8a5a34, 0x9a6238, OAK, WATER]); if (near(b)) for (const y of [0.1, 0.34]) b.lathe([[0.43 + y * 0.09, y], [0.45 + y * 0.09, y + 0.05]], 10, 0x4a4744) })
    basket(b, 1.4, 0, 1.68, 0.36, 0.28, [0x5a5560, 0x3f4450], 0.075); b.at(1.95, 2.3, 0.2, () => {}, 0)
  },
  cloth(b) { // rolled and folded cloth, a tunic on a rod, wool in hanks
    poles(b, 2, -1.25, 1.15, 2.95, 2.5); canvas(b, 4.2, -1.3, 1.4, 2.98, 2.5, [0xe0a13a, 0xd18a2c], { strips: 6 }); counter(b, 3.9, { cloth: 0x7a3560 })
    const c = [0xb0301f, P.linen, 0x2b8290, 0xe0a13a, 0x7a3560, 0x6f8a3c, 0x1f4c66]
    for (const i of range(near(b) ? 7 : 4)) { const x = -1.65 + i * (near(b) ? 0.42 : 0.72); for (const j of range(near(b) ? 2 + (i % 2) : 1)) b.box(x, 0.92 + j * 0.13, 0.7, 0.38, near(b) ? 0.12 : 0.3, 0.52, b.jit(c[(i * 2 + j * 3) % 7], 0.04), 'fblrt') }
    if (b.level) for (const i of range(4)) b.limb([1.5, 1 + (i > 2 ? 0.17 : 0), 0.45 + (i % 3) * 0.2 + (i > 2 ? 0.1 : 0)], [0.95 - 0.35 * (i % 2) + 0.35, 1 + (i > 2 ? 0.17 : 0), 0.45 + (i % 3) * 0.2 + (i > 2 ? 0.1 : 0)], 0.1, 0.1, c[(i * 3 + 1) % 7], n3(b, 7, 4, 3))
    b.sway(0.05, () => { for (const [x, k, w] of [[-1.35, 0x2b8290, 0.8], [-0.35, 0xb0301f, 0.7], [0.6, P.linen, 0.76], [1.45, 0x6f8a3c, 0.6]]) drape(b, x - w / 2, x + w / 2, 1.05 + 0.2 * fleck(x), 2.72, -1.22, k, 5) })
    if (near(b)) { b.at(1.98, 1.35, 1.2, () => { b.limb([-0.42, 0.8, 0], [0.42, 0.8, 0], 0.02, 0.02, OAK, 3); b.both(() => { b.quad([-0.2, 0, 0], [0.2, 0, 0], [0.2, 0.8, 0], [-0.2, 0.8, 0], P.linen); for (const s of both) { b.quad([s * 0.2, 0.52, 0], [s * 0.4, 0.5, 0.02], [s * 0.4, 0.8, 0], [s * 0.2, 0.8, 0], P.linen); b.quad([s * 0.09 - 0.025, 0, 0.012], [s * 0.09 + 0.025, 0, 0.012], [s * 0.09 + 0.025, 0.8, 0.012], [s * 0.09 - 0.025, 0.8, 0.012], 0x7a3560) } }) }, 0.5); for (const i of range(4)) b.blob(-1.7 + i * 0.3, 0.12, 1.65 + (i % 2) * 0.12, 0.15, 0.13, 0.15, [P.linen, 0xd8b98a, 0x8a6a4a, P.linen][i], 6) }
  },
  bread(b) { // round loaves cut in eight, as they were found at Pompeii, stacked; a pan of flat cakes
    poles(b, 1.95, -1.2, 1.1, 2.85, 2.4); mats(b, 3.9, -1.35, 1.6, 2.9, 2.4); counter(b, 3.8, {})
    const loaf = (x, y, z, r = 0.19) => b.at(x, y, z, () => { b.lathe([[r * 0.82, 0], [r, r * 0.3], [r * 0.86, r * 0.62], [0, r * 0.74]], n3(b, 8, 5, 4), b.jit(0xc98a42, 0.12)); if (near(b)) for (const i of range(4)) { const a = (i / 4) * pi; b.box(0, r * 0.7, 0, r * 1.05, 0.012, 0.02, 0x7a4a20, 't', a) } }, x * 5)
    if (b.level) for (const i of range(near(b) ? 6 : 3)) for (const j of range(near(b) ? 2 : 1)) { const x = -1.6 + i * (near(b) ? 0.44 : 0.9), z = 0.62 + j * 0.44; loaf(x, 0.92, z); if (near(b)) { loaf(x + 0.02, 1.06, z); if ((i + j) % 2) loaf(x, 1.2, z) } }
    dish(b, 1.4, 0.93, 0.85, 0.34, BRONZE); if (near(b)) for (const i of range(6)) { const a = i * 1.05; b.at(1.4 + sin(a) * 0.17, 0.98, 0.85 + cos(a) * 0.17, () => b.lathe([[0.09, 0], [0.09, 0.03], [0, 0.04]], 6, b.jit(0xe0b060, 0.1))) }
    for (const y of [1.45, 1.95]) { b.box(0, y, -1.1, 3.6, 0.05, 0.4, BOARD, 'fblrtd'); if (near(b)) for (const i of range(7)) loaf(-1.5 + i * 0.5, y + 0.05, -1.1, 0.17) }
    basket(b, -1.5, 0, 1.62, 0.36, 0.4, [0xc98a42, 0xb87a36], 0.13); sack(b, 1.45, 0, -1, 0.4, 1, 0xdcc08c); sack(b, 1.5, 0.38, -0.98, 1.2, 0.9, 0xd2b27c)
  },
  pots(b) { // red table ware, lamps, cooking pots, wine jars leaning at the side
    poles(b, 2, -1.25, 1.15, 2.7, 2.7); tent(b, 4.05, -1.35, 1.3, 2.4, 3.1, [0x8d5a2e, 0xc99b58]); counter(b, 3.9, {})
    if (b.level) for (const i of range(near(b) ? 5 : 3)) { const x = -1.6 + i * (near(b) ? 0.36 : 0.6); for (const j of range(near(b) ? 3 : 1)) dish(b, x, 0.93 + j * 0.05, 0.66, 0.16 - (i % 2) * 0.02, 0xb0432a); if (near(b)) cup(b, x, 0.93, 1.12, 0.95, 0xb0432a) }
    for (const i of range(b.level ? 4 : 0)) jug(b, 0.35 + i * 0.4, 0.93, 0.68 + (i % 2) * 0.14, 0.9 + 0.15 * (i % 2), [0xc76a3e, 0x5a4a42, 0xdc9a68, 0xb0432a][i])
    if (near(b)) for (const i of range(6)) b.at(0.3 + i * 0.27, 0.93, 1.16, () => { b.lathe([[0.05, 0], [0.075, 0.03], [0.03, 0.05], [0, 0.045]], 6, 0xdc9a68); b.limb([0, 0.03, 0.05], [0, 0.035, 0.12], 0.025, 0.018, 0xdc9a68, 3) }, 0.4)
    for (const y of [1.5, 2]) { b.box(0, y, -1.1, 3.7, 0.05, 0.4, BOARD, 'fblrtd'); if (b.level) for (const i of range(near(b) ? 7 : 4)) jug(b, -1.55 + i * (near(b) ? 0.52 : 1), y + 0.05, -1.1, 0.8 + 0.2 * fleck(i, y), [0xc76a3e, 0x5a4a42, 0xdc9a68][(i + (y > 1.6 ? 1 : 0)) % 3], false) }
    if (b.level) for (const i of range(4)) amphora(b, -1.7 + i * 0.4, 0, 1.62 + (i % 2) * 0.12, 0.85, [P.clay, P.clayPale][i % 2], (fleck(i) - 0.5) * 0.2, i)
    b.at(1.4, 0, 1.68, () => b.lathe([[0.2, 0], [0.4, 0.3], [0.38, 0.56], [0.26, 0.66], [0.32, 0.72], [0.22, 0.72], [0, 0.6]], n3(b, 9, 6, 4), [0x5a4a42, 0x6a564a, 0x5a4a42, 0x6a564a, 0x4a3a34, INK]))
  },
  spice(b) { // seeds, beans and dried herbs in open sacks and bowls, a steelyard on a hook
    poles(b, 2, -1.25, 1.15, 2.95, 2.5); canvas(b, 4.2, -1.3, 1.45, 2.98, 2.5, [0x6f8a3c, P.linen, 0x5f7a34, P.linen]); counter(b, 3.9, { cloth: 0xb5562c })
    const c = [0xc8a24a, 0x6e4a2c, 0xa33a22, 0x8a9a4a, 0x3f2f28, 0xd8c08a, 0xb87a36, 0x7a5a3a]
    if (b.level) for (const i of range(near(b) ? 8 : 4)) b.at(-1.62 + (i % (near(b) ? 4 : 4)) * 0.78, 0.93, near(b) ? 0.62 + floor(i / 4) * 0.46 : 0.85, () => { b.lathe([[0.14, 0], [0.23, 0.12], [0.2, 0.12], [0, 0.22]], n3(b, 8, 5, 4), [0x9a6238, 0x7a4a2c, c[i]]) })
    for (const i of range(4)) b.at(-1.55 + i * 0.68, 0, 1.66, () => { b.lathe([[0.24, 0], [0.3, 0.26], [0.27, 0.46], [0.31, 0.52], [0.25, 0.52], [0, 0.62]], n3(b, 8, 5, 4), [P.sack, 0xcfa86c, P.sack, 0xe3c48e, c[(i * 3 + 1) % 8], c[(i * 3 + 1) % 8]]) })
    if (near(b)) { for (const i of range(7)) b.at(-1.7 + i * 0.56, 2.42, -1.15, () => { for (const k of range(4)) b.limb([0, 0, 0], [(k - 1.5) * 0.08, -0.42, (k % 2) * 0.06], 0.012, 0.045, b.jit([0x7f8a4a, 0x9a8a4a, 0x8a6a8a][i % 3], 0.1), 3) }); b.at(1.6, 2.35, 1.12, () => { b.limb([0, 0, 0], [0, -0.35, 0], 0.012, 0.012, P.iron, 3); b.limb([-0.16, -0.33, 0], [0.55, -0.4, 0], 0.016, 0.012, BRONZE, 4); b.blob(0.3, -0.5, 0, 0.05, 0.07, 0.05, BRONZE, 5); b.limb([-0.14, -0.34, 0], [-0.14, -0.8, 0], 0.008, 0.008, P.iron, 3); dish(b, -0.14, -0.84, 0, 0.16, GILT) }) }
    sack(b, -1.4, 0, -1.05, 0.2, 1); sack(b, -0.6, 0, -1.08, 0.1, 1, 0xcfa86c); sack(b, -1, 0.38, -1.05, 0.3, 0.95)
  },
  bronze(b) { // cauldrons, jugs, buckets and ladles; pans hang from the beam
    poles(b, 2, -1.25, 1.15, 2.95, 2.55); canvas(b, 4.2, -1.3, 1.4, 2.98, 2.55, [0x1f4c66, 0x2b6280], { strips: 6 }); counter(b, 3.9, {})
    if (b.level) { for (const i of range(4)) jug(b, -1.6 + i * 0.44, 0.93, 0.66 + (i % 2) * 0.1, 1.15 - 0.1 * (i % 2), [BRONZE, COPPER, GILT, BRONZE][i]); for (const i of range(near(b) ? 4 : 2)) dish(b, -1.45 + i * 0.5, 0.93, 1.12, 0.17, [GILT, COPPER][i % 2]); for (const [x, r] of [[0.5, 0.24], [1.08, 0.3], [1.65, 0.2]]) b.at(x, 0.93, 0.82, () => { b.lathe([[r * 0.5, 0], [r, r * 0.7], [r * 0.9, r * 1.4], [r * 1.05, r * 1.5], [r * 0.85, r * 1.5], [0, r * 0.8]], n3(b, 9, 5, 4), [COPPER, BRONZE, COPPER, GILT, 0x6a4520, 0x5a3a1c]); if (near(b)) for (const k of range(5)) { const a = (k / 5) * pi, e = ((k + 1) / 5) * pi; b.limb([cos(a) * r, r * 1.45 + sin(a) * r * 0.8, 0], [cos(e) * r, r * 1.45 + sin(e) * r * 0.8, 0], 0.014, 0.014, P.iron, 3, false) } }) }
    if (near(b)) for (const i of range(8)) { const x = -1.75 + i * 0.5, l = 0.32 + 0.16 * (i % 3); b.limb([x, 2.42, 1.16], [x, 2.42 - l, 1.16], 0.012, 0.012, BRONZE, 3); b.at(x, 2.42 - l - 0.1, 1.16, () => b.both(() => b.lathe([[0, 0], [0.09, 0.02], [0.12 - 0.02 * (i % 2), 0.06]], 8, [BRONZE, i % 2 ? COPPER : GILT])), 0, 1, pi / 2) }
    b.at(-1.35, 0, 1.68, () => { b.lathe([[0.18, 0.16], [0.36, 0.36], [0.33, 0.62], [0.38, 0.68], [0.3, 0.68], [0, 0.4]], n3(b, 10, 6, 4), [BRONZE, COPPER, BRONZE, GILT, 0x6a4520, 0x5a3a1c]); if (b.level) for (const k of range(3)) { const a = (k * tau) / 3; b.limb([sin(a) * 0.2, 0.2, cos(a) * 0.2], [sin(a) * 0.32, 0, cos(a) * 0.32], 0.03, 0.03, BRONZE, 3, false) } })
    for (const i of range(3)) b.box(0.9 + i * 0.05, i * 0.1, 1.66 - i * 0.03, 0.9 - i * 0.12, 0.1, 0.34, i % 2 ? BRONZE : COPPER, 'fblrt', 0.1 * i)
  },
  silver(b) { // two-handled cups, dishes set up on their edge, jugs, spoons; a pair of scales and a tray with coin
    poles(b, 2, -1.25, 1.15, 2.95, 2.6); canvas(b, 4.2, -1.3, 1.4, 2.98, 2.6, [0x1f5b66, P.linen]); counter(b, 3.9, { cloth: WINE })
    silverOn(b)
  },
}
function silverOn(b) {
  if (!b.level) return b.box(0, 0.98, 0.8, 3, 0.25, 0.4, SILVER, 'fblrt')
  b.box(-0.6, 0.92, 0.62, 2.4, 0.16, 0.34, 0x5a1f2c, 'fblrt') // a step covered in cloth
  for (const i of range(near(b) ? 6 : 3)) { const x = -1.6 + i * (near(b) ? 0.4 : 0.8); i % 3 === 1 ? jug(b, x, 1.08, 0.62, 0.85, SILVER) : cup(b, x, 1.08, 0.62, 1.35, i % 2 ? SILVER : GILT) }
  for (const i of range(near(b) ? 5 : 2)) dish(b, -1.55 + i * (near(b) ? 0.46 : 1), 0.94, 1.02, 0.18, i % 2 ? SILVER2 : SILVER)
  if (near(b)) { for (const i of range(4)) b.at(-1.4 + i * 0.52, 1.36, -1.08, () => b.lathe([[0.26, 0], [0.24, 0.03], [0.1, 0.05], [0, 0.07]], 10, [SILVER2, SILVER, GILT]), 0, 1, pi / 2 - 0.2); for (const i of range(5)) b.limb([0.35 + i * 0.09, 0.94, 1.08], [0.38 + i * 0.09, 0.94, 1.27], 0.01, 0.022, SILVER, 3) }
  b.box(0, 1.05, -1.1, 3.6, 0.06, 0.36, BOARD, 'fblrtd')
  balance(b, 0.78, 0.93, 0.8, 1.05)
  b.box(1.45, 0.93, 0.95, 0.72, 0.05, 0.5, OAK, 'fblrt'); if (near(b)) for (const s of both) { b.box(1.45 + s * 0.35, 0.93, 0.95, 0.03, 0.1, 0.52, OAK, 'fblrt'); b.box(1.45, 0.93, 0.95 + s * 0.25, 0.72, 0.1, 0.03, OAK, 'fbt') }
  for (const i of range(near(b) ? 11 : 4)) coins(b, 1.2 + (i % 4) * 0.165, 0.98, 0.8 + floor(i / 4) * 0.15, 2 + ((i * 5) % 6), [SILVER, SILVER2, GILT][i % 3])
}
// The bankers' table: ten metres by six, by itself on the Forum. The silver stall on the left, two money tables on the right under a tent.
function bankers(b) {
  b.at(-2.35, 0, 0.2, () => { stalls.silver(b); board(b, 'ARGENTVM') })
  b.at(2.3, 0, 0.2, () => {
    poles(b, 1.9, -1.2, 1.1, 2.75, 2.75); tent(b, 3.8, -1.35, 1.3, 2.45, 3.15, [WINE, P.linen])
    for (const [x, what, c] of [[-0.95, 'coins', 0x2f6a72], [0.98, 'books', 0x7a3560]]) b.at(x, 0, 0.85, () => K.moneyTable(b, { w: 1.7, d: 0.8, h: 0.92, what, cloth: c }))
    b.at(-1.3, 0, -1, () => { b.box(0, 0, 0, 0.9, 0.55, 0.55, 0x7a4a2c, 'fblrt'); if (near(b)) for (const x of [-0.38, 0, 0.38]) b.box(x, 0, 0, 0.07, 0.57, 0.57, P.iron, 'fblrt'); if (near(b)) b.box(0, 0.3, 0.29, 0.14, 0.16, 0.04, GILT, 'fblrt') })
    if (b.level) for (const x of [-0.95, 0.98]) { b.box(x, 0.42, -0.1, 0.5, 0.06, 0.4, 0x7a4a2c, 'fblrtd'); for (const s of both) for (const e of both) b.limb([x + s * 0.2, 0, -0.1 + e * 0.15], [x - s * 0.2, 0.42, -0.1 + e * 0.15], 0.022, 0.022, 0x7a4a2c, 3, false) }
  })
  if (near(b)) b.at(0.05, 0, 1.6, () => { b.box(0, 0, 0, 0.5, 0.06, 0.4, MARBLE); b.box(0, 0.06, 0, 0.36, 0.8, 0.28, S.travertine, 'fblrt') })
}
// ---------------------------------------------------------------- loose goods, plants in pots, banners
// Leaves as rounded clumps, clipped or grown: one body and small cushions all over it, no points.
const puff = (b, x, y, z, r, c, tall = 1) => b.at(x, y, z, () => b.lathe([[0, -r * 0.95], [r * 0.75, -r * 0.6], [r, 0], [r * 0.75, r * 0.62], [0, r * 0.95]], n3(b, 6, 5, 4), c, 0, tau), x * 7, [1, tall, 1])
function leafy(b, x, y, z, r, greens, n = 20) {
  b.at(x, y, z, () => b.lathe([[0, -r * 0.92], [r * 0.6, -r * 0.7], [r * 0.92, 0], [r * 0.6, r * 0.7], [0, r * 0.92]], n3(b, 9, 7, 5), greens[0], 0, tau))
  if (near(b)) for (const i of range(n)) { const h = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - h * h), a = i * 2.4; puff(b, x + sin(a) * q * r * 0.86, y + h * r * 0.86, z + cos(a) * q * r * 0.86, r * (0.32 + 0.08 * fleck(i, 3)), b.jit(greens[i % greens.length], 0.07)) }
}
const loose = {
  'crates-a': (b) => { const box = (x, y, z, w, h, d, r, lid) => b.at(x, y, z, () => { if (!b.level) return b.box(0, 0, 0, w, h, d, P.pale, 'fblrt'); b.box(0, 0.02, 0, w - 0.06, h - 0.04, d - 0.06, 0x7a4e2e, lid ? 'fblr' : 'fblrt'); const n = near(b) ? 3 : 2; for (const i of range(n)) { const y = (i * h) / n; b.box(0, y, 0, w, h / n - 0.035, d, b.jit(P.pale, 0.1), 'fblrt') } if (near(b)) for (const s of both) for (const e of both) b.box(s * (w / 2 - 0.05), 0, e * (d / 2 + 0.012), 0.09, h, 0.03, P.oak, 'fblrt'); if (lid) b.box(0, h, 0, w + 0.04, 0.045, d + 0.04, P.plank) }, r); box(-0.55, 0, 0, 0.95, 0.72, 0.8, 0.05, true); box(0.52, 0, -0.08, 0.9, 0.66, 0.78, -0.08, true); box(-0.1, 0.77, -0.05, 0.86, 0.62, 0.7, 0.22, true); if (b.level) { rope(b, [-0.52, 1.36, 0.32], [0.3, 1.36, 0.28], -0.04); amphora(b, 1.12, 0, 0.45, 0.85, P.clayPale, 0.08) } },
  'crates-b': (b) => { for (const [x, z, r, h, f] of [[-0.6, 0.1, 0.42, 0.5, [0xb6362a, 0xc9502e]], [0.35, -0.2, 0.46, 0.56, [0xc3c04a, 0xb0b03e]], [0.5, 0.62, 0.3, 0.34, [0x6d3b5a, 0x7f4a52]]]) basket(b, x, 0, z, r, h, f, 0.1); if (b.level) for (const i of range(3)) amphora(b, -0.95 + i * 0.4, 0, -0.55, 0.95, [P.clay, P.clayPale][i % 2], (i - 1) * 0.07, i) },
  'crates-c': (b) => { for (const [x, y, z, a] of [[-0.6, 0, 0, 0.1], [0.3, 0, 0.05, -0.15], [-0.15, 0.36, 0, 0.3]]) sack(b, x, y, z, a, 1.05, b.jit(P.sack, 0.06)); b.at(0.95, 0, -0.45, () => { b.lathe([[0.3, 0], [0.37, 0.4], [0.3, 0.86], [0.25, 0.86], [0, 0.82]], n3(b, 9, 6, 4), [0x9a6238, 0x9a6238, 0x7a4a2c, 0x7a4a2c]); if (near(b)) for (const y of [0.12, 0.66]) b.lathe([[0.345, y], [0.36, y + 0.07]], 9, 0xb89a5a) }) },
  'pot-a': (b) => { b.lathe([[0.26, 0], [0.4, 0.4], [0.36, 0.5], [0.44, 0.56], [0.36, 0.56], [0, 0.5]], n3(b, 9, 6, 4), [P.clay, P.clayPale, P.clay, P.clay, 0x5a3f2a]); b.sway(0.03, () => leafy(b, 0, 0.88, 0, 0.38, [0x4d6b34, 0x587839, 0x64843f])) }, // box, clipped round
  'pot-b': (b) => { b.lathe([[0.3, 0], [0.34, 0.08], [0.18, 0.18], [0.44, 0.5], [0.5, 0.52], [0.4, 0.52], [0, 0.46]], n3(b, 10, 6, 4), [MARBLE, MARBLE, S.travertine, MARBLE, MARBLE, 0x5a3f2a]); b.sway(0.04, () => { b.limb([0, 0.44, 0], [0.02, 1.2, 0], 0.045, 0.035, 0x6b4a30, n3(b, 6, 4, 3), false); leafy(b, 0.02, 1.42, 0, 0.36, [0x3f6136, 0x4b6f3c, 0x587c44]) }); if (near(b)) for (const i of range(5)) puff(b, sin(i * 1.26) * 0.24, 0.52, cos(i * 1.26) * 0.24, 0.1, 0x64843f, 0.7) }, // a bay on a clean stem, in a marble vase
  'pot-c': (b) => { b.box(0, 0, 0, 0.8, 0.5, 0.8, P.pale, 'fblr'); b.box(0, 0.44, 0, 0.74, 0.02, 0.74, 0x5a3f2a, 't'); if (near(b)) for (const s of both) { for (const e of both) b.box(s * 0.39, 0, e * 0.39, 0.09, 0.53, 0.09, OAK, 'fblrt'); b.box(0, 0.24, s * 0.405, 0.8, 0.02, 0.02, OAK, 'fbt') } b.sway(0.03, () => { b.limb([0, 0.4, 0], [0.05, 0.8, 0.02], 0.055, 0.045, 0x7a6248, n3(b, 6, 4, 3), false); if (b.level) for (const [x, y, z] of [[-0.2, 1.12, 0.05], [0.24, 1.18, -0.06], [0.05, 1.3, 0.12]]) b.limb([0.05, 0.78, 0.02], [x, y, z], 0.035, 0.02, 0x7a6248, 4, false); const g = [0x74885a, 0x82966a, 0x677c50]; if (!b.level) return leafy(b, 0, 1.3, 0, 0.4, g); for (const [x, y, z, r] of [[-0.26, 1.2, 0.06, 0.23], [0.27, 1.26, -0.08, 0.24], [0.02, 1.48, 0.06, 0.25]]) leafy(b, x, y, z, r, g, 8) }) }, // a young olive in a tub
}
function banner(b, cloth, mark) { // a cloth with a fringe on a cross-bar, on a tall pole in a stone foot
  b.lathe([[0.34, 0], [0.34, 0.12], [0.24, 0.2], [0.22, 0.5], [0, 0.52]], n3(b, 8, 5, 4), S.travertine); b.limb([0, 0.4, 0], [0, 4.75, 0], 0.06, 0.045, OAK, n3(b, 6, 4, 3), false)
  b.limb([-0.66, 4.28, 0.07], [0.66, 4.28, 0.07], 0.035, 0.035, GILT, 4); b.at(0, 4.72, 0, () => { b.lathe([[0.05, 0], [0.12, 0.1], [0.07, 0.18]], n3(b, 6, 4, 3), GILT); b.at(0, 0.18, 0, () => (b.level ? b.lathe([[0.1, 0], [0, 0.34]], 4, GILT) : 0)) })
  b.sway(0.05, () => { drape(b, -0.58, 0.58, 2.9, 4.26, 0.09, cloth, 6); if (near(b)) for (const i of range(10)) b.both(() => b.quad([-0.56 + i * 0.112, 2.66, 0.14], [-0.5 + i * 0.112, 2.66, 0.14], [-0.5 + i * 0.112, 2.9, 0.13], [-0.56 + i * 0.112, 2.9, 0.13], GILT)) })
  if (near(b)) { for (const s of both) b.limb([s * 0.6, 4.28, 0.07], [0, 4.62, 0.02], 0.012, 0.012, P.rope, 3); b.at(0, 3.32, 0.17, () => mark(b)) }
}
const wreath = (b) => { for (const i of range(12)) { const a = (i / 12) * tau; b.at(cos(a) * 0.26, 0.26 + sin(a) * 0.26, 0, () => b.box(0, -0.04, 0, 0.17, 0.08, 0.02, i % 2 ? GILT : 0xc88a30, 'f'), 0, 1, 0, a + pi / 2) } }
const star = (b) => b.at(0, 0.26, 0, () => { for (const i of range(8)) { const a = (i / 8) * tau; b.tri([cos(a - 0.4) * 0.09, sin(a - 0.4) * 0.09, 0.01], [cos(a) * 0.32, sin(a) * 0.32, 0.01], [cos(a + 0.4) * 0.09, sin(a + 0.4) * 0.09, 0.01], GILT); b.tri([0, 0, 0.012], [cos(a - 0.4) * 0.09, sin(a - 0.4) * 0.09, 0.012], [cos(a + 0.4) * 0.09, sin(a + 0.4) * 0.09, 0.012], GILT) } })
const palms = (b) => b.palmette(0.62, 0.56, 0.03, GILT, 7)
// ---------------------------------------------------------------- statues: a block with mouldings, one figure or two; 3.6 m in all
function stand(b, name, fn, { panel = null, w = 1.7, d = 1.5, stone = S.travertine } = {}) { b.box(0, 0, 0, w + 0.55, 0.18, d + 0.5, S.travertine, 'fblrt'); b.at(0, 0.18, 0, () => pedestal(b, w, 1.05, d, { stone, trim: MARBLE, panel })); if (b.level) letters(b, (u, v, h) => [u, v, d / 2 + 0.03 + h], name, 0, 0.62, name.length > 8 ? 0.155 : 0.2, Math.min(w - 0.56, name.length * 0.15), { color: panel ? GILT : 0x8a3a2a, h: 0.006, out: 0, thick: 0.16 }); b.at(0, 1.23, 0, fn) }
// A statue's head near by: brow, nose, mouth and locks of hair (head: 'long' parted and gathered behind, 'beard', else short curls).
function face(b, skin, hair, head) {
  b.box(0, 0.927, 0.066, 0.017, 0.032, 0.022, skin, 'flrd'); for (const s of both) { b.box(s * 0.023, 0.955, 0.056, 0.03, 0.01, 0.018, dim(skin, 0.88), 'fdlr'); b.box(s * 0.023, 0.942, 0.0545, 0.018, 0.009, 0.01, dim(hair, 0.62), 'f') } b.box(0, 0.907, 0.0565, 0.028, 0.007, 0.012, dim(hair, 0.72), 'f')
  const lock = (x, y, z, r) => b.at(x, y, z, () => b.lathe([[0, -r], [r, -r * 0.2], [r * 0.7, r * 0.7], [0, r]], 5, b.jit(hair, 0.1), 0, tau), x * 40)
  for (const i of range(7)) { const a = (i - 3) * 0.42; lock(sin(a) * 0.056, 0.985 - Math.abs(i - 3) * (head === 'long' ? 0.011 : 0.005), cos(a) * 0.054, 0.019) } for (const s of both) { lock(s * 0.056, 0.955, 0.012, 0.019); lock(s * 0.055, 0.935, -0.012, 0.019) }
  if (head === 'long') { lock(0, 0.95, -0.075, 0.036); for (const s of both) b.limb([s * 0.045, 0.93, -0.02], [s * 0.07, 0.82, 0.045], 0.014, 0.008, hair, 4) }
  if (head === 'beard') for (const i of range(5)) { const a = (i - 2) * 0.5; lock(sin(a) * 0.043, 0.893 - (i % 2) * 0.008 - (i === 2 ? 0.01 : 0), cos(a) * 0.044, 0.02) }
}
const fig = (b, what, o = {}, x = 0, s = 2.3, turn = 0) => b.at(x, 0, 0, () => { figure(b, what, { fine: 1, ...o }); if (near(b)) face(b, o.stone, o.hair || (o.stone === S.luna ? 0xb79f78 : dim(o.stone, 0.62)), o.head || (what === 'lady' ? 'long' : what === 'king' ? 'beard' : '')) }, turn, s)
const BR = { stone: 0x8a5a2c, robe: 0x7c5226, cloak: 0x9a6a34, metal: GILT, leather: 0x6a4520 }, WHITE = { stone: S.luna, robe: S.ivory }
const bolt = (b, x, y, z) => b.at(x, y, z, () => { for (const s of both) b.lathe([[0.02, 0], [0.09, s * 0.12], [0, s * 0.34]], 5, GILT) }, 0, 1, 0, 0.5)
const statues = {
  caesar: (b) => stand(b, 'DIVO IVLIO', () => { fig(b, 'toga', WHITE); if (near(b)) b.at(0, 2.42, 0, () => star(b), 0, 0.62) }, { panel: WINE }),
  bellona: (b) => stand(b, 'BELLONAE', () => { fig(b, 'general', { ...WHITE, cloak: 0x9a2f26, metal: 0xb98a3f }); b.at(0, 2.2, 0, () => { b.lathe([[0.16, -0.02], [0.15, 0.1], [0, 0.22]], n3(b, 8, 5, 4), GILT); if (b.level) b.box(0, 0.16, -0.02, 0.05, 0.16, 0.36, 0xb0301f, 'fblrt') }) }),
  jove: (b) => stand(b, 'IOVI', () => { fig(b, 'king', BR); if (b.level) bolt(b, 0.5, 1.42, 0.36) }),
  juno: (b) => stand(b, 'IVNONI', () => { fig(b, 'lady', { ...WHITE, cloak: 0xb9a06a }); b.at(0, 2.24, 0.02, () => b.lathe([[0.13, 0], [0.17, 0.12], [0.12, 0.1]], n3(b, 9, 5, 4), GILT, -1.7, 1.7)); if (b.level) b.limb([-0.6, 0, 0.42], [-0.6, 2.3, 0.42], 0.025, 0.02, GILT, 4) }),
  cybele: (b) => stand(b, 'MATRI DEVM', () => { b.at(0, 0, -0.1, () => { b.box(0, 0, -0.1, 0.96, 0.62, 0.7, S.travertine); b.box(0, 0.62, -0.38, 0.96, 0.9, 0.16, S.travertine); K.person(b, { long: true, tunic: 0xe9dcc0, skin: 0xe6d6b8, hair: 0xb9a88a, sit: true }); b.at(0, 1.92, 0, () => { b.lathe([[0.24, 0], [0.26, 0.2], [0.2, 0.2]], n3(b, 8, 5, 4), GILT); if (near(b)) for (const i of range(6)) { const a = (i / 6) * tau; b.box(sin(a) * 0.22, 0.2, cos(a) * 0.22, 0.09, 0.1, 0.06, GILT, 'fblrt', a) } }) }); for (const s of both) b.at(s * 0.66, 0, 0.12, () => lyingLion(b, { stone: S.travertine }), 0, 0.95) }, { w: 2, d: 1.6 }), // the Mother of the Gods: a crown of towers, two lions
  victor: (b) => stand(b, 'IOVI VICTORI', () => { fig(b, 'king', { ...WHITE, cloak: 0x7a3560 }); if (b.level) b.at(0.52, 1.42, 0.38, () => { figure(b, 'lady', { stone: GILT, robe: GILT, fine: 0.5 }); for (const s of both) b.both(() => b.tri([0, 0.36, -0.03], [s * 0.26, 0.5, -0.08], [s * 0.05, 0.1, -0.06], GILT)) }, 0, 0.5) }),
  apollo: (b) => stand(b, 'APOLLINI', () => { fig(b, 'lady', { ...WHITE, robe: 0xe9dcc0, cloak: 0xb0301f, hair: 0xc9a050 }); if (b.level) b.at(0.52, 1.2, 0.3, () => { b.box(0, 0, 0, 0.36, 0.2, 0.12, 0x8a5a2c, 'fblrtd'); for (const s of both) { b.limb([s * 0.16, 0.18, 0], [s * 0.24, 0.42, 0], 0.03, 0.03, 0x8a5a2c, 4, false); b.limb([s * 0.24, 0.42, 0], [s * 0.15, 0.68, 0], 0.03, 0.025, 0x8a5a2c, 4, false) } b.limb([-0.2, 0.66, 0], [0.2, 0.66, 0], 0.025, 0.025, GILT, 4); if (near(b)) for (const x of [-0.09, -0.03, 0.03, 0.09]) b.limb([x, 0.18, 0.02], [x, 0.66, 0.02], 0.006, 0.006, P.linen, 3, false) }) }), // in the long dress of a lyre player
  stator: (b) => stand(b, 'IOVI STATORI', () => { fig(b, 'king', { ...BR, spear: true }); if (b.level) { bolt(b, 0.5, 1.4, 0.36); b.at(-0.34, 0, 0.42, () => { b.blob(0, 0.26, 0, 0.12, 0.2, 0.15, 0x7c5226, 6); b.blob(0, 0.5, 0.06, 0.07, 0.08, 0.08, 0x9a6a34, 5); for (const s of both) b.both(() => b.tri([s * 0.08, 0.42, 0], [s * 0.3, 0.3, -0.04], [s * 0.08, 0.08, -0.04], 0x9a6a34)) }) } }, { stone: TUFA }),
  hercules: (b) => stand(b, 'HERCVLI', () => { fig(b, 'hero', { ...BR, spear: false, head: 'beard' }); if (b.level) { b.limb([-0.6, 0, 0.36], [-0.56, 1.06, 0.36], 0.14, 0.06, 0x6a4520, n3(b, 7, 5, 4)); if (near(b)) for (const i of range(6)) b.blob(-0.6 + (i % 2 ? 0.11 : -0.11), 0.12 + i * 0.12, 0.42, 0.04, 0.04, 0.04, 0x7c5226, 4); b.at(0.5, 0.42, 0.28, () => b.both(() => { b.quad([-0.16, 0, 0], [0.16, 0, 0.04], [0.12, 0.95, 0], [-0.1, 0.95, 0], 0xc99a50); b.quad([-0.02, -0.3, 0], [0.05, -0.3, 0], [0.09, 0, 0.02], [-0.06, 0, 0], 0xc99a50) })) } }, { stone: TUFA }), // the club and the lion's skin
  isis: (b) => stand(b, 'ISIDI', () => { fig(b, 'lady', { stone: 0x4a4a50, robe: 0xe9dcc0, cloak: S.ivory }); b.at(0, 2.26, 0, () => { b.lathe([[0.06, 0], [0.04, 0.08]], 5, GILT); b.at(0, 0.2, 0, () => b.both(() => b.lathe([[0.12, 0], [0.12, 0.03], [0, 0.03]], n3(b, 9, 6, 4), GILT)), 0, 1, pi / 2); if (b.level) for (const s of both) b.limb([s * 0.05, 0.08, 0], [s * 0.17, 0.36, 0], 0.03, 0.01, GILT, 4) }); if (near(b)) b.at(-0.57, 1.62, 0.42, () => { b.limb([0, 0, 0], [0, 0.18, 0], 0.02, 0.02, GILT, 4); for (const i of range(7)) { const a = pi * (i / 7) - 0.0, e = pi * ((i + 1) / 7); b.limb([cos(a) * 0.09, 0.24 + sin(a) * 0.2, 0], [cos(e) * 0.09, 0.24 + sin(e) * 0.2, 0], 0.012, 0.012, GILT, 3, false) } for (const y of [0.26, 0.34]) b.limb([-0.12, y, 0], [0.12, y, 0], 0.008, 0.008, GILT, 3) }) }), // the sun between two horns, a rattle in her hand
  spes: (b) => stand(b, 'SPEI', () => { fig(b, 'lady', { ...WHITE, cloak: 0x7f9a48 }); if (b.level) b.at(-0.58, 1.66, 0.42, () => { b.limb([0, 0, 0], [0, 0.26, 0], 0.012, 0.012, 0x5f7f3a, 3); b.blob(0, 0.32, 0, 0.07, 0.09, 0.07, 0xd98a9a, 6) }) }), // Hope, with a bud between two fingers
  honos: (b) => stand(b, 'HONORI VIRTVTI', () => { fig(b, 'hero', { ...WHITE, spear: true }, -0.42, 2.15, 0.12); fig(b, 'general', { ...WHITE, cloak: 0x9a2f26, metal: 0xb98a3f, spear: false }, 0.46, 2.15, -0.12); if (b.level) b.at(0.46, 2.06, 0, () => b.lathe([[0.15, -0.02], [0.14, 0.1], [0, 0.2]], n3(b, 8, 5, 4), GILT)) }, { w: 2.1 }), // Honour and Courage, side by side
  bona: (b) => stand(b, 'BONAE DEAE', () => { b.blob(0, 0.05, -0.15, 0.7, 0.3, 0.5, TUFA2, n3(b, 7, 5, 4)); b.at(0, 0.2, 0, () => { fig(b, 'lady', { ...WHITE, cloak: 0x9a6a4a }, 0, 2.1); if (b.level) b.at(0.52, 1, 0.26, () => { b.limb([0.02, 0, 0], [0.1, 0.55, 0.05], 0.03, 0.13, GILT, 6); if (near(b)) for (const i of range(5)) b.blob(0.1 + sin(i * 1.3) * 0.08, 0.6 + (i % 2) * 0.05, 0.05 + cos(i * 1.3) * 0.08, 0.055, 0.055, 0.055, [0xb6362a, 0xc3c04a, 0x6d3b5a][i % 3], 5) }) }) }), // on her rock, with a horn of fruit
}
// ---------------------------------------------------------------- water in the street: four slabs, a stone at the back with a face that spouts
function fountain(b, head) {
  const W = 3.9, D = 3, h = 0.86, t = 0.26, L = b.level
  if (head === heads.god) return oval(b, head)
  if (head === heads.jug) return wallFountain(b)
  if (!L) { b.box(0, 0, 0.1, W, h, D, TUFA, 'fblr'); b.box(0, h - 0.02, 0.1, W, 0.02, D, WATER, 't'); return b.box(0, 0, -1.55, 1.1, 2.1, 0.5, S.travertine, 'fblrt') }
  b.box(0, 0, 0.1, W + 0.5, 0.12, D + 0.5, TUFA2, 'fblrt')
  for (const s of both) { b.box(s * (W / 2 - t / 2), 0.12, 0.1, t, h, D, b.jit(TUFA, 0.05), 'fblrt'); b.box(0, 0.12, 0.1 + s * (D / 2 - t / 2), W - 2 * t, h, t, b.jit(S.travertine, 0.04), 'fbt') }
  if (near(b)) { for (const s of both) for (const e of both) b.box(s * (W / 2 - 0.02), 0.78, 0.1 + e * (D / 2 - 0.55), 0.1, 0.09, 0.4, P.iron, 'fblrt'); b.box(0, 0.12, D / 2 + 0.115, 1.7, 0.6, 0.04, dim(S.travertine, 0.86), 'fblrt') } // iron cramps hold the slabs
  b.box(0, 0.72, 0.1, W - 2 * t, 0.02, D - 2 * t, WATER, 't')
  b.box(0, 0, -1.62, 1.16, 1.98, 0.46, S.travertine, 'fblrt'); b.box(0, 1.98, -1.62, 1.32, 0.16, 0.6, MARBLE, 'fblrtd'); if (near(b)) b.box(0, 1.12, -1.38, 0.92, 0.76, 0.05, dim(S.travertine, 0.84), 'fblrt')
  b.at(0, 1.52, -1.36, () => head(b))
  spout(b)
}
function spout(b, x = 0, y0 = 1.42, z0 = -1.12, fall = 0.66, out = 0.52) {
  const n = near(b) ? 5 : 2, p = (k) => [y0 - fall * (k / n) ** 2, z0 + out * (k / n)]
  for (const i of range(n)) { const [y, z] = p(i), [Y, Z] = p(i + 1); b.limb([x, y, z], [x, Y, Z], 0.045, 0.05, i % 2 ? FOAM : 0xa9e2e6, 4, false) }
  if (near(b)) for (const [r, y] of [[0.34, -0.01], [0.2, 0.005]]) b.at(x, y0 - fall + y, z0 + out + 0.02, () => b.lathe([[r, 0], [r * 0.7, 0.008]], 9, FOAM))
}
// An oval basin with a moulded rim, and a round-headed stone behind it.
function oval(b, head) {
  const n = n3(b, 18, 12, 8), sz = 0.78
  b.at(0, 0, 0.1, () => { b.lathe([[2.2, 0], [2.2, 0.12], [1.86, 0.12]], n, TUFA2); b.lathe([[1.86, 0.1], [1.78, 0.2], [1.8, 0.66], [1.95, 0.74], [1.95, 0.88], [1.68, 0.88], [1.66, 0.7]], n, [S.travertine, S.ivory, S.travertine, MARBLE, MARBLE, dim(MARBLE, 0.85), dim(S.travertine, 0.8)]); b.lathe([[1.67, 0.72], [0, 0.72]], n, WATER) }, 0, [1, 1, sz])
  if (near(b)) for (const i of range(9)) { const a = -1.4 + i * 0.35; b.at(sin(a) * 1.8, 0.24, 0.1 + cos(a) * 1.8 * sz, () => b.box(0, 0, 0, 0.07, 0.4, 0.05, S.luna, 'flr'), a) }
  b.box(0, 0, -1.62, 1.3, 1.6, 0.46, S.travertine, 'fblr'); b.at(0, 1.6, -1.39, () => b.lathe([[0.65, 0], [0.65, 0.46], [0, 0.461]], n3(b, 16, 10, 6), S.travertine), 0, 1, -pi / 2); b.at(0, 1.6, -1.39, () => b.lathe([[0.65, 0], [0, 0.001]], n3(b, 16, 10, 6), S.ivory), 0, 1, pi / 2)
  if (!b.level) return; b.at(0, 1.6, -1.37, () => b.lathe([[0.5, 0], [0.42, 0.05], [0.4, 0.01], [0, 0.01]], n3(b, 14, 8, 5), [MARBLE, MARBLE, 0x2f6a72]), 0, 1, pi / 2); b.at(0, 1.6, -1.34, () => head(b)); spout(b, 0, 1.46, -1.16, 0.73, 0.55)
}
// A wall with three jugs that pour into a long trough; a paved step before it, where people have set their jars down.
function wallFountain(b) {
  b.box(0, 0, 0.05, 4.4, 0.14, 3.7, TUFA2, 'fblrt'); b.box(0, 0.14, -1.6, 3.9, 2.05, 0.46, 0xb5583a, 'fblr'); b.box(0, 2.19, -1.6, 4.15, 0.16, 0.66, S.travertine, 'fblrtd')
  if (!b.level) { b.box(0, 0.14, -0.75, 3.9, 0.66, 1.25, S.travertine, 'fblr'); return b.box(0, 0.78, -0.75, 3.9, 0.02, 1.25, WATER, 't') }
  for (const s of both) { b.box(s * 1.8, 0.14, -1.4, 0.34, 2.05, 0.14, S.travertine, 'flr'); b.box(s * 1.84, 0.14, -0.75, 0.22, 0.7, 1.25, S.travertine, 'fblrt') } b.box(0, 0.14, -0.23, 3.46, 0.7, 0.22, S.ivory, 'fbt'); b.box(0, 0.7, -0.85, 3.46, 0.02, 1.05, WATER, 't')
  if (near(b)) { for (const j of range(8)) for (const i of range(5)) { const w = 0.62; b.box(-1.3 + i * w + (j % 2) * 0.12, 0.8 + j * 0.17, -1.362, w - 0.05, 0.13, 0.015, b.jit(0xc26a45, 0.1), 'f') } for (const i of range(3)) b.box(-1.1 + i * 1.1, 0.3, -0.1, 0.8, 0.36, 0.03, dim(S.travertine, 0.88), 'fblrt') }
  for (const x of [-1.1, 0, 1.1]) { b.box(x, 1.18, -1.3, 0.42, 0.09, 0.26, S.travertine, 'flrtd'); b.at(x, 1.3, -1.28, () => jug(b, 0, 0, 0, 0.7, BRONZE, false), 0, 1, 1.15); if (near(b) || !x) spout(b, x, 1.32, -0.96, 0.6, 0.3) }
  for (const [x, z, s, c] of [[-1.5, 0.85, 1.25, P.clay], [-0.95, 1.2, 1.05, P.clayPale], [1.35, 0.95, 1.2, 0xb5653f]]) jug(b, x, 0.14, z, s, c, true); if (near(b)) b.at(1.75, 0.14, 1.3, () => { b.lathe([[0.2, 0], [0.24, 0.34], [0.21, 0.34], [0, 0.3]], 9, [0x8a5a34, 0x7a4a2c, 0x7a4a2c, WATER]) })
}
const heads = {
  lion: (b) => { b.at(0, 0, 0, () => b.lathe([[0.32, 0], [0.3, 0.1], [0.2, 0.16], [0, 0.18]], n3(b, 11, 7, 4), [0xb98a4a, 0xc99a56, 0xd8ac68]), 0, 1, pi / 2); b.box(0, -0.16, 0.2, 0.2, 0.17, 0.16, 0xd8ac68, 'flrtd'); if (near(b)) { for (const s of both) { b.box(s * 0.1, 0.05, 0.17, 0.07, 0.05, 0.03, INK, 'f'); b.blob(s * 0.19, 0.19, 0.1, 0.06, 0.06, 0.04, 0xc99a56, 5) } b.box(0, -0.11, 0.285, 0.1, 0.05, 0.02, INK, 'f') } },
  ox: (b) => { b.blob(0, 0.02, 0.08, 0.2, 0.26, 0.17, 0xb89a72, n3(b, 7, 5, 4)); b.box(0, -0.2, 0.17, 0.2, 0.16, 0.16, 0xd2b88e, 'flrtd'); if (near(b)) for (const s of both) { b.limb([s * 0.14, 0.18, 0.08], [s * 0.36, 0.3, 0.1], 0.045, 0.02, 0xe9dcc0, 5); b.box(s * 0.11, 0.05, 0.22, 0.05, 0.05, 0.03, INK, 'f'); b.blob(s * 0.25, 0.08, 0.05, 0.1, 0.04, 0.03, 0xa88a62, 4) } },
  god: (b) => { b.blob(0, 0.02, 0.06, 0.2, 0.25, 0.15, S.ivory, n3(b, 8, 5, 4)); if (!near(b)) return; for (const i of range(9)) { const a = pi * (i / 8); b.blob(cos(a) * 0.22, 0.06 + sin(a) * 0.2, 0.06, 0.07, 0.07, 0.06, 0x8f9f8a, 5) } for (const i of range(5)) b.blob(-0.14 + i * 0.07, -0.2 - (i % 2) * 0.05, 0.12, 0.05, 0.09, 0.05, 0x8f9f8a, 5); for (const s of both) b.box(s * 0.08, 0.06, 0.18, 0.06, 0.035, 0.03, INK, 'f'); b.box(0, -0.02, 0.2, 0.045, 0.1, 0.05, S.ivory, 'flr') },
  jug: (b) => { b.at(0, -0.18, 0.16, () => { jug(b, 0, 0, 0, 0.95, BRONZE, false) }, 0, 1, 1.15); b.at(0, -0.3, 0.05, () => b.box(0, 0, 0, 0.5, 0.1, 0.3, S.travertine)) },
}
// ---------------------------------------------------------------- the shrine at a crossroads, with the two dancing Lares; an altar with its fire
function lares(b) {
  const L = b.level
  b.box(0, 0, 0, 2.3, 0.22, 1.9, S.travertine, 'fblrt'); b.box(0, 0.22, -0.08, 1.96, 0.2, 1.6, TUFA, 'fblrt'); b.box(0, 0.42, -0.2, 1.7, 0.82, 1.1, b.level ? WINE : 0x8d2c2a, 'fblr')
  if (near(b)) { for (const s of both) pane(b, faceTo(0, 0.35), s * 0.42 - 0.34, s * 0.42 + 0.34, 0.54, 1.12, 0.012, 0xe0a13a); for (const s of both) for (const i of range(6)) { const X = (k) => s * (0.72 - k * 0.1), Y = (k) => 0.74 + 0.09 * sin(k * 1.7); b.limb([X(i), Y(i), 0.375], [X(i + 1), Y(i + 1), 0.375], 0.035, 0.035, i % 2 ? 0x6f8a3c : 0x54702e, 4, false) } b.box(0, 0.62, 0.38, 0.1, 0.26, 0.03, S.ivory, 'fblrt') } // two painted snakes come to an altar
  b.box(0, 1.24, -0.2, 1.92, 0.13, 1.3, MARBLE, 'fblrtd'); if (!L) { b.box(0, 1.37, -0.4, 1.7, 1.5, 0.8, PAINT, 'fblr'); return b.box(0, 2.87, -0.2, 2.1, 0.55, 1.3, 0xc55230, 'fblrt') }
  b.box(0, 1.37, -0.76, 1.6, 1.5, 0.12, PAINT, 'fb'); for (const s of both) { b.box(s * 0.8, 1.37, -0.38, 0.16, 1.5, 0.8, S.ivory, 'fblr') }
  for (const s of both) b.at(s * 0.76, 0, 0.32, () => b.lathe([[0.12, 1.37], [0.12, 1.43], [0.085, 1.48], [0.075, 2.68], [0.14, 2.78], [0.14, 2.87]], n3(b, 8, 5, 4), [MARBLE, MARBLE, S.ivory, S.ivory, GILT]))
  b.box(0, 2.87, -0.2, 2, 0.15, 1.3, MARBLE, 'fblrtd'); b.tri([-1, 3.02, 0.42], [1, 3.02, 0.42], [0, 3.5, 0.42], WINE); b.tri([1, 3.02, -0.82], [-1, 3.02, -0.82], [0, 3.5, -0.82], S.ivory)
  for (const s of both) b.at(0, 0, -0.2, () => slope(b, (u, v, h) => [s * (1.12 - 1.12 * v) + s * h * 0.4, 2.99 + 0.56 * v + h, s * (u - 0.5) * 1.5], 1.5, 1.25, { pitch: 0.36, row: 0.42 }), 0)
  if (near(b)) b.at(0, 3.12, 0.44, () => b.lathe([[0.12, 0], [0.12, 0.03], [0, 0.05]], 8, GILT), 0, 1, pi / 2)
  for (const s of both) b.at(s * 0.36, 1.37, -0.28, () => { // short tunic, one arm up with the drinking horn, the other with a dish
    const skin = 0xc98f66, c = n3(b, 7, 5, 4); for (const e of both) b.limb([e * 0.06, 0.3, 0], [e * 0.1 + s * 0.04, 0, e * 0.07], 0.045, 0.03, skin, 4, false)
    b.lathe([[0.2, 0.24, 0.7], [0.12, 0.46], [0.13, 0.66], [0.05, 0.74]], c, S.ivory); b.lathe([[0.128, 0.43], [0.13, 0.49]], c, 0xb0301f); b.blob(0, 0.86, 0, 0.085, 0.1, 0.09, skin, c); b.at(0, 0.89, -0.015, () => b.lathe([[0.1, -0.02], [0.09, 0.05], [0, 0.1]], c, 0x4a2c1e))
    b.limb([s * 0.1, 0.68, 0], [s * 0.24, 0.94, 0.06], 0.036, 0.028, skin, 4); b.limb([s * 0.24, 0.94, 0.06], [s * 0.32, 1.14, 0.06], 0.02, 0.055, GILT, 5); b.limb([-s * 0.1, 0.68, 0], [-s * 0.22, 0.5, 0.12], 0.036, 0.028, skin, 4); dish(b, -s * 0.24, 0.47, 0.14, 0.07, GILT) })
  if (near(b)) { b.at(0, 2.72, 0.42, () => garland(b, 1.5, 0.3, 0.075, [P.leaf, 0xc23a28, 0x5f7f3a, GILT], 9)); for (const s of both) { dish(b, s * 0.5, 1.37, 0.24, 0.13, BRONZE); for (const i of range(3)) b.blob(s * 0.5 + sin(i * 2.1) * 0.05, 1.44, 0.24 + cos(i * 2.1) * 0.05, 0.045, 0.045, 0.045, s > 0 ? 0xc9502e : 0xe0b060, 5) } }
  b.at(0, 1.37, 0.26, () => { b.lathe([[0.1, 0], [0.13, 0.05], [0.08, 0.08], [0, 0.07]], n3(b, 7, 5, 4), P.clay); b.lit(1.5, () => b.lathe([[0.03, 0.07], [0.05, 0.13], [0, 0.25]], 4, [C.ember, C.flame])) }); lamp(b, 0, 1.7, 0.5, 3, 0.7, 2.6)
}
// ---------------------------------------------------------------- where Lucius works
const fire = (b, x, y, z, s = 1) => b.lit(1.6, () => { for (const i of range(near(b) ? 5 : 2)) { const a = i * 2.4; b.at(x + sin(a) * 0.16 * s, y, z + cos(a) * 0.1 * s, () => b.lathe([[0.07 * s, 0], [0.1 * s, 0.1 * s], [0, (0.26 + 0.12 * (i % 2)) * s]], 4, [C.ember, C.flame])) } })
function dome(b, { r = 1.36, body = P.tufa, skin = 0xc98a5e, mouth = 0.5, flue = true } = {}) { // a clay dome on a drum of rubble, an arched mouth, a flue
  const n = n3(b, 14, 8, 5); b.lathe([[r, 0], [r, 0.72], [r * 1.03, 0.76], [r * 1.03, 0.86]], n, [body, dim(body, 0.9), P.tufaDark]); if (near(b)) for (const i of range(16)) for (const j of range(2)) { const a = ((i + j * 0.5) / 16) * tau; if (cos(a) > 0.8) continue; b.at(sin(a) * r, 0.1 + j * 0.32, cos(a) * r, () => b.box(0, 0, 0, 0.42, 0.26, 0.07, b.jit(body, 0.14), 'fblrt'), a) }
  b.lathe([[r * 0.98, 0.84], [r * 0.93, 1.25], [r * 0.7, 1.75], [r * 0.34, 2.05], [r * 0.3, 2.1]], n, [skin, dim(skin, 1.06), skin, dim(skin, 0.92)]); if (flue) b.lathe([[r * 0.3, 2.05], [r * 0.24, 2.7], [r * 0.32, 2.76], [r * 0.32, 2.9], [r * 0.2, 2.9], [0, 2.8]], n3(b, 9, 6, 4), [0x9a5a3a, P.clay, P.clay, P.clay, INK])
  const z = r * 0.98, m = n3(b, 7, 4, 2); b.at(0, 0.84, 0, () => { for (const i of range(m)) { const a = (pi * i) / m, e = (pi * (i + 1)) / m, f = (q, R, Z) => [-cos(q) * R, sin(q) * R, Z]; b.tri([0, 0, z + 0.01], f(e, mouth, z + 0.01), f(a, mouth, z + 0.01), INK); b.quad(f(a, mouth, z + 0.14), f(e, mouth, z + 0.14), f(e, mouth + 0.2, z + 0.12), f(a, mouth + 0.2, z + 0.12), i % 2 ? P.clay : 0xb4583a); if (b.level) b.quad(f(a, mouth + 0.2, z + 0.12), f(e, mouth + 0.2, z + 0.12), f(e, mouth + 0.2, z - 0.4), f(a, mouth + 0.2, z - 0.4), dim(P.clay, 0.8)) } b.box(0, -0.1, z + 0.12, 1.5, 0.1, 0.4, P.tufaDark, 'fblrt') }); fire(b, 0, 0.86, z + 0.06, 1.1); lamp(b, 0, 1.2, r + 0.4, 4, 0.8, 3)
}
const work = {
  kiln: (b) => { dome(b, { r: 1.26, skin: 0xb5653f }); for (const i of range(near(b) ? 6 : 2)) jug(b, -1.32 + (i % 3) * 0.05 - (i > 2 ? 0.24 : 0) + 0.1, 0, -0.75 + (i % 3) * 0.55, 0.95 + 0.2 * (i % 2), [P.clay, P.clayPale, 0xb0432a][i % 3], i % 2 === 0); b.at(1.18, 0, 0.75, () => { for (const j of range(b.level ? 4 : 1)) b.limb([-0.3, 0.09 + (j > 2 ? 0.17 : 0), -0.2 + (j % 3) * 0.19], [0.4, 0.09 + (j > 2 ? 0.17 : 0), -0.2 + (j % 3) * 0.19], 0.09, 0.08, b.jit(0xa3784a, 0.1), n3(b, 6, 4, 3)) }, 0.5) },
  oven: (b) => { dome(b, { r: 1.2, skin: 0xd9b88a, body: S.travertine }); if (b.level) { b.limb([1.28, 0, 0.5], [1.05, 2.1, 0.2], 0.035, 0.03, P.pale, 4); b.at(1.04, 2.1, 0.19, () => b.box(0, 0, 0, 0.36, 0.5, 0.04, P.pale, 'fblrt'), 0.3) } b.at(-1.05, 0, 0.85, () => { b.box(0, 0.5, 0, 0.55, 0.05, 0.85, BOARD, 'fblrtd'); if (b.level) for (const s of both) for (const e of both) b.limb([s * 0.2, 0, e * 0.34], [s * 0.2, 0.5, e * 0.34], 0.03, 0.03, OAK, 3, false); for (const i of range(near(b) ? 6 : 1)) b.at(-0.12 + (i % 2) * 0.25, 0.55, -0.28 + floor(i / 2) * 0.28, () => { b.lathe([[0.1, 0], [0.125, 0.05], [0, 0.1]], 7, b.jit(0xc98a42, 0.12)); if (near(b)) b.box(0, 0.075, 0, 0.18, 0.01, 0.018, 0x7a4a20, 't', 0.5) }) }) },
  forge: (b) => { const iron = 0x4a4f58
    b.box(-0.85, 0, -0.25, 1.45, 0.9, 1.35, 0xb5583a, 'fblr'); if (near(b)) for (const j of range(4)) for (const s of [0]) b.box(-0.85, 0.2 + j * 0.2, -0.25 + s, 1.47, 0.025, 1.37, 0xd8b08a, 'fblr'); b.box(-0.85, 0.9, -0.25, 1.56, 0.07, 1.46, P.tufaDark, 'fblrt'); b.box(-0.85, 0.97, -0.25, 1.1, 0.02, 1, 0x3a2a2a, 't'); b.lit(1.5, () => { for (const i of range(near(b) ? 9 : 3)) b.blob(-0.85 + sin(i * 2.4) * 0.05 * i, 1, -0.25 + cos(i * 2.4) * 0.045 * i, 0.09, 0.06, 0.09, [C.ember, 0xff5a1a, C.flame][i % 3], 5) }); fire(b, -0.85, 1, -0.3, 0.9)
    for (const x of [-1.46, -0.24]) for (const z of [-0.86, 0.36]) b.box(x, 0.97, z, 0.12, 0.62, 0.12, P.tufaDark, 'fblr'); b.at(-0.85, 1.58, -0.25, () => { b.lathe([[1.02, 0], [0.98, 0.1], [0.3, 0.92], [0.27, 1.5], [0.34, 1.54], [0, 1.5]], 4, [0xb5583a, 0xc76a3e, 0xb5583a, P.tufaDark, INK], pi / 4, pi / 4 + tau) })
    b.at(-1.95, 0.7, -0.25, () => { for (const e of both) b.box(0, -0.7, e * 0.3, 0.44, 0.7, 0.08, OAK, 'fblr'); b.box(0, 0, 0, 0.5, 0.05, 0.85, OAK, 'fblrtd'); for (const i of range(near(b) ? 4 : 1)) b.box(0, 0.05 + i * 0.07, 0, 0.46 - (i % 2) * 0.05, near(b) ? 0.07 : 0.28, 0.74 - (i % 2) * 0.05, i % 2 ? 0x4a2416 : 0x7a3a24, 'fblrt'); b.box(0, 0.33, 0, 0.5, 0.05, 0.85, OAK, 'fblrtd'); b.limb([0.2, 0.2, 0], [0.62, 0.28, 0], 0.07, 0.035, iron, 5); b.limb([0, 0.36, 0.3], [-0.05, 0.62, 0.62], 0.03, 0.03, OAK, 4) })
    b.at(0.75, 0, 0.2, () => { b.lathe([[0.36, 0], [0.32, 0.3], [0.33, 0.62], [0, 0.62]], n3(b, 9, 6, 4), [0x7a4a2c, 0x8a5a34, 0xb98a58]); b.box(0, 0.62, 0, 0.46, 0.09, 0.34, iron); b.box(0, 0.71, 0, 0.26, 0.14, 0.2, dim(iron, 0.85), 'fblr'); b.box(-0.03, 0.85, 0, 0.6, 0.15, 0.3, iron, 'fblrtd'); b.limb([0.26, 0.93, 0], [0.6, 0.96, 0], 0.09, 0.02, iron, n3(b, 7, 5, 4)); if (near(b)) { b.at(-0.1, 1, 0.02, () => { b.limb([-0.3, 0.04, 0.12], [0.12, 0.05, -0.05], 0.022, 0.022, P.pale, 4); b.box(0.14, 0, -0.06, 0.12, 0.11, 0.22, dim(iron, 1.2), 'fblrt', 0.35) }) } })
    b.box(1.45, 0, -0.7, 0.55, 0.56, 1.05, 0x7a4a2c, 'fblr'); b.box(1.45, 0.48, -0.7, 0.45, 0.02, 0.95, 0x3d7f8f, 't'); if (near(b)) { for (const s of both) b.box(1.45 + s * 0.26, 0.5, -0.7, 0.05, 0.08, 1.07, OAK, 'fblrt'); for (const i of range(3)) b.limb([1.2 - i * 0.03, 0, -1 + i * 0.14], [1.38, 0.95, -0.95 + i * 0.12], 0.025, 0.025, iron, 4); for (const i of range(3)) { b.limb([-0.1 + i * 0.2, 1.28, -1.0], [-0.1 + i * 0.2, 0.8, -1.0], 0.018, 0.018, iron, 3) } } lamp(b, -0.85, 1.4, 0.4, 5, 0.8, 3.4) },
  loom: (b) => { // upright, the threads hung with clay weights
    for (const s of both) { b.limb([s * 1.05, 0, 0.28], [s * 1, 2.95, 0], 0.075, 0.065, OAK, n3(b, 6, 4, 3)); if (b.level) b.limb([s * 1.02, 0, -0.35], [s * 1, 1.9, 0.08], 0.05, 0.045, OAK, 4) } b.limb([-1.22, 2.84, 0.02], [1.22, 2.84, 0.02], 0.09, 0.09, P.pale, n3(b, 8, 5, 4)); b.limb([-1.12, 1.35, 0.2], [1.12, 1.35, 0.2], 0.04, 0.04, P.pale, 4); b.limb([-1.12, 0.62, 0.24], [1.12, 0.62, 0.24], 0.045, 0.045, P.pale, 4)
    const n = near(b) ? 22 : 8, m = near(b) ? 7 : 2, y = (k) => 1.65 + (1.12 * k) / m; b.both(() => { for (const i of range(m)) b.quad([-0.86, y(i), 0.13 - i * 0.008], [0.86, y(i), 0.13 - i * 0.008], [0.86, y(i + 1), 0.12 - i * 0.008], [-0.86, y(i + 1), 0.12 - i * 0.008], [S.ivory, 0x227679, S.ivory, 0xb0301f, S.ivory, 0xe0a13a, S.ivory][i % 7]) })
    if (b.level) for (const i of range(n)) { const x = -0.84 + (1.68 * i) / (n - 1); b.limb([x, 1.66, 0.14], [x, 0.42, 0.26 - (i % 2) * 0.12], 0.008, 0.008, S.ivory, 3, false); if (i % 2 === 0) b.at(x + 0.03, 0.2, 0.26 - ((i / 2) % 2) * 0.1, () => b.lathe([[0.07, 0], [0.035, 0.22], [0, 0.23]], 4, b.jit(P.clay, 0.1))) } basket(b, 0.95, 0, 0.62, 0.24, 0.24, [S.ivory, 0x227679, 0xb0301f], 0.09) },
  still: (b) => { // the herbalist: a table with jars and a mortar, a pot over a fire, bunches of herbs hung up to dry
    b.box(-0.35, 0.78, -0.2, 1.7, 0.07, 0.7, BOARD, 'fblrtd'); for (const s of both) for (const e of both) b.limb([-0.35 + s * 0.74, 0, -0.2 + e * 0.27], [-0.35 + s * 0.7, 0.78, -0.2 + e * 0.24], 0.045, 0.04, OAK, 4, false); for (const i of range(near(b) ? 4 : 2)) jug(b, -1 + i * 0.26, 0.85, -0.38, 0.7, [P.clay, 0x5a4a42, P.clayPale, 0x2f6f7c][i], false); b.at(0.2, 0.85, -0.1, () => { b.lathe([[0.1, 0], [0.17, 0.14], [0.13, 0.14], [0, 0.06]], n3(b, 8, 5, 4), S.travertine); if (b.level) b.limb([0.02, 0.08, 0], [0.13, 0.32, 0.03], 0.025, 0.03, S.ivory, 4) }); if (near(b)) for (const i of range(4)) dish(b, -0.95 + i * 0.27, 0.85, 0.0, 0.1, [0x7f9a48, 0xb87a36, 0x8a6a8a, 0xc8a24a][i])
    b.at(0.9, 0, 0.25, () => { for (const k of range(3)) { const a = (k * tau) / 3; b.limb([sin(a) * 0.4, 0, cos(a) * 0.4], [0, 1.25, 0], 0.025, 0.02, P.iron, 4, false) } b.lathe([[0.1, 0.4], [0.26, 0.56], [0.22, 0.76], [0.27, 0.8], [0.2, 0.8], [0, 0.7]], n3(b, 9, 6, 4), [COPPER, BRONZE, COPPER, GILT, 0x6a4520, 0x6f8a3c]); fire(b, 0, 0.04, 0, 0.8); if (near(b)) b.limb([0, 0.8, 0], [0, 1.22, 0], 0.01, 0.01, P.iron, 3) })
    if (b.level) { for (const s of both) b.limb([-0.35 + s * 0.95, 0, -0.62], [-0.35 + s * 0.95, 2.05, -0.62], 0.04, 0.035, OAK, 4); b.limb([-1.4, 1.98, -0.62], [0.7, 1.98, -0.62], 0.03, 0.03, OAK, 4); for (const i of range(near(b) ? 7 : 3)) b.at(-1.15 + i * (near(b) ? 0.27 : 0.6), 1.96, -0.62, () => { for (const k of range(near(b) ? 4 : 1)) b.limb([0, 0, 0], [(k - 1.5) * 0.06, -0.4, (k % 2) * 0.05], 0.012, 0.05, b.jit([0x7f8a4a, 0x8a6a8a, 0x5f7f3a][i % 3], 0.1), 3) }) } },
  clay: (b) => { // dug clay in wet clods, a spade, a basket and boards with lumps on them
    for (const i of range(near(b) ? 16 : 5)) { const a = i * 2.4, r = 0.28 * Math.sqrt(i); b.blob(sin(a) * r * 1.1, 0.08 + 0.32 * (1 - r / 1.2), cos(a) * r * 0.75, 0.38, 0.24, 0.32, b.jit([0xb5653f, 0x9a5236, 0xc47a4e][i % 3], 0.08), n3(b, 6, 4, 4)) } if (b.level) { b.limb([0.75, 0.3, 0.1], [1.15, 1.4, -0.25], 0.03, 0.03, P.pale, 4); b.at(0.72, 0.12, 0.12, () => b.box(0, 0, 0, 0.26, 0.34, 0.04, P.iron, 'fblrt'), 0.4, 1, 0.2); basket(b, -1.15, 0, 0.72, 0.28, 0.26, [0xb5653f, 0x9a5236], 0.11); b.at(0.55, 0, 0.85, () => { b.box(0, 0.02, 0, 0.9, 0.05, 0.4, BOARD); for (const x of [-0.26, 0.04, 0.3]) b.box(x, 0.07, 0, 0.22, 0.17, 0.24, b.jit(0xc47a4e, 0.06)) }, -0.2) } },
  ash: (b) => { for (const s of both) for (const e of both) b.limb([s * 1.4, 0, e * 0.72], [s * 1.4, 1.35, e * 0.62], 0.055, 0.045, OAK, 4); const n = near(b) ? 4 : 2; for (const j of range(n)) for (const i of range(near(b) ? 6 - (j % 2) : 2)) { const w = near(b) ? 0.24 : 0.6; b.at(0, 0.13 + j * (near(b) ? 0.23 : 0.45), (i - (near(b) ? 5 - (j % 2) : 1) / 2) * w, () => { b.limb([-1.2 + 0.1 * fleck(i, j), 0, 0], [1.2 + 0.1 * fleck(j, i), 0, 0], w * 0.52, w * 0.48, b.jit([0xc9a77a, 0xb08a5e, 0xd8bc92][(i + j) % 3], 0.07), n3(b, 5, 4, 3)) }) } if (b.level) { b.at(1.95, 0, 0.35, () => { b.lathe([[0.3, 0], [0.27, 0.42], [0, 0.43]], n3(b, 9, 6, 4), [0x8a6a4a, 0xd8bc92]); b.limb([0.05, 0.46, 0], [0.5, 0.9, 0.1], 0.025, 0.025, P.pale, 4); b.box(0.02, 0.36, 0, 0.12, 0.16, 0.05, P.iron) }) } },
  board: (b) => { // whitened boards with black letters under a little roof
    for (const s of both) b.box(s * 0.86, 0, 0, 0.13, 2.2, 0.13, OAK, 'fblr'); b.box(0, 0.72, 0, 1.6, 1.2, 0.09, MARBLE, 'fb'); for (const y of [0.66, 1.9]) b.box(0, y, 0, 1.7, 0.09, 0.15, 0xb0301f); for (const s of both) b.quad(...(s > 0 ? [[-1.02, 2.12, 0.36], [1.02, 2.12, 0.36], [1.02, 2.42, 0], [-1.02, 2.42, 0]] : [[1.02, 2.12, -0.36], [-1.02, 2.12, -0.36], [-1.02, 2.42, 0], [1.02, 2.42, 0]]), 0xcf5935)
    if (!b.level) return; b.both(() => { for (const s of both) b.tri([s * 1.0, 2.12, 0.34], [s * 1.0, 2.12, -0.34], [s * 1.0, 2.4, 0], OAK) }); if (!near(b)) return; for (const e of both) for (const i of range(7)) for (const c of [0, 1]) { const l = 0.5 + 0.14 * fleck(i, c); b.box(-0.38 + c * 0.76 - (0.66 - l) / 2, 1.74 - i * 0.14, e * 0.05, l, i ? 0.035 : 0.07, 0.006, i ? INK : 0xb0301f, e > 0 ? 'f' : 'b') } b.box(0, 0.78, 0.05, 0.02, 1.08, 0.01, 0xb0301f, 'f') },
  sacra: (b) => { b.at(0, 0, 0, () => { b.lathe([[0.42, 0], [0.42, 0.14], [0.3, 0.2], [0.26, 1.42], [0.31, 1.46], [0.31, 1.62], [0, 1.66]], n3(b, 12, 8, 5), [S.travertine, S.travertine, S.travertine, MARBLE, MARBLE, MARBLE]); if (near(b)) { b.at(0, 0, 0, () => { b.box(0, 0.62, 0.25, 0.34, 0.5, 0.05, dim(S.travertine, 0.86)); for (const i of range(3)) b.box(0, 0.98 - i * 0.13, 0.28, 0.24 - 0.04 * (i % 2), 0.03, 0.006, 0xa8322a, 'f') }) } b.at(0, 1.64, 0, () => { b.blob(0, 0.14, 0, 0.13, 0.15, 0.13, GILT, n3(b, 8, 5, 4)); b.lathe([[0.06, 0.24], [0, 0.42]], 5, GILT) }) }) },
  island: (b) => b.at(0, 0, 0, () => { // the round shrine on the Tiber Island: steps, ten columns, a cella with a door, tiles and a gilt pine cone. Drawn at full size
    const L = b.level, n = n3(b, 20, 12, 8); b.lathe([[5.4, -0.6], [5.4, 0.35], [5.05, 0.36], [5.05, 0.7], [4.7, 0.71], [4.7, 1.05], [0, 1.05]], n, [TUFA, S.travertine, S.travertine, S.travertine, S.travertine, MARBLE]); b.lathe([[2.7, 1.05], [2.7, 7.6]], n, S.ivory)
    if (near(b)) for (const y of [2.1, 3.2, 4.3, 5.4, 6.5]) b.lathe([[2.715, y], [2.73, y + 0.03], [2.715, y + 0.06]], n, dim(S.ivory, 0.75)); b.box(0, 1.05, 2.62, 1.7, 3.7, 0.24, L ? 0x6d3c24 : 0x5a3422, 'flrt'); if (L) { for (const s of both) { b.box(s * 0.98, 1.05, 2.66, 0.26, 3.95, 0.3, MARBLE, 'flrt'); if (near(b)) for (const y of [1.4, 3]) b.box(s * 0.42, y, 2.745, 0.6, 1.3, 0.03, 0x8a5230, 'fblrt') } b.box(0, 4.98, 2.68, 2.5, 0.32, 0.45, MARBLE, 'fblrtd') }
    for (const i of range(10)) { const a = ((i + 0.5) / 10) * tau; b.at(sin(a) * 4.15, 1.05, cos(a) * 4.15, () => { if (!L) return b.lathe([[0.36, 0], [0.32, 6.5]], 4, MARBLE); b.lathe([[0.52, 0], [0.54, 0.12], [0.42, 0.24], [0.38, 0.32]], n3(b, 10, 6, 4), MARBLE); b.lathe([[0.38, 0.3], [0.33, 5.6]], near(b) ? 12 : 6, S.ivory); b.lathe([[0.34, 5.6], [0.4, 5.9], [0.6, 6.4], [0.62, 6.5]], n3(b, 8, 6, 4), [GILT, MARBLE, MARBLE]); if (near(b)) for (const k of range(8)) { const e = (k / 8) * tau; b.at(sin(e) * 0.42, 5.75, cos(e) * 0.42, () => b.box(0, 0, 0, 0.16, 0.45, 0.07, MARBLE, 'flrt'), e, 1) } b.box(0, 6.42, 0, 1.15, 0.14, 1.15, MARBLE) }, a) }
    b.lathe([[4.55, 7.6], [4.55, 7.95], [4.65, 8], [4.65, 8.35], [4.95, 8.5], [4.95, 8.65]], n, [MARBLE, S.ivory, 0x2f6f7c, MARBLE, MARBLE]); b.lathe([[3.75, 7.6], [4.55, 7.6]], n, dim(MARBLE, 0.8)); const cone = (u, s, h) => { const a = u * tau, r = 5.05 * (1 - s) + 0.35 * s; return [sin(a) * r, 8.62 + 2.5 * s + h, cos(a) * r] }
    near(b) ? b.at(0, 0, 0, () => b.tiles(cone, 24, 4, [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c], { cover: 0.4, high: 0.12 })) : b.lathe([[5.05, 8.62], [0.35, 11.12]], n, 0xcf5935); b.at(0, 11.05, 0, () => { b.lathe([[0.42, 0], [0.3, 0.15], [0.5, 0.5], [0.36, 1], [0, 1.4]], n3(b, 8, 5, 4), GILT) })
  }, 0, 1 / 3),
}
work.pier = (b) => { // a jetty on posts out over the river (-x is the water): mooring rope, a basket with the catch, nets on a rail
  for (const i of range(near(b) ? 16 : 4)) { const w = near(b) ? 0.62 : 2.48; b.box(1.3 - w / 2 - i * w, 0.24, 0, w - 0.05, 0.11, 2.4 - 0.07 * fleck(i, 4), b.jit(i % 3 ? 0x9a7048 : 0x86603c, 0.08), b.level ? 'fblrtd' : 'fblrt') }
  for (const s of both) { b.limb([1.2, 0.17, s * 0.95], [-8.5, 0.17, s * 0.95], 0.09, 0.09, 0x5c3d29, 4); for (const [i, x] of [0.8, -2.3, -5.3, -8.2].entries()) { b.limb([x, -0.6, s * 1.1], [x, 1.2 + 0.16 * fleck(i, s), s * 1.1], 0.13, 0.11, 0x5c3d29, n3(b, 7, 5, 4)); if (near(b)) for (const y of [0.8, 0.87]) b.at(x, y, s * 1.1, () => b.lathe([[0.135, 0], [0.16, 0.035], [0.135, 0.07]], 7, P.rope)) } }
  if (!b.level) return
  for (const [a, c] of [[0.8, -2.3], [-2.3, -5.3], [-5.3, -8.2]]) rope(b, [a, 1.05, -1.1], [c, 1.05, -1.1], 0.22); basket(b, -3, 0.36, 0.6, 0.36, 0.28, null); if (near(b)) for (const i of range(6)) b.at(-3 + sin(i * 2) * 0.13, 0.62 + (i % 2) * 0.03, 0.6 + cos(i * 2) * 0.13, () => { b.blob(0, 0, 0, 0.055, 0.04, 0.17, b.jit([0x9fb8bf, 0xc7cfc6][i % 2], 0.08), 5); b.both(() => b.tri([0, 0, -0.14], [0.07, 0, -0.25], [-0.07, 0, -0.25], 0x8fa3aa)) }, i * 1.1)
  jug(b, -1, 0.36, 0.7, 1.2, P.clay); b.limb([-6.3, 0.35, 0.9], [-6.3, 1.6, 0.9], 0.045, 0.045, OAK, 4); b.limb([-4.2, 0.35, 0.9], [-4.2, 1.6, 0.9], 0.045, 0.045, OAK, 4); b.limb([-6.45, 1.56, 0.9], [-4.05, 1.56, 0.9], 0.035, 0.035, OAK, 4)
  b.sway(0.04, () => b.both(() => { if (!near(b)) return b.quad([-6.2, 0.75, 0.92], [-4.3, 0.7, 0.92], [-4.3, 1.55, 0.9], [-6.2, 1.55, 0.9], 0xa8926d); for (const i of range(11)) { const x = -6.2 + i * 0.19; b.quad([x, 0.72 + 0.12 * sin(i), 0.95], [x + 0.022, 0.72 + 0.12 * sin(i), 0.95], [x + 0.022, 1.55, 0.9], [x, 1.55, 0.9], 0xc7b08a) } for (const j of range(5)) b.quad([-6.2, 0.85 + j * 0.15, 0.94], [-4.28, 0.85 + j * 0.15, 0.94], [-4.28, 0.872 + j * 0.15, 0.94], [-6.2, 0.872 + j * 0.15, 0.94], 0xc7b08a) }))
}
const bound = (b) => { b.box(0, -0.2, 0, 0.95, 0.34, 0.7, TUFA, 'fblrt'); b.box(0, 0.14, 0, 0.64, 1.24, 0.34, S.travertine, 'fblr'); const n = n3(b, 8, 5, 3), f = (a, z) => [-cos(a) * 0.32, 1.38 + sin(a) * 0.32, z]; for (const i of range(n)) { const a = (pi * i) / n, e = (pi * (i + 1)) / n; b.tri([0, 1.38, 0.17], f(e, 0.17), f(a, 0.17), S.travertine); b.tri([0, 1.38, -0.17], f(a, -0.17), f(e, -0.17), S.travertine); b.quad(f(a, 0.17), f(e, 0.17), f(e, -0.17), f(a, -0.17), dim(S.travertine, 0.95)) } if (!near(b)) return; pane(b, faceTo(0, 0.17), -0.24, 0.24, 0.42, 1.34, 0.008, dim(S.travertine, 0.84)); for (const i of range(5)) b.box((i % 2) * -0.03, 1.2 - i * 0.15, 0.18, 0.38 - 0.07 * (i % 3), 0.045, 0.006, 0x9a4a36, 'f'); for (const i of range(5)) b.blob(-0.42 + i * 0.2, 0.12, 0.36 - (i % 2) * 0.08, 0.09, 0.09, 0.07, b.jit(P.leaf, 0.15), 5) }
// ---------------------------------------------------------------- the pitches: a gang's daubed stub of wall with their colour and a fire; a name board elsewhere
function gang(b, text, cloth) {
  const top = [1.5, 1.95, 1.8, 2.12, 1.7, 1.98, 1.35], X = (i) => -2.3 + (4.6 * i) / 6 // broken off unevenly
  for (const s of both) for (const i of range(6)) { const q = [[X(i), 0, s * 0.2], [X(i + 1), 0, s * 0.2], [X(i + 1), top[i + 1], s * 0.2], [X(i), top[i], s * 0.2]]; b.quad(...(s > 0 ? q : q.reverse()), b.jit(0xe3cfa8, 0.03)) }
  for (const i of range(6)) b.quad([X(i), top[i], 0.2], [X(i + 1), top[i + 1], 0.2], [X(i + 1), top[i + 1], -0.2], [X(i), top[i], -0.2], 0xb0603f); for (const s of both) b.box(s * 2.3, 0, 0, 0.01, s < 0 ? top[0] : top[6], 0.4, 0xb0603f, s < 0 ? 'l' : 'r')
  if (b.level) for (const s of both) b.box(0, 0, s * 0.215, 4.62, 0.5, 0.03, 0x9c4a34, 'fblrt')
  if (near(b)) { for (const [x, y, n] of [[-1.95, 0.53, 3], [0.15, 1.52, 3], [1.3, 0.53, 2]]) for (const j of range(n)) for (const i of range(2 + (j % 2))) b.box(x + i * 0.26 + (j % 2) * -0.12, y + j * 0.1, 0.212, 0.23, 0.075, 0.02, b.jit(0xb0603f, 0.14), 'fblrt'); for (const [x, z, r] of [[-2.55, 0.4, 0.17], [2.05, 0.5, 0.13], [1.7, 0.55, 0.1], [-1.2, -0.45, 0.15]]) b.box(x, 0, z, r * 2.2, r, r * 1.6, b.jit(0xb0603f, 0.1), 'fblrt', x) }
  if (b.level) letters(b, (u, v, h) => [u, v, 0.225 + h], text, -0.1, 0.92, 0.42, 3.7, { color: 0xa8322a, h: 0.004, out: 0, thick: 0.17 })
  b.limb([2.62, 0, 0.1], [2.62, 3.85, 0.1], 0.06, 0.05, OAK, n3(b, 6, 4, 3), false); b.limb([2.1, 3.62, 0.17], [3.14, 3.62, 0.17], 0.03, 0.03, OAK, 4); b.sway(0.06, () => drape(b, 2.16, 3.08, 2.4, 3.6, 0.19, cloth, 5))
  b.at(-2.95, 0, 0.5, () => { for (const k of range(3)) { const a = (k * tau) / 3; b.limb([sin(a) * 0.34, 0, cos(a) * 0.34], [sin(a) * 0.12, 0.75, cos(a) * 0.12], 0.03, 0.03, P.iron, 4, false) } b.lathe([[0.16, 0.7], [0.36, 0.95], [0.38, 1.06], [0.3, 1.04], [0, 0.98]], n3(b, 9, 6, 4), [P.iron, 0x3a3734, P.iron, INK]); fire(b, 0, 1, 0, 1.3) }); lamp(b, -2.95, 1.5, 0.5, 5, 0.9, 3.4)
}
function nameBoard(b, text) {
  for (const s of both) { b.limb([s * 2.2, 0, 0], [s * 2.2, 3.05, 0], 0.085, 0.07, OAK, n3(b, 6, 4, 3), false); if (near(b)) { b.at(s * 2.2, 3.03, 0, () => b.lathe([[0.11, 0], [0.09, 0.08], [0, 0.22]], 6, GILT)); b.limb([s * 2.2, 2.2, 0], [s * 1.75, 2.75, 0], 0.035, 0.035, OAK, 4); b.lathe && b.at(s * 2.2, 0, 0, () => b.lathe([[0.26, 0], [0.2, 0.16], [0, 0.17]], 7, TUFA)) } }
  b.box(0, 2.76, 0, 4.7, 0.11, 0.16, OAK, 'fblrtd'); b.box(0, 1.86, 0, 4.06, 0.84, 0.09, WINE, 'fblrtd'); if (!b.level) return; for (const s of both) { for (const y of [1.83, 2.66]) b.box(0, y, s * 0.02, 4.12, 0.06, 0.12, GILT, 'fbtd'); b.at(0, 0, 0, () => letters(b, (u, v, h) => [u, v, 0.05 + h], text, 0, 2.08, text.length > 9 ? 0.36 : 0.44, text.length > 9 ? 3.75 : 0.36 * text.length, { color: GILT, h: 0.008, out: 0, thick: 0.13 }), s > 0 ? 0 : pi) }
}
const BOARDS = { boarium: 'FORVM BOARIVM', esquiline: 'ESQVILIAE', janiculum: 'IANICVLVM', appia: 'VIA APPIA', caelius: 'MONS CAELIVS', harena: 'HARENA', castra: 'CASTRA', fines: 'FINES VRBIS' }
const all = {
  'gang-milo': (b) => gang(b, 'MILONEM COS', 0x2c6e8c), 'gang-clodius': (b) => gang(b, 'CLODIVS VIVIT', 0xa8322a), ...Object.fromEntries(Object.entries(BOARDS).map(([k, t]) => ['sign-' + k, (b) => nameBoard(b, t)])),
  jars: (b) => { for (const j of range(2)) for (const i of range(3)) amphora(b, -1.07 + i * 1.07 + (j ? 0.12 : 0), -0.04, j * 0.9, 1.05 + 0.12 * fleck(i, j), b.jit([P.clay, P.clayPale, 0xb5653f][(i + j) % 3], 0.07), (fleck(j, i) - 0.5) * 0.16, i * 2 + j); if (b.level) { b.box(0, 0.4, -0.32, 3.1, 0.08, 0.08, OAK); for (const s of both) b.box(s * 1.5, 0, -0.32, 0.1, 0.62, 0.1, OAK, 'fblrt') } if (near(b)) for (const i of range(9)) b.at(-1.4 + i * 0.34, 0.01, 0.45 + 0.7 * fleck(i, 7), () => b.box(0, 0, 0, 0.3, 0.025, 0.05, 0xd8bc7a, 't'), i) }, // wine jars in straw
  ...Object.fromEntries(Object.entries(stalls).filter(([k]) => k !== 'silver').map(([k, f]) => ['stall-' + k, f])), bankers, ...loose,
  'banner-a': (b) => banner(b, 0xa8322a, wreath), 'banner-b': (b) => banner(b, 0x7a2a4a, star), 'banner-c': (b) => banner(b, 0x1f5b66, palms),
  ...Object.fromEntries(Object.entries(statues).map(([k, f]) => ['god-' + k, f])), ...Object.fromEntries(Object.entries(heads).map(([k, f]) => ['water-' + k, (b) => fountain(b, f)])),
  lares, altar: Q.altar[0], bound, ...work,
}
export default { id: 'kit-street', kind: 'grand', name: 'Stalls, statues, fountains, shrines and workplaces', pieces: Object.fromEntries(Object.entries(all).map(([k, f]) => ['street-' + k, { draw: f }])) }
