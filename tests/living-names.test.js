// The files of living places are put together into one set of routines, things, jobs, sounds and words: no two may use the same name for
// different things, or one place would quietly get the other's (the keeper of the weights at Castor once got the salt scales' movements).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
process.env.ROME_MAP = '2'
const el = () => ({ style: {}, dataset: {}, classList: { add() {} }, append() {}, addEventListener() {} })
globalThis.document = { createElement: el, body: el(), head: el(), querySelector: () => null }
Object.assign(globalThis, { innerWidth: 390, innerHeight: 660 })
const { ROUTINES } = await import('../src/people/routines.js'), used = { routine: Object.fromEntries(Object.keys(ROUTINES).map((k) => [k, ['routines.js']])) }
const note = (what, names, file) => { for (const k of new Set(names)) ((used[what] ??= {})[k] ??= []).push(file) }
const files = readdirSync(new URL('../src/activities/', import.meta.url)).filter((f) => /^living-.*\.js$/.test(f)).map((f) => f.slice(7, -3))
for (const f of files) {
  const people = await import(`../src/activities/living-${f}.js`), he = await import(`../src/activities/lend-${f}.js`), things = []
  people.things((k) => things.push(k), new Proxy({}, { get: () => 0 }))
  note('place', Object.keys(people.places), f); note('routine', Object.keys(people.routines), f); note('thing', things, f)
  note('station', he.stations.map((q) => q.id), f); note('job', he.stations.map((q) => q.kind).filter((k) => k !== 'sit'), f); note('sound', Object.keys(he.noise), f); note('look', Object.keys(he.lookFrom), f)
  note('word', Object.keys(he.text).filter((k) => k !== 'done' && k !== 'halt'), f)
}
test('no name is used twice', () => {
  assert.ok(files.length >= 6)
  const twice = Object.entries(used).flatMap(([what, l]) => Object.entries(l).filter(([, q]) => q.length > 1).map(([k, q]) => `${what} ${k}: ${q.join(', ')}`))
  assert.deepEqual(twice, [])
})
