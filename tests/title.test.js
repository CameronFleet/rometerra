// The title stands in the page itself while the city loads, and main.js writes it again: the same words, so nothing jumps.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const [page, main, css] = await Promise.all(['index.html', 'main.js', 'phone.css'].map((f) => readFile(f, 'utf8')))
const mast = /<div class="mast">.*?<\/div>/
test('the title in the page is the one main.js writes', () => {
  assert.ok(page.match(mast))
  assert.equal(page.match(mast)[0], main.match(mast)[0])
  assert.match(page, /<body class="opening"/)
})
test('nothing large comes before the title, and the plan comes before the game', () => {
  const at = (s) => (assert.ok(page.includes(s), s), page.indexOf(s))
  assert.ok(at('id="welcome"') < at('src="city-data.js"') && at('src="city-houses.js"') < at('src="main.js"'))
})
test('the line moves by transform or opacity alone, which go on while the script is busy', () => {
  for (const [, body] of css.matchAll(/@keyframes coming[^{]*\{([^}]*)\}/g)) assert.match(body, /to \{\s*(transform|opacity):[^;]*;\s*$/)
})
