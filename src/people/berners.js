// Easter egg (Cameron, 19 Dec 2026): Bernese mountain dogs about the city.
// Not historical. Eight dogs keep to a home patch each (the Forum, the
// fountains, the Velabrum, the Subura), wander along straight, clear lines
// between open spots, sniff, sit and wag. A few more pull milk carts in the
// road traffic (traffic.js, bernerQuota). Pure logic, no three.js: the view
// (traffic-view.js) draws them, the tests run them.
import { put } from '../map/places-2.js'

// Home patches: centre, radius (m). Each dog roams within its own patch.
export const DENS = [
  { id: 'forum', name: 'Forum', x: 14, z: -6, r: 8 },
  { id: 'forum-east', name: 'Forum', x: 24, z: 10, r: 8 },
  { id: 'forum-fountain', name: 'Forum fountain', x: -9, z: 6, r: 7 },
  { id: 'juturna', name: 'Lacus Juturnae', x: 24, z: 28, r: 7 },
  { id: 'velabrum', name: 'Velabrum', x: -88, z: 26, r: 9 },
  { id: 'velabrum-south', name: 'Velabrum', x: -80, z: 36, r: 8 },
  { id: 'subura', name: 'Subura fountain', x: 130, z: -80, r: 8 },
  { id: 'lions', name: 'Three Lions Fountain', x: 259, z: -38, r: 9 },
].map(put('den:'))
// What a dog does next once it arrives somewhere: [state, weight, min s, max s].
const ACTS = [
  ['sniff', 4, 1.6, 4.5],
  ['sit', 2.4, 4, 10],
  ['stand', 2, 1.5, 4],
  ['walk', 3, 0, 0],
]
export const SPEED = 0.95 // m/s, an easy amble
const AVOID = 3.6 // m kept clear of people Lucius talks to and quest spots
const CLEAR = 0.45 // half-width of the dog's path

// Spots to keep clear: people and places Lucius uses (not monuments).
export function avoidList(sites = {}, places = {}) {
  const out = []
  for (const s of Object.values(sites))
    if (s && s.type !== 'land' && Number.isFinite(s.x)) out.push({ x: s.x, z: s.z, r: Math.max(AVOID, (s.radius || 0) + 1.2) })
  for (const q of Object.values(places)) if (q && Number.isFinite(q.x)) out.push({ x: q.x, z: q.z, r: AVOID })
  return out
}

// Is the straight line from a to b clear for a dog? Samples every half metre.
export function clearLine(open, ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az)
  if (!d) return open(ax, az)
  const ux = (bx - ax) / d,
    uz = (bz - az) / d
  for (let t = 0; t <= d + 1e-6; t += 0.5) {
    const x = ax + ux * Math.min(t, d),
      z = az + uz * Math.min(t, d)
    if (!open(x, z) || !open(x - uz * CLEAR, z + ux * CLEAR) || !open(x + uz * CLEAR, z - ux * CLEAR)) return false
  }
  return true
}

// The pack. open(x, z) = may a dog stand here; avoid = [{x, z, r}].
export function roamers({ dens = DENS, open = () => true, avoid = [], rand = Math.random } = {}) {
  const free = (x, z) => open(x, z) && !avoid.some((q) => Math.hypot(q.x - x, q.z - z) < q.r)
  const pick = (w) => {
    let total = 0
    for (const a of w) total += a[1]
    let x = rand() * total
    for (const a of w) if ((x -= a[1]) <= 0) return a
    return w[0]
  }
  // A clear spot in the patch, reachable in a straight line, 2.5 to 9 m away.
  function target(d) {
    for (let i = 0; i < 14; i++) {
      const a = rand() * Math.PI * 2,
        r = 2.5 + rand() * 6.5
      const x = d.x + Math.sin(a) * r,
        z = d.z + Math.cos(a) * r
      if (Math.hypot(x - d.den.x, z - d.den.z) > d.den.r || !free(x, z)) continue
      if (clearLine(free, d.x, d.z, x, z)) return { x, z }
    }
    return null
  }
  // Start on a clear spot in each patch (a spiral search out from the centre).
  function start(den) {
    for (let r = 0; r <= den.r; r += 0.5)
      for (let k = 0; k < Math.max(1, Math.round(r * 4)); k++) {
        const a = (k / Math.max(1, Math.round(r * 4))) * Math.PI * 2 + r
        const x = den.x + Math.sin(a) * r,
          z = den.z + Math.cos(a) * r
        if (free(x, z) && free(x + 0.5, z) && free(x - 0.5, z) && free(x, z + 0.5) && free(x, z - 0.5)) return { x, z }
      }
    return null
  }
  const dogs = []
  dens.forEach((den, i) => {
    const s = start(den)
    if (!s) return
    dogs.push({
      id: den.id,
      den,
      i,
      x: s.x,
      z: s.z,
      yaw: rand() * Math.PI * 2,
      state: 'sit',
      clock: 1 + rand() * 4,
      walked: 0, // metres, for the gait
      to: null,
      v: 0,
      happy: 0, // seconds left of a happy wag (Lucius came to say hello)
      // A fixed, even spread of who stays home in a quiet city (golden-ratio hash, as the crowd).
      out: (i * 0.6180339887) % 1,
      variant: Math.floor(rand() * 3),
    })
  })
  let density = 1
  function next(d) {
    const [state, , lo, hi] = pick(ACTS)
    d.to = state === 'walk' ? target(d) : null
    if (state === 'walk' && !d.to) {
      d.state = 'sniff'
      d.clock = 2
      return
    }
    d.state = state
    d.clock = lo + rand() * (hi - lo)
  }
  // p = Lucius {x, z} (or null).
  function step(dt, p) {
    for (const d of dogs) {
      if (d.out >= density) continue
      d.happy = Math.max(0, d.happy - dt)
      const near = p ? Math.hypot(p.x - d.x, p.z - d.z) : 99
      if (near < 3.2 && d.state !== 'walk') {
        // Look up at Lucius and wag.
        d.happy = 2.5
        if (d.state === 'sniff') d.state = 'stand'
        const want = Math.atan2(p.x - d.x, p.z - d.z)
        d.yaw += Math.atan2(Math.sin(want - d.yaw), Math.cos(want - d.yaw)) * Math.min(1, dt * 3)
      }
      if (d.state === 'walk') {
        const dx = d.to.x - d.x,
          dz = d.to.z - d.z,
          left = Math.hypot(dx, dz)
        // Wait for Lucius to pass rather than walk into him.
        const blocked = p && near < 1.3 && (p.x - d.x) * dx + (p.z - d.z) * dz > 0
        const target = blocked ? 0 : Math.min(SPEED, left * 1.6)
        d.v += Math.max(-3 * dt, Math.min(1.5 * dt, target - d.v))
        if (left < 0.08) {
          d.v = 0
          next(d)
          continue
        }
        const want = Math.atan2(dx, dz)
        d.yaw += Math.atan2(Math.sin(want - d.yaw), Math.cos(want - d.yaw)) * Math.min(1, dt * 5)
        const m = Math.min(left, d.v * dt)
        d.x += (dx / left) * m
        d.z += (dz / left) * m
        d.walked += m
        continue
      }
      d.v = 0
      d.clock -= dt
      if (d.clock <= 0 && near > 2.2) next(d)
    }
    return dogs
  }
  return {
    dogs,
    step,
    // M1 city mood: the share of dogs out of doors (flight 0.35), as the crowd.
    get density() {
      return density
    },
    set density(f) {
      density = Math.max(0, Math.min(1, +f || 0))
    },
    out: (d) => d.out < density,
  }
}

// Working Berners in the road traffic: how many milk carts to keep near Lucius.
// Two or three in a normal city (about half the carts about), one when it is in flight.
export function bernerQuota(mood = 1, wheeled = 9) {
  if (mood <= 0 || wheeled <= 0) return 0
  if (mood < 1) return 1
  return Math.min(wheeled, 3, Math.max(2, Math.ceil(wheeled / 2)))
}
