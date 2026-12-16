export const bounds = [-24, 24, -19, 20]
export function district(x, z) {
  return x < -15 ? 'Ripa Tiberis' : x > 14 ? 'Subura' : z > 10 ? 'Horti' : 'Forum Romanum'
}
export const objects = []
export const solids = []
export function place(kind, x, z, w, d, variant = 0) {
  objects.push({ kind, x, z, w, d, variant })
  solids.push([x, z, w, d])
}
place('temple', -6, -12, 13, 11)
place('arch', 5, -11, 1.8, 3)
place('pier', 11, -11, 1.8, 3)
place('basilica', -16, -10, 5, 12)
place('house', 18, -13, 8, 8)
place('house', 23, -4, 4, 6, 1)
place('house', 17, 5, 7, 6, 2)
place('house', -14, 13, 7, 7, 1)
place('house', 8, 17, 7, 6, 0)
place('house', -21, -16, 4, 5, 2)
place('house', -5, 20, 7, 3, 2)
place('stall', 8, 2, 4, 3)
place('stall', 11, -4, 4, 3, 1)
place('stall', -12, 5, 4, 3, 2)
place('stall', 18, 14, 4, 3, 1)
place('statue', -1, -14, 2, 2)
place('statue', 3, 12, 1.6, 1.6)
for (const [i, [x, z]] of [
  [-12, -4],
  [0, -5],
  [-14, 1],
  [4, -14],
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
  [-15, -3],
  [12, -8],
  [14, 11],
  [-11, 14],
  [-20, 10],
  [22, -9],
  [-1, 18],
  [-9, -17],
])
  place('pine', x, z, 1.4, 1.4)
for (const [x, z] of [
  [-11, -5],
  [-1, -5],
  [5, -8],
  [11, -8],
  [13, 7],
  [-18, 3],
  [-9, 12],
  [6, 15],
])
  place('standard', x, z, 0.7, 0.7)
for (const [x, z] of [
  [-9, -4],
  [1, -5],
  [5, 3],
  [10, 4],
  [13, -2],
  [-9, 5],
  [-15, 8],
  [12, 14],
  [4, -10],
  [-16, -2],
  [14, -8],
  [-20, -9],
  [-10, 17],
  [-8, 1],
  [19, 2],
  [-3, 11],
])
  place('pot', x, z, 1, 1)
for (const [x, z] of [
  [7, -4],
  [-15, 4],
  [16, 0],
  [23, 12],
  [-21, 6],
  [-22, -8],
  [6, 13],
  [19, -8],
  [-18, 15],
])
  place('crates', x, z, 2, 1.7)
export const sites = {}
function site(id, name, x, z, type, job, w = 0.65, d = w) {
  sites[id] = { id, name, x, z, type, job }
  place(id, x, z, w, d)
}
site('flavia', 'Flavia', 2, -1, 'talk', 'Senate clerk')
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
export const nodes = Object.values(sites)
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const reach = (s) =>
  ['talk', 'trade'].includes(s.type)
    ? 2.25
    : 1.25 + Math.max(...solids[objects.findIndex((o) => o.kind === s.id)].slice(2)) / 2
const cells = new Set()
const key = (x, z) => x + 100 * z
for (let x = bounds[0]; x <= bounds[1]; x++)
  for (let z = bounds[2]; z <= bounds[3]; z++) {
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
  const goal = dest.id ? dest : nearest(dest),
    limit = dest.id ? reach(dest) : 0
  const talking = ['talk', 'trade'].includes(dest.type)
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
