// OLD_GAME=../old node --test tests/stories-old.test.js
// ../old is git archive of the original base, with no story code.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { fresh, restore, replaceSave } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import * as engine from '../stories/engine.js'
import { beforeKey } from '../stories/store.js'
import { reed, clay } from './fixtures/stories/dummies.js'
import { halfway, finish } from './fixtures/stories/route.js'

const dir = process.env.OLD_GAME
test('play on in the archived reader', { skip: !dir && 'set OLD_GAME to the archived game directory' }, async (t) => {
  const load = (file) => import(pathToFileURL(resolve(dir, file)))
  const old = await load('game.js'), maps = await load('mapsave.js')
  const { walkable } = await load('world.js')
  const { newJourney, advanceLesson, beginner } = await load('tutorial.js')
  const { mission } = await load('chronicle.js'), streets = await load('streets.js')
  assert.notEqual(old.restore, restore)
  assert.notEqual(maps.saveFile, saveFile)
  const writeOld = (s) => JSON.stringify(maps.saveFile(s))
  const write = (s) => JSON.stringify(saveFile(s))
  function legacy(name) {
    const s = old.restore(readFileSync(resolve(dir, 'tests/fixtures/' + name + '.json'), 'utf8'), null)
    assert.ok(s)
    return s
  }
  function opening() {
    const s = newJourney()
    for (const lesson of ['walk', 'map', 'talk', 'fight']) assert.ok(advanceLesson(s, lesson))
    s.quests.prologue = { at: 1 }
    s.focus = 'q:prologue'
    assert.ok(s.issued && beginner(s))
    return s
  }
  function veteran() {
    const s = legacy('v2-veteran')
    s.quests = { prologue: { at: 2, done: true }, doors: { at: 3, flags: { hidden: true } } }
    s.focus = 'q:doors'
    s.unlocks.push('grain', 'feud')
    s.papers = ['letter']
    s.vows = { known: ['mars'], active: 'mars', favour: { mars: 2 } }
    s.dignitas = 12
    s.flags = { former: 'kept' }
    return s
  }
  function feud(index) {
    const s = index >= 95 ? legacy('v2-feud-nearly') : old.fresh()
    if (index < 95) {
      Object.assign(s.watch, { index, turns: index * 13, trust: index === 8 ? 1 : 0, decisions: index === 8 ? [0] : [] })
      if (index === 8) s.kit.owned.push('cingulum')
    }
    s.posts = Array.from({ length: Math.floor(s.watch.index / 8) }, (_, i) => i)
    const m = mission(s)
    Object.assign(s.bag, m.need)
    assert.ok(streets.start(s))
    assert.ok(streets.turn(s, m.puzzle ? 'hint' : 'brace'))
    if (index === 96) {
      // Finish the last board through the old settlement rules.
      const b = s.watch.board
      Object.assign(b, { at: b.exit, goals: [], enemies: [] })
      assert.ok(streets.settle(s, 1))
      assert.equal(s.watch.board, null)
      assert.equal(mission(s), undefined)
      assert.equal(streets.start(s), false)
      assert.equal(old.restore(writeOld({ ...s, watch: { ...s.watch, board: b } }), null), null)
    } else assert.ok(s.watch.board.turn)
    assert.equal(s.watch.index, index)
    return s
  }

  // Independent expected delta. Compare the entire state, including old
  // quests, position, inventory, unknown receipts and every board field.
  function play(s) {
    const raw = write(s), loaded = old.restore(raw, null)
    assert.deepEqual(loaded, s)
    const live = old.fresh()
    old.replaceSave(live, loaded)
    assert.deepEqual(live, s)
    if (s.intro !== undefined) assert.ok(beginner(live))
    const [dx, dz] = [[1, 0], [0, 1], [-1, 0], [0, -1]].find(([x, z]) => walkable(s.x + x, s.z + z))
    live.x += dx
    live.z += dz
    assert.ok(old.pay(live, 16))
    const expected = { ...s, x: s.x + dx, z: s.z + dz, gold: s.gold + 1 }
    const back = restore(writeOld(live), null)
    assert.deepEqual(back, expected)
    const again = fresh()
    replaceSave(again, back)
    assert.deepEqual(restore(write(again), null), expected)
    return again
  }

  engine.registerStories([reed, clay])
  const cases = { 'First Day': opening, veteran }
  // Check both numbered jobs and zero-based progress on either side of the first chapter.
  for (const index of [6, 7, 8, 95, 96]) cases['Feud ' + index] = () => feud(index)
  for (const [label, make] of Object.entries(cases)) await t.test(label, () => {
    const original = make()
    original.receipts = { legacy: { steps: [1, 'old', { due: true }] }, other: 19 }
    const raw = writeOld(original)
    const control = old.restore(raw, null)
    assert.ok(control)
    assert.deepEqual(control, original)
    assert.equal(write(restore(raw, null)), writeOld(control))
    if (original.intro !== undefined) {
      const s = restore(raw, null)
      for (const q of [reed, clay]) assert.equal(engine.begin(s, q.id), false)
      assert.deepEqual(s, control)
      play(s)
      return
    }
    for (const route of [[reed], [clay], [reed, clay], [clay, reed]]) {
      let s = restore(raw, null)
      const key = old.saveKey, data = new Map([[key, raw]])
      const store = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
      for (const q of route) halfway(engine, s, q, { store, key, raw })
      assert.deepEqual(data, new Map([[key, raw], [beforeKey(key), raw]]))
      assert.deepEqual(old.restore(data.get(beforeKey(key)), null), control)
      const before = structuredClone(control)
      const compareOld = () => {
        const copy = structuredClone(s)
        delete copy.receipts.stories
        for (const q of route) delete copy.quests['st-' + q.id]
        assert.deepEqual(copy, before)
      }
      compareOld()
      s = play(s)
      Object.assign(before, { x: s.x, z: s.z, gold: before.gold + 1 })
      for (const q of route.toReversed()) {
        finish(engine, s, q)
        before.gold += q.actions[3].award.denarii
      }
      compareOld()
      s = play(s)
      for (const q of route) {
        assert.equal(engine.current(s, q.id), null)
        assert.equal(engine.begin(s, q.id), false)
        assert.ok(engine.act(s, q.id, 'collect', 3).stale)
        assert.equal(s.receipts.stories.paid[q.id + ':fee'], 1)
        const record = s.quests['st-' + q.id]
        assert.equal(record.done, true)
      }
    }
  })
})
