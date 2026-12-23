// Porta Capena, where the Appian Way leaves the city. `gate` (grey tufa, one low arch, a stump of the wall), `water` (the aqueduct over it, its tank, what drips and where it is caught), `people`.
// All measures come from D in gallery/plan/mark129.js. -z looks into the city, +z out along the Appian Way.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, pane, slab } from '../kit/forum.js'
import { dim, slope } from '../kit/parts.js'
import { TUFA, wideGate, faces, arcOf } from '../kit/gates.js'
import { D } from '../gallery/plan/mark129.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt } = Math, SIDES = [1, -1], near = (b) => b.level === 2
const TRAV = S.travertine, BRICK = 0xb8593c, PALE = 0xd98a5e, MOSS = 0x5f7f3a, WET = 0x5e6a5c, WATER = 0x4fb3c4, FOAM = 0xd6f3f2, LEAD = 0x7f8a92
const A = arcOf(D), Q = D.water, X0 = D.tank.x1, X1 = D.xr, bay = (X1 - X0) / Q.n
function gate(b) {
  const L = b.level, zm = (D.z0 + D.z1) / 2
  wideGate(b, D, { tones: [TUFA.grey, 0x857a66], ring: [0x8d8470, 0xa89a7c] })
  b.frame(L ? [[0.02, D.top - 0.02], [0.24, D.top + 0.1, 0.8], [0.24, Q.y - 0.04], [0, Q.y]] : [[0.02, D.top], [0.22, Q.y]], D.xl, D.xr, D.z0, D.z1, TRAV, 99)
  b.quad([D.xl, Q.y, D.z1], [D.xr, Q.y, D.z1], [D.xr, Q.y, D.z0], [D.xl, Q.y, D.z0], dim(TRAV, 0.85))
  let x = D.xl // the old wall, robbed down in steps; bushes grow on it
  for (const [to, h] of D.stump) {
    const n = L === 2 ? Math.round(h / D.course) : 1
    for (let j = 0; j < n; j++) b.box((x + to) / 2 - (n > 1 ? (j % 2) * 0.03 : 0), (h * j) / n, zm, x - to, h / n - (n > 1 ? 0.03 : 0), 3.2 - (n > 1 ? (j % 2) * 0.08 : 0), b.jit(j % 3 === 1 ? 0x857a66 : TUFA.grey, L ? 0.07 : 0), j === n - 1 ? 'fblt' : 'fbl')
    if (L) for (const z of [-0.8, 0.7]) b.blob((x + to) / 2, h + 0.12, zm + z, 0.45, 0.34, 0.5, b.jit(z > 0 ? MOSS : 0x7a9444, 0.08), near(b) ? 6 : 4)
    x = to
  }
  // wet and green where the water comes through: down both faces from the channel, and round the crown
  if (L) for (const [m, , e] of faces(D)) { const f = e === D.xr ? 1 : -1; for (const [u, w, v0, v1, c] of [[-3.2, 0.5, 7.7, 8.7, MOSS], [0.4, 0.8, 8.1, 8.7, WET], [2.9, 0.42, 7.6, 8.7, MOSS], [-8.6, 0.7, 3.2, 8.7, WET], [-8.1, 0.32, 1.9, 6.2, MOSS], [7.9, 0.45, 5, 8.7, WET]]) for (let i = -1; i < 2; i++) { const o = f * u + i * w * 0.62, q = w * 0.34, low = v1 - (v1 - v0) * [0.55, 1, 0.78][i + 1]; b.quad(m(o - q * 0.55, low, 0.125), m(o + q * 0.55, low, 0.125), m(o + q, v1, 0.125), m(o - q, v1, 0.125), b.jit(c, 0.09)) } }
  for (const s of SIDES) K.torch(b, s * D.r, 2.7, D.z0 + 0.7, (-s * pi) / 2, { power: 6, halo: 0.9 })
}
function water(b) {
  const L = b.level, H = Q.high, r = (bay - Q.pier) / 2, sp = Q.spring
  // a row of brick arches carries the channel over the gate
  for (const s of SIDES) {
    const m = faceTo(0, Q.z + s * Q.half, s > 0 ? 0 : pi)
    for (let i = 0; i < Q.n; i++) {
      const c = s * (X0 + bay * (i + 0.5)), N = near(b) ? 6 : L ? 4 : 2, p = (u, v, h = 0) => m(c + u, Q.y + v, h)
      for (const [a, e] of [[-bay / 2, -r], [r, bay / 2]]) b.quad(p(a, 0), p(e, 0), p(e, H), p(a, H), b.jit(BRICK, L ? 0.05 : 0))
      for (let k = 0; k < N; k++) { const f = (t) => [-cos((pi * t) / N) * r, sp + sin((pi * t) / N) * r], g = f(k), h = f(k + 1); b.quad(p(g[0], g[1]), p(h[0], h[1]), p(h[0], H), p(g[0], H), BRICK); if (near(b)) { const o = (q) => [q[0] * 1.24, sp + (q[1] - sp) * 1.24], G = o(g), J = o(h); b.quad(p(...g, 0.05), p(...h, 0.05), p(...J, 0.05), p(...G, 0.05), k % 2 ? PALE : 0xc86a45) } }
    }
    if (L) pane(b, m, ...(s > 0 ? [X0, X1] : [-X1, -X0]), Q.y + H - 0.02, Q.y + H + 0.16, 0.07, TRAV)
    pane(b, m, ...(s > 0 ? [X0, X1] : [-X1, -X0]), Q.y + H, Q.top - 0.2, 0.03, 0xc9a072)
  }
  if (L) for (let i = 0; i < Q.n; i++) { const c = X0 + bay * (i + 0.5), N = near(b) ? 6 : 3; for (const s of SIDES) { const q = [[c + s * r, Q.y, Q.z + Q.half], [c + s * r, Q.y, Q.z - Q.half], [c + s * r, Q.y + sp, Q.z - Q.half], [c + s * r, Q.y + sp, Q.z + Q.half]]; b.quad(...(s > 0 ? q : q.reverse()), dim(BRICK, 0.72)) } for (let k = 0; k < N; k++) { const f = (t, z) => [c + cos((pi * t) / N) * r, Q.y + sp + sin((pi * t) / N) * r, Q.z + z]; b.quad(f(k, Q.half), f(k + 1, Q.half), f(k + 1, -Q.half), f(k, -Q.half), dim(BRICK, 0.62)) } }
  b.box((X0 + X1) / 2 + 0.05, Q.top - 0.2, Q.z, X1 - X0 + 0.2, 0.2, 2 * Q.half + 0.4, TRAV, 'fbrt') // stone slabs over the channel
  { const m = faceTo(X1, Q.z, pi / 2); pane(b, m, -Q.half, Q.half, Q.y, Q.top - 0.2, 0, BRICK); if (L) { // at the hill's end the water climbs in lead pipes
    for (const z of [-0.45, 0.45]) { b.limb([X1 + 0.16, 0, Q.z + z], [X1 + 0.16, Q.y + H + 0.3, Q.z + z], 0.13, 0.13, LEAD, near(b) ? 6 : 4, false); if (near(b)) for (const y of [1.6, 4, 6.4, 8.6]) b.box(X1 + 0.14, y, Q.z + z, 0.34, 0.12, 0.42, dim(LEAD, 0.75), 'fbrtd') } pane(b, m, -0.75, 0.75, Q.y + H + 0.18, Q.y + H + 0.62, 0.32, TRAV) } }
  // the tank at the end of the branch, with a small tiled roof
  const { x0, x1 } = D.tank, xm = (x0 + x1) / 2, w = x1 - x0, d = 1.6, top = 12.2
  for (const [m, l] of [[faceTo(xm, Q.z + d), w / 2], [faceTo(xm, Q.z - d, pi), w / 2], [faceTo(x0, Q.z, -pi / 2), d], [faceTo(x1, Q.z, pi / 2), d]]) { pane(b, m, -l, l, Q.y, top, 0, 0xc9a072); if (L) { pane(b, m, -l, l, Q.y, Q.y + 0.7, 0.03, BRICK); pane(b, m, -0.4, 0.4, 10.9, 11.6, 0.03, 0x4a3a34) } }
  const e = 0.35, R = 0.95
  for (const s of SIDES) { const map = (u, t, h) => [xm + s * (0.5 - u) * -(w + 2 * e), top + R * t + h, Q.z + s * (d + e) * (1 - t)]; if (L) slope(b, map, w + 2 * e, 2.2); else b.quad(map(0, 0, 0), map(1, 0, 0), map(1, 1, 0), map(0, 1, 0), 0xcf5a34) }
  for (const s of SIDES) { const X = xm + (s * w) / 2, t = [[X, top, Q.z + d], [X, top, Q.z - d], [X, top + R * 0.86, Q.z]]; b.tri(...(s > 0 ? t : [t[1], t[0], t[2]]), 0xc9a072) }
  // what comes through: threads and drops under the arch, puddles in the street, ferns at the cracks
  for (const [x, z] of D.drips) {
    const y = A.y + sqrt((A.R) ** 2 - x * x)
    if (L) b.at(x, y - 0.02, z, () => { for (let i = 0, n = near(b) ? 5 : 3; i < n; i++) { const a = (tau * i) / n + x; b.both(() => b.tri([sin(a) * 0.1, 0, cos(a) * 0.1], [sin(a + 0.9) * 0.1, 0, cos(a + 0.9) * 0.1], [sin(a + 0.45) * 0.42, -0.38, cos(a + 0.45) * 0.42], b.jit(i % 2 ? MOSS : 0x86a84c, 0.06))) } })
    b.lit(0.5, () => {
    const w = L ? 0.055 : 0.13; b.both(() => b.quad([x - w * 0.4, y - 2.1, z], [x + w * 0.4, y - 2.1, z], [x + w, y, z], [x - w, y, z], FOAM))
    if (near(b)) b.both(() => b.quad([x, y - 2.1, z - w * 0.4], [x, y - 2.1, z + w * 0.4], [x, y, z + w], [x, y, z - w], FOAM))
    if (L) for (const [q, s] of [[2.6, 0.1], [3.6, 0.09], [4.9, 0.08]]) b.blob(x, y - q, z, s, s * 1.8, s, FOAM, near(b) ? 4 : 3)
    })
    if (L) b.at(x, 0.05, z, () => { const n = near(b) ? 9 : 5; b.lathe([[0.95, 0], [0, 0.004]], n, 0x7d8f80, 0, tau, x); b.at(0.1, 0.012, 0.05, () => b.lathe([[0.55, 0], [0, 0.004]], n, 0x8fb5b0, 0, tau, x + 1)) }, x, [1.25, 1, 0.8])
  }
  // a trough by the pier, fed by a pipe from the tank
  const T = D.trough; b.at(T.x, 0, T.z, () => {
    b.box(0, 0, 0, T.w, T.h, T.d, L ? 0x8d8470 : TUFA.grey, L ? 'fblr' : 'fblrt'); if (!L) return
    const i = T.w / 2 - 0.16, o = T.d / 2 - 0.16; for (const [a, c, e, f] of [[-T.w / 2, T.w / 2, o, T.d / 2], [-T.w / 2, T.w / 2, -T.d / 2, -o], [-T.w / 2, -i, -o, o], [i, T.w / 2, -o, o]]) slab(b, a, c, e, f, T.h, TRAV)
    slab(b, -i, i, -o, o, T.h - 0.08, WATER)
    b.limb([0.5, 8.6, 0.78], [0.5, 1.75, 0.78], 0.09, 0.09, LEAD, near(b) ? 5 : 4, false); b.limb([0.5, 1.75, 0.8], [0.5, 1.6, 0.3], 0.1, 0.08, 0xa8702f, near(b) ? 5 : 4)
    b.both(() => b.quad([0.42, T.h - 0.07, 0.12], [0.58, T.h - 0.07, 0.12], [0.56, 1.6, 0.28], [0.44, 1.6, 0.28], FOAM))
  })
}
function people(b) {
  const G = D.beggar
  b.at(G.x, 0, G.z, () => { b.box(0, 0, -0.1, 0.85, 0.36, 0.6, 0x8d8470, 'fblrt'); b.at(0, -0.14, 0, () => K.person(b, { sit: true, long: true, tunic: 0x8a6a4a, cloak: 0x5f6b58, hair: 0xb8aea0 })) }, pi) // a beggar with his bowl
  if (!b.level) return
  b.at(G.x + 0.55, 0, G.z - 0.85, () => b.lathe([[0.1, 0], [0.2, 0.13], [0.15, 0.1], [0, 0.05]], near(b) ? 7 : 5, 0xb5623c))
}
export default {
  id: 'mark129', kind: 'grand', name: 'Porta Capena', sub: 'Where the Appian Way leaves the city',
  notes: [
    { kind: 'known', text: 'The gate where the Appian Way began. Appius Claudius built the road from here to Capua in 312 BC.' },
    { kind: 'known', text: 'Poets knew it as the dripping gate. “Where the Porta Capena rains great drops,” writes Martial; Juvenal calls it “wet Capena”.' },
    { kind: 'known', text: 'Two older aqueducts, the Appia of 312 BC and the Marcia of 144 BC, had water near this gate by 49 BC.' },
    { kind: 'likely', text: 'It dripped in Lucius’s day too. Which aqueduct leaked is disputed, and the poets wrote about 140 years after 49 BC.' },
    { kind: 'known', text: 'In Juvenal, a man has his whole household loaded on to one carriage here and leaves Rome for good.' },
    { kind: 'likely', text: 'Digs in 1867 and 1868 found parts of the wall near here, and a pier found later was probably the gate’s own. Nothing of it can be seen today.' },
    { kind: 'guessed', text: 'The gate’s shape and size. An early arch in Rome, perhaps from this wall, spans only 3.3 m; ours is as wide as the street.' },
    { kind: 'guessed', text: 'The brick arches, the tank with its tiled roof, the lead pipes, the trough and the broken wall beside it.' },
  ],
  pieces: { gate: { w: 26.7, d: 4.2, h: 9, cell: 0.2, reach: 7, draw: gate }, water: { cell: 0.14, draw: water }, people: { cell: 0.1, draw: people } },
}
