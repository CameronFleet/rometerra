import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import '../art.js'
import { person } from '../stories/parts/props.js'
import { script } from '../stories/wall/street.js'
import { watch } from './film/seen.mjs'

// The gladiators of A Name on the Wall are drawn from Lucius's own figure: the film's check called Segomar's helmet Lucius.
test('whoever covers a face in the film check is called by his own name', () => {
  watch()
  const root = new Group(), { look, wear } = script.people.segomar
  const lucius = person(root, 'hero', 0, 0), segomar = person(root, look, 4, 0), passer = person(root, 'porter', 9, 0), wall = new Group()
  wear(segomar)
  root.add(wall)
  root.updateMatrixWorld(true)
  globalThis.__story = () => ({ cast: [{ key: 'segomar', x: 4, z: 0 }] })
  const names = (fig) => {
    const all = new Set()
    fig.g.traverseVisible((o) => o.isMesh && all.add(globalThis.__whose(o)))
    return [...all]
  }
  assert.deepEqual(names(segomar), ['person segomar (' + look + ')'])
  assert.deepEqual(names(lucius), ['Lucius'])
  assert.deepEqual(names(passer), ['person porter'])
  assert.equal(globalThis.__whose(wall), null)
  delete globalThis.__story
})
