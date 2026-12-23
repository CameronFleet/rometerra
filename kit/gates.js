// Gates of the old city wall: heavy courses of squared tufa and one wide, flat arch over the street. Runs in Node only.
// All sizes come in as named numbers (D in the gate's plan). The arch is part of a circle, so a wide street needs no towering gate.
//   D: { r: half the opening, spring, rise, ring, z0, z1: back and front face, xl, xr: the two ends (xl < 0), top, course, block }
import { faceTo } from './forum.js'
import { dim } from './parts.js'
import { arcOf } from '../gallery/plan/gates.js'
const { abs, max, round, PI: pi } = Math
export const TUFA = { grey: 0x9a8b6f, yellow: 0xc09a5c, red: 0xa87352, travertine: 0xd9c8a2 }
export { arcOf } from '../gallery/plan/gates.js'
export const faces = (D) => [[faceTo(0, D.z1), D.xl, D.xr], [faceTo(0, D.z0, pi), -D.xr, -D.xl]] // front and back: map, left end, right end
// One face, course by course, the blocks cut to the ring's curve.
function face(b, D, m, x0, x1, tones) {
  const L = b.level, A = arcOf(D), foot = 0, n = L === 2 ? round(D.top / D.course) : L ? 5 : 0
  if (!L) {
    for (const [a, c] of [[x0, -D.r], [D.r, x1]]) b.quad(m(a, 0, 0), m(c, 0, 0), m(c, D.top, 0), m(a, D.top, 0), tones[0])
    for (let i = 0; i < 6; i++) { const p = A.at(-1 + i / 3), q = A.at(-1 + (i + 1) / 3); b.quad(m(p[0], p[1], 0), m(q[0], q[1], 0), m(q[0], D.top, 0), m(p[0], D.top, 0), tones[0]) }
    return
  }
  const e = (v) => (v <= D.spring ? D.r : A.half(v, D.ring * 0.96)), crown = D.spring + D.rise + D.ring * 0.96
  for (let j = 0; j < n; j++) {
    const v0 = foot + ((D.top - foot) * j) / n, v1 = foot + ((D.top - foot) * (j + 1)) / n, long = (j % 2 ? 0.8 : 1.1) * D.block
    for (const [a, c, s] of v0 >= crown ? [[x0, x1, 0]] : [[x0, -1, -1], [1, x1, 1]]) {
      const at = (t, v) => { const p = s > 0 ? e(v) : a, q = s < 0 ? -e(v) : c; return p + (q - p) * t }, w = abs(at(1, v0) - at(0, v0)), k = max(1, round(w / long)), g = L === 2 ? 0.035 : 0
      if (g) b.quad(m(at(0, v0), v0, -0.03), m(at(1, v0), v0, -0.03), m(at(1, v1), v1, -0.03), m(at(0, v1), v1, -0.03), dim(tones[0], 0.55))
      for (let i = 0; i < k; i++) { const f = i ? g / w : 0, h = g / w, t0 = i / k + f, t1 = (i + 1) / k - (i < k - 1 ? h : 0); b.quad(m(at(t0, v0), v0 + g, 0), m(at(t1, v0), v0 + g, 0), m(at(t1, v1), v1, 0), m(at(t0, v1), v1, 0), b.jit(tones[(i * 2 + j) % 5 === 1 ? 1 : 0], 0.06)) }
    }
  }
}
// Piers, arch, ring, passage, both ends and the top. tones: [stone, now and then], ring: its two stones.
export function wideGate(b, D, { tones = [TUFA.grey, TUFA.yellow], ring = [TUFA.travertine, TUFA.yellow], n = 15 } = {}) {
  const L = b.level, A = arcOf(D), deep = D.z1 - D.z0, mid = (D.z0 + D.z1) / 2
  for (const [m, x0, x1] of faces(D)) {
    face(b, D, m, x0, x1, tones)
    const k = L === 2 ? n : L ? 9 : 6, out = L ? 0.1 : 0.05
    for (let i = 0; i < k; i++) {
      const t = -1 + (2 * i) / k, u = -1 + (2 * (i + 1)) / k, key = L === 2 && i === (k - 1) / 2, q = D.ring + (key ? 0.18 : 0), h = out + (key ? 0.06 : 0), c = b.jit(ring[i % 2], L ? 0.05 : 0), [p0, p1, o0, o1] = [A.at(t), A.at(u), A.at(t, q), A.at(u, q)], P = (p, d) => m(p[0], p[1], d)
      b.quad(P(p0, h), P(p1, h), P(o1, h), P(o0, h), c)
      if (L) b.quad(P(o0, h), P(o1, h), P(o1, -0.02), P(o0, -0.02), dim(c, 0.9))
      if (L) b.quad(P(p0, 0), P(p1, 0), P(p1, h), P(p0, h), dim(c, 0.7))
      if (key) for (const [p, o, s] of [[p0, o0, 1], [p1, o1, -1]]) { const w = [P(p, 0), P(p, h), P(o, h), P(o, 0)]; b.quad(...(s > 0 ? w : w.reverse()), dim(c, 0.8)) }
    }
  }
  const k = L === 2 ? 12 : 6
  for (let i = 0; i < k; i++) { const p = A.at(1 - (2 * i) / k), q = A.at(1 - (2 * (i + 1)) / k); b.quad([p[0], p[1], D.z1], [q[0], q[1], D.z1], [q[0], q[1], D.z0], [p[0], p[1], D.z0], b.jit(i % 3 === 1 ? tones[1] : tones[0], L ? 0.07 : 0), 0.82, 0.82, 0.82, 0.82) }
  const side = (x, yaw, high) => {
    const m = faceTo(x, mid, yaw), rows = L === 2 ? round(high / D.course) : 1
    if (rows > 1) b.quad(m(-deep / 2, 0, -0.03), m(deep / 2, 0, -0.03), m(deep / 2, high, -0.03), m(-deep / 2, high, -0.03), dim(tones[0], 0.55))
    for (let j = 0; j < rows; j++) for (let i = 0, c = rows > 1 ? 2 + (j % 2) : 1; i < c; i++) { const g = rows > 1 ? 0.035 : 0, u = -deep / 2 + (deep * i) / c, w = u + deep / c; b.quad(m(u + (i ? g : 0), (high * j) / rows + g, 0), m(w, (high * j) / rows + g, 0), m(w, (high * (j + 1)) / rows, 0), m(u + (i ? g : 0), (high * (j + 1)) / rows, 0), b.jit(tones[(i + j) % 5 === 2 ? 1 : 0], L ? 0.06 : 0)) }
  }
  side(-D.r, pi / 2, D.spring), side(D.r, -pi / 2, D.spring), side(D.xl, -pi / 2, D.top), side(D.xr, pi / 2, D.top)
  b.quad([D.xl, D.top, D.z1], [D.xr, D.top, D.z1], [D.xr, D.top, D.z0], [D.xl, D.top, D.z0], dim(tones[0], 0.9))
}
