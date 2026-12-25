// What people do in a building: swim, throw a ball, lift weights, argue, walk to the next thing. Pure rules: no DOM, no three.
// routines-view.js draws them; tests/routines.test.js runs them for a quarter of an hour.
//
// A building hands over a list of marked places (whatever its plan calls the list), each
//   { id, building, x, z, yaw, y, does, with, look, path, first, out }
//   x, z, yaw  in the lot's own metres and turn; y: the height of the floor, the seat or, for swim and water, the water's face
//   does       a name in ROUTINES. A name that isn't there draws nobody and is no error
//   with       ids of the others in the same activity (one of them may name the rest)
//   look       { dress: 'towel' | 'tunic' | 'long', c: colour, skin, hair }, all optional
//   path       [[x, z], ...]: a walker's or sweeper's beat, a swimmer's lap
//   first      true: kept when people are thinned out
//   stays      true: he never leaves it: a table, a gangway or a row of seats is in his way
//   on, desk, low, stands, role, hears, load, line: for the routines of living.js, see there
//   out        [x, z]: only for places in water: dry floor where he climbs out. Without it he stays in the water
// People walk to a thing, do it for a while and go on to something else. Nobody walks through a wall, a column or another.
//
// To add a routine: one entry in ROUTINES. `pose(q, o, g)` fills in the limbs; everything else about it is optional.

const { sin, cos, abs, min, max, hypot, atan2, PI, floor, round } = Math
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), ease = (v) => { const t = clamp(v); return t * t * (3 - 2 * t) }
const wrap = (a) => atan2(sin(a), cos(a)), mix = (a, b, k) => a + (b - a) * k
const hash = (n) => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - floor(v) }

// ---- The body: metres of a figure 2 m tall, the same numbers the graphics card bends it by (routines-view.js).
export const BODY = { hip: 0.95, knee: 0.5, shoulder: 1.5, elbow: 1.2, hand: 0.87, arm: 0.29, leg: 0.12, neck: 1.58 }
// A pose: angles in radians; an arm or thigh goes forwards and up with a minus, a knee folds back with a plus.
// X, Z, y, yaw: where he is; pitch: the whole of him tipped forwards about his hips.
const DEEP = 1.2 // metres of water over the feet of who stands in it
export const blank = () => ({ X: 0, Z: 0, y: 0, yaw: 0, pitch: 0, armR: 0, armL: 0, elbR: 0, elbL: 0, outR: 0, outL: 0, hipR: 0, hipL: 0, kneeR: 0, kneeL: 0, lean: 0, head: 0 })
const LIMBS = ['pitch', 'armR', 'armL', 'elbR', 'elbL', 'outR', 'outL', 'hipR', 'hipL', 'kneeR', 'kneeL', 'lean', 'head']
const arms = (o, up, elbow = 0, out = 0) => { o.armR = o.armL = up; o.elbR = o.elbL = elbow; o.outR = o.outL = out }
const crouch = (o, k) => { o.hipR = o.hipL = -1.95 * k; o.kneeR = o.kneeL = 2.25 * k; o.y -= 0.5 * k }
// Where a hand is, in the lot's metres. side: 1 the right, -1 the left.
export function handOf(o, side, size = 1, reach = 0.08) {
  const r = side > 0, a = r ? o.armR : o.armL, e = r ? o.elbR : o.elbL, out = r ? o.outR : o.outL, B = BODY
  let y = -(B.elbow - B.hand + reach), z = 0
  ;[y, z] = [y * cos(e) - z * sin(e), y * sin(e) + z * cos(e)]
  y -= B.shoulder - B.elbow
  ;[y, z] = [y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)]
  let x = -y * sin(out)
  y = y * cos(out) + B.shoulder - B.hip
  ;[y, z] = [y * cos(o.lean) - z * sin(o.lean), y * sin(o.lean) + z * cos(o.lean)]
  ;[y, z] = [y * cos(o.pitch) - z * sin(o.pitch), y * sin(o.pitch) + z * cos(o.pitch)]
  x = side * (B.arm + x) * -1 // (looking along +z his right is -x)
  return { x: o.X + (x * cos(o.yaw) + z * sin(o.yaw)) * size, y: o.y + (B.hip + y) * size, z: o.Z + (z * cos(o.yaw) - x * sin(o.yaw)) * size }
}
// The arm that puts his hand on a point of the lot, as near as it goes: the sum of handOf the other way round.
export function reachTo(o, side, x, y, z, size = 1, reach = 0.08) {
  const B = BODY, l1 = B.shoulder - B.elbow, l2 = B.elbow - B.hand + reach, dx = (x - o.X) / size, dz = (z - o.Z) / size
  let v = (y - o.y) / size - B.hip, w = dx * sin(o.yaw) + dz * cos(o.yaw), u = -side * (dx * cos(o.yaw) - dz * sin(o.yaw)) - B.arm
  for (const a of [-o.pitch, -o.lean]) [v, w] = [v * cos(a) - w * sin(a), v * sin(a) + w * cos(a)]
  v -= B.shoulder - B.hip
  const out = clamp(v < 0 ? atan2(u, -v) : atan2(-u, v), -1.1, 1.3), flat = v < 0 ? -hypot(u, v) : hypot(u, v), far = clamp(hypot(flat, w), 0.2, l1 + l2 - 0.005)
  const e = -Math.acos(clamp((far * far - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1)), a = wrap(atan2(w, flat) - atan2(-l2 * sin(e), -l1 - l2 * cos(e)))
  if (side > 0) (o.armR = a), (o.elbR = e), (o.outR = out)
  else (o.armL = a), (o.elbL = e), (o.outL = out)
}
// A point from where he stands: metres ahead, to his right, and over his feet.
const P1 = { x: 0, y: 0, z: 0 }, from = (o, ahead, right, y, p = P1) => { p.x = o.X + ahead * sin(o.yaw) - right * cos(o.yaw); p.z = o.Z + ahead * cos(o.yaw) + right * sin(o.yaw); p.y = y; return p }
const hand = (o, side, p, size) => reachTo(o, side, p.x, p.y, p.z, size)
const between3 = (a, b, k, out = {}) => { out.x = mix(a.x, b.x, k); out.y = mix(a.y, b.y, k); out.z = mix(a.z, b.z, k); return out }
// A thing with its grip at a, pointing to b. off: metres it is pushed on along that way.
const along = (put, kind, a, b, off = 0, size = 1) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = hypot(dx, dy, dz) || 1; put(kind, a.x + (dx / l) * off, a.y + (dy / l) * off, a.z + (dz / l) * off, atan2(dx, dz), -atan2(dy, hypot(dx, dz)), size) }
const spotOf = (q, i, ahead, right, y) => { const p = q.place.on?.[i % q.place.on.length]; return p ? { x: p[0], y: p[1], z: p[2] } : { ...from({ X: q.place.x, Z: q.place.z, yaw: q.place.yaw }, ahead, right, q.place.y + y) } }
const seated = (o, low = 0) => { o.y += 0.09 - BODY.hip; o.hipR = o.hipL = -1.5 - 0.5 * low; o.kneeR = o.kneeL = 1.5 + 0.6 * low }
const clap = (q, o) => { const b = abs(sin(q.t * 10 + q.seed)), y = o.y + 1.24 * q.size; o.lean = 0.12; for (const s of [1, -1]) hand(o, s, from(o, 0.42, s * (0.03 + 0.14 * b), y), q.size) }

export const stride = (o, phase, k) => {
  const s = sin(phase) * k
  o.hipR = 0.55 * s; o.hipL = -0.55 * s
  o.kneeR = 0.75 * k * max(0, cos(phase)); o.kneeL = 0.75 * k * max(0, -cos(phase))
  o.armR = -0.45 * s; o.armL = 0.45 * s
  o.elbR = o.elbL = -0.25 * k - 0.08
  o.outR = o.outL = 0.09
  o.lean = 0.05 * k
}

// ---- What they do. q: the person (t: seconds at it, seed); o: the pose, already standing at his place; g: his group.
// stay: seconds he keeps at it. group: how many it takes at least. wet: at a place in water. keeps: he only ever does this.
// prop(q, o, put): put(kind, x, y, z, yaw, pitch, size) for what he holds; props(g, put): what lies or flies between them.
const facing = (q, a, o) => (o.yaw = atan2(a.x - o.X, a.z - o.Z))
export const ROUTINES = {
  walk: { stay: [3, 9], stand: true, pose: idle },
  run: { // laps of a track: needs a path
    stay: [1, 3], stand: true, keeps: true, rest: 1, pace: 3.4,
    pose(q, o) { idle(q, o); if (q.going) stride(o, q.phase, 1.25), (o.elbR = o.elbL = -1.5), (o.lean = 0.2), (o.head = 0) },
  },
  massage: { // the first lies on a couch (its y: the couch's top), the other works on his back
    stay: [70, 160], group: 2, most: 2,
    pose(q, o, g) {
      const lies = g.members.indexOf(q) === 0
      if (lies) { o.y += 0.2 - BODY.hip; o.pitch = 1.57; arms(o, -2.7, -0.5, 0.35); o.head = 0.9 * sin(q.seed) + 0.04 * sin(g.t); return }
      const b = sin(g.t * 2.6)
      facing(q, { x: g.places[0].x, z: g.places[0].z }, o)
      o.lean = 0.42 + 0.07 * b; o.hipR = -0.3; o.hipL = 0.12; o.kneeR = 0.3
      o.armR = -1.15 - 0.16 * b; o.armL = -1.15 + 0.16 * b; o.elbR = -0.25 + 0.2 * b; o.elbL = -0.25 - 0.2 * b
    },
  },
  sit: {
    stay: [35, 110],
    pose(q, o) {
      o.y += 0.09 - BODY.hip
      o.hipR = o.hipL = -1.5; o.kneeR = o.kneeL = 1.5
      const u = q.t * 0.35 + q.seed, lean = ease(sin(u) * 2 - 0.6)
      arms(o, -0.5 - 0.35 * lean, -0.75 + 0.2 * lean, 0.1)
      o.lean = 0.32 * lean + 0.02 * sin(q.t * 1.4 + q.seed)
      o.head = 0.7 * sin(q.t * 0.23 + q.seed * 3) * (1 - lean)
      if (sin(u * 1.7 + 2) > 0.9) (o.armR = -1.35), (o.elbR = -0.7 + 0.25 * sin(q.t * 6)) // (tells somebody something)
      const show = q.place.show // he came to hear something: while it lasts he looks that way, and he claps when it ends
      if (!show && !q.clap) return
      if (show && !q.clap) o.head = clamp(wrap(atan2(show.x - o.X, show.z - o.Z) - o.yaw), -0.9, 0.9) + 0.12 * sin(q.t * 0.4 + q.seed)
      if (q.clap || (show.t % SHOW > SONG + 0.3 + (q.seed % 1) && show.t % SHOW < SHOW - 1.4 + (q.seed % 1.3))) clap(q, o)
    },
  },
  water: {
    stay: [40, 120], wet: true,
    pose(q, o) {
      o.y -= 1.24 - 0.03 * sin(q.t * 1.3 + q.seed)
      const a = q.t * 0.12 + q.seed
      o.X += 0.35 * sin(a); o.Z += 0.35 * cos(a * 0.8)
      o.yaw += 0.6 * sin(a * 0.7)
      const splash = ease(sin(q.t * 0.5 + q.seed * 2) * 4 - 2.6)
      arms(o, -1.15 - 0.18 * sin(q.t * 1.7 + q.seed), -0.35, 0.55 + 0.25 * sin(q.t * 1.7 + q.seed))
      o.armR = mix(o.armR, -1.7 + 0.8 * sin(q.t * 7), splash); o.elbR = mix(o.elbR, -1.1, splash) // (water over his own head)
      o.head = 0.5 * sin(q.t * 0.4 + q.seed)
    },
  },
  swim: {
    stay: [50, 130], wet: true, pace: 0.85,
    pose(q, o) {
      const u = q.t * 2.5 + q.seed, easy = q.seed % 2 < 0.8 // some do the breaststroke
      o.y -= BODY.hip + 0.1 - 0.05 * sin(u * 2)
      o.pitch = 1.32
      if (easy) {
        const k = 0.5 + 0.5 * sin(u)
        arms(o, -2.9 + 1.25 * k, -1.1 * k * (1 - k) * 4, 0.15 + 0.95 * k)
        o.hipR = o.hipL = -0.7 * ease(1 - k * 1.6); o.kneeR = o.kneeL = 1.2 * ease(1 - k * 1.6)
      } else {
        o.armR = -((u * 1.2) % (2 * PI)); o.armL = -((u * 1.2 + PI) % (2 * PI))
        o.elbR = -0.5 * max(0, sin(-o.armR)); o.elbL = -0.5 * max(0, sin(-o.armL))
        o.outR = o.outL = 0.12
        o.hipR = 0.2 * sin(u * 3); o.hipL = -o.hipR
      }
      o.head = 0
    },
  },
  ball: {
    stay: [70, 200], group: 2, beat: 1.75, flight: 0.9,
    start(g) { g.from = 0; g.to = 1 % g.n; g.beat = 0 },
    step(g, dt) {
      g.beat += dt
      const B = ROUTINES.ball.beat
      if (g.beat < B) return
      g.beat %= B
      g.from = g.to
      g.k++
      let to = floor(hash(g.k * 3.3 + g.seed) * (g.n - 1))
      if (to >= g.from) to++
      g.to = to % g.n
    },
    pose(q, o, g) {
      const { beat: B, flight: FL } = ROUTINES.ball, me = g.members.indexOf(q), t = g.beat
      const ball = g.ball || q, bob = 0.05 * sin(q.t * 3.1 + q.seed)
      facing(q, abs(ball.x - o.X) + abs(ball.z - o.Z) > 0.6 ? ball : g.members[g.to === me ? g.from : g.to] || g, o)
      o.hipR = o.hipL = -0.3 - bob; o.kneeR = o.kneeL = 0.55 + bob; o.y -= 0.05
      arms(o, -0.95, -0.8, 0.12)
      if (me === g.to) {
        const up = ease((t - 0.35) / 0.45), hold = ease((t - FL) / 0.25), back = ease((t - B + 0.42) / 0.36)
        arms(o, mix(mix(-0.95, -1.75, up), -1.0, hold), mix(-0.8, mix(-0.35, -1.5, hold), up), 0.02)
        o.armR = mix(o.armR, 0.55, back); o.elbR = mix(o.elbR, -1.7, back); o.lean = -0.16 * back
      } else if (me === g.from) {
        const go = ease(t / 0.18) * (1 - ease((t - 0.35) / 0.4))
        o.armR = mix(t < 0.18 ? 0.55 : -0.95, -1.85, go); o.elbR = mix(-0.8, -0.1, go); o.lean = 0.25 * go
        o.hipL = mix(o.hipL, -0.75, go)
      } else if (g.n > 2) o.X += 0.12 * sin(q.t * 1.9 + q.seed)
    },
    props(g, put) {
      const { flight: FL } = ROUTINES.ball, a = g.members[g.from], b = g.members[g.to]
      if (!a?.pose || !b?.pose || !a.settled || !b.settled) return (g.ball = null)
      const k = g.beat / FL, A = handOf(a.pose, 1, a.size), B1 = handOf(b.pose, 1, b.size), B2 = handOf(b.pose, -1, b.size), B = { x: (B1.x + B2.x) / 2, y: (B1.y + B2.y) / 2 + 0.05, z: (B1.z + B2.z) / 2 }
      if (g.beat < 0.12) g.ball = { x: A.x, y: A.y + 0.06, z: A.z }
      else if (k < 1) { const u = (g.beat - 0.12) / (FL - 0.12), l = hypot(B.x - A.x, B.z - A.z); g.ball = { x: mix(A.x, B.x, u), y: mix(A.y, B.y, u) + (0.5 + l * 0.16) * 4 * u * (1 - u), z: mix(A.z, B.z, u) } }
      else { const back = ease((g.beat - ROUTINES.ball.beat + 0.42) / 0.36); g.ball = { x: mix(B.x, B1.x, back), y: mix(B.y, B1.y + 0.05, back), z: mix(B.z, B1.z, back) } }
      put('ball', g.ball.x, g.ball.y, g.ball.z, g.beat * 5, g.beat * 3)
    },
  },
  dice: {
    stay: [60, 180], group: 2,
    pose(q, o, g) {
      const me = g.members.indexOf(q), turn = floor(g.t / 4.2) % g.n, u = g.t % 4.2
      facing(q, g, o)
      crouch(o, 1)
      o.lean = 0.28
      arms(o, -0.5, -0.9, 0.18)
      if (me === turn) {
        const shake = u < 1.7 ? 1 : 0, go = ease((u - 1.7) / 0.2) * (1 - ease((u - 2.4) / 0.6))
        o.armR = mix(-0.95 + 0.12 * shake * sin(u * 26), -1.2, go); o.elbR = mix(-1.45, -0.2, go); o.lean += 0.14 * go
      } else if (u > 2.1 && u < 3.4) { // glad or sorry
        if (hash(floor(g.t / 4.2) + me * 7) > 0.5) arms(o, -2.6, -0.4, 0.25)
        else (o.armR = -1.9), (o.elbR = -2), (o.lean += 0.12)
      }
      o.head = 0.15 * sin(q.t * 0.8 + q.seed)
    },
    props(g, put) {
      put('board', g.x, g.y + 0.03, g.z, g.seed)
      const u = g.t % 4.2, k = floor(g.t / 4.2)
      if (u > 1.9) for (let i = 0; i < 3; i++) { const f = ease((u - 1.9) / 0.5), a = hash(k + i * 5) * 6.3; put('die', g.x + cos(a) * 0.2 * f, g.y + 0.09 + 0.3 * f * (1 - f), g.z + sin(a) * 0.2 * f, a * f * 4, 0) }
    },
  },
  weights: {
    stay: [40, 120],
    pose(q, o) {
      const c = (q.t * 0.42 + q.seed) % 5, press = c < 2.6, u = q.t * 1.9 + q.seed
      o.outR = o.outL = 0.16
      if (press) { // both up over his head
        const k = 0.5 - 0.5 * cos(u)
        o.armR = o.armL = mix(-0.35, -2.95, k); o.elbR = o.elbL = mix(-2.1, -0.1, k)
        o.hipR = o.hipL = -0.22 * (1 - k); o.kneeR = o.kneeL = 0.42 * (1 - k); o.y -= 0.03 * (1 - k)
      } else { // by turns, to the side
        const k = 0.5 + 0.5 * sin(u)
        o.armR = -0.1; o.armL = -0.1; o.elbR = -2.2 * k; o.elbL = -2.2 * (1 - k)
      }
      o.lean = -0.05
    },
    prop(q, o, put) { for (const s of [1, -1]) { const h = handOf(o, s, q.size); put('weight', h.x, h.y, h.z, o.yaw, 0) } },
  },
  wrestle: {
    stay: [80, 200], group: 2, most: 2,
    pose(q, o, g) {
      const me = g.members.indexOf(q), T = 16, k = floor(g.t / T), u = g.t % T, wins = hash(k + g.seed) > 0.5 ? me === 0 : me === 1
      const a0 = atan2(g.px, g.pz) + (me ? PI : 0), circle = 0.5 * sin(min(u, 4) * 0.9) * (u < 4 ? 1 : 0) + k * 0.7 + 0.35 * sin(g.t * 0.8) * ease((u - 4) / 2)
      const near = ease((u - 3.6) / 1.4) * (1 - ease((u - 13.4) / 2)), r = mix(0.95, 0.36, near), thrown = u > 10 && u < 14.6
      const a = a0 + circle
      o.X = g.x + sin(a) * r; o.Z = g.z + cos(a) * r; o.yaw = a + PI
      const hold = near * (thrown ? 0 : 1)
      o.lean = mix(0.28, 0.5, hold) + 0.05 * sin(g.t * 5 + me * 2) * hold
      o.hipR = -0.55; o.hipL = -0.1; o.kneeR = 0.75; o.kneeL = 0.5; o.y -= 0.09
      arms(o, mix(-1.2, -1.75, hold), mix(-0.9, -0.35, hold), mix(0.3, 0.08, hold))
      if (hold > 0.9) (o.hipR += 0.12 * sin(g.t * 3 + me)), (o.hipL -= 0.12 * sin(g.t * 3 + me))
      if (!thrown) return
      const go = ease((u - 10) / 0.9), up = ease((u - 13) / 1.5)
      if (wins) {
        o.lean = mix(mix(0.5, 0.1, go), 0.2, up)
        const cheer = ease((u - 11.2) / 0.3) * (1 - ease((u - 12.8) / 0.4))
        arms(o, mix(-1.3, -2.9, cheer), mix(-0.7, -0.15, cheer), 0.25)
      } else {
        const down = go * (1 - up)
        o.pitch = -1.5 * down; o.y += (0.16 - BODY.hip + 0.09) * down + 0.5 * sin(PI * clamp((u - 10) / 0.9))
        o.X += sin(a) * 0.75 * down; o.Z += cos(a) * 0.75 * down
        o.lean = 0.1; o.hipR = -0.5 * down; o.kneeR = 1.0 * down
        arms(o, -0.5, -0.3, 0.9 * down)
      }
    },
  },
  scrape: { // oil, then the curved scraper, down the one arm and the other
    stay: [30, 80],
    pose(q, o) {
      const c = floor((q.t + q.seed * 3) / 5) % 3, u = (q.t % 1.6) / 1.6, k = ease(u * 1.6)
      o.lean = 0.08; o.outR = o.outL = 0.05
      if (c === 0) (o.armL = -1.35), (o.elbL = -0.15), (o.armR = mix(-1.5, -0.95, k)), (o.elbR = mix(-0.7, -1.5, k)), (o.outR = -0.35)
      else if (c === 1) (o.armL = -0.2), (o.elbL = -0.3), (o.armR = mix(-0.9, -0.4, k)), (o.elbR = mix(-1.9, -1.2, k)), (o.outR = -0.2)
      else (o.lean = 0.55), (o.hipL = -0.5), (o.kneeL = 0.6), (o.armR = mix(-0.7, -0.25, k)), (o.elbR = -0.3), (o.armL = -0.6), (o.elbL = -0.9)
      o.head = 0.1
    },
    prop(q, o, put) { const h = handOf(o, 1, q.size); put('scraper', h.x, h.y, h.z, o.yaw, o.lean - 0.6) },
  },
  argue: {
    stay: [45, 140], group: 2,
    pose(q, o, g) {
      const me = g.members.indexOf(q), T = 3.4, k = floor(g.t / T), mine = floor(hash(k + g.seed) * g.n) === me, u = (g.t % T) / T, on = ease(u * 6) * (1 - ease(u * 6 - 5))
      facing(q, g, o)
      idle(q, o)
      if (mine) {
        const kind = floor(hash(k * 2.7 + g.seed) * 3), b = sin(g.t * 7.5)
        if (kind === 0) (o.armR = mix(o.armR, -1.25 + 0.2 * b, on)), (o.elbR = mix(o.elbR, -0.5, on)) // the finger
        else if (kind === 1) (o.armR = o.armL = mix(-0.1, -0.8 + 0.15 * b, on)), (o.elbR = o.elbL = mix(-0.1, -1.0, on)), (o.outR = o.outL = mix(0.09, 0.6, on)) // both hands
        else (o.armR = mix(o.armR, -2.5 + 0.2 * b, on)), (o.elbR = mix(o.elbR, -0.4, on)) // the gods are his witness
        o.lean += 0.1 * on
      } else {
        o.head = 0.32 * sin(g.t * 2.2) * ease(sin(g.t * 0.6 + q.seed) * 3 - 1) // no
        if (q.seed % 1 > 0.5) (o.armR = o.armL = -0.55), (o.elbR = o.elbL = -1.75), (o.outR = o.outL = -0.25) // arms folded
      }
    },
  },
  sweep: {
    stay: [30, 90], keeps: true, pace: 0.7,
    pose(q, o) {
      const b = sin(q.t * 2.6 + q.seed)
      o.lean = 0.2; o.yaw += 0.22 * b
      o.armR = -0.75 - 0.18 * b; o.elbR = -0.6; o.armL = -0.95 - 0.18 * b; o.elbL = -0.95
      o.outL = -0.25
      if (!q.going) { const s = 0.35 * sin(q.t * 0.35 + q.seed); o.X += s * cos(o.yaw); o.Z -= s * sin(o.yaw) }
    },
    prop(q, o, put) { const h = handOf(o, 1, q.size); put('broom', h.x, h.y, h.z, o.yaw, -0.42) },
  },
  // ---- The trades of living.js. works: one of them looks up when Lucius comes near.
  caulk: { // on a low stool under the hull: the iron in his left hand, the mallet in his right, along the seam
    stay: [60, 200], works: true, T: 8.2, beat: 0.68, E: 0.7,
    aim(q) { // where the iron stands, how far the mallet is drawn back (0: on the iron)
      const { T, beat } = ROUTINES.caulk, u = q.t % T, i = floor(q.t / T), n = 9 * beat, p = spotOf(q, i, 0.68, 0, 0.84), v = (u % beat) / beat
      if (u < n) return { p, back: v < 0.6 ? ease(v / 0.6) : 1 - ((v - 0.6) / 0.4) ** 2, rest: ease(1 - u / 0.4) }
      const k = ease((u - n) / (T - n - 0.2)); return { p: between3(p, spotOf(q, i + 1, 0.68, 0, 0.84), k), back: 0.45, rest: 1 }
    },
    pose(q, o) {
      const { p, back, rest } = ROUTINES.caulk.aim(q)
      seated(o, 1)
      o.lean = 0.24 + 0.05 * (1 - back) + 0.05 * rest
      const { l, r } = ROUTINES.caulk.grip(q, o, p, back)
      hand(o, -1, l, q.size); hand(o, 1, r, q.size)
      o.head = 0.08 * rest * sin(q.t * 3)
    },
    // Where his hands belong: behind the iron's head, and the mallet beside it or, drawn back, up by his right shoulder. way: its handle.
    grip(q, o, p, back) {
      const { E } = ROUTINES.caulk, c = cos(E), e = sin(E), S = sin(o.yaw), C = cos(o.yaw), f = (d, r) => ({ x: p.x - d * c * S - r * C, y: p.y - d * e, z: p.z - d * c * C + r * S })
      const r = between3(f(0.47, 0.3), from(o, 0.2, 0.46, o.y + 1.42 * q.size, {}), back), k = back * 1.35 // (a quarter turn and a little more, from his left to upright)
      return { l: f(0.25, -0.02), r, way: { x: C * cos(k) - 0.3 * S * sin(k), y: 0.95 * sin(k), z: -S * cos(k) - 0.3 * C * sin(k) } }
    },
    prop(q, o, put) {
      const { p, back } = ROUTINES.caulk.aim(q), l = handOf(o, -1, q.size), r = handOf(o, 1, q.size), { way } = ROUTINES.caulk.grip(q, o, p, back)
      along(put, 'iron', l, p)
      put('mallet', r.x, r.y, r.z, atan2(way.x, way.z), -atan2(way.y, hypot(way.x, way.z)), 1, (PI / 2 - ROUTINES.caulk.E) * (1 - back))
    },
  },
  stoke: { // he stirs the pitch with a long pole, then bends and rakes the fire under it
    stay: [60, 200], works: true, marked: true, T: 17,
    aim(q, o) {
      const u = q.t % 17, low = ease((u - 9.2) / 1.3) * (1 - ease((u - 15.4) / 1.4)), a = q.t * 1.9, pot = spotOf(q, 0, 1.2, 0, 1.4), fire = spotOf(q, 1, 0.85, 0, 0.26), push = 0.5 + 0.5 * sin(q.t * 3.3)
      const tip = between3({ x: pot.x + 0.26 * sin(a), y: pot.y, z: pot.z + 0.26 * cos(a) }, from(o, hypot(fire.x - o.X, fire.z - o.Z) - 0.22 + 0.3 * push, 0, fire.y, {}), low)
      const top = between3(from(o, 0.2 + 0.09 * cos(a - o.yaw), 0.36 + 0.07 * sin(a - o.yaw), o.y + 1.72, {}), from(o, -0.12 + 0.28 * push, 0.32, o.y + 0.98, {}), low)
      return { tip, top, low, push, a }
    },
    pose(q, o) {
      const { tip, top, low, push, a } = ROUTINES.stoke.aim(q, o), l = hypot(tip.x - top.x, tip.y - top.y, tip.z - top.z)
      o.lean = mix(0.12 + 0.07 * cos(a - o.yaw), 0.5 + 0.16 * push, low)
      o.hipR = mix(0.15, 0.25, low); o.hipL = mix(-0.25, -0.85, low); o.kneeL = mix(0.25, 0.95, low); o.kneeR = mix(0.05, 0.35, low); o.y -= 0.1 * low
      hand(o, 1, top, q.size); hand(o, -1, between3(top, tip, 0.42 / l), q.size)
      o.head = 0.1 * sin(q.t * 0.7) * (1 - low)
    },
    prop(q, o, put) { const { tip } = ROUTINES.stoke.aim(q, { ...o, y: o.y + (o.hipL < -0.3 ? 0.1 * clamp((-o.hipL - 0.25) / 0.6) : 0) }), r = handOf(o, 1, q.size); along(put, 'bar', r, tip, -0.2, 1.45) },
  },
  saw: { // two men, a plank on trestles between them, and the long saw going to and fro
    stay: [80, 200], group: 2, most: 2, works: true, T: 18,
    at(g) { const u = g.t % 18, cut = clamp(u / 14.5), lift = ease((u - 14.5) / 0.8) * (1 - ease((u - 17.2) / 0.8)), on = 1 - ease((u - 14.3) / 0.4) + ease((u - 17.6) / 0.4); return { off: 0.27 * sin(g.t * 4.1) * clamp(on), y: g.y + 0.92 - 0.1 * cut * (1 - lift) + 0.22 * lift, lift } },
    pose(q, o, g) {
      const w = ROUTINES.saw.at(g), dx = q.place.x - g.x, dz = q.place.z - g.z, l = hypot(dx, dz) || 1, X = dx / l, Z = dz / l, me = (g.places[0].x - g.x) * X + (g.places[0].z - g.z) * Z > 0 ? 1 : -1, pull = (me * w.off) / 0.27 // 1: drawn to him
      facing(q, g, o)
      o.X += X * 0.09 * pull; o.Z += Z * 0.09 * pull
      o.lean = 0.34 - 0.2 * pull - 0.15 * w.lift
      o.hipR = 0.34; o.kneeR = 0.18 + 0.12 * pull; o.hipL = -0.52 - 0.1 * pull; o.kneeL = 0.62 - 0.2 * pull; o.y -= 0.07
      const h = 0.78 + me * w.off
      reachTo(o, 1, g.x + X * h, w.y + 0.15, g.z + Z * h, q.size); reachTo(o, -1, g.x + X * h, w.y + 0.02, g.z + Z * h, q.size)
      o.head = 0.1 * w.lift * sin(g.t * 2)
    },
    props(g, put) {
      const w = ROUTINES.saw.at(g), a = g.places[0], dx = a.x - g.x, dz = a.z - g.z, l = hypot(dx, dz) || 1, yaw = atan2(dx, dz), X = dx / l, Z = dz / l, on = (floor(g.t / 18) % 3) * 0.3 - 0.3, k = mix(on, ((floor(g.t / 18) + 1) % 3) * 0.3 - 0.3, w.lift > 0.9 || g.t % 18 > 17 ? 1 : 0)
      put('saw', g.x + X * w.off, w.y, g.z + Z * w.off, yaw)
      put('plank', g.x - Z * k, g.y + 0.69, g.z + X * k, yaw + PI / 2)
      for (const s of [-0.95, 0.95]) put('trestle', g.x - Z * s, g.y, g.z + X * s, yaw + PI / 2)
    },
  },
  windlass: { // handspikes, in and out of the drum: pulled over from the top, taken out, put in again; the two by turns
    stay: [80, 200], group: 2, most: 2, works: true,
    at(q, g) { const T = 3.4, u = (g.t + (g.members.indexOf(q) ? T / 2 : 0)) % T, down = ease(u / 1.9), back = ease((u - 2.05) / 1.2); return { a: mix(mix(1.3, 0.1, down), 1.3, back), out: 0.2 * sin(PI * clamp((u - 1.95) / 1.4)), work: u < 1.95 ? sin(PI * clamp(u / 1.95)) : 0 } },
    pose(q, o, g) {
      const { a, out, work } = ROUTINES.windlass.at(q, g), hub = spotOf(q, 0, 0.95, 0, 0.89), r = 0.88 + out, h = (l) => ({ x: hub.x - sin(o.yaw) * l * cos(a), y: hub.y + l * sin(a), z: hub.z - cos(o.yaw) * l * cos(a) }), off = r * cos(a) + 0.36 - 0.1 * cos(a)
      o.X = hub.x - sin(o.yaw) * off; o.Z = hub.z - cos(o.yaw) * off
      const low = ease(1 - a / 0.8)
      o.lean = 0.08 - 0.26 * work + 0.2 * low; o.y -= 0.12 * low
      o.hipR = 0.12 - 0.5 * work - 0.35 * low; o.kneeR = 0.4 * work + 0.6 * low; o.hipL = -0.1 + 0.25 * work - 0.5 * low; o.kneeL = 0.15 + 0.65 * low
      for (const [s, l] of [[1, r + 0.13], [-1, r - 0.13]]) { const p = h(l); hand(o, s, p, q.size) }
    },
    prop(q, o, put) { const g = q.place.group, { a, out } = ROUTINES.windlass.at(q, g), hub = spotOf(q, 0, 0.95, 0, 0.89); put('bar', hub.x - sin(o.yaw) * out * cos(a), hub.y + out * sin(a), hub.z - cos(o.yaw) * out * cos(a), o.yaw + PI, -a) },
  },
  count: { // a tablet from the left-hand pile, a look at it, and onto the right-hand one
    stay: [60, 200], works: true, T: 2.7,
    aim(q, o) {
      const u = q.t % 2.7, low = q.place.low, y = low ? 0.1 : 1.04, a = spotOf(q, 0, 0.75, -0.45, y), b = spotOf(q, 1, 0.75, 0.45, y), eye = from(o, low ? 0.5 : 0.42, 0, low ? o.y + 1.12 : o.y + 1.3, {})
      const L = between3(eye, a, sin(PI * clamp((u + 0.35) / 1.1)) ** 0.8 || 0), n = floor(q.t / 2.7) % 4, R = between3(eye, { ...b, y: b.y + 0.05 * n }, sin(PI * clamp((u - 1.35) / 1.1)) ** 0.8 || 0)
      return { u, L, R, a, b, n, eye }
    },
    pose(q, o) {
      const low = q.place.low
      if (low) crouch(o, 1.08), (o.lean = 0.7)
      else (o.lean = 0.32), (o.hipL = -0.16)
      const { u, L, R } = ROUTINES.count.aim(q, { ...o, y: o.y })
      hand(o, -1, L, q.size); hand(o, 1, R, q.size)
      o.head = 0.45 * (sin(PI * clamp((u + 0.35) / 1.1)) - sin(PI * clamp((u - 1.35) / 1.1)))
    },
    prop(q, o, put) {
      const { u, b, n } = ROUTINES.count.aim(q, o), h = u > 0.2 && u < 1.3 ? handOf(o, -1, q.size) : u >= 1.3 && u < 1.9 ? handOf(o, 1, q.size) : null
      if (h) put('tablet', h.x, h.y + 0.02, h.z, o.yaw, u > 0.7 && u < 1.6 ? -0.7 : 0, 0.85)
      for (let i = 0; i < n; i++) put('tablet', b.x, b.y - 0.02 + 0.05 * i, b.z, o.yaw + 0.2 * (hash(i + q.seed) - 0.5), 0, 0.85)
    },
  },
  write: { // the stylus over the wax; now and then he reads it over. desk: at a table; stands: on his feet; otherwise on his knees
    stay: [60, 200], works: true,
    aim(q, o) {
      const { desk, stands } = q.place, u = q.t % 11, read = ease((u - 7.6) / 0.6) * (1 - ease((u - 10.3) / 0.6)), v = (q.t * 0.55) % 1, S = q.size
      const p = desk ? from(o, 0.56, 0.02, desk + 0.03, {}) : from(o, 0.44, -0.02, o.y + (stands ? 1.2 : 1.12) * S, {})
      p.y += read * (desk ? 0.3 : 0.12)
      const w = from({ X: p.x, Z: p.z, yaw: o.yaw }, 0.09 - 0.045 * (floor(q.t * 0.55) % 5), -0.09 + 0.18 * min(1, v * 1.15) + 0.2 * read, p.y + 0.06 + 0.012 * sin(q.t * 21) * (1 - read) + 0.1 * read, {})
      return { p, w, read }
    },
    pose(q, o) {
      if (q.place.stands) (o.hipR = 0.04), (o.hipL = -0.14), (o.kneeL = 0.12)
      else seated(o)
      const { p, w, read } = ROUTINES.write.aim(q, o)
      o.lean = (q.place.desk ? 0.3 : 0.14) - 0.12 * read
      const l = from({ X: p.x, Z: p.z, yaw: o.yaw }, -0.06, -0.15, p.y - 0.02, {})
      hand(o, -1, l, q.size); hand(o, 1, from({ X: w.x, Z: w.z, yaw: o.yaw }, -0.07, 0.07, w.y + 0.05, {}), q.size)
      o.head = -0.05 + 0.35 * read * sin(q.t * 1.1)
    },
    prop(q, o, put) {
      const { p, w } = ROUTINES.write.aim(q, o), h = handOf(o, 1, q.size)
      put('tablet', p.x, p.y, p.z, o.yaw, q.place.desk ? -0.1 : -0.3); along(put, 'stylus', h, w)
    },
  },
  wait: { // in a queue: from one foot to the other, a look round, up on his toes to see how long it still takes
    stay: [60, 200],
    pose(q, o) {
      const u = q.t * 0.42 + q.seed, side = ease(sin(u) * 2.5 + 0.5) * 2 - 1, toes = ease(sin(u * 0.63 + q.seed) * 9 - 7.6), step = ease(sin(u * 0.51 + 1) * 3)
      idle(q, o)
      o.X -= 0.05 * side * cos(o.yaw) - 0.16 * step * sin(o.yaw); o.Z += 0.05 * side * sin(o.yaw) + 0.16 * step * cos(o.yaw)
      o.hipR = -0.16 * max(0, -side); o.kneeR = 0.34 * max(0, -side); o.hipL = -0.16 * max(0, side); o.kneeL = 0.34 * max(0, side)
      o.y += 0.05 * toes
      o.head = mix(0.9 * sin(u * 1.3 + q.seed * 2) * ease(sin(u * 0.8) * 2), 0.35, toes)
      if (q.seed % 1 > 0.7) (o.armR = o.armL = -0.55), (o.elbR = o.elbL = -1.75), (o.outR = o.outL = -0.25) // arms folded
    },
  },
  vote: { // up the gangway one by one, the tablet into the basket, down on the other side and round to the end of the line
    // place.line: the round, from the basket [[x, z, y], ...]. join(g) puts Lucius behind the last: { x, y, z, yaw, turn }, moved
    // on like the others; `turn` once he stands at the basket, and they wait until done = true; quit(g) when he walks off.
    stay: [600, 900], group: 2, most: 9, works: true, T: 3.6, GAP: 0.95,
    start(g) {
      const line = g.places.find((o) => o.line)?.line || [[g.x, g.z, g.y], [g.x + 3, g.z, g.y], [g.x, g.z + 3, g.y]]
      g.track = line.map(([x, z, y]) => ({ x, z, y })); g.long = [0]
      for (let i = 0; i < line.length; i++) { const a = g.track[i], b = g.track[(i + 1) % line.length]; g.long.push(g.long[i] + hypot(b.x - a.x, b.z - a.z)) }
      g.ring = null; g.guest = null
    },
    set(g, m) { let i = 0; while (i < g.track.length - 1 && m.s >= g.long[i + 1]) i++; const a = g.track[i], b = g.track[(i + 1) % g.track.length], k = clamp((m.s - g.long[i]) / (g.long[i + 1] - g.long[i])); m.x = mix(a.x, b.x, k); m.z = mix(a.z, b.z, k); m.y = i ? mix(a.y, b.y, k) : mix(a.y, b.y, k) + 0.12 * sin(PI * k); return atan2(b.x - a.x, b.z - a.z) },
    ready(g) { if (g.ring) return; const L = g.long.at(-1); g.ring = [...g.members]; g.ring.forEach((m, i) => { m.s = (L - i * 0.95) % L; m.at = !i; m.v = 0; m.gait = 0; m.empty = false; m.held = 0; ROUTINES.vote.set(g, m) }) },
    join(g) {
      const V = ROUTINES.vote; V.ready(g)
      if (g.guest) return g.guest
      const L = g.long.at(-1), by = [...g.ring].sort((a, b) => (b.s || L) - (a.s || L))
      let i = 0
      while (i + 1 < by.length && (by[i].s || L) - by[i + 1].s < 2 * V.GAP) i++
      const m = (g.guest = { s: (by[i].s || L) - V.GAP, at: false, v: 0, gait: 0, phase: 0, held: 0, yaw: 0, turn: false, done: false, guest: true })
      g.ring.splice(g.ring.indexOf(by[i]) + 1, 0, m)
      m.yaw = V.set(g, m)
      return m
    },
    quit(g) { if (g.guest) g.ring.splice(g.ring.indexOf(g.guest), 1); g.guest = null },
    step(g, dt, him) {
      const V = ROUTINES.vote, L = g.long.at(-1); V.ready(g)
      for (let i = 0; i < g.ring.length; i++) {
        const m = g.ring[i], next = g.ring[(i + g.ring.length - 1) % g.ring.length]
        m.gait = 0
        if (m.at) {
          m.v += dt
          m.yaw += wrap(V.set(g, { ...m, s: L - 0.01 }) - m.yaw) * min(1, dt * 7)
          if (m.guest) { m.turn = !m.done; if (!m.done) continue; g.ring.splice(i--, 1); g.guest = null; m.over = true; continue }
          if (m.v > 1.9) m.empty = true
          if (m.v < V.T) continue
          m.at = false
        }
        const gap = g.ring.length > 1 ? (next.s - m.s + L) % L || L : L, go = min(1.05 * dt, max(0, gap - V.GAP))
        if (go < 0.2 * dt) continue
        const a = V.set(g, m)
        if (him && !g.guest && hypot(m.x + 0.6 * sin(a) - him.x, m.z + 0.6 * cos(a) - him.z) < 0.75) { if ((m.held += dt) < 3) continue } else m.held = 0 // (he waits for Lucius, but not for ever)
        m.s += go; m.gait = go / dt; m.phase += (go / 0.72) * PI
        if (m.s >= L - 1e-6) (m.s = 0), (m.at = true), (m.v = 0)
        else if (m.empty && m.s > g.long[3]) m.empty = false // (the next tablet)
        const to = V.set(g, m)
        if (!m.at) m.yaw += wrap(to - m.yaw) * min(1, dt * 7)
      }
    },
    pose(q, o) {
      if (q.gait > 0.05) stride(o, q.phase, min(1, q.gait))
      else ROUTINES.wait.pose(q, o), (o.X = q.x), (o.Z = q.z)
      const S = q.size, rest = from(o, 0.34, -0.12, o.y + 1.12 * S, {})
      if (!q.at) { if (!q.empty) (o.outL = 0.1), hand(o, -1, rest, S); return }
      const v = q.v, up = ease((v - 0.3) / 0.6) * (1 - ease((v - 1.2) / 0.5)), over = ease((v - 1.2) / 0.5) * (1 - ease((v - 2.3) / 0.7)) // held up for all to see, then into the basket
      o.hipR = o.hipL = o.kneeR = o.kneeL = 0
      o.lean = 0.24 * over
      const p = between3(between3(rest, from(o, 0.34, 0.22, o.y + 1.78 * S, {}), up), from(o, 0.66, 0, o.y + 0.98, {}), over)
      if (v < 2.9) hand(o, 1, p, S)
    },
    prop(q, o, put) { if (q.empty) return; const h = handOf(o, q.at && q.v > 0.15 ? 1 : -1, q.size), up = q.at ? ease((q.v - 0.3) / 0.6) * (1 - ease((q.v - 1.2) / 0.5)) : 0; put('tablet', h.x + 0.05 * sin(o.yaw), h.y + 0.02, h.z + 0.05 * cos(o.yaw), o.yaw, -0.5 - 0.9 * up, 0.75) },
  },
  rehearse: { // place.role: the lyre, the singer, one who beats time, two who act. They end, bow, and begin again
    stay: [600, 900], group: 2, most: 9, works: true,
    pose(q, o, g) {
      const u = g.t % SHOW, play = 1 - ease((u - SONG + 0.6) / 0.8) + ease((u - SHOW + 0.9) / 0.9), t = g.t, S = q.size, role = q.place.role, bow = ease((u - SONG - 0.6) / 0.6) * (1 - ease((u - SONG - 2) / 0.8)) + ease((u - SONG - 3.4) / 0.6) * (1 - ease((u - SONG - 4.6) / 0.8))
      idle(q, o); o.head *= 0.3; o.armR = 0; o.elbR = -0.15; o.outR = 0.08
      if (role === 'lyre') {
        const sway = sin(t * 1.55)
        o.lean = -0.04 + 0.05 * sway; o.head = 0.22 * sway + 0.15; o.hipL = -0.12 - 0.08 * abs(sway); o.kneeL = 0.2 + 0.12 * abs(sway)
        hand(o, -1, from(o, 0.3, -0.3, o.y + 1.2 * S, {}), S)
        hand(o, 1, from(o, 0.42, -0.08 + 0.13 * sin(t * 6.2) * play, o.y + (1.3 + 0.05 * sin(t * 12.4) * play) * S, {}), S)
      } else if (role === 'sing') {
        const w = 0.5 + 0.5 * sin(t * 0.78), big = ease(sin(t * 0.39) * 2.4 - 0.7) * play
        o.lean = -0.1 * w * play; o.armR = mix(o.armR, -1.1 - 0.7 * big, play * w); o.elbR = -0.45; o.outR = 0.25 + 0.5 * w * play
        o.armL = mix(o.armL, -0.95 - 1.1 * big, play * big); o.elbL = -0.5; o.outL = 0.2 + 0.6 * big; o.head = 0.35 * sin(t * 0.4)
      } else if (role === 'time') { // the arm and the foot
        const b = abs(sin(t * 3.1)), k = play
        o.armR = mix(-0.2, -1.0 - 0.75 * b, k); o.elbR = mix(-0.2, -0.75, k); o.outR = 0.12; o.hipL = -0.42 * b * k; o.kneeL = 0.5 * b * k; o.lean = 0.1 * (1 - b) * k; o.head = 0.45 * sin(t * 0.5)
      } else {
        const me = g.members.indexOf(q), T = 5.2, mine = floor(t / T) % 2 === me % 2, v = (t % T) / T, on = ease(v * 5) * (1 - ease(v * 5 - 4)) * play, kind = floor(hash(floor(t / T) * 3.1 + g.seed) * 3), b = sin(t * 4.4)
        const go = 0.45 * on * (mine ? 1 : -0.6)
        o.X += go * sin(o.yaw); o.Z += go * cos(o.yaw)
        if (on > 0.02 && on < 0.98) stride(o, t * 5, 0.6 * play)
        if (mine) {
          if (kind === 0) (o.armR = mix(o.armR, -2.75 + 0.15 * b, on)), (o.elbR = mix(o.elbR, -0.25, on)), (o.outR = 0.3 * on), (o.armL = mix(o.armL, -0.5, on)), (o.outL = 0.7 * on), (o.lean = -0.12 * on)
          else if (kind === 1) (o.armR = o.armL = mix(o.armL, -1.5 + 0.18 * b, on)), (o.elbR = o.elbL = mix(-0.15, -0.35, on)), (o.outR = o.outL = mix(0.09, 0.55, on)), (o.lean = 0.2 * on), (o.hipL = -0.55 * on), (o.kneeL = 0.5 * on)
          else (o.armR = mix(o.armR, -1.35 + 0.3 * b, on)), (o.elbR = mix(o.elbR, -0.3, on)), (o.armL = mix(o.armL, -0.5, on)), (o.elbL = mix(o.elbL, -1.9, on)), (o.outL = 0.3 * on), (o.lean = 0.14 * on)
        } else if (kind === 0) (o.armR = mix(o.armR, -2.1, on)), (o.elbR = mix(o.elbR, -2.0, on)), (o.lean = 0.24 * on), (o.head = -0.5 * on) // a hand before his eyes
        else (o.armR = o.armL = mix(o.armL, -1.1, on)), (o.elbR = o.elbL = mix(-0.15, -1.2, on)), (o.outR = o.outL = 0.35 * on), (o.lean = -0.16 * on)
      }
      if (bow) (o.lean = mix(o.lean, 0.85, bow)), role !== 'lyre' && ((o.armR = mix(o.armR, -0.75, bow)), (o.elbR = mix(o.elbR, -1.5, bow)), (o.outR = mix(o.outR, -0.3, bow)))
    },
    prop(q, o, put) { if (q.place.role !== 'lyre') return; const h = handOf(o, -1, q.size); put('lyre', h.x + 0.05 * sin(o.yaw) - 0.19 * cos(o.yaw), h.y - 0.28, h.z + 0.05 * cos(o.yaw) + 0.19 * sin(o.yaw), o.yaw, o.lean * 0.6) },
  },
  carry: { // to and fro along his path with a basket before him or a plank on his shoulder; set down at each end, and up again
    stay: [30, 90], stand: true, keeps: true, rest: 4.4, pace: 0.9,
    pose(q, o) {
      const plank = q.place.load === 'plank', bend = q.going || !q.settled ? 0 : sin(PI * clamp((q.t - 0.5) / 3)), S = q.size
      if (!q.going) (o.hipR = 0.03), (o.hipL = -0.06)
      if (plank) { // (he shifts it on his shoulder)
        o.lean = 0.06 + 0.1 * bend; o.hipL -= 0.3 * bend; o.kneeL += 0.4 * bend; o.armL = min(o.armL, 0.2); o.outL = 0.12
        hand(o, 1, from(o, 0.3, 0.42, o.y + (1.6 - 0.04 * bend) * S, {}), S)
      } else {
        if (bend) crouch(o, 0.55 * bend) // (walking, his legs have their stride)
        o.lean = -0.05 + 0.75 * bend
        for (const s of [1, -1]) hand(o, s, from(o, 0.4 + 0.1 * bend, s * 0.25, o.y + mix(1.06, 0.98, bend) * S, {}), S)
      }
    },
    prop(q, o, put) {
      const h = handOf(o, 1, q.size)
      if (q.place.load === 'plank') return put('plank', h.x - 0.25 * sin(o.yaw) - 0.04 * cos(o.yaw), h.y + 0.07, h.z - 0.25 * cos(o.yaw) + 0.04 * sin(o.yaw), o.yaw, 0.03)
      const l = handOf(o, -1, q.size); put('basket', (h.x + l.x) / 2, (h.y + l.y) / 2 - 0.36, (h.z + l.z) / 2, o.yaw, 0, 0.95)
    },
  },
}
// For places in files of their own (living.js MORE): what the routines above are made of, and the things to be drawn with them.
export const tools = { clamp, ease, mix, wrap, hash, arms, crouch, seated, hand, from, between3, along, spotOf, facing, idle, stride, handOf, reachTo, ROUTINES }
export const THINGS = []
export const SHOW = 36, SONG = 28.5 // seconds from one beginning to the next, and how long they play
function idle(q, o) {
  const u = q.t * 0.5 + q.seed
  o.hipR = 0.03; o.hipL = -0.03
  arms(o, 0.03 * sin(u * 2.1), -0.12, 0.08)
  o.lean = 0.015 * sin(q.t * 1.6 + q.seed)
  o.head = 0.6 * sin(u) * ease(sin(u * 0.6 + 1) * 2)
  if (q.seed % 1 < 0.35) (o.armR = -0.35), (o.elbR = -1.35), (o.outR = 0.42) // a hand on his hip
}

const SKINS = [0xc9814f, 0xcd8554, 0xa86745, 0xd99a6c, 0x944631, 0xb9714b], HAIRS = [0x3a1f1c, 0x6a4028, 0x2c1c18, 0x8f8a84, 0x5c341f]
const TOWELS = [0xf6ead0, 0xf6ead0, 0xe58f78, 0xf0b02e, 0xf3dcc0, 0x9fc2c4], TUNICS = [0xb0301f, 0x2b8290, 0xe0a13a, 0x5f8a5a, 0xf0dcb0, 0x7c2320, 0xc4302b, 0x4f7d5c]
const dressOf = (does) => (['swim', 'water', 'sit', 'scrape', 'massage'].includes(does) ? 'towel' : 'tunic')

// ---- The ground plan they find their way on. open(x, z): may a man stand there, to the centimetre? Asked once for each half
// metre and remembered. route(): a walk in straight legs, worked out a few hundred steps at a time.
const CELL = 0.5
export function ground(open, reach = 130) { // reach: metres from the lot's middle; beyond it nobody goes. A quarter of a megabyte
  const half = Math.ceil(reach / CELL), wide = 2 * half + 1, known = new Uint8Array(wide * wide), key = (i, j) => (i + half) * wide + j + half
  const free = (i, j) => { if (i < -half || i > half || j < -half || j > half) return false; const k = key(i, j); return (known[k] ||= open(i * CELL, j * CELL) ? 2 : 1) === 2 }
  const at = (x, z) => free(round(x / CELL), round(z / CELL))
  const clear = (a, b) => { const l = hypot(b.x - a.x, b.z - a.z), n = Math.ceil(l / 0.2), nx = l ? (-(b.z - a.z) / l) * 0.24 : 0, nz = l ? ((b.x - a.x) / l) * 0.24 : 0; for (let i = 0; i <= n; i++) { const x = a.x + ((b.x - a.x) * i) / (n || 1), z = a.z + ((b.z - a.z) * i) / (n || 1); if (!at(x, z) || !at(x + nx, z + nz) || !at(x - nx, z - nz)) return false } return true }
  // The nearest open spot, at most r metres off.
  const by = (x, z, r = 2.4) => {
    let best = null
    for (let i = floor((x - r) / CELL); i <= (x + r) / CELL; i++) for (let j = floor((z - r) / CELL); j <= (z + r) / CELL; j++) { const d = hypot(i * CELL - x, j * CELL - z); if (d <= r && (!best || d < best.d) && free(i, j) && free(i + 1, j) && free(i - 1, j) && free(i, j + 1) && free(i, j - 1)) best = { x: i * CELL, z: j * CELL, d } }
    return best
  }
  function* route(a, b, shun = () => false, most = 9000) {
    const s = [round(a.x / CELL), round(a.z / CELL)], e = [round(b.x / CELL), round(b.z / CELL)], h = (i, j) => { const x = abs(i - e[0]), y = abs(j - e[1]); return max(x, y) + 0.414 * min(x, y) }
    const heap = [], push = (n) => { let i = heap.push(n) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].f <= n.f) break; heap[i] = heap[p]; i = p } heap[i] = n }
    const pop = () => { const top = heap[0], n = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++; if (heap[c].f >= n.f) break; heap[i] = heap[c]; i = c } heap[i] = n } return top }
    const best = new Map([[key(...s), 0]])
    push({ i: s[0], j: s[1], g: 0, f: h(...s), from: null })
    for (let n = 0; heap.length && n < most; n++) {
      if (n % 60 === 59) yield
      const q = pop()
      if (q.g > best.get(key(q.i, q.j))) continue
      if (q.i === e[0] && q.j === e[1]) {
        const all = [{ x: b.x, z: b.z }]
        for (let k = q.from; k?.from; k = k.from) all.push({ x: k.i * CELL, z: k.j * CELL })
        all.reverse()
        const out = []
        for (let from = a, i = 0; i < all.length;) { let j = i; while (j + 1 < all.length && j - i < 60 && clear(from, all[j + 1])) j++; out.push(all[j]); from = all[j]; i = j + 1 } // straight legs
        return out
      }
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        if (!di && !dj) continue
        const i = q.i + di, j = q.j + dj, end = i === e[0] && j === e[1]
        if (!end && (!free(i, j) || shun(i * CELL, j * CELL))) continue
        if (di && dj && (!free(i, q.j) || !free(q.i, j))) continue
        const g = q.g + (di && dj ? 1.414 : 1) + (free(i + di, j + dj) ? 0 : 0.7), k = key(i, j) // (a little off the walls)
        if (g < (best.get(k) ?? Infinity)) best.set(k, g), push({ i, j, g, f: g + h(i, j), from: q })
      }
    }
    return null
  }
  return { at, clear, by, route }
}

// ---- One building's people. list: the marked places; open(x, z) and floor(x, z) (its height, or null) in the lot's metres.
// share: how many of the places somebody stands at to begin with, so that there is somewhere to go.
export function createRoutines(list, { open = () => true, floor: heightAt = () => 0, reach, seed = 1, share = 0.86 } = {}) {
  let dice = seed * 7919
  const rnd = () => hash((dice += 1.618)), between = ([a, b]) => a + (b - a) * rnd()
  const land = ground(open, reach), places = [], groups = [], people = [], queue = []
  const seen = new Set()
  for (const [i, q] of (Array.isArray(list) ? list : []).entries()) {
    if (!q || !Object.hasOwn(ROUTINES, q.does) || !Number.isFinite(q.x) || !Number.isFinite(q.z) || (ROUTINES[q.does].marked && !q.on)) continue // (marked: only where `on` says what he works at)
    const id = q.id ?? 'p' + i
    if (seen.has(id)) continue
    seen.add(id)
    const R = ROUTINES[q.does], door = q.stays ? null : R.wet ? (q.out ? { x: q.out[0], z: q.out[1] } : null) : land.by(q.x, q.z)
    places.push({ ...q, id, yaw: q.yaw || 0, y: q.y ?? heightAt(q.x, q.z) ?? 0, R, door, who: null, held: null, group: null })
  }
  const byId = new Map(places.map((q) => [q.id, q]))
  for (const q of places) {
    if (!q.R.group || q.group) continue
    const own = [q], add = (o) => { for (const id of [o.with].flat()) { const b = byId.get(id); if (b && b.does === q.does && !own.includes(b) && !b.group) own.push(b), add(b) } }
    add(q)
    for (const b of places) if (!own.includes(b) && !b.group && b.does === q.does && own.some((o) => [b.with].flat().includes(o.id))) own.push(b)
    own.splice(q.R.most || 9)
    if (own.length < q.R.group) continue // (nobody to do it with: he doesn't come)
    const x = own.reduce((n, o) => n + o.x, 0) / own.length, z = own.reduce((n, o) => n + o.z, 0) / own.length
    const g = { does: q.does, R: q.R, places: own, members: [], n: own.length, x, z, y: q.y, px: q.x - x, pz: q.z - z, t: rnd() * 40, k: floor(rnd() * 50), seed: 1 + floor(rnd() * 90), first: own.some((o) => o.first), ball: null, busy: false }
    for (const o of own) o.group = g
    groups.push(g)
    q.R.start?.(g)
  }
  for (const q of places) if (q.hears) q.show = byId.get(q.hears)?.group || null
  const spare = places.filter((q) => !q.group && !q.R.group && q.door && !q.first && !q.R.keeps && !q.R.stand)
  // Every seventh or so begins empty.
  const empty = new Set(spare.filter((_, i) => (i + 1) % max(2, round(1 / max(0.01, 1 - share))) === 0))
  for (const q of places) {
    if ((q.R.group && !q.group) || empty.has(q)) continue
    const i = people.length, dress = q.look?.dress || dressOf(q.does)
    const a = {
      id: q.id, place: q, x: q.x, z: q.z, y: q.y, yaw: q.yaw, t: rnd() * 30, seed: rnd() * 20, until: 0, state: 'do', settled: true, blend: 1,
      path: [], goal: null, asked: null, phase: rnd() * 6, speed: 0, pace: 1.0 + rnd() * 0.45, stuck: 0, side: 1, leg: floor(rnd() * 9), way: 1, going: false, home: q.R.keeps ? q.does : null,
      size: 0.93 + rnd() * 0.11, dress, cloth: q.look?.c ?? (dress === 'towel' ? TOWELS : TUNICS)[floor(rnd() * 6)], skin: q.look?.skin ?? SKINS[floor(rnd() * 6)], hair: q.look?.hair ?? HAIRS[floor(rnd() * 5)],
      first: !!q.first, pose: blank(), puppet: null, look: 0, clap: false, i, deep: q.R.wet ? DEEP : 0,
    }
    a.until = a.t + between(q.R.stay) * (0.3 + rnd())
    q.who = a
    people.push(a)
    if (q.group) q.group.members[q.group.places.indexOf(q)] = a
    if (q.path?.length > 1 && q.R.wet) (a.lap = q.path.map(([x, z]) => ({ x, z }))), (a.leg = floor(rnd() * a.lap.length)), Object.assign(a, a.lap[a.leg])
  }
  let him = null, clock = 0
  const others = (q, f) => { for (const o of people) if (o !== q && abs(o.x - q.x) < 2.4 && abs(o.z - q.z) < 2.4) f(o, 0.86); if (him) f(him, 1.15) }
  const near = (x, z, r, but) => people.some((o) => o !== but && o.state === 'do' && hypot(o.x - x, o.z - z) < r)

  // ---- Where next?
  function ask(q, to) {
    q.asked = {}
    const token = q.asked, from = q.was?.door || { x: q.x, z: q.z }
    // Round whoever stands on the way; but the first steps out from among people who stand close are always open to him.
    const shun = (x, z) => hypot(x - from.x, z - from.z) > 1.4 && near(x, z, 0.85, q)
    queue.push({ q, token, work: land.route(from, to, shun) })
  }
  const free = (o) => !o.who && !o.held && o.door && !o.R.group
  function next(q) {
    const from = q.place, fits = (o) => o !== from && (q.home ? o.does === q.home : !o.R.keeps) && hypot(o.x - q.x, o.z - q.z) < 48
    if (!from.door) return void (q.until = q.t + 60) // (in the water for good)
    // Now and then somebody takes over from one of a group.
    const swap = !q.home && rnd() < 0.3 && groups.filter((g) => !g.busy && !g.first && g.places.every((o) => o.who?.settled && o.door && o.who.t > 40) && fits(g.places[0]))
    if (swap?.length) {
      const g = swap[floor(rnd() * swap.length)], o = g.places[floor(rnd() * g.n)], a = atan2(o.x - g.x, o.z - g.z), wait = land.by(o.x + sin(a) * 1.5, o.z + cos(a) * 1.5, 0.8)
      if (wait) return (g.busy = true), leave(q), (q.goal = { place: o, at: wait, swap: true }), ask(q, wait)
    }
    const all = places.filter((o) => free(o) && fits(o)), other = all.filter((o) => o.does !== from.does), pick = other.length && rnd() < 0.8 ? other : all
    if (pick.length) { const o = pick[floor(rnd() * pick.length)]; return (o.held = q), leave(q), (q.goal = { place: o, at: o.door }), ask(q, o.door) }
    if (from.R.stand && !from.path) return stroll(q)
    q.until = q.t + between(from.R.stay)
  }
  function leave(q) {
    const o = q.place
    if (o.who === q) o.who = null
    q.was = o
    q.state = 'wait'
    q.settled = false
    q.spot = null
  }
  // A walker without a beat: anywhere open, ten to thirty metres off, and he looks about him there.
  function stroll(q) {
    for (let i = 0; i < 12; i++) {
      const a = rnd() * 2 * PI, l = 7 + rnd() * 22, to = land.by(q.place.x + sin(a) * l, q.place.z + cos(a) * l, 1.2)
      if (to && !near(to.x, to.z, 1.4, q)) return (q.state = 'wait'), (q.settled = false), (q.goal = { at: to }), ask(q, to)
    }
    q.until = q.t + 5
  }
  function arrive(q) {
    const { place: o, swap } = q.goal
    q.path = []
    if (!o) return (q.state = 'do'), (q.settled = true), (q.t = 0), (q.until = between(q.place.R.stay)), (q.goal = null)
    if (swap) { // he stands by until the other has gone
      const was = o.who
      if (was?.settled && was.state === 'do') { was.state = 'done'; q.state = 'by'; q.byFor = 0; return }
      if (was) return void (q.state = 'by')
    }
    q.state = 'settle'
    q.from = { x: q.x, z: q.z, y: q.y }
    q.k = 0
  }
  function drop(q) { // changes his mind
    const o = q.goal?.place
    if (o?.held === q) o.held = null
    if (q.goal?.swap) o.group.busy = false
    q.goal = null
    q.path = []
    q.asked = null
    q.stuck = 0
  }
  function reconsider(q, lost = false) { // lost: no way was found to where he meant to go. Then a few steps from here first
    drop(q)
    const all = lost ? [] : places.filter((o) => free(o) && hypot(o.x - q.x, o.z - q.z) < 48 && !!o.R.keeps === !!q.home && (!q.home || o.does === q.home)).sort((a, b) => hypot(a.x - q.x, a.z - q.z) - hypot(b.x - q.x, b.z - q.z)).slice(0, 4)
    if (all.length) { const o = all[floor(rnd() * all.length)]; o.held = q; q.goal = { place: o, at: o.door }; q.state = 'wait'; return ask(q, o.door) }
    for (let i = 0; i < 10; i++) { const a = rnd() * 6.283, to = land.by(q.x + sin(a) * 6, q.z + cos(a) * 6, 1.5); if (to) return (q.goal = { at: to, rest: true }), (q.state = 'wait'), ask(q, to) }
  }

  // ---- One step of a walk: straight on, round whoever stands or comes there (each to his own right), or he waits.
  function walk(q, dt) {
    const w = q.path[0]
    if (!w) return true
    // How long he has been about one spot: in a jam people let each other by, closer the longer it lasts.
    if (!q.spot || hypot(q.x - q.spot.x, q.z - q.spot.z) > 0.8) (q.spot = { x: q.x, z: q.z }), (q.jam = 0)
    else q.jam += dt
    const room = q.jam > 9 ? 0.12 : q.jam > 5 ? 0.36 : q.stuck > 1.2 ? 0.6 : 0.72
    const dx = w.x - q.x, dz = w.z - q.z, l = hypot(dx, dz)
    if (l < 0.12) { q.path.shift(); return !q.path.length }
    let a = atan2(dx, dz), turn = 0, stop = false
    others(q, (o, r) => {
      const ox = o.x - q.x, oz = o.z - q.z, d = hypot(ox, oz)
      if (d > r + 0.75 || d < 0.001) return
      const ahead = (ox * dx + oz * dz) / l / d, side = (ox * dz - oz * dx) / l // side > 0: he is to the left
      if (ahead < 0.1) return
      if (d < l + 0.3) turn = max(turn, clamp((r + 0.75 - d) / 0.6) * ahead * (abs(side) < r ? 1 : 0))
      if (d < 0.55) stop = stop || ahead > 0.45
    })
    // Having gone round somebody he looks again whether the way on is free.
    if (turn) q.dodged = true
    else if (q.dodged) { q.dodged = false; if (q.goal && l > 0.6 && !land.clear(q, w)) return (q.path = []), (q.state = 'wait'), ask(q, q.goal.at), false }
    const pace = (q.home ? ROUTINES[q.home].pace * (0.85 + 0.2 * q.pace) : q.pace) * min(1, 0.4 + l), s = min(l, pace * dt)
    let go = false
    // (its own right hand first: looking along the walk that is a smaller angle)
    for (const d of turn ? [q.side * -turn * 1.25, q.side * turn * 1.25, -1.9 * q.side, 1.9 * q.side] : [0]) {
      const b = a + d, x = q.x + sin(b) * s, z = q.z + cos(b) * s, on = !d || land.at(x + sin(b) * 0.2, z + cos(b) * 0.2) || l < 0.6 // (the way itself was looked at when it was found)
      let close = false
      others(q, (o, r) => { const now = hypot(o.x - q.x, o.z - q.z), then = hypot(o.x - x, o.z - z); if (then < r * (o === him ? max(room, 0.6) : room) && then < now) close = true })
      if (on && !close) { q.x = x; q.z = z; a = b; go = true; break }
    }
    q.speed = go ? pace : 0
    q.stuck = go && !stop ? max(0, q.stuck - dt * 0.5) : q.stuck + dt
    if (go) q.phase += (s / (pace > 2 ? 1.25 : 0.72)) * PI
    if (go) q.yaw += wrap(a - q.yaw) * min(1, dt * 7)
    if (q.stuck > 1.6 && !q.tried) (q.side *= -1), (q.tried = true)
    if (q.stuck > 3.4) { q.stuck = 0; q.tried = false; if (q.goal && hypot(q.goal.at.x - q.x, q.goal.at.z - q.z) > 1.2) { q.path = []; q.state = 'wait'; q.again = (q.again || 0) + 1; q.again > 1 ? ((q.again = 0), reconsider(q)) : ask(q, q.goal.at) } else reconsider(q) }
    return false
  }

  function step(dt, about = {}) {
    if (!dt) return // (less motion asked for: they stand as they are)
    him = about.him || null
    // One of those at work looks up when Lucius stands by them, now and then, and goes on.
    let eyes = null
    clock += dt
    if (him && clock % 6.5 < 2.4) for (const q of people) { if (!q.settled || q.puppet || !q.place.R.works) continue; const d = hypot(q.x - him.x, q.z - him.z); if (d < 2.6 && (!eyes || d < eyes.d)) eyes = { q, d } }
    for (const q of people) { q.look = clamp(q.look + (q === eyes?.q ? 2.6 : -2.2) * dt); q.clap = !!about.clap && q.settled && q.place.does === 'sit' }
    for (let n = about.think ?? 6; n > 0 && queue.length;) { // ways are found a little in every step
      const job = queue[0]
      if (job.q.asked !== job.token) { queue.shift(); continue }
      const r = job.work.next()
      n--
      if (!r.done) continue
      queue.shift()
      const q = job.q
      q.asked = null
      if (r.value) (q.path = r.value), (q.state = q.was ? 'unsettle' : 'go'), (q.from = { x: q.x, z: q.z, y: q.y }), (q.k = 0)
      else if (q.was && q.was.who === null && !q.was.held && !q.was.group) { const o = q.was; drop(q); o.who = q; q.place = o; q.was = null; q.state = 'do'; q.settled = true; q.until = q.t + between(o.R.stay) } // no way there: he stays where he is
      else q.was ? (drop(q), (q.goal = { at: q.was.door || { x: q.x, z: q.z }, rest: true }), (q.path = [q.goal.at]), (q.state = 'unsettle'), (q.from = { x: q.x, z: q.z, y: q.y }), (q.k = 0)) : reconsider(q, true) // (no way found: up from here, and then he looks for something else. With the old goal kept he went there in a straight line, through walls)
    }
    for (const g of groups) {
      if (!g.places.every((o) => o.who?.settled && !o.who.puppet)) continue
      g.t += dt * (g.R.works && g.does !== 'rehearse' ? 1 - max(...g.members.map((q) => ease(q.look))) : 1)
      g.R.step?.(g, dt, him)
    }
    for (const q of people) {
      if (q.puppet) continue
      q.t += dt * (1 - ease(q.look)) // (while he looks up, his hands rest)
      q.speed = 0
      q.going = false
      const o = q.place
      if (q.state === 'do') {
        q.blend = min(1, q.blend + dt * 1.8)
        if (q.lap) { lap(q, dt, q.lap, o.R.pace); if (q.t > q.until && o.door) next(q); continue }
        if (o.path?.length > 1 && !q.goal && (o.R.stand || o.R.keeps) && q.t > (o.R.rest ?? (o.R.keeps ? 6 : q.until))) { // his beat
          q.leg += q.way
          if (q.leg < 0 || q.leg >= o.path.length) (q.way *= -1), (q.leg = clamp(q.leg, 0, o.path.length - 1))
          const [x, z] = o.path[q.leg], to = land.by(x, z)
          if (to) (q.goal = { at: to }), (q.state = 'wait'), (q.settled = false), ask(q, to)
          else q.until = q.t + 5
        } else if (q.t > q.until && !o.group) o.R.stand && !o.path ? stroll(q) : next(q)
      } else if (q.state === 'done') { // somebody is waiting to take his place
        const g = o.group
        leave(q)
        const all = places.filter((b) => free(b) && !b.R.keeps)
        if (all.length) { const b = all[floor(rnd() * all.length)]; b.held = q; q.goal = { place: b, at: b.door }; ask(q, b.door) } else reconsider(q)
        g.members[g.places.indexOf(o)] = null
        g.ball = null
      } else if (q.state === 'by') {
        const b = q.goal.place, w = b.who
        q.yaw += wrap(atan2(b.x - q.x, b.z - q.z) - q.yaw) * min(1, dt * 5)
        q.byFor = (q.byFor || 0) + dt
        if (!w && !near(b.x, b.z, 0.8, q) && !people.some((a) => a !== q && hypot(a.x - b.x, a.z - b.z) < 0.85)) (q.state = 'settle'), (q.from = { x: q.x, z: q.z, y: q.y }), (q.k = 0), (b.held = q)
      } else if (q.state === 'unsettle') { // up from the bench, out of the water
        const d = q.was.door || q.from, l = hypot(d.x - q.from.x, d.z - q.from.z), y = heightAt(d.x, d.z) ?? q.from.y
        q.blend = max(0, q.blend - dt * 1.8)
        if (l > 0.05) { q.k = min(1, q.k + (dt * 0.8) / l); q.x = mix(q.from.x, d.x, q.k); q.z = mix(q.from.z, d.z, q.k); q.y = q.was.R.wet ? wade(q, y, q.was.y, dt) : mix(q.from.y, y, ease(q.k * 1.4 - 0.4)); q.speed = 0.8; q.phase += dt * 3.4; q.yaw += wrap(atan2(d.x - q.from.x, d.z - q.from.z) - q.yaw) * min(1, dt * 5) } else q.k = 1
        if (q.k >= 1 && q.blend <= 0) (q.was = null), (q.lap = null), (q.state = 'go')
      } else if (q.state === 'settle') {
        const b = q.goal.place, l = hypot(b.x - q.from.x, b.z - q.from.z)
        q.k = min(1, q.k + (dt * 0.75) / max(0.2, l))
        q.x = mix(q.from.x, b.x, q.k); q.z = mix(q.from.z, b.z, q.k)
        q.y = b.R.wet ? wade(q, q.from.y, b.y, dt) : mix(q.from.y, b.y, ease(q.k))
        q.speed = q.k < 1 ? 0.75 : 0; q.phase += dt * 3.2
        q.yaw += wrap((q.k < 0.6 && l > 0.7 ? atan2(b.x - q.from.x, b.z - q.from.z) : b.yaw) - q.yaw) * min(1, dt * 5)
        if (q.k >= 1) {
          if (q.goal.swap) b.group.busy = false
          b.held = null; b.who = q; q.place = b; q.goal = null; q.state = 'do'; q.settled = true; q.blend = 0; q.t = 0; q.until = between(b.R.stay); q.leg = 0
          if (b.group) b.group.members[b.group.places.indexOf(b)] = q
          if (b.path?.length > 1 && b.R.wet) (q.lap = b.path.map(([x, z]) => ({ x, z }))), (q.leg = 0)
        }
      } else if (q.state === 'go' || q.state === 'wait') {
        // (he waits for a way, and none is being looked for: nothing was free just then. He tries again.)
        if (q.state === 'wait' && !q.asked) { if ((q.idle = (q.idle || 0) + dt) > 1) (q.idle = 0), reconsider(q) } else q.idle = 0
        q.blend = q.state === 'go' ? max(0, q.blend - dt * 2.4) : q.blend
        q.going = q.state === 'go'
        if (q.state === 'go' && walk(q, dt)) q.goal?.rest ? ((q.goal = null), reconsider(q)) : q.goal ? arrive(q) : reconsider(q)
      }
      // How deep he stands: as deep as the water is long from its edge, over the last metre. (No floor there: water, or a wall nobody walks through.)
      const about = q.state === 'settle' ? q.goal?.place : q.state === 'unsettle' ? q.was : q.place
      let sunk = 0
      if (about?.R.wet && (q.settled || heightAt(q.x, q.z) === null)) {
        sunk = DEEP
        const d = about.door, l = d ? hypot(d.x - q.x, d.z - q.z) : 0
        if (!q.settled && l) for (let k = 0.1; k < 1; k += 0.1) if (heightAt(q.x + ((d.x - q.x) / l) * k, q.z + ((d.z - q.z) / l) * k) !== null) { sunk *= k; break }
      }
      q.deep += clamp((sunk - q.deep) / (4 * dt), -1, 1) * 4 * dt
      // His feet are on the floor, unless he is in the water or on a seat.
      if (q.state === 'go' || q.state === 'by' || (q.state === 'do' && (o.R.stand || o.R.keeps))) { const h = heightAt(q.x, q.z); if (h !== null) q.y += (h - q.y) * min(1, dt * 12) }
    }
  }
  // In or out of the water: on the floor as far as its edge, and at once down in it past that. Nobody walks on the water.
  // `deep`: how far under its face his feet are while he walks there (poseOf); the poses of the water bring their own.
  const wade = (q, dry, deep, dt) => { const to = land.at(q.x, q.z) ? dry : deep, d = to - q.y; return q.y + max(-3.2 * dt, min(3.2 * dt, d)) }
  function lap(q, dt, line, pace) {
    const w = line[q.leg % line.length], dx = w.x - q.x, dz = w.z - q.z, l = hypot(dx, dz)
    let a = atan2(dx, dz)
    for (const o of people) if (o !== q && abs(o.y - q.y) < 1 && hypot(o.x - q.x, o.z - q.z) < 1.9) { const ox = o.x - q.x, oz = o.z - q.z; if (ox * dx + oz * dz > 0) a += 0.8 }
    if (him && hypot(him.x - q.x, him.z - q.z) < 2) a += 0.9
    if (l < 0.7) q.leg = (q.leg + 1) % line.length
    q.yaw += wrap(a - q.yaw) * min(1, dt * 1.6)
    q.x += sin(q.yaw) * pace * dt
    q.z += cos(q.yaw) * pace * dt
    q.speed = pace
  }

  // ---- The pose of everyone who is to be drawn, and what they hold. put(kind, x, y, z, yaw, pitch).
  const A = blank(), B = blank()
  function poseOf(q) {
    const o = q.pose
    if (q.puppet) { Object.assign(o, blank(), { X: q.x, Z: q.z, y: q.y, yaw: q.yaw }); q.puppet(q, o); return o }
    const R = q.place.R, k = ease(q.blend)
    for (const p of [A, B]) { for (const l of LIMBS) p[l] = 0; p.X = q.x; p.Z = q.z; p.y = q.y; p.yaw = q.yaw }
    if (k < 1) { q.speed > 0.05 ? stride(A, q.phase, min(1, q.speed)) : idle(q, A); A.y -= q.deep; // (on his feet in the water: the marked height is its face)
      if (q.home && R.pose && q.going) R.pose(q, A) }
    const g = q.place.group, whole = !g || g.places.every((b) => b.who?.settled)
    if (k > 0) { if (whole) R.pose(q, B, g), him && q.look > 0 && glance(q, B); else idle(q, B); if (R.stand && q.speed > 0.05) stride(B, q.phase, min(1, q.speed)) }
    if (k >= 1) Object.assign(o, B)
    else if (k <= 0) Object.assign(o, A)
    else { for (const l of [...LIMBS, 'X', 'Z', 'y']) o[l] = mix(A[l], B[l], k); o.yaw = A.yaw + wrap(B.yaw - A.yaw) * k }
    return o
  }
  function glance(q, o) { const k = ease(q.look); o.head = mix(o.head, clamp(wrap(atan2(him.x - o.X, him.z - o.Z) - o.yaw), -1.25, 1.25), k); o.lean *= 1 - 0.45 * k }
  function hold(q, put) { // after every pose is made
    if (!q.puppet && q.settled && q.blend > 0.5) q.place.R.prop?.(q, q.pose, put)
    else if (q.home && q.going) ROUTINES[q.home].prop?.(q, q.pose, put)
  }
  const between2 = (g, put) => { if (g.places.every((b) => b.who?.settled && b.who.blend > 0.5 && !b.who.puppet)) g.R.props?.(g, put) }
  return { people, places, groups, land, step, poseOf, hold, props: between2, get thinking() { return queue.length } }
}
