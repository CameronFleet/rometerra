// Quintus Cicero's house on the Palatine, January 49 BC: its measures (the model reads them from here too), ways in, where you can walk, what is solid, viewpoints and quest spots.
// The lot is 28 x 34, middle (13, 181), turned 2.618, floor at 23.4 (plan v3.5.4). The front looks to +z, north-north-east. The wing that burnt in 57 BC, now mended, is on the left, the side towards his brother's house.
const { abs, max, min } = Math
export const F = 0.325, STEP = 0.1625
export const D = {
  w: 28, d: 34, X: 13.5, Z: 16.4, in: 0.34, t: 0.4, // X, Z: the outer faces of the walls
  wing: { x0: -12.5, x1: -5.4, z1: 15.4, top: 5.9 }, // the wing that burnt and was mended stands back a metre
  right: { top: 4.5 }, back: { z0: -7.4, z1: 0.2, top: 6.2 }, walk: { z: -10.9, col: -10.5, h: 2.9, n: 8 }, // the high roof over the sitting rooms, and the lower colonnade it slopes to
  way: { x: 1.55, z0: 11.2, z1: 16.0, top: 4.0 },
  hall: { r: [-5.2, 5.2, 0.6, 11.2], top: 5.1, open: [-1.9, 1.9, 3.7, 8.1], pool: [-1.4, 1.4, 4.2, 7.6], yi: 5.3 },
  mended: { r: [-12.1, -5.6, 5.4, 15.0], top: 4.3 },
}
const { way, hall: H, mended: U, wing: W } = D
// Openings: on: the axis the wall looks along; at: the wall's middle; c: the opening's middle; w: width; top: height; low: sill
export const gaps = {
  front: { on: 'z', at: 16.2, c: 0, w: 2.7, top: 3.4 },
  mended: { on: 'x', at: -5.4, c: 8.8, w: 2.6, top: 3.1 },
  winF: { on: 'z', at: 15.2, c: -9.0, w: 2.2, low: 1.3, top: 3.0 }, winL: { on: 'x', at: -12.3, c: 10.4, w: 2.2, low: 1.3, top: 3.0 },
}
// What stands about: [x, z, width, depth, height above the floor]
export const things = {
  trestle: [2.9, 1.3, 3.4, 0.8, 1.2], ladder: [4.75, 3.9, 0.7, 0.7, 3.4], sheet: [-4.45, 1.35, 0.9, 0.9, 2.3], tiles: [-4.7, 10.45, 0.9, 1.2, 0.8], cubes: [4.35, 10.2, 1.3, 1.3, 0.5], lampH: [-4.75, 6.3, 0.5, 0.5, 2.3], plans: [4.55, 5.9, 0.9, 1.7, 0.9],
  couch: [-10.3, 14.2, 2.7, 1.2, 0.9], round: [-8.1, 13.7, 0.9, 0.9, 0.8], stones: [-5.84, 12.5, 0.5, 2.3, 1.5], strongbox: [-11.55, 7.4, 0.8, 1.2, 0.8], books: [-9.2, 5.42, 2.5, 0.65, 2.5], lampU: [-11.6, 6.1, 0.5, 0.5, 1.6],
}
const solid = Object.values(things), free = (x, z) => !solid.some(([a, c, w, d]) => abs(x - a) < w / 2 + 0.24 && abs(z - c) < d / 2 + 0.24)
const rooms = [[-1.4, 1.4, way.z0 - 1.2, way.z1], H.r, U.r]
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) {
  for (const q of Object.values(gaps)) { if (q.low) continue; const a = q.on === 'x' ? x - q.at : z - q.at, u = q.on === 'x' ? z - q.c : x - q.c; if (abs(a) < 0.62 && abs(u) < q.w / 2 - 0.24) return z > D.Z + 0.1 ? STEP : F }
  if (z > D.Z - 0.1) return z < 17.0 ? (abs(x) < (z < D.Z + 0.35 ? 1.2 : 1.8) ? STEP : null) : z < 21 && abs(x) < 13 && !(z < 17.3 && abs(abs(x) - 3.95) < 0.8) ? 0 : null
  const m = D.in, r = rooms.find(([a, c, e, f]) => x > a + m && x < c - m && z > e + m && z < f - m)
  if (!r || !free(x, z) || (r === H.r && x > H.pool[0] - 0.55 && x < H.pool[1] + 0.55 && z > H.pool[2] - 0.55 && z < H.pool[3] + 0.55)) return null
  return F
}
// ---- solid: walls for the camera and for people. [x, z, width, depth, from, to]
const box = (x0, x1, z0, z1, y0, y1) => [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1]
const cut = (a, c, list, top) => { const out = []; let p = a; for (const q of list) { out.push([p, q.c - q.w / 2, 0, top]); if (q.low) out.push([q.c - q.w / 2, q.c + q.w / 2, 0, F + q.low]); out.push([q.c - q.w / 2, q.c + q.w / 2, F + q.top, top]); p = q.c + q.w / 2 } out.push([p, c, 0, top]); return out }
const wallX = (at, a, c, top, l = []) => cut(a, c, l.map((k) => gaps[k]), top).map(([p, q, y0, y1]) => box(at - 0.2, at + 0.2, p, q, y0, y1)), wallZ = (at, a, c, top, l = []) => cut(a, c, l.map((k) => gaps[k]), top).map(([p, q, y0, y1]) => box(p, q, at - 0.2, at + 0.2, y0, y1))
const of = (l) => l.map((k) => { const [x, z, w, d, h] = things[k]; return [x, z, w, d, F, F + h] })
const boxes = {
  house: [box(5.6, D.X, 0.4, D.Z, 0, 4.5), box(-D.X, D.X, -7.4, 0.4, 0, 6.2), ...wallZ(gaps.front.at, -5.4, 5.4, 5, ['front']), box(-5.4, -way.x, 11.4, 16.2, 0, 5), box(way.x, 5.6, 11.4, 16.2, 0, 5), box(-way.x, way.x, 11.0, 11.4, way.top, 5),
    ...wallX(5.4, 0.4, 11.4, 5.2), ...wallX(-5.4, 0.4, 15.4, 5.9, ['mended']), box(W.x0, W.x1, 0.4, 5.4, 0, 5.9), ...wallZ(gaps.winF.at, W.x0, W.x1, 5.9, ['winF']), ...wallX(gaps.winL.at, 5.4, 15.4, 5.9, ['winL']), box(3.45, 4.45, 16.4, 17.0, 0, 3.2), box(-4.45, -3.45, 16.4, 17.0, 0, 3.2),
    box(-D.X, D.X, -16.6, -16.2, 0, 2.9), box(-D.X, -D.X + 0.4, -16.4, -7.4, 0, 2.9), box(D.X - 0.4, D.X, -16.4, -7.4, 0, 2.9)],
  hall: [box(H.pool[0] - 0.3, H.pool[1] + 0.3, H.pool[2] - 0.3, H.pool[3] + 0.3, F, F + 0.3), ...of(['trestle', 'sheet', 'tiles', 'cubes', 'lampH', 'plans'])], mended: of(['couch', 'round', 'stones', 'strongbox', 'books', 'lampU']),
}
const house = [{ piece: 'house' }], street = [[-3.6, 18.6, 0.6], [-2.6, 19.3, -1.6], [5.4, 18.9, 2.6]]
export default {
  r: 24, place: { yaw: 2.618, w: D.w, d: D.d, floor: 23.4 },
  ways: [{ name: 'The street door', at: [0, D.Z + 0.6], wide: 2.7, high: 3.4, sill: 0, facing: 'nne', basis: 'guessed', why: 'the plan turns the front to the Palatine walk' }],
  views: [{ from: [-0.42, 0.34, 1], aim: [-2.5, 2.4, 4], fit: 27, wide: 50 }, { from: [0, 0.1, 1], aim: [-1.5, 3, 16], fit: 24, wide: 46 }, { from: [0.6, 0.62, -1], aim: [0, 1, -3], fit: 36, wide: 62 }, { from: [0.1, 1.5, 0.7], aim: [0, 0, 0], fit: 36, wide: 62 }],
  outside: [...house, { piece: 'shut' }], people: street, boxes, doors: { house: [[0, D.Z + 0.6]] }, floor: (x, z) => height(x, z) ?? 0,
  inside: {
    r: 24, ground: false, floor: height, sun: { patch: 'sunlight', shaft: 'shafts', at: [-8.4, 10.7], radius: 2.2, when: ['day'] }, put: [...house, { piece: 'hall' }, { piece: 'mended' }, { piece: 'yard', gallery: true }],
    people: [street[0], [-2.6, 2.4, 0.6, F], [1.4, 2.35, 3.0, F], [-10.9, 11.9, 1.4, F]],
    views: [
      { name: 'The new hall', at: [2.6, 10.2], look: [-0.6, 1.8, 0], fov: 84 },
      { name: 'The mended room', at: [-6.8, 11.9], look: [-9.7, 2.3, 5.4], fov: 84 },
      { name: 'Morning light', at: [-7.6, 6.7], look: [-9.4, 1.9, 15], fov: 84 },
    ],
    entrances: [{ name: 'The street door', at: [0, 18.4] }],
    quests: [
      { name: 'The black beam', at: [-8.6, 9.4], why: 'Every beam in this ceiling is new but one. The carpenter begged to replace it. Quintus said: leave it. The steward knows what he swore under it, and to whom.' },
      { name: 'Stones from next door', at: [-7.2, 11.9], why: 'The gang threw these from Marcus\' building plot. The steward has kept every one. Some carry a mason\'s mark: find out whose yard they came from.' },
      { name: 'Half a wall', at: [0.4, 3.0], why: 'The painters stopped when the brothers left Rome. Half the wall is paint, half is red chalk. Do you find them money, or somebody who can finish it?' },
    ],
    light: { day: { hemiI: 1.45, lamp: 0.25 }, dusk: { hemiI: 1.0, lamp: 1.15 }, night: { hemiI: 0.85, lamp: 1.2 } },
  },
}
