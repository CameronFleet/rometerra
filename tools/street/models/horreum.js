// The warehouse (horreum): two dealers' stores for the city lots, a long lock-up row for Ostia's quay lanes, and a
// courtyard warehouse with a guarded gate. What is known and what is guessed: sources/horreum.md
import { P, C, dim, pi, lamp, faces, wallLamp, archway, spandrel } from '../kit/parts.js'
const both = [-1, 1]
const range = (n) => Array.from({ length: n }, (_, i) => i)
const TUFA = 0xb9925f, TUFA2 = 0xa67c4e, MORTAR = 0xd8bd90, JOINT = 0x7c5a3a, TRAV = [0.98, 0.84, 0.56], DARK = 0x2c1912, STONES = [0xb58a58, 0xa3784b, 0xc49c68, 0x94704c, 0xb9854f]
const TILE = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c, 0xda7040]

// ---------------------------------------------------------------- walls: u along, v up, h out (see faces() in the kit)
// The parts of a wall left over between its openings.
function rects(u0, u1, v0, v1, holes) {
  const cut = [...new Set([u0, u1, ...holes.filter((q) => q.v0 < v1 && q.v1 > v0).flatMap((q) => [q.u0, q.u1]).filter((u) => u > u0 && u < u1)])].sort((a, b) => a - b), out = []
  for (let i = 0; i < cut.length - 1; i++) {
    const m = (cut[i] + cut[i + 1]) / 2
    let y = v0
    for (const q of holes.filter((q) => q.u0 < m && q.u1 > m && q.v0 < v1 && q.v1 > v0).sort((a, b) => a.v0 - b.v0)) { if (q.v0 > y + 0.01) out.push([cut[i], cut[i + 1], y, q.v0]); y = Math.max(y, q.v1) }
    if (y < v1 - 0.01) out.push([cut[i], cut[i + 1], y, v1])
  }
  return out
}
function skin(b, map, list, color, flag = 0, step = 3) {
  const go = () => { for (const [a, c, y, t] of list) {
    const n = b.fine ? Math.max(1, Math.round((c - a) / step)) : 1, m = b.fine ? Math.max(1, Math.round((t - y) / step)) : 1
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const p = a + ((c - a) * i) / n, q = a + ((c - a) * (i + 1)) / n, r = y + ((t - y) * j) / m, s = y + ((t - y) * (j + 1)) / m; b.quad(map(p, r, 0), map(q, r, 0), map(q, s, 0), map(p, s, 0), color) }
  } }
  flag ? b.flag(flag, go) : go()
}
// One storey of one wall. kind: 'block' squared tufa, 'rubble' opus incertum, 'net' opus reticulatum, 'stucco' (takes the tint).
function zone(b, [map, len], v0, v1, kind, holes = [], { row = 0.6, block = 1.5, size = 0.5, step = 3, u0 = -len / 2, u1 = len / 2, wrap = 0 } = {}) {
  const list = rects(u0, u1, v0, v1, b.fine ? holes : holes.filter((q) => q.open))
  if (kind === 'stucco') return skin(b, map, list, P.plaster, 1, step)
  if (!b.fine) return skin(b, map, list, kind === 'block' ? dim(TUFA, 0.88) : 0xb7905f)
  skin(b, map, list, kind === 'block' ? JOINT : MORTAR, 0, step)
  const Q = (p, c, h) => b.quad(...p.map(([u, v]) => map(u, v, h)), c)
  if (kind === 'block') {
    const n = Math.max(1, Math.round((v1 - v0) / row)), H = (v1 - v0) / n, g = 0.028, h = 0.035
    for (let j = 0; j < n; j++) for (const [a, c, y, t] of rects(u0, u1, v0 + j * H, v0 + (j + 1) * H, holes)) {
      if (t - y < 0.12 || c - a < 0.08) continue
      const cuts = [a]
      for (let u = u0 + (j % 2 ? block / 2 : block); u < c; u += block) if (u > a + block * 0.3 && u < c - block * 0.3) cuts.push(u)
      cuts.push(c)
      for (let i = 0; i < cuts.length - 1; i++) {
        const p = cuts[i] === u0 ? u0 - wrap : cuts[i] + g, q = cuts[i + 1] === u1 ? u1 + wrap : cuts[i + 1] - g
        Q([[p, y + g], [q, y + g], [q, t - g], [p, t - g]], b.jit(j % 3 === 1 ? TUFA2 : TUFA, 0.1), h)
      }
    }
    return
  }
  for (const [a, c, y, t] of list) {
    if (kind === 'rubble') {
      // each course has its own joints, leaning this way and that, and the beds between courses wander
      const m = Math.max(1, Math.round((t - y) / (size * 0.8))), H = (t - y) / m, f1 = b.rand() * 6, g = 0.035
      const bed = (j, u) => y + H * j + (j && j < m ? H * 0.2 * (Math.sin(u * 2.3 + j * 2.1 + f1) + Math.sin(u * 5.1 + j * 4.7)) : 0)
      for (let j = 0; j < m; j++) {
        const n = Math.max(1, Math.round((c - a) / size - (j % 2 ? 0.5 : 0))), W = (c - a) / n
        const lo = [], hi = []
        for (let i = 0; i <= n; i++) { const e = i && i < n, u = a + W * i + (e ? (b.rand() - 0.5) * W * 0.5 + (j % 2 ? 0 : W * 0.12) : 0), k = e ? (b.rand() - 0.5) * W * 0.4 : 0; lo.push(u - k); hi.push(u + k) }
        for (let i = 0; i < n; i++) {
          const p = [[lo[i] + g, lo[i]], [lo[i + 1] - g, lo[i + 1]], [hi[i + 1] - g, hi[i + 1]], [hi[i] + g, hi[i]]].map(([u], k) => [u, k < 2 ? bed(j, u) + g : bed(j + 1, u) - g])
          Q(p, b.jit(STONES[Math.floor(b.rand() * 5)], 0.08), 0.03)
        }
      }
    } else { // a net of small diamonds, larger than life so it reads on a phone
      const n = Math.max(1, Math.round((c - a) / size)), m = Math.max(1, Math.round((t - y) / size)), W = (c - a) / n / 2, H = (t - y) / m / 2, k = 0.86
      for (let j = 0; j <= 2 * m; j++) for (let i = j % 2 ? 1 : 0; i <= 2 * n; i += 2) {
        const u = a + i * W, v = y + j * H, U = (q) => Math.max(a, Math.min(c, q)), V = (q) => Math.max(y, Math.min(t, q))
        const p = [[U(u - W * k), v], [u, V(v - H * k)], [U(u + W * k), v], [u, V(v + H * k)]], col = b.jit(STONES[Math.floor(b.rand() * 3)], 0.07)
        if (j === 0) b.tri(...[p[0], p[2], p[3]].map((q) => map(q[0], q[1], 0.03)), col)
        else if (j === 2 * m) b.tri(...[p[0], p[1], p[2]].map((q) => map(q[0], q[1], 0.03)), col)
        else if (i === 0) b.tri(...[p[1], p[2], p[3]].map((q) => map(q[0], q[1], 0.03)), col)
        else if (i === 2 * n) b.tri(...[p[0], p[1], p[3]].map((q) => map(q[0], q[1], 0.03)), col)
        else Q(p, col, 0.03)
      }
    }
  }
}
// A bar standing off a wall, from h0 to h1. sides: f front, t top, d down, l r ends.
function bar(b, map, a, c, y, t, h0, h1, col, sides = 'ftdlr') {
  const M = map
  if (sides.includes('f')) b.quad(M(a, y, h1), M(c, y, h1), M(c, t, h1), M(a, t, h1), col)
  if (sides.includes('t')) b.quad(M(a, t, h1), M(c, t, h1), M(c, t, h0), M(a, t, h0), col)
  if (sides.includes('d')) b.quad(M(a, y, h0), M(c, y, h0), M(c, y, h1), M(a, y, h1), dim(col, 0.6))
  if (sides.includes('l')) b.quad(M(a, y, h0), M(a, y, h1), M(a, t, h1), M(a, t, h0), dim(col, 0.86))
  if (sides.includes('r')) b.quad(M(c, y, h1), M(c, y, h0), M(c, t, h0), M(c, t, h1), dim(col, 0.86))
}
function reveal(b, map, q, D, col, floor = P.earth) {
  const { u0, u1, v0, v1 } = q
  b.quad(map(u0, v0, 0), map(u0, v0, -D), map(u0, v1, -D), map(u0, v1, 0), col)
  b.quad(map(u1, v0, -D), map(u1, v0, 0), map(u1, v1, 0), map(u1, v1, -D), col)
  b.quad(map(u0, v1, -D), map(u1, v1, -D), map(u1, v1, 0), map(u0, v1, 0), dim(col, 0.7))
  b.quad(map(u0, v0, 0), map(u1, v0, 0), map(u1, v0, -D), map(u0, v0, -D), floor)
}
// Openings are plain records: cut the wall round them first (zone), then draw them (fit).
const door = (u, v0, w = 1.9, h = 2.6, o = {}) => ({ u0: u - w / 2, u1: u + w / 2, v0, v1: v0 + h, kind: 'door', ...o })
const slit = (u, v, w = 0.62, h = 1.15) => ({ u0: u - w / 2, u1: u + w / 2, v0: v, v1: v + h, kind: 'slit' })
const vent = (u, v = 0.22) => ({ u, v, kind: 'vent' })
const DOORS = [0x8e3f22, 0x7d3a22, 0x99492a]
function fit(b, [map], list) {
  for (const q of list) {
    const { u0, u1, v0, v1 } = q, w = u1 - u0, h = v1 - v0, m = (u0 + u1) / 2
    if (q.kind === 'vent') { // air under the raised floor
      if (b.level === 0) continue
      const [r, t] = [0.13, q.v + 0.44]
      b.quad(map(q.u - r, q.v, 0.05), map(q.u + r, q.v, 0.05), map(q.u + r, t, 0.05), map(q.u - r, t, 0.05), DARK)
      if (b.fine) bar(b, map, q.u - 0.3, q.u + 0.3, t, t + 0.13, 0.02, 0.09, TRAV, 'ft')
      continue
    }
    if (q.kind === 'slit') { // splayed: wide outside, a hand's breadth within
      if (b.level === 0) { if (q.far) b.quad(map(u0, v0, 0.05), map(u1, v0, 0.05), map(u1, v1, 0.05), map(u0, v1, 0.05), DARK); continue }
      if (b.level === 1) { b.quad(map(u0 + 0.1, v0, 0.05), map(u1 - 0.1, v0, 0.05), map(u1 - 0.1, v1, 0.05), map(u0 + 0.1, v1, 0.05), DARK); continue }
      const D = 0.42, a = m - w * 0.2, c = m + w * 0.2, y = v0 + 0.12, t = v1 - 0.1, s = dim(TRAV, 0.8)
      b.quad(map(u0, v0, 0), map(a, y, -D), map(a, t, -D), map(u0, v1, 0), s); b.quad(map(c, y, -D), map(u1, v0, 0), map(u1, v1, 0), map(c, t, -D), s)
      b.quad(map(a, t, -D), map(c, t, -D), map(u1, v1, 0), map(u0, v1, 0), dim(s, 0.7)); b.quad(map(u0, v0, 0), map(u1, v0, 0), map(c, y, -D), map(a, y, -D), TRAV)
      b.quad(map(a, y, -D), map(c, y, -D), map(c, t, -D), map(a, t, -D), DARK)
      bar(b, map, u0 - 0.12, u1 + 0.12, v0 - 0.15, v0, 0, 0.13, TRAV)
      bar(b, map, u0 - 0.12, u1 + 0.12, v1, v1 + 0.17, 0, 0.09, TRAV, 'ftd')
      continue
    }
    if (q.kind !== 'door') continue
    const hue = DOORS[(q.n || 0) % 3]
    if (!b.fine) {
      b.quad(map(u0, v0, 0.05), map(u1, v0, 0.05), map(u1, v1, 0.05), map(u0, v1, 0.05), dim(hue, 0.8))
      if (b.level === 1 && !q.lite) { bar(b, map, u0 - 0.3, u1 + 0.3, v1, v1 + 0.3, 0, 0.1, TRAV, 'f'); for (const s of [u0 - 0.24, u1]) bar(b, map, s, s + 0.24, v0, v1, 0, 0.1, TRAV, 'f'); bar(b, map, u0 - 0.1, u1 + 0.1, v0 + h * 0.46, v0 + h * 0.46 + 0.2, 0, 0.12, P.pale, 'f') }
      continue
    }
    const D = 0.34
    reveal(b, map, q, D, dim(TRAV, 0.8), TRAV)
    const n = q.lite ? 2 : 6
    for (let i = 0; i < n; i++) { const g = q.lite ? 0 : i === n / 2 ? 0.03 : 0.012, p = u0 + (w * i) / n + g, r = u0 + (w * (i + 1)) / n - (i === n / 2 - 1 ? 0.03 : 0.012); b.quad(map(p, v0, -D + 0.05), map(r, v0, -D + 0.05), map(r, v1, -D + 0.05), map(p, v1, -D + 0.05), b.jit(hue, 0.08)) }
    if (!q.lite) b.quad(map(u0, v0, -D), map(u1, v0, -D), map(u1, v1, -D), map(u0, v1, -D), DARK)
    for (const y of q.lite ? [0.5] : [0.13, 0.84]) for (const s of [0, 1]) bar(b, map, u0 + s * w * 0.52, u0 + s * w * 0.52 + w * 0.48, v0 + h * y - 0.08, v0 + h * y + 0.08, -D + 0.05, -D + 0.09, P.iron, 'f')
    for (const s of [u0 - 0.26, u1]) bar(b, map, s, s + 0.26, v0, v1, 0, q.lite ? 0.06 : 0.12, TRAV, q.lite ? 'f' : 'flr')
    bar(b, map, u0 - 0.36, u1 + 0.36, v1, v1 + 0.32, 0, 0.17, TRAV, q.lite ? 'ftd' : 'ftdlr')
    if (q.lite) continue
    // the beam across, let into both jambs, with its padlock
    bar(b, map, u0 - 0.02, u1 + 0.02, v0 + h * 0.46, v0 + h * 0.46 + 0.2, -D + 0.05, -D + 0.24, P.pale, 'ftd')
    bar(b, map, m - 0.13, m + 0.13, v0 + h * 0.46 - 0.12, v0 + h * 0.46 + 0.24, -D + 0.05, -D + 0.32, C.gold)
    if (q.n) for (let i = 0; i < q.n; i++) { const x = m + (i - (q.n - 1) / 2) * 0.2; bar(b, map, x - 0.045, x + 0.045, v1 + 0.05, v1 + 0.27, 0, 0.185, P.red, 'f') } // the store's number
  }
}
// Big squared blocks up a corner, long and short by turns, on both faces of it.
function quoins(b, F, v0, v1, { row = 0.6, sides = 'fbrl', long = 1.25, short = 0.72 } = {}) {
  if (b.level === 0) return
  const n = Math.max(1, Math.round((v1 - v0) / row)), H = (v1 - v0) / n, g = b.fine ? 0.025 : 0, h = 0.06
  for (const k of sides) for (const s of both) for (let j = 0; j < (b.fine ? n : 1); j++) {
    const [map, len] = F[k], L = (j + (k === 'f' || k === 'b' ? 0 : 1)) % 2 ? long : short, e = len / 2 + h, y = v0 + j * H + g, t = b.fine ? y + H - 2 * g : v1
    s > 0 ? b.quad(map(e - L, y, h), map(e, y, h), map(e, t, h), map(e - L, t, h), b.jit(TUFA, 0.09)) : b.quad(map(-e, y, h), map(-e + L, y, h), map(-e + L, t, h), map(-e, t, h), b.jit(TUFA, 0.09))
  }
}
// A string course round a wall, broken at doors.
function course(b, F, v, col = TRAV, { sides = 'fbrl', t = 0.16, h = 0.12, end = h, holes = {} } = {}) {
  if (b.level === 0) return
  for (const k of sides) { const [map, len] = F[k]; for (const [a, c] of rects(-len / 2 - end, len / 2 + end, v, v + t, holes[k] || [])) bar(b, map, a, c, v, v + t, 0, h, col, b.fine ? 'ftd' : 'f') }
}
function buttress(b, [map], u, y, w = 0.75, out = 0.34, row = 0.62) {
  if (b.level === 0) return
  const n = b.fine ? Math.round(y / row) : 1
  for (let i = 0; i < n; i++) bar(b, map, u - w / 2, u + w / 2, (y * i) / n, (y * (i + 1)) / n, 0, out, b.fine ? b.jit(i % 2 ? TUFA2 : TUFA, 0.08) : dim(TUFA, 0.9), 'flr')
  b.quad(map(u - w / 2, y, out), map(u + w / 2, y, out), map(u + w / 2, y + 0.4, 0), map(u - w / 2, y + 0.4, 0), 0xcf6a40)
  for (const s of both) { const p = [map(u + (s * w) / 2, y, 0), map(u + (s * w) / 2, y, out), map(u + (s * w) / 2, y + 0.4, 0)]; s < 0 ? b.tri(...p, TUFA2) : b.tri(p[1], p[0], p[2], TUFA2) }
}
// ---------------------------------------------------------------- roofs
// A tiled slope. at(x, s, h): x metres along the eave, s 0 at the eave to 1 at the ridge. clip(x): where the slope starts there.
function tiled(b, at, x0, x1, run, { pitch = 0.72, row = 1.15, clip, lean = false, breaks } = {}) {
  const E = 1e-3, L = x1 - x0, from = (x) => (clip ? Math.min(1, Math.max(0, clip(x))) : 0)
  b.flag(2, () => b.both(() => {
    if (!b.fine) {
      if (!b.level && breaks) { // far away: cut only where the outline turns
        for (let i = 0; i < breaks.length - 1; i++) { const a = breaks[i], c = breaks[i + 1], p = from(a + E), q = from(c - E); if (p > 0.98 && q > 0.98) continue; b.quad(at(a, p, 0.08), at(c, q, 0.08), at(c, 1, 0.08), at(a, 1, 0.08), dim(0xcf6238, 0.8)) }
        return
      }
      const n = Math.max(1, Math.round(L / (b.level === 1 ? (lean ? 2.6 : 1.7) : clip ? 6 : 30)))
      for (let i = 0; i < n; i++) { const a = x0 + (L * i) / n, c = x0 + (L * (i + 1)) / n, p = from(a + E), q = from(c - E); if (p > 0.98 && q > 0.98) continue; b.quad(at(a, p, 0.08), at(c, q, 0.08), at(c, 1, 0.08), at(a, 1, 0.08), dim(0xcf6238, 0.86 - (i % 2) * 0.1)) }
      return
    }
    const n = Math.max(2, Math.round(L / pitch)), m = Math.max(1, Math.round(run / row)), W = L / n, w = lean ? 0.15 : 0.13
    for (let i = 0; i <= n; i++) {
      const x = x0 + W * i, end = i === 0 ? w : i === n ? -w : 0, X = x + end * 0.9, cs = Math.max(i ? from(x - E) : 0, i < n ? from(x + E) : 0)
      for (let j = 0; j < m; j++) {
        const s0 = j / m, s1 = (j + 1) / m, lift = lean && j ? 0.012 : 0.07 // a lean row starts where the one below it ends: no riser, no gap
        if (i < n) {
          const p = Math.max(s0, from(x + E)), q = Math.max(s0, from(x + W - E)), c = b.jit(TILE[Math.floor(b.rand() * 5)], 0.08)
          if (p < s1 - 0.01 || q < s1 - 0.01) {
            b.quad(at(x, p, lift), at(x + W, q, lift), at(x + W, Math.max(q, s1), 0.01), at(x, Math.max(p, s1), 0.01), c, 1, 1, 0.84, 0.84)
            if (p === s0 && q === s0 && (j === 0 || !lean)) b.quad(at(x, s0, -0.02), at(x + W, s0, -0.02), at(x + W, s0, 0.07), at(x, s0, 0.07), c, 0.5, 0.5, 0.7, 0.7)
          }
        }
        const a = Math.max(s0, cs)
        if (a > s1 - 0.01) continue
        const c = b.jit(TILE[Math.floor(b.rand() * 5)], 0.08), t0 = [X, a, lean && j ? 0.152 : 0.21], t1 = [X, s1, 0.15]
        b.quad(at(X - w, a, 0.02), at(...t0), at(...t1), at(X - w, s1, 0), c, 0.72, 1.05, 1.05, 0.72)
        b.quad(at(...t0), at(X + w, a, 0.02), at(X + w, s1, 0), at(...t1), c, 1.05, 0.72, 0.72, 1.05)
        if (j === 0 || a > s0) b.tri(at(X - w, a, 0.02), at(X + w, a, 0.02), at(...t0), dim(c, 0.6))
      }
    }
  }))
}
// The ridge tiles, along x.
function crest(b, x0, x1, y, len) {
  const n = b.fine ? Math.max(1, Math.round((x1 - x0) / len)) : 1, S = [[0.26, 0], [0.15, 0.22], [-0.15, 0.22], [-0.26, 0]]
  b.flag(2, () => b.both(() => { for (let i = 0; i < n; i++) {
    const a = x0 + ((x1 - x0) * i) / n, c = x0 + ((x1 - x0) * (i + 1)) / n, k = b.jit(0xf08a52, 0.07), up = b.fine ? 0.04 : 0
    for (let j = 0; j < 3; j++) { const [z, h] = S[j], [Z, H] = S[j + 1]; b.quad([a, y + h + (h ? up : 0), z], [c, y + h, z], [c, y + H, Z], [a, y + H + (H ? up : 0), Z], k) }
    if (b.fine && (i === 0 || i === n - 1)) { const x = i ? c : a; b.quad(...S.map(([z, h]) => [x, y + h, z]), dim(k, 0.6)) }
  } }))
}
// Two slopes over L (along x) by D, with closed gables, boards, eave rafters. Works in the frame it is given.
function gabled(b, L, D, y, { rise = 0.36, out = 0.55, e0 = 0.45, e1 = 0.45, pitch, row, clip, gables = 'lr', rafters = 1.5, eye = true, board = P.wood, lean = false, rafterSides = both } = {}) {
  const half = D / 2 + out, Y = (q) => y + rise * (D / 2 - q) + 0.1, x0 = -L / 2 - e0, x1 = L / 2 + e1, run = Math.hypot(half, half * rise)
  tiled(b, (x, s, h) => [x, Y(half * (1 - s)) + h, half * (1 - s)], x0, x1, run, { pitch, row, clip, lean })
  tiled(b, (x, s, h) => [-x, Y(half * (1 - s)) + h, -half * (1 - s)], -x1, -x0, run, { pitch, row, lean })
  if (b.level) crest(b, x0, x1, Y(0) - 0.02, lean ? 2.9 : 1.1)
  for (const s of both) {
    const X = (s * L) / 2, e = s < 0 ? x0 : x1
    if (gables.includes(s < 0 ? 'l' : 'r')) {
      b.flag(1, () => { const p = [[X, y, D / 2], [X, y, -D / 2], [X, y + (rise * D) / 2 + 0.06, 0]]; s > 0 ? b.tri(...p, P.plaster) : b.tri(p[1], p[0], p[2], P.plaster) })
      if (b.fine && eye) b.at(X + s * 0.02, y + rise * D * 0.17, 0, () => { b.relief(range(8).map((i) => [Math.cos((i * pi) / 4) * 0.36, Math.sin((i * pi) / 4) * 0.36]), 0.05, TRAV, 0.75); b.relief(range(6).map((i) => [Math.cos((i * pi) / 3) * 0.22, Math.sin((i * pi) / 3) * 0.22]), 0.08, DARK, 0.9) }, (s * pi) / 2)
    }
    if (b.fine && Math.abs(e - X) > 0.1) for (const t of both) { // a board under the tiles' edge, and the boarding below the overhang
      const A = [e, Y(half) - 0.02, t * half], B = [e, Y(0) - 0.02, 0], k = s * t > 0
      const f = (p) => (k ? p : [p[1], p[0], p[3], p[2]])
      b.both(() => b.quad(...f([[A[0], A[1] - 0.24, A[2]], [B[0], B[1] - 0.24, 0], B, A]), board))
      b.both(() => b.quad([e, Y(half) - 0.05, t * half], [X, Y(half) - 0.05, t * half], [X, Y(0) - 0.05, 0], [e, Y(0) - 0.05, 0], dim(P.wood, 0.7)))
    }
  }
  if (!b.fine) return
  for (const t of both) {
    const spans = t > 0 && clip ? [[x0, -clip.gap], [clip.gap, x1]] : [[x0, x1]]
    for (const [a, c] of spans) {
      b.both(() => b.quad([a, Y(half) - 0.05, t * half], [c, Y(half) - 0.05, t * half], [c, Y(D / 2) - 0.05, (t * D) / 2], [a, Y(D / 2) - 0.05, (t * D) / 2], dim(P.wood, 0.7)))
      if (rafters && rafterSides.includes(t)) for (let i = 0, n = Math.max(1, Math.round((c - a - 0.4) / rafters)); i <= n; i++) b.at(a + 0.2 + ((c - a - 0.4) * i) / n, Y(D / 2 + out * 0.42) - 0.2, t * (D / 2 + out * 0.42), () => b.box(0, 0, 0, 0.13, 0.15, out * 0.95, P.wood, t > 0 ? 'flrd' : 'blrd'), 0, 1, t * Math.atan(rise))
    }
  }
}
// ---------------------------------------------------------------- goods and gear
function bag(b, x, y, z, ry = 0, s = 1, c = P.sack) {
  if (b.level === 0) return
  if (!b.fine) return b.box(x, y, z, 0.8 * s, 0.36 * s, 0.5 * s, c, 'fblrt', ry)
  b.at(x, y + 0.2 * s, z, () => b.at(0, 0, 0, () => b.lathe([[0, -0.46], [0.27, -0.32], [0.29, 0.12], [0.08, 0.42], [0.13, 0.54]], 6, b.jit(c, 0.07)), 0, [0.82, 1, 1], 0, -pi / 2), ry, s)
}
function openBag(b, x, y, z, s = 1, fill = P.grain) { // stood up, its neck rolled back, full of grain
  if (b.level === 0) return
  if (!b.fine) { b.box(x, y, z, 0.6 * s, 0.7 * s, 0.6 * s, P.sack, 'fblr'); b.box(x, y + 0.7 * s, z, 0.56 * s, 0.04, 0.56 * s, fill, 't'); return }
  b.at(x, y, z, () => { b.lathe([[0.26, 0], [0.36, 0.2], [0.3, 0.6], [0.37, 0.7], [0.3, 0.76]], 7, b.jit(P.sack, 0.06)); b.lathe([[0.31, 0.7], [0, 0.9]], 7, fill) }, b.rand() * 3, s)
}
function jar(b, x, y, z, s = 1, c = P.clay, rx = 0, rz = 0) {
  if (b.level === 0) return
  b.at(x, y, z, () => {
    if (!b.fine) return b.lathe([[0.07, 0], [0.24, 0.6], [0.1, 1.2]], 4, c)
    b.lathe([[0.04, 0], [0.21, 0.42], [0.25, 0.74], [0.09, 0.98], [0.12, 1.24], [0, 1.2]], 6, c)
    b.both(() => { for (const t of both) { b.quad([t * 0.1, 1.08, 0.03], [t * 0.1, 1.15, -0.03], [t * 0.25, 1.05, -0.03], [t * 0.25, 1.0, 0.03], c); b.quad([t * 0.25, 1.0, 0.03], [t * 0.25, 1.05, -0.03], [t * 0.22, 0.78, -0.03], [t * 0.22, 0.78, 0.03], c) } })
  }, 0, s, rx, rz)
}
function dolium(b, x, y, z, s = 1, lid = true) {
  if (b.level === 0) return
  b.at(x, y, z, () => b.lathe(b.fine ? [[0.34, 0], [0.68, 0.4], [0.74, 0.78], [0.5, 1.12], [0.44, 1.18], [0.54, 1.3], [0.42, 1.3], [0, lid ? 1.36 : 1.12]] : [[0.4, 0], [0.74, 0.7], [0.5, 1.25], [0, 1.3]], b.fine ? 9 : 5, b.fine ? [P.clay, P.clay, P.clayPale, P.clay, P.clayPale, P.clayPale, lid ? P.pale : DARK] : P.clay), 0, s)
}
function modius(b, x, y, z, s = 1, heap = true) { // the grain measure: a banded tub on three feet
  if (b.level < 2) return
  b.at(x, y, z, () => { b.lathe([[0.27, 0], [0.25, 0.1], [0.24, 0.34], [0.24, 0.42], [0.21, 0.42]], 8, [P.iron, P.pale, P.iron, P.iron]); b.lathe([[0.22, 0.4], [0, heap ? 0.56 : 0.36]], 8, P.grain) }, 0, s)
}
function hoist(b, x, y, z0, z1, hang) { // a beam out of the loft, a wheel, a rope and a load of sacks
  if (b.level === 0) return
  b.box(x, y, (z0 + z1) / 2, 0.26, 0.3, z1 - z0, P.wood, 'flrtd')
  if (!b.fine) return b.box(x, hang, z1 - 0.35, 0.7, 0.9, 0.6, P.sack, 'fblrtd')
  b.limb([x, y - 1.05, z0 + 0.02], [x, y + 0.02, z1 - 0.75], 0.08, 0.08, P.wood, 4)
  b.at(x - 0.07, y - 0.24, z1 - 0.35, () => b.lathe([[0, 0], [0.24, 0], [0.19, 0.07], [0.24, 0.14], [0, 0.14]], 8, P.pale), 0, 1, 0, -pi / 2)
  for (const s of both) b.box(x + s * 0.12, y - 0.34, z1 - 0.35, 0.05, 0.4, 0.14, P.iron, 'fblrd')
  b.limb([x, y - 0.24, z1 - 0.13], [x, hang + 1.02, z1 - 0.35], 0.04, 0.04, P.rope, 4, false)
  b.limb([x, y - 0.24, z1 - 0.57], [x, y - 1.75, z0 + 0.05], 0.035, 0.035, P.rope, 4, false)
  for (const s of both) b.limb([x, hang + 1.05, z1 - 0.35], [x + s * 0.3, hang + 0.42, z1 - 0.35], 0.035, 0.035, P.rope, 4, false)
  bag(b, x, hang, z1 - 0.35, 0, 1.15); bag(b, x, hang + 0.36, z1 - 0.35, 0.1, 1)
}
function steps(b, x, z, w, y, n, d = 0.36) { // rising towards −z, their back against z
  if (b.level === 0) return b.box(x, 0, z + (n * d) / 2, w, y * 0.6, n * d, TRAV, 'flrt')
  const m = b.fine ? n : Math.min(n, 2), D = (n * d) / m
  for (let i = 0; i < m; i++) b.box(x, 0, z + (D * (m - i)) / 2, w, (y * (i + 1)) / m, D * (m - i), b.fine ? b.jit(TRAV, 0.04) : TRAV, 'flrt')
}
function scales(b, x, y, z, s = 1) { // a balance on its stand, two bronze pans
  if (!b.fine) return
  b.at(x, y, z, () => {
    b.box(0, 0, 0, 0.36, 0.07, 0.26, C.bronze); b.box(0, 0.07, 0, 0.07, 0.95, 0.07, C.bronze, 'fblr'); b.box(0, 1.0, 0, 1.15, 0.07, 0.07, C.gold)
    for (const t of both) { for (const q of both) b.both(() => b.tri([t * 0.54, 1.0, 0], [t * 0.54 + q * 0.22, 0.42, 0.015], [t * 0.54 + q * 0.19, 0.42, 0], P.rope)); b.at(t * 0.54, 0.34, 0, () => b.both(() => b.lathe([[0.05, 0], [0.24, 0.1]], 8, C.gold))) }
    b.box(0.54, 0.4, 0, 0.18, 0.16, 0.18, P.iron); b.at(-0.54, 0.38, 0, () => b.lathe([[0.2, 0.04], [0, 0.2]], 7, P.grain))
  }, 0, s)
}
function plank(b, x, z0, z1, y, w = 0.9) { // a boarded ramp for barrows and porters
  if (b.level === 0) return
  b.quad([x - w / 2, 0.03, z1], [x + w / 2, 0.03, z1], [x + w / 2, y + 0.06, z0], [x - w / 2, y + 0.06, z0], P.pale)
  for (const s of both) { const p = [[x + (s * w) / 2, 0, z1], [x + (s * w) / 2, 0, z0], [x + (s * w) / 2, y + 0.06, z0]]; s > 0 ? b.tri(...p, P.wood) : b.tri(p[1], p[0], p[2], P.wood) }
  if (b.fine) for (let i = 1; i < 6; i++) { const t = i / 6; b.box(x, y * (1 - t) + 0.05, z0 + (z1 - z0) * t, w, 0.06, 0.07, P.wood, 'flrt') }
}
function sign(b, x, y, z, w, h) { // the board the painted words go on
  if (b.level) b.box(x, y - h / 2 - 0.08, z, w + 0.2, h + 0.16, 0.1, P.wine, 'flrtd')
}
function barrow(b, x, z, ry) {
  if (!b.fine) return b.level ? b.box(x, 0.4, z, 1, 0.5, 1.5, P.wood, 'fblrt', ry) : 0
  b.at(x, 0, z, () => {
    b.box(0, 0.5, 0, 0.95, 0.09, 1.7, P.pale, 'fblrtd')
    for (const s of both) { b.at(s * 0.52, 0.46, 0.1, () => { b.lathe([[0, -0.05], [0.46, -0.05], [0.46, 0.05], [0, 0.05]], 8, [P.wood, P.oak, P.wood]); b.box(0, -0.09, 0, 0.16, 0.18, 0.16, P.iron, 'fblrtd') }, 0, 1, 0, pi / 2); b.limb([s * 0.4, 0.5, -0.7], [s * 0.36, 0.78, -1.7], 0.045, 0.045, P.wood, 4); b.box(s * 0.45, 0.59, 0, 0.06, 0.28, 1.6, P.wood) }
    b.box(0, 0, -0.72, 0.08, 0.5, 0.08, P.wood, 'fblr')
    bag(b, 0, 0.58, 0.35, 0.1); bag(b, 0, 0.58, -0.3, -0.12); bag(b, 0.02, 0.92, 0.05, 1.5)
  }, ry)
}
// ---------------------------------------------------------------- 1. the grain dealer, 14 x 12: gable and hoist to the street
function grain(b) {
  const w = 12.2, d = 9.2, z = -0.75, F = z + d / 2, fl = 0.75, mid = 3.0, eave = 5.1, G = faces(0, z, w, d)
  const wide = { u0: -1.75, u1: 1.75, v0: 0.08, v1: 3.0, kind: 'shop' }
  const loft = door(0, 4.35, 1.4, 1.75, { n: 0 })
  const H = {
    f: [wide, door(-4.1, fl, 1.9, 2.05, { n: 1 }), door(4.1, fl, 1.9, 2.05, { n: 2 }), slit(-4.1, 3.75, 0.6, 1), slit(4.1, 3.75, 0.6, 1), loft],
    b: [door(-3.4, fl - 0.45, 1.7, 2.4), slit(0, 3.75), slit(3.8, 3.75), slit(-3.4, 3.75)],
    l: [slit(-2.9, 3.6), slit(0, 3.6), slit(2.9, 3.6)], r: [slit(-2.9, 3.6), slit(0, 3.6), slit(2.9, 3.6)],
  }
  const V = { f: [vent(-5.72), vent(5.72)], b: [vent(-0.6), vent(2), vent(4.6)], l: [vent(-2.9), vent(0), vent(2.9)], r: [vent(-2.9), vent(0), vent(2.9)] }
  for (const k of 'fblr') {
    zone(b, G[k], 0, fl, 'block', H[k], { row: 0.75, block: 1.6, wrap: 0.03 })
    zone(b, G[k], fl, mid, 'rubble', H[k], { size: 0.44 })
    zone(b, G[k], mid, eave, 'stucco', H[k])
    fit(b, G[k], [...H[k], ...V[k]])
  }
  quoins(b, G, fl, mid)
  course(b, G, mid, 0xcf6a40, { t: 0.14 })
  for (const k of 'lr') for (const u of [-1.45, 1.45]) buttress(b, G[k], u, 3.4)
  // the gable stands on the street; the loft door runs up into it
  b.at(0, 0, z, () => gabled(b, d, w, eave, { e0: 0.45, e1: 0.4, out: 0.6, gables: 'r', rafters: 1.55 }), pi / 2)
  if (b.fine) { // the front gable, cut round the loft door
    const top = eave + 0.36 * (w / 2) + 0.06, y = (x) => top - 0.36 * Math.abs(x), q = loft.v1, e = 0.7
    b.flag(1, () => { for (const s of both) { const p = [[s * (w / 2), eave, F], [s * e, eave, F], [s * e, y(e), F]]; s < 0 ? b.tri(...p, P.plaster) : b.tri(p[1], p[0], p[2], P.plaster) } b.quad([-e, q, F], [e, q, F], [e, y(e), F], [-e, y(e), F], P.plaster); b.tri([-e, y(e), F], [e, y(e), F], [0, top, F], P.plaster) })
  } else b.flag(1, () => b.tri([-w / 2, eave, F], [w / 2, eave, F], [0, eave + 0.18 * w, F], P.plaster))
  hoist(b, 0, 6.62, F - 0.05, F + 1.45, 4.5)
  sign(b, 0, 3.6, F + 0.05, 3.3, 0.55)
  // the counter, in the open middle bay
  if (b.fine) {
    reveal(b, G.f[0], wide, 2.6, 0xa9683f, 0xa57a50)
    const B = F - 2.6
    b.quad([-1.75, 0.08, B], [1.75, 0.08, B], [1.75, 3, B], [-1.75, 3, B], 0x9c5c38)
    for (let i = 0; i < 4; i++) bag(b, -1.15 + i * 0.77, 0.08, B + 0.4, 0, 0.92)
    for (let i = 0; i < 3; i++) bag(b, -0.77 + i * 0.77, 0.45, B + 0.4, 0, 0.92)
    b.box(0, 1.72, B + 0.25, 3.5, 0.08, 0.5, P.oak, 'fd'); b.quad([-1.75, 1.8, B + 0.5], [1.75, 1.8, B + 0.5], [1.75, 1.8, B], [-1.75, 1.8, B], P.oak)
    for (let i = 0; i < 5; i++) i % 2 ? modius(b, -1.35 + i * 0.67, 1.8, B + 0.27, 0.85, false) : jar(b, -1.35 + i * 0.67, 1.78, B + 0.27, 0.6)
    for (const s of both) bar(b, G.f[0], s > 0 ? 1.75 : -2.03, s > 0 ? 2.03 : -1.75, 0, 3, 0, 0.12, TRAV, 'flr')
    bar(b, G.f[0], -2.2, 2.2, 2.92, 3.26, -0.1, 0.16, P.wood)
    zone(b, [(u, v, h) => [u, v, F + 0.02 + h], 3.5], 0.05, 1.0, 'block', [], { row: 0.48, block: 0.9 })
  } else {
    b.lit(1.6, () => b.quad([-1.75, 0.08, F + 0.05], [1.75, 0.08, F + 0.05], [1.75, 3, F + 0.05], [-1.75, 3, F + 0.05], 0x5a3018))
    b.quad([-1.75, 0, F + 0.09], [1.75, 0, F + 0.09], [1.75, 1.05, F + 0.09], [-1.75, 1.05, F + 0.09], TUFA)
  }
  if (b.level) b.box(0, 1.0, F - 0.32, 3.5, 0.12, 0.9, TRAV, 'fbtd')
  scales(b, -0.85, 1.12, F - 0.3)
  modius(b, 0.45, 1.12, F - 0.2); modius(b, 1.2, 1.12, F - 0.32, 0.8)
  if (b.fine) { b.at(0.02, 1.12, F - 0.42, () => b.lathe([[0.2, 0], [0, 0.15]], 6, P.grain)) }
  lamp(b, 0, 2.5, F - 0.9, 4.5, 0, 0)
  // the way up to the two stores
  steps(b, -4.1, F, 2.3, fl, 4, 0.36)
  b.box(4.1, 0, F + 0.4, 2.5, fl, 0.8, TRAV, 'flrt')
  plank(b, 3.75, F + 0.8, F + 2.1, fl, 1.1)
  bag(b, 5.0, fl, F + 0.4, 1.5); if (b.fine) bag(b, 5.0, fl + 0.36, F + 0.42, 1.35)
  for (const [x, q, s] of [[-2.55, 0.42, 1], [-2.6, 1.15, 0.9], [2.4, 0.4, 1]]) openBag(b, x, 0, F + q, s)
  if (b.fine) { bag(b, 6.0, 0, F + 0.5, 1.5); bag(b, 5.95, 0, F + 1.4, 1.2) }
  wallLamp(b, -2.45, 2.75, F); wallLamp(b, 2.45, 2.75, F)
}
// ---------------------------------------------------------------- 2. the oil dealer, 10 x 12: a tall store behind a pillared porch
function oil(b) {
  const w = 8.4, d = 7, z = -1.95, F = z + d / 2, eave = 6.3, mid = 3.3, G = faces(0, z, w, d)
  const H = {
    f: [door(0, 0.45, 1.8, 2.45), slit(-2.9, 4.72, 0.6, 0.95), slit(2.9, 4.72, 0.6, 0.95)],
    b: [slit(-2.5, 4.4), slit(0, 4.4), slit(2.5, 4.4), slit(-1.3, 1.9, 0.6, 0.9), slit(1.3, 1.9, 0.6, 0.9)],
    l: [slit(-1.9, 4.4), slit(1.9, 4.4)], r: [slit(-1.9, 4.4), slit(1.9, 4.4)],
  }
  const V = { f: [vent(-2.2), vent(2.2)], b: [vent(-2.6), vent(0), vent(2.6)], l: [vent(-1.9), vent(1.9)], r: [vent(-1.9), vent(1.9)] }
  for (const k of 'fblr') {
    zone(b, G[k], 0, 0.75, 'block', H[k], { row: 0.75, block: 1.5, wrap: 0.03 })
    zone(b, G[k], 0.75, mid, 'net', H[k], { size: 0.52 })
    zone(b, G[k], mid, eave, 'stucco', H[k])
    fit(b, G[k], [...H[k], ...V[k]])
  }
  quoins(b, G, 0.75, mid, { long: 1.1, short: 0.65 })
  course(b, G, mid, 0xcf6a40, { t: 0.14, sides: 'blr' })
  for (const k of 'lr') buttress(b, G[k], 0, 3.9, 0.8, 0.3)
  b.at(0, 0, z, () => gabled(b, w, d, eave, { e0: 0.4, e1: 0.4, out: 0.5, rafters: 1.4 }))
  // the porch: four square pillars of tufa, a timber beam, a tiled lean-to
  const Z = 3.55, top = 2.95, wall = 4.1, run = Z + 0.55 - F, X = [-3.85, -1.95, 1.95, 3.85]
  for (const x of X) {
    if (b.level === 0) { if (Math.abs(x) > 3) b.box(x, 0, Z, 0.6, top, 0.6, TUFA, 'flr'); continue }
    b.box(x, 0, Z, 0.8, 0.22, 0.8, TRAV)
    const n = b.fine ? 4 : 1, H = (top - 0.46) / n
    for (let i = 0; i < n; i++) b.box(x, 0.22 + i * H, Z, i % 2 ? 0.6 : 0.63, H, i % 2 ? 0.6 : 0.63, b.fine ? b.jit(i % 2 ? TUFA2 : TUFA, 0.07) : TUFA, b.fine ? 'fblrt' : 'fblr')
    b.box(x, top - 0.24, Z, 0.84, 0.24, 0.84, TRAV, 'fblrd')
  }
  b.box(0, top, Z, 8.5, 0.32, 0.42, P.wood, b.level ? 'fblrd' : 'f')
  const slopeY = (q) => top + 0.36 + ((wall - top - 0.36) * (Z - q)) / (Z - F)
  tiled(b, (x, s, h) => { const q = Z + 0.55 - run * s; return [x, slopeY(q) + 0.06 + h, q] }, -4.5, 4.5, run * 1.08, { row: 1.0 })
  if (b.fine) {
    b.both(() => b.quad([-4.45, slopeY(Z + 0.55), Z + 0.55], [4.45, slopeY(Z + 0.55), Z + 0.55], [4.45, slopeY(F), F], [-4.45, slopeY(F), F], dim(P.wood, 0.75)))
    for (let i = 0; i < 7; i++) { const x = -4.2 + i * 1.4, m = (F + Z + 0.4) / 2; b.at(x, slopeY(m) - 0.18, m, () => b.box(0, 0, 0, 0.14, 0.16, Z + 0.4 - F, P.wood, 'flrd'), 0, 1, Math.atan((wall - top - 0.36) / (Z - F))) }
    bar(b, G.f[0], -4.35, 4.35, wall + 0.1, wall + 0.24, 0, 0.14, TRAV, 'ftdlr')
  }
  if (b.level) b.box(0, 0, (F + Z + 0.45) / 2, 8.7, 0.12, Z + 0.45 - F, TRAV, 'flrt')
  if (b.fine) b.box(0, 0.12, F + 0.3, 2.3, 0.33, 0.6, TRAV, 'flrt')
  // the counter between the middle pillars, a dolium let into each end, the steelyard on the beam
  const front = Z + 0.3
  if (b.fine) zone(b, [(u, v, h) => [u, v, front - 0.06 + h], 3.26], 0.12, 1.0, 'block', [], { row: 0.44, block: 0.85 })
  else if (b.level) b.box(0, 0.12, Z, 3.26, 0.9, 0.5, TUFA, 'f')
  else b.box(0, 0, Z, 3.3, 1.1, 0.6, TUFA, 'ft')
  if (b.level) { b.box(0, 0.12, Z - 0.05, 3.24, 0.86, 0.6, dim(TUFA, 0.8), 'b'); b.box(0, 1.0, Z - 0.03, 3.3, 0.12, 0.82, TRAV, 'fbtd') }
  if (b.fine) {
    for (const x of [-1.05, 1.1]) b.at(x, 1.1, Z - 0.05, () => b.lathe([[0.36, 0], [0.38, 0.12], [0.27, 0.12], [0.2, 0.03], [0, 0.03]], 9, [P.clay, P.clayPale, P.clay, 0x8c7a1e]))
    for (const [x, s] of [[-0.42, 0.62], [-0.12, 0.5]]) jar(b, x, 1.12, Z + 0.02, s, P.clayPale)
    b.box(0.5, 1.12, Z, 0.3, 0.1, 0.3, C.bronze); b.at(0.5, 1.22, Z, () => b.lathe([[0.1, 0], [0.13, 0.2], [0.05, 0.28], [0.07, 0.36], [0, 0.36]], 6, C.gold))
    b.box(1.0, 2.38, Z + 0.33, 1.3, 0.05, 0.05, C.gold, 'fblrtd'); b.box(0.62, 2.4, Z + 0.33, 0.03, 0.72, 0.03, P.iron, 'fblr') // steelyard: beam, hook, weight, pan
    b.at(1.35, 2.02, Z + 0.33, () => b.lathe([[0, 0], [0.1, 0.08], [0.08, 0.2], [0.02, 0.36]], 6, P.iron)); b.box(0.42, 1.85, Z + 0.33, 0.025, 0.54, 0.025, P.iron, 'fblr'); b.at(0.42, 1.75, Z + 0.33, () => b.both(() => b.lathe([[0.04, 0], [0.2, 0.12]], 7, C.gold)))
  }
  // dolia sunk in a low bench on one side, wine and oil jars racked on the other
  if (b.level) b.box(-2.95, 0.12, F + 0.75, 1.95, 0.55, 1.4, TUFA2, 'fblrt')
  dolium(b, -3.4, 0.3, F + 0.75, 0.62); dolium(b, -2.45, 0.3, F + 0.75, 0.62, false)
  if (b.fine) { for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) jar(b, 2.0 + i * 0.52 + j * 0.2, 0.12, F + 0.4 + j * 0.45, 0.98, b.jit(i % 2 ? P.clay : P.clayPale, 0.06), -0.16); b.box(2.9, 0.62, F + 1.12, 2.3, 0.09, 0.07, P.wood, 'fblrtd') } else if (b.level) for (let i = 0; i < 3; i++) jar(b, 2.2 + i * 0.6, 0.12, F + 0.7, 1)
  for (const x of [-4.0, -3.35, -2.7]) jar(b, x, 0, Z + 0.72, 0.95, x < -3.5 ? P.clayPale : P.clay, -0.2)
  if (b.fine) b.box(-2.9, 0.74, Z + 0.24, 1.35, 0.1, 0.08, P.wood, 'fblrtd') // the rail they lean on
  dolium(b, 3.5, 0, Z + 1.15, 0.78)
  sign(b, 0, 5.05, F + 0.05, 2.7, 0.6)
  lamp(b, -1.25, 2.4, F + 1.2, 4.5, 1, 2.6)
  if (b.fine) { b.box(-1.25, 2.55, F + 1.2, 0.03, 0.95, 0.03, P.iron, 'fblr'); b.at(-1.25, 2.42, F + 1.2, () => { b.lathe([[0.05, -0.04], [0.18, 0.02], [0.14, 0.12], [0, 0.15]], 6, P.clay); b.lit(1.6, () => b.at(0, 0.04, 0.17, () => b.lathe([[0.05, 0], [0.07, 0.08], [0, 0.24]], 5, C.flame))) }) }
}
// ---------------------------------------------------------------- 3. the lock-up row, 24 x 14: flat party walls, a dock, a gate to the corridor
function row(b) {
  const w = 24, F = 4.5, B = -6.4, d = F - B, z = (F + B) / 2, eave = 6, fl = 0.85, mid = 3.9, inner = faces(0, z, w - 0.08, d), G = { ...faces(0, z, w, d), l: inner.l, r: inner.r }, half = 1.45, ring = 0.5, spring = 2.55, gw = half + ring, up = 2.4
  const U = [-9.75, -5.35, 5.35, 9.75], hole = { u0: -gw, u1: gw, v0: 0, v1: 4.75, kind: 'gate' }, loft = door(0, 5.1, 1.5, 1.65)
  const H = {
    f: [hole, loft, ...U.map((u, i) => door(u, fl, 2.1, 2.5, { n: i + 1 })), ...U.map((u) => slit(u, 4.5, 0.62, 0.85))],
    b: [...U.map((u) => door(-u, 0.35, 2, 2.5)), door(0, 0.1, 2.4, 2.8), ...[...U, 0].map((u) => slit(u, 4.5, 0.62, 0.85))], l: [], r: [],
  }
  const V = { f: [], b: [-7.55, -3, 3, 7.55].map((u) => vent(u)), l: [], r: [] }
  for (const k of 'fblr') {
    const side = k === 'l' || k === 'r'
    zone(b, G[k], 0, side ? 0.85 : 1.45, 'block', H[k], { row: 0.72, block: 1.7 })
    zone(b, G[k], side ? 0.85 : 1.45, side ? eave : mid, side ? 'stucco' : 'rubble', H[k], { size: 0.5 })
    if (!side) zone(b, G[k], mid, eave, 'stucco', H[k])
    fit(b, G[k], [...H[k], ...V[k]])
  }
  course(b, G, mid, TRAV, { sides: 'fb', holes: H, h: 0.1, end: 0 })
  // buttresses between the stores; the ones at the party walls are halves, whole when two units meet
  for (const [k, l] of [['f', [-7.55, 7.55, -2.75, 2.75]], ['b', [-7.55, 7.55, -3.1, 3.1].map((u) => u * 0.98)]]) for (const u of l) { if (k === 'b') buttress(b, G[k], u + 0.55 * Math.sign(u) * (Math.abs(u) > 5 ? 0 : -0.6), 4.6, 0.7, 0.3); else buttress(b, G[k], u, 4.6, 0.7, 0.3) }
  for (const k of 'fb') for (const s of both) if (b.level) bar(b, G[k][0], s > 0 ? 11.65 : -12, s > 0 ? 12 : -11.65, 0, eave - 0.1, 0, 0.3, dim(TUFA, 0.95), 'flr')
  // the gate: a cut-stone arch, double doors, a wicket
  if (b.fine) {
    const D = 1.0
    zone(b, [(u, v, h) => [u, v, F + h], 0], 0, spring, 'block', [], { u0: -gw, u1: -half, row: 0.64 }); zone(b, [(u, v, h) => [u, v, F + h], 0], 0, spring, 'block', [], { u0: half, u1: gw, row: 0.64 })
    for (const s of both) { const p = [[s * half, 0, F], [s * half, 0, F - D], [s * half, spring, F - D], [s * half, spring, F]]; s < 0 ? b.quad(...p, dim(TUFA, 0.8)) : b.quad(p[1], p[0], p[3], p[2], dim(TUFA, 0.8)); b.box(s * (gw - 0.2), spring - 0.12, F + 0.04, 0.72, 0.2, 0.2, TRAV, 'flrtd') }
    b.flag(1, () => spandrel(b, 0, gw, 0, half, spring, 4.75, F, 1, P.plaster, ring))
    archway(b, 0, 0, half, spring, F - D, F + 0.03, { ring, n: 9, color: TRAV, inner: TUFA })
    b.quad([-half, 0.04, F], [half, 0.04, F], [half, 0.04, F - D], [-half, 0.04, F - D], TRAV)
    gateLeaves(b, half, spring, F - D)
  } else { b.quad([-half, 0, F + 0.06], [half, 0, F + 0.06], [half, 3.7, F + 0.06], [-half, 3.7, F + 0.06], 0x6f3a22); if (b.level) for (const s of both) b.box(s * (half + 0.22), 0, F, 0.44, spring, 0.16, TRAV, 'f') }
  // roofs: the long one stops at raised party walls; the loft has its own small gable over the gate
  const hang = 0.5, h2 = d / 2 + hang, clip = Object.assign((x) => (Math.abs(x) < up ? (hang + 2.7) / h2 : 0), { gap: up })
  b.at(0, 0, z, () => gabled(b, w - 0.7, d, eave, { e0: 0, e1: 0, out: hang, pitch: 0.777, row: 1.45, clip, gables: '', rafters: 1.7 }))
  const Y = (q) => eave + 0.36 * (d / 2 - Math.abs(q)) + 0.1
  for (const s of both) for (const t of both) { // party walls carried up through the roof, with a coping of tiles
    const x0 = s > 0 ? 11.65 : -12, x1 = x0 + 0.35, e = d / 2 + hang, P0 = [Y(e) + 0.42, z + t * e], P1 = [Y(0) + 0.5, z]
    b.flag(1, () => { for (const [x, out] of [[x0, -1], [x1, 1]]) { const p = [[x, P0[0] - 0.75, P0[1]], [x, P1[0] - 0.9, P1[1]], [x, P1[0], P1[1]], [x, P0[0], P0[1]]]; out * t > 0 ? b.quad(...p, P.plaster) : b.quad(p[1], p[0], p[3], p[2], P.plaster) } })
    const cap = [[x0, P0[0], P0[1]], [x1, P0[0], P0[1]], [x1, P1[0], P1[1]], [x0, P1[0], P1[1]]]; t > 0 ? b.quad(...cap, 0xcf6a40) : b.quad(cap[1], cap[0], cap[3], cap[2], 0xcf6a40)
    b.box((x0 + x1) / 2, P0[0] - 0.75, z + t * (e - 0.01), 0.35, 0.75, 0.02, P.stucco, t > 0 ? 'f' : 'b')
    b.flag(1, () => { const p = [[x0, eave - 0.1, z + t * d / 2], [x1, eave - 0.1, z + t * d / 2], [x1, P0[0] - 0.75, P0[1]], [x0, P0[0] - 0.75, P0[1]]]; b.both(() => b.quad(...p, dim(P.stucco, 0.7))) })
    b.flag(1, () => { const X = s * 12, p = [[X, eave - 0.02, z + (t * d) / 2], [X, eave - 0.02, z], [X, Y(0) - 0.35, z]]; s * t > 0 ? b.tri(...p, P.plaster) : b.tri(p[1], p[0], p[2], P.plaster) })
  }
  const lw = 2.35, le = 6.95
  b.flag(1, () => {
    for (const [a, c, y, t] of rects(-lw, lw, eave, le, b.fine ? [loft] : [])) b.quad([a, y, F], [c, y, F], [c, t, F], [a, t, F], P.plaster)
    for (const s of both) { const p = [[s * lw, eave - 0.1, F], [s * lw, le + 0.05, F - 2.8], [s * lw, le + 0.05, F]]; s > 0 ? b.tri(...p, P.plaster) : b.tri(p[1], p[0], p[2], P.plaster) }
  })
  b.at(0, 0, F - 2.35, () => gabled(b, 4.7, 2 * lw, le, { e0: 0, e1: 0.45, out: 0.35, gables: 'l', rafters: 0, pitch: 0.78, row: 1.3, eye: false }), -pi / 2)
  if (!b.fine) b.quad([-0.75, 5.1, F + 0.05], [0.75, 5.1, F + 0.05], [0.75, 6.75, F + 0.05], [-0.75, 6.75, F + 0.05], 0x6f3a22)
  hoist(b, 0, 6.98, F - 0.05, F + 1.9, 4.55)
  // the loading dock, broken at the gate, steps up at its inner ends
  for (const s of both) {
    const x0 = 3.35, x1 = 12, cx = (s * (x0 + x1)) / 2, W = x1 - x0, Z = F + 2
    b.box(cx, 0, F + 1, W, fl, 2, b.jit(P.travertine, 0.02), 't')
    const map = (u, v, h) => [cx + u, v, Z + h]
    zone(b, [map, W], 0, fl - 0.14, 'block', [], { row: 0.71, block: 1.5 })
    if (b.level) bar(b, map, -W / 2, W / 2, fl - 0.14, fl, 0, 0.07, TRAV, 'ftd'); else b.box(cx, fl - 0.14, Z, W, 0.14, 0, TRAV, 'f')
    b.box(cx, 0, F + 1, W, fl, 2, dim(TUFA, 0.85), 'lr')
    if (b.level) fit(b, [map], [-3, -1, 1, 3].map((u) => vent(u, 0.14)))
    const n = b.fine ? 4 : b.level ? 2 : 0
    for (let i = 0; i < n; i++) b.box(s * (x0 - (1.36 * (n - i)) / n / 2), 0, F + 1.1, (1.36 * (n - i)) / n, (fl * (i + 1)) / (n + 0.6), 1.7, TRAV, 'fblrt')
  }
  // goods waiting on the dock
  for (const [x, zz, r] of [[-7.9, 0.6, 0], [-7.0, 0.62, 0.1], [-7.45, 1.2, 0.05]]) bag(b, x, fl, F + zz + 0.1, r)
  if (b.fine) { bag(b, -7.5, fl + 0.36, F + 0.75, 0.1); bag(b, 11, fl, F + 1.5, 1.5) }
  for (let i = 0; i < 5; i++) jar(b, 7.0 + i * 0.5, fl, F + 0.55 + (i % 2) * 0.35, 0.95, i % 2 ? P.clay : P.clayPale)
  openBag(b, 3.8, fl, F + 0.5); openBag(b, -3.75, fl, F + 0.45, 0.9); if (b.fine) modius(b, -3.7, fl, F + 1.15)
  dolium(b, -11.2, fl, F + 0.85, 0.8)
  if (b.fine) b.box(2.75, 0, F + 0.55, 0.95, 0.48, 0.4, P.pale, 'fblrt') // the doorkeeper's seat
  wallLamp(b, -2.2, 3.3, F); wallLamp(b, 2.2, 3.3, F); for (const x of [-7.55, 7.55]) wallLamp(b, x, 3.4, F + 0.28)
}
// Double doors under an arch: planks, straps, a beam, and a wicket for people in one leaf.
function gateLeaves(b, half, spring, z) {
  const n = 8, W = (2 * half) / n, top = spring + half
  b.quad([-half, 0, z], [half, 0, z], [half, top, z], [-half, top, z], DARK)
  for (let i = 0; i < n; i++) { const x = -half + W * i; b.quad([x + 0.015, 0.05, z + 0.05], [x + W - 0.015, 0.05, z + 0.05], [x + W - 0.015, top, z + 0.05], [x + 0.015, top, z + 0.05], b.jit(DOORS[0], 0.08)) }
  for (const s of both) for (const y of [0.35, spring - 0.1, spring + 0.75]) b.box((s * half) / 2 + s * 0.03, y, z + 0.08, half - 0.16, 0.16, 0.06, P.iron, 'ftd')
  for (const s of both) for (const y of [0.43, spring - 0.02]) for (let i = 0; i < 4; i++) b.at(s * (0.25 + i * ((half - 0.4) / 3)), y, z + 0.11, () => b.relief([[0.07, 0], [0, 0.07], [-0.07, 0], [0, -0.07]], 0.06, C.gold))
  b.box(0, 1.42, z + 0.14, 2 * half - 0.05, 0.22, 0.18, P.pale, 'ftd'); b.box(-0.05, 1.3, z + 0.2, 0.32, 0.44, 0.2, C.gold, 'flrtd')
}
// ---------------------------------------------------------------- 4. the courtyard warehouse, 42 x 26
function court(b) {
  const W = 41, D = 24.6, wing = 6.4, side = 6.2, F = D / 2, eave = 6.4, low = 4.95, mid = 2.55, gh = 3.5, half = 1.65, ring = 0.6, spring = 2.85, gz = F + 0.45, gi = F - wing - 0.1, ge = 7.3
  const cx = W / 2 - side, cz = D / 2 - wing, walk = 2.2, plat = 0.35
  const hole = { u0: b.level ? -half - ring : -half, u1: b.level ? half + ring : half, v0: 0, v1: b.level ? 5.2 : spring + half * 0.7, open: true, kind: 'gate' }
  const O = faces(0, 0, W, D)
  // outer walls: rough tufa blocks below, a net of small stones, stucco above; slits high up, vents low down
  const S = [-18.3, -15.2, -12.1, -9, -5.9], fr = [...S, ...S.map((u) => -u)]
  const back = range(10).map((i) => -17.55 + i * 3.9)
  const ends = [-10, -7.4, 7.4, 10], flank = [-3.7, 0, 3.7]
  const front = { u0: -gh, u1: gh, v0: 0, v1: 20, open: true }
  const H = { f: fr.map((u) => ({ ...slit(u, 4.2), far: 0 })), b: back.map((u) => slit(u, 4.2)), l: [...ends.map((u) => slit(u, 4.2)), ...flank.map((u) => slit(u, 3.3, 0.6, 1))], r: [...ends.map((u) => slit(u, 4.2)), ...flank.map((u) => slit(u, 3.3, 0.6, 1))] }
  for (const k of 'fblr') {
    const long = k === 'f' || k === 'b', gap = k === 'f' ? [front] : []
    zone(b, O[k], 0, 1.24, 'block', gap, { row: 0.62, block: 2, wrap: 0.03, step: 10 })
    zone(b, O[k], 1.24, mid, k === 'f' ? 'net' : 'rubble', gap, { size: k === 'f' ? 0.74 : 0.86, step: 10 })
    zone(b, O[k], mid, long ? eave : low, 'stucco', [...gap, ...H[k]], { step: 6 })
    fit(b, O[k], [...H[k], ...(long ? b.fine ? (k === 'f' ? fr : back) : [] : b.fine ? [...ends, ...flank] : []).filter((u, i, a) => (i + (i >= a.length / 2 && a.length % 2 === 0 ? 1 : 0)) % 2 === 0).map((u) => vent(u, 0.2))])
    course(b, { [k]: O[k] }, mid, 0xcf6a40, { sides: k, t: 0.13, holes: { f: [front] } })
  }
  // the long wings stand higher than the side wings: their ends show as gables
  for (const s of both) for (const t of both) {
    const X = (s * W) / 2, z0 = t > 0 ? F - wing : -F
    b.flag(1, () => b.both(() => { const z = t * cz, a = s * cx, c = s * (W / 2); b.quad([a, low - 0.1, z], [c, low - 0.1, z], [c, eave, z], [a, eave, z], P.plaster) })) // the long wing's wall over the side wing's roof
    b.flag(1, () => { const p = [[X, low, z0 + wing], [X, low, z0], [X, eave, z0], [X, eave, z0 + wing]]; s > 0 ? b.quad(...p, P.plaster) : b.quad(p[1], p[0], p[3], p[2], P.plaster) })
  }
  quoins(b, O, 1.24, mid, { row: 0.65, sides: 'fblr' })
  for (const u of [-16.75, -10.55, 10.55, 16.75]) buttress(b, O.f, u, 3.3, 0.8, 0.4, 0.8)
  for (const u of [-15.6, -7.8, 0, 7.8, 15.6]) buttress(b, O.b, u, 3.3, 0.8, 0.4, 0.8)
  for (const k of 'lr') for (const u of [-5.6, -1.85, 1.85, 5.6]) buttress(b, O[k], u, 3.1, 0.8, 0.4, 0.8)
  const T = { pitch: 1.22, row: 1.95, rafters: 3.9, out: 0.45, lean: true }
  b.at(0, 0, -F + wing / 2, () => gabled(b, W, wing, eave, { ...T, e0: 0.4, e1: 0.4, rafterSides: [-1] }))
  for (const s of both) {
    const L = W / 2 - gh
    b.at(s * (gh + L / 2), 0, F - wing / 2, () => gabled(b, L, wing, eave, { ...T, e0: s > 0 ? 0 : 0.4, e1: s > 0 ? 0.4 : 0, gables: s > 0 ? 'r' : 'l', rafterSides: [1] }))
    b.at(s * (W / 2 - side / 2), 0, 0, () => gabled(b, 2 * cz, side, low, { ...T, e0: 0, e1: 0, gables: '', rise: 0.33, rafterSides: [s] }), pi / 2)
  }
  // ---- the gatehouse, with a pediment to the street and one to the court
  const gd = gz - gi, gm = (gz + gi) / 2, g = faces(0, gm, 2 * gh, gd)
  for (const k of 'fb') {
    zone(b, g[k], 0, mid, 'block', [hole], { row: 0.64, block: 1.2, wrap: 0.03 })
    const win = k === 'f' ? [] : [slit(-2.6, 4.2), slit(2.6, 4.2)]
    zone(b, g[k], mid, ge, 'stucco', [hole, ...win]); fit(b, g[k], win)
    if (b.level) { const z = k === 'f' ? gz : gi, s = k === 'f' ? 1 : -1; b.flag(1, () => spandrel(b, 0, half + ring, 0, half, spring, 5.2, z, s, P.plaster, ring)); if (b.fine) for (const t of both) zone(b, [g[k][0], 0], 0, spring, 'block', [], { u0: t < 0 ? -half - ring : half, u1: t < 0 ? -half : half + ring, row: 0.6 }); else for (const t of both) b.quad(...(t < 0 ? [[-half - ring, 0], [-half, 0], [-half, spring], [-half - ring, spring]] : [[half, 0], [half + ring, 0], [half + ring, spring], [half, spring]]).map(([u, v]) => g[k][0](u, v, 0)), TUFA) }
  }
  for (const k of 'lr') zone(b, g[k], 0, ge, 'stucco', [])
  if (b.level) archway(b, 0, 0, half, spring, gi - 0.03, gz + 0.03, { ring, n: 9, color: TRAV, inner: 0xcfa978 })
  else b.quad([-half, spring + half * 0.7, gz], [half, spring + half * 0.7, gz], [half, spring + half * 0.7, gi], [-half, spring + half * 0.7, gi], dim(TUFA, 0.6))
  for (const s of both) {
    const n = b.fine ? 3 : 1
    for (let i = 0; i < n; i++) { const a = gz - (gd * i) / n, c = gz - (gd * (i + 1)) / n, t = b.level ? spring : spring + half * 0.7, p = [[s * half, 0, a], [s * half, 0, c], [s * half, t, c], [s * half, t, a]]; s < 0 ? b.quad(...p, 0xcfa978) : b.quad(p[1], p[0], p[3], p[2], 0xcfa978) }
    if (b.fine) for (const z of [gz, gi]) b.box(s * (half + 0.2), spring - 0.14, z, 0.95, 0.22, 0.26, TRAV, 'fblrtd')
  }
  b.quad([-half, 0.03, gz + 0.2], [half, 0.03, gz + 0.2], [half, 0.03, gi - 0.2], [-half, 0.03, gi - 0.2], dim(TRAV, 0.8))
  b.at(0, 0, gm, () => gabled(b, gd, 2 * gh, ge + 0.42, { e0: 0.4, e1: 0.5, out: 0.45, pitch: 0.9, row: 1.4, rafters: 0, rise: 0.4, board: TRAV, lean: true }), -pi / 2)
  // entablature, pilasters, the name
  for (const k of 'fb') {
    bar(b, g[k][0], -gh - 0.12, gh + 0.12, ge - 0.02, ge + 0.42, 0, 0.16, k === 'f' ? P.wine : TRAV, 'ftdlr')
    if (b.level) bar(b, g[k][0], -gh - 0.1, gh + 0.1, ge + 0.31, ge + 0.44, 0, 0.32, TRAV, 'ftdlr')
  }
  for (const k of 'lr') bar(b, g[k][0], -gd / 2, gd / 2, ge - 0.02, ge + 0.42, 0, 0.12, TRAV, 'ftd')
  if (b.level) for (const s of both) {
    const x = s * 2.95, n = b.fine ? 7 : 1, h = (ge - 0.95) / n
    b.box(x, 0, gz + 0.12, 0.95, 0.4, 0.42, TRAV, 'flrt')
    for (let i = 0; i < n; i++) b.box(x, 0.4 + h * i, gz + 0.12, i % 2 ? 0.7 : 0.74, h, i % 2 ? 0.28 : 0.31, b.fine ? b.jit(i % 2 ? TUFA2 : TUFA, 0.07) : TUFA, b.fine ? 'flrt' : 'flr')
    b.box(x, ge - 0.55, gz + 0.14, 0.86, 0.2, 0.4, C.gold, 'flrtd'); b.box(x, ge - 0.35, gz + 0.16, 1.02, 0.33, 0.48, TRAV, 'flrd')
  }
  sign(b, 0, 6.25, gz + 0.04, 4.1, 0.85)
  if (b.fine) { // an ear-of-wheat boss in the pediment over the round vent; the leaves of the gate standing open inside
    for (const s of both) {
      const x = s * (half - 0.09), z0 = gz - 0.75, z1 = z0 - half + 0.05
      b.at(x, 0.05, (z0 + z1) / 2, () => { const L = z0 - z1; for (let i = 0; i < 4; i++) b.box(-L / 2 + (L * (i + 0.5)) / 4, 0, 0, L / 4 - 0.02, spring + 0.1, 0.12, b.jit(DOORS[0], 0.07), 'fblrt'); for (const y of [0.3, 1.3, 2.4]) b.box(0, y, 0.06, L - 0.1, 0.16, 0.05, P.iron, 'ftd'); b.box(-L / 2 + 0.25, 1.62, 0.08, 0.2, 0.34, 0.09, C.gold, 'flrtd') }, (-s * pi) / 2)
    }
    b.box(-half + 0.34, 0.04, gi + 1.5, 0.5, 0.46, 1.5, P.pale, 'fblrt') // the doorkeepers' bench, and the bar of the gate leaning by it
    b.limb([half - 0.25, 0.05, gi + 0.8], [half - 0.1, 3.3, gi + 0.8], 0.1, 0.1, P.pale, 4)
  }
  wallLamp(b, -2.35, 3.75, gz + 0.02, 1.2); wallLamp(b, 2.35, 3.75, gz + 0.02, 1.2)
  lamp(b, 0, 3.3, gm, 2.6, 1, 3); if (b.fine) { b.box(0, 3.45, gm, 0.03, 1.05, 0.03, P.iron, 'fblr'); b.at(0, 3.2, gm, () => b.lathe([[0, -0.1], [0.2, 0], [0.24, 0.1], [0.04, 0.34]], 6, [C.bronze, C.gold, C.bronze])); b.at(0.16, 3.2, gm, () => b.lit(1.6, () => b.lathe([[0.07, 0.08], [0, 0.34]], 3, C.flame))) }
  // ---- the court: stores on all four sides behind a walk on tufa columns
  b.quad([-cx, 0.02, cz], [cx, 0.02, cz], [cx, 0.02, -cz], [-cx, 0.02, -cz], 0xcaa270)
  const I = [ // wall, half length, height, doors
    [0, cz, pi, cx, eave, [-10.6, -7.6, -4.65, 4.65, 7.6, 10.6]], [0, -cz, 0, cx, eave, [-10.6, -7.56, -4.54, -1.51, 1.51, 4.54, 7.56, 10.6]],
    [-cx, 0, pi / 2, cz, low, [-2.72, 0, 2.72]], [cx, 0, -pi / 2, cz, low, [-2.72, 0, 2.72]],
  ]
  const wy = 4.05, ey = 3.28, run = walk + 0.4
  I.forEach(([x, z, turn, L, h, doors], k) => b.at(x, 0, z, () => {
    const map = (u, v, q) => [u, v, q], A = [map, 2 * L], gate = k === 0
    const list = doors.map((u) => door(u, plat + 0.2, 1.7, 2.2, { lite: true, n: Math.abs(Math.round(u)) })), up = h > 6 ? doors.map((u) => slit(u, 4.75, 0.55, 0.9)) : []
    const gap = gate ? [{ u0: -gh, u1: gh, v0: 0, v1: 20, open: true }] : []
    zone(b, A, 0, h, 'stucco', [...gap, ...list, ...up], { step: 6 })
    if (b.level) fit(b, A, b.fine ? [...list, ...up] : list)
    // a painted foot to the wall
    if (b.fine) for (const [a, c, y, t] of rects(-L, L, plat, 1.3, [...gap, ...list.map((q) => ({ ...q, u0: q.u0 - 0.26, u1: q.u1 + 0.26 }))])) b.quad([a, y, 0.03], [c, y, 0.03], [c, t, 0.03], [a, t, 0.03], 0x9c3826)
    // the walk: a raised kerb, broken at the gate
    if (b.level) for (const [a, c] of gate ? [[-L, -1.9], [1.9, L]] : [[-L, L]]) {
      const cut = (u) => (Math.abs(u) > L - 0.01 ? Math.sign(u) * (L - walk) : u)
      b.quad([cut(a), 0, walk], [cut(c), 0, walk], [cut(c), plat, walk], [cut(a), plat, walk], TRAV)
      b.quad([cut(a), plat, walk], [cut(c), plat, walk], [c, plat, 0], [a, plat, 0], 0xd9b988)
      if (gate) { const u = a < -5 ? c : a, p = [[u, 0, walk], [u, 0, 0], [u, plat, 0], [u, plat, walk]]; a < -5 ? b.quad(...p, TRAV) : b.quad(p[1], p[0], p[3], p[2], TRAV) }
    }
    const c = L - walk, open = 3.0, clip = (u) => (gate && Math.abs(u) < open ? 1 : (Math.abs(u) - (L - run)) / run) // the walk stops short of the gate
    tiled(b, (u, s, q) => [u, ey + (wy - ey) * s + 0.08 + q, run * (1 - s)], -L, L, run * 1.05, { pitch: gate ? 28.6 / 27 : 1.06, row: 2.7, clip, lean: true, breaks: gate ? [-L, run - L, -open, open, L - run, L] : [-L, run - L, L - run, L] })
    for (const [p, q] of gate ? [[-L, -open], [open, L]] : [[-L, L]]) {
      const e = (u) => (Math.abs(u) > L - 0.01 ? Math.sign(u) * (L - run) : u), t = (u) => (Math.abs(u) > L - 0.01 ? Math.sign(u) * (c + 0.2) : u)
      if (b.fine) b.both(() => b.quad([e(p), ey + 0.02, run], [e(q), ey + 0.02, run], [q, wy + 0.02, 0], [p, wy + 0.02, 0], dim(P.wood, 0.8)))
      b.box((t(p) + t(q)) / 2, 2.95, walk - 0.2, t(q) - t(p), 0.34, 0.36, P.wood, b.level ? 'fblrd' : 'f')
      if (gate && b.level) { const u = p < -5 ? q : p; b.both(() => b.quad([u, ey - 0.06, run], [u, wy - 0.12, 0], [u, wy + 0.24, 0], [u, ey + 0.24, run], P.wood)) }
    }
    if (!b.level) return
    const n = k < 2 ? 8 : 3
    for (let i = k < 2 ? 0 : 1; i <= (k < 2 ? n : n - 1); i++) {
      const u = -c + (2 * c * i) / n
      if (gate && i === n / 2) continue // none in front of the gate
      if (!b.fine) { b.box(u, plat, walk - 0.2, 0.42, 2.6, 0.42, TUFA, 'flr'); continue }
      b.at(u, plat, walk - 0.22, () => { b.box(0, 0, 0, 0.62, 0.14, 0.62, TRAV); b.lathe([[0.25, 0.14], [0.2, 2.2], [0.33, 2.42]], 6, [b.jit(TUFA, 0.08), TRAV]); b.box(0, 2.42, 0, 0.66, 0.18, 0.66, TRAV, 'fblrd') })
    }
  }, turn))
  for (const [x, z] of [[-9.5, -cz + 0.9], [9.5, -cz + 0.9], [-cx + 0.9, 0], [cx - 0.9, 0]]) lamp(b, x, 2.5, z, 3.6, 1, 3)
  if (b.fine) for (const [x, z] of [[-9.5, -cz + 0.9], [9.5, -cz + 0.9], [-cx + 0.9, 0], [cx - 0.9, 0]]) { b.box(x, 2.6, z, 0.03, 1.3, 0.03, P.iron, 'fblr'); b.at(x, 2.42, z, () => b.lathe([[0, -0.1], [0.18, 0], [0.2, 0.1], [0.03, 0.3]], 6, [C.bronze, C.gold, C.bronze])); b.at(x, 2.42, z + (Math.abs(x) > 10 ? 0 : -Math.sign(z) * 0.16), () => b.lit(1.6, () => b.lathe([[0.07, 0.08], [0, 0.34]], 3, C.flame))) }
  // work going on in the court and at the gate
  if (b.fine) {
    b.at(-6, 0.02, 0.4, () => { for (const [x, z, y, r] of [[0, 0, 0, 0], [0.9, 0.05, 0, 0], [0.45, 0, 0.36, 0.1], [0, 0.65, 0, 0], [0.4, 0.65, 0.36, 0]]) bag(b, x, y, z, r) })
    for (let i = 0; i < 5; i++) jar(b, 5.2 + (i % 3) * 0.55 + (i > 2 ? 0.27 : 0), 0.02, i > 2 ? 1.3 : 0.8, 1, i % 2 ? P.clay : P.clayPale)
    modius(b, -4.4, 0.02, 0.9, 1.2)
  } else if (b.level) { bag(b, -5.6, 0, 0.6, 0, 2); for (let i = 0; i < 3; i++) jar(b, 5.4 + i * 0.6, 0, 1, 1) }
  dolium(b, 9.4, 0.02, -0.6, 1); dolium(b, 11.0, 0.02, -0.4, 1)
  barrow(b, -9.4, -0.9, 0.9)
  for (const [x, z, r] of [[-4.9, F + 0.45, 0], [-5.8, F + 0.45, 0.1]]) bag(b, x, 0, z, r)
  if (b.fine) bag(b, -5.35, 0.36, F + 0.45, 0.05)
}

export default {
  id: 'horreum', kind: 'street', name: 'Horreum', sub: 'Warehouse, late Republic, c. 50 BC',
  notes: [
    { kind: 'likely', text: "The Horrea Galbae in Rome (first called Sulpicia) were probably begun before the Republic ended: rooms round three colonnaded courts, mostly in opus reticulatum, a net of small tufa blocks." },
    { kind: 'known', text: 'Ostia\'s warehouses, nearly all imperial, have thick buttressed walls, few entrances, slit windows high up, and stores opening on a court or a corridor.' },
    { kind: 'known', text: "Barred doors: at Ostia's Horrea Epagathiana (about AD 145) wooden beams slid into holes in the travertine jambs and were bolted. We assume the same kind of lock two centuries earlier." },
    { kind: 'known', text: 'Guards mattered. Roman law says break-ins happen mostly in apartment blocks and warehouses, and that the watchmen are usually the ones punished.' },
    { kind: 'likely', text: 'A 1st-century BC courtyard with tufa columns and netted stonework: the Horrea of Hortensius at Ostia are perhaps that old. The courtyard here follows them and the Grandi Horrea, at under half size.' },
    { kind: 'likely', text: 'Vents under a raised floor. The surviving raised floors at Ostia and in Rome are imperial, but Vitruvius already wants granaries lifted up and cool.' },
    { kind: 'guessed', text: 'The hoists, the numbered doors, the painted signs, the tiled roofs over party walls and the colours. No warehouse stands to its roof. Stones are drawn larger than life.' },
    { kind: 'guessed', text: "The grain dealer's and oil dealer's shops are our own design, using warehouse walls and the counters, sunk jars, scales and measures of Roman shops." },
  ],
  pieces: {
    grain: { w: 14, d: 12, h: 7.6, draw: grain },
    oil: { w: 10, d: 12, h: 7.9, draw: oil },
    row: { w: 24, d: 14, h: 8.5, draw: row },
    court: { w: 42, d: 26, h: 9.4, draw: court },
  },
}
