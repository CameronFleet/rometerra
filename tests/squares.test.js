import test from 'node:test'
import assert from 'node:assert/strict'
import { Squares } from '../src/city/squares.js'
test('a square lookup never misses anything within reach, however the middle moves', () => {
  const all = Array.from({ length: 3000 }, (_, i) => ({ x: ((i * 7919) % 3400) - 1700, z: ((i * 104729) % 2700) - 1400 }))
  const s = new Squares(all)
  let x = -900, z = -700, made = 0, last = null
  for (let i = 0; i < 400; i++) {
    x += 3.1
    z += 2.3 * Math.sin(i / 9)
    const r = 250 + 30 * Math.sin(i / 15), list = s.near(x, z, r), has = new Set(list)
    if (list !== last) made++
    last = list
    for (const o of all) if (Math.hypot(o.x - x, o.z - z) < r) assert.ok(has.has(o))
    assert.ok(list.every((o) => Math.hypot(o.x - x, o.z - z) < r + 100))
  }
  assert.ok(made < 200, 'the list is kept while it holds: ' + made)
})
