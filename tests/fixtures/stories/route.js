import assert from 'node:assert/strict'
import { restore } from '../../../src/game/game.js'
import { saveFile } from '../../../src/map/mapsave.js'

export function reload(s) {
  const back = restore(JSON.stringify(saveFile(s)), null)
  assert.ok(back)
  assert.deepEqual(back.quests, s.quests)
  assert.deepEqual(back.receipts, s.receipts)
  return back
}

export function halfway(engine, s, { id, actions }, source) {
  const { begin, current, goal, act, checkpoint } = engine
  assert.equal(begin(s, id, source), true)
  assert.equal(current(s, id).id, 'ask')
  assert.equal(goal(s, id).place, id + ':stall')
  assert.ok(act(s, id, 'ask', 0).ok)
  assert.equal(act(s, id, 'mark', 1, { object: 'wrong' }).ok, false)
  assert.ok(act(s, id, 'mark', 1, actions[1].needs).ok)
  assert.equal(s.quests['st-' + id].flags.mark, true)
  assert.ok(checkpoint(s, id, { mark: actions[1].needs.object }))
  assert.equal(current(s, id).id, 'colour')
}

export function finish(engine, s, { id, actions }) {
  const { current, act, goal } = engine
  const slot = () => s.receipts.stories.slots[id]
  assert.equal(slot().data.mark, actions[1].needs.object)
  assert.equal(slot().check, 20)
  assert.equal(slot().token, 2)
  assert.equal(current(s, id).id, 'colour')
  const choice = id === 'reed' ? 'blue' : 'red'
  assert.ok(act(s, id, 'colour', 2, { choice }).ok)
  const gold = s.gold
  assert.ok(act(s, id, 'collect', 3).ok)
  assert.ok(act(s, id, 'collect', 3).stale)
  assert.equal(s.gold, gold + actions[3].award.denarii)
  assert.equal(s.receipts.stories.paid[id + ':fee'], 1)
  assert.ok(act(s, id, 'leave', 4).ok)
  assert.deepEqual(s.quests['st-' + id].flags, { mark: true, colour: choice })
  assert.equal(slot().token, 5)
  assert.equal(current(s, id), null)
  assert.equal(goal(s, id), null)
}
