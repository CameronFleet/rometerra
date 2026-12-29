// Round 3 (20 Dec, Cameron: junctions must be "one continuous surface, kerbs that turn the corner, no
// overlapping slabs"). Every place where streets meet gets a junction pad: the convex hull of each street's
// carriageway "mouth" (where it leaves the junction). paving.js lays the pad as one paved surface, stops each
// street's roadway, kerbs and footways at it, and kerbs the pad's corner edges, so the kerb turns the corner.
import { viae } from './viae.js'
import { PLAN } from '../city/city-plan.js'

const REACH = 2.6 // metres

const lineOf = (v) => v.drawn || v.segs
function at(v, s) {
  const segs = lineOf(v)
  let acc = 0
  for (const q of segs) {
    if (s <= acc + q.l) return { x: q.x + q.dx * (s - acc), z: q.z + q.dz * (s - acc), dx: q.dx, dz: q.dz }
    acc += q.l
  }
  const q = segs.at(-1)
  return { x: q.X, z: q.Z, dx: q.dx, dz: q.dz }
}
const lengthOf = (v) => lineOf(v).reduce((s, q) => s + q.l, 0)
function nearestS(v, x, z) {
  let best = null,
    acc = 0
  for (const q of lineOf(v)) {
    const t = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz))
    const d = Math.hypot(q.x + q.dx * t - x, q.z + q.dz * t - z)
    if (!best || d < best.d) best = { d, s: acc + t }
    acc += q.l
  }
  return best
}
const road = (w) => w.carriage / 2 + w.kerb
function inRoadway(w, x, z, pad = 0) {
  for (const q of lineOf(w)) {
    const t = (x - q.x) * q.dx + (z - q.z) * q.dz
    if (t < -pad || t > q.l + pad) continue
    if (Math.abs((x - q.x) * -q.dz + (z - q.z) * q.dx) <= road(w) + pad) return q
  }
  return null
}
// The piece of a street that passes within REACH of a point beside it.
function beside(w, x, z) {
  let best = null, least = road(w) + REACH
  for (const q of lineOf(w)) {
    const t = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz)), d = Math.hypot(q.x + q.dx * t - x, q.z + q.dz * t - z)
    if (d < least) (least = d), (best = q)
  }
  return best
}
// Convex hull (counter-clockwise in x/z as seen from above with +z down the screen does not matter: we only
// need a consistent winding), Andrew's monotone chain.
function hull(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1])
  if (p.length < 3) return p
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lo = [],
    up = []
  for (const q of p) {
    while (lo.length >= 2 && cross(lo.at(-2), lo.at(-1), q) <= 1e-9) lo.pop()
    lo.push(q)
  }
  for (const q of p.slice().reverse()) {
    while (up.length >= 2 && cross(up.at(-2), up.at(-1), q) <= 1e-9) up.pop()
    up.push(q)
  }
  return lo.slice(0, -1).concat(up.slice(0, -1))
}

function build() {
  // 1. Where two streets' roadways overlap (not running along each other: those are hidden, viae.hidden).
  // (Only streets whose bounds touch are compared: the bigger city has 600.)
  const box = new Map(viae.map((v) => {
    const L = lineOf(v), xs = L.flatMap((q) => [q.x, q.X]), zs = L.flatMap((q) => [q.z, q.Z]), r = road(v) + (PLAN ? REACH : 0)
    return [v, [Math.min(...xs) - r, Math.max(...xs) + r, Math.min(...zs) - r, Math.max(...zs) + r]]
  }))
  const meets = []
  for (const v of viae) {
    const L = lengthOf(v), a = box.get(v)
    const others = viae.filter((w) => { const b = box.get(w); return w !== v && a[0] <= b[1] && a[1] >= b[0] && a[2] <= b[3] && a[3] >= b[2] })
    for (let s = 0; s <= L; s = PLAN && s < L && s + 1 > L ? L : s + 1) {
      const p = at(v, s)
      for (const w of others) {
        const b = box.get(w)
        if (p.x < b[0] || p.x > b[1] || p.z < b[2] || p.z > b[3]) continue
        // (A street that stops a step short of the other's kerb was meant to reach it: the other's line was rounded off
        // at a corner, or the plan drew it to the footway. Without a pad there, footways and kerbs would run across each other.)
        const q = inRoadway(w, p.x, p.z) || (PLAN && !v.stairs && !w.stairs && (s < 1 || s > L - 1) && beside(w, p.x, p.z))
        if (!q) continue
        if (Math.abs(q.dx * p.dx + q.dz * p.dz) > 0.97) continue
        meets.push({ x: p.x, z: p.z, v, w })
      }
    }
  }
  // 2. Group them into junctions (within 14 m of each other).
  const groups = []
  for (const m of meets) {
    let g = groups.find((g) => Math.hypot(g.x - m.x, g.z - m.z) < 14)
    if (!g) groups.push((g = { x: m.x, z: m.z, n: 0, sx: 0, sz: 0, roads: new Set(), at: [] }))
    g.sx += m.x
    g.sz += m.z
    g.n++
    g.x = g.sx / g.n
    g.z = g.sz / g.n
    g.at.push(m)
    g.roads.add(m.v)
    g.roads.add(m.w)
  }
  for (let i = 0; i < groups.length; i++)
    for (let j = groups.length - 1; j > i; j--)
      if (Math.hypot(groups[i].x - groups[j].x, groups[i].z - groups[j].z) < 14) {
        const a = groups[i],
          b = groups.splice(j, 1)[0]
        a.sx += b.sx
        a.sz += b.sz
        a.n += b.n
        a.x = a.sx / a.n
        a.z = a.sz / a.n
        for (const r of b.roads) a.roads.add(r)
        a.at.push(...b.at)
      }
  // 3. Each street's mouths, and the pad.
  const out = []
  for (const g of groups) {
    g.far = new Map() // (how far along a street its mouth lies at the least)
    let j = padOf(g)
    // Two that meet at a sharp angle part late: the surface goes on to where their roadways lie clear of each other, or the
    // kerb of the one would run across the other.
    const open = (j) => g.at.filter((m) => !m.v.stairs && !m.w.stairs && !holds(j, m.x, m.z, 0.4))
    for (let i = 0, left = PLAN && j ? open(j) : []; left.length && i < 3; i++) {
      for (const m of left) for (const v of [m.v, m.w]) g.far.set(v, Math.min(22, Math.max(g.far.get(v) || 0, Math.abs(nearestS(v, m.x, m.z).s - nearestS(v, g.x, g.z).s) + 1.5)))
      const more = padOf(g), still = more && open(more)
      if (!more || still.length >= left.length) break
      j = more
      left = still
    }
    if (j) out.push(j)
  }
  return out
}
function padOf(g) {
  const roads = [...g.roads]
  const mouths = [],
    ends = []
  for (const v of roads) {
    const L = lengthOf(v)
    const n0 = nearestS(v, g.x, g.z)
    const p0 = at(v, n0.s)
    let D = 0
    for (const w of roads) {
      if (w === v) continue
      const nw = nearestS(w, g.x, g.z)
      const pw = at(w, nw.s)
      const sin = Math.abs(p0.dx * pw.dz - p0.dz * pw.dx)
      D = Math.max(D, Math.min(26, (road(w) + 1) / Math.max(0.4, sin) + n0.d * 0.5))
    }
    D = Math.max(D, road(v) + 1, g.far.get(v) || 0)
    for (const sg of [-1, 1]) {
      const s = n0.s + sg * D
      if (s < -0.5 || s > L + 0.5) {
        // The street ends in the junction on this side: its end's corners belong to the pad too.
        const e = at(v, sg > 0 ? L : 0)
        ends.push([e.x - e.dz * (v.carriage / 2), e.z + e.dx * (v.carriage / 2)], [e.x + e.dz * (v.carriage / 2), e.z - e.dx * (v.carriage / 2)])
        continue
      }
      const m = at(v, Math.max(0, Math.min(L, s)))
      // Lateral normal and the outward direction (away from the junction).
      mouths.push({ v, x: m.x, z: m.z, fx: m.dx * sg, fz: m.dz * sg, nx: -m.dz, nz: m.dx, c: v.carriage / 2, s })
    }
  }
  if (mouths.length < 2) return null
  const pts = []
  mouths.forEach((m, i) => {
    for (const sg of [-1, 1]) pts.push([m.x + m.nx * m.c * sg, m.z + m.nz * m.c * sg, i])
  })
  ends.forEach(([x, z], i) => pts.push([x, z, 'end' + i]))
  const H = hull(pts)
  if (H.length < 3) return null
  // Winding: make it counter-clockwise (positive area).
  let area = 0
  for (let i = 0; i < H.length; i++) {
    const a = H[i],
      b = H[(i + 1) % H.length]
    area += a[0] * b[1] - b[0] * a[1]
  }
  if (area < 0) H.reverse()
  // An edge is a mouth when both its ends belong to the same mouth.
  const edges = H.map((a, i) => {
    const b = H[(i + 1) % H.length]
    return { a, b, mouth: a[2] === b[2] }
  })
  let minX = Infinity,
    maxX = -Infinity,
    minZ = Infinity,
    maxZ = -Infinity
  for (const [x, z] of H) {
    minX = Math.min(minX, x)
    maxX = Math.max(maxX, x)
    minZ = Math.min(minZ, z)
    maxZ = Math.max(maxZ, z)
  }
  const top = roads.reduce((a, b) => (b.carriage > a.carriage ? b : a))
  return {
    x: g.x,
    z: g.z,
    roads,
    mouths,
    hull: H.map(([x, z]) => [x, z]),
    edges,
    box: [minX, maxX, minZ, maxZ],
    slabbed: roads.some((v) => v.slabbed),
    kerb: Math.max(...roads.map((v) => v.kerb)),
    side: Math.max(...roads.map((v) => (v.slabbed ? v.side : 0))),
    top,
  }
}
export const junctions = build()
// The pads by 32 m square, each square's in their own order.
const NEAR = 6,
  squares = new Map()
for (const j of junctions)
  for (let a = Math.floor((j.box[0] - NEAR) / 32); a <= Math.floor((j.box[1] + NEAR) / 32); a++)
    for (let b = Math.floor((j.box[2] - NEAR) / 32); b <= Math.floor((j.box[3] + NEAR) / 32); b++) {
      const k = a * 65536 + b
      if (!squares.has(k)) squares.set(k, [])
      squares.get(k).push(j)
    }

// The pad whose hull (grown by `grow` metres) contains (x, z), if any.
export function padAt(x, z, grow = 0) {
  for (const j of grow > NEAR ? junctions : squares.get(Math.floor(x / 32) * 65536 + Math.floor(z / 32)) || []) {
    if (holds(j, x, z, grow)) return j
  }
  return null
}
function holds(j, x, z, grow) {
  const [a, b, c, d] = j.box, H = j.hull
  if (x < a - grow || x > b + grow || z < c - grow || z > d + grow) return false
  for (let i = 0; i < H.length; i++) {
    const [ax, az] = H[i],
      [bx, bz] = H[(i + 1) % H.length]
    const ex = bx - ax,
      ez = bz - az,
      l = Math.hypot(ex, ez) || 1
    // Counter-clockwise: inside is to the left; signed distance to the left of the edge.
    if ((ex * (z - az) - ez * (x - ax)) / l < -grow) return false
  }
  return true
}
