import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { publicFiles } from '../files.js'

test('every file main.js imports is in the package', () => {
  const main = readFileSync(new URL('../main.js', import.meta.url), 'utf8')
  const missing = [...main.matchAll(/(?:from |import\()'\.\/([^']+\.js)'/g)].map(m => m[1]).filter(f => !publicFiles.has(f))
  assert.deepEqual(missing, [])
})
