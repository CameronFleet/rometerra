// The bigger city's terrace walls (city-plan.js walls: { id, pts, foot, top }, the high side on the left as one goes along).
// A height map cannot hold an upright face, so the ground makes its jump just behind the wall's line and the wall covers
// it: its face stands in the ground at the foot, and its level cap reaches back over the bank. That strip is closed to
// walking. Pure: the ground, what is closed and the pieces to draw.
import { PLAN } from './city-plan.js'
export const CAP = 1.8, // metres from the face to the back of the cap
  LONG = 20 // metres: the longest piece (each fades by itself)
const JUMP = 1.5, // the ground goes from foot to top this far behind the face (one step of the height map after it)
  LEVEL = 3.4, // and is level with the top as far back as this, and with the foot as far out
  FOLDS = 0.4 // and all that a little further back under a cliff: its face lies in folds, and grass must not stand before them
export function wallOf({ id, rock = 0, features = [], pts, foot, top, on0 = false, on1 = false }) {
  const segs = []
  let len = 0
  for (let i = 1; i < pts.length; i++) {
    const [x, z] = pts[i - 1], [X, Z] = pts[i], l = Math.hypot(X - x, Z - z)
    if (l < 0.05) continue
    segs.push({ id, rock, x, z, l, s: len, dx: (X - x) / l, dz: (Z - z) / l, f0: foot[i - 1], f1: foot[i], t0: top[i - 1], t1: top[i] })
    len += l
  }
  return { id, rock, len, segs, on0, on1, features } // features: { kind, at, w }: what the plan has in its face, metres along it
}
// Beside a sloping street a wall comes in short level lengths, each a little higher than the last. Where two such lengths
// meet, in line, their heights are made one, so that its top follows the street. A wall that crosses the slope, or one
// that climbs by a real step, keeps its steps.
function follow(list) {
  const ends = new Map()
  const all = list.map((w) => ({ ...w, foot: [...w.foot], top: [...w.top] }))
  for (const w of all) for (const e of [0, w.pts.length - 1]) {
    const [x, z] = w.pts[e], [p, q] = w.pts[e ? e - 1 : 1], l = Math.hypot(p - x, q - z) || 1
    const k = Math.round(x * 2) + ',' + Math.round(z * 2)
    if (!ends.has(k)) ends.set(k, [])
    ends.get(k).push({ w, e, first: !e, dx: (p - x) / l, dz: (q - z) / l, long: l })
  }
  for (const [a, b, ...more] of ends.values()) {
    if (!b || more.length || a.first === b.first || a.w.rock !== b.w.rock || a.dx * b.dx + a.dz * b.dz > -0.8) continue
    const step = Math.abs(a.w.top[a.e] - b.w.top[b.e])
    if (step > 1 || step > 0.25 * Math.min(a.long, b.long)) continue
    for (const f of ['foot', 'top']) a.w[f][a.e] = b.w[f][b.e] = (a.w[f][a.e] + b.w[f][b.e]) / 2
    for (const k of [a, b]) k.w[k.e ? 'on1' : 'on0'] = true // (no end to be seen there)
  }
  return all
}
export const walls = follow(PLAN?.walls || []).map(wallOf)
// Pieces to draw, at most LONG metres each: { x, z (the middle of the face's line), yaw, l, foot, top, dx, dz }
export const wallPieces = walls.flatMap((w) => w.segs.flatMap((q) => {
  const n = Math.ceil(q.l / LONG)
  return Array.from({ length: n }, (_, i) => {
    const a = i / n, b = (i + 1) / n, m = (a + b) / 2
    return { id: w.id, rock: w.rock, x: q.x + q.dx * q.l * m, z: q.z + q.dz * q.l * m, l: q.l / n, dx: q.dx, dz: q.dz, yaw: Math.atan2(-q.dz, q.dx), foot: [q.f0 + (q.f1 - q.f0) * a, q.f0 + (q.f1 - q.f0) * b], top: [q.t0 + (q.t1 - q.t0) * a, q.t0 + (q.t1 - q.t0) * b], first: i === 0 && q === w.segs[0] && !w.on0, last: i === n - 1 && q === w.segs.at(-1) && !w.on1 }
  })
}))
// Metres behind the face (less than nought: in front), how far along, and the heights there; or null when `reach` away.
// Left of the way (dx, dz), seen from above with z running south, is (dz, -dx).
export function byWall(q, x, z, reach = LEVEL) {
  const a = x - q.x, b = z - q.z, t = a * q.dx + b * q.dz, back = a * q.dz - b * q.dx
  if (t < -0.75 || t > q.l + 0.75 || back > reach + (q.rock ? FOLDS : 0) || back < -reach) return null
  const k = Math.max(0, Math.min(1, t / q.l))
  return { back, rock: q.rock, foot: q.f0 + (q.f1 - q.f0) * k, top: q.t0 + (q.t1 - q.t0) * k }
}
// What the ground is there: the foot's height up to the jump, the top's behind it.
export const groundBy = (w) => (w.back <= JUMP + (w.rock ? FOLDS : 0) ? w.foot : w.top)
// Is a place under the wall or its cap? (Nobody walks there.)
export const closedBy = (w) => w.back > -0.5 && w.back < LEVEL - 0.2
