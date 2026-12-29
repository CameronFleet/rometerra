// M2 (W6, Cameron 20:59): "Caesar comes to Rome", the arrival cutscene that opens The Doors of Saturn (1.7).
// Pure timing, cameras and staging, so Node can test them; arrival-film-view.js draws it on the city renderer.
// Five shots, each with its own voiceover clip and caption (text-ink2 arrival.film): the news riding in,
// the city emptying up the Via Flaminia, the Thirteenth marching in through the Porta Capena arch, Caesar
// on foot with his lictors in the Forum, and his pickets on the treasury steps.
import { resting } from '../../stories/old.js'
import { city } from '../map/extent.js'
import { direction, placed, turned } from '../city/city-turn.js'
import { PLAN } from '../city/city-plan.js'
import { viae } from '../map/viae.js'
import { text as text2 } from '../../quests/text-ink2.js'
import { cityMood } from '../city/city-mood.js'

export const FILM_QUEST = 'doors'
// Seconds per shot. Each is a little longer than its voiceover clip (assets/narration/arrival-<id>.mp3).
export const SHOTS = [
  { id: 'news', dur: 12.5 },
  { id: 'exodus', dur: 13 },
  { id: 'march', dur: 14.5 },
  { id: 'caesar', dur: 11 },
  { id: 'treasury', dur: 9 },
]
export const LENGTH = SHOTS.reduce((a, b) => a + b.dur, 0)
export const voice = (id) => 'assets/narration/arrival-' + id + '.mp3'
export const lines = Object.fromEntries(text2.arrival.film.map((f) => [f.id, f.line]))

// The film plays once per player, when the arrival mood starts (1.7 begun, not done), and is remembered in
// the quest's flags so a reload does not play it again.
export const seen = (s) => !!s.quests?.[FILM_QUEST]?.flags?.film
// Only at the very start of 1.7 (its card or the summons), so an old save part-way through is not interrupted.
export const wanted = (s) => cityMood(s).id === 'arrival' && !seen(s) && (s.quests?.[FILM_QUEST]?.at ?? 0) <= 1 && !resting(s, FILM_QUEST)
export function markSeen(s) {
  const q = s.quests?.[FILM_QUEST]
  if (q) q.flags = { ...(q.flags || {}), film: 'seen' }
}

export function shotAt(t) {
  let t0 = 0
  for (const [i, sh] of SHOTS.entries()) {
    if (t < t0 + sh.dur) return { ...sh, i, local: Math.max(0, t - t0), k: Math.max(0, (t - t0) / sh.dur) }
    t0 += sh.dur
  }
  return null
}

const high = ([x, y, z]) => { const [a, b] = placed(x, z); return [a, y, b] } // a camera's place in the city
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const smooth = (k) => k * k * (3 - 2 * k)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

// ---- where things are -----------------------------------------------------------------------------------
// The Porta Capena arch, where the Via Appia comes in (geography.js gates 'Appia'), and the way into the city.
export const GATE = { x: city(638), z: city(971) }
const inward = [-71 / 157.1, -140 / 157.1] // towards the city, down the Via Appia
const across = [-inward[1], inward[0]]
const OUTSIDE = [-25 / 93.4, -90 / 93.4] // the Via Appia's last stretch, run backwards (d < 0 is outside the gate)
export const ROAD = { inward, across }
// The courier's road into the Forum (the Via Sacra), the road out (the Via Flaminia), Caesar's walk.
// (The rider and Caesar cover the same ground in the same seconds at any scale: the far end moves, the way there does not.)
const way = ([x, z], back) => { const [a, b] = direction(back); return { from: [x + a, z + b], to: [x, z] } }
export const COURIER = PLAN ? { from: [72, 28], to: [8, -9] } : way(placed(-2, -13), [72, 37]) // (the bigger city: down the street past the Regia, clear of the houses, the stalls and the crowd)
export const EXODUS = { from: [city(-47.5), city(-70)], dir: [-66 / 131.7, -114 / 131.7] } // towards the Porta Fontinalis
// The bigger city's Via Flaminia bends, and starts where the Clivus Argentarius ends: there they keep to the road itself.
const outward = PLAN ? viae.find((v) => v.key === 'via-flaminia-urbs').segs.map((q) => ({ x: q.X, z: q.Z, dx: -q.dx, dz: -q.dz, l: q.l })).reverse() : null
// So many metres out along it, `lane` metres to the right of its middle: [x, z, the way it goes there].
export function leaving(d, lane = 0) {
  let [x, z, dx, dz] = [...EXODUS.from, ...EXODUS.dir]
  if (outward) for (const q of outward) { ;({ x, z, dx, dz } = q); if (d <= q.l) break; if (q !== outward.at(-1)) d -= q.l }
  return [x + dx * d - dz * lane, z + dz * d + dx * lane, Math.atan2(dx, dz)]
}
export const WALK = way(placed(-31, -1.5), [19, 3])
const CROWD = turned(6, -6), PAST = turned(-10, -50 / 3)

// Positions of the moving people in shot `id` at `local` seconds: lists of [x, z, yaw, bob] per kind. Horses also carry metres of stride.
export function staging(id, local) {
  const out = { legionary: [], signifer: [], aquilifer: [], rider: [], citizen: [], senator: [], woman: [], cart: [], courier: [], caesar: [], lictor: [], guard: [] }
  const gait = (phase) => 0.06 * Math.abs(Math.sin(phase))
  if (id === 'news') {
    const k = clamp(local / 8)
    const [x, z] = mix(COURIER.from, COURIER.to, k)
    const yaw = Math.atan2(COURIER.to[0] - COURIER.from[0], COURIER.to[1] - COURIER.from[1])
    const travel = Math.hypot(x - COURIER.from[0], z - COURIER.from[1])
    out.courier.push([x, z, yaw, 0, k < 1 ? travel : null])
    // People in the Forum turn to watch him come in, then gather round.
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2
      const r = 6 + (i % 3) * 1.7 - clamp((local - 8) / 3) * 2.5
      const px = CROWD[0] + Math.cos(a) * r,
        pz = CROWD[1] + Math.sin(a) * r
      const list = i % 4 === 0 ? out.senator : i % 3 === 0 ? out.woman : out.citizen
      list.push([px, pz, Math.atan2(x - px, z - pz), 0])
    }
  }
  if (id === 'exodus') {
    // The ones who backed Pompey leave up the Via Flaminia with carts of silver; walkers, litters, slaves with chests.
    for (let i = 0; i < 46; i++) {
      const lane = ((i * 7) % 5) - 2
      const d = 2.5 + i * 1.7 + local * 1.7 * (1 + (i % 3) * 0.12)
      const [x, z, yaw] = leaving(d, lane * 1.1)
      const list = i % 5 === 0 ? out.senator : i % 4 === 1 ? out.woman : out.citizen
      list.push([x, z, yaw + 0.1 * Math.sin(i), gait(local * 6 + i)])
    }
    for (let i = 0; i < 4; i++) {
      const d = 9 + i * 19 + local * 1.5
      const side = i % 2 ? 2.2 : -2.2
      // Share a pose within each pair, with the rear team three samples behind.
      const travel = local * 1.5 * Math.hypot(...EXODUS.dir) + (i < 2 ? 0.48 : 0)
      const [x, z, yaw] = leaving(d, -side)
      out.cart.push([x, z, yaw, 0, travel])
    }
  }
  if (id === 'march') {
    // The Thirteenth comes in four abreast: horsemen first, then the eagle and the standards, then the column.
    // The head starts just inside the arch; the rest are still on the Via Appia outside it.
    const head = -8 + local * 2.8
    // Inside the arch the column follows the road in; outside, the Via Appia comes up from the south.
    const at = (back, lane) => {
      const d = head - back
      const [ux, uz] = d >= 0 ? inward : OUTSIDE
      return [GATE.x + ux * d + across[0] * lane, GATE.z + uz * d + across[1] * lane]
    }
    const yaw = Math.atan2(inward[0], inward[1])
    const outYaw = Math.atan2(OUTSIDE[0], OUTSIDE[1])
    const facing = (back) => (head - back >= 0 ? yaw : outYaw)
    for (let r = 0; r < 2; r++) {
      const back = r * 3.2
      const inside = Math.max(head - back, 0)
      const travel = (2.8 * local - inside) * Math.hypot(...OUTSIDE) + inside * Math.hypot(...inward)
      for (const lane of [-1.3, 1.3]) out.rider.push([...at(back, lane), facing(back), 0, travel + r * 0.8])
    }
    for (const lane of [-1.8, 1.8]) out.signifer.push([...at(7.6, lane), facing(7.6), gait(local * 5.5 + 1)])
    out.aquilifer.push([...at(9.4, 0), facing(9.4), gait(local * 5.5)])
    for (let rank = 0; rank < 34; rank++) {
      const back = 12 + rank * 1.55 + (rank >= 17 ? 2 : 0)
      if (rank === 17) out.signifer.push([...at(back - 1.6, 0), facing(back - 1.6), gait(local * 5.5 + rank)])
      for (let lane = 0; lane < 4; lane++) out.legionary.push([...at(back, (lane - 1.5) * 1.15), facing(back), gait(local * 5.5 + rank * 0.7)])
    }
  }
  if (id === 'caesar') {
    const k = clamp(local / 10)
    const [x, z] = mix(WALK.from, WALK.to, k)
    const dir = [WALK.to[0] - WALK.from[0], WALK.to[1] - WALK.from[1]]
    const len = Math.hypot(...dir)
    const f = [dir[0] / len, dir[1] / len]
    const yaw = Math.atan2(f[0], f[1])
    const b = gait(local * 4.5)
    out.caesar.push([x, z, yaw, b])
    // Lictors go before a magistrate in single file, fasces on the shoulder; his guard behind.
    // (A proconsul had twelve.)
    for (let i = 0; i < 12; i++) out.lictor.push([x + f[0] * (3.4 + i * 1.15), z + f[1] * (3.4 + i * 1.15), yaw, gait(local * 4.5 + i)])
    for (const lane of [-1, 0, 1]) out.guard.push([x - f[0] * 1.8 - f[1] * lane * 1.1, z - f[1] * 1.8 + f[0] * lane * 1.1, yaw, gait(local * 4.5 + lane)])
    // His men line the way, facing in; a few townspeople hurry off out of it.
    for (let i = 0; i < 9; i++)
      for (const side of [-1, 1]) {
        const px = WALK.from[0] + dir[0] * (i / 8) - f[1] * side * 3.6,
          pz = WALK.from[1] + dir[1] * (i / 8) + f[0] * side * 3.6
        out.legionary.push([px, pz, Math.atan2(f[1] * side, -f[0] * side), 0])
      }
    for (let i = 0; i < 8; i++) {
      const side = i % 2 ? 1 : -1
      const along = 0.15 + (i / 8) * 0.8
      const run = 4.5 + local * (2.2 + (i % 3) * 0.4)
      const px = WALK.from[0] + dir[0] * along - f[1] * side * run,
        pz = WALK.from[1] + dir[1] * along + f[0] * side * run
      ;(i % 3 ? out.citizen : out.woman).push([px, pz, Math.atan2(-f[1] * side, f[0] * side), gait(local * 9 + i) * 1.6])
    }
  }
  return out
}

// ---- cameras ----------------------------------------------------------------------------------------------
// { eye, aim, fov } for shot `id` at k (0..1 through the shot). Close shots narrow on a phone held upright.
export function camera(id, k, local = 0) {
  const e = smooth(clamp(k))
  if (id === 'news') {
    const [x, z] = staging('news', local).courier[0]
    // From the west end of the Via Sacra as the rider comes down it at us, the Forum watching.
    return { eye: mix(high([-12, 5.6, -20]), high([-10, 4.6, -18]), e), aim: [x * 0.7 + PAST[0] * 0.3, 1.6, z * 0.7 + PAST[1] * 0.3], fov: 52 }
  }
  if (id === 'exodus') {
    const [a, b, c] = [0.5, 7.5, 50].map((d) => leaving(d))
    return { eye: mix([a[0], 4.4, a[1]], [b[0], 6.9, b[1]], e), aim: [c[0], 2.4, c[1]], fov: 50 }
  }
  if (id === 'march') {
    // Low at the roadside as the horsemen come at us, then easing back and up a little as the column
    // pours through the arch (the gatehouse and the aqueduct behind are too close for a crane).
    const p = (d, side, y) => [GATE.x + inward[0] * d + across[0] * side, y, GATE.z + inward[1] * d + across[1] * side]
    const back = smooth(clamp((k - 0.3) / 0.7))
    return { eye: mix(p(14, 2.6, 1.7), p(18, 3.4, 4.8), back), aim: mix(p(-6, 0, 3), p(-8, 0, 2.2), back), fov: 52 }
  }
  if (id === 'caesar') {
    const st = staging('caesar', local)
    const [x, z, yaw] = st.caesar[0]
    const f = [Math.sin(yaw), Math.cos(yaw)]
    const side = [f[1], -f[0]] // his left, the side of the cloak and its brooch
    // A close-up on his face as he walks, then back to take in the lictors and the line of his men.
    const close = smooth(clamp((k - 0.5) / 0.35))
    // (From in front and to one side, past the file of lictors.)
    const eye = mix([x + f[0] * 2.9 + side[0] * 2.3, 2.15, z + f[1] * 2.9 + side[1] * 2.3], [x + f[0] * 8 + side[0] * 1.5, 7.5, z + f[1] * 8 + side[1] * 1.5], close)
    const aim = mix([x, 1.9, z], [x - f[0] * 0.5, 0.8, z - f[1] * 0.5], close)
    return { eye, aim, fov: 44 + close * 10 }
  }
  // treasury: from the Forum up to the Temple of Saturn and its pickets, Caesar holding court below.
  if (PLAN) return { eye: mix([-27, 2.6, 2], [-24, 10, 11], e), aim: mix([-44, 3.2, -20], [-45, 3, -24], e), fov: 52 } // (the temple's front looks down the Vicus Iugarius there)
  return { eye: mix(high([-24, 2.6, 9]), high([-19, 10, 15]), e), aim: mix(high([-40, 3.2, -6]), high([-42, 3, -8]), e), fov: 52 }
}

// ---- music ----------------------------------------------------------------------------------------------
// Notes for the swell as the column comes through the gate: [time in the march shot, notes, length].
export const SWELL = [
  [0.4, [98, 147, 196], 1.6],
  [2.2, [110, 165, 220], 1.6],
  [4, [131, 196, 262], 1.8],
  [6, [147, 220, 294, 370], 2.2],
  [8.4, [98, 196, 294, 392, 494], 3.2],
]
// The marching drum: one beat a pace, louder as the column nears.
export const drumBeats = (from, to) => {
  const out = []
  for (let t = Math.ceil(from / 0.52) * 0.52; t < to; t += 0.52) out.push(t)
  return out
}
