import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh } from '../src/game/game.js'
import { reed, clay } from './fixtures/stories/dummies.js'
import { halfway, finish, reload } from './fixtures/stories/route.js'
import { publicFiles } from '../files.js'

for (const route of [[reed], [clay], [reed, clay], [clay, reed]]) {
  const order = route.map((q) => q.id).join(' then ')
  test('save and finish ' + order, async () => {
    // A separate module instance per run, so absent stories really are absent.
    const engine = await import('../stories/engine.js?order=' + encodeURIComponent(order))
    engine.registerStories(route)
    let s = fresh()
    s.track = 'orders'
    s.receipts = { existing: { names: ['kept'] } }
    for (const q of [reed, clay]) {
      if (!route.includes(q)) assert.equal(engine.begin(s, q.id), false)
      assert.equal(publicFiles.has(q.files[0]), false)
    }
    for (const q of route) halfway(engine, s, q)
    s = reload(s)
    for (const q of route.toReversed()) {
      finish(engine, s, q)
      s = reload(s)
      assert.equal(s.quests['st-' + q.id].done, true)
      assert.equal(engine.begin(s, q.id), false)
      assert.ok(engine.act(s, q.id, 'collect', 3).stale)
    }
    assert.equal(s.gold, 12 + route.reduce((n, q) => n + q.actions[3].award.denarii, 0))
    assert.deepEqual(s.receipts.existing, { names: ['kept'] })
    assert.equal(s.track, 'orders')
  })
}
