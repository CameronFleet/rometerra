// The Baths of Caracalla: its measures (the model reads them from here too), ways in, where you can walk, what is solid, seats, viewpoints and quest spots.
// Real measures in metres, times one scale (0.714). Steps, doors, benches, basins' rims and lamps stay the size of people.
// AXES: -z is the north-east FRONT (cold side, the street with the shops, the Via Appia beyond it); +z is the south-west (hot room, garden, running track, cisterns);
// +x is the south-east (towards the Via Ardeatina), -x the north-west. The model goes into the lot turned by the lot's own yaw, -0.733, with no half turn: `place`.
export const SCALE = 0.714
const { abs, hypot, floor: fl, max, min, sin, cos, atan2, PI: pi } = Math, r2 = (v) => Math.round(v * 100) / 100
const range = (n) => Array.from({ length: n }, (_, i) => i), SIDES = [1, -1]
const G = 1.02, F = 1.36 // the garden, six steps over the street; the floor of the bath block, two more
export const D = {
  X: 120.5, Z: 117, edge: 0.3, G, F, step: 0.17, tread: 0.5,
  // the bath block: 153 x 78.5, and the round hot room that stands out of it
  bx: 76.5, z0: -66, z1: 12.5, wallTop: 17.4,
  hot: { z: 15.5, r: 12.5, out: 17.8, deep: 16.9, half: 3.1, spring: 17, rise: 11.4, way: 0.349 /* 20 degrees: the side ways in */, wayHalf: 1.45, wayHigh: 4.2, sill: 0.55 },
  pool: { x: 16.1, z0: -63.4, z1: -50.2, y: F - 0.16, wall: 15.2, cols: [-18.2, -6.1, 6.1, 18.2] },
  cold: { spring: 14.9, rise: 8.6, order: 11.2, thick: 0.72, cols: [-19.35, -6.9, 6.9, 19.35], colZ: [-36.95, -21.95], bay: 13.8 },
  yard: { x0: 46, x1: 66.7, z0: -56, z1: -8.2, row: 50.2, rowN: -51.8, rowS: -12.4, order: 5.9, upper: 11.4, cz: -29.45, hemi: 8.55 },
  // the precinct
  front: { z0: -116.28, z1: -98, arcade: -113.1, bays: 21, x0: 6.4, high: 10.6, gate: 2.8 },
  side: { x0: 110, z: -28, half: 2.3 }, halls: { x0: 105, z0: -8, z1: 62, walk: 100.4 },
  back: { z: 96.4, gate: -65, half: 2.3 },
  library: { x0: 73.2, x1: 100.2, z0: 99.4, z1: 114.6, door: 86.7, half: 2.2, high: 12.5, top: 14.6 },
  seats: { x: 54, z0: 83.6, z: 88.4, r: 3.2, rows: 7, h: 0.37, t: 1.05 },
  cistern: { x: 57, z0: 97.4, high: 13.4 },
}
// Rooms of the block on the +x side, [x0, x1, z0, z1]; those with x0 = 0 lie across the middle. The other half is the same, mirrored.
export const ROOMS = {
  side: [21.1, 30.1, -63.6, -41.6], change: [31.6, 44.4, -63.6, -41.6], vest: [48.4, 65.6, -63.6, -57.6], yard: [46, 66.7, -56, -8.2],
  flank: [22.4, 33.4, -38, -20.9], cold: [0, 20.7, -38, -20.9], north: [0, 4.6, -47.2, -38], deck: [0, 19.3, -50.2, -47.2], strip: [16.1, 19.3, -63.6, -47.2],
  south: [0, 2, -20.9, -14.6], warm: [0, 4.6, -14.6, -3.2], passage: [4.9, 47, -5.4, -2.2], care: [24, 36, -2.2, 10.4], sweat: [50, 66, -5.6, 10.4],
}
// Openings through walls: [x0, x1, z0, z1, the way you walk through ('x' or 'z'), height, what it joins].
export const DOORS = [
  [23.9, 27.3, -66, -63.6, 'z', 4.6, 'out side'], [55.2, 58.8, -66, -63.6, 'z', 4.6, 'out vest'], [55.3, 58.7, -57.6, -56, 'z', 4.6, 'vest yard'],
  [19.3, 21.1, -61.6, -49.8, 'x', 8.6, 'strip side'], [30.1, 31.6, -54.2, -50.8, 'x', 4.6, 'side change'], [44.4, 46, -55.7, -52.4, 'x', 4.4, 'change yard'],
  [24.3, 27.7, -41.6, -38, 'z', 4.8, 'side flank'], [20.7, 22.4, -36.3, -22.6, 'x', 9.4, 'cold flank'], [33.4, 38, -31.15, -27.75, 'x', 5, 'flank hemi'],
  [0, 4.6, -38.5, -37.5, 'z', 9.4, 'cold north'], [0, 4.6, -47.7, -46.7, 'z', 9.4, 'north deck'], [16.1, 19.3, -50.7, -49.7, 'z', 0, 'deck strip'],
  [0, 2, -21.4, -20.4, 'z', 5, 'cold south'], [0, 2, -15.1, -14.1, 'z', 5, 'south warm'], [0, 1.95, -3.2, 3.6, 'z', 5, 'warm hot'],
  [55.3, 58.7, -8.2, -5.6, 'z', 4.4, 'yard sweat'], [47, 50, -5.35, -2.25, 'x', 4.2, 'passage sweat'], [25.6, 34.4, -2.7, -1.7, 'z', 6, 'passage care'], [28.2, 31.8, 10.4, 12.5, 'z', 4.4, 'care out'],
]
export const doorsOut = [[25.6, -66, -1], [57, -66, -1], [30, 12.5, 1]] // [x, z, which way is out]
const Y = D.yard, H = D.hot
// ---- columns [x, z, radius]
export const yardCols = [...range(12).filter((i) => i !== 5 && i !== 6).map((i) => [Y.row, Y.rowN + (i * (Y.rowS - Y.rowN)) / 11]), [Y.row, Y.cz - 2.75], [Y.row, Y.cz + 2.75], ...range(4).flatMap((i) => [Y.rowN, Y.rowS].map((z) => [Y.row + ((i + 1) * (Y.x1 - Y.row)) / 5 + (i < 2 ? -0.35 * i : 0.35 * (3 - i)), z]))]
export const hemiCols = [-7.3, -4.6, -2.2, 2.2, 4.6, 7.3].map((d) => [46.25, Y.cz + d])
export const screens = [...[-57.6, -53.8].map((z) => [20.2, z]), ...[-32.6, -26.3].map((z) => [21.55, z]), [3.35, -45.9], [27.4, -1.9], [32.6, -1.9]] // in wide openings
export const coldCols = D.cold.cols.flatMap((x) => D.cold.colZ.map((z) => [x, z]))
// ---- what stands inside, on the floor of the block: [x, z, width, depth, height, side (0: both, mirrored; 1, -1: only there)]
export const inThings = {
  tub: [27.9, -26.2, 2.3, 4.4, 1.5, 0], bull: [71.6, Y.cz, 4.6, 3.6, 5, 1], troilus: [71.4, Y.cz, 2.4, 2.4, 4.4, -1], ring: [58.6, -38.4, 0.4, 0.4, 0.4, 0],
  benchA: [32.05, -58.9, 0.9, 8.2, 0.5, 0], benchB: [32.05, -46.2, 0.9, 7.9, 0.5, 0], benchC: [43.95, -47, 0.9, 9.6, 0.5, 0], benchD: [43.95, -59.9, 0.9, 6.6, 0.5, 0], table: [38, -46.6, 1.6, 3, 1.7, 0],
  couch: [33.6, 3.4, 2.7, 1.3, 0.9, 0], couch2: [33.6, 7.2, 2.7, 1.3, 0.9, 0], shelf: [24.4, 5, 0.8, 5.2, 2.2, 0], sweatA: [50.55, 4.6, 1.1, 10.4, 0.95, 0], sweatB: [65.45, 2.4, 1.1, 14.6, 0.95, 0], sweatC: [58, 9.85, 12, 1.1, 0.95, 0], brazier: [58, 1.6, 1.6, 1.6, 1.4, 0],
  // the two resting in the cold hall: Hercules by the hall's north-west end, his twin across from him
  hercules: [-16.4, -23.9, 0, 0, 0, 9], lampA: [15.4, -23.1, 0.5, 0.5, 2.6, 0], lampB: [15.4, -35.8, 0.5, 0.5, 2.6, 0], lampC: [24.0, -36.6, 0.5, 0.5, 2.6, 0], lampD: [38, -61.8, 0.5, 0.5, 2.6, 0], lampE: [15.98, -48.7, 0.5, 0.5, 2.6, 0], lampF: [48.1, -54.4, 0.5, 0.5, 2.6, 0], lampG: [48.1, -9.8, 0.5, 0.5, 2.6, 0], lampH: [60, -62.6, 0.5, 0.5, 2.6, 0],
  flora: [24.1, -44.0, 1.5, 1.5, 4.4, 1], asclepius: [24.1, -44.0, 1.5, 1.5, 4.4, -1],
}
delete inThings.hercules; delete inThings.ring
export const HERC = { x: 21.55, z: -29.45 } // between the two columns at either end of the cold hall, looking into it: the resting one at the north-west end, his twin at the south-east
// pools: [x0, x1, z0, z1, height of the rim over the floor]
export const coldPools = [[7.4, 19.3, -46.6, -38.3], [7.4, 19.3, -20.6, -12.4]], warmPools = [[4.6, 7.2, -13.8, -8.2]]
// balls on the sand, the rack of weights, the pedestals of the pool's outer giants
export const gear = [[53, -45.4, 0.9, 0.9], [63.6, -13.9, 0.9, 0.9], [52.4, -14.4, 0.9, 0.9], [64.8, -20.4, 0.6, 1.9], [18.2, -62.55, 2.1, 2.05]]
export const troughs = [-10, 0, 10] // drinking troughs on the front of the block
// ---- the precinct: trees, basins, statues, benches: [x, z], on the garden
const row = (x0, x1, z, n) => range(n).map((i) => [r2(x0 + ((x1 - x0) * i) / (n - 1)), z]), rowZ = (x, z0, z1, n) => range(n).map((i) => [x, r2(z0 + ((z1 - z0) * i) / (n - 1))])
export const planes = [...row(13, 45, -90.4, 5), ...row(13, 45, -78, 5), ...rowZ(91.5, -56, -40, 3), ...rowZ(91.5, -14, 26, 6), ...row(28, 66, 79.2, 5)].flatMap(([x, z]) => SIDES.map((e) => [e * x, z]))
export const cypresses = [...row(54, 72, -91.5, 4), ...rowZ(84.6, -56, -40, 4), ...rowZ(84.6, -14, 26, 8), [95, 91], [77, 91], [104, 70], [104, 80]].flatMap(([x, z]) => SIDES.map((e) => [e * x, z]))
export const basins = [[87, -80], [87, 45]].flatMap(([x, z]) => SIDES.map((e) => [e * x, z])), BASIN = 3.4
export const bases = [[7.4, -93], [7.4, -84], [7.4, -75], [56, 21.5], [68, 21.5], [24, 33]].flatMap(([x, z], i) => SIDES.map((e) => [e * x, z, i])) // statues along the ways
export const benches = [[20, -84.2, 0], [37, -84.2, 0], [80.4, -71, 0], [94, -71, 0], [88, -8, 0], [88, 14, 0], [40, 73.8, 0], [58, 73.8, 0]].flatMap(([x, z, t]) => SIDES.map((e) => [e * x, z, t]))
export const gardenLamps = [[4.9, -96.6], [4.9, -69.6], [22, -69], [30, -69], [53, -69], [61, -69], [27, 15.5], [34, 15.5], [104, -31.6], [104, -24.4], [82, 94.6], [91.4, 94.6], [16, 82.8], [46, 82.8], [28.5, -84.2], [45, -84.2]].flatMap(([x, z]) => SIDES.map((e) => [e * x, z])).concat([[-61.4, 94.6], [-68.6, 94.6]])
export const beds = [[5, 26, 44, 50], [5, 26, 55, 61], [41, 72, 28, 36], [50, 74, -87.4, -76], [46, 62, 63.6, 72]].flatMap(([x0, x1, z0, z1]) => SIDES.map((e) => [Math.min(e * x0, e * x1), Math.max(e * x0, e * x1), z0, z1])) // flower beds between clipped hedges
export const fields = { sand: [-58, -34, 41, 62], ball: [34, 58, 41, 62], track: [-54, 54, 84.6, 88.4], posts: [[-50, 86.5], [50, 86.5]] } // wrestling ring, ball court, running track
export const furnace = { x: -46.5, z: 15.35, w: 11, d: 5.7 }, woodpile = [-38.2, 14.6, 4.6, 2.6] // the furnace gallery leans on the bath house, under the heated rooms
export const lowDoor = { x: -104.6, z: 70 } // the way down that nobody explains
// ---- the people, as marked places for routines.js (its first lines say what each entry means). Nobody is part of the model.
export const POOL = { x0: -D.pool.x + 0.35, x1: D.pool.x - 0.35, z0: D.pool.z0 + 1.9, z1: D.pool.z1 - 0.3, y: D.pool.y } // the water of the open-air pool that one can be in
export const hotPoint = (k, u, r) => { const a = (k * pi) / 4; return [u * cos(a) + r * sin(a), D.hot.z - (r * cos(a) - u * sin(a))] } // bay k (0 at the warm room, 2 to the south-east, 4 to the south-west), u along it, r from the middle
export const TRIGON = { x: 58.4, z: -40.6, r: 3.6 }, RING = { x: -57.2, z: -28.6, r: 3.4 } // the ball game's triangle in the one yard, the wrestlers' sand in the other: he can join in both
export const places = (() => {
  const out = [], W = [0xf6ead0, 0xe58f78, 0xf0b02e, 0x9fc2c4]
  const put = (id, does, x, z, yaw = 0, y = F, more = {}) => out.push({ id, building: 'caracalla', does, x: r2(x), z: r2(z), yaw, y, ...more })
  const group = (id, does, y, list, more = {}) => list.forEach(([x, z, yaw = 0, own], i) => put(id + i, does, x, z, yaw, y, { with: list.map((_, j) => id + j).filter((_, j) => j !== i), ...more, ...own }))
  // ---- the open-air pool: laps up and down it, talkers by the edge, a game of dice where one dries off
  const w = POOL.y, lap = (x0, x1, z, d) => [[x0, z - d], [x1, z - d], [x1 + 0.6, z], [x1, z + d], [x0, z + d], [x0 - 0.6, z]]
  put('swim-a', 'swim', -12, -58.4, 0, w, { path: lap(-12.5, 12.5, -58.6, 0.9), first: true }); put('swim-b', 'swim', 8, -55.2, 0, w, { path: lap(-10, 12, -55.4, 0.8), out: [10.2, -49.4] }); put('swim-c', 'swim', -4, -55.2, 0, w, { path: lap(-10, 12, -55.4, 0.8) })
  put('wade-a', 'water', -8.6, -52.2, 0.3, w, { out: [-8.6, -49.3], first: true }); put('wade-b', 'water', -6.6, -52.1, -1.2, w, { out: [-6.2, -49.3] }); put('wade-c', 'water', 3.2, -52.4, 2.6, w, { out: [3.2, -49.3] }); put('wade-d', 'water', 13.4, -53.2, -0.6, w)
  put('edge-a', 'sit', -13.6, -50.3, pi, F, { look: { dress: 'towel', c: 0x2f8fa3 }, first: true }); put('edge-b', 'sit', 5.4, -50.3, pi, F); put('edge-c', 'sit', 6.5, -50.3, pi, F, { look: { dress: 'towel', c: 0xe58f78 } })
  group('dice-', 'dice', F, [[17.7, -58.9], [18.6, -57.9], [17.4, -57.5]], { first: true }); group('deck-', 'argue', F, [[-17.2, -57.2], [-18.4, -57.6]])
  put('deck-sweep', 'sweep', -12, -48.4, 0, F, { path: [[-14.5, -48.3], [-5.5, -48.2]], look: { dress: 'tunic', c: 0x4f7d5c } })
  // ---- the halls beside it, where one leaves one's clothes
  put('peg-a', 'sit', 32.4, -47.4, pi / 2, F + 0.5); put('peg-b', 'sit', 43.6, -44.5, -pi / 2, F + 0.5, { look: { dress: 'tunic', c: 0x7f9a44 } }); put('peg-c', 'sit', -32.4, -57.2, -pi / 2, F + 0.5); put('peg-d', 'sit', -43.6, -48.8, pi / 2, F + 0.5)
  put('peg-e', 'scrape', 36.2, -55.4, 1.2); put('peg-f', 'scrape', -35.4, -51.6, -2)
  put('peg-sweep', 'sweep', -38, -57, 0, F, { path: [[-39.5, -58.6], [-35, -56]], look: { dress: 'tunic', c: 0x2f8fa3 } }); group('clothes-', 'argue', F, [[39.9, -49.6], [38.7, -50]], { first: true })
  put('hall-a', 'walk', 25.4, -55.6, 2.4); put('hall-b', 'walk', -25.6, -46.6, -0.4)
  // ---- the cold hall and its plunge pools
  put('cold-a', 'water', 12.4, -41.4, -0.4, F + 0.34, { out: [12.4, -36.9] }); put('cold-b', 'water', 15.4, -42.6, 2, F + 0.34); put('cold-c', 'water', -14.2, -17.2, 2.9, F + 0.34, { out: [-14.2, -22.2] }); put('cold-d', 'water', -10.6, -16.4, 0.6, F + 0.34); put('cold-e', 'water', -13, -42.2, 0, F + 0.34)
  group('hall-', 'argue', F, [[-4.6, -33.2], [-3.4, -32.6], [-4.2, -31.8]], { first: true }); for (const [i, [x, z]] of [[6.2, -25.2], [-12.6, -30.6], [11, -31.4], [1.2, -44]].entries()) put('cold-walk' + i, 'walk', x, z, i)
  put('cold-sweep', 'sweep', 2, -23, 0, F, { path: [[-9, -23.2], [9, -23.2]], look: { dress: 'tunic', c: 0x9a5a34 } })
  // ---- the south-east yard: the three-cornered game, a pair with a ball, weights
  group('trigon', 'ball', F, range(3).map((i) => [TRIGON.x + TRIGON.r * sin((i * 2 * pi) / 3), TRIGON.z + TRIGON.r * cos((i * 2 * pi) / 3), 0, { look: { dress: 'tunic', c: [0xb0301f, 0x2b8290, 0xe0a13a][i] } }]), { first: true })
  group('pair-', 'ball', F, [[54.6, -26.8], [59.4, -23.4]]); put('lift-a', 'weights', 63, -18.6, -1.8, F, { first: true }); put('lift-b', 'weights', 62.4, -21.6, -1.2); put('oil-a', 'scrape', 64.6, -33.8, -1.4); put('oil-b', 'scrape', 53.4, -17.6, 0.6); group('yard-', 'argue', F, [[52.8, -33.2], [54, -32.4]])
  put('yard-walk', 'walk', 48.2, -40.4, 0.2); put('yard-sweep', 'sweep', 48.1, -20, 0, F, { path: [[48.1, -24], [48.1, -14]], look: { dress: 'tunic', c: 0xc4302b } })
  // ---- the north-west yard: the ring, with some who know better than the two in it
  group('wrestle', 'wrestle', F, [[RING.x - 0.8, RING.z], [RING.x + 0.8, RING.z]], { first: true, look: { dress: 'tunic', c: 0xb0301f } }); out.at(-1).look = { dress: 'tunic', c: 0xf0dcb0 }
  group('judges-', 'argue', F, [[-54.2, -33.4], [-53.2, -32.6], [-53.4, -34]]); put('lift-c', 'weights', -59.8, -41, -0.6); put('lift-d', 'weights', -62.4, -39.6, 0.8); put('oil-c', 'scrape', -63.4, -20.6, 1.2); group('west-', 'ball', F, [[-54.6, -46.4], [-61.6, -46.8], [-58.2, -42.8]])
  put('west-walk', 'walk', -48.2, -22, pi); put('west-sweep', 'sweep', -48.1, -40, 0, F, { path: [[-48.1, -44], [-48.1, -34]], look: { dress: 'tunic', c: 0x5f8a5a } })
  // ---- the hot side: the pools round the great room, the sweating rooms, the couches
  for (const [i, [k, u]] of [[2, -1.4], [2, 1.1], [3, 0.4], [4, 1.2], [5, -0.7], [6, 0.8], [7, 1.4]].entries()) { const [x, z] = hotPoint(k, u, 14.4); put('hot-' + i, 'water', x, z, (-k * pi) / 4, F + 0.42, { look: { dress: 'towel', c: W[i % 4] }, first: i === 3 }) }
  group('steam-', 'argue', F, [[5.8, 14.2], [6.8, 15.2]]); put('hot-walk', 'walk', -7.4, 18.6, 1); put('hot-walk2', 'walk', 2.6, 23, pi)
  for (const [i, [x, z, yaw]] of [[61.6, 9.7, pi], [57.2, 9.7, pi], [50.75, 5.4, pi / 2], [65.25, -1.8, -pi / 2], [-54.6, 9.7, pi], [-65.25, 3.2, pi / 2], [-50.75, 1.6, -pi / 2]].entries()) put('sweat-' + i, 'sit', x, z, yaw, F + 0.55)
  for (const e of SIDES) { group(e > 0 ? 'couch-' : 'couch2-', 'massage', F, [[e * 33.6, 3.4, pi / 2, { y: F + 0.82, look: { dress: 'towel', c: 0xf6ead0 } }], [e * 33.6, 4.75, pi, { look: { dress: 'tunic', c: e > 0 ? 0xe0a13a : 0x2b8290 } }]]); put(e > 0 ? 'oil-d' : 'oil-e', 'scrape', e * 27.6, 6.4, e) }
  // ---- the garden: benches, the playing fields, runners, the seats round their track
  for (const [i, [x, z]] of [[20.4, -84.2], [-37.6, -84.2], [94.4, -71], [88.6, -8], [-87.6, 14], [40.6, 73.8], [-58.4, 73.8]].entries()) put('bench-' + i, 'sit', x, z - 0.05, pi, G + 0.5, { look: { dress: i % 3 ? 'tunic' : 'towel' } })
  group('field-', 'wrestle', G, [[-47.6, 51.4], [-45.9, 51.4]]); group('court-', 'ball', G, [[43, 48.6], [49.6, 55.4], [50.4, 48]]); group('sand-', 'argue', G, [[-39.6, 46.2], [-38.4, 46.8]])
  for (const [i, x] of [-15, 22, -40].entries()) put('run-' + i, 'run', x, 86.2, pi / 2, G, { path: [[-47, 85.6], [47, 85.6], [47, 87.4], [-47, 87.4]] })
  for (const [i, [x, k]] of [[-21, 3], [-19.6, 3], [-6, 5], [9, 2], [10.4, 2], [11.8, 2], [30, 4], [31.4, 4], [-38, 6], [22, 7]].entries()) put('seat-' + i, 'sit', x, D.seats.z + (k - 0.42) * D.seats.t, pi, G + k * D.seats.h, { look: { dress: 'tunic' } })
  for (const [i, [x, z]] of [[1.6, -90], [-3, -86], [27.6, -70], [-55, -72], [34, -80], [-97, 0], [-30, 66], [66, 60], [-74, 50], [80, 20]].entries()) put('garden-' + i, 'walk', x, z, i, G, { look: { dress: 'tunic' } })
  put('garden-sweep', 'sweep', 0, -72, 0, G, { path: [[-8, -71.5], [8, -71.5]], look: { dress: 'tunic', c: 0x9a5a34 } })
  put('stoker', 'stoke', -49.7, 15.2, 2.4, 0)
  return out
})()
// ---- heights
const inRect = (x, z, [x0, x1, z0, z1], m = 0) => x > (x0 === 0 ? -1 : x0 + m) && x < x1 - m && z > z0 + m && z < z1 - m
const boxAt = (x, z, [a, c, w, d], m = 0.28) => abs(x - a) < w / 2 + m && abs(z - c) < d / 2 + m
function hotFloor(x, z) { // the round room, the ways through its piers
  const ax = abs(x), dz = H.z - z, r = hypot(ax, dz), a = atan2(ax, dz) // a: 0 at the warm room
  if (r < H.r - 0.8) return F
  if (a < 0.62 && r < 21.6) { const o = r * sin(a - H.way), l = r * cos(a - H.way); if (l > 0 && abs(o) < H.wayHalf - 0.3 && z < 5 && z > -2.6) return F }
  return null
}
function blockFloor(x, z) {
  const ax = abs(x), e = x < 0 ? -1 : 1
  let y = null
  for (const [n, q] of Object.entries(ROOMS)) if (inRect(ax, z, q, 0.36) || (q[0] === 0 && ax < q[1] - 0.36 && z > q[2] + 0.36 && z < q[3] - 0.36)) { y = F; break }
  if (y === null) for (const [x0, x1, z0, z1, way] of DOORS) if (way === 'z' ? ax > (x0 ? x0 + 0.34 : -1) && ax < x1 - 0.34 && z > z0 - 0.4 && z < z1 + 0.4 : z > z0 + 0.34 && z < z1 - 0.34 && ax > x0 - 0.4 && ax < x1 + 0.4) { y = F; break }
  if (y === null && ax > 37.8 && ax < 46.6 && hypot(ax - 46, z - Y.cz) < Y.hemi - (abs(z - Y.cz) < 1.36 ? 0 : 0.95)) y = F
  if (y === null) y = hotFloor(x, z)
  if (y === null) return null
  // the recesses of the yards are look-only; so are pools
  if (yardCols.some(([a, c]) => hypot(ax - a, z - c) < 0.66) || hemiCols.some(([a, c]) => hypot(ax - a, z - c) < 0.62) || screens.some(([a, c]) => hypot(ax - a, z - c) < 0.8) || coldCols.some(([a, c]) => hypot(x - a, z - c) < 1.3)) return null
  if ((z < -61.4 && ax < 19.4) || (abs(ax - 46.2) < 1 && abs(z - Y.cz) > 5.9 && abs(z - Y.cz) < Y.hemi)) return null
  if (hypot(ax - HERC.x, z - HERC.z) < 1.8) return null
  for (const q of Object.values(inThings)) if ((!q[5] || q[5] === e) && boxAt(ax, z, q)) return null
  if (gear.some((q) => boxAt(ax, z, q))) return null
  return y
}
// Seats of the running track: distance outside its edge gives the row. The edge: straight, with quarter rounds at both ends.
export function seatD(x, z) { const S = D.seats, u = max(0, abs(x) - (S.x - S.r)), v = max(0, z - (S.z - S.r)); return z < S.z0 ? -1 : u && v ? hypot(u, v) - S.r : max(u - S.r, v - S.r) }
export const seatY = (d) => (d <= 0 ? G : G + D.seats.h * min(D.seats.rows, fl(d / D.seats.t) + 1))
export function height(x, z) {
  const ax = abs(x), S = D.side, B = D.back, L = D.library, T = D.front, up = (t) => D.step * min(6, max(0, fl(t / D.tread) + 1)) // six steps from the street
  // ---- the street, the arcade and the front gate
  if (z < T.z1) {
    if (z < T.arcade - 0.3) { if (z > T.arcade - 1.15 && ax > T.gate + 0.2) return null; if (ax > 118.9 || z < -122 || (ax > T.gate - 0.34 && ax < 6.6 && z > T.z0 - 0.75)) return null; if (z < T.z0) return z > T.z0 - 0.75 && !inArch(ax) ? null : 0; return z < T.z0 + 1.15 && !inArch(ax) ? null : (ax > 3 && ax < 6.1 && z < -114.6) ? null : 0 }
    return ax < T.gate - 0.34 ? up(z - T.arcade - 1) : null
  }
  if (ax > S.x0 - 0.8) {
    if (ax > 119.8 && ax < 121 && abs(z - S.z) > S.half - 0.5 && abs(z - S.z) < 4) return null
    if (abs(z - S.z) > S.half - 0.32 || ax > 124) return ax > 120.2 && ax < 124 && abs(z - S.z) < 4 ? 0 : null; return ax > 120.2 ? 0 : up(120.2 - ax) }
  if (z < T.z1 + 1 && ax > T.gate - 0.3) return null
  if (z > B.z - 1.15) {
    if (abs(x - B.gate) < (z > 116.7 ? 4 : B.half - 0.32) && z < 121) return z > 116.7 ? 0 : z < B.z ? G : up(116.7 - z)
    if (z > 116.4) return null
    // the library, x > 0
    if (abs(x - L.door) < L.half - 0.32 && z < L.z0 + 0.4) return G + min(2, max(0, fl((z - B.z) / 0.5) + 1)) * D.step
    if (x > L.x0 && x < L.x1 && z > L.z0) return libraryFloor(x, z)
    if (ax < D.seats.x + 8) { const d = seatD(x, z); return d > 0 && d < D.seats.rows * D.seats.t - 0.1 && z > D.seats.z0 + 1.5 ? seatY(d) : null }
    return null
  }
  // ---- the bath block and its steps
  if (ax < D.bx + 0.3 && z > D.z0 - 0.3 && z < D.z1 + 0.3) return blockFloor(x, z)
  if (hypot(x, z - H.z) < H.out + 1.4) return hypot(x, z - H.z) < H.r ? blockFloor(x, z) : null
  for (const [a, c, s] of doorsOut) { const t = (z - c) * s; if (abs(ax - a) < 3.3 && t > 0 && t < (abs(ax - a) < 2.9 ? 2.6 : 2.3)) return abs(ax - a) > 1.9 && t < 2.3 ? null : t < 1.6 ? F : t < 2.1 ? F - 0.17 : G }
  if (ax < D.bx + 0.9 && z > D.z0 - 0.9 && z < D.z1 + 0.9) return null
  if (z > D.z0 - 2.1 && z < D.z0 && troughs.some((t) => abs(x - t) < 2.25)) return null
  // ---- the halls along the sides, with their walk
  if (z > D.halls.z0 - 0.95 && z < D.halls.z1 + 0.95 && ax > D.halls.x0 - 0.4) return null
  if (hallCols.some(([a, c]) => hypot(ax - a, z - c) < 0.62)) return null
  // ---- the garden
  if (planes.some(([a, c]) => hypot(x - a, z - c) < 1.2) || cypresses.some(([a, c]) => hypot(x - a, z - c) < 1.3) || basins.some(([a, c]) => hypot(x - a, z - c) < BASIN + 0.35)) return null
  if (bases.some(([a, c]) => abs(x - a) < 1.05 && abs(z - c) < 1.05) || gardenLamps.some(([a, c]) => hypot(x - a, z - c) < 0.62) || benches.some(([a, c]) => boxAt(x, z, [a, c, 2.6, 0.6]))) return null
  if (boxAt(x, z, [furnace.x, furnace.z, furnace.w, furnace.d]) || boxAt(x, z, woodpile) || boxAt(x, z, [lowDoor.x, lowDoor.z, 5, 5.4]) || fields.posts.some(([a, c]) => hypot(x - a, z - c) < 0.7)) return null
  if (beds.some(([a, c, g, h]) => x > a + 0.1 && x < c - 0.1 && z > g + 0.1 && z < h - 0.1)) return null
  // the seats round the track
  const d = seatD(x, z)
  if (d > 0) { if (d > D.seats.rows * D.seats.t + 1.6) return ax > D.seats.x + 1 && ax > D.seats.x + D.seats.rows * D.seats.t + 0.6 ? G : null; return d < D.seats.rows * D.seats.t - 0.1 && z > D.seats.z0 + 1.5 ? seatY(d) : null }
  if (z > D.seats.z0 - 0.3 && z < D.seats.z0 + 1.6 && ax > D.seats.x - 0.3 && ax < D.seats.x + D.seats.rows * D.seats.t + 0.3) return null
  return G
}
const T = D.front, bayW = (T.x1 = 119.9, (T.x1 - T.x0) / T.bays)
export const BAY = bayW
function inArch(ax) { if (ax < T.gate + 0.2) return ax < T.gate - 0.3; const q = (ax - T.x0) / bayW; return q > 0 && q < T.bays && abs(q - fl(q) - 0.5) * bayW < 1.62 }
export const hallCols = range(12).map((i) => [D.halls.walk, r2(D.halls.z0 + 1.4 + (i * (D.halls.z1 - D.halls.z0 - 2.8)) / 11)])
// The library: three low steps round three sides under the book niches; tables in the middle.
export const libThings = { tableA: [80.4, 106.2, 1.4, 3.7, 1.3], tableB: [93, 106.2, 1.4, 3.7, 1.3], lampA: [86.7 - 4.4, 110, 0.5, 0.5, 2.6], lampB: [86.7 + 4.4, 110, 0.5, 0.5, 2.6], statue: [86.7, 113.6, 3.4, 2.6, 6] }
export const LF = G + 0.34
function libraryFloor(x, z) {
  const L = D.library, d = min(x - L.x0, L.x1 - x, L.z1 - z)
  if (d < 0.75 || (abs(abs(x - L.door) - 4.1) < 0.8 && z > 113.1) || z < L.z0 + 0.36 || Object.values(libThings).some((q) => boxAt(x, z, q))) return null
  return LF + (d < 1.35 ? 0.34 : d < 1.85 ? 0.17 : 0)
}
// ---------------------------------------------------------------- solid parts: [u, v, width, depth, from, to, turn]
export const boxes = { range: [], garden: [], back: [], block: [], pool: [], cold: [], yards: [], hot: [], library: [], shut: [], shutlib: [] }
{ // walls of the block: everything that is neither room nor door, joined into long boxes
  const open = [...Object.values(ROOMS), ...DOORS.map((d) => d.slice(0, 4)), [37.45, 46, -38, -20.9], [66.7, 74.4, -47, -12], [0, 18.6, -2.2, 12.5], [4.6, 7.8, -14, -8], ...coldPools.map((q) => q), [0, 19.3, -63.6, -47.2]]
  const xs = [...new Set([0, D.bx, ...open.flatMap((q) => [q[0], q[1]])])].filter((v) => v <= D.bx).sort((a, c) => a - c), zs = [...new Set([D.z0, D.z1, ...open.flatMap((q) => [q[2], q[3]])])].filter((v) => v >= D.z0 && v <= D.z1).sort((a, c) => a - c)
  let runs = []
  const done = [], close = (q) => { if (q[1] - q[0] > 0.05 && q[3] - q[2] > 0.05) done.push(q) }
  for (let j = 0; j < zs.length - 1; j++) {
    const z = (zs[j] + zs[j + 1]) / 2, now = []; let from = null
    for (let i = 0; i < xs.length; i++) { const x = (xs[i] + xs[i + 1]) / 2, solid = i < xs.length - 1 && !open.some((q) => x > q[0] && x < q[1] && z > q[2] && z < q[3]); if (solid && from === null) from = xs[i]; if (!solid && from !== null) { now.push([from, xs[i]]); from = null } }
    const next = []
    for (const q of runs) { const k = now.findIndex((n) => n[0] === q[0] && n[1] === q[1]); if (k < 0) close(q); else { q[3] = zs[j + 1]; next.push(q); now.splice(k, 1) } }
    runs = [...next, ...now.map((n) => [n[0], n[1], zs[j], zs[j + 1]])]
  }
  runs.forEach(close)
  for (const [x0, x1, z0, z1] of done) for (const e of x0 === 0 ? [0] : SIDES) boxes.block.push(e ? [r2((e * (x0 + x1)) / 2), r2((z0 + z1) / 2), r2(x1 - x0), r2(z1 - z0), 0, F + 14] : [0, r2((z0 + z1) / 2), r2(2 * x1), r2(z1 - z0), 0, F + 14])
  const put = (l, x, z, w, d, y0, y1, turn) => { for (const e of SIDES) l.push([r2(e * x), r2(z), r2(w), r2(d), r2(y0), r2(y1), ...(turn ? [r2(e * turn)] : [])]) }
  for (let i = 0; i < 9; i++) { const a = -pi / 2 + ((i + 0.5) * pi) / 9; if (i === 4) continue; put(boxes.block, 46 - cos(a) * (Y.hemi + 0.45), Y.cz + sin(a) * (Y.hemi + 0.45), 2.3, 3.2, 0, F + 9, a) } // round the half-round rooms
  for (const [x, z] of yardCols) put(boxes.yards, x, z, 0.8, 0.8, 0, F + Y.order)
  for (const [x, z] of hemiCols) put(boxes.yards, x, z, 0.8, 0.8, 0, F + 8)
  for (const [x, z] of screens) put(x > 25 ? boxes.hot : boxes.cold, x, z, 1.1, 1.1, 0, F + 8)
  for (const [x, z] of coldCols) boxes.cold.push([x, z, 1.9, 1.9, 0, F + 11])
  for (const q of coldPools) put(boxes.cold, (q[0] + q[1]) / 2, (q[2] + q[3]) / 2, q[1] - q[0], q[3] - q[2], 0, F + 0.7)
  boxes.cold.push([0, (D.pool.z0 + D.pool.z1) / 2, 2 * D.pool.x, D.pool.z1 - D.pool.z0, 0, F + 0.7]); for (const x of D.pool.cols) boxes.cold.push([x, -62.7, 1.8, 1.8, 0, F + 11])
  for (const e of SIDES) boxes.cold.push([e * HERC.x, HERC.z, 2.7, 2.7, 0, F + 5.4])
  for (const q of warmPools) put(boxes.hot, (q[0] + q[1]) / 2, (q[2] + q[3]) / 2, q[1] - q[0], q[3] - q[2], 0, F + 0.7)
  for (const [n, [x, z, w, d, h, s]] of Object.entries(inThings)) for (const e of s ? [s] : SIDES) (/^(tub|bench|table|lamp[A-E]|flora|ascl)/.test(n) ? boxes.cold : /^(bull|troil|lamp[F-H])/.test(n) ? boxes.yards : boxes.hot).push([e * x, z, w, d, F, F + (/^bench/.test(n) ? 4.6 : /^couch/.test(n) ? 1.5 : h)])
  put(boxes.yards, 70.55, -29.5, 7.8, 35, 0, F + 9) // the raised floors of the three rooms beside each yard
  // the hot room: its piers, pools and outer wall
  for (let k = 0; k < 8; k++) {
    if (k) { const [x, z] = hotPoint(k, 0, (H.r - 0.9 + H.deep) / 2), t = -(k * pi) / 4; boxes.hot.push([r2(x), r2(z), 2 * H.half + 0.6, H.deep - H.r + 0.9, 0, F + 0.9, r2(t)]); const [X, Q] = hotPoint(k, 0, H.deep + 0.45); boxes.block.push([r2(X), r2(Q), 2 * H.half + 1, 0.9, 0, F + 14, r2(t)]) }
    if (k !== 0 && k !== 7) { const a = ((k + 0.5) * pi) / 4, r = (H.r + H.out + 1.2) / 2; boxes.block.push([r2(r * sin(a)), r2(H.z - r * cos(a)), 3.7, H.out + 1.2 - H.r, 0, F + 14, r2(-a)]) }
  }
  for (const e of SIDES) for (const [a, w] of [[0.196, 0.75], [0.51, 0.72]]) boxes.block.push([r2(e * 14.6 * sin(a)), r2(H.z - 14.6 * cos(a)), w, 3.9, 0, F + 14, r2(-e * a)]) // either side of the ways through
  // the solid ground between the round room, its slanting ways and the rooms beside it, in slices
  for (let z = -2.2; z < 12.4; z += 0.9) {
    const z1 = min(12.5, z + 0.9), mid = (z + z1) / 2, t = (H.z - mid) * Math.tan(H.way), w = H.wayHalf / cos(H.way), away = hypot(0, 0)
    if (mid < 3.8) { if (t - w - 2.15 > 0.2) put(boxes.block, (2 + t - w - 0.15) / 2, mid, t - w - 2.15, z1 - z, 0, F + 14); put(boxes.block, (t + w + 0.3 + 23.7) / 2, mid, 23.7 - t - w - 0.3, z1 - z, 0, F + 14) }
    else { const x = Math.sqrt(max(0, H.out ** 2 - (H.z - mid) ** 2)); if (x < 23) put(boxes.block, (x + 23.7) / 2, mid, 23.7 - x, z1 - z, 0, F + 14) }
  }
  for (const x of [24.8, 35.2]) put(boxes.block, x, -2.2, 1.6, 1.1, 0, F + 6)
  for (const [x, z, w, d] of gear.slice(0, 4)) put(boxes.yards, x, z, w, d, 0, F + 0.9)
  for (const x of troughs) boxes.block.push([x, D.z0 - 0.85, 3.9, 1.7, 0, G + 1.1])
  // ---- the precinct
  const R = boxes.range, B = boxes.back, S = D.side
  for (const e of SIDES) {
    R.push([(e * (T.gate + 119.9)) / 2, (T.arcade + T.z1) / 2, 119.9 - T.gate, T.z1 - T.arcade, 0, T.high])
    for (let i = 0; i <= T.bays; i++) R.push([r2(e * (T.x0 + i * bayW)), T.z0 + 0.3, i % T.bays ? bayW - 3.8 : 1.9, 1.5, 0, 5.4]); R.push([e * 4.6, T.z0 + 0.7, 3.4, 1.5, 0, 9])
    R.push([e * (T.x0 + 119.4) / 2, T.arcade - 0.5, 119.4 - T.x0, 1, 0, 1.6], [e * (T.gate + 119.9) / 2, T.z1 + 0.2, 119.9 - T.gate, 0.7, 0, 9])
    R.push([e * 119.95, (T.z0 + T.arcade) / 2, 0.5, 3.2, 0, 9], [e * 114.8, (T.z1 + S.z - S.half) / 2, 10.8, S.z - S.half - T.z1, 0, 9.4], [e * 114.8, (S.z + S.half + D.halls.z0) / 2, 10.8, D.halls.z0 - S.z - S.half, 0, 9.4], [e * 112.6, (D.halls.z0 + D.halls.z1) / 2, 15.2, D.halls.z1 - D.halls.z0, 0, 14], [e * 114.8, (D.halls.z1 + 116.7) / 2, 10.8, 116.7 - D.halls.z1, 0, 9.4])
    for (const [x, z] of hallCols) R.push([e * x, z, 0.8, 0.8, 0, G + 6.6])
  }
  const Q = D.back, L = D.library, C = D.cistern
  B.push([0, (C.z0 + 116.7) / 2, 2 * C.x, 116.7 - C.z0, 0, C.high], [-86.7, 106.1, 32, 21.4, 0, 16], [-59.7, 106.6, 5.6, 20.4, 0, 10], [-68.6, 106.6, 3.4, 20.4, 0, 10], [64.5, 106.6, 14.2, 20.4, 0, 10], [-106.4, 106.6, 7.4, 20.4, 0, 10], [106.4, 106.6, 7.4, 20.4, 0, 10])
  B.push([(L.x0 - 1.6 + L.door - L.half) / 2, 97.4, L.door - L.half - L.x0 + 1.6, 4, 0, 16], [(L.x1 + 1.6 + L.door + L.half) / 2, 97.4, L.x1 + 1.6 - L.door - L.half, 4, 0, 16], [L.x0 - 0.8, 106.5, 1.6, 20, 0, 16], [L.x1 + 0.8, 106.5, 1.6, 20, 0, 16], [L.door, 115.7, 30, 2.1, 0, 16])
  for (const e of SIDES) { const S = D.seats, w = S.rows * S.t; B.push([e * (S.x + w / 2), S.z0 + 0.6, w, 1.8, 0, G + S.rows * S.h + 0.6], [e * (S.x + w + 0.35), 92, 0.7, 16, 0, G + S.rows * S.h + 0.9]) }
  for (const [x, z, w, d, h] of Object.values(libThings)) boxes.library.push([x, z, w, d, LF, LF + h]); boxes.library.push([L.x0 + 0.35, 107, 0.7, 15, LF, LF + 5], [L.x1 - 0.35, 107, 0.7, 15, LF, LF + 5], [L.door, L.z1 - 0.35, 27, 0.7, LF, LF + 5], ...SIDES.map((e) => [L.door + e * 4.1, 114, 1.1, 1.1, LF, LF + 6]))
  const g = boxes.garden
  for (const [a, c, z0, z1] of beds) g.push([(a + c) / 2, z0 + 0.7, c - a - 0.8, 0.6, 0, G + 0.65], [(a + c) / 2, z1 - 0.7, c - a - 0.8, 0.6, 0, G + 0.65])
  for (const [x, z] of planes) g.push([x, z, 0.8, 0.8, 0, G + 4]); for (const [x, z] of cypresses) g.push([x, z, 1.2, 1.2, 0, G + 6]); for (const [x, z] of basins) g.push([x, z, 5.6, 5.6, 0, G + 0.8], [x, z, 7, 3, 0, G + 0.8], [x, z, 3, 7, 0, G + 0.8])
  for (const [x, z] of bases) g.push([x, z, 1.5, 1.5, 0, G + 4]); for (const [x, z] of gardenLamps) g.push([x, z, 0.6, 0.6, 0, G + 2.6]); for (const [x, z] of benches) g.push([x, z, 2.6, 0.6, 0, G + 0.5])
  g.push([furnace.x, furnace.z, furnace.w, furnace.d, 0, G + 5.8], [woodpile[0], woodpile[1], woodpile[2], woodpile[3], 0, G + 1.9], [lowDoor.x, lowDoor.z, 4, 5.4, 0, G + 3.2]); for (const [x, z] of fields.posts) g.push([x, z, 0.8, 0.8, 0, G + 2])
  for (const e of SIDES) for (const [a, c, s] of doorsOut) for (const k of SIDES) g.push([e * (a + k * 2.45), c + s * 1.1, 0.9, 2.2, 0, G + 5.6])
  // doors that stand in until the inside has loaded
  for (const e of SIDES) { boxes.shut.push([e * 25.6, -65.8, 3.6, 0.4, 0, F + 5], [e * 57, -65.8, 3.8, 0.4, 0, F + 5], [e * 30, 12.3, 3.8, 0.4, 0, F + 5]) }
  boxes.shutlib.push([L.door, 96.65, 2 * L.half + 0.1, 0.4, 0, G + 6.6])
}
// Every way in. at: [x, z] in the model's axes; wide: clear width; sill: the ground there; was: where the first plan had its entrance.
export const ways = [
  { name: 'The front gate, by the shops', at: [0, -117], wide: 5.6, high: 6, sill: 0, facing: 'ne', basis: 'known', was: null, why: 'the street Caracalla laid out ran along this side; stairs led up to the garden between the shops. Which bay held the main stair is likely, not known. Here six low steps stand for a climb of 6 m' },
  { name: 'North-west gate', at: [-120.5, D.side.z], wide: 4.6, high: 5, sill: 0, facing: 'nw', basis: 'likely', was: null, why: 'the old survey plan draws a gate hall in the middle of each side' },
  { name: 'South-east gate, from the Via Ardeatina', at: [120.5, D.side.z], wide: 4.6, high: 5, sill: 0, facing: 'se', basis: 'likely', was: null, why: 'the same on the other side' },
  { name: 'Water carriers’ gate, by the cisterns', at: [D.back.gate, 117], wide: 4.6, high: 5, sill: 0, facing: 'sw', basis: 'guessed', was: [0, 117], why: 'the old map had its only entrance on this side, in the middle. The cisterns stood there, so it moves sideways to where the survey shows stairs' },
]
const piece = (n) => n.map((q) => ({ piece: q })), outer = ['block', 'range', 'garden', 'back'], inner = ['pool', 'cold', 'yards', 'hot', 'library']
// Load by where the player stands (model axes; use |x|). `load(x, z)` gives, for every piece, 'near', 'far' or nothing. Outside 190 m: everything outer far, with `shut` far.
//   in the block      block, pool, cold, yards, hot near (the rooms see each other through their doors); range, garden, back far. No `shut`. About 84,000 triangles
//                     within 14 m of an outer door the garden is near as well: about 104,000
//   10 m outside a door   what can be seen through it: cold side by the inner front doors, yards and hot by the outer ones, hot by the garden doors. At most about 115,000
//   library           outer pieces and the library near; the bath house keeps its doors `shut`
//   garden, street    outer pieces, `shut` and `shutlib` near
// If a wanted inner piece hasn't arrived, keep `shut` drawn and closed (boxes.shut) until it is in. The library has its own door, piece and boxes `shutlib`.
const rooms = ['pool', 'cold', 'yards', 'hot'], all = (l, v) => Object.fromEntries(l.map((q) => [q, v])), behind = [['pool', 'cold'], ['pool', 'yards', 'hot'], ['hot', 'cold']] // what shows through each of doorsOut
export const inBlock = (x, z) => (abs(x) < D.bx && z > D.z0 && z < D.z1) || hypot(x, z - D.hot.z) < D.hot.out
export function load(x, z) {
  const far = doorsOut.map(([a, c]) => hypot(abs(x) - a, z - c)), door = min(...far), k = far.indexOf(door), L = D.library, lib = z > L.z0 - 22 && x > L.x0 - 16 && x < L.x1 + 8
  if (inBlock(x, z)) return { block: 'near', ...all(rooms, 'near'), range: 'far', garden: door < 14 ? 'near' : 'far', back: 'far', shutlib: 'far' }
  if (door < 10) return { block: 'near', garden: 'near', range: 'near', back: k < 2 ? 'far' : 'near', ...all(behind[k], 'near'), shutlib: 'near' }
  return { ...all(['block', 'range', 'garden', 'back'], 'near'), shut: 'near', ...(lib ? { library: 'near' } : { shutlib: 'near' }) }
}
export const draw = {
  change: 190, far: all(['block', 'range', 'garden', 'back', 'shut', 'shutlib'], 'far'), waiting: all(['block', 'range', 'garden', 'back', 'shut', 'shutlib'], 'near'), load,
  doors: { shut: 'the four front doors and two garden doors of the bath house, plain floors in the pool’s and the yards’ courts', shutlib: 'the library’s door' },
}
const people = [ // [x, z, the way they look, height]
  [1.6, -104, pi, G], [-3, -88, 0.4, G], [2.4, -80, 2.8, G], [27.6, -70, 2.6, G], [-55, -72, 0.6, G], [34, -86.4, -1.2, G], [97, -44, 0.2, G], [-97, 0, 3, G], [98, 30, 1.2, G], [-30, 70, -0.7, G], [12, 78, 0.3, G], [64, 60, -2.2, G], [-72, 90, 0.9, G], [86, 92, 0, G],
  [25.4, -55.6, 2.4, F], [-25.6, -46.6, -0.4, F], [6.4, -48.6, pi, F], [-4.6, -33.2, 1.9, F], [6.2, -25.2, -2.4, F], [-12.6, -30.6, 0.6, F], [37.2, -52.6, -1.5, F], [48.2, -40.4, 0.2, F], [-48.2, -22, pi, F], [57, -60.4, 0, F], [63.4, -46, -1.9, F], [-63.4, -14.4, -0.6, F],
  [-1.4, -9.4, 0.2, F], [6.6, 14, 2.2, F], [-7.4, 18.6, 1.0, F], [2.6, 23, pi, F], [18.4, -3.8, pi / 2, F], [-40, -3.8, -pi / 2, F], [82.8, 104, -0.7, LF], [96.6, 108.6, 1.9, LF],
]
const views = [
  { name: 'The great round room, from the garden', at: [-28, 58], look: [2, 13, 12], fov: 76 },
  { name: 'A wall like a stage, over the water', at: [0.4, -48.1], look: [0, 6.9, -63.6], fov: 92 },
  { name: 'The cold hall, as high as the clouds', at: [15.7, -29.2], look: [-12, 10.6, -29.8], fov: 88 },
  { name: 'Under the dome, by the hot pools', at: [-1.2, 5.2], look: [0.6, 11.4, 26], fov: 92 },
  { name: 'The yellow yard and the Bull', at: [61.8, -33.4], look: [71.4, 4.3, -29.6], fov: 80 },
  { name: 'Where you leave your clothes', at: [35.4, -43.2], look: [38.6, 3.8, -63], fov: 84 },
  { name: 'Playing fields and seats', at: [-9, 93.2], look: [-13.5, 2.2, 50], fov: 84 },
  { name: 'Caracalla signs his baths', at: [0, -96.9], look: [8, 9, -66], fov: 84 },
  { name: 'The library', at: [86.7, 100.9], look: [86.7, 5.4, 114], fov: 88 },
]
const local = ([x, y, z]) => { const c = cos(-0.733), s = sin(-0.733); return [r2(x * c - z * s), y, r2(x * s + z * c)] } // a direction in the city, in the model's axes
for (const q of boxes.cold.splice(0)) (q[1] < -43 ? boxes.pool : boxes.cold).push(q)
export default {
  before: 'caracalla.jpg', r: 122, scale: SCALE, size: D, ways, draw, boxes,
  place: { x: 360, z: 862.5, yaw: -0.733, w: 241, d: 234 },
  views: [
    { from: [0.34, 0.5, -1], aim: [0, 2, -12], fit: 176, wide: 260 }, { from: [-0.6, 0.55, 1], aim: [0, 4, 18], fit: 170, wide: 260 }, { from: [0.12, 0.16, -1], aim: [4, 9, -62], fit: 78, wide: 150 },
    { from: [-0.4, 0.2, 1], aim: [0, 13, 8], fit: 74, wide: 140 }, { from: [0, 1, -0.02], aim: [0, 0, 0], fit: 246, wide: 420 },
  ],
  outside: piece([...outer, ...inner]), people,
  signs: {}, doors: { block: SIDES.flatMap((e) => doorsOut.map(([x, z]) => [e * x, z])), range: [[0, -114], [-119, D.side.z], [119, D.side.z]], back: [[D.back.gate, 112], [D.library.door, 98]] },
  // Where people can sit: [x, z, the way they look, height of the seat].
  seats: [...benches.flatMap(([x, z]) => [-0.65, 0.65].map((u) => [r2(x + u), z, pi, G + 0.5])), ...[1, 2, 3, 4, 5, 6, 7].flatMap((k) => range(9).map((i) => [-42 + i * 10.5, r2(D.seats.z + (k - 0.45) * D.seats.t), pi, r2(G + k * D.seats.h)])), ...SIDES.flatMap((e) => [[-61, 0.5], [-56.6, 0.5], [-48.6, 0.5], [-43.4, 0.5]].map(([z, h]) => [e * 43.6, z, (-e * pi) / 2, F + h]))],
  floor: (u, v) => height(u, v) ?? 0,
  inside: {
    r: 122, ground: true, put: piece([...outer, ...inner]), floor: height, people, views,
    entrances: ways.map((w) => ({ name: w.name, at: abs(w.at[0]) > 100 ? [Math.sign(w.at[0]) * 119.2, w.at[1]] : [w.at[0], Math.sign(w.at[1]) * 115.9] })),
    quests: [
      { name: 'The bench where clothes go missing', at: [34, -52.6], why: 'Clothes lie in open niches while their owners swim. A purse, a letter or a whole tunic is gone, and the slave paid to watch it swears he never blinked.' },
      { name: 'At the feet of the tired Hercules', at: [-17.6, -31.6], why: 'He holds something behind his back. Walk round and look. Lovers, buyers and spies all say: meet me by Hercules.' },
      { name: 'The masseur’s couch', at: [31.2, 5.4], why: 'Face down, eyes shut, everybody talks. The masseur has heard every secret in the twelfth region and will trade one for another.' },
      { name: 'The furnace gallery', at: [-46.5, 19.6], why: 'Men go down with wood and come up black. They carry messages under half the building without anyone above knowing, for a coin.' },
      { name: 'The low door', at: [-101.4, 70], why: 'Torchlight under a plain door, and men who nod to each other and say nothing. They share a meal down there. Ask what the password is.' },
      { name: 'Top row at the running track', at: [2, 94.2], why: 'Somebody is taking bets on the runners, and one of the runners knows it. From here you can also see who uses the back gate.' },
    ],
    sun: { patch: 'sunlight', shaft: 'shafts', when: ['day'], at: [0, 11], radius: 9 },
    light: {
      day: { hemiI: 1.42, lamp: 0.22, fogNear: 150, fogFar: 430, sunFrom: local([-86, 142, 65]) },
      dusk: { lamp: 1.1, fogNear: 140, fogFar: 400, sunFrom: local([-160, 40, 60]) }, night: { lamp: 1.2, hemiI: 1.1, fogNear: 140, fogFar: 400, sunFrom: local([90, 130, 70]) },
    },
  },
}
