import test from 'node:test'
import assert from 'node:assert/strict'
import { source, sourcePath } from '../tools/source.js'
import { publicFiles } from '../files.js'

test('every file main.js imports is in the package', () => {
  const main = source('main.js').toString()
  const missing = [...main.matchAll(/(?:from |import\()'\.\/([^']+\.js)'/g)].map(m => m[1]).filter(f => !publicFiles.has(f))
  assert.deepEqual(missing, [])
})

test('feature modules resolve their relative imports at public URLs', () => {
  const missing = []
  for (const file of publicFiles) {
    if (!file.endsWith('.js') || file.startsWith('node_modules/') || sourcePath(file) === file) continue
    const code = source(file).toString()
    for (const [, ref] of code.matchAll(/\b(?:from\s*|import\s*(?:\(\s*)?)['"](\.[^'"\n]+\.js)['"]/g)) {
      if (ref !== './music-list.js' && !publicFiles.has(ref.slice(2))) missing.push([file, ref])
    }
  }
  assert.deepEqual(missing, [])
})
