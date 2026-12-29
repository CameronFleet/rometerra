// ROLLBACK_GAME points to the read-only stories-0 checkout. Also run against
// a bridge-equipped rollback copy with ROLLBACK_BRIDGE=1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { act, begin, checkpoint, current, follow, registerStories, replay } from '../stories/engine.js'
import { section, settleOnce } from '../stories/store.js'
import { reed, clay } from './fixtures/stories/dummies.js'
import { halfway, finish } from './fixtures/stories/route.js'
import * as engine from '../stories/engine.js'
import { doorsSave } from './m2-doors-fixture.js'

const dir = process.env.ROLLBACK_GAME, bridge = process.env.ROLLBACK_BRIDGE === '1'
const load = file => import(pathToFileURL(resolve(dir, file)))
const write = s => JSON.stringify(saveFile(s))
registerStories([reed, clay])

test('version 1 loads, validates and writes both checkpoints, a completion and a paused story intact',
  { skip: !dir }, async () => {
    const [game, maps, store, switches] = await Promise.all(['game.js', 'mapsave.js', 'stories/store.js', 'stories/switch.js'].map(load))
    assert.notEqual(store.section, section)
    assert.equal(Object.values(switches.on).some(Boolean), false)
    const s = fresh()
    s.receipts = { unrelated: ['safe'] }
    halfway(engine, s, reed)
    assert.ok(checkpoint(s, 'reed', { mark: 'basket', note: 'a'.repeat(1900) }))
    finish(engine, s, reed)
    halfway(engine, s, clay)
    assert.ok(replay(s, 'reed', 5))
    assert.ok(act(s, 'reed', 'ask', 6).ok)
    assert.ok(act(s, 'reed', 'mark', 7, { object: 'basket' }).ok)
    assert.ok(checkpoint(s, 'reed', { note: 'b'.repeat(1900) }))
    const raw = write(s)
    const preview = JSON.parse(raw)
    const { id, ...run } = preview.receipts.storyReplay
    preview.receipts.stories.slots[id].replay = run
    delete preview.receipts.storyReplay
    assert.equal(store.section(preview), null)
    assert.deepEqual(restore(JSON.stringify(preview), null).receipts, s.receipts)
    const old = game.fresh()
    game.replaceSave(old, game.restore(raw, null))
    assert.deepEqual(store.section(old), section(s))
    assert.deepEqual(old.receipts, s.receipts)
    assert.deepEqual(old.quests, s.quests)
    assert.ok(game.pay(old, 16))
    const back = restore(JSON.stringify(maps.saveFile(old)), null)
    assert.deepEqual(back, { ...restore(raw, null), gold: s.gold + 1 })
    assert.deepEqual(section(back), section(s))
    assert.equal(current(back, 'reed').id, 'colour')
    assert.equal(current(back, 'clay').id, 'colour')
    assert.ok(follow(back, null))
    assert.deepEqual(back.receipts.stories, s.receipts.stories)
    assert.equal(current(back, 'reed'), null)
    finish(engine, back, clay)
    assert.equal(back.gold, s.gold + 1 + 5)
  })

for (const paid of [false, true]) test('Doors final card in ' + (bridge ? 'protected rollback' : 'unmodified stories-0') +
  (paid ? ' after the story fee' : ' with a fee due'), { skip: !dir }, async t => {
  const [game, maps, store, old, { quests }] = await Promise.all(
    ['game.js', 'mapsave.js', 'stories/store.js', 'quests.js', 'quests/index.js'].map(load))
  const s = doorsSave()
  s.quests.doors = { at: quests.doors.steps.length - 1, flags: { aquila: 'cover' } }
  assert.ok(begin(s, 'reed'))
  if (paid) assert.ok(settleOnce(s, 'saturn:book', { denarii: 350, dignitas: 4,
    xp: { Scribing: 6000, Streetwise: 4000, Oratory: 2000 }, papers: ['centurion-tally'] }).paid)
  const oldSave = game.restore(write(s), null)
  assert.deepEqual(store.section(oldSave), section(s))
  if (bridge) await (await load('stories/old.js')).prepare(oldSave)
  assert.equal(old.current(oldSave, 'doors').id, 'history')
  const result = old.advance(oldSave, 'doors')
  assert.ok(result.done)
  const back = restore(JSON.stringify(maps.saveFile(oldSave)), null)
  assert.deepEqual(back.receipts, s.receipts)
  assert.ok(section(back))
  const delta = [back.gold - s.gold, back.dignitas - s.dignitas, back.xp.Scribing - s.xp.Scribing,
    back.xp.Streetwise - s.xp.Streetwise, back.xp.Oratory - s.xp.Oratory]
  if (!bridge && paid) {
    // Characterise the unsafe executable explicitly. No save format can
    // change its unconditional award without changing the old quest record.
    t.diagnostic('UNSAFE rollback: raw stories-0 repays ' + JSON.stringify(delta) + ' despite saturn:book')
    assert.deepEqual(delta, [350, 4, 6000, 4000, 2000])
  } else assert.deepEqual(delta, paid ? [0, 0, 0, 0, 0] : [350, 4, 6000, 4000, 2000])
  assert.equal(back.papers.filter(k => k === 'centurion-tally').length, 1)
  assert.equal(old.complete(oldSave, 'doors'), null)
})

if (bridge) test('protected rollback keeps the independent ring, prologue and three street fees separate', async () => {
  const [game, old, tales, { prepare }, { quests }] = await Promise.all(
    ['game.js', 'quests.js', 'stories.js', 'stories/old.js', 'quests/index.js'].map(load))
  for (const paid of [false, true]) {
    const s = fresh()
    s.step = 6
    s.side.nia = 1
    s.bag.lamp = 2
    s.tales = [2, 0, 0]
    s.unclePending = true
    assert.ok(settleOnce(s, 'saturn:ring', { kit: ['scribaring'] }).paid)
    if (paid) for (const key of ['post:wage', 'saturn:river', 'water:ledger', 'water:lamps', 'water:uncle'])
      assert.ok(settleOnce(s, key, {}).paid)
    const live = game.restore(write(s), null)
    await prepare(live)
    const first = old.complete(live, 'prologue')
    assert.equal(first.gold, paid ? 0 : quests.prologue.rewards.gold || 0)
    const river = old.complete(live, 'lepidus')
    assert.deepEqual(river.kit, [])
    assert.equal(river.gold, paid ? 0 : 150)
    assert.equal(river.dignitas, paid ? 0 : 3)
    const { gold, xp: { Oratory } } = live
    assert.ok(game.finish(live, 'rufus', 'main'))
    assert.ok(game.finish(live, 'nia', 'nia'))
    assert.ok(tales.progressTale(live, 0, tales.taleStep(live, 0)[0]))
    assert.equal(live.gold - gold, paid ? 0 : 75 + 48 + 6)
    assert.equal(live.xp.Oratory - Oratory, paid ? 0 : 20 + 20 + 12)
    assert.deepEqual(live.receipts, s.receipts)
  }
})
