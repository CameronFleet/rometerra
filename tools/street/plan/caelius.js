// The rented house on the Palatine, January 49 BC: its measures (the model reads them from here too), ways in, where you can walk, what is solid, viewpoints and quest spots.
// The lot is 18 x 26, middle (107.87, 203.16), turned 2.618, floor at 24.6 (plan v3.5.4). The front looks to +z, north-north-east, to the cross street.
const { abs } = Math
export const F = 0.325, STEP = 0.1625
export const D = {
  w: 18, d: 26, X: 8.4, Z: 11.7, in: 0.34, t: 0.4, // X, Z: the outer faces of the walls; the balcony and the board stay inside the lot
  tall: { z0: -1.6, top: 9.5, floors: [4.0, 6.85] }, low: { z0: -8.9, top: 4.5 }, yard: { z: -12.7, wall: 2.6 },
  board: { w: 6.8, y0: 4.5, y1: 6.6, out: 0.42 }, balcony: { y: 7.0, w: 7.6, reach: 1.0 },
  way: { x: 1.55, z0: 7.6, z1: 11.3, top: 3.7 },
  hall: { r: [-4.4, 4.4, -1.2, 7.6], top: 8.75, open: [-1.6, 1.6, 1.4, 5.0], pool: [-0.95, 0.95, 2.1, 4.3], yi: 9.0, walk: 4.35 }, // walk: the upper gallery, to look at only
  party: { r: [-6.2, 6.2, -8.5, -1.6], top: 4.1 },
}
const { way, hall: H, party: R } = D
// Openings: on: the axis the wall looks along; at: the wall's middle; c: the opening's middle; w: width; top: height; low: sill
export const gaps = {
  front: { on: 'z', at: 11.5, c: 0, w: 2.6, top: 3.1 },
  party: { on: 'z', at: -1.4, c: 0, w: 3.2, top: 3.1 },
  winA: { on: 'z', at: -8.7, c: -3.3, w: 2.0, low: 1.1, top: 2.8 }, winB: { on: 'z', at: -8.7, c: 3.3, w: 2.0, low: 1.1, top: 2.8 },
}
// What stands about: [x, z, width, depth, height above the floor]
export const things = {
  table: [3.75, 4.6, 0.85, 1.9, 0.9], keys: [4.2, 1.9, 0.3, 1.2, 2.2], chair: [-3.7, 0.2, 0.7, 0.7, 1.1], sweep: [-3.75, 6.9, 0.8, 0.8, 1.6], rug: [-4.05, 4.2, 0.5, 2.4, 0.5], lampH: [4.0, -0.7, 0.5, 0.5, 2.2],
  couchA: [-2.4, -7.8, 3.1, 1.2, 0.9], couchB: [-5.3, -5.7, 1.2, 2.8, 0.9], couchC: [2.4, -7.75, 2.6, 1.2, 0.9], meal: [-2.4, -5.7, 1.2, 1.2, 0.8], mixer: [3.75, -2.55, 0.8, 0.8, 0.9], jars: [5.2, -7.45, 1.9, 1.9, 1.2], dice: [2.6, -5.2, 1.2, 1.2, 0.8], panel: [5.9, -4.6, 0.6, 1.0, 2.0], trunk: [-5.65, -2.7, 0.8, 1.3, 0.9], lampP: [5.75, -2.2, 0.5, 0.5, 2.2], torn: [6.0, -3.25, 0.3, 0.3, 3.2], // torn: the garland that hangs from its peg
}
const solid = Object.values(things), free = (x, z) => !solid.some(([a, c, w, d]) => abs(x - a) < w / 2 + 0.24 && abs(z - c) < d / 2 + 0.24)
const rooms = [[-1.35, 1.35, way.z0 - 1.2, way.z1], H.r, R.r]
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) {
  for (const q of Object.values(gaps)) if (!q.low && abs(z - q.at) < 0.62 && abs(x - q.c) < q.w / 2 - 0.24) return z > D.Z ? STEP : F
  if (z > D.Z) return z < 12.5 ? (abs(x) < (z < 12.05 ? 1.15 : 1.6) ? STEP : null) : z < 17 && abs(x) < 8.6 && (z > 13.1 || abs(x) < 1.8) ? 0 : null
  const m = D.in, r = rooms.find(([a, c, e, f]) => x > a + m && x < c - m && z > e + m && z < f - m), p = H.pool
  if (!r || !free(x, z) || (r === H.r && x > p[0] - 0.5 && x < p[1] + 0.5 && z > p[2] - 0.5 && z < p[3] + 0.5)) return null
  return F
}
// ---- solid: walls for the camera and for people. [x, z, width, depth, from, to]
const box = (x0, x1, z0, z1, y0, y1) => [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1]
const wallZ = (at, a, c, top, l) => { const out = []; let p = a; for (const k of l) { const q = gaps[k]; out.push([p, q.c - q.w / 2, 0, top]); if (q.low) out.push([q.c - q.w / 2, q.c + q.w / 2, 0, F + q.low]); out.push([q.c - q.w / 2, q.c + q.w / 2, F + q.top, top]); p = q.c + q.w / 2 } out.push([p, c, 0, top]); return out.map(([p, q, y0, y1]) => box(p, q, at - 0.2, at + 0.2, y0, y1)) }
const of = (l) => l.map((k) => { const [x, z, w, d, h] = things[k]; return [x, z, w, d, F, F + h] })
const boxes = {
  house: [box(-D.X, -H.r[1], -1.6, D.Z, 0, 9.5), box(H.r[1], D.X, -1.6, D.Z, 0, 9.5), ...wallZ(gaps.front.at, -4.4, 4.4, 9.5, ['front']), box(-4.4, -way.x, 7.6, 11.3, 0, 9.5), box(way.x, 4.4, 7.6, 11.3, 0, 9.5), box(-way.x, way.x, 7.6, 11.3, way.top, 9.5),
    ...wallZ(gaps.party.at, -4.4, 4.4, 9.5, ['party']), box(-D.X, -6.2, -8.9, -1.6, 0, 5.4), box(6.2, D.X, -8.9, -1.6, 0, 5.4), ...wallZ(-8.7, -6.2, 6.2, 5.4, ['winA', 'winB']), box(-D.X, D.X, -12.7, -12.3, 0, 2.6), box(-D.X, -8, -12.7, -8.9, 0, 2.6), box(8, D.X, -12.7, -8.9, 0, 2.6)],
  hall: [box(H.pool[0] - 0.25, H.pool[1] + 0.25, H.pool[2] - 0.25, H.pool[3] + 0.25, F, F + 0.25), ...of(['table', 'keys', 'chair', 'sweep', 'rug', 'lampH'])], party: of(['couchA', 'couchB', 'couchC', 'meal', 'mixer', 'jars', 'dice', 'trunk', 'lampP']),
}
const street = [[-2.6, 15.2, 2.8], [-3.6, 15.4, 2.7], [4.4, 14.4, -0.6]]
export default {
  r: 19, place: { yaw: 2.618, w: D.w, d: D.d, floor: 24.6 },
  ways: [{ name: 'The street door', at: [0, 12.5], wide: 2.6, high: 3.1, sill: 0, facing: 'nne', basis: 'guessed', why: 'the plan turns the front to the cross street' }],
  views: [{ from: [-0.38, 0.24, 1], aim: [0, 4.6, 4], fit: 22, wide: 42 }, { from: [0, 0.05, 1], aim: [0, 4.6, 11], fit: 19, wide: 38 }, { from: [0.6, 0.5, -1], aim: [0, 3.4, -2], fit: 27, wide: 48 }, { from: [0.1, 1.5, 0.7], aim: [0, 0, 0], fit: 28, wide: 48 }],
  outside: [{ piece: 'house' }, { piece: 'shut' }], people: street, boxes, doors: { house: [[0, 12.5]] }, floor: (x, z) => height(x, z) ?? 0,
  inside: {
    r: 19, ground: false, floor: height, put: [{ piece: 'house' }, { piece: 'hall' }, { piece: 'party' }, { piece: 'ground', gallery: true }],
    people: [street[0], [2.9, 1.0, -0.6, F], [4.1, -3.9, 1.3, F]],
    views: [
      { name: 'The empty hall', at: [-1.7, 7.0], look: [1.2, 3.1, 0.6], fov: 90 },
      { name: 'Two prices', at: [1.75, 5.3], look: [4.2, 1.5, 4.35], fov: 84 },
      { name: 'After the last party', at: [1.6, -2.2], look: [-2.6, 1.5, -7.4], fov: 90 },
    ],
    entrances: [{ name: 'The street door', at: [0, 14.2] }],
    quests: [
      { name: 'Ten or thirty?', at: [2.3, 4.7], why: 'The agent has two tablets. One says 10,000, what Cicero told the court. One says 30,000, what the other side said. Which one he shows depends on how you look and what you know.' },
      { name: 'The trunk nobody fetched', at: [-4.2, -3.8], why: 'Nobody will say whose party this was. The guests went, the trunk stayed. A buyer, a creditor and an old flame each want one thing from it, and they are on their way.' },
      { name: 'The small box', at: [4.6, -4.7], why: 'At his trial they talked of a small box of poison, handed over at the baths. Nobody ever showed it. Behind this loose panel is a small box. Do you open it?' },
    ],
    light: { day: { hemiI: 1.5, lamp: 0.2 }, dusk: { hemiI: 1.0, lamp: 1.15 }, night: { hemiI: 0.85, lamp: 1.2 } },
  },
}
