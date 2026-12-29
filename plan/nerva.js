// The Forum of Nerva: its measures (the model reads them from here too), the shared walls and their doors, where you can walk, what is solid, viewpoints and quest spots.
// Real measures in metres, times one scale. Steps, doors and lamps stay the size of people.
// Axes: +z south-west (the way the temple looks, towards the Roman Forum), -z north-east (the Subura), -x north-west (Augustus), +x south-east (the Temple of Peace).
export const SCALE = 0.75
const s = (real) => real * SCALE, { abs, hypot, sqrt, sin, cos, atan2, asin, max, min, PI: pi } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i)
export const D = {
  w: 33.75, d: 90, X: 16.875, Z: 45, // the lot: the shared walls stand on its long edges, half in and half out
  step: 0.17, tread: 0.34, run: 0.32,
  // the columns along the walls: `face` is the marble in front of the shared wall, `col` the columns' line, `strip` the edge of the step they stand on
  face: 16.315, col: 14.6, strip: 13.78, bay: 4.8, first: 38.55, bays: 13, order: s(10.05), thick: s(1.08), beam: 1.8, attic: s(4.4), shared: 14,
  // the bent end walls: inner face as part of a circle, middle at z, radius r
  end: { z: 43.55, r: 86.5, thick: 0.96, mid: { u: 0, half: 2.3, spring: 4.2 }, side: { u: 9.8, half: 1.75, spring: 4.0 }, cols: [3.6, 7.2, 12.4] },
  wing: { z: -26.7, r: 86.5, thick: 1, arch: { u: 11.95, half: 1.95, spring: 4.0 }, cols: [9.15, 14.75], from: 6.95 },
  // temple of Minerva
  pod: s(3), side: 7.7, front: -15.6, steps: 13, stair: 6.5, cheek: -12.7, row: -16.95, gap: 2.7, across: [1.8, 4.275, 6.75], // the middle gap is a third wider than the rest: the way in
  height: 10.6, beams: 2.1, slope: 0.42,
  cella: 7.0, cellaIn: 6.3, cellaFront: -24.9, cellaDoor: -25.8, cellaBack: -34.1, back: -34.9, door: 1.5, doorHigh: 6.0, recess: 2.5, recessDeep: 1.7, room: 9.4, inner: { x: 5.72, first: -26.55, gap: 1.42, n: 6, h: 5.2, r: 0.23 }, // two rows of six columns along the room
  altar: { x: 0, z: -8.4, w: 2.4, d: 1.5, h: 1.35 },
  // behind the temple: the hall with the bookseller, and the horseshoe court open to the Subura
  hall: { x0: 7.95, z0: -27.7, z1: -41.95, high: 7.0 },
  shoe: { x: 6.6, z: -42.5, r: 6.4, thick: 0.8, arch: 1.25, spring: 3.05, at: [-72, -36, 0, 36, 72], open: [36, 72], high: 10.9 },
  pier: 14.7, // square piers close the corners of the south-west front, from here outwards
  posts: [1.5, 4.05, 6.6, 9.15, 11.7],
}
export const colZ = (i) => D.first - D.bay * i
export const templeCols = [...[-1, 1].flatMap((e) => D.across.map((x) => [e * x, D.row, 1])), ...[-1, 1].flatMap((e) => [1, 2].map((i) => [e * D.across[2], D.row - i * D.gap, 0]))]
// The walls shared with the neighbours: one piece each, 1 m thick, centred on the lot's edge. x, z: the middle of the piece; yaw turns its own +z side; doors [along, half width, height], thresholds on the ground.
// `augustus` is drawn by the Forum of Augustus (its piece wall-nerva); it is listed here only so that columns, floor and door agree with it.
export const walls = {
  augustus: { piece: 'wall-nerva', of: 'augustus', x: -D.X, z: 6.25, yaw: -pi / 2, long: 77.5, door: 21.755, half: 1.6, high: 4.4 },
  peace: { piece: 'wall-peace', x: D.X, z: 3.75, yaw: pi / 2, long: 77.5, doors: [[3.75 - 7.35, 1.8, 4.6]], door: 7.35, half: 1.8, high: 4.6 },
}
export const endZ = (x, out = 0) => D.end.z - D.end.r + sqrt((D.end.r + out) ** 2 - x * x) // the south-west wall: inner face, or `out` behind it
export const wingZ = (x, out = 0) => D.wing.z + D.wing.r - sqrt((D.wing.r + out) ** 2 - x * x)
export const endCol = (u) => { const a = u / D.end.r, q = D.end.r - (D.face - D.col); return [q * sin(a), D.end.z - D.end.r + q * cos(a)] }
export const wingCol = (u) => { const a = u / D.wing.r, q = D.wing.r - (D.face - D.col); return [q * sin(a), D.wing.z + D.wing.r - q * cos(a)] }
// What stands about on the floor: [name, x, z, width, depth, height]
export const things = {
  wool: [12.55, 26.6, 1.3, 2.7, 1.0], loom: [-12.5, -7.0, 1.5, 2.2, 2.4], scribe: [-12.6, 10.0, 0.8, 1.1, 1.0], cobbler: [12.5, -11.8, 0.8, 1.6, 0.6], litter: [9.9, 2.4, 1.5, 3.1, 2.2], shoes: [-12.55, 31.4, 0.8, 2.2, 0.6],
  books: [15.45, -31.2, 1.7, 6.4, 3.4], counter: [13.55, -31.2, 0.7, 3.4, 1.1], bench: [8.6, -31, 0.6, 2.6, 0.5], rolls: [14.95, -27.7, 1.5, 0.75, 0.9],
}
const inside = ([x, z, w, d], a, c, more = 0.28) => abs(a - x) < w / 2 + more && abs(c - z) < d / 2 + more
const COLS = [...[-1, 1].flatMap((e) => range(D.bays).map((i) => [e * D.col, colZ(i)])), ...[-1, 1].flatMap((e) => [...D.end.cols.map((u) => endCol(e * u)), ...D.wing.cols.map((u) => wingCol(e * u))])]
const foot = D.thick / 2 * 1.36, onStrip = 2 * D.bays
export const lampStands = [[-7.1, -9.7], [7.1, -9.7]]
// The floor's height at (x, z), or null where nobody can stand. One height for each spot.
export function height(x, z) {
  const ax = abs(x), S = D.shoe
  // ---- beyond the ends
  if (z > endZ(x) - 0.34) {
    if (ax > 17.8 || (ax > D.pier - 0.32 && z < 45.42)) return null
    if (z > endZ(x, D.end.thick) + 0.4) return z < 46.7 ? 0 : null // the back of the Basilica Aemilia
    const u = D.end.r * asin(x / D.end.r)
    return abs(u) < D.end.mid.half - 0.32 || abs(abs(u) - D.end.side.u) < D.end.side.half - 0.32 ? 0 : null
  }
  if (z < -45.5) return ax < 24 && z > -56 ? 0 : null
  // ---- the doors in the long walls
  if (ax > D.face - 0.38) { const w = x < 0 ? walls.augustus : walls.peace; return abs(z - w.door) < w.half - 0.3 && ax < 20.5 ? 0 : null }
  // ---- the horseshoe court and the hall
  if (z < -44.0 || (z < D.wing.z - D.wing.thick + 1 && x > -1 && z < wingZ(x) - 0.4)) {
    const dx = x - S.x, dz = z - S.z, q = hypot(dx, dz)
    if (z <= S.z ? abs(dx) < S.r - 0.4 : q < S.r - 0.44) return D.posts.some((p) => hypot(x - p, z + 44.55) < 0.55) ? null : 0
    if (z > S.z && q < S.r + S.thick + 0.32) { const a = atan2(dx, dz); return S.open.some((t) => abs(q * sin(a - (t * pi) / 180)) < S.arch - 0.3) ? 0 : null }
    if (z < D.hall.z1 + (x > 14.1 ? 0.9 : 0.4) || x < D.hall.x0 + 0.36) return z < -34 || x < D.side - 0.2 ? temple(x, z) ?? null : null
    if (z < wingZ(x, D.wing.thick) - 0.34) return ['books', 'counter', 'bench', 'rolls'].some((k) => inside(things[k], x, z)) ? null : 0
    return abs(x - D.wing.arch.u) < D.wing.arch.half - 0.32 ? 0 : null
  }
  if (z < wingZ(x) + 0.42 && ax > D.side) return x > 0 && abs(x - D.wing.arch.u) < D.wing.arch.half - 0.32 ? 0 : null
  const t = temple(x, z)
  if (t !== undefined) return t
  // ---- the square
  if (COLS.some(([a, c]) => abs(x - a) < foot + 0.28 && abs(z - c) < foot + 0.28)) return null
  for (const [i, [a, c]] of COLS.entries()) if (i >= onStrip && abs(x - a) < 1 && abs(z - c) < 1) return null // the stone blocks under the end columns
  if (lampStands.some(([a, c]) => hypot(x - a, z - c) < 0.72)) return null
  if (inside([D.altar.x, D.altar.z, D.altar.w + 0.24, D.altar.d + 0.24], x, z)) return null
  if (['wool', 'loom', 'scribe', 'cobbler', 'litter', 'shoes'].some((k) => inside(things[k], x, z))) return null
  if (ax > D.strip) { const w = x < 0 ? walls.augustus : walls.peace; return abs(z - w.door) < 1.8 ? 0 : D.step }
  return 0
}
function temple(x, z) { // undefined: not on the temple's ground
  const ax = abs(x), P = D.pod, foot = D.front + D.run * D.steps
  if (ax > D.side + 0.4 || z > foot + 0.05) return undefined
  if (z > D.front) {
    if (ax > D.stair + 0.3) return z > D.cheek + 0.62 ? undefined : z < D.cheek - 0.3 && z < -13.9 && ax < D.side - 0.3 ? P : null
    if (ax > D.stair - 0.3) return z > D.cheek + 0.62 ? undefined : null
    return max(0, P * (1 - (Math.floor((z - D.front) / D.run) + 1) / D.steps))
  }
  if (ax > D.side - 0.3 || z < D.back) return null
  if (templeCols.some(([a, c]) => abs(x - a) < 0.74 + 0.24 && abs(z - c) < 0.74 + 0.24)) return null
  if (z > D.cellaFront + 0.5) return [-1, 1].some((e) => hypot(x - e * 2.95, z - D.cellaFront - 0.85) < 0.7) ? null : P
  if (z > D.cellaDoor - 0.34) return z > D.cellaFront + 0.1 && ax > D.door - 0.32 ? null : ax < D.door - 0.32 ? P : null
  if (ax > D.inner.x - 0.62 || z < D.cellaBack + 0.4) return null
  if (ax > D.door - 0.55 && ax < D.door + 0.62 && z > D.cellaDoor - 1.75) return null // the open leaves
  if (z < -31.35 && ax < 2.6) return null // the statue's base and the table before it
  if (inside([-4.2, -29.4, 1.0, 2.4], x, z) || inside([4.4, -29.4, 0.8, 3.0], x, z)) return null // the loom, the shelves of offerings
  if ([-1, 1].some((e) => hypot(x - e * 3.35, z + 32.4) < 0.7)) return null
  return P
}
// Solid parts: [u, v, width, depth, from, to, turn].
const W = walls, boxes = { colonnade: [], temple: [], ends: [], halls: [], cella: [], 'wall-peace': [] }
{
  const { colonnade: C, temple: T, ends: E, halls: H, cella: I } = boxes, f = 2 * foot, top = D.step + D.order
  for (const [i, [x, z]] of COLS.entries()) (i < onStrip ? C : E).push(i < onStrip ? [x, z, f, f, 0, top] : [x, z, 1.3, 1.3, 0, top])
  for (const [e, d] of [[-1, W.augustus], [1, W.peace]]) { // the marble along each wall, open at the door
    for (const [a, c] of [[-24.9, d.door - d.half], [d.door + d.half, 42.1]]) C.push([e * (D.face + 0.08), (a + c) / 2, 0.2, c - a, 0.2, 12.8])
    C.push([e * (D.face + 0.08), d.door, 0.2, 2 * d.half, 5, 12.8])
  }
  for (const k of ['wool', 'loom', 'scribe', 'cobbler', 'litter', 'shoes']) { const [x, z, w, d, h] = things[k]; C.push([x, z, w, d, 0, h]) }
  for (const [x, z] of lampStands) C.push([x, z, 0.7, 0.7, 0, 2.6])
  for (const [x, z] of templeCols) T.push([x, z, 1.48, 1.48, D.pod, D.pod + D.height])
  for (const e of [-1, 1]) {
    T.push([e * (D.stair + D.side) / 2, (D.front + D.cheek) / 2, D.side - D.stair, D.cheek - D.front, 0, D.pod], [e * (D.cella + D.cellaIn) / 2, (D.cellaFront + D.back) / 2, D.cella - D.cellaIn, D.cellaFront - D.back, D.pod, 15], [e * (D.door + D.cella) / 2, (D.cellaFront + D.cellaDoor) / 2, D.cella - D.door, D.cellaFront - D.cellaDoor, D.pod, 15], [e * 2.95, D.cellaFront + 0.85, 0.7, 0.7, D.pod, D.pod + 3])
    I.push([e * 3.35, -32.4, 0.7, 0.7, D.pod, D.pod + 2.7])
  }
  for (const e of [-1, 1]) { for (const i of range(D.inner.n)) I.push([e * D.inner.x, D.inner.first - i * D.inner.gap, 0.62, 0.62, D.pod, D.pod + D.inner.h]); E.push([e * (D.pier + 17.42) / 2, 43.9, 17.42 - D.pier, 2.3, 0, 14.3]) }
  T.push([0, (D.front + D.back) / 2, 2 * D.side, D.front - D.back, 0, D.pod - 0.03], [0, (D.back + D.cellaBack) / 2, 2 * D.cella, 0.8, D.pod, 15], [D.altar.x, D.altar.z, D.altar.w, D.altar.d, 0, D.altar.h])
  I.push([0, -33.1, 4.6, 3.2, D.pod, D.pod + 1.4], [-4.2, -29.4, 1.0, 2.4, D.pod, D.pod + 2.7], [4.4, -29.4, 0.8, 3.0, D.pod, D.pod + 2.4])
  const arc = (c, r, sign, a, b, from, to) => { const n = max(1, Math.round((b - a) / 3)); for (let i = 0; i < n; i++) { const u = a + ((i + 0.5) * (b - a)) / n, t = u / r; E.push([r * sin(t), c + sign * r * cos(t), (b - a) / n + 0.05, D.end.thick, from, to, sign * t]) } }
  const e = D.end, w = D.wing, ce = e.z - e.r, cw = w.z + w.r
  for (const [a, b] of [[-17.3, -e.side.u - e.side.half], [-e.side.u + e.side.half, -e.mid.half], [e.mid.half, e.side.u - e.side.half], [e.side.u + e.side.half, 17.3]]) arc(ce, e.r + e.thick / 2, 1, a, b, 0, D.shared)
  for (const [a, b] of [[-16.4, -w.from], [w.from, w.arch.u - w.arch.half], [w.arch.u + w.arch.half, 16.4]]) arc(cw, w.r + w.thick / 2, -1, a, b, 0, D.shared)
  const S = D.shoe, rad = pi / 180, wide = S.arch / (S.r + S.thick / 2), gaps = S.open.map((t) => [t * rad - wide, t * rad + wide])
  for (const [a, b] of [[-pi / 2, gaps[0][0]], [gaps[0][1], gaps[1][0]], [gaps[1][1], pi / 2]]) { const n = Math.ceil((b - a) / 0.3), r = S.r + S.thick / 2; for (let i = 0; i < n; i++) { const t = a + ((i + 0.5) * (b - a)) / n; E.push([S.x + r * sin(t), S.z + r * cos(t), ((b - a) / n) * r + 0.05, S.thick, 0, S.high, t]) } }
  for (const k of [-1, 1]) E.push([S.x + k * (S.r + S.thick / 2), (S.z - D.Z) / 2, S.thick, D.Z + S.z, 0, S.high])
  E.push([(-17.375 + S.x - S.r) / 2, -44.6, S.x - S.r + 17.375, 0.8, 0, 9.4], [(17.375 + S.x + S.r) / 2, -44.6, 17.375 - S.x - S.r, 0.8, 0, S.high], [D.X, -40, 1, 10, 0, D.shared], [-D.X, -38.75, 1, 12.5, 0, D.shared])
  for (const p of D.posts) E.push([p, -44.55, 0.5, 0.5, 0, 0.95])
  for (const k of ['books', 'counter', 'bench', 'rolls']) { const [x, z, a, b, h] = things[k]; H.push([x, z, a, b, 0, h]) }
  H.push([15.2, D.hall.z1 - 0.2, 2.8, 0.4, 0, 7], [D.hall.x0 - 0.12, -31.5, 0.24, 7.6, 0, 7])
  const p = W.peace; let u = -p.long / 2
  for (const [c, h] of [...p.doors, [p.long / 2, 0]]) { boxes[p.piece].push([(u + c - h) / 2, 0, c - h - u, 1, 0, D.shared]); u = c + h }
}
const outside = [{ piece: 'colonnade' }, { piece: 'temple' }, { piece: 'ends' }, { piece: 'wall-peace', x: W.peace.x, z: W.peace.z, yaw: W.peace.yaw }]
// The wall towards the Forum of Augustus belongs to that model; the gallery borrows it, the city already has it.
const borrowed = { of: 'augustus', piece: 'wall-nerva', x: W.augustus.x, z: W.augustus.z, yaw: pi / 2 }
const within = [{ piece: 'halls' }, { piece: 'cella' }], all = [...outside, borrowed, ...within]
// The city's foot traffic: two streams past each other, between the arches and the way beside the temple.
const people = [[-3.4, 38.6, pi], [-1.9, 34.6, 0.1], [2.3, 33.2, pi - 0.1], [3.5, 32.6, pi - 0.15], [-2.4, 30.4, 0], [-10.2, 38.2, 2.7], [0.9, 26.4, pi], [-3.4, 24.6, 0.15], [-4.4, 25.3, 0.1], [3.9, 20.2, pi - 0.1], [-13.2, 21.7, 1.5], [-1.2, 17.6, 0.05], [2.6, 13.4, pi - 0.15], [5.6, 9.0, 2.7], [-5.0, 9.6, 0.4], [-2.6, 5.6, 0.1], [6.2, -2.3, pi - 0.4], [7.4, -3.4, pi - 0.4], [-0.9, -3.2, 0], [9.2, -5.8, pi - 0.2], [10.2, -17.4, 0.1], [12.9, -20.4, pi], [10.9, -23.6, 0], [9.3, -34.0, 0.5], [10.4, -36.4, 0.4],
  [11.35, 26.7, 1.6], [13.35, 28.3, -2.2, 0], [-11.2, 10.1, -1.6], [-13.3, 9.9, 1.5], [11.1, -11.7, 1.6], [-11.0, -6.6, -1.7], [8.5, 4.9, 2.9], [-5.4, -15.0, 0.3, 1.9], [3.1, -21.4, -0.4, D.pod], [-13.0, 33.2, 2.4], [12.5, -32.5, 1.6], [14.2, -30.6, -1.5], [5.4, -40.4, 0.7], [8.4, -47.4, 0.3], [3.2, -49.2, 0.6]]
export default {
  r: 56, scale: SCALE,
  // How to set the model in the city: turned by this about the lot's middle (the map's 90 x 33.75 has its width along the north-east axis; here that is the depth).
  place: { yaw: -pi / 4, w: D.w, d: D.d },
  walls,
  // Every way in. at: [x, z] in the model's axes; wide: clear width; sill: height of the threshold; was: where the first inner layout had it.
  ways: [
    { name: 'From the Roman Forum, middle arch', at: [0, 44.0], wide: 4.6, high: 6.5, sill: 0, facing: 'sw', to: null, basis: 'likely', was: [0, 45] },
    { name: 'From the Roman Forum, side arches', at: [9.8, 43.5], wide: 3.5, high: 5.75, sill: 0, facing: 'sw', to: null, basis: 'likely', was: null, why: 'its twin stands at [-9.8, 43.5]' },
    { name: 'From the Subura, through the horseshoe court', at: [6.6, -45], wide: 12.8, high: 10.9, sill: 0, facing: 'ne', to: null, basis: 'known', was: [10.1, -45], why: 'the court behind the temple is on the marble plan' },
    { name: 'From the Forum of Augustus', at: [-16.875, 21.755], wide: 3.2, high: 4.4, sill: 0, facing: 'nw', to: 'augustus', basis: 'likely', was: null },
    { name: 'From the Temple of Peace', at: [16.875, 7.35], wide: 3.6, high: 4.6, sill: 0, facing: 'se', to: 'peace', basis: 'guessed', was: [16.9, 0], why: 'the first layout had this door in two places, 10 m apart (z 0 here, z 9.95 in the plan of Peace); it has to fall between two columns' },
  ],
  views: [{ from: [0.6, 0.72, 1], aim: [0, 4, 0], fit: 62, wide: 112 }, { from: [0.02, 0.5, 1], aim: [0, 5, -6], fit: 38, wide: 88 }, { from: [0.42, 0.45, -1], aim: [2, 5, -28], fit: 48, wide: 84 }, { from: [0, 1, 0.02], aim: [0, 0, 0], fit: 60, wide: 170 }],
  outside: [...outside, borrowed, ...within], people,
  boxes, doors: { temple: [[0, D.cellaFront]], ends: [[0, 44], [6.6, -45]], 'wall-peace': [[3.75 - 7.35, 0]] },
  floor: (u, v) => height(u, v) ?? 0,
  // the words of the lost dedication, copied before 1606, without the emperor's offices and the title Germanicus, which he only took during AD 97
  signs: { temple: [{ text: 'IMP · NERVA · CAESAR · AVGVSTVS', x: 0, y: D.pod + D.height + 1.07, z: D.row + 0.62, w: 11.6, h: 0.72, ink: '#7a4a1c' }, { text: 'AEDEM · MINERVAE · FECIT', x: 0, y: D.pod + D.height + 0.43, z: D.row + 0.62, w: 7.4, h: 0.5, ink: '#7a4a1c' }] },
  inside: {
    r: 56, ground: true, put: all, floor: height, people,
    views: [
      { name: 'Coming in from the Roman Forum', at: [2.2, 41.2], look: [-0.6, 9.4, -16], fov: 80 },
      { name: 'Arachne and the goddess', at: [3.2, -6.9], look: [16, 9.4, -7.05], fov: 46 },
      { name: 'The passage beside the temple', at: [11.2, -13.4], look: [11.9, 5.6, -28], fov: 80 },
      { name: 'Secundus sells books', at: [9.4, -28.6], look: [14.8, 2.0, -33.2], fov: 80 },
      { name: 'Before Minerva', at: [0.5, -27.4], look: [0, 6.4, -34], fov: 86 },
      { name: 'From the temple steps', at: [-3.4, -13.8], look: [2.5, 4.6, 30], fov: 84 },
    ],
    entrances: [{ name: 'Middle arch, Roman Forum', at: [0, 44] }, { name: 'North arch, Roman Forum', at: [-9.8, 43.4] }, { name: 'South arch, Roman Forum', at: [9.8, 43.4] }, { name: 'Horseshoe court, Subura', at: [5.3, -45] }, { name: 'Forum of Augustus', at: [-16.8, 21.7] }, { name: 'Temple of Peace', at: [16.8, 7.4] }],
    quests: [
      { name: 'Under Arachne', at: [11.6, -4.4], why: 'The goddess strikes the girl who wove better than she did: a story to read off the wall, picture by picture, and a warning to whoever is showing off.' },
      { name: 'In the shade of the columns', at: [-14.5, 2.55], why: 'One step up, between two columns: out of the crowd, half hidden, with the whole passage in view. A good place to wait for somebody who must come this way.' },
      { name: 'Secundus’s books', at: [12.6, -30.4], why: 'Martial tells his readers to buy his poems from Secundus, behind Peace and the forum of Pallas. A shop where people read, wait and talk.' },
      { name: 'Under the arch to the Subura', at: [11.9, -26.4], why: 'Everybody who goes between the Subura and the Roman Forum on foot passes through here: the best place in Rome to meet, to follow or to pick a pocket.' },
      { name: 'Minerva’s table', at: [0, -30.6], why: 'Weavers, dyers, cobblers and teachers prayed to her at her March festival. Somebody has left something among the offerings.' },
      { name: 'The locked door', at: [-11.9, -24.1], why: 'It matches the arch on the other side, but it is always shut. The priests keep the temple’s wool and lamps behind it, they say.' },
    ],
    light: { day: { hemiI: 1.36, lamp: 0.2, fogNear: 110 }, dusk: { lamp: 1.1, fogNear: 110 } },
  },
}
