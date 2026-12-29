// The great buildings' closed cells come ready made (great-cells.js): exactly what the plans give, in the same order.
import test from 'node:test'
import assert from 'node:assert/strict'
const { greats, greatCells, bakedCells, cellsOf, great } = await import('../src/landmarks/great.js')
const { CELLS } = await import('../models/great-cells.js')
test('what is baked is what the plans give (else: node tools/bake-cells.mjs)', { skip: !great.caracalla && 'the bigger map only' }, () => {
  for (const o of greats) {
    const baked = bakedCells(o)
    assert.ok(baked, o.id + ' is not baked, or stands otherwise by now')
    assert.equal(JSON.stringify(baked), JSON.stringify(cellsOf(o)), o.id)
  }
  assert.deepEqual(Object.keys(CELLS).sort(), greats.map((o) => o.id).sort(), 'no building too many')
})
test('a building that stands otherwise is worked out on the spot', { skip: !great.peace && 'the bigger map only' }, () => {
  const o = { ...great.peace, x: great.peace.x + 1 }
  assert.equal(bakedCells(o), null)
  assert.deepEqual(greatCells(o), cellsOf(o))
  assert.equal(bakedCells({ ...great.peace, id: 'nobody' }), null)
})
