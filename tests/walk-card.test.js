// The quest card in the street while he walks to a place picked on the map.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { pickedPlace, walkCard, walkHtml, walkRange } from '../walk-card.js'
const pantheon = { key: 'site:pantheon', name: 'Pantheon', x: -100, z: -300 }, flavia = { x: 5, z: 4, name: 'Flavia' }
test('what is picked: a place, open ground, or the quest itself', () => {
  assert.deepEqual(pickedPlace(pantheon, flavia), { x: -100, z: -300, name: 'Pantheon' })
  assert.equal(pickedPlace({ x: 40, z: 40 }, flavia).name, 'Open ground')
  assert.equal(pickedPlace({ key: 'goal', name: 'Flavia', x: 5, z: 4 }, flavia), null, 'the quest’s own pin')
  assert.equal(pickedPlace({ key: 'site:flavia', name: 'Flavia', x: 6, z: 5 }, flavia), null, 'the quest’s own place under another pin')
  assert.equal(pickedPlace(pantheon, null).name, 'Pantheon', 'a step without a place')
  assert.equal(pickedPlace(undefined, flavia), null)
})
test('the mark stays until he gets there or puts it away', () => {
  const w = walkCard(), to = pickedPlace(pantheon, flavia), far = { x: 1, z: 1 }
  assert.equal(w.now(far), null)
  w.pick(to)
  assert.equal(w.now(far), to)
  assert.equal(w.now({ x: -100, z: -290 }), to, 'ten metres off')
  assert.equal(w.now({ x: -100, z: -298 }), null, 'arrived')
  assert.equal(w.now(far), null, 'and it does not come back')
  w.pick(to)
  w.clear()
  assert.equal(w.now(far), null, 'put away')
})
test('the words', () => {
  const to = pickedPlace({ ...pantheon, name: 'A <b> & "c"' })
  assert.ok(walkHtml(to).startsWith('<strong>A &#60;b&#62; &#38; &#34;c&#34;</strong>'))
  assert.ok(walkHtml(to).includes('id="range"'))
  assert.equal(walkRange(210.4), '210 m')
})
test('main.js: a button marks, a tap on the street walks; and nothing says Go', async () => {
  const read = (f) => readFile(new URL('../' + f, import.meta.url), 'utf8'), main = await read('main.js')
  assert.match(main, /function travel\(dest, key = null\) \{[^}]*?\n  if \(marks\(dest\)\) return\n[^}]*?\n  stop\(\)/)
  assert.ok(!/function stop\(\) \{[^}]*mapWalk/.test(main), 'the stick does not take the mark away')
  for (const f of ['main.js', 'journal.js', 'errands-view.js', 'map.js', 'index.html']) assert.ok(!/btn\('Go'|>Go<|Take me there|Walk there|\btap Go\b/i.test(await read(f)), f)
})
