// What the walls of a forum hide from a lens inside it (great.js screened).
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { great, screened } = await import('../src/landmarks/great.js')
const at = (o, u, v, y) => ({ x: o.x + u * o.c + v * o.s, y: o.base + y, z: o.z + v * o.c - u * o.s })
test('outside the forums nothing is held to be hidden', () => {
  const o = great.forumtrajan
  assert.equal(screened(at(o, o.w / 2 + 20, 0, 9)), null)
  assert.equal(screened({ x: -84, y: 8, z: 205 }), null)
})
test('low houses behind a wall are hidden; what looks over it, stands inside it or lies behind a faded building is not', () => {
  const o = great.forumtrajan, eye = at(o, 0, 5, 9), hid = screened(eye), far = at(o, 90, 8, 0), near = at(o, 12, 0, 0)
  assert.ok(hid(far.x, far.z, 8, 7))
  assert.ok(!hid(far.x, far.z, 40, 7))
  assert.ok(!hid(near.x, near.z, 6, 3))
  assert.ok(!screened(eye, () => false)(far.x, far.z, 8, 7))
})
test('through a gate one sees out', () => {
  // Caesar's front, from close by, through the open doors on its left.
  const o = great.caesarforum, eye = at(o, -13.5, 30, 2), out = at(o, -13.5, 90, 0)
  assert.ok(!screened(eye)(out.x, out.z, 3, 3))
})
test('a house seen through a far arch is not hidden by the walls on both sides of it', () => {
  // From Augustus's gate on the Argiletum, through the single arch to the Subura, 78 m off.
  const o = great.forumaugustus, hid = screened(at(o, 8.7, 42.4, 3.4))
  assert.ok(!hid(103, -177, 9.1, 11.6))
})
