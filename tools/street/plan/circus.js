// The Circus Maximus: its numbers, its shape as small functions, and everything the game needs to walk, race and look in it.
// The model (models/circus.js) is built from the same numbers, so floor and stone always agree. Metres, y = 0 is the street.
// AXES. +x runs south-east, to the round end and the arch of Titus; -x north-west, to the starting gates and the river.
//   +z is the Aventine side (south-west), -z the Palatine side (north-east). Yaw in the city: -0.6109. Teams run along +z towards +x and come back along -z.
// Every ring of seats lies at a distance t outwards from the wall round the track: t = 0 the wall, t = 18.05 the outer face, a little more for its mouldings.
const pi = Math.PI, { sin, cos, abs, hypot, min, max, floor: down, atan2, round, sqrt } = Math

// ---- Main dimensions: 0.604 of the real 600 x 140, but seats, steps, doors, arches and gates fit people.
export const size = {
  long: 362.5, wide: 84.5, R: 24, face: 18.05, out: 0.2, // half the track's width; depth of the seats; how far mouldings stand out (nothing passes 18.25)
  floor: 0.15, // one step up: track, passages and gallery, all level
  bend: 139, kink: -60, bay: 4.5, // where the round end begins; where the Aventine side turns in towards the gates; width of a bay
  storeys: [5.2, 9.1, 12.95], // tops of the cornices: arches, windows, windows
  arch: 1.65, crown: 4.25, way: 1.7, // half width and crown of the outer arches; half width of the passages to the track
  walk1: 2.65, walk2: 6.6, // heights of the two level walks
  A: { t: 0.35, y: 1.6, rows: 3, deep: 1, rise: 0.35 }, B: { t: 5, y: 3.25, rows: 8, deep: 0.9, rise: 0.42 }, C: { t: 14.35, y: 7.2, rows: 4, deep: 0.8, rise: 0.55 }, // marble, stone, timber
  gallery: [9.9, 13.4], room: 13.9, // the vaulted walk under the seats, and where the rooms on the street begin
  open: 7.7, // passages lie open to the sky between the track and here
  barrier: { x0: -70, x1: 124, half: 4.5, high: 0.95, gap: 3.5, tip: 4.5 }, // with the turning posts at both ends 210 long
}
export const { R, face: T, floor: S, bend: X1, kink: X0, walk1: Y1, walk2: Y2, A, B, C } = size
const slant = Math.atan(0.0819), mitre = Math.tan(slant / 2) / 2, W0 = 4.5, N0 = 24, N1 = 44, W1 = (X1 - X0) / N1, half = 0.155, NC = 13, WC = (pi / 2 - half) / NC, N2 = 67, W2 = 4.521
export const N = N0 + N1 + 2 * NC + 1 + N2, ARCH = N0 + N1 + NC, EAST = ARCH + NC + 1 // bays: 0..23 slanting, 24..67 straight, 68..80 round, 81 the arch, 82..94 round, 95..161 the Palatine side
// edge[i]: the left side of bay i seen from the street, as a point on the track's wall and the way out from it.
export const edge = Array.from({ length: N + 1 }, (_, i) => {
  if (i < N0) { const s = (i - N0) * W0; return { p: [X0 + s * cos(slant), R + s * sin(slant)], n: [-sin(slant), cos(slant)] } }
  if (i === N0) return { p: [X0, R], n: [-Math.tan(slant / 2), 1] }
  if (i <= N0 + N1) return { p: [X0 + (i - N0) * W1, R], n: [0, 1] }
  if (i <= EAST) { const k = i - N0 - N1, a = k <= NC ? k * WC : pi / 2 + half + (k - NC - 1) * WC; return { p: [X1 + R * sin(a), R * cos(a)], n: [sin(a), cos(a)] } }
  return { p: [X1 - (i - EAST) * W2, -R], n: [0, -1] }
})
export const on = (i, t) => { const { p, n } = edge[i]; return [p[0] + n[0] * t, p[1] + n[1] * t] }
// A point in bay i: u from its left side (0) to its right (1), height y, distance t. off: the same with metres from the middle.
export const at = (i, u, y, t) => { const a = on(i, t), b = on(i + 1, t); return [a[0] + (b[0] - a[0]) * u, y, a[1] + (b[1] - a[1]) * u] }
export const wide = (i, t) => { const a = on(i, t), b = on(i + 1, t); return hypot(b[0] - a[0], b[1] - a[1]) }
export const off = (i, o, y, t) => at(i, 0.5 + o / wide(i, t), y, t)
export const facing = (i) => { const a = on(i, 9), b = on(i + 1, 9); return atan2(a[1] - b[1], b[0] - a[0]) } // yaw of bay i's outer face
export const straight = (i, j) => (i < N0 && j < N0) || (i >= N0 && j < N0 + N1 && i <= j) || (i >= EAST && j < N)
// Where a point lies: bay i (-1 beyond the ends of the seats), distance t, and metres o from the bay's middle towards the next bay.
export function where(x, z) {
  if (x > X1) {
    const r = hypot(x - X1, z), a = atan2(x - X1, z)
    if (abs(a - pi / 2) < half) return { i: ARCH, t: r - R, o: (a - pi / 2) * r }
    const k = a < pi / 2 ? min(NC - 1, down(a / WC)) : min(NC - 1, down((a - pi / 2 - half) / WC)), m = a < pi / 2 ? (k + 0.5) * WC : pi / 2 + half + (k + 0.5) * WC
    return { i: (a < pi / 2 ? N0 + N1 : ARCH + 1) + k, t: (r * cos(a - m)) / cos(WC / 2) - R, o: r * sin(a - m) }
  }
  if (z > 0) {
    if (x > X0 - Math.tan(slant / 2) * (z - R)) { const k = max(0, min(N1 - 1, down((x - X0) / W1))); return { i: N0 + k, t: z - R, o: x - X0 - (k + 0.5) * W1 + (k ? 0 : mitre * (z - R)) } }
    const a = (x - X0) * cos(slant) + (z - R) * sin(slant), t = -(x - X0) * sin(slant) + (z - R) * cos(slant), k = min(N0 - 1, N0 + down(a / W0))
    return { i: k < 0 ? -1 : k, t, o: a - (k - N0 + 0.5) * W0 - (k === N0 - 1 ? mitre * t : 0) }
  }
  const k = down((X1 - x) / W2)
  return { i: k >= N2 ? -1 : EAST + k, t: -z - R, o: X1 - (k + 0.5) * W2 - x }
}

const r2 = (v) => +v.toFixed(2)
// ---- What each bay is for.
export const ways = [37, 112] // passages from the street straight to the track: Aventine, Palatine
export const zones = [{ from: 40, to: 45, climb: 41, aisle: 44, high: [43, 46], side: 'Aventine' }, { from: 104, to: 109, climb: 108, aisle: 105, high: [103, 106], side: 'Palatine' }] // seats Lucius can reach: a stair up from the gallery, the lowest rows (from, to), a stair to the upper walk (high)
export const inHigh = (i) => zones.find((q) => i >= q.high[0] && i <= q.high[1]) // there the gallery below is walled off: the game has one floor for each spot
export const latrine = 86
export const temples = [{ id: 'pulvinar', from: 118, to: 121 }, { id: 'sun', from: 50, to: 52 }] // the box of gods and emperor, and the temple of the Sun over the judges
const inZone = (i, m = 0) => zones.find((q) => i >= q.from - m && i <= q.to + m), temple = (i, m = 0) => temples.find((q) => i >= q.from - m && i <= q.to + m)
// street rooms, repeated as in the dig: a shop, a stair to the upper floors, an open passage to the gallery
export const room = (i) => (i === ARCH ? 'arch' : ways.includes(i) ? 'way' : i === latrine ? 'latrine' : zones.some((q) => q.climb === i) ? 'pass' : inHigh(i) && i % 3 === 2 ? 'stair' : ['shop', 'stair', 'pass'][i % 3])
export const vomit = (i) => i % 6 === 2 && !inZone(i, 1) && !temple(i, 1) && !ways.some((w) => abs(w - i) < 2) && abs(i - ARCH) > 2 && i > 0 && i < N - 1 // stairs that come out among the seats
export const aisle = (i) => i % 6 === 5 && !inZone(i) && !temple(i, 1) && !ways.some((w) => abs(w - i) < 1) && abs(i - ARCH) > 1
export { inZone, temple }
export const climbY = (t) => S + (max(0, min(4.6, 9.6 - t)) / 4.6) * (Y1 - S)
export const aisleY = (t) => Y1 + (max(0, min(7.5, t - 4.7)) / 7.5) * (Y2 - Y1)
// Height of the seats' surface at t.
export const seatY = (t) => (t < A.t ? 2.3 : t < A.t + A.rows * A.deep ? A.y + A.rise * down((t - A.t) / A.deep) : t < B.t ? Y1 : t < B.t + B.rows * B.deep ? B.y + B.rise * down((t - B.t) / B.deep + 1e-6) : t < C.t ? Y2 : C.y + C.rise * min(C.rows - 1, down((t - C.t) / C.deep)))
// Half widths cut out of the seats of bay i at distance t, as [from, to] metres.
export function gaps(i, t) {
  if (i === ARCH) return [[-99, 99]]
  const T0 = temple(i)
  if (T0 && t > 3.35 && !(t < B.t && T0.id === 'pulvinar')) return [[-99, 99]]
  if (ways.includes(i) && t < size.open + 0.01) return [[-2.1, 2.1]]
  const z = inZone(i)
  if (z?.climb === i && t > B.t - 0.02 && t < size.open + 0.01) return [[-1.7, 1.7]]
  if (z?.aisle === i && t > B.t - 0.02 && t < B.t + B.rows * B.deep) return [[-1.25, 1.25]]
  if (vomit(i) && t > B.t - 0.02 && t < B.t + 2 * B.deep) return [[-0.95, 0.95]]
  return []
}

// ---- The starting gates: twelve and a middle one, on an arc about a point ahead of them.
export const gate = (() => {
  const cx = -120.5, cz = 5, r = 54, back = 60.5, a0 = -Math.asin(29 / r), a1 = Math.asin(9.7 / r), mid = 4.2 / r, w = (a1 - a0 - mid) / 12
  const cuts = Array.from({ length: 14 }, (_, k) => a0 + w * min(k, 6) + (k > 6 ? mid + w * (k - 7) : 0))
  const p = (a, q) => [cx - q * cos(a), cz + q * sin(a)]
  return { cx, cz, r, back, a0, a1, cuts, p, middle: (cuts[6] + cuts[7]) / 2, half: 1.65, open: 1.25 } // open: half width of the twelve openings, all the curve leaves between piers half a metre wide. A real stall held a team; these are 2.5 wide and a team is 3.6
})()
export const towers = [{ x: -177.1, z: 18.75, w: 7.4, d: 7.6 }, { x: -169.9, z: -27.9, w: 7.6, d: 7.4 }] // Aventine, Palatine
export const links = [{ x: -171.2, z: 18.6, w: 4.6, d: 7 }, { x: -165, z: -27.9, w: 2.4, d: 7 }] // low blocks between a tower and the end of the seats

// ---- The barrier down the middle. x of each thing that stands on it.
export const onBarrier = { obelisk: 27, cybele: 42, eggs: -44, dolphins: 92, victory: [-18, 70], goddesses: 8, shrines: [-60, 112], basins: [[-54, -26], [-12, 1], [50, 63], [77, 106]] }
export const consus = { x: 125.75, z: 0 } // under the ground at the first turning post
export const murcia = { x: 104, z: 22.6 } // her altar, against the Aventine wall
const { x0: Q0, x1: Q1, half: H, gap: G, tip: E } = size.barrier

// ---- The race. The running line of the nearest lane, counter-clockwise as seen from above, one point about every 6 m: [x, z, yaw]. Lap: the whole list. For smooth driving ask lane(metres, lane) with metres that keep growing.
const turnE = Q1 + G, turnW = Q0 - G, near = 8.6
export function lane(s, k = 0) { // the point s metres along lane k (0 by the barrier, 1, 2 further out), starting beside the gates' turning post on the Aventine side
  const L = turnE - turnW, r = near + 4.7 * k, arc = pi * r, all = 2 * (L + arc)
  const turns = 2 * pi * down(s / all) // the yaw grows by a full turn each lap and never jumps
  s = ((s % all) + all) % all
  if (s < L) return [turnW + s, r, pi / 2 + turns]
  if ((s -= L) < arc) { const a = s / r; return [turnE + r * sin(a), r * cos(a), pi / 2 + a + turns] }
  if ((s -= arc) < L) return [turnE - s, -r, 1.5 * pi + turns]
  const a = (s - L) / r
  return [turnW - r * sin(a), -r * cos(a), 1.5 * pi + a + turns]
}
export const lap = (k = 0) => 2 * (turnE - turnW + pi * (near + 4.7 * k))
const COLOURS = ['red', 'white', 'blue', 'green']
const field = [['red', 71, 0], ['blue', 62, 1], ['green', 38, 2], ['white', 45, 0], ['green', 222, 0], ['red', 236, 1], ['blue', 322, 0], ['white', 340, 1]] // colour, metres along the lap, lane
export const teams = field.map(([colour, s, k]) => { const [x, z, yaw] = lane(s, k); return { piece: 'team-' + colour, x: r2(x), z: r2(z), yaw: +yaw.toFixed(4) } })
export const wreck = { piece: 'wreck', x: 146, z: -16.2, yaw: -0.4 }
export const race = {
  laps: 7, colours: COLOURS, line: Array.from({ length: 74 }, (_, i) => lane((lap() * i) / 74).map((v) => +v.toFixed(3))), lanes: 3, laneWidth: 4.7, lap, lane,
  start: [[1, 'red'], [4, 'white'], [8, 'blue'], [11, 'green']].map(([k, colour]) => { const m = (gate.cuts[k] + gate.cuts[k + 1]) / 2, [x, z] = gate.p(m, gate.r - 4.8); return { gate: k, colour, x: r2(x), z: r2(z), yaw: +atan2(gate.cx - x, gate.cz + 6 - z).toFixed(3) } }), // four teams, one of each colour, before their open doors: two gates are left empty between them, for a team is wider than a gate
  finish: { x: 64.4, z: [5, 23.5] }, teams, keepClear: { x: wreck.x, z: wreck.z, r: 4.5 }, // a broken chariot lies here
}

// ---- The floor. Height at (x, z), or null where nobody can stand.
const inBox = (q, x, z, m = 0) => abs(x - q.x) < q.w / 2 + m && abs(z - q.z) < q.d / 2 + m
// People who are part of the scene: a few neighbours in the seats that can be reached (row, metres from the bay's middle), grooms and drivers behind the middle gate, men who rake the track by its walls.
const NEXT = [[42, 2, -0.95, 'woman'], [42, 2, -1.65, 'citizen'], [42, 1, -1.35, 'woman'], [42, 2, 1.45, 'citizen'], [42, 1, 1.85, 'woman'], [107, 2, -1.2, 'woman'], [107, 2, -1.9, 'citizen'], [107, 1, 1.5, 'citizen']]
  .map(([i, k, o, rank]) => { const t = A.t + A.deep * (k + 0.55), q = off(i, o, 0, t); return { x: r2(q[0]), z: r2(q[2]), y: A.y + A.rise * k, yaw: i < ARCH ? pi : 0, rank, when: 0.03, mix: 0.6 } })
const GROOMS = [[2.35, 0xb3261f], [3.1, 0x8a6a48], [-2.5, 0x2f5f9c]].map(([o, coat]) => { const q = gate.p(gate.middle + o / 61, 61.05); return { x: r2(q[0]), z: r2(q[1]), y: 0, yaw: r2(-pi / 2 + gate.middle - Math.sign(o) * 0.9), rank: 'poor', stand: true, when: 0.02, cloaks: [coat], some: 1 } })
export const hands = [[-112, -22, 0.6], [-22, -21.9, -0.5], [34, 21.9, 2.6], [88, -22, 0.4]] // raking, off every lane: [x, z, yaw]
const HANDS = hands.map(([x, z, yaw]) => ({ x, z, y: S, yaw, rank: 'poor', stand: true, when: 0.02 }))
const stay = [...NEXT, ...GROOMS, ...HANDS]
export function floor(x, z) {
  for (const q of stay) if (abs(x - q.x) < 0.5 && abs(z - q.z) < 0.5 && hypot(x - q.x, z - q.z) < 0.45) return null
  if (x < -155) { // the gates' end
    if (towers.some((q) => inBox(q, x, z, 0.3)) || links.some((q) => inBox(q, x, z, 0.3))) return null
    const dx = gate.cx - x, dz = z - gate.cz, r = hypot(dx, dz), a = atan2(dz, dx)
    if (a > gate.a0 - 0.01 && a < gate.a1 + 0.01) {
      if (r > gate.r - 1.15 && r < gate.back + 0.35) return abs(a - gate.middle) * r < gate.half - 0.1 ? S : null // the open doors stand out one metre
      return r < gate.r ? S : 0
    }
  }
  const { i, t, o } = where(x, z)
  if (t < -0.7) { // the track, and what stands on it
    if (i < 0 && x < -172) return 0
    const ax = x > Q1 ? x - turnE : turnW - x, az = abs(z)
    if (x > Q0 - 0.4 && x < Q1 + 0.4 && az < H + 0.5) return null
    if (ax > -0.45 && x * (x > 0 ? 1 : -1) > 0 && (x > Q1 || x < Q0) && hypot(max(0, ax), z) < E + 0.55) return null
    if (abs(x - murcia.x) < 1.6 && z > 20.9) return null
    return S
  }
  if (i < 0) return t > 7.5 || t > T ? 0 : null
  if (t > T + size.out) return 0
  if (i === ARCH) {
    const az = abs(z), hw = (R + t) * sin(half)
    if (x < 171.7) return az < hw - 0.35 ? S : null
    if (az < 1.5 || (az > 2.75 && az < 4.1) || (x > 173.7 && x < 175.6 && az < hw + 0.2)) return S
    return null
  }
  const ao = abs(o), kind = room(i)
  if (kind === 'way' && ao < size.way - 0.15) return S
  if (t >= size.room - 0.55) {
    if (kind === 'pass') return ao < (t > T - 0.9 ? size.arch - 0.12 : t < size.room + 0.2 ? 1.4 : 1.6) ? S : null
    if (kind === 'latrine') return (t < size.room + 0.1 ? ao < 1.15 : t < T - 1.75 && ao < 1.0) ? S : null
    return null
  }
  const up = inHigh(i)
  if (up && t > (i === up.aisle && ao < 1.1 ? 12.2 : 12.6) && t < C.t) return (i === up.high[0] && o < -1.7) || (i === up.high[1] && o > 1.7) ? null : Y2
  if (!up && t > size.gallery[0] + 0.1) return t < size.gallery[1] - 0.1 ? (i === 0 && o < -1.6) || (i === N - 1 && o > 1.6) || (inHigh(i + 1) && o > 1.1) || (inHigh(i - 1) && o < -1.1) || (abs(i - ARCH) === 1 && (ARCH - i) * o > wide(i, t) / 2 - 0.8 && (x < 173.7 || x > 175.6)) ? null : S : null
  const z0 = inZone(i)
  if (!z0) return null
  if (t > B.t - 0.06 && i === z0.climb) return ao < 1.2 ? climbY(t) : null
  if (i === z0.aisle && t > 4.7 && t < 12.3) return ao < 1.15 ? aisleY(t) : null
  const end = wide(i, 5) / 2 - 0.5
  if ((i === z0.from && o < -end) || (i === z0.to && o > end)) return null // the screens at both ends
  if (t > 1.05 && t < B.t - 0.05) return seatY(t)
  return null
}

// ---- The crowd (kit/crowd.js). Men and women sit together, as Ovid found them; senators in front since Claudius, knights behind them.
const COATS = { red: [0xb3261f, 0xc23a24, 0xd0573a], white: [0xfff6e4, 0xf2ead8, 0xe7dcc6], blue: [0x2f5f9c, 0x35588c, 0x3f7fb0], green: [0x3f8a4a, 0x5d9a4a, 0x2f7f5c] }
const camps = ['green', 'red', 'blue', 'white', 'blue', 'green', 'white', 'red'] // friends of one colour sit together
const free = (x, z) => { const { i, t, o } = where(x, z); if (i < 0 || i === ARCH) return false; const w = wide(i, t) / 2, m = 0.55
  if ((inZone(i) && t < B.t) || (inHigh(i) && t > 12 && t < C.t)) return false
  if ((i === 105 || i === 106) && t > 9.6 && t < 12.3) return false // nobody's back in front of the view from the upper walk
  if (i === zones[0].aisle || i === zones[1].aisle || aisle(i)) { if (t > B.t && t < 12.3 && abs(o) < (inZone(i) ? 1.75 : 1.05)) return false }
  if (t < B.t && t > 3.4 && vomit(i) && abs(o) < 1.6) return false
  for (const k of [i - 1, i, i + 1]) if (k >= 0 && k < N && (k === i || k === ARCH)) for (const [a, b] of gaps(k, t)) if (o > a - m && o < b + m) return false
  return !(i === ARCH - 1 && o > w - 0.7) && !(i === ARCH + 1 && o < -w + 0.7) && !(i === 0 && o < -w + 0.8) && !(i === N - 1 && o > w - 0.8) }
const line = (t, a, b) => Array.from({ length: b - a + 1 }, (_, k) => on(a + k, t))
export const rows = () => {
  const out = []
  const put = (t, y, more) => { for (const [a, b] of [[0, ARCH], [ARCH + 1, N]]) for (let i = a, k = 0; i < b; i += 9, k++) { const camp = camps[((a ? 4 : 0) + k * 3 + (more.shift || 0)) % camps.length]; out.push({ line: line(t, i, min(b, i + 9)), y, free, cloaks: COATS[camp], some: 0.36, ...more }) } }
  for (let k = 1; k < A.rows; k++) put(A.t + A.deep * (k + 0.5), A.y + A.rise * k, { rank: 'senator', first: 0.05 * k, mix: 0, cloaks: undefined, some: 0 })
  for (let k = 0; k < B.rows; k++) {
    const rank = k < 2 ? 'knight' : k % 3 === 0 ? 'woman' : 'citizen'
    put(B.t + B.deep * (k + 0.55) - (k ? 0 : 0.1), B.y + B.rise * k, { rank, first: 0.08 + 0.05 * k, mix: 0.1 + 0.04 * k, ...(k ? {} : { knee: 0.42 }), ...(rank === 'woman' ? { some: 0.5 } : {}) })
  }
  for (let k = 0; k < C.rows; k++) put(C.t + C.deep * (k + 0.55), C.y + C.rise * k, { rank: k === 1 ? 'woman' : 'poor', first: 0.62 + 0.06 * k, mix: 0.25, some: 0.4, glow: 0.18, ...(k ? {} : { knee: 0.5 }) })
  put(3.95, Y1, { rank: 'citizen', stand: true, full: 0.05, first: 0.3, mix: 0.4 }); put(13.1, Y2, { rank: 'poor', stand: true, full: 0.07, first: 0.5, mix: 0.4 })
  return out
}
const reach = () => zones.flatMap((q) => { const l = []; for (let i = q.from; i <= q.to; i++) for (const u of [0.1, 0.5, 0.9]) for (const t of [2.2, 4.3, 13.2]) l.push(on(i, t).map((v, k) => v + (on(i + 1, t)[k] - v) * u)); for (let t = 6; t < 12.5; t += 1.5) l.push(off(q.aisle, 0, 0, t).filter((_, k) => k !== 1)); return l })
const PULV = -R - 7.6, SUN = R + 4.3
export const LITTER = { x: 25.98 + 5.75, z: -R - 8.4 }
const extra = [...stay,
  ...[[-6.3, 0.3], [-5.3, 0.6]].map(([u, v]) => ({ x: 25.98 + u, y: 5.25, z: PULV + v, yaw: 0, rank: 'vestal', when: 0.2 })), // to one side, so the gods can be seen
  ...[[-0.72, -0.95], [0.72, -0.95], [-0.72, 0.95], [0.72, 0.95]].map(([u, v]) => ({ x: LITTER.x + u, y: 4.75, z: LITTER.z + v, yaw: 0, rank: 'attendant', stand: true, when: 0.05 })), // four men with a god's image on a litter, just come in with the procession
  ...[-1.6, 0, 1.6].map((u) => ({ x: 64.4 + u, y: 3.25, z: SUN, yaw: pi, rank: 'senator', when: 0.1 })), // the judges
]
// Who walks the steps between the rows: up out of the seats, along the lower walk to the next steps, up them, and back.
const paths = () => {
  const out = []
  for (let i = 5; i < N; i += 6) {
    const e = vomit(i - 3) ? -1 : vomit(i + 3) ? 1 : 0
    if (!aisle(i) || !e || out.length > 15 || [0, 1, 2, 3].some((n) => i + e * n === ARCH)) continue
    const put = (b, t, y) => { const p = off(b, 0, 0, t); return [p[0], y, p[2]] }
    out.push([put(i + 3 * e, B.t + 0.35, Y1 - 0.5), ...[3, 2, 1, 0].map((n) => put(i + n * e, 4.1, Y1)), ...Array.from({ length: 6 }, (_, n) => { const t = 4.7 + 1.5 * n; return put(i, t, aisleY(t)) })])
  }
  return out
}
// Shares for the dial: a race day looks full. Far crowd from `far` metres off the middle, none past `none`.
export const crowd = {
  empty: 0, tenth: 0.1, ordinary: 0.85, full: 1, far: 260, none: 520, rows, paths,
  options: { seed: 103, turn: 1, room: 1.06, packed: 0.75, triangles: 38500, extra, round: (x, z) => ((atan2(x - 27, z) / (2 * pi) + 0.5) * 3) % 1,
    favour: (x) => 0.2 * (1 - abs(x) / 180), views: [{ at: reach(), close: 2.6, middle: 5, side: 12 }, { at: [...Array(30)].map((_, k) => lane((k * lap(2)) / 30, 2.7).slice(0, 2)), close: 1, middle: 2, side: 4 }] },
}

// ---- Solid parts as turned boxes: [u, v, width, depth, from, to, turn], for each piece they belong to.
const solids = {}, SECT = [-92, -17, 57.6, X1] // the seats are cut across the track into five sections; bays belong to the one their middle lies in
export const sections = ['west', 'midwest', 'middle', 'mideast', 'bend']
export const section = (i) => { if (i >= N0 + N1 && i < EAST) return 4; const x = at(i, 0.5, 0, 0)[0]; return x < SECT[0] ? 0 : x < SECT[1] ? 1 : x < SECT[2] ? 2 : 3 }
const put = (piece, i, o, t0, t1, w, y0, y1) => { const p = off(i, o, 0, (t0 + t1) / 2); (solids[piece] ??= []).push([r2(p[0]), r2(p[2]), r2(w), r2(t1 - t0), y0, y1, +facing(i).toFixed(4)]) }
for (let i = 0; i < N; i++) {
  if (i === ARCH) continue
  const s = 'stand-' + sections[section(i)], u = 'under-' + sections[section(i)], k = room(i), w = wide(i, T) + 0.04, half = k === 'way' ? size.way : size.arch, side = w / 2 - half
  for (const e of [-1, 1]) put(s, i, e * (half + side / 2), T - 0.7, T, side, 0, 5.2) // piers of the arches
  if (k === 'way' || k === 'pass') for (const e of [-1, 1]) { const m = wide(i, 16) / 2, g = 1.72; put(s, i, e * (g + (m - g) / 2), size.gallery[1], T - 0.7, max(0.1, m - g), 0, 5) }
  else if (k === 'latrine') { for (const e of [-1, 1]) put(s, i, e * 1.65, size.gallery[1], T, 1, 0, 5); put(s, i, 0, T - 0.75, T, w, 0, 5) }
  else put(s, i, 0, size.gallery[1], T - 0.1, wide(i, 15.7) + 0.04, 0, 5)
  put(s, i, 0, T - 0.45, T, w, 5.2, 12.9)
  const inner = k === 'way' ? size.way : inZone(i)?.climb === i ? 1.5 : 0
  if (inner) for (const e of [-1, 1]) { const m = wide(i, 7) / 2; put(u, i, e * (inner + (m - inner) / 2), k === 'way' ? 0.35 : B.t, size.gallery[0], m - inner, 0, k === 'way' ? 2.2 : 3.2) }
  else put(u, i, 0, B.t + 0.1, size.gallery[0], wide(i, 9) + 0.04, 0, inZone(i) ? 3 : 5)
  if (k !== 'way') put(s, i, 0, -0.1, A.t, wide(i, 0) + 0.04, 0, 2.1); else for (const e of [-1, 1]) put(s, i, e * (size.way + 0.3), -0.1, A.t, 0.9, 0, 2.1)
}
{ // the round end: the arch's four piers, front to back in two halves, and the walls beside its forecourt
  const b = (solids['stand-bend'] ??= [])
  for (const z of [-4.7, -2.12, 2.12, 4.7]) for (const [x, w] of [[173.25, 0.9], [178.5, 4.6]]) b.push([x, z, w, 0.9, 0, 9])
}
solids.gates = [...towers, ...links].map((q) => [q.x, q.z, q.w, q.d, 0, 10])
for (let k = 0; k < 13; k++) { const a = (gate.cuts[k] + gate.cuts[k + 1]) / 2, w = (gate.cuts[k + 1] - gate.cuts[k]) * 57, turn = -pi / 2 - a, q = (o, w, r0, r1, y1) => { const p = gate.p(a + o / ((r0 + r1) / 2), (r0 + r1) / 2); solids.gates.push([r2(p[0]), r2(p[1]), r2(w), r1 - r0, 0, y1, +(-pi / 2 + a).toFixed(4)]) }; if (k === 6) for (const e of [-1, 1]) q(e * (gate.half + 0.24), 0.46, gate.r, gate.back, 5); else q(0, w, gate.r, gate.back, 5) }
solids.barrier = [[(Q0 + Q1) / 2, 0, Q1 - Q0, 2 * H, 0, 1.1], ...[[turnE, 1], [turnW, -1]].flatMap(([x, s]) => [[x + s * 1.1, 0, 2.2, 7.8, 0, 1.6], [x + s * 3.05, 0, 1.7, 4.4, 0, 1.6]]), [onBarrier.obelisk, 0, 3.6, 3.6, 1, 9], [murcia.x, murcia.z, 2.2, 1.6, 0, 3]]
for (const c of COLOURS) solids['team-' + c] = [[0, 0.5, 3.6, 5.4, 0, 2.2]]
solids.wreck = [[0, 0, 4, 3.4, 0, 1.3]]
const doors = [...ways.map((i) => [i, size.way]), ...Array.from({ length: N }, (_, i) => i).filter((i) => room(i) === 'pass').map((i) => [i, size.arch])]
for (const [i, h] of doors) { const p = off(i, 0, 0, size.room + 0.2); (solids['shut-' + sections[section(i)]] ??= []).push([r2(p[0]), r2(p[2]), 2 * h, 0.4, 0, 4.4, +facing(i).toFixed(4)]) }
solids['shut-bend'].push([173.4, 0, 0.4, 10, 0, 6], [180, 0, 0.4, 10, 0, 6])
{ const p = gate.p(gate.middle, gate.back - 1); solids['shut-gates'] = [[r2(p[0]), r2(p[1]), 3.4, 0.4, 0, 4, +(-pi / 2 + gate.middle).toFixed(4)]] }

// ---- Data for the game
const spot = (i, t, o = 0) => { const p = off(i, o, 0, t); return [r2(p[0]), r2(p[2])] }
const middleGate = (r) => gate.p(gate.middle, r).map(r2)
export const gates = [ // straight and level
  { name: 'Aventine passage', line: [spot(37, 22), spot(37, -2)], width: 2 * size.way, to: 'the track', main: true },
  { name: 'Palatine passage', line: [spot(112, 22), spot(112, -2)], width: 2 * size.way, to: 'the track' },
  { name: 'Arch of Titus', line: [[184, 0], [161, 0]], width: 3.3, to: 'the round end of the track' },
  { name: 'Middle gate', line: [middleGate(63), middleGate(51)], width: 2 * gate.half, to: 'the track, between the starting gates' },
]
const pieces = ['stand', 'under'].map((k) => sections.map((s) => `${k}-${s}`)), always = ['sand', 'barrier-west', 'barrier-east', 'gates']
solids['barrier-west'] = solids.barrier.filter((q) => q[0] < 27); solids['barrier-east'] = solids.barrier.filter((q) => q[0] >= 27); delete solids.barrier // the long box lies under both
// What to load and draw. Measure the player's distance to the part's RECTANGLE (centre, half: away() below), never to its centre: a section is 80 m long, and its far end must open as soon as its near end.
// Near version inside `change` metres, far version outside it. The `under` piece is wanted inside `under` metres; while it is missing and the near version is drawn, draw and close `shut` for that part alone.
// Each part does this by itself. Going away, change back about 5 m later than coming closer, so nothing flickers. The gates' own `shut` is only for a day without games, or until their near version is in.
export const away = (part, x, z) => hypot(max(0, abs(x - part.centre[0]) - part.half[0]), max(0, abs(z - part.centre[1]) - part.half[1]))
export const parts = [
  ...sections.map((s, k) => ({ name: s, near: ['stand-' + s, 'under-' + s], far: ['stand-' + s], shut: 'shut-' + s, centre: [[-130.4, 0], [-53.9, 0], [19.3, 0], [98.3, 0], [160, 0]][k], half: [[39.2, 42.3], [39.4, 42.3], [38.8, 42.3], [41.2, 42.3], [21.4, 42.3]][k], change: 70, under: 35 })),
  { name: 'gates', near: ['gates'], far: ['gates'], shut: 'shut-gates', centre: [-172.5, -4.5], half: [8.7, 27.4], change: 70 }, { name: 'barrier-west', near: ['barrier-west'], far: ['barrier-west'], centre: [-25.5, 0], half: [52.5, 4.5], change: 70 }, { name: 'barrier-east', near: ['barrier-east'], far: ['barrier-east'], centre: [78.7, 0], half: [53.2, 4.5], change: 70 },
  { name: 'sand', near: ['sand'], far: ['sand'], centre: [-5.7, 0], half: [168.8, 24], change: 100 },
]
const drawn = [...pieces.flat(), ...always].map((piece) => ({ piece })), outer = [...pieces[0], ...always, ...sections.map((s) => 'shut-' + s), 'shut-gates'].map((piece) => ({ piece }))
const turned = ([x, y, z], a = -0.6109) => [r2(x * cos(a) - z * sin(a)), y, r2(x * sin(a) + z * cos(a))]
const LIGHT = { day: turned([-86, 142, 65]), dusk: turned([-160, 40, 60]), night: turned([90, 130, 70]) } // the city's own sun, seen from a building turned by -0.6109

export default {
  before: 'circus.jpg', r: 190,
  size, gates, race, crowd, parts, gaps, zones, ways,
  outside: [...drawn, ...teams, wreck],
  views: [
    { from: [1, 0.62, 0.5], aim: [62, 0, 0], fit: 112, wide: 330 },
    { from: [0.25, 0.42, 1], aim: [30, 2, 0], fit: 78, wide: 150 },
    { from: [-1, 0.3, 0.25], aim: [-160, 3, -4], fit: 62, wide: 100 },
    { from: [1, 0.12, 0.35], aim: [176, 5, 2], fit: 34, wide: 70 },
    { from: [0.12, 0.05, 1], aim: [2, 6, 42], fit: 26, wide: 50 },
    { from: [-0.75, 0.5, -1], aim: [45, 2, 4], fit: 74, wide: 210 },
  ],
  people: [[1.5, 45, 3.1], [-3, 44.5, 0.4], [9, 45.2, 2.4], [-14, 44.6, -2.5], [184, 2, -1.5], [185, -5, -1.7], [58, -45, 0.2], [-184, -8, 1.5], [30, 45, 0.7]],
  signs: { 'stand-bend': [[pi / 2, 180.47], [-pi / 2, 172.73]].flatMap(([yaw, x]) => [ // the first four of seven lines, divided as the dug-up pieces show; the rest would be too small to read
    { text: 'SENATVS\nPOPVLVSQ ROMANVS', x, y: 11.05, z: 0, w: 7.2, h: 1.3, yaw, ink: '#7a5414' },
    { text: 'IMP TITO CAESARI DIVI VESPASIANI F VESPASIANO AVGVSTO\nPONTIF MAX TRIB POT X IMP XVII COS VIII P P PRINCIPI SVO', x, y: 9.98, z: 0, w: 9.7, h: 0.8, yaw, ink: '#7a5414' }]) },
  boxes: solids,
  doors: { 'stand-middle': [spot(37, 19)], 'stand-mideast': [spot(112, 19)], 'stand-bend': [[182.4, 0]], gates: [middleGate(62)] },
  floor: (x, z) => floor(x, z) ?? 0,
  inside: {
    put: [...drawn, ...teams, wreck],
    waiting: outer,
    ground: true, r: 186,
    views: [
      { name: 'Out of the dark, the race coming', at: spot(37, 12.4), look: [0, 2.7, 4], fov: 72, crowd: 1, cheer: 0.5 },
      { name: 'At the turning post, where the drivers turn', at: [141, 9.5], look: [118, 4.4, -7], fov: 78, crowd: 1, cheer: 0.35 },
      { name: 'High on the Palatine side', at: spot(105, 13.2), look: [44, 2, 2], fov: 76, crowd: 1 },
      { name: 'In the front rows, facing the gods’ box', at: spot(43, 2.6), look: [24, 6.6, -30], fov: 72 },
      { name: 'The gallery under the seats', at: spot(38, 11.7), look: [30, 2.2, 36], fov: 74 },
      { name: 'Through the arch of Titus', at: [184.6, 0.4], look: [150, 4.2, 0], fov: 74 },
      { name: 'Before the starting gates', at: [-150, 1], look: [-174, 4.4, -5], fov: 76 },
    ],
    entrances: [
      { name: 'Aventine passage', at: spot(37, 20) }, { name: 'Palatine passage', at: spot(112, 20) }, { name: 'Arch of Titus', at: [184, 0] }, { name: 'Middle gate of the start', at: middleGate(63) },
      { name: 'Stair to the Aventine seats', at: spot(41, 19.5) }, { name: 'Stair to the Palatine seats', at: spot(108, 19.5) },
    ],
    quests: [
      { name: 'The betting table in the gallery', at: spot(39, 11.7), why: 'Money changes hands here before every race. Somebody knows which driver has been paid to lose.' },
      { name: 'The buried altar of Consus', at: [125.75, 0], why: 'A god who lives under the ground at the first turning post, opened only on his feast days. The lid has been moved.' },
      { name: 'A seat beside her', at: spot(42, 3), why: 'The one place where men and women sit together. Ovid’s advice: brush the dust off her lap, even if there is none.' },
      { name: 'The latrine by the arch', at: spot(latrine, 14.8), why: 'Drivers, grooms and betting men all come through here, and people talk.' },
      { name: 'The upper walk', at: spot(105, 13.3), why: 'From here you can follow one man through the whole crowd opposite, or be seen doing it.' },
      { name: 'Behind the middle gate', at: middleGate(61.5), why: 'Grooms and drivers wait behind the doors. Whoever holds the starter’s white cloth decides when they open.' },
    ],
    people: [[-9, 21.8, 2.6, S], [72, 21.8, 3.4, S], [-34, -21.9, 0.3, S], [120, -21.9, -0.4, S], [spot(39, 10.6)[0], spot(39, 10.6)[1], 0.2, S], [spot(36, 12.4)[0], spot(36, 12.4)[1], 2.8, S], [spot(114, 11.4)[0], spot(114, 11.4)[1], 1.4, S], [172, 3.4, -1.6, S], [-168, -4.5, 1.2, S]],
    floor,
    light: { day: { lamp: 0.3, from: LIGHT.day, sunFrom: LIGHT.day, fogNear: 110, fogFar: 520 }, dusk: { from: LIGHT.dusk, sunFrom: LIGHT.dusk, fogNear: 90, fogFar: 480 }, night: { from: LIGHT.night, sunFrom: LIGHT.night, fogNear: 90, fogFar: 480 } },
  },
}
