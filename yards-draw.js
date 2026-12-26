// How the pieces yards.js chooses are drawn. No three.js: the streaming worker (stream-worker.js) uses it too.
import { stamped, GROUND } from './yards-models.js'
const hash = (i, j, k = 0) => {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1442695041)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
const own = (y) => (k) => hash(Math.round(y.x * 10), Math.round(y.z * 10), k)
// The kinds that are made once and stamped (yards-models.js). far: as seen from 150 m and more.
export const STAMPED = ['stall', 'shed', 'cart', 'timber', 'line', 'jars', 'bed', 'logs']
export function stampYard(y, stamp, far = false) {
  const [m, side, paints] = stamped(y.kind, own(y), far)
  stamp(m, y.x, GROUND, y.z, y.yaw, side, paints)
}
// Drawing: each piece in its own frame. `put` places a part at (u, y, v) of the piece.
export function drawYard(y, kit) {
  if (STAMPED.includes(y.kind)) return stampYard(y, kit.stamp)
  const { box, cyl, rock, prism } = kit
  const c = Math.cos(y.yaw),
    s = Math.sin(y.yaw),
    X = (u, v) => y.x + u * c + v * s,
    Z = (u, v) => y.z - u * s + v * c
  const B = (u, h, v, w, t, d, col, roll = 0, turn = 0, tip = 0) => box(X(u, v), h, Z(u, v), w, t, d, col, roll, y.yaw + turn, tip)
  const C = (u, h, v, r, l, col, n = 7, k = 1) => cyl(X(u, v), h, Z(u, v), r, l, col, n, k)
  const R = (u, h, v, a, b, d, col) => rock(X(u, v), h, Z(u, v), a, b, d, col)
  const n = own(y)
  const oak = 0x7d5638,
    pale = 0x9a7650,
    tufa = [0xb8aa86, 0xa89a78, 0xc3b692]
  switch (y.kind) {
    case 'garden': {
      const { w, d } = y
      for (const [u, v, a, b] of [[0, -d / 2, w, 0.36], [-w / 2, 0, 0.36, d], [w / 2, 0, 0.36, d]]) B(u, 0.26, v, a, 0.62, b, tufa[(n(1) * 3) | 0])
      B(-w / 2, 0.62, -d / 2, 0.6, 0.24, 0.6, tufa[2])
      B(w / 2, 0.62, -d / 2, 0.6, 0.24, 0.6, tufa[2])
      if (kit.grown) break // (the bigger city's beds: plants.js)
      const crop = (n(2) * 4) | 0
      for (let i = 0; i < 4; i++) {
        const u = (i - 1.5) * 1.6
        B(u, -0.02, 0.1, 1, 0.2, d - 1.3, 0x7c5a3e)
        for (let j = 0; j < 5; j++) {
          const v = (j - 2) * 0.86 + 0.1,
            k = n(10 + i * 5 + j)
          if (k < 0.16) continue
          if (crop === 0) R(u, 0.2, v, 0.28 + k * 0.1, 0.24, 0.28, 0x7f9c4e)
          else if (crop === 1) prism(X(u, v), 0.05, Z(u, v), 0.34, 0.5 + k * 0.35, 0.3, 0x5f8040, k * 3)
          else if (crop === 2) R(u, 0.18, v, 0.24, 0.2, 0.24, k > 0.6 ? 0xb8453a : 0x6f9048)
          else prism(X(u, v), 0.05, Z(u, v), 0.24, 0.9 + k * 0.4, 0.24, 0x8aa257, k * 3)
        }
      }
      break
    }
    case 'well':
      C(0, 0.4, 0, 0.85, 0.84, tufa[0], 10)
      C(0, 0.84, 0, 0.92, 0.1, tufa[2], 10)
      C(0, 0.9, 0, 0.6, 0.02, 0x23414a, 10)
      for (const u of [-0.75, 0.75]) B(u, 1.3, 0, 0.13, 1.5, 0.13, oak)
      B(0, 2.02, 0, 1.9, 0.14, 0.14, oak)
      B(0, 1.65, 0, 0.03, 0.7, 0.03, 0xd8c49a)
      C(0, 1.2, 0, 0.17, 0.28, 0x8a6040, 8, 1.2)
      break
    case 'weeds':
      if (kit.sprout) {
        kit.sprout('weeds', y.x, -0.02, y.z, 1.05, y.yaw)
        if (n(20) < 0.5) R(0.5, 0.06, 0.3, 0.3, 0.2, 0.26, 0xa5977c)
        break
      }
      for (let i = 0; i < 7; i++) {
        const a = n(i) * 6.3,
          r = n(i + 9) * 1.4
        prism(X(Math.cos(a) * r, Math.sin(a) * r), -0.05, Z(Math.cos(a) * r, Math.sin(a) * r), 0.3 + n(i + 3) * 0.3, 0.3 + n(i + 5) * 0.45, 0.3, [0x8c9a4c, 0xa3a75a, 0x748742, 0xb8ab62][i % 4], a)
      }
      if (n(20) < 0.5) R(0.5, 0.06, 0.3, 0.3, 0.2, 0.26, 0xa5977c)
      break
  }
}
// A worn strip on the ground, in short lengths that follow the slope, its edges uneven.
export function drawPath([a, b, w], { box }) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = Math.max(1, Math.round(l / 2.2)),
    yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0])
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      k = hash(Math.round(a[0] * 7) + i, Math.round(a[1] * 7), 3),
      o = (k - 0.5) * 0.16
    box(a[0] + (b[0] - a[0]) * t - Math.sin(yaw) * o * -1, -0.075, a[1] + (b[1] - a[1]) * t + Math.cos(yaw) * o, l / n + 0.35, 0.09, w * (0.93 + k * 0.14), 0xdcc197, 0, yaw + (k - 0.5) * 0.05)
  }
}
