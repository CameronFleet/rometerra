// Easter egg (Cameron, 19 Dec 2026): Otto, "Ottonius Lanatus Maximus", Cameron and
// Sarah's Bernedoodle. One per player, client-side. Every few minutes (and soon
// after the game starts, so players meet him) he trots up to Lucius, follows him
// for a while, sits when Lucius stops, now and then fetches a stick and drops it
// at his feet, and wanders off again. He never fights: during fights, bosses,
// mini-games and interiors he waits out of sight, and in the 'flight' mood he
// stays home. Pure logic, no three.js: otto-view.js draws him, the tests run him.
import { clearLine } from './berners.js'

export const OTTO = {
  name: 'Ottonius Lanatus Maximus',
  first: [12, 22], // s after the start before his first visit
  gap: [150, 300], // s between visits
  stay: [120, 210], // s a visit lasts
  stick: [30, 60], // s between sticks
  follow: 1.9, // m behind Lucius
  trot: 2.7, // m/s
  run: 6.4, // m/s at most, to keep up with a running Lucius
  tag: 12, // m: the name tag shows within this
  reach: 12, // m: Lucius can pet him within this (as far as the name tag shows)
}
const between = (rand, [a, b]) => a + rand() * (b - a)

// open(x, z): may he stand here; avoid: [{x, z, r}] people and spots he keeps clear of.
export function otto({ open = () => true, avoid = [], rand = Math.random } = {}) {
  const clear = (x, z) => open(x, z) && !avoid.some((q) => Math.hypot(q.x - x, q.z - z) < q.r)
  const o = {
    name: OTTO.name,
    state: 'home', // home, approach, follow, sit, fetch, return, leave, wait
    x: 0,
    z: 0,
    yaw: 0,
    v: 0,
    walked: 0, // metres, for the gait
    clock: between(rand, OTTO.first), // to the next visit (home) or the end of this one
    stickClock: between(rand, OTTO.stick),
    still: 0, // s Lucius has stood still
    stuck: 0,
    holding: false,
    stick: null, // the dropped stick {x, z, age}
    to: null,
    happy: 0,
    pets: 0,
    visits: 0,
    away: false,
    get visible() {
      return o.state !== 'home' && o.state !== 'wait'
    },
  }
  let last = null,
    heading = 0 // Lucius's last walking direction
  // A clear spot about r from (x, z) in a random direction (or behind Lucius's heading).
  function spot(x, z, r, from = rand() * Math.PI * 2, spread = Math.PI * 2) {
    for (let i = 0; i < 24; i++) {
      const a = from + (rand() - 0.5) * spread * (1 + i / 12),
        d = r * (0.8 + rand() * 0.4)
      const u = x + Math.sin(a) * d,
        w = z + Math.cos(a) * d
      if (clear(u, w) && clear(u + 0.5, w) && clear(u - 0.5, w) && clear(u, w + 0.5) && clear(u, w - 0.5)) return { x: u, z: w }
    }
    return null
  }
  function arrive(p) {
    // Come in from behind and to one side, out of the camera's way.
    const s = spot(p.x, p.z, 16, heading + Math.PI, 1.6) || spot(p.x, p.z, 6) || { x: p.x, z: p.z }
    o.x = s.x
    o.z = s.z
    o.yaw = Math.atan2(p.x - o.x, p.z - o.z)
    o.state = 'approach'
    o.stuck = 0
  }
  function visit(p) {
    o.visits++
    o.clock = between(rand, OTTO.stay)
    o.stickClock = between(rand, OTTO.stick)
    arrive(p)
  }
  function home() {
    o.state = 'home'
    o.holding = false
    o.stick = null
    o.clock = between(rand, OTTO.gap)
  }
  // Step towards (tx, tz) at up to `speed`, sliding round anything in the way.
  function move(tx, tz, speed, dt, stop = 0.1) {
    const dx = tx - o.x,
      dz = tz - o.z,
      d = Math.hypot(dx, dz)
    const want = d <= stop ? 0 : Math.min(speed, (d - stop) * 2.4 + 0.4)
    o.v += Math.max(-6 * dt, Math.min(4 * dt, want - o.v))
    if (o.v < 0.02 || d < 1e-3) {
      o.v = Math.max(0, o.v)
      return d
    }
    const heading = Math.atan2(dx, dz)
    const m = Math.min(d, o.v * dt)
    for (const turn of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
      const a = heading + turn,
        x = o.x + Math.sin(a) * m,
        z = o.z + Math.cos(a) * m
      if (!clear(x, z) && clear(o.x, o.z)) continue
      o.x = x
      o.z = z
      o.walked += m
      o.yaw += Math.atan2(Math.sin(a - o.yaw), Math.cos(a - o.yaw)) * Math.min(1, dt * 8)
      o.stuck = turn ? o.stuck + dt * 0.5 : Math.max(0, o.stuck - dt)
      return d - m
    }
    o.stuck += dt
    return d
  }
  // p = Lucius {x, z}; away = a fight, boss, mini-game or interior; flight = the city mood.
  function step(dt, p, { away = false, flight = false } = {}) {
    const events = []
    const moved = last ? Math.hypot(p.x - last.x, p.z - last.z) : 0
    if (last && moved > 1e-4 && moved < 2) heading = Math.atan2(p.x - last.x, p.z - last.z)
    last = { x: p.x, z: p.z }
    o.still = moved / Math.max(dt, 1e-3) < 0.3 ? o.still + dt : 0
    o.happy = Math.max(0, o.happy - dt)
    o.away = away
    if (o.stick && (o.stick.age += dt) > 30) o.stick = null
    if (flight) {
      if (o.state !== 'home') home()
      o.clock = Math.max(o.clock, 5)
      return events
    }
    if (o.state === 'home') {
      if (!away && (o.clock -= dt) <= 0) {
        visit(p)
        events.push('arrive')
      }
      return events
    }
    if (away) {
      if (o.state !== 'wait') (o.state = 'wait'), (o.holding = false), (o.stick = null)
      return events
    }
    if (o.state === 'wait') arrive(p)
    o.clock -= dt
    const dist = Math.hypot(p.x - o.x, p.z - o.z)
    // Lost him (a teleport, a long run): come round again.
    if (dist > 45 || o.stuck > 4) arrive(p)
    if (o.clock <= 0 && o.state !== 'leave') {
      o.state = 'leave'
      o.holding = false
      o.to = spot(o.x, o.z, 24, Math.atan2(o.x - p.x, o.z - p.z), 1.4) || spot(o.x, o.z, 14)
      events.push('leave')
    }
    // Keep a little behind Lucius and to his side, not on top of him.
    const h = heading
    let fx = p.x - Math.sin(h) * OTTO.follow + Math.cos(h) * 0.7,
      fz = p.z - Math.cos(h) * OTTO.follow - Math.sin(h) * 0.7
    // Beside someone Lucius is talking to, he waits just outside their circle.
    for (const q of avoid) {
      const d = Math.hypot(fx - q.x, fz - q.z)
      if (d >= q.r) continue
      if (d < 1e-3) fx = q.x + q.r + 0.1
      else {
        fx = q.x + ((fx - q.x) * (q.r + 0.1)) / d
        fz = q.z + ((fz - q.z) * (q.r + 0.1)) / d
      }
    }
    if (o.state === 'approach' || o.state === 'follow' || o.state === 'sit') {
      if (o.state === 'approach') {
        move(fx, fz, OTTO.trot, dt, 0.3)
        if (Math.hypot(p.x - o.x, p.z - o.z) < 3.2) {
          o.state = 'follow'
          o.happy = 2.5
        }
      } else if (o.state === 'sit') {
        o.v = 0
        const want = Math.atan2(p.x - o.x, p.z - o.z)
        o.yaw += Math.atan2(Math.sin(want - o.yaw), Math.cos(want - o.yaw)) * Math.min(1, dt * 4)
        if (o.still < 0.2 || dist > 3.4) o.state = 'follow'
        else if ((o.stickClock -= dt) <= 0) {
          o.to = spot(p.x, p.z, 7)
          o.stickClock = between(rand, OTTO.stick)
          if (o.to && clearLine(clear, o.x, o.z, o.to.x, o.to.z)) (o.state = 'fetch'), (o.stuck = 0)
        }
      } else {
        const left = move(fx, fz, Math.min(OTTO.run, Math.max(OTTO.trot, dist * 1.6)), dt, 0.25)
        if (o.still > 0.8 && left < 0.6) o.state = 'sit'
      }
    } else if (o.state === 'fetch') {
      // W8: blocked on the way (a cart, a crowd), he finds a stick where he is.
      if (move(o.to.x, o.to.z, OTTO.trot, dt, 0.05) < 0.2 || o.stuck > 2) {
        o.holding = true
        o.state = 'return'
      }
    } else if (o.state === 'return') {
      // W8: a cart or a crowd in the way (stuck) and he drops it where he stands, rather than
      // circling until arrive() resets him and the stick is lost.
      if (move(p.x, p.z, OTTO.trot, dt, 1) < 0.25 || dist < 1.25 || o.stuck > 2) {
        // Drop it at his feet, between the two of them.
        o.holding = false
        o.stick = { x: o.x + (p.x - o.x) * 0.45, z: o.z + (p.z - o.z) * 0.45, yaw: o.yaw + Math.PI / 2, age: 0 }
        o.state = 'sit'
        o.still = Math.max(o.still, 0.3)
        o.happy = 3
        events.push('drop')
      }
    } else if (o.state === 'leave') {
      const left = o.to ? move(o.to.x, o.to.z, OTTO.trot * 0.8, dt, 0.2) : 0
      if (left < 0.3 || dist > 34 || o.stuck > 2) {
        home()
        events.push('gone')
      }
    }
    return events
  }
  return {
    o,
    step,
    // Pet him: Lucius is near and he is out. Returns true if it happened.
    pet(p) {
      if (!o.visible || Math.hypot(p.x - o.x, p.z - o.z) > OTTO.reach) return false
      o.happy = 3
      o.pets++
      if (o.state === 'follow') o.state = 'sit'
      return true
    },
    // Start a visit now (tests and ?dev tools).
    visit(p) {
      visit(p)
    },
    // Bring a stick now (tests).
    fetch(p) {
      o.to = spot(p.x, p.z, 6)
      if (o.to && o.visible) (o.state = 'fetch'), (o.stuck = 0)
      return !!o.to
    },
  }
}
// What the view draws for each state: the baked pose and the tail's mood.
export function ottoPose(o) {
  if (o.state === 'sit') return { pose: 'sit', wag: o.happy > 0 ? 'happy' : 'sit' }
  if (o.v > 0.05) return { pose: 'walk', wag: o.happy > 0 ? 'happy' : 'walk' }
  return { pose: 'stand', wag: o.happy > 0 ? 'happy' : 'walk' }
}
