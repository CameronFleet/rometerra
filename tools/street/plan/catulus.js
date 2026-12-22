// The house Catulus built on the Palatine, January 49 BC: its measures (the model reads them from here too), ways in, where you can walk, what is solid, viewpoints and quest spots.
// From the city to the model: the lot in plan/palatine/outline.json is 46 x 56, middle (131.55, 234.15), turned 2.618, floor at 25.6. With dx, dz from that middle, c = cos(2.618), s = sin(2.618):
//   x = dx * c - dz * s,   z = dx * s + dz * c.
// So the door in the city (145.55, 209.9) is at (0, +28): the front looks to +z, north-north-east, to the cross street. The garden path runs along x = -28, 5 m off the left side, and on past the back.
// One line runs through the house, x = 0: street door, hall, reception room, pool, labyrinth, and at the end the door that stays shut. The long garden lies along the whole left side.
const { abs, max, min, hypot, PI: pi } = Math, SIDES = [1, -1]
const range = (n) => Array.from({ length: n }, (_, i) => i)
const step = 0.1625, F = 2 * step
export const D = {
  w: 46, d: 56, X: 22.5, Z: 27.5, F, step, in: 0.34, t: 0.4, // X, Z: the outer faces of the walls; the eaves stay inside the lot
  fore: { x: 6.6, z: 25.4 }, // the forecourt between the two street walls: the front door stands back from the street
  way: { x: 1.6, z0: 22.2, z1: 25, top: 4.6 },
  hall: { x: 6.2, z0: 9, z1: 22.2, top: 6.5, open: [-2.3, 2.3, 13.4, 18.8], pool: [-1.7, 1.7, 14, 18.2] },
  back: { x: 3.4, z0: 4.6, z1: 8.6, top: 4.5 }, // the reception room, open to hall and court
  court: { x: 6.2, z0: -8.2, z1: 4.2, col: [3.4, -5.4, 1.4], n: [4, 4], order: 3, top: 4.3, pool: [-2.35, 2.35, -4.35, 0.35] }, // the pool court
  maze: { x: 6.2, z0: -21.2, z1: -8.8, walk: -11.5, mid: [0, -16.5], half: 4.05, rings: 7 }, // the second court: a covered walk on its near side, then the labyrinth
  orchard: { x0: 6.2, x1: 22.1, z0: -27.1, z1: -8.8 },
  tower: { x: 3.5, z0: -27.5, z1: -21.2, top: 8.7 },
  chamber: { x0: 6.6, x1: 16.2, z0: 3.2, z1: 12.6, top: 4.4 },
  dining: { x0: 6.6, x1: 16.2, z0: -8.4, z1: 2.8, top: 5.2 },
  kitchen: { x0: 6.6, x1: 16.2, z0: 18, z1: 27.1, top: 4.3 },
  garden: { x0: -22.1, x1: -6.6, z0: -20.6, z1: 27.1, bedL: [-22.1, -20.3], bedR: [-11.7, -10.3], col: -9.7, bay: 3.2, order: 3.1, top: 4.4 },
  canal: { x: -16, half: 1.4, rim: 0.3, z0: -17, z1: 23, slab: [10.6, 13.2] }, // the long water, crossed by one slab on the line of the garden gate
  poets: { x0: -22.1, x1: -7, z0: -27.1, z1: -21, up: 3 * step, steps: 3, tread: 0.4, top: 5.0, bench: [-16, -23.7, 2.55] }, // the poets' room at the end of the water, three steps up
}
const { fore, way, hall: H, back: R, court: C, maze: B, orchard: O, tower: T, chamber: S, dining: N, kitchen: K, garden: G, canal: A, poets: E } = D
export const P1 = F + E.up
const X = D.X - D.t / 2, Zf = D.Z - D.t / 2
// Openings. on: the axis the wall looks along; at: the wall's middle; c: the opening's middle; w: width; top: height; low: sill; out: through the outer wall
export const gaps = {
  front: { on: 'z', at: 25.2, c: 0, w: 2.8, top: 3.5 },
  back: { on: 'z', at: 8.8, c: 0, w: 5.2, top: 3.7 }, pool: { on: 'z', at: 4.4, c: 0, w: 4.2, top: 3.0 }, maze: { on: 'z', at: -8.5, c: 0, w: 3.0, top: 3.0 },
  walkH: { on: 'x', at: -6.4, c: 11.9, w: 2.8, top: 3.0 }, walkC: { on: 'x', at: -6.4, c: -2, w: 2.6, top: 2.9 }, walkB: { on: 'x', at: -6.4, c: -15, w: 2.6, top: 2.9 },
  chamberH: { on: 'x', at: 6.4, c: 10.6, w: 2.4, top: 2.9 }, chamberD: { on: 'z', at: 3, c: 14.2, w: 2.4, top: 2.9 },
  dine: { on: 'x', at: 6.4, c: -2.8, w: 5.8, top: 3.0 }, window: { on: 'z', at: -8.6, c: 11.4, w: 3.8, low: 0.95, top: 3.1, out: 1 },
  kitchenH: { on: 'x', at: 6.4, c: 20.2, w: 2.4, top: 2.8 }, trade: { on: 'z', at: Zf, c: 12.4, w: 2.6, top: 2.8, out: 1 },
  gate: { on: 'x', at: -X, c: 11.9, w: 2.8, top: 2.7, out: 1 },
  verse: { on: 'z', at: -20.8, c: A.x, w: 9.6, top: 3.95 }, // the open front of the poets' room
}
export const dineCols = SIDES.map((e) => [6.4, gaps.dine.c + e * 1.55]), poetCols = SIDES.map((e) => [A.x + e * 1.7, -20.8])
export const courtCols = [...range(C.n[0]).flatMap((i) => [C.col[1], C.col[2]].map((z) => [-C.col[0] + (2 * C.col[0] * i) / (C.n[0] - 1), z])), ...range(C.n[1] - 2).flatMap((i) => SIDES.map((e) => [e * C.col[0], C.col[1] + ((C.col[2] - C.col[1]) * (i + 1)) / (C.n[1] - 1)]))]
export const mazeCols = [-5.7, -2.05, 2.05, 5.7].map((x) => [x, B.walk])
export const walkCols = [25.3, 22.1, 18.9, 15.7, 13.6, 10.2, 7, 3.8, -0.4, -3.6, -6.8, -10, -13.4, -16.6, -19.4].map((z) => [G.col, z])
// Beds with cypresses: [x0, x1, z0, z1]; the gaps are where one crosses
export const bedsR = [[13.5, 23.4], [-0.4, 10.3], [-13.4, -3.6], [-18.6, -16.6]].map(([a, c]) => [...G.bedR, a, c]), bedsL = [[13.6, 23.4], [-18.6, 10.2]].map(([a, c]) => [...G.bedL, a, c])
export const cypresses = [...[22, 18.4, 14.8].map((z) => [-21.2, z]), ...[8.8, 5, 1.2, -2.6, -6.4, -10.2, -14, -17.6].map((z) => [-21.2, z]), ...[22, 18.4, 14.8, 8.8, 5, 1.2, -5, -8.6, -12.2, -17.6].map((z) => [-11, z])]
export const olives = [[10.6, -13.2], [15.2, -13.2], [19.8, -13.2], [10.6, -18.2], [15.2, -18.2], [19.8, -18.2], [10.6, -23.4], [15.2, -23.4], [19.8, -23.4]]
// What stands about: [x, z, width, depth, height above its floor]
export const things = {
  cypA: [-5.2, 26.6, 1.75, 1.6, 0.6], cypB: [5.2, 26.6, 1.75, 1.6, 0.6], seatA: [-3.6, 25.75, 1.7, 0.5, 0.5], seatB: [3.6, 25.75, 1.7, 0.5, 0.5],
  bull: [0, 11.35, 2.7, 1.15, 2.9], helmsL: [-5.75, 17.7, 1.0, 3.4, 2.6], helmsR: [5.75, 14.9, 1.0, 4.4, 2.6], lampH1: [-2.4, 11.35, 0.5, 0.5, 2.4], lampH2: [2.4, 11.35, 0.5, 0.5, 2.4], lampH3: [-5.6, 21.6, 0.5, 0.5, 2.4], lampH4: [5.6, 21.6, 0.5, 0.5, 2.4], abc: [-4.9, 14.7, 0.7, 0.6, 0.5],
  carnL: [-3.75, 9.35, 0.5, 0.45, 3.2], carnR: [3.75, 9.35, 0.5, 0.45, 3.2],
  masksL: [-3.1, 6.6, 0.55, 2.6, 2.6], masksR: [3.1, 6.6, 0.55, 2.6, 2.6],
  tubC1: [-5.8, 3.8, 0.55, 0.55, 1.5], tubC2: [5.8, 3.8, 0.55, 0.55, 1.5], tubC3: [-5.8, -7.8, 0.55, 0.55, 1.5], tubC4: [5.8, -7.8, 0.55, 0.55, 1.5],
  couchA: [11.2, -5.75, 4.4, 1.35, 0.9], couchB: [14.25, -2.8, 1.35, 4.4, 0.9], couchC: [11.2, 0.15, 4.4, 1.35, 0.9], table: [11.3, -2.8, 1.3, 1.3, 0.75], board: [10.2, 2.3, 2.6, 0.65, 1.4], lampD1: [15.7, -7.9, 0.5, 0.5, 2.4], lampD2: [15.7, 2.2, 0.5, 0.5, 2.4], wine: [7.3, -7.7, 0.8, 0.8, 1.2], foldW: [9.4, -8.05, 0.35, 0.7, 3.2], foldE: [13.4, -8.05, 0.35, 0.7, 3.2],
  bed: [14.95, 8.2, 2.3, 1.15, 0.9], press: [11.0, 12.25, 2.6, 0.6, 2.4], desk: [9.6, 3.7, 2.4, 0.85, 0.95], chair: [9.6, 4.75, 0.65, 0.65, 1.1], chestM: [7.1, 6.3, 0.7, 1.4, 0.75], toilet: [14.9, 11.6, 1.5, 0.75, 1.4], lampS: [15.7, 6.4, 0.5, 0.5, 2.4], horse: [12.7, 10.3, 0.6, 0.6, 0.6], game: [11.2, 8.3, 1.05, 1.05, 0.8], stoolA: [10.3, 8.9, 0.6, 0.6, 0.55], stoolB: [12.05, 7.55, 0.6, 0.6, 0.6],
  hearth: [15.5, 23.2, 1.2, 4.8, 0.95], tableK: [10.6, 22.9, 1.1, 2.6, 0.9], jarsK: [7.1, 25.2, 0.7, 2.8, 1.1], sinkK: [15.4, 19.0, 1.5, 0.75, 0.95], shelfK: [11.4, 18.25, 2.6, 0.4, 2.2], trayK: [8.0, 22.6, 0.6, 0.6, 0.8],
  benchM: [-5.7, -10.2, 0.5, 1.9, 0.5], benchN: [5.7, -10.2, 0.5, 1.9, 0.5], cypC: [-5.0, -20.1, 1.1, 1.1, 0.6], cypD: [5.0, -20.1, 1.1, 1.1, 0.6], lampT1: [-1.75, -20.75, 0.5, 0.5, 2.2], lampT2: [1.75, -20.75, 0.5, 0.5, 2.2], gifts: [1.05, -20.7, 0.7, 0.7, 0.4],
  hedgeA: [6.4, -10.3, 0.45, 3.0, 0.8], hedgeB: [6.4, -17.5, 0.45, 7.0, 0.8], hives: [19.6, -26.4, 3.6, 0.7, 1.1], swing: [12.9, -18.2, 0.3, 0.9, 0.9], ladderO: [8.9, -23.4, 1.1, 0.6, 2.2],
  cypE: [-21, 26.3, 1.75, 1.75, 0.6], cypF: [-19.1, 26.3, 1.75, 1.75, 0.6], cypG: [-12.9, 26.3, 1.75, 1.75, 0.6], cypH: [-11, 26.3, 1.75, 1.75, 0.6],
  benchG: [-16, 26.5, 2.6, 0.55, 0.5], urnA: [-14.3, 26.5, 0.7, 0.7, 1.2], urnB: [-17.7, 26.5, 0.7, 0.7, 1.2], rake: [-9.93, 9.1, 0.2, 0.6, 1.8],
  booksL: [-21.85, -24.2, 0.5, 4.6, 3.2], booksR: [-7.25, -24.2, 0.5, 4.6, 3.2], stand: [-16, -23.3, 0.7, 0.6, 1.3], lyre: [-19.6, -26.5, 0.7, 0.6, 1.3], boxA: [-9.9, -26.4, 0.6, 0.6, 0.6], boxB: [-9.1, -26.3, 0.5, 0.5, 0.5], lampP1: [-20.4, -21.7, 0.5, 0.5, 2.4], lampP2: [-11.6, -21.7, 0.5, 0.5, 2.4], bustP: [-12.0, -26.5, 0.5, 0.5, 2.0], bustQ: [-20.9, -26.5, 0.5, 0.5, 2.0],
}
const solid = Object.entries(things).filter(([, q]) => q[2]).map(([, q]) => q)
const free = (x, z) => !solid.some(([a, c, w, d]) => abs(x - a) < w / 2 + 0.24 && abs(z - c) < d / 2 + 0.24)
const rooms = [[0.1 - way.x, way.x - 0.1, way.z0 - 1.2, way.z1], [-H.x, H.x, H.z0, H.z1], [-R.x, R.x, R.z0, R.z1], [-C.x, C.x, C.z0, C.z1], [-B.x, 22.1, O.z0, B.z1], ...[S, N, K].map((q) => [q.x0, q.x1, q.z0, q.z1])]
const near = (l, x, z, r) => l.some(([a, c]) => abs(x - a) < r && abs(z - c) < r), inBed = ([a, c, e, f], x, z, m = 0.25) => x > a - m && x < c + m && z > e - m && z < f + m
const y1 = E.z1 + 0.4, y0 = y1 + E.steps * E.tread // the steps up to the poets' room: from z = y0 to z = y1
// The poets' bench: half a ring that opens to the water
const onBench = (x, z) => { const [a, c, r] = E.bench, q = hypot(x - a, z - c); return z < c + 0.5 && q > r - 0.45 && q < r + 0.85 }
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) { const y = ground(x, z); return y === null || !free(x, z) ? null : y }
function ground(x, z) {
  for (const [k, q] of Object.entries(gaps)) {
    if (k === 'window' || k === 'verse') continue
    const a = q.on === 'x' ? x - q.at : z - q.at, u = q.on === 'x' ? z - q.c : x - q.c
    if (abs(a) < 0.62 && abs(x) <= D.X && z < D.Z && abs(u) < q.w / 2 - 0.24) return k === 'dine' && near(dineCols, x, z, 0.42) ? null : F
  }
  // the forecourt, the street, and level ground before the other two doors
  if (z > fore.z && z < 28 && abs(x) < fore.x) return abs(x) > fore.x - 0.4 || (z < fore.z + 0.3 && abs(x) > 1.2) ? null : z < fore.z + 0.55 && abs(x) < 2.5 ? F : step
  if (z >= 28) return z < 32.5 && abs(x) < 23 ? 0 : null
  if (z >= D.Z) return abs(x - gaps.trade.c) < 1.05 ? step : null
  if (x < -D.X) return x > -30 && abs(z - gaps.gate.c) < (x > -23 ? 1.15 : 5) ? (x > -22.9 ? step : 0) : null
  const m = D.in
  if (x > G.x0 && x < G.x1) {
    if (z < y1) { // the poets' room
      if (z > E.z1 - 0.35) return abs(x - A.x) > gaps.verse.w / 2 - 0.25 || near(poetCols, x, z, 0.46) ? null : P1
      return x < E.x0 + m || x > E.x1 - m || z < E.z0 + m || onBench(x, z) ? null : P1
    }
    if (z < y1 + 0.4 && (near(poetCols, x, z, 0.62) || abs(x - A.x) > gaps.verse.w / 2 - 0.25)) return null
    if (z < y0) return abs(x - A.x) < gaps.verse.w / 2 + 0.3 ? F + (E.up * (y0 - z)) / (y0 - y1) : null
    if (z > G.z1 - m || x < G.x0 + m || x > G.x1 - m || near(walkCols, x, z, 0.46)) return null
    if ([...bedsL, ...bedsR].some((q) => inBed(q, x, z))) return null
    const { rim, half, slab } = A
    if (abs(x - A.x) < half + rim + 0.25 && z > A.z0 - rim - 0.25 && z < A.z1 + rim + 0.25) return z > slab[0] + 0.25 && z < slab[1] - 0.25 ? F : null
    return F
  }
  const r = rooms.find(([a, c, e, f]) => x > a + m && x < c - m && z > e + m && z < f - m)
  if (!r) return null
  if (r[1] === H.x && r[3] === H.z1 && abs(x) < H.pool[1] + 0.55 && z > H.pool[2] - 0.55 && z < H.pool[3] + 0.55) return null
  if (r[2] === C.z0 && r[1] === C.x) { if (near(courtCols, x, z, 0.44)) return null; if (abs(x) < C.pool[1] + 0.6 && z > C.pool[2] - 0.6 && z < C.pool[3] + 0.6) return null }
  if (r[2] === O.z0) { if ((z < T.z1 + 0.8 && x < 6.6 + m) || (abs(z + 18.2) < 0.35 && x > 10.6 && x < 13.6)) return null; if (near(mazeCols, x, z, 0.46) || near(olives, x, z, 0.95)) return null }
  return F
}
// ---- solid: walls for the camera and for people. [x, z, width, depth, from, to]
const box = (x0, x1, z0, z1, a, c) => [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, a, c]
const cut = (a, c, list, top) => { const out = []; let p = a; for (const q of list.sort((m, n) => m.c - n.c)) { out.push([p, q.c - q.w / 2, 0, top]); if (q.low) out.push([q.c - q.w / 2, q.c + q.w / 2, 0, F + q.low]); out.push([q.c - q.w / 2, q.c + q.w / 2, F + q.top, top]); p = q.c + q.w / 2 } out.push([p, c, 0, top]); return out.filter((q) => q[1] - q[0] > 0.02) }
const wallX = (at, a, c, top, l = [], t = D.t) => cut(a, c, l.map((k) => gaps[k]), top).map(([p, q, v0, v1]) => box(at - t / 2, at + t / 2, p, q, v0, v1)), wallZ = (at, a, c, top, l = [], t = D.t) => cut(a, c, l.map((k) => gaps[k]), top).map(([p, q, v0, v1]) => box(p, q, at - t / 2, at + t / 2, v0, v1))
const post = ([x, z], r, a, c) => [x, z, 2 * r, 2 * r, a, c]
const of = (l, y = F) => l.map((k) => { const [x, z, w, d, h] = things[k]; return [x, z, w, d, y, y + h] })
const bench = range(7).map((i) => { const a = pi / 2 + (pi * (i + 0.5)) / 7, [x, z, r] = E.bench; return [x + Math.sin(a) * (r + 0.2), z + Math.cos(a) * (r + 0.2), 1.0, 0.8, P1, P1 + 1, a - pi] })
const bed = (h) => ([a, c, e, f]) => box(a, c, e, f, F, F + h)
const boxes = {
  house: [...wallZ(gaps.front.at, -D.X, 6.6, 5, ['front']).map((q) => (q[0] + q[2] / 2 < -6.6 ? null : q)).filter(Boolean), box(-6.6, -way.x, 22.2, 25, 0, 6), box(way.x, 6.6, 22.2, 25, 0, 6), ...wallZ(gaps.trade.at, 6.6, D.X, 4.6, ['trade']), ...wallZ(Zf, -D.X, -6.6, 4.6), ...wallX(6.8, 25.4, D.Z, 4.6),
    ...wallX(-6.4, -21.2, D.Z, 4.5, ['walkH', 'walkC', 'walkB']), box(16.2, D.X, -8.8, D.Z, 0, 4.6), ...wallX(-X, -D.Z, D.Z, 3.4, ['gate']), ...wallX(X, -D.Z, -8.8, 3), ...wallZ(-Zf, -D.X, D.X, 3.2), ...wallX(-6.8, -D.Z, -20.6, 5), ...wallZ(gaps.window.at, 6.2, 16.6, 5.5, ['window']),
    box(-6.6, 6.6, T.z0, T.z1, 0, T.top), ...cut(-D.X, -6.6, [gaps.verse], 5).map(([p, q, a, c]) => box(p, q, -21, -20.6, a, c)), ...poetCols.map((q) => post(q, 0.24, F, 4.3)), ...dineCols.map((q) => post(q, 0.24, F, 3.4)), ...of(['cypA', 'cypB', 'seatA', 'seatB'], step)],
  garden: [...walkCols.map((q) => post(q, 0.22, F, F + G.order)), box(A.x - A.half - A.rim, A.x + A.half + A.rim, A.z0 - A.rim, A.slab[0], 0, F + 0.25), box(A.x - A.half - A.rim, A.x + A.half + A.rim, A.slab[1], A.z1 + A.rim, 0, F + 0.25), ...[...bedsL, ...bedsR].map(bed(0.6)), ...cypresses.map((q) => post(q, 0.4, F, 8)), ...of(['cypE', 'cypF', 'cypG', 'cypH', 'benchG', 'urnA', 'urnB', 'rake'])],
  courts: [...courtCols.map((q) => post(q, 0.22, F, F + C.order)), box(-2.7, 2.7, -4.7, 0.7, F, F + 0.3), ...mazeCols.map((q) => post(q, 0.24, F, F + 3)), ...olives.map((q) => post(q, 0.2, F, F + 2)), ...olives.map((q) => post(q, 1.2, F + 2, F + 3.6)), ...of(['tubC1', 'tubC2', 'tubC3', 'tubC4', 'benchM', 'benchN', 'cypC', 'cypD', 'lampT1', 'lampT2', 'gifts', 'hedgeA', 'hedgeB', 'hives', 'swing', 'ladderO'])],
  hall: [...wallX(6.4, -8.8, D.Z, 5.5, ['chamberH', 'dine', 'kitchenH']), ...wallZ(8.8, -6.6, 6.6, 6.5, ['back']), ...wallZ(4.4, -6.6, 6.6, 4.5, ['pool']), ...wallZ(-8.5, -6.6, 6.6, 4.5, ['maze'], 0.6), box(-6.6, -R.x, 4.6, 8.6, 0, 5), box(R.x, 6.6, 4.6, 8.6, 0, 5), box(-2, 2, 13.7, 18.5, F, F + 0.3), ...of(['bull', 'helmsL', 'helmsR', 'lampH1', 'lampH2', 'lampH3', 'lampH4', 'abc', 'carnL', 'carnR', 'masksL', 'masksR'])],
  dining: [...wallZ(3, 6.6, 16.6, 5.5, ['chamberD']), ...of(['couchA', 'couchB', 'couchC', 'table', 'board', 'lampD1', 'lampD2', 'wine', 'foldW', 'foldE'])],
  chamber: [...wallZ(12.8, 6.6, 16.6, 4.6), ...of(['bed', 'press', 'desk', 'chair', 'chestM', 'toilet', 'lampS', 'horse', 'game', 'stoolA', 'stoolB'])],
  kitchen: [...wallZ(17.8, 6.6, 16.6, 4.6), ...of(['hearth', 'tableK', 'jarsK', 'sinkK', 'shelfK', 'trayK'])],
  poets: [...bench, ...of(['booksL', 'booksR', 'stand', 'lyre', 'boxA', 'boxB', 'lampP1', 'lampP2', 'bustP', 'bustQ'], P1)],
}
const shell = ['house', 'garden', 'courts'].map((piece) => ({ piece })), inner = ['hall', 'chamber', 'dining', 'kitchen', 'poets'].map((piece) => ({ piece }))
const street = [[-2.9, 26.4, 0.3, step], [2.2, 29.4, -2.6], [9.6, 29.6, 1.4]]
export default {
  r: 38, place: { yaw: 2.618, w: D.w, d: D.d, floor: 25.6 },
  ways: [
    { name: 'The street door', at: [0, D.Z], wide: 2.8, high: 3.5, sill: 0, facing: 'nne', basis: 'guessed', why: 'the front looks to the cross street of our plan' },
    { name: 'The tradesmen\'s door', at: [gaps.trade.c, D.Z], wide: 2.6, high: 2.8, sill: 0, facing: 'nne', basis: 'guessed', why: 'goods come in from the same street, straight to the kitchen' },
    { name: 'The garden gate', at: [-D.X, gaps.gate.c], wide: 2.8, high: 2.7, sill: 0, facing: 'ese', basis: 'guessed', why: 'the garden path passes 5 m from this side' },
  ],
  views: [{ from: [-0.8, 0.72, 0.62], aim: [0, 1, 0], fit: 62, wide: 100 }, { from: [0.1, 0.17, 1], aim: [0, 3.8, 24], fit: 27, wide: 56 }, { from: [0.62, 0.72, -0.8], aim: [0, 1, 0], fit: 62, wide: 100 }, { from: [-0.05, 1.6, 0.5], aim: [0, 0, 0], fit: 58, wide: 96 }],
  outside: [...shell, { piece: 'shut' }], people: [...street, [-19.1, 4, 0.4, F], [3.4, -13, -2.2, F]], boxes,
  doors: { house: [[0, fore.z], [gaps.trade.c, D.Z], [-D.X, gaps.gate.c]] },
  floor: (x, z) => height(x, z) ?? 0,
  inside: {
    r: 38, ground: false, floor: height,
    put: [...shell, ...inner, { piece: 'around', gallery: true }], // `around` is a painted stand-in for the streets outside, for the gallery only
    people: [...street.slice(0, 2), [-4.6, 12.0, 2.2, F], [4.4, 7.9 + 2.4, -1.9, F], [-19.2, 6.4, 0.2, F], [-8.0, 0.8, 2.9, F], [15.2, -7.0, -0.7, F], [7.5, 11.4, 2.2, F], [13.4, 22.0, 1.4, F], [2.9, -19.3, -0.5, F]],
    views: [
      { name: 'The hall of the bull', at: [0.6, 21.4], look: [-0.35, 2.75, 10], fov: 92 },
      { name: 'The long water', at: [-15.2, 24.7], look: [-16.3, 1.5, -14], fov: 74 },
      { name: 'The poets\' corner', at: [-15.3, -21.5], look: [-16.05, 2.55, -27], fov: 88 },
      { name: 'A table laid for nobody', at: [8.9, -1.6], look: [13.4, 1.3, -3.9], fov: 84 },
      { name: 'The room kept ready', at: [8.6, 6.3], look: [14.9, 1.35, 9.4], fov: 82 },
      { name: 'The door that stays shut', at: [0.9, -11.9], look: [-0.15, 2.5, -21.2], fov: 86 },
    ],
    entrances: [{ name: 'The street door', at: [0, 30] }, { name: 'The tradesmen\'s door', at: [gaps.trade.c, 29.6] }, { name: 'The garden gate', at: [-25.6, gaps.gate.c] }],
    quests: [
      { name: 'The name cut away', at: [-1.9, 26.9], why: 'The name over the door is chiselled off, but nobody may take a victor\'s shields down. They tell you whose house it was. The doorkeeper will not say whose it is.' },
      { name: 'The bull they swore by', at: [0, 13.1], why: 'Roman prisoners went free on an oath sworn on this bull, before it was captured. Lay a hand on the bronze and ask the household one question.' },
      { name: 'A place laid for nobody', at: [8.7, -2.8], why: 'Nine places, laid fresh every evening. Eight cups are clean. Who drank from the ninth?' },
      { name: 'Whose room is it?', at: [10.7, 6.5], why: 'A senator\'s striped tunic, a woman\'s mirror, a child\'s horse, a soldier\'s belt, a portrait facing the wall. They cannot all be true. Which were put here for you to find?' },
      { name: 'The missing line', at: [-15.4, -25.6], why: 'Four lines of verse on the wall, and the last one painted over. Sing the rest at the water, and see who finishes it.' },
      { name: 'The door that stays shut', at: [-0.3, -19.9], why: 'Walk the labyrinth and it leads you here. Two locks, fresh flowers, a warm lamp, and a light upstairs. Knock, and listen.' },
    ],
    light: {
      day: { hemiI: 1.5, lamp: 0.25, fogNear: 150, fogFar: 620 }, dusk: { hemiI: 1.0, lamp: 1.2, fogNear: 130, fogFar: 560 }, night: { hemiI: 0.85, lamp: 1.25, fogNear: 130, fogFar: 560 },
    },
  },
}
