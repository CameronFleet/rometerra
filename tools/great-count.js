// How many great buildings stand in the city, for the sunrise's words (build.js): those with a model of their own (great.js), and
// the baths, arenas, porticoes, tombs, arches and theatres made from kits (kit-view.js). Not the wall and its gates, the bridges,
// fountains, farms and small temples.
import { existsSync } from 'node:fs'
const KITS = ['baths', 'bigbaths', 'arenas', 'porticoes', 'tombs', 'arches', 'theatres', 'oneoffs', 'street']
export async function greatBuildings() {
  const { greats } = await import('../src/landmarks/great.js'), { PLAN } = await import('../src/city/city-plan.js'), lists = Object.values(await import('../src/landmarks/monuments.js')).filter(Array.isArray)
  const marks = [...lists.flat(), ...(PLAN?.landmarks || [])].filter((o) => o?.id), ids = new Set(greats.map((g) => g.id))
  for (const k of KITS) {
    if (!existsSync(new URL(`../src/buildings/kit-${k}.js`, import.meta.url))) continue
    const kit = await import(`../src/buildings/kit-${k}.js`)
    if (kit.on === true) ids.add(k)
    else if (kit.on) for (const id in kit.on) kit.on[id] && ids.add(id)
    else for (const o of marks) kit.takes(o) && ids.add(o.id)
  }
  return ids.size
}
