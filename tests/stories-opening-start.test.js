import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fresh, restore } from '../game.js'
import { newJourney, advanceLesson, lessonFor } from '../tutorial.js'
import { opening, blank } from '../stories/opening.js'
import { playable } from '../stories/old.js'
import { registerStories, begin, skip } from '../stories/engine.js'
import { saveFile } from '../mapsave.js'
import { on } from '../stories/switch.js'

const source = { key: 'tab', raw: null }
const specs = await playable({ ...on, post: true })
registerStories(specs)
const has = s => opening(s, specs).specs().some(q => q.id === 'post')
// He pressed Begin in the old First Day and did n lessons.
const day = n => {
  const s = newJourney()
  s.quests = { ...s.quests, prologue: { at: 0 } } // (as the live game wrote it, before this story was there)
  for (let i = 0; i < n && lessonFor(s); i++) advanceLesson(s, lessonFor(s)[0])
  return s
}
const reload = s => restore(JSON.stringify(saveFile(s)))

test('a blank journey begins the opening story, also when the tab closed right after Begin', () => {
  assert.ok(opening(newJourney(), specs).due())
  assert.ok(opening(reload(newJourney()), specs).due())
  assert.equal(opening(newJourney(), []).due(), false)
})

test('nobody who has played before gets it, wherever he stopped', () => {
  for (let n = 0; n <= 13; n++) for (const s of [day(n), reload(day(n))]) {
    assert.equal(blank(s), false, 'after lesson ' + n)
    assert.equal(has(s), false, 'after lesson ' + n)
  }
  const old = restore(readFileSync(new URL('./fixtures/v3-m1-veteran.json', import.meta.url), 'utf8'))
  const again = reload(day(99)) // "Replay tutorial" in the settings puts the lessons back to the first
  again.intro = 0
  for (const s of [fresh(), old, again]) assert.equal(has(s), false)
})

test('once begun it goes on after a reload, with its own name on the title, and is gone when it ends', () => {
  let s = newJourney()
  assert.ok(begin(s, 'post', source))
  s = reload(s)
  const o = opening(s, specs)
  assert.ok(o.live() && !o.due() && has(s))
  assert.equal(o.title[0], 'A Dead Man’s Post')
  assert.ok(skip(s, 'post', s.receipts.stories.slots.post.token).ok)
  assert.equal(s.intro, undefined)
  assert.equal(has(s), false)
  s.intro = 0
  assert.equal(has(s), false)
})

test('every file main.js imports is in the package', async () => {
  const { publicFiles } = await import('../files.js')
  const main = readFileSync(new URL('../main.js', import.meta.url), 'utf8')
  const missing = [...main.matchAll(/(?:from |import\()'\.\/([^']+\.js)'/g)].map(m => m[1]).filter(f => !publicFiles.has(f))
  assert.deepEqual(missing, [])
})
