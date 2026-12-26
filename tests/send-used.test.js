// Only the places in use go to the graphics card, never the whole list (art.js sendUsed).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { sendUsed } from '../art.js'
test('the first n places are drawn and sent, and no more', () => {
  const m = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 380), at = m.instanceMatrix, before = at.version
  sendUsed(m, 12)
  assert.equal(m.count, 12)
  assert.deepEqual(at.updateRanges, [{ start: 0, count: 12 * 16 }])
  assert.equal(at.version, before + 1)
  sendUsed(m, 300) // (a list that wasn't drawn meanwhile keeps no old range)
  assert.deepEqual(at.updateRanges, [{ start: 0, count: 300 * 16 }])
  sendUsed(m, 0)
  assert.equal(m.count, 0) // nobody is left standing
  assert.deepEqual(at.updateRanges, [])
  assert.equal(at.version, before + 2) // and nothing is sent
})
test('the crowd, its shadows and the animals all go that way', () => {
  const code = readFileSync(new URL('../art.js', import.meta.url), 'utf8'), life = code.slice(code.indexOf('function* streetLife'))
  assert.equal(life.match(/sendUsed\(/g).length, 4)
  assert.deepEqual(life.match(/(\w+)\.instanceMatrix\.needsUpdate = true/g), ['inst.instanceMatrix.needsUpdate = true']) // (the birds: all thirty, always flying)
})
