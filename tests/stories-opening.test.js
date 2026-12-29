import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { newJourney } from '../src/game/tutorial.js'
import { registerStories, begin, act, current, follow, replay, skip } from '../stories/engine.js'
import { runtime } from '../stories/runtime.js'
import { reed } from './fixtures/stories/play.js'

const [post, other] = registerStories([{ ...reed, id: 'post', files: ['stories/post/story.js'],
  actions: [{ ...reed.actions[0], exitOpening: true }], skip: () => ({ at: 0, awards: [] }),
  world: async () => ({ mount: () => ({ dispose() {} }) }) }, reed])
const source = { key: 'tab', raw: null }
function street(s, specs) {
  const pins = []
  const r = runtime({ s, p: { ...reed.places.stall }, view: { rootAt: () => new Group() },
    mapExtras: pins, source: () => source, save() {}, hud() {}, stop() {}, close() {} }, specs)
  return { r, ids: () => pins.map(p => p.id) }
}

for (const mode of ['new', 'old', 'skip']) test('only the opening is offered until graduation, ' + mode, async () => {
  const s = newJourney()
  if (mode === 'old') s.intro = 5
  const before = structuredClone(s)
  const { r, ids } = street(s, mode === 'old' ? [other] : [other, post])
  assert.deepEqual(ids(), mode === 'old' ? [] : ['story:post'])
  assert.equal(r.contact('reed'), false)
  assert.equal(r.start('reed'), false)
  assert.equal(begin(s, 'reed'), false)
  assert.equal(follow(s, 'reed', source), false)
  assert.equal(replay(s, 'reed', -1, source), false)
  assert.deepEqual(s, before)
  if (mode === 'old') {
    delete s.intro
    r.frame(.1)
  } else {
    assert.ok(r.start('post'))
    await r.ready
    if (mode === 'skip') assert.ok(r.skipStory('post', 0))
    else r.advance()
  }
  r.frame(.1)
  assert.equal(s.intro, undefined)
  assert.deepEqual(ids(), ['story:reed'])
  assert.ok(r.start('reed'))
  r.dispose()
})

test('a private, already tracked step waits intact until the last lesson', async () => {
  const s = newJourney()
  s.quests['st-reed'] = { at: 0, flags: { mark: true } }
  s.receipts = { stories: { v: 1, paid: {}, slots: { reed: { token: 2, check: 20,
    data: { at: 20, mark: 'basket', followed: true } } } } }
  const before = structuredClone(s)
  const { r, ids } = street(s, [other])
  assert.deepEqual(ids(), [])
  assert.equal(r.goal, null)
  assert.equal(current(s, 'reed'), null)
  assert.equal(skip(s, 'reed', 2).ok, false)
  assert.equal(act(s, 'reed', 'colour', 2, { choice: 'blue' }).ok, false)
  assert.deepEqual(r.rows(), [])
  assert.deepEqual(s, before)
  delete s.intro
  r.frame(.1)
  await r.ready
  assert.equal(current(s, 'reed').id, 'colour')
  assert.ok(r.goal)
  assert.deepEqual(s.receipts, before.receipts)
  r.dispose()
})

test('a saved story position is not proof that the old lessons ended', () => {
  const s = newJourney()
  s.intro = 5
  s.quests['st-reed'] = { at: 20, flags: { mark: true } }
  s.receipts = { stories: { v: 1, paid: {}, slots: { reed: { token: 2, check: 20, data: { followed: true } } } } }
  const reload = () => restore(JSON.stringify(saveFile(s)), null)
  const back = reload()
  assert.equal(back.intro, 5)
  assert.equal(current(back, 'reed'), null)
  delete back.intro
  assert.equal(current(back, 'reed').id, 'colour')
  s.quests.doors = { at: 2 }
  assert.equal(reload().graduate, true)
})
