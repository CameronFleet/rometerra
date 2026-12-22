// The new plants (plants.js, sprouts.js): every piece they ask for is baked, and the small ones are whole.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { plan } from '../hills-far.js'
import { sprout, SPROUTS } from '../sprouts.js'
import { publicFiles } from '../files.js'
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8')

test('every plant the city asks for is in the greenery kit', () => {
  const asked = new Set()
  for (const f of ['art.js', 'campus.js', 'castra.js', 'east.js', 'north.js', 'west.js', 'thermae.js', 'landscape.js', 'plants.js'])
    for (const [, k] of read(f).matchAll(/\b(?:grow|plant|put)\('(\w+)'/g)) asked.add(k)
  for (const [, k] of read('art.js').match(/^const NEW = .*$/m)[0].matchAll(/\['(\w+)'/g)) asked.add(k)
  for (const line of read('plants.js').match(/^const (?:TALL|GROVES) = .*$/gm)) for (const [k] of line.matchAll(/\b(?:pine|cypress|olive|holm|plane|fig|pomegranate)\w*/g)) asked.add(k)
  assert.ok(asked.size > 20)
  for (const k of asked) assert.ok(plan[k], k)
})
test('the small plants are whole, stand on the ground and stay small', () => {
  for (const k of SPROUTS) {
    let n = 0
    sprout(k, 40, 0, -7, 1, 0.4, (...a) => {
      n++
      for (const [x, y, z] of a.slice(0, 3)) assert.ok(Math.abs(x - 40) < 2.6 && Math.abs(z + 7) < 2.6 && y > -0.2 && y < 1.4, k)
    })
    assert.ok(n > 20 && n < 60, k + ' ' + n)
  }
  for (const f of ['plants.js', 'sprouts.js']) assert.ok(publicFiles.has(f), f)
})
