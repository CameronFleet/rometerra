// The yards of the workshops whose people really work (living-shops.js): eastpress, northviminal, westkiln, eastkilns, two of living-games.js and those of living-trade.js. Pure, no imports.
//   yards  { id: (u, v) => may one stand there? }, whole metres from the lot's middle, z to the street. Everything else on these lots
//          stays closed. world.js opens this ground, on the big map only; the lots aren't turned.
//   carve  takes out of the baked pieces (kit-farms-near.js) the still figures, the bar and stones of the mill, the bars in the presses'
//          drums and the pot on the wheel: living people and moving things stand there now. kit-view.js calls it once.
const { abs, hypot, cos, sin } = Math
export const MILL = { x: 0, z: 3.4, turn: 0.5, size: 1.05 } // as tools/street/models/kit-farms.js `presses` has it
export const RING = 2.8 // metres round the mill's middle where its bar goes
const within = (v, a, b) => v >= a && v <= b, gate = (u, v) => abs(u) <= 1 && within(v, 9, 10)
export const yards = {
  eastpress: (u, v) => gate(u, v) || (abs(u) <= 4 && within(v, -1, 8) && hypot(u - MILL.x, v - MILL.z) > RING),
  // (before the tubs and the basins; round the posts of the washing lines, the cages and the basket)
  northviminal: (u, v) => gate(u, v) || (abs(u) <= 1 && within(v, 1, 4)) || (abs(u) <= 10 && within(v, 5, 8) && !(abs(u) === 4 && within(v, 6, 7)) && hypot(u - 1.6, v - 6.6) > 1.1 && hypot(u - 6.2, v - 6.4) > 1.5 && hypot(u - 9.6, v - 6.4) > 1.5),
  // (the front, the way between the jars, and the ground before the fire)
  westkiln: (u, v) => (abs(u) <= 11 && within(v, 8, 9)) || (within(u, -2, -1) && within(v, 3, 9)) || (within(u, 5, 8) && within(v, 5, 9)),
  // (between the vats and the house, and in by the gaps beside the baskets)
  westdyers: (u, v) => gate(u, v) || (within(u, -8, 11) && v === 8) || (abs(u) === 4 && within(v, 5, 8)) || (abs(u) <= 4 && within(v, 1, 5) && hypot(u, v - 3) > 0.9) || (abs(u) <= 11 && within(v, 1, 2)),
  // (between the two racks of shields; round the lamp, the paint pots and the two blocks)
  eastshields: (u, v) => (abs(u) <= 8 && within(v, 7, 8)) || (abs(u) <= 3 && within(v, 5, 8) && !(within(u, -2, 0) && v === 6)),
  // (the front of the ferryman's yard, up to where the skiff comes in)
  westferry: (u, v) => within(u, -1, 6) && within(v, 5, 8) && !(u > 3 && v > 6),
  // (in by the wagon gate, beside the two harnessed mules)
  eastrelay: (u, v) => (abs(u) <= 2 && within(v, 9, 11)) || (within(u, -2, 4) && within(v, 3, 8)),
  // (the front edge of the granary's yard, round the foot of the ramp)
  eastgranary: (u, v) => within(u, -6, 8) && within(v, 9, 10),
}
// Open street and square where living people stand for good: the passers-by walk round them. { a great building's id: [[u, v, metres round it]] }
export const kept = {
  rostra: [[-3.2, 7.2, 4.8]], // the listeners before the speaker (living-forum.js)
  castor: [[10.95, -2.6, 1.8]], // the scales
  tituspool: [[-11.5, 41.2, 3.4]], // the ball players
  villa: [[-7.3, 0.9, 2.4], [-4.6, 4.2, 2.6]], // the recruits' line before the clerk's table (living-homes.js)
}
const c = cos(MILL.turn), s = sin(MILL.turn)
const mill = (x, y, z) => { const a = x - MILL.x, b = z - MILL.z, X = abs(a * c - b * s), Z = a * s + b * c; return (X > 2.3 && abs(Z) < 0.2 && abs(y - 1.34) < 0.2) || (within(X, 0.5, 1.2) && hypot(y - 1.215, Z) < 0.72) }
// A man at (X, 7.4) before a press; edge: where the post beside him ends; his hands lie past it.
const presser = (X, edge) => (x, y, z) => within(z, 6.8, 8) && ((within(x, edge, X + 0.55) && within(y, 0, 2.5)) || (within(x, X - 1, edge) && within(y, 1.55, 1.95)))
const spikes = (x, y, z) => abs(abs(x) - 6.6) < 0.93 && within(y, 0.75, 2.1) && within(z, 7.2, 8.15)
const pole = (x, y, z) => { const t = (4 - z) / 1.1; return z > 2.75 && z < 4.15 && hypot(x + 6.1 - 0.4 * t, y - 1.9 + 0.5 * t) < 0.13 }
const ramp = (z) => 2.34 - (z - 4.8) * 0.533
const CUT = {
  'farm-relay': [(x, y, z) => hypot(x - 1.8, z - 3) < 0.85 && within(y, 0.07, 2.6)],
  'farm-granary': [(x, y, z) => abs(x) < 0.95 && within(z, 5.7, 7.5) && y > ramp(z) + 0.15 && y < 4.2],
  'farm-ferry': [(x, y, z) => hypot(x - 2.4, z - 5.2) < 0.85 && within(y, 0.07, 2.6)],
  'farm-weavers': [-7.4, 3.4].map((X) => (x, y, z) => abs(x - X) < 0.9 && within(z, -1.35, 0.35) && within(y, 3.82, 5.95)),
  'farm-dyers': [(x, y, z) => abs(x + 6) < 0.9 && within(z, 1.7, 3.09) && within(y, 0.04, 2.3), pole],
  'farm-shields': [(x, y, z) => within(x, 1.1, 2.95) && within(z, 2.75, 4.35) && within(y, 0.04, 2.3)],
  'farm-presses': [mill, presser(-5, -5.46), presser(8.2, 7.73), spikes],
  'farm-fullery': [-10.2, -7.3, -4.4].map((X) => (x, y, z) => abs(x - X) < 0.95 && abs(z - 2.1) < 0.5 && y > 0.5 && (y > 0.83 || hypot(x - X, z - 2.1) < 0.45)),
  'farm-pottery': [(x, y, z) => { const r = hypot(x + 7.4, z - 1.4); return r < 0.37 ? y > 0.7 && y < 1.5 : abs(x + 7.4) < 0.6 && within(z, 0, 1.3) && within(y, 0.05, 1.85) && !(abs(r - 0.75) < 0.02 && y < 0.35) && abs(r - 0.4) > 0.02 }],
  'farm-twins': [(x, y, z) => abs(x - 4.2) < 0.6 && within(z, 3.4, 4.95) && within(y, 0, 2.5), (x, y, z) => hypot(x - 4.1, y - 1.1, z - 3.8) < 0.13 || hypot(x - 4.2, y - 0.5, z - 2) < 0.13],
}
// The vine of the Portico of Livia is bare in January: all of it that sways (its leaves) and the grapes go; stems and trellis stay.
export const BARE = ['port-vine', 'port-livia-gate']
export function bare({ tint, index, models }, versions) {
  let k = 0
  for (const id of BARE) for (const v of versions) {
    const m = models[id]
    if (!m?.[v]) continue
    const [first, n] = m[v], leaf = (i) => ((tint[i * 4] | tint[i * 4 + 1] | tint[i * 4 + 2]) & 3) > 0
    const grape = (i) => id === 'port-vine' && tint[i * 4 + 2] > tint[i * 4 + 1] + 12 && tint[i * 4] > tint[i * 4 + 1] + 12
    for (let i = first; i < first + n; i += 3) if (index[i] !== index[i + 1] && (v === 'far' ? id === 'port-vine' : leaf(index[i]) || grape(index[i]))) (index[i + 1] = index[i + 2] = index[i]), k++
  }
  return k
}
// kit: a filled `room` (town-mesh.js). A triangle goes when all of it lies in one of the parts above. Returns how many went.
export function carve({ pos, index, models }) {
  const gone = {}
  for (const [id, parts] of Object.entries(CUT)) for (const v of ['mid', 'near']) {
    const m = models[id]
    if (!m?.[v]) continue
    const [first, n] = m[v], inside = (i, f) => f(pos[i * 4] * m.u, pos[i * 4 + 1] * m.u, pos[i * 4 + 2] * m.u)
    let k = 0
    for (let i = first; i < first + n; i += 3) if (index[i] !== index[i + 1] && parts.some((f) => inside(index[i], f) && inside(index[i + 1], f) && inside(index[i + 2], f))) (index[i + 1] = index[i + 2] = index[i]), k++
    gone[id + ' ' + v] = k
  }
  return gone
}
