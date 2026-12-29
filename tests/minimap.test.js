import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore } from '../src/game/game.js'
import { clampZoom, radarZoom } from '../src/map/roads.js'

test('minimap zoom clamps between street close-up and district view', () => {
  assert.equal(clampZoom(99), radarZoom.max)
  assert.equal(clampZoom(0.01), radarZoom.min)
  assert.equal(clampZoom(undefined), 1)
  assert.equal(clampZoom('x'), 1)
})

test('old saves without mapZoom load, bad values are dropped, good ones kept', () => {
  const old = fresh()
  delete old.mapZoom
  assert.equal(restore(JSON.stringify(old)).mapZoom, undefined)
  assert.equal(restore(JSON.stringify({ ...fresh(), mapZoom: 'big' })).mapZoom, undefined)
  assert.equal(restore(JSON.stringify({ ...fresh(), mapZoom: 40 })).mapZoom, undefined)
  assert.equal(restore(JSON.stringify({ ...fresh(), mapZoom: 1.6, radar: 240 })).mapZoom, 1.6)
  assert.equal(restore(JSON.stringify({ ...fresh(), mapZoom: 1.6, radar: 240 })).radar, 240)
})
