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

// Unlike a module, an ordinary script that got lost is never asked for again by itself: the city had no plan, and nobody was told.
test('the city’s plan lost on the way: the page is loaded once more, as for any other script', () => {
  for (const f of ['city-data.js', 'city-houses.js', 'main.js']) assert.match(page, new RegExp('src="' + f.replace('.', '\\.') + '"[^>]* onerror="rome\\.again\\(\\)"'), f)
})
test('“didn’t load properly” can be seen: the title hides everything else in the page, but not that', () => {
  assert.match(css, /\.opening > :not\([^)]*#sorry[^)]*\)/)
})
test('the page itself lost half way: it is loaded once more, and a page that is all there is left alone', async () => {
  const code = page.match(/setTimeout\(\(\) => (document\.querySelector\('script\[src\$="city-data\.js"\]'\).*), 30000\)/)[1]
  const run = (tag) => { let n = 0; const rome = { again: () => n++ }; new Function('document', 'rome', code)({ querySelector: () => tag }, rome); return [n, rome.why] }
  assert.deepEqual(run(null), [1, 'the page came only in part'])
  assert.deepEqual(run({}), [0, undefined])
})
