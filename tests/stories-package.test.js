import test from 'node:test'
import assert from 'node:assert/strict'
import { copyFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { publicFiles } from '../files.js'
import { slots, registered } from '../stories/index.js'
import { on } from '../stories/switch.js'
import { storyFiles } from '../tools/story-files.js'
import { begin, current, goal, act, checkpoint } from '../stories/engine.js'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import * as legacy from '../src/quests/quests.js'

// Existing quests can ship a world without registering its story.
const doors = ['switch', 'old', 'runtime', 'ring', 'follow', 'street', 'opening', 'line', 'engine', 'store', 'ctx', 'count', 'saturn/rules', 'saturn/props', 'saturn/count', 'sparrow', 'saturn/fights/sparrow', 'saturn/fights/paving'].map(k => 'stories/' + k + '.js')

test('slots are ordered, only stories switched on are registered and packaged', () => {
  const ids = 'post breakfast saturn feud water widow jupiter beans horse baths wall hands'.split(' ')
  assert.deepEqual(Object.keys(slots), ids)
  assert.deepEqual(Object.keys(on), ids)
  assert.ok(ids.every((id) => slots[id] || on[id] === false))
  assert.deepEqual(registered.map((q) => q.id), ids.filter((id) => on[id]))
  const s = fresh()
  assert.equal(!!legacy.start(s, 'prologue'), !on.post) // (the story opens the game in its place)
  if (!on.post) assert.equal(legacy.current(s, 'prologue').id, 'card')
  const expected = new Set([...doors, ...registered.flatMap((q) => q.files)])
  assert.deepEqual([...publicFiles].filter((k) => /^(stories|tests)\//.test(k) && !k.startsWith('stories/parts/')).sort(), [...expected].sort())
})

test('no disabled call changes a byte on the real save round trip', () => {
  for (const s of [fresh(), { ...fresh(), intro: 3, quests: { prologue: { at: 1 } } },
    { ...fresh(), gold: 901, quests: { doors: { at: 3 } }, receipts: { other: [1, 'x'] } }]) {
    const raw = JSON.stringify(saveFile(s))
    const copy = restore(raw, null)
    assert.ok(copy)
    for (const id of Object.keys(on).filter((id) => !on[id])) {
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

test('files.js includes only the enabled declaration and rejects an incomplete build', async (t) => {
  // Use an isolated copy of the real packaging entry points. No switch or
  // registration is edited in the game, even if the test is interrupted.
  const dir = mkdtempSync(new URL('./story-build-', import.meta.url))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const root = pathToFileURL(dir + '/')
  const at = (path) => new URL(path, root)
  const put = (path, body) => writeFileSync(at(path), body)
  for (const sub of ['tools', 'styles', 'src/audio', 'music', ...Object.keys(slots).map((k) => 'stories/' + k)])
    mkdirSync(at(sub), { recursive: true })
  for (const path of ['files.js', 'tools/story-files.js', 'tools/source.js', 'stories/index.js'])
    copyFileSync(new URL('../' + path, import.meta.url), at(path))
  put('music/music.json', '{}')
  put('src/audio/flyovers.js', "export { flights } from '../../../../src/audio/flyovers.js'")
  put('stories/engine.js', "export { registerStories } from '../../../stories/engine.js?build'")
  put('stories/switch.js', 'export const on = ' + JSON.stringify({ ...Object.fromEntries(Object.keys(on).map((k) => [k, false])), post: true }))
  for (const id of Object.keys(slots)) put('stories/' + id + '/story.js', 'export const story = null')
  put('stories/water/story.js', `export const story = {
    id: 'water', replaces: ['well'], files: ['stories/water/wages.js'], world: () => import('./world.js')
  }`)
  const paths = ['stories/post/story.js', 'stories/post/world.js']
  put(paths[0], `export const story = {
    id: 'post', v: 1, name: 'Package check', start: { contact: 'a', place: 'p' },
    actors: { a: {} }, places: { p: {} }, replaces: [], convert: () => ({}),
    actions: [{ id: 'ask', at: 0, safe: true, type: 'talk', goal: { verb: 'Ask', text: 'Ask', place: 'p' } }],
    files: ${JSON.stringify(paths)}, world: () => import('./world.js')
  }`)
  put('stories/saturn/story.js', "export const story = { id: 'saturn' }")
  await assert.rejects(import(at('files.js?missing')), /Missing.*world.js/)
  put(paths[1], "throw Error('must stay lazy')")
  const built = await import(at('files.js?complete'))
  assert.deepEqual([...built.publicFiles].filter((k) => k.startsWith('stories/') && !k.startsWith('stories/parts/')), [...doors, ...paths])
  put('stories/water/wages.js', "import './convert.js'\nimport '../store.js'")
  put('stories/water/convert.js', "export const convert = () => ({})")
  put('stories/water/world.js', "throw Error('must stay lazy')")
  const off = await import(at('files.js?wages'))
  assert.deepEqual(off.oldStories, { post: [], water: ['well'] })
  assert.deepEqual([...off.publicFiles].filter(k => k.startsWith('stories/water/')),
    ['stories/water/wages.js', 'stories/water/convert.js'])
  put('stories/post/forgotten.js', '')
  await assert.rejects(import(at('files.js?extra')), /Undeclared.*forgotten.js/)
})
