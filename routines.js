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
}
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
    if (!q || !Object.hasOwn(ROUTINES, q.does) || !Number.isFinite(q.x) || !Number.isFinite(q.z)) continue
    const id = q.id ?? 'p' + i
    if (seen.has(id)) continue
    seen.add(id)
    const R = ROUTINES[q.does], door = R.wet ? (q.out ? { x: q.out[0], z: q.out[1] } : null) : land.by(q.x, q.z)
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
      first: !!q.first, pose: blank(), puppet: null, i, deep: q.R.wet ? DEEP : 0,
    }
    a.until = a.t + between(q.R.stay) * (0.3 + rnd())
    q.who = a
    people.push(a)
    if (q.group) q.group.members[q.group.places.indexOf(q)] = a
    if (q.path?.length > 1 && q.R.wet) (a.lap = q.path.map(([x, z]) => ({ x, z }))), (a.leg = floor(rnd() * a.lap.length)), Object.assign(a, a.lap[a.leg])
  }
  let him = null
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
      else q.was ? ((q.path = [q.was.door || { x: q.x, z: q.z }]), (q.state = 'unsettle'), (q.from = { x: q.x, z: q.z, y: q.y }), (q.k = 0)) : reconsider(q, true)
    }
    for (const g of groups) {
      if (!g.places.every((o) => o.who?.settled && !o.who.puppet)) continue
      g.t += dt
      g.R.step?.(g, dt)
    }
    for (const q of people) {
      if (q.puppet) continue
      q.t += dt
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
    if (k > 0) { if (whole) R.pose(q, B, g); else idle(q, B); if (R.stand && q.speed > 0.05) stride(B, q.phase, min(1, q.speed)) }
    if (k >= 1) Object.assign(o, B)
    else if (k <= 0) Object.assign(o, A)
    else { for (const l of [...LIMBS, 'X', 'Z', 'y']) o[l] = mix(A[l], B[l], k); o.yaw = A.yaw + wrap(B.yaw - A.yaw) * k }
    return o
  }
  function hold(q, put) { // after every pose is made
    if (!q.puppet && q.settled && q.blend > 0.5) q.place.R.prop?.(q, q.pose, put)
    else if (q.home && q.going) ROUTINES[q.home].prop?.(q, q.pose, put)
  }
  const between2 = (g, put) => { if (g.places.every((b) => b.who?.settled && b.who.blend > 0.5 && !b.who.puppet)) g.R.props?.(g, put) }
  return { people, places, groups, land, step, poseOf, hold, props: between2, get thinking() { return queue.length } }
}
