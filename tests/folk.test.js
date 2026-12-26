// The people of the streets and shops (folk-*.js): whole, light enough for a phone, and no two alike side by side.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { STREET, KEEPERS, GUESTS, SHARE } = await import('../folk-street.js'), { DESIGNS, ROLES, roleOf, folk } = await import('../folk.js')
const { passerShape, keeperLook, castShops, manyOf, sequence } = await import('../folk-crowd.js'), { shops } = await import('../world.js')
const all = [...Object.entries(STREET), ...[KEEPERS, GUESTS].flatMap((q) => Object.entries(q).flatMap(([k, v]) => v.map((d, i) => [k + i, d])))]
test('every figure is whole, stands on the ground and is light enough', () => {
  for (const [name, d] of all) {
    const g = passerShape(d), p = g.attributes.position, n = g.index.count / 3
    assert.ok(p.array.every(Number.isFinite), name)
    assert.ok(n < (name === 'porter' ? 2300 : 1900) && n > 800, name + ': ' + n + ' triangles')
    assert.deepEqual([...new Set(Array.from({ length: p.count }, (_, i) => g.attributes.part.getX(i)))].sort(), [0, 1, 2, 3, 4], name)
    g.computeBoundingBox()
    assert.ok(Math.abs(g.boundingBox.min.y) < 0.35, name + " stands at " + g.boundingBox.min.y)
    for (const L of d.looks || []) assert.equal(L.length, 4, name)
  }
})
test('every trade in the city has keepers of its own', () => {
  for (const n of new Set(shops.map((s) => s.name))) assert.ok(KEEPERS[n], n)
  for (const n of ['Tavern', 'Insula']) assert.ok(GUESTS[n])
  const a = keeperLook('Bakery', false, 0), b = keeperLook('Bakery', false, 3)
  assert.equal(a.shapes.length, 5)
  assert.ok(a.key !== b.key && a.shapes[0].attributes.position === b.shapes[0].attributes.position, 'other colours, the same shape in memory')
})
test('no keeper has his double in the next shop of the trade', () => {
  const cast = castShops(shops)
  let doubles = 0
  for (const s of shops) if (manyOf(s.name) > 1 && shops.some((q) => q !== s && q.name === s.name && Math.hypot(q.x - s.x, q.z - s.z) < 25 && cast.get(q) === cast.get(s))) doubles++
  assert.equal(doubles, 0)
})
test('the passers-by come well mixed', () => {
  const list = sequence()
  assert.equal(new Set(list.map((q) => q.kind)).size, Object.keys(SHARE).length)
  assert.ok(new Set(list.map((q) => q.kind + q.look)).size > 100)
  for (let i = 0; i < list.length; i++) for (let j = 1; j <= 8; j++) { const o = list[(i + j) % list.length]; assert.ok(o.kind !== list[i].kind || o.look !== list[i].look, list[i].kind) }
})
test('a part in a story falls back on the old figure when the old people are asked for', () => {
  for (const k in ROLES) assert.ok(DESIGNS[k], k), assert.equal(roleOf(k), k)
  const was = folk.on
  folk.on = null
  for (const k in ROLES) assert.equal(roleOf(k), ROLES[k].as)
  folk.on = was
})
