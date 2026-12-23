// Porta Fontinalis, the gate of the springs, between the Capitol and the Quirinal. `gate` (tufa, one wide arch, wreaths), `spring` (three spouts and a basin towards the city), `portico` (the covered walk to the altar of Mars begins outside), `people`.
// All measures come from D in gallery/plan/mark138.js. +z looks into the city, -z out to the Field of Mars.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, pane, slab } from '../kit/forum.js'
import { slope, merlons, dim } from '../kit/parts.js'
import { TUFA, wideGate, faces, arcOf } from '../kit/gates.js'
import { D } from '../gallery/plan/mark138.js'
const pi = Math.PI, { sin, cos } = Math, SIDES = [1, -1], near = (b) => b.level === 2
const LEAF = 0x6d8a3a, LEAF2 = 0x87a045, FLOWER = [0xd8573f, 0xf0c25a, 0xf3ead6], WATER = 0x4fb3c4, FOAM = 0xd6f3f2, TRAV = S.travertine
const out = (b, fn) => b.at(0, 0, 0, fn, 0, 1, pi / 2) // something turned, its axis out of the wall
function gate(b) {
  const L = b.level
  wideGate(b, D, { tones: [TUFA.yellow, TUFA.red], ring: [TRAV, 0xcdb27c] })
  b.frame(L ? [[0.02, D.top - 0.02], [0.3, D.top + 0.12, 0.8], [0.3, D.top + 0.42], [0, D.top + 0.46]] : [[0.02, D.top], [0.28, D.top + 0.45]], D.xl, D.xr, D.z0, D.z1, TRAV, 99)
  b.quad([D.xl - 0.28, D.top + 0.45, D.z1 + 0.28], [D.xr + 0.28, D.top + 0.45, D.z1 + 0.28], [D.xr + 0.28, D.top + 0.45, D.z0 - 0.28], [D.xl - 0.28, D.top + 0.45, D.z0 - 0.28], dim(TRAV, 0.85))
  for (const z of [D.z1 - 0.2, D.z0 + 0.2]) merlons(b, D.xl, z, D.xr, z, D.top + 0.45, TUFA.yellow, L ? { w: 1.5, gap: 1.3, h: 1.15, t: 0.7 } : { w: 3.6, gap: 3.4, h: 1.15, t: 0.7 })
  // a rope of leaves under the ring, on both faces, with a wreath at the keystone
  const A = arcOf(D), n = near(b) ? 16 : L ? 10 : 6
  for (const [m] of faces(D)) {
    for (let i = 0; i < n; i++) { const t = (k) => -1 + (2 * k) / n, dip = (k) => D.ring + 0.42 - (L ? 0.4 * Math.abs(sin((k * pi * 4) / n)) : 0.2), w = L ? 0.17 : 0.24, P = (k, q) => { const p = A.at(t(k) * 0.97, dip(k) + q); return m(p[0], p[1], 0.17) }; b.quad(P(i, -w), P(i + 1, -w), P(i + 1, w), P(i, w), b.jit(i % 2 ? LEAF : LEAF2, L ? 0.08 : 0)) }
    if (near(b)) for (let i = 1; i < 8; i++) { const p = A.at((-1 + i / 4) * 0.97, D.ring + 0.42); K.on(b, m, p[0], p[1], 0.19, () => out(b, () => b.lathe([[0.2, 0], [0, 0.12]], 5, FLOWER[i % 3]))) }
    const c = A.at(0, D.ring * 0.5), N = near(b) ? 10 : L ? 6 : 0
    for (let i = 0; i < N; i++) { const a = (2 * pi * i) / N, e = (2 * pi * (i + 1)) / N, Q = (f, r) => m(c[0] + sin(f) * r, c[1] + cos(f) * r, 0.26); b.quad(Q(a, 0.36), Q(e, 0.36), Q(e, 0.62), Q(a, 0.62), b.jit(i % 2 ? LEAF : LEAF2, 0.08)) }
  }
  for (const s of SIDES) K.torch(b, s * D.r, 2.7, D.z1 - 0.7, (-s * pi) / 2, { power: 6, halo: 0.9 })
}
function spring(b) {
  const L = b.level, B = D.basin, W = B.w / 2, z = D.z1, y = B.h
  b.at(B.x, 0, z, () => {
    const m = faceTo(0, 0)
    if (L) { pane(b, m, -W, W, y, 2.55, 0.05, 0x9c4632); b.box(0, 2.55, 0.1, B.w + 0.3, 0.2, 0.24, TRAV, 'flrtd') } else pane(b, m, -W, W, y, 2.7, 0.08, 0x9c4632)
    b.box(0, 0, B.d / 2, B.w, y - 0.12, B.d, dim(TRAV, 0.92), 'flr')
    const i = W - 0.24, o = B.d - 0.24
    if (!L) return slab(b, -W, W, 0, B.d, y, WATER)
    for (const [a, c, e, f] of [[-W, W, o, B.d], [-W, -i, 0, o], [i, W, 0, o]]) slab(b, a, c, e, f, y, TRAV)
    for (const [a, c, e, f] of [[-W, W, B.d, B.d]]) b.quad([a, y - 0.12, e], [c, y - 0.12, e], [c, y, f], [a, y, f], TRAV)
    for (const s of SIDES) { const q = [[s * W, y - 0.12, B.d], [s * W, y - 0.12, 0], [s * W, y, 0], [s * W, y, B.d]]; b.quad(...(s > 0 ? q : q.reverse()), TRAV) }
    slab(b, -i, i, 0, o, y - 0.09, WATER)
    for (const u of B.spouts) {
      K.on(b, m, u, 1.75, 0.05, () => { out(b, () => b.lathe([[0.36, 0], [0.36, 0.08], [0, 0.16]], near(b) ? 9 : 5, [0xc98a3e, 0xa8702f])); if (near(b)) { b.blob(0, 0, 0.16, 0.2, 0.24, 0.16, 0xe0a552, 6); for (const s of SIDES) b.box(s * 0.09, 0.04, 0.3, 0.05, 0.05, 0.02, 0x4a2e26, 'f') } })
      const fall = [[0.26, 1.62], [0.42, 1.45], [0.52, 1.1], [0.56, y - 0.08]], w = near(b) ? 0.09 : 0.11
      for (let k = 0; k < 3; k++) { const [a, p] = fall[k], [c, q] = fall[k + 1]; b.both(() => b.quad([u - w, q, c], [u + w, q, c], [u + w, p, a], [u - w, p, a], k ? FOAM : 0xa9e2e6)) }
      if (near(b)) for (const [r, c] of [[0.34, FOAM], [0.2, WATER]]) b.at(u, y - 0.085 + (r < 0.3 ? 0.01 : 0), 0.56, () => b.lathe([[r, 0], [0, 0]], 7, c))
    }
    if (near(b)) for (const [u, v] of [[-1.5, 0.95], [1.62, 0.4]]) b.at(u, y - 0.07, v, () => { for (let k = 0; k < 6; k++) { const a = (pi * k) / 3, e = a + pi / 3; b.quad([sin(a) * 0.15, 0, cos(a) * 0.15], [sin(a) * 0.27, 0, cos(a) * 0.27], [sin(e) * 0.27, 0, cos(e) * 0.27], [sin(e) * 0.15, 0, cos(e) * 0.15], k % 3 ? LEAF2 : FLOWER[k ? 1 : 0]) } }) // wreaths thrown in
  })
}
function portico(b) {
  const L = b.level, q = D.walk, n = q.n, x = (i) => q.x0 + ((q.x1 - q.x0) * i) / (n - 1), mid = (q.x0 + q.x1) / 2, w = q.x1 - q.x0 + 0.6
  for (let i = 0; i < n; i++) b.at(x(i), 0, q.z, () => (L ? b.lathe([[0.36, 0], [0.36, 0.16], [0.27, 0.2], [0.23, q.h - 0.3], [0.34, q.h - 0.16], [0.36, q.h]], near(b) ? 8 : 5, [TRAV, TRAV, S.luna, TRAV, TRAV]) : b.box(0, 0, 0, 0.5, q.h, 0.5, S.luna, 'fblr')))
  b.box(mid, q.h, q.z, w, 0.42, 0.5, 0x8d4a34, L ? 'fblrd' : 'fb')
  if (L) for (const s of SIDES) pane(b, faceTo(mid, q.z, s > 0 ? 0 : pi), -w / 2, w / 2, q.h + 0.14, q.h + 0.24, 0.27, 0xe9cf95)
  const y0 = q.h + 0.36, y1 = q.h + 1.5, e = q.z - 0.42, back = D.z0
  if (L) slope(b, (u, s, h) => [mid + (0.5 - u) * w, y0 + (y1 - y0) * s + h, e + (back - e) * s], w, 3.4)
  else b.both(() => b.quad([mid + w / 2, y0, e], [mid - w / 2, y0, e], [mid - w / 2, y1, back], [mid + w / 2, y1, back], 0xcf5a34))
  if (L) { b.quad([mid - w / 2, y0 - 0.02, e], [mid + w / 2, y0 - 0.02, e], [mid + w / 2, y1 - 0.02, back], [mid - w / 2, y1 - 0.02, back], 0x7a4a30); for (const s of SIDES) { const X = mid + (s * w) / 2, t = [[X, y0, e], [X, y0, back], [X, y1, back]]; b.both(() => b.tri(...t, 0xe6cfa3)) } }
  // a gilded shield for the two brothers in office, over the way in from the gate
  if (L) K.on(b, faceTo(0, D.z0, pi), -(q.x1 - 1.4), q.h + 3.1, 0.02, () => out(b, () => b.lathe([[0.78, 0], [0.78, 0.07], [0.62, 0.1], [0, 0.22]], near(b) ? 12 : 7, [0xc98a3e, 0xe0a552, 0xb5422f])))
}
function people(b) {
  const L = b.level, c = D.cobbler
  b.at(c.x, 0, c.z, () => K.person(b, { sit: true, tunic: 0x7f8f55, hair: 0x2f1a12, carry: () => b.box(0, 0, 0, 0.16, 0.12, 0.34, 0xb5422f, 'fblrt') })) // the shoemaker by the gate
  if (!L) return
  b.box(c.x, 0, c.z - 0.12, 0.8, 0.5, 0.5, 0x7d452a, 'fblrt')
  b.at(c.x - 1.35, 0, c.z - 0.1, () => { b.box(0, 0.62, 0, 1.3, 0.1, 0.5, 0xa9683c, 'fblrtd'); for (const s of SIDES) b.box(s * 0.52, 0, 0, 0.1, 0.62, 0.42, 0x7d452a, 'fblr'); if (near(b)) for (let i = 0; i < 6; i++) b.box(-0.5 + i * 0.2, 0.72, 0.02, 0.12, 0.11, 0.32, [0xb5422f, 0x7a4a2c, 0xd9a24e][i >> 1], 'fblrt') })
}
export default {
  id: 'mark138', kind: 'grand', name: 'Porta Fontinalis', sub: 'A gate of the old city wall, below the Capitol',
  notes: [
    { kind: 'known', text: 'A gate of the old city wall. Nobody has found it. Most place it here, between the Capitol and the Quirinal, where the road to the Field of Mars left the city.' },
    { kind: 'known', text: 'In 193 BC two aediles, Lepidus and Paullus, built a covered walk from this gate to the altar of Mars. Its first columns stand on the outer side.' },
    { kind: 'likely', text: 'Its name probably comes from springs, “fontes”.' },
    { kind: 'known', text: 'On the feast of springs, 13 October, Romans threw wreaths into springs and crowned the wells.' },
    { kind: 'known', text: 'Piso built over this gate to join his houses. After his trial in AD 20 the Senate had that part pulled down.' },
    { kind: 'known', text: 'A shoemaker by this gate is known from his gravestone. He worked here under the emperors, long after 49 BC.' },
    { kind: 'likely', text: 'The big blocks of squared tufa: pieces of the wall built that way still stand elsewhere in Rome.' },
    { kind: 'guessed', text: 'The gate’s shape, battlements and size. An early arch in Rome, perhaps from this wall, spans only 3.3 m; ours is as wide as the street.' },
    { kind: 'guessed', text: 'The basin with its three spouts, the look of the covered walk, and the wreaths: nothing says this gate had any, least of all in January.' },
  ],
  pieces: { gate: { w: 28.4, d: 5, h: 12.3, cell: 0.2, reach: 7, draw: gate }, spring: { cell: 0.12, draw: spring }, portico: { cell: 0.12, draw: portico }, people: { cell: 0.1, draw: people } },
}
