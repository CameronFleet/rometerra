// Everything that stands in the city is known to be a new model or an old one (tools/old-models.mjs). A kind nobody has looked at fails
// here; so does an old kind that isn't on this list, and one on it that is no longer old.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { census } = await import('../tools/old-models.mjs'), list = await census()
const STILL = ['well', 'dogs, pack asses and their grain carts', 'rooms of the shops', 'halls of the great baths and the mausoleum', 'the small bath house', 'river, bank stones, foot of the old wall', 'ground of the squares']
test('no kind is unknown', () => assert.deepEqual(list.filter((q) => q.state === 'UNKNOWN').map((q) => q.kind), []))
test('what is still old is what we know to be old', () => assert.deepEqual([...new Set(list.filter((q) => q.state === 'old').map((q) => q.kind))].sort(), STILL.sort()))
test('both the squares and what is drawn one by one were looked at', () => {
  const n = (kind) => list.filter((q) => q.kind === kind).reduce((a, q) => a + q.n, 0)
  assert.ok(n('stall') > 150 && n('shed') > 500 && n('cart') > 500 && n('people') > 1000 && n('great buildings') > 100)
})
