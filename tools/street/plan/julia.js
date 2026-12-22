// The Basilica Julia: measures (the model reads them from here too), ways in, where you can walk, what is solid, who is about, viewpoints and quest spots.
// Axes: +z the Forum square (roughly north-east), -z the street behind, -x the Vicus Tuscus and the Temple of Castor, +x the Vicus Iugarius and the Temple of Saturn.
// The plan's lot has its open side at -z, so the model stands turned by half a circle in it: model (x, z) = lot (-x, -z). See `place`.
// One grid of pillars for everything: 18 along the square, 8 deep, as Platner and Ashby count them. Ring 0 is the outside, ring 1 parts the two aisles, ring 2 stands round the hall.
const { abs, max, min, ceil, hypot, sign, PI: pi } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i), SIDES = [1, -1]
const R = 0.1625, T = 0.4, B = 3.42, W = 0.96, NX = 17, NZ = 7
export const D = {
  width: 65, depth: 31.25, // the lot
  rise: R, tread: T, bay: B, pier: W, nx: NX, nz: NZ, half: (B - W) / 2, // clear half width of every arch: 1.23
  X: (NX * B + W) / 2, zc: 0.27, back: -15.2, // outer face of the ends; the middle of the pillars' grid; front of the shops behind
  walk: 7 * R, floor: 10 * R, landing: 0.45, // the outer aisle, 7 steps up; the inner aisle and the hall, 3 more; the ledge under the half columns
  crown: 6.34, // top of the lower arches, all of them
  low: 5.9, beam: 1.0, high: 4.9, crown2: 4.05, rail: 1.0, beam2: 0.9, parapet: 0.95, // above the outer aisle's floor: lower storey, its beam, upper storey, its arches, rails, its beam, the parapet of the roof terrace
  eave: 16.7, slope: 0.36,
  passages: [0, 6, -6], stairBays: [8, -8], works: -4, // bays, counted from the middle: ways through the shops, stairs to the galleries, the bay where builders are still busy
}
D.Zf = D.zc + (NZ * B + W) / 2; D.Zb = D.zc - (NZ * B + W) / 2
D.T1 = D.walk + D.low; D.U = D.T1 + D.beam; D.T2 = D.U + D.high; D.U2 = D.T2 + D.beam2; D.top = D.U2 + D.parapet
D.ridge = D.eave + D.slope * ((3 * B + W) / 2)
const P = D.walk, F = D.floor, { X, Zf, Zb, zc } = D
export const faceX = (r) => ((NX - 2 * r) * B + W) / 2, faceZ = (r) => ((NZ - 2 * r) * B + W) / 2 // outer faces of ring r, from the middle
const inX = faceX(1) + 0.1, inZ = faceZ(1) + 0.1 // the edge of the inner floor
export const HALL = { x: faceX(2) - W, z0: zc - faceZ(2) + W, z1: zc + faceZ(2) - W } // clear room of the hall
// The four courts, each three bays of the hall, each with its own colour: inside, and in the arches of the front.
export const courts = [
  { name: 'saffron', x: -5 * B, color: 0xe9a02a, full: 0.95 }, { name: 'red', x: -2 * B, color: 0xb42f28, full: 0.95 }, { name: 'green', x: 2 * B, color: 0x2a8074, full: 0.28 }, { name: 'plum', x: 5 * B, color: 0x74407f, full: 0.85 },
]
export const courtOf = (k) => (k && abs(k) < 7 ? courts[k < -3 ? 0 : k < 0 ? 1 : k < 4 ? 2 : 3] : null)
// Within a court, from its middle: two stands of two benches, the magistrates' platform at the back, a table with the urns, the water clock.
export const C = { stand: [2.62, 4.72, -2.45, 2.35], rows: [[3.1, 0.45], [4.1, 0.8]], dais: [2.1, 1.45, 0.33], table: [0, -1.75, 1.5, 0.6, 0.8], clock: [1.75, -2.2, 0.6, 0.6, 1.5] }
// Front steps: the parts where people sit; between them the ways up.
export const sitting = [[2.1, 7.9], [12.7, 18.2], [23.0, 28.4], [-7.9, -2.1], [-18.3, -15.7], [-28.4, -23.0]], SIT = [Zf + 0.62, Zf + 2.55]
export const boards = [ // gaming boards: [x, z, kind, turn], on the outer aisle's floor and the ledge; `step` ones lie on the steps
  [B, 12.22, 'spokes', 0], [-2 * B, 12.22, 'grid', 0], [5 * B, 12.22, 'mill', 0], [-7 * B, 12.22, 'pits', 0], [2 * B, 12.22, 'mill', 0], [-5 * B, 12.22, 'spokes', 0.2], [-27.9, 3.5, 'grid', 0], [27.9, -2.6, 'spokes', 0.3], [21.9, 11.0, 'pits', 0],
]
export const players = [1, -2, 5, -7, 2, -5], PLAY = 12.22 // arches, by bay, where two people sit over a board; the steps before them are taken anyway
export const stalls = [4, 7, -1] // arches with a small wooden shop in them, open to the aisle
export const stepBoards = [[5.0, 2], [14.6, 3], [25.6, 2], [-4.6, 3], [-17.0, 2], [-25.4, 3]] // [x, which step down from the ledge]
export const lampStands = courts.flatMap((c) => [[c.x - 2.75, HALL.z0 + 0.75], [c.x + 2.75, HALL.z0 + 0.75]])
// Trades of the shops at the back, by bay.
export const trades = { '-7': 'wreaths', '-5': 'cook', '-4': 'coins', '-3': 'tablets', '-2': 'cloth', '-1': 'seals', 1: 'tablets', 2: 'cook', 3: 'coins', 4: 'books', 5: 'cloth', 7: 'wreaths' }
const gap = 0.22, near = (v) => { const q = v / B; return abs(q - Math.round(q)) * B }
const pillar = (x, z) => { // is there a pillar here? (lines of the grid lie at half bays along x and z)
  const i = Math.round((x + (NX * B) / 2) / B), j = Math.round((zc + (NZ * B) / 2 - z) / B), a = Math.min(i, NX - i, j, NZ - j)
  return a >= 0 && a < 3 && abs(x - (i * B - (NX * B) / 2)) < W / 2 + gap && abs(z - (zc + (NZ * B) / 2 - j * B)) < W / 2 + gap
}
const box = (x, z, [a, c, w, d], m = 0.3) => abs(x - a) < w / 2 + m && abs(z - c) < d / 2 + m
const passage = (x) => D.passages.some((k) => abs(x - k * B) < D.half - gap)
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) {
  const ax = abs(x)
  if (ax > 36 || z > 22 || z < -20) return null
  if (z < Zb + W + 0.25 && ax < X + 0.4) { // the shops, the three ways through them, the street behind
    if (z < D.back - 0.75) return 0
    if (!passage(x)) return null
    const d = Zb - 0.35 - z
    return d <= 0 ? P : max(0, P - R * ceil(d / T - 1e-6))
  }
  const o = max(ax - X, z - Zf)
  if (o > 0) { // the steps on three sides
    if (z > Zf && z < Zf + 0.75 && [...players, ...stalls].some((k) => abs(x - k * B) < B / 2)) return null
    if (z < Zb + 0.75) return ax > X + 3.5 || z < Zb - 0.75 ? 0 : null
    if (o > D.landing + 6 * T) return 0
    if (z > SIT[0] - 0.3 && z < SIT[1] + 0.2 && ax < X && sitting.some(([a, c]) => x > a - 0.1 && x < c + 0.1)) return null
    if (abs(x - D.works * B) < 2.2 && z > Zf + 0.2 && z < Zf + 2.4) return null // the scaffold
    if (o < 0.75) { const u = ax - X > z - Zf ? z - zc + (NZ * B) / 2 : x + (NX * B) / 2; if (near(u) < 0.62) return null } // the half columns
    return o <= D.landing ? P : P - R * ceil((o - D.landing) / T - 1e-6)
  }
  if (pillar(x, z)) return null
  if (z > PLAY - 0.75 && (players.some((k) => abs(x - k * B) < B / 2) || stalls.some((k) => abs(x - k * B) < B / 2))) return null
  const t = max(ax - inX, abs(z - zc) - inZ)
  if (t > 0) return t > 2 * T ? P : t > T ? F - 2 * R : F - R
  for (const c of courts) { // what stands in the courts
    const u = x - c.x, v = z
    if (abs(u) > C.stand[0] - 0.3 && abs(u) < C.stand[1] + 0.35 && v > C.stand[2] - 0.25 && v < C.stand[3] + 0.25) return null
    if (abs(u) < C.dais[0] + 0.3 && v < HALL.z0 + C.dais[1] + 0.3 && v > HALL.z0 - 0.7) return null
    if (box(u, v, C.table) || box(u, v, C.clock, 0.25)) return null
  }
  if (z > HALL.z0 - 0.3 && z < HALL.z1 + 0.3) for (const e of [0.5, 3.5]) if (abs(ax - e * B) < 0.35) return null // the curtains between the courts
  if (z > HALL.z0 - 0.1 && z < HALL.z1 + 0.1 && ax < HALL.x + 0.1 && ((min(z - HALL.z0, HALL.z1 - z) < 0.5 && near(x + B / 2) < 0.45) || (HALL.x - ax < 0.5 && near(z - zc + B / 2) < 0.45))) return null // the half columns of the hall
  if (box(x, z, [courts[0].x - 1.1, -0.9, 0.74, 0.5])) return null // the will on its chest
  if (lampStands.some(([a, c]) => hypot(x - a, z - c) < 0.6)) return null
  return F
}
// Solid parts: [u, v, width, depth, from, to].
const boxes = { steps: [], front: [], upper: [], roof: [], shops: [], scaffold: [], hall: [], galleries: [], courts: [], shut: [] }
{
  const at = (i, j) => [i * B - (NX * B) / 2, zc + (NZ * B) / 2 - j * B]
  for (const i of range(NX + 1)) for (const j of range(NZ + 1)) {
    const r = Math.min(i, NX - i, j, NZ - j), [x, z] = at(i, j); if (r > 2) continue
    if (r < 2) { boxes.front.push([x, z, W, W, 0, D.U]); boxes.upper.push([x, z, W, W, D.U, D.U2]) } else { boxes.hall.push([x, z, W, W, 0, D.U]); boxes.galleries.push([x, z, W, W, D.U, D.eave]) }
  }
  const zs = zc + (NZ * B) / 2, xs = (NX * B) / 2
  boxes.front.push([0, zs, 2 * X, W, D.crown, D.U]); for (const s of SIDES) boxes.front.push([s * xs, zc, W, 2 * faceZ(0), D.crown, D.U])
  boxes.upper.push([0, zs, 2 * X, W, D.U, D.U + D.rail], [0, zs, 2 * X, W, D.U + D.crown2, D.U2], [0, zc - (NZ * B) / 2, 2 * X, W, D.U + D.crown2, D.U2]); for (const s of SIDES) boxes.upper.push([s * xs, zc, W, 2 * faceZ(0), D.U, D.U + D.rail], [s * xs, zc, W, 2 * faceZ(0), D.U + D.crown2, D.U2])
  for (const k of stalls) boxes.front.push([k * B, PLAY, 2.4, 0.8, P, P + 2.4])
  const inner = faceZ(2), outer = faceZ(0)
  for (const s of SIDES) boxes.upper.push([0, zc + (s * (inner + outer)) / 2, 2 * X, outer - inner, D.T1 + 0.3, D.U], [s * (faceX(2) + X) / 2, zc, X - faceX(2), 2 * inner, D.T1 + 0.3, D.U]), boxes.roof.push([0, zc + (s * (inner + outer)) / 2, 2 * X, outer - inner, D.T2, D.U2], [s * (faceX(2) + X) / 2, zc, X - faceX(2), 2 * inner, D.T2, D.U2])
  boxes.roof.push([0, zc, 2 * faceX(2), 2 * inner, D.eave - 0.2, D.ridge])
  for (const s of SIDES) boxes.galleries.push([0, zc + s * (inner - W / 2), 2 * faceX(2), W, D.U, D.U + D.rail], [s * (faceX(2) - W / 2), zc, W, 2 * inner, D.U, D.U + D.rail])
  for (const k of range(NX).map((i) => i - 8)) if (!D.passages.includes(k)) boxes.shops.push([k * B, (D.back + Zb + W) / 2, B, Zb + W - D.back, 0, D.T1])
  for (const c of courts) { for (const s of SIDES) boxes.courts.push([c.x + (s * (C.stand[0] + C.stand[1])) / 2, (C.stand[2] + C.stand[3]) / 2, C.stand[1] - C.stand[0], C.stand[3] - C.stand[2], F, F + 0.9]); boxes.courts.push([c.x, HALL.z0 + C.dais[1] / 2, 2 * C.dais[0], C.dais[1], F, F + 1.2]); for (const q of [C.table, C.clock]) boxes.courts.push([c.x + q[0], q[1], q[2], q[3], F, F + q[4]]) }
  for (const e of [-3.5, -0.5, 0.5, 3.5]) boxes.courts.push([e * B, (HALL.z0 + HALL.z1) / 2, 0.2, HALL.z1 - HALL.z0, F, F + 5])
  for (const [x, z] of lampStands) boxes.courts.push([x, z, 0.6, 0.6, F, F + 2.6])
}
// ---- who is about: the people of kit/crowd.js. The show lies on the left hand as you walk along a line.
const inArch = (x) => near(x) < 0.85
const rows = () => [
  ...courts.flatMap((c) => SIDES.flatMap((s) => C.rows.map(([u, h], t) => ({ line: s > 0 ? [[c.x + u, 2.25], [c.x + u, -2.35]] : [[c.x - u, -2.35], [c.x - u, 2.25]], y: +(F + h).toFixed(3), rank: t ? 'citizen' : 'knight', mix: 0.1, some: 0.12, first: 0.1, full: c.full, keep: true, glow: 0.4 })))),
  ...[0, 1].flatMap((i) => courts.map((c) => { const a = c.x - 4.6, e = c.x + 4.6, z = i ? HALL.z0 - 0.8 : HALL.z1 + 0.8; return { line: i ? [[e, z], [a, z]] : [[a, z], [e, z]], y: D.U + 0.22, rank: i ? 'woman' : 'citizen', mix: 0.6, stand: true, full: c.full * 0.95, first: 0.3, free: inArch, glow: 0.25 } })),
  { line: [[X - 1, Zf - 0.82], [1 - X, Zf - 0.82]], y: D.U + 0.2, rank: 'citizen', mix: 0.8, stand: true, full: 0.75, first: 0.4, free: (x) => inArch(x) && !courtOf(Math.round(x / B)) },
  ...sitting.flatMap(([a, c], i) => [1, 3, 5].map((n) => ({ line: [[c - 0.2, Zf + D.landing + n * T - 0.22], [a + 0.2, Zf + D.landing + n * T - 0.22]], y: +(P - R * (n - 1) + 0.04).toFixed(3), rank: ['citizen', 'poor', 'citizen'][(i + n) % 3], mix: 0.9, some: 0.45, first: n / 6, full: 0.82, free: (x) => !stepBoards.some(([q, s]) => (abs(s - n) < 2 && abs(x - q) < 1.6) || (n > s + 1 && abs(x - q - 1.3) < 0.6)) }))),
]
const up = (x, z, yaw, y = F, rank = 'citizen') => ({ x, y, z, yaw, rank, stand: true, when: 0.3 }), down = (x, z, yaw, y, rank = 'citizen') => ({ x, y, z, yaw, rank, when: 0.25 })
const extra = [
  ...courts.flatMap((c, i) => [...[-1.15, 0, 1.15].map((u) => down(c.x + u, HALL.z0 + 0.62, 0, F + C.dais[2] + 0.5, u ? 'citizen' : 'senator')), up(c.x + [0.3, -0.2, 0.5, 0][i], [0.7, 0.5, 1.4, 0.4][i], [pi, 2.6, 0.6, -2.7][i], F, 'senator'), up(c.x - 1.5, 2.9, pi, F, 'woman'), up(c.x + 1.45, 3.1, pi + 0.2)]),
  ...[-20.2, -13.6, -9.0, -4.6, 4.2, 14.4, 19.6].map((x, i) => up(x, 4.5 + 0.25 * (i % 3), pi + 0.3 * ((i % 3) - 1), F, ['citizen', 'woman', 'poor'][i % 3])),
  ...stepBoards.flatMap(([x, n]) => { const z = Zf + D.landing + n * T - 0.2, y = P - R * (n - 1) + 0.04; return [down(x - 0.72, z, 0.75, y), down(x + 0.72, z, -0.75, y, 'poor'), up(x + 1.3, z + 0.95, pi + 0.5, P - R * (n + 1), 'citizen')] }),
  ...players.flatMap((k) => [down(k * B - 0.86, PLAY, pi / 2, P + 0.46), down(k * B + 0.86, PLAY, -pi / 2, P + 0.46, 'poor')]),
  up(1.7, 14.2, 0.2, P - 2 * R, 'senator'), up(-1.7, 14.7, 0.9, P - 3 * R), up(12.2, 15.0, pi, P - 4 * R, 'woman'), up(-9.6, 13.9, 0.1, P - R, 'senator'), up(-20.9, 11.2, 2.4, P), up(26.6, 11.2, -1.2, P), up(5.13, 11.2, -0.8, P, 'poor'), up(-4.9, 11.35, -2.0, P), up(-30.9, 6.2, -1.5, P - 3 * R), up(31.0, 2.8, 1.3, P - 3 * R, 'woman'),
  up(-6.9, 7.2, 0.4), up(8.9, 7.0, -1.1, F, 'senator'), up(17.6, 7.1, 2.0), up(-24.0, -1.0, 1.4, F, 'woman'), up(24.1, 0.6, -1.5),
]
export const crowd = { empty: 0, ordinary: 1, full: 1, far: 500, none: 300, rows, options: { seed: 54, room: 0.98, packed: 0.75, triangles: 16000, extra, views: [{ at: [[0, 18], [10.3, 14], [-10.3, 14], [0, 7], [0, 0], ...courts.map((c) => [c.x, 3])], close: 7, middle: 30, side: 26 }] } }
const outside = ['steps', 'front', 'upper', 'roof', 'shops', 'scaffold'].map((piece) => ({ piece })), within = ['hall', 'galleries', 'courts'].map((piece) => ({ piece }))
const people = [[-8.8, 17.6, 2.7], [-9.9, 18.5, 0.6], [13.2, 18.4, -2.8], [14.4, 19.2, -0.4], [1.8, 18.8, 2.6], [-20.0, 17.4, 1.0], [-7 * B, -16.6, 0], [3 * B, -16.7, 0.2], [-3 * B, -16.6, -0.3], [5 * B, -16.8, 0.1]]
export default {
  r: 48, measures: D, courts,
  // Where it stands: the middle of its lot in the city, and the turn that brings +z round to the open side towards the square.
  place: { at: [-37.6, 17.8], yaw: pi - 0.3665, w: D.width, d: D.depth, lot: 'works' },
  // Every way in. at: [x, z] in the model's axes; wide: clear width; sill: height of the threshold.
  ways: [
    ...[0, 3, -3, 6, -6].map((k) => ({ name: k ? `The front, ${abs(k)} arches ${k > 0 ? 'towards Saturn' : 'towards Castor'}` : 'The middle arch', at: [k * B, Zf], wide: 2.46, high: 5.2, sill: P, facing: 'ne', to: 'forum', basis: 'known', why: 'the front was an open arcade with steps down to the Sacred Way; which arches people sat in front of is our choice' })),
    ...SIDES.map((s) => ({ name: s > 0 ? 'From the Vicus Iugarius' : 'From the Vicus Tuscus', at: [s * X, zc], wide: 2.46, high: 5.2, sill: P, facing: s > 0 ? 'nw' : 'se', to: s > 0 ? 'vicus-iugarius' : 'vicus-tuscus', basis: 'known', why: 'arcades on the short sides too, eight pillars each' })),
    ...D.passages.map((k) => ({ name: k ? `Through the shops, ${k > 0 ? 'Saturn' : 'Castor'}’s end` : 'Through the shops, middle', at: [k * B, D.back], wide: 2.46, high: 3.9, sill: 0, facing: 'sw', to: 'street-behind', basis: 'likely', why: 'shops stood along the back street; passages between them are argued for, their places are ours' })),
  ],
  fade: ['front', 'upper', 'roof', 'galleries', 'shafts'], // what hides a player inside
  views: [{ from: [-0.45, 0.34, 1], aim: [0, 6.5, 2], fit: 56, wide: 92 }, { from: [0.12, 0.13, 1], aim: [2, 7, 12], fit: 30, wide: 72 }, { from: [0.95, 0.36, 0.8], aim: [6, 6.5, 2], fit: 48, wide: 84 }, { from: [-0.7, 0.45, -1], aim: [0, 6, 0], fit: 54, wide: 88 }],
  outside: [...outside, { piece: 'shut' }], people, crowd, boxes,
  doors: { front: [-6, -3, 0, 3, 6].map((k) => [k * B, Zf]), shops: D.passages.map((k) => [k * B, D.back]) },
  floor: (u, v) => height(u, v) ?? 0,
  signs: {
    roof: [{ text: 'C · ET · L · CAESARVM', x: 0, y: D.U2 + 0.62, z: Zf + 0.1, w: 5.4, h: 0.62, ink: '#7a2430' }],
    shops: [[-3, 'TABVLAE'], [-1, 'ANVLI'], [2, 'CALDA'], [3, 'NVMMI'], [4, 'LIBRI'], [-5, 'CALDA'], [-4, 'NVMMI'], [1, 'TABVLAE'], [-2, 'VESTES'], [5, 'VESTES'], [7, 'CORONAE'], [-7, 'CORONAE']].map(([k, text]) => ({ text, x: k * B, y: 3.62, z: D.back - 0.16, yaw: pi, w: 1.7, h: 0.36, ink: '#8a2f24' })),
  },
  inside: {
    r: 46, ground: true, put: [...outside, ...within], floor: height, people,
    sun: { patch: 'sunlight', shaft: 'shafts', at: [0, 2.5], radius: 24, when: ['day'] },
    views: [
      { name: 'Four courts at once', at: [-21.2, 1.9], look: [6, 5.6, -0.6], floor: D.U, y: 2.2, fov: 86, free: true },
      { name: 'The second court', at: [-6.84, 6.6], look: [-6.84, 4.6, -4.4], fov: 84 },
      { name: 'Under the listeners', at: [-17.1, 4.2], look: [-19.2, 7.6, -4.4], fov: 86 },
      { name: 'The middle way', at: [0, 10.6], look: [0, 6.0, -6], fov: 78 },
      { name: 'Waiting for the judges', at: [6.9, 4.4], look: [6.0, 3.2, -3.4], fov: 84 },
      { name: 'The players’ aisle', at: [9.3, 10.5], look: [3.6, 2.2, 12.6], fov: 80 },
      { name: 'The back street', at: [4.5, -18.4], look: [-7, 3.6, -14.6], fov: 82 },
    ],
    entrances: [{ name: 'The middle arch', at: [0, 16.4] }, { name: 'Three arches towards Saturn', at: [3 * B, 16.4] }, { name: 'Three arches towards Castor', at: [-3 * B, 16.4] }, { name: 'From the Vicus Iugarius', at: [33.4, zc] }, { name: 'From the Vicus Tuscus', at: [-33.4, zc] }, ...D.passages.map((k) => ({ name: k ? `Through the shops, ${k > 0 ? 'Saturn' : 'Castor'}’s end` : 'Through the shops, middle', at: [k * B, -16.8] }))],
    quests: [
      { name: 'Heard in all four', at: [-6.4, 1.9], why: 'Trachalus pleaded in one court of this hall and was understood, and clapped, in all four. Stand here and try to follow only one case.' },
      { name: 'The daughter’s share', at: [-16.4, 2.2], why: 'An old father married again and cut his daughter out within eleven days. All four courts heard her case, and two of them said no.' },
      { name: 'Who scratched this?', at: [3.42, 10.9], why: 'More than eighty gaming boards were cut into this floor. Somebody waited here a very long time. Whose turn is it?' },
      { name: 'Which court wants you?', at: [0, 0.4], why: 'Four curtains, four colours, one way between them. Ask here which court wants you, and never the clerk who says all four.' },
      { name: 'Sealed by seven', at: [-B, -16.4], why: 'A ring cutter behind the law courts. He knows whose seal is on the will, and who asked him for a second one.' },
      { name: 'Caesar’s builders', at: [-13.9, 16.6], why: 'One bay is still in its poles. In January 49 BC the whole hall was. Up the scaffold, along the planks, down the far side.' },
    ],
    light: {
      day: { sunFrom: [57, 142, -91.5], sunAt: [0, 4, 0], sunReach: 46, hemiSky: 0xe6eeff, hemiGround: 0xe9e2d8, hemiI: 1.62, lamp: 0.25, fogNear: 110 },
      dusk: { sunFrom: [128, 40, -113], sunAt: [0, 4, 0], sunReach: 46, hemiI: 1.08, lamp: 1.1, fogNear: 110 },
      night: { sunFrom: [-109, 130, -33], sunAt: [0, 4, 0], sunReach: 46, lamp: 1.2, fogNear: 110 },
    },
  },
}
