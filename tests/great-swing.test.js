import test from 'node:test'
import assert from 'node:assert/strict'
import { overHead, CLEAR } from '../src/graphics/boom.js'

// A wall so many metres behind him: how far back the lens can stand at an angle.
const wall = (gap, up) => (more) => gap / Math.cos(up + more)
test('swinging round past a wall the lens goes over him, under a high roof only', () => {
  const up = 0.32, more = overHead(wall(0.5, up), up, 8)
  assert.ok(wall(0.5, up)(more) >= CLEAR && up + more < 1.53)
  assert.equal(overHead(wall(4, up), up, 8), 0, 'room enough: it stays as it is')
  assert.equal(overHead(wall(0.5, up), up, 2), 0, 'a low ceiling: it comes close, as before')
  assert.equal(overHead(() => 1, up, 8), 0, 'walls all round: the same')
})
