// People about in the streets round the player, on the bigger map (art.js streetLife draws them with the rest of the crowd).
// The crowd's own paths are as many as on the first map, over far more ground, so most streets would stand empty. These
// belong to nowhere: one who falls behind starts again on a street about eighty metres off, where people are drawn at next
// to no size, and as many are out as that kind of street has on the first map. ?pool=48 has at most so many; ?pool=0 none.
import { atOnce } from '../streaming/turns.js'
import { sight, CROWD_MOST } from '../graphics/detail.js'
export const POOL = 96
export const START = [70, 82], GONE = 92 // metres from the player
const PER_METRE = { artery: 0.27, street: 0.12, via: 0.05, lane: 0.03, stair: 0.07 } // people to a metre of street
const BUSIER = { argiletum: 0.17, 'alta-semita': 0.15, 'via-flaminia-urbs': 0.16 } // these by name
const GATE = { reach: 90, people: 0.26 } // a road at a city gate, so far to either side: people coming in and going out
const FORUM = { x: 0, z: 8, r: 46, people: 14 } // the open square is no street; other squares and halls are given (`squares`, great.js)
const STEP = 2, CELL = 48
export function poolSize(search = globalThis.location?.search || '') {
  const asked = new URLSearchParams(search), n = asked.get('pool') ?? (asked.get('light') === '1' ? '48' : null) // (?light=1: for a phone that finds it hard; view.js too)
  return /^\d+$/.test(n || '') ? Math.min(POOL, +n) : POOL
}
// viae: the paved streets (viae.js). open(x, z): may somebody walk there? Nobody here is the same for two players: nor is the
// rest of the crowd.
// gates: [{ x, z }]: the city's gates, each on its road.
// squares: [{ x, z, r, people, open(x, z), posts: [{ x, z, yaw }] }]: open(x, z) says where people stroll in it, whole metres (clear(x, z): to the
// centimetre, among columns); a post is where
// somebody stands and stays. They come out of the same number as those in the streets.
export const crowdPool = (o) => atOnce(poolSteps(o))
export function* poolSteps({ viae, open, squares: halls = [], gates = [], size = POOL, random = Math.random }) {
  // Every street as places two metres apart, on either footway; on: where one can stand.
  const lines = [], squares = new Map()
  const file = (q) => { const k = Math.floor(q.x / CELL) + ',' + Math.floor(q.z / CELL); if (!squares.has(k)) squares.set(k, []); squares.get(k).push(q) }
  // (how busy a road is made by the gate it goes through: fully at the gate, no more than usual at the end of its reach)
  const through = (v) => gates.filter((g) => v.cls !== 'lane' && v.segs.some((s) => { const t = Math.max(0, Math.min(s.l, (g.x - s.x) * s.dx + (g.z - s.z) * s.dz)); return Math.hypot(g.x - s.x - s.dx * t, g.z - s.z - s.dz * t) < 7 }))
  for (const v of viae) {
    yield
    const ways = through(v)
    const off = v.stairs ? v.half * 0.5 : Math.max(0.5, v.half - Math.min(0.9, v.half * 0.35))
    for (const side of [-1, 1]) {
      const line = []
      for (const s of v.segs) for (let t = line.length ? STEP / 2 : 0; t < s.l; t += STEP) line.push({ x: s.x + s.dx * t - s.dz * off * side, z: s.z + s.dz * t + s.dx * off * side })
      line.forEach((q, i) => {
        Object.assign(q, { line, i, weight: (BUSIER[v.key] ?? PER_METRE[v.stairs ? 'stair' : v.cls] ?? 0.03) * STEP * 0.5, on: open(Math.round(q.x), Math.round(q.z)) })
        for (const g of ways) q.weight = Math.max(q.weight, GATE.people * STEP * 0.5 * Math.min(1, 2 - (2 * Math.hypot(q.x - g.x, q.z - g.z)) / GATE.reach))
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
  // (More than `size` only where the quality slider asks for them; they wait at the end of the list.)
  const list = Array.from({ length: Math.ceil(size * CROWD_MOST) }, (_, i) => ({ pool: true, active: false, x: 0, z: 0, X: 0, Z: 0, px: 0, pz: 0, yaw: 0, angle: 0, speed: 0, progress: 0, walk: 1, height: 0.78 + (i < size ? random() : (i * 0.618) % 1) * 0.18, phase: i < size ? random() * 6 : i % 6, pass: 0 }))
  let last = null, settle = false, near = [], wanted = 0, counted = null
  const about = (p, r) => {
    const out = []
    for (let i = Math.floor((p.x - r) / CELL); i <= Math.floor((p.x + r) / CELL); i++) for (let j = Math.floor((p.z - r) / CELL); j <= Math.floor((p.z + r) / CELL); j++)
      for (const q of squares.get(i + ',' + j) || []) if (Math.hypot(q.x - p.x, q.z - p.z) < r) out.push(q)
    return out
  }
  // Where a street ends and another goes on (at a gate, at a crossing): the nearest place on that one, and which way along it.
  function onward(q) {
    const at = q.at, l = at.line, before = l[at.i - q.dir]
    if (l[at.i + q.dir] || !before) return null // (not at its end)
    const l2 = Math.hypot(at.x - before.x, at.z - before.z) || 1, dx = (at.x - before.x) / l2, dz = (at.z - before.z) / l2
    let best = null
    for (const o of about(at, 9)) if (o.line && o.line !== l) for (const dir of [-1, 1]) {
      const to = o.line[o.i + dir * 2], ahead = to?.on && (to.x - at.x) * dx + (to.z - at.z) * dz, far = Math.hypot(o.x - at.x, o.z - at.z)
      if (!(ahead > 1.5) || (best && far >= best.far)) continue
      if (Array.from({ length: 19 }, (_, i) => (i + 1) / 20).every((k) => open(Math.round(at.x + (o.x - at.x) * k), Math.round(at.z + (o.z - at.z) * k)))) best = { far, o, dir }
    }
    return best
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
      if (to === q.at) {
        const way = onward(q)
        if (way) (to = way.o), (q.dir = way.dir)
        else (q.dir *= -1), (to = on(q.dir))
      }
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
  const kinds = [[], []] // where people may start now: in the halls, in the streets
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
    if (jumped || !counted || counted.folk !== sight.folk || Math.hypot(p.x - counted.x, p.z - counted.z) > 6) {
      counted = { x: p.x, z: p.z, folk: sight.folk }
      near = about(p, START[1] * sight.folk)
      wanted = near.reduce((a, q) => a + q.weight, 0)
    }
    let active = 0
    for (const q of list) {
      if (!q.active) continue
      if (jumped || Math.hypot(q.px - p.x, q.pz - p.z) > GONE * sight.folk) { q.active = false; if (q.at.post) q.at.taken = false; continue }
      active++
      q.progress += dt / q.walk
      const f = Math.min(1, q.progress)
      q.px = q.x + (q.X - q.x) * f
      q.pz = q.z + (q.Z - q.z) * f
      q.speed = Math.hypot(q.X - q.x, q.Z - q.z) > 0.1 ? 1 : 0
      q.yaw += Math.atan2(Math.sin(q.angle - q.yaw), Math.cos(q.angle - q.yaw)) * Math.min(1, dt * 6)
      if (f >= 1) next(q)
    }
    const most = Math.round(size * sight.crowd)
    // The slider went down: the farthest go home at once.
    if (active > most) for (const q of list.filter((q) => q.active).sort((a, b) => Math.hypot(b.px - p.x, b.pz - p.z) - Math.hypot(a.px - p.x, a.pz - p.z)).slice(0, active - most)) (q.active = false), active--, q.at.post && (q.at.taken = false)
    const room = Math.min(most, Math.round(Math.max(0, wanted * density * sight.crowd - others))) - active
    if (room <= 0 || !near.length) return
    // In the picture only at the far edge, where they are too small to see; behind the lens from a little nearer.
    const seen = (q) => eye && (q.x - eye.x) * (p.x - eye.x) + (q.z - eye.z) * (p.z - eye.z) > 0
    // (Two lists, filled again each time: while there is room for more people this is asked in every frame.)
    let halls = 0, streets = 0, share = 0
    for (const q of near) {
      if (q.square) share += q.weight
      if (!anywhere) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (!(d > (seen(q) ? START[1] * sight.folk - 2.5 : START[0] * sight.folk))) continue }
      if (q.square) kinds[0][halls++] = q
      else kinds[1][streets++] = q
    }
    kinds[0].length = halls
    kinds[1].length = streets
    if (!halls && !streets) return
    // The halls and the streets each keep their own share: those in a hall stay, those in a street walk on, so by turns alone the
    // halls would fill and the streets beside them empty.
    const inHalls = share / (wanted || 1)
    let n = anywhere ? room : Math.min(room, 2), out = active, within = 0
    for (const q of list) if (q.active && q.at.square) within++
    for (const q of list) if (n > 0 && !q.active) {
      const hall = within < inHalls * (out + 1), at = pick(kinds[hall ? 0 : 1]) || pick(kinds[hall ? 1 : 0])
      if (at) start(q, at, anywhere ? null : p), out++, (within += at.square ? 1 : 0)
      n--
    }
  }
  return { list, update, get wanted() { return wanted }, get active() { return list.filter((q) => q.active).length } }
}
