// M3: Ostia, the first region outside the walls (docs/BUILD-PLAN-M3.md, W2). The plan of the ground only: pure data,
// no three.js, so routes, saves and tests need nothing drawn. The drawing is in ostia-view.js, loaded on the first trip.
//
// North is up (−z) as in the city; x and z below are metres from (CX, 0), the crossing of the old fort's two streets.
// The plan follows the real town at about half its size. What is known, likely and guessed for 49 BC:
//  known    The Tiber along the north side. The old fort (castrum): a square of tufa block walls with a gate in each side,
//           shops later built against it, two streets crossing in the middle. The main street (decumanus) runs in from
//           the Roman gate, through the fort, and forks at its west gate: one branch to the river mouth, one to the Sea Gate.
//           New town walls of small tufa blocks set in a net, begun by Cicero in 63 BC and finished by Clodius in 58 BC,
//           with round towers and a square one by the river; three main gates. Four small temples side by side on one
//           podium (33.5 x 11.55 m, 1.2 m high), reached from the south, probably those P. Lucilius Gamala paid for. The temple of
//           Hercules by the road to the river mouth. The land between the main street and the river marked as public
//           by the praetor C. Caninius. A quaestor's man for the grain. Tombs outside the gates; salt works near by.
//  likely   The four are Venus, Fortune, Ceres and Hope. The river side had no wall. Warehouses on the public land.
//           Lightened sea ships came up to the river quay; the big ones lay off the bar. Houses like Pompeii's.
//           The temple of Hercules stands strictly east and west; that it looks east is likely.
//  guessed  Every street name, where the salt pans lay (Livy only puts them round about), the grain office and its scales, the tavern, the boatyard, the cove, which houses stood where.
//  not here (later than 49 BC): Claudius's harbour and lighthouse, the theatre, the great baths, brick apartment blocks,
//           the Capitolium, the marble forum.
import { city } from '../map/extent.js'
export const CX = 2350
export const RIVER = { top: -230, bank: -112 } // z of the far bank and of the quay's edge
export const LEVEL = -0.85 // the water's surface
const turned = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)]

// ---- The water's edge, from up the river round the mouth, down the beach, into the cove and on. Land is on its left.
const EDGE_POINTS = [
  [420, -114], [360, -108], [310, -113], [262, -109], [226, -111], [196, -112], [186, -112], [-146, -112], [-160, -110], [-176, -103],
  [-189, -91], [-198, -74], [-204, -50], [-208, -20], [-211, 14], [-214, 52], [-214, 92], [-211, 132], [-207, 168], [-203, 194],
  [-196, 208], [-180, 214], [-166, 219], [-158, 229], [-157, 243], [-165, 254], [-180, 259], [-196, 262], [-208, 270], [-215, 290], [-219, 330], [-222, 420],
]
export const SHORE = []
for (let i = 0; i < EDGE_POINTS.length - 1; i++) {
  const [a, b, c, d] = [-1, 0, 1, 2].map((k) => EDGE_POINTS[Math.max(0, Math.min(EDGE_POINTS.length - 1, i + k))])
  const straight = i === 6 // the built quay
  const n = straight ? 1 : Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 9))
  for (let j = 0; j < n; j++) {
    const t = j / n
    const f = (k) => (straight ? b[k] + (c[k] - b[k]) * t : 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))
    SHORE.push([f(0), f(1)])
  }
}
SHORE.push(EDGE_POINTS.at(-1))
// Metres from the water's edge: above 0 on land, below 0 in the water.
export function shore(x, z) {
  let d = Infinity,
    side = 1
  for (let i = 0; i < SHORE.length - 1; i++) {
    const a = SHORE[i], b = SHORE[i + 1], ax = a[0], az = a[1], bx = b[0], bz = b[1] // (asked for each metre of Ostia at the start)
    const ux = bx - ax,
      uz = bz - az,
      l = ux * ux + uz * uz
    const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / l))
    const px = x - ax - ux * t,
      pz = z - az - uz * t,
      q = px * px + pz * pz
    if (q < d - 1e-9) (d = q), (side = ux * (z - az) - uz * (x - ax) < 0 ? 1 : -1)
  }
  return Math.sqrt(d) * side
}

// ---- Streets: centre lines and widths. paved: basalt and kerbs; the rest is trodden earth.
// Each one ends on another street, at a gate that leads on, or on the quay or the beach.
export const STREETS = [
  { name: 'Decumanus', at: [[-62, 0], [182, 0]], w: 9, paved: true }, // through the old fort to the Roman gate
  { name: 'Via Ostiensis', at: [[182, 0], [215, -2], [286, -8]], w: 8.5, paved: true },
  { name: 'Sea Street', at: [[-62, 0], [-76, 2], [-108, 17], [-140, 36], [-168, 46]], w: 8.5, paved: true },
  { name: 'Beach Road', at: [[-168, 46], [-184, 52], [-202, 58]], w: 7 },
  { name: 'Cardo', at: [[-6, -97], [-6, 40]], w: 8, paved: true },
  { name: 'South Street', at: [[-6, 40], [-3, 54], [12, 78], [27, 100], [34, 118]], w: 7.5, paved: true },
  { name: 'South Road', at: [[34, 118], [40, 136], [46, 170], [58, 230], [64, 282]], w: 7.5 },
  { name: 'Quay Street', at: [[-146, -97], [186, -97]], w: 12, paved: true },
  { name: 'Towpath', at: [[186, -97], [232, -99], [262, -92], [272, -50], [270, -7]], w: 5 },
  { name: 'River Mouth Street', at: [[-76, 2], [-98, -22], [-126, -50], [-150, -74], [-165, -84]], w: 7, paved: true },
  { name: 'Mouth Path', at: [[-165, -84], [-180, -84], [-192, -66], [-197, -30], [-199, 10], [-202, 58]], w: 4.5 },
  { name: 'Slipway Lane', at: [[-126, -50], [-120, -74], [-116, -97]], w: 5.5 },
  { name: 'Old Wall Lane', at: [[-68, 1], [-68, -55], [60, -55]], w: 6 },
  { name: 'Horrea Lane', at: [[60, -97], [60, 0]], w: 7 },
  { name: 'Measurers’ Lane', at: [[60, -65], [118, -65]], w: 6 },
  { name: 'Salt Lane', at: [[118, -97], [118, 0]], w: 7 },
  { name: 'Rope Lane', at: [[118, -46], [172, -46]], w: 6 },
  { name: 'Wall Walk', at: [[172, -97], [172, 0]], w: 5.5 },
  { name: 'Bakers’ Lane', at: [[112, 0], [110, 40], [92, 62], [62, 78], [12, 78]], w: 6.5 },
  { name: 'Smiths’ Lane', at: [[58, 0], [58, 44], [62, 78]], w: 6 },
  { name: 'Garden Lane', at: [[110, 40], [140, 46], [164, 40], [166, 0]], w: 5.5 },
  { name: 'Fullers’ Lane', at: [[-108, 17], [-100, 44], [-82, 72], [-40, 80], [12, 78]], w: 6 },
  { name: 'Fort Lane', at: [[-3, 47], [-66, 47], [-68, 1]], w: 5.5 },
  { name: 'Beach Walk', at: [[-202, 58], [-204, 100], [-202, 140], [-196, 176], [-184, 200], [-160, 206], [-146, 214]], w: 4.5 },
  { name: 'Pine Path', at: [[-146, 214], [-138, 240], [-100, 226], [-50, 204], [0, 178], [40, 136]], w: 4.5 },
]
// The two roads that leave the map, as they are drawn: on past the last ground he can walk on, into the haze (view.js:
// 265 m from him at most), so that neither ends in a field.
const ON = {
  'Via Ostiensis': [[340, -11], [410, -12], [480, -4], [550, 14], [640, 46]],
  'South Road': [[69, 330], [78, 390], [92, 460], [112, 540], [136, 630]],
}
export const ROADS = STREETS.map((q) => (ON[q.name] ? { ...q, at: [...q.at, ...ON[q.name]] } : q))

// ---- What stands there. Each: k (the model, tools/ostia/models.mjs), x, z, yaw (which way its front looks: 0 is
// south, π/2 east), w and d (its footprint in its own frame), and `up` where only its upper part is solid.
export const BUILDINGS = []
const HALF = Math.PI / 2
const S = 0,
  E = HALF,
  N = Math.PI,
  W = -HALF
const put = (k, x, z, yaw, w, d, h, more) => (BUILDINGS.push({ k, x: CX + x, z, yaw, w, d, h, ...more }), BUILDINGS.at(-1))
const v = (...tint) => ({ tint })
// North of the main street, by the river: the land Caninius marked as public.
put('horrea', 27, -76, N, 46, 26, 10, { id: 'bonded-warehouse' }) // the bonded warehouse of 4.2, doors on the quay
put('office', 89, -78, N, 26, 14, 10.5, { id: 'grain-office' })
put('officePorch', 89, -87, N, 26, 4, 6.2, { porch: 6 })
put('tempietti', 89, -49, S, 33.5, 14.6, 9.6, { id: 'four-temples' })
put('horrea', 146, -76, N, 46, 26, 10, v(0xfff0dc, 0xf4e6d8))
put('magazzini', 144, -20.1, S, 42, 19.8, 9.5, { id: 'republican-stores' })
put('storesPorch', 144, -8.1, S, 42, 4.2, 5.6, { porch: 10 })
put('horreaSmall', -34, -77, N, 40, 22, 9, v(0xffe9cf, 0xffe8dc))
put('tabernae', 78.5, -11.5, S, 21, 7.4, 6, v(0xfff2d8, 0xffffff, 0xd96a4a)) // either side of the way in to the temples
put('tabernae', 104, -11.5, S, 21, 7.4, 6, v(0xf6dcc0, 0xf6e4da, 0x4f9aa0))
put('hercules', -90, -66, E, 15.4, 27, 14.5, { id: 'hercules' })
put('houseC', -143, -82.5, N, 10, 9, 6.4, v(0xffe6c4))
// The old fort: its wall, much of it robbed or built against.
const oldWall = (x0, z0, x1, z1, k = 'oldWall') => {
  const l = Math.hypot(x1 - x0, z1 - z0),
    n = Math.max(1, Math.round(l / 12)),
    yaw = Math.atan2(-(z1 - z0), x1 - x0)
  for (let i = 0; i < n; i++) put(k === 'oldWall' && i % 3 !== 0 ? 'oldWallLow' : k, x0 + ((x1 - x0) * (i + 0.5)) / n, z0 + ((z1 - z0) * (i + 0.5)) / n, yaw, l / n, 2.6, k === 'oldWall' && i % 3 !== 0 ? 3.4 : 6.4, { long: l / n })
}
oldWall(-60, -42, -12.6, -42), oldWall(0.6, -42, 48, -42)
oldWall(-12.6, 41, -60, 41), oldWall(48, 41, 0.6, 41)
oldWall(-61, 40, -61, 7), oldWall(-61, -7, -61, -41)
oldWall(49, -41, 49, -7), oldWall(49, 7, 49, 40)
const gate = (k, x, z, yaw, span, h, spring, more) => {
  // Two piers and the way between them; the arch over it is thin, so it fades only when it hides him.
  const { pier, deep } = more
  put(k, x, z, yaw, span + pier * 2, deep, h, { gate: true, span, pier, spring, ...more })
}
gate('oldGate', -61, 0, W, 9.6, 8, 5.4, { pier: 2.4, deep: 3.2 })
gate('oldGate', 49, 0, E, 9.6, 8, 5.4, { pier: 2.4, deep: 3.2 })
gate('oldGate', -6, -42, N, 9.6, 8, 5.4, { pier: 2.4, deep: 3.2 })
gate('oldGate', -6, 41, S, 9.6, 8, 5.4, { pier: 2.4, deep: 3.2 })
// Shops against the fort's north wall, looking on to Old Wall Lane, and its east one on Horrea Lane.
put('tabernae', 14, -47.3, N, 21, 7.4, 6, v(0xf9d9b0, 0xffffff, 0xe0a33e))
put('tabernae', 36.5, -47.3, N, 21, 7.4, 6, v(0xf0c9a4, 0xf4ddd0, 0xb8443a))
put('tabernae', -28, -47.3, N, 21, 7.4, 6, v(0xffe4c0, 0xfff2ea, 0x4f9aa0))
put('tabernae', -50.5, -47.3, N, 21, 7.4, 6, v(0xeccba8, 0xffffff, 0xd96a4a))
// Inside it: the forum on the crossing, two temples looking on to it, houses and shops round it.
put('templeA', -28, -27, S, 13, 21, 13.5, { id: 'jupiter' })
put('templeB', 15, -27, S, 11, 19, 12, { id: 'second-temple' })
put('houseA', -49, -28, S, 15, 14, 9.6, v(0xffdfae))
put('houseA', 37, -28, S, 15, 14, 9.6, { ...v(0xf2b98c, 0xfff0e4), flip: true })
put('domus', -32, 26, N, 27, 24, 8, v(0xffe7c2))
put('domus', 21, 26, N, 27, 24, 8, { ...v(0xf4c79a, 0xf6e2d6), flip: true })
put('houseC', 42, 24, N, 10, 9, 6.4, v(0xf0d9b8))
put('houseC', -53, 24, N, 10, 9, 6.4, v(0xf6c39a))
// South of the main street, from the fort to the Roman gate.
put('tavern', 73, 13, N, 20, 15, 10, { id: 'tavern' })
put('houseB', 98, 13, N, 15, 15, 9.8, v(0xf7cfa0))
put('tabernae', 128, 9.2, N, 21, 7.4, 6, v(0xffefd0, 0xffffff, 0xb8443a))
put('houseA', 151.5, 13, N, 15, 14, 9.6, v(0xf3d3a4, 0xf4ded2))
put('houseC', 176, 14, W, 10, 9, 6.4, v(0xffe2ba))
put('bakery', 76, 40, W, 16, 13, 7.4, { id: 'bakery' })
put('houseB', 95, 36, E, 15, 14, 9.8, { ...v(0xeab38a, 0xfbe8de), flip: true })
put('houseA', 128, 30, N, 15, 14, 9.6, v(0xffe9c8))
put('houseC', 150, 30, E, 10, 9, 6.4, v(0xf2c195))
put('smithy', 38, 56, S, 14, 10, 6.5, { id: 'smithy' })
put('houseB', 18, 56, W, 14.9, 13, 9.8, v(0xffdcb2, 0xf4e0d8))
put('houseB', 78, 88, N + 0.36, 15, 15, 9.8, v(0xf6cfa2))
put('houseC', 54, 92, N, 10, 9, 6.4, v(0xffe8c6))
put('houseC', 106, 77, N + 0.62, 10, 9, 6.4, { ...v(0xefbf94), flip: true })
put('houseA', 134, 64, N, 15, 14, 9.6, { ...v(0xfbe0b6), flip: true })
// South and west of the fort.
put('houseB', -24, 63, N, 15, 14, 9.8, v(0xffe5bd))
put('fullery', -48, 62, N, 18, 14, 7.6, { id: 'fullery' })
put('houseA', -74, 54, W + 0.35, 14, 13, 9.6, { ...v(0xf2c094, 0xfbeae0), flip: true })
put('houseC', -8, 92, N, 10, 9, 6.4, v(0xf7d8ab))
put('houseB', -34, 97, N, 15, 14, 9.8, { ...v(0xeec7a0, 0xf6e6dc), flip: true })
put('houseC', -60, 94, N - 0.12, 10, 9, 6.4, v(0xffeccc))
put('houseA', -90, 92, N - 0.5, 15, 14, 9.6, v(0xf6d6a8))
put('houseB', -120, 48, N - 0.54, 15, 14, 9.8, v(0xf3bf90, 0xfff2ea))
put('houseC', -124, 70, E - 0.4, 10, 9, 6.4, v(0xffe4be))
put('houseA', -104, -4, 0.52, 15, 14, 9.6, v(0xf9dcb0, 0xf6e2d8))
put('houseB', -128, 3, 0.52, 15, 14, 9.8, { ...v(0xf0b88e), flip: true })
put('houseC', -146, -8, W, 10, 9, 6.4, v(0xffe9c6))
put('houseC', -124, -26, 2.38, 10, 9, 6.4, v(0xf2ca9e))
put('houseC', -146, -46, 2.35, 10, 9, 6.4, { ...v(0xf6d9b2), flip: true })
// More of the small houses that fill the ground between the streets.
put('houseA', -154, -61, 2.36, 15, 14, 9.6, v(0xffdfae))
put('houseA', -88, -29.5, -0.82, 15, 14, 9.6, v(0xf6c39a))
put('houseD', -160, 32, 0.34, 10, 9, 8.6, v(0xeec7a0))
put('houseC', -148, 50, -2.8, 10, 9, 6.4, { ...v(0xf7cfa0), flip: true })
put('houseD', -143.5, 24.5, 0.54, 10, 9, 8.6, { ...v(0xf2b98c), flip: true })
put('houseC', -130, -85, 3.14, 10, 9, 6.4, v(0xffe9c8))
put('houseD', -115, -55, -1.82, 10, 9, 8.6, v(0xf0d9b8))
put('houseC', -112, -20.5, 2.36, 10, 9, 6.4, { ...v(0xffdfae), flip: true })
put('houseD', -112, 33.5, 1.86, 10, 9, 8.6, { ...v(0xf6c39a), flip: true })
put('houseC', -95.5, 26, -1.28, 10, 9, 6.4, v(0xffe7c2))
put('houseD', -89.5, 44, -1, 10, 9, 8.6, v(0xeec7a0))
put('houseC', -80.5, -16, -0.82, 10, 9, 6.4, { ...v(0xf7cfa0), flip: true })
put('houseD', -77.5, 81.5, 2.96, 10, 9, 8.6, { ...v(0xf2b98c), flip: true })
put('houseC', -76, -85, 3.14, 10, 9, 6.4, v(0xffe9c8))
put('houseD', -76, 24.5, 1.62, 10, 9, 8.6, v(0xf0d9b8))
put('houseC', -52, -11.5, 0, 10, 9, 6.4, { ...v(0xffdfae), flip: true })
put('houseD', -7, 65, 2.12, 10, 9, 8.6, { ...v(0xf6c39a), flip: true })
put('houseC', 5, -10, 0, 10, 9, 6.4, v(0xffe7c2))
put('houseD', 5, 87.5, -3.1, 10, 9, 8.6, v(0xeec7a0))
put('houseC', 30.5, 89, -0.98, 10, 9, 6.4, { ...v(0xf7cfa0), flip: true })
put('houseD', 47, 68, 0, 10, 9, 8.6, { ...v(0xf2b98c), flip: true })
put('houseC', 78.5, 57.5, 0.48, 10, 9, 6.4, v(0xffe9c8))
put('houseD', 110, 54.5, -2.26, 10, 9, 8.6, v(0xf0d9b8))
put('houseC', 140, -37, 3.14, 10, 9, 6.4, { ...v(0xffdfae), flip: true })
put('houseA', -149.5, 11, 0.54, 15, 14, 9.6, v(0xffe7c2))
put('houseD', -143.5, -31, 2.36, 10, 9, 8.6, { ...v(0xeec7a0), flip: true })
put('houseC', -106, 84.5, 2.14, 10, 9, 6.4, v(0xf7cfa0))
// The town wall and its gates. Its line, from the square tower by the river round to the one at the river's mouth.
export const WALL = [[184, -88.4], [184, -7.6], null, [184, 7.6], [178, 54], [112, 110], [42.4, 118.6], null, [25.6, 119.4], [-72, 117], [-146, 90], [-165.4, 53.6], null, [-170.6, 38.4], [-173, -18], [-166.4, -79], null, [-165, -88.6], [-159, -104]]
const TOWERS = [[178, 54], [112, 110], [-72, 117], [-146, 90], [-173, -18]]
for (let i = 0; i < WALL.length - 1; i++) {
  if (!WALL[i] || !WALL[i + 1]) continue
  const cut = (p) => (TOWERS.some((t) => t[0] === p[0] && t[1] === p[1]) ? 3 : 0)
  let [[x0, z0], [x1, z1]] = [WALL[i], WALL[i + 1]]
  const l = Math.hypot(x1 - x0, z1 - z0),
    ux = (x1 - x0) / l,
    uz = (z1 - z0) / l
  ;[x0, z0, x1, z1] = [x0 + ux * cut(WALL[i]), z0 + uz * cut(WALL[i]), x1 - ux * cut(WALL[i + 1]), z1 - uz * cut(WALL[i + 1])]
  const n = Math.max(1, Math.round((l - 4) / 11))
  // The outer face looks away from the town: on the right hand going round this way.
  for (let j = 0; j < n; j++)
    put('wall', x0 + ((x1 - x0) * (j + 0.5)) / n, z0 + ((z1 - z0) * (j + 0.5)) / n, Math.atan2(uz, -ux) , Math.hypot(x1 - x0, z1 - z0) / n, 3.4, 7.6, { long: Math.hypot(x1 - x0, z1 - z0) / n, wall: true })
}
for (const [x, z] of TOWERS) put('roundTower', x, z, 0, 8, 8, 11.5, { round: 4 })
put('squareTower', 184, -106, E, 8, 8, 12.5)
put('squareTower', -159, -104, W, 8, 8, 12.5)
gate('gateRoma', 184, 0, E, 7.6, 12.5, 5.6, { pier: 4.4, deep: 7, id: 'porta-romana', name: 'Porta Romana' })
gate('gateTown', -168, 46, W + 0.33, 7, 10.5, 5.2, { pier: 4.4, deep: 6, id: 'sea-gate', name: 'Sea Gate' })
gate('gateTown', 34, 119, S, 7, 10.5, 5.2, { pier: 4.4, deep: 6, id: 'porta-laurentina', name: 'The south gate' })
gate('postern', -165.7, -84, W, 5.4, 8.5, 4.4, { pier: 2.2, deep: 4.4, id: 'river-gate', name: 'River Mouth Gate' })
gate('quayGate', 184, -95.6, E, 9, 9.4, 5.6, { pier: 2.2, deep: 4.4, id: 'quay-gate', name: 'Quay Gate' })
// Outside: tombs along the two roads (known custom), a potter, fishermen's huts, a salt-worker's shed.
put('tombA', 204, 10, N, 6, 6, 8.5)
put('tombB', 219, 8.5, N, 8, 6, 5)
put('tombC', 206, -13, S, 5, 5, 7.5)
put('tombA', 236, -14.5, S, 6, 6, 8.5, v(0xffe0c8))
put('tombB', 250, 5.5, N, 8, 6, 5, v(0xf4d8c4))
put('tombB', 52, 146, W - 0.1, 8, 6, 5)
put('tombC', 37.5, 166, E, 5, 5, 7.5, v(0xffe6d0))
put('tombA', 60, 180, W, 6, 6, 8.5, v(0xffeedd))
put('kiln', 84, 160, W, 12, 9, 6, { id: 'kiln' })
put('hut', -186, 14, W, 7, 5.6, 4.6)
put('hut', -186, 82, W, 7, 5.6, 4.6, v(0xf6ead2))
put('hut', -183, 118, W + 0.3, 7, 5.6, 4.6)
put('hut', -138, 196, W + 0.5, 7, 5.6, 4.6, { id: 'cove-hut' })
put('hut', 262, 26, W, 7, 5.6, 4.6, { id: 'salt-hut' })

export const GATES = BUILDINGS.filter((o) => o.name)

// ---- Boats and ships. afloat: never on ground he can reach, so they need no footprint of their own.
export const SHIPS = [
  { k: 'barge', x: -26, z: -115.6, yaw: 0, id: 'barge' }, // the one that brings him
  { k: 'bargeLoaded', x: 8, z: -115.6, yaw: 0, flip: true },
  { k: 'barge', x: 128, z: -115.8, yaw: 0, flip: true, tint: [0xe8d2c0] },
  { k: 'corbita', x: 52, z: -117, yaw: 0, id: 'grain-ship' }, // lightened off the bar, then towed up: 4.2's ship
  { k: 'coaster', x: 92, z: -115.4, yaw: 0, flip: true, tint: [0xdcc8b4] },
  { k: 'coaster', x: -72, z: -115.4, yaw: 0 },
  { k: 'skiff', x: -108, z: -114.4, yaw: 0.1 },
  { k: 'skiff', x: -118, z: -114.8, yaw: -0.12, flip: true, tint: [0xd8e4e0] },
  { k: 'skiff', x: 168, z: -114.4, yaw: 0.06 },
  { k: 'bargeLoaded', x: 112, z: -196, yaw: Math.PI + 0.04, tint: [0xf0dcc8] }, // on the tow rope
  { k: 'corbitaSail', x: -262, z: -168, yaw: 2.75 },
  { k: 'corbita', x: -300, z: -64, yaw: 0.5, tint: [0xe0c8b8] },
  { k: 'corbita', x: -286, z: 48, yaw: -0.4 },
  { k: 'corbitaSail', x: -352, z: 118, yaw: 0.35, tint: [0xd8c0b0] },
  { k: 'coaster', x: -250, z: 6, yaw: 1.2 },
  { k: 'corbita', x: -182, z: 236, yaw: 0.12, id: 'cove-ship', tint: [0xb8a496] }, // the cove's
]
// ---- Smaller things. r: how much room it takes (0: walk over it). [k, x, z, yaw, r or [w, d], tint]
export const PROPS = []
const prop = (k, x, z, yaw = 0, r = 0, tint) => PROPS.push({ k, x: CX + x, z, yaw, r, ...(tint && { tint }) })
// The quay's working edge.
prop('crane', 38, -108.2, 0.25, [4.4, 4.4])
prop('crane', 118, -108.2, -0.2, [4.4, 4.4])
for (const [x, y] of [[-40, 0.2], [-12, 1.4], [22, 0.6], [66, 2.2], [82, 0], [104, 1], [142, 0.5]]) prop('sacks', x, -108.4, y, [2.8, 2])
for (const [x, y] of [[-56, 0], [-4, 0.2], [58, -0.2], [96, 0.1], [150, 0]]) prop('amphorae', x, -108.6, y, [3, 1.8])
for (const [x, y] of [[-66, 0.4], [30, 0], [74, 0.3], [134, -0.2], [-98, 0.2]]) prop('crates', x, -108.4, y, [2.6, 1.8])
for (const [x, y] of [[-34, 0], [16.6, 0.8], [50, 0.3], [110, 1.2], [-84, 0], [160, 0.5]]) prop('ropes', x, -110, y, 0.7)
// Bollards where the ropes of what is moored come ashore, and more between them.
const posts = SHIPS.filter((o) => o.z > -117 && /^(barge|coaster)/.test(o.k)).flatMap((o) => (o.k === 'coaster' ? [-4.6, 4.6] : [-6.26, 6.26]).map((u) => o.x + u))
for (let x = -140; x <= 184; x += 12) if (posts.every((q) => Math.abs(q - x) > 5)) posts.push(x)
for (const x of posts) prop('bollard', x, -111.2, 0, 0.35)
// Goods between ship and store: heaps along the back of the quay, barrows on their way.
for (const [k, x, z, y, r] of [['handcart', 30, -103.6, 0.1, [2.4, 1.2]], ['handcart', 62.6, -103.8, 3.0, [2.4, 1.2]], ['handcart', 108, -103.6, 0.2, [2.4, 1.2]], ['handcart', -52, -103.8, 0.1, [2.4, 1.2]], ['sacks', 46.2, -108.9, 0.1, [2.8, 2]], ['crates', 32.4, -107.2, 0.5, [2.6, 1.8]], ['amphorae', 43, -108.7, 0.1, [3, 1.8]], ['sacks', 112.4, -106.6, 0.4, [2.8, 2]], ['crates', 122.6, -108.6, 0.1, [2.6, 1.8]], ['timber', -118, -107.4, 0.1, [5, 1.8]], ['amphorae', 126.4, -105, 0.4, [3, 1.8]], ['dolia', 137, -105.6, 0.2, [4, 1.6]], ['sacks', 15, -90.2, 0.2, [2.8, 2]], ['sacks', 39.4, -90.2, 0.1, [2.8, 2]], ['crates', 146, -90.2, 0, [2.6, 1.8]], ['amphorae', -40, -89.6, 0, [3, 1.8]], ['crates', -46.4, -89.4, 0.2, [2.6, 1.8]], ['timber', -76, -108.6, 0, [5, 1.8]], ['ropes', -100, -106, 0, 0.7], ['timber', -126.6, -75.4, 0.5, [5, 1.8]], ['crates', -133.6, -76, 0.4, [2.6, 1.8]], ['ropes', -131, -73.4, 0, 0.7], ['nets', -128, -108.8, 0.1, [6, 0.8]], ['fishingBoat', -108, -106.6, 0.3, [5.4, 2.2]]]) prop(k, x, z, y, r)
prop('dolia', 178, -84, HALF, [4, 1.6]), prop('dolia', -62, -87, 0, [4, 1.6])
prop('timber', -88, -90.6, 0, [5, 1.8]), prop('timber', -136, -106.8, 0.1, [5, 1.8])
prop('stocks', -134, -66, -0.8, [11, 4.6]) // the boatyard's hull
prop('oxcart', 69.6, -80, HALF, [6.4, 2.2]), prop('oxcart', 16, -60.4, 0, [6.4, 2.2])
prop('handcart', 52, -59.4, 0.4, [2.4, 1.2]), prop('handcart', 122.8, -52, 1.4, [2.4, 1.2]), prop('handcart', -96, -90.8, 0.2, [2.4, 1.2])
prop('scales', 89, -90.3, Math.PI, [4.4, 1.4]) // before the grain office
prop('modius', 95, -90.2, 0, [2.6, 1.2]), prop('sacks', 81, -90.2, 0, [2.8, 1.8])
prop('cippus', 64.6, -8, 0, 0.6), prop('cippus', 122.4, -36, 0.2, 0.6), prop('cippus', -13, -89.4, -0.1, 0.6)
// The sanctuary of the four temples: an altar before each.
for (const i of [-1.5, -0.5, 0.5, 1.5]) prop('altar', 89 + i * 8.1, -35.4, 0, 0.9)
prop('cypress', 70.5, -21, 0, 0.6), prop('cypress', 108, -21, 0, 0.6), prop('fig', 71, -33, 0, 0.5), prop('bench', 107.6, -29, -HALF, [2.4, 0.8])
prop('altar', -73.6, -66, 0, 1), prop('cypress', -76, -45, 0, 0.6), prop('cypress', -84, -56.4, 0, 0.6), prop('cypress', -96, -56.4, 0, 0.6), prop('cypress', -84, -75.6, 0, 0.6), prop('cypress', -96, -75.6, 0, 0.6), prop('statue', -73.8, -56, HALF, 0.9)
// The forum.
prop('altar', -28, -11.6, 0, 1.1), prop('altar', 15, -12.2, 0, 1.1)
prop('puteal', -44, 9.2, 0, 1.2), prop('statue', 26.5, -9.4, 0, 0.9), prop('statue', 5.4, 9.2, Math.PI, 0.9, [0xc8b08c])
prop('fasti', -13.5, -8.2, 0, [3, 0.6]), prop('sundial', -15.4, 8.8, 0, 0.7)
prop('stallMetal', 38, -10, 0, [4.6, 3.2]), prop('stallBank', 36, 9.6, Math.PI, [4.4, 3])
prop('stallFood', -42, -10.6, 0, [4.4, 3], [0xffffff, 0xffffff, 0xd9973c]), prop('stallCloth', -29.5, 10, Math.PI, [4.4, 3])
prop('bench', -20, 9.8, Math.PI, [2.4, 0.8]), prop('bench', 14, 10, Math.PI, [2.4, 0.8]), prop('lampPost', -13, -5.8, 0, 0.4), prop('lampPost', 1.6, 6.4, 0, 0.4)
// Streets: lamps, wells, stalls, carts.
for (const [x, z] of [[-44, -104.4], [20, -104.4], [70, -104.4], [112, -104.4], [156, -104.4], [53.4, 10], [107.4, 7], [168, -6.4], [-72.6, -6], [-134, 26], [-158, 47.6], [24, 84], [-103, -34], [-158, -73.6], [122.4, -70]]) prop('lampPost', x, z, 0, 0.4)
prop('puteal', 166, -35.4, 0, 1.2), prop('puteal', 103, 60, 0, 1.2), prop('puteal', -84, 32, 0, 1.2), prop('puteal', -133, -34, 0, 1.2)
prop('stallFish', -20, -89.7, Math.PI, [4.4, 3]), prop('stallFood', 123.6, -58.6, HALF, [4.4, 3], [0xffffff, 0xffffff, 0x4f9aa0]), prop('stallFood', -82, 14, Math.PI - 0.4, [4.4, 3], [0xffffff, 0xffffff, 0xb8443a])
prop('dolia', 130, -33.6, 0, [4, 1.6]), prop('timber', 156, -40.6, 0.1, [5, 1.8]), prop('crates', 166.6, -30, 1.5, [2.6, 1.8]), prop('ropewalk', 146, -55, 0, [30, 1.6])
prop('amphorae', 168, -14, HALF, [3, 1.8]), prop('sacks', 125.4, -35, 0.3, [2.8, 2]), prop('washing', 118, 30, HALF, [6, 0.6]), prop('washing', -100, 60, 0.6, [6, 0.6]), prop('washing', -12, 101, 0.1, [6, 0.6]), prop('washing', 66, 98, 0.2, [6, 0.6])
prop('garden', 92, 78, 0.45, [9, 7]), prop('garden', 131, 80, 0, [9, 7]), prop('garden', 148, 64, 0.1, [9, 7]), prop('garden', -110, 74, 0.5, [9, 7]), prop('garden', -48, 104, 0, [9, 7]), prop('garden', 8, 103, 0.1, [9, 7]), prop('garden', -76, 104, 0.1, [9, 7]), prop('garden', 60, 104, 0, [9, 7]), prop('garden', -140, 60, 0.4, [9, 7]), prop('garden', 152, 52.4, 0, [9, 7]), prop('garden', 94, 103, -0.2, [9, 7])
for (const [x, z] of [[26, 71], [-62, 87], [100, 94], [146, 76], [-20, 104], [-133, 78], [120, 88], [-156, 20], [-152, 60], [162, 56], [70, 58], [-96, 74]]) prop('fig', x, z, x, 0.5)
for (const [x, z] of [[-157, 4], [-40, 108], [44, 101], [160.5, 20], [-109, -86], [-154, -30]]) prop('cypress', x, z, 0, 0.6)
// Behind the houses: kitchen gardens and walled yards.
prop('garden', -164.5, -31, -1.7, [9, 7])
prop('yard', -164.5, -1, -1.62, [9, 7])
prop('yard', -155.5, -88, -0.58, [9, 7])
prop('garden', -145, 72.5, -2.8, [9, 7])
prop('yard', -137.5, -17.5, 2.36, [9, 7])
prop('yard', -134.5, 44, -2.6, [9, 7])
prop('garden', -124, 15.5, 0.54, [9, 7])
prop('yard', -119.5, 89, 2.14, [9, 7])
prop('yard', -106, 54.5, 2.14, [9, 7])
prop('garden', -103, -52, -0.78, [9, 7])
prop('yard', -77.5, 38, 1.62, [9, 7])
prop('yard', -73, 93.5, 2.96, [9, 7])
prop('garden', -64, -80.5, 3.14, [9, 7])
prop('yard', -53.5, 12.5, 3.14, [9, 7])
prop('yard', -32.5, 110, -3.1, [9, 7])
prop('garden', -16, -34, 1.58, [9, 7])
prop('yard', -2.5, 107, 2.16, [9, 7])
prop('yard', 36.5, 99.5, -1.2, [9, 7])
prop('garden', 50, 48.5, 1.68, [9, 7])
prop('yard', 72.5, 104, -2.76, [9, 7])
prop('yard', 77, -22, -1.58, [9, 7])
prop('garden', 96.5, 86, -2.66, [9, 7])
prop('yard', 108.5, -83.5, 1.58, [9, 7])
prop('yard', 117.5, 60.5, -2.26, [9, 7])
prop('garden', 164, 48.5, -2.9, [9, 7])
prop('yard', -163, -19, -1.62, [9, 7])
prop('garden', -160, -49, 2.36, [9, 7])
prop('yard', -134.5, 84.5, -2.8, [9, 7])
prop('garden', -130, -41.5, 2.36, [9, 7])
prop('yard', -121, -11.5, 2.36, [9, 7])
prop('garden', -113.5, -67, -1.82, [9, 7])
prop('yard', -112, 63.5, 2.14, [9, 7])
prop('garden', -98.5, -40, -0.78, [9, 7])
prop('yard', -88, -83.5, 3.14, [9, 7])
prop('garden', -67, 66.5, -0.18, [9, 7])
prop('yard', -64, 104, 2.96, [9, 7])
prop('garden', -20.5, 110, -3.1, [9, 7])
prop('yard', 20, 107, 1.94, [9, 7])
prop('garden', 50, 108.5, -1.2, [9, 7])
prop('yard', 99.5, 68, -2.26, [9, 7])
prop('garden', 105.5, 98, -2.66, [9, 7])
prop('yard', 108.5, -73, 0, [9, 7])
prop('garden', 173, 26, -1.62, [9, 7])
// Outside the walls.
prop('milestone', 200, 5.6, 0, 0.5), prop('milestone', 51.6, 130, 0, 0.5)
prop('oxcart', 238, 3.6, -0.05, [6.4, 2.2])
for (const [x, z] of [[-190, 28], [-193, 98], [-193, 132], [-188, -34]]) prop('fishingBoat', x, z, x * 0.7, [5.4, 2.2], [[0x9fc4c0], [0xe8b08a], [0xf2dcb0], [0xb8cfa8]][-z & 3])
for (const [x, z, y] of [[-184, 38, 1.5], [-184, 104, 1.6], [-182, 138, 1.4], [-183, -2, 1.7]]) prop('nets', x, z, y, [6, 0.8])
prop('fishRack', -188, 70, 0, [4, 1.6]), prop('fishRack', -180, -48, 0.2, [4, 1.6]), prop('ropes', -196, 74, 0, 0.7), prop('crates', -189, 91, 0.5, [2.6, 1.8])
for (const [k, x, z, y, r, t] of [['fishingBoat', -194.6, 24, 1.3, [5.4, 2.2], [0xe8b08a]], ['fishingBoat', -191, 84, 1.9, [5.4, 2.2], [0xb8cfa8]], ['fishingBoat', -190, 126, 1.2, [5.4, 2.2], [0x9fc4c0]], ['fishRack', -188.6, 34, 0.2, [4, 1.6]], ['ropes', -190.6, 20, 0, 0.7], ['amphorae', -181.6, 88, 1.5, [3, 1.8]], ['timber', -190, 139, 0.6, [5, 1.8]], ['crates', -186.6, 123, 0.4, [2.6, 1.8]], ['nets', -188, -16, 1.5, [6, 0.8]], ['fishingBoat', -190, -44, 1.7, [5.4, 2.2], [0xf2dcb0]], ['crates', -190.4, 9.4, 1.2, [2.6, 1.8]], ['fishRack', -142, 206, 0.5, [4, 1.6]], ['timber', -136, 219, 0.7, [5, 1.8]], ['skiffAshore', -152.6, 247, 0.9, [5.6, 2.2]], ['crates', -134.4, 235, 0.2, [2.6, 1.8]]]) prop(k === 'skiffAshore' ? 'fishingBoat' : k, x, z, y, r, t)
// Between the walk and the water: a boat just drawn up, a drying net, driftwood.
for (const [k, x, z, y, r, t] of [['fishingBoat', -210, 80, 0.25, [5.4, 2.2], [0xe8b08a]], ['ropes', -208.4, 84.4, 0, 0.7], ['nets', -209.4, 106, 1.5, [6, 0.8]], ['timber', -207.6, 131, 1.9, [5, 1.8]], ['fishingBoat', -208.4, 30, -0.2, [5.4, 2.2], [0x9fc4c0]], ['crates', -207, 36, 0.7, [2.6, 1.8]]]) prop(k, x, z, y, r, t)
prop('fireRing', -190, 110, 0, 0.8), prop('fireRing', -146, 202, 0, 0.8)
prop('sacks', -151, 235, 0.4, [2.8, 2]), prop('amphorae', -152.6, 241, 1.3, [3, 1.8]), prop('oxcart', -144.6, 249, -0.4, [2.2, 6.4]), prop('nets', -134, 228, 0.9, [6, 0.8]), prop('wreck', -190, 160, 0.5, [7, 3])
prop('timber', 92, 148, 0.4, [5, 1.8]), prop('amphorae', 76, 153, 0.8, [3, 1.8]), prop('amphorae', 78, 168, 0.1, [3, 1.8]), prop('dolia', 87, 171, 0, [4, 1.6])
for (const [x, z] of [[-128, 214], [-118, 202], [-104, 236], [-92, 208], [-78, 222], [-62, 188], [-48, 218], [-30, 178], [-22, 202], [4, 194], [22, 172], [-120, 246], [-150, 262], [-164, 196], [-172, 186], [-152, 178], [-128, 168], [-104, 182], [-84, 156], [-52, 150], [-20, 146], [22, 214], [32, 250], [78, 214], [84, 262], [94, 196], [74, 132], [-178, 150], [200, 70], [214, 100], [192, 24], [226, -34], [246, -58], [214, -66], [198, -40]]) prop('pine', x, z, (x * 7 + z) % 6, 0.6)
for (const [x, z] of [[70, 172], [74, 190], [43, 198], [36, 176], [240, 14], [226, 20], [196, -22]]) prop('cypress', x, z, 0, 0.6)
export const VINES = [[96, 226, 0.12, 30, 22], [-6, 240, 0.05, 34, 24], [112, 184, 0.1, 22, 26], [-58, 256, 0.02, 40, 20]] // vineyards: x, z, yaw, w, d
// ---- Dunes, marsh pools and salt pans: closed ground. [x, z, half width, half depth, height, yaw]
export const DUNES = [
  [-180, -22, 4.4, 15, 1.7, 0.08], [-181, 24, 3.4, 5, 1.3, 0], [-177, 74, 5, 11, 1.9, 0.1], [-172, 100, 6, 11, 2.2, -0.2], [-168, 128, 7, 12, 2.4, 0.1], [-178, 164, 6, 10, 2, 0.2],
  [-150, 126, 11, 7, 2.2, 0.3], [-136, 146, 13, 8, 2.4, -0.2], [-112, 134, 10, 6, 1.8, 0.2], [-176, 274, 14, 7, 2.2, 0.1], [-138, 262, 8, 9, 2, 0.4], [-88, 132, 9, 4.6, 1.5, 0], [-186, -56, 3, 8, 1.3, -0.1],
]
export const POOLS = [[214, 44, 13, 8, 0.2], [246, 128, 22, 13, 0.3], [206, 132, 14, 16, -0.4], [158, 134, 18, 9, 0.3], [184, 172, 22, 15, 0.1], [240, 178, 24, 17, -0.2], [138, 212, 13, 18, 0.2], [196, 226, 30, 17, 0.1], [256, 236, 22, 21, 0], [158, 258, 24, 12, 0.2], [218, -84, 12, 6, 0.1], [244, -78, 9, 5, 0], [108, 130, 11, 6, 0.4]]
export const PANS = []
for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) PANS.push([232 + i * 19, 44 + j * 15, 15, 11])
// The temples' court is walled (known: an open court shut in by a wall), with ways through on the lanes.
export const FENCES = [
  [66.4, -57.6, 66.4, -30], [66.4, -24, 66.4, -9], [111.6, -57.6, 111.6, -40], [111.6, -34, 111.6, -9], [66.4, -57.6, 111.6, -57.6],
  [-106.5, -78, -73, -78], [-106.5, -78, -106.5, -54], [-106.5, -54, -77, -54],
  // Garden walls from house to house, so that the streets have sides.
  [24.5, -49.8, 26, -49.8],
  [-38.5, -49.8, -40, -49.8],
  [-87.1, -20.1, -86.3, -17.4],
  [-118.1, -24.9, -113.2, -26.4],
  [-3, 88.7, -0.1, 84.4],
  [138.5, 6.7, 144, 7.2],
  [-45.5, 15.2, -48, 20.7],
  [34.5, 15.2, 37, 20.7],
  [83, 6.7, 90.5, 6.7],
  [-31.5, 57.2, -39, 56.2],
  [-131.6, 11.8, -140.1, 12.1],
  [-154.2, 33.4, -146.1, 29.9],
  [-16.5, 57.2, -6.8, 59],
  [-97.2, 31.7, -95, 41.6],
  [68.8, 84.7, 59, 88.7],
  [-107.6, 4.8, -118.6, 4.3],
  [-125.3, -31.8, -137.6, -29.8],
  [-41.5, 91.2, -54.6, 91.3],
  [-64.6, 90.1, -72, 79.2],
  [-13, 88.7, -26.5, 91.2],
  [108.2, 71.4, 104.3, 56.3],
].map(([x0, z0, x1, z1]) => ({ x: CX + (x0 + x1) / 2, z: (z0 + z1) / 2, yaw: Math.atan2(-(z1 - z0), x1 - x0), w: Math.hypot(x1 - x0, z1 - z0) + 0.5, d: 0.6 }))

const STALLS = ['stallFood', 'stallFish', 'stallCloth', 'stallMetal', 'stallBank']
// ---- People at their work: [x, z, yaw, who, what they do]. Those in the open take up room; `inside` stand behind a counter.
export const FOLK = [
  [35, -105, 0.4, 'porter', 'haul'], [41, -104.6, -0.6, 'porter', 'haul'], [115, -105, 0.5, 'porter', 'haul'], [121.4, -104.8, -0.5, 'gaius', 'stand'],
  [49, -109.4, 3.0, 'porter', 'work'], [55, -108.7, 2.6, 'eques', 'stand'], [-22, -109, 3.1, 'porter', 'stand'], [-31, -108.4, 1.2, 'porter', 'work'], [100, -108.6, -2, 'fuller', 'work'], [-58.6, -106.2, 2, 'porter', 'work'],
  [92, -91.8, 3.0, 'veteran', 'work'], [85.4, -91.6, 2.6, 'porter', 'stand'], [97.6, -86.6, 3.0, 'eques', 'work'], [79, -86.4, 3.2, 'eques', 'stand'],
  [-130.6, -66.8, -1.2, 'gaius', 'work'], [-138.6, -66, 1.5, 'porter', 'work'], [-29, -9.4, 3.1, 'veteran', 'stand'], [-13, -6.6, 3.1, 'nia', 'stand'], [-10.6, -6.4, 3.4, 'eques', 'stand'], [-42.6, 11.2, 3, 'nia', 'work'],
  [80.9, -33.2, 3.1, 'nia', 'stand'], [92.8, -33.4, 3.2, 'veteran', 'stand'], [104, -26.8, 1.4, 'nia', 'stand'], [66.6, 4.2, 0.4, 'gaius', 'stand'], [69, 4.3, -0.6, 'porter', 'stand'], [79.4, 4.2, 0.2, 'eques', 'stand'],
  [36, 61.4, 3.1, 'gaius', 'work'], [-184.6, 36.4, 1.6, 'fuller', 'work'], [-184.8, 103, 1.6, 'gaius', 'work'], [-190, 71.4, 2.8, 'nia', 'work'], [-182, -3.6, 1.6, 'porter', 'work'], [-187.4, 26.4, -1.2, 'fuller', 'work'],
  [83, 153.6, 1.2, 'gaius', 'work'], [228, 50.8, 1.4, 'fuller', 'work'], [247, 66.4, 2, 'porter', 'work'], [-74, -63.4, 2.4, 'veteran', 'stand'], [138, -53.4, 3.1, 'porter', 'work'], [160.6, -53.4, 3.1, 'fuller', 'work'], [-103, -31.6, 0.6, 'nia', 'stand'],
  ...[[20, 6.4], [-24, 6.6], [-38, -6.4], [8, -6.8], [134, 6], [147, -6.6], [-16, -103.6], [100, -89.9], [-90, 6], [-112, 27], [2, 60], [66, 36.6], [104, 44], [-60, -51.4], [28, -51.6], [122, -20], [-140, 28], [-58, 71], [-172, 60]].flatMap(([x, z], i) => {
    // Pairs in talk at the side of the way.
    const a = i * 1.9, who = ['vendor', 'eques', 'nia', 'gaius', 'fuller', 'veteran', 'porter', 'runner']
    return [[x + Math.cos(a) * 0.65, z + Math.sin(a) * 0.65, -Math.PI / 2 - a, who[i % 8], 'stand'], [x - Math.cos(a) * 0.65, z - Math.sin(a) * 0.65, Math.PI / 2 - a, who[(i * 3 + 1) % 8], 'stand']]
  }),
].map(([x, z, yaw, id, pose]) => ({ x: CX + x, z, yaw, id, pose, r: 0.35 }))
// One or two customers at each row of shops, stall and tavern.
const custom = (o, u, t, id) => {
  const [x, z] = turned(o.flip ? -u : u, t, o.yaw)
  FOLK.push({ x: o.x + x, z: o.z + z, yaw: o.yaw + Math.PI, id, pose: 'stand', r: 0.35 })
}
for (const [i, o] of BUILDINGS.filter((q) => q.k === 'tabernae').entries()) custom(o, [-8.8, -4.6, -0.6][i % 3], 4.3, ['nia', 'eques', 'fuller', 'runner'][i % 4]), custom(o, [7.6, 3.6][i % 2], 4.4, ['veteran', 'porter', 'nia'][i % 3])
for (const [i, o] of PROPS.filter((q) => STALLS.includes(q.k)).entries()) custom(o, i % 2 ? 0.7 : -0.8, 1.95, ['eques', 'nia', 'runner', 'fuller'][i % 4])
for (const [i, o] of BUILDINGS.filter((q) => q.k === 'tavern').entries()) custom(o, -7.4, 8.1, 'porter'), custom(o, 1, 7.2, 'runner')
// Behind the counters and the stalls: [the model, u, v in its own frame, who]
const KEEPERS = { tabernae: [[-8.2, 1.1, 'vendor'], [0, 1.1, 'nia'], [8.2, 1.1, 'gaius']], houseA: [[-4.6, 3.7, 'gaius']], houseB: [[-3, 5.5, 'vendor']], houseC: [[-2.6, 2.4, 'fuller']], houseD: [[2.2, 2.4, 'vendor']], domus: [[-10.6, 10.6, 'gaius'], [4.8, 10.6, 'nia']], tavern: [[-7, 3.9, 'gaius'], [1, 3.9, 'nia']], bakery: [[-5.7, 2.2, 'vendor']], fullery: [[-5.9, 2.9, 'fuller']], magazzini: [[-18, 8.3, 'gaius'], [-6, 8.3, 'vendor'], [6, 8.3, 'fuller']], office: [[-7.2, 5.5, 'veteran'], [7.2, 5.5, 'eques']], smithy: [[0.2, 0.9, 'gaius']] }

const PAD = 0.45
// ---- Solids: what he cannot walk through. Boxes in their own frame, and rounds.
export const SOLIDS = []
const solid = (x, z, w, d, yaw = 0) => SOLIDS.push({ x, z, w, d, yaw, c: Math.cos(yaw), s: Math.sin(yaw) })
const round = (x, z, r, rz = r, yaw = 0) => SOLIDS.push({ x, z, r, rz, c: Math.cos(yaw), s: Math.sin(yaw) })
for (const o of BUILDINGS) {
  if (o.gate)
    for (const s of [-1, 1]) {
      const [u, t] = turned((s * (o.span + o.pier)) / 2, 0, o.yaw)
      solid(o.x + u, o.z + t, o.pier, o.deep, o.yaw)
    }
  else if (o.porch)
    for (let i = 0; i < o.porch; i++) {
      // A portico: open ground between its pillars.
      const [u, t] = turned((i / (o.porch - 1) - 0.5) * (o.w - 1), o.d / 2 - 0.5, o.yaw)
      solid(o.x + u, o.z + t, 0.8, 0.8, o.yaw)
    }
  else if (o.round) round(o.x, o.z, o.round)
  else solid(o.x, o.z, o.w, o.d, o.yaw)
}
for (const o of PROPS) if (Array.isArray(o.r)) solid(o.x, o.z, o.r[0], o.r[1], o.yaw)
else if (o.r) round(o.x, o.z, o.r)
for (const o of FENCES) solid(o.x, o.z, o.w, o.d, o.yaw)
const hard = SOLIDS.length // the rest is ground nobody can cross, and people: nothing that throws shade at its foot
for (const [x, z, a, b, , yaw] of DUNES) round(CX + x, z, a, b, yaw)
for (const [x, z, a, b, yaw] of POOLS) round(CX + x, z, a + 0.6, b + 0.6, yaw)
for (const [x, z, w, d] of PANS) solid(CX + x, z, w, d)
for (const [x, z, yaw, w, d] of VINES) solid(CX + x, z, w, d, yaw)
// (Anyone who would stand in something, or in the middle of a street, stays at home.)
const midway = (x, z) => STREETS.some((q) => q.at.slice(1).some(([bx, bz], i) => {
  const [ax, az] = q.at[i], ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)))
  return Math.hypot(x - ax - ux * t, z - az - uz * t) < 1.6
}))
for (const q of FOLK.splice(0)) if (!midway(q.x - CX, q.z) && !SOLIDS.some((o) => within(o, q.x, q.z, 0.4))) FOLK.push(q)
for (const o of FOLK) round(o.x, o.z, o.r)
for (const o of SOLIDS.slice(hard)) o.soft = true
for (const o of BUILDINGS) for (const [u, t, id] of KEEPERS[o.k] || []) {
  const [x, z] = turned(o.flip ? -u : u, t, o.yaw)
  FOLK.push({ x: o.x + x, z: o.z + z, yaw: o.yaw, id, pose: 'work', y: 0.05 })
}
for (const [i, o] of PROPS.filter((q) => STALLS.includes(q.k)).entries()) {
  const [x, z] = turned(0, -0.85, o.yaw)
  FOLK.push({ x: o.x + x, z: o.z + z, yaw: o.yaw, id: ['vendor', 'gaius', 'nia', 'eques', 'vendor'][i % 5], pose: 'work' })
}
export function within(o, x, z, pad = PAD) {
  const u = (x - o.x) * o.c - (z - o.z) * o.s,
    t = (x - o.x) * o.s + (z - o.z) * o.c
  if (o.r) return (u / (o.r + pad)) ** 2 + (t / (o.rz + pad)) ** 2 < 1
  return Math.abs(u) < o.w / 2 + pad && Math.abs(t) < o.d / 2 + pad
}
// The same, sorted into 16 m squares.
const bins = new Map()
for (const o of SOLIDS) {
  const r = (o.r ? Math.max(o.r, o.rz) : Math.hypot(o.w, o.d) / 2) + 1
  for (let i = Math.floor((o.x - r) / 16); i <= (o.x + r) / 16; i++)
    for (let j = Math.floor((o.z - r) / 16); j <= (o.z + r) / 16; j++) {
      const k = i * 1000 + j
      bins.has(k) ? bins.get(k).push(o) : bins.set(k, [o])
    }
}
export const blocked = (x, z, pad = PAD) => (bins.get(Math.floor(x / 16) * 1000 + Math.floor(z / 16)) || []).some((o) => within(o, x, z, pad))
export const onQuay = (x) => x > CX - 146 && x < CX + 186
const dry = (x, z) => (onQuay(x) ? z > RIVER.bank + 1 : (x > CX - 140 && z > -96) || shore(x - CX, z) > 1.4)

export const BARGE = { x: CX - 26, z: -115.6 }
// ---- Named places for the quests (W3 to W6). Every one is on open ground he can reach, `r` metres clear all round it.
// at: what the place is about, to look at from there.
const place = (name, x, z, r, at) => ({ name, x: CX + x, z, r, at: { x: CX + at[0], z: at[1] } })
export const PLACES = {
  landing: place('The barge landing', -26, -106, 2, [-26, -115]),
  office: place('The grain office', 95, -94, 2, [89, -88]),
  scales: place('The scales of the grain office', 89, -94, 2, [89, -90.3]),
  ship: place('The grain ship', 52, -106, 2, [52, -118]), // 4.2: sacks are picked up here
  warehouse: place('The bonded warehouse', 27, -93, 2, [27, -89]), // and carried here
  'warehouse-fight': place('Before the warehouse', 0, -98, 5, [27, -92]),
  'yard-fight': place('Old Wall Lane', 26, -58, 3, [27, -64]),
  forum: place('The forum of Ostia', -6, 0, 4, [-28, -20]),
  market: place('The metal seller', 38, -5, 2, [38, -10]),
  bank: place('The money-changer', 36, 5, 2, [36, 9.6]),
  temples: place('The four temples', 89, -26, 3, [89, -48]),
  hercules: place('The temple of Hercules', -68, -66, 2, [-80, -66]),
  tavern: place('The Dolphin', 73, 2, 2, [73, 6]),
  'sea-gate': place('The Sea Gate', -176, 49, 2, [-168, 46]),
  beach: place('The beach', -202, 58, 3, [-230, 70]), // the night walk of 4.3 begins
  'beach-walk-1': place('The fishing boats', -203, 100, 3, [-193, 98]), // the lantern men stand along the walk
  'beach-walk-2': place('The wreck', -203, 146, 3, [-190, 160]),
  'beach-fight': place('Below the dunes', -199, 118, 5, [-210, 118]),
  cove: place('The cove', -146, 214, 2.5, [-182, 236]),
  'cove-fight': place('The cove’s landing', -147, 229, 3.2, [-160, 236]),
  'cove-ship': place('The ship in the cove', -154, 230, 2, [-182, 236]),
  'river-mouth': place('The river mouth', -186, -84, 2, [-230, -120]),
  marsh: place('The salt marsh', 221, 60, 2, [232, 60]),
  'porta-romana': place('Porta Romana', 194, 0, 3, [184, 0]),
  // Where a few residents can stand.
  'home-clerk': place('By the grain office door', 100, -93, 1.5, [89, -96]),
  'home-shipper': place('On the quay by the ship', 58, -103, 1.5, [52, -112]),
  'home-smith': place('Outside the smithy', 38, 65.5, 1.5, [38, 75]),
  'home-fisherman': place('By the nets', -187, 48, 1.5, [-200, 50]),
  'home-priest': place('In the temples’ court', 82, -30, 1.5, [89, -26]),
  'home-innkeeper': place('At the tavern’s corner', 66, 2, 1.5, [73, 0]),
}
export const ostia = {
  id: 'ostia',
  art: () => import('./ostia-view.js').then((v) => v.load()), // asked for through artOf() (regions.js)
  name: 'Ostia',
  bounds: [CX - 226, CX + 286, -235, 282], // x0, x1, z0, z1, whole metres
  // Where he steps ashore, and the city quay he left from (also where an older build opens the save).
  arrival: { x: CX - 26, z: -106, yaw: 0.5 },
  city: { x: city(-150), z: city(90) },
  open: (x, z) => dry(x, z) && !blocked(x, z),
  district(x, z) {
    const u = x - CX
    if (z > 196 && u < -120) return 'Ostia · The cove'
    if (u < -174 && z > -76) return 'Ostia · The beach'
    if (u < -164) return 'Ostia · The river mouth'
    if (z < -86) return 'Ostia · The river quay'
    if (u > 186) return z > 24 ? 'Ostia · The salt marsh' : 'Via Ostiensis'
    if (z > 119) return u > 10 ? 'Ostia · The south road' : 'Ostia · The pine woods'
    if (u > -60 && u < 48 && z > -40 && z < 40) return 'Ostia · The forum'
    if (u > 66 && u < 112 && z < -8 && z > -58) return 'Ostia · The four temples'
    return 'Ostia'
  },
}
