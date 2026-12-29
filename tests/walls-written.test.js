// The hills' walls written down (walls-written.js) are those that are worked out.
import test from 'node:test'
import assert from 'node:assert/strict'
import { atOnce } from '../src/streaming/turns.js'
import { wallSteps } from '../src/buildings/hill-kit.js'
import { WALLS, packWalls, readWalls } from '../src/city/walls-written.js'
import { PLAN } from '../src/city/city-plan.js'
const WHITE = [0xffffff, 0xffffff, 0xffffff]
test('written down and read back, every wall is where it was, to a fifth of a millimetre', { skip: !PLAN }, () => {
  assert.equal(WALLS, null) // (only build.js fills it in)
  const real = atOnce(wallSteps()), back = atOnce(wallSteps(packWalls(real, WHITE)))
  assert.ok(real.things.length > 500 && real.banks.length > 1000)
  let n = 0
  const same = (a, b) => {
    if (typeof b === 'number') return n++, void (Math.abs(a - b) < 2e-4 || assert.fail(a + ' ' + b))
    if (!b || typeof b !== 'object') return assert.equal(a, b)
    if (Array.isArray(b)) assert.equal(a.length, b.length)
    for (const k in b) same(a[k], b[k])
  }
  same(back, real)
  assert.ok(n > 50000)
})
test('what it has no place for is refused', () => {
  const o = { x: 0, y: 0, z: 0, r: 1, tint: WHITE, parts: [{ k: 'a', x: 0, y: 0, z: 0, yaw: 0, sx: 1, sy: 1, sz: 1, lean: 0 }] }, pack = (q) => packWalls({ things: [{ ...o, ...q }], banks: [], rims: [] }, WHITE)
  assert.equal(atOnce(readWalls(pack({}), WHITE)).things.length, 1)
  for (const q of [{ small: 2 }, { tint: [1, 2, 3] }, { x: NaN }, { parts: [{ ...o.parts[0], flip: 1 }] }]) assert.throws(() => pack(q))
})
