// M3: Ostia, the first region outside the walls (docs/BUILD-PLAN-M3.md). The plan of the ground only: pure
// data, no three.js, so routes, saves and tests need nothing drawn. The art is in ostia-view.js, loaded on the
// first trip.
//
// North is up (−z) as in the city. The Tiber runs west along the north side to the sea; the walled town stands
// on its south bank; the Via Ostiensis comes in from the east, the Via Laurentina leaves to the south, and the
// main street runs on through the sea gate to the beach. In 49 BC there is no imperial harbour and no lighthouse:
// ships unload at the river quay, or into barges off the bar.
export const CX = 2350
const rect = (x, z, w, d) => ({ x: CX + x, z, w, d })
export const RIVER = { top: -230, bank: -112 } // z of the far bank and of the quay's edge
export const COAST = -205 // x (from CX) of the waterline
export const WALL = { x0: -150, x1: 170, z1: 96 }
// Paved streets, centre lines (from CX) and widths. Each ends at a gate that leads on, the quay or the beach.
export const STREETS = [
  { name: 'Decumanus', x0: -190, z0: 0, x1: 285, z1: 0, w: 9 }, // beach road, sea gate, town, Rome gate, Via Ostiensis
  { name: 'Cardo', x0: 0, z0: -98, x1: 0, z1: 215, w: 7.5 }, // quay to the Via Laurentina
  { name: 'Quay Street', x0: -140, z0: -98, x1: 160, z1: -98, w: 9 },
  { name: 'Warehouse Lane', x0: 85, z0: -98, x1: 85, z1: 0, w: 6 },
  { name: 'Temple Lane', x0: -75, z0: -98, x1: -75, z1: 0, w: 6 },
  { name: 'Potters’ Lane', x0: -75, z0: 0, x1: -75, z1: 70, w: 5 },
  { name: 'Baker’s Lane', x0: 85, z0: 0, x1: 85, z1: 70, w: 5 },
  { name: 'South Lane', x0: -75, z0: 70, x1: 85, z1: 70, w: 5 },
]
// Building lots: kind, centre, footprint, height to the eaves. Yaw 0; doors face the nearest street.
export const LOTS = []
function row(kind, x0, x1, z, d, n, h) {
  const w = (x1 - x0) / n
  for (let i = 0; i < n; i++) LOTS.push({ kind, ...rect(x0 + w * (i + 0.5), z, w - 1.6, d), h: h + ((i * 7) % 3) * 0.8 })
}
row('horrea', 8, 80, -72, 34, 2, 7) // grain warehouses behind the quay
row('horrea', 92, 158, -72, 34, 2, 6.4)
row('house', 8, 80, -24, 30, 4, 5.6)
row('house', 92, 158, -24, 30, 4, 5)
row('temple', -68, -8, -72, 26, 3, 7) // the row of small temples
row('shop', -68, -8, -24, 28, 4, 5)
row('horrea', -138, -82, -72, 34, 2, 6)
row('house', -138, -82, -24, 30, 3, 5.2)
row('shop', -68, -8, 22, 26, 4, 5)
row('house', -68, -8, 52, 22, 3, 5.4)
row('house', 8, 80, 22, 26, 4, 5.8)
row('shop', 8, 80, 52, 22, 4, 4.8)
row('house', 92, 158, 34, 46, 3, 5)
row('house', -138, -82, 34, 46, 3, 5)
// Wall runs, with an opening where each street goes through.
export const GATES = [
  { name: 'Porta Romana', x: CX + WALL.x1, z: 0, along: 'z' },
  { name: 'Sea Gate', x: CX + WALL.x0, z: 0, along: 'z' },
  { name: 'Porta Laurentina', x: CX, z: WALL.z1, along: 'x' },
]
const GAP = 7
export const WALLS = [
  rect(WALL.x1, (-90 - GAP) / 2, 3.6, 90 - GAP),
  rect(WALL.x1, (WALL.z1 + GAP) / 2, 3.6, WALL.z1 - GAP),
  rect(WALL.x0, (-90 - GAP) / 2, 3.6, 90 - GAP),
  rect(WALL.x0, (WALL.z1 + GAP) / 2, 3.6, WALL.z1 - GAP),
  rect((WALL.x0 - GAP) / 2, WALL.z1, -WALL.x0 - GAP, 3.6),
  rect((WALL.x1 + GAP) / 2, WALL.z1, WALL.x1 - GAP, 3.6),
]
export const BARGE = { x: CX - 26, z: RIVER.bank - 5 }
const blocks = [...LOTS, ...WALLS]
const inside = (o, x, z, pad) => Math.abs(x - o.x) <= o.w / 2 + pad && Math.abs(z - o.z) <= o.d / 2 + pad

export const ostia = {
  id: 'ostia',
  art: (again = '') => import('./ostia-view.js' + again), // fetched through artOf() (regions.js)
  name: 'Ostia',
  bounds: [CX - 225, CX + 285, -235, 215], // x0, x1, z0, z1, whole metres
  // Where he steps ashore, and the city quay he left from (also where an older build opens the save).
  arrival: { x: CX - 26, z: RIVER.bank + 6, yaw: 0.5 },
  city: { x: -150, z: 90 },
  open: (x, z) => z > RIVER.bank + 1 && x > CX + COAST + 2 && !blocks.some((o) => inside(o, x, z, 0.45)),
  district(x, z) {
    if (x < CX + WALL.x0) return 'Ostia · The beach'
    if (z < -86) return 'Ostia · The river quay'
    if (x > CX + WALL.x1) return 'Via Ostiensis'
    if (z > WALL.z1) return 'Via Laurentina'
    return 'Ostia'
  },
}
