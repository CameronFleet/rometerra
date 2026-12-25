import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { publicFiles } from '../files.js'
import { slots, registered } from '../stories/index.js'
import { on } from '../stories/switch.js'
import { storyFiles } from '../tools/story-files.js'
import { begin, current, goal, act, checkpoint } from '../stories/engine.js'
import { fresh, restore } from '../game.js'
import { saveFile } from '../mapsave.js'

test('empty slots are ordered, switched off and absent from the package', () => {
  const ids = 'post breakfast saturn feud water widow jupiter beans horse baths wall hands'.split(' ')
  assert.deepEqual(Object.keys(slots), ids)
  assert.deepEqual(Object.keys(on), ids)
  assert.ok(ids.every((id) => slots[id] === null && on[id] === false))
  assert.deepEqual(registered, [])
  assert.deepEqual([...publicFiles].filter((k) => /^(stories|tests)\//.test(k)), [])
})

test('no disabled call changes a byte on the real save round trip', () => {
  for (const s of [fresh(), { ...fresh(), intro: 3, quests: { prologue: { at: 1 } } },
    { ...fresh(), gold: 901, quests: { doors: { at: 3 } }, receipts: { other: [1, 'x'] } }]) {
    const raw = JSON.stringify(saveFile(s))
    const copy = restore(raw, null)
    assert.ok(copy)
    for (const id of Object.keys(on)) {
      assert.equal(begin(copy, id), false)
      assert.equal(goal(copy, id), null)
      assert.equal(current(copy, id), null)
      assert.equal(checkpoint(copy, id, {}), false)
      assert.equal(act(copy, id, 'ask', 0).ok, false)
    }
    assert.equal(JSON.stringify(saveFile(copy)), raw)
  }
})

test('package only a complete manifest, including a lazy dependency', (t) => {
  const dir = mkdtempSync(new URL('./story-package-', import.meta.url))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const root = pathToFileURL(dir + '/'), base = 'stories/sample/'
  mkdirSync(new URL(base + 'scenes/', root), { recursive: true })
  const put = (file, body = '') => writeFileSync(new URL(base + file, root), body)
  put('story.js', "export const world = () => import('./world.js')")
  put('world.js', "import '../../game.js'\nimport('./scenes/end.js')")
  put('stage.js')
  put('stage.html')
  put('FACTS.md')
  const files = ['story.js', 'world.js', 'scenes/end.js'].map((file) => base + file)
  const pack = (files) => storyFiles([{ id: 'sample', files }], publicFiles, root)
  assert.throws(() => pack(files), /Missing.*end.js/)
  assert.throws(() => pack(files.slice(0, 2)), /Undeclared dependency.*end.js/)
  put('scenes/end.js')
  assert.deepEqual(pack(files), files)
  assert.throws(() => pack([...files, base + 'stage.js']), /private/)
  assert.throws(() => pack([...files, 'tests/fixtures/stories/other.js']), /private/)
  put('extra.mp3')
  assert.throws(() => pack(files), /Undeclared story file.*extra.mp3/)
})
