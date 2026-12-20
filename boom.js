// Round 13: street camera collision and occluder fades.
// Buildings are boxes in an 8 m spatial hash (no meshes, no raycasts), so the
// per-frame cost is a handful of slab tests along the camera boom.
const SIZE = 8
const cellOf = (v) => Math.floor(v / SIZE)
const keyOf = (i, j) => i * 4096 + j

// list: [{ x, z, w, d, h, yaw?, base?, ref? }] footprints, h above base. A footprint turned by yaw (M2-W11:
// houses face their streets) keeps its bounds in its own frame (x0..x1, z0..z1 about its centre) with the
// turn in c, s, cx, cz; points are carried into that frame before the slab tests.
export function solids(list, ground = () => 0) {
  const grid = new Map(),
    boxes = []
  for (const o of list) {
    if (!(o.w > 0 && o.d > 0 && o.h > 0)) continue
    const base = o.base ?? ground(o.x, o.z)
    const turned = !!o.yaw
    const box = {
      x0: turned ? -o.w / 2 : o.x - o.w / 2,
      x1: turned ? o.w / 2 : o.x + o.w / 2,
      z0: turned ? -o.d / 2 : o.z - o.d / 2,
      z1: turned ? o.d / 2 : o.z + o.d / 2,
      y0: base - 1,
      y1: base + o.h,
      ref: o.ref ?? o,
      stamp: 0,
    }
    if (turned) Object.assign(box, { c: Math.cos(o.yaw), s: Math.sin(o.yaw), cx: o.x, cz: o.z })
    boxes.push(box)
    // The world bounds of the (turned) footprint for the grid.
    const ex = turned ? (Math.abs(box.c) * o.w + Math.abs(box.s) * o.d) / 2 : o.w / 2,
      ez = turned ? (Math.abs(box.s) * o.w + Math.abs(box.c) * o.d) / 2 : o.d / 2
    for (let i = cellOf(o.x - ex); i <= cellOf(o.x + ex); i++)
      for (let j = cellOf(o.z - ez); j <= cellOf(o.z + ez); j++) {
        const k = keyOf(i, j)
        if (!grid.has(k)) grid.set(k, [])
        grid.get(k).push(box)
      }
  }
  return { grid, boxes, stamp: 0 }
}

// A point in a box's own frame (turned boxes only).
const localX = (b, x, z) => (b.c === undefined ? x : (x - b.cx) * b.c - (z - b.cz) * b.s)
const localZ = (b, x, z) => (b.c === undefined ? z : (x - b.cx) * b.s + (z - b.cz) * b.c)
function contains(b, x, y, z, pad) {
  const u = localX(b, x, z),
    v = localZ(b, x, z)
  return u > b.x0 - pad && u < b.x1 + pad && v > b.z0 - pad && v < b.z1 + pad && y > b.y0 && y < b.y1 + pad
}

// The box holding a point (padded), or null.
export function solidAt(index, x, y, z, pad = 0.25, skip = null) {
  for (const b of index.grid.get(keyOf(cellOf(x), cellOf(z))) || [])
    if (b !== skip && contains(b, x, y, z, pad)) return b
  return null
}

// Boxes near a segment's footprint, each once.
function candidates(index, a, b, pad, out) {
  const stamp = ++index.stamp
  out.length = 0
  const i0 = cellOf(Math.min(a.x, b.x) - pad),
    i1 = cellOf(Math.max(a.x, b.x) + pad),
    j0 = cellOf(Math.min(a.z, b.z) - pad),
    j1 = cellOf(Math.max(a.z, b.z) + pad)
  for (let i = i0; i <= i1; i++)
    for (let j = j0; j <= j1; j++)
      for (const box of index.grid.get(keyOf(i, j)) || [])
        if (box.stamp !== stamp) {
          box.stamp = stamp
          out.push(box)
        }
  return out
}

// Entry and exit (0..1 along a→b) of the segment through a padded box, or null.
export function slab(box, a, b, pad = 0) {
  let t0 = 0,
    t1 = 1
  for (const [p, q, lo, hi] of [
    [localX(box, a.x, a.z), localX(box, b.x, b.z), box.x0 - pad, box.x1 + pad],
    [a.y, b.y, box.y0, box.y1 + pad],
    [localZ(box, a.x, a.z), localZ(box, b.x, b.z), box.z0 - pad, box.z1 + pad],
  ]) {
    const d = q - p
    if (Math.abs(d) < 1e-9) {
      if (p <= lo || p >= hi) return null
      continue
    }
    let u = (lo - p) / d,
      v = (hi - p) / d
    if (u > v) [u, v] = [v, u]
    t0 = Math.max(t0, u)
    t1 = Math.min(t1, v)
    if (t0 >= t1) return null
  }
  return [t0, t1]
}

const scratch = []
// How far along origin→eye (0..1) the eye may sit without being inside a
// building. Buildings that hold the origin (colonnades, open precincts) never
// push the camera. Walls the boom merely crosses are left to fade.
export function reach(index, origin, eye, { pad = 0.25, margin = 0.3 } = {}) {
  const length = Math.hypot(eye.x - origin.x, eye.y - origin.y, eye.z - origin.z)
  if (length < 1e-6) return 1
  const list = candidates(index, origin, eye, pad, scratch).filter(
    (b) => !contains(b, origin.x, origin.y, origin.z, pad),
  )
  let t = 1
  // Walk back from the eye: while it sits inside a box, move to that box's entry.
  for (let guard = 0; guard < 24; guard++) {
    const x = origin.x + (eye.x - origin.x) * t,
      y = origin.y + (eye.y - origin.y) * t,
      z = origin.z + (eye.z - origin.z) * t
    const box = list.find((b) => contains(b, x, y, z, pad))
    if (!box) return t
    const span = slab(box, origin, eye, pad)
    t = Math.max(0, (span ? span[0] : 0) - margin / length)
    if (t === 0) return 0
  }
  return t
}

// While the boom springs back out, never park the eye inside a wall: hop past
// a building the boom crosses (it is faded anyway). Returns the fraction.
export function settle(index, origin, eye, t, want, { pad = 0.25, margin = 0.3 } = {}) {
  const length = Math.hypot(eye.x - origin.x, eye.y - origin.y, eye.z - origin.z)
  // Pulling in (t above want) eases on its own; only springing out hops.
  if (length < 1e-6 || t >= want) return t
  for (let guard = 0; guard < 24; guard++) {
    const x = origin.x + (eye.x - origin.x) * t,
      y = origin.y + (eye.y - origin.y) * t,
      z = origin.z + (eye.z - origin.z) * t
    const box = solidAt(index, x, y, z, pad)
    if (!box || contains(box, origin.x, origin.y, origin.z, pad)) return t
    const span = slab(box, origin, eye, pad)
    if (!span) return t
    t = Math.min(want, span[1] + margin / length)
    if (t >= want) return want
  }
  return t
}

// Buildings crossed by any of the segments eye→targets (padded).
export function occluders(index, eye, targets, pad = 0.4, out = new Set()) {
  out.clear()
  for (const q of targets)
    for (const b of candidates(index, eye, q, pad, scratch)) {
      if (out.has(b.ref)) continue
      // A building that holds the target cannot be in front of it.
      if (contains(b, q.x, q.y, q.z, 0)) continue
      if (slab(b, eye, q, pad)) out.add(b.ref)
    }
  return out
}

// Ease a boom fraction: pull in fast, spring back out gently.
export function ease(current, target, dt, inRate = 16, outRate = 3.2) {
  const rate = target < current ? inRate : outRate
  return current + (target - current) * (1 - Math.exp(-dt * rate))
}

// ---- Round 14: fade only what blocks the line of sight (Cameron: "buildings should never disappear, just
// fade; and only if they're in the way of the camera and your character").
// A building fades when the thin capsule eye→Lucius (head and torso) passes through it, never because it is
// merely near him. It never drops below GHOST_MIN, so its silhouette stays readable.
export const GHOST_MIN = 0.3
export const SIGHT = { hard: 0.12, soft: 0.25, hold: 0.3, end: 0.6 }

// Buildings that truly cut the segments eye→targets: crossed with a thin pad, and not just grazed in the last
// `end` metres before the target (a wall he walks beside or leans on is not in front of him).
export function sightBlockers(index, eye, targets, pad = SIGHT.hard, out = new Set(), end = SIGHT.end) {
  out.clear()
  for (const q of targets) {
    const length = Math.hypot(q.x - eye.x, q.y - eye.y, q.z - eye.z)
    if (length < 1e-6) continue
    const limit = 1 - end / length
    for (const b of candidates(index, eye, q, pad, scratch)) {
      if (out.has(b.ref)) continue
      if (contains(b, q.x, q.y, q.z, 0) || contains(b, eye.x, eye.y, eye.z, 0)) continue
      const span = slab(b, eye, q, pad)
      if (span && span[0] < limit) out.add(b.ref)
    }
  }
  return out
}

// Fade with hysteresis: a building starts fading only on a hard hit (thin capsule), stays faded while the wider
// soft capsule still touches it, and comes back only after `hold` seconds clear. Returns the opacity to ease to.
export function ghostTarget(state, hard, soft, dt, hold = SIGHT.hold) {
  if (hard) {
    state.on = true
    state.hold = hold
  } else if (state.on) {
    if (soft) state.hold = hold
    else if ((state.hold -= dt) <= 0) state.on = false
  }
  return state.on ? GHOST_MIN : 1
}

// Ease an opacity towards its target (about a fifth of a second end to end), never below GHOST_MIN.
export function ghostStep(current, target, dt, rate = 4.5) {
  const next = current + Math.sign(target - current) * Math.min(Math.abs(target - current), dt * rate)
  return Math.max(GHOST_MIN, Math.min(1, next))
}

// Is the lens inside a building's own drawn bounds (eaves, porticoes and steps reach past its footprint box)?
// Then that building covers the whole view and is in the way, wherever Lucius stands.
// bounds: { min: {x,y,z}, max: {x,y,z} } (a THREE.Box3 works).
export const lensInside = (bounds, eye, pad = 0.15) =>
  !!bounds &&
  eye.x > bounds.min.x - pad &&
  eye.x < bounds.max.x + pad &&
  eye.y > bounds.min.y - pad &&
  eye.y < bounds.max.y + pad &&
  eye.z > bounds.min.z - pad &&
  eye.z < bounds.max.z + pad

// M2-W10 (cutscene cameras): does the straight line a→b pass through any building box? Boxes that
// hold a (the beat's own colonnade or precinct) don't count. Cutscene shots use it to keep the eye
// out of walls and in sight of the beat.
export function crosses(index, a, b, pad = 0.15) {
  for (const box of candidates(index, a, b, pad, [])) {
    if (contains(box, a.x, a.y, a.z, pad)) continue
    if (slab(box, a, b, pad)) return true
  }
  return false
}
