// The Temple of Peace: its measures (the model reads them from here too), ways in, where you can walk, what is solid, seats, viewpoints and quest spots.
// Real measures in metres, times one scale. Steps, doors, beds, benches and lamps stay the size of people.
// Axes: +z north-west (the way the temple looks, towards the Forum of Nerva), -z south-east, +x south-west (the Roman Forum), -x north-east (the Subura).
export const SCALE = 0.57
const s = (real) => real * SCALE, { abs, hypot, floor, max, min, PI: pi } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i), SIDES = [1, -1]
export const D = {
  w: 77.5, d: 77.5, X: 38.75, Z: 38.75,
  step: 0.17, tread: 0.34, rise: 0.68, // four steps up to the walks and the halls, all on one level
  face: 38.2, // our marble on the wall shared with Nerva (its stone ends at 38.25)
  // the walks: columns' line at the sides (x) and at the back (z), wall faces, spacing
  col: 28.7, row: -17.6, edge: 0.62, wall: 36.1, out: 37.0, back: -25.0, bay: 55.2 / 21, bays: 21, bayBack: (28.7 - 10.99) / 7,
  order: s(8.9), thick: 0.56, beam: 0.85, slope: 0.28, statues: 30.5, barrier: 31.4, rail: 0.95,
  // the porch and the hall behind it
  porch: { xs: [-8.25, -5.115, -1.98, 1.98, 5.115, 8.25] /* a wider gap in the middle, to walk through */, front: -17.6, behind: -25.42, order: s(17.82) /* 60 Roman feet */, thick: s(1.8), beam: 1.6, X: 8.71, slope: 0.34 },
  hall: { x: 9.9, z0: -25.85, z1: -36.2, high: 11.0, apse: 3.9, deep: 1.9, podium: [3.2, -33.9], stone: 5.5, rail: -31.5 },
  // the room with the marble plan of Rome, right of the hall
  plan: { x0: 11.0, x1: 23.3, z0: -25.85, z1: -36.15, door: 17.1, half: 1.7, high: 4.9, top: 10.5, map: { v: 2.95, w: s(18.1), h: s(13) } },
  rooms: { back: -36.9, eave: 10.95, ridge: 12.5, mid: -31 },
  // doors: to Nerva on the ground, two at the ends of the rear walk with steps outside
  nerva: { x: 3.6, half: 1.8, high: 4.6 }, side: { z: -22.5, half: 1.6, high: 4.4 },
  recess: { zs: [-4.6, 22.9], half: 3.7, deep: 38.0, high: 4.4, seat: 37.45 },
  // the entrance wall: free-standing columns of African marble, paving in front
  dark: { z: 36.85, order: s(13), thick: s(1.3), bay: 4.56, beam: 1.05, xs: [...range(5).map((i) => 5.88 + 4.56 * i), ...range(7).map((i) => 1.32 - 4.56 * i)] }, paved: 31.4,
  // the garden: six rows of four basins with roses on both sides, and slabs to cross between them
  rows: [13.2, 18.5, 23.8], pool: 0.9, hedge: [0.93, 1.35], pools: range(4).map((i) => [-14 + 11 * i, -5.6 + 11 * i]),
  bases: { x: 8.9, zs: [-12, -8.4, -4.8, -1.2, 2.4], w: 0.95, long: 2.8, h: 0.95 },
  altar: { x: 0, z: -11.7, w: 7.6, d: 4.2 }, nile: { x: 0, z: 9.6, w: 5.0, d: 2.2, h: 0.9 },
  fountain: { x: 0, z: 21, r: 2.1 }, bull: { x: -3.9, z: 21, w: 2.1, d: 1.0, h: 0.75 }, cow: { x: 3.9, z: 15.4, w: 2.1, d: 1.0, h: 0.75 },
  lawn: [5.6, 11.3, 5.2, 30.2], trees: [[-7.6, 26.3], [7.6, 26.3], [-7.6, 9.6], [7.6, 9.6]], bench: 1.15,
}
export const colZ = (k) => D.row + k * D.bay // columns down the side walks, k = 0 at the corner
export const colX = (j) => D.col - j * D.bayBack // along the rear walk, j = 1 ... 7
const mid = (k) => D.row + (k + 0.5) * D.bay
export const statuesSide = [1, 2, 3, 6, 7, 9, 11, 12, 14, 16, 17].map(mid), railsSide = [[1, 3], [6, 9], [11, 14], [16, 17]].map(([a, c]) => [colZ(a) + 0.2, colZ(c + 1) - 0.2])
export const statuesBack = [1, 2, 3, 4, 5].map((j) => D.col - (j + 0.5) * D.bayBack), railBack = [D.col - 6 * D.bayBack + 0.2, D.col - D.bayBack - 0.2], backRow = D.row - (D.statues - D.col), backRail = D.row - (D.barrier - D.col)
export const foot = { x: D.col - D.edge - 3 * D.tread, z: D.row + D.edge + 3 * D.tread } // where the steps begin
// What stands about: [x, z, width, depth, height above its floor]
export const things = {
  benchE: [10.55, 14.2, 0.5, 2.4, 0.5], benchF: [10.55, 23.6, 0.5, 2.4, 0.5], benchG: [-10.55, 14.2, 0.5, 2.4, 0.5], benchH: [-10.55, 23.6, 0.5, 2.4, 0.5], // on the lawns, facing the water
  gardener: [21.2, 30.0, 2.6, 0.9, 0.7], barrow: [-20.9, 30.2, 1.9, 0.9, 0.7],
  benchA: [-10.1, 37.75, 2.4, 0.5, 0.5], benchB: [-19.2, 37.75, 2.4, 0.5, 0.5], benchC: [12.7, 37.75, 2.4, 0.5, 0.5], benchD: [21.8, 37.75, 2.4, 0.5, 0.5],
}
export const indoors = { // in the room with the marble plan; the cupboards stand across from it
  cupboards: [11.4, -31.6, 0.7, 7.8, 2.15], shelves: [17.1, -35.8, 8.2, 0.7, 2.6], table1: [18.9, -29.2, 1.1, 2.6, 0.95], table2: [18.9, -32.8, 1.1, 2.6, 0.95], desk: [14.4, -31.9, 1.0, 2.2, 1.0], stool: [17.4, -32.4, 0.5, 0.5, 0.5],
}
const inside = ([x, z, w, d], a, c, more = 0.28) => abs(a - x) < w / 2 + more && abs(c - z) < d / 2 + more
export const lampStands = [...SIDES.flatMap((e) => [[e * 6.6, -15.0], [e * 27.0, -14.3], [e * 10.6, 29.6]])] // on the ground
export const inLamps = [[-7.2, -34.6], [7.2, -34.6]]
const small = D.thick / 2 * 1.36, big = D.porch.thick / 2 * 1.36, dark = D.dark.thick / 2 * 1.36
export const COLS = [...SIDES.flatMap((e) => [...range(D.bays).map((k) => [e * D.col, colZ(k)]), ...range(7).map((j) => [e * colX(j + 1), D.row])])]
export const BIG = [D.porch.front, D.porch.behind].flatMap((z) => D.porch.xs.map((x) => [x, z]))
// Some have sat down: [x, z, the way they look, height of the seat]. They are part of the model.
export const sitters = [[-6.85, 25.77, 2.18, 0.5], [8.35, 25.77, 0.2, 0.5], [6.7, 9.75, -1.4, 0.5], [10.55, 13.6, pi / 2 + 0.25, 0.5], [10.55, 14.75, pi / 2 - 0.3, 0.5], [-10.55, 23.9, -pi / 2, 0.5], [37.7, -6.8, -pi / 2, D.rise + 0.5], [-37.7, 25.1, pi / 2, D.rise + 0.5]]
// The floor's height at (x, z), or null where nobody can stand. One height for each spot.
export function height(x, z) {
  if (sitters.some(([a, c, t]) => hypot(x - a - Math.sin(t) * 0.35, z - c - Math.cos(t) * 0.35) < 0.62)) return null
  const ax = abs(x), e = x < 0 ? -1 : 1, F = D.rise, N = D.nerva, S = D.side, H = D.hall, P = D.plan
  // ---- beyond the walls
  if (z > D.face - 0.36) return abs(x - N.x) < N.half - 0.32 && z < 42 ? 0 : null
  if (ax > D.wall - 0.36) {
    if (abs(z - S.z) < S.half - 0.32 && ax < D.out + 0.1) return F
    if (ax > D.out && ax < 42) { const t = (ax - D.out) / D.tread; return abs(z - S.z) < (t < 3 ? S.half - 0.1 : 3) ? max(0, F - D.step * (floor(t) + 1)) : null }
    return D.recess.zs.some((c) => abs(z - c) < D.recess.half - 0.36) && ax < D.recess.seat - 0.28 && !D.recess.zs.some((c) => abs(abs(z - c) - 1.6) < 0.55 && abs(ax - 36.45) < 0.55) ? F : null
  }
  // ---- the halls
  if (z < D.back + 0.36) {
    if (BIG.some(([a, c]) => abs(x - a) < big + 0.26 && abs(z - c) < big + 0.26)) return null
    if (ax < H.x - 0.36 && (z < H.z0 - 0.36 || ax < 8.9 - 0.36)) {
      return z < H.rail + 0.42 ? null : F // a railing keeps people off the floor before the statue
    }
    if (x > 0 && abs(x - P.door) < P.half - 0.32 && z > P.z0 - 0.4) return F
    if (x > P.x0 + 0.36 && x < P.x1 - 0.36 && z < P.z0 - 0.36 && z > P.z1 + 0.36) return Object.values(indoors).some((t) => inside(t, x, z)) ? null : F
    return null
  }
  // ---- the walks and their steps
  const d = max(ax - foot.x, foot.z - z)
  if (d > 0) {
    if (d < 3 * D.tread) return D.step * (floor(d / D.tread) + 1)
    if (COLS.some(([a, c]) => abs(x - a) < small + 0.28 && abs(z - c) < small + 0.28) || BIG.some(([a, c]) => abs(x - a) < big + 0.26 && abs(z - c) < big + 0.26)) return null
    const half = 0.36 + 0.28
    if (statuesSide.some((c) => abs(z - c) < half && abs(ax - D.statues) < half) || statuesBack.some((c) => abs(ax - c) < half && abs(z - backRow) < half)) return null
    if (railsSide.some(([a, c]) => z > a - 0.28 && z < c + 0.28 && abs(ax - D.barrier) < 0.4) || (ax > railBack[0] - 0.28 && ax < railBack[1] + 0.28 && abs(z - backRail) < 0.4)) return null
    if (abs(ax - D.col) < small + 0.28 && z > D.face - 0.9) return null
    return F
  }
  // ---- the garden
  const B = D.bases, r = 0.28
  if (D.rows.some((c) => abs(ax - c) < D.hedge[1] + r) && D.pools.some(([a, c]) => z > a - r && z < c + r)) return null
  if (B.zs.some((c) => inside([B.x, c, B.w + 0.14, B.long + 0.14], ax, z))) return null
  if (inside([D.altar.x, D.altar.z, D.altar.w, D.altar.d], x, z) || ['nile', 'bull', 'cow'].some((k) => inside([D[k].x, D[k].z, D[k].w + 0.2, D[k].d + 0.2], x, z))) return null
  if (hypot(x - D.fountain.x, z - D.fountain.z) < D.fountain.r + r || D.trees.some(([a, c]) => hypot(x - a, z - c) < D.bench + r)) return null
  if (lampStands.some(([a, c]) => hypot(x - a, z - c) < 0.68) || Object.values(things).some((t) => inside(t, x, z))) return null
  if (D.dark.xs.some((a) => abs(x - a) < dark + r && abs(z - D.dark.z) < dark + r) || (z > D.face - 0.75 && abs(x - N.x) > N.half + 0.2)) return null // roses on the wall
  return 0
}
// Solid parts: [u, v, width, depth, from, to, turn].
const F = D.rise, boxes = { garden: [], walks: [], front: [], hall: [], plan: [], shut: [] }
{
  const { garden: G, walks: W, front: T, hall: H, plan: P } = boxes, R = D.recess, S = D.side
  for (const e of SIDES) {
    for (const c of D.rows) for (const [a, q] of D.pools) G.push([e * c, (a + q) / 2, 2 * D.hedge[1], q - a, 0, 0.8])
    for (const c of D.bases.zs) G.push([e * D.bases.x, c, D.bases.w + 0.14, D.bases.long + 0.14, 0, 2.9])
    for (const z of statuesSide) W.push([e * D.statues, z, 0.72, 0.72, 0, F + 2.9])
    for (const x of statuesBack) W.push([e * x, backRow, 0.72, 0.72, 0, F + 2.9])
    for (const [a, c] of railsSide) W.push([e * D.barrier, (a + c) / 2, 0.2, c - a, 0, F + D.rail])
    W.push([e * (railBack[0] + railBack[1]) / 2, backRail, railBack[1] - railBack[0], 0.2, 0, F + D.rail])
    // side walls, cut by the door and the two recesses
    let z = D.rooms.back
    for (const [c, h] of [[S.z, S.half], ...R.zs.map((q) => [q, R.half]), [38.25, 0]]) { W.push([e * (D.wall + D.out) / 2, (z + c - h) / 2, D.out - D.wall, c - h - z, 0, c === S.z ? 10.9 : 9.4]); z = c + h }
    for (const c of R.zs) { W.push([e * 38.1, c, 1.3, 2 * R.half, 0, F + 0.5], [e * 38.38, c, 0.75, 2 * R.half + 1.1, 0, 6]); for (const k of SIDES) W.push([e * 37.9, c + k * (R.half + 0.27), 1.75, 0.55, 0, 6], [e * 36.45, c + k * 1.6, 0.62, 0.62, F, F + 4.4]) }
    T.push([e * 23.5, D.rooms.back + 0.35, 27, 0.7, 0, 11], [e * 10.4, -31.4, 0.98, 11, 0, 12.4], [e * 23.7, -31.4, 0.8, 11, 0, 11], [e * D.porch.xs[5], -21.5, 0.92, 7.3, 5.8, 8.6])
  }
  T.push([-22.5, -25.42, 27.2, 0.84, 0, 11], [12.15, -25.42, 6.5, 0.84, 0, 11], [27.45, -25.42, 17.3, 0.84, 0, 11], [0, -37.9, 18, 1.7, 0, 13])
  for (const [x, z] of COLS) W.push([x, z, 2 * small, 2 * small, 0, F + D.order])
  for (const [x, z] of BIG) T.push([x, z, 2 * big, 2 * big, 0, F + D.porch.order])
  for (const x of D.dark.xs) G.push([x, D.dark.z, 2 * dark, 2 * dark, 0, D.dark.order])
  for (const k of ['altar', 'nile', 'bull', 'cow']) G.push([D[k].x, D[k].z, D[k].w + (k === 'altar' ? 0 : 0.2), D[k].d + (k === 'altar' ? 0 : 0.2), 0, { altar: 1.6, nile: 2.7, bull: 2.3, cow: 2.2 }[k]])
  G.push([D.fountain.x, D.fountain.z, 4.2, 3.0, 0, 1.4], [D.fountain.x, D.fountain.z, 3.0, 4.2, 0, 1.4])
  for (const [x, z] of D.trees) G.push([x, z, 2.1, 2.1, 0, 0.5], [x, z, 0.6, 0.6, 0, 3])
  for (const [x, z] of lampStands) G.push([x, z, 0.7, 0.7, 0, 2.6])
  for (const [x, z, w, d, h] of Object.values(things)) G.push([x, z, w, d, 0, h])
  for (const [x, z, w, d, h] of Object.values(indoors)) P.push([x, z, w, d, F, F + h])
  for (const [x, z, t, y] of sitters) (y > 1 ? W : G).push([x + Math.sin(t) * 0.15, z + Math.cos(t) * 0.15, 0.8, 0.8, 0, y + 1.4])
  H.push([0, D.hall.rail, 19.8, 0.2, F, F + 1], [0, -35.1, 2 * D.hall.podium[0], 4, F, 7.6], ...SIDES.map((e) => [e * D.hall.stone, -34.6, 1.5, 2.6, F, F + 3.2]), ...inLamps.map(([x, z]) => [x, z, 0.7, 0.7, F, F + 2.7]))
  boxes.shut.push([0, -25.6, 17.8, 0.3, 0, 10.8], [D.plan.door, -25.42, 3.4, 0.4, 0, 6])
}
const outside = [{ piece: 'garden' }, { piece: 'walks' }, { piece: 'front' }], within = [{ piece: 'hall' }, { piece: 'plan' }]
// The wall towards the Forum of Nerva belongs to that model; the gallery borrows it, the city already has it.
export const walls = { nerva: { piece: 'wall-peace', of: 'nerva', x: 0, z: 38.75, yaw: pi, long: 77.5, door: D.nerva.x, half: D.nerva.half, high: D.nerva.high } }
const borrowed = { of: 'nerva', piece: 'wall-peace', x: 0, z: 38.75, yaw: pi }, all = [...outside, borrowed, ...within]
// Few people, and none in a hurry.
const people = [[7.0, 32.6, 2.6], [-3.0, 25.6, 2.6], [-2.1, 24.9, -2.3], [6.4, 13.8, -0.9], [-6.2, 3.4, -1.9], [15.9, 7.2, 0], [-21.1, -9.4, 1.6], [-16.0, 19.4, pi], [1.4, -7.9, pi], [21.3, 31.3, pi], [-20.6, 31.6, 2.9], [32.9, 9.7, -1.6, F], [33.6, -2.6, 1.2, F], [-33.4, 12.2, 1.7, F], [-33.9, 23.8, -1.7, F], [-34.7, 21.4, 0.4, F], [-14.6, -22.6, 1.4, F], [2.7, -29.8, pi, F], [20.5, -29.0, -1.6, F], [15.9, -33.4, -1.2, F], [13.6, -26.7, 1.9, F]]
const seats = [...SIDES.flatMap((e) => D.recess.zs.flatMap((c) => [-2.2, 0, 2.2].map((k) => [e * 37.72, c + k, (-e * pi) / 2, F + 0.5]))), ...D.trees.flatMap(([x, z]) => range(4).map((i) => { const a = (i * pi) / 2 + pi / 4; return [x + Math.sin(a) * 0.95, z + Math.cos(a) * 0.95, a, 0.5] })), ...['A', 'B', 'C', 'D'].flatMap((k) => [-0.6, 0.6].map((u) => [things['bench' + k][0] + u, things['bench' + k][1], pi, 0.5])), ...['E', 'F', 'G', 'H'].flatMap((k) => [-0.6, 0.6].map((u) => { const [x, z] = things['bench' + k]; return [x, z + u, Math.sign(x) * pi / 2, 0.5] }))]
export default {
  r: 54, scale: SCALE,
  // How to set the model in the city: turned by this about the lot's middle, so that +z looks north-west.
  place: { yaw: (-3 * pi) / 4, w: D.w, d: D.d },
  walls,
  // Every way in. at: [x, z] in the model's axes; wide: clear width; sill: height of the threshold; was: where the first inner layout had it.
  ways: [
    { name: 'From the Forum of Nerva', at: [D.nerva.x, 38.75], wide: 3.6, high: 4.6, sill: 0, facing: 'nw', to: 'nerva', basis: 'guessed', was: [6.2, 38.74], why: 'the marble plan shows small doors in this wall; which one is a guess' },
    { name: 'From the Roman Forum and the Sacred Way', at: [38.4, D.side.z], wide: 3.2, high: 4.4, sill: F, facing: 'sw', to: null, basis: 'likely', was: [38.75, -7.75], why: 'an entrance from the Sacred Way at this corner is reported; it opens on the end of the rear walk. Four steps outside, within the lot' },
    { name: 'From the Subura', at: [-38.4, D.side.z], wide: 3.2, high: 4.4, sill: F, facing: 'ne', to: null, basis: 'guessed', was: null, why: 'smaller doors on this side are reported; here the Subura meets the Argiletum' },
  ],
  views: [{ from: [0.6, 0.72, 1], aim: [0, 2, -1], fit: 74, wide: 128 }, { from: [0.02, 0.5, 1], aim: [0, 3, -6], fit: 52, wide: 100 }, { from: [-0.7, 0.55, -1], aim: [0, 4, -8], fit: 78, wide: 120 }, { from: [0, 1, 0.02], aim: [0, 0, 0], fit: 80, wide: 170 }],
  outside: [...outside, borrowed, ...within], people,
  boxes, doors: { garden: [[D.nerva.x, 38]], walks: SIDES.map((e) => [e * 37, D.side.z]), front: [[0, -25], [D.plan.door, -25]] },
  // Where people can sit: [x, z, the way they look, height of the seat].
  seats: seats.filter(([x, z]) => !sitters.some(([a, c]) => hypot(x - a, z - c) < 0.8)),
  floor: (u, v) => height(u, v) ?? 0,
  inside: {
    r: 54, ground: true, put: all, floor: height, people,
    views: [
      { name: 'Coming in from the crowd', at: [3.6, 34.4], look: [-0.6, 4.6, -16], fov: 78 },
      { name: 'Between the roses', at: [15.85, 26.6], look: [12.0, 2.4, -14], fov: 74 },
      { name: 'In the shade of the walk', at: [33.8, 18.6], look: [31.2, 2.8, -12], fov: 78 },
      { name: 'Before Peace', at: [0.4, -26.6], look: [0, 5.4, -36], fov: 84 },
      { name: 'All Rome on one wall', at: [17.2, -31.1], look: [23.3, 5.2, -31.1], fov: 90 },
      { name: 'Close to the marble plan', at: [20.9, -33.6], look: [23.3, 4.4, -30.7], fov: 80 },
      { name: 'From the temple, over the garden', at: [3.4, -16.5], look: [-1.8, 1.9, 22], fov: 80 },
    ],
    entrances: [{ name: 'Forum of Nerva', at: [3.6, 38.4] }, { name: 'Sacred Way', at: [37.4, -22.5] }, { name: 'Subura', at: [-37.4, -22.5] }],
    quests: [
      { name: 'Under the marble plan', at: [21.3, -31.0], why: 'All Rome at your fingertips, every shop and stair. Somebody wants one line on it changed, or wants to know what stands behind a wall.' },
      { name: 'The bench beside Ialysus', at: [36.6, -4.6], why: 'A deep, shady recess with a long seat and a famous picture to stare at: two people can talk here for an hour and nobody wonders why.' },
      { name: 'Between the hedges', at: [15.85, 5], why: 'The hedges reach your waist and the water covers your voice. From here you see everyone who comes in before they see you.' },
      { name: 'The doctors’ corner', at: [-36.6, 22.9], why: 'It is said that doctors and scholars met in and round this place, Galen among them. Come here with an odd wound, a strange powder or a question nobody else can answer.' },
      { name: 'At the feet of Peace', at: [1.6, -30.6], why: 'Citizens left their valuables in this temple because it was thought safe. Something has been handed in that should not have been, or something is missing.' },
      { name: 'Myron’s cow', at: [3.9, 17.0], why: 'So famous that poets wrote verses about her. Everybody in Rome knows where she stands, so this is where you say you will meet.' },
    ],
    light: { day: { hemiI: 1.36, lamp: 0.15, fogNear: 110 }, dusk: { lamp: 1.1, fogNear: 110 } },
  },
}
