import { monuments, shrines } from '../landmarks/monuments.js'
import { shapeOf, globalPoint } from '../buildings/architecture.js'
import { regionAt, regionOf, regionNearest, regionWalkable } from '../map/regions.js'
import { at, bank, terraces, bridgehead, contour, even, xOf, zOf } from '../map/geography.js'
import { GRID } from '../map/extent.js'
import { GROUND as WRITTEN, readGround } from '../terrain/ground-cells.js'
import { atOnce } from '../streaming/turns.js'
import { PLAN } from './city-plan.js'
import { bayOf } from '../buildings/house-kit.js'
import { MAP, SCALE, city, spots, plain, settle } from '../map/extent.js'
import {
  bounds,
  water,
  near,
  ramparts,
  decks,
  onBridge,
  gates,
  district,
  island,
  elevation,
} from '../map/geography.js'
import { lots as north } from '../map/north.js'
import { lots as west } from '../map/west.js'
import { lots as south } from '../map/south.js'
import { lots as east } from '../map/east.js'
import { plan, laid, streetIndex, frontYaw, corners, overlap, toWorld, toLocal, CLASSES } from './streetplan.js'
import { stairs, onStair, nearStair } from '../terrain/stairs.js'
import { walls as terraceWalls, byWall, closedBy } from '../terrain/retaining.js'
import { clearings } from './clearings.js'
import * as gate from './home-gate.js'
import { moved } from '../map/places-2.js'
import { yards as workshops, kept } from '../buildings/shop-yards.js'
import { placed, turned, YAW } from './city-turn.js'
import { greats, great, without, greatCells, greatAt, within } from '../landmarks/great.js'
import { landmarks as buildings, landmark, outside, solidCells, grade, deck } from '../landmarks/landmarks.js'
import { tidyEnds, bridgeApproaches, onToBridges } from '../map/roadends.js'
performance.mark?.('rome:city') // (how long the city's numbers take: stats-panel.js)
export { bounds, district }
export const objects = []
// The city's ground, a cell a metre.
// (Plain numbers: these are asked millions of times while the city is built, and a frozen list is slow in Safari.)
const [X0, X1, Z0, Z1] = bounds
const WIDE = X1 - X0 + 1,
  DEEP = Z1 - Z0 + 1
const key = (x, z) => x - X0 + WIDE * (z - Z0)
export const solids = []
export function place(kind, x, z, w, d, variant = 0) {
  objects.push({ kind, x, z, w, d, variant })
  solids.push([x, z, w, d])
}
place('house', 18, -13, 8, 8)
place('house', 23, -4, 4, 6, 1)

place('house', -14, 13, 7, 7, 1)
place('house', -5, 20, 7, 3, 2)
place('stall', 8, 2, 4, 3)
place('stall', 11, -4, 4, 3, 1)
place('stall', 18, 14, 4, 3, 1)
place('statue', 3, 12, 1.6, 1.6)
for (const [i, [x, z]] of [
  [-14, 1],
  [12, -14],
  [13, 1],
  [12, 9],
  [-10, 10],
  [-9, 16],
  [4, 18],
  [21, 8],
  [-18, -3],
  [-18, 6],
  [-3, 14],
  [15, -7],
].entries())
  place('cypress', x, z, 1.3, 1.3, i)
for (const [x, z] of [
  [14, 11],
  [-11, 14],
  [-20, 10],
  [22, -9],
  [-1, 18],
])
  place('pine', x, z, 1.4, 1.4)
for (const [x, z] of [
  [13, 7],
  [-18, 3],
  [-9, 12],
  [6, 15],
])
  place('standard', x, z, 0.7, 0.7)
for (const [x, z] of [
  [1, -5],
  [5, 3],
  [10, 4],
  [13, -2],
  [-15, 8],
  [-16, -2],
  [14, -8],
  [-10, 17],
  [-8, 1],
  [19, 2],
  [-3, 11],
])
  place('pot', x, z, 1, 1)
for (const [x, z] of [
  [7, -4],
  [16, 0],
  [23, 12],
  [-22, 6],
  [6, 13],
  [19, -8],
])
  place('crates', x, z, 2, 1.7)
export const sites = {}
function site(id, name, x, z, type, job, w = 0.65, d = w) {
  sites[id] = { id, name, x, z, type, job }
  place(id, x, z, w, d)
}
site(
  'saturn',
  'Temple of Saturn',
  -10,
  -10,
  'land',
  'The public treasury stands at the foot of the Capitoline.',
  12,
  10,
)
site(
  'curia',
  'Curia',
  0,
  -11,
  'land',
  'The Senate house by the Comitium burned in 52 BC. Faustus Sulla is rebuilding it. The Curia shown is later.',
  6,
  6,
)
site(
  'rostra',
  'Rostra',
  0,
  -5,
  'land',
  'Here a speaker can address the crowded Forum from the edge of the Comitium.',
  3,
  2,
)
site(
  'aemilia',
  'Basilica Aemilia',
  8,
  -10,
  'land',
  'Money changers and litigants share the northern portico.',
  8,
  4,
)
site(
  'works',
  'Basilica Julia works',
  -11,
  5,
  'land',
  'The old Sempronia site. Caesar’s new basilica will only be dedicated in 46 BC.',
  7,
  3,
)
site(
  'sacra',
  'Via Sacra',
  10,
  7,
  'land',
  'The Sacred Way runs southeast out of the Forum, past shrines and shops.',
  1,
  1,
)
site(
  'capitol',
  'Capitoline',
  -19,
  -13,
  'land',
  'Above the treasury, the great temple of Jupiter crowns the hill.',
  6,
  8,
)
site('palatine', 'Palatine', 9, 18, 'land', 'Houses of Rome’s wealthy look down on the Circus valley.', 10, 7)
site(
  'aventine',
  'Aventine',
  -6,
  38,
  'land',
  'Across the racecourse, the southern hill rises above the river road.',
  13,
  6,
)
site(
  'circus',
  'Circus Maximus',
  4,
  29,
  'land',
  'Chariots race between the Palatine and Aventine. Wooden stands line the long valley.',
  30,
  9,
)
site(
  'theatre',
  'Theatre of Pompey',
  -16,
  -25,
  'land',
  'Pompey opened his stone theatre in the Campus Martius in 55 BC. The steps rise towards Venus Victrix.',
  14,
  12,
)
site(
  'island',
  'Tiber Island',
  -29,
  12,
  'land',
  'The shrine of Aesculapius attracts the sick across the Fabrician bridge.',
  3,
  3,
)
site('herbs', 'Herb terrace', -15, 35, 'gather', 'herbs', 3, 2)
site('flax', 'Flax meadow', -5, -23, 'gather', 'flax', 3, 2)
site('loom', 'Weaver’s loom', 18, -23, 'craft', 'Weaving', 3, 2)
site('still', 'Herbalist', -20, 17, 'craft', 'Medicine', 2)
for (const [x, z] of [
  [-20, 24],
  [-20, 36],
  [23, 36],
  [13, 39],
  [21, -29],
  [12, -26],
  [4, -29],
  [-14, 20],
])
  place('house', x, z, 6, 6, Math.abs(x) % 3)
for (const [x, z] of [
  [-15, 29],
  [-18, 31],
  [-10, 23],
  [-7, -15],
  [-7, -29],
  [1, -32],
  [15, -19],
  [22, 22],
  [6, 38],
  [-19, 14],
  [-21, -34],
  [19, 20],
])
  place('pine', x, z, 1.3, 1.3)
for (const [x, z] of [
  [-14, -4],
  [-4, -4],
  [3, -7],
  [12, -7],
  [-9, -20],
  [1, 24],
  [17, 34],
  [-12, 36],
  [21, -20],
])
  place('standard', x, z, 0.7, 0.7)
for (const [x, z] of [
  [-14, 27],
  [12, 35],
  [-5, -19],
  [3, -19],
  [15, -25],
  [-18, 20],
])
  place('stall', x, z, 4, 3, Math.abs(x) % 3)
site(
  'baths',
  'Balneum',
  17,
  5,
  'land',
  'A small public bath. Pylades has lost a list of the doors that pay both gangs. Look for it under the clothes on the pegs.',
  7,
  6,
)
site('flavia', 'Flavia', 2, -1, 'talk', 'Household copyist')
site('titus', 'Titus', 6, 3, 'trade', 'Merchant') // M2-W10: was 'Grain merchant', but he sells gladii and mail too
site('nia', 'Nysa', -20, 1, 'talk', 'Ferry keeper')
site('gaius', 'Gaius', 15, -3, 'talk', 'Potter')
site('livia', 'Livia', 1, 12, 'talk', 'Baker')
site('rufus', 'Rufus', 8, -14, 'talk', 'Pompey’s courier')
site('water', 'Forum fountain', -5, 2, 'gather', 'water', 4.4)
site('grain', 'Wheat field', -3, 9, 'gather', 'grain', 4, 2.5)
site('olives', 'Olive grove', 4, 8, 'gather', 'olives', 2.8)
site('clay', 'Clay bank', -22, -3, 'gather', 'clay', 3, 2)
site('fish', 'Fishing pier', -23, 4, 'gather', 'fish', 2)
site('kiln', 'Potter’s kiln', 18, -3, 'craft', 'Pottery', 3)
site('oven', 'Bread oven', -2, 12, 'craft', 'Cooking', 2.5)
site('board', 'Public notices', -3, -4, 'orders', 'Contracts', 1.6, 0.7)
// M1 W6a (Ink and Wax 1.1–1.3): people of the opening. Coordinates are world
// metres (divided by the plan scale here; the loop below multiplies them back).
// Aquila's house: these three are moved into the walk-in domus by the Porta Fontinalis
// once the lots are built (aquilaHouse, below): Hilarus at the door, Rex and Aquila inside.
// Extras (gellia, levy, levy-gate, looter, knot) are drawn only while the city
// is in flight (ink-view.js); the rider only on the day of the news.
for (const [id, name, x, z, job] of [
  ['hilarus', 'Hilarus', -48, -89, 'Aquila’s doorkeeper'],
  ['rex', 'Caecilius Rex', -48.5, -94, 'Senator · Pompey’s party'],
  ['aquila', 'Aquila', -44, -95, 'Senior clerk of the treasury'],
  ['aquila-saturn', 'Aquila at the treasury', -48, -7, 'The Aerarium · Temple of Saturn'],
  ['murrius', 'Murrius', 120, -89, 'Landlord · Lucius’s block'],
  ['mettius', 'Mettius', -10, -8, 'Post rider'],
  ['septimus', 'Septimus', -74, -137, 'Watchman · Porta Fontinalis'],
  ['gellia', 'Gellia', -20, -2, 'Chickpeas and news'],
  ['levy', 'A soldier of the levy', -14, -14, 'Posted in the Forum'],
  ['levy-gate', 'A soldier at the gate', -78, -139, 'Posted at the Porta Fontinalis'],
  ['looter', 'A furtive man', 112, -88, 'Subura'],
  ['knot', 'A man in the crowd', -3, 5, 'Frightened citizen'],
  // M2 (W6): Caesar's soldier posted in the Forum, drawn only in the 'arrival' mood (ink-view.js).
  ['picket', 'A soldier from Brundisium', 24, 4, 'Posted in the Forum'],
  // M2 (W6, Cameron 20:59): Caesar himself, holding court by the treasury with his lictors (arrival mood only).
  ['caesar', 'Gaius Julius Caesar', -34, -2, 'Proconsul · by the treasury'],
])
  site(id, name, x / 5, z / 5, 'talk', job)
// Fictional neighbours. Their testimony puts the historical figures at a distance.
export const residents = {
  praetor: [
    'Sextus',
    -2,
    -6,
    'Senator · serving praetor',
    'The purple edge on my toga goes back in the chest when I lay down office. Today I’d sell it for a cart. My secretary counted three of Pompey’s men on the south road before breakfast.',
  ],
  eques: [
    'Numerius',
    5,
    -6,
    'Eques · tax contractor',
    'Two narrow stripes, one very wide debt. My partners want payment in silver. Caesar’s agents are offering letters of credit.',
  ],
  porter: [
    'Eros',
    -22,
    8,
    'Enslaved porter',
    'My master has put his name on every jar but one. That one carries letters for my sister. If the red men ask, it’s vinegar.',
  ],
  fuller: [
    'Felix',
    16,
    -7,
    'Freedman · fuller',
    'I bought my freedom washing other people’s togas. My old master still gets six days of work from me each month. I keep the seventh for myself.',
  ],
  vendor: [
    'Prima',
    10,
    0,
    'Plebeian fig seller',
    'Pompey? I saw the back of his cloak between two wagons. A boy ran behind the last one for half a mile with a single sandal.',
  ],
  vestal: [
    'Licinia',
    7,
    6,
    'Vestal · keeper of the sacred fire',
    'I have flour to prepare for the rites. Can either of your two gangs bring me a mill that grinds in silence?',
  ],
  priest: [
    'Aulus',
    -8,
    -3,
    'Priest · pontifex',
    'When I draw this fold over my head for the offering, every voice must be still. Listen. Even the money changers know when to stop.',
  ],
  soldier: [
    'Decimus',
    -1,
    -21,
    'Citizen soldier · at the muster',
    'I can see the men I served with last summer across the field. We have different orders now. I don’t want to know what theirs say.',
  ],
  veteran: [
    'Statius',
    -15,
    4,
    'Veteran of the eastern campaigns',
    'I followed Pompey home with a blister on each foot. Now he’s gone south. A driver saw Cicero outside the walls, with his lictors. He won’t find me in that queue.',
  ],
  arena: [
    'Bato',
    18,
    22,
    'Gladiator · between exhibitions',
    'I knew a man who walked with Milo on the Appian Way. Three winters on, the boys still wear his colours. If you want your hands to last, go see Titus about wraps.',
  ],
  runner: [
    'Dama',
    21,
    0,
    'Messenger in Caesar’s pay',
    'I carry two copies of every letter. One for the man whose name is on it and one to replace the one Clodius’s old crowd will take. Check the pegs at the baths.',
  ],
}
for (const [id, [name, x, z, job]] of Object.entries(residents)) site(id, name, x, z, 'voice', job)
export const scale = 5
// The way about in the Balneum, whose doorway faces south: x is its middle, z the changing room; `door` the threshold.
export const bathOrigin = { x: city(85), z: city(25) + 10 }
export const venues = {
  baths: { ...bathOrigin, door: bathOrigin.z + 5 },
  theatre: { x: city(-459) + 3, z: city(-151) },
  // (The bigger city has its own: monuments.js.)
  ...(!PLAN && { curia: { x: 0, z: -55, door: -41 }, aemilia: { x: 40, z: -50, door: -40 } }),
}
export const zones = [
  { name: 'Salt quay', x: -160, z: 76, level: 1, side: 0, role: 'Pickpocket' },
  { name: 'Subura', x: 79, z: -19, level: 4, side: 1, role: 'Milo’s collector' },
  { name: 'North road', x: 161, z: -296, level: 8, side: 0, role: 'Clodian veteran' },
  { name: 'Cattle market', x: -118, z: 139, level: 3, side: 1, role: 'Street thug', model: 'fuller' },
  { name: 'Argiletum', x: 199, z: -115, level: 6, side: 0, role: 'Clodian bruiser' },
  { name: 'Esquiline road', x: 620, z: -126, level: 10, side: 1, role: 'Deserter', model: 'soldier' },
  { name: 'Janiculum pass', x: -879, z: 108, level: 12, side: 0, role: 'Hill bandit', model: 'porter' },
  { name: 'Appian tombs', x: 458, z: 694, level: 14, side: 1, role: 'Gladiator', model: 'arena' },
  { name: 'Caelian school', x: 446, z: 321, level: 16, side: 0, role: 'Champion', model: 'veteran' },
  { name: 'Flavian sand', x: 276, z: 190, level: 18, side: 0, role: 'Retiarius', model: 'arena' },
  { name: 'Praetorian drill', x: 800, z: -649, level: 20, side: 1, role: 'Praetorian', model: 'soldier' },
  { name: 'Aurelian frontier', x: 940, z: 70, level: 22, side: 0, role: 'Centurion', model: 'veteran' },
].map(settle)
export const turf = zones.flatMap((area, i) =>
  [-1, 1].map((sign, j) => ({
    ...area,
    x: area.x + sign * 4,
    z: area.z + sign * 2,
    level: area.level + j,
    key: i * 2 + j,
  })),
)
export const zoneAt = (p) => zones.find((z) => !z.street && Math.hypot(z.x - p.x, z.z - p.z) < 20)
const landmarks = {
  saturn: 2.1,
  capitol: 3.55,
  palatine: 4,
  aventine: 4,
  circus: 6,
  island: 3,
  works: 4,
  rostra: 1.75,
  sacra: 1.4,
}
const core = {
  sacra: [62, 16],
  fuller: [113, -78],
  priest: [-24, -12],
  theatre: [-459, -151],
  island: [plain(island[0] + 17), plain(island[1] + 8)], // (beside the island's middle, at any scale)
  circus: [-8, 212],
  aventine: [-124, 560],
  palatine: [60, 127],
  herbs: [-98, 473],
  nia: [-187, 89],
  fish: bank(-237, 115).map(plain), // on the Tiber bank by the moored boats (it stood on grass, 68 m from the water)
  clay: [-211, 32],
  porter: [-196, 65],
  flax: [-218, -568],
  soldier: [-203, -565],
  saturn: [-50, -17],
  capitol: [-97, -21],
  works: [-20, 25],
  vestal: [49, 37],
  olives: [32, 61],
  flavia: [2, -1],
  water: [-5, 2],
  board: [-8, -9],
  rostra: [-2, -20],
  vendor: [9, 0],
  titus: [10, 5],
  praetor: [-8, -17],
  eques: [7, -17],
}
for (const o of objects) {
  const k = o.kind
  const to = sites[k] && moved('site:' + k)
  const [X, Z] = placed(core[k]?.[0] ?? o.x * scale, core[k]?.[1] ?? o.z * scale)
  o.x = to ? to.x : X
  if (k === 'fish') o.yaw = Math.PI / 4 // the jetty runs straight out over the river
  o.z = to ? to.z : Z
  if (k === 'rostra') Object.assign(o, planned(k)) // (the speakers' platform turns with the Forum: city-turn.js)
  o.size = landmarks[k] || { house: 2.4, stall: 1.65, cypress: 1.6, pine: 1.9, standard: 1.35 }[k] || 1
  if (sites[k]) Object.assign(sites[k], { x: o.x, z: o.z })
}
// The Aventine's stepped mound stood in for the hill. The bigger city has the hill itself (extent.js), so there the name
// belongs to a spot near the top of its main stair, and nothing is built for it.
if (MAP.version > 1) {
  objects.splice(objects.findIndex((o) => o.kind === 'aventine'), 1)
  const { x, z } = sites.aventine
  Object.assign(sites.aventine, { radius: 8, arrive: { x, z } })
}
// Remove legacy scenery in relocated precincts.
for (let i = objects.length - 1; i >= 0; i--) {
  const o = objects[i],
    x = plain(o.x),
    z = plain(o.z)
  if (
    !sites[o.kind] &&
    ((o.kind === 'house' && x > 53) ||
      (x > 47 && z < -27) ||
      (o.x === city(95) && o.z === city(10)) ||
      (o.x === city(70) && o.z === city(55)) ||
      Math.abs(z) > 104 ||
      x < -32 ||
      Math.abs(x) < 53)
  )
    objects.splice(i, 1)
}
const outposts = [
  [668, 706],
  [800, 705],
  [1038, 246],
  [1011, 251],
  [1110, 307],
  [1190, 516],
  [774, 112],
  [833, 884],
  [829, 914],
  [907, 1109],
  [681, 1171],
  [581, 1241],
  [1095, 1090],
  [919, 1323],
  [312, 715],
  [562, 879],
  [527, 877],
  [660, 834],
  [519, 1063],
  [521, 1094],
  [211, 315],
  [323, 954],
  [342, 960],
  [167, 800],
  [207, 650],
  [1253, 612],
  [1230, 609],
  [1507, 563],
  [1531, 557],
  [1654, 495],
  [1682, 497],
  [1336, 948],
  [1367, 951],
  [1650, 385],
  [1615, 389],
  [1340, 1264],
  [1361, 1266],
]
// Where the bigger city's plan puts a building (its own size stays: the plot leaves room round it).
function planned(id) {
  const o = PLAN?.landmarks.find((q) => q.id === id)
  return o && { x: Math.round(o.x), z: Math.round(o.z), yaw: o.yaw }
}
const old = [...north, ...south, ...west, ...east]
  .filter((o) => !monuments.some((m) => m.id === o.id))
  .map((o, i) => {
    const [x, z] = at(...outposts[i])
    return { ...o, x, z, ...planned(o.id) }
  })
export const districts = [...old, ...monuments.filter((o) => !sites[o.id])]
for (let i = objects.length - 1; i >= 0; i--)
  if (monuments.some((m) => m.id === objects[i].kind)) objects.splice(i, 1)
for (const lot of [
  ...monuments,
  ...old,
  ...[
    ['consentes', 'Dei Consentes', -76, -4, 8, 12, 'The old gods stand by the ascent to the Capitol.'],
    ['mundus', 'Mundus', -14, -21, 4, 4, 'The paved hollow is usually sealed.'],
    ['juturna', 'Lacus Juturnae', 28, 33, 5, 5, 'Spring water collects below the Palatine.'],
    ['publica', 'Domus Publica', 73, 58, 6, 11, 'The official residence of the pontifex maximus.'],
    ['maxima', 'Ara Maxima', -88, 144, 8, 7, 'The cattle traders bring offerings to Hercules.'],
  ].map(([id, name, x, z, w, d, job]) => ({ id, name, x: placed(x, z)[0], z: placed(x, z)[1], w, d, job, ...planned(id) })),

  {
    id: 'regia',
    name: 'Regia',
    x: city(43),
    z: city(15),
    w: 16,
    d: 12,
    job: 'The pontiffs keep the public calendar here.',
    ...planned('regia'),
  },
  {
    id: 'argent',
    name: 'Bankers’ tables',
    x: city(20),
    z: city(-22),
    w: 10,
    d: 6,
    job: 'Leave goods in the care of an argentarius.',
    ...(YAW && { yaw: YAW }), // (turned with the Forum)
  },
]) {
  if (!lot.style && monuments.some((m) => m.id === lot.id)) continue
  Object.assign(lot, moved('site:' + lot.id))
  const { x, z, id, name, job, w, d, draw } = lot
  sites[id] = {
    id,
    name,
    job,
    x,
    z,
    type: 'land',
    ward: districts.includes(lot),
    style: lot.style,
    yaw: lot.yaw,
  }
  // Finish on the sand and under the Caracalla crossing, clear of the entry vaults.
  if (lot.style && lot.style !== 'open') venues[id] = globalPoint(lot, 0, id === 'colosseum' || id === 'caracalla' ? 3 : lot.d * 0.15)
  objects.push({ x, z, kind: id, w, d, size: 1, draw, style: lot.style, yaw: lot.yaw })
}
// M2-W11: the few hand-placed houses round the Forum are placed again below with the infill, turned to
// their street (and left out where a street now runs).
const handPlaced = objects.filter((o) => o.kind === 'house')
for (const o of handPlaced) objects.splice(objects.indexOf(o), 1)
const footprints = []
const LOT = 60,
  lotIndex = new Map()
let indexed = 0 // how many of them are in the index (indexLots)
solids.length = 0
function block(x, z, w, d) {
  solids.push([x, z, w, d])
}
for (const o of objects) {
  const { kind: k, x, z, size } = o
  let w = o.w * size,
    d = o.d * size
  if (k === 'baths') {
    w = 26
    d = 30
  }
  if (k === 'theatre') {
    w = 36
    d = 48
  }
  if ((k === 'curia' || k === 'aemilia') && !o.style) {
    w = k === 'curia' ? 28 : 39
    d = k === 'curia' ? 28 : 20
  }
  if (k === 'house') {
    o.w = w
    o.d = d
    o.size = 1
  }
  if (o.style) {
    o.width = w
    o.depth = d
    sites[k].radius = Math.max(w, d) / 2 + 4
    const c = Math.abs(Math.cos(o.yaw)),
      s = Math.abs(Math.sin(o.yaw))
    footprints.push([x, z, c * w + s * d + 4, c * d + s * w + 4])
    continue
  }
  if (k === 'southporticus' || k === 'northcircus' || k === 'northbenches') {
    o.yaw = k === 'southporticus' ? 0.82 : -0.52
  }
  o.width = w
  o.depth = d
  footprints.push([x, z, w, d])
  if (sites[k]) sites[k].radius = Math.max(w, d) / 2 + (sites[k].type === 'land' ? 3 : 1.8)
  if (great[k]) {
    // (great.js has its walls)
  } else if (k === 'theatre') {
    block(x + 12, z, 6, 42)
    for (const s of [-1, 1]) block(x + 8, z + s * 14, 4, 17)
  } else if (venues[k]) {
    block(x, z - d / 2, w, 1)
    if (k === 'curia') block(x, z - d / 2 + 2, 9.8, 5)
    for (const s of [-1, 1]) {
      block(x + s * (w / 2 - 0.3), z, 1, d)
      block(x + s * (w / 4 + 1.25), z + d / 2, w / 2 - 2.5, 1)
      if (k === 'baths') {
        for (let j = 0; j < 4; j++) {
          const bay = bathOrigin.z - j * 7
          block(x + s * 8.12, bay, 7.7, 5.12)
          block(x + s * 8.12, bay - 3.5, 8.55, 0.28)
          block(x + s * 4.55, bay + 3.32, 1.04, 1.04)
        }
      } else if (k === 'aemilia') {
        for (const bay of [-15, -10, -5, -2.5, 2.5, 5, 10, 15]) block(x + bay, z + s * 4.7, 1.5, 1.5)
        block(x + s * 13.5, z, 3, 1.29)
        block(x + s * 16.7, z, 3, 5.6)
        for (const end of [-1, 1]) block(x + s * 17.85, z + end * 3.72, 1.6, 1.6)
      } else {
        block(x + s * 5.83, z, 3.9, 14)
        block(x + s * (w / 2 - 4), z, 2, d - 2)
        for (let j = -1; j <= 1; j++) block(x + s * (w / 2 - 6), z + 4 * j, 3, 1.29)
        block(x + s * 7.8, z - d / 2 + 1.8, 2, 2)
      }
    }
  } else if (o.yaw) {
    const a = -o.yaw
    for (let u = -w / 2 + 1; u < w / 2; u += 2)
      for (let v = -d / 2 + 1; v < d / 2; v += 2)
        block(x + u * Math.cos(a) - v * Math.sin(a), z + u * Math.sin(a) + v * Math.cos(a), 2.25, 2.25)
    footprints.push([x, z, w, d + Math.abs(Math.sin(a)) * w])
  } else if (k === 'circus') {
    o.yaw = -0.56
    for (let i = -88; i <= 88; i += 4)
      block(x + Math.cos(0.56) * i, z + Math.sin(0.56) * i, 4 + Math.sin(0.56) * d, 4 + Math.cos(0.56) * d)
    footprints.push([x, z, 188, 145])
  } else block(x, z, w, d)
}
// Reserve clear plazas and lanes into each portico.
for (const [x, z, kind] of [
  [-7, -11, 'standard'],
  [2, -13, 'standard'],
  [10, -11, 'stall'],
  [-11, -3, 'crates'],
  [-11, 6, 'stall'],
  [6, -10, 'pot'],
  [7, 5, 'pot'],
].map(([x, z, kind]) => [...placed(x, z), kind])) {
  const w = kind === 'stall' ? 4 : kind === 'crates' ? 2 : 1
  const d = kind === 'stall' ? 3 : w
  const size = kind === 'standard' ? 2 : 1
  objects.push({ x, z, w, d, kind, width: w, depth: d, variant: 1, size })
  block(x, z, w, d)
}
for (const z of zones) footprints.push([z.x, z.z, 16, 15])
footprints.push([...turned(0, 0), 40, 34, YAW], [bathOrigin.x, bathOrigin.z + 7, 9, 9])
if (PLAN) for (const id of ['curia', 'aemilia']) for (const [x, z, yaw] of PLAN.landmarks.find((q) => q.id === id).ways) footprints.push([x + 2 * Math.sin(yaw), z + 2 * Math.cos(yaw), 9, 8, yaw])
else footprints.push([0, venues.curia.door + 2, 10, 8], [venues.aemilia.x, venues.aemilia.door + 1, 8, 8])
// A lot (turned by yaw, M2-W11) clear of every footprint by gap. Footprints are [x, z, w, d, yaw?].
// Half extents of a (turned) footprint along x and z.
const spanX = (w, d, yaw) => (Math.abs(Math.cos(yaw)) * w + Math.abs(Math.sin(yaw)) * d) / 2
const spanZ = (w, d, yaw) => (Math.abs(Math.sin(yaw)) * w + Math.abs(Math.cos(yaw)) * d) / 2
export function freeLot(x, z, w, d, gap = 2, yaw = 0) {
  const ex = spanX(w, d, yaw),
    ez = spanZ(w, d, yaw)
  let mine = null
  const i1 = Math.floor((x + ex + gap) / LOT),
    j1 = Math.floor((z + ez + gap) / LOT)
  indexLots()
  for (let i = Math.floor((x - ex - gap) / LOT); i <= i1; i++)
    for (let j = Math.floor((z - ez - gap) / LOT); j <= j1; j++)
      for (const q of lotIndex.get(i * 4096 + j) || none) {
        if (Math.abs(q[0] - x) > ex + q[5] + gap || Math.abs(q[1] - z) > ez + q[6] + gap) continue
        if (!yaw && !q[4]) return false
        mine ??= corners({ x, z, w, d, yaw }, gap / 2)
        if (overlap(mine, corners({ x: q[0], z: q[1], w: q[2], d: q[3], yaw: q[4] }, gap / 2))) return false
      }
  return true
}
// The footprints by 60 m square (they are only ever added to), so a check looks at the few nearby, not all of them.
const none = []
function indexLots() {
  for (; indexed < footprints.length; indexed++) {
    const [a, b, c, f, turn = 0] = footprints[indexed],
      q = [a, b, c, f, turn, spanX(c, f, turn), spanZ(c, f, turn)]
    for (let i = Math.floor((a - q[5]) / LOT); i <= Math.floor((a + q[5]) / LOT); i++)
      for (let j = Math.floor((b - q[6]) / LOT); j <= Math.floor((b + q[6]) / LOT); j++) {
        const k = i * 4096 + j
        if (lotIndex.has(k)) lotIndex.get(k).push(q)
        else lotIndex.set(k, [q])
      }
  }
}
// M2-W11 (streets): the paved streets, rerouted round every landmark, monument and district lot (never
// through one), then each house is turned to face its street. See streetplan.js.
const LOOSE = new Set(['stall', 'pot', 'cypress', 'crates', 'standard', 'statue', 'pine', 'pier', 'house'])
// Where a great building's old middle is now on its plot, in its own metres (mapsave.js, indoors): the Pantheon's round hall
// lies behind its deep porch.
const HEARTS = PLAN ? { pantheon: [0, -7] } : {}
export const landmarkLots = objects
  .filter(
    (o) =>
      !LOOSE.has(o.kind) &&
      (!sites[o.kind] || sites[o.kind].type === 'land') &&
      Math.min(o.width, o.depth) >= 2.5,
  )
  .map((o) => ({ kind: o.kind, x: o.x, z: o.z, w: o.width, d: o.depth, yaw: o.yaw || 0, ...(HEARTS[o.kind] && { heart: HEARTS[o.kind] }) }))
// Aquila's domus (M1, the morning-call quests) keeps its old lot at the foot of the Quirinal: the streets
// go round it like a landmark, and it is the first house placed.
const aquilaLot = { kind: 'aquila-domus', x: city(-62), z: city(-131), w: 15, d: 8, ...moved('lot:aquila-domus') }
export const streets = PLAN ? laid(PLAN.roads) : plan([...landmarkLots, aquilaLot])
// Round 3 (20 Dec): every street end leads somewhere (roadends.js).
export const roadEndContext = {
  bounds: { x0: bounds[0] + 2, x1: bounds[1] - 4, z0: bounds[2] + 3, z1: bounds[3] - 6 },
  gates,
  bridgeEnds: decks.flatMap((q) => [1, -1].map((s) => [q.x + (s * q.dx * q.length) / 2, q.z + (s * q.dz * q.length) / 2])),
  lots: [...landmarkLots, aquilaLot],
  places: [...Object.values(sites).map((p) => [p.x, p.z]), ...clearings.map((c) => [c[0], c[1]]), ...shrines.map(({ plan: m = {}, ...n }) => [m.x ?? n.x, m.z ?? n.z])], // (where the plan has them)
  wet: (x, z) => near(water, x, z, 6) && !onBridge(x, z),
}
export const bridgeCrossLog = PLAN ? [] : onToBridges(streets, roadEndContext, decks)
export const roadEndLog = PLAN ? [] : tidyEnds(streets, roadEndContext)
export const bridgeLog = PLAN ? [] : bridgeApproaches(streets, roadEndContext, decks)
if (!PLAN) roadEndLog.push(...tidyEnds(streets, roadEndContext)) // the approaches can make new junctions
export const streetLines = streetIndex(streets)
// Loose props set down before the streets moved (Forum stalls, standards, pots, cypresses) that now stand
// on a paved strip step off it to the nearer side, their blocked cells with them.
for (const o of objects) {
  if (!LOOSE.has(o.kind) || o.kind === 'house') continue
  const w = o.width ?? o.w,
    d = o.depth ?? o.d
  const lot = { x: o.x, z: o.z, w, d, yaw: o.yaw || 0 }
  if (streetLines.clear(lot, 0.3)) continue
  const p = streetLines.nearestPoint(o.x, o.z, 30)
  if (!p) continue
  let ux = o.x - p.x,
    uz = o.z - p.z,
    n = Math.hypot(ux, uz)
  if (n < 0.01) [ux, uz, n] = [-p.q.dz, p.q.dx, 1]
  for (let t = 0.5; t <= 12; t += 0.5) {
    const x = Math.round((o.x + (ux / n) * t) * 10) / 10,
      z = Math.round((o.z + (uz / n) * t) * 10) / 10
    if (!streetLines.clear({ ...lot, x, z }, 0.3)) continue
    for (const q of solids) if (q[0] === o.x && q[1] === o.z) [q[0], q[1]] = [q[0] + x - o.x, q[1] + z - o.z]
    o.x = x
    o.z = z
    break
  }
}
// Quest and skill places stay open ground (clearings.js).
for (const [x, z, r] of clearings) footprints.push([x, z, 2 * r, 2 * r])
// Open squares a house may front instead of a street: the Forum and the fighting plazas.
const plazas = [{ x: 0, z: 0, w: 40, d: 34 }, ...zones.map((z) => ({ x: z.x, z: z.z, w: 16, d: 15 }))]
export const facing = (x, z) => frontYaw(streetLines, x, z, plazas)
// Is (x, z) within r metres of a paved strip (footways included)?
export function nearStreet(x, z, r = 0) {
  const p = streetLines.nearestPoint(x, z, r + 12)
  return !!p && p.d < r
}
for (const [x, z] of gates) footprints.push([x, z, 28, 28])
for (const { x, z, dx, dz, length } of decks) {
  for (const s of [-1, 1]) footprints.push([x + (s * dx * length) / 2, z + (s * dz * length) / 2, 16, 16])
  // M2-W11: and the whole deck line (a turned house's corner can reach where a square one could not).
  footprints.push([x, z, length + 12, 10, Math.atan2(-dz, dx)])
}
// Castrense's outer arcade forms this length of the Aurelian circuit.
export function wallBay({ x, z }) {
  const arena = sites.castrense
  return Math.hypot((x - arena.x) / 23, (z - arena.z) / 29) > 1
}
// Pieces of the wall that are not built: at its gates (below), and where a street of the bigger city goes through it.
export const hiddenRamparts = new Set()
if (PLAN)
  for (const q of ramparts) {
    const p = streetLines.nearestPoint(q.x, q.z, 20)
    // (across the wall: one that runs along it leaves it standing)
    if (p && p.d < 5 && Math.abs(p.q.dx * Math.cos(q.yaw) - p.q.dz * Math.sin(q.yaw)) < 0.8) hiddenRamparts.add(q)
  }
for (const q of ramparts) if (wallBay(q) && !hiddenRamparts.has(q)) block(q.x, q.z, 8, 8)
// 20 Dec (Cameron: arches must straddle their road; a gate in the wall is built into it): each gate sits on its
// road's centre line, square to it, scaled so the opening is wider than the road (kerbs and footways included),
// and the wall is joined to both piers: the rampart pieces it would overlap are dropped (`hiddenRamparts`) and a
// straight run of wall (`gateWalls`) closes each side from the pier to the next rampart. landscape.js draws them.
export const GATE = { open: 11, pier: 10.5 } // the gate model's opening and pier outer face (m from its centre)
export const gateSites = gates.map(([x, z]) => {
  let best = null
  for (const st of streets) {
    const c = CLASSES[st.cls] || CLASSES.street
    for (let i = 1; i < st.pts.length; i++) {
      const [ax, az] = st.pts[i - 1],
        [bx, bz] = st.pts[i]
      const l = Math.hypot(bx - ax, bz - az)
      if (l < 0.01) continue
      const dx = (bx - ax) / l,
        dz = (bz - az) / l
      const t = Math.max(0, Math.min(l, (x - ax) * dx + (z - az) * dz))
      const px = ax + dx * t,
        pz = az + dz * t
      const d = Math.hypot(px - x, pz - z)
      if (d < 12 && (!best || d < best.d)) best = { d, x: px, z: pz, yaw: Math.atan2(dx, dz), road: st.half ? st.half * 2 : c.carriage + 2 * (c.kerb + c.side) }
    }
  }
  const q = ramparts.reduce((a, b) => (Math.hypot(a.x - x, a.z - z) < Math.hypot(b.x - x, b.z - z) ? a : b))
  // No road: square to the wall, as before.
  // A gate at a bridgehead keeps its place square to the wall: the bridge is its road.
  // At a bridgehead the gate stands on the deck's axis off its land end (the road runs straight on to the deck).
  const head = bridgehead(x, z, 16)
  const g = head
    ? { x: head.x, z: head.z, yaw: head.yaw, road: best?.road || 10.8, bridge: true }
    : best
      ? { x: best.x, z: best.z, yaw: best.yaw, road: best.road }
      : { x, z, yaw: q.yaw, road: 0 }
  g.scale = Math.max(1, (g.road + 2.4) / GATE.open)
  return g
})
export const gateWalls = []
for (const g of gateSites) {
  // The gate model's local x (its wall line) is (cos yaw, -sin yaw): square to the road, which runs along local z.
  const ux = Math.cos(g.yaw),
    uz = -Math.sin(g.yaw)
  const reach = GATE.pier * g.scale
  for (const r of ramparts) if (Math.hypot(r.x - g.x, r.z - g.z) < reach + r.width / 2 + 0.5) hiddenRamparts.add(r)
  for (const side of [-1, 1]) {
    const px = g.x + ux * side * reach,
      pz = g.z + uz * side * reach
    let end = null
    for (const r of ramparts) {
      if (hiddenRamparts.has(r) || Math.hypot(r.x - g.x, r.z - g.z) > reach + 40) continue
      if (((r.x - g.x) * ux + (r.z - g.z) * uz) * side <= 0) continue
      const rx = Math.cos(r.yaw),
        rz = -Math.sin(r.yaw)
      for (const s of [-1, 1]) {
        const ex = r.x + (rx * s * r.width) / 2,
          ez = r.z + (rz * s * r.width) / 2
        const d = Math.hypot(ex - px, ez - pz)
        if (!end || d < end.d) end = { x: ex, z: ez, d }
      }
    }
    if (!end || end.d < 0.3 || end.d > 40) continue
    // Never across a bridge deck or the river (the wall stops at the water there, as the ramparts do).
    let wet = false
    for (let t = 0; t <= end.d && !wet; t += 1.5) wet = onBridge(px + ((end.x - px) * t) / end.d, pz + ((end.z - pz) * t) / end.d, 8)
    if (wet) continue
    const run = { x: (px + end.x) / 2, z: (pz + end.z) / 2, yaw: Math.atan2(-(end.z - pz), end.x - px), width: end.d + 0.6 }
    gateWalls.push(run)
    for (let t = 0; t <= end.d; t += 2.5) block(px + ((end.x - px) * t) / end.d, pz + ((end.z - pz) * t) / end.d, 3, 3)
  }
  // The piers.
  for (const side of [-1, 1]) {
    const o = 8 * g.scale * side
    block(g.x + ux * o, g.z + uz * o, 5 * g.scale, 5 * g.scale)
  }
}
export const shops = []
const shopBins = new Map() // 32 m squares -> the shops that reach into them, the newest first
const SQUARE = 32
const houses = [
  ['INSVLA', 'Insula', 'Give a linen band to the tenants · 12 Oratory XP'],
  ['DOMVS', 'Domus', 'Deliver a painted vase · 52 denarii'],
  ['CAUPONA', 'Tavern', 'Order fish stew'],
  ['AEDES', 'Temple', 'Offer a lamp · Laurel token'],
]
let residential = 0
const stock = [
  ['PANIS', 'Bakery', 'bread'],
  ['OLEVM', 'Oil merchant', 'olives'],
  ['PISCES', 'Fishmonger', 'fish'],
  ['HERBAE', 'Herbalist', 'herbs'],
]
// The shop whose floor (every whole-metre cell inside its walls) is under a point.
export const shopAt = (p) => {
  const a = Math.round(p.x),
    b = Math.round(p.z)
  const list = shopBins.get(Math.floor(a / SQUARE) * 4096 + Math.floor(b / SQUARE))
  if (list) for (let i = 0; i < list.length; i++) {
    const shop = list[i], c = Math.cos(shop.yaw || 0), s = Math.sin(shop.yaw || 0), x = a - shop.x, z = b - shop.z // (toLocal, without a pair for each)
    if (Math.abs(x * c - z * s) < shop.w / 2 - 0.45 && Math.abs(x * s + z * c) < shop.d / 2 - 0.45) return shop
  }
}
// M2-W11: a wall or counter of a turned house, in the house's own frame (u across the front, v towards
// the door). Turned walls block the whole-metre cells whose centres lie within 0.55 m of them (a straight
// block pads 0.4 m; a little more keeps a diagonal wall watertight, so nobody slips through a corner).
const turnedCells = []
function blockIn(lot, u, v, a, b) {
  if (!lot.yaw) return block(lot.x + u, lot.z + v, a, b)
  if (PLAN && WRITTEN) return // (the ground is read, not worked out: see GROUND)
  const [cx, cz] = toWorld(lot, u, v),
    frame = { x: cx, z: cz, yaw: lot.yaw },
    pad = 0.55,
    R = Math.hypot(a / 2 + pad, b / 2 + pad)
  for (let i = Math.ceil(cx - R); i <= cx + R; i++)
    for (let j = Math.ceil(cz - R); j <= cz + R; j++) {
      const [p, q] = toLocal(frame, i, j)
      if (Math.abs(p) <= a / 2 + pad && Math.abs(q) <= b / 2 + pad) turnedCells.push(key(i, j))
    }
}
// Every infill house faces its street (or the square it stands on): facing() turns it square to the
// nearest street, door towards it. It must keep a metre clear of every paved strip.
function infill(kind, x, z, w, d, variant, gap, sign = null) {
  if (x < bounds[0] + 22 || x > bounds[1] - 24 || z < bounds[2] + 22 || z > bounds[3] - 22) return
  const yaw = kind === 'house' ? (facing(x, z) ?? 0) : 0
  const lot = { x, z, w, d, yaw }
  if (
    (!sign && !freeLot(x, z, w, d, gap, yaw)) || // (a named house's lot is reserved: the streets went round it)
    near(water, x, z, 20 + w) ||
    !streetLines.clear(lot, kind === 'house' ? 1 : 0.4) ||
    ramparts.some((q) => Math.abs(q.x - x) < w / 2 + 8 && Math.abs(q.z - z) < d / 2 + 8)
  )
    return
  if (kind === 'house') return raise({ ...lot, sign, variant })
  objects.push({ kind, x, z, w, d, variant, width: w, depth: d, size: 1, yaw })
  footprints.push([x, z, w, d, yaw])
  block(x, z, w, d)
}
// A house one walks into, on a lot that is known to be free.
function raise({ x, z, w, d, yaw, sign = null, variant = 0, plot }) {
  const lot = { x, z, w, d, yaw }
  objects.push({ kind: 'house', x, z, w, d, variant, width: w, depth: d, size: 1, yaw, ...(plot && { plot }) })
  footprints.push([x, z, w, d, yaw])
  {
    const goods = sign && stock.find((q) => q[0] === sign)
    const home = sign ? !goods : w < 11 || d < 9 || (Math.abs(z) >= 150 && shops.length % 5 > 1)
    const [, name, value] = sign ? goods || houses.find((q) => q[0] === sign) : home ? houses[residential++ % 4] : stock[(shops.length - residential) % 4]
    sign = sign || (home ? houses : stock).find((q) => q[1] === name)[0]
    const item = home ? null : value
    const shop = {
      x,
      z,
      w,
      d,
      yaw,
      sign,
      name,
      item,
      type: 'shop',
      job: home ? value : 'Walk through the striped doorway to buy supplies.',
      ...(plot && { plot }),
    }
    const bay = plot ? bayOf(plot) : 0 // (where the way in is, from the middle of the front)
    if (bay) shop.bay = bay
    shops.push(shop)
    // Where shopAt() looks for it.
    const R = Math.hypot(w, d) / 2
    for (let a = Math.floor((x - R) / SQUARE); a <= (x + R) / SQUARE; a++)
      for (let b = Math.floor((z - R) / SQUARE); b <= (z + R) / SQUARE; b++) {
        const k = a * 4096 + b
        shopBins.set(k, [shop, ...(shopBins.get(k) || [])])
      }
    objects.at(-1).shop = shop
    blockIn(lot, 0, -d / 2, w, 0.6)
    if (item) {
      blockIn(lot, 0, -2.8, w - 0.84, 1.68)
      if (item === 'bread') blockIn(lot, 2.1, -4.1, 2.6, 1.2)
    } else if (name === 'Temple') {
      blockIn(lot, 0, -2.95, 2.7, 1.72)
      for (const side of [-1, 1]) blockIn(lot, side * 3, -2.92, 1.4, 1.35)
    } else for (const side of [-1, 1]) blockIn(lot, side * 2.54, -2.95, 2.79, 1.58)
    for (const side of [-1, 1]) {
      blockIn(lot, side * (w / 2 - 0.25), 0, 0.5, d)
      const from = bay + side * 2, to = side * (w / 2)
      if (bay) Math.abs(to - from) > 0.3 && blockIn(lot, (from + to) / 2, d / 2, Math.abs(to - from), 0.5)
      else blockIn(lot, side * (w / 4 + 1), d / 2, w / 2 - 2, 0.5)
    }
  }
}
if (!PLAN) infill('house', aquilaLot.x, aquilaLot.z, aquilaLot.w, aquilaLot.d, 1, 1, 'DOMVS')
// The hand-placed Forum houses (plain houses, not walk-in shops), turned to their street.
// The Velabrum gap (the M2 Athletics shortcut, shortcuts.js) is the jump between these two houses: they
// stand across its line, a stride apart, so the walk round them is the long way.
{
  const yaw = Math.atan2(-0.333, 0.943)
  for (const s of [-1, 1])
    handPlaced.push({ kind: 'house', x: city(-87.1) + s * 9.5 * 0.943, z: city(99.3) + s * 9.5 * 0.333, w: 18, d: 10, variant: s > 0 ? 0 : 2, yaw })
}
// The bigger city's houses stand where its plan puts them (city-plan.js). Those on a street that sell something are walked
// into, as today's shops are; every other door is shut, and the whole house is solid.
// Aquila's is the home nearest to where his stood.
const aquilaPlot = PLAN?.plots.find((q) => q.aquila) || PLAN?.plots.filter((q) => q.sign === 'DOMVS').reduce((a, b) => (Math.hypot(a.x - aquilaLot.x, a.z - aquilaLot.z) <= Math.hypot(b.x - aquilaLot.x, b.z - aquilaLot.z) ? a : b))
export const opens = (q) => q === aquilaPlot || (q.street && q.sign !== 'DOMVS')
if (PLAN)
  for (const q of PLAN.plots) {
    if (q.gone) continue
    const { x, z, w, d, yaw, sign } = q
    if (opens(q)) raise({ x, z, w, d, yaw, sign, plot: q })
    else {
      objects.push({ kind: 'house', plot: q, x, z, w, d, variant: q.n % 3, width: w, depth: d, size: 1, yaw })
      footprints.push([x, z, w, d, yaw])
      blockIn(q, 0, 0, w - 0.4, d - 0.4)
    }
  }
if (PLAN) {
  // The small shrines are closed where they are built; a lean-to against a house is as solid as the house.
  for (const q of PLAN.shrines) {
    footprints.push([q.x, q.z, q.w, q.d, q.yaw])
    for (const [u, v, w, d, from] of q.boxes) if (from < 1.2) blockIn(q, u, v, Math.max(0.2, w - 0.4), Math.max(0.2, d - 0.4))
  }
  for (const [, , x, z, yaw, s, , parts] of PLAN.loose) for (const [u, v, w, d] of parts) blockIn({ x, z, yaw: yaw || 1e-6 }, u * s, v * Math.abs(s), Math.max(0.1, w * Math.abs(s) - 0.7), Math.max(0.1, d * Math.abs(s) - 0.7))
  for (const [u, v, w, d] of gate.closed) blockIn(gate.homeGate, u, v, w, d) // (the gate on the way home: shut for everybody; main.js lets Lucius in while it stands open)
  for (const f of PLAN.hung) if (f.piece === 'flankstore') { const q = PLAN.plots[f.of]; blockIn(q, f.side * (q.w / 2 + 0.4), f.v, 0.6, 3.6) }
}
for (const o of handPlaced) {
  const yaw = o.yaw ?? facing(o.x, o.z) ?? 0
  const lot = { x: o.x, z: o.z, w: o.w, d: o.d, yaw }
  // (The old Forum ones stood before any lot was reserved, so only the streets can turn them away.)
  if (((PLAN || o.yaw !== undefined) && !freeLot(o.x, o.z, o.w, o.d, 1, yaw)) || !streetLines.clear(lot, 1)) continue
  objects.push({ ...o, yaw, width: o.w, depth: o.d, size: 1 })
  footprints.push([o.x, o.z, o.w, o.d, yaw])
  blockIn(lot, 0, 0, o.w, o.d)
}
let seed = 401
const roll = (n) => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) % n
if (!PLAN) for (let i = 0; i < 4200; i++) {
  const x = roll(222) - 110, // in map 1's metres
    z = roll(359) - 155
  if (
    (z > 115 && x > -72 && x < 96) ||
    (Math.abs(x) < 37 && z > -42 && z < 75) ||
    Math.abs(x) < 3 ||
    Math.abs(z) < 3
  )
    continue
  infill('house', city(x), city(z), 9 + roll(10), 8 + roll(9), roll(3), 3.1)
}
for (const x of [-17, 15]) for (let z = -11; z <= 13; z += 8) infill('stall', ...placed(x, z), 5, 3, roll(3), 1)
for (let i = 0; i < 430; i++) {
  const x = roll(227) - 112,
    z = roll(360) - 156
  infill(['stall', 'pot', 'cypress', 'crates', 'standard'][roll(5)], ...placed(x, z), 4, 3, roll(3), 2)
}
// Build clusters along roads and around civic centres. Standard modules reuse geometry.
for (const [cx, cz] of [
  ...(PLAN ? [] : districts).map((o) => [o.x, o.z]),
  ...(PLAN ? [] : zones).map((o) => [o.x, o.z]),
  ...Array.from({ length: PLAN ? 0 : 45 }, (_, i) => at(102 + (i % 9) * 199, 173 + Math.floor(i / 9) * 271)),
]) {
  for (let i = 0; i < 13; i++) {
    let x = cx + roll(221) - 110,
      z = cz + roll(201) - 100
    if (Math.abs(plain(x)) < 118 && plain(z) > -160 && plain(z) < 209) continue
    infill('house', x, z, i % 3 === 1 ? 10 : 14, 12, i % 3, 4)
  }
}
// Continuous merchant streets along the valley roads. Keep the Campus free for muster.
// M2-W11: along the paved streets as they now run, the shopfronts a step back from the footway.
for (const q of PLAN ? [] : streetLines.segs) {
  for (let t = 5; t < q.l; t += 19) {
    for (const side of [-1, 1]) {
      const off = q.half + 2 + 6
      const x = Math.round(q.x + t * q.dx - side * off * q.dz)
      const z = Math.round(q.z + t * q.dz + side * off * q.dx)
      const a = plain(x),
        b = plain(z)
      if (
        (a > 115 && a < 402 && b > -360 && b < 160) ||
        (a > -214 && a < -116 && b > -108 && b < 175) ||
        (a > -440 && a < -248 && b > 28 && b < 204) ||
        (a > -43 && a < 200 && b < -173 && b > -410) ||
        (a > -143 && a < 216 && b > 280 && b < 411)
      ) {
        infill('house', x, z, side > 0 ? 14 : 10, 12, roll(3), 3)
      }
    }
  }
}
// M1 (W7 polish): Aquila's household moves into the walk-in domus (DOMVS) at the foot of
// the Quirinal by the Porta Fontinalis, once the lots are built (a site placed earlier would
// take the lot): Hilarus outside its door, Rex and Aquila inside, in the atrium.
// The people's old spots in the open street (their lots above) are left as they were.
export const aquilaHouse = shops
  .filter((q) => q.sign === 'DOMVS')
  .reduce((a, b) => (Math.hypot(a.x - aquilaLot.x, a.z - aquilaLot.z) <= Math.hypot(b.x - aquilaLot.x, b.z - aquilaLot.z) ? a : b))
{
  // In the house's own frame (M2-W11: houses are turned to their street), rounded to the cell.
  const { d } = aquilaHouse
  const at = (u, v) => {
    const [x, z] = toWorld(aquilaHouse, u, v)
    return { x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10 }
  }
  Object.assign(sites.hilarus, at(2.4, d / 2 + 1.3))
  Object.assign(sites.rex, at(-3, 0))
  Object.assign(sites.aquila, at(2, -0.5))
}
// M2-W4: the Velabrum forge (Metalwork), between the Forum and the Tiber. Added after the
// lots, the infill and the street crews, with its own footprint, so nothing else moves.
{
  const { x, z } = moved('site:forge') || { x: city(-80), z: city(35) },
    [w, d] = [3.6, 2.6]
  sites.forge = { id: 'forge', name: 'Velabrum forge', x, z, type: 'craft', job: 'Metalwork', radius: w / 2 + 1.8 }
  objects.push({ kind: 'forge', x, z, w, d, variant: 0, width: w, depth: d, size: 1 })
  footprints.push([x, z, w, d])
  solids.push([x, z, w, d])
}
// M2-W4: the three new gathering nodes (M2-W1): madder in the dye beds of the market gardens
// (Harvest 10), myrtle on the Aventine slope (15), ash wood on the Janiculum slopes (20).
for (const [id, name, x, z, w, d] of [
  ['madder', 'Madder beds', -13, 51, 3, 2],
  ['myrtle', 'Myrtle grove', -86, 473, 2.6, 2.6],
  ['ash', 'Ash woodpile', -867, 108, 3, 2],
].map(([id, name, x, z, w, d]) => [id, name, moved('site:' + id)?.x ?? city(x), moved('site:' + id)?.z ?? city(z), w, d])) {
  sites[id] = { id, name, x, z, type: 'gather', job: id, radius: Math.max(w, d) / 2 + 1.8 }
  objects.push({ kind: id, x, z, w, d, variant: 0, width: w, depth: d, size: 1 })
  footprints.push([x, z, w, d])
  solids.push([x, z, w, d])
}
terraces(objects, PLAN && grade)
// On the hills the loose things (stalls, crates, trees in tubs) stand on level ground and clear of the stairs: each steps
// aside to the nearest such place, or is left out where there is none.
if (PLAN) for (const o of objects.filter((o) => LOOSE.has(o.kind) && o.kind !== 'house' && o.kind !== 'pier' && !sites[o.kind])) {
  const w = o.width ?? o.w, d = o.depth ?? o.d
  const stands = (x, z) => even(x, z, w, d, 0.3) && !nearStair(x, z, 3 + Math.max(w, d) / 2)
  if (stands(o.x, o.z)) continue
  const cells = solids.findIndex((q) => q[0] === o.x && q[1] === o.z), lot = footprints.find((q) => q[0] === o.x && q[1] === o.z && q[2] === o.w)
  let to = null
  for (let r = 1; r <= 40 && !to; r++) for (let a = 0; a < 16 && !to; a++) {
    const x = Math.round((o.x + r * Math.cos(a * 0.3927)) * 10) / 10, z = Math.round((o.z + r * Math.sin(a * 0.3927)) * 10) / 10
    if (stands(x, z) && (r > Math.max(w, d) + 1 || !lot) && freeLot(x, z, w, d, 1) && streetLines.clear({ x, z, w, d, yaw: o.yaw || 0 }, 0.4) && !near(water, x, z, 20 + w)) to = [x, z]
  }
  if (cells >= 0) to ? solids.splice(cells, 1, [...to, ...solids[cells].slice(2)]) : solids.splice(cells, 1)
  if (to) [o.x, o.z] = to, footprints.push([...to, w, d, o.yaw || 0])
  else objects.splice(objects.indexOf(o), 1)
}
// 22 Dec 2026: the three landmark buildings (landmarks.js) take their places once everything else has found its own, so
// no street, house or shop moves for them. The Tabularium stands in for the walk-in court that had its site ("records").
if (!PLAN) grade()
{
  const swept = (o) => buildings.some((m) => Math.hypot(o.x - m.x, o.z - m.z) < m.reach && !sites[o.kind] && LOOSE.has(o.kind) && o.kind !== 'house' && solidCells(m).some(([x, z]) => Math.hypot(x - o.x, z - o.z) < 2.5))
  for (const o of objects.filter(swept)) {
    objects.splice(objects.indexOf(o), 1)
    solids.splice(solids.findIndex((q) => q[0] === o.x && q[1] === o.z), 1)
  }
  objects.splice(objects.findIndex((o) => o.kind === 'records'), 1)
  delete venues.records
  for (const o of buildings) {
    objects.push({ kind: o.id, landmark: o, x: o.x, z: o.z, w: o.w * o.scale, d: o.d * o.scale, width: o.w * o.scale, depth: o.d * o.scale, size: 1, yaw: o.yaw })
  }
  // The great buildings (great.js) take the place of the plain ones of that name.
  for (const o of greats) {
    if (o.arch) continue // (a thing on the road, not a place to go in)
    if (o.note && sites[o.id]) sites[o.id].job = o.note // (a garden: gardens.js)
    Object.assign(objects.find((q) => q.kind === o.id), { landmark: o, x: o.x, z: o.z, yaw: o.yaw, w: o.w, d: o.d, width: o.w, depth: o.d })
    for (const id of o.takes || []) objects.splice(objects.findIndex((q) => q.kind === id), 1)
    Object.assign(sites[o.id], o.heart ? without(o, ...o.heart) : { x: o.x, z: o.z }, { yaw: o.yaw })
    venues[o.id] = without(o, ...o.venue)
  }
  // A loose thing set down earlier on the plot of a building that is only looked at would stand in its walls.
  for (const o of objects.filter((o) => LOOSE.has(o.kind) && !['house', 'pier'].includes(o.kind) && !sites[o.kind] && greatAt(o.x, o.z)?.sight)) {
    const cell = solids.findIndex((q) => q[0] === o.x && q[1] === o.z)
    if (cell >= 0) solids.splice(cell, 1)
    objects.splice(objects.indexOf(o), 1)
  }
  const { x, z, yaw, job, w, scale } = landmark.records
  Object.assign(sites.records, { x, z, yaw, job, style: undefined, landmark: landmark.records, radius: (w * scale) / 2 + 4, arrive: outside(landmark.records, ...landmark.records.arrive) })
}
export const nodes = Object.values(sites)
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const reach = (s) => s.radius
// Where one can walk, metre by metre. Working it out takes half a second on a phone, in one go; so build.js writes it down
// (tools/ground-file.js, from the very lines below), and a page that has it (ground-cells.js) only reads it.
const GROUND = PLAN && WRITTEN // (the file is the bigger city's)
const cells = new Uint8Array(WIDE * DEEP).fill(1)
if (!GROUND) {
for (const q of water) {
  for (let x = Math.floor(Math.min(q.x, q.X)) - 17; x <= Math.max(q.x, q.X) + 17; x++)
    for (let z = Math.floor(Math.min(q.z, q.Z)) - 17; z <= Math.max(q.z, q.Z) + 17; z++) {
      if (near([q], x, z, 16)) cells[key(x, z)] = 0
    }
}
for (const { x: cx, z: cz } of decks)
  for (let z = cz - 36; z <= cz + 36; z++)
    for (let x = cx - 36; x <= cx + 36; x++) if (onBridge(x, z)) cells[key(x, z)] = 1
for (let i = -34; i <= 34; i++)
  for (let j = -36; j <= 36; j++)
    if ((i / 34) ** 2 + ((j - i * 0.45) / 14) ** 2 <= 1) cells[key(island[0] + i, island[1] + j)] = 1
// The theatre's curved seats.
if (!great.theatre) for (let x = venues.theatre.x - 29; x <= venues.theatre.x; x++)
  for (let z = venues.theatre.z - 29; z <= venues.theatre.z + 29; z++) {
    const r = Math.hypot(x - venues.theatre.x, z - venues.theatre.z)
    if (r >= 7 && r <= 23.5) cells[key(x, z)] = 0
  }
for (const o of monuments) {
  if (landmark[o.id] || great[o.id] || greats.some((q) => q.takes?.includes(o.id))) continue
  const blocked = shapeOf(o),
    r = Math.ceil(Math.hypot(o.w, o.d) / 2 + 1)
  for (let x = o.x - r; x <= o.x + r; x++)
    for (let z = o.z - r; z <= o.z + r; z++) if (blocked(x, z)) cells[key(x, z)] = 0
}
for (const [x, z, w, d] of solids)
  for (let i = Math.ceil(x - w / 2 - 0.4); i <= x + w / 2 + 0.4; i++)
    for (let j = Math.ceil(z - d / 2 - 0.4); j <= z + d / 2 + 0.4; j++) cells[key(i, j)] = 0
for (const k of turnedCells) cells[k] = 0
}
// The yards of the workshops whose people work are open ground (shop-yards.js).
const working = new Set(), yard = new Set() // (yard: the workshops' own metres; the rest of `working` is ground the crowd leaves free)
export const atWorkshop = (x, z) => working.has(Math.round(x) * 8192 + Math.round(z)) // (the street's crowd keeps out: art.js crowdGround)
if (PLAN) for (const [id, open] of Object.entries(workshops)) {
  const o = objects.find((q) => q.kind === id)
  if (o) for (let u = -14; u <= 14; u++) for (let v = -11; v <= 11; v++) if (open(u, v)) (cells[key(o.x + u, o.z + v)] = 1), working.add((o.x + u) * 8192 + o.z + v), yard.add((o.x + u) * 8192 + o.z + v)
}
if (PLAN) for (const [id, spots] of Object.entries(kept)) for (const [u, v, r] of spots) {
  const { x, z } = without(great[id], u, v)
  for (let i = Math.ceil(x - r); i <= x + r; i++) for (let j = Math.ceil(z - r); j <= z + r; j++) if (Math.hypot(i - x, j - z) <= r) working.add(i * 8192 + j)
}
if (PLAN) for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) { // nobody stops before the gate on the way home (but the Via Flaminia's own corner of it stays the street's: its people walk on)
  const x = gate.homeGate.x + i, z = gate.homeGate.z + j
  if (gate.forecourt(...gate.within(x, z)) && !nearStreet(x, z, 0.75)) working.add(x * 8192 + z)
}
// Closed to walking on the bigger city's hills: the side walls of the stairs, the terrace walls with their caps and the
// bank behind them, cliffs, and planted or steep ground. Never a cell of a street or a stair.
if (PLAN && !GROUND) {
  const street = (x, z) => [...streetLines.around(x, z, 2)].some((r) => { const t = Math.max(0, Math.min(r.l, (x - r.x) * r.dx + (z - r.z) * r.dz)); return Math.hypot(x - r.x - t * r.dx, z - r.z - t * r.dz) <= r.half })
  // (A great building's own floor stands above the slope under it: Cicero's lookout.)
  const floored = (x, z) => { const o = greatAt(x, z); return !!o && o.height(...within(o, x, z)) !== null }
  const shut = (x, z) => x >= bounds[0] && x <= bounds[1] && z >= bounds[2] && z <= bounds[3] && cells[key(x, z)] && !street(x, z) && !floored(x, z) && !yard.has(x * 8192 + z) && (cells[key(x, z)] = 0)
  for (const o of stairs) for (const q of o.segs)
    for (let x = Math.floor(Math.min(q.x, q.x + q.dx * q.l) - 4); x <= Math.max(q.x, q.x + q.dx * q.l) + 4; x++)
      for (let z = Math.floor(Math.min(q.z, q.z + q.dz * q.l) - 4); z <= Math.max(q.z, q.z + q.dz * q.l) + 4; z++) {
        const on = onStair(x, z, 1.2)
        if (on && on.o === o && on.off > o.half && on.s > 0.3 && on.s < o.len - 0.3) shut(x, z)
      }
  for (const w of terraceWalls) for (const q of w.segs)
    for (let x = Math.floor(Math.min(q.x, q.x + q.dx * q.l) - 4); x <= Math.max(q.x, q.x + q.dx * q.l) + 4; x++)
      for (let z = Math.floor(Math.min(q.z, q.z + q.dz * q.l) - 4); z <= Math.max(q.z, q.z + q.dz * q.l) + 4; z++) {
        const at = byWall(q, x, z)
        if (at && closedBy(at)) shut(x, z)
      }
  // Nor does anybody walk up a cliff: where the ground rises by more than STEEP from one height point to the next. (Walking
  // knows no heights, and most of the plan's hills have no walls or rocks marked yet.)
  const STEEP = Math.round(1.3 * GRID.up), W = GRID.width
  for (let j = 1, i = W; j < GRID.height; j++) for (let k = 0; k < W; k++, i++) {
    const up = Math.abs(contour[i] - contour[i - W]) > STEEP, left = k && Math.abs(contour[i] - contour[i - 1]) > STEEP
    if (!up && !left) continue
    const x = xOf(k), z = zOf(j)
    if (up) for (let u = Math.ceil(x - 0.8); u <= x + 0.8; u++) for (let v = Math.ceil(z - 1.6); v <= z + 0.1; v++) shut(u, v)
    if (left) for (let u = Math.ceil(x - 1.6); u <= x + 0.1; u++) for (let v = Math.ceil(z - 0.8); v <= z + 0.8; v++) shut(u, v)
  }
  // What is left of such edges in the streets themselves: rocks stand along them (hill-kit.js).
  for (const [x, z] of PLAN.edges) if (!floored(x, z)) cells[key(x, z)] = 0
  // Row by row: where the row crosses the outline and its holes, and what lies between two crossings is planted.
  for (const { poly, holes = [] } of PLAN.planting) {
    const zs = poly.map((p) => p[1])
    for (let z = Math.ceil(Math.min(...zs)); z <= Math.max(...zs); z++) {
      const at = []
      for (const ring of [poly, ...holes])
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          const [a, b] = ring[i], [p, q] = ring[j]
          if (b > z !== q > z) at.push(((p - a) * (z - b)) / (q - b) + a)
        }
      at.sort((a, b) => a - b)
      for (let i = 0; i + 1 < at.length; i += 2) for (let x = Math.ceil(at[i]); x < at[i + 1]; x++) shut(x, z)
    }
  }
}
// Ground only they block: a bit for each metre.
let only = new Uint8Array((cells.length >> 3) + 1)
export const landmarkCells = { has: (x, z) => { const k = key(x, z); return x >= X0 && x <= X1 && z >= Z0 && z <= Z1 && !!only && (only[k >> 3] >> (k & 7)) % 2 === 1 }, clear: () => { only = null } }
const byLandmark = (k) => { only[k >> 3] |= 1 << (k & 7) }
if (!GROUND) for (const o of [...buildings, ...greats])
  for (const [x, z] of o.great ? greatCells(o) : solidCells(o))
    if (cells[key(x, z)]) {
      cells[key(x, z)] = 0
      byLandmark(key(x, z))
    }
// The bank below the Tabularium's terrace falls away at once: where its top is more than a stride under the terrace's edge
// nobody steps down onto it.
if (PLAN && !GROUND) {
  const o = landmark.records, r = Math.ceil(o.reach), high = (x, z) => elevation(x, z) + deck(x, z), under = []
  for (let x = Math.round(o.x) - r; x <= o.x + r; x++)
    for (let z = Math.round(o.z) - r; z <= o.z + r; z++)
      if (cells[key(x, z)] && !deck(x, z) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => cells[key(x + a, z + b)] && deck(x + a, z + b) && high(x + a, z + b) - high(x, z) >= 0.9)) under.push([x, z])
  for (const [x, z] of under) (cells[key(x, z)] = 0), byLandmark(key(x, z))
}
const closed = [] // open ground with no way to it (few: the numbers of the cells)
if (GROUND) {
  cells.set(readGround(GROUND, WIDE, DEEP))
  const four = new Uint32Array(cells.buffer, 0, cells.length >> 2) // (four metres at a time: hardly any of them is a 2 or a 3)
  for (let i = 0; i <= four.length; i++) if (i === four.length || four[i] & 0x02020202) for (let k = i * 4; k < Math.min(cells.length, i * 4 + 4); k++) if (cells[k] > 1) cells[k] === 2 ? (byLandmark(k), (cells[k] = 0)) : (closed.push(k), (cells[k] = 0))
}
// What was closed after the ground was worked out, and before the streets are linked: linkSteps() counts it as open, so what
// is set down on it changes no route (blockProp).
let later = [...closed], bare = true // (bare: nothing has been set down yet)
let setDown = 17 // (what has been set down so far, in whatever order, as one number: groundMark)
const mixed = (k) => { k = Math.imul(k ^ (k >>> 15), 0x2c1b3c6d); return Math.imul(k ^ (k >>> 12), 0x297a2d39) }
const shutCell = (k) => { bare = false; cells[k] = 0; later?.push(k); setDown = (setDown + mixed(k)) | 0 }
// Water he is swimming in (bathe.js): open(x, z) while he is, or null. Nobody else ever walks there.
export const flood = { open: null }
// M3: ground outside the walls (regions.js) has its own grid; the city's is unchanged.
const cityWalkable = (x, z) =>
  Number.isInteger(x) &&
  Number.isInteger(z) &&
  x >= X0 &&
  x <= X1 &&
  z >= Z0 &&
  z <= Z1 &&
  (!!cells[key(x, z)] || !!flood.open?.(x, z))
export const walkable = (x, z) => {
  const r = regionAt(x, z)
  return r ? regionWalkable(r, x, z) : cityWalkable(x, z)
}
// M1 (W7 polish): a small prop added after load (a coop, a stall, a shrine) blocks the
// whole-metre cells under its footprint: centre x, z, size w × d, turned by yaw like
// hearth-view.js's local frames. Only cells, never the street graph, so routes still find
// a way round it. Returns the cells blocked.
export function blockProp(x, z, w, d, yaw = 0) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    out = []
  for (let u = -w / 2; u <= w / 2 + 1e-9; u += Math.min(0.25, w / 2))
    for (let v = -d / 2; v <= d / 2 + 1e-9; v += Math.min(0.25, d / 2)) {
      const i = Math.round(x + u * c + v * s),
        j = Math.round(z - u * s + v * c)
      if (i < X0 || i > X1 || j < Z0 || j > Z1 || !cells[key(i, j)]) continue
      shutCell(key(i, j))
      out.push([i, j])
    }
  for (const c of out) touched.push(c)
  return out
}
// The cells a stall of yards.js kept closed that has gone since. One may walk there; but what is set down later (footpaths, statues, what
// is left of the old wall, the crowd's ways: art.js, marks.js) still goes round them, so that everything else stands where it did.
export const vacated = new Set()
export const wasStall = (x, z) => vacated.has(x * 10000 + z)
export const vacate = (x, z) => vacated.add(x * 10000 + z)
// Props set down after the city was joined up can close off a nook. seal() blocks such nooks too, as the city does
// with its own (`connected` below), so nobody is ever put down in one (a parked save, a dropped thing).
const touched = []
const NOOK = 400 // cells; anything bigger is a real place
export function seal() {
  const out = [],
    met = new Uint8Array(cells.length) // 1: joined to a real place, 2: in the patch being filled
  const walkable = cityWalkable // (only the city's own cells are ever touched)
  for (const [x, z] of touched)
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!walkable(x + a, z + b) || met[key(x + a, z + b)]) continue
      const list = [[x + a, z + b]]
      met[key(x + a, z + b)] = 2
      let free = false
      for (let n = 0; n < list.length && !free; n++)
        for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const i = list[n][0] + c,
            j = list[n][1] + d
          if (!walkable(i, j)) continue
          const k = key(i, j)
          if (met[k] === 1 || list.length >= NOOK) {
            free = true
            break
          }
          if (!met[k]) (met[k] = 2), list.push([i, j])
        }
      if (free) for (const [i, j] of list) met[key(i, j)] = 1
      else for (const [i, j] of list) shutCell(key(i, j)), out.push([i, j])
    }
  touched.length = 0
  return out
}
// The same nooks from a list written down (yards.js), by their numbers.
export const cellNumber = (x, z) => key(x, z)
export function shutNooks(numbers) {
  touched.length = 0
  for (const k of numbers) shutCell(k)
  return numbers.map((k) => [(k % WIDE) + X0, Math.floor(k / WIDE) + Z0])
}
// A number for the ground as it is now: what has been shut on it so far. (Not in which order: that makes no difference to who finds room there,
// and a page that lets others work in between runs its files in another one. Nor what still waits for seal(): a nook that is new then has a new piece beside it.)
export const groundMark = () => setDown >>> 0
export function nearest(p) {
  const r = regionOf(p)
  if (r) return regionNearest(r, p)
  const x = Math.round(Math.max(bounds[0], Math.min(bounds[1], p.x))),
    z = Math.round(Math.max(bounds[2], Math.min(bounds[3], p.z)))
  if (walkable(x, z)) return { x, z }
  if (PLAN && gate.inGate(p)) return nearest(gate.before(p)) // (in the gate on the way home: the ground before it, on the city's side)
  let best = Infinity,
    pt
  for (let r = 1; r <= best + 1; r++)
    for (let i = -r; i <= r; i++)
      for (const [u, v] of [
        [i, r],
        [i, -r],
        [r, i],
        [-r, i],
      ]) {
        const q = { x: x + u, z: z + v }
        if (walkable(q.x, q.z) && distance(q, { x, z }) < best) {
          best = distance(q, { x, z })
          pt = q
        }
      }
  return pt
}
// Split each 6×6 tile into connected pieces. Adjacent pieces share an edge only
// where there is a physical stride across it (a gate, bridge or open ground).
//   The pieces are numbered tile by tile, so an open cell keeps only its piece's place in its own tile (in `cells`, which
// reads 1 until then and 2 to 19 after; blocked is still 0), and each tile the number of its first piece. A number of its
// own for every cell, and room for 24 neighbours for every piece, took 40 MB (22 Dec 2026); this takes 4.
const TILES = Math.ceil(WIDE / 6)
const first = new Uint32Array(TILES * Math.ceil(DEEP / 6)) // of each tile
let pieces = 0
const pieceAt = (k) => (cells[k] ? first[((k / WIDE / 6) | 0) * TILES + (((k % WIDE) / 6) | 0)] + cells[k] - 2 : 0)
function* linkStreets() {
  const w = WIDE,
    stack = new Int32Array(36)
  for (let y = 0, t = 0; y < DEEP; y += 6) {
    if (y % 240 === 0) yield 'pause'
    for (let x = 0; x < w; x += 6, t++) {
      const lo = y * w + x,
        hi = Math.min(DEEP, y + 6) * w + x,
        width = Math.min(6, w - x)
      first[t] = pieces + 1
      for (let row = lo; row < hi; row += w)
        for (let j = row; j < row + width; j++) {
          if (cells[j] !== 1) continue
          const mark = ++pieces - first[t] + 2
          cells[j] = mark
          stack[0] = j
          let n = 1
          for (let i = 0; i < n; i++) {
            const p = stack[i],
              u = (p % w) - x
            // (Written out four times: a function made here would be made nine million times, half a gigabyte to clear away.)
            if (u > 0 && cells[p - 1] === 1) (stack[n++] = p - 1), (cells[p - 1] = mark)
            if (u < width - 1 && cells[p + 1] === 1) (stack[n++] = p + 1), (cells[p + 1] = mark)
            if (p >= lo + w && cells[p - w] === 1) (stack[n++] = p - w), (cells[p - w] = mark)
            if (p < hi - w && cells[p + w] === 1) (stack[n++] = p + w), (cells[p + w] = mark)
          }
        }
    }
  }
  // Each piece's neighbours, as chains first and then packed together. (Their order changes no route.)
  const last = new Uint32Array(pieces + 1), // its newest link
    degree = new Uint8Array(pieces + 1)
  let to = new Uint32Array(1 << 19),
    before = new Uint32Array(1 << 19), // the link before it; 0 none
    links = 1
  function edge(a, b) {
    if (!a || !b || a === b) return
    for (let i = last[a]; i; i = before[i]) if (to[i] === b) return
    if (links === to.length) [to, before] = [to, before].map((old) => { const more = new Uint32Array(old.length * 2); more.set(old); return more })
    to[links] = b
    before[links] = last[a]
    last[a] = links++
    degree[a]++
  }
  for (let x = 6; x < w; x += 6) {
    if (x % 300 === 0) yield 'pause'
    for (let i = x; i < cells.length; i += w) {
      const a = pieceAt(i),
        b = pieceAt(i - 1)
      edge(a, b)
      edge(b, a)
    }
  }
  for (let y = 6; y < DEEP; y += 6) {
    if (y % 240 === 0) yield 'pause'
    for (let i = y * w; i < (y + 1) * w; i++) {
      const a = pieceAt(i),
        b = pieceAt(i - w)
      edge(a, b)
      edge(b, a)
    }
  }
  yield 'pause'
  const from = new Uint32Array(pieces + 2),
    next = new Uint32Array(links - 1)
  for (let v = 0; v <= pieces; v++) {
    from[v + 1] = from[v] + degree[v]
    for (let i = last[v], at = from[v + 1]; i; i = before[i]) next[--at] = to[i]
  }
  return { from, next }
}
// The neighbours of piece v: next[from[v]] up to next[from[v + 1] - 1].
// They are linked in steps while the game loads (main.js), or all at once when somebody asks for a way before that.
let from = null, next = null
function* linkAll() {
  for (const k of later) cells[k] = 1
  ;({ from, next } = yield* linkStreets())
  for (const k of later) cells[k] = 0
  later = null
  queue = new Int32Array(pieces + 1)
}
const linking = linkAll()
export function* linkSteps() { while (!linking.next().done) yield 'pause' }
const linked = () => { if (!from) atOnce(linking) }
const cell = (x, z) => pieceAt(key(x, z))
const flows = new Map()
let queue = null
// How many street pieces away from the goal each piece is, counted outwards from it only as far as a route asks (the
// whole of the bigger city took 8 ms on a Mac, on every tap). Going on later gives the same numbers as going all the way.
let mine = null // whose count is in the queue
function flow(goal) {
  linked()
  const g = nearest(goal),
    i = cell(g.x, g.z)
  if (flows.has(i)) return flows.get(i)
  const f = { i, costs: new Uint16Array(pieces + 1), at: 0, end: 0 }
  if (flows.size >= (typeof window === 'undefined' ? 180 : 12)) flows.delete(flows.keys().next().value)
  flows.set(i, f)
  return f
}
function piecesTo(f, to) {
  const { costs } = f
  if (costs[to] || f.all) return costs[to]
  if (mine !== f) { // another count has used the queue since: from the start again
    mine = f
    costs.fill(0)
    queue[0] = f.i
    costs[f.i] = 1
    f.at = 0
    f.end = 1
  }
  let { at, end } = f
  for (; at < end && !costs[to]; at++) {
    const v = queue[at]
    for (let j = from[v]; j < from[v + 1]; j++) {
      const q = next[j]
      if (!costs[q]) {
        costs[q] = costs[v] + 1
        queue[end++] = q
      }
    }
  }
  f.at = at
  f.end = end
  if (at >= end) f.all = true
  return costs[to]
}
if (!GROUND) {
  const street = flow({ x: 0, z: 3 })
  piecesTo(street, 0) // (no piece is number 0: this counts them all)
  const connected = street.costs
  for (let i = 0; i < cells.length; i++) if (cells[i] && !connected[pieceAt(i)]) closed.push(i), (cells[i] = 0)
}
// The ground as it is now, for the file (tools/ground-file.js; ground-cells.js says what the numbers mean). Only before anything is set down on it.
export function groundCells() {
  if (!bare) throw new Error('something stands on the ground already: that is no longer the bare city')
  const out = Uint8Array.from(cells, (v, k) => (v ? 1 : (only[k >> 3] >> (k & 7)) % 2 ? 2 : 0))
  for (const k of closed) out[k] = 3
  return out
}
export const groundSize = [WIDE, DEEP]
// The open ground that line just closed, because nobody could walk there: each patch's size and one of its cells, largest
// first. A big one is a fault in the plan: a yard or a terrace with no way in. (For tests; the game never asks.
// whole: with all its cells.)
export function cutOff(whole = false) {
  const left = new Uint8Array(cells.length),
    out = []
  for (const i of closed) left[i] = 1
  for (let i = 0; i < left.length; i++) {
    if (!left[i]) continue
    const todo = [i]
    const list = []
    let n = 0
    left[i] = 0
    while (todo.length) {
      const c = todo.pop(),
        x = c % WIDE
      n++
      if (whole) list.push([X0 + x, Z0 + Math.floor(c / WIDE)])
      for (const [k, on] of [[c - 1, x > 0], [c + 1, x < WIDE - 1], [c - WIDE, true], [c + WIDE, true]]) if (on && left[k]) (left[k] = 0), todo.push(k)
    }
    out.push({ x: X0 + (i % WIDE), z: Z0 + Math.floor(i / WIDE), cells: n, ...(whole && { list }) })
  }
  return out.sort((a, b) => b.cells - a.cells)
}
export function route(start, dest, yaw = 0.39) {
  if (dest.type === 'mark') dest = nearest(dest.arrive || dest)
  const large = dest.type === 'land'
  const goal = large
    ? nearest(
        dest.arrive || venues[dest.id] || {
          x: dest.x,
          z:
            dest.z +
            (dest.id === 'circus'
              ? 9
              : dest.id === 'southporticus'
                ? 9
                : dest.id === 'northcircus' || dest.id === 'northbenches'
                  ? 3
                  : 0) +
            objects.find((o) => o.kind === dest.id).depth / 2 +
            2,
        },
      )
    : dest.id && reach(dest)
      ? dest
      : nearest(dest) // (also for a place with a name but no reach of its own, like the quay to the other world: nothing would ever be near enough, and the whole city was searched)
  const limit = dest.id && !large ? reach(dest) || 0 : 0
  const talking = ['talk', 'trade', 'voice'].includes(dest.type)
  const separation = (cur) => Math.abs((cur.x - goal.x) * Math.cos(yaw) - (cur.z - goal.z) * Math.sin(yaw))
  let preferred = 0
  if (talking)
    for (let x = goal.x - 2; x <= goal.x + 2; x++)
      for (let z = goal.z - 2; z <= goal.z + 2; z++) {
        if (walkable(x, z) && distance({ x, z }, goal) <= limit)
          preferred = Math.max(preferred, Math.min(1.35, separation({ x, z })))
      }
  // M3: there is no walking between Rome and a region (that is the barge's job).
  const region = regionOf(start)
  if (region !== regionOf(goal)) return null
  const origin = nearest(start),
    open = [{ ...origin, g: 0, f: 0 }],
    cost = new Map([[key(origin.x, origin.z), 0]])
  const costs = !region && distance(start, goal) > 16 ? flow(goal) : null
  while (open.length) {
    let cur = open[0]
    const tail = open.pop()
    if (open.length) {
      let i = 0
      while (2 * i + 1 < open.length) {
        let j = 2 * i + 1
        if (open[j + 1]?.f < open[j].f) j++
        if (open[j].f >= tail.f) break
        open[i] = open[j]
        i = j
      }
      open[i] = tail
    }
    if (cur.g > cost.get(key(cur.x, cur.z))) continue
    if (distance(cur, goal) <= limit && separation(cur) >= preferred) {
      const path = []
      for (; cur; cur = cur.parent) path.unshift({ x: cur.x, z: cur.z })
      if (distance(start, path[0]) < 0.02) path.shift()
      return path
    }
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const x = cur.x + a,
          z = cur.z + b
        if (!walkable(x, z) || !walkable(x, cur.z) || !walkable(cur.x, z)) continue
        const g = cur.g + Math.hypot(a, b),
          k = key(x, z)
        if (g >= (cost.get(k) ?? Infinity)) continue
        cost.set(k, g)
        const h = distance({ x, z }, goal), at = costs && cell(x, z),
          away = at && piecesTo(costs, at)
        const node = {
          x,
          z,
          g,
          f: g + (costs ? (away ? 14 * away + 0.28 * h : 1.86 * h) : 1.15 * h),
          parent: cur,
        }
        let i = open.length
        while (i && open[(i - 1) >> 1].f > node.f) {
          open[i] = open[(i - 1) >> 1]
          i = (i - 1) >> 1
        }
        open[i] = node
      }
  }
  return null
}

// Small street encounters use existing paving, without reserving a new arena
// or displacing any of the old lots. Append to preserve saved purse keys.
for (const [name, x, z, level, role, model] of [
  ['Forum steps', -6, 8, 1, 'Cutpurse', 'porter'],
  ['Via Sacra', 6, 9, 2, 'Street thug', 'fuller'],
  ['Amphora yard', -152, 72, 1, 'Quay thief', 'porter'],
  ['Subura lanes', 70, -10, 3, 'Street thug', 'fuller'],
  ['Velabrum', -90, 28, 4, 'Fence', 'porter'],
  ['Market gardens', -6, 50, 1, 'Fig thief', 'fuller'],
].map(([name, x, z, ...rest]) => [name, city(x), city(z), ...rest])) {
  const area = { name, x, z, level, role, model, side: level % 2, street: true }
  zones.push(area)
  for (const sign of [-1, 1])
    turf.push({
      ...area,
      ...nearest({ x: x + sign * 3, z: z + sign }),
      level: level + Number(sign > 0),
      key: turf.length,
    })
}
// The bigger city gains buildings all the time: whoever waits for a fight waits on open ground beside them, not in one.
if (PLAN) for (const e of turf) if (!walkable(e.x, e.z)) Object.assign(e, nearest(e))
// (A tree or a stall of the old city does not stay standing in a great building that has come over it.)
if (PLAN) for (let i = objects.length; i--; ) if (LOOSE.has(objects[i].kind) && objects[i].kind !== 'house' && greats.some((o) => { const [u, v] = within(o, objects[i].x, objects[i].z); return Math.abs(u) < o.w / 2 && Math.abs(v) < o.d / 2 })) objects.splice(i, 1)
performance.mark?.('rome:city done')
