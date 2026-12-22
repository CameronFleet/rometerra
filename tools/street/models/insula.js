// The insula: four rented blocks with shops below, and two low houses for the streets between them. Sources and guesses: sources/insula.md.
import { P, C, dim, pi, lamp, faces, shop, door, pitched, slope, awning, wallLamp, ridge, amphora, sack, fleck, bar, casement as win, oldFace, dado, patch, timbered, gallery, prop, washing, washPole, hipped, pier } from '../kit/parts.js'
const both = [-1, 1]
const range = (n) => Array.from({ length: n }, (_, i) => i)
const TEAL = P.teal, RED = 0xa63a26, OCHRE = 0xc98a34, GREEN = 0x6f7d3e, RAW = 0xb07c4c, BLUE = 0x3f7486, INKY = 0x3a211a
// All four sides of one storey. open: { f, b, l, r } lists of openings.
function storey(b, x, z, w, d, v0, v1, open, o = {}) {
  const F = faces(x, z, w, d)
  if (!b.level && o.tall) b.flag(1, () => { for (const k of o.sides || 'fbrl') { const [m, l] = F[k]; b.quad(m(-l / 2, v0, 0), m(l / 2, v0, 0), m(l / 2, o.tall, 0), m(-l / 2, o.tall, 0), P.plaster, 0.86, 0.86, 1, 1) } })
  for (const k of o.sides || 'fbrl') oldFace(b, F[k], v0, v1, o.color ?? P.plaster, (open[k] || []).filter((q, i) => b.level || k === 'f' || i % 2 === 0), { ...o, skin: !(o.tall || o.over) })
  if (o.dado) for (const k of o.sides || 'fbrl') dado(b, F[k], v0, o.sh ?? 1.05, o.dado, open[k] || [], o.line)
  return F
}
// The little window of the shopkeeper's loft (pergula), over the lintel.
const loft = (u, v, hue, leaf = 'open', w = 0.64, h = 0.62) => win(u, v, w, h, leaf, hue)
// The kit's striped awning, in three stripes when far away.
const shade = (b, x, z, w, y, reach, drop) => { if (b.level) return awning(b, x, z, w, y, reach, drop); for (const i of [-1, 0, 1]) { const q = () => b.both(() => b.quad([x + (i - 0.5) * w / 3, y - drop, z + reach], [x + (i + 0.5) * w / 3, y - drop, z + reach], [x + (i + 0.5) * w / 3, y, z], [x + (i - 0.5) * w / 3, y, z], i ? 0xffffff : P.linen)); i ? b.flag(3, q) : q() } }
const pot = (b, x, y, z, s = 1, leaf = P.leaf) => { b.at(x, y, z, () => { b.lathe([[0.17, 0], [0.27, 0.36], [0.23, 0.42], [0, 0.38]], b.fine ? 7 : 4, P.clay); if (b.level) b.blob(0, 0.72, 0, 0.32, 0.38, 0.32, b.fine ? b.jit(leaf, 0.1) : leaf, b.fine ? 6 : 4) }, 0, s) }
const bench = (b, x, z, w) => { if (!b.level) return; b.box(x, 0.4, z, w, 0.1, 0.45, P.pale, 'fblrtd'); for (const s of both) b.box(x + s * (w / 2 - 0.18), 0, z, 0.12, 0.4, 0.36, P.wood) }
const beam = (b, x, z, w, d, y, t = 0.24, out = 0.07, c = P.wood) => b.level && b.box(x, y - t / 2, z, w + out * 2, t, d + out * 2, c, b.level ? 'fblrtd' : 'fblr')

// ------------------------------------------------------------ 1. four storeys, broad, a long balcony and a half-timbered bay
function balcony(b) {
  const w = 12.6, d = 9.7, z = -0.65, FZ = z + d / 2, Y = [0, 4.3, 7.3, 10.2, 12.9]
  const g = { f: [shop(0, 3.4, 0.12, 2.6, 0), shop(-4.15, 3, 0.12, 2.6, 1), door(3.15, 1.2, 0.12, 2.5), loft(0, 3.3, TEAL), loft(-4.15, 3.3, TEAL, 'half'), loft(3.15, 3.35, TEAL, 'lattice', 0.6, 0.5), win(5.15, 1.9, 0.7, 0.9, 'lattice', TEAL)],
    b: [door(-3.4, 1.1, 0.12, 2.3), win(0.4, 1.9, 0.7, 0.8, 'lattice', TEAL), win(3.9, 2.1, 0.7, 0.8, 'shut', RAW)], l: [win(-2.4, 2.2, 0.6, 0.8, 'lattice', TEAL)], r: [win(1.9, 2.1, 0.6, 0.8, 'lattice', TEAL)] }
  const F = storey(b, 0, z, w, d, Y[0], Y[1], g, { foot: 0.72, dado: P.wine, tall: Y[4] })
  for (const [a, c] of [[-6.3, -5.9], [-2.45, -1.9], [1.9, 2.3], [5.85, 6.3]]) pier(b, F.f[0], a, c, 0, 4.15)
  beam(b, 0, z, w, d, Y[1])
  const s2 = { f: [door(-4.7, 0.95, 4.44, 2.05), win(-3, 5.15, 0.8, 1.2, 'open', TEAL), door(-1, 0.95, 4.44, 2.05), win(0.9, 5.15, 0.8, 1.2, 'cloth', TEAL)],
    b: [win(-4.4, 5.3, 0.75, 1.1, 'open', RAW), win(-1.2, 5.1, 0.75, 1.1, 'ajar', RAW), win(2.7, 5.35, 0.75, 1.1, 'shut', RAW)], l: [win(-3.1, 5.3, 0.75, 1.1, 'half', TEAL), win(1.4, 5.2, 0.75, 1.1, 'open', TEAL)], r: [win(-1.6, 5.3, 0.75, 1.1, 'open', TEAL), win(3, 5.2, 0.6, 0.9, 'lattice', TEAL)] }
  const s3 = { f: [win(-4.9, 8.1, 0.8, 1.15, 'ajar', TEAL, { pot: 1 }), win(-2.75, 8.2, 0.8, 1.15, 'open', TEAL), win(-0.55, 8.05, 0.8, 1.15, 'shut', TEAL), win(1.2, 8.3, 0.6, 0.9, 'lattice', TEAL)],
    b: [win(-5, 8.2, 0.7, 1, 'open', RAW), win(-2.6, 8.1, 0.7, 1, 'shut', RAW), win(0.3, 8.3, 0.7, 1, 'bare', RAW), win(3.6, 8.1, 0.7, 1, 'open', RAW)], l: [win(-1.8, 8.2, 0.7, 1, 'open', TEAL), win(2.6, 8.05, 0.7, 1, 'shut', TEAL)], r: [win(-3.1, 8.1, 0.7, 1, 'half', TEAL), win(0.6, 8.3, 0.7, 1, 'open', TEAL)] }
  const s4 = { f: [win(-5.2, 11, 0.65, 0.95, 'open', RAW), win(-3.4, 11.1, 0.65, 0.95, 'half', RAW), win(-1.3, 10.95, 0.65, 0.95, 'ajar', RAW), win(0.7, 11.1, 0.65, 0.95, 'open', RAW, { pot: 1 }), win(3.3, 11.33, 0.7, 0.78, 'shut', RAW), win(5.1, 11.33, 0.7, 0.78, 'open', RAW)],
    b: [win(-4.2, 11, 0.6, 0.85, 'shut', RAW), win(-0.9, 11.1, 0.6, 0.85, 'open', RAW), win(1.9, 10.95, 0.6, 0.85, 'open', RAW), win(4.8, 11.1, 0.6, 0.85, 'bare', RAW)], l: [win(-2.7, 11, 0.6, 0.85, 'open', RAW), win(0.4, 11.1, 0.6, 0.85, 'ajar', RAW)], r: [win(-0.6, 11, 0.6, 0.85, 'shut', RAW), win(2.8, 11.1, 0.6, 0.85, 'open', RAW)] }
  storey(b, 0, z, w, d, Y[1], Y[2], s2, { over: 1 }); storey(b, 0, z, w, d, Y[2], Y[3], s3, { over: 1 }); storey(b, 0, z, w, d, Y[3], Y[4], s4, { over: 1 })
  beam(b, 0, z, w, d, Y[3], 0.16, 0.05)
  gallery(b, -2.05, 4.42, FZ, 8.4, { reach: 1.1, rail: 'bars', ends: 'l', bays: 6 })
  // the bay: two half-timbered floors hung out over the pavement
  const bw = 4.15, bx = 6.3 - bw / 2, out = 1.15, B = faces(bx, FZ + out / 2, bw, out)
  const j2 = [win(-0.95, 5.2, 0.8, 1.2, 'open', RED), win(1.05, 5.2, 0.8, 1.2, 'half', RED)], j3 = [win(-0.95, 8.1, 0.8, 1.15, 'ajar', RED), win(1.05, 8.1, 0.8, 1.15, 'open', RED, { pot: 1 })]
  for (const [v0, v1, h] of [[4.3, 7.3, j2], [7.3, 10.2, j3]]) {
    for (const k of 'frl') oldFace(b, B[k], v0, v1, P.plaster, k === 'f' ? h : [])
    timbered(b, B.f, v0 + 0.1, v1, h, { bays: b.level ? 4 : 2, far: true })
    if (b.level) for (const k of 'rl') timbered(b, B[k], v0 + 0.1, v1, [], { bays: 1 })
  }
  b.box(bx, 4.1, FZ + out / 2 + 0.03, bw + 0.12, 0.24, out + 0.1, P.wood, b.level ? 'flrd' : 'fd')
  if (b.fine) for (const u of [-1.9, -0.65, 1.9]) b.limb([bx + u, 3.05, FZ + 0.1], [bx + u, 4.12, FZ + 0.95], 0.1, 0.1, P.wood, 5)
  slope(b, (u, s, h) => [bx + (bw / 2 + 0.25) * (2 * u - 1), 10.12 + 0.62 * s + h, FZ + (out + 0.4) * (1 - s)], bw + 0.5, out + 0.45)
  b.flag(1, () => { for (const s of both) { const X = bx + (s * bw) / 2; b.both(() => b.tri([X, 10.2, FZ + out], [X, 10.2, FZ], [X, 10.66, FZ], P.plaster)) } })
  pitched(b, 0, z, w, d, Y[4], { out: 0.45, end: 0.5, pitch: 0.82 })
  // wear and life
  patch(b, F.f[0], 5.1, 1.0, 1.1, 0.8, 'rubble'); patch(b, F.f[0], -2.0, 9.85, 1.1, 0.55, 'mend')
  patch(b, F.l[0], 2.8, 3.1, 2, 1.3); patch(b, F.l[0], -0.6, 6.4, 1.4, 1, 'mend'); patch(b, F.l[0], 0.9, 9.2, 1.4, 1); patch(b, F.l[0], 3.8, 7.6, 0.5, 2.3, 'crack')
  patch(b, F.r[0], -2.7, 2.6, 1.7, 1.6); patch(b, F.r[0], 0.8, 6.4, 1.2, 0.9); patch(b, F.r[0], 3.6, 9.2, 1.3, 1, 'mend')
  patch(b, F.b[0], 2.1, 3.2, 1.8, 1); patch(b, F.b[0], -2.8, 6.6, 1.5, 0.8); patch(b, F.b[0], 1.9, 8.5, 1.4, 1.1, 'mend'); patch(b, F.b[0], 5.4, 5.2, 0.5, 2.6, 'crack')
  washing(b, [-6.15, 6.75, FZ + 1.02], [2.0, 6.75, FZ + 1.02], [[0.2, 0.9, 0.85, P.linen], [0.36, 0.8, 0.95, RED, 1], [0.66, 1.0, 0.8], [0.84, 0.7, 0.9, P.linen, 1]])
  for (const x of [-6.15, 2.0]) b.box(x, 4.42, FZ + 1.02, 0.1, 2.42, 0.1, P.wood, b.fine ? 'fblrt' : 'f')
  washPole(b, F.l[0], 1.4, 5.35, 0.62, null, 0.45, 0.8)
  shade(b, 0, FZ, 3.9, 3.2, 1.5, 0.5)
  wallLamp(b, 2.3, 2.75, FZ + 0.08); lamp(b, 0, 2.3, FZ - 0.8, 4, 0, 0); lamp(b, -4.15, 2.3, FZ - 0.8, 3.4, 0, 0)
  if (b.level) { amphora(b, -2.2, 0, FZ + 0.42, 0.95); amphora(b, -6.05, 0, FZ + 0.42, 0.9, P.clayPale) }
  bench(b, 5.1, FZ + 0.4, 1.7)
  if (b.fine) { pot(b, -5.85, 4.42, FZ + 0.6, 0.8); pot(b, 1.7, 4.42, FZ + 0.65, 0.9, 0x8c9950) }
}

// ------------------------------------------------------------ 2. three storeys, narrow, leaning on its props
function leaning(b) {
  const w = 7.8, cx = -0.6, z = -0.5, d = 8.2, FZ = z + d / 2, H = 3.9
  const g = { f: [shop(0.6, 3.2, 0.12, 2.5, 2), door(-2.55, 1.1, 0.12, 2.35), loft(0.6, 3.0, OCHRE, 'ajar', 0.8, 0.4)], b: [win(-2.9, 2, 0.6, 0.8, 'lattice', RAW)], l: [win(-1.8, 1.9, 0.6, 0.8, 'shut', OCHRE), win(2.2, 2.1, 0.6, 0.8, 'lattice', OCHRE)], r: [win(-2.6, 2, 0.6, 0.8, 'lattice', OCHRE)] }
  const F = storey(b, cx, z, w, d, 0, H, g, { foot: 0.66, dado: 0x7d5338, sh: 0.8 })
  for (const [a, c] of [[-1.55, -1.02], [2.25, 2.75], [-3.9, -3.45]]) pier(b, F.f[0], a, c, 0, 3.72)
  patch(b, F.f[0], 3.3, 2.6, 0.9, 1.5); patch(b, F.f[0], -2.5, 3.2, 1.3, 0.7, 'mend')
  patch(b, F.r[0], 1, 2.4, 2.2, 1.6); patch(b, F.r[0], -0.9, 1.2, 0.6, 2.4, 'crack'); patch(b, F.l[0], 0.2, 2.7, 1.8, 1.4); patch(b, F.l[0], -3.1, 1.3, 1.1, 1.2, 'mend')
  // The upper floors are one frame, tipped 3 degrees towards the props; the top one tips part of the way back.
  b.at(cx, H, 0, () => {
    const z1 = 0.55, W = w + 0.16, zz = z + z1 / 2 - 0.02, D = d + z1 + 0.04, f1 = zz + D / 2
    const o = { f: [win(-2.4, 0.85, 0.75, 1.15, 'open', OCHRE), win(-0.2, 0.9, 0.75, 1.1, 'half', OCHRE, { pot: 1 }), win(2.3, 0.8, 0.75, 1.15, 'cloth', OCHRE)], b: [win(-2.3, 0.9, 0.7, 1, 'open', RAW), win(1.7, 0.8, 0.7, 1, 'shut', RAW)], l: [win(-2.2, 0.9, 0.7, 1, 'open', OCHRE), win(1.6, 0.8, 0.7, 1, 'ajar', OCHRE)], r: [win(-2, 0.9, 0.7, 1, 'half', OCHRE), win(2.2, 0.85, 0.7, 1, 'open', OCHRE)] }
    const G = storey(b, 0, zz, W, D, -0.1, 2.75, o)
    b.box(0, -0.3, zz, W + 0.2, 0.36, D + 0.2, P.wood, 'fblrtd')
    for (const [k, n] of [['f', 6], ['r', 6], ['l', 6]]) timbered(b, G[k], 0.06, 2.7, o[k], { bays: b.level ? n : 3, brace: k === 'f' || 'near', far: k === 'f' })
    patch(b, G.b[0], -0.2, 1.5, 1.6, 1.2); patch(b, G.b[0], 3.2, 0.5, -0.5, 1.8, 'crack')
    if (b.fine) for (let i = 0; i < 6; i++) b.box(-3.5 + i * 1.4, -0.24, f1 + 0.17, 0.2, 0.2, 0.22, P.oak, 'flrtd')
    washPole(b, G.f[0], -2.4, 0.95, 1.0, P.linen, 0.65, 0.95)
    b.at(0, 2.75, 0, () => {
      const z2 = 0.5, V = W + 0.1, y2 = zz + z2 / 2, E = D + z2, t = { f: [win(-2.3, 0.75, 0.7, 1, 'ajar', RAW), win(0.1, 0.8, 0.7, 1, 'open', RAW), win(2.5, 0.75, 0.7, 1, 'shut', RAW)], b: [win(-1.2, 0.8, 0.65, 0.9, 'open', RAW), win(2.3, 0.8, 0.65, 0.9, 'half', RAW)], l: [win(-1.4, 0.8, 0.65, 0.9, 'shut', RAW), win(2.4, 0.75, 0.65, 0.9, 'open', RAW)], r: [win(-2.4, 0.8, 0.65, 0.9, 'open', RAW), win(1.3, 0.75, 0.65, 0.9, 'lattice', RAW)] }
      const K = storey(b, 0, y2, V, E, -0.06, 2.45, t)
      b.box(0, -0.2, y2, V + 0.16, 0.28, E + 0.16, P.wood, 'fblrtd')
      timbered(b, K.f, 0.1, 2.45, t.f, { bays: b.level ? 6 : 3, brace: false, far: true })
      patch(b, K.r[0], -0.6, 1.2, 1.4, 1.3, 'mud'); patch(b, K.l[0], 0.5, 1.1, 1.5, 1.2, 'mud'); patch(b, K.b[0], 0.5, 1.3, 1.2, 1, 'mend')
      pitched(b, 0, y2, V, E, 2.45, { along: 'z', rise: 0.46, out: 0.42, end: 0.42, vent: false, pitch: 0.94, row: 1.12 })
      // the loft in the gable
      const top = [(u, v, h) => [u, v, y2 + E / 2 + h], V], q = win(0, 2.75, 0.85, 0.8, 'open', RAW)
      b.lit(1.5, () => b.quad(top[0](-0.42, 2.75, 0.04), top[0](0.42, 2.75, 0.04), top[0](0.42, 3.55, 0.04), top[0](-0.42, 3.55, 0.04), 0x5e3320))
      if (b.level) { for (const s of both) bar(b, top[0], s * 0.64, 2.72, s * 0.64, 3.56, 0.4, 0.09, RAW); bar(b, top[0], -0.95, 3.64, 0.95, 3.64, 0.15, 0.12, P.wood); bar(b, top[0], -0.55, 2.68, 0.55, 2.68, 0.12, 0.16, P.wood) }
      if (b.fine) { b.limb([0, 4.02, y2 + E / 2 - 0.1], [0, 4.02, y2 + E / 2 + 0.36], 0.07, 0.07, P.oak, 5) }
    }, 0, 1, 0, 0.022)
  }, 0, 1, 0, -0.06)
  // three props: two on the bulging side, one at the street corner
  const X = cx + w / 2
  prop(b, [4.6, 1.6], [X + 0.27, 5.7, 1.2]); prop(b, [4.6, -1.6], [X + 0.27, 5.4, -1.3]); prop(b, [3.3, 5.55], [2.95, 3.72, FZ + 0.78], [0, 1], 0.12)
  // the shed behind
  const sb = z - d / 2, sz = sb - 0.55
  oldFace(b, faces(cx - 0.6, sz, 5, 1.1).b, 0, 2.75, P.plaster, [door(1.1, 1.1, 0.1, 2.25)], { foot: 0.7 })
  for (const k of 'lr') oldFace(b, faces(cx - 0.6, sz, 5, 1.1)[k], 0, 2.75, P.plaster, [], { foot: 0.7 })
  b.flag(1, () => { for (const s of both) b.both(() => b.tri([cx - 0.6 + s * 2.5, 2.75, sb - 1.1], [cx - 0.6 + s * 2.5, 2.75, sb], [cx - 0.6 + s * 2.5, 3.2, sb], P.plaster)) })
  slope(b, (u, s, h) => [cx - 0.6 + 2.65 * (1 - 2 * u), 2.65 + 0.56 * s + h, sb - 1.25 * (1 - s)], 5.3, 1.35)
  // street life
  b.flag(3, () => b.both(() => { const n = b.fine ? 5 : 2; for (let i = 0; i < n; i++) { const a = -1.75 + (3.5 * i) / n, c = -1.75 + (3.5 * (i + 1)) / n, s = (u) => 2.4 - 0.16 * Math.sin(((u + 1.75) / 3.5) * pi); b.quad([a, s(a), FZ + 1.45], [c, s(c), FZ + 1.45], [c, 2.86, FZ + 0.18], [a, 2.86, FZ + 0.18], 0xffffff) } })) // a mended sheet for an awning
  if (b.level) for (const s of both) b.limb([s * 1.7, 0, FZ + 1.42], [s * 1.7, 2.48, FZ + 1.42], 0.05, 0.045, P.pale, b.fine ? 5 : 3, false)
  wallLamp(b, -1.85, 2.7, FZ + 0.08); lamp(b, 0, 2.2, FZ - 0.8, 3.8, 0, 0)
  if (b.level) { for (const [x, zz, s] of [[-4.1, FZ + 0.45, 1], [-3.75, FZ + 0.85, 0.8]]) amphora(b, x, 0, zz, s, P.clayPale); b.box(2.55, 0, FZ + 0.5, 0.8, 0.6, 0.7, P.pale) }
  if (b.fine) sack(b, 2.55, 0.6, FZ + 0.5, 0.4, 0.85)
}

// ------------------------------------------------------------ 3. five storeys and a hipped roof, a low wing with a terrace
function tower(b) {
  const w = 8.4, cx = -2, z = -0.5, d = 9.6, FZ = z + d / 2, Y = [0, 4.2, 7.1, 9.9, 12.6, 15.2]
  const g = { f: [shop(2, 3.4, 0.12, 2.6, 3), shop(-2.05, 2.9, 0.12, 2.6, 4), loft(2, 3.25, RED, 'half'), loft(-2.05, 3.25, RED)], b: [door(2.4, 1.1, 0.12, 2.3), win(-1.6, 2, 0.7, 0.8, 'lattice', RED)], l: [win(-2.6, 2.1, 0.6, 0.8, 'lattice', RED), win(2.4, 2.1, 0.6, 0.8, 'shut', RED)] }
  const F = storey(b, cx, z, w, d, 0, Y[1], g, { foot: 0.72, dado: P.navy, tall: Y[4] })
  for (const [a, c] of [[-4.2, -3.75], [-0.42, 0.12], [3.78, 4.2]]) pier(b, F.f[0], a, c, 0, 4.05)
  beam(b, cx, z, w, d, Y[1])
  const front = [
    [win(-3, 5.05, 0.8, 1.25, 'open', RED), win(-0.9, 5.05, 0.8, 1.25, 'ajar', RED), win(1.2, 5.05, 0.8, 1.25, 'open', RED, { pot: 1 }), win(3.1, 5.2, 0.6, 0.95, 'lattice', RED)],
    [door(-2.4, 0.95, 7.2, 2), win(-0.6, 7.95, 0.75, 1.15, 'half', RED), win(1.1, 7.6, 0.75, 1.1, 'open', RED), win(3, 7.6, 0.75, 1.1, 'shut', RED)],
    [win(-3.2, 10.7, 0.75, 1.1, 'open', RED), win(-1.2, 10.8, 0.6, 0.9, 'lattice', RED), door(1.6, 0.95, 10, 2), win(3.3, 10.7, 0.7, 1.05, 'cloth', RED)]]
  const side = [
    { b: [win(-2.6, 5.2, 0.7, 1.05, 'open', RAW), win(1.2, 5, 0.7, 1.05, 'shut', RAW)], l: [win(-2.9, 5.1, 0.7, 1.05, 'open', RED), win(1.3, 5.2, 0.7, 1.05, 'half', RED)] },
    { b: [win(-1.2, 8, 0.7, 1, 'ajar', RAW), win(2.6, 7.9, 0.7, 1, 'open', RAW)], l: [win(-1.4, 8, 0.7, 1, 'shut', RED), win(3, 7.9, 0.7, 1, 'open', RED)], r: [door(-1.4, 0.95, 7.2, 2), win(1.8, 8, 0.7, 1, 'open', RED)] },
    { b: [win(-2.8, 10.7, 0.65, 0.95, 'shut', RAW), win(0.9, 10.8, 0.65, 0.95, 'open', RAW)], l: [win(-3, 10.8, 0.65, 0.95, 'open', RED), win(0.8, 10.7, 0.65, 0.95, 'ajar', RED)], r: [win(-2.6, 10.8, 0.65, 0.95, 'half', RED), win(0.7, 10.7, 0.65, 0.95, 'open', RED)] }]
  for (let i = 0; i < 3; i++) storey(b, cx, z, w, d, Y[i + 1], Y[i + 2], { f: front[i], ...side[i] }, { over: 1 })
  if (b.level) beam(b, cx, z, w, d, Y[2], 0.14, 0.05)
  // The top floor: light timber framing, a hand's breadth wider all round.
  const j = 0.25, W = w + 2 * j, D = d + 2 * j, t = { f: [win(-3, 13.35, 0.7, 1, 'open', OCHRE), win(-1, 13.4, 0.7, 1, 'open', OCHRE), win(1, 13.35, 0.7, 1, 'half', OCHRE), win(3, 13.4, 0.7, 1, 'ajar', OCHRE)], b: [win(-2.2, 13.4, 0.65, 0.9, 'open', OCHRE), win(1.9, 13.4, 0.65, 0.9, 'shut', OCHRE)], l: [win(-2.4, 13.4, 0.65, 0.9, 'half', OCHRE), win(2.2, 13.4, 0.65, 0.9, 'open', OCHRE)], r: [win(-2.4, 13.4, 0.65, 0.9, 'open', OCHRE), win(2.2, 13.4, 0.65, 0.9, 'shut', OCHRE)] }
  const T = storey(b, cx, z, W, D, Y[4], Y[5], t)
  b.box(cx, 12.44, z, W + 0.1, 0.26, D + 0.1, P.wood, b.level ? 'fblrd' : 'flr')
  if (b.fine) for (const [k, n] of [['f', 6], ['l', 5], ['r', 5]]) for (let i = 0; i < n; i++) { const [m, len] = faces(cx, z, w, d)[k], p = m(-len / 2 + 0.3 + ((len - 0.6) * i) / (n - 1), 12.24, 0.1); b.box(p[0], p[1], p[2], 0.2, 0.2, 0.2, P.oak, 'flrd') }
  for (const k of ['f', 'flr', 'fblr'][b.level]) timbered(b, T[k], Y[4] + 0.14, Y[5], t[k], { far: k === 'f', bays: !b.level ? 4 : k === 'f' ? 8 : b.fine ? 5 : 4, brace: k === 'b' ? false : 'near' })
  hipped(b, cx, z, W, D, Y[5], { out: 0.3, rise: 0.5, pitch: 0.98, row: 1.25 })
  gallery(b, -4.4, 7.2, FZ, 2.7, { reach: 1, rail: 'cross', head: 2.15 })
  gallery(b, -0.4, 10, FZ, 2.5, { reach: 0.95, rail: 'boards', pale: OCHRE })
  // the wing: stairs behind its door, two floors, a terrace on top
  const ww = 4.2, wx = 4.3, wz0 = -5.3, wz1 = 3.3, wd = wz1 - wz0, wz = (wz0 + wz1) / 2, G = { f: [door(-0.9, 1.15, 0.36, 2.4), win(1.1, 1.75, 0.75, 1, 'lattice', RED), win(-0.9, 3.35, 0.6, 0.55, 'lattice', RED)], b: [win(0, 2.1, 0.7, 0.8, 'lattice', RAW)], r: [win(-2.2, 2, 0.6, 0.8, 'lattice', RED), win(2, 2.1, 0.6, 0.8, 'shut', RED)] }
  const V = storey(b, wx, wz, ww, wd, 0, 4.2, G, { sides: 'fbr', foot: 0.72, dado: P.navy, tall: 7.1 })
  const V2 = storey(b, wx, wz, ww, wd, 4.2, 7.1, { f: [win(-0.95, 5.05, 0.8, 1.2, 'open', RED), win(1, 5.05, 0.8, 1.2, 'ajar', RED, { pot: 1 })], b: [win(-0.6, 5.2, 0.7, 1, 'open', RAW)], r: [win(-2.4, 5.1, 0.7, 1, 'open', RED), win(1.5, 5.2, 0.7, 1, 'half', RED)] }, { sides: 'fbr', over: 1 })
  if (b.level) bar(b, V.f[0], -2.1, 4.2, 2.1, 4.2, 0.2, 0.08, P.wood), bar(b, V.r[0], -wd / 2, 4.2, wd / 2, 4.2, 0.2, 0.08, P.wood)
  if (b.level) b.box(wx - 0.9, 0.18, wz1 + 0.2, 1.6, 0.18, 0.4, P.travertine); b.box(wx - 0.9, 0, wz1 + 0.4, 1.9, 0.18, 0.8, P.travertine, b.level ? 'flrt' : 't')
  const n = b.fine ? 5 : 1; for (let i = 0; i < n; i++) b.box(wx, 7.06, wz0 + (wd * (i + 0.5)) / n, ww, 0.06, wd / n - (b.fine ? 0.03 : 0), b.fine ? b.jit(0xd09a68, 0.08) : 0xd09a68, 't')
  b.flag(1, () => { b.box(wx, 7.1, wz1 - 0.14, ww, 0.75, 0.28, P.plaster, b.level ? 'fb' : 'f'); b.box(wx, 7.1, wz0 + 0.14, ww, 0.75, 0.28, P.plaster, b.level ? 'fb' : 'b'); b.box(wx + ww / 2 - 0.14, 7.1, wz, 0.28, 0.75, wd, P.plaster, b.level ? 'lr' : 'r') })
  b.box(wx, 7.85, wz1 - 0.14, ww + 0.14, 0.11, 0.42, 0xcf6a40, b.level ? 'fblrtd' : 't'); b.box(wx, 7.85, wz0 + 0.14, ww + 0.14, 0.11, 0.42, 0xcf6a40, b.level ? 'fblrtd' : 't'); b.box(wx + ww / 2 - 0.14, 7.85, wz, 0.42, 0.11, wd - 0.4, 0xcf6a40, b.level ? 'lrtd' : 't')
  // pergola with a vine at the front of the terrace, washing at the back
  for (const x of [2.65, 6.05]) for (const zz of b.level ? [0.2, 2.85] : [2.85]) b.box(x, 7.1, zz, 0.14, 2.3, 0.14, P.wood, ['f', 'fr', 'fblr'][b.level])
  for (const zz of b.level ? [0.2, 2.85] : [2.85]) b.box(4.35, 9.4, zz, 3.9, 0.14, 0.14, P.wood, b.level ? 'fblrtd' : 'f')
  if (b.fine) for (let i = 0; i < 6; i++) b.box(2.75 + i * 0.64, 9.54, 1.5, 0.09, 0.09, 3.3, P.wood, 'fblrtd')
  b.sway(0.03, () => { if (!b.level) return b.box(4.35, 9.5, 1.5, 3.6, 0.3, 3, P.leaf, 't'); const N = b.fine ? 9 : 2; for (let i = 0; i < N; i++) b.blob(2.95 + 2.8 * ((i + 0.5) / N), 9.68, 1.5 + (b.fine ? (fleck(i, 3) - 0.5) * 2.3 : 0), b.fine ? 0.62 : 3 / N, 0.24, b.fine ? 0.6 : 1.5, b.fine ? b.jit([P.leaf, P.leafDark, 0x8aa04a][i % 3], 0.1) : P.leaf, b.fine ? 5 : 4) })
  for (const zz of [-4.85, -0.7]) b.box(6.2, 7.1, zz, 0.12, 2.1, 0.12, P.wood, ['r', 'fr', 'fblrt'][b.level])
  if (b.level) washing(b, [6.2, 9.05, -0.7], [6.2, 9.05, -4.85], [[0.18, 0.95, 1.05, P.linen], [0.44, 0.9, 1, null, 1], [0.76, 1.15, 0.9, OCHRE]])
  if (b.fine) { washing(b, [6.2, 9, -2.9], [2.25, 9.3, -2.9], [[0.35, 0.8, 1, P.linen, 1], [0.7, 0.9, 0.9, BLUE]]); b.box(6.2, 7.1, -2.9, 0.12, 2.0, 0.12, P.wood, 'fblrt') }
  // wear and life
  patch(b, F.f[0], 0.15, 6.55, 1.1, 0.6, 'mend'); patch(b, F.f[0], 2.05, 9.35, 0.9, 0.6); patch(b, F.f[0], -2.2, 12.05, 1.1, 0.6, 'mend')
  patch(b, F.l[0], 0.2, 2.9, 2, 1.5); patch(b, F.l[0], -0.8, 6, 1.6, 1.3, 'mend'); patch(b, F.l[0], 1, 8.4, 1.5, 1.3); patch(b, F.l[0], 3.4, 4.6, 0.6, 3, 'crack'); patch(b, F.l[0], -1.2, 11.2, 1.3, 1.1, 'rubble')
  patch(b, F.b[0], 0.6, 3.2, 1.6, 1); patch(b, F.b[0], -0.7, 6.3, 1.5, 1.1); patch(b, F.b[0], 3.3, 8.5, 0.5, 3, 'crack'); patch(b, F.b[0], -0.9, 11.4, 1.5, 1.1, 'mend')
  patch(b, V.r[0], 0.1, 2.8, 1.7, 1.4); patch(b, V2.r[0], -0.4, 5.7, 1.6, 1.2, 'mend'); patch(b, V.b[0], -1.2, 3.4, 1, 0.8); patch(b, V.f[0], 1.15, 3.5, 1, 0.7)
  washPole(b, F.f[0], 3.1, 7.75, 0.95, null, 0.6, 0.95)
  shade(b, -4.05, FZ, 3.2, 3.1, 1.3, 0.45); shade(b, 0, FZ, 3.6, 3.1, 1.4, 0.5)
  wallLamp(b, wx - 1.85, 2.8, wz1); for (const x of [0, -4.05]) lamp(b, x, 2.3, FZ - 0.8, 3.7, 0, 0); lamp(b, 4.3, 8.9, 1.6, 3.2, 1, 0)
  if (b.fine) { b.at(4.3, 8.8, 1.6, () => { b.lathe([[0.06, -0.06], [0.16, 0.02], [0, 0.14]], 6, P.clay); b.box(0, 0.12, 0, 0.03, 0.62, 0.03, P.iron, 'fblr') }); b.box(4.3, 9.4, 1.6, 3.3, 0.09, 0.09, P.wood) }
  if (b.fine) amphora(b, 5.2, 0, wz1 + 0.45, 1), amphora(b, 5.65, 0, wz1 + 0.5, 0.85, P.clayPale); if (b.level) pot(b, 6.1, 0, wz1 + 0.5, 1.1)
}

// ------------------------------------------------------------ 4. a unit of a joined row: flat sides, balcony right across, open gallery on top
function row(b) {
  const w = 12, d = 9.9, z = -0.55, FZ = z + d / 2, Y = [0, 4.2, 7.1, 9.9, 12.4], X = [-4, 0, 4]
  const g = { f: [shop(-4, 3.1, 0.12, 2.65, 1), shop(4, 3.1, 0.12, 2.65, 2), door(-0.75, 1.25, 0.12, 2.5), win(1, 1.8, 0.6, 0.85, 'lattice', GREEN), loft(-4, 3.3, GREEN), loft(4, 3.3, GREEN, 'shut'), loft(-0.75, 3.35, GREEN, 'lattice', 0.6, 0.5)], b: [door(0, 1.1, 0.12, 2.3), win(-3.6, 2, 0.7, 0.8, 'lattice', RAW), win(3.4, 2.1, 0.7, 0.8, 'shut', RAW)] }
  const F = storey(b, 0, z, w, d, 0, Y[1], g, { foot: 0.72, dado: P.ochre, line: P.wine, tall: Y[3] })
  for (const [a, c] of [[-6, -5.72], [-2.28, -1.75], [1.75, 2.28], [5.72, 6]]) pier(b, F.f[0], a, c, 0, 4.05)
  storey(b, 0, z, w, d, Y[1], Y[2], { f: [door(-4.6, 0.95, 4.34, 2.05), win(-2.7, 5.05, 0.8, 1.2, 'open', GREEN), win(-0.6, 5.05, 0.8, 1.2, 'half', GREEN), door(1.5, 0.95, 4.34, 2.05), win(3.2, 5.05, 0.8, 1.2, 'open', GREEN), win(5, 5.05, 0.8, 1.2, 'shut', GREEN)], b: [win(-4.1, 5.1, 0.7, 1.05, 'open', RAW), win(-0.7, 5.2, 0.7, 1.05, 'half', RAW), win(3.3, 5.1, 0.7, 1.05, 'open', RAW)] }, { over: 1 })
  storey(b, 0, z, w, d, Y[2], Y[3], { f: [win(-4.7, 7.95, 0.75, 1.15, 'open', GREEN, { pot: 1 }), win(-2.6, 8.05, 0.75, 1.15, 'shut', GREEN), win(-0.7, 7.95, 0.75, 1.15, 'open', GREEN), win(1.4, 8.05, 0.75, 1.15, 'ajar', GREEN), win(3.3, 7.95, 0.75, 1.15, 'cloth', GREEN), win(5.1, 8.1, 0.6, 0.9, 'lattice', GREEN)], b: [win(-4.5, 8, 0.65, 1, 'shut', RAW), win(-1.8, 8.1, 0.65, 1, 'open', RAW), win(1.3, 8, 0.65, 1, 'open', RAW), win(4.4, 8.1, 0.65, 1, 'half', RAW)] }, { over: 1 })
  // the top: rooms set back behind an open wooden gallery, under the same roof
  const back = 1.5, zi = z - back / 2, di = d - back, FI = zi + di / 2
  storey(b, 0, z, w, d, Y[3], Y[4], { b: [win(-3.4, 10.7, 0.6, 0.9, 'open', RAW), win(0.4, 10.8, 0.6, 0.9, 'shut', RAW), win(3.6, 10.7, 0.6, 0.9, 'open', RAW)] }, { sides: 'blr' })
  oldFace(b, faces(0, zi, w, di).f, Y[3], Y[4], P.plaster, [door(-4.2, 0.9, 9.98, 1.9), win(-2.2, 10.7, 0.7, 1, 'open', RED), door(0.2, 0.9, 9.98, 1.9), win(2.2, 10.7, 0.7, 1, 'half', RED), door(4.3, 0.9, 9.98, 1.9)])
  b.quad([-6, Y[3], FZ], [6, Y[3], FZ], [6, Y[3], FI], [-6, Y[3], FI], P.plank); b.quad([-6, Y[4], FI], [6, Y[4], FI], [6, Y[4], FZ], [-6, Y[4], FZ], P.pale)
  if (b.level) b.flag(1, () => { for (const s of both) b.quad(...(s > 0 ? [[5.86, Y[3], FI], [5.86, Y[3], FZ], [5.86, Y[4], FZ], [5.86, Y[4], FI]] : [[-5.86, Y[3], FZ], [-5.86, Y[3], FI], [-5.86, Y[4], FI], [-5.86, Y[4], FZ]]), P.plaster) })
  b.box(0, Y[3] - 0.2, FZ, w - 0.02, 0.24, 0.2, P.wood, b.level ? 'fblrtd' : 'ft'); b.box(0, Y[4] - 0.24, FZ - 0.1, w - 0.04, 0.24, 0.22, P.wood, 'fbd')
  for (let i = 0; i <= 6; i++) { const x = -5.85 + i * 1.95; b.box(x, Y[3], FZ - 0.1, 0.18, 2.3, 0.18, P.wood, b.fine ? 'fblr' : b.level ? 'fr' : 'f'); if (b.fine) for (const s of both) if (Math.abs(x + s * 0.4) < 5.95) b.limb([x, Y[4] - 0.75, FZ - 0.1], [x + s * 0.45, Y[4] - 0.24, FZ - 0.1], 0.05, 0.05, P.wood, 4, false) }
  const rail = [(u, v, h) => [u, Y[3] + v, FZ - 0.1 + h], w]
  bar(b, rail[0], -5.96, 0.95, 5.96, 0.95, 0.1, 0.06, P.wood, -0.06)
  if (b.level) for (let i = 0; i < (b.fine ? 36 : 18); i++) { const n = b.fine ? 36 : 18, u = -6 + (12 * (i + 0.5)) / n; b.both(() => b.quad(rail[0](u - 0.05, 0, 0), rail[0](u + 0.05, 0, 0), rail[0](u + 0.05, 0.92, 0), rail[0](u - 0.05, 0.92, 0), P.pale)) }
  // first-floor balcony on stone brackets: it runs on into the next house
  gallery(b, 0, 4.32, FZ, w, { reach: 1.05, rail: 'cross', ends: 'lr', struts: false })
  if (b.level) for (const x of [-5.2, -2.9, -1.7, 0.35, 2.9, 5.2]) { if (b.fine) b.box(x, 3.98, FZ + 0.42, 0.3, 0.22, 0.84, P.tufa, 'flrd'); b.box(x, 3.72, FZ + 0.22, 0.3, 0.3, 0.44, P.tufa, b.fine ? 'flrd' : 'f') }
  pitched(b, 0, z, w, d, Y[4], { out: 0.5, end: 0, boards: [], vent: false })
  if (!b.fine) for (const s of both) for (const t of both) { // the roof's edge at each party wall, closed as the near version's boards close it
    const Q = d / 2 + 0.5, y = (q) => Y[4] + 0.36 * (d / 2 - q), x = s * (w / 2 + 0.012)
    b.both(() => b.quad([x, y(Q) - 0.12, z + t * Q], [x, y(0) - 0.12, z], [x, y(0) + 0.16, z], [x, y(Q) + 0.16, z + t * Q], P.wood))
  }
  // the party walls, bare where nobody has joined on
  for (const [k, s] of [['l', 1], ['r', -1]]) { patch(b, F[k][0], s * 1.6, 2.6, 2.4, 2); patch(b, F[k][0], -s * 2.2, 6.3, 2.2, 1.6); patch(b, F[k][0], s * 0.9, 9.3, 2, 1.4, 'mend'); patch(b, F[k][0], -s * 3.3, 2, 0.6, 3, 'crack') }
  patch(b, F.b[0], 1.7, 3.3, 1.7, 1); patch(b, F.b[0], 1.4, 6.3, 1.4, 1); patch(b, F.b[0], -3, 9.4, 1.2, 0.7, 'mend'); patch(b, F.f[0], 0.4, 7.4, 1.4, 0.5, 'mend')
  washing(b, [-5.85, 11.75, FZ + 0.02], [-1.95, 11.75, FZ + 0.02], [[0.3, 0.95, 0.9], [0.62, 0.8, 0.95, P.linen, 1]]); washing(b, [1.95, 11.7, FZ + 0.02], [3.9, 11.7, FZ + 0.02], [[0.5, 1.1, 0.85, RED]])
  washPole(b, F.f[0], -0.7, 8.1, 1.0, null, 0.6, 0.9)
  shade(b, 4, FZ, 3.4, 3.15, 1.4, 0.5)
  if (b.level) { b.box(-4, 2.98, FZ + 0.32, 3, 0.08, 0.08, P.wood, 'fbtd'); for (const s of both) b.box(-4 + s * 1.4, 2.96, FZ + 0.18, 0.07, 0.1, 0.36, P.wood, 'lrtd'); b.sway(0.03, () => { for (let i = 0; i < (b.fine ? 7 : 4); i++) { const n = b.fine ? 7 : 4; b.blob(-5.2 + (2.4 * i) / (n - 1), 2.62 - 0.1 * (i % 3), FZ + 0.32, 0.13, 0.3, 0.13, [0x8a3a2a, OCHRE, P.leaf][i % 3], b.fine ? 5 : 3) } }) }
  wallLamp(b, 0.2, 2.8, FZ); for (const x of [-4, 4]) lamp(b, x, 2.3, FZ - 0.8, 3.6, 0, 0); lamp(b, 0.2, 11.6, FI + 0.5, 2.6, 0, 0)
  if (b.level) { amphora(b, -2, 0, FZ + 0.45, 1); pot(b, 2, 0, FZ + 0.5, 1.1) }
}

// ------------------------------------------------------------ small things for the two low houses
// An eight-sided lump, longer one way than the other: 8 triangles. For birds and eggs.
const lump = (b, x, y, z, rx, ry, rz, c) => { for (const i of both) for (const j of both) for (const k of both) { const q = [[x + i * rx, y, z], [x, y + j * ry, z], [x, y, z + k * rz]]; i * j * k > 0 ? b.tri(...q, c) : b.tri(q[0], q[2], q[1], c) } }
// A small animal in one skin: diamond rings [y, z, half height, half width] from tail to nose, the first and last drawn to a point. Kept bright: they are tiny.
const critter = (b, rings, c) => b.lit(0.01, () => { const at = (i, k) => { const [y, z, h, w] = rings[i]; return [[0, y - h, z], [w, y, z], [0, y + h, z], [-w, y, z]][k & 3] }
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < 4; k++) { const A = at(i, k), B = at(i, k + 1), D = at(i + 1, k + 1), E = at(i + 1, k), q = i === 0 ? [A, E, D] : i === rings.length - 2 ? [A, D, B] : null, col = k === 1 || k === 2 ? c : dim(c, 0.86); q ? b.tri(q[0], q[2], q[1], col) : (b.tri(A, B, D, col), b.tri(A, D, E, col)) } })
const bird = (b, x, y, z, turn = 0, c = 0xfff4de, s = 1, hen = false) => { if (!b.fine) return; b.at(x, y, z, () => {
  critter(b, hen ? [[0.5, -0.36, 0, 0], [0.24, -0.2, 0.17, 0.12], [0.2, 0.02, 0.19, 0.19], [0.36, 0.17, 0.09, 0.08], [0.48, 0.2, 0.08, 0.07], [0.46, 0.33, 0, 0]] : [[0.12, -0.42, 0, 0], [0.16, -0.16, 0.09, 0.11], [0.17, 0.05, 0.16, 0.16], [0.31, 0.16, 0.08, 0.07], [0.38, 0.18, 0.08, 0.075], [0.35, 0.33, 0, 0]], c)
  if (hen) b.both(() => { b.tri([0, 0.52, 0.12], [0, 0.52, 0.28], [0, 0.66, 0.2], RED); b.tri([0, 0.44, 0.24], [0, 0.42, 0.3], [0, 0.3, 0.25], RED) })
}, turn, s) }
const basket = (b, x, y, z, r, h, c = P.pale, fill) => { if (!b.level) return; b.at(x, y, z, () => { const n = b.fine ? 8 : 5; b.lathe(b.fine ? [[r * 0.72, 0], [r * 0.9, h * 0.45], [r * 0.93, h * 0.55], [r, h], [r * 0.86, h], [0, h * 0.8]] : [[r * 0.72, 0], [r, h], [0, h * 0.8]], n, b.fine ? [c, dim(c, 0.72), c, dim(c, 0.72), fill ?? dim(c, 0.5)] : [c, fill ?? dim(c, 0.5)]) }) }
// One slope of a roof between x0 and x1, from the eave (y0, z0) up to (y1, z1); its boards at the ends and rafters under the eave.
function pane(b, x0, x1, [y0, z0], [y1, z1], { ends = [], rafters = 0, ...o } = {}) {
  const k = z0 > z1 ? 1 : -1, run = Math.hypot(y1 - y0, z1 - z0), a = k > 0 ? x0 : x1, c = k > 0 ? x1 : x0
  slope(b, (u, s, h) => [a + (c - a) * u, y0 + 0.08 + (y1 - y0) * s + h, z0 + (z1 - z0) * s], x1 - x0, run, o)
  if (b.level) for (const x of ends) b.both(() => b.quad([x, y0 - 0.12, z0], [x, y1 - 0.12, z1], [x, y1 + 0.13, z1], [x, y0 + 0.13, z0], P.wood))
  if (b.fine && rafters) for (let i = 0; i <= rafters; i++) { const t = 0.32 / run; b.at(x0 + 0.5 + ((x1 - x0 - 1) * i) / rafters, y0 + (y1 - y0) * t - 0.08, z0 + (z1 - z0) * t, () => b.box(0, 0, 0, 0.13, 0.14, 0.6, P.wood, 'flrd'), 0, 1, k * Math.atan((y1 - y0) / Math.abs(z1 - z0))) }
}
const tiled = (b, x, z, w, d, h, tone = P.plaster) => { b.flag(1, () => b.box(x, 0, z, w, h, d, tone, b.level ? 'fblr' : w > d ? 'b' : 'r')); b.flag(2, () => b.box(x, h, z, w + 0.16, 0.13, d + 0.18, 0xcf6a40, b.level ? 'fblrtd' : 't')) }

// ------------------------------------------------------------ 5. two storeys: the poulterer's house, with a pigeon tower
// plain: the same kind of house without the pigeon tower, for a greengrocer; the one to repeat along a street.
const modest = (b) => low(b, true)
function low(b, plain = false) {
  const FZ = 4.3, BZ = -1.9, RZ = 1.2, EY = 6.7, RY = 7.82, G = 3.75, cx = plain ? 0 : -1.45, w = plain ? 12.6 : 9.7, zc = 1.2, d = 6.2, WHITE = [1.16, 1.06, 0.86]
  const main = { f: faces(cx, zc, w, d).f, l: faces(0, zc, 12.6, d).l, b: faces(0, zc, 12.6, d).b, r: plain ? faces(0, zc, 12.6, d).r : faces(0, (BZ + RZ) / 2, 12.6, RZ - BZ).r }, X = (x) => x - cx
  const hue = plain ? BLUE : GREEN
  const g = { f: [shop(X(0), 3.3, 0.12, 2.6, 4), ...(plain ? [door(X(-4.3), 1.2, 0.12, 2.5), win(X(4.3), 1.7, 0.85, 1, 'lattice', hue)] : [])], b: [door(-0.9, 1.1, 0.12, 2.3), win(-4.2, 1.9, 0.7, 0.85, 'lattice', GREEN)], l: [win(1.2, 1.9, 0.7, 0.85, 'lattice', GREEN)], r: [] }
  const u = { f: plain ? [win(-4.3, 4.6, 0.85, 1.2, 'half', hue), win(-1.4, 4.6, 0.85, 1.2, 'open', hue, { pot: 1 }), win(1.4, 4.6, 0.85, 1.2, 'ajar', hue), win(4.3, 4.6, 0.85, 1.2, 'open', hue, { pot: 1 })] : [win(X(-5.2), 4.6, 0.85, 1.2, 'open', GREEN), win(X(-3), 4.7, 0.85, 1.2, 'half', GREEN), win(X(-0.8), 4.6, 0.85, 1.2, 'open', GREEN, { pot: 1 }), win(X(1.55), 4.7, 0.85, 1.2, 'ajar', GREEN)],
    b: [win(3.9, 4.7, 0.75, 1.1, 'open', RAW), win(-1.6, 4.7, 0.75, 1.1, 'shut', RAW), win(-4.7, 4.8, 0.75, 1.1, 'open', RAW)], l: [win(-1.5, 4.7, 0.75, 1.1, 'open', GREEN), win(1.3, 4.8, 0.75, 1.1, 'half', GREEN)], r: [win(0, 4.7, 0.7, 1.05, 'open', GREEN)] }
  for (const k of 'fblr') {
    if (!b.level) b.flag(1, () => { const [m, l] = main[k]; b.quad(m(-l / 2, 0, 0), m(l / 2, 0, 0), m(l / 2, EY, 0), m(-l / 2, EY, 0), P.plaster, 0.86, 0.86, 1, 1) })
    oldFace(b, main[k], 0, G, P.plaster, g[k], { foot: 0.72, skin: false, step: 3.6 }); oldFace(b, main[k], G, EY, P.plaster, u[k], { skin: false, step: 3.6 })
    if (b.level || k === 'f' || k === 'l') dado(b, main[k], 0, 1.05, 0x9c3a26, g[k])
    if (b.level) { const l = main[k][1] / 2; bar(b, main[k][0], -l, G, l, G, 0.22, 0.07, P.wood) }
  }
  if (b.level) for (const [a, c] of [[-6.3, -5.9], [-2.15, -1.7], [1.7, 2.15]]) pier(b, main.f[0], X(a), X(c), 0, 3.62)
  // gables, and a roof that stops where the tower stands
  b.flag(1, () => { b.tri([-6.3, EY, BZ], [-6.3, EY, FZ], [-6.3, RY, RZ], P.plaster); b.tri([6.3, EY, plain ? FZ : RZ], [6.3, EY, BZ], [6.3, RY, RZ], P.plaster) })
  const drop = 0.45 * 0.36
  pane(b, -6.75, plain ? 6.75 : 3.42, [EY - drop, FZ + 0.45], [RY, RZ], { ends: plain ? [-6.71, 6.71] : [-6.71], rafters: 5, pitch: 0.98, row: 1.25 })
  pane(b, -6.75, 6.75, [EY - drop, BZ - 0.45], [RY, RZ], { ends: [-6.71, 6.71], rafters: 5, pitch: 1.05, row: 1.25 })
  if (b.level) ridge(b, [-6.75, RY + 0.05, RZ - 0.02], [6.75, RY + 0.05, RZ - 0.02])
  if (b.level) b.box(-6.31, 7.0, RZ, 0.06, 0.42, 0.3, 0x3a211a, 'l')
  if (!plain) {
  // the tower: the street door and stairs below, the pigeons on top
  const tw = 3.05, tx = 4.925, tz = 2.825, td = 3.25, TY = 9.15, T = faces(tx, tz, tw, td)
  const t = { f: [door(0, 1.2, 0.12, 2.5), win(0, 4.7, 0.6, 1, 'lattice', GREEN)], r: [win(0.3, 4.7, 0.65, 1, 'shut', GREEN)] }
  for (const k of 'fr') { oldFace(b, T[k], 0, TY, P.plaster, t[k], { foot: 0.72, step: 4 }); if (b.level || k === 'r') dado(b, T[k], 0, 1.05, 0x9c3a26, t[k]) }
  oldFace(b, T.l, 6.3, TY, P.plaster); oldFace(b, T.b, 7.6, TY, P.plaster)
  b.flag(1, () => { b.quad([6.45, 0, RZ], [6.3, 0, RZ], [6.3, 7.6, RZ], [6.45, 7.6, RZ], P.plaster); b.quad([3.4, 0, FZ], [3.4, 0, 4.45], [3.4, 6.3, 4.45], [3.4, 6.3, FZ], P.plaster) }) // it stands a little proud of the house
  if (b.level) for (const k of 'fr') bar(b, T[k][0], -T[k][1] / 2, G, T[k][1] / 2, G, 0.22, 0.07, P.wood)
  for (const k of 'frlb') {
    const [m, l] = T[k], e = l / 2 - 0.12, rows = k === 'b' ? 1 : k === 'l' ? 2 : 3, y0 = TY - 0.3 - rows * 0.56
    b.quad(m(-e, y0, 0.04), m(e, y0, 0.04), m(e, TY - 0.14, 0.04), m(-e, TY - 0.14, 0.04), WHITE)
    for (let r = 0; r < rows; r++) {
      const y = y0 + 0.12 + r * 0.56
      if (b.level) bar(b, m, -e, y, e, y, 0.08, b.fine ? 0.26 : 0.2, P.pale)
      if (!b.level) { b.quad(m(-e + 0.25, y + 0.1, 0.06), m(e - 0.25, y + 0.1, 0.06), m(e - 0.25, y + 0.34, 0.06), m(-e + 0.25, y + 0.34, 0.06), 0x7a5a45); continue }
      for (let i = 0; i < 4; i++) { const u0 = -e + 0.38 + ((2 * e - 0.76) * i) / 3, r0 = 0.15; b.quad(m(u0 - r0, y + 0.05, 0.06), m(u0 + r0, y + 0.05, 0.06), m(u0 + r0, y + 0.27, 0.06), m(u0 - r0, y + 0.27, 0.06), INKY); b.tri(m(u0 - r0, y + 0.27, 0.06), m(u0 + r0, y + 0.27, 0.06), m(u0, y + 0.42, 0.06), INKY) }
    }
  }
  hipped(b, tx, tz, tw, td, TY, { out: 0.32, rise: 0.55, pitch: 0.95, row: 1.3 })
  if (b.level) { const p = [tx, TY + 1.0, tz]; b.at(...p, () => b.lathe([[0.16, 0], [0.24, 0.16], [0.08, 0.3], [0.13, 0.42], [0, 0.56]], b.fine ? 5 : 4, 0xf08a52)) }
  // pigeons
  for (const [x, y, z, r, c] of [[4.25, 7.34, 4.6, 1.2], [5.55, 7.9, 4.6, -0.5], [5.1, 8.46, 4.6, 1.8, 0xc9bcae], [6.6, 7.9, 2.35, 0.3], [6.6, 7.34, 3.4, 1.5, 0xc9bcae], [-3.5, RY + 0.22, RZ, 0.3], [-2.95, RY + 0.22, RZ, -0.6, 0xc9bcae]]) bird(b, x, y, z, r, c, 1.15)
  }
  // the shop: poultry and eggs, or greens and roots
  shade(b, 0, FZ, 3.7, 3.12, 1.4, 0.5)
  lamp(b, 0, 2.3, FZ - 0.8, 3.8, 0, 0); wallLamp(b, plain ? -3.3 : 3.72, 2.75, plain ? FZ : 4.45)
  if (plain) {
    for (const [x, z, r, h, load] of [[2.75, 0.55, 0.42, 0.5, P.leaf], [3.6, 0.5, 0.38, 0.42, 0xc9782f], [3.2, 1.2, 0.36, 0.34, 0x7a3a70], [-2.7, 0.55, 0.4, 0.45, 0xd8c79a]]) basket(b, x, 0, FZ + z, r, h, P.pale, load)
    if (b.fine) { basket(b, 4.5, 0, FZ + 0.5, 0.36, 0.62, 0xc79a5c, P.leafDark); bench(b, 5.7, 4.75, 1.3) }
    b.sway(0.04, () => { if (b.level) [[-5.7, 2.7, 0.42], [-5.35, 3.25, 0.55], [-5.85, 3.8, 0.6], [-5.4, 4.5, 0.62], [-5.75, 5.2, 0.66], [-5.0, 5.75, 0.62], [-4.15, 5.95, 0.52], [-3.4, 6.1, 0.4]].forEach(([x, y, s], i) => { if (b.fine || i % 2) b.at(x, y, FZ + 0.1 + 0.07 * (i % 3), () => b.blob(0, 0, 0, s * 1.15, s * (b.fine ? 0.72 : 1.1), 0.26, b.jit([P.leaf, P.leafDark, 0x6f8a3a][i % 3], 0.08), b.fine ? 5 : 4), 0.5 * (fleck(i, 2) - 0.5), 1, 0, fleck(i, 7) * 1.2 - 0.6) }) }) // a vine up the corner
    if (b.level) b.limb([-5.6, 0, FZ + 0.18], [-5.6, 5, FZ + 0.1], 0.08, 0.05, 0x7a5a38, b.fine ? 5 : 3, false)
  }
  else {
  if (b.fine) for (let i = 0; i < 6; i++) lump(b, -1.4 + 0.39 * i, 1.385, FZ - 0.38, 0.12, 0.055, 0.09, 0xfff3dc)
  if (b.fine) basket(b, 2.75, 0, FZ + 0.55, 0.42, 0.5, P.pale, P.linen); if (b.fine) for (const [x, z] of [[-0.14, 0.05], [0.12, 0.1], [0, -0.14], [0.2, -0.12], [-0.2, -0.12]]) lump(b, 2.75 + x, 0.5, FZ + 0.55 + z, 0.09, 0.12, 0.09, 0xfff3dc)
  if (b.level) b.at(-5.55, 0, FZ + 0.6, () => { const R = b.fine ? [[0.5, 0], [0.55, 0.14], [0.55, 0.28], [0.54, 0.42], [0.5, 0.56], [0.42, 0.7], [0.3, 0.83], [0.1, 0.92], [0, 0.92]] : [[0.52, 0], [0.52, 0.5], [0.1, 0.92]]; b.lathe(R, b.fine ? 8 : 5, b.fine ? [P.pale, 0x5d3b22] : 0x96663c); if (b.fine) b.quad([-0.17, 0.02, 0.56], [0.17, 0.02, 0.56], [0.14, 0.46, 0.56], [-0.14, 0.46, 0.56], INKY) }) // a wicker hen-coop
  bird(b, -4.4, 0, FZ + 0.75, 0.9, 0xb8623a, 1.45, true); bird(b, -3.4, 0, FZ + 0.6, -1.2, 0xf0dfc0, 1.35, true); bird(b, -2.5, 0, FZ + 1.15, 2.4, 0x7a4630, 1.4, true)
  // painted by the door: doves at a bowl, on the colour of the house's cloths
  { const m = main.f[0], U = X(-4), q = (a, c, e, f, h, col) => b.quad(m(U + a, e, h), m(U + c, e, h), m(U + c, f, h), m(U + a, f, h), col)
    if (b.level) q(-1.25, 1.25, 1.45, 2.95, 0.04, P.wine); b.flag(3, () => q(-1.14, 1.14, 1.56, 2.84, 0.05, 0xffffff))
    if (b.level) {
      const poly = (pts, col) => { for (let i = 1; i < pts.length - 1; i++) b.tri(...[pts[0], pts[i], pts[i + 1]].map(([a, v]) => m(U + a, v, 0.065)), col) }
      const dove = (du, dv, turn, k, col) => { const S = 0.72, f = ([a, v]) => [du + k * S * (a * Math.cos(turn) - v * Math.sin(turn)), dv + S * (a * Math.sin(turn) + v * Math.cos(turn))], P1 = (pts, c, h) => { for (let i = 1; i < pts.length - 1; i++) b.tri(...[pts[0], pts[i], pts[i + 1]].map(f).map(([a, v]) => m(U + a, v, h)), c) }
        P1([[0, 0.05], [0.52, 0.33], [0.4, 0.45], [0.27, 0.43], [0.17, 0.27], [-0.1, 0.2], [-0.72, 0.06], [-0.68, -0.08], [-0.05, -0.16], [0.22, -0.06], [0.31, 0.2], [0.52, 0.33]], col, 0.065); P1([[0.14, 0.14], [-0.12, 0.13], [-0.52, 0.0], [-0.08, -0.06]], dim(col, 0.62), 0.075) }
      b.lit(0.01, () => {
        poly([[-0.24, 1.62], [0.24, 1.62], [0.07, 1.74], [-0.07, 1.74]], C.gold); poly([[-0.07, 1.74], [0.07, 1.74], [0.4, 1.94], [0.5, 2.16], [-0.5, 2.16], [-0.4, 1.94]], C.gold)
        dove(-0.6, 2.32, 0.12, 1, 0xfff3dc); dove(0.62, 2.36, -0.5, -1, 0xe2cdb4) // one looks up, one drinks
      })
    } }
  }
  // behind: a low kitchen, and a walled yard with a fig tree and hens
  const kz = -5.4, kw = 5.2, kx = -3.7, kd = BZ - kz, K = faces(kx, (kz + BZ) / 2, kw, kd), kh = { b: [win(0.9, 1.3, 0.7, 0.72, 'lattice', RAW)], l: [], r: [door(-0.2, 1, 0.1, 2.05)] }
  for (const k of 'blr') { oldFace(b, K[k], 0, 2.45, P.plaster, kh[k], { foot: 0.7 }); if (b.level) dado(b, K[k], 0, 0.8, 0x7d5338, kh[k]) }
  b.flag(1, () => { for (const s of both) { const x = kx + (s * kw) / 2; b.both(() => b.tri([x, 2.45, kz], [x, 2.45, BZ], [x, 3.52, BZ], P.plaster)) } })
  pane(b, kx - kw / 2 - 0.3, kx + kw / 2 + 0.25, [2.33, kz - 0.4], [3.52, BZ], { ends: [kx - kw / 2 - 0.27, kx + kw / 2 + 0.22], rafters: 3, pitch: 1.0, row: 1.3 })
  if (b.level) b.at(-4.9, 2.95, -4, () => b.lathe([[0.2, 0], [0.17, 0.5], [0.27, 0.62], [0.2, 0.64], [0, 0.5]], b.fine ? 6 : 4, [P.clay, P.clay, P.clayPale, C.dark]))
  tiled(b, 0.35, kz + 0.14, 2.9, 0.28, 1.85); tiled(b, 4.65, kz + 0.14, 3.3, 0.28, 1.85); tiled(b, 6.16, (kz + BZ) / 2 + 0.14, 0.28, kd - 0.28, 1.85)
  b.box(2.4, 0.08, kz + 0.16, 1.2, 1.75, 0.1, RAW, b.level ? 'fbtd' : 'b'); if (b.fine) for (const y of [0.4, 1.3]) b.box(2.4, y, kz + 0.1, 1.1, 0.12, 0.06, P.oak, 'fbtd')
  if (b.level) b.limb([4.7, 0, -3.6], [4.5, 2.2, -3.6], 0.17, 0.12, 0x9a7a5a, b.fine ? 6 : 3, false); else b.box(4.6, 0, -3.6, 0.25, 2.2, 0.2, 0x9a7a5a, 'b')
  b.sway(0.04, () => { if (!b.level) return b.box(4.5, 2.1, -3.65, 2.1, 1.75, 1.8, P.leafDark, 'brt'); b.blob(4.4, 3.05, -3.7, 1.25, 0.95, 1.1, b.jit(P.leafDark, 0.08), b.fine ? 6 : 4); if (b.fine) { b.blob(5.35, 2.75, -3.5, 0.75, 0.65, 0.8, b.jit(P.leaf, 0.08), 5); b.blob(3.6, 2.7, -3.9, 0.7, 0.55, 0.65, b.jit(P.leaf, 0.08), 5) } })
  if (b.fine) { washing(b, [-1.1, 2.3, -4.6], [2.9, 2.35, -2.7], [[0.3, 0.8, 0.9, P.linen], [0.58, 0.8, 0.95, null, 1]]); b.box(2.9, 0, -2.7, 0.11, 2.45, 0.11, P.wood) }
  bird(b, 1.4, 0, -3.9, 1, 0xf0dfc0, 1.4, true); bird(b, 1.2, 1.98, kz + 0.14, 0.4, 0xb8623a, 1.4, true)
  // wear
  patch(b, main.f[0], X(-1.9), 6.1, 0.9, 0.55, 'mend'); patch(b, main.f[0], X(2.75), 5.2, 0.8, 1.4); patch(b, main.l[0], -1.6, 2.7, 1.7, 1.2); patch(b, main.l[0], 0.1, 6.3, 1.2, 0.6, 'mend'); patch(b, main.b[0], -2.6, 2.9, 1.4, 1); patch(b, main.b[0], -5.8, 4, 0.35, 2.4, 'crack')
  if (plain) return patch(b, main.r[0], 1.2, 2.9, 1.5, 1.1), patch(b, main.r[0], -1.4, 5.9, 1.1, 0.6, 'mend')
  const T = faces(4.925, 2.825, 3.05, 3.25)
  patch(b, T.r[0], 0.6, 6.4, 1.2, 0.9); patch(b, T.f[0], -0.7, 3.45, 0.9, 0.5, 'mend'); patch(b, T.r[0], -1.2, 3.2, 0.4, 2.4, 'crack')
  if (b.fine) bench(b, 6.35, 4.85, 0.8)
}

// ------------------------------------------------------------ 6. the basket-maker's cottage: one room and a loft, 10 x 9 m
function cottage(b) {
  const x0 = -4.1, x1 = 3.7, FZ = 2.85, BZ = -3.55, RZ = 0.45, RY = 6.05, k = 0.5, fy = RY - k * (FZ - RZ), by = RY - k * (RZ - BZ), w = x1 - x0, cx = (x0 + x1) / 2, F = faces(cx, (FZ + BZ) / 2, w, FZ - BZ), X = (x) => x - cx
  const g = { f: [shop(X(0), 3, 0.12, 2.5, 4), door(X(-2.75), 1.1, 0.12, 2.35)], b: [door(-1.6, 1.05, 0.12, 2.25), win(1.6, 1.9, 0.75, 0.9, 'open', BLUE)], l: [win(0.5, 1.8, 0.75, 0.95, 'half', BLUE)], r: [win(1.4, 1.9, 0.7, 0.85, 'lattice', BLUE)] }
  for (const s of 'fblr') { oldFace(b, F[s], 0, s === 'f' ? fy : by, P.plaster, g[s], { foot: 0.68, step: s === 'f' ? 0.75 : 3.4 }); dado(b, F[s], 0, 0.85, P.tufaDark, g[s]) }
  // the gables: a long slope behind, a short one in front, timber showing in the loft
  for (const s of both) {
    const x = s > 0 ? x1 : x0, f = (...q) => (s > 0 ? q : [q[0], ...q.slice(1).reverse()])
    b.flag(1, () => { b.tri(...f([x, by, FZ], [x, by, BZ], [x, RY, RZ]), P.plaster); b.tri(...f([x, by, FZ], [x, RY, RZ], [x, fy, FZ]), P.plaster) })
    const m = F[s > 0 ? 'r' : 'l'][0], zm = (FZ + BZ) / 2, U = (z) => (s > 0 ? zm - z : z - zm), end = Math.max(U(FZ), U(BZ)), under = (z) => RY - k * Math.abs(z - RZ) - 0.1
    if (!b.level) b.quad(m(-end, by, 0.05), m(end, by, 0.05), m(end, by + 0.24, 0.05), m(-end, by + 0.24, 0.05), P.wood)
    if (b.level) { bar(b, m, -end, by, end, by, 0.2, 0.08, P.wood); for (const z of b.fine ? [2.1, RZ, -1, -2.3] : [RZ]) bar(b, m, U(z), by + 0.1, U(z), under(z), 0.16, 0.07, P.wood); if (b.fine) for (const [p, q] of [[2.0, 0.6], [-0.9, 0.3]]) { const a = [U(p), by + 0.15], c = [U(q), by + 1.35]; bar(b, m, ...a, ...c, 0.13, 0.05, P.wood) } }
  }
  // the loft door stands up through the eave under its own little gable
  const lx = -2.75, lw = 1.7, ly = 5.35, L = lx - lw / 2, R = lx + lw / 2, top = 5.95, ez = FZ + 0.42, ey = fy - k * 0.42
  pane(b, x0 - 0.42, L, [ey, ez], [RY, RZ], { ends: [x0 - 0.39], pitch: 0.78 }); pane(b, R, x1 + 0.42, [ey, ez], [RY, RZ], { ends: [x1 + 0.39], rafters: 4, pitch: 0.78 })
  pane(b, L, R, [RY - k * 1.4, RZ + 1.4], [RY, RZ], { pitch: 0.78 })
  pane(b, x0 - 0.42, x1 + 0.42, [by - k * 0.4, BZ - 0.4], [RY, RZ], { ends: [x0 - 0.39, x1 + 0.39], rafters: 6, pitch: 0.8, row: 1.1 })
  ridge(b, [x0 - 0.42, RY + 0.05, RZ], [x1 + 0.42, RY + 0.05, RZ])
  const D = [(u, v, h) => [lx + u, v, FZ + 0.03 + h], lw]
  b.flag(1, () => { b.quad([L, fy - 0.3, FZ + 0.03], [R, fy - 0.3, FZ + 0.03], [R, ly, FZ + 0.03], [L, ly, FZ + 0.03], P.plaster); b.tri([L, ly, FZ + 0.03], [R, ly, FZ + 0.03], [lx, top, FZ + 0.03], P.plaster); b.quad([L, fy - 0.3, 1.2], [L, fy - 0.3, FZ + 0.03], [L, ly, FZ + 0.03], [L, ly, 1.2], P.plaster); b.quad([R, fy - 0.3, FZ + 0.03], [R, fy - 0.3, 1.2], [R, ly, 1.2], [R, ly, FZ + 0.03], P.plaster) })
  b.lit(1.7, () => b.quad(D[0](-0.42, 3.85, 0.03), D[0](0.42, 3.85, 0.03), D[0](0.42, 5.2, 0.03), D[0](-0.42, 5.2, 0.03), 0x55301f))
  if (b.level) { bar(b, D[0], -0.6, 5.28, 0.6, 5.28, 0.15, 0.09, P.wood); bar(b, D[0], -0.65, 3.78, 0.65, 3.78, 0.14, 0.2, P.wood); for (const s of both) bar(b, D[0], s * 0.64, 3.86, s * 0.64, 5.2, 0.4, 0.08, BLUE) }
  for (const s of both) { // its two slopes, running back into the roof
    const X0 = lx + s * 1.12, Y0 = top - 0.6 * (1.12 / 0.85), z0 = FZ + 0.4
    slope(b, (u, t, h) => { const z = s > 0 ? z0 - (z0 - 0.75) * u : 0.75 + (z0 - 0.75) * u; return [X0 + (lx - X0) * t, Y0 + 0.08 + (top - Y0) * t + h, z] }, z0 - 0.75, 1.35, { pitch: 0.7, row: 1.35 })
    if (b.fine) b.both(() => b.quad([X0, Y0 - 0.1, z0 - 0.03], [lx, top - 0.1, z0 - 0.03], [lx, top + 0.13, z0 - 0.03], [X0, Y0 + 0.13, z0 - 0.03], P.wood))
  }
  if (b.level) ridge(b, [lx, top + 0.04, 0.7], [lx, top + 0.04, FZ + 0.42], 0.15)
  // the ladder to the loft
  if (b.level) { const a = [-3.72, 0.02, 4.2], c = [-3.3, 4.15, FZ + 0.16], at = (t, o) => [a[0] + (c[0] - a[0]) * t + o, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t]; for (const s of both) b.limb(at(0, s * 0.24), at(1, s * 0.24), 0.05, 0.045, P.pale, b.fine ? 5 : 3, false); for (let i = 1; i < (b.fine ? 11 : 6); i++) b.limb(at(i / (b.fine ? 11 : 6), -0.24), at(i / (b.fine ? 11 : 6), 0.24), 0.032, 0.032, P.pale, 3, false) }
  for (const [a, c] of [[-1.9, -1.55], [1.55, 1.95]]) pier(b, F.f[0], X(a), X(c), 0, 3.2)
  // his trade: baskets on the pavement, on pegs and in the loft, osiers against the side wall
  shade(b, 0, FZ, 3.3, 3.02, 1.25, 0.45)
  if (b.fine) for (const [x, r, h, c] of [[-1, 0.27, 0.34, P.pale], [-0.2, 0.24, 0.46, 0xc79a5c], [0.65, 0.29, 0.3, P.pale]]) basket(b, x, 1.33, FZ - 0.4, r, h, c)
  basket(b, 2.55, 0, FZ + 0.55, 0.4, 0.62); basket(b, 2.55, 0.5, FZ + 0.55, 0.38, 0.55, 0xc79a5c); basket(b, 3.4, 0, FZ + 0.5, 0.36, 0.95, 0xc79a5c); basket(b, 3.05, 0, FZ + 1.15, 0.36, 0.36, P.pale, P.leaf)
  if (b.level) for (const [x, y, r] of [[2.35, 2.35, 0.3], [3.1, 2.1, 0.36]]) b.at(x, y, FZ + 0.03, () => b.lathe([[r, 0], [r * 0.85, 0.12], [r * 0.4, 0.17], [0, 0.17]], b.fine ? 9 : 5, b.fine ? [0xc79a5c, P.pale, dim(P.pale, 0.7)] : P.pale), 0, 1, pi / 2) // trays hung up
  if (b.level) for (let i = 0, n = b.fine ? 9 : 3; i < n; i++) { const z = 1.5 - (i * 2.1) / n; b.limb([4.45 - 0.16 * (i % 2), 0, z], [x1 + 0.08, 2.5 + 0.35 * fleck(i, 5), z - 0.1 + 0.25 * fleck(i, 2)], b.fine ? 0.1 : 0.2, b.fine ? 0.05 : 0.12, [0xa8763f, 0x8f9a4c, 0xb98d52][i % 3], b.fine ? 5 : 3) }
  if (b.fine) { bar(b, F.r[0], -1.9, 1.95, 0.3, 1.95, 0.06, 0.42, P.rope, 0.36); b.at(3.4, 0.95, FZ + 0.5, () => { for (let i = 0; i < 5; i++) b.limb([0, -0.1, 0], [0.28 * Math.sin(i * 1.3), 0.95, 0.22 * Math.cos(i * 1.3)], 0.03, 0.02, [0xa8763f, 0x8f9a4c][i % 2], 3, false) }) }
  // behind: firewood under the long eave, a water jar
  if (b.fine) for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) b.limb([2.4 + (i + r / 2) * 0.27, 0.14 + r * 0.24, BZ - 0.03], [2.4 + (i + r / 2) * 0.27, 0.14 + r * 0.24, BZ - 0.62], 0.13, 0.13, b.jit(P.pale, 0.12), 5)
  else if (b.level) b.box(3.05, 0, BZ - 0.32, 1.6, 0.72, 0.6, P.pale, 'blrt')
  if (b.level) { b.at(-3.3, 0, BZ - 0.42, () => b.lathe([[0.24, 0], [0.42, 0.45], [0.36, 0.85], [0.28, 0.92], [0, 0.84]], b.fine ? 8 : 5, [P.clay, P.clay, P.clay, 0x24505a])) }
  pot(b, x0 + 0.05, 0, FZ + 0.42, 0.85, 0x8c9950)
  if (b.fine) b.at(1.4, RY + 0.2, RZ, () => { for (const s of both) b.limb([s * 0.06, 0.3, 0.07], [s * 0.07, 0, 0.14], 0.045, 0.045, 0x4a3530, 3, false); critter(b, [[0.06, -0.28, 0, 0], [0.14, -0.14, 0.14, 0.15], [0.2, 0.0, 0.19, 0.14], [0.42, 0.1, 0.1, 0.09], [0.52, 0.14, 0.1, 0.11], [0.49, 0.27, 0, 0]], 0x4a3530); b.both(() => { for (const s of both) b.tri([s * 0.02, 0.6, 0.12], [s * 0.1, 0.54, 0.12], [s * 0.08, 0.74, 0.12], 0x4a3530) }); b.limb([0, 0.08, -0.2], [0.3, 0.04, -0.42], 0.035, 0.025, 0x4a3530, 3, false) }, 0.7) // the cat
  patch(b, F.r[0], -0.9, 3.35, 1.3, 0.6, 'mend'); patch(b, F.r[0], 2.5, 1.7, 0.9, 1.1); patch(b, F.l[0], -1.7, 2.3, 1.7, 1.4); patch(b, F.l[0], 2.1, 1.5, 0.3, 1.9, 'crack'); patch(b, F.b[0], 0.1, 2.9, 1.3, 0.9); patch(b, F.b[0], 3.1, 2.2, 0.9, 1.1, 'mend'); patch(b, F.f[0], X(2.85), 3.65, 1.3, 1)
  wallLamp(b, -1.86, 2.75, FZ + 0.08); lamp(b, 0, 2.2, FZ - 0.8, 3.6, 0, 0)
}

export default {
  id: 'insula', kind: 'street', name: 'Insula', sub: 'Rented block with shops, Rome, about 50 BC',
  notes: [
    { kind: 'known', text: 'Vitruvius, writing just after this time, says Rome had to build upwards: piers of stone, walls of burnt brick (probably old roof tiles), rubble partitions, floor upon floor.' },
    { kind: 'known', text: 'In 44 BC Cicero wrote that two of his shops near Puteoli had fallen down and the rest were cracking: “not only the tenants, but even the mice, have migrated”.' },
    { kind: 'known', text: 'Vitruvius wished half-timbering had never been invented: it burns “like torches” and cracks the plaster. A house at Herculaneum still shows it.' },
    { kind: 'likely', text: 'Shops with a loft window over the door, and a separate street door to the stairs, follow Ostia, Herculaneum and the Ara Coeli block in Rome. All of those are later.' },
    { kind: 'likely', text: 'The props and patched cracks come from Juvenal, who joked about them 150 years later.' },
    { kind: 'known', text: 'Varro, writing in 37 BC, says people in Rome kept pigeon houses on their roofs, some worth over 100,000 sesterces. Tame ones were usually white, and a good pair sold for 200.' },
    { kind: 'guessed', text: 'The poulterer with the pigeon tower and the basket-maker in the cottage are our own invention, to give everyday houses somebody to live in them.' },
    { kind: 'guessed', text: 'Storey heights, colours, the terrace, the top gallery and the hipped roof: no block of this date survives. The tallest here is just under 18 metres; Augustus later set the limit at about 21.' },
  ],
  pieces: { balcony: { w: 14, d: 12, draw: balcony }, leaning: { w: 10, d: 12, draw: leaning }, tower: { w: 14, d: 12, draw: tower }, row: { w: 12, d: 12, draw: row }, low: { w: 14, d: 12, draw: (b) => low(b) }, modest: { w: 14, d: 12, draw: modest }, cottage: { w: 10, d: 9, draw: cottage } },
}
