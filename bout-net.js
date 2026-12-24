// The net man (bout.js runs him; pure rules, no DOM). One idea: he throws his net where Lucius is going.
//   - The red slides ahead of Lucius while he makes ready, then stands still: the net is in the air. Turn, and it misses.
//   - It misses: it lies on the sand, and he has to walk over and fetch it. That walk is the opening.
//   - It catches: slow feet for a while, and the trident comes straight after. That can still be stepped out of.
//   - After the turn he leaves the net where it is: the trident in both hands, two long thrusts, the second where Lucius has gone.
// b.net: { at: 'hand' | 'air' | 'sand' | 'you' | 'gone', x, z, till }.
import { MOVES, WAVES, isOpen } from './arena.js'

export const NET = {
  name: 'Retiarius', gear: 'Net and trident', beats: 'murmillo', loses: 'secutor', acc: 25, def: 18, hit: 12, speed: 4, reach: 3.2, guard: 0, toll: 1.15, max: 80,
  kit: { weapon: 'gladius', hands: 'guards' }, net: true, throws: true,
}
export const NETTED = 2000 // ms of slow feet
export const DRAG = 0.32 // how slow
export const FLIGHT = 1050 // ms from the throw (the red stands still) to the sand
const ROOM = 5.4, HOP = 4.4 // he springs back this far before he throws, this fast
const FAR = 4.5, SLIDE = 14 // metres ahead of a man on the move (times his kit's pace); metres a second the red can slide
const KEEP = [3.6, 5], BACK = 1.9, FETCH = 2.1, LONG = 3600, STUCK = 5400 // he stands this far off; backs away; walks to his net; ms the opening lasts at most, and with Lucius standing on it

Object.assign(MOVES, {
  cast: { n: 'Net', sh: 'circle', r: 1.9, at: 'you', ms: 2350, k: 0.35, range: 13 },
  jab: { n: 'Trident', sh: 'line', r: 5.6, w: 1.6, at: 'self', aim: true, ms: 1900, k: 0.9, range: 6 },
  skewer: { n: 'Trident', sh: 'line', r: 9, w: 2.2, at: 'self', aim: true, ms: 1900, k: 1.1, range: 14 },
  thrust: { n: 'Long thrust', sh: 'line', r: 7.5, w: 1.7, at: 'self', aim: true, ms: 1900, k: 1, range: 8 },
  spin: { n: 'Trident round', sh: 'circle', r: 3.4, at: 'self', ms: 2000, k: 1, range: 7 },
})
WAVES['thrust+'] = { first: 'thrust', then: [{ m: 'thrust', n: 'And again', after: 2200, k: 0.9 }] }

export const NETWAY = { turn: 2.8, walk: 2.6, max: 232, hit: 9, speed: 4, moves: ['cast', 'jab'], later: ['thrust+', 'spin'], turned: 3.4, heat: 1.15, pace: 1, bite: 1.58, kits: { samnite: 0.9, gaul: 1.2, murmillo: 0.72, secutor: 0.65, retiarius: 1, hoplomachus: 0.8 }, every: [2300, 3000] }

const step = (q, f, x, z, me) => {
  if (!q.open(x, z) || (Math.hypot(x - me.x, z - me.z) < 1.05 && Math.hypot(x - me.x, z - me.z) < Math.hypot(f.x - me.x, f.z - me.z))) return false
  f.x = x
  f.z = z
  return true
}
const go = (q, f, a, far, me) => [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9].some((o) => step(q, f, f.x + Math.sin(a + o) * far, f.z + Math.cos(a + o) * far, me))

// Where he will be when the net comes down: at the spot he is walking to (b.going), and beyond it if he has been running that way
// all along; short steps one after the other are a run too. Standing, or back beside his man by himself, it is where he stands.
export function ahead(b, me) {
  const { q, net } = b, [t0, x0, z0] = net.trail[0] || [q.t, me.x, me.z], span = Math.max(600, q.t - t0) / 1000
  const ax = (me.x - x0) / span, az = (me.z - z0) / span, run = Math.hypot(ax, az), going = b.going, stride = FAR * (b.pace || 1) // what he covers before it lands
  let dx = 0, dz = 0, far = 0
  if (going && Math.hypot(going.x - me.x, going.z - me.z) > 0.3) {
    const d = Math.hypot(going.x - me.x, going.z - me.z)
    dx = (going.x - me.x) / d
    dz = (going.z - me.z) / d
    far = q.t - (net.own ?? -1e9) < 600 && run > 1.5 && dx * ax + dz * az > 0.6 * run ? stride : Math.min(d, stride)
  } else if (q.t - (net.own ?? -1e9) < 600 && run > 1.5 && net.vx * ax + net.vz * az >= 0) (dx = ax / run), (dz = az / run), (far = stride)
  // (Never past the wall: there he can't be.)
  while (far > 0 && !q.open(me.x + dx * far, me.z + dz * far)) far -= 0.4
  far = Math.max(0, far)
  return { x: me.x + dx * far, z: me.z + dz * far }
}
// Before arena.js has its step: where the red is going, and whether he may cast.
export function netBefore(b, dt, me) {
  const { q, net } = b, f = q.foes[0], s = dt / 1000
  if (dt) {
    net.trail.push([q.t, me.x, me.z])
    while (net.trail.length > 2 && q.t - net.trail[1][0] >= 1200) net.trail.shift()
    const k = Math.min(1, s * 7)
    net.vx += ((me.x - net.px) / s - net.vx) * k
    net.vz += ((me.z - net.pz) / s - net.vz) * k
  }
  if (b.mine !== false && (b.going || Math.hypot(net.vx, net.vz) > 1)) net.own = q.t // (his own steps; not the walk back to his man)
  net.px = me.x
  net.pz = me.z
  // A man who runs about to no purpose is what a net is for: he throws at once.
  const toHim = Math.atan2(f.x - me.x, f.z - me.z), v0 = Math.hypot(net.vx, net.vz), straight = (net.vx * Math.sin(toHim) + net.vz * Math.cos(toHim)) / (v0 || 1) > 0.5
  net.ran = v0 > 3 && !straight && net.at === 'hand' && !f.wave && !isOpen(q, f) && b.began ? (net.ran || 0) + dt : 0
  if (net.ran > 500) f.next = Math.min(f.next, q.t), (f.moves = ['cast'])
  if (net.at === 'you' && q.t >= net.till) (net.at = q.phase ? 'gone' : 'hand'), b.ev.push({ type: 'net', at: net.at })
  const t = f.tele
  if (t?.key === 'cast') {
    if (q.t < t.at - FLIGHT) {
      const to = ahead(b, me), dx = to.x - t.x, dz = to.z - t.z, d = Math.hypot(dx, dz), far = Math.min(d, SLIDE * s)
      if (d > 0.01 && q.open(t.x + (dx / d) * far, t.z + (dz / d) * far)) (t.x += (dx / d) * far), (t.z += (dz / d) * far)
      f.yaw = Math.atan2(t.x - f.x, t.z - f.z)
      // He makes himself room for it: so the walk to fetch it is a walk.
      if (dt && Math.hypot(me.x - f.x, me.z - f.z) < ROOM) go(q, f, Math.atan2(f.x - me.x, f.z - me.z), HOP * s, me)
    } else if (!t.thrown) {
      t.thrown = true
      Object.assign(net, { at: 'air', x: t.x, z: t.z })
      b.ev.push({ type: 'net', at: 'air', x: t.x, z: t.z, ms: t.at - q.t })
    }
  }
  // Nothing to throw while it lies out there.
  if (net.at === 'sand') f.next = Math.max(f.next, q.t + 500)
}
// After it: he walks himself (arena.js only turns him), and the net has landed or not.
export function netAfter(b, dt, me, events) {
  const { q, net } = b, f = q.foes[0], s = dt / 1000
  for (const e of events) {
    if (e.type === 'boom' && e.tele.key === 'cast') {
      if (q.phase) net.at = e.hit ? 'you' : 'gone'
      else net.at = e.hit ? 'you' : 'sand'
      Object.assign(net, { x: e.tele.x, z: e.tele.z, till: q.t + (e.hit ? NETTED : STUCK), from: q.t, told: false })
      b.ev.push({ type: 'net', at: net.at, x: net.x, z: net.z })
      if (e.hit) b.caught = (b.caught || 0) + 1
      if (e.hit) (f.moves = ['skewer']), (f.next = q.t + 150)
      else if (net.at === 'sand') {
        q.you.cool = 0 // whoever goes at once strikes at once
        if (!isOpen(q, f)) q.stats.opens++, events.push({ type: 'open', i: 0, ms: LONG })
        f.open = q.t + LONG
      }
    }
    if (e.type === 'phase' && net.at !== 'you' && net.at !== 'air') net.at = 'gone', b.ev.push({ type: 'net', at: 'gone' })
  }
  if (!dt || q.status !== 'play' || f.wave || f.dash) return
  if (net.at === 'sand') {
    const d = Math.hypot(net.x - f.x, net.z - f.z), a = Math.atan2(net.x - f.x, net.z - f.z)
    // Lucius standing on it: he can't get at it, and says so, until he pulls it out from under him.
    const on = Math.hypot(me.x - net.x, me.z - net.z) < 1.5
    if (on && d < 2.4 && !net.told) (net.told = true), b.ev.push({ type: 'net', at: 'stood' })
    if (on && isOpen(q, f)) f.open = Math.max(f.open, net.from + STUCK)
    q.you.cool = Math.min(q.you.cool, 2) // nothing in his hand to keep Lucius off with
    if ((d < 1 && !on && q.t - net.from > 1500) || q.t > net.till + (d < 4 ? 0 : 3000)) {
      net.at = 'hand'
      f.open = Math.min(f.open, q.t)
      f.next = q.t + 1300
      b.ev.push({ type: 'net', at: 'hand' })
    } else (f.yaw = a), d > 0.9 && go(q, f, a, Math.min(d, FETCH * s), me)
    return
  }
  if (isOpen(q, f)) return
  const d = Math.hypot(me.x - f.x, me.z - f.z), a = Math.atan2(me.x - f.x, me.z - f.z), keep = q.phase ? [2, 3] : KEEP
  if (d > keep[1]) go(q, f, a, f.walk * s, me)
  else if (d < keep[0]) go(q, f, a + Math.PI, BACK * s, me)
}
export const netted = (b) => b.net?.at === 'you'
