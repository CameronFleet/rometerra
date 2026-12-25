// Point SATURN_ON and SATURN_OFF at the two b/<build> folders of the same release.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { SATURN_ON, SATURN_OFF } = process.env
const old = ['open-door', 'doors', 'lepidus']
async function build(dir, enabled) {
  const file = path => pathToFileURL(resolve(dir, path)), load = path => import(file(path))
  assert.equal((await load('stories/switch.js')).on.saturn, enabled)
  for (const name of ['story', 'world']) assert.equal(existsSync(file('stories/saturn/' + name + '.js')), enabled)
  assert.ok(existsSync(file('stories/saturn/wages.js')))
  const [game, { saveFile }, bridge, quests] = await Promise.all(['game.js', 'mapsave.js', 'stories/old.js', 'quests.js'].map(load))
  return { ...game, load, bridge, quests, write: s => JSON.stringify(saveFile(s)),
    async read(raw) {
      const s = game.restore(raw, null)
      assert.ok(s)
      if (s.receipts?.stories) await bridge.prepare(s)
      return s
    } }
}
const wealth = (kit, s) => ({ gold: s.gold, xp: { ...s.xp }, dignitas: kit.quests.dignitas(s), rings: s.kit.owned.filter(k => k === 'scribaring').length })

test('packaged Dust at Saturn on → off → on: old, unfinished and finished saves', { skip: !SATURN_ON && !SATURN_OFF }, async () => {
  const on = await build(SATURN_ON, true), off = await build(SATURN_OFF, false)
  const engine = await on.load('stories/engine.js'), { act, begin, checkpoint, current, follow, playing, replay } = engine
  engine.registerStories(await on.bridge.playable((await on.load('stories/switch.js')).on))
  const { progress, current: gesture } = await on.load('stories/saturn/story.js')
  const { contact } = await on.load('stories/saturn/hands.js'), { dustLine } = await on.load('stories/saturn/rules.js')
  const token = s => s.receipts.stories.slots.saturn.token
  const step = s => {
    const a = current(s, 'saturn'), { flags } = progress(playing(s, 'saturn'))
    let evidence
    if (a.type === 'fight') evidence = { status: 'won' }
    else if (a.id === 'rack' || a.id === 'dust') {
      const dust = a.id === 'dust', [x, y] = dustLine.at(-1)
      assert.ok(checkpoint(s, 'saturn', { rails: { bars: 31, sacks: 31, gaps: dust ? 3 : 1, trace: dust ? dustLine.length - 1 : 0 } }))
      evidence = { last: dust ? { type: 'touch', x, y } : { type: 'point', kind: 'sacks', row: 4, slot: 4 } }
    } else if (a.id === 'aquila' && flags.aquila) evidence = { choice: flags.aquila, filed: true }
    else {
      const touches = []
      let hand
      while (!(hand = contact(a, flags, touches)).complete) touches.push(hand.next[0])
      evidence = { touches, choice: hand.choice, seconds: 3 }
    }
    assert.ok(act(s, 'saturn', a.id, token(s), evidence).ok, a.id)
  }
  const fresh = async () => {
    // Everything else is done and every skill is ready, so only these three quests are open.
    const s = on.fresh(), { quests: all } = await on.load('quests/index.js'), { xpFor } = await on.load('xp.js')
    delete s.intro
    s.quests = Object.fromEntries(Object.keys(all).filter(id => !old.includes(id)).map(id => [id, { at: all[id].steps.length, done: true }]))
    for (const k in s.xp) s.xp[k] = xpFor(60)
    s.dignitas = 9
    s.flags = { 'rubicon-news': true, tribunes: 'told', gang: 'oratory', 'opening-end': true }
    return on.read(on.write(s))
  }
  // Every old quest through to its end, one ordinary step at a time.
  const finishOld = s => {
    for (const id of old) {
      if (!s.quests[id]) assert.ok(off.quests.start(s, id), 'cannot start ' + id + ' ' + JSON.stringify(off.quests.missing?.(s, off.quests.registry?.[id] ?? {}) ?? ''))
      for (let i = 0; !s.quests[id].done; i++) {
        assert.ok(i < 40, 'stuck in ' + id + ' at ' + s.quests[id].at)
        const a = off.quests.current(s, id)
        assert.ok(off.quests.advance(s, id, { status: 'won', choice: a.options?.[0].id, flags: { place: 'decrees' } }).ok, id + ' ' + a.id)
      }
    }
  }
  const legacy = await fresh(), start = wealth(on, legacy)
  finishOld(legacy)
  const full = wealth(off, legacy)
  assert.equal(full.gold, start.gold + 560)
  assert.equal(full.rings, 1)

  // Leave after 0, 1, 2 … actions, or after the last one (with a replay running).
  let ended = false
  for (let n = 0; !ended; n++) {
    let s = await fresh()
    assert.ok(begin(s, 'saturn'))
    assert.ok(follow(s, 'saturn'))
    for (let i = 0; i < n && current(s, 'saturn'); i++) step(s)
    ended = !current(s, 'saturn')
    if (ended) assert.ok(replay(s, 'saturn', token(s)))
    const kept = wealth(on, s), live = await off.read(off.write(await off.read(on.write(s))))
    assert.deepEqual(wealth(off, live), kept, 'lost on switching off after ' + n)
    assert.deepEqual(live.receipts.stories.paid, s.receipts.stories.paid)
    // Straight back on: the story goes on where it was.
    const back = await on.read(off.write(live))
    assert.deepEqual(wealth(on, back), kept)
    if (!ended) {
      assert.ok(follow(back, 'saturn'))
      assert.equal(current(back, 'saturn').id, current(s, 'saturn').id)
      while (current(back, 'saturn')) step(back)
    }
    assert.deepEqual(wealth(on, back), full, 'story pay after ' + n)
    // Or the old quests are played to the end while it is off, then it comes back.
    finishOld(live)
    assert.deepEqual(wealth(off, live), full, 'old pay after ' + n)
    const again = await on.read(off.write(live))
    follow(again, 'saturn')
    while (current(again, 'saturn')) step(again)
    assert.deepEqual(wealth(on, again), full, 'both after ' + n)
  }
  // A save that finished all three before the story existed.
  const done = await on.read(off.write(legacy))
  follow(done, 'saturn')
  while (current(done, 'saturn')) step(done)
  assert.deepEqual(wealth(on, done), full)
  const home = await off.read(on.write(done))
  assert.deepEqual(wealth(off, home), full)
  for (const id of old) assert.ok(home.quests[id].done)
})
