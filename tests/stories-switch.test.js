// Point WATER_ON and WATER_OFF at the two b/<build> folders of the same release.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { WATER_ON, WATER_OFF } = process.env
async function build(dir, enabled) {
  const file = path => pathToFileURL(resolve(dir, path))
  const load = path => import(file(path))
  const { on } = await load('stories/switch.js')
  assert.equal(on.water, enabled)
  for (const name of ['story', 'world']) assert.equal(existsSync(file('stories/water/' + name + '.js')), enabled)
  assert.ok(existsSync(file('stories/water/wages.js')))
  const [game, { saveFile }, bridge, { dignitas }] = await Promise.all(
    ['game.js', 'mapsave.js', 'stories/old.js', 'quests.js'].map(load))
  return { ...game, load, bridge, dignitas, write: s => JSON.stringify(saveFile(s)),
    async read(raw) {
      const s = game.restore(raw, null)
      assert.ok(s)
      if (s.receipts?.stories) await bridge.prepare(s)
      return s
    } }
}

test('packaged Water on → off → on honours a paid cargo and an outstanding ending', {
  skip: !WATER_ON && !WATER_OFF,
}, async () => {
  const on = await build(WATER_ON, true), off = await build(WATER_OFF, false)
  const { registerStories, begin, act, current, follow, skip, replay } = await on.load('stories/engine.js')
  registerStories(await on.bridge.playable((await on.load('stories/switch.js')).on))
  const { work } = await on.load('stories/water/rules.js')
  const token = s => s.receipts.stories.slots.water.token
  for (const finished of [false, true]) {
    const s = on.fresh(), start = s.gold
    s.step = 5
    s.bag.lamp = 1
    assert.ok(begin(s, 'water'))
    assert.equal(on.task(s, 'main'), undefined)
    for (let at = 80; at <= 130; at += 10) {
      const a = current(s, 'water')
      assert.equal(a.at, at)
      const evidence = a.type === 'fight' ? { status: 'won', dodged: true } :
        a.type === 'scene' ? { landed: a.id } : { path: work[a.id], seconds: 3 }
      assert.ok(act(s, 'water', a.id, token(s), evidence).ok)
    }
    assert.ok(s.unlocks.includes('water-buyer'))
    assert.equal(s.gold, start + 25)
    if (finished) {
      assert.ok(skip(s, 'water', token(s)).ok)
      assert.ok(replay(s, 'water', token(s)))
    }
    const live = await off.read(on.write(s))
    const expected = structuredClone(s)
    delete expected.receipts.storyReplay
    assert.deepEqual(live, expected)
    assert.equal(off.bridge.credits(live).has('main'), finished)
    assert.equal(off.task(live, 'main')[6], 0)
    assert.ok(off.finish(live, 'nia', 'main'))
    assert.equal(live.gold, s.gold)
    assert.deepEqual(live.xp, s.xp)
    assert.ok(off.finish(live, 'rufus', 'main'))
    assert.equal(live.gold, s.gold + (finished ? 0 : 75))
    assert.equal(live.xp.Oratory, s.xp.Oratory + (finished ? 0 : 20))
    assert.equal(off.dignitas(live), 1)
    assert.deepEqual(live.receipts.stories, s.receipts.stories)
    const back = await on.read(off.write(live))
    assert.deepEqual(back, live)
    if (!finished) {
      assert.ok(follow(back, 'water'))
      assert.equal(current(back, 'water').id, 'basket')
      assert.equal(back.quests['st-water'].flags.settle, 'rufus')
      assert.ok(act(back, 'water', 'basket', token(back), { landed: 'basket' }).ok)
    } else assert.equal(back.quests['st-water'].flags.settle, 'flavia')
    assert.equal(current(back, 'water'), null)
    assert.equal(back.gold, start + 25 + (finished ? 45 : 75) + 6)
    assert.equal(back.xp.Oratory, 52)
    assert.equal(on.dignitas(back), 1)
    assert.equal(back.choice, 'rufus')
    assert.ok(back.unlocks.includes('water-buyer'))
    assert.deepEqual(await on.read(on.write(back)), back)
  }
})
