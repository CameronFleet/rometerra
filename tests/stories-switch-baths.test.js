// Point BATHS_ON and BATHS_OFF at the two b/<build> folders of the same release.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { BATHS_ON, BATHS_OFF } = process.env
async function build(dir, enabled) {
  const file = path => pathToFileURL(resolve(dir, path)), load = path => import(file(path))
  const { on } = await load('stories/switch.js')
  assert.equal(on.baths, enabled)
  for (const name of ['story', 'world']) assert.equal(existsSync(file('stories/baths/' + name + '.js')), enabled)
  assert.ok(existsSync(file('stories/baths/wages.js')))
  const [game, { saveFile }, bridge, engine] = await Promise.all(['game.js', 'mapsave.js', 'stories/old.js', 'stories/engine.js'].map(load))
  engine.registerStories(await bridge.playable(on))
  return { ...game, load, bridge, engine, write: s => JSON.stringify(saveFile(s)),
    async read(raw) {
      const s = game.restore(raw, null)
      assert.ok(s)
      await bridge.prepare(s)
      return s
    } }
}
const purse = s => [s.gold, s.bag.tonic || 0, s.xp.Oratory, s.xp.Streetwise]

test('packaged Double Toll on → off → on: old, unfinished and finished saves', { skip: !BATHS_ON && !BATHS_OFF }, async () => {
  const on = await build(BATHS_ON, true), off = await build(BATHS_OFF, false)
  const { act, begin, current, follow, replay } = on.engine
  const { actions, paths, roads } = await on.load('stories/baths/rules.js')
  const token = s => s.receipts.stories.slots.baths.token
  const step = (s, choice) => {
    const { id, type } = current(s, 'baths')
    assert.ok(act(s, 'baths', id, token(s), type === 'fight' ? { status: 'won', dodged: true } :
      roads[id] ? { arrived: true, carried: id === 'home' } :
      { choice, touched: true, path: (paths[id] + (id === 'list' ? ' ' + choice : '')).split(' ') }).ok, id)
  }
  const play = (s, choice) => {
    follow(s, 'baths')
    while (current(s, 'baths')) step(s, choice)
  }
  // The old trace in the bath, as baths.js pays it.
  const old = (s, choice, to = 4) => {
    if (s.bath.step >= 4) return
    if (to < 4) return void (s.bath.step = Math.max(s.bath.step, to))
    assert.ok(!off.bridge.resting(s, 'bath'))
    const paid = off.bridge.trailPaid(s, 'bath', 3)
    s.bath.step = choice === 'warn' ? 4 : 5
    if (paid) return
    if (choice === 'warn') (s.xp.Oratory += 24), (s.bag.tonic = (s.bag.tonic || 0) + 2)
    else (s.gold += 20), (s.xp.Streetwise += 16)
  }
  const fresh = async () => {
    const s = on.fresh(), { quests } = await on.load('quests/index.js')
    delete s.intro
    s.quests.prologue = { at: quests.prologue.steps.length, done: true }
    return on.read(on.write(s))
  }
  const base = purse(await fresh())
  for (const choice of ['warn', 'sell']) {
    const other = choice === 'warn' ? 'sell' : 'warn'
    const legacy = await fresh()
    old(legacy, choice)
    const full = purse(legacy)
    assert.notDeepEqual(full, base)
    for (let n = 0; n <= actions.length; n++) {
      const s = await fresh()
      assert.ok(begin(s, 'baths') && follow(s, 'baths'))
      for (let i = 0; i < n; i++) step(s, choice)
      if (n === actions.length) assert.ok(replay(s, 'baths', token(s)))
      const live = await off.read(off.write(await off.read(on.write(s))))
      assert.deepEqual(purse(live), purse(s))
      assert.deepEqual(live.receipts.stories.paid, s.receipts.stories.paid)
      const back = await on.read(off.write(live))
      if (n < actions.length) {
        assert.ok(follow(back, 'baths'))
        assert.equal(current(back, 'baths').id, actions[n].id)
      }
      play(back, choice)
      assert.deepEqual(purse(back), full, 'story pay after ' + n)
      // Or the old errand is finished while it is off, even with the other answer once paid.
      old(live, n === actions.length ? other : choice)
      assert.deepEqual(purse(live), full, 'old pay after ' + n)
      const again = await on.read(off.write(live))
      play(again, other)
      assert.deepEqual(purse(again), full, 'both after ' + n)
    }
    for (let n = 0; n <= 4; n++) {
      const s = await fresh()
      old(s, choice, n)
      const story = await on.read(off.write(s))
      begin(story, 'baths')
      play(story, choice)
      assert.deepEqual(purse(story), full, 'story pay after ' + n + ' old steps')
      const home = await off.read(on.write(story))
      if (home.bath.step < 4 && !off.bridge.resting(home, 'bath')) old(home, other)
      assert.deepEqual(purse(home), full, 'old pay after the story')
    }
  }
})
