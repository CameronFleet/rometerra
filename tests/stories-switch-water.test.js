// Point WATER_ON and WATER_OFF at the two b/<build> folders of the same release.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { WATER_ON, WATER_OFF } = process.env
const fees = 15 + 48 + 15 + 20 + 25 + 6, last = { flavia: 45, rufus: 75 }
async function build(dir, enabled) {
  const file = path => pathToFileURL(resolve(dir, path)), load = path => import(file(path))
  const { on } = await load('stories/switch.js')
  assert.equal(on.water, enabled)
  for (const name of ['story', 'world']) assert.equal(existsSync(file('stories/water/' + name + '.js')), enabled)
  assert.ok(existsSync(file('stories/water/wages.js')))
  const [game, { saveFile }, bridge, tales, engine] = await Promise.all(['game.js', 'mapsave.js', 'stories/old.js', 'stories.js', 'stories/engine.js'].map(load))
  engine.registerStories(await bridge.playable(on))
  return { ...game, load, tales, engine, write: s => JSON.stringify(saveFile(s)),
    async read(raw) {
      const s = game.restore(raw, null)
      assert.ok(s)
      await bridge.prepare(s)
      return s
    } }
}

test('packaged Ostia on → off → on: old, unfinished and finished saves', { skip: !WATER_ON && !WATER_OFF }, async () => {
  const on = await build(WATER_ON, true), off = await build(WATER_OFF, false)
  const { act, begin, current, follow, replay } = on.engine
  const { work, actions } = await on.load('stories/water/rules.js')
  const token = s => s.receipts.stories.slots.water.token
  const step = (s, choice) => {
    const { id } = current(s, 'water')
    assert.ok(act(s, 'water', id, token(s), { seconds: 3, path: work[id]?.map(k => k.includes('|') ? choice : k),
      choice, landed: id, status: 'won', dodged: true }).ok, id)
  }
  const play = (s, choice) => {
    follow(s, 'water')
    for (let i = 0; current(s, 'water'); i++) {
      assert.ok(i < actions.length)
      step(s, choice)
    }
  }
  // The old deliveries one at a time, with whatever each one asks for in the bag.
  const hand = (s, npc, id) => {
    const t = off.options(s, npc).find(([k]) => k === id)?.[1]
    assert.ok(t, npc + ' has nothing for ' + id)
    for (const [k, n] of Object.entries(t[5] || {})) s.bag[k] = Math.max(s.bag[k] || 0, n)
    assert.ok(off.finish(s, npc, id), id)
  }
  const old = (s, choice, until = 99) => {
    let n = 0
    while (s.side.nia < 2 && off.task(s, 'nia') && n < until) { hand(s, off.task(s, 'nia')[0], 'nia'); n++ }
    for (let row; (row = off.tales.taleStep(s, 0)) && n < until; n++) assert.ok(off.tales.progressTale(s, 0, row[0]))
    for (; s.step < 7 && n < until; n++) hand(s, s.step === 6 ? choice : off.task(s, 'main')[0], 'main')
    return n
  }
  const fresh = async () => {
    const s = on.fresh(), { xpFor } = await on.load('xp.js'), { quests } = await on.load('quests/index.js')
    delete s.intro
    s.quests.prologue = { at: quests.prologue.steps.length, done: true }
    s.xp.Brawling = xpFor(20)
    return on.read(on.write(s))
  }
  const base = (await fresh()).gold
  for (const choice of ['flavia', 'rufus']) {
    const other = choice === 'rufus' ? 'flavia' : 'rufus', full = base + fees + last[choice]
    const legacy = await fresh()
    const all = old(legacy, choice)
    assert.equal(legacy.gold, full)

    // Leave after 0, 1, 2 … actions, or after the last one (with a replay running).
    for (let n = 0; n <= actions.length; n++) {
      const s = await fresh()
      assert.ok(begin(s, 'water') && follow(s, 'water'))
      for (let i = 0; i < n; i++) step(s, choice)
      if (n === actions.length) assert.ok(replay(s, 'water', token(s)))
      const live = await off.read(off.write(await off.read(on.write(s))))
      assert.equal(live.gold, s.gold)
      assert.deepEqual(live.receipts.stories.paid, s.receipts.stories.paid)
      const back = await on.read(off.write(live))
      if (n < actions.length) {
        assert.ok(follow(back, 'water'))
        assert.equal(current(back, 'water').id, actions[n].id)
      }
      play(back, choice)
      assert.equal(back.gold, full, 'story pay after ' + n)
      // Or the old deliveries are finished while it is off, even with the other ending.
      const settled = !!s.receipts.stories.paid['water:ledger']
      old(live, settled ? other : choice)
      assert.equal(live.gold, full, 'old pay after ' + n)
      const again = await on.read(off.write(live))
      play(again, choice)
      assert.equal(again.gold, full, 'both after ' + n)
    }
    // Leave the old deliveries after 0, 1, 2 …, finish as a story, and go back.
    for (let n = 0; n <= all; n++) {
      const s = await fresh()
      old(s, choice, n)
      const story = await on.read(off.write(s))
      begin(story, 'water')
      play(story, choice)
      assert.equal(story.gold, full, 'story pay after ' + n + ' old steps')
      const home = await off.read(on.write(story))
      old(home, choice)
      assert.equal(home.gold, full, 'old pay after ' + n + ' old steps and the story')
    }
  }
})
