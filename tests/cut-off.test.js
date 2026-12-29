// Ground with no way in. The city closes every patch nobody can walk to from the Forum (world.js), so nobody is ever put
// down in one; but a big one means the plan forgot a gate, a stair or a gap. Runs on whatever plan is in place.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { cutOff, landmarkLots, walkable, nearest } = await import('../src/city/world.js')
const { near, water } = await import('../src/map/geography.js')
const { toLocal } = await import('../src/city/streetplan.js')
const { PLAN } = await import('../src/city/city-plan.js')

test('no yard, terrace or hilltop is left without a way in', () => {
  const patches = cutOff()
  assert.ok(patches.length > 100 && patches.every((q) => !walkable(q.x, q.z)), 'it does look')
  // (Meant: the bank between the river and its wall, insides of great buildings, as the middle of the Circus, and the court of a big house or store with its door shut.)
  const big = patches.filter((q) => q.cells >= 100 && !near(water, q.x, q.z, 40) && ![...landmarkLots, ...PLAN.plots].some((o) => toLocal(o, q.x, q.z).every((v, i) => Math.abs(v) <= [o.w, o.d][i] / 2 + 1)))
  assert.deepEqual(big, [])
  for (const q of patches.slice(0, 200)) assert.ok(walkable(...Object.values(nearest(q))))
})
