// A style worked out from an inherited variable stays in WebKit's cache for good (up to 16,384 of them), so nothing
// that changes from frame to frame may be handed down as one. The found things' glint still is: only within 18 m.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8')
test('what turns in every frame is not an inherited variable', () => {
  for (const f of ['main.js', 'map.js']) assert.doesNotMatch(read(f), /setProperty\('--(heading|turn)'/, f)
  for (const f of ['phone.css', 'style.css']) assert.doesNotMatch(read(f), /var\(--(heading|turn)\b/, f)
  assert.match(read('main.js'), /<div id="bearing"><span><\/span><i><\/i><\/div>/)
})
