// What the city must let go of as he walks away from a place.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sourcePath } from '../tools/source.js'
import { readFileSync, readdirSync } from 'node:fs'
const root = new URL('..', import.meta.url), text = (f) => readFileSync(new URL(sourcePath(f), root), 'utf8')
globalThis.location ??= { search: '' }
const was = globalThis.fetch
test('a crowd read as text is the crowd its own file makes, for every building that has one', async () => {
  const { partsOf, seated } = await import('../src/landmarks/great-view.js'), list = readdirSync(new URL('models/', root)).filter((f) => /^great-.*-crowd\.js$/.test(f))
  assert.ok(list.length >= 5)
  globalThis.fetch = async (u) => new Response(readFileSync(new URL(u)))
  try {
    for (const f of list) assert.deepEqual(seated(await partsOf(f, 'all')), (await import('../models/' + f)).take(), f)
    await assert.rejects(partsOf('great-curia-crowd.js', 'nothing'))
  } finally { globalThis.fetch = was }
})
test('nothing is fetched as a module under a new name at each visit: a browser never lets go of a module', () => {
  assert.doesNotMatch(text('great-view.js'), /visits/)
})
