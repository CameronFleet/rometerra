// The bridges and the aqueducts on arches (sources/kit-bridges.md). A bridge is put together from spans, piers and banks along
// its deck (+x), at the height and width the game has: the river stands as high as the banks, so only the arches' crowns show.
// An aqueduct is piers and the arches between them. First tint: the brick or stone; everything is closed from below.
import { P, C, dim } from '../kit/parts.js'
const { max, min, round, sin, cos, sqrt, PI: pi } = Math
export const SPAN = 8, HALF = 5.5, TIMBER = 4.8
export const AQUA = { step: 11, pier: 2.3, deep: 2.1, spring: 6.1, top: 12.8 }
const W = [1, 1, 1], PALE = [1.1, 1.07, 1], DEEP = [0.78, 0.75, 0.71], HOLE = 0x2c3a36, BRONZE = 0x7a6a35, WOODS = [0x8a6040, 0x7d5638, 0x946a47]
const tint = (b, fn) => b.flag(1, fn)
const front = (z) => (u, v, h = 0) => [u, v, z + h], back = (z) => (u, v, h = 0) => [-u, v, z - h]
const both = (z) => [front(z), back(-z)]
// The deck's slabs over a length, their top where the paving expects it.
const deck = (b, l, tones, n, flagged = true) => { const go = () => { for (let i = 0; i < n; i++) b.box(-l / 2 + (l * (i + 0.5)) / n, -0.06, 0, l / n - (b.fine ? 0.03 : 0), 0.18, HALF * 2, b.level ? b.jit(tones[i % tones.length], 0.04) : tones[0], b.fine ? 'fblrt' : 'fbt') }; flagged ? tint(b, go) : go() }
// Side of a span: stone with the crown of its arch, and the dark water under it.
function side(b, m, l, r = l / 2 - 0.85) {
  const n = b.fine ? 9 : b.level ? 5 : 3, y = (u) => -0.16 + 0.74 * sqrt(max(0, 1 - (u / r) ** 2)), at = (i) => -r + (2 * r * i) / n
  tint(b, () => { b.quad(m(-l / 2, -0.16), m(l / 2, -0.16), m(l / 2, 0.8), m(-l / 2, 0.8), W) })
  for (let i = 0; i < n; i++) b.quad(m(at(i), -0.16, 0.02), m(at(i + 1), -0.16, 0.02), m(at(i + 1), y(at(i + 1)), 0.02), m(at(i), y(at(i)), 0.02), HOLE)
  if (!b.level) return
  tint(b, () => { for (let i = 0; i < n; i++) { const a = at(i), c = at(i + 1), k = (u) => 1 + 0.2 / r, o = (u) => [u * k(u), y(u) + 0.17]; b.quad(m(a, y(a), 0.07), m(c, y(c), 0.07), m(...o(c), 0.07), m(...o(a), 0.07), b.jit(i % 2 ? PALE : [0.9, 0.87, 0.82], 0.04)); b.quad(m(a, y(a), 0), m(c, y(c), 0), m(c, y(c), 0.07), m(a, y(a), 0.07), DEEP) } })
}
function parapet(b, m, l) { // m: the parapet's middle line, outwards
  const o = 0.22, c = 0.31
  tint(b, () => {
    b.quad(m(l / 2, 0.06, -o), m(-l / 2, 0.06, -o), m(-l / 2, 0.8, -o), m(l / 2, 0.8, -o), W)
    b.quad(m(-l / 2, 0.76, c), m(l / 2, 0.76, c), m(l / 2, 0.9, c), m(-l / 2, 0.9, c), PALE); b.quad(m(l / 2, 0.76, -c), m(-l / 2, 0.76, -c), m(-l / 2, 0.9, -c), m(l / 2, 0.9, -c), PALE)
    b.quad(m(-l / 2, 0.9, c), m(l / 2, 0.9, c), m(l / 2, 0.9, -c), m(-l / 2, 0.9, -c), PALE)
    if (b.fine) for (let i = 0; i < 4; i++) { const a = -l / 2 + (l * i) / 4 + 0.22, e = a + l / 4 - 0.44; b.quad(m(e, 0.24, -o - 0.03), m(a, 0.24, -o - 0.03), m(a, 0.66, -o - 0.03), m(e, 0.66, -o - 0.03), [0.9, 0.87, 0.81]) }
  })
}
const span = (b) => { deck(b, SPAN, [W, [0.94, 0.92, 0.88], PALE], b.fine ? 4 : 1); for (const m of both(HALF + 0.32)) side(b, m, SPAN); for (const m of both(HALF + 0.1)) parapet(b, m, SPAN) }
// The Fabrician bridge's own railing: stone posts, bronze lattice between them.
function railed(b) {
  deck(b, SPAN, [W, [0.94, 0.92, 0.88], PALE], b.fine ? 4 : 1)
  for (const m of both(HALF + 0.32)) side(b, m, SPAN)
  for (const m of both(HALF + 0.1)) {
    const n = 4, step = SPAN / n
    tint(b, () => { b.quad(m(SPAN / 2, 0.06, -0.22), m(-SPAN / 2, 0.06, -0.22), m(-SPAN / 2, 0.34, -0.22), m(SPAN / 2, 0.34, -0.22), W) })
    b.both(() => {
      if (!b.fine) return b.quad(m(-SPAN / 2, 0.8), m(SPAN / 2, 0.8), m(SPAN / 2, 1.06), m(-SPAN / 2, 1.06), BRONZE)
      b.quad(m(-SPAN / 2, 0.98), m(SPAN / 2, 0.98), m(SPAN / 2, 1.08), m(-SPAN / 2, 1.08), BRONZE)
      for (let i = 0; i < n * 3; i++) { const a = -SPAN / 2 + (step / 3) * i, c = a + step / 3, t = 0.05; for (const [p, q] of [[0.8, 0.98], [0.98, 0.8]]) b.quad(m(a, p - t / 2), m(c, q - t / 2), m(c, q + t / 2), m(a, p + t / 2), BRONZE) }
    })
    tint(b, () => b.quad(m(-SPAN / 2, 0.8, 0.22), m(SPAN / 2, 0.8, 0.22), m(SPAN / 2, 0.8, -0.22), m(-SPAN / 2, 0.8, -0.22), PALE))
    if (b.level) tint(b, () => { for (let i = 0; i < n; i++) { const u = -SPAN / 2 + step * (i + 0.5), p = m(u, 0); b.box(p[0], 0.06, p[2], 0.34, 1.12, 0.5, PALE) } })
  }
}
// A pier in the river: pointed towards the stream on both sides. flood: a small arch through it, for high water.
function pier(b, flood) {
  tint(b, () => {
    for (const s of [-1, 1]) {
      const z0 = s * (HALF + 0.3), tip = s * (HALF + 2.3), w = flood ? 1.5 : 1.05, y = 0.56, top = 0.78
      const A = [-w, z0], B = [0, tip], D = [w, z0], up = (p, v, k = 1) => [p[0] * k, v, z0 + (p[1] - z0) * k]
      const list = s > 0 ? [[A, B], [B, D]] : [[D, B], [B, A]]
      for (const [p, q] of list) { b.quad(up(p, -0.16), up(q, -0.16), up(q, y), up(p, y), W); b.quad(up(p, y, 1.08), up(q, y, 1.08), up(q, y + 0.12, 1.08), up(p, y + 0.12, 1.08), PALE); b.tri(up(p, y + 0.12, 1.08), up(q, y + 0.12, 1.08), [0, top + 0.12, z0], PALE) }
    }
  })
  if (!b.level) return
  for (const m of both(HALF + 0.32)) {
    tint(b, () => { const w = flood ? 1.5 : 0.8; b.quad(m(-w, -0.16, 0.06), m(w, -0.16, 0.06), m(w, 1.02, 0.06), m(-w, 1.02, 0.06), PALE); b.quad(m(-w, 1.02, 0.06), m(w, 1.02, 0.06), m(w, 1.02, -0.5), m(-w, 1.02, -0.5), PALE); b.quad(m(w, 0.1, -0.5), m(-w, 0.1, -0.5), m(-w, 1.02, -0.5), m(w, 1.02, -0.5), PALE); for (const s of [-1, 1]) { const q = [m(s * w, 0, -0.5), m(s * w, 0, 0.06), m(s * w, 1.02, 0.06), m(s * w, 1.02, -0.5)]; b.quad(...(s > 0 ? q.reverse() : q), W) } })
    if (flood) { const n = b.fine ? 6 : 3; for (let i = 0; i < n; i++) { const p = (pi * i) / n, q = (pi * (i + 1)) / n; b.tri(m(0, 0.3, 0.09), m(cos(p) * 0.75, 0.3 + sin(p) * 0.5, 0.09), m(cos(q) * 0.75, 0.3 + sin(q) * 0.5, 0.09), HOLE) } b.quad(m(-0.75, 0, 0.09), m(0.75, 0, 0.09), m(0.75, 0.3, 0.09), m(-0.75, 0.3, 0.09), HOLE) }
  }
}
// Where a bridge comes to land: a block on each side of the way.
const bank = (b) => { for (const s of [-1, 1]) tint(b, () => { b.box(0, -0.4, s * 5.9, 2, 1.63, 1.5, W); b.box(0, 1.2, s * 5.9, 2.2, 0.16, 1.7, PALE, 'fblrtd'); if (b.fine) b.box(0, 1.36, s * 5.9, 1.5, 0.14, 1.05, W) }) }
// A post with a head that looks four ways, on each parapet.
function herm(b) {
  for (const s of [-1, 1]) b.at(0, 0, s * (HALF + 0.1), () => {
    tint(b, () => { b.box(0, 0.06, 0, 0.42, 1.55, 0.42, PALE); if (b.level) b.box(0, 1.61, 0, 0.5, 0.08, 0.5, W, 'fblrtd') })
    if (!b.level) return
    tint(b, () => b.blob(0, 1.98, 0, 0.25, 0.32, 0.25, PALE, b.fine ? 8 : 4))
    if (b.fine) for (let k = 0; k < 4; k++) b.at(0, 1.96, 0, () => { tint(b, () => { b.box(0, -0.02, 0.24, 0.07, 0.14, 0.07, PALE); b.box(0, -0.28, 0.19, 0.24, 0.2, 0.12, [0.88, 0.85, 0.8]) }); for (const e of [-1, 1]) b.quad([e * 0.09 - 0.035, 0.08, 0.255], [e * 0.09 + 0.035, 0.08, 0.255], [e * 0.09 + 0.035, 0.13, 0.25], [e * 0.09 - 0.035, 0.13, 0.25], P.tufaDark) }, (k * pi) / 2)
  })
}
// The bridge on piles: all of wood, pegged and bound, no iron in it.
function timber(b) {
  const l = TIMBER, n = b.fine ? 6 : b.level ? 2 : 1
  for (let i = 0; i < n; i++) b.box(-l / 2 + (l * (i + 0.5)) / n, -0.06, 0, l / n - (b.fine ? 0.06 : 0), 0.18, HALF * 2, b.level ? b.jit(WOODS[i % 3], 0.05) : WOODS[0], b.fine ? 'fblrt' : 'fbt')
  for (const s of [-1, 1]) {
    const z = s * 5.6
    for (const y of b.level ? [0.5, 0.92] : [0.8]) b.box(0, y, z, l, b.level ? 0.1 : 0.25, 0.14, 0x6f4a30, 'fbtd')
    if (!b.level) continue
    for (const u of [-l / 4, l / 4]) {
      b.box(u, -0.15, z, 0.2, 1.3, 0.2, 0x6f4a30)
      b.limb([u, -0.3, s * 6.35], [u, 0.62, s * 6.0], 0.2, 0.18, 0x5c3d29, b.fine ? 7 : 4)
      if (b.fine) b.at(u, 0.42, s * 6.05, () => b.lathe([[0.215, 0], [0.215, 0.12]], 7, P.rope))
    }
    if (b.fine) for (const [p, q] of [[-l / 4, l / 4]]) b.limb([p, 0.16, z], [q, 0.9, z], 0.045, 0.045, 0x7d5638, 4)
  }
}
// ---- The aqueduct. A pier with all it carries, and the arch to the next one (from a pier's side to the other's).
const bands = (b, m, a, c, wide = 0) => { tint(b, () => { for (const [y, t, h] of [[10.5, 10.72, 0.14], [12.5, AQUA.top, 0.22]]) { b.quad(m(a - wide, y, h), m(c + wide, y, h), m(c + wide, t, h), m(a - wide, t, h), PALE); if (b.level) b.quad(m(a - wide, t, h), m(c + wide, t, h), m(c + wide, t, 0), m(a - wide, t, 0), PALE), b.quad(m(a - wide, y, 0), m(c + wide, y, 0), m(c + wide, y, h), m(a - wide, y, h), DEEP) } }) }
const rows = (b, m, a, c, y0, y1, high) => { const n = b.fine ? max(1, round((y1 - y0) / high)) : 1; for (let j = 0; j < n; j++) b.quad(m(a, y0 + ((y1 - y0) * j) / n), m(c, y0 + ((y1 - y0) * j) / n), m(c, y0 + ((y1 - y0) * (j + 1)) / n), m(a, y0 + ((y1 - y0) * (j + 1)) / n), b.level ? b.jit(W, 0.06) : W) }
function aqPier(b) {
  const { pier: w, deep: d, spring, top } = AQUA, x = w / 2, z = d / 2, left = (u, v, h = 0) => [-x - h, v, u], right = (u, v, h = 0) => [x + h, v, -u]
  tint(b, () => { for (const m of both(z)) rows(b, m, -x, x, -1.6, top, 0.85); for (const m of [left, right]) rows(b, m, -z, z, -1.6, top, 1.4); b.quad([-x, top, z], [x, top, z], [x, top, -z], [-x, top, -z], PALE) })
  for (const m of both(z)) bands(b, m, -x, x)
  if (!b.level) return
  tint(b, () => { b.box(0, spring - 0.32, 0, w + 0.36, 0.32, d + 0.36, PALE, 'fblrtd'); b.box(0, -1.6, 0, w + 0.3, 2.1, d + 0.3, [0.9, 0.86, 0.8]) })
  for (const m of [left, right]) b.quad(m(-0.42, 10.95, 0.03), m(0.42, 10.95, 0.03), m(0.42, 12.35, 0.03), m(-0.42, 12.35, 0.03), 0x3b231b) // the channel, where nothing follows
}
function aqSpan(b) {
  const { step, pier: w, deep: d, spring, top } = AQUA, r = (step - w) / 2, z = d / 2 - 0.02, n = b.fine ? 11 : b.level ? 7 : 5, at = (i, q = 0) => [-cos((pi * i) / n) * (r + q), spring + sin((pi * i) / n) * (r + q)]
  for (const m of both(z)) {
    tint(b, () => {
      for (let i = 0; i < n; i++) { const [p, q] = [at(i), at(i + 1)]; b.quad(m(p[0], p[1]), m(q[0], q[1]), m(q[0], 10.6), m(p[0], 10.6), b.level ? b.jit(W, 0.04) : W) }
      rows(b, m, -r, r, 10.6, top, 0.95)
      if (b.level) for (let i = 0; i < n; i++) { const c = (q) => [max(-r, min(r, q[0])), q[1]], [p, q, u, v] = [at(i), at(i + 1), c(at(i + 1, 0.62)), c(at(i, 0.62))]; b.quad(m(...p, 0.06), m(...q, 0.06), m(...u, 0.06), m(...v, 0.06), b.jit(i % 2 ? PALE : [0.86, 0.82, 0.78], 0.04)) }
    })
    bands(b, m, -r, r)
  }
  tint(b, () => { for (let i = 0; i < n; i++) { const p = at(i), q = at(i + 1); b.quad([q[0], q[1], z + 0.06], [p[0], p[1], z + 0.06], [p[0], p[1], -z - 0.06], [q[0], q[1], -z - 0.06], b.level ? b.jit([0.86, 0.83, 0.79], 0.05) : DEEP) } b.quad([-r, top, z], [r, top, z], [r, top, -z], [-r, top, -z], PALE) })
}
const piece = (w, d, h, draw) => ({ w, d, h, ground: 0.35, draw })
export default {
  id: 'kit-bridges', kind: 'street', name: 'Bridges and aqueducts', sub: 'From the wooden bridge of the kings to Nero’s arches',
  pieces: {
    'bridges-span': piece(8, 12, 1, span), 'bridges-railed': piece(8, 12, 1.2, railed), 'bridges-pier': piece(2, 16, 1, (b) => pier(b, false)), 'bridges-flood': piece(3, 16, 1, (b) => pier(b, true)),
    'bridges-bank': piece(2, 13, 1.4, bank), 'bridges-herm': piece(0.5, 12, 2.3, herm), 'bridges-timber': piece(4.8, 13, 1, timber),
    'bridges-aqpier': piece(2.6, 2.5, 12.8, aqPier), 'bridges-aqspan': piece(8.7, 2.2, 12.8, aqSpan),
  },
}
