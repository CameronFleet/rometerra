// The House of the Griffins on the Palatine, January 49 BC: its measures (the model reads them from here too), ways in, where you can walk, what is solid, viewpoints and quest spots.
// From the city to the model: the lot in plan/palatine/outline.json is 24 x 30, middle (85.54, 261.85), turned -2.094, floor at 26. With dx, dz from that middle, c = cos(-2.094), s = sin(-2.094):
//   x = dx * c - dz * s,   z = dx * s + dz * c.
// So the door (72.55, 254.36) is at (0, +15): the front looks to +z, to the hilltop street. Catulus' house stands off the left side (-x), 7 m away. The garden path passes beyond the back and the right side.
// THE LOWER ROOMS LIE UNDER THE GROUND: their floor is 2.6 m below it. `pit` is the hole they need in the terrain. Nothing above them can be walked on: the upper storey there is only to look at.
const { abs, max, min, PI: pi } = Math, SIDES = [1, -1]
const range = (n) => Array.from({ length: n }, (_, i) => i)
const step = 0.1625, F = 2 * step, L = -16 * step
export const D = {
  w: 24, d: 30, X: 11.5, Z: 14.4, F, L, step, in: 0.34, // F: the upper floor; L: the lower one; X, Z: the outer faces of the walls. The eaves stay inside the lot
  porch: { x: 1.9, z: 12.8, top: 4.1 },
  hall: { x: 5.4, z0: 1.6, z1: 12.4, top: 4.6, open: [-1.4, 1.4, 5.7, 8.5], pool: [-1.05, 1.05, 6.05, 8.15], ridge: 6.3 },
  kitchen: { x0: -11.1, x1: -5.8, z0: 1.6, z1: 7.4, top: 3.6 },
  head: { x0: 7.4, x1: 11.1, z0: 9.3, z1: 12.4, top: 3.5 }, // the head of the stair
  stair: { x0: 7.4, x1: 11.1, z: 9.3, way: -1, n: 18, tread: 0.4, land: 1.0 }, // from the hall floor down to the lower rooms
  back: { x0: 7.6, x1: 11.1, z: -11.4, way: 1, n: 16, tread: 0.4, land: 1.0 }, // and up again to the garden path; both are given from their top end
  // the lower rooms. The letters are those of the plan drawn in 1965; sizes about one and a half times the real ones. h: wall up to the vault; rise: the vault
  foot: { x0: 7.4, x1: 11.1, z0: -3.4, z1: 1.1, h: 3.4 }, // F
  lamps: { x0: 2.0, x1: 6.8, z0: -3.4, z1: 0.7, h: 3.5 }, // E
  griffins: { x0: -11.1, x1: 1.4, z0: -3.4, z1: 0.7, h: 3.2, rise: 2.05 }, // A, room III
  columns: { x0: -11.1, x1: 1.4, z0: -8.2, z1: -4.0, h: 3.4, rise: 1.75, pier: -8.35 }, // B, room II
  yellow: { x0: -11.1, x1: 1.4, z0: -13.8, z1: -8.8, h: 3.2, rise: 1.8 }, // C
  cubes: { x0: 2.0, x1: 6.8, z0: -10.6, z1: -4.0, h: 3.6 }, // D, room IV
  pass: { x0: 2.0, x1: 6.8, z0: -13.8, z1: -11.1, h: 2.9 },
}
const { porch, hall: H, kitchen: K, head: U, stair: S, back: B } = D, lower = ['foot', 'lamps', 'griffins', 'columns', 'yellow', 'cubes', 'pass']
// Openings a person walks through. on: the axis the wall looks along; at: the wall's middle; c: the opening's middle; w: width; top: height over the floor y; half: half the wall's thickness; out: through the outer wall
export const gaps = {
  front: { on: 'z', at: 12.6, c: 0, w: 2.6, top: 3.3, y: F, half: 0.2 },
  kitchen: { on: 'x', at: -5.6, c: 3.6, w: 2.4, top: 2.7, y: F, half: 0.2 }, side: { on: 'x', at: -11.3, c: 4.6, w: 2.7, top: 2.6, y: F, half: 0.2, out: 1 },
  down: { on: 'x', at: 5.6, c: 10.85, w: 2.7, top: 2.9, y: F, half: 0.2 }, down2: { on: 'x', at: 7.2, c: 10.85, w: 2.7, top: 2.9, y: F, half: 0.2 },
  footE: { on: 'x', at: 7.1, c: -1.35, w: 2.5, top: 2.5, y: L, half: 0.3 }, lampsA: { on: 'x', at: 1.7, c: -1.35, w: 2.5, top: 2.5, y: L, half: 0.3 },
  griffinsB: { on: 'z', at: -3.7, c: -6.7, w: 2.5, top: 2.5, y: L, half: 0.3 }, columnsC: { on: 'z', at: -8.5, c: -9.8, w: 2.5, top: 2.5, y: L, half: 0.3 },
  lampsD: { on: 'z', at: -3.7, c: 5.4, w: 2.5, top: 2.5, y: L, half: 0.3 }, cubesP: { on: 'z', at: -10.85, c: 3.4, w: 2.5, top: 2.5, y: L, half: 0.25 }, yellowP: { on: 'x', at: 1.7, c: -12.45, w: 2.5, top: 2.5, y: L, half: 0.3 },
  footB: { on: 'z', at: -3.7, c: 9.35, w: 2.6, top: 2.6, y: L, half: 0.3 }, garden: { on: 'z', at: -14.1, c: 9.35, w: 2.6, top: 2.7, y: 0, half: 0.3, out: 1 },
}
// Slanting wells that let daylight down into the last room: [middle, width], low and high edge outside and inside, over the ground
export const wells = { at: [-6.9, -3.5, -0.1], w: 1.3, out: [0.55, 1.35], in: [-0.32, 0.5] }
// What stands about: [x, z, width, depth, height above its floor]
export const things = {
  leafH1: [-1.25, 11.8, 0.16, 1.3, 3.2], leafH2: [1.25, 11.8, 0.16, 1.3, 3.2], leafB1: [7.92, -13.2, 0.2, 1.15, 2.6], leafB2: [10.78, -13.2, 0.2, 1.15, 2.6],
  loom: [-3.6, 11.6, 2.3, 0.9, 2.3], couch: [-4.3, 7.4, 1.15, 2.3, 0.9], owner: [3.3, 4.1, 0.75, 0.8, 1.1], shrine: [4.95, 6.9, 0.8, 1.35, 2.4], chestH: [1.6, 2.05, 1.5, 0.75, 0.75], marble: [0, 4.75, 1.6, 0.6, 0.85], wool: [-1.95, 11.0, 0.6, 0.6, 0.5], tubH: [4.8, 9.0, 0.6, 0.6, 0.5], stoolH: [2.1, 3.2, 0.55, 0.45, 0.5],
  hearth: [-8.3, 2.25, 3.2, 1.1, 0.95], tableK: [-7.4, 6.6, 2.0, 0.9, 0.9], jarsK: [-10.6, 6.7, 0.8, 1.1, 1.1],
  shelf: [9.25, 12.1, 2.6, 0.5, 1.3], jarF: [10.55, -2.9, 0.7, 0.7, 1.1],
  benchE: [4.4, 0.35, 2.4, 0.5, 0.5], lampE: [2.45, 0.25, 0.5, 0.5, 2.2],
  lampA1: [-10.55, 0.15, 0.5, 0.5, 2.2], lampA2: [-10.55, -2.85, 0.5, 0.5, 2.2], stoolA: [-1.4, 0.2, 0.55, 0.5, 0.5],
  pierN: [-8.35, -4.17, 0.5, 0.34, 3.4], pierS: [-8.35, -8.03, 0.5, 0.34, 3.4], lampB1: [0.9, -4.5, 0.5, 0.5, 2.2], lampB2: [0.9, -7.7, 0.5, 0.5, 2.2], lampB3: [-10.6, -4.5, 0.5, 0.5, 2.2],
  bedC: [-1.6, -9.45, 2.5, 1.1, 0.8], tableC: [-5.6, -9.45, 2.4, 0.9, 0.9], stoolC: [-4.0, -10.0, 0.55, 0.5, 0.5], fireC: [0.6, -10.4, 0.8, 0.8, 0.9], chestC: [-6.4, -13.35, 1.5, 0.75, 0.75], board: [-3.2, -13.3, 1.7, 0.7, 1.9],
  frameD: [2.4, -5.3, 0.6, 1.9, 2.1], trestle: [3.0, -7.4, 1.0, 1.6, 0.8], lampD: [6.35, -10.1, 0.5, 0.5, 2.2], sackD: [6.3, -4.5, 0.6, 0.6, 0.5],
  jarsP: [6.35, -13.0, 0.8, 1.4, 1.1], seatP: [-1.65, 13.6, 0.42, 1.2, 0.5], seatP2: [1.65, 13.6, 0.42, 1.2, 0.5],
}
const free = (x, z) => !Object.values(things).some(([a, c, w, d]) => abs(x - a) < w / 2 + 0.24 && abs(z - c) < d / 2 + 0.24)
export const run = (s) => s.n * s.tread + s.land
// The height along a stair: from its top end, `t` metres down it
const along = (s, t, top) => { const half = (s.n / 2) * s.tread, h = (s.n / 2) * step; return top - (t <= 0 ? 0 : t < half ? (h * t) / half : t < half + s.land ? h : min(2 * h, h + (h * (t - half - s.land)) / half)) }
const rooms = [[-H.x, H.x, H.z0, H.z1, F], [K.x0, K.x1, K.z0, K.z1, F], [U.x0, U.x1, U.z0 - 0.4, U.z1, F], ...lower.map((k) => { const r = D[k]; return [r.x0, r.x1, r.z0, k === 'foot' ? r.z1 + 0.4 : r.z1, L] }), [B.x0, B.x1, -13.8, B.z + 0.4, 0]]
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) { const y = ground(x, z); return y === null || !free(x, z) ? null : y }
function ground(x, z) {
  for (const q of Object.values(gaps)) { const a = q.on === 'x' ? x - q.at : z - q.at, u = q.on === 'x' ? z - q.c : x - q.c; if (abs(a) < q.half + 0.4 && abs(u) < q.w / 2 - 0.24 && !(q.out && abs(a) > q.half + 0.01 && (q.on === 'x' ? abs(x) > abs(q.at) : abs(z) > abs(q.at)))) return q.y }
  if (x > 5.3 && x < 7.5 && abs(z - gaps.down.c) < gaps.down.w / 2 - 0.24) return F // through the thick wall to the stair
  const m = D.in
  for (const s of [S, B]) if (x > s.x0 + m && x < s.x1 - m) { const t = (z - s.z) * s.way; if (t >= 0 && t <= run(s)) return s === B && t > run(s) - 0.5 && abs(x - gaps.footB.c) > 1.05 ? null : along(s, t, s === S ? F : 0) }
  if (z > porch.z && z < D.Z + 0.35) return abs(x) > (z < 13.2 ? 1.05 : porch.x - m) ? null : z > D.Z ? step : F
  if (z >= D.Z + 0.35) return z < 21.5 && abs(x) < 13.5 && (abs(x) < 1.8 || z > D.Z + 0.9) ? 0 : null
  if (x < -D.X) return x > -17.5 && abs(z - gaps.side.c) < (x > -D.X - 0.8 ? 1.15 : 4) ? (x > -D.X - 0.45 ? step : 0) : null
  if (z < -D.Z) return z > -20.5 && x > (z > -D.Z - 0.8 ? 8.3 : -9) && x < (z > -D.Z - 0.8 ? 10.4 : 13.5) ? 0 : null
  const r = rooms.find(([a, c, e, f]) => x > a + m && x < c - m && z > e + m && z < f - m)
  if (!r) return null
  if (r[4] === F && abs(x) < H.pool[1] + 0.6 && z > H.pool[2] - 0.6 && z < H.pool[3] + 0.6) return null
  return r[4]
}
// ---- solid: walls for the camera and for people. [x, z, width, depth, from, to]
const box = (x0, x1, z0, z1, y0, y1) => [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1]
const cut = (a, c, list, y0, top) => { const out = []; let p = a; for (const q of list.sort((m, n) => m.c - n.c)) { out.push([p, q.c - q.w / 2, y0, top]); out.push([q.c - q.w / 2, q.c + q.w / 2, q.y + q.top, top]); p = q.c + q.w / 2 } out.push([p, c, y0, top]); return out.filter((q) => q[1] - q[0] > 0.02 && q[3] > q[2]) }
const wallX = (x0, x1, a, c, y0, top, l = []) => cut(a, c, l.map((k) => gaps[k]), y0, top).map(([p, q, v, w]) => box(x0, x1, p, q, v, w)), wallZ = (z0, z1, a, c, y0, top, l = []) => cut(a, c, l.map((k) => gaps[k]), y0, top).map(([p, q, v, w]) => box(p, q, z0, z1, v, w))
const of = (l, y) => l.map((k) => { const [x, z, w, d, h] = things[k]; return [x, z, w, d, y, y + h] })
const under = [
  ...[...wallX(6.8, 7.4, -3.4, 1.2, L, 3, ['footE']), ...wallZ(-4.0, -3.4, 2, D.X, L, 3, ['lampsD', 'footB']), box(6.8, 7.6, -14.4, -4.0, L, 3), ...wallX(1.4, 2.0, -14.4, 1, L, 3, ['lampsA', 'yellowP']), ...of(['shelf'], F), ...of(['leafB1', 'leafB2'], 0), ...of(['jarF', 'benchE', 'lampE', 'jarsP'], L)],
  ...[...wallZ(-4.0, -3.4, -D.X, 2, L, 3, ['griffinsB']), ...of(['lampA1', 'lampA2', 'stoolA'], L)],
  ...[...wallZ(-8.8, -8.2, -D.X, 2, L, 3, ['columnsC']), ...of(['pierN', 'pierS', 'lampB1', 'lampB2', 'lampB3'], L)],
  ...of(['bedC', 'tableC', 'stoolC', 'fireC', 'chestC', 'board'], L),
  ...[...wallZ(-11.1, -10.6, 2, 6.8, L, 3, ['cubesP']), ...of(['frameD', 'trestle', 'lampD', 'sackD'], L)],
]
const boxes = { // everything under the ground is listed with `house`, in heights over the street
  house: [...under, ...wallZ(12.4, 12.8, -5.8, 7.4, 0, 5, ['front']), box(-D.X, -porch.x, 12.8, D.Z, 0, 4.4), box(porch.x, D.X, 12.8, D.Z, 0, 4.4), box(-porch.x, porch.x, porch.z, D.Z, porch.top, 5), box(-D.X, -5.8, 7.8, 12.8, 0, 4.4),
    ...wallX(-D.X, -11.1, 1.2, 7.8, 0, 3.7, ['side']), box(11.1, D.X, -14.4, 12.8, L, 5.5), box(-D.X, -11.1, -14.4, 1.2, L, 5.5), ...wallZ(-14.4, -13.8, -D.X, D.X, L, 5.5, ['garden']), box(-D.X, D.X, -14.4, 1.2, 3.0, 6)],
  hall: [...wallX(-5.8, -5.4, 1.2, 12.8, 0, 5, ['kitchen']), ...wallX(5.4, 7.4, 1.2, 12.8, L, 5, ['down']), box(-D.X, 7.4, 0.7, 1.6, L, 5), ...of(['loom', 'couch', 'owner', 'shrine', 'chestH', 'marble', 'wool', 'tubH', 'stoolH', 'leafH1', 'leafH2'], F), box(-1.35, 1.35, 5.75, 8.45, F, F + 0.3)],
  kitchen: of(['hearth', 'tableK', 'jarsK'], F),
}
const shell = ['house', 'court'].map((piece) => ({ piece })), inner = [...['hall', 'kitchen'].map((piece) => ({ piece })), ...['ways', 'griffins', 'columns', 'yellow', 'cubes'].map((piece) => ({ piece, y: L }))] // the rooms under the ground are drawn from their own floor up
const street = [[-3.4, 17.0, 0.8], [2.4, 17.6, -2.7], [6.4, 18.4, -1.6]]
export default {
  r: 24, place: { yaw: -2.094, w: D.w, d: D.d, floor: 26 },
  pit: [[-11.3, -14.1], [11.3, -14.1], [11.3, 9.3], [7.2, 9.3], [7.2, 0.9], [-11.3, 0.9]],
  ways: [
    { name: 'The street door', at: [0, D.Z], wide: 2.6, high: 3.3, sill: 0, facing: 'wnw', basis: 'guessed', why: 'opens on the hilltop street of our plan' },
    { name: 'The garden stair', at: [gaps.garden.c, -D.Z], wide: 2.6, high: 2.7, sill: 0, facing: 'ese', basis: 'guessed', why: 'a second stair, straight down to the painted rooms from the garden path' },
    { name: 'The kitchen door', at: [-D.X, gaps.side.c], wide: 2.5, high: 2.6, sill: 0, facing: 'nne', basis: 'guessed', why: 'on the narrow side towards Catulus\' house' },
  ],
  views: [{ from: [0.6, 0.55, 1], aim: [0, 1.5, 0.5], fit: 34, wide: 62 }, { from: [0.12, 0.16, 1], aim: [0, 3.9, 12], fit: 24, wide: 44 }, { from: [-0.75, 0.6, -0.8], aim: [0, 1, -1], fit: 34, wide: 62 }, { from: [0.1, 1.5, 0.6], aim: [0, 0, 0], fit: 34, wide: 62 }],
  outside: [...shell, { piece: 'shut' }], people: street, boxes,
  doors: { house: [[0, D.Z], [gaps.garden.c, -D.Z], [-D.X, gaps.side.c]] },
  floor: (x, z) => (abs(x) < D.X && abs(z) < D.Z && !(abs(x) < porch.x && z > porch.z) ? 0 : height(x, z) ?? 0),
  inside: {
    r: 24, ground: false, floor: height, put: [...shell, ...inner, { piece: 'yard', gallery: true }], // `yard` is a stand-in for the ground and the neighbours, for the gallery only
    people: [street[0], street[1], [2.75, 4.75, -0.9, F], [3.4, 10.4, -2.4, F], [6.1, -2.7, -0.7, L], [-3.2, -2.75, -1.2, L], [-9.4, -5.0, 1.2, L], [5.4, -12.3, -1.6, L], [-1.3, -12.9, 2.2, L], [-9.6, 5.6, 0.6, F]],
    views: [
      { name: 'The griffins', at: [-5.7, -1.45], look: [-11.1, 0.75, -1.35], fov: 74 },
      { name: 'The painted columns', at: [-7.5, -6.1], look: [1.4, -0.75, -6.1], fov: 84 },
      { name: 'The room of cubes', at: [5.5, -4.6], look: [3.2, -0.75, -10.2], fov: 86 },
      { name: 'Down to the old rooms', at: [9.25, 9.2], look: [9.2, -1.8, 0], fov: 80 },
      { name: 'The hall as it used to be', at: [-4.7, 2.6], look: [-0.5, 1.8, 10.4], fov: 92 },
      { name: 'The last room, by daylight', at: [-9.3, -9.9], look: [-3.6, -0.7, -13.4], fov: 90 },
    ],
    entrances: [{ name: 'The street door', at: [0, 16.6] }, { name: 'The garden stair', at: [gaps.garden.c, -16.6] }, { name: 'The kitchen door', at: [-13.6, gaps.side.c] }],
    quests: [
      { name: 'Take a lamp', at: [9.25, 11.3], why: 'Nobody goes down without a lamp. The old lady fills one for every guest and counts them again afterwards. Tonight one is missing, and somebody is still down there.' },
      { name: 'What the griffins guard', at: [-9.4, -1.35], why: 'In the old tales griffins guard gold. The neighbours are sure that grandfather hid his behind these two. She says they guard something else. Knock on the wall and listen.' },
      { name: 'Six cubes or seven?', at: [-4.7, -5.0], why: 'Count the cubes in the floor and look again: up turns into down, and one more appears. Her grandfather won a mule with this bet. Win it back.' },
      { name: 'The man with the saw', at: [5.2, -7.0], why: 'A dealer has left his saw, a frame and a purse. Paintings have been cut out of walls before, for a show in the Forum. She will not sell. Who gave him the key?' },
      { name: 'Grandfather\'s colours', at: [-5.6, -10.7], why: 'She still mends the walls herself, from his own pots. The red has run out, and red like that comes from Spain. Find a pinch before the damp gets further.' },
    ],
    light: { day: { hemiSky: 0xd4e2f4, hemiGround: 0xc4b8ae, hemiI: 1.15, lamp: 0.38, fogNear: 90, fogFar: 420 }, dusk: { hemiSky: 0x9aa4d4, hemiGround: 0x7a6468, hemiI: 0.95, lamp: 0.63, fogNear: 90, fogFar: 420 }, night: { hemiI: 0.85, lamp: 0.68, fogNear: 90, fogFar: 420 } },
  },
}
