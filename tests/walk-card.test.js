// The quest card in the street while he walks to a place picked on the map.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { metresLeft, pickedPlace, walkCard, walkHtml, walkRange } from '../walk-card.js'
const pantheon = { key: 'site:pantheon', name: 'Pantheon', x: -100, z: -300 }, flavia = { x: 5, z: 4, name: 'Flavia' }
test('what is picked: a place, open ground, or the quest itself', () => {
  assert.deepEqual(pickedPlace(pantheon, flavia), { x: -100, z: -300, name: 'Pantheon' })
  assert.equal(pickedPlace({ x: 40, z: 40 }, flavia).name, 'Open ground')
  assert.equal(pickedPlace({ key: 'goal', name: 'Flavia', x: 5, z: 4 }, flavia), null, 'the quest’s own pin')
  assert.equal(pickedPlace({ key: 'site:flavia', name: 'Flavia', x: 6, z: 5 }, flavia), null, 'the quest’s own place under another pin')
  assert.equal(pickedPlace(pantheon, null).name, 'Pantheon', 'a step without a place')
  assert.equal(pickedPlace(undefined, flavia), null)
})
test('the card names the place while he walks, and is the quest’s again however the walk ends', () => {
  const w = walkCard(), to = pickedPlace(pantheon, flavia)
  assert.equal(w.now([{ x: 1, z: 1 }]), null, 'a walk of the quest')
  w.pick(to)
  assert.equal(w.now([{ x: 1, z: 1 }]), to)
  assert.equal(w.now([]), null, 'arrived')
  assert.equal(w.now([{ x: 1, z: 1 }]), null, 'and the next walk is not to there')
  w.pick(to)
  w.clear()
  assert.equal(w.now([{ x: 1, z: 1 }]), null, 'stopped')
})
test('the words, and a way that only gets shorter', () => {
  const to = pickedPlace({ ...pantheon, name: 'A <b> & "c"' })
  assert.ok(walkHtml(to).startsWith('<strong>A &#60;b&#62; &#38; &#34;c&#34;</strong>'))
  assert.ok(walkHtml(to).includes('id="range"'))
  assert.equal(walkRange(210.4), '210 m to go')
  // Round a corner the straight line grows at first; the way does not.
  const path = [{ x: 0, z: 50 }, { x: 100, z: 50 }, { x: 100, z: 0 }]
  assert.equal(metresLeft({ x: 0, z: 0 }, path), 200)
  assert.equal(metresLeft({ x: 0, z: 40 }, path), 160)
  assert.equal(metresLeft({ x: 0, z: 0 }, []), 0)
})
test('main.js: every stop ends it, and a new walk stops the old one first', async () => {
  const main = await readFile(new URL('../main.js', import.meta.url), 'utf8')
  assert.match(main, /function stop\(\) \{[^}]*mapWalk\.clear\(\)/)
  assert.match(main, /function travel\(dest, key = null\) \{[^}]*?\n  stop\(\)/)
})
