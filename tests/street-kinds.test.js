// Every kind of street model stands somewhere in the bigger city, and leaves the ways round it open.
process.env.ROME_MAP = '2'
import test from 'node:test'
import assert from 'node:assert/strict'
const { homes, props } = await import('../src/buildings/houses.js'), { walkable, turf, shops, nearest } = await import('../src/city/world.js'), { toWorld } = await import('../src/city/streetplan.js'), { plan } = await import('../src/buildings/house-kit.js')
const parts = [...homes, ...props].flatMap((h) => h.parts), count = (k) => parts.filter((p) => p.k === k).length
test('no finished street model is left out', () => {
  for (const [k, least] of Object.entries({ 'thermopolium/corner': 3, 'taberna/corner': 4, 'taberna-closed': 9, 'taberna-closedcorner': 1, 'vicus-base9_1': 3, 'vicus-base12_1': 2, 'vicus-base14_1': 1, 'vicus-base12_2': 1, 'vicus-base14_2': 3, 'vicus-base12_3': 1, 'vicus-base14_3': 1, 'vicus-base14_4': 1,
    'vicus-retain': 10, 'vicus-gate': 3, 'vicus-arch': 3, 'taberna-stallfish': 3, 'taberna-cart': 3, 'aedes-altarRound': 3, 'aedes-tree': 3 })) assert.ok(count(k) >= least, `${k}: ${count(k)}`)
  for (const p of parts) assert.ok(plan[p.k], p.k)
})
test('a house that is raised or has its boards up is one nobody walks into', () => {
  for (const h of homes) if (h.up || h.parts.some((p) => /closed/.test(p.k))) assert.ok(!h.shop, `${h.k} at ${h.x}, ${h.z}`)
})
test('one walks through every gate and arch between houses, and nobody waits for a fight in one of these things', () => {
  for (const q of props) {
    if (/gate|arch$/.test(q.parts[0].k)) for (let v = -6; v <= 8; v++) { const [x, z] = toWorld(q, 0, v); assert.ok(walkable(Math.round(x), Math.round(z)), `${q.parts[0].k} at ${q.x}, ${q.z}: ${v}`) }
    for (const e of turf) assert.ok(Math.hypot(e.x - q.x, e.z - q.z) > 5, e.name)
  }
})
test('the corner bars and shops can be walked into', () => {
  for (const s of shops) if (/corner$/.test(s.plot?.model) && /thermopolium|taberna/.test(s.plot.model)) for (const v of [s.d / 2 + 1, s.d / 2, s.d / 2 - 1]) {
    const [x, z] = toWorld(s, s.bay, v), p = nearest({ x, z })
    assert.ok(Math.hypot(p.x - x, p.z - z) < 1.1, `${s.plot.model} at ${s.x}, ${s.z}`)
  }
})
