import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { great: greats, roofsBetween, without } = await import('../src/landmarks/great.js')

const look = (o, [u, v], [eu, ev], up) => {
  const a = without(o, u, v), b = without(o, eu, ev), base = o.base
  return [...roofsBetween({ x: b.x, y: base + up, z: b.z }, { x: a.x, y: base + 1.4, z: a.z })].map((q) => q.id)
}
test('a forum’s roof between the lens and him is known, though no wall or column is', () => {
  const t = greats.forumtrajan
  assert.deepEqual(look(t, [-24, 44], [-2, 44], 14), ['forumtrajan'], 'the passage from Augustus’s forum')
  assert.deepEqual(look(t, [0, 0], [0, -20], 14), [], 'the open square')
  assert.deepEqual(look(t, [-24, 44], [-24, 44.5], 3), [], 'under the same roof as he is')
  assert.deepEqual(look(greats.peace, [0, 0], [10, 10], 14), [], 'the garden of Peace')
})
