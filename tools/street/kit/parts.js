// The building parts of Ostia, on the landmarks' kit (design A: tools/landmarks/kit.js). Every part draws a near version
// and a plain distant one (`b.fine`), with the same outline. Runs in Node only (tools/ostia/bake.mjs).
import { builder, C, dim, mix, rgb } from './kit.js'
export { C, dim, mix, rgb }
export const pi = Math.PI
export const P = {
  plaster: 0xffffff, // takes the house's own tint
  stucco: [1.12, 1.08, 0.82], tufa: 0xb79a72, tufaDark: 0x9c805c, travertine: [1.02, 0.9, 0.62], earth: 0xb98d62,
  wood: 0x8a4c2c, oak: 0x6d3c24, pale: 0xb07a4a, plank: 0x9a6238, rope: 0xd8b67c, sack: 0xd9b67e, linen: [1.02, 0.94, 0.74],
  red: 0xb0301f, ochre: 0xe0a13a, teal: 0x2b8290, navy: 0x1f4c66, wine: 0x7c2320, clay: 0xc76a3e, clayPale: 0xdc9a68, inside: 0x7a4a34,
  grain: 0xe8b84e, iron: 0x4a4744, copper: 0xc8683a, reed: 0xb79f5a, leaf: 0x6f8a3c, leafDark: 0x4d6b34, sand: 0xe6cc98,
}
// flag: 1 walls that take the house's tint, 2 roofs, 3 cloth. sway: how far it moves (cloth, leaves), below 0 afloat.
export function bench(T, seed, fine) {
  const b = builder(T, seed)
  b.fine = fine
  b.level = fine ? 2 : 0 // 2 near, 1 middle, 0 distant (tools/bake.mjs sets it)
  b.marks = []
  b.moves = []
  const range = (list) => (v, fn) => {
    const from = b.pos.length / 3
    fn()
    list.push([from, b.pos.length / 3, v])
  }
  b.flag = range(b.marks)
  b.sway = range(b.moves)
  b.lamps = []
  foliage(b)
  return b
}
// What grows on and round the houses (pots, vines, bushes, small trees) is drawn as round shapes in a leaf's green. Seen from
// near and middle distance they come out as the greenery kit's own ragged masses of leaves (models/horti.js).
// (A plant comes to a point at the top; a green tunic doesn't, and stays a tunic.)
const isLeaf = (c) => { if (Array.isArray(c) && (Array.isArray(c[0]) || c[0] > 9)) return false; const [r, g, l] = rgb(c); return g > r * 1.08 && g > l * 2.4 && g < 0.6 }
export function foliage(b) {
  const { blob, lathe } = b, tau = 2 * pi, flake = (i, j) => { const v = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return v - Math.floor(v) }
  let made = 0
  function mass(x, y, z, rx, ry, rz, c) {
    const F = b.fine, n = F ? 6 : 5, k = F ? 2 : 1, s = ++made * 1.7, tones = [dim(c, 0.66), rgb(c), mix(c, 0xb4cc62, 0.5)]
    const rings = Array.from({ length: k }, (_, j) => Array.from({ length: n }, (_, i) => { const e = pi * ((j + 1) / (k + 1) - 0.5), a = ((i + (j % 2) / 2) / n) * tau + s, o = 1.04 + 0.36 * (flake(i + s, j) - 0.5); return [x + Math.sin(a) * Math.cos(e) * rx * o, y + Math.sin(e) * ry * (1 + 0.2 * (flake(i, j + s) - 0.5)), z + Math.cos(a) * Math.cos(e) * rz * o] }))
    const paint = (p, q, r, i) => { const h = ((p[1] + q[1] + r[1]) / 3 - y) / (ry || 1), t = Math.max(0, Math.min(1, 0.5 + 0.5 * h + 0.34 * (flake(i, s) - 0.5))); b.tri(p, q, r, t < 0.5 ? mix(tones[0], tones[1], t * 2) : mix(tones[1], tones[2], t * 2 - 1)) }
    const top = [x + rx * 0.1, y + ry, z], low = [x, y - ry, z]
    for (let i = 0; i < n; i++) {
      const m = (i + 1) % n
      paint(low, rings[0][m], rings[0][i], i); paint(rings[k - 1][i], rings[k - 1][m], top, i + 40)
      if (k > 1) { const A = rings[0][i], B = rings[0][m], D = rings[1][i], E = rings[1][m]; paint(A, B, D, i + 9); paint(B, E, D, i + 13) }
    }
    if (F) b.both(() => { for (let i = 0; i < 9; i++) { // single leaves standing off it, so that its edge isn't smooth
      const a = i * 2.4 + s, e = -0.3 + 1.2 * flake(i, 9), q = (o, d, w) => [x + Math.sin(a + w) * Math.cos(e) * rx * o, y + Math.sin(e) * ry * o + d * ry, z + Math.cos(a + w) * Math.cos(e) * rz * o]
      b.tri(q(0.84, 0, -0.32), q(0.84, 0, 0.32), q(1.26, 0.16, 0), mix(tones[1], tones[2], flake(i, 2)), 0.95, 0.95, 1.1)
    } })
  }
  b.blob = (x, y, z, rx, ry, rz, c, n) => (b.level === 0 || Math.max(rx, rz) < 0.22 || !isLeaf(c) ? blob(x, y, z, rx, ry, rz, c, n) : mass(x, y, z, rx, ry, rz, c))
  b.lathe = (profile, n, c, ...more) => {
    const r = Math.max(...profile.map((q) => q[0])), y0 = profile[0][1], y1 = profile.at(-1)[1]
    if (b.level === 0 || more.length || r < 0.25 || y1 - y0 < 0.4 || profile.at(-1)[0] > 0 || !isLeaf(c)) return lathe(profile, n, c, ...more)
    mass(0, (y0 + y1) / 2, 0, r, (y1 - y0) / 2, r, c)
  }
}
// A lamp: where it burns (in the model), how strong, and whether it shows a halo and lights the ground.
// Works inside b.at: `b.here` keeps no matrix, so give model coordinates.
export const lamp = (b, x, y, z, power = 4, halo = 1, pool = 3.4) => b.lamps.push([x, y, z, power, halo, pool])

// ---- Walls. A face is a map from (u along, v up, h out); box() of four faces, each with its own openings.
export const faces = (x, z, w, d) => ({
  f: [(u, v, h) => [x + u, v, z + d / 2 + h], w],
  r: [(u, v, h) => [x + w / 2 + h, v, z - u], d],
  b: [(u, v, h) => [x - u, v, z - d / 2 - h], w],
  l: [(u, v, h) => [x - w / 2 - h, v, z + u], d],
})
// A plain face from v0 to v1, cut round its openings and into panels (so soft shade has corners to sit on).
export function face(b, [map, len], v0, v1, color, holes = [], { step = 2.4, depth = 0.3, flag = 1 } = {}) {
  const u0 = -len / 2, u1 = len / 2
  const paint = (fn) => (flag ? b.flag(flag, fn) : fn())
  if (!b.fine) {
    paint(() => b.quad(map(u0, v0, 0), map(u1, v0, 0), map(u1, v1, 0), map(u0, v1, 0), color, 0.86, 0.86, 1, 1))
    for (const q of holes) {
      const c = q.kind === 'shop' ? 0x4a281c : q.kind === 'door' ? P.oak : q.kind === 'arch' ? P.oak : 0x4c2a1c
      if (b.level === 1) { // the middle version: a frame round each opening, and its shutters
        const t = q.trim ?? (q.kind === 'window' || q.kind === 'slit' ? P.travertine : P.wood), e = 0.12
        const bar = (a, c, y, t2, col, h = 0.09) => b.quad(map(a, y, h), map(c, y, h), map(c, t2, h), map(a, t2, h), col)
        bar(q.u0 - e, q.u1 + e, q.v1, q.v1 + 0.2, P.wood)
        if (q.kind === 'window') { bar(q.u0 - e, q.u1 + e, q.v0 - 0.14, q.v0, t); if (q.shutter) { const w = (q.u1 - q.u0) * 0.46; bar(q.u0 - w, q.u0, q.v0, q.v1, q.shutter); bar(q.u1, q.u1 + w, q.v0, q.v1, q.shutter) } }
        else { bar(q.u0 - 0.2, q.u0, q.v0, q.v1, t); bar(q.u1, q.u1 + 0.2, q.v0, q.v1, t) }
        if (q.kind === 'shop') bar(q.u0, q.u1 - 0.95, q.v0, q.v0 + 1.05, HUES[(q.goods ?? 0) % HUES.length], 0.3)
      }
      b.lit(q.kind === 'shop' ? 1.8 : q.kind === 'window' && !q.dark && holes.indexOf(q) % 2 ? 2.4 : 0, () => b.quad(map(q.u0, q.v0, 0.05), map(q.u1, q.v0, 0.05), map(q.u1, q.v1, 0.05), map(q.u0, q.v1, 0.05), c))
    }
    return
  }
  const cuts = (a, z, list) => {
    const s = [...new Set([a, z, ...list.filter((q) => q > a && q < z)].map((q) => +q.toFixed(4)))].sort((p, q) => p - q), out = [s[0]]
    for (let i = 1; i < s.length; i++) { const n = Math.max(1, Math.round((s[i] - s[i - 1]) / step)); for (let j = 1; j <= n; j++) out.push(s[i - 1] + ((s[i] - s[i - 1]) * j) / n) }
    return out
  }
  const us = cuts(u0, u1, holes.flatMap((q) => [q.u0, q.u1])), vs = cuts(v0, v1, holes.flatMap((q) => [q.v0, q.v1]))
  paint(() => {
    for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) {
      const mu = (us[i] + us[i + 1]) / 2, mv = (vs[j] + vs[j + 1]) / 2
      if (holes.some((q) => mu > q.u0 && mu < q.u1 && mv > q.v0 && mv < q.v1)) continue
      b.quad(map(us[i], vs[j], 0), map(us[i + 1], vs[j], 0), map(us[i + 1], vs[j + 1], 0), map(us[i], vs[j + 1], 0), color)
    }
  })
  for (const q of holes) opening(b, map, q, color, depth)
}
const HUES = [P.red, P.teal, P.ochre, P.navy, 0x7f8c3a]
function opening(b, map, q, color, depth) {
  const { u0, u1, v0, v1, kind } = q, D = kind === 'shop' ? 2 : kind === 'window' || kind === 'slit' ? 0.22 : depth, w = u1 - u0, m = (u0 + u1) / 2
  const side = kind === 'shop' ? P.inside : dim(color, 0.8)
  b.quad(map(u0, v0, 0), map(u0, v0, -D), map(u0, v1, -D), map(u0, v1, 0), side)
  b.quad(map(u1, v0, -D), map(u1, v0, 0), map(u1, v1, 0), map(u1, v1, -D), side)
  b.quad(map(u0, v1, -D), map(u1, v1, -D), map(u1, v1, 0), map(u0, v1, 0), dim(side, 0.7))
  b.quad(map(u0, v0, 0), map(u1, v0, 0), map(u1, v0, -D), map(u0, v0, -D), P.earth)
  const slab = (a, c, y, t, h, out, col) => { // a bar standing off the wall
    const F = (x, z, k) => map(x, z, k)
    b.quad(F(a, y, h + out), F(c, y, h + out), F(c, t, h + out), F(a, t, h + out), col)
    b.quad(F(a, t, h + out), F(c, t, h + out), F(c, t, h), F(a, t, h), col)
    b.quad(F(a, y, h), F(c, y, h), F(c, y, h + out), F(a, y, h + out), dim(col, 0.6))
    b.quad(F(a, y, h), F(a, y, h + out), F(a, t, h + out), F(a, t, h), dim(col, 0.85))
    b.quad(F(c, y, h + out), F(c, y, h), F(c, t, h), F(c, t, h + out), dim(col, 0.85))
  }
  if (kind === 'shop') {
    b.quad(map(u0, v0, -D), map(u1, v0, -D), map(u1, v1, -D), map(u0, v1, -D), 0x8f5438)
    slab(u0 - 0.2, u1 + 0.2, v1, v1 + 0.28, -0.05, 0.22, P.wood) // lintel
    const hue = HUES[(q.goods ?? 0) % HUES.length]
    // The counter runs across, with the way in shut by a half door: he can look, not walk in.
    const door = 0.95, a = u0, c = u1 - door
    slab(a, c, v0, v0 + 0.98, -0.75, 0.72, hue)
    slab(a, c, v0 + 0.98, v0 + 1.1, -0.8, 0.86, P.travertine)
    slab(c, u1, v0, v0 + 1.0, -0.3, 0.08, P.wood)
    for (let i = 0; i < 2; i++) slab(u0 + 0.1, u1 - 0.1, v0 + 1.5 + i * 0.62, v0 + 1.57 + i * 0.62, -D, 0.4, P.oak)
    goods(b, map, q, D)
    return
  }
  if (kind === 'door' || kind === 'arch') {
    b.quad(map(u0, v0, -D), map(u1, v0, -D), map(u1, v1, -D), map(u0, v1, -D), P.wood)
    slab(u0 - 0.28, u1 + 0.28, v1, v1 + 0.3, 0, 0.16, q.trim ?? P.wood)
    for (const s of [u0 - 0.14, u1 + 0.14]) slab(s - 0.14, s + 0.14, v0, v1, 0, 0.1, q.trim ?? P.wood)
    const leaves = w > 1.6 ? 2 : 1
    for (let i = 0; i < leaves; i++) {
      const p = u0 + (w * i) / leaves + 0.08, r = u0 + (w * (i + 1)) / leaves - 0.08, h = v1 - v0
      for (const [y, t] of [[0.08, 0.45], [0.52, 0.93]]) slab(p, r, v0 + h * y, v0 + h * t, -D, 0.06, i % 2 ? 0x9b5230 : 0xa5592f)
      if (w > 1.6) for (const y of [0.05, 0.48, 0.96]) slab(p, r, v0 + h * y - 0.05, v0 + h * y + 0.05, -D, 0.09, P.iron)
      slab(i ? p : r - 0.12, i ? p + 0.12 : r, v0 + h * 0.4, v0 + h * 0.44, -D, 0.14, C.gold)
    }
    slab(u0 - 0.2, u1 + 0.2, v0, v0 + 0.08, 0, 0.3, P.travertine)
    return
  }
  // Windows: a warm room behind bars or a shutter ajar; slits high in a warehouse wall.
  const awake = !q.dark && b.rand() < 0.6 // somebody has a lamp in there
  b.lit(q.dark ? 0 : awake ? 2.5 : 0.5, () => b.quad(map(u0, v0, -D), map(u1, v0, -D), map(u1, v1, -D), map(u0, v1, -D), q.dark ? 0x35201a : awake ? 0x80492a : 0x4c2a1c))
  slab(u0 - 0.12, u1 + 0.12, v0 - 0.14, v0, 0, 0.16, P.travertine)
  if (kind === 'slit') { slab(m - 0.03, m + 0.03, v0, v1, -0.12, 0.05, P.iron); return }
  slab(u0 - 0.1, u1 + 0.1, v1, v1 + 0.14, 0, 0.1, P.wood)
  if (q.shutter) {
    const hue = q.shutter
    for (const s of [-1, 1]) { const e = s < 0 ? u0 : u1, o = e + s * w * 0.46; slab(Math.min(e, o), Math.max(e, o), v0, v1, 0.01, 0.07, hue); for (const y of [0.2, 0.5, 0.8]) slab(Math.min(e, o) + 0.05, Math.max(e, o) - 0.05, v0 + (v1 - v0) * y - 0.03, v0 + (v1 - v0) * y + 0.03, 0.01, 0.1, dim(hue, 0.7)) }
  } else for (let i = 1; i < 3; i++) { slab(u0 + (w * i) / 3 - 0.03, u0 + (w * i) / 3 + 0.03, v0, v1, -0.1, 0.05, P.oak); slab(u0, u1, v0 + ((v1 - v0) * i) / 3 - 0.03, v0 + ((v1 - v0) * i) / 3 + 0.03, -0.1, 0.05, P.oak) }
}
// What a shop sells: 0 bread, 1 jars, 2 fruit, 3 cloth, 4 rope and lamps.
function goods(b, map, q, D) {
  const { u0, u1, v0 } = q, w = u1 - u0 - 0.95, n = Math.max(3, Math.round(w / 0.42)), kind = (q.goods ?? 0) % 5
  const lump = (u, v, h, r, t, c) => { const p = map(u, v, h); b.blob(p[0], p[1] + t, p[2], r, t, r, c, 5) }
  const jar = (u, v, h, s, c) => { const p = map(u, v, h); b.at(p[0], p[1], p[2], () => b.lathe([[0.1, 0], [0.24, 0.26], [0.2, 0.46], [0.09, 0.56], [0.13, 0.66]], 6, c), 0, s) }
  for (let i = 0; i < n; i++) {
    const u = u0 + 0.25 + ((w - 0.4) * i) / (n - 1), v = v0 + 1.1, k = b.rand()
    if (kind === 0) lump(u, v, -0.4 + (k - 0.5) * 0.3, 0.17, 0.09, b.jit(0xd99145, 0.1))
    if (kind === 1) jar(u, v, -0.42, 0.7 + k * 0.3, b.jit(i % 2 ? P.clay : P.clayPale, 0.08))
    if (kind === 2) for (let j = 0; j < 3; j++) lump(u + (b.rand() - 0.5) * 0.2, v + (j > 1 ? 0.12 : 0), -0.26 - j * 0.14, 0.11, 0.1, [0xd23b22, 0xe9a92c, 0x86a13a, 0x5b2f52][(i >> 1) % 4])
    if (kind === 3) { const p = map(u, v, -0.4); b.box(p[0], p[1], p[2], 0.34, 0.16 + k * 0.2, 0.34, HUES[i % 5]) }
    if (kind === 4) lump(u, v, -0.4, 0.17, 0.07, b.jit(P.rope, 0.1))
  }
  for (let j = 0; j < 2; j++) for (let i = 0; i < n + 1; i++) if (b.rand() < 0.8) { const u = u0 + 0.3 + ((u1 - u0 - 0.6) * i) / n; kind === 3 ? (() => { const p = map(u, v0 + 1.57 + j * 0.62, -D + 0.24); b.box(p[0], p[1], p[2], 0.3, 0.24, 0.26, HUES[(i + j) % 5]) })() : jar(u, v0 + 1.57 + j * 0.62, -D + 0.22, 0.55, b.jit([P.clay, P.clayPale, 0x8f5a38][(i + j) % 3], 0.08)) }
}
export const shop = (u, w, v0 = 0.12, h = 2.7, goods = 0) => ({ u0: u - w / 2, u1: u + w / 2, v0, v1: v0 + h, kind: 'shop', goods })
export const door = (u, w = 1.3, v0 = 0.12, h = 2.5, trim) => ({ u0: u - w / 2, u1: u + w / 2, v0, v1: v0 + h, kind: 'door', trim })
export const win = (u, v, w = 0.9, h = 1.1, shutter, dark) => ({ u0: u - w / 2, u1: u + w / 2, v0: v, v1: v + h, kind: 'window', shutter, dark })
export const slit = (u, v, w = 0.5, h = 1) => ({ u0: u - w / 2, u1: u + w / 2, v0: v, v1: v + h, kind: 'slit', dark: true })
// Four walls with a painted foot, a line over it, and what each side has in it.
export function walls(b, x, z, w, d, v0, v1, color, open = {}, { socle = P.wine, line = C.gold, sh = 1.1, sides = 'fbrl', flag = 1, step } = {}) {
  const F = faces(x, z, w, d)
  for (const k of sides) face(b, F[k], v0, v1, color, open[k] || [], { flag, step })
  if (!socle) return
  // The foot is a thin skin over the wall, broken at doors and shops.
  for (const k of sides) {
    const [map, len] = F[k]
    let spans = [[-len / 2, len / 2]]
    for (const q of open[k] || []) if (q.v0 < v0 + sh) spans = spans.flatMap(([a, c]) => (q.u1 <= a || q.u0 >= c ? [[a, c]] : [[a, q.u0 - 0.28], [q.u1 + 0.28, c]].filter(([p, r]) => r - p > 0.05)))
    for (const [a, c] of spans) {
      const n = b.fine ? Math.max(1, Math.round((c - a) / 2.4)) : 1
      for (let i = 0; i < n; i++) {
        const p = a + ((c - a) * i) / n, q = a + ((c - a) * (i + 1)) / n
        b.quad(map(p, v0, 0.04), map(q, v0, 0.04), map(q, v0 + sh, 0.04), map(p, v0 + sh, 0.04), socle, 0.7, 0.7, 1, 1)
        if (b.fine) b.quad(map(p, v0 + sh, 0.06), map(q, v0 + sh, 0.06), map(q, v0 + sh + 0.09, 0.06), map(p, v0 + sh + 0.09, 0.06), line)
      }
    }
  }
}
// ---- Roofs. A slope is a map (u along the eave, s up, h off it).
export const TILES = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c, 0xda7040]
export function slope(b, map, len, run, { pitch = 0.72, row = 1.05, cover = 0.44 } = {}) {
  b.flag(2, () => {
    if (b.fine) return b.tiles(map, Math.max(2, Math.round(len / pitch)), Math.max(1, Math.round(run / row)), TILES, { cover, high: 0.12, vary: 0.09 })
    const n = Math.max(1, Math.round(len / (b.level === 1 ? 1.1 : 2.4))), m = b.level === 1 ? 2 : 1 // the middle version keeps the stripes
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.both(() => b.quad(map(i / n, j / m, 0.06), map((i + 1) / n, j / m, 0.06), map((i + 1) / n, (j + 1) / m, 0.06), map(i / n, (j + 1) / m, 0.06), b.jit(dim(0xd2643a, 0.88 + (b.level === 1 ? 0.13 : 0.05) * (i % 2)), 0.02)))
  })
}
export function ridge(b, p, q, r = 0.2) {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]), n = b.fine ? Math.round(l / 1.1) : 1, yaw = Math.atan2(q[0] - p[0], q[2] - p[2])
  b.flag(2, () => { for (let i = 0; i < n; i++) b.at(p[0] + ((q[0] - p[0]) * i) / n, p[1], p[2] + ((q[2] - p[2]) * i) / n, () => b.both(() => b.lathe([[r, 0], [r * 1.18, l / n]], b.fine ? 4 : 2, b.jit(0xf08a52, 0.07), pi / 2, (3 * pi) / 2)), yaw, 1, pi / 2) })
}
// A two-pitched roof over w by d, ridge along `along`; gable walls closed; eaves carried on rafters.
// boards: the ends that get bargeboards, -1 and 1 along the ridge (left and right; for along 'z', back is 1, front is -1). Leave out an end that joins a neighbour: it gets a lower board that stays under the tiles.
export function pitched(b, x, z, w, d, y, { rise = 0.36, along = 'x', out = 0.7, end = 0.45, color = P.plaster, pitch, row, tag = 1, bargeboard = P.wood, vent = true, boards = [-1, 1] } = {}) {
  b.at(x, 0, z, () => {
    const L = along === 'x' ? w : d, D = along === 'x' ? d : w, half = D / 2 + out, top = (D / 2) * rise, e = L / 2 + end
    const Y = (q) => y + rise * (D / 2 - q)
    slope(b, (u, s, h) => [e * (2 * u - 1), Y(half * (1 - s)) + 0.08 + h, half * (1 - s)], 2 * e, Math.hypot(half, half * rise), { pitch, row })
    slope(b, (u, s, h) => [e * (1 - 2 * u), Y(half * (1 - s)) + 0.08 + h, -half * (1 - s)], 2 * e, Math.hypot(half, half * rise), { pitch, row })
    ridge(b, [-e, Y(0) + 0.05, 0], [e, Y(0) + 0.05, 0])
    for (const s of [-1, 1]) {
      b.flag(tag, () => { const f = (q) => (s > 0 ? q : [q[1], q[0], q[2]]); b.tri(...f([[(s * L) / 2, y, D / 2], [(s * L) / 2, y, -D / 2], [(s * L) / 2, y + top, 0]]), color) })
      if (!b.fine) continue
      for (const t of [-1, 1]) { // bargeboards under the tiles' edge; at a joining end lower and just inside, so they close the slit but never show through the tiles
        const on = boards.includes(s), X = s * (e - (on ? 0.05 : 0.01)), up = on ? 0.24 : 0.19, A = [X, Y(half) - 0.12, t * half], B = [X, Y(0) - 0.12, 0]
        b.both(() => b.quad(A, B, [B[0], B[1] + up, 0], [A[0], A[1] + up, A[2]], bargeboard))
      }
      if (vent) b.at((s * L) / 2 + s * 0.02, y + top * 0.42, 0, () => b.relief(Array.from({ length: 8 }, (_, i) => [Math.cos((i * pi) / 4) * 0.32, Math.sin((i * pi) / 4) * 0.32]), 0.06, 0x3a211a, 0.8), (s * pi) / 2)
    }
    if (b.fine) for (const s of [-1, 1]) for (let i = 0, n = Math.round(L / 1.5); i <= n; i++) { // rafter ends
      const X = -L / 2 + (L * i) / n
      b.at(X, Y(D / 2 + out * 0.5) - 0.07, s * (D / 2 + out * 0.45), () => b.box(0, 0, 0, 0.13, 0.15, out, P.wood, 'flrd'), 0, 1, s * Math.atan(rise))
    }
  }, along === 'x' ? 0 : pi / 2)
}
// A lean-to: high at the back (−z), falling to the front.
export function lean(b, x, z, w, d, yLow, rise = 0.32, { out = 0.6, sides = true, color = P.plaster, pitch } = {}) {
  b.at(x, 0, z, () => {
    const e = w / 2 + 0.35, run = d + out, Y = (q) => yLow + rise * (d / 2 - q)
    slope(b, (u, s, h) => { const q = d / 2 + out - run * s; return [e * (2 * u - 1), Y(q) + 0.08 + h, q] }, 2 * e, run * 1.05, { pitch })
    if (sides) b.flag(1, () => { for (const s of [-1, 1]) { const T = [[(s * w) / 2, yLow, d / 2], [(s * w) / 2, yLow, -d / 2], [(s * w) / 2, yLow + rise * d, -d / 2]]; s > 0 ? b.tri(...T, color) : b.tri(T[1], T[0], T[2], color) } })
    if (sides) b.flag(1, () => b.quad([w / 2, yLow, -d / 2], [-w / 2, yLow, -d / 2], [-w / 2, yLow + rise * d, -d / 2], [w / 2, yLow + rise * d, -d / 2], color))
    if (b.fine) for (let i = 0, n = Math.round(w / 1.4); i <= n; i++) b.at(-w / 2 + (w * i) / n, Y(d / 2 + out * 0.5) - 0.06, d / 2 + out * 0.45, () => b.box(0, 0, 0, 0.12, 0.14, out, P.wood, 'flrd'), 0, 1, Math.atan(rise))
  })
}
// A striped awning on two poles, from a wall at z (falling to the front). The dyed stripes take the cloth's tint.
export function awning(b, x, z, w, y, reach = 1.7, drop = 0.6, poles = true) {
  const n = Math.max(3, Math.round(w / 0.55)), sag = (t) => 0.09 * Math.sin(t * pi)
  b.sway(0.05, () => { for (let i = 0; i < n; i++) {
    const a = x - w / 2 + (w * i) / n, c = a + w / n, pale = i % 2
    const strip = () => b.both(() => {
      const m = b.fine ? 3 : 1
      for (let j = 0; j < m; j++) { const p = j / m, q = (j + 1) / m; b.quad([a, y - drop * q - sag(q), z + reach * q], [c, y - drop * q - sag(q), z + reach * q], [c, y - drop * p - sag(p), z + reach * p], [a, y - drop * p - sag(p), z + reach * p], pale ? P.linen : 0xffffff) }
      if (b.fine) b.quad([a, y - drop - 0.28, z + reach], [c, y - drop - 0.28, z + reach], [c, y - drop, z + reach], [a, y - drop, z + reach], pale ? P.linen : 0xffffff), b.tri([a, y - drop - 0.28, z + reach], [(a + c) / 2, y - drop - 0.46, z + reach], [c, y - drop - 0.28, z + reach], pale ? P.linen : 0xffffff)
    })
    pale ? strip() : b.flag(3, strip)
  } })
  if (poles && b.fine) { b.limb([x - w / 2, y - drop + 0.02, z + reach], [x + w / 2, y - drop + 0.02, z + reach], 0.045, 0.045, P.wood, 5); for (const s of [-1, 1]) b.limb([x + s * (w / 2 - 0.05), y - drop - 0.85, z], [x + s * (w / 2 - 0.05), y - drop, z + reach], 0.045, 0.045, P.wood, 5) }
}
// A painted band under the eaves: dots, waves or a garland on a colour.
export function band(b, x, z, w, d, y, h, color, mark = C.gold, sides = 'fblr', gap = 0.7) {
  const F = faces(x, z, w, d)
  for (const k of sides) {
    const [map, len] = F[k]
    const n = b.fine ? Math.round(len / 3) : 1
    for (let i = 0; i < n; i++) { const p = -len / 2 + (len * i) / n, q = p + len / n; b.quad(map(p, y, 0.05), map(q, y, 0.05), map(q, y + h, 0.05), map(p, y + h, 0.05), color) }
    if (!b.fine) continue
    for (let i = 0, m = Math.round(len / gap); i < m; i++) { const u = -len / 2 + ((i + 0.5) * len) / m, r = h * 0.26, c = y + h / 2; b.quad(map(u, c - r, 0.07), map(u + r, c, 0.07), map(u, c + r, 0.07), map(u - r, c, 0.07), mark) }
    for (const v of [y - 0.05, y + h]) b.quad(map(-len / 2, v, 0.08), map(len / 2, v, 0.08), map(len / 2, v + 0.06, 0.08), map(-len / 2, v + 0.06, 0.08), P.stucco)
  }
}
// A clay lamp hung on a bracket from the wall at z, lit at dusk.
export function wallLamp(b, x, y, z, s = 1) {
  if (b.fine) {
    b.box(x, y + 0.42, z + 0.3, 0.06, 0.06, 0.6, P.iron, 'flrtd')
    b.box(x, y + 0.12, z + 0.55, 0.025, 0.32, 0.025, P.iron, 'fblr')
    b.at(x, y, z + 0.55, () => { b.lathe([[0.05, -0.06], [0.15, 0], [0.12, 0.09], [0, 0.12]], 6, P.clay); b.lit(1.6, () => b.at(0, 0.02, 0.15, () => b.lathe([[0.05, 0], [0.065, 0.08], [0, 0.24]], 5, C.flame))) }, 0, s)
  }
  lamp(b, x, y + 0.15, z + 0.75, 3.2, 1, 2.6)
}
// Dressed stone over a face; plain when distant.
export function stones(b, [map, len], rows, l, o, holes = []) {
  if (b.fine) return b.courses(map, -len / 2, len / 2, rows, l, { holes, ...o })
  b.quad(map(-len / 2, rows[0], 0), map(len / 2, rows[0], 0), map(len / 2, rows.at(-1), 0), map(-len / 2, rows.at(-1), 0), dim(o.color, 0.9))
  for (const q of holes) b.quad(map(q[0], q[2], 0.05), map(q[1], q[2], 0.05), map(q[1], q[3], 0.05), map(q[0], q[3], 0.05), 0x3a211a)
}
export const rowsOf = (y0, y1, h) => { const n = Math.max(1, Math.round((y1 - y0) / h)); return Array.from({ length: n + 1 }, (_, i) => y0 + ((y1 - y0) * i) / n) }
// An arched opening through a wall `deep` thick in the z sense, centred on x: voussoirs front and back, and the way's vault.
export function archway(b, x, y0, half, spring, z0, z1, { ring = 0.75, color = P.travertine, n = 9, inner = P.tufa } = {}) {
  const N = b.fine ? n : 5
  for (let i = 0; i < N; i++) {
    const a = (i * pi) / N, c = ((i + 1) * pi) / N, A = (q, r) => [x + Math.cos(q) * r, y0 + spring + Math.sin(q) * r]
    for (const [z, s] of [[z1, 1], [z0, -1]]) {
      const pts = s > 0 ? [A(a, half), A(a, half + ring), A(c, half + ring), A(c, half)] : [A(c, half), A(c, half + ring), A(a, half + ring), A(a, half)]
      const key = i === (N >> 1)
      if (b.fine) b.block((u, v, h) => [u, v, z + s * (h + 0.04)], pts, b.jit(key ? P.stucco : color, 0.06), 0.05, 0.05, key ? 0.16 : 0.06)
      else b.quad(...pts.map((p) => [p[0], p[1], z + s * 0.06]), color)
    }
    b.quad([...A(a, half), z1], [...A(c, half), z1], [...A(c, half), z0], [...A(a, half), z0], b.jit(inner, 0.05), 0.85, 0.85, 0.85, 0.85)
  }
}
// The flat of a wall over an arch, between it and `top`, from x − w to x + w, facing the way s says at z.
export function spandrel(b, x, w, y0, half, spring, top, z, s, color, ring = 0.7) {
  const n = b.fine ? 12 : 6, R = half + ring * 0.9
  for (let i = 0; i < n; i++) {
    const p = -w + (2 * w * i) / n, q = -w + (2 * w * (i + 1)) / n
    const y = (u) => (Math.abs(u) >= R ? y0 + spring : y0 + spring + Math.sqrt(R * R - u * u))
    const Q = [[x + p, y(p), z], [x + q, y(q), z], [x + q, top, z], [x + p, top, z]]
    s > 0 ? b.quad(...Q, color) : b.quad(Q[1], Q[0], Q[3], Q[2], color)
  }
}
export function merlons(b, x0, z0, x1, z1, y, color, { w = 0.95, gap = 0.75, h = 0.95, t = 0.6 } = {}) {
  const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / (w + gap))), yaw = Math.atan2(-(z1 - z0), x1 - x0)
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; b.box(x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * u, (l / n) * 0.58, h, t, b.fine ? b.jit(color, 0.06) : color, 'fblrt', yaw); if (b.fine) b.box(x0 + (x1 - x0) * u, y + h, z0 + (z1 - z0) * u, (l / n) * 0.58 + 0.12, 0.13, t + 0.12, P.travertine, 'fblrtd', yaw) }
}
export function amphora(b, x, y, z, s = 1, c = P.clay, lie = 0, ry = 0) {
  b.at(x, y, z, () => {
    const n = b.fine ? 7 : 4
    b.lathe(b.fine ? [[0.03, 0], [0.1, 0.12], [0.24, 0.5], [0.25, 0.74], [0.1, 0.96], [0.085, 1.16], [0.13, 1.24], [0, 1.24]] : [[0.05, 0], [0.25, 0.6], [0.09, 1], [0.1, 1.24]], n, c)
    if (b.fine) for (const t of [-1, 1]) { b.limb([t * 0.09, 1.12, 0], [t * 0.22, 1.06, 0], 0.03, 0.03, c, 4, false); b.limb([t * 0.22, 1.06, 0], [t * 0.2, 0.84, 0], 0.03, 0.03, c, 4, false) }
  }, ry, s, 0, lie)
}
export function sack(b, x, y, z, ry = 0, s = 1, c = P.sack) {
  b.at(x, y, z, () => {
    if (!b.fine) return b.box(0, 0, 0, 0.84, 0.42, 0.56, c)
    b.at(0, 0.23, 0, () => b.lathe([[0, -0.46], [0.2, -0.42], [0.3, -0.18], [0.31, 0.14], [0.21, 0.4], [0.07, 0.46], [0.13, 0.58], [0, 0.56]], 7, c), 0, [1, 1, 0.82], 0, -pi / 2)
  }, ry, s)
}
export function hull(b, { L, B, H, keel = -0.5, rise = 1.4, stern = 1.8, color = P.wood, wale = P.ochre, deck = P.pale, fore = 0.12, blunt = false, deckAt = 0.35 }) {
  // Cross-sections from stern (−L/2) to bow (+L/2): half beam, sheer height; the shell in four strakes a side.
  const n = b.fine ? 14 : 6, S = []
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * 2 - 1, a = Math.abs(t)
    const w = (B / 2) * (blunt ? (1 - a ** 6 * 0.42) : Math.max(0.02, (1 - a ** 2.6) ** 0.62)), y = H + (t < 0 ? stern : rise) * a ** 2.4
    S.push([(t * L) / 2 * (1 + 0.0 * a), w, y, keel + (blunt ? 0.2 : 0.9) * a ** 4 * H])
  }
  const ring = b.fine ? [[0.12, 0], [0.78, 0.18], [0.98, 0.5], [1, 0.8], [1.03, 1]] : [[0.12, 0], [0.98, 0.45], [1.02, 1]]
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) for (let j = 0; j < ring.length - 1; j++) {
    const p = (q, k) => [S[q][0], S[q][3] + (S[q][2] - S[q][3]) * ring[k][1], s * S[q][1] * ring[k][0]]
    const c = j === ring.length - 2 && b.fine ? wale : b.fine ? b.jit(color, 0.05) : color
    const Q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]
    b.both(() => (s > 0 ? b.quad(...Q, c) : b.quad(Q[1], Q[0], Q[3], Q[2], c)))
  }
  // A blunt boat has a flat board at each end.
  if (blunt) for (const q of [0, n]) for (let j = 0; j < ring.length - 1; j++) {
    const p = (s, k) => [S[q][0], S[q][3] + (S[q][2] - S[q][3]) * ring[k][1], s * S[q][1] * ring[k][0]]
    b.both(() => b.quad(p(1, j), p(-1, j), p(-1, j + 1), p(1, j + 1), j === ring.length - 2 && b.fine ? wale : dim(color, 0.92)))
  }
  const inner = 0.9
  for (let i = 0; i < n; i++) { // deck planks and the rail's cap
    const y = (q) => S[q][3] + (S[q][2] - S[q][3]) * (1 - deckAt)
    b.quad([S[i][0], y(i), S[i][1] * inner], [S[i + 1][0], y(i + 1), S[i + 1][1] * inner], [S[i + 1][0], y(i + 1), -S[i + 1][1] * inner], [S[i][0], y(i), -S[i][1] * inner], b.fine ? b.jit(i % 2 ? deck : dim(deck, 0.88), 0.05) : deck)
    if (b.fine) for (const s of [-1, 1]) { const f = (q, o) => [S[q][0], S[q][2] + 0.04, s * (S[q][1] * 1.03 + o)]; b.both(() => b.quad(f(i, -0.14), f(i + 1, -0.14), f(i + 1, 0.12), f(i, 0.12), P.oak)) }
  }
  return S
}
export function rope(b, p, q, sag = 0.4, r = 0.035, c = P.rope) {
  const n = b.fine ? 5 : 1, F = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - sag * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t]
  if (!b.fine) return
  for (let i = 0; i < n; i++) b.limb(F(i / n), F((i + 1) / n), r, r, c, 3, false)
}
// ---- Lived-in street walls (first made for the insula; for any street type). All work at the three levels, with one outline.
// A steady "random" number from two others: the same at every level, unlike b.rand().
export const fleck = (a, c = 0) => { const s = Math.sin(a * 127.1 + c * 311.7) * 43758.5453; return s - Math.floor(s) }
// A bar standing off a wall map, from (u0, v0) to (u1, v1) in the wall's plane, `t` wide, from h0 to h1. Near: front and long edges.
export function bar(b, map, u0, v0, u1, v1, t, h1, color, h0 = 0) {
  const l = Math.hypot(u1 - u0, v1 - v0) || 1, x = (-(v1 - v0) / l) * t / 2, y = ((u1 - u0) / l) * t / 2
  const A = [u0 - x, v0 - y], B = [u1 - x, v1 - y], D = [u1 + x, v1 + y], E = [u0 + x, v0 + y], F = (p, h) => map(p[0], p[1], h)
  b.quad(F(A, h1), F(B, h1), F(D, h1), F(E, h1), color)
  if (!b.fine) return
  b.quad(F(A, h0), F(B, h0), F(B, h1), F(A, h1), dim(color, 0.62)); b.quad(F(E, h1), F(D, h1), F(D, h0), F(E, h0), color)
  b.quad(F(A, h0), F(A, h1), F(E, h1), F(E, h0), dim(color, 0.8)); b.quad(F(B, h1), F(B, h0), F(D, h0), F(D, h1), dim(color, 0.8))
}
// An upstairs window for oldFace(). leaf: 'open' shutters flat on the wall, 'ajar' standing out, 'half' one shut, 'shut', 'lattice', 'bare', 'cloth'.
export const casement = (u, v, w = 0.8, h = 1.15, leaf = 'open', hue = P.teal, more = {}) => ({ u0: u - w / 2, u1: u + w / 2, v0: v, v1: v + h, kind: 'casement', leaf, hue, ...more })
function drawCasement(b, map, q, reveal) {
  const { u0, u1, v0, v1, leaf, hue } = q, w = u1 - u0, m = (u0 + u1) / 2, D = 0.24, H = v1 - v0
  const awake = !q.dark && leaf !== 'shut' && fleck(m, v0) < 0.62, half = w / 2
  const plank = (at, dir, turn, c) => { // a leaf hinged at `at`, reaching along dir; turn 0 shut, pi flat on the wall
    const k = Math.cos(turn), s = Math.sin(turn), W = half - 0.015
    const f = (r, v, o) => map(at + dir * r * k, v, 0.04 + r * s + o)
    if (!b.fine || (turn > 1 && turn < 3)) b.both(() => b.quad(f(0, v0 + 0.02, 0), f(W, v0 + 0.02, 0), f(W, v1 - 0.02, 0), f(0, v1 - 0.02, 0), c))
    if (b.fine) {
      b.both(() => b.quad(f(0, v0 + 0.02, 0.05), f(W, v0 + 0.02, 0.05), f(W, v1 - 0.02, 0.05), f(0, v1 - 0.02, 0.05), dim(c, 0.94)))
      b.quad(f(W, v0 + 0.02, 0), f(W, v0 + 0.02, 0.05), f(W, v1 - 0.02, 0.05), f(W, v1 - 0.02, 0), dim(c, 0.8))
      b.quad(f(0, v1 - 0.02, 0), f(0, v1 - 0.02, 0.05), f(W, v1 - 0.02, 0.05), f(W, v1 - 0.02, 0), c)
      for (const y of [0.2, 0.78]) b.both(() => b.quad(f(0.04, v0 + H * y - 0.045, 0.075), f(W - 0.04, v0 + H * y - 0.045, 0.075), f(W - 0.04, v0 + H * y + 0.045, 0.075), f(0.04, v0 + H * y + 0.045, 0.075), dim(c, 0.62)))
    }
  }
  if (b.level === 0) { if (leaf !== 'lattice' && w * H > 0.52) b.lit(awake ? 2.4 : 0, () => b.quad(map(u0, v0, 0.05), map(u1, v0, 0.05), map(u1, v1, 0.05), map(u0, v1, 0.05), leaf === 'shut' ? hue : 0x4c2a1c)); return }
  const back = b.fine ? -D : 0.03
  if (leaf !== 'shut') b.lit(awake ? 2.5 : 0.4, () => b.quad(map(u0, v0, back), map(u1, v0, back), map(u1, v1, back), map(u0, v1, back), awake ? 0x5e3522 : 0x43261a))
  if (b.fine) {
    b.quad(map(u0, v0, 0), map(u0, v0, -D), map(u0, v1, -D), map(u0, v1, 0), reveal); b.quad(map(u1, v0, -D), map(u1, v0, 0), map(u1, v1, 0), map(u1, v1, -D), reveal)
    b.quad(map(u0, v1, -D), map(u1, v1, -D), map(u1, v1, 0), map(u0, v1, 0), dim(reveal, 0.7)); b.quad(map(u0, v0, 0), map(u1, v0, 0), map(u1, v0, -D), map(u0, v0, -D), reveal)
  }
  if (b.fine || leaf !== 'shut') bar(b, map, u0 - 0.16, v1 + 0.08, u1 + 0.16, v1 + 0.08, 0.17, 0.09, P.wood)
  if (b.fine || (leaf !== 'shut' && leaf !== 'lattice')) bar(b, map, u0 - 0.1, v0 - 0.06, u1 + 0.1, v0 - 0.06, 0.12, 0.15, q.sill ?? P.wood)
  if (leaf === 'open') { plank(u0, 1, pi, hue); plank(u1, -1, pi, hue) }
  if (leaf === 'ajar') { plank(u0, 1, 1.95, hue); plank(u1, -1, 2.2, hue) }
  if (leaf === 'half') { plank(u0, 1, pi, hue); plank(u1, -1, 0, hue) }
  if (leaf === 'shut') { plank(u0, 1, 0, hue); plank(u1, -1, 0, hue) }
  if (leaf === 'lattice' && b.fine) { for (const t of [1 / 3, 2 / 3]) { bar(b, map, u0 + w * t, v0, u0 + w * t, v1, 0.055, -0.05, P.pale, -0.1); bar(b, map, u0, v0 + H * t, u1, v0 + H * t, 0.055, -0.04, P.pale, -0.1) } }
  if (leaf === 'cloth') b.flag(3, () => b.both(() => b.quad(map(u0 + 0.02, v0 + H * 0.12, 0.03), map(u1 - 0.05, v0 + H * 0.34, 0.07), map(u1 - 0.02, v1, 0.04), map(u0 + 0.02, v1, 0.04), 0xffffff)))
  if (q.pot && b.fine) { const p = map(m + w * 0.12, v0, 0.04); b.at(p[0], p[1], p[2], () => { b.lathe([[0.09, 0], [0.14, 0.2], [0, 0.19]], 6, P.clay); b.blob(0, 0.34, 0, 0.19, 0.2, 0.19, b.jit(P.leaf, 0.1), 5) }) }
}
// One storey of one wall, F from faces(): like face(), with casements as well as shops and doors, and damp and soot in the plaster.
// foot: how dark it goes at the bottom (1 = clean); only the ground floor wants it. skin: false draws the openings only, at the far level
// (when one plain wall for the whole height has been drawn already).
export function oldFace(b, F, v0, v1, color, holes = [], { flag = 1, step = 2.6, foot = 1, top = 0.94, skin = true } = {}) {
  const [map, len] = F, ours = holes.filter((q) => q.kind === 'casement'), rest = holes.filter((q) => q.kind !== 'casement'), paint = (fn) => (flag ? b.flag(flag, fn) : fn())
  if (!b.fine) {
    if (skin || b.level) face(b, F, v0, v1, color, rest, { flag })
    else for (const q of rest) b.lit(q.kind === 'shop' ? 1.8 : 0, () => b.quad(map(q.u0, q.v0, 0.05), map(q.u1, q.v0, 0.05), map(q.u1, q.v1, 0.05), map(q.u0, q.v1, 0.05), q.kind === 'shop' ? 0x4a281c : P.oak))
    for (const q of ours) drawCasement(b, map, q)
    return
  }
  const cut = (a, z, list) => {
    const s = [...new Set([a, z, ...list.filter((q) => q > a && q < z)].map((q) => +q.toFixed(4)))].sort((p, q) => p - q), out = [s[0]]
    for (let i = 1; i < s.length; i++) { const n = Math.max(1, Math.round((s[i] - s[i - 1]) / step)); for (let j = 1; j <= n; j++) out.push(s[i - 1] + ((s[i] - s[i - 1]) * j) / n) }
    return out
  }
  // Upright strips between the openings' edges, each cut only by its own openings: fewer triangles than a full grid.
  const us = cut(-len / 2, len / 2, holes.flatMap((q) => [q.u0, q.u1])), shade = (v) => (v < v0 + 0.01 ? foot : v > v1 - 0.01 ? top : 1)
  paint(() => {
    for (let i = 0; i < us.length - 1; i++) {
      const m = (us[i] + us[i + 1]) / 2, own = holes.filter((q) => m > q.u0 && m < q.u1), vs = cut(v0, v1, own.flatMap((q) => [q.v0, q.v1]))
      for (let j = 0; j < vs.length - 1; j++) {
        const y = (vs[j] + vs[j + 1]) / 2
        if (own.some((q) => y > q.v0 && y < q.v1)) continue
        const lo = shade(vs[j]), hi = shade(vs[j + 1]), damp = own.some((q) => q.kind === 'casement' && Math.abs(q.v0 - vs[j + 1]) < 0.01) ? 0.86 : 1 // the streak under a sill
        b.quad(map(us[i], vs[j], 0), map(us[i + 1], vs[j], 0), map(us[i + 1], vs[j + 1], 0), map(us[i], vs[j + 1], 0), color, lo, lo, hi * damp, hi * damp)
      }
    }
  })
  for (const q of rest) opening(b, map, q, 0xd9b48a, 0.3)
  for (const q of ours) drawCasement(b, map, q, dim(P.sand, 0.72))
}
// A painted foot to a wall, broken at doors and shops.
export function dado(b, [map, len], v0, h, color, holes = [], line) {
  let spans = [[-len / 2, len / 2]]
  for (const q of holes) if (q.v0 < v0 + h) spans = spans.flatMap(([a, c]) => (q.u1 <= a || q.u0 >= c ? [[a, c]] : [[a, q.u0 - 0.28], [q.u1 + 0.28, c]].filter(([p, r]) => r - p > 0.05)))
  for (const [a, c] of spans) {
    const n = b.fine ? Math.max(1, Math.round((c - a) / 2.6)) : 1
    for (let i = 0; i < n; i++) { const p = a + ((c - a) * i) / n, q = a + ((c - a) * (i + 1)) / n; b.quad(map(p, v0, 0.04), map(q, v0, 0.04), map(q, v0 + h, 0.04), map(p, v0 + h, 0.04), color, 0.7, 0.7, 1, 1); if (line && b.fine) b.quad(map(p, v0 + h, 0.05), map(q, v0 + h, 0.05), map(q, v0 + h + 0.08, 0.05), map(p, v0 + h + 0.08, 0.05), line) }
  }
}
// Damage and mending on a wall map, about (u, v), w by h. kind: 'rubble' or 'mud' (plaster gone, the wall showing), 'mend' (newer plaster), 'crack'.
// Keep it clear of openings. Nothing at the far level.
export function patch(b, map, u, v, w, h, kind = 'rubble', color) {
  if (b.level === 0) return
  if (kind === 'crack') { // runs from (u, v) to (u + w, v + h)
    const n = b.fine ? 6 : 3, at = (i) => { const t = i / n, k = (i % 2 ? 1 : -1) * 0.13 * (i && i < n ? 1 : 0); return [u + w * t + k, v + h * t] }
    for (let i = 0; i < n; i++) { const [a, c] = at(i), [d, e] = at(i + 1), r = 0.045 * (1 - i / n) + 0.02, s = 0.045 * (1 - (i + 1) / n) + 0.012; b.quad(map(a - r, c, 0.03), map(a + r, c, 0.03), map(d + s, e, 0.03), map(d - s, e, 0.03), 0x4e2f22) }
    return
  }
  const n = b.fine ? 12 : 8, pts = Array.from({ length: n }, (_, i) => { const a = (i * 2 * pi) / n, k = 0.74 + 0.2 * Math.sin(a * 2 + u * 5 + v) + 0.34 * (fleck(u * 3 + Math.round(a * 4), v) - 0.3), sq = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** 0.5; return [Math.cos(a) * k * sq * w / 2, Math.sin(a) * k * sq * h / 2] })
  const P0 = (p, k, o) => map(u + p[0] * k, v + p[1] * k, o), base = color ?? (kind === 'mend' ? P.plaster : kind === 'mud' ? 0x9c6a42 : 0x8f7353)
  const fan = () => { for (let i = 0; i < n; i++) b.tri(map(u, v, 0.03), P0(pts[i], 1, 0.03), P0(pts[(i + 1) % n], 1, 0.03), kind === 'mend' ? dim(base, 1.1) : base) }
  if (kind === 'mend') return b.flag(1, fan)
  fan()
  if (!b.fine) return
  // The broken edge: dark above, where the plaster hangs over, pale below.
  b.flag(1, () => { for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], up = p[1] + q[1] > 0; b.quad(P0(p, 1, 0.035), P0(p, 1 + 0.07 / Math.hypot(...p), 0.02), P0(q, 1 + 0.07 / Math.hypot(...q), 0.02), P0(q, 1, 0.035), dim(P.plaster, up ? 0.5 : 1.12)) } })
  const inside = (x, y) => { let hit = false; for (let i = 0, j = n - 1; i < n; j = i++) { const [a, c] = pts[i], [d, e] = pts[j]; if (c > y !== e > y && x < ((d - a) * (y - c)) / (e - c) + a) hit = !hit } return hit }
  const rows = Math.max(2, Math.round(h / (kind === 'mud' ? 0.2 : 0.27))), dv = h / rows, du = kind === 'mud' ? 0.42 : 0.33
  for (let r = 0; r < rows; r++) for (let x = -w / 2 + (r % 2) * du * 0.5; x < w / 2; x += du) {
    const y = -h / 2 + dv * (r + 0.5), cx = x + du / 2, a = du * 0.42, c = dv * 0.4
    if (![[-a, -c], [a, -c], [a, c], [-a, c]].every(([e, f]) => inside(cx + e, y + f))) continue
    const k = (i) => (kind === 'mud' ? 1 : 0.72 + 0.32 * fleck(cx * 9 + i, y * 7)), tone = kind === 'mud' ? 0xbb8354 : [P.tufa, P.tufaDark, 0xc9ac80][Math.floor(fleck(cx, y + u) * 3)]
    b.quad(map(u + cx - a * k(0), v + y - c * k(1), 0.05), map(u + cx + a * k(2), v + y - c * k(3), 0.05), map(u + cx + a * k(4), v + y + c * k(5), 0.05), map(u + cx - a * k(6), v + y + c * k(7), 0.05), b.jit(tone, 0.07))
  }
}
// Half-timbering (opus craticium) laid on a wall between v0 and v1: `bays` upright panels, a rail across the middle, braces where there is room
// (brace: 'near' leaves them out of the middle version; far: true keeps the posts, 2 triangles each, in the distant one).
// Posts step aside for openings.
export function timbered(b, [map, len], v0, v1, holes = [], { bays = 5, t = 0.17, h = 0.07, color = P.wood, rail = 0.45, brace = true, tops = true, far = false } = {}) {
  const e = len / 2 - t / 2, us = []
  for (let i = 0; i <= bays; i++) {
    let u = -e + (2 * e * i) / bays
    for (const q of holes) if (u > q.u0 - t && u < q.u1 + t) u = u < (q.u0 + q.u1) / 2 ? q.u0 - t * 0.6 : q.u1 + t * 0.6
    if (!us.some((p) => Math.abs(p - u) < t * 1.5)) us.push(u)
  }
  if (b.level || far) for (const u of us) bar(b, map, u, v0, u, v1, t, h, color)
  if (tops) for (const v of [v0 + t / 2, v1 - t / 2]) bar(b, map, -len / 2, v, len / 2, v, t, h + 0.02, color)
  if (!b.level) return
  const y = v0 + (v1 - v0) * rail
  for (let i = 0; i < us.length - 1; i++) {
    const a = us[i] + t / 2, c = us[i + 1] - t / 2, full = holes.some((q) => q.u1 > a && q.u0 < c)
    if (holes.some((q) => q.u1 > a && q.u0 < c && y > q.v0 - 0.15 && y < q.v1 + 0.15)) continue
    bar(b, map, a, y, c, y, t * 0.8, h - 0.015, color)
    if (brace && (b.fine || brace !== 'near') && !full && c - a > 0.7) { const s = (us[i] + us[i + 1]) / 2 > 0 ? 1 : -1; bar(b, map, s > 0 ? c : a, v0 + t, s > 0 ? a : c, y - t * 0.4, t * 0.75, h - 0.03, color) }
  }
}
// A wooden balcony on a wall at z looking to +z (turn it with b.at): floor at y, w wide, `reach` deep. rail: 'bars', 'cross' or 'boards'.
// ends: which sides have a rail. props: struts below. head: height of a small tiled roof over it, on posts.
// bays: how many between posts (and struts), to keep them clear of windows below.
export function gallery(b, x, y, z, w, { reach = 1.05, rail = 'bars', color = P.wood, pale = P.pale, ends = 'lr', struts = true, head = 0, high = 0.95, bays } = {}) {
  const zo = z + reach - 0.07, n = bays || Math.max(1, Math.round(w / 1.7)), X = (i) => x - w / 2 + 0.07 + ((w - 0.14) * i) / n
  b.box(x, y - 0.12, z + reach / 2, w, 0.12, reach, color, b.level ? 'flrtd' : 'ftd')
  if (b.fine) for (let i = 0; i <= n; i++) { b.box(X(i), y - 0.28, z + reach / 2 + 0.05, 0.14, 0.16, reach + 0.1, dim(color, 0.85), 'flrd'); if (struts) b.limb([X(i), y - 1, z], [X(i), y - 0.2, z + reach * 0.8], 0.06, 0.06, color, 4, false) }
  if (!b.level) { b.box(x, y + high - 0.1, zo, w, 0.1, 0.1, color, 'f'); if (rail === 'boards') b.box(x, y + 0.05, zo, w, high - 0.15, 0.05, pale, 'f') }
  else {
    for (let i = 0; i <= n; i++) b.box(X(i), y, zo, 0.11, head || high, 0.11, color, b.fine ? 'fblr' : 'fr')
    b.box(x, y + high - 0.04, zo, w, 0.09, 0.14, color, b.fine ? 'fblrtd' : 'ft')
    const side = (s) => [(u, v, h) => [x + s * (w / 2 - 0.05 + h), y + v, z + reach / 2 - s * u], reach - 0.14], runs = [[(u, v, h) => [x + u, y + v, zo + h], w - 0.2]]
    if (b.fine && ends.includes('l')) runs.push(side(-1)); if (b.fine && ends.includes('r')) runs.push(side(1))
    if (!b.fine) for (const s of [-1, 1]) if (ends.includes(s < 0 ? 'l' : 'r')) { const X0 = x + s * (w / 2 - 0.05); b.quad([X0, y + high - 0.12, z], [X0, y + high - 0.12, zo], [X0, y + high, zo], [X0, y + high, z], color) }
    runs.forEach(([map, len], k) => {
      if (k) bar(b, map, -len / 2, high, len / 2, high, 0.09, 0.05, color, -0.05)
      const m = Math.max(2, Math.round(len / (rail === 'bars' ? (b.fine ? 0.3 : 0.75) : rail === 'boards' ? 0.32 : 0.95)))
      for (let i = 0; i < m; i++) {
        const u = -len / 2 + (len * (i + 0.5)) / m, r = len / m
        if (rail === 'bars') b.both(() => { b.quad(map(u - 0.035, 0, 0), map(u + 0.035, 0, 0), map(u + 0.035, high - 0.04, 0), map(u - 0.035, high - 0.04, 0), pale); if (b.fine) b.quad(map(u, 0, -0.035), map(u, 0, 0.035), map(u, high - 0.04, 0.035), map(u, high - 0.04, -0.035), pale) })
        if (rail === 'boards') b.both(() => b.quad(map(u - r * 0.46, 0.06, 0), map(u + r * 0.46, 0.06, 0), map(u + r * 0.46, high - 0.1 + 0.05 * (i % 2), 0), map(u - r * 0.46, high - 0.1 + 0.05 * (i % 2), 0), b.fine ? b.jit(pale, 0.1) : pale))
        if (rail === 'cross') b.both(() => { for (const s of [-1, 1]) bar(b, map, u - (s * r) / 2, 0.05, u + (s * r) / 2, high - 0.08, 0.06, 0.02 * s, pale, 0.02 * s - 0.03) })
      }
    })
  }
  if (head) { b.box(x, y + head - 0.02, zo, w + 0.1, 0.13, 0.13, color, b.fine ? 'fblrtd' : 'f'); slope(b, (u, s, h) => [x + (w / 2 + 0.25) * (2 * u - 1), y + head + 0.08 + 0.5 * s + h, z + (reach + 0.3) * (1 - s)], w + 0.5, reach + 0.3) }
}
// A raking timber holding up a wall: foot [x, z] on the ground, head [x, y, z] on the wall, `out` [x, z] the way the wall looks.
export function prop(b, foot, head, out = [1, 0], r = 0.13, color = P.wood) {
  const n = b.fine ? 6 : 3, s = Math.atan2(out[0], out[1])
  b.limb([foot[0], 0.06, foot[1]], head, r * 1.1, r, color, n, b.fine)
  b.at(head[0], head[1] - 0.55, head[2], () => b.box(0, 0, 0, 0.36, 0.95, 0.12, dim(color, 0.85), b.fine ? 'flrtd' : 'f'), s)
  if (b.fine) b.at(foot[0], 0, foot[1], () => { b.box(0, 0, 0, 0.55, 0.12, 0.75, P.oak); b.box(0, 0.1, 0.24, 0.3, 0.16, 0.16, P.pale) }, s)
}
// Washing on a line from p to q (both must be fixed to something). items: [t along 0..1, width, drop, colour or null for the cloth tint, 'tunic'?].
export function washing(b, p, q, items, sag = 0.18) {
  const F = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - sag * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t], l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1
  if (b.fine) rope(b, p, q, sag, 0.022)
  else if (b.level) for (let i = 0; i < 2; i++) { const a = F(i / 2), c = F((i + 1) / 2); b.both(() => b.quad(a, c, [c[0], c[1] + 0.04, c[2]], [a[0], a[1] + 0.04, a[2]], P.rope)) }
  const nx = -(q[2] - p[2]) / l, nz = (q[0] - p[0]) / l
  b.sway(0.05, () => { for (const [t, w, drop, c, cut] of items) {
    const draw = () => b.both(() => {
      const a = F(t - w / 2 / l), d = F(t + w / 2 / l), low = (k, e, o) => [a[0] + (d[0] - a[0]) * k + nx * o, (a[1] + d[1]) / 2 - drop * e, a[2] + (d[2] - a[2]) * k + nz * o], c0 = c ?? 0xffffff
      if (cut && b.level) { b.quad(low(0, 0.36, 0.02), low(1, 0.36, 0.02), d, a, c0); b.quad(low(0.2, 1, 0.07), low(0.8, 1, 0.05), low(0.78, 0.36, 0.02), low(0.22, 0.36, 0.02), dim(c0, 0.94)); return }
      if (!b.fine) return b.quad(low(0, 1, 0.04), low(1, 1, 0.04), d, a, c0)
      b.quad(low(0.02, 0.5, 0.05), low(0.98, 0.5, -0.02), d, a, c0); b.quad(low(0, 1, -0.02), low(1, 0.97, 0.08), low(0.98, 0.5, -0.02), low(0.02, 0.5, 0.05), dim(c0, 0.93))
    })
    c ? draw() : b.flag(3, draw)
  } })
}
// A pole pushed out over a sill at (u, v) of a wall map, with a cloth over it.
export function washPole(b, map, u, v, reach = 1.1, c = null, w = 0.7, drop = 0.85) {
  if (!b.level) return
  const y = (h) => v + 0.05 + h * 0.12, A = map(u, y(-0.1), -0.1), B = map(u, y(reach), reach)
  b.limb(A, B, 0.035, 0.03, P.pale, b.fine ? 5 : 3, false)
  const h0 = reach - w - 0.08, draw = () => b.both(() => { for (const s of b.fine ? [-1, 1] : [1]) b.quad(map(u + 0.07 * s, y(h0) - drop * (s > 0 ? 1 : 0.7), h0), map(u + 0.07 * s, y(h0 + w) - drop * (s > 0 ? 0.95 : 0.72), h0 + w), map(u, y(h0 + w) + 0.04, h0 + w), map(u, y(h0) + 0.04, h0), c ?? 0xffffff) })
  b.sway(0.04, () => (c ? draw() : b.flag(3, draw)))
}
// A hipped roof over w by d (ridge along the longer side), eaves at y, on rafters. No gables to close.
export function hipped(b, x, z, w, d, y, { rise = 0.42, out = 0.5, pitch, row } = {}) {
  const turn = d > w, L = Math.max(w, d) / 2 + out, S = Math.min(w, d) / 2 + out, lift = S * rise, y0 = y - out * rise, R = L - S
  b.at(x, 0, z, () => {
    const wide = b.level === 1 ? 0.6 : 1, cl = (v, m) => Math.max(-m, Math.min(m, v)), run = Math.hypot(S, lift)
    if (!b.level) b.flag(2, () => { for (const k of [1, -1]) { const c = 0xc65c36, h = y0 + 0.14, t = h + lift; b.quad([-k * L, h, k * S], [k * L, h, k * S], [k * R, t, 0], [-k * R, t, 0], c); b.tri([k * L, h, k * S], [k * L, h, -k * S], [k * R, t, 0], dim(c, 0.94)) } })
    else for (const k of [1, -1]) { // tiles keep their lines and are cut at the hips
      slope(b, (u, s, h) => [k * cl(L * (2 * u - 1), L - S * s), y0 + 0.08 + lift * s + h, k * S * (1 - s)], 2 * L * wide, run, { pitch, row })
      slope(b, (u, s, h) => [k * (L - S * s), y0 + 0.08 + lift * s + h, -k * cl(S * (2 * u - 1), S * (1 - s))], 2 * S * wide, run, { pitch, row })
    }
    if (R > 0.05 && b.level) ridge(b, [-R, y0 + lift + 0.05, 0], [R, y0 + lift + 0.05, 0])
    if (b.level) b.flag(2, () => { for (const a of [-1, 1]) for (const c of [-1, 1]) for (let i = 0, n = b.fine ? 5 : 1; i < n; i++) { const p = (t) => [a * (L - S * t), y0 + 0.13 + lift * t, c * S * (1 - t)]; b.limb(p(i / n), p((i + 1) / n), 0.21, 0.17, b.jit(0xf08a52, 0.07), b.fine ? 5 : 3, b.fine && !i) } })
    if (!b.fine) return
    for (const c of [-1, 1]) { for (let i = 0, n = Math.round((2 * (L - out)) / 1.4); i <= n; i++) b.at(-(L - out) + (2 * (L - out) * i) / n, y - out * rise * 0.5 - 0.12, c * (S - out * 0.55), () => b.box(0, 0, 0, 0.13, 0.14, out, P.wood, 'flrd'), 0, 1, c * Math.atan(rise))
      b.at(c * (L - out * 0.55), 0, 0, () => { for (let i = 0, n = Math.round((2 * (S - out)) / 1.4); i <= n; i++) b.at(-(S - out) + (2 * (S - out) * i) / n, y - out * rise * 0.5 - 0.12, 0, () => b.box(0, 0, 0, 0.13, 0.14, out, P.wood, 'flrd'), 0, 1, Math.atan(rise)) }, (c * pi) / 2) }
  }, turn ? pi / 2 : 0)
}
// A pier of dressed tufa up a wall map, from u0 to u1.
export function pier(b, map, u0, u1, v0, v1, color = P.tufa, h = 0.1) {
  if (!b.fine) return b.quad(map(u0, v0, h), map(u1, v0, h), map(u1, v1, h), map(u0, v1, h), dim(color, 0.95))
  const rows = rowsOf(v0, v1, 0.66), f = (u, v, o) => map(u, v, h + o)
  b.courses(f, u0, u1, rows, (i) => (i % 2 ? (u1 - u0) * 0.62 : 9), { color, vary: 0.09, joint: 0.035, sunk: 0.035, jointShade: 0.6 })
  for (const u of [u0, u1]) b.quad(map(u, v0, 0), map(u, v0, h), map(u, v1, h), map(u, v1, 0), dim(color, 0.8))
}
// Plaster fallen off a small part of a wall, wider than high, about (u, v): courses of brick (or `stone`, rubble) hardly darker than the plaster, with a thin pale edge.
// Middle version: the same shape with a few lines. Far: nothing. Few houses should have one, and only one, low down or under a window.
export function worn(b, map, u, v, w = 1.4, h = 0.7, kind = 'brick') {
  if (!b.level) return
  const stone = kind === 'stone', BED = stone ? 0xd2bd98 : 0xdcb690, tones = stone ? [0xc4ab84, 0xcfb892, 0xbaa27e] : [0xcb8f6a, 0xd59c76, 0xc4875f]
  const shape = [[-1, -0.15], [-0.7, -0.8], [-0.2, -0.62], [0.25, -1], [0.78, -0.72], [1, 0.02], [0.6, 0.42], [0.28, 0.36], [-0.08, 0.95], [-0.52, 0.7], [-0.68, 0.2]]
  const pts = shape.map(([x, y], i) => [(x * (0.9 + 0.2 * fleck(u + i, v)) * w) / 2, (y * (0.88 + 0.2 * fleck(v + i, u)) * h) / 2]), n = pts.length
  for (let i = 0; i < n; i++) b.tri(map(u, v, 0.03), map(u + pts[i][0], v + pts[i][1], 0.03), map(u + pts[(i + 1) % n][0], v + pts[(i + 1) % n][1], 0.03), BED)
  // from where to where the hole reaches between two heights
  const reach = (y0, y1) => { let lo = -w, hi = w; for (const y of [y0, (y0 + y1) / 2, y1]) { const xs = pts.flatMap(([a, c], i) => { const [d, e] = pts[(i + 1) % n]; return c > y !== e > y ? [((d - a) * (y - c)) / (e - c) + a] : [] }); if (xs.length < 2) return null; lo = Math.max(lo, Math.min(...xs)); hi = Math.min(hi, Math.max(...xs)) } return hi - lo > 0.12 ? [lo, hi] : null }
  const q = (a, c, y0, y1, o, col) => b.quad(map(u + a, v + y0, o), map(u + c, v + y0, o), map(u + c, v + y1, o), map(u + a, v + y1, o), col)
  const rows = b.fine ? Math.max(3, Math.round(h / 0.15)) : 3, dv = h / rows, du = stone ? 0.27 : 0.36
  for (let r = 0; r < rows; r++) {
    const y0 = -h / 2 + dv * (r + 0.12), y1 = -h / 2 + dv * (r + 0.88), e = reach(y0, y1); if (!e) continue
    if (!b.fine) { q(e[0] + 0.03, e[1] - 0.03, y0, y1, 0.045, tones[r % 3]); continue }
    for (let x = -w / 2 - (r % 2) * du * 0.5 - (stone ? 0.09 * fleck(r, u) : 0); x < w / 2; x += du) { const a = Math.max(x + 0.018, e[0] + 0.02), c = Math.min(x + du - 0.018, e[1] - 0.02), k = stone ? 0.03 * fleck(x, r) : 0; if (c - a > 0.08) q(a, c, y0 + k, y1 - k * 0.6, 0.045, b.jit(tones[Math.floor(fleck(x + u, r + v) * 3)], 0.05)) }
  }
  if (b.fine) b.flag(1, () => { for (let i = 0; i < n; i++) { const p = pts[i], s = pts[(i + 1) % n], out = ([x, y]) => { const k = 1 + 0.045 / Math.hypot(x, y); return map(u + x * k, v + y * k, 0.02) }; b.quad(map(u + p[0], v + p[1], 0.05), out(p), out(s), map(u + s[0], v + s[1], 0.05), dim(P.plaster, 1.1)) } })
}
