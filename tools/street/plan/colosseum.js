// The Colosseum: its numbers, its shape as small functions, and everything the game needs to walk, fight and look in it.
// The model (models/colosseum.js) is built from the same numbers, so floor and stone always agree. Metres, y = 0 is the street.
// Every ring in the building is an ellipse at a depth d measured inwards from the outer wall: half-axes A - d and B - d.
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, hypot, min, max, floor: down, sqrt } = Math

// ---- Main dimensions. Real size x 0.714 (189 x 156 m, 48.5 m high), except seats, doors, steps and gates, which fit people.
export const size = {
  A: 66.8, B: 54.8, // half-axes of the outer wall's face; the bottom step reaches 0.7 further: 135 x 111 m over the steps
  D: 36, // how deep the building is from that face to the sand: arena 61.6 x 37.6 m (86 x 54 to scale is 61.4 x 38.6)
  bays: 80, axial: 6.4, // arches round each storey; the width of the four bays on the axes (the other 76 share the rest: 4.75 m each)
  floor: 0.3, // two steps up: corridors, passages and sand, all level
  tiers: [0.3, 7.6, 16, 24.1, 34.6], // floor and cornice tops: Doric, Ionic, Corinthian, attic
  half: 1.5, gate: 2.3, // half the width of an arch, and of the four gates on the axes
  arch: [[0.3, 5.33], [9, 13.6], [17.4, 21.97]], // sill and crown of each storey's arches
  wall: 1.9, ring: 6, back: 7.5, // depth of the outer wall, of the corridor's inner wall, and of that wall's back
  way: 2.4, wayTop: 5.8, // half the width of the passages on the axes, and their crown
  paving: 8, posts: 7.5, // the paved ring outside, and how far out its stone posts stand. True to scale it would be 12.5; the Via Sacra is only 9 m away
  masts: 3, mastTop: 39, // to a bay, and their tips
}
export const { A, B, D } = size
// The ranks of seats, from the sand up: d of the front, height of the first row, rows, depth and rise of a row.
export const ranks = [
  { id: 'podium', who: 'senators', d: D, y: 2.8, rows: 4, deep: 1.15, rise: 0.4 },
  { id: 'primum', who: 'knights', d: 30.5, y: 5, rows: 11, deep: 0.9, rise: 0.5 },
  { id: 'imum', who: 'citizens', d: 19.4, y: 11.6, rows: 9, deep: 0.9, rise: 0.55 },
  { id: 'summum', who: 'poorer citizens', d: 10.2, y: 20.2, rows: 4, deep: 0.9, rise: 0.6 },
  { id: 'ligneis', who: 'women and the poor', d: 5.2, y: 24.4, rows: 4, deep: 0.85, rise: 0.6 },
]
export const walks = [{ d0: 31.4, d1: 30.5, y: 4 }, { d0: 20.6, d1: 19.4, y: 10.5 }, { d0: 11.3, d1: 10.2, y: 16.55 }] // the level walks between them
export const porch = { d: 6.1, y: 23.2, top: 31, roof: 32.2, wall: 1.3 } // the colonnade at the top

// ---- The bays. edge[i] is the angle of the left side of bay i; bay 0 looks to +z, 20 to +x, 40 to -z, 60 to -x.
export const edge = (() => {
  const N = 4000, run = [0]
  for (let i = 1; i <= N; i++) { const a = ((i - 0.5) / N) * (pi / 2); run.push(run[i - 1] + hypot(A * cos(a), B * sin(a)) * (pi / 2 / N)) }
  const at = (s) => { let i = 0; while (i < N && run[i + 1] < s) i++; return ((i + (s - run[i]) / (run[i + 1] - run[i])) / N) * (pi / 2) }
  const w = (run[N] - size.axial) / 19, q = Array.from({ length: 20 }, (_, k) => at(size.axial / 2 + w * k)) // edges 1 to 20 of a quarter
  const out = []
  for (let i = 0; i <= 80; i++) { const k = i - 1; out.push(i === 0 ? -q[0] : k < 20 ? q[k] : k < 40 ? pi - q[39 - k] : k < 60 ? pi + q[k - 40] : tau - q[79 - k]) }
  return out
})()
export const mid = (i) => (edge[i] + edge[i + 1]) / 2
export const on = (a, d) => [(A - d) * sin(a), (B - d) * cos(a)] // the point at angle a, depth d
export const wide = (i, d) => { const p = on(edge[i], d), q = on(edge[i + 1], d); return hypot(q[0] - p[0], q[1] - p[1]) }
// Where a point lies: depth d (below 0 outside), bay i, and how far from the bay's middle (metres along it, towards the next bay).
export function where(x, z) {
  let lo = -60, hi = B - 0.4
  if ((x / (A - hi)) ** 2 + (z / (B - hi)) ** 2 < 1) return { d: hi, i: 0, off: 0 }
  for (let k = 0; k < 26; k++) { const d = (lo + hi) / 2; if ((x / (A - d)) ** 2 + (z / (B - d)) ** 2 < 1) lo = d; else hi = d }
  const d = lo
  let a = Math.atan2(x / (A - d), z / (B - d))
  if (a < edge[0]) a += tau
  let i = 0
  while (i < 79 && edge[i + 1] <= a) i++
  const p = on(edge[i], d), q = on(edge[i + 1], d), w = hypot(q[0] - p[0], q[1] - p[1])
  return { d, i, off: ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / w - w / 2 }
}
const cross = (i) => i % 20 === 0
// The numbers over the arches: I stands right of the south gate, the axes have none.
export const number = (i) => i - down(i / 20)
export const roman = (n) => 'L'.repeat(down(n / 50)) + 'X'.repeat(down((n % 50) / 10)) + 'V'.repeat(down((n % 10) / 5)) + 'I'.repeat(n % 5)

// ---- The way up: from the corridor behind arch LXXI, up a vaulted stair, out at the corner of a block of the knights' seats
// (bays first to last, beside the stair and never over it), and on up to the third rank. row: the block's front row.
export const climb = { bay: 74, first: 71, last: 73, half: 1.3, from: 7.5, to: 23.3, y0: size.floor, y1: 8.5, steps: 28, row: 6, aisle: 0.6 }
export const stairY = (d) => climb.y0 + ((climb.y1 - climb.y0) / climb.steps) * min(climb.steps, max(0, Math.ceil(((d - climb.from) / (climb.to - climb.from)) * climb.steps - 1e-6)))
// The emperor's box on the north side: along the passage, up thirteen steps to its platform.
export const box = { from: 25.7, to: 30.5, y: 4.2, steps: 13, half: 4.3, front: B - D - 0.35, way: 1.5 }
export const boxY = (d) => size.floor + ((box.y - size.floor) / box.steps) * min(box.steps, max(0, Math.ceil(((d - box.from) / (box.to - box.from)) * box.steps - 1e-6)))
const THRONE = [[-2.55, 32.7 - B, 1.9, 1.9, 4.2, 6.1], [2.6, 32.7 - B, 1.9, 0.9, 4.2, 5]] // the throne and two chairs
// The two columns of the marble porch before each gate on the axes.
export const PORCH = [[2.95, B + 1.75], [2.95, -B - 1.75], [A + 1.75, 2.95], [-A - 1.75, 2.95]].flatMap(([x, z]) => (abs(z) > 10 ? [[x, z], [-x, z]] : [[x, z], [x, -z]]))
const SAND = size.floor, step = (d) => (d >= 0 ? size.floor : d > -0.35 ? size.floor : d > -0.7 ? 0.15 : 0.05)
// Height of the walkable seats at depth d (aisle: on the half-steps).
export function seatY(d, aisle) {
  const p = ranks[1], q = ranks[2], half = (r, d) => { const t = (r.d - d) / r.deep, k = down(t); return r.y + r.rise * (k + (aisle && t - k > 0.5 ? 0.5 : 0)) }
  if (d > p.d - p.rows * p.deep) return half(p, d)
  if (d > q.d) return walks[1].y
  const up = walks[1].y + 0.275 * Math.ceil((q.d - d) / 0.24) // the steep bit through the wall
  if (d > q.d - q.rows * q.deep) return aisle ? min(up, half(q, d)) : half(q, d)
  return walks[2].y
}
// Height of the ground at (x, z), or null where nobody can stand. Street, steps, corridor, passages, sand, the stair and its block of seats, the box.
export function floor(x, z) {
  const ax = abs(x), az = abs(z)
  if (z < 0 && ax < box.half - 0.25 && az > box.front + 0.25 && B - az > box.to - 0.02) return THRONE.some(([u, v, w, d]) => abs(x - u) < w / 2 + 0.12 && abs(z - v) < d / 2 + 0.12) ? null : box.y
  if (ax < size.way - 0.15 && az > B - D - 0.6 && az < B - 0.2) {
    if (z > 0) return SAND
    if (B - az <= box.from) return SAND
    return ax < box.way - 0.1 ? boxY(B - az) : null
  }
  if (az < size.way - 0.15 && ax > A - D - 0.6 && ax < A - 0.2) return SAND
  const { d, i, off } = where(x, z), o = abs(off)
  if (d > D + 0.35) return (ax < 4.7 && az > B - D - 0.75) ? null : SAND
  if (d < -size.paving - 0.4) return 0
  if (abs(d + size.posts) < 0.36 && ((o < 0.36 && !cross(i)) || o > wide(i, d) / 2 - 0.36)) return null // a stone post
  if (d < 0) return PORCH.some(([u, v]) => hypot(x - u, z - v) < 0.55) ? null : step(d)
  if (d < size.wall + 0.1) return o < (cross(i) ? size.gate : size.half) - 0.15 ? SAND : null
  if (d < size.ring - 0.1) return SAND
  if (i === climb.bay && o < climb.half - 0.12 && d < climb.to) return stairY(d)
  const front = ranks[1].d - climb.row * ranks[1].deep
  if (d > front - 0.1) return null
  if (i === climb.bay) return d > climb.to && off < climb.half - 0.1 ? seatY(d, false) : null // the landing before the stair's mouth
  if (i < climb.first || i > climb.last || d < walks[2].d1 + 0.25) return null
  if ((i === climb.first && off < -wide(i, d) / 2 + 0.25) || (i === climb.last && d < climb.to && off > wide(i, d) / 2 - 0.3)) return null
  const aisle = i % 4 === 0 && o < climb.aisle
  if (!aisle && d < ranks[2].d + 0.2 && d > ranks[2].d - 0.05) return null // the low wall between the ranks
  return seatY(d, aisle)
}

// ---- Data for the game
const r2 = (v) => +v.toFixed(2)
export const gates = [ // straight, level and open to the sky-lit sand, but for the north one, which climbs to the emperor's box
  { name: 'South gate', line: [[0, B + 9], [0, B - D - 2]], width: 2 * size.way, facing: 0, to: 'the sand', main: true },
  { name: 'East gate', line: [[A + 9, 0], [A - D - 2, 0]], width: 2 * size.way, facing: pi / 2, to: 'the sand' },
  { name: 'North gate', line: [[0, -B - 9], [0, -box.front - 0.5]], width: 2 * size.way, facing: pi, to: 'the emperor’s box' },
  { name: 'West gate', line: [[-A - 9, 0], [-A + D + 2, 0]], width: 2 * size.way, facing: -pi / 2, to: 'the sand' },
]
export const arena = { half: [A - D, B - D], y: SAND, clear: 12 } // flat, nothing standing in the middle 24 m circle
// Empty seats for the crowd. One line for each row: rank, depth of the row's middle, height to sit at. A seat at angle a is on(a, d), looking at the centre.
export const seats = ranks.flatMap((r) => Array.from({ length: r.rows }, (_, k) => ({ rank: r.id, who: r.who, d: r2(r.d - r.deep * (k + 0.55)), y: r2(r.y + r.rise * k + (r.id === 'podium' ? 0.45 : 0)) })))
// Gaps in the rows, as [from, to] angles at depth d: the gates, stair openings, aisles and boxes. Leave these empty.
export function gaps(d) {
  const out = [], put = (a, h, w) => { const p = on(a, d), t = h / hypot(cos(a) * (A - d), sin(a) * (B - d)); out.push([a - t, a + t]); return p }
  if (d > ranks[1].d) for (const a of [0, pi]) put(a, box.half + 0.5)
  if (d > 27.8) for (const a of [0, pi / 2, pi, -pi / 2]) put(a, size.way + 0.7)
  for (let i = 0; i < 80; i++) {
    if (i % 4 === 2 && ((d < 23.4 && d > 20.6) || (d < 17.7 && d > 14.9))) put(mid(i), 1.6)
    if (i % 4 === 0 && d > 6.6 && d < 30.5) put(mid(i), 0.7)
  }
  if (d > 9.8 && d < 25.2) out.push([edge[climb.first] - tau, edge[climb.last + (d > 23.3 ? 2 : 1)] - tau]) // the block Lucius can climb
  return out
}
// ---- The crowd (kit/crowd.js). Rows by rank, as Augustus ordered it; `free` keeps gates, stair openings, aisles, boxes and the block Lucius can climb empty.
const row = (d, y, more) => {
  const g = gaps(d), m = 0.5 / hypot(A - d, B - d) * 1.4, wall = walks.some((w) => d < w.d0 && d > w.d1) // on the level walks the stair doors stay clear too
  const free = (x, z) => {
    let a = Math.atan2(x / (A - d), z / (B - d)); if (a < edge[0]) a += tau
    if (g.some(([p, q]) => [a - tau, a, a + tau].some((t) => t > p - m && t < q + m))) return false
    if (!wall) return true
    let i = 0; while (i < 79 && edge[i + 1] <= a) i++
    const p = on(mid(i), d); return i % 4 !== 2 && !(i % 4 === 0 && hypot(x - p[0], z - p[1]) < 1.3)
  }
  return { y, free, line: Array.from({ length: 161 }, (_, k) => on(edge[0] + (k / 160) * tau, d)), ...more }
}
// The rule gave white to the best seats and dark cloaks to the poor. Between them we put strong colours, for the show: more than the writers describe.
const BOLD = [0xb3281c, 0xc23b26, 0x94222a, 0x23539a, 0x2f66ad, 0x17807a, 0x239088, 0xdd8a22]
const WHO = { // rank, when the rows fill, how mixed, and what differs from the kit's own dress
  podium: ['senator', 0, 0, { grey: 0.14 }], primum: ['knight', 0.12, 0.05, { cloaks: BOLD, some: 0.7, grey: 0.1 }], imum: ['citizen', 0.34, 0.1, { cloaks: BOLD, some: 0.78, grey: 0.1 }],
  summum: ['poor', 0.4, 0.2, { keep: true }], ligneis: ['woman', 0.4, 0, { keep: true }],
}
const rows = () => [
  ...ranks.flatMap((r) => { const [rank, first, mix, own] = WHO[r.id]; return seats.filter((s) => s.rank === r.id).map((s, k) => { const tight = !k && (r.id === 'primum' || r.id === 'imum'); return row(tight ? s.d - 0.13 : s.d, s.y, { ...own, knee: tight ? 0.28 : 1, glow: { summum: 0.12, ligneis: 0.5 }[r.id] || 0, rank, first: first + 0.022 * k, mix: mix + (r.id === 'imum' ? 0.03 * k : 0) }) }) }),
  // on their feet: a few on the walks between the ranks, and the poor on the gallery's roof
  ...walks.map((w, k) => row((w.d0 + w.d1) / 2, w.y, { ...(k < 2 && { cloaks: BOLD, some: 0.6, grey: 0.1 }), rank: ['knight', 'citizen', 'poor'][k], stand: true, full: 0.1, first: 0.2 + 0.25 * k, mix: 0.4 })), row(5.6, porch.roof, { rank: 'poor', stand: true, full: 0.25, first: 0.95, mix: 0.3 }),
]
const extra = [ // the emperor's seat stays free for the game: two attendants behind it. Opposite, over the south gate: the giver of the games, two friends, and the six Vestals (a guess)
  ...[-0.55, 0.55].map((u) => ({ x: -2.55 + u, y: box.y + 0.22, z: 32.7 - B + 0.72, yaw: 0, rank: 'attendant', stand: true, when: 0.05 })),
  ...[-1.1, 0, 1.1].map((x) => ({ x, y: 7.16, z: B - D + 2.95, yaw: pi, rank: 'senator', when: 0.3 })),
  ...[-3.75, -2.9, -2.05, 2.05, 2.9, 3.75].map((x) => ({ x, y: 6.8, z: B - D + 3, yaw: pi, rank: 'vestal', when: 0.3 })),
]
const high = () => {
  const out = []
  for (let x = -4; x <= 4; x += 1) for (let z = 24.2; z >= 19.2; z -= 1) out.push([x, -z])
  for (let i = climb.first; i <= climb.bay; i++) for (let d = 10.9; d < 25; d += 0.9) for (const u of [0.06, 0.28, 0.5, 0.72, 0.94]) out.push(on(edge[i] + (edge[i + 1] - edge[i]) * u, d))
  return out.filter(([x, z]) => floor(x, z) > 3.9)
}
// Who walks the steps between the rows: out of a door on the level walk, along to the steps, and down among the knights or up among the citizens.
const paths = () => [4, 12, 28, 36, 44, 52, 68, 76].map((i, k) => {
  const m = mid(i), door = mid(i + 2), d0 = 20, [from, to] = k % 2 ? [19.2, 11.6] : [20.7, 30.2], put = (a, d, y) => { const p = on(a, d); return [p[0], y, p[1]] }
  const soft = (d) => [-0.36, -0.12, 0.12, 0.36].reduce((s, u) => s + seatY(d + u, true) / 4, 0)
  return [put(door, 19.45, walks[1].y), ...[0, 1, 2, 3, 4].map((n) => put(door + ((m - door) * n) / 4, d0, walks[1].y)), ...Array.from({ length: 13 }, (_, n) => { const d = from + ((to - from) * n) / 12; return put(m, d, soft(d)) })]
})
// Shares for the dial: `ordinary` looks as full as the arena in the game before this one. Far crowd from `far` metres off the middle, none past `none`.
export const crowd = {
  empty: 0, tenth: 0.1, ordinary: 0.88, full: 1, far: 170, none: 270, rows, paths,
  options: { seed: 80, turn: 1, clusters: 0.4, triangles: 40000, extra,
    favour: (x, y, z) => 0.15 - 0.15 * (z / B),
    views: [
      { at: Array.from({ length: 90 }, (_, k) => on((k / 90) * tau, 36.6)), close: 0, middle: 5.5, side: 13 }, // along the edge of the sand
      { at: high(), close: 4, middle: 10, side: 30 }, // up in the emperor's box, the block and its landing
    ] },
}
// Solid parts as turned boxes: [u, v, width, depth, from, to, turn]. The wall's piers, the corridor's inner wall, the podium, the passages' walls.
const solid = []
for (let i = 0; i < 80; i++) {
  const put = (a, d0, d1, w, y0, y1) => { const [x, z] = on(a, (d0 + d1) / 2); solid.push([r2(x), r2(z), r2(w), r2(d1 - d0), y0, y1, +a.toFixed(4)]) }
  const j = (i + 79) % 80, half = (k) => (cross(k) ? size.gate : size.half), L = wide(j, 1) / 2 - half(j), R = wide(i, 1) / 2 - half(i)
  const [x, z] = on(edge[i], 0.95), t = (R - L) / 2, a = edge[i]
  solid.push([r2(x + cos(a) * t), r2(z - sin(a) * t), r2(L + R), 1.9, 0, 7.6, +a.toFixed(4)])
  if (!cross(i) && i !== climb.bay) put(mid(i), 6, 7.5, wide(i, 6.7) + 0.05, 0, 7.6)
  else for (const s of [-1, 1]) { const h = i === climb.bay ? climb.half : size.way, w = wide(i, 6.7) / 2 - h, m = mid(i), [x, z] = on(m, 6.75), t = s * (h + w / 2); solid.push([r2(x + cos(m) * t), r2(z - sin(m) * t), r2(w), 1.5, 0, 7.6, +m.toFixed(4)]) }
  put(mid(i), -0.25, 1.9, wide(i, 0) + 0.05, 7.6, 34.6)
  const m = on(mid(i), D - 0.4)
  if (abs(m[0]) > 4.9 && abs(m[1]) > 3.4) put(mid(i), D - 0.5, D + 0.14, wide(i, D) + 0.05, 0, 3.7)
}
for (const [x, z] of PORCH) solid.push([r2(x), r2(z), 0.95, 0.95, 0, 7.4])
for (const s of [-1, 1]) solid.push([s * 2.7, B - 21.75, 0.6, 28.5, 0, 6.4], [s * 2.7, -B + 19, 0.6, 23, 0, 6.4], [A - 21.75, s * 2.7, 28.5, 0.6, 0, 6.4], [-A + 21.75, s * 2.7, 28.5, 0.6, 0, 6.4], [s * 3.5, B - D + 1.9, 2.1, 4.7, 0, 7.2])
solid.push(...THRONE)
export const posts = Array.from({ length: 160 }, (_, k) => k).filter((k) => k % 40 !== 1).map((k) => (k % 2 ? mid((k - 1) / 2) : edge[k / 2])) // angles: one to every pier and arch, none before the gates
for (const a of posts) { const [x, z] = on(a, -size.posts); solid.push([r2(x), r2(z), 0.45, 0.45, 0, 1.3, +a.toFixed(4)]) }
// The doors that stand in the passages and the stair until the inside has loaded.
const doors = [0, 20, 40, 60, climb.bay].map((i) => { const [x, z] = on(mid(i), size.back - 0.3); return [r2(x), r2(z), 2 * (i === climb.bay ? climb.half : size.way), 0.4, 0, 6, +mid(i).toFixed(4)] })

// Under cover: the corridor (depths), the vaults over the passages and the stair (from, to: depths along each gate's line). They are shaded in
// the stone's own colours. If the game's shadows miss them, turn the sun down to this share there and keep the sky light and lamps.
export const covered = { sun: { day: 0, dusk: 0, night: 0 }, lamp: { day: 0.35, dusk: 1, night: 1.1 }, ring: [1.9, 6], passages: { south: [0, 36.3], east: [0, 27.8], north: [0, 27.8], west: [0, 27.8] }, stair: { bay: climb.bay, from: 6, to: 20.6 } }
// What to draw: far across the city; near, until the inside has loaded (the doors are solid then); and near with everything.
// The far version loses the statues and the painted corridor: change over at 200 m from the wall or more.
export const draw = { change: 200, far: { outside: 'far', inside: 'far', awning: 'far' }, waiting: { outside: 'near', inside: 'far', awning: 'near', shut: 'near' }, near: { outside: 'near', inside: 'near', awning: 'near' } }
const turned = ([x, y, z], a = -0.2793) => [r2(x * cos(a) - z * sin(a)), y, r2(x * sin(a) + z * cos(a))]
const SUN = { day: turned([-86, 142, 65]), dusk: turned([-160, 40, 60]) }
// The bowl of seats for the camera, as whole rings: solid from the ground to `y` between depths d0 (nearer the sand) and d1.
// The gates' passages cut through them below 5.8 m, and the block round the stair is walked on by `floor`.
export const rings = [...ranks.slice(0, 4).flatMap((r) => Array.from({ length: r.rows }, (_, k) => ({ d0: r2(r.d - r.deep * k), d1: r2(r.d - r.deep * (k + 1)), y: r2(r.y + r.rise * k) }))), ...walks, { d0: 6.6, d1: 1.3, y: porch.y }]

export default {
  before: 'colosseum.jpg',
  r: 78,
  size, gates, arena, seats, rings, covered, draw, crowd,
  outside: [{ piece: 'outside' }, { piece: 'inside' }, { piece: 'awning' }],
  views: [
    { from: [0.55, 0.2, 1], aim: [0, 13, 0], fit: 152, wide: 190 },
    { from: [0.3, 0.05, 1], aim: [2, 13, 52], fit: 40, wide: 76 },
    { from: [-0.5, 0.75, 1], aim: [0, 8, 0], fit: 160, wide: 200 },
    { from: [0.16, 0.03, 1], aim: [13, 4.2, 53], fit: 13, wide: 26 },
    { from: [1, 0.09, 0.25], aim: [60, 14, 0], fit: 60, wide: 110 },
  ],
  people: [[1.4, 58.6, 3.1], [-1.2, 57.6, 0.4], [9.6, 57.8, 2.7], [14.5, 56.6, 0.5], [-13, 57.2, -2.6], [-20, 56.4, 0.2], [27, 53.6, 2.2], [40, 48, 0.6], [70.5, 3, -1.6], [-70, -4, 1.5], [4, 51.2, 1.2, 0.3], [-34, 50, 2.8]],
  signs: {},
  boxes: { outside: solid, shut: doors },
  doors: { outside: gates.map((g) => g.line[0].map((v) => r2(v * 0.9))) },
  floor: (x, z) => floor(x, z) ?? 0,
  inside: {
    put: [{ piece: 'outside' }, { piece: 'inside' }, { piece: 'awning' }],
    ground: true,
    r: 72,
    views: [
      { name: 'On the sand', at: [1.6, 9], look: [-3, 9, -19], fov: 80 },
      { name: 'On the sand, a full house', at: [1.6, 9], look: [-3, 9, -19], fov: 80, crowd: 1, wave: 1 },
      { name: 'On the sand, the house empty', at: [1.6, 9], look: [-3, 9, -19], fov: 80, crowd: 0 },
      { name: 'Out of the south passage', at: [0, 33], look: [0, 4.6, 0], fov: 72 },
      { name: 'The seat with the view', at: on(edge[73], 10.9).map(r2), look: [2, 1, -12], fov: 80 },
      { name: 'From the emperor’s box', at: [0.4, -21.2], look: [0, 6, 20], fov: 78 },
      { name: 'The corridor, under the numbers', at: [14.6, 49.4], look: [30, 3.4, 43], fov: 72 },
      { name: 'Awning and sky', at: [-6, 2], look: [14, 28, -22], fov: 84 },
    ],
    entrances: [...gates.map((g) => ({ name: g.name, at: g.line[0].map(r2) })), { name: 'Arch LXXI', at: on(mid(74), -4).map(r2) }],
    quests: [
      { name: 'The hatch by the east gate', at: [21.5, 3], why: 'The lifts under the sand: a winch-man wants something carried down, or something is about to come up.' },
      { name: 'A sailor at the foot of the stair', at: on(mid(74), 4.4).map(r2), why: 'Men of the fleet work the awning. One has come down for a missing rope, a bribe or a drink, and knows who sits where.' },
      { name: 'The emperor’s box', at: [1.8, -21], why: 'Empty until the show starts. The whole house can see who stands in it, which is the point, or the trouble.' },
      { name: 'The third rank', at: on(edge[73], 13.3).map(r2), why: 'High, shaded and quiet, over everyone’s head: a place to watch a man on the sand, or meet one unseen.' },
    ],
    people: [[-9, 3, 2, 0.3], [-6.4, 4.4, -1.4, 0.3], [12, -8, -0.8, 0.3], [21.4, 1.4, 1.2, 0.3], [1.2, 41, 3, 0.3], [-27.4, 41.8, 0.3, 0.3]],
    floor,
    // The city's own sun, seen from a building that is turned by -0.2793 there: nothing here has a sun of its own.
    light: { day: { lamp: 0.35, from: SUN.day, sunFrom: SUN.day }, dusk: { from: SUN.dusk, sunFrom: SUN.dusk } },
  },
}
