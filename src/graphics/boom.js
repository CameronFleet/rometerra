// Round 13: street camera collision and occluder fades.
// Buildings are boxes in an 8 m spatial hash (no meshes, no raycasts), so the
// per-frame cost is a handful of slab tests along the camera boom.
import { atOnce } from '../streaming/turns.js'
const SIZE = 8
const cellOf = (v) => Math.floor(v / SIZE)
const keyOf = (i, j) => i * 4096 + j

// list: [{ x, z, w, d, h, yaw?, base?, up?, thin?, ref? }] footprints, h above base (from `up`, default the ground). A footprint turned by yaw (M2-W11:
// houses face their streets) keeps its bounds in its own frame (x0..x1, z0..z1 about its centre) with the
// turn in c, s, cx, cz; points are carried into that frame before the slab tests.
export const solids = (...a) => atOnce(solidSteps(...a))
export function* solidSteps(list, ground = () => 0) {
  const grid = new Map(),
    boxes = []
  let n = 0
  for (const o of list) {
    if (++n % 1000 === 0) yield 'pause'
    if (!(o.w > 0 && o.d > 0 && o.h > 0)) continue
    const base = o.base ?? ground(o.x, o.z)
    const turned = !!o.yaw
    const box = {
      x0: turned ? -o.w / 2 : o.x - o.w / 2,
      x1: turned ? o.w / 2 : o.x + o.w / 2,
      z0: turned ? -o.d / 2 : o.z - o.d / 2,
      z1: turned ? o.d / 2 : o.z + o.d / 2,
      y0: base + (o.up ?? -1),
      y1: base + o.h,
      thin: !!o.thin, // a gate's pier: Lucius may stand against it, even in it, and it still hides him
      wide: !!o.wide, // the span of a gate so wide that the lens has room in it beside him
      post: !!o.post, // a column standing by itself: the arm passes it by, and it opens before him instead (posts below)
      ref: o.ref ?? o,
      stamp: 0,
      c: turned ? Math.cos(o.yaw) : undefined, // (all in one piece: added later they take twice the room, fifty thousand times)
      s: turned ? Math.sin(o.yaw) : undefined,
      cx: turned ? o.x : undefined,
      cz: turned ? o.z : undefined,
    }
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
// The same for the whole city, which has eighty thousand boxes: written down as numbers, and only those of the squares somebody asks
// about are made into boxes, just as solidSteps makes them. A few hundred squares of them are kept, then all are made anew.
// list may be anything that can be gone through once. -> { grid, stamp } as above, and refs: a Set of all it stands for, wide: the boxes of
// wide gates, boxes(): every one (for tests; nobody else should)
const KEPT = 400
export function* wallSteps(list, ground = () => 0) {
  let n = 0, seen = 0, links = 0, num = new Float64Array(10 * 4096), flag = new Uint8Array(4096), link = new Int32Array(2 * 8192) // (link: the box, the square)
  const of = [], squares = new Map(), more = (a) => { const b = new a.constructor(a.length * 2); b.set(a); return b }
  for (const o of list) {
    if (++seen % 1000 === 0) yield 'pause'
    if (!(o.w > 0 && o.d > 0 && o.h > 0)) continue
    const base = o.base ?? ground(o.x, o.z), turned = !!o.yaw, c = turned ? Math.cos(o.yaw) : 0, s = turned ? Math.sin(o.yaw) : 0
    if (n === flag.length) (num = more(num)), (flag = more(flag))
    const at = n * 10
    num[at] = turned ? -o.w / 2 : o.x - o.w / 2
    num[at + 1] = turned ? o.w / 2 : o.x + o.w / 2
    num[at + 2] = turned ? -o.d / 2 : o.z - o.d / 2
    num[at + 3] = turned ? o.d / 2 : o.z + o.d / 2
    num[at + 4] = base + (o.up ?? -1)
    num[at + 5] = base + o.h
    num[at + 6] = c
    num[at + 7] = s
    num[at + 8] = o.x
    num[at + 9] = o.z
    flag[n] = (o.thin ? 1 : 0) | (o.wide ? 2 : 0) | (o.post ? 4 : 0) | (turned ? 8 : 0)
    of.push(o.ref ?? o)
    const ex = turned ? (Math.abs(c) * o.w + Math.abs(s) * o.d) / 2 : o.w / 2, ez = turned ? (Math.abs(s) * o.w + Math.abs(c) * o.d) / 2 : o.d / 2
    for (let i = cellOf(o.x - ex); i <= cellOf(o.x + ex); i++)
      for (let j = cellOf(o.z - ez); j <= cellOf(o.z + ez); j++) {
        const k = keyOf(i, j)
        if (!squares.has(k)) squares.set(k, squares.size)
        if (links * 2 === link.length) link = more(link)
        link[links * 2] = n
        link[links++ * 2 + 1] = squares.get(k)
      }
    n++
  }
  yield 'pause'
  num = num.slice(0, n * 10)
  flag = flag.slice(0, n)
  // The boxes of each square, one square after the other, in the order they came.
  const from = new Int32Array(squares.size + 1), inside = new Int32Array(links)
  for (let i = 0; i < links; i++) from[link[i * 2 + 1] + 1]++
  for (let i = 0; i < squares.size; i++) from[i + 1] += from[i]
  const next = from.slice()
  for (let i = 0; i < links; i++) inside[next[link[i * 2 + 1]]++] = link[i * 2]
  link = null
  const boxOf = (i) => {
    const at = i * 10, f = flag[i], turned = (f & 8) > 0
    return {
      x0: num[at], x1: num[at + 1], z0: num[at + 2], z1: num[at + 3], y0: num[at + 4], y1: num[at + 5],
      thin: (f & 1) > 0, wide: (f & 2) > 0, post: (f & 4) > 0, ref: of[i], stamp: 0,
      c: turned ? num[at + 6] : undefined, s: turned ? num[at + 7] : undefined, cx: turned ? num[at + 8] : undefined, cz: turned ? num[at + 9] : undefined,
    }
  }
  const made = new Map(), lists = new Map()
  const get = (k) => {
    if (lists.has(k)) return lists.get(k)
    const q = squares.get(k)
    if (q === undefined) return undefined
    if (lists.size >= KEPT) lists.clear(), made.clear()
    const out = []
    for (let j = from[q]; j < from[q + 1]; j++) {
      const i = inside[j]
      if (!made.has(i)) made.set(i, boxOf(i)) // (one that lies in two squares is one box: stamp)
      out.push(made.get(i))
    }
    lists.set(k, out)
    return out
  }
  const wide = []
  for (let i = 0; i < n; i++) if (flag[i] & 2) wide.push(boxOf(i))
  return { grid: { get, keys: () => squares.keys() }, stamp: 0, refs: new Set(of), wide, boxes: () => of.map((_, i) => boxOf(i)) }
}

// Which of a plan's boxes [u, v, w, d, from, to] are columns: slender, about square, tall, and none beside it so close that the
// two are pieces of one wall. As he walks along a colonnade the arm must not go in and out at each of them.
export const POST = { wide: 1.7, tall: 2, apart: 0.5 }
export function posts(boxes) {
  const slim = boxes.map(([, , w, d, from, to]) => Math.max(w, d) <= POST.wide && Math.min(w, d) > 0.55 * Math.max(w, d) && to - from > POST.tall)
  const own = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.3 // (its base and its capital)
  return boxes.map((a, i) => slim[i] && !boxes.some((b, j) => j !== i && slim[j] && !own(a, b) && Math.max(Math.abs(a[0] - b[0]) - (a[2] + b[2]) / 2, Math.abs(a[1] - b[1]) - (a[3] + b[3]) / 2) < POST.apart))
}

// A point in a box's own frame (turned boxes only).
const localX = (b, x, z) => (b.c === undefined ? x : (x - b.cx) * b.c - (z - b.cz) * b.s)
const localZ = (b, x, z) => (b.c === undefined ? z : (x - b.cx) * b.s + (z - b.cz) * b.c)
export function contains(b, x, y, z, pad) {
  const u = localX(b, x, z),
    v = localZ(b, x, z)
  return u > b.x0 - pad && u < b.x1 + pad && v > b.z0 - pad && v < b.z1 + pad && y > b.y0 && y < b.y1 + pad
}

// The box holding a point (padded), or null.
export function solidAt(index, x, y, z, pad = 0.25, skip = null, columns = false) { // columns: pass those by
  for (const b of index.grid.get(keyOf(cellOf(x), cellOf(z))) || [])
    if (b !== skip && !(columns && b.post) && contains(b, x, y, z, pad)) return b
  return null
}

// Every box holding a point.
export const holders = (index, x, y, z, pad = 0) => (index.grid.get(keyOf(cellOf(x), cellOf(z))) || []).filter((b) => contains(b, x, y, z, pad))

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
  for (let k = 0; k < 3; k++) { // (its three directions, with no lists made: asked for every wall near the lens, every frame)
    const p = k === 0 ? localX(box, a.x, a.z) : k === 1 ? a.y : localZ(box, a.x, a.z),
      q = k === 0 ? localX(box, b.x, b.z) : k === 1 ? b.y : localZ(box, b.x, b.z),
      lo = k === 0 ? box.x0 - pad : k === 1 ? box.y0 : box.z0 - pad,
      hi = k === 0 ? box.x1 + pad : k === 1 ? box.y1 + pad : box.z1 + pad,
      d = q - p
    if (Math.abs(d) < 1e-9) {
      if (p <= lo || p >= hi) return null
      continue
    }
    const u = (lo - p) / d,
      v = (hi - p) / d
    t0 = Math.max(t0, u > v ? v : u)
    t1 = Math.min(t1, u > v ? u : v)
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
    (b) => !b.post && !contains(b, origin.x, origin.y, origin.z, pad),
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

// Where the lens stops when vaults and ceilings count as well: `short` is how far the walls let it go. A vault it stands in
// brings it in to the near side, and from there the walls count once more.
const nearer = (origin, eye, t) => ({ x: origin.x + (eye.x - origin.x) * t, y: origin.y + (eye.y - origin.y) * t, z: origin.z + (eye.z - origin.z) * t })
export function underVaults(walls, vaults, origin, eye, short) {
  const under = short * reach(vaults, origin, nearer(origin, eye, short))
  return under < short ? under * reach(walls, origin, nearer(origin, eye, under)) : short
}

// How far along a→b (0..1) the first box is entered: indoors, where walls do not fade. Boxes that hold a don't count.
export function firstWall(index, a, b, pad = 0.2) {
  let t = 1
  for (const box of candidates(index, a, b, pad, scratch)) {
    if (box.post || contains(box, a.x, a.y, a.z, pad)) continue
    const span = slab(box, a, b, pad)
    if (span) t = Math.min(t, span[0])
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
    const box = solidAt(index, x, y, z, pad, null, true)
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
      if ((!b.thin && contains(b, q.x, q.y, q.z, 0)) || contains(b, eye.x, eye.y, eye.z, 0)) continue
      const span = slab(b, eye, q, pad)
      if (span && (b.thin || span[0] < limit)) out.add(b.ref)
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
// (least: further than that only for the wall of a garden the lens stands under, `screens` below.)
export function ghostStep(current, target, dt, rate = 4.5, least = GHOST_MIN) {
  const next = current + Math.sign(target - current) * Math.min(Math.abs(target - current), dt * rate)
  return Math.max(least, Math.min(1, next))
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
    if (!box.thin && contains(box, a.x, a.y, a.z, pad)) continue
    if (slab(box, a, b, pad)) return true
  }
  return false
}

// ---- Fix (21 Dec blind playtest): the camera close to walls and people.
// How near the eye may come to Lucius's head when a wall pulls it in. Below FLOOR the boom first tilts up (the
// wall behind him fades, or the eye clears its roof); whatever is left slides the eye up the wall's face.
export const FLOOR = 7.5 // nearer than this he fills over a quarter of a phone held upright
// The smallest extra tilt (0..1.25 rad) at which the boom keeps `floor` metres clear, or 0 if none does.
// sx, sz: the boom's heading; angle: its tilt; length: its length, from `focus`.
export function raiseBoom(index, origin, focus, sx, sz, angle, length, floor = FLOOR) {
  let best = 0,
    most = -1
  for (let up = 0; angle + up <= 1.25; up += 0.07) {
    const a = angle + up,
      c = Math.cos(a) * length
    const eye = { x: focus.x + sx * c, y: focus.y + Math.sin(a) * length, z: focus.z + sz * c }
    const clear = reach(index, origin, eye) * Math.hypot(eye.x - origin.x, eye.y - origin.y, eye.z - origin.z)
    if (clear >= floor) return up
    if (clear > most + 0.5) [best, most] = [up, clear]
  }
  return best
}
// Slide an eye that is nearer than `floor` straight up until it is that far away (its spot in plan is clear).
export function slideUp(origin, eye, floor = FLOOR) {
  const flat = Math.hypot(eye.x - origin.x, eye.z - origin.z)
  const dy = eye.y - origin.y
  if (flat * flat + dy * dy < floor * floor) eye.y = origin.y + Math.sqrt(floor * floor - flat * flat)
  return eye
}

// Ground behind him that is steeper than the usual tilt lifts the eye (view.js): over the wall of a terrace that was 44 m up. No higher than
// `most` above him: it comes nearer instead, along the line on which it sees him, so that nothing can come between that wasn't there before.
export const RISE = 1.3 // of the height it has on level ground
export function bringNear(origin, eye, most) {
  const k = most / Math.max(1e-6, eye.y - origin.y)
  if (k > 0 && k < 1) for (const a of ['x', 'y', 'z']) eye[a] = origin[a] + (eye[a] - origin[a]) * k
  return eye
}
// A garden's raised floor between him and the lens. From far enough off the lens looks over it and its railing. Close to its wall that
// would be a view from straight above: there it stays low, under the floor, and looks through the wall, which fades.
//   s.low: kept from frame to frame, so that it doesn't change its mind at every step. feet: how high he stands. (sx, sz): towards the lens
//   floor(x, z): how high the raised floor is there, -Infinity without one. railing(x, z): what stands on its edge
// Gives { low: false, whole, head }: the lens has to stand over the line that rises by `whole` from his feet (all of him is to be seen, as
// long as that isn't too steep) and by `head` from his eyes; or { low: true, slope }: UNDER metres off, on a line from his eyes that rises by `slope`. null: no such floor.
export const STEEP = Math.tan(0.87), BODY = Math.tan(1), UNDER = 10 // (BODY: a little steeper still, for the last steps before that, so that the railing doesn't cut him off below the hair)
export function overOrUnder(s, x, z, feet, sx, sz, way, floor, railing) {
  const eyes = feet + 1.55
  let whole = 0, head = 0, under = 0.3, any = false
  for (let d = 0.6; d <= way; d += 0.6) {
    const gx = x + sx * d, gz = z + sz * d, h = floor(gx, gz)
    if (h <= feet + 1) continue
    any = true
    const top = h + railing(gx, gz) + 0.12
    whole = Math.max(whole, (top - feet) / d)
    head = Math.max(head, (top - eyes) / d)
    if (d <= UNDER + 0.6) under = Math.min(under, (h - 0.5 - eyes) / d)
  }
  if (!any) return (s.low = false), null
  s.low = under >= 0.03 && head > STEEP * (s.low ? 0.8 : 1)
  if (s.low) return { low: true, slope: under }
  return { low: false, whole: Math.min(whole, BODY), head }
}
// The lens comes a moment behind (the spring below, and its rise over the ground): a man running at such a wall was hidden by its railing all the
// while. So it is asked for the place where he will be by then. s: kept from frame to frame. A jump, or standing still, is no lead.
export const LEAD = 0.2, MOST = 2.6 // seconds, metres
export function leading(s, x, z, dt) {
  const u = (x - s.px) / dt, w = (z - s.pz) / dt, k = 1 - Math.exp(-dt * 12)
  if (dt > 0 && Math.hypot(u, w) < 30) (s.vx += (u - s.vx) * k), (s.vz += (w - s.vz) * k)
  else s.vx = s.vz = 0
  ;[s.px, s.pz] = [x, z]
  const far = Math.hypot(s.vx, s.vz) * LEAD, m = far > MOST ? (LEAD * MOST) / far : LEAD
  return { x: x + s.vx * m, z: z + s.vz * m }
}
// From so near, the point it looks at (which follows him at LAG, view.js) left half of him out of the picture while he ran. How many seconds of his way to add to it.
export const LAG = 9
export function catchUp(s, dt) {
  const to = s.low ? 1 : 0
  s.near = dt > 0 ? (s.near ?? to) + (to - (s.near ?? to)) * (1 - Math.exp(-dt * 8)) : to
  return s.near < 0.002 ? 0 : s.near / LAG
}
// While the lens is under such a floor, what holds the floor up between it and him goes almost altogether, the upper stones too, or he is seen
// through a brown veil. o: { x, z, w } of a stretch of wall; eye: the lens; LEFT: what stays of it.
export const LEFT = 0.05
export function screens(o, him, eye) {
  const dx = eye.x - him.x, dz = eye.z - him.z, l = Math.hypot(dx, dz) || 1, t = ((o.x - him.x) * dx + (o.z - him.z) * dz) / l, off = Math.abs((o.x - him.x) * dz - (o.z - him.z) * dx) / l
  return t > -0.5 && t < l + 1 && off < 3.2 + 0.35 * Math.max(0, l - t)
}
// And softly, or it would dart off at every corner of such a wall: how steep and how far its line is goes to where it ought to be as on a
// spring. s: { tilt, far, v, w }, kept from frame to frame. Under the ground (`top`) it never goes, but comes nearer. Away from such
// ground (`steep` false) the spring settles and lets go.
export const SPRING = 0.18 // seconds
export function soften(s, origin, eye, steep, dt, top) {
  const x = eye.x - origin.x, y = eye.y - origin.y, z = eye.z - origin.z, flat = Math.hypot(x, z), tilt = Math.atan2(y, flat), far = Math.hypot(flat, y)
  if (s.tilt === undefined || dt <= 0 || (!steep && !s.on)) return Object.assign(s, { tilt, far, v: 0, w: 0, on: steep }), eye
  const o = 2 / SPRING, k = o * dt, e = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k)
  for (const [q, v, to] of [['tilt', 'v', tilt], ['far', 'w', far]]) {
    const d = s[q] - to, u = (s[v] + o * d) * dt
    s[v] = (s[v] - o * u) * e
    s[q] = to + (d + u) * e
  }
  s.on = steep || Math.abs(s.far - far) > 0.02 || Math.abs(s.tilt - tilt) > 0.001
  const put = (l) => { const c = (Math.cos(s.tilt) * l) / Math.max(1e-6, flat); eye.x = origin.x + x * c; eye.y = origin.y + Math.sin(s.tilt) * l; eye.z = origin.z + z * c }
  put(s.far)
  const under = () => eye.y < top(eye.x, eye.z) + 0.6
  if (under()) {
    let l = s.far, bad = l
    while (l > FLOOR && under()) put((l = Math.max(FLOOR, (bad = l) - 0.5)))
    for (let i = 0; i < 5; i++) { const mid = (l + bad) / 2; put(mid); if (under()) bad = mid; else l = mid } // (to the centimetre, so that it slides and does not step)
    put(l)
  }
  return eye
}

// A two-shot in the street: Lucius (a) and the person speaking (b), the speaker's face towards the lens, both
// heads inside the part of the screen the panel leaves free. Every angle on Lucius's side of the pair is tried,
// at several heights and lengths, against the buildings, the ground and the other people standing there.
//   a, b: { x, y, z } heads. frame(eye): poses the lens and returns project(point) → { x, y } in 0..1 of the free
//   area (0..1 is inside it), as the renderer will draw it. ground(x, z). others: [{ x, z }] people.
//   Somebody big, or in a helmet: a, b.top and .side: how far he reaches over that point and to each side; others: head: [height, half its width], size.
//   props: boom index of set pieces that can't fade. yaw: the heading now (a small preference for not swinging).
// Returns { eye, score, off } (lowest score wins) or null.
export const TALK = { near: 3.4, side: 0.6, back: [1.08, 1.16, 1.25, 1.34], far: 16, offs: [0.75, 0.55, 0.95, 0.4, 1.15, 1.35, 1.6], tilts: [0.16, 0.3, 0.46, 0.66, 0.9, 1.15], lengths: [4.2, 5.2, 6.4, 7.8, 9.6, 12, 15, 19, 24, 30] }
const segment = (p, a, b) => {
  // Distance (in plan) from p to the line a→b, how far along it (0..1), and the line's height there.
  const dx = b.x - a.x,
    dz = b.z - a.z
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1)))
  return { d: Math.hypot(p.x - a.x - dx * t, p.z - a.z - dz * t), t, y: a.y + (b.y - a.y) * t }
}
const big = (o) => !!o.head && (o.size ?? 1) > 1.2 // (a giant in his helmet fills the picture from twice as far off)
export function twoShot(index, a, b, { frame, ground = () => 0, others = [], props = null, things = null, yaw = null } = {}) {
  const behind = Math.atan2(a.x - b.x, a.z - b.z)
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 0.2, z: (a.z + b.z) / 2 }
  // How good the picture from there is (less is better), or null: it can't be taken from there. `under`: more than this is of no use.
  const judge = (off, side, tilt, length, under = Infinity) => {
    const y = behind + off * side
    const eye = { x: mid.x + Math.sin(y) * Math.cos(tilt) * length, y: mid.y + Math.sin(tilt) * length, z: mid.z + Math.cos(y) * Math.cos(tilt) * length }
    let score = Math.abs(off - 0.75) * 1.6 + Math.abs(tilt - 0.24) * 3.2 + (length < 7.8 ? (7.8 - length) * 0.45 : (length - 7.8) * 0.12)
    if (yaw !== null) score += Math.abs(Math.atan2(Math.sin(y - yaw), Math.cos(y - yaw))) * 0.35
    if (score >= under) return { more: true }
    const toA = Math.hypot(eye.x - a.x, eye.y - a.y, eye.z - a.z),
      toB = Math.hypot(eye.x - b.x, eye.y - b.y, eye.z - b.z)
    if (toA < TALK.near || toB < TALK.near) return null
    if (eye.y < ground(eye.x, eye.z) + 0.9 || solidAt(index, eye.x, eye.y, eye.z, 0.5)) return null
    if (props && solidAt(props, eye.x, eye.y, eye.z, 0.4)) return null
    if (things && solidAt(things, eye.x, eye.y, eye.z, 0.4)) return null
    // The heads (with their hair) and shoulders inside the free part of the screen.
    const project = frame(eye)
    const top = [a, b].map((q) => project({ x: q.x, y: q.y + (q.top ?? 0.35), z: q.z })),
      chest = [a, b].map((q) => project({ x: q.x, y: q.y - 0.55, z: q.z })),
      waist = project({ x: b.x, y: b.y - 1, z: b.z })
    if (top.some((q) => q.x < 0.1 || q.x > 0.9 || q.y < 0) || chest.some((q) => q.y > 1)) return null
    if ([a, b].some((q) => q.side && [-1, 1].some((k) => {
      const s = project({ x: q.x + k * q.side * Math.cos(y), y: q.y, z: q.z - k * q.side * Math.sin(y) })
      return s.x < 0.03 || s.x > 0.97
    }))) return null
    // Side by side on screen, or the farther one well above the nearer.
    const tall = Math.abs(chest[0].y - top[0].y) * (project.ratio || 1) // the head and chest (0.9 m) in widths
    const apart = Math.abs(top[0].x - top[1].x)
    const over = toB > toA ? top[0].y - project({ x: b.x, y: b.y - 0.2, z: b.z }).y : 0
    if (apart < tall * 0.7 && over <= 0) return null
    if (waist.y > 1) score += 0.8
    if (apart < tall * 1.4) score += 2.4 * (1.4 - apart / tall)
    // The ground, and set pieces that can't fade, must not cut the view; a building that can costs a lot.
    let before = 0
    for (const q of [a, b]) {
      for (let i = 1; i < 8; i++) {
        const f = i / 8
        if (ground(q.x + (eye.x - q.x) * f, q.z + (eye.z - q.z) * f) > q.y + (eye.y - q.y) * f - 0.3) return null
      }
      if (props && crosses(props, q, eye, 0.1)) before += 7
      if (crosses(index, q, eye, 0.2)) before += 5
      for (const o of others) {
        const s = segment(o, q, eye)
        if (s.t > 0.03 && s.d < Math.max(0.95, (o.head?.[1] ?? 0) + 0.53) && s.y < ground(o.x, o.z) + Math.max(2.3, o.head?.[0] ?? 0)) before += 3
      }
    }
    // (What a story has set down there: only before the face of whoever speaks.)
    if (things && [-0.17, 0.2].some((h) => crosses(things, { x: b.x, y: b.y + h, z: b.z }, eye, 0.12))) before += 7
    for (const o of others) if (Math.hypot(o.x - eye.x, o.z - eye.z) < (big(o) ? 3.4 * o.size : 1.6) && eye.y < ground(o.x, o.z) + (big(o) ? o.head[0] + 0.7 : 3)) before += 4
    // short: how much is missing beside the outer one's head for his shoulders
    const short = 0.03 + tall * TALK.side - Math.min(...top.map((q) => Math.min(q.x, 1 - q.x)))
    return { eye, score: score + before, before, short, off: off * side, length, tilt }
  }
  let best = null
  for (const off of TALK.offs)
    for (const side of [1, -1])
      for (const tilt of TALK.tilts)
        for (const length of TALK.lengths) {
          const it = judge(off, side, tilt, length, best?.score)
          if (it?.more && length >= 7.8) break // longer only costs more
          if (it?.eye && (!best || it.score < best.score)) best = it
        }
  // Shoulders at the very edge: the same picture from up to a third further back, as long as nobody and nothing more stands before them there.
  if (best?.short > 0) {
    const near = best
    for (const back of TALK.back) {
      if (near.length * back > TALK.far) break // (people far apart are small enough as it is)
      const it = judge(Math.abs(near.off), Math.sign(near.off), near.tilt, near.length * back)
      if (!it || it.before > near.before) break
      best = it
      if (it.short <= 0) break
    }
  }
  return best
}

// Does somebody stand before a face? The heads as they are drawn (half their width, and how high they reach): Lucius's hair is bigger
// than anybody else's and he stands a hand higher, on the paving (view.js); children are small and gladiators tall (size).
//   eye, face: { x, y, z }. o: { x, z, y: his feet, size?, hero?, head?: [height, half its width] as drawn, helmet and crest and all }
export const HEAD = { face: 1.68, wide: 0.42, top: 2.2, hero: { wide: 0.53, top: 2.6 } }
export function hides(eye, face, o) {
  const size = o.size ?? 1, { wide, top } = o.head ? { top: o.head[0] / size, wide: o.head[1] / size } : o.hero ? HEAD.hero : HEAD, way = Math.hypot(face.x - eye.x, face.z - eye.z), s = segment(o, eye, face)
  return s.t * way > 0.3 && (1 - s.t) * way > 0.3 && s.d < wide * size && s.y < o.y + top * size
}

// Indoors, as near as the lens comes to him while the view swings round, where there is room for it.
export const CLEAR = 2.5
// How much steeper it must look down on him to stand `want` metres off: 0 where it can already, or where it cannot at all.
//   room(more): how far it can stand back when raised by so much; up: its angle now; high: metres from his eyes to the roof
export function overHead(room, up, high, want = CLEAR) {
  if (room(0) >= want) return 0
  for (let more = 0.05; up + more <= 1.52; more += 0.05) if (Math.sin(up + more) * want <= high && room(more) >= want) return more
  return 0
}

// ---- Looking up out of doors. Down to `level` the usual lens has it all its own way; dragged past that, it looks up: it comes in, low
// over his shoulder (`aside` metres to the left of him, `near` of the usual distance at most), so that he stays at the foot of the picture and the hill or the temple fills the rest.
export const LOOK = { level: 0.17, top: -0.92, fov: 62, under: 0.43, clear: 0.45, least: 1.5, near: 0.3, aside: 0.5, dim: [0.8, 0.98] }
const smooth = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
// up: how far past `level` he has dragged it (radians, 0 or more). share: how much of this lens there is; view: how far it looks up
// from level ground (less than 0: down); boom: the angle at which it stands above his eyes (less than 0: below them).
export const lookUp = (up) => ({ share: smooth(up / 0.3), view: up - LOOK.level, boom: LOOK.level - up + LOOK.under * smooth(up / 0.75) })
// How far back along that line it can stand, `length` at most, before the ground comes nearer than `clear`. ground(x, z): its height.
export function lowBoom(ground, origin, sx, sz, angle, length, clear = LOOK.clear) {
  const flat = Math.cos(angle), rise = Math.sin(angle), over = (d) => origin.y + rise * d - ground(origin.x + sx * flat * d, origin.z + sz * flat * d) - clear
  let last = 0, was = over(0)
  if (was <= 0) return 0
  for (let d = 0.5; ; d = Math.min(length, d * 1.12 + 0.1)) {
    const now = over(d)
    if (now <= 0) return last + ((d - last) * was) / (was - now)
    if (d >= length) return length
    ;[last, was] = [d, now]
  }
}
