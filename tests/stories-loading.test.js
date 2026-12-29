import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { fresh } from '../src/game/game.js'

const source = readFileSync(new URL('../stories/old.js', import.meta.url), 'utf8')
function fixture(t, enabled, failure, transient = false) {
  const dir = mkdtempSync(new URL('./story-failure-', import.meta.url))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const root = pathToFileURL(dir + '/')
  const put = (path, code) => writeFileSync(new URL(path, root), code)
  put('old.js', source.replace('const archived = null', 'const archived = { bad: ["kiln"], good: [] }'))
  put('switch.js', 'export const on = { bad: ' + enabled + ', good: true }')
  put('engine.js', "export { prepare } from '../../stories/engine.js'")
  put('calls.js', 'export const calls = []')
  const fail = "import { calls } from '../calls.js'\ncalls.push(import.meta.url)\n" +
    (transient ? 'if (calls.length === 1) ' : '') + "throw Error('missing')\n"
  for (const id of ['bad', 'good']) {
    mkdirSync(new URL(id, root))
    const body = file => id === 'bad' && failure === file ? fail : ''
    put(id + '/story.js', body('story') + `export const story = {
      id: '${id}', v: 1, name: 'Fixture', start: { contact: 'a', place: 'p' },
      actors: { a: {} }, places: { p: { x: 0, z: 1 } }, replaces: ${id === 'bad' ? '["kiln"]' : '[]'}, convert: () => ({}),
      actions: [{ id: 'ask', at: 0, safe: true, type: 'talk', goal: { verb: 'Ask', text: 'Ask', place: 'p' } }],
      files: ['stories/${id}/story.js', 'stories/${id}/wages.js'], world() {}
    }`)
    put(id + '/wages.js', body('wages') + 'export const legacyRegistry = (_, r) => r, reconcile = () => true')
  }
  return async receipts => {
    const s = fresh()
    s.quests.kiln = { at: 1 }
    if (receipts) {
      s.quests['st-bad'] = { at: 0 }
      s.receipts = { stories: { v: 1, slots: { bad: { token: 1, check: 0, data: {} } }, paid: { 'bad:fee': 1 } } }
    }
    const { on } = await import(new URL('switch.js', root))
    const bridge = await import(new URL('old.js', root))
    const notices = [], log = []
    const warn = console.warn
    console.warn = msg => log.push(msg)
    try {
      await bridge.prepare(s)
      const loaded = await bridge.playable(on)
      bridge.reportUnavailable(msg => notices.push(msg))
      bridge.reportUnavailable(msg => notices.push(msg))
      const { calls } = await import(new URL('calls.js', root))
      assert.equal(calls.length, 2)
      assert.ok(calls[1].endsWith('?retry'))
      assert.equal(log.length, transient ? 0 : 1)
      assert.equal(notices.length, log.length)
      assert.equal(bridge.resting(s, 'kiln'), !transient || receipts)
      assert.equal(bridge.resting(s, 'other'), false)
      assert.deepEqual(loaded.map(q => q.id), transient ? ['bad', 'good'] : ['good'])
    } finally { console.warn = warn }
  }
}
for (const file of ['wages', 'story']) for (const receipts of [true, false]) {
  test(file + ' throws twice, keeps a half-finished old wage safe, receipts=' + receipts,
    t => fixture(t, true, file)(receipts))
  test(file + ' recovers on the second import, receipts=' + receipts,
    t => fixture(t, true, file, true)(receipts))
}
test('a switched-off wage file also fails closed with receipts', t => fixture(t, false, 'wages')(true))
