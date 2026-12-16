export const bounds = [-155, 120, -165, 210]
export function district(x, z) {
  x /= 5
  z /= 5
  if (x < -24) return 'Insula Tiberina'
  if (z > 34 && x < 6) return 'Aventinus'
  if (z > 23) return 'Circus Maximus'
  if (z <= -18 && x < 1) return 'Campus Martius'
  if (x < -13 && z < -5) return 'Capitolium'
  if (x < -15) return 'Ripa Tiberis'
  if (z > 12) return 'Palatium'
  if (x > 13 || z < -16) return 'Subura'
  return z > 7 ? 'Horti' : 'Forum Romanum'
}
export const objects = []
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
  'The Senate house by the Comitium. After the fire of 52 BC it was rebuilt under Faustus Sulla.',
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
  'Basilica works',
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
  'A small public bath. Dama has lost a list of the doors that pay both gangs. Look for it under the clothes on the pegs.',
  7,
  6,
)
site('flavia', 'Flavia', 2, -1, 'talk', 'Household copyist')
site('titus', 'Titus', 6, 3, 'trade', 'Grain merchant')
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
export const bathOrigin = { x: 85, z: 35 }
export const venues = {
  baths: { x: 85, z: 35, door: 40 },
  theatre: { x: -76, z: -125 },
  curia: { x: 0, z: -55, door: -41 },
  aemilia: { x: 40, z: -50, door: -40 },
}
export const zones = [
  { name: 'Salt quay', x: -102, z: 30, level: 1, side: 0, role: 'Dock runner' },
  { name: 'Subura', x: 79, z: -19, level: 4, side: 1, role: 'Milo’s collector' },
  { name: 'North road', x: 29, z: -132, level: 8, side: 0, role: 'Clodian veteran' },
]
export const turf = zones.flatMap((area, i) =>
  [-1, 1].map((sign, j) => ({
    ...area,
    x: area.x + sign * 4,
    z: area.z + sign * 2,
    level: area.level + j,
    key: i * 2 + j,
  })),
)
export const zoneAt = (p) => zones.find((z) => Math.hypot(z.x - p.x, z.z - p.z) < 20)
const landmarks = {
  saturn: 4,
  capitol: 4,
  palatine: 4,
  aventine: 4,
  circus: 4.8,
  island: 3,
  works: 4,
  rostra: 1.75,
  sacra: 1.4,
}
const core = {
  flavia: [2, -1],
  water: [-5, 2],
  board: [-8, -9],
  rostra: [-3, -15],
  vendor: [9, 0],
  titus: [10, 5],
  praetor: [-8, -17],
  eques: [7, -17],
}
for (const o of objects) {
  const k = o.kind
  o.x = core[k]?.[0] ?? o.x * scale
  o.z = core[k]?.[1] ?? o.z * scale
  o.size = landmarks[k] || { house: 2.4, stall: 1.65, cypress: 1.6, pine: 1.9, standard: 1.35 }[k] || 1
  if (sites[k]) Object.assign(sites[k], { x: o.x, z: o.z })
}
const footprints = []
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
    w = 70
    d = 76
  }
  if (k === 'curia' || k === 'aemilia') {
    w = k === 'curia' ? 28 : 39
    d = k === 'curia' ? 28 : 20
  }
  if (k === 'house') {
    o.w = w
    o.d = d
    o.size = 1
  }
  o.width = w
  o.depth = d
  footprints.push([x, z, w, d])
  if (sites[k]) sites[k].radius = Math.max(w, d) / 2 + (sites[k].type === 'land' ? 3 : 1.8)
  if (k === 'theatre') {
    block(x + 21, z, 9, 66)
    for (const s of [-1, 1]) block(x + 13, z + s * 23, 5, 28)
  } else if (venues[k]) {
    block(x, z - d / 2, w, 1)
    for (const s of [-1, 1]) {
      block(x + s * (w / 2 - 0.3), z, 1, d)
      block(x + s * (w / 4 + 1.25), z + d / 2, w / 2 - 2.5, 1)
      if (k === 'baths') block(x + s * 8, z, 10, 28)
      else block(x + s * (w / 2 - 4), z, 2, d - 6)
    }
  } else block(x, z, w, d)
}
// Reserve clear plazas and lanes into each portico.
for (const [x, z, kind] of [
  [-6, -13, 'standard'],
  [2, -13, 'standard'],
  [10, -11, 'stall'],
  [-11, -3, 'crates'],
  [-11, 6, 'stall'],
  [6, -10, 'pot'],
  [7, 5, 'pot'],
]) {
  const w = kind === 'stall' ? 4 : kind === 'crates' ? 2 : 1
  const d = kind === 'stall' ? 3 : w
  const size = kind === 'standard' ? 2 : 1
  objects.push({ x, z, w, d, kind, width: w, depth: d, variant: 1, size })
  block(x, z, w, d)
}
for (const z of zones) footprints.push([z.x, z.z, 16, 15])
footprints.push([0, 0, 40, 34], [85, 42, 9, 9], [0, -39, 10, 8], [40, -39, 8, 8])
export function freeLot(x, z, w, d, gap = 2) {
  return footprints.every(
    ([a, b, c, f]) => Math.abs(a - x) > (w + c) / 2 + gap || Math.abs(b - z) > (d + f) / 2 + gap,
  )
}
export const shops = []
const houses = [
  ['INSVLA', 'Insula', 'Give a linen band to the tenants · 12 Oratory XP'],
  ['DOMVS', 'Domus', 'Deliver a painted vase · 52 denarii'],
  ['CAUPONA', 'Tavern', 'Order fish stew · 12 denarii'],
  ['AEDES', 'Temple', 'Offer a lamp · Laurel token'],
]
let residential = 0
const stock = [
  ['PANIS', 'Bakery', 'bread'],
  ['OLEVM', 'Oil merchant', 'olives'],
  ['PISCES', 'Fishmonger', 'fish'],
  ['HERBAE', 'Herbalist', 'herbs'],
]
export const shopAt = (p) => shops.find((q) => Math.abs(q.x - p.x) < q.w / 2 && Math.abs(q.z - p.z) < q.d / 2)
function infill(kind, x, z, w, d, variant, gap) {
  if (!freeLot(x, z, w, d, gap)) return
  objects.push({ kind, x, z, w, d, variant, width: w, depth: d, size: 1 })
  footprints.push([x, z, w, d])
  if (kind === 'house' && z + d / 2 < 209) {
    const home = w < 11 || d < 9 || Math.abs(z) >= 150
    const [sign, name, value] = home ? houses[residential++ % 4] : stock[(shops.length - residential) % 4]
    const item = home ? null : value
    const shop = {
      x,
      z,
      w,
      d,
      sign,
      name,
      item,
      type: 'shop',
      job: home ? value : 'Walk through the striped doorway to buy supplies.',
    }
    shops.push(shop)
    objects.at(-1).shop = shop
    block(x, z - d / 4 - 1, w, d / 2 - 2)
    for (const side of [-1, 1]) {
      block(x + side * (w / 2 - 0.25), z, 0.5, d)
      block(x + side * (w / 4 + 1), z + d / 2, w / 2 - 2, 0.5)
    }
  } else block(x, z, w, d)
}
let seed = 401
const roll = (n) => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) % n
for (let i = 0; i < 4200; i++) {
  const x = roll(222) - 110,
    z = roll(359) - 155
  if (
    (z > 115 && x > -72 && x < 96) ||
    (Math.abs(x) < 37 && z > -42 && z < 75) ||
    Math.abs(x) < 3 ||
    Math.abs(z) < 3
  )
    continue
  infill('house', x, z, 9 + roll(10), 8 + roll(9), roll(3), 3.1)
}
for (const x of [-17, 15]) for (let z = -11; z <= 13; z += 8) infill('stall', x, z, 5, 3, roll(3), 1)
for (let i = 0; i < 430; i++) {
  const x = roll(227) - 112,
    z = roll(360) - 156
  infill(['stall', 'pot', 'cypress', 'crates', 'standard'][roll(5)], x, z, 4, 3, roll(3), 2)
}
export const nodes = Object.values(sites)
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const reach = (s) => s.radius
const key = (x, z) => x + 512 * z
const cells = new Set()
for (let x = bounds[0]; x <= bounds[1]; x++)
  for (let z = bounds[2]; z <= bounds[3]; z++) {
    if (x < -120 && !(x <= -134 && z >= 51 && z <= 99) && !(z >= 74 && z <= 86)) continue
    const dx = x + 76,
      r = Math.hypot(dx, z + 125)
    if (dx <= 0 && r >= 12 && r <= 39) continue
    cells.add(key(x, z))
  }
for (const [x, z, w, d] of solids)
  for (let i = Math.ceil(x - w / 2 - 0.4); i <= x + w / 2 + 0.4; i++)
    for (let j = Math.ceil(z - d / 2 - 0.4); j <= z + d / 2 + 0.4; j++) cells.delete(key(i, j))
export const walkable = (x, z) =>
  Number.isInteger(x) && Number.isInteger(z) && x >= bounds[0] && x <= bounds[1] && cells.has(key(x, z))
export function nearest(p) {
  const x = Math.round(Math.max(bounds[0], Math.min(bounds[1], p.x))),
    z = Math.round(Math.max(bounds[2], Math.min(bounds[3], p.z)))
  if (walkable(x, z)) return { x, z }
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
export function route(start, dest, yaw = 0.39) {
  const large = dest.type === 'land'
  const goal = large
    ? nearest(
        venues[dest.id] || { x: dest.x, z: dest.z + objects.find((o) => o.kind === dest.id).depth / 2 + 2 },
      )
    : dest.id
      ? dest
      : nearest(dest)
  const limit = dest.id && !large ? reach(dest) : 0
  const talking = ['talk', 'trade', 'voice'].includes(dest.type)
  const separation = (cur) => Math.abs((cur.x - goal.x) * Math.cos(yaw) - (cur.z - goal.z) * Math.sin(yaw))
  let preferred = 0
  if (talking)
    for (let x = goal.x - 2; x <= goal.x + 2; x++)
      for (let z = goal.z - 2; z <= goal.z + 2; z++) {
        if (walkable(x, z) && distance({ x, z }, goal) <= limit)
          preferred = Math.max(preferred, Math.min(1.35, separation({ x, z })))
      }
  const origin = nearest(start),
    open = [{ ...origin, g: 0, f: 0 }],
    cost = new Map([[key(origin.x, origin.z), 0]])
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
        const node = { x, z, g, f: g + 1.15 * distance({ x, z }, goal), parent: cur }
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
