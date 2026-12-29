import { sourcePath } from '../tools/source.js'
// 22 Dec 2026: the loader draws the ground with landscape.js's own shader and hands each corner's tree number over in whole
// fours. It stops at the first frame if that shader reads it another way; this says so without a browser.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = (f) => readFileSync(new URL('../' + sourcePath(f), import.meta.url), 'utf8')
test('the ground shader reads a tree number the way the loader hands it over', () => {
  const [, wanted] = read('stream.js').match(/vertexShader\.includes\('([^']+)'\)\) throw/)
  assert.ok(read('landscape.js').includes(wanted), wanted)
  assert.ok(read('landscape.js').includes('attribute vec4 treeLow; attribute vec4 treeHigh;'))
})
