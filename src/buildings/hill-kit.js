// Which pieces of the hills' kit stand where in the bigger city: stairs (stairs.js), terrace walls and cliffs
// (retaining.js), and what grows on the closed ground. The kit: hills-far.js and hills-near.js, baked from
// tools/street/models. Pure: a list of things for town-batch.js, every height a true one.
//   things: { x, y, z, r, parts: [{ k, x, y, z, yaw, sx, sy, sz, lean }], tint, box? (what fades: view.js) }
// A piece's low side is its front (+z). lean: metres up for each metre along the piece, so that a wall's top follows a street.
import { atOnce } from '../streaming/turns.js'
import { PLAN, onSquare } from '../city/city-plan.js'
import { elevation, onFlags } from '../map/geography.js'
import { streetLines, freeLot, shops, walkable } from '../city/world.js'
import { toLocal } from '../city/streetplan.js'
import { noise } from '../terrain/ground.js'
import { plan } from '../../models/hills-far.js'
import { junctions, padAt } from '../map/junctions.js'
import { stairs, pointOn, rampAt, onStair, nearStair } from '../terrain/stairs.js'
import { walls, byWall, CAP, LONG } from '../terrain/retaining.js'
import { planted } from '../terrain/plants.js'
import { great } from '../landmarks/great.js'
import { answers } from '../city/written.js'
import { WALLS, readWalls } from '../city/walls-written.js'
export const roll = (x, z, n = 0) => { const v = Math.sin(x * 127.1 + z * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v) }
const PLAIN = [0xffffff, 0xffffff, 0xffffff]
const COURSE = 1.3, CLIFF = 9.75, CLIFF_WIDE = 6, CLIFF_DEEP = 5.8, CLIFF_OUT = 2.8, LAP = 0.45 // the kit's own sizes, metres
const pick = (list, v) => { let t = v * list.reduce((a, q) => a + q[1], 0); return (list.find((q) => (t -= q[1]) < 0) || list.at(-1))[0] }
const taken = (x, z) => { const s = streetLines.nearestPoint(x, z, 8); return !!(s && s.d < 0.35) || !!padAt(x, z, 2.7) || !!onStair(x, z, 1) }

const byStair = (x, z) => stairs.some((o) => o.segs.some((q) => { const t = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz)); return Math.hypot(x - q.x - t * q.dx, z - q.z - t * q.dz) < o.half + 5 }))
// (a wall's face alone may come closer: right up to a stair's side wall)
const across = (x, z) => { const s = streetLines.nearestPoint(x, z, 8); return !!(s && s.d < 0.35) || !!padAt(x, z, byStair(x, z) ? 0.5 : 2.7) || !!onStair(x, z, 0.45) }

export function stairThings() {
  const out = []
  for (const o of stairs) {
    const w = o.half > 2 ? 5 : 3, sx = (o.half * 2) / w
    for (const r of o.runs) {
      if (!r.kit) continue
      const up = r.y1 >= r.y0 ? 1 : -1, many = r.kit === 'land' ? Math.max(1, Math.round((r.s1 - r.s0) / 2.4)) : 1, l = (r.s1 - r.s0) / many
      for (let i = 0; i < many; i++) {
        const q = pointOn(o, r.s0 + l * (i + 0.5)), y = Math.min(r.y0, r.y1), h = Math.abs(r.y1 - r.y0)
        // What it hides from beside it: its side walls and what is between, in lengths that go up with the steps.
        const long = 3, bits = Array.from({ length: h ? long : 1 }, (_, j, n = h ? long : 1) => {
          const s = r.s0 + l * i + (l * (j + 0.5)) / n, a = pointOn(o, s), t = r.y0 + (r.y1 - r.y0) * ((s - r.s0) / (r.s1 - r.s0))
          return { x: a.x, z: a.z, w: l / n, d: o.half * 2 + 0.8, h: 2.6, base: t - 2, yaw: Math.atan2(-a.dz, a.dx) }
        })
        out.push({
          x: q.x, y: y + h / 2, z: q.z, r: 4.5, tint: PLAIN,
          parts: [{ k: r.kit === 'land' ? 'land' + w : `stair${w}_${r.kit}`, x: q.x, y, z: q.z, yaw: Math.atan2(-q.dx * up, -q.dz * up), sx, sy: r.kit === 'land' ? 1 : h / (r.kit * 0.1625), sz: l / (r.kit === 'land' ? 2.4 : r.kit * 0.4) }],
          box: { id: o.key, x: q.x, z: q.z, w: Math.abs(q.dx) * l + Math.abs(q.dz) * o.half * 2 + 2, d: Math.abs(q.dz) * l + Math.abs(q.dx) * o.half * 2 + 2, h: h + 0.6, boxes: bits },
        })
      }
    }
    // A lamp post on each side of the foot.
    const low = o.runs[0].y0 <= o.runs.at(-1).y1, q = pointOn(o, low ? 0 : o.len - 0.01), dir = low ? 1 : -1, y = rampAt(o, low ? 0 : o.len)
    for (const side of [-1, 1]) {
      const x = q.x - q.dz * side * (o.half + 0.2) + q.dx * dir * 0.25, z = q.z + q.dx * side * (o.half + 0.2) + q.dz * dir * 0.25
      if (!streetLines.nearestPoint(x, z, 4) || streetLines.nearestPoint(x, z, 4).d > -0.3) out.push({ x, y: y + 0.7, z, r: 1.2, tint: PLAIN, parts: [{ k: 'postLamp', x, y, z, yaw: Math.atan2(q.dx, q.dz), sx: 1, sy: 1, sz: 1 }] })
    }
  }
  return out
}

// Lengths of 20, 10 and 5 m that come nearest to a stretch; it is stretched or squeezed a little to fit.
export function lengths(l) {
  const list = []
  let left = l
  for (const k of [20, 10]) while (left > k * 0.86) list.push(k), (left -= k)
  if (left > 1.6 || !list.length) list.push(5)
  return list
}
// A stretch of a terrace wall in pieces: [[metres long, the kit's length, what the plan has there]], in order.
export function parts(from, to, features) {
  const out = [], plain = (a, b) => { if (b - a < 0.05) return; const list = lengths(b - a), s = (b - a) / list.reduce((m, k) => m + k, 0); for (const k of list) out.push([k * s, k, null]) }
  let at = from
  for (const f of features.filter((f) => f.at - f.w / 2 > from - 0.3 && f.at + f.w / 2 < to + 0.3).sort((a, b) => a.at - b.at)) {
    let a = Math.max(at, f.at - f.w / 2), b = Math.min(to, f.at + f.w / 2)
    if (a - at < 0.8) a = at // (no slivers between two)
    if (to - b < 0.8) b = to
    if (b - a < 1.4) continue
    plain(at, a)
    out.push([b - a, 5, f.kind])
    at = b
  }
  plain(at, to)
  return out
}
// The stretches of a wall with no street or stair through them: [from, to, free end at from, free end at to]
function stretches(q, first, last, rock) {
  const out = [], n = Math.max(1, Math.ceil(q.l / 0.4)), P = (t) => [q.x + q.dx * t + q.dz * 0.1, q.z + q.dz * t - q.dx * 0.1]
  let from = null
  for (let i = 0; i <= n; i++) {
    const t = (q.l * i) / n, shut = (rock ? taken : across)(...P(t))
    if (!shut && from === null) from = t ? t + (rock ? 0.3 : 0) : 0
    if ((shut || i === n) && from !== null) {
      const to = shut ? (q.l * (i - 1)) / n - (rock ? 0.3 : 0) : t
      // (where a street or a stair leaves its top less room, it is a piece of its own: only that much is squeezed)
      let a = from, was = null
      for (let u = from; !rock && u < to; u += 0.4) {
        const tight = depthAt(q, u, CAP) < CAP * 0.8
        if (was !== null && tight !== was && u - a > 1.2 && to - u > 1.2) out.push([a, u, a === from && (from > 0 || first), false]), (a = u)
        was = tight
      }
      if (to - from > 0.7) out.push([a, to, a === from && (from > 0 || first), shut || last])
      from = null
    }
  }
  return out
}
// How far before a point of a level floor's edge (n: outwards) a cliff really stands, or null (level-base.js).
// Cliffs that a building's own terrace walls stand before, once the game has that building: they shape the ground, but nobody sees them.
const OWN = { 'rock-caelian-68': 'divusclaudius', 'rock-caelian-69': 'divusclaudius', 'rock-caelian-70': 'divusclaudius', 'rock-caelian-71': 'divusclaudius' }
const cliffs = walls.filter((w) => w.rock)
export function rockBefore(x, z, nx, nz) {
  for (const w of cliffs) for (const q of w.segs) {
    if (q.dx * nz - q.dz * nx < 0.7) continue
    const t = (x - q.x) * q.dx + (z - q.z) * q.dz, out = (q.x + q.dx * t - x) * nx + (q.z + q.dz * t - z) * nz
    if (t > -0.3 && t < q.l + 0.3 && out > -0.5 && out < 4.5 && !taken(q.x + q.dx * t + q.dz * 0.1, q.z + q.dz * t - q.dx * 0.1)) return out
  }
  return null
}
// How far back a wall's top may reach at a place along it: over the bank, never on to a street.
export function depthAt(q, t, most) {
  for (let b = 0.2; b < most; b += 0.2) if (taken(q.x + q.dx * t + q.dz * (b + 0.15), q.z + q.dz * t - q.dx * (b + 0.15))) return Math.max(0.05, b - 0.4)
  return most
}
export const wallThings = () => atOnce(wallSteps())
export function* wallSteps(written = WALLS) {
  if (PLAN && written) return yield* readWalls(written, PLAIN)
  const out = [], banks = [], rims = []
  const planned = walls.some((w) => w.features.length)
  // Where one line of rock ends and another begins close by, the face goes on: how far the gap is, or null at a true end.
  const ends = walls.filter((w) => w.rock).flatMap((w) => { const a = w.segs[0], b = w.segs.at(-1); return [[w, a.x, a.z], [w, b.x + b.dx * b.l, b.z + b.dz * b.l]] })
  const meets = (w, last) => { const [, x, z] = ends.find((e, i) => e[0] === w && (i % 2 === 1) === last), d = Math.min(9, ...ends.filter((e) => e[0] !== w).map((e) => Math.hypot(e[1] - x, e[2] - z))); return d < 2.6 ? d : null }
  for (const w of walls) if (!great[OWN[w.id]]) for (const [i, q] of w.segs.entries()) {
    yield
    const here = w.features.map((f) => ({ ...f, at: f.at - q.s }))
    const top = (t) => q.t0 + ((q.t1 - q.t0) * t) / q.l, foot = (t) => q.f0 + ((q.f1 - q.f0) * t) / q.l
    const yaw = Math.atan2(-q.dz, q.dx), lean = (q.t1 - q.t0) / q.l, bend = (a, b) => a && b && a.dx * b.dx + a.dz * b.dz < 0.985
    const P = (t, back) => [q.x + q.dx * t + q.dz * back, q.z + q.dz * t - q.dx * back]
    for (const [from, to, a0, a1] of stretches(q, (i === 0 && !w.on0 && !(w.rock && meets(w, false) !== null)) || (!w.rock && bend(w.segs[i - 1], q)), (i === w.segs.length - 1 && !w.on1 && !(w.rock && meets(w, true) !== null)) || (!w.rock && bend(q, w.segs[i + 1])), w.rock)) {
      const rocks = Math.max(1, Math.round((to - from) / CLIFF_WIDE)), pieces = w.rock ? Array(rocks).fill([(to - from) / rocks, CLIFF_WIDE, null]) : parts(from, to, here)
      let t = from
      pieces.forEach(([l, k, what], n) => {
        const s = l / k, m = t + l / 2, h = Math.max(0.6, top(m) - Math.min(foot(t), foot(t + l), foot(m) + (Math.abs(lean) * l) / 2)), base = top(m) - h, [x, z] = P(m, 0), v = roll(x, z)
        const room = -0.2 * !!w.rock + Math.min(...Array.from({ length: 21 }, (_, i) => i / 20).map((u) => depthAt(q, t + l * u, CLIFF_DEEP))), parts = []
        const put = (k, x, y, z, sx, sy, sz = 1, more) => parts.push({ k, x, y, z, yaw, sx, sy, sz, lean, ...more })
        if (w.rock) {
          // Cliffs over ten metres are two or three rocks high, each standing a little further back.
          const rows = Math.ceil(h / (CLIFF * 1.12)), sy = h / rows / (CLIFF + 0.3), sz = Math.max(0.12, Math.min(1, room / CLIFF_DEEP))
          // (a street close to its foot: it stands further in)
          const shy = [0, 0.25, 0.5, 0.75, 1].some((u) => taken(...P(t + l * u, -0.7))) ? 0.7 * sz : 0
          // Each rock laps over the next, also where a line bends or another begins: or one looks between them, behind the hill.
          const free = (u) => !taken(...P(u, 0)) && !taken(...P(u, 2)), more = (last) => LAP + (i === (last ? w.segs.length - 1 : 0) && n === (last ? pieces.length - 1 : 0) ? (meets(w, last) || 0) / 2 : 0)
          const lo = !(a0 && n === 0) && free(t - more(false)) ? more(false) : 0, hi = !(a1 && n === pieces.length - 1) && free(t + l + more(true)) ? more(true) : 0
          for (let r = 0; r < rows; r++) {
            const back = CLIFF_OUT * sz + shy + (rows > 1 ? r * Math.min(0.9, (CLIFF_DEEP - CLIFF_OUT) * 0.2) * sz : 0), [a, b] = P(m + (hi - lo) / 2, back)
            const end = r === rows - 1 && h < 11 && l > 4 && ((a0 && n === 0) || (a1 && n === pieces.length - 1))
            put(end ? 'cliffEnd' : 'cliff' + 'ABC'[Math.floor(roll(x, z, r + 1) * 3)], a, base + (h / rows) * r, b, ((l + lo + hi) / CLIFF_WIDE) * 1.02 * (end && a0 && n === 0 ? -1 : 1), sy, sz)
          }
        } else {
          const high = Math.max(1, Math.min(3, Math.round(h / COURSE))), fits = Math.abs(s - 1) < 0.2 && Math.abs(h / (high * COURSE) - 1) < 0.2 && Math.abs(lean) < 0.03
          const own = what && ['vine', 'niche', 'drain', 'rough'].includes(what) && (high > 1 || what === 'drain' || what === 'rough') ? (what === 'rough' ? 'rough5_' : what + '_') + high : null
          const kind = own || (planned ? `wall${k}_${high}` : k === 5 && high > 1 && fits && v < 0.75 ? (v < 0.3 ? 'vine_' : v < 0.55 ? 'drain_' : 'niche_') + high : `${roll(w.segs[0].x, w.segs[0].z, 3) < 0.35 ? 'rough' : 'wall'}${k}_${high}`)
          put(kind, x, base, z, s, h / (high * COURSE), Math.max(0.1, Math.min(1, room / CAP)))
          // Where the ground behind lies lower than its top the wall is seen from there too: it gets a second face, turned about.
          if (room <= 1.7 && [0.2, 0.5, 0.8].some((u) => { const [e, f] = P(t + l * u, Math.min(room, CAP) + 0.6); return top(t + l * u) - elevation(e, f) > 0.5 })) {
            const [e, f] = P(m, Math.max(0.1, Math.min(1, room / CAP)) * CAP * 0.9)
            parts.push({ k: `wall${k}_${high}`, x: e, y: base, z: f, yaw: yaw + Math.PI, sx: s, sy: h / (high * COURSE), sz: 0.1, lean: -lean })
          }
          for (const [on, at] of [[a0 && n === 0, t + 0.45], [a1 && n === pieces.length - 1, t + l - 0.45]]) if (on && room > CAP * 0.8) { const [a, b] = P(at, 0); put('pier_' + high, a, base + lean * (at - m), b, 1, h / (high * COURSE), 1, { lean: 0 }) }
        }
        const low = Math.min(foot(t), foot(t + l)), [bx, bz] = P(m, 0.9)
        out.push({
          x, y: (top(m) + low) / 2, z, r: Math.hypot(l / 2, h / 2 + 1, 3), parts, tint: PLAIN,
          box: { id: w.id, x, z, w: Math.abs(q.dx) * l + 2, d: Math.abs(q.dz) * l + 2, h: Math.max(top(t), top(t + l)) - low, boxes: [{ x: bx, z: bz, w: l, d: CAP, h: Math.max(top(t), top(t + l)) - low, base: low, yaw }] },
        })
        // The strip behind the cap, over the bank (the ground's own jump lies under it). The last rock of a cliff falls away
        // to the ground: nothing lies level over that one, or it hangs in the air like a plank.
        // Where a street runs along the top it goes on to the paving's edge and comes down to it: the ground is sunk beneath
        // the paving, and one would look into a trench between the two.
        const back = (u, d) => {
          const s = w.rock && d < 3.45 && streetLines.nearestPoint(...P(u, d), 3), e = s && s.d > 0 && s.d < 1.3 ? s.d + 0.12 : 0, y = e && elevation(...P(u, d + e + 0.3))
          return e && Math.abs(y - top(u)) < 1 ? [...P(u, d + e), Math.min(y, top(u))] : [...P(u, d), top(u)]
        }
        const falls = parts.some((p) => p.k === 'cliffEnd')
        for (let u = 0; u < l && !falls; u += 2) {
          const u1 = Math.min(l, u + 2), d0 = Math.min(depthAt(q, t + u, 3.5), depthAt(q, t + (u + u1) / 2, 3.5)), d1 = Math.min(depthAt(q, t + u1, 3.5), depthAt(q, t + (u + u1) / 2, 3.5)), near = w.rock ? 0.9 : 1.7
          // Where the ground falls away again behind it, nobody should look at a bare edge: rocks and bushes stand along it.
          if (d0 > near && d1 > near) {
            const v = u + (u1 - u) / 2, d = Math.min(d0, d1), [rx, rz] = P(t + v, d - 0.35), [fx, fz] = P(t + v, d + 1.6)
            if (top(t + v) - elevation(fx, fz) > 0.6 && freeLot(rx, rz, 1.4, 1.4, 1.5) && !taken(rx, rz) && (streetLines.nearestPoint(rx, rz, 8)?.d ?? 9) > 2 && !padAt(rx, rz, 4)) { const k = pick([['shrub', 4], ['myrtle', 3], ['rockLow', 3], ['boulders', 2]], roll(rx, rz, 7)), size = 0.7 + roll(rx, rz, 8) * 0.3; rims.push({ x: rx, y: top(t + v) + 0.5, z: rz, r: 2.4, tint: PLAIN, parts: [{ k, x: rx, y: top(t + v) - 0.08, z: rz, yaw: roll(rx, rz, 9) * 6.283, sx: size, sy: size, sz: size }] }) }
          }
          if (d0 > near && d1 > near) banks.push([[...P(t + u, near), top(t + u)], [...P(t + u1, near), top(t + u1)], back(t + u1, d1), back(t + u, d0)])
        }
        t += l
      })
    }
  }
  // Along an edge in the open that the plan has neither wall nor rock for.
  const set = []
  for (const [x, z] of PLAN?.edges || []) {
    if (set.some(([a, b]) => Math.hypot(a - x, b - z) < 1.3)) continue
    set.push([x, z])
    const size = 0.55 + roll(x, z, 8) * 0.2, y = elevation(x, z)
    rims.push({ x, y: y + 0.5, z, r: 2.4, tint: PLAIN, box: { id: 'rocks', x, z, w: 6, d: 6, h: 2.2 * size, boxes: [{ x, z, w: 3.6 * size, d: 3.6 * size, h: 2.1 * size, base: y, yaw: 0 }] }, parts: [{ k: roll(x, z, 7) < 0.6 ? 'rockLow' : 'boulders', x, y: y - 0.08, z, yaw: roll(x, z, 9) * 6.283, sx: size, sy: size * 1.3, sz: size }] })
  }
  return { things: out, banks, rims }
}

// ---- What grows there. The plan gives patches and a kind for each; the pieces are thrown here.
const CROWN = { pineA: [13.4, 5], pineB: [11.8, 4.9], pineSmallA: [8.6, 3.9], pineSmallB: [7.7, 3.2], cypressA: [10, 1.1], cypressB: [7.6, 1], cypressSlim: [6.2, 0.6], oliveA: [4.7, 2.2], oliveB: [4.4, 2.6], fig: [4.6, 2.4], laurel: [5.1, 1.1], holmA: [8.3, 3.5], holmB: [9.3, 3.3], plane: [11.2, 4.7], pomegranate: [4.6, 2.4], beans: [2.6, 1], reeds: [2.3, 1.4], hedge: [2.2, 2], roses: [1.3, 2.6], wheat: [1.2, 2.2], herbs: [1, 1.7], flax: [1, 1.7], madder: [0.6, 1.7], lettuces: [0.6, 2.6], bouquet: [0.8, 0.6] }
// [metres between them, how many of those places are filled, [piece, share] ...]; a piece ending in * comes in three slopes.
const KINDS = {
  cypress: [4.2, 0.9, ['cypressA', 3], ['cypressB', 3], ['cypressSlim', 2]],
  'umbrella pine': [9.5, 0.95, ['pineA', 2], ['pineB', 2], ['pineSmallA', 2], ['pineSmallB', 1]],
  vines: [5.4, 1, ['vines', 1]],
  'kitchen garden': [5, 0.85, ['cabbages', 4], ['beans', 3], ['orchard', 2], ['hives', 1], ['fig', 1]],
  scrub: [2.7, 0.7, ['shrub*', 5], ['myrtle*', 4], ['grass*', 4], ['broom*', 2], ['flowers*', 2], ['acanthus*', 1], ['laurel', 0.4], ['oliveA', 0.5], ['oliveB', 0.4]],
  'rough rock': [2.9, 0.6, ['shrub*', 4], ['bramble*', 3], ['broom*', 3], ['grass*', 3], ['boulders', 0.7], ['rockLow', 0.8], ['rockTall', 0.5], ['rockLedge', 0.4]],
}
// Is a place inside an outline? Each outline's sides are kept by strips of 4 m from north to south: only those that cross the
// place's own line count, and some outlines have hundreds.
const strips = new Map()
function within(poly, x, z) {
  let s = strips.get(poly)
  if (!s) {
    strips.set(poly, (s = { from: Math.min(...poly.map((p) => p[1])), rows: [] }))
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [a, b] = poly[i], [p, r] = poly[j]
      for (let k = Math.floor((Math.min(b, r) - s.from) / 4); k <= Math.floor((Math.max(b, r) - s.from) / 4); k++) (s.rows[k] ??= []).push(a, b, p, r)
    }
  }
  const row = s.rows[Math.floor((z - s.from) / 4)]
  let c = false
  if (row) for (let i = 0; i < row.length; i += 4) if (row[i + 1] > z !== row[i + 3] > z && x < ((row[i + 2] - row[i]) * (z - row[i + 1])) / (row[i + 3] - row[i + 1]) + row[i]) c = !c
  return c
}
// Would something this high and wide stand before somebody on a stair, seen from behind him, on his way up or down?
// The lens is up to 27 m off and looks down at him: the sight line climbs at least a quarter as fast as it goes back.
const looks = stairs.flatMap((o) => Array.from({ length: Math.ceil(o.len / 1.5) }, (_, i) => ({ ...pointOn(o, Math.min(o.len, i * 1.5)), y: rampAt(o, Math.min(o.len, i * 1.5)) })))
export const hides = (x, z, top, wide) => looks.some((q) => {
  const a = x - q.x, b = z - q.z
  if (Math.abs(a) > 31 + wide || Math.abs(b) > 31 + wide) return false // (neither of the two below can be true)
  const along = Math.abs(a * q.dx + b * q.dz), side = Math.abs(b * q.dx - a * q.dz)
  return Math.hypot(a, b) < 6 + wide || (along < 27 && side < wide + 1 + along * 0.06 && top > q.y + along * 0.25)
})
const TALL = /^(shrub|myrtle|broom|bramble|laurel|olive|fig|pine|cypress|holm|plane|pomegranate|orchard|beans|reeds|hedge|bouquet|rock|boulders)/
const LOT = 12 // metres: what stands in one square of this is one thing, so few have to be looked at each frame
const WEEDS = 42 // metres from a stair's end
const CORNER = 20 // metres from where streets bend or meet
function corners() {
  const out = junctions.map((j) => [j.x, j.z])
  for (const { pts } of PLAN.roads) for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], u = Math.atan2(b[1] - a[1], b[0] - a[0]), v = Math.atan2(c[1] - b[1], c[0] - b[0])
    if (Math.cos(u - v) < 0.97 && !out.some(([x, z]) => Math.hypot(x - b[0], z - b[1]) < 8)) out.push(b)
  }
  return out
}
// Where tufts stand together (0 to 1), the same patches the ground is greener in (ground.js).
const clump = (x, z) => noise(x, z, 9) * 0.7 + noise(x + 300, z, 4) * 0.3
const atDoor = (q, x, z, more = 0) => { const [u, v] = toLocal(q, x, z); return Math.abs(u) < q.w / 2 + 0.5 + more && v > 0 && v < q.d / 2 + 3 + more * 2 }
// The walls' stretches by 32 m squares, each with every one that comes within 4 m of it.
const wallsBy = new Map()
const underWall = (x, z) => {
  if (!wallsBy.size) for (const w of walls) for (const q of w.segs) {
    const X = q.x + q.dx * q.l, Z = q.z + q.dz * q.l
    for (let i = Math.floor((Math.min(q.x, X) - 4) / 32); i <= Math.floor((Math.max(q.x, X) + 4) / 32); i++) for (let j = Math.floor((Math.min(q.z, Z) - 4) / 32); j <= Math.floor((Math.max(q.z, Z) + 4) / 32); j++) {
      const k = i * 65536 + j
      wallsBy.has(k) ? wallsBy.get(k).push(q) : wallsBy.set(k, [q])
    }
  }
  return !!wallsBy.get(Math.floor(x / 32) * 65536 + Math.floor(z / 32))?.some((q) => { const n = byWall(q, x, z); return n && n.back > -1.6 && n.back < 3.4 })
}
export const plantThings = () => atOnce(plantSteps())
export function* plantSteps() {
  const lots = new Map()
  // What grows at each place of the rows: 0 nothing, or its place in the kind's list from 1 on. Written down (written.js), and so asked first
  // and for every place. (Safari rounds the last digit of a length otherwise than Chrome does. So that must not decide which way the rows
  // run; and what was drawn for a place would be another plant there, one that nobody has looked at whether it hides the street.)
  const grows = answers('plants')
  for (const { kind, poly, holes = [] } of PLAN?.planting || []) {
    yield
    const [step, share, ...list] = KINDS[kind] || KINDS.scrub
    // In rows along the patch's longest side.
    let long = [1, 0], most = 0
    poly.forEach(([a, b], i) => { const [c, d] = poly[(i + 1) % poly.length], l = Math.hypot(c - a, d - b); if (l > most + 1e-6) (most = l), (long = [(c - a) / l, (d - b) / l]) })
    const [cx, cz] = [poly.reduce((a, p) => a + p[0], 0) / poly.length, poly.reduce((a, p) => a + p[1], 0) / poly.length], R = Math.max(...poly.map((p) => Math.hypot(p[0] - cx, p[1] - cz)))
    const rows = kind === 'vines' ? 2.6 : step, span = (k) => { const l = poly.map((p) => p[k]); return [Math.min(...l), Math.max(...l)] }, [x0, x1] = span(0), [z0, z1] = span(1)
    for (let u = -R; u <= R; u += step) for (let v = -R; v <= R; v += rows) {
      const thrown = () => { const j = kind === 'vines' ? 0 : step * 0.55, a = u + (roll(u + cx, v + cz) - 0.5) * j, b = v + (roll(u + cx, v + cz, 1) - 0.5) * j; return [cx + long[0] * a - long[1] * b, cz + long[1] * a + long[0] * b] }
      const slope = (x, z) => [(elevation(x + 1.5, z) - elevation(x - 1.5, z)) / 3, (elevation(x, z + 1.5) - elevation(x, z - 1.5)) / 3]
      const here = grows.next(() => {
        const X = cx + long[0] * u - long[1] * v, Z = cz + long[1] * u + long[0] * v // (its row's own place: thrown less than a step from there)
        if (X < x0 - step || X > x1 + step || Z < z0 - step || Z > z1 + step) return 0
        const [x, z] = thrown()
        if (roll(x, z, 2) > share || !within(poly, x, z) || holes.some((h) => within(h, x, z))) return 0
        const s = streetLines.nearestPoint(x, z, 8)
        if ((s && s.d < (kind === 'vines' ? 3.4 : 1.4)) || ((!KINDS[kind] || /scrub|rock/.test(kind)) && onFlags(x, z, 1)) || padAt(x, z, 4) || onSquare(x, z, 2.2) || PLAN.clearings.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || !freeLot(x, z, 1.4, 1.4, 1.5) || onStair(x, z, 2) || (nearStair(x, z, 3) && !onStair(x, z, 3)) || underWall(x, z)) return 0
        if (Math.hypot(...slope(x, z)) > 1.2) return 0
        const nth = (k) => list.findIndex((q) => q[0] === k) + 1, k = pick(list, roll(x, z, 3)), size = 0.85 + roll(x, z, 4) * 0.3, y = elevation(x, z), crown = CROWN[k]
        if (crown && (hides(x, z, y + crown[0] * size, crown[1]) || (s && s.d < Math.max(2.2, crown[1] * 0.6)))) return kind === 'scrub' ? nth('grass*') : 0
        return /^(boulders|rock)/.test(k) && ((s && s.d < 2.6) || padAt(x, z, 4)) ? nth('grass*') : nth(k)
      })
      if (!here) continue
      const [x, z] = thrown(), [gx, gz] = slope(x, z), grade = Math.hypot(gx, gz), size = 0.85 + roll(x, z, 4) * 0.3, y = elevation(x, z)
      let k = list[here - 1][0]
      const cover = k.endsWith('*'), yaw = cover && grade >= 0.15 ? Math.atan2(-gx, -gz) : kind === 'vines' ? Math.atan2(-long[1], long[0]) : roll(x, z, 5) * 6.283
      if (cover) k = k.slice(0, -1) + (grade < 0.15 ? '' : grade < 0.5 ? '_up' : '_steep')
      const id = Math.floor(x / LOT) + ',' + Math.floor(z / LOT)
      if (!lots.has(id)) lots.set(id, [])
      lots.get(id).push({ k, x, y: y - 0.08, z, yaw, sx: size, sy: size, sz: size })
    }
  }
  // Open ground round both ends of a stair, and in the corners where streets bend or meet: low tufts in patches, thicker along the
  // foot of a wall and with a bush there now and then, off the ways and clear of doors, so that it is not bare sand.
  const been = new Set(), beds = (PLAN?.planting || []).map(({ poly }) => [poly, ...[0, 1].flatMap((k) => { const l = poly.map((p) => p[k]); return [Math.min(...l), Math.max(...l)] })])
  const planned = (x, z) => beds.some(([poly, a, b, c, d]) => x >= a && x <= b && z >= c && z <= d && within(poly, x, z))
  const rows = new Map(), cell = (x, z) => Math.floor(x / 20) + ',' + Math.floor(z / 20) // every house's front has its slabs
  for (const q of PLAN?.plots || []) for (let a = -20; a <= 20; a += 20) for (let b = -20; b <= 20; b += 20) { const k = cell(q.x + a, q.z + b); rows.has(k) ? rows.get(k).push(q) : rows.set(k, [q]) }
  const fronts = (x, z) => rows.get(cell(x, z)) || []
  grows.end()
  const weeds = answers('weeds') // 0 nothing, 1 a tuft, 2 a bush
  const places = [...stairs.flatMap((o) => [pointOn(o, 0), pointOn(o, o.len)]).map((p) => [p.x, p.z, WEEDS]), ...(PLAN ? corners().map(([x, z]) => [x, z, CORNER]) : [])]
  for (const [X, Z, R] of places) {
    yield
    for (let a = -R; a <= R; a += 2) for (let b = -R; b <= R; b += 2) {
      if (Math.hypot(a, b) > R) continue
      const i = Math.round((X + a) / 2) * 2, j = Math.round((Z + b) / 2) * 2, spot = () => [i + (roll(i, j, 11) - 0.5) * 1.5, j + (roll(i, j, 12) - 0.5) * 1.5]
      const here = weeds.next(() => {
        const id0 = i + ',' + j
        if (been.has(id0)) return 0
        been.add(id0)
        const [x, z] = spot(), thick = 1.5 * clump(x, z) - 0.32, chance = roll(i, j, 13), foot = R === CORNER
        if (chance > thick + (foot ? 0.35 : 0)) return 0
        const d = streetLines.nearestPoint(x, z, 18)?.d ?? 18
        if (d < 1.6 || !freeLot(x, z, 1.2, 1.2, foot ? 0.3 : 1.2)) return 0
        const wall = foot && !freeLot(x, z, 1.2, 1.2, 1.9)
        if (!wall && chance > thick) return 0
        if (onFlags(x, z, 1.2)) return 0 // (never out of the Forum's flags, nor over their edge)
        if (padAt(x, z, 4) || onSquare(x, z, 1.5) || onStair(x, z, 1.5) || !walkable(Math.round(x), Math.round(z)) || planned(x, z)) return 0
        if (PLAN.clearings.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || PLAN.loose.some(([, , a, b]) => Math.hypot(x - a, z - b) < 2.6) || shops.some((q) => Math.abs(q.x - x) < 14 && Math.abs(q.z - z) < 14 && atDoor(q, x, z, foot ? 1.2 : 0)) || (foot && fronts(x, z).some((q) => atDoor(q, x, z, 1.2)))) return 0
        return wall && d > 2.5 && roll(i, j, 17) < 0.22 ? 2 : 1
      })
      if (!here) continue
      const [x, z] = spot(), bush = here === 2, size = (bush ? 0.45 : 0.55) + roll(i, j, 14) * 0.4, id = Math.floor(x / LOT) + ',' + Math.floor(z / LOT)
      if (!lots.has(id)) lots.set(id, [])
      lots.get(id).push({ k: bush ? (roll(i, j, 15) < 0.5 ? 'shrub' : 'myrtle') : roll(i, j, 15) < 0.78 ? 'grass' : 'flowers', x, y: elevation(x, z) - 0.08, z, yaw: roll(i, j, 16) * 6.283, sx: size, sy: size, sz: size, low: bush })
    }
  }
  weeds.end()
  yield
  // Single things where the plan puts them: a tree in a court or by a wall, a fountain at the foot of a stair.
  for (const [kit, k, x, z, yaw, sx, sy] of PLAN?.loose || []) {
    if (!plan[k] || !/horti|scalae/.test(kit)) continue
    const id = Math.floor(x / LOT) + ',' + Math.floor(z / LOT)
    if (!lots.has(id)) lots.set(id, [])
    lots.get(id).push({ k, x, y: elevation(x, z) - (kit === 'horti' ? 0.08 : 0), z, yaw, sx, sy, sz: Math.abs(sx), placed: true })
  }
  yield
  strips.clear() // (nothing asks again)
  wallsBy.clear()
  return [...lots.values()].map(lot)
}
// What the rest of the city grows (plants.js), in squares of the same size.
export function cityPlants() {
  const lots = new Map()
  for (const p of planted) {
    // (A big pine is a thing by itself: a row does not fade, nor change over, by the piece.)
    const id = BIG[p.k] ? p : Math.floor(p.x / LOT) + ',' + Math.floor(p.z / LOT)
    lots.has(id) ? lots.get(id).push(p) : lots.set(id, [p])
  }
  return [...lots.values()].map(lot)
}
// The big pines are open below: he is seen between their trunks. What stands before him is a trunk or the crown, whose
// underside is this high. And they are so large that their middle and far versions do from nearer by, at the head of the
// list of what is near (town-batch.js), so that a stair or a wall never goes without its fine one for a pine.
const BIG = { pineA: 9.8, pineB: 8.6 }, EARLY = 1.5
const boxesOf = (p) => {
  const [a, , b, c, h, d] = plan[p.k].box, low = BIG[p.k] * p.sy, whole = { x: p.x, z: p.z, w: (c - a) * p.sx * 0.8, d: (d - b) * p.sz * 0.8, h: h * p.sy, base: p.y, yaw: p.yaw }
  return BIG[p.k] ? [{ ...whole, base: p.y + low, h: h * p.sy - low }, { ...whole, w: 0.8, d: 0.8, h: low }] : [whole]
}
// One thing for all that grows in a square.
function lot(parts) {
  const mid = (f) => parts.reduce((a, p) => a + f(p), 0) / parts.length, x = mid((p) => p.x), z = mid((p) => p.z), lo = Math.min(...parts.map((p) => p.y)), hi = Math.max(...parts.map((p) => p.y + (CROWN[p.k]?.[0] || 2) * p.sy)), y = (lo + hi) / 2
  // Anything there as tall as his chest can stand before him, and fades.
  const tall = parts.filter((p) => TALL.test(p.k) && !p.low), wide = (p) => (CROWN[p.k]?.[1] || 1.1) * p.sx, all = Math.max(0, ...parts.map((p) => Math.hypot(p.x - x, p.z - z) + wide(p)))
  const box = tall.length && { id: 'plants', x, z, w: all * 2, d: all * 2, h: hi - lo, boxes: tall.flatMap(boxesOf) }
  return { ...(box && { box }), x, y, z, r: Math.max(...parts.map((p) => Math.hypot(p.x - x, p.z - z))) + (hi - lo) / 2 + 2, parts, tint: PLAIN, ...(parts.every((p) => /^(grass|flowers)$/.test(p.k) || p.low) && { small: 2.4 }), ...(parts.every((p) => BIG[p.k]) && { small: EARLY, big: { low: lo + BIG[parts[0].k] * parts[0].sy, top: hi, wide: wide(parts[0]) } }) }
}
export { LONG, CLIFF_DEEP }
