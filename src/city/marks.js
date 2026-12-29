// The bigger city only: what stands at the plan's marks that have no building (monuments.js STANDS), and where. A crossroads
// shrine, a street fountain or a boundary stone, on level ground beside the street: never on a street, a stair, in a
// doorway, in a house, or where somebody stands. A shrine and a fountain are solid, with a step of open ground all round,
// so no way is ever closed by one, and whoever was parked there steps aside (mapsave.js). A stone is not. No three.js: the tests
// place them too, and art.js draws them.
import { PLAN } from './city-plan.js'
import { shrines } from '../landmarks/monuments.js'
import { shrines as compita } from './compita.js'
import { places } from '../game/registry.js'
import { landmarkAt } from '../landmarks/landmarks.js'
import { nearStair } from '../terrain/stairs.js'
import { toLocal } from './streetplan.js'
import { even } from '../map/geography.js'
import { blockProp, walkable, wasStall, nearStreet, shopAt, shops, sites } from './world.js'

export const STREET_FOUNTAIN = 0.7 // of the size of the big ones in the squares
export const SIZE = { shrine: [2.3, 1.9], fountain: [4.3 * STREET_FOUNTAIN, 3.8 * STREET_FOUNTAIN], stone: [1.1, 0.9] }
const FAR = 60 // metres from the plan's spot, at most
const doors = shops.map((o) => [o.x + (o.d / 2 + 1) * Math.sin(o.yaw || 0), o.z + (o.d / 2 + 1) * Math.cos(o.yaw || 0)])
// Private houses and any building's own ground, but a shrine may stand in the open court of a big one.
const lots = (kind) => PLAN.landmarks.filter((q) => q.id.startsWith('house-') || kind !== 'shrine' || Math.min(q.w, q.d) < 40)
const own = new Set() // the cells they block themselves
export function clear(kind, x, z, taken = []) {
  const [w, d] = SIZE[kind], r = Math.hypot(w, d) / 2
  if (nearStreet(x, z, r + 0.2) || nearStair(x, z, r + 1.5) || landmarkAt(x, z) || shopAt({ x, z }) || !even(x, z, w + 1, d + 1, 0.3)) return false
  for (let a = Math.floor(x - r - 1); a <= x + r + 1; a++) for (let b = Math.floor(z - r - 1); b <= z + r + 1; b++) if (Math.hypot(a - x, b - z) <= r + 1 && (!walkable(a, b) || wasStall(a, b)) && !own.has(a + ',' + b)) return false
  const near = (X, Z, m) => Math.hypot(X - x, Z - z) < r + m
  return !(doors.some(([X, Z]) => near(X, Z, 2.5)) || lots(kind).some((q) => { const [u, v] = toLocal(q, x, z); return Math.abs(u) < q.w / 2 + r && Math.abs(v) < q.d / 2 + r }) ||
    PLAN.landmarks.some((q) => q.ways.some(([X, Z]) => near(X, Z, 4))) ||
    Object.values(sites).some((q) => q.type !== 'land' && near(q.x, q.z, 3)) || Object.values(places).some((q) => near(q.x, q.z, 3)) ||
    compita.some((q) => near(q.x, q.z, 3) || near(q.at.x, q.at.z, 2)) || taken.some((q) => near(q.x, q.z, 3)))
}
// It looks towards the nearest street.
function towards(x, z) {
  let best = 0, least = Infinity
  for (let r = 2; r <= 20 && least === Infinity; r += 2)
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      if (nearStreet(x + r * Math.sin(a), z + r * Math.cos(a))) (best = a), (least = r), (i = 16)
    }
  return best
}
// By the number of its mark: { kind, x, z, yaw }.
export const things = new Map()
if (PLAN)
  for (const m of shrines) {
    if (!SIZE[m.stands] || m.gone) continue
    const taken = [...things.values()]
    for (let k = 0; k < (FAR / 1.1) ** 2; k++) {
      const r = Math.sqrt(k) * 1.1, x = Math.round(m.x + r * Math.cos(k * 2.4)), z = Math.round(m.z + r * Math.sin(k * 2.4))
      if (!clear(m.stands, x, z, taken)) continue
      things.set(m.id, { kind: m.stands, name: m.name, x, z, yaw: towards(x, z), off: Math.round(r) })
      break
    }
  }
for (const q of things.values()) if (q.kind !== 'stone') q.cells = blockProp(q.x, q.z, SIZE[q.kind][0] * 0.8, SIZE[q.kind][1] * 0.8, q.yaw), q.cells.forEach((c) => own.add(c.join()))
