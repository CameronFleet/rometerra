import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { newJourney } from '../src/game/tutorial.js'
import { convert } from '../stories/post/convert.js'
import { act, current } from '../stories/post/rules.js'
import { mount, localWorld } from '../stories/post/world.js'
import { places } from '../stories/post/places.js'
import { bout, sidestep } from '../stories/post/fights/first.js'
import { seeded } from '../src/arena/foes.js'
import { story } from '../stories/post/story.js'
import { registerStory, begin, act as perform } from '../stories/engine.js'
import { registered } from '../stories/index.js'

if (!registered.some(q => q.id === 'post')) registerStory(story) // (the switch registers it by itself)
function host(at, extra = {}) {
  const prompts = [], attempts = [], lines = []
  const data = { ...convert(), at, flags: { witness: 'heir', hurt: true } }
  const ctx = {
    scene: new T.Group(), places, floor: () => 0, camera: { hold() {}, release() {} },
    hero: { ...places[current(data).goal.place] }, s: newJourney(), data, sound() {},
    clearing() { return () => {} },
    ui({ actions, who, line }) {
      if (line) lines.push([who, line])
      for (const [label, fn] of actions) prompts.push({ label, fn })
    },
    prompt(label, fn) { prompts.push({ label, fn }) }, say(who, text) { lines.push([who,text]) },
    act(id, evidence) {
      attempts.push([id,evidence])
      return { ok: false, stale: true }
    },
    ...extra,
  }
  const world = ctx.s.quests['st-post'] ? mount(ctx) : localWorld(ctx)
  const tick = (n = 120) => { for (let i = 0; i < n; i++) world.tick(.05) }
  const pick = name => {
    const object = ctx.scene.getObjectByName('touch:' + name)
    assert.ok(object, name)
    world.tap({ object })
    tick()
  }
  const press = () => prompts.at(-1).fn()
  return { ctx, world, tick, pick, press, attempts, prompts, lines }
}
const won = { dodged: true, phase: 1, hurt: true }

test('J3 · a refused snatch retains a live retry without a second payout', () => {
  let end
  const h = host(10, { fight(def, opts) { end = opts.onEnd } })
  end('won', won)
  assert.equal(h.attempts.length, 1)
  assert.ok(h.prompts.length)
  h.press()
  assert.equal(h.attempts.length, 2)
  h.world.dispose()
  h.press()
  assert.equal(h.attempts.length, 2)
})
test('J3 · a stale last line can be retried once per touch', () => {
  const h = host(30)
  h.pick('Talk to Flavia')
  for (let i = 0; i < 3; i++) h.press()
  assert.equal(h.attempts.length, 1)
  h.press()
  assert.equal(h.attempts.length, 2)
  h.world.dispose()
})
test('J4, J7 · strict safe checkpoints retain runner, dodge and bread on leaving', () => {
  let saved
  const h = host(10, {
    fight: (_, opts) => {
      const b = bout(newJourney(), { ...opts, random: seeded(1) })
      return { b, tick: dt => b.tick(dt * 1000), leave: b.leave }
    },
    checkpoint(data) {
      if (!current(h.ctx.data).safe || 'at' in data) return false
      saved = structuredClone(data)
      return true
    },
  })
  const b = h.world.combat
  let seen
  for (let i = 0; i < 1600 && !b.phase && !b.outcome; i++) {
    const t = b.foe.tele
    if (!t && b.q.you.fight < 0) b.tap()
    if (t && t !== seen && b.q.t - t.start > 430) {
      if (seen) b.tap(sidestep(b))
      seen = t
    }
    if (b.hungry) b.eat()
    h.tick(1)
  }
  assert.ok(b.phase && b.dodged && b.ate)
  assert.equal(saved?.retry?.phase, 1)
  h.world.leave()
  const again = bout(h.ctx.s, saved.retry)
  assert.equal(again.phase, 1)
  assert.equal(again.dodged, true)
  assert.equal(again.ate, true)
})
test('J5 · a one-man arena victory is insufficient at every boundary', () => {
  let end
  const h = host(10, { fight(def, opts) { end = opts.onEnd } })
  end('won')
  assert.equal(h.attempts.length, 0)
  h.world.dispose()
  const s = { ...newJourney(), intro: 3 }
  assert.ok(begin(s, 'post'))
  for (const extra of [{}, { phase: 1 }, { dodged: true }]) {
    const e = { worked: true, status: 'won', result: 'won', ...extra }
    assert.equal(act(convert(s), 'snatch', e).ok, false)
    assert.equal(perform(s, 'post', 'snatch', 0, e).ok, false)
  }
  assert.ok(perform(s, 'post', 'snatch', 0, { worked: true, status: 'won', ...won }).ok)
})
for (const [at, choices, lines] of [
  [40, { Bread: 'eat', Bag: 'save' }, 0],
  [180, { Prima: 'heir', Keeper: 'keeper' }, 2],
  [270, { Lamp: 'light', Boys: 'pass' }, 1],
  [300, { Nysa: 'speak', Seal: 'show' }, 0],
]) test('J6 · either world choice with one host prompt at ' + at, () => {
  for (const [target, choice] of Object.entries(choices)) {
    const h = host(at)
    for (let i = 0; i < lines; i++) h.press()
    h.pick(target)
    if (at === 300) h.pick('Draw back the bolt')
    if (at === 40) h.press()
    assert.equal(h.attempts[0]?.[1].choice, choice)
    h.world.dispose()
  }
})

test('J2 · each published pin leads to the actual interaction without Go', () => {
  for (const [at, site] of [[70,'rostra'], [100,'water'], [250,'loom']]) {
    const h = host(at)
    assert.equal(current(h.ctx.data).goal.place, site)
    const targets = []
    h.ctx.scene.traverseVisible(o => { if (o.name.startsWith('touch:')) targets.push(o) })
    assert.ok(targets.length)
    h.world.dispose()
  }
})
test('J9 · a named Bathkeeper has the mark and opens both doors', () => {
  const save = { intro: 11, quests: { prologue: { at: 2, flags: { witness: 'Bathkeeper' } } } }
  const data = convert(save)
  assert.equal(save.quests.prologue.flags.witness, 'Bathkeeper')
  let speaker
  const h = host(310, { data: { ...data, at: 310 }, play(film) { speaker = film.lines[0].who } })
  assert.equal(speaker, 'Bathkeeper')
  h.world.dispose()
})
test('J11 · a void play handle owns the scene and Mettius until the single end', () => {
  const plays = []
  const h = host(310, { play(scene, opts) { plays.push({ scene, ...opts }) } })
  plays[0].scene.run(h.ctx, 10)
  const rider = h.ctx.scene.getObjectByName('mettius')
  h.tick(1)
  assert.ok(rider.visible)
  Object.assign(h.ctx.hero, places.capitol)
  h.tick()
  Object.assign(h.ctx.hero, places.quay)
  h.tick()
  assert.equal(plays.length, 1)
  plays[0].onEnd()
  plays[0].onEnd()
  assert.equal(h.attempts.length, 1)
  h.world.dispose()
})

test('J12 · a retained Begin cannot revive a retired preview', async () => {
  const { theatre, preview } = await import('../stories/post/stage.js')
  let view
  const ctx = theatre(390, 844, v => { view = v })
  const p = preview(ctx)
  ctx.act('skip')
  ctx.complete()
  view.actions[1][1]()
  const begin = view.actions[0][1]
  p.dispose()
  const count = ctx.scene.children.length
  begin()
  assert.ok(ctx.data.done)
  assert.equal(ctx.scene.children.length, count)
})

test('a city gesture commits before the first word of the closing scene', () => {
  const s = newJourney()
  s.quests['st-post'] = { at: 0 }
  const order = []
  let shot
  const h = host(30, {
    s, hero: story.places.forum,
    commit(id, proof, after) {
      assert.equal(proof.worked, true)
      order.push(id)
      shot = after
      return { ok: true }
    },
  })
  h.tick(1)
  h.pick('Talk to Flavia')
  assert.deepEqual(order, ['letter'])
  assert.ok(shot.lines.length === 3 && shot.seconds > 6)
  for (const line of shot.lines) {
    shot.run(h.ctx, line.at)
    order.push(line.who)
  }
  assert.deepEqual(order, ['letter', 'Flavia', 'Lucius', 'Flavia'])
  h.world.dispose()
})

test('a refused commit retries the same gesture and closing lines together', () => {
  const s = newJourney()
  s.quests['st-post'] = { at: 0 }
  const attempts = []
  const h = host(30, { s, hero: story.places.forum, commit(id, proof, shot) {
    attempts.push([id, proof, shot])
    return { ok: attempts.length === 2 }
  } })
  h.tick(1)
  h.pick('Talk to Flavia')
  assert.equal(h.prompts.at(-1).label, 'Retry')
  h.press()
  assert.equal(attempts.length, 2)
  assert.deepEqual(attempts[1], attempts[0])
  assert.equal(attempts[1][2].lines.length, 3)
  h.world.dispose()
})
