// Round 13: street camera collision and occluder fades.
// Buildings are boxes in an 8 m spatial hash (no meshes, no raycasts), so the
// per-frame cost is a handful of slab tests along the camera boom.
const SIZE = 8
const cellOf = (v) => Math.floor(v / SIZE)
const keyOf = (i, j) => i * 4096 + j

// list: [{ x, z, w, d, h, base?, ref? }] axis-aligned footprints, h above base.
export function solids(list, ground = () => 0) {
  const grid = new Map(),
    boxes = []
  for (const o of list) {
    if (!(o.w > 0 && o.d > 0 && o.h > 0)) continue
    const base = o.base ?? ground(o.x, o.z)
    const box = {
      x0: o.x - o.w / 2,
      x1: o.x + o.w / 2,
      z0: o.z - o.d / 2,
      z1: o.z + o.d / 2,
      y0: base - 1,
      y1: base + o.h,
      ref: o.ref ?? o,
      stamp: 0,
    }
    boxes.push(box)
    for (let i = cellOf(box.x0); i <= cellOf(box.x1); i++)
      for (let j = cellOf(box.z0); j <= cellOf(box.z1); j++) {
        const k = keyOf(i, j)
        if (!grid.has(k)) grid.set(k, [])
        grid.get(k).push(box)
      }
  }
  return { grid, boxes, stamp: 0 }
}

const contains = (b, x, y, z, pad) =>
  x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad && y > b.y0 && y < b.y1 + pad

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
    [a.x, b.x, box.x0 - pad, box.x1 + pad],
    [a.y, b.y, box.y0, box.y1 + pad],
    [a.z, b.z, box.z0 - pad, box.z1 + pad],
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
