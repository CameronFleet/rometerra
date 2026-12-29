// Which baked houses the streets are drawn with: today's (houses-far.js), or on the bigger map its own (city-houses.js, a
// plain script the page fetches with the plan, as city-plan.js does with city-data.js). Both baked by tools/street/bake.mjs.
//   plan: { id: { w, d, front, box, u, lamps, far, mid, near, solid?, door?, signs?, seller?, bay? } }
//   solid: [[u, v, width, depth, from, to]], door: [u, v], signs: painted words, seller: [u, v, turn, height], in the model's own frame
import { modelOf } from '../streaming/packed.js'
import { PLAN, WITH } from '../city/city-plan.js'
import * as today from '../../models/houses-far.js'
function data() {
  if (!globalThis.ROME_HOUSES && typeof process !== 'undefined') {
    const { readFileSync } = process.getBuiltinModule('node:fs')
    new Function(readFileSync(new URL('../../models/city-houses.js', import.meta.url), 'utf8'))()
  }
  if (!globalThis.ROME_HOUSES) throw new Error('city-houses.js is missing: map 2 needs its houses')
  return globalThis.ROME_HOUSES
}
const own = PLAN && data()
if (own && !WITH.houses) for (const m of Object.values(own.plan)) delete m.solid // (then no lot asks for them: houses.js)
if (own && !WITH.words) for (const m of Object.values(own.plan)) delete m.signs
export const plan = own ? own.plan : today.plan
// Handed over once, so the text is not kept beside the arrays made from it.
export function take() {
  if (!own) return today.take()
  today.take()
  const t = own.kit
  own.kit = null
  return t
}
// A house of the plan that has a model of its own: is it turned over left to right, and how far from its middle does one walk in?
export const turned = (plot) => !!plan[plot.model]?.solid && !plot.kept && (plot.flip ?? Math.floor(plot.seed * 4096) % 2 === 1)
export const bayOf = (plot) => { const m = !plot.kept && plan[plot.model]; return m?.solid && m.bay ? Math.max(2 - plot.w / 2, Math.min(plot.w / 2 - 2, m.bay * (turned(plot) ? -1 : 1))) : 0 }
export const near = () => (own ? modelOf('./city-houses-near.js') : modelOf('./houses-near.js'))
