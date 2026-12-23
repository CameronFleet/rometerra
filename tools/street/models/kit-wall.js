// The outer wall, as Aurelian built it from AD 271 (tools/street/sources/kit-wall.md): brick wall with an open walk and battlements,
// square towers, and the gates in eight forms. Drawn at full size; +x along the wall, +z outside, the ground at y = 0.
// Brick takes the first tint (a stretch's own tone), dressed stone the second: both are drawn near white here.
// The wall and its towers go down below the ground, so that they stand on a slope. Nothing is open from below.
import { P, C, dim, lamp, wallLamp } from '../kit/parts.js'
const { abs, max, min, round, sin, cos, sqrt, PI: pi } = Math
export const WALL = { long: 8, deep: 3.6, walk: 5.9, breast: 6.75, top: 7.6, foot: -1.6 }
export const TOWER = { w: 6.2, back: -1.9, front: 3, floor: 10, breast: 10.7, top: 11.6 }
// The gates: half the opening, where the arch springs, and the piers' two edges are the game's own (world.js GATE), in its units.
export const GATE = { half: 5.5, spring: 2.2, in: 5.5, out: 10.5, back: -2.5, front: 3 }
const BRICK = [1, 1, 1], PALE = [1.1, 1.07, 1.02], DEEP = [0.8, 0.78, 0.76], STONE = [1, 1, 1], HOLE = 0x3b231b, CORE = 0xa38a68, PAVE = 0xb99a74
const brick = (b, fn) => b.flag(1, fn), stone = (b, fn) => b.flag(2, fn)
const front = (z) => (u, v, h = 0) => [u, v, z + h], back = (z) => (u, v, h = 0) => [-u, v, z - h]
const left = (x) => (u, v, h = 0) => [x - h, v, u], right = (x) => (u, v, h = 0) => [x + h, v, -u]
// A face from u0 to u1 and v0 to v1 in courses; edge(v): how far an arch in its middle reaches to each side at that height.
function courses(b, m, u0, u1, v0, v1, { high = 0.62, long = 2.7, edge, crown = -9, tone = BRICK, vary = 0.055, mid = 2 } = {}) {
  const L = b.level, n = L === 2 ? max(1, round((v1 - v0) / high)) : edge && v0 < crown ? (L ? 6 : 4) : L ? min(mid, max(1, round((v1 - v0) / 3))) : 1
  for (let j = 0; j < n; j++) {
    const p = v0 + ((v1 - v0) * j) / n, q = v0 + ((v1 - v0) * (j + 1)) / n
    const e0 = edge ? edge(p) : 0, e1 = edge ? edge(q) : 0
    for (const [a0, a1, c0, c1] of e0 + e1 > 0 ? [[u0, u0, -e0, -e1], [e0, e1, u1, u1]] : [[u0, u0, u1, u1]]) {
      const k = L === 2 ? max(1, round(abs(c0 - a0) / long)) : 1
      for (let i = 0; i < k; i++) {
        const t = (i ? (i + (j % 2 ? 0.28 : -0.12)) : 0) / k, s = (i < k - 1 ? i + 1 + (j % 2 ? 0.28 : -0.12) : k) / k
        b.quad(m(a0 + (c0 - a0) * t, p), m(a0 + (c0 - a0) * s, p), m(a1 + (c1 - a1) * s, q), m(a1 + (c1 - a1) * t, q), L ? b.jit(tone, vary) : tone)
      }
    }
  }
}
// A flat bar standing off a face: front, top, underside and both ends.
function bar(b, m, a, c, y, t, h, color, ends = true) {
  b.quad(m(a, y, h), m(c, y, h), m(c, t, h), m(a, t, h), color)
  if (!b.level) return
  b.quad(m(a, t, h), m(c, t, h), m(c, t, 0), m(a, t, 0), color)
  if (!b.fine) return
  b.quad(m(a, y, 0), m(c, y, 0), m(c, y, h), m(a, y, h), dim(color, 0.62))
  if (ends) b.quad(m(a, y, 0), m(a, y, h), m(a, t, h), m(a, t, 0), dim(color, 0.85)), b.quad(m(c, y, h), m(c, y, 0), m(c, t, 0), m(c, t, h), dim(color, 0.85))
}
// Merlons along x (or along z: turn) on a breast wall. far: only their outline, seen from both sides.
function merlons(b, m, u0, u1, y0, y1, n, thick, tone = BRICK, cap = true) {
  const step = (u1 - u0) / n, w = step * 0.6
  for (let i = 0; i < n; i++) {
    const a = u0 + step * (i + 0.5) - w / 2, c = a + w, k = b.level ? b.jit(tone, 0.05) : tone
    brick(b, () => {
      b.quad(m(a, y0, 0), m(c, y0, 0), m(c, y1, 0), m(a, y1, 0), k)
      if (!b.level) return
      b.quad(m(c, y0, -thick), m(a, y0, -thick), m(a, y1, -thick), m(c, y1, -thick), k)
      b.quad(m(a, y0, -thick), m(a, y0, 0), m(a, y1, 0), m(a, y1, -thick), k)
      b.quad(m(c, y0, 0), m(c, y0, -thick), m(c, y1, -thick), m(c, y1, 0), k)
      if (!(b.fine && cap)) b.quad(m(a, y1, 0), m(c, y1, 0), m(c, y1, -thick), m(a, y1, -thick), PALE)
    })
    if (b.fine && cap) stone(b, () => { const o = 0.07, r = (u, v, h) => m(u, v, h); b.quad(r(a - o, y1, o), r(c + o, y1, o), r(c + o, y1 + 0.13, o), r(a - o, y1 + 0.13, o), STONE); b.quad(r(c + o, y1, -thick - o), r(a - o, y1, -thick - o), r(a - o, y1 + 0.13, -thick - o), r(c + o, y1 + 0.13, -thick - o), STONE); b.quad(r(a - o, y1, -thick - o), r(a - o, y1, o), r(a - o, y1 + 0.13, o), r(a - o, y1 + 0.13, -thick - o), STONE); b.quad(r(c + o, y1, o), r(c + o, y1, -thick - o), r(c + o, y1 + 0.13, -thick - o), r(c + o, y1 + 0.13, o), STONE); b.quad(r(a - o, y1 + 0.13, o), r(c + o, y1 + 0.13, o), r(c + o, y1 + 0.13, -thick - o), r(a - o, y1 + 0.13, -thick - o), STONE) })
  }
}
// The breast wall: outside it goes on from the wall's face; its inner side and the gaps' floors are drawn here.
function breast(b, m, u0, u1, y0, y1, thick) {
  brick(b, () => { b.quad(m(u1, y0, -thick), m(u0, y0, -thick), m(u0, y1, -thick), m(u1, y1, -thick), dim(BRICK, 0.92)); b.quad(m(u0, y1, 0), m(u1, y1, 0), m(u1, y1, -thick), m(u0, y1, -thick), PALE) })
}
// A round-headed window: a dark opening let into the face, a ring of thin bricks over it.
function window_(b, m, u, v, w, h, glow = 0) {
  const r = w / 2, n = b.fine ? 5 : 3, arc = (i, q) => [u + cos((pi * i) / n) * (r + q), v + h - r + sin((pi * i) / n) * (r + q)]
  const pts = [[u - r, v], [u + r, v], ...Array.from({ length: n + 1 }, (_, i) => arc(i, 0))]
  b.lit(glow, () => { for (let i = 1; i < pts.length - 1; i++) b.tri(m(...pts[0], 0.03), m(...pts[i], 0.03), m(...pts[i + 1], 0.03), HOLE) })
  if (!b.fine) return
  brick(b, () => { for (let i = 0; i < n; i++) b.quad(m(...arc(i, 0), 0.07), m(...arc(i, 0.24), 0.07), m(...arc(i + 1, 0.24), 0.07), m(...arc(i + 1, 0), 0.07), i % 2 ? DEEP : PALE) })
  stone(b, () => bar(b, m, u - r - 0.15, u + r + 0.15, v - 0.16, v, 0.12, STONE))
}
// The holes the scaffold's beams left, in rows.
const putlogs = (b, m, u0, u1, rows, step = 1.9) => { if (b.fine) rows.forEach((v, j) => { for (let u = u0 + step * (j % 2 ? 0.8 : 0.4); u < u1 - 0.2; u += step) b.quad(m(u, v, 0.02), m(u + 0.17, v, 0.02), m(u + 0.17, v + 0.17, 0.02), m(u, v + 0.17, 0.02), HOLE) }) }
// Where older stone was built in: a few courses of blocks in the brick.
function mended(b, m, u, v, w, rows) {
  stone(b, () => { for (let j = 0; j < rows; j++) { const n = max(1, round(w / 0.95)), s = j % 2 ? 0.25 : 0; for (let i = 0; i < n; i++) { const a = u + s + (w * i) / n, c = a + w / n - 0.05; b.quad(m(a, v + j * 0.5, 0.03), m(c, v + j * 0.5, 0.03), m(c, v + j * 0.5 + 0.45, 0.03), m(a, v + j * 0.5 + 0.45, 0.03), b.jit([0.86, 0.82, 0.76], 0.09)) } } })
}

// ---- One stretch of wall, eight metres long.
function stretch(b, kind, long = WALL.long) {
  const { deep, walk, breast: br, top, foot } = WALL, a = -long / 2, c = long / 2, z = deep / 2, F = front(z), B = back(-z), L = b.level, t = 0.55
  brick(b, () => { courses(b, F, a, c, foot, br, {}); courses(b, B, a, c, foot, walk, { mid: 1, high: 0.98, long: 4, tone: [0.95, 0.94, 0.92] }) })
  if (L === 2) for (let i = 0; i < long / 2; i++) b.quad([a + i * 2, walk, z - t], [a + i * 2 + 2, walk, z - t], [a + i * 2 + 2, walk, -z], [a + i * 2, walk, -z], b.jit(PAVE, 0.06))
  else b.quad([a, walk, z - t], [c, walk, z - t], [c, walk, -z], [a, walk, -z], PAVE)
  breast(b, F, a, c, walk, br, t)
  merlons(b, F, a, c, br, top, long / 2, t)
  if (L) brick(b, () => { for (const [m, s] of [[left(a), 1], [right(c), -1]]) b.quad(m(-z, foot), m(z, foot), m(z, walk), m(-z, walk), dim(BRICK, 0.8)), b.quad(m(s > 0 ? z - t : -z, walk), m(s > 0 ? z : t - z, walk), m(s > 0 ? z : t - z, br), m(s > 0 ? z - t : -z, br), dim(BRICK, 0.8)) }) // (a neighbour may be fading)
  if (!L) return
  stone(b, () => { bar(b, F, a, c, walk - 0.12, walk + 0.1, 0.12, STONE, false); bar(b, F, a, c, foot, 0.42, 0.16, [0.84, 0.8, 0.74], false); if (L === 2) bar(b, B, a, c, walk - 0.05, walk + 0.12, 0.1, STONE, false) })
  if (L < 2) return
  putlogs(b, F, a, c, [1.7, 3.2, 4.7]); putlogs(b, B, a, c, [2.2, 4.1], 2.7)
  if (kind === 'b') mended(b, F, a + 1.1, 0.62, 3.4, 4), mended(b, F, a + 5.2, 2.7, 1.9, 2), brick(b, () => bar(b, F, a, c, 3.9, 4.05, 0.03, DEEP, false))
  if (kind === 'a') brick(b, () => { for (const v of [2.35, 4.3]) bar(b, F, a, c, v, v + 0.14, 0.03, PALE, false) })
  // A spout that lets the rain off the walk.
  if (kind !== 'c') stone(b, () => b.box(kind === 'a' ? 2.6 : -2.9, walk - 0.45, z + 0.3, 0.34, 0.24, 0.7, STONE, 'fblrtd'))
}
// Steps up to the walk on the city's side, against a stretch.
function steps(b) {
  const { walk, deep, foot } = WALL, n = b.fine ? 15 : b.level ? 5 : 1, w = 1.5, z0 = -deep / 2 - w, a = -3.4, run = 6.4
  if (!b.level) { b.tri([a, 0, z0], [a + run, walk, z0], [a + run, 0, z0], BRICK); b.quad([a, 0, z0], [a, 0, z0 + w], [a + run, walk, z0 + w], [a + run, walk, z0], PAVE); return }
  for (let i = 0; i < n; i++) {
    const x = a + (run * i) / n, X = a + (run * (i + 1)) / n, y = (walk * (i + 1)) / n, was = (walk * i) / n
    b.quad([x, was, z0], [x, was, z0 + w], [x, y, z0 + w], [x, y, z0], dim(PAVE, 0.82)); b.quad([x, y, z0 + w], [X, y, z0 + w], [X, y, z0], [x, y, z0], PAVE)
    brick(b, () => b.quad([X, foot, z0], [x, foot, z0], [x, y, z0], [X, y, z0], b.jit(BRICK, 0.05)))
  }
  brick(b, () => b.quad([a + run, foot, z0], [a + run, walk, z0], [a + run, walk, z0 + w], [a + run, foot, z0 + w], BRICK))
  brick(b, () => b.quad([a, foot, z0], [a, foot, z0 + w], [a, 0, z0 + w], [a, 0, z0], BRICK))
}
// ---- A square tower: a room over the walk, a flat top with battlements, or a low tiled roof behind them.
function tower(b, roof) {
  const { w, back: z0, front: z1, floor, breast: br, top } = TOWER, foot = WALL.foot, L = b.level, x = w / 2, t = 0.5, d = z1 - z0, zm = (z0 + z1) / 2
  const F = front(z1), B = back(z0), l = left(-x), r = right(x), sides = [[F, -x, x], [B, -x, x], [l, z0, z1], [r, -z1, -z0]]
  brick(b, () => { for (const [m, a, c] of sides) courses(b, m, a, c, foot, br, {}) })
  b.quad([-x, floor, z1], [x, floor, z1], [x, floor, z0], [-x, floor, z0], PAVE)
  for (const [m, a, c] of sides) { if (L) breast(b, m, a, c, floor, br, t); merlons(b, m, a, c, br, top, c - a > 6 ? 4 : 3, t) }
  if (roof) {
    const y = br - 0.1, h = 1.9, e = 0.75, X = x - e, Z0 = z0 + e, Z1 = z1 - e, tip = 0.8, ridge = [[-tip, y + h, zm], [tip, y + h, zm]]
    const row = (p, q, s, u, c) => { const n = b.fine ? 8 : 1; for (let i = 0; i < n; i++) { const f = (P, Q, k) => P.map((v, j) => v + (Q[j] - v) * k); b.quad(f(p, q, i / n), f(p, q, (i + 1) / n), f(u, s, (i + 1) / n), f(u, s, i / n), b.level ? b.jit(C.tiles[(i * 2) % 4], 0.06) : c) } }
    row([-X, y, Z1], [X, y, Z1], ridge[1], ridge[0], C.tiles[0]); row([X, y, Z0], [-X, y, Z0], ridge[0], ridge[1], C.tiles[0])
    row([X, y, Z1], [X, y, Z0], ridge[1], ridge[1], C.tiles[2]); row([-X, y, Z0], [-X, y, Z1], ridge[0], ridge[0], C.tiles[2])
    if (L) b.quad([-X, y, Z0], [X, y, Z0], [X, y, Z1], [-X, y, Z1], P.oak)
  }
  if (!L) return void window_(b, F, 0, 7.1, 1, 1.7)
  stone(b, () => { for (const [m, a, c] of sides) { bar(b, m, a, c, 6.25, 6.45, 0.12, STONE, false); if (L === 2) bar(b, m, a, c, floor - 0.1, floor + 0.1, 0.12, STONE, false) } bar(b, F, -x, x, foot, 0.55, 0.16, [0.84, 0.8, 0.74]) })
  for (const u of [-1.6, 1.6]) window_(b, F, u, 7.1, 0.8, 1.6, 0.9)
  window_(b, B, 0, 7.1, 0.8, 1.6); window_(b, l, z1 - 1.1, 7.1, 0.7, 1.5); window_(b, r, -z1 + 1.1, 7.1, 0.7, 1.5)
  for (const [m, u] of [[l, 0], [r, 0]]) b.quad(m(u - 0.55, WALL.walk, 0.04), m(u + 0.55, WALL.walk, 0.04), m(u + 0.55, WALL.walk + 0.001 + 0.9, 0.04), m(u - 0.55, WALL.walk + 0.9, 0.04), HOLE)
  if (L === 2) { putlogs(b, F, -x, x, [1.8, 3.4, 5]); putlogs(b, l, z0 + 2, z1, [2.4, 4.4]); putlogs(b, r, -z1, -z0 - 2, [2.4, 4.4]); b.quad([-1.5, 0.3, z1 + 0.03], [-0.55, 0.3, z1 + 0.03], [-0.55, 1.1, z1 + 0.03], [-1.5, 1.1, z1 + 0.03], P.tufaDark) }
}

// ---- The gates: a middle with the arch, and a tower on each of the game's piers (or none). kit-wall.js puts them together.
// o: { top, wins: windows over the arch, face: 'brick' | 'stone', wide: it covers the piers too, attic, columns, bull }
function gate(b, o) {
  const G = GATE, L = b.level, foot = WALL.foot, R = G.half, z0 = -2.2, z1 = 2, crown = G.spring + R, ring = o.ring ?? 0.85, top = o.top, br = top - 0.85
  const walk = br - 0.75, n = L === 2 ? 13 : L ? 7 : 5, edge = (v) => (v <= G.spring ? R : v >= crown ? 0 : sqrt(max(0, R * R - (v - G.spring) ** 2)))
  const paint = o.face === 'stone' ? stone : brick, out = o.wide ? G.out : G.in + 0.3
  const arc = (i, q = 0) => [cos((pi * i) / n) * (R + q), G.spring + sin((pi * i) / n) * (R + q)]
  for (const [m, side] of [[front(z1), 1], [back(z0), -1]]) {
    // The face round the opening: in strips over the arch, whole courses above and beside it.
    const opts = o.face === 'stone' ? { high: 0.7, long: 1.5, vary: 0.05, tone: STONE } : {}
    paint(b, () => {
      if (out > R + 0.4) for (const s of [-1, 1]) courses(b, m, s > 0 ? R : -out, s > 0 ? out : -R, foot, crown + ring, opts)
      else for (const s of [-1, 1]) courses(b, m, s > 0 ? R : -out, s > 0 ? out : -R, foot, crown + ring, { ...opts, long: 9 })
      for (let i = 0; i < n; i++) { const p = arc(i), q = arc(i + 1), c = L ? b.jit(opts.tone || BRICK, 0.04) : BRICK, m1 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; b.quad(m(p[0], p[1]), m(p[0], crown + ring), m(q[0], crown + ring), m(q[0], q[1]), c) }
      courses(b, m, -out, out, crown + ring, br, opts)
    })
    // The ring of dressed stone, and the piers' own corner stones.
    stone(b, () => {
      for (let i = 0; i < n; i++) {
        const key = i === (n - 1) / 2, h = key ? 0.24 : 0.12, q = ring + (key ? 0.25 : 0), c = L ? b.jit(i % 2 ? [1.04, 1.02, 0.97] : [0.92, 0.89, 0.84], 0.04) : STONE, p = [arc(i), arc(i, q), arc(i + 1, q), arc(i + 1)]
        b.quad(...p.map((e) => m(e[0], e[1], h)), c)
        if (!L) continue
        b.quad(m(...p[1], h), m(...p[1], 0), m(...p[2], 0), m(...p[2], h), c)
        b.quad(m(...p[0], 0), m(...p[0], h), m(...p[3], h), m(...p[3], 0), dim(c, 0.75))
        if (key) b.quad(m(...p[0], 0), m(...p[1], 0), m(...p[1], h), m(...p[0], h), dim(c, 0.85)), b.quad(m(...p[3], h), m(...p[2], h), m(...p[2], 0), m(...p[3], 0), dim(c, 0.85))
      }
      if (L) for (const s of [-1, 1]) { const a = s > 0 ? R : -R - ring, c = a + ring, k = L === 2 ? 5 : 1; for (let j = 0; j < k; j++) { const y = foot + ((G.spring - foot) * j) / k, w = j % 2 ? 0.25 : 0; bar(b, m, s > 0 ? a : a - w, s > 0 ? c + w : c, y + (j ? 0.03 : 0), foot + ((G.spring - foot) * (j + 1)) / k, 0.12, b.jit(STONE, 0.05), true) } }
      if (L) for (const s of [-1, 1]) bar(b, m, s > 0 ? R - 0.02 : -R - ring - 0.12, s > 0 ? R + ring + 0.12 : -R + 0.02, G.spring - 0.02, G.spring + 0.24, 0.24, [1.06, 1.04, 0.98])
      if (L) bar(b, m, -out, out, (o.wins ? 9.0 : br - 0.65), (o.wins ? 9.22 : br - 0.42), 0.16, STONE, false)
    })
    const ws = o.wins || 0
    for (let i = 0; i < ws; i++) window_(b, m, (i - (ws - 1) / 2) * (ws > 3 ? 1.95 : 2.9), 9.4, ws > 3 ? 1 : 1.35, 1.55, side > 0 && i % 2 ? 0.8 : 0)
    if (o.columns) for (const s of [-1, 1]) aedicule(b, m, s * 8)
    if (o.attic) attic(b, m, out, o)
    if (o.bull && side > 0 && L === 2) stone(b, () => b.at(0, crown + ring * 0.35, z1 + 0.32, () => { b.blob(0, 0, 0, 0.34, 0.46, 0.26, STONE, 6); for (const s of [-1, 1]) b.limb([s * 0.2, 0.3, 0], [s * 0.62, 0.62, 0.1], 0.09, 0.02, STONE, 4) }))
    merlons(b, m, -out, out, br, top, round(out * 0.55), 0.55, o.face === 'stone' ? [1.0, 0.96, 0.9] : BRICK)
    if (L) breast(b, m, -out, out, walk, br, 0.55)
  }
  // Under the arch: both sides and the vault, closed from below; the leaves stand open against the sides.
  const step = L === 2 ? 3 : 1
  for (let k = 0; k < step; k++) {
    const p = z0 + ((z1 - z0) * k) / step, q = z0 + ((z1 - z0) * (k + 1)) / step
    stone(b, () => { for (let i = 0; i < n; i++) { const e = arc(i), f = arc(i + 1); b.quad([e[0], e[1], q], [f[0], f[1], q], [f[0], f[1], p], [e[0], e[1], p], L ? b.jit((i + k) % 2 ? [0.92, 0.88, 0.8] : [0.84, 0.8, 0.73], 0.05) : [0.8, 0.77, 0.7]) } })
  }
  stone(b, () => { for (const [m, a, c] of [[right(-R), -z1, -z0], [left(R), z0, z1]]) courses(b, m, a, c, foot, G.spring, { high: 0.75, long: 1.5, tone: [0.9, 0.87, 0.8] }) })
  if (L) for (const s of [-1, 1]) b.at(s * (R - 0.06), 0, 0.15, () => { b.box(0, 0.06, 0, 0.1, G.spring + 1.3, 1.9, P.oak, 'fblrtd'); if (L === 2) for (const y of [0.5, 1.6, 2.7]) b.box(-s * 0.07, y, 0, 0.05, 0.14, 1.9, P.iron, 'fblrtd') })
  b.quad([-out, walk, z1], [out, walk, z1], [out, walk, z0], [-out, walk, z0], PAVE)
  if (o.wide) for (const [m, a, c] of [[left(-out), z0, z1], [right(out), -z1, -z0]]) paint(b, () => courses(b, m, a, c, foot, br, { mid: 1, long: 9 }))
  if (L === 2) for (const s of [-1, 1]) wallLamp(b, s * (R - 0.35), 2.9, z1 + 0.12)
}
// One tower of a gate, for the game's own pier: round to the outside, or square. high: its top, base: its dressed foot.
function flank(b, kind, o) {
  const G = GATE, L = b.level, foot = WALL.foot, w = G.out - G.in, r = w / 2, high = o.high, br = high - 0.9, floor = br - 0.7, zc = G.front - r, base = o.base ?? 0.6
  const n = kind === 'round' ? (L === 2 ? 7 : L ? 5 : 3) : 1
  // Its outline from the back left corner round the front to the back right one.
  const line = kind === 'round' ? [[-r, G.back], ...Array.from({ length: n + 1 }, (_, i) => { const a = pi - (pi * i) / n; return [cos(a) * r, zc + sin(a) * r] }), [r, G.back]] : [[-r, G.back], [-r, G.front], [r, G.front], [r, G.back]]
  {
    const sides = line.map((p, i) => [p, line[(i + 1) % line.length]])
    for (const [p, q] of sides) {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l, m = (u, v, h = 0) => [p[0] + dx * u - dz * h, v, p[1] + dz * u + dx * h]
      if (base > 1) { stone(b, () => courses(b, m, 0, l, foot, base, { high: 0.72, long: 1.5, tone: STONE, mid: 1 })); brick(b, () => courses(b, m, 0, l, base, br, { high: 0.95 })) } else brick(b, () => courses(b, m, 0, l, foot, br, { high: 0.95 }))
      if (L) stone(b, () => { bar(b, m, 0, l, 7.9, 8.1, 0.12, STONE, false); if (L === 2) bar(b, m, 0, l, base - 0.05, base + 0.2, 0.14, STONE, false), bar(b, m, 0, l, floor - 0.1, floor + 0.1, 0.12, STONE, false) })
      if (L === 2) breast(b, m, 0, l, floor, br, 0.45)
      merlons(b, m, 0, l, br, high, max(1, round(l / 1.75)), 0.45, BRICK, l > 1.2)
      if (L === 2 && l > 3) putlogs(b, m, 0, l, [2.6, 4.4, 6.2])
    }
    b.quad(...[[-r, G.back], [-r, zc], [r, zc], [r, G.back]].map(([u, v]) => [u, floor, v]), PAVE)
    if (kind === 'round') for (let i = 1; i < n; i++) b.tri([line[1][0], floor, line[1][1]], [line[i + 1][0], floor, line[i + 1][1]], [line[i + 2][0], floor, line[i + 2][1]], PAVE)
    else b.quad([-r, floor, zc], [-r, floor, G.front], [r, floor, G.front], [r, floor, zc], PAVE)
    // Round-headed windows of the room at the walk's height, and of one over it where the tower is high.
    const rows = high > 12.4 ? [5.2, 8.7] : [8.5 > floor - 1.7 ? floor - 1.9 : 8.5]
    const facet = (k) => { const t = (k + 0.5) * (pi / n), q = r * cos(pi / (2 * n)); return [t, q] } // (0: at the left end)
    for (const v of rows) {
      if (kind === 'square') { for (const u of [-1.1, 1.1]) window_(b, front(G.front), u, v, 0.8, 1.45, u > 0 ? 0.8 : 0); continue }
      const mid = (n - 1) / 2
      for (const k of L === 2 ? [mid - 2, mid, mid + 2] : [mid]) { const [t, q] = facet(k); b.at(0, 0, zc, () => window_(b, front(q), 0, v, 0.8, 1.45, k === mid ? 0.8 : 0), t - pi / 2) }
    }
    if (L) window_(b, back(G.back), 0, rows.at(-1), 0.8, 1.45)
  }
}
// The Porta Praenestina's piers: a window between two half columns under a pediment, all in rough-dressed travertine.
function aedicule(b, m, u) {
  if (!b.level) return void b.quad(m(u - 0.8, 3, 0.04), m(u + 0.8, 3, 0.04), m(u + 0.8, 6, 0.04), m(u - 0.8, 6, 0.04), HOLE)
  b.quad(m(u - 0.75, 2.6, 0.03), m(u + 0.75, 2.6, 0.03), m(u + 0.75, 6, 0.03), m(u - 0.75, 6, 0.03), HOLE)
  stone(b, () => {
    bar(b, m, u - 1.7, u + 1.7, 2.2, 2.6, 0.5, STONE)
    for (const s of [-1, 1]) { const k = b.fine ? 6 : 1; for (let i = 0; i < k; i++) { const w = b.fine && i % 2 ? 0.27 : 0.33; bar(b, m, u + s * 1.2 - w, u + s * 1.2 + w, 2.6 + (3.4 * i) / k, 2.6 + (3.4 * (i + 1)) / k, 0.36, b.jit(STONE, 0.04)) } }
    bar(b, m, u - 1.75, u + 1.75, 6, 6.45, 0.5, STONE)
    const A = m(u - 1.85, 6.45, 0.5), B = m(u + 1.85, 6.45, 0.5), T = m(u, 7.3, 0.5), a = m(u - 1.85, 6.45, 0), c = m(u + 1.85, 6.45, 0), t = m(u, 7.3, 0)
    b.tri(A, B, T, STONE); b.quad(A, T, t, a, STONE); b.quad(T, B, c, t, STONE)
  })
}
// The channels of the aqueduct over the arch: bands between mouldings.
function attic(b, m, out, o) {
  stone(b, () => { for (const y of o.attic) bar(b, m, -out, out, y, y + 0.3, b.level ? 0.28 : 0.1, [1.06, 1.03, 0.96], false) })
  if (b.level === 2) for (let i = 0; i < o.attic.length - 1; i++) { const lo = o.attic[i] + 0.3, hi = o.attic[i + 1]; b.quad(m(-out + 1, lo + 0.18, 0.03), m(out - 1, lo + 0.18, 0.03), m(out - 1, hi - 0.18, 0.03), m(-out + 1, hi - 0.18, 0.03), dim(P.travertine, 0.86)) }
}
const middles = {
  five: { top: 12, wins: 5, face: 'stone', ring: 1 },
  three: { top: 11.9, wins: 3, face: 'brick', ring: 0.85 },
  plain: { top: 10.6, wins: 0, face: 'brick', ring: 0.8 },
  postern: { top: 9.9, wins: 0, face: 'brick', ring: 0.7, wide: true },
  aqueduct: { top: 12.2, wins: 0, face: 'stone', ring: 0.9, attic: [9.1, 10.8], bull: true },
  claudian: { top: 14.2, wins: 0, face: 'stone', ring: 1, attic: [8.9, 10.4, 11.9, 13], columns: true, wide: true },
}
const flanks = { dressed: ['round', { high: 13.6, base: 3.4 }], round: ['round', { high: 12.6 }], square: ['square', { high: 12.4 }] }
const piece = (w, d, h, draw) => ({ w, d, h, ground: 0.35, draw })
export default {
  id: 'kit-wall', kind: 'street', name: 'The Aurelian wall', sub: 'Begun by the emperor Aurelian in AD 271',
  pieces: {
    'wall-a': piece(8, 4, 8, (b) => stretch(b, 'a')), 'wall-b': piece(8, 4, 8, (b) => stretch(b, 'b')), 'wall-c': piece(8, 4, 8, (b) => stretch(b, 'c')),
    'wall-half': piece(4, 4, 8, (b) => stretch(b, 'c', 4)),
    'wall-steps': piece(7, 2, 6, steps), 'wall-tower': piece(6.6, 5.2, 11.6, (b) => tower(b, false)), 'wall-roofed': piece(6.6, 5.2, 12.5, (b) => tower(b, true)),
    ...Object.fromEntries(Object.entries(middles).map(([k, o]) => ['wall-gate-' + k, piece(o.wide ? 21 : 11.6, 4.4, o.top, (b) => gate(b, o))])),
    ...Object.fromEntries(Object.entries(flanks).map(([k, [kind, o]]) => ['wall-flank-' + k, piece(5, 5.5, o.high, (b) => flank(b, kind, o))])),
  },
}
