// The map settles its names in steps between frames: the same places as in one go, and no step a long one.
import test from 'node:test'
import assert from 'node:assert/strict'
const { MAP } = await import('../src/map/extent.js'), { arrange, arrangeSteps } = await import('../src/map/atlas-view.js'), { ground, buildings, rest } = await import('../src/map/atlas-names.js'), { sites } = await import('../src/city/world.js')
const measure = (t, s) => t.length * s * 0.62
const list = Object.values(sites).filter((n) => n.type === 'land').map((n) => ({ key: 'go:' + n.id, f: 'landmark', kind: 'landmark', name: n.name, n, x: n.x, z: n.z, pri: 9 }))
const how = (x, z, w = 393) => ({ list, on: new Set(['landmark']), p: { x, z }, base: [...ground(), ...buildings(list), ...rest(list)], measure, whole: { w, h: 659, x: -8, z: -46, k: w / 3700, boards: [{ x: 12, y: 590, w: 180, h: 48 }] } })
const said = (items) => JSON.stringify(items.map((q) => [q.id, q.lo, q.hi === Infinity ? 'on' : q.hi, q.spot.x, q.spot.z, q.spot.parts]))
test('in steps, with another map settled in between, the places are the same', { skip: MAP.version !== 2 && 'the bigger map only' }, () => {
  const steps = arrangeSteps(how(31, 77)), other = arrangeSteps(how(-220, 140, 750))
  let a, b, n = 0
  while (!(a = steps.next()).done) n++, (b?.done || (b = other.next()))
  while (!b.done) b = other.next()
  assert.ok(n > 300, n + ' steps')
  assert.equal(said(a.value), said(arrange(how(31, 77))))
  assert.equal(said(b.value), said(arrange(how(-220, 140, 750))))
})
