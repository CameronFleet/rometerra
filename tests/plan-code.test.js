import test from 'node:test'
import assert from 'node:assert/strict'
import { pack, unpack } from '../src/city/plan-code.js'
test('packed numbers come back as they were', () => {
  for (const list of [[], [0], [0, 0, 0, 5, 5, -5, 173300, -173300, 1, 1, 1, 1, 0], Array.from({ length: 5000 }, (_, i) => Math.round(Math.sin(i) * 1e5) * (i % 7 ? 1 : 0)), new Array(400).fill(0)])
    assert.deepEqual([...unpack(pack(list), new Float64Array(list.length))], [...list].map((n) => n || 0))
  assert.throws(() => unpack(pack([1, 2]), new Float64Array(3)))
})
