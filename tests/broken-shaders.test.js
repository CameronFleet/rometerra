// A device that cannot run one of the game's shaders leaves one note in the log, and is asked about each only once.
import test from 'node:test'
import assert from 'node:assert/strict'
import { brokenShaders } from '../src/ui/ready.js'
const made = (states, lost = false) => { const gl = { LINK_STATUS: 1, asked: 0, isContextLost: () => lost, getProgramParameter: (p) => (gl.asked++, p.ok), getProgramInfoLog: () => ' too many varyings \n' }; return { gl, getContext: () => gl, info: { programs: states.map((ok, i) => ({ name: 'kind ' + i, program: { ok } })) } } }
test('one note, whatever the number', () => {
  const notes = [], r = made([true, false, false])
  assert.equal(brokenShaders(r, (t) => notes.push(t)).length, 2)
  assert.deepEqual(notes, ['Shaders that do not run here: 2 of 3, first kind 1: too many varyings'])
  assert.equal(r.gl.asked, 3)
})
test('none when all is well, or when the graphics are gone', () => {
  for (const r of [made([true, true]), made([false], true)]) assert.deepEqual(brokenShaders(r, () => assert.fail('a note')), [])
})
