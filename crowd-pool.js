// People about in the streets round the player, on the bigger map (art.js streetLife draws them with the rest of the crowd).
// The crowd's own paths are as many as on the first map, over far more ground, so most streets would stand empty. These
// belong to nowhere: one who falls behind starts again on a street about eighty metres off, where people are drawn at next
// to no size, and as many are out as that kind of street has on the first map. ?pool=48 has at most so many; ?pool=0 none.
import { atOnce } from './turns.js'
export const POOL = 96
export const START = [70, 82], GONE = 92 // metres from the player
const PER_METRE = { artery: 0.27, street: 0.12, via: 0.05, lane: 0.03, stair: 0.07 } // people to a metre of street
const BUSIER = { argiletum: 0.17, 'alta-semita': 0.15, 'via-flaminia-urbs': 0.16 } // these by name
const FORUM = { x: 0, z: 8, r: 46, people: 14 } // the open square is no street; other squares and halls are given (`squares`, great.js)
const STEP = 2, CELL = 48
export function poolSize(search = globalThis.location?.search || '') {
  const asked = new URLSearchParams(search), n = asked.get('pool') ?? (asked.get('light') === '1' ? '48' : null) // (?light=1: for a phone that finds it hard; view.js too)
  return /^\d+$/.test(n || '') ? Math.min(POOL, +n) : POOL
}
// viae: the paved streets (viae.js). open(x, z): may somebody walk there? Nobody here is the same for two players: nor is the
// rest of the crowd.
// squares: [{ x, z, r, people, open(x, z), posts: [{ x, z, yaw }] }]: open(x, z) says where people stroll in it, whole metres (clear(x, z): to the
// centimetre, among columns); a post is where
// somebody stands and stays. They come out of the same number as those in the streets.
export const crowdPool = (o) => atOnce(poolSteps(o))
export function* poolSteps({ viae, open, squares: halls = [], size = POOL, random = Math.random }) {
  // Every street as places two metres apart, on either footway; on: where one can stand.
  const lines = [], squares = new Map()
  const file = (q) => { const k = Math.floor(q.x / CELL) + ',' + Math.floor(q.z / CELL); if (!squares.has(k)) squares.set(k, []); squares.get(k).push(q) }
  for (const v of viae) {
    yield
    const off = v.stairs ? v.half * 0.5 : Math.max(0.5, v.half - Math.min(0.9, v.half * 0.35))
    for (const side of [-1, 1]) {
      const line = []
      for (const s of v.segs) for (let t = line.length ? STEP / 2 : 0; t < s.l; t += STEP) line.push({ x: s.x + s.dx * t - s.dz * off * side, z: s.z + s.dz * t + s.dx * off * side })
      line.forEach((q, i) => {
        Object.assign(q, { line, i, weight: (BUSIER[v.key] ?? PER_METRE[v.stairs ? 'stair' : v.cls] ?? 0.03) * STEP * 0.5, on: open(Math.round(q.x), Math.round(q.z)) })
        if (q.on) file(q)
      })
      // Where much of a footway is taken, those who are out keep to the rest of it.
      const share = line.length / Math.max(1, line.filter((q) => q.on).length)
      for (const q of line) q.weight *= Math.min(2, share)
      lines.push(line)
    }
  }
  for (const s of [{ ...FORUM, open }, ...halls]) {
    const all = [], x0 = Math.round(s.x), z0 = Math.round(s.z), r = Math.ceil(s.r)
    for (let x = -r; x <= r; x += 3) for (let z = -r; z <= r; z += 3)
      if (Math.hypot(x, z) < s.r && s.open(x0 + x, z0 + z)) all.push({ x: x0 + x, z: z0 + z, on: true, line: null, square: s })
    for (const q of all) (q.weight = s.people / all.length), file(q)
    for (const q of s.posts || []) file({ ...q, on: true, line: null, square: s, post: true, taken: false, weight: 1 })
  }
  const list = Array.from({ length: size }, () => ({ pool: true, active: false, x: 0, z: 0, X: 0, Z: 0, px: 0, pz: 0, yaw: 0, angle: 0, speed: 0, progress: 0, walk: 1, height: 0.78 + random() * 0.18, phase: random() * 6, pass: 0 }))
  let last = null, settle = false, near = [], wanted = 0, counted = null
  const about = (p, r) => {
    const out = []
    for (let i = Math.floor((p.x - r) / CELL); i <= Math.floor((p.x + r) / CELL); i++) for (let j = Math.floor((p.z - r) / CELL); j <= Math.floor((p.z + r) / CELL); j++)
      for (const q of squares.get(i + ',' + j) || []) if (Math.hypot(q.x - p.x, q.z - p.z) < r) out.push(q)
    return out
  }
  // The next stretch: on along the street, or back where it ends or something stands in the way; about the square, any way.
  function next(q) {
    q.x = q.X
    q.z = q.Z
    q.progress = 0
    if (q.at.post) return (q.walk = 60), (q.angle = q.at.yaw) // (stands there)
    if (q.at.line) {
      const on = (dir) => { let n = 0; while (n < 6 && q.at.line[q.at.i + dir * (n + 1)]?.on) n++; return q.at.line[q.at.i + dir * n] }
      let to = on(q.dir)
      if (to === q.at) (q.dir *= -1), (to = on(q.dir))
      q.at = to
    } else {
      const a = random() * 6.283, l = 5 + random() * 12, s = q.at.square
      let n = 0
      if (s.clear) while (n < l && s.clear(q.x + Math.sin(a) * (n + 0.3), q.z + Math.cos(a) * (n + 0.3))) n += 0.3 // (between columns)
      else while (n < l && s.open(Math.round(q.x + Math.sin(a) * (n + 1)), Math.round(q.z + Math.cos(a) * (n + 1))) && Math.hypot(q.x + Math.sin(a) * n - s.x, q.z + Math.cos(a) * n - s.z) < s.r) n++
      q.at = { x: q.x + Math.sin(a) * n, z: q.z + Math.cos(a) * n, line: null, square: s }
    }
    q.X = q.at.x
    q.Z = q.at.z
    const l = Math.hypot(q.X - q.x, q.Z - q.z)
    if (l > 0.1) q.angle = Math.atan2(q.X - q.x, q.Z - q.z)
    q.walk = l > 0.1 ? l / q.pace : 1.5 + random() * 3
  }
  function start(q, at, towards) {
    q.active = true
    q.at = at
    if (at.post) at.taken = true
    q.X = q.px = at.x
    q.Z = q.pz = at.z
    q.pace = 1.05 + random() * 0.55
    q.dir = random() < 0.5 ? -1 : 1
    // Most of those who start far off come this way.
    if (towards && at.line) { const a = at.line[at.i + 1], b = at.line[at.i - 1], far = (o) => (o ? Math.hypot(o.x - towards.x, o.z - towards.z) : 1e9); if (random() < 0.75) q.dir = far(a) < far(b) ? 1 : -1 }
    next(q)
    q.yaw = q.angle
    q.pass = 0
  }
  function pick(from) {
    let sum = 0
    for (const q of from) if (!q.taken) sum += q.weight
    let r = random() * sum
    for (const q of from) if (!q.taken && (r -= q.weight) <= 0) return q
    return null
  }
  // others: how many of the crowd's own are within START[1] of him. eye: the lens, to start people out of the picture.
  function update(p, dt, { eye = null, density = 1, others = 0 } = {}) {
    const jumped = !last || Math.hypot(p.x - last.x, p.z - last.z) > 30
    // `others` was counted in the last frame, so just after a jump it is still that of the place he left: people may start
    // anywhere in the next frame too.
    const anywhere = jumped || settle
    settle = jumped
    last = { x: p.x, z: p.z }
    if (jumped || !counted || Math.hypot(p.x - counted.x, p.z - counted.z) > 6) {
      counted = { x: p.x, z: p.z }
      near = about(p, START[1])
      wanted = near.reduce((a, q) => a + q.weight, 0)
    }
    let active = 0
    for (const q of list) {
      if (!q.active) continue
      if (jumped || Math.hypot(q.px - p.x, q.pz - p.z) > GONE) { q.active = false; if (q.at.post) q.at.taken = false; continue }
      active++
      q.progress += dt / q.walk
      const f = Math.min(1, q.progress)
      q.px = q.x + (q.X - q.x) * f
      q.pz = q.z + (q.Z - q.z) * f
      q.speed = Math.hypot(q.X - q.x, q.Z - q.z) > 0.1 ? 1 : 0
      q.yaw += Math.atan2(Math.sin(q.angle - q.yaw), Math.cos(q.angle - q.yaw)) * Math.min(1, dt * 6)
      if (f >= 1) next(q)
    }
    const room = Math.min(size, Math.round(Math.max(0, wanted * density - others))) - active
    if (room <= 0 || !near.length) return
    // In the picture only at the far edge, where they are too small to see; behind the lens from a little nearer.
    const seen = (q) => eye && (q.x - eye.x) * (p.x - eye.x) + (q.z - eye.z) * (p.z - eye.z) > 0
    const from = anywhere ? near : near.filter((q) => { const d = Math.hypot(q.x - p.x, q.z - p.z); return d > (seen(q) ? START[1] - 2.5 : START[0]) })
    if (!from.length) return
    // The halls and the streets each keep their own share: those in a hall stay, those in a street walk on, so by turns alone the
    // halls would fill and the streets beside them empty.
    const inHalls = near.reduce((a, q) => a + (q.square ? q.weight : 0), 0) / (wanted || 1), kinds = [from.filter((q) => q.square), from.filter((q) => !q.square)]
    let n = anywhere ? room : Math.min(room, 2), out = active, within = list.filter((q) => q.active && q.at.square).length
    for (const q of list) if (n > 0 && !q.active) {
      const hall = within < inHalls * (out + 1), at = pick(kinds[hall ? 0 : 1]) || pick(kinds[hall ? 1 : 0])
      if (at) start(q, at, anywhere ? null : p), out++, (within += at.square ? 1 : 0)
      n--
    }
  }
  return { list, update, get wanted() { return wanted }, get active() { return list.filter((q) => q.active).length } }
}
