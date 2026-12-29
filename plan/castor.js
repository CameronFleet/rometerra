// The Temple of Castor and Pollux: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres. +z the Forum square, -z the Palatine side, +x the Vicus Tuscus and the Basilica Julia, -x the spring of Juturna. The middle of the lot (22 x 33.75) is the origin.
// The plan's lot has its open side at -z, so the model stands turned by half a circle in it: model (x, z) = lot (-x, -z). See `place`.
const { abs, floor, max, hypot, PI: pi } = Math
const SIDES = [1, -1], range = (n) => Array.from({ length: n }, (_, i) => i)
export const D = {
  w: 22, d: 33.75, rise: 0.1625, tread: 0.4,
  podium: { x: 10, back: -16.4, front: 8.1 },
  steps: { lower: 15, upper: 11 }, // up to the speakers' platform; from there to the temple floor (eleven, as counted on the ruin)
  deck: { front: 13.3 }, // the platform's broad part, at the foot of the upper steps
  tongue: { x: 3, front: 16.4 }, // its middle, standing out into the square; the two side stairs run up against it from left and right
  cols: { xs: [-9.1, -6.65, -4.2, -1.75, 1.75, 4.2, 6.65, 9.1], z: 7.25, gap: 2.28, deep: 10, h: 8.8, r: 0.46, inner: [[6.65, 4.97], [6.65, 2.69]] },
  room: { x: 6, front: 0.4, back: -12.9, thick: 0.8, door: { half: 1.6, high: 5.8 } },
  beams: { x: 9.54, front: 7.69, back: -15.99, high: 1.8 }, slope: 0.34, out: 0.846,
  vault: { half: 0.62, high: 2.15, deep: 1.25, line: 2.62 }, // the strongrooms in the podium's long sides, one under every gap between two columns
  statue: { z: -9.6 },
}
D.deckY = D.steps.lower * D.rise; D.high = (D.steps.lower + D.steps.upper) * D.rise
D.foot = D.podium.front + (D.steps.upper - 1) * D.tread // the lowest riser of the upper steps
D.side = D.tongue.x + (D.steps.lower - 1) * D.tread // |x| of the lowest riser of the side stairs
D.top = D.high + D.cols.h; D.eave = D.top + D.beams.high * 1.02
D.ridge = D.eave + 0.2 + D.slope * (D.beams.x + D.out)
// The strongrooms: where they stand along the side and what is going on in them. side 1: towards the Vicus Tuscus, -1: towards the spring.
export const vaults = SIDES.flatMap((s) => range(D.cols.deep).map((i) => ({ s, i, z: D.cols.z - D.cols.gap * (i + 0.5), what: (s > 0 ? { 0: 'teeth', 2: 'bank', 4: 'weights', 7: 'bank' } : { 1: 'chests', 5: 'bank' })[i] || 'shut' })))
const P = D.podium, T = D.tongue
export const speaker = [0.9, 15.45], mason = [-5.4, 5.55]
// ---- the steps, the platform and the porch. Null where nobody can stand.
export function height(x, z) {
  const ax = abs(x)
  if (ax > P.x + 0.75 || z > 17.5 || z < P.back - 0.75) return ax < D.w / 2 + 0.25 && z < P.front && z > P.back && vaults.some((v) => v.what !== 'shut' && v.s * x > 0 && abs(z - v.z) < 1) ? null : 0
  if (z > D.deck.front + 0.35) {
    if (ax > D.side + 0.02) return z > 15.85 && z < T.front + 0.4 && ax < D.side + 0.7 ? null : 0 // the ground at the foot of the side stairs
    if (z > (ax > 2.4 && ax < 3.35 ? 15.7 : 16.0)) return null
    if (ax > T.x) return D.deckY - D.rise * (floor((ax - T.x) / D.tread) + 1)
    return hypot(x - speaker[0], z - speaker[1]) < 0.6 || hypot(ax - 2.72, z - 16.02) < 0.65 ? null : D.deckY
  }
  if (ax > 8) return null
  if (z > D.foot) return ax < T.x - 0.3 || z < D.foot + 0.05 ? D.deckY : null
  if (z > P.front) return D.high - D.rise * (floor((z - P.front) / D.tread) + 1)
  if (z < D.room.front + 0.45 || ax > 7.9) return null
  if (hypot(x - mason[0], z - mason[1]) < 0.6) return null
  return [...D.cols.xs.map((c) => [c, D.cols.z]), ...D.cols.inner.flatMap(([c, v]) => [[c, v], [-c, v]])].some(([c, v]) => hypot(x - c, z - v) < D.cols.r + 0.25) ? null : D.high
}
// ---- solid parts: [u, v, width, depth, from, to]
const boxes = { podium: [], temple: [], roof: [], people: [] }
{
  const c = D.cols, R = D.room, B = D.beams, w = 1.2, S = D.side - T.x
  boxes.podium.push([0, (P.front + P.back) / 2, 2 * P.x + 0.6, P.front - P.back + 0.3, 0, D.high], [0, (P.front + D.deck.front) / 2, 2 * P.x, D.deck.front - P.front, 0, D.deckY], [0, (D.deck.front + T.front) / 2, 2 * T.x, T.front - D.deck.front, 0, D.deckY])
  for (const s of SIDES) { boxes.podium.push([s * (T.x + S * 0.25), 16.25, S / 2, 0.35, 0, D.deckY + 0.4], [s * (T.x + S * 0.75), 16.25, S / 2, 0.35, 0, D.deckY * 0.5 + 0.4], [s * 6.5, D.deck.front - 0.1, 7, 0.2, D.deckY, D.deckY + 0.95]) }
  boxes.podium.push([0, T.front - 0.2, 2 * T.x, 0.2, D.deckY, D.deckY + 0.95])
  for (const x of c.xs) for (const z of [c.z, c.z - c.gap * c.deep]) boxes.temple.push([x, z, w, w, D.high, D.top])
  for (const s of SIDES) { for (const i of range(c.deep - 1)) boxes.temple.push([s * 9.1, c.z - c.gap * (i + 1), w, w, D.high, D.top]); for (const [x, z] of c.inner) boxes.temple.push([s * x, z, w, w, D.high, D.top]) }
  boxes.temple.push([0, (R.front + R.back) / 2, 2 * R.x, R.front - R.back, D.high, D.top]); boxes.roof.push([0, (B.front + B.back) / 2, 2 * B.x, B.front - B.back, D.top, D.eave + 1.8])
  for (const v of vaults) if (v.what === 'bank' || v.what === 'teeth') boxes.podium.push([v.s * 10.65, v.z, 0.6, 1.3, 0, 0.95])
  boxes.people.push([...speaker, 0.7, 0.7, D.deckY, D.deckY + 2], [...mason, 0.7, 0.7, D.high, D.high + 2])
}
const outside = ['podium', 'temple', 'roof', 'riders', 'vaults', 'people', 'cella'].map((piece) => ({ piece }))
const people = [ // listeners before the platform, somebody waiting at the banker's, idlers
  [-2.6, 18.6, 2.6], [-3.9, 19.6, 2.5], [3.1, 18.7, -2.7], [-5.4, 18.6, 2.2], [4.4, 19.7, -2.6], [5.3, 18.5, -2.3], [-1.3, 21.6, 3.0], [12.0, 0.4, -1.1], [12.1, 7.35, -2.0], [-12.3, -5.0, 1.5], [12.4, -8.9, -1.4], [9.6, 15.0, -1.9], [2.4, 2.6, 2.6, D.high],
]
export default {
  r: 28, measures: D, walk: height,
  // Where it stands: the middle of its lot in the city, and the turn that brings +z round to the square.
  place: { at: [9.06, 43.77], yaw: pi - 0.3665, w: D.w, d: D.d, lot: 'castor' },
  views: [
    { from: [0.55, 0.16, 1], aim: [0, 8.6, 5], fit: 31, wide: 58 }, { from: [0.06, 0.1, 1], aim: [0, 8.8, 8], fit: 26, wide: 54 }, { from: [1, 0.2, 0.3], aim: [0, 8, -1], fit: 38, wide: 66 },
    { from: [1, 0.08, 0.35], aim: [10, 1.9, 2.4], fit: 9.5, wide: 20 }, { from: [-0.8, 0.45, -1], aim: [0, 7.5, -1], fit: 38, wide: 72 },
  ],
  outside, people, boxes, fade: { roof: ['roof', 'riders'] },
  doors: { temple: [[0, D.room.front]] },
  floor: (u, v) => height(u, v) ?? 0,
  signs: { vaults: [
    { text: 'DENTES', x: P.x + 0.2, y: 2.42, z: vaults[0].z, w: 1.25, h: 0.25, yaw: pi / 2, ink: '#a5281c' },
    { text: 'PONDERA', x: P.x + 0.2, y: 2.42, z: vaults[4].z, w: 1.35, h: 0.25, yaw: pi / 2, ink: '#a5281c' },
    ...[2, 7, 15].map((i) => ({ text: 'NVMMI', x: vaults[i].s * (P.x + 0.2), y: 2.42, z: vaults[i].z, w: 1.2, h: 0.25, yaw: (vaults[i].s * pi) / 2, ink: '#a5281c' })),
  ] },
}
