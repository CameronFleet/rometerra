import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore, money, pay } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { act, begin, registerStory, skip } from '../stories/engine.js'
import { settleOnce } from '../stories/store.js'
import { reed } from './fixtures/stories/dummies.js'

const max = Number.MAX_SAFE_INTEGER
const award = { key: 'fee', denarii: 8, dignitas: 5, items: { clay: 9, bread: 1 }, xp: { Harvest: 8 },
  papers: ['old0', 'new1', 'new2'], unlocks: ['old1', 'new1', 'new2'], title: 'scriba' }
registerStory({ ...reed, actions: [{ ...reed.actions[0], award }], skip: () => ({ at: 0, awards: [award] }) })

for (const spare of [0, 1]) for (const fast of [false, true])
  test('cap with room for ' + spare + ', skip=' + fast, () => {
    const s = fresh(), keys = n => Array.from({ length: n - spare }, (_, i) => 'old' + i)
    s.papers = keys(500)
    s.unlocks = keys(200)
    const flags = Object.fromEntries(keys(200).map(k => [k, true]))
    s.flags = { ...flags }
    s.dignitas = 1000 - spare
    s.bag.clay = s.xp.Harvest = max - spare
    pay(s, max - spare - money(s))
    assert.ok(begin(s, 'reed'))
    assert.ok((fast ? skip(s, 'reed', 0) : act(s, 'reed', 'ask', 0)).ok)
    const saved = restore(JSON.stringify(saveFile(s)), null)
    assert.ok(saved.quests['st-reed'].done)
    assert.equal(saved.receipts.stories.paid['reed:fee'], 1)
    assert.equal(saved.dignitas, 1000)
    assert.deepEqual(saved.flags, spare ? { ...flags, title: 'scriba' } : flags)
    assert.equal(Object.keys(saved.flags).length, 200)
    assert.equal(saved.flags.title, spare ? 'scriba' : undefined)
    assert.equal(saved.bag.bread, 1)
    assert.equal(saved.bag.clay, max)
    assert.equal(saved.xp.Harvest, max)
    assert.equal(money(saved), max)
    for (const [k, n] of [['papers', 500], ['unlocks', 200]])
      assert.deepEqual(saved[k], [...keys(n), ...spare ? ['new1'] : []])
    saved.dignitas = 2
    assert.ok(settleOnce(saved, 'reed:fee', { dignitas: 5 }).before)
    assert.equal(saved.dignitas, 2)
  })
