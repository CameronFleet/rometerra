// M3 (W3): the barge between Rome and Ostia. The rule for who may ride, where it lies, how a goal in the other place
// becomes a walk to the quay, and the film of the first ride (its shots, cameras and lengths). Pure: no DOM, no
// three.js; barge-view.js draws it and abroad.js runs it.
import { plain } from '../map/extent.js'
import { regions, regionOf } from '../map/regions.js'
import { bank, river } from '../map/geography.js'
import { PLACES, SHIPS, CX } from './ostia.js'
import { beginner } from '../game/tutorial.js'
import { isOpen } from '../buildings/gates.js'
import { text } from '../../quests/text-ostia.js'

// ---- Who may ride ----
// The one place this is decided. Until Bread and Water comes out: anyone whose First Day is behind him may go and look
// round. It is worked out from the save each time and never written there, so when 4.2 opens the barge (the unlock
// `barge`, or `ostia`) only this line changes. Anyone who has been may always go again, and the way home is always
// open: nobody is left standing in Ostia.
export const canRide = (s) => !beginner(s) || isOpen(s, 'barge') || isOpen(s, 'ostia') || !!s.flags?.[SEEN.down]
// What the save remembers: that the film of the first ride, and of the first way home, has been seen. Flags are the
// one place both older builds (f629f9c, 069587c) carry a name they do not know.
export const SEEN = { down: 'barge-down', up: 'barge-up' }
export const firstRide = (s, way) => !s.flags?.[SEEN[way]]
export const markRide = (s, way) => ((s.flags ??= {})[SEEN[way]] = true)

// ---- Where it lies ----
// Rome: the open bank between the river and the wall, just below the Salt Quay. `at` is where he stands to go aboard
// (and steps ashore), `man` the bargeman, `barge` the hull's middle. Ostia's hull is one of ostia.js SHIPS.
const [quayX, quayZ] = bank(-213, 142), // (on the water's edge)
  quay = { x: quayX, z: quayZ }
const hull = SHIPS.find((q) => q.id === 'barge')
export const QUAYS = {
  rome: { id: 'barge-rome', world: 'rome', ...quay, man: { x: quay.x - 3, z: quay.z - 2 }, barge: { x: quay.x - 8.7, z: quay.z - 2.6, yaw: 0.46 } },
  ostia: { id: 'barge-ostia', world: 'ostia', x: PLACES.landing.x, z: PLACES.landing.z, man: { x: PLACES.landing.x - 2, z: PLACES.landing.z - 2.6 }, barge: { x: CX + hull.x, z: hull.z, yaw: hull.yaw } },
}
export const worldOf = (p) => regionOf(p)?.id || 'rome'
export const worldName = (id) => regions[id]?.name || 'Rome'
export const wayTo = (id) => (id === 'rome' ? 'up' : 'down')
// The quay a goal in the other place is reached from, as something the arrow, the maps and travel() can use, or null when
// the goal is in the world he stands in. `via` is the real goal.
export function leg(p, goal) {
  if (!goal || !Number.isFinite(goal.x) || worldOf(goal) === worldOf(p)) return null
  const here = worldOf(p),
    q = QUAYS[here]
  return { id: q.id, type: 'quay', name: text.quay[here].to, x: q.x, z: q.z, to: worldOf(goal), via: goal }
}

// ---- The film ----
// Seconds a shot; `world` is where it is filmed. The rides down and home are cut from the same reel.
export const SHOTS = {
  down: [
    { id: 'cast', dur: 7.5, world: 'rome' },
    { id: 'tow', dur: 8.5, world: 'rome' },
    { id: 'line', dur: 8, world: 'rome' },
    { id: 'reach', dur: 8, world: 'rome' },
    { id: 'quay', dur: 8, world: 'ostia' },
  ],
  up: [
    { id: 'hitch', dur: 6.5, world: 'rome' },
    { id: 'walls', dur: 6.5, world: 'rome' },
  ],
}
export const length = (list) => list.reduce((n, q) => n + q.dur, 0)
export function shotAt(list, t) {
  let from = 0
  for (const [i, q] of list.entries()) {
    if (t < from + q.dur) return { ...q, i, local: Math.max(0, t - from), k: Math.max(0, (t - from) / q.dur) }
    from += q.dur
  }
  return null
}
const words = { ...text.film, ...text.home }
export const caption = (id) => words[id]

// Down the middle of the river: metres from the first point below the Salt Quay's bridge.
const reach = river.filter(([, z]) => plain(z) > 160)
const steps = reach.slice(1).map(([x, z], i) => Math.hypot(x - reach[i][0], z - reach[i][1]))
export const REACH = steps.reduce((a, b) => a + b, 0)
export function onRiver(d, side = 0) {
  let i = 0
  while (i < steps.length - 1 && d > steps[i]) d -= steps[i++]
  const [ax, az] = reach[i],
    [bx, bz] = reach[i + 1],
    ux = (bx - ax) / steps[i],
    uz = (bz - az) / steps[i]
  // side: metres to the left bank (Rome's side) as he goes down; yaw: the way the river runs.
  return { x: ax + ux * d + uz * side, z: az + uz * d - ux * side, yaw: Math.atan2(ux, uz), ux, uz }
}
const smooth = (k) => k * k * (3 - 2 * k)
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
// A point beside something on the river: `f` metres ahead of it, `l` to its left, `y` up.
const by = (o, f, l, y) => [o.x + Math.sin(o.yaw) * f + Math.cos(o.yaw) * l, y, o.z + Math.cos(o.yaw) * f - Math.sin(o.yaw) * l]
const TOW = 330, // where the towed barge is met, metres down the reach
  LINE = 560,
  LAST = 760,
  HOME = 238 // between the two bridges
// Everything that moves in a shot, `local` seconds in: barges {x, z, yaw, load, men}, gangs of men on the tow-path, and
// the rope between the two. Then the camera. (Dionysius 3.44 says that ships were towed up to Rome, not by whom.)
export const GANG = 5, // men on a rope, one behind another
  APART = 1.5
export function staging(id, local) {
  const out = { barges: [], teams: [], ropes: [] }
  const drift = (d, side = -3) => onRiver(d, side)
  const towed = (d, back) => {
    // Going up: the hull points up the river, the team walks ahead of it on the left bank.
    const at = onRiver(d, 6),
      team = onRiver(d - back, 23)
    const barge = { x: at.x, z: at.z, yaw: at.yaw + Math.PI, towed: true }
    out.barges.push(barge)
    out.teams.push({ x: team.x, z: team.z, yaw: team.yaw + Math.PI, walked: local * 1.1 })
    const gang = out.teams.at(-1),
      last = by(gang, -(GANG - 1) * APART - 0.5, 0.2, 1.38)
    out.ropes.push({ from: by(barge, 5.4, 0, 3), to: last }, { from: last, to: by(gang, 0.45, 0.2, 1.38) })
    return barge
  }
  if (id === 'cast') {
    const { x, z, yaw } = QUAYS.rome.barge
    const d = 0.05 * local * local
    out.barges.push({ x: x + Math.sin(yaw) * d - Math.cos(yaw) * d * 0.5, z: z + Math.cos(yaw) * d + Math.sin(yaw) * d * 0.5, yaw, lucius: true })
  } else if (id === 'tow') {
    out.barges.push({ ...drift(TOW + 18 + local * 2.6, -5), lucius: true })
    towed(TOW + 26 - local * 1.1, 30)
  } else if (id === 'line') out.barges.push({ ...drift(LINE + local * 2.2, 0), lucius: true, fishing: true })
  else if (id === 'reach') out.barges.push({ ...drift(LAST + local * 2.6, 0), lucius: true })
  else if (id === 'hitch') Object.assign(towed(TOW + 10 - local * 1.1, 30), { lucius: true })
  else if (id === 'walls') Object.assign(towed(HOME - local * 1.1, 30), { lucius: true })
  return out
}
export function camera(id, k, local = 0) {
  const e = smooth(Math.min(1, Math.max(0, k)))
  const st = staging(id, local),
    b = st.barges[0]
  // From the end of the bridge: the quay, the barge coming away from it, and Tiber Island up the river.
  if (id === 'cast') {
    const from = (dx, y, dz) => [quay.x + dx, y, quay.z + dz]
    return { eye: mix(from(7, 5.2, 10), from(6, 7, 14), e), aim: mix(from(-7, 1.6, -3), from(-9, 1.2, -1), e) }
  }
  // On the tow-path in front of the men, his own barge coming down beyond them.
  if (id === 'tow' || id === 'hitch') {
    // (The men and the barge behind them lie on one line from here, so a narrow phone shows both.)
    const start = TOW + (id === 'tow' ? 26 : 10) - 30
    const from = onRiver(start - 12, 25.6),
      to = onRiver(start - 16.5, 26.2),
      at = st.teams[0],
      far = st.barges.at(-1)
    return { eye: mix([from.x, 1.5, from.z], [to.x, 2.4, to.z], e), aim: [at.x * 0.72 + far.x * 0.28, 0.75, at.z * 0.72 + far.z * 0.28] }
  }
  if (id === 'line') return { eye: mix(by(b, -10.5, 4.2, 4.3), by(b, -9, 5.4, 3.5), e), aim: by(b, 1.5, 0.4, 1.5) }
  if (id === 'reach') return { eye: mix(by(b, -30, 13, 9), by(b, -38, 18, 17), e), aim: by(b, 8, 0, 0.4) }
  if (id === 'walls') return { eye: mix(by(b, 27, 13, 3.2), by(b, 24, 16, 7), e), aim: by(b, 1, -1, 1.5) }
  // quay: in from the river to Ostia's landing, the grain ship and the warehouses along it.
  return { eye: mix([CX - 76, 13, -150], [CX - 52, 6.4, -131], e), aim: mix([CX - 8, 3, -104], [CX - 18, 2.6, -106], e) }
}
