import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Group } from 'three'
import { newJourney, advanceLesson, lessonFor } from '../src/game/tutorial.js'
import { saveFile } from '../src/map/mapsave.js'
import { restore } from '../src/game/game.js'
import { advance } from '../src/quests/quests.js'

// Separate page loads need fresh registries, switches and old wage bindings.
// Keep all source intact. Node caches a module separately for each query.
test('J1 · enabled registry, disabled registry, enabled registry across real v3 loads', async t => {
  const hooks = registerHooks({
    resolve(id, context, next) {
      const visit = context.parentURL && new URL(context.parentURL).search
      if (visit?.startsWith('?visit=') && /^(\.\.\/\.\.\/stories|\.)\/(old|engine|switch|store)\.js$/.test(id))
        return next(id + visit, context)
      return next(id, context)
    },
  })
  t.after(() => hooks.deregister())
  let visit = 0
  for (const oldFirst of [true, false]) {
    let s = newJourney()
    while (s.intro < 4) advanceLesson(s, lessonFor(s)[0])
    for (let i = 0; i < 2; i++) assert.ok(advance(s, 'prologue').ok)
    const gold = s.gold, xp = s.xp.Streetwise, honour = s.dignitas
    for (const [i, enabled] of [true,false,true].entries()) {
      const suffix = '?visit=' + ++visit
      const { on } = await import('../stories/switch.js' + suffix)
      on.post = enabled
      const { prepare, resting } = await import('../stories/old.js' + suffix)
      const { load } = await import('../stories/runtime.js' + suffix)
      const { follow, skip } = await import('../stories/engine.js' + suffix)
      const old = await import('../src/quests/quests.js' + suffix)
      const root = new Group(), notices = []
      let saves = 0
      const host = { s, p: { x: 0, z: 3 }, hud() {}, notify: text => notices.push(text), save() { saves++ }, view: {
        rootAt: () => root, renderer: { domElement: { clientWidth: 390 } },
      } }
      await prepare(s, on)
      const r = await load(host, on)
      assert.deepEqual(notices, [])
      assert.equal(r.goal, null)
      if (!i) {
        assert.ok(follow(s, 'post', { key: 'tab', raw: null }))
        assert.ok(resting(s, 'prologue'))
        if (!oldFirst) assert.ok(skip(s, 'post', 0).ok)
      } else if (!enabled) {
        assert.equal(resting(s, 'prologue'), false)
        while (lessonFor(s)) advanceLesson(s, lessonFor(s)[0])
        assert.equal(old.advance(s, 'prologue').rewards.gold, oldFirst ? 10 : 0)
      } else {
        assert.equal(saves, Number(oldFirst))
        assert.ok(s.quests['st-post'].done)
        assert.equal(s.receipts.stories.slots.post.data.followed, undefined)
      }
      r.dispose()
      await r.ready
      s = restore(JSON.stringify(saveFile(s)), null)
      assert.ok(s)
    }
    assert.equal(s.gold, gold + 10)
    assert.equal(s.xp.Streetwise, xp + 150)
    assert.equal(s.dignitas, honour)
    assert.ok(s.quests.prologue.done && s.quests['st-post'].done)
    assert.equal(s.receipts.stories.paid['post:wage'], 1)
  }
})
