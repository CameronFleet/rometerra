// The tombs that stood along the great roads outside the gates: a family's upright stones, an altar tomb, a small house
// tomb and a round one under its mound. Burial inside the city was forbidden by the Twelve Tables, so they begin at the gate.
// After the Via Appia's own: altars and houses of the last century BC, the round ones as Caecilia Metella's a little later.
import { P, C, pi, lamp, faces, stones, rowsOf, walls, pitched, door, amphora } from '../kit/parts.js'
import { garland, oxSkull } from '../kit/kit.js'
const both = [-1, 1], LEAF = [0x5f7d38, 0x7f9a44, 0x4d6b34, 0xc8452c, 0x7f9a44, 0xe6b040], EARTH = 0xb39468
const cap = [[0, 0, 0.7], [0.14, 0.1, 0.85], [0.14, 0.24], [0.24, 0.3], [0.24, 0.42], [0, 0.44]]
const foot = [[0.2, 0, 0.75], [0.2, 0.16], [0.08, 0.3, 0.85], [0, 0.34, 0.75]]
const mould = (b, w, d, y, prof, color) => b.at(0, y, 0, () => b.frame(prof, -w / 2, w / 2, -d / 2, d / 2, color, 9))
const swag = (b, w, y, z) => b.at(0, y, z, () => garland(b, w, 0.34, 0.1, LEAF, b.fine ? 8 : 4))

// An upright stone with a round head, in its foot block.
function stele(b, x, z, w, h, color) {
  const n = b.fine ? 8 : b.level ? 5 : 3, t = 0.12, r = w / 2, y = h - r
  b.box(x, 0, z, w + 0.24, 0.2, 0.5, P.tufa, 'fblrt')
  b.box(x, 0.2, z, w, y - 0.2, t * 2, color, 'fblr')
  for (let i = 0; i < n; i++) {
    const p = (pi * i) / n, q = (pi * (i + 1)) / n, a = [x + Math.cos(p) * r, y + Math.sin(p) * r], c = [x + Math.cos(q) * r, y + Math.sin(q) * r]
    b.tri([x, y, z + t], [a[0], a[1], z + t], [c[0], c[1], z + t], color), b.tri([x, y, z - t], [c[0], c[1], z - t], [a[0], a[1], z - t], color)
    b.quad([a[0], a[1], z + t], [a[0], a[1], z - t], [c[0], c[1], z - t], [c[0], c[1], z + t], color)
  }
}
function stone(b) {
  b.box(0, -0.1, 0, 3.4, 0.16, 1.9, EARTH, 'fblrt')
  if (b.level) { // the plot's kerb
    for (const s of both) b.box(s * 1.62, 0, 0, 0.2, 0.34, 1.9, b.jit(P.tufa, 0.05), 'fblrt')
    b.box(0, 0, -0.86, 3.1, 0.34, 0.2, b.jit(P.tufa, 0.05), 'fbt')
  }
  b.flag(1, () => { stele(b, 0, 0, 1.06, 2.05, 0xf0e4ca), stele(b, -1.06, -0.12, 0.74, 1.5, 0xe2d2b0), stele(b, 1.04, -0.08, 0.7, 1.68, 0xeadcbe) })
  if (!b.level) return
  swag(b, 0.8, 1.76, 0.17)
  // The neck of a jar let into the ground: wine for the dead is poured in there.
  amphora(b, 0.62, -0.42, 0.66, 0.7, P.clay), amphora(b, -0.7, 0.06, 0.6, 0.5, P.clay, pi / 2, 0.7)
  if (b.fine) b.lathe([[0.1, 0], [0.13, 0.08], [0, 0.09]], 7, C.bronze)
}
function altar(b) {
  const W = 2.6, h = 2.5
  b.box(0, -0.1, 0, 3.6, 0.42, 3.6, b.jit(P.tufa, 0.04), 'fblrt'), b.box(0, 0.32, 0, 3.1, 0.28, 3.1, b.jit(P.travertine, 0.04), 'fblrt')
  b.flag(1, () => { for (const q of 'fblr') b.level ? stones(b, faces(0, 0, W, W)[q], rowsOf(0.6, 0.6 + h, 0.62), 1.3, { color: 0xefe2c6, vary: 0.05, joint: 0.03, sunk: 0.03 }) : b.box(0, 0.6, 0, W, h, W, 0xefe2c6, q) })
  if (b.level) mould(b, W, W, 0.6, foot, P.travertine)
  mould(b, W, W, 0.6 + h - 0.16, cap, P.travertine)
  b.box(0, 0.6 + h + 0.24, 0, W + 0.2, 0.1, W + 0.2, P.travertine, 't')
  // The rolls at both ends of its top, as on every altar, and ashes between them.
  for (const s of both) b.at(s * (W / 2 - 0.16), 0.6 + h + 0.5, -W / 2, () => b.lathe([[0, 0], [0.27, 0], [0.2, W * 0.3], [0.2, W * 0.7], [0.27, W], [0, W]], b.fine ? 10 : 5, P.travertine), 0, 1, pi / 2)
  if (!b.level) return
  b.box(0, 0.6 + h + 0.3, 0, 0.9, 0.12, 0.9, P.tufa, 'fblrt')
  for (let k = 0; k < 4; k++) b.at(0, 0, 0, () => {
    swag(b, 1.9, 2.72, W / 2 + 0.06)
    for (const s of both) b.at(s * 1.02, 2.55, W / 2 + 0.05, () => oxSkull(b, 0.36, 0xf6ecd2))
  }, (k * pi) / 2)
}
function house(b) {
  b.box(0, -0.1, 0, 4.8, 0.4, 5.2, b.jit(P.tufa, 0.04), 'fblrt')
  for (const q of 'fblr') b.level ? stones(b, faces(0, -0.2, 4.4, 4.4)[q], rowsOf(0.3, 1.1, 0.42), 1.2, { color: P.tufa, vary: 0.08, joint: 0.04, sunk: 0.03 }) : b.box(0, 0.3, -0.2, 4.4, 0.8, 4.4, P.tufa, q)
  mould(b, 4.4, 4.4, 0.98, [[0, 0, 0.75], [0.1, 0.06], [0.1, 0.16], [0, 0.18]].map((p) => p), P.travertine)
  walls(b, 0, -0.2, 4, 4, 1.1, 3.6, P.plaster, { f: [door(0, 1.1, 1.12, 1.8)] }, { socle: P.wine })
  b.at(0, 0, -0.2, () => { mould(b, 4, 4, 3.42, [[0, 0, 0.8], [0.12, 0.08], [0.12, 0.2], [0, 0.22]], P.stucco) })
  pitched(b, 0, -0.2, 4, 4, 3.6, { along: 'z', rise: 0.42, out: 0.4 })
  if (b.level) for (const s of both) { // half columns beside the door
    b.at(s * 1.45, 1.1, 1.84, () => b.lathe([[0.27, 0], [0.27, 0.1], [0.2, 0.18], [0.17, 1.98], [0.27, 2.12], [0.27, 2.3]], b.fine ? 10 : 6, P.stucco))
    b.box(s * 1.45, 0.3, 1.98, 0.7, 0.8, 0.5, b.jit(P.travertine, 0.04), 'flrt')
  }
  if (!b.level) return
  swag(b, 1.5, 3.12, 1.92)
  b.box(0, 0.3, 2.2, 1.5, 0.36, 0.5, P.travertine, 'flrt'), lamp(b, 0.5, 1.0, 2.35, 1.6, 0)
  b.at(0.5, 0.66, 2.24, () => b.lathe([[0.05, 0], [0.11, 0.05], [0.08, 0.1], [0, 0.09]], 6, C.bronze)), amphora(b, -0.55, 0.66, 2.24, 0.42, P.clay)
}
function round(b) {
  const R = 3.7, n = b.fine ? 24 : b.level ? 14 : 8, W = 8.4
  b.box(0, -0.1, 0, W, 0.5, W, P.tufa, 'fblrt')
  if (b.level) for (const q of 'fblr') stones(b, faces(0, 0, W - 0.3, W - 0.3)[q], rowsOf(0.4, 1.1, 0.36), 1.5, { color: P.tufa, vary: 0.08, joint: 0.04, sunk: 0.03 })
  b.box(0, 0.4, 0, W - 0.3, 0.72, W - 0.3, P.travertine, b.level ? 't' : 'fblrt')
  b.flag(1, () => b.lathe([[R + 0.14, 1.1, 0.75], [R + 0.14, 1.3], [R, 1.42, 0.85], [R, 2.5], [R, 3.4]], n, 0xefe2c6))
  if (b.level) { // the joints of its blocks
    const m = b.fine ? 20 : 10
    for (const [j, [y, z]] of [[1.42, 2.06], [2.06, 2.7], [2.7, 3.4]].entries()) for (let i = 0; i < m; i++) {
      const a = ((i + (j % 2) / 2) * 2 * pi) / m, o = R + 0.012, u = 0.02 / R
      b.quad([Math.sin(a - u) * o, y, Math.cos(a - u) * o], [Math.sin(a + u) * o, y, Math.cos(a + u) * o], [Math.sin(a + u) * o, z, Math.cos(a + u) * o], [Math.sin(a - u) * o, z, Math.cos(a - u) * o], 0x9c875f)
    }
    b.lathe([[R + 0.03, 2.68], [R + 0.03, 2.73]], n, 0xb9a47c)
  }
  b.lathe([[R, 3.4, 0.75], [R + 0.16, 3.5], [R + 0.16, 3.72], [R + 0.3, 3.8], [R + 0.3, 3.96], [R - 0.25, 4]], n, P.travertine)
  b.lathe([[R - 0.2, 3.98, 0.85], [2.7, 4.6], [1.5, 5.3], [0.55, 5.75], [0, 5.85]], n, [0x7c8c46, 0x86964c, 0x74863f, 0x7f9048])
  b.at(0, 5.75, 0, () => b.lathe([[0.42, 0], [0.3, 0.3], [0.2, 0.42], [0.34, 0.75], [0.22, 1.1], [0, 1.4]], b.fine ? 9 : 5, P.travertine)) // the pine cone on top
  if (!b.level) return
  const k = b.fine ? 10 : 6
  for (let i = 0; i < k; i++) { // ox skulls and garlands all round, under its cornice
    b.at(0, 0, 0, () => b.at(0, 3.12, R + 0.05, () => oxSkull(b, 0.4, 0xf6ecd2)), (i * 2 * pi) / k)
    b.at(0, 0, 0, () => b.at(0, 3.24, R - 0.02, () => garland(b, 1.7, 0.3, 0.1, LEAF, b.fine ? 7 : 4)), ((i + 0.5) * 2 * pi) / k)
  }
}
export default {
  id: 'tomb', kind: 'street', name: 'Sepulcra', sub: 'Tombs along the great roads, about 50 BC',
  pieces: { stone: { w: 3.6, d: 2.2, draw: stone }, altar: { w: 3.8, d: 3.8, draw: altar }, house: { w: 5.4, d: 6, draw: house }, round: { w: 9, d: 9, draw: round } },
}
