import test from 'node:test'
import assert from 'node:assert/strict'
import { openSky, horizon } from '../src/graphics/detail.js'

test('the mobile horizon opens gradually, even when one frame stalls', () => {
  const end = horizon[2]
  let distance = 54
  for (let frame = 0; frame < 240; frame++) {
    const next = openSky(distance, end, frame === 5 ? 2 : 1 / 60)
    assert(next >= distance && next <= end)
    assert(next - distance < 8)
    distance = next
  }
  assert(end - distance < 1)
})

test('a late upload limits visibility, then the skyline recovers independently of frame rate', () => {
  assert.equal(openSky(150, 110, 0.016), 110)
  const afterOneSecond = fps => {
    let distance = 110
    for (let i = 0; i < fps; i++) distance = openSky(distance, 150, 1 / fps)
    return distance
  }
  assert(Math.abs(afterOneSecond(30) - afterOneSecond(60)) < 1e-6)
})
