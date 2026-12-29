// On the bigger map's stairs: where he, his ring and the camera's aim are put (stairs.js slopeAt) is the step that is drawn.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { stairs, pointOn, stepAt, slopeAt } = await import('../src/terrain/stairs.js')
test('the slope a mark lies on goes through the treads, and leans the way the stair goes', () => {
  assert.ok(stairs.length > 20)
  for (const o of stairs) for (let s = 0.3; s < o.len - 0.3; s += 0.7) {
    const q = pointOn(o, s), a = slopeAt(q.x, q.z), step = stepAt(q.x, q.z)
    if (step === null) continue
    assert.ok(a && Math.abs(a.y - step) < 0.2, `${o.key} at ${s.toFixed(1)}: ${a?.y} on a step at ${step}`)
    assert.ok(a.rise > -0.01 && a.rise < 0.7, o.key + ' rises ' + a.rise)
  }
  assert.equal(slopeAt(14, 12), null)
})
