import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { registerStory, act, begin, follow, replay, skip, current, finished } from '../stories/engine.js'
import { runtime } from '../stories/runtime.js'
import { reed } from './fixtures/stories/play.js'

const source = { key: 'save', raw: null }
const reload = s => restore(JSON.stringify(saveFile(s)), null)
const closed = registerStory({ ...reed, replaces: ['old'],
  wages: { legacyRegistry: (_, r) => r, reconcile(s) {
    if (s.quests.old?.done) {
      s.quests['st-reed'] = { at: 40, done: true, flags: { first: true } }
      s.receipts.stories.slots.reed = { token: 10, check: null, data: {} }
      s.receipts.stories.paid['reed:fee'] = 1
    }
    return true
  } },
  world: async () => ({ mount() { assert.fail('completed step mounted') } }),
  skip() { assert.fail('settled twice') },
})
const complete = s => { s.quests.old = { at: 1, done: true } }

for (const mode of ['begin', 'resume', 'skip', 'auto', 'contact', 'rejoin']) test('old completion during ' + mode, async () => {
  const s = fresh(), before = s.gold
  if (!['begin', 'contact'].includes(mode)) assert.ok(follow(s, 'reed', source))
  if (mode === 'rejoin') {
    assert.ok(act(s, 'reed', 'ask', 0).ok)
    assert.ok(replay(s, 'reed', 1))
  }
  complete(s)
  if (mode === 'begin') assert.ok(begin(s, 'reed'))
  if (mode === 'resume') assert.ok(follow(s, 'reed'))
  if (mode === 'skip') assert.ok(skip(s, 'reed', 0).ok)
  if (mode === 'rejoin') assert.equal(act(s, 'reed', 'ask', 2).next, null)
  if (['auto', 'contact'].includes(mode)) {
    const pins = [], writes = []
    const r = runtime({ s, p: { ...reed.places.stall }, view: { rootAt: () => new Group() },
      mapExtras: pins, source: () => source, save: () => writes.push(reload(s)), hud() {}, close() {} }, [closed])
    if (mode === 'contact') assert.ok(r.start('reed'))
    assert.equal(writes.length, 1)
    assert.ok(finished(writes[0], 'reed'))
    assert.equal(pins.length, 0)
    assert.equal(r.goal, null)
    r.dispose()
  }
  assert.ok(finished(s, 'reed'))
  assert.equal(current(s, 'reed'), null)
  assert.equal(s.gold, before)
  assert.equal(s.receipts.stories.paid['reed:fee'], 1)
  assert.equal(skip(s, 'reed', 10).ok, false)
})

test('conversion can close the real record and start a separate replay in one draft', () => {
  const s = fresh()
  complete(s)
  assert.ok(replay(s, 'reed', -1, source))
  const back = reload(s)
  assert.ok(finished(back, 'reed'))
  assert.equal(current(back, 'reed').id, 'ask')
  assert.ok(follow(back, null))
  assert.deepEqual(back.quests['st-reed'], { at: 40, done: true, flags: { first: true } })
})

test('the opening publishes starter and graduation with their step or skip', () => {
  const starter = { key: 'starter', items: { bread: 1 } }
  registerStory({ ...reed, id: 'post', files: ['stories/post/story.js'],
    actions: [{ ...reed.actions[0], award: starter, exitOpening: true }],
    skip: () => ({ at: 0, awards: [starter] }) })
  for (const fast of [false, true]) {
    const s = { ...fresh(), intro: 0 }
    assert.ok(begin(s, 'post'))
    assert.ok((fast ? skip(s, 'post', 0) : act(s, 'post', 'ask', 0)).ok)
    assert.equal(s.issued, true)
    assert.equal(s.graduate, true)
    assert.equal(s.intro, undefined)
    assert.equal(s.bag.bread, 1)
  }
})
