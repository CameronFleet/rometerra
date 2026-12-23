// The Basilica of Constantine (begun by Maxentius): all measures, floors, walls to bump into, doors, what to load. Metres. +z is the porch on the Sacred Way (south in reality), +x the vestibule (east), -x the apse with the seated emperor.
// In the city: middle (161.25, 18.75), yaw 2.7227, lot 55 x 35. That is half a turn from plan v3.5.9 (-0.4189): the Sacred Way runs along this side.
const { abs, min, max, floor: fl, hypot, sin, cos, PI: pi } = Math, r2 = (v) => +v.toFixed(2), SIDES = [1, -1]
export const F = 0.8125, R = 0.1625, T = 0.4
export const D = {
  zc: -2.2, // the axis of the nave
  xb: [-21.3, -7.5, 6.3, 20.1], bays: [-14.4, -0.6, 13.2], pitch: 6.9, // the walls between the bays, the middles of the bays, half a bay
  nave: 6.4, pier: 1, aisle: 13.9, recess: 14.1, face: 15.2, west: -22.5, // half widths from the axis
  arch: [5.9, 7], vault: [11.5, 6.3], outer: [5.3, 7], terrace: 13.6, eave: 15.1, ridge: 19.2, win: [3.6, 13.9], // heights over the floor F
  apse: { x: -21.7, r: 4.9, out: 5.7, spring: 6.6 },
  porch: { x: -0.6, half: 5.6, z: 15.4, cols: [-4.9, -1.75, 1.75, 4.9], colZ: 14.85, high: 4.9 },
  hall: { x0: 20.9, x1: 24, out: 24.9, edge: 25.4, top: 6.2, arches: [0, 4, -4, 8, -8, 12, -12], r: 1.3 },
  door: { r: 1.25, spring: 3, front: [0, 3.4, -3.4], nave: [0, 3.4, -3.4], side: 10.15, sideR: 1.6 }, pass: 1.3,
}
const Z = (dz) => D.zc + dz
export const columns = [-20.35, -7.5, 6.3, 19.15].flatMap((x) => SIDES.map((s) => [x, r2(Z(s * 5.45))]))
export const lamps = [[-18.4, r2(Z(3.7))], [-18.4, r2(Z(-3.7))], [9, r2(Z(-11.6))], [17.4, r2(Z(11.6))]]
export const court = { x: -0.6, z: r2(Z(-12.2)), half: 2.6, deep: 1.6 } // the judge's platform
export const stalls = [[-14.4, 14.6], [13.2, 14.6]] // two pedlars of pepper under the great arches
export function height(x, z) {
  const d = z - D.zc, a = abs(d), P = D.porch, H = D.hall, u = x - P.x
  if (abs(x) > 64 || abs(z) > 54) return null
  // the porch, its steps, the middle arch and its three doors
  if (z > 12.9 && z < P.z && abs(u) < P.half - 0.35) return P.cols.some((c) => hypot(u - c, z - P.colZ) < 0.8) ? null : F
  if (z >= P.z && z < P.z + 5 * T && abs(u) < P.half - 0.35) return max(0, F - R * (fl((z - P.z) / T + 1e-6) + 1))
  if (z > 12.25 && z <= 12.9 && abs(u) < 4.6) return F
  if (z > 11.1 && z <= 12.25 && abs(u) < 4.9) return D.door.front.some((c) => abs(u - c) < 0.9) ? F : null
  // the vestibule and its steps
  if (x > 25.4 - 1e-6 && x < H.edge + 5 * T && a < 13.6) return max(0, F - R * (fl((x - H.edge) / T + 1e-6) + 1))
  if (x > 23.6 && x <= H.edge && a < 14) return H.arches.some((c) => abs(d - c) < 0.95) ? F : null
  if (x > 21.25 && x <= 23.6 && a < 14.3) return F
  if (x > 19.65 && x <= 21.25 && a < 13.45) return D.door.nave.some((c) => abs(d - c) < 0.9) || abs(a - D.door.side) < 1.2 ? F : null
  // nave and side rooms
  if (x > D.west - 0.4 && x < 21.25 && a < D.face + 0.35) {
    if (x < -20.2 || a > 13.45 || columns.some(([c, e]) => max(abs(x - c), abs(z - e)) < 1.2) || lamps.some(([c, e]) => hypot(x - c, z - e) < 0.62)) return null
    if (a < D.nave - 0.35) return x < -19.6 && a < 3.1 ? null : F
    if (abs(x - court.x) < court.half + 0.4 && z < court.z + court.deep + 0.35) return null
    if (D.bays.some((c) => abs(x - c) < D.arch[0] - 0.4)) return F
    if (x > 18.6) return abs(a - D.door.side) < 1.2 ? F : null // the side rooms' own doors to the vestibule
    return abs(a - D.door.side) < 0.9 && x > -8.6 && x < 7.4 ? F : null
  }
  if (z > 12.9 && z < P.z + 5 * T + 0.35 && abs(u) < P.half + 0.75 && (z < P.z + 5 * T || abs(u) >= P.half - 0.35)) return null
  if (x > 20 && x < H.edge + 5 * T + 0.35 && a < 15.55 && (x < H.edge + 5 * T || a >= 13.55)) return null
  if (hypot(x - D.apse.x, d) < D.apse.out + 0.35) return null
  if (stalls.some(([c, e]) => abs(x - c) < 1.5 && abs(z - e) < 1.0)) return null
  return 0
}
export const boxes = { outside: [], shut: [], nave: [] }
{
  const o = boxes.outside, i = boxes.nave, zc = D.zc, both = (l, x, d, w, dd, y0, y1) => { for (const s of SIDES) l.push([x, r2(zc + s * d), w, dd, y0, y1]) }, P = D.porch, H = D.hall
  both(o, -1.2, 14.65, 42.6, 1.1, F + 4.3, F + 14); for (const c of [-14.4, 13.2]) both(o, c, 14.2, 13.8, 0.7, 0, F + 7); o.push([-0.6, zc - 14.2, 13.8, 0.7, 0, F + 7]) // outer walls
  for (const [c, w] of [[-5.35, 1.9], [-1.7 - 0.6, 0.9], [1.7 - 0.6, 0.9], [4.15, 1.9]]) o.push([c, 11.8, w, 0.6, 0, F + 7]); for (const x of D.xb) both(o, x, 14.65, 3.2, 1.2, 0, F + 14)
  o.push([-22, zc + 10, 1.2, 10.4, 0, F + 14], [-22, zc - 10, 1.2, 10.4, 0, F + 14], [0, zc, 43, 14, F + 11.5, F + 19]); o.push([-24.4, zc, 6, 9, 0, F + 12]); both(o, 0, 10.6, 43, 8, F + 13, F + 13.8)
  o.push([P.x, 14.2, 11.6, 2.6, F + P.high, F + 7]); for (const c of P.cols) o.push([P.x + c, P.colZ, 0.8, 0.8, 0, F + P.high]); for (const s of SIDES) o.push([P.x + s * (P.half + 0.2), 15.2, 0.6, 4.4, 0, F + 0.1])
  o.push([22.9, zc, 4.2, 30.4, F + 4.4, F + H.top + 0.6]); both(o, 22.9, 14.9, 4, 0.6, 0, F + 6); for (const c of [2, 6, 10, 13.9]) both(o, 24.45, c, 0.9, c > 13 ? 1.3 : 1.4, 0, F + 5)
  for (const [c, w] of [[1.7, 0.9], [6.6, 3.9], [13.2, 2.9]]) both(o, 20.5, c, 0.8, w, 0, F + 13.6)
  for (const [x, z] of stalls) o.push([x, z, 2.2, 1.2, 0, 1])
  boxes.shut.push([P.x, 11.8, 9.4, 0.6, 0, F + 5], [20.5, zc, 0.8, 9.4, 0, F + 5]); both(boxes.shut, 20.5, 10.15, 0.8, 3.3, 0, F + 5)
  for (const x of [-7.5, 6.3]) { both(i, x, 7.6, 2, 2.4, 0, F + 13); both(i, x, 12.7, 2, 2.5, 0, F + 13); both(i, x, 10.15, 2, 2.7, F + 4.3, F + 13) } both(i, -20.8, 10.2, 1, 7.6, 0, F + 13)
  for (const [x, z] of columns) i.push([x, z, 1.5, 1.5, 0, F + 11.5]); i.push([-23.2, zc, 5, 5, 0, F + 8], [court.x, court.z, 2 * court.half, 2 * court.deep, 0, F + 0.7]); for (const [x, z] of lamps) i.push([x, z, 0.5, 0.5, 0, F + 2.6])
}
export const ways = [
  { name: 'The porch on the Sacred Way', at: [-0.6, 17.4], wide: 3.5, high: 4.9, sill: 0, facing: 'sacred way', basis: 'known', why: 'porch, four columns and steps in the middle of this side; the form of the gable is ours' },
  { name: 'The vestibule, the old front', at: [27.4, -2.2], wide: 2.6, high: 4.2, sill: 0, facing: 'forum', basis: 'known', why: 'steps and an open corridor across the whole end, with three openings to the nave and one to each side' },
]
// What to load, by where the player stands. Inside, or within 12 m of the porch or the vestibule: `nave` near and `shut` left out. Otherwise the outside near and the doors closed. Further than `change` everything is far.
// Keep `shut` drawn and boxes.shut solid until `nave` has arrived.
export const within = (x, z) => x > -22 && x < 21.3 && abs(z - D.zc) < 14.2
export function load(x, z) {
  const door = min(hypot(max(0, abs(x + 0.6) - 5), max(0, z - 12)), hypot(max(0, x - 25), max(0, abs(z - D.zc) - 13)) + (x < 20 ? 99 : 0)) + (z < 11 && x < 20 ? 99 : 0)
  return within(x, z) || door < 12 ? { outside: 'near', nave: 'near' } : { outside: 'near', shut: 'near' }
}
const piece = (n) => n.map((q) => ({ piece: q }))
export const draw = { change: 90, far: { outside: 'far' }, waiting: { outside: 'near', shut: 'near' }, load, doors: { shut: 'the three doors behind the porch and the five doors of the vestibule, in bronze' } }
const people = [[1.6, 13.9, 0.4, F], [-9.4, 15.6, 1.2, 0], [22.4, -6.6, 1.4, F], [-14.8, 16.6, pi, 0], [-13.6, -0.6, -pi / 2, F], [4, 1.6, -2.2, F], [-3.4, -9.6, 2.6, F], [1.4, -9.2, pi, F], [12.4, 7.6, 0.6, F], [14.8, -12.6, -0.4, F]]
const yaw = 2.7227, local = ([x, y, z]) => { const c = cos(yaw), s = sin(yaw); return [r2(x * c - z * s), y, r2(x * s + z * c)] }
export const SUN = local([-86, 142, 65])
export default {
  r: 32, size: D, ways, draw, boxes, place: { x: 161.25, z: 18.75, yaw, w: 55, d: 35 },
  views: [{ from: [0.55, 0.42, 1], aim: [0, 7, 0], fit: 60, wide: 84 }, { from: [-0.7, 0.5, -1], aim: [0, 7, 0], fit: 60, wide: 84 }, { from: [0.12, 0.16, 1], aim: [0, 8, 0], fit: 46, wide: 62 }, { from: [1, 0.3, 0.3], aim: [4, 7, 0], fit: 46, wide: 62 }, { from: [0, 1, 0.02], aim: [0, 0, 0], fit: 62, wide: 84 }],
  outside: piece(['outside', 'shut']), people, signs: {}, doors: { outside: [[-0.6, 17.4], [27.4, -2.2]] }, floor: (u, v) => height(u, v) ?? 0,
  inside: {
    r: 40, ground: true, put: piece(['outside', 'nave']), floor: height, people,
    views: [
      { name: 'The emperor at the end of the nave', at: [7.6, -1.4], look: [-22, 7.4, -2.2], fov: 84 },
      { name: 'Under three great vaults', at: [-16.6, -6.4], look: [6, 9.4, 2.6], fov: 94 },
      { name: 'Eight-sided coffers', at: [-14.4, -3.2], look: [-14.4, 11.6, -14], fov: 90 },
      { name: 'At his feet', at: [-15.8, 0.4], look: [-23, 6.6, -2.2], fov: 84 },
      { name: 'Out to the Sacred Way', at: [-0.6, -6.4], look: [-0.6, 5, 12], fov: 88 },
      { name: 'Three giant arches', at: [-9, 34], look: [0.6, 8.6, 6], fov: 78 },
    ],
    entrances: [{ name: ways[0].name, at: [-0.6, 18.4] }, { name: ways[1].name, at: [28.4, -2.2] }],
    quests: [
      { name: 'The stone foot', at: [-18.2, -1.2], why: 'His foot is as long as you are tall. Every petitioner lays a wax tablet by it. One of them is not a petition.' },
      { name: 'Court is sitting', at: [-0.6, -9.4], why: 'The city prefect judges here. The witness swears he saw nothing, and he swears it a little too early.' },
      { name: 'Pepper under the arch', at: [-12.3, 15.9], why: 'Before this hall, pepper stores stood here. Somebody still sells from the old stock, and nobody asks how he gets in.' },
    ],
    sun: { patch: 'sunlight', shaft: 'shafts', when: ['day'], at: [0, 2], radius: 24 },
    light: { day: { hemiI: 1.42, hemiGround: 0xf0dcc4, lamp: 0.24, sunFrom: SUN, fogNear: 120, fogFar: 380 }, dusk: { lamp: 1.1, fogNear: 120, fogFar: 360, sunFrom: local([-160, 40, 60]) }, night: { lamp: 1.2, hemiI: 1.1, fogNear: 120, fogFar: 360, sunFrom: local([90, 130, 70]) } },
  },
}
