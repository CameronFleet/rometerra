// On the bigger map no tree, stall or pot of the old city stands in a great building that has come over it.
process.env.ROME_MAP = '2'
import assert from 'node:assert/strict'
import test from 'node:test'
const { objects } = await import('../src/city/world.js'), { greats, within } = await import('../src/landmarks/great.js')
test('no tree or stall stands in a great building', () => {
  const loose = objects.filter((o) => ['stall', 'pot', 'cypress', 'crates', 'standard', 'statue', 'pine'].includes(o.kind))
  assert.ok(loose.length > 20)
  for (const q of loose) for (const o of greats) { const [u, v] = within(o, q.x, q.z); assert.ok(Math.abs(u) >= o.w / 2 || Math.abs(v) >= o.d / 2, `${q.kind} at ${q.x}, ${q.z} in ${o.id}`) }
})
