// Small gardens on open grass where the bigger city looks bare: four tables (tools/street/plan/garden-small-*.js), laid out by the same function as the great ones
// (gardens.js) and drawn with them (garden-view.js). Pure: no three.js. Each stands on level ground, clear of streets, doors, footpaths, yards, planted beds, the
// river, the aqueducts, the hills' stairs, every place a quest, course or shrine sends him to, and the ways there. He can walk into and round every one.
import { PLAN } from '../city/city-plan.js'
import { elevation } from '../map/geography.js'
import { blockProp, seal } from '../city/world.js'
import { lay, crown } from '../../tools/street/plan/gardens.js'
import court from '../../tools/street/plan/garden-small-court.js'
import grove from '../../tools/street/plan/garden-small-grove.js'
import walk from '../../tools/street/plan/garden-small-walk.js'
import nook from '../../tools/street/plan/garden-small-nook.js'
const TABLES = { court, grove, walk, nook }
// Where: x, z, and which way the front looks (to its street).
const PLACES = {
  nook: [[-408, -770, 1.023], [1173, 58, 0.2509], [-322, -948, -1.274], [1094, 316, -0.2458], [1052, 410, 2.8966], [-270, -818, -1.212], [915, -1160, -2.5028], [1500, -479, -2.7331], [-210, 1159, -1.9322], [-765, 772, 0.6396]],
  walk: [[-192, -776, 0.0839], [837, -1100, -2.5028], [846, 1036, 2.6538]],
  court: [[1428, 577, -0.7119], [-1257, -641, 1.9441], [-864, 1021, -1.667], [-1500, -521, 0.7857], [1461, -287, 0.0623], [987, 1111, 2.6538]],
  grove: [[-1458, -1091, -0.962], [1473, -971, -2.6634], [1464, 667, 2.4297], [1014, -1235, -2.5028]],
}
// The off switch: the ids of plots that stay open grass ('court-2'), or a whole kind ('court'). Off, a plot has no walls, no plants, no picture on the map, and blocks nothing.
const OFF = []
const made = {}
function table(k) {
  if (made[k]) return made[k]
  const G = TABLES[k], o = lay(G)
  const grounds = G.rows.filter(([p]) => p === 'gravel').map(([, ...box]) => ({ box, y: 0, water: false }))
  const trees = o.plants.filter((p) => crown[p.k]?.[1] * p.sy > 4).map((p) => ({ x: p.x, z: p.z, r: crown[p.k][2] * p.sx }))
  return (made[k] = { ...o, floors: [], grounds, trees, roofs: [], tops: [], paths: [], half: 0 })
}
export const small = PLAN
  ? Object.entries(PLACES).flatMap(([k, list]) => list.map(([x, z, yaw], i) => {
      const [w, d] = TABLES[k].size
      return { id: `${k}-${i + 1}`, kind: k, name: TABLES[k].name, x, z, yaw, w, d, c: Math.cos(yaw), s: Math.sin(yaw), base: elevation(x, z), reach: Math.hypot(w, d) / 2, kit: true, laid: table(k) }
    })).filter((o) => !OFF.includes(o.id) && !OFF.includes(o.kind))
  : []
export const inSmall = (x, z, more = 0) => small.some((o) => { const a = x - o.x, b = z - o.z; return Math.abs(a * o.c - b * o.s) < o.w / 2 + more && Math.abs(a * o.s + b * o.c) < o.d / 2 + more })
// Their walls, seats and trunks stop him; the grass and the gravel do not.
export const smallCells = new Set()
for (const o of small) for (const [u, v, w, d, , , turn = 0] of o.laid.solid) for (const [i, j] of blockProp(o.x + u * o.c + v * o.s, o.z - u * o.s + v * o.c, w, d, o.yaw + turn)) smallCells.add(i + ',' + j)
if (small.length) for (const [i, j] of seal()) smallCells.add(i + ',' + j)
