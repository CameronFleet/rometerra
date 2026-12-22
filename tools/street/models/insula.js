// The insula: four rented blocks with shops below. Sources and guesses: sources/insula.md.
import { P, C, dim, pi, lamp, faces, shop, door, pitched, slope, awning, wallLamp, amphora, sack, fleck, bar, casement as win, oldFace, dado, patch, timbered, gallery, prop, washing, washPole, hipped, pier } from '../kit/parts.js'
const both = [-1, 1]
const range = (n) => Array.from({ length: n }, (_, i) => i)
const TEAL = P.teal, RED = 0xa63a26, OCHRE = 0xc98a34, GREEN = 0x6f7d3e, RAW = 0xb07c4c, BLUE = 0x3f7486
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
  pitched(b, 0, z, w, d, Y[4], { out: 0.5, end: 0, vent: false })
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

export default {
  id: 'insula', kind: 'street', name: 'Insula', sub: 'Rented block with shops, Rome, about 50 BC',
  notes: [
    { kind: 'known', text: 'Vitruvius, writing just after this time, says Rome had to build upwards: piers of stone, walls of burnt brick (probably old roof tiles), rubble partitions, floor upon floor.' },
    { kind: 'known', text: 'In 44 BC Cicero wrote that two of his shops near Puteoli had fallen down and the rest were cracking: “not only the tenants, but even the mice, have migrated”.' },
    { kind: 'known', text: 'Vitruvius wished half-timbering had never been invented: it burns “like torches” and cracks the plaster. A house at Herculaneum still shows it.' },
    { kind: 'likely', text: 'Shops with a loft window over the door, and a separate street door to the stairs, follow Ostia, Herculaneum and the Ara Coeli block in Rome. All of those are later.' },
    { kind: 'likely', text: 'The props and patched cracks come from Juvenal, who joked about them 150 years later.' },
    { kind: 'guessed', text: 'Storey heights, colours, the terrace, the top gallery and the hipped roof: no block of this date survives. The tallest here is just under 18 metres; Augustus later set the limit at about 21.' },
  ],
  pieces: { balcony: { w: 14, d: 12, draw: balcony }, leaning: { w: 10, d: 12, draw: leaning }, tower: { w: 14, d: 12, draw: tower }, row: { w: 12, d: 12, draw: row } },
}
