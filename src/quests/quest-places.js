// M1 (W7 polish): the slice's named places, pure (Node-testable).
// - placeLabel(pos): the place name for the HUD's location label when Lucius stands at a
//   quest place (district() names the Forum even at the Porta Fontinalis).
// - propFootprints: the Hearth props (hearth-view.js) block walking: blocked on import.
// - questPins: map pins for the slice's new places, in the map's Quests filter. `sites`
//   lists the world.js people a pin stands for (their 'people' pins are folded into it).
import { city } from '../map/extent.js'
import '../../quests/index.js' // registers the Hearth places (quests/hearth.js)
import { sites, distance, blockProp } from '../city/world.js'
import { places } from '../game/registry.js'

const at = (id, dx = 0, dz = 0) => {
  const n = sites[id] || places[id]
  return n ? { x: n.x + dx, z: n.z + dz } : null
}
// Areas with their own name: centre, radius (m), label.
export const localities = [
  // The walk-in domus by the Porta Fontinalis (world.js): its door and atrium.
  { id: 'aquila-house', name: 'Domus of Q. Fabius Aquila · Porta Fontinalis', ...at('hilarus', -2, -4), r: 8 },
  { id: 'aquila-saturn', name: 'Temple of Saturn · Aerarium', ...at('aquila-saturn'), r: 8 },
  { id: 'murrius', name: 'Insula of Murrius · Subura', ...at('murrius'), r: 7 },
  { id: 'septimus', name: 'Porta Fontinalis', ...at('septimus'), r: 9 },
  ...['treasury-steps', 'auguraculum', 'coops', 'fuller-house', 'pits-shrine', 'puticuli', 'esquiline-gate'].map((id) => ({
    id,
    name: places[id].name,
    ...at(id),
    r: id === 'puticuli' ? 14 : 6,
  })),
  // M2 (W7): the Ink and Wax 1.4–1.8, Hearth 3.1–3.2 and Muster Line places (ink2-view.js pins them).
  ...['porta-capena', 'eros-desk', 'litter-rank', 'auction-spear', 'praetor-table', 'sublician-bank', 'clerks-table', 'vestals-house', 'camenae-spring', 'apollo-medicus', 'ara-martis']
    .filter((id) => places[id])
    .map((id) => ({ id, name: places[id].name, ...at(id), r: id === 'porta-capena' ? 9 : 5 })),
].filter((l) => Number.isFinite(l.x))

// The nearest named place Lucius stands in, or null.
export function placeLabel(pos) {
  let best = null,
    d0 = Infinity
  for (const l of localities) {
    const d = distance(l, pos)
    if (d < l.r && d < d0) [best, d0] = [l, d]
  }
  return best?.name || null
}

const pin = (key, name, sub, where, extra = {}) => ({ id: 'm1:' + key, type: 'quest', name, sub, ...where, ...extra })
export const questPins = [
  pin('aquila-house', 'Domus of Q. Fabius Aquila', 'Quest · Hilarus, Rex and Aquila', at('hilarus'), { sites: ['hilarus', 'rex', 'aquila'], act: 'go hilarus' }),
  pin('aquila-saturn', 'Aquila at the treasury', 'Quest · Temple of Saturn', at('aquila-saturn'), { sites: ['aquila-saturn'], act: 'go aquila-saturn' }),
  pin('treasury-steps', places['treasury-steps'].name, 'Quest · Aquila before dawn', at('treasury-steps')),
  pin('murrius', 'Insula of Murrius', 'Quest · Lucius’s landlord · Subura', at('murrius'), { sites: ['murrius'], act: 'go murrius' }),
  pin('mettius', 'Mettius the rider', 'Quest · news from the north', at('mettius'), { sites: ['mettius'], act: 'go mettius' }),
  pin('septimus', 'Septimus · Porta Fontinalis', 'Quest · the watchman at the gate', at('septimus'), { sites: ['septimus'], act: 'go septimus' }),
  pin('auguraculum', places.auguraculum.name, 'Quest · the augur on the Arx', at('auguraculum')),
  pin('coops', places.coops.name, 'Quest · the coops on the Arx', at('coops')),
  pin('fuller-house', places['fuller-house'].name, 'Quest · Esquiline', at('fuller-house')),
  pin('pits-shrine', places['pits-shrine'].name, 'Quest · by the pits', at('pits-shrine')),
  pin('puticuli', places.puticuli.name, 'Quest · outside the Esquiline gate', at('puticuli')),
].filter((p) => Number.isFinite(p.x))

// ---- The Hearth's props block walking (W7 polish). Footprints follow hearth-view.js's
// local frames (origin, yaw); the people standing there do not block.
const frame = (ox, oz, yaw) => (lx, lz, w, d) => [ox + lx * Math.cos(yaw) + lz * Math.sin(yaw), oz - lx * Math.sin(yaw) + lz * Math.cos(yaw), w, d, yaw]
const P = (id) => places[id]
export const CORN = { x: city(-87), z: city(-37) } // Cominia's barley stall
export const propFootprints = (() => {
  const out = {}
  const aug = P('auguraculum'),
    co = P('coops'),
    fu = P('fuller-house'),
    sh = P('pits-shrine')
  if (aug) out.tent = frame(aug.x, aug.z, 0.35)(0, -2, 2.2, 1.8) // the augur's tabernaculum
  if (co) out.coops = frame(co.x, co.z, 0)(-0.1, -2.2, 5, 1.3) // two cages and Zoilus's basket
  out.stall = frame(CORN.x, CORN.z, 0.9)(0, -0.1, 1.9, 1.1) // Cominia's barley stall
  if (fu) {
    const F = frame(fu.x - 4.6, fu.z + 0.8, Math.PI / 2)
    out.fuller = F(0, 0, 6, 4.6) // Minucius's house
    out.vat1 = F(-2.4, 3.2, 1.2, 1.2)
    out.vat2 = F(-1.1, 3.4, 1.1, 1.1)
  }
  if (sh) out.shrine = frame(sh.x + 1.3, sh.z - 1.3, -0.36)(0, 0, 2.1, 1.6)
  return out
})()
export const blocked = Object.fromEntries(Object.entries(propFootprints).map(([k, f]) => [k, blockProp(...f)]))
