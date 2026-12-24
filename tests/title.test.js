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

// The page's own first script, with a tab's storage and a clock of the test's.
const START = page.match(/<script>\s*(\/\/ The page and its scripts are one build[\s\S]*?)<\/script>/)[1]
function tab({ note = null, now = 1e12, storage = true, tag = {}, body = true } = {}) {
  const g = { note, now, loads: 0, said: 0, guard: null }
  const box = () => ({ style: {}, querySelector: () => (g.button = {}) })
  g.open = async (what = (rome) => rome.again()) => {
    g.button = null
    const store = { getItem: () => g.note, setItem: (_, v) => (g.note = String(v)), removeItem: () => (g.note = null) }
    const document = { body: body ? { append: () => g.said++ } : null, createElement: (n) => (n === 'body' ? { append: () => g.said++ } : box()), querySelector: (q) => (q.startsWith('script') ? tag : null), documentElement: { append: (b) => (document.body = b) } }
    const window = {}, names = { window, document, performance: { getEntriesByType: () => [] }, location: { href: 'https://r/', origin: 'https://r', reload: () => g.loads++ }, addEventListener() {}, setTimeout: (f, ms) => { if (ms === 30000) g.guard = f }, Date: { now: () => g.now }, fetch: async () => {} }
    Object.defineProperty(names, 'sessionStorage', { enumerable: true, get: () => { if (!storage) throw Error('denied'); return store } })
    const run = new Function('$', 'with ($) {' + START.replace(/\brome\./g, 'window.rome.') + '}')
    run(names)
    await what(window.rome, g)
    await new Promise((r) => setImmediate(r))
    return [g.loads, g.said]
  }
  return g
}
test('a start that fails: loaded once more, then said, and never round and round', async () => {
  const t = tab()
  assert.deepEqual(await t.open(), [1, 0])
  t.now += 110000 // (a slow line: nearly two minutes to the second failure)
  assert.deepEqual(await t.open(), [1, 1])
  assert.deepEqual(await t.open(), [1, 2])
  t.button.onclick()
  assert.equal(t.note, null)
  assert.deepEqual(await t.open(), [3, 2]) // (Try again has a try of its own)
  assert.deepEqual(await t.open(), [3, 3])
})
test('a note from long ago, without a time or from a clock put back does not count, but the one written then does', async () => {
  for (const note of ['x ' + (1e12 - 601000), 'x', 'old', 'c077f08e13f3', 'x ' + (1e12 + 9e8)]) {
    const t = tab({ note })
    assert.deepEqual(await t.open(), [1, 0], note)
    assert.deepEqual(await t.open(), [1, 1], note)
  }
  assert.deepEqual(await tab({ note: 'x ' + (1e12 - 5000) }).open(), [0, 1])
})
test('without storage it is said at once', async () => assert.deepEqual(await tab({ storage: false }).open(), [0, 1]))
test('the page itself cut half way: once more, then said, even where it was cut before its body', async () => {
  for (const body of [true, false]) {
    const t = tab({ tag: null, body })
    assert.deepEqual(await t.open((_, g) => g.guard()), [1, 0])
    assert.deepEqual(await t.open((_, g) => g.guard()), [1, 1])
  }
  assert.deepEqual(await tab().open((_, g) => g.guard()), [0, 0])
})
