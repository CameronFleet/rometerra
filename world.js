export const bounds = [-31, 24, -33, 42]
export function district(x, z) {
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
  [-21, 6],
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
export const nodes = Object.values(sites)
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const reach = (s) =>
  ['talk', 'trade', 'voice'].includes(s.type)
    ? 2.25
    : 1.25 + Math.max(...solids[objects.findIndex((o) => o.kind === s.id)].slice(2)) / 2
const cells = new Set()
const key = (x, z) => x + 100 * z
for (let x = bounds[0]; x <= bounds[1]; x++)
  for (let z = bounds[2]; z <= bounds[3]; z++) {
    if (x < -24 && !(x <= -27 && z >= 10 && z <= 20) && !(z >= 15 && z <= 17)) continue
    if (!solids.some(([a, b, w, h]) => Math.abs(a - x) < w / 2 + 0.32 && Math.abs(b - z) < h / 2 + 0.32))
      cells.add(key(x, z))
  }
export const walkable = (x, z) => x >= bounds[0] && x <= bounds[1] && cells.has(key(x, z))
export function nearest(p) {
  let best = Infinity,
    point
  for (let x = bounds[0]; x <= bounds[1]; x++)
    for (let z = bounds[2]; z <= bounds[3]; z++) {
      if (!walkable(x, z)) continue
      let d = distance(p, { x, z })
      if (d < best) {
        best = d
        point = { x, z }
      }
    }
  return point
}
export function route(start, dest, yaw = 0.39) {
  const large = dest.type === 'land' && reach(dest) > 4
  const approach = {
    baths: { x: 17, z: 9 },
    theatre: { x: -8, z: -25 },
    capitol: { x: -19, z: -8 },
    circus: { x: 20, z: 29 },
    aventine: { x: -6, z: 34 },
  }
  const goal = large
      ? nearest(approach[dest.id] || { x: dest.x, z: dest.z + 1 })
      : dest.id
        ? dest
        : nearest(dest),
    limit = dest.id && !large ? reach(dest) : 0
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
    open.sort((a, b) => b.f - a.f)
    let cur = open.pop()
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
        open.push({ x, z, g, f: g + distance({ x, z }, goal), parent: cur })
      }
  }
  return null
}
