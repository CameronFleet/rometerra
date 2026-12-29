import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { catalogue } from '../src/map/map.js'
import { journey } from '../src/map/roads.js'
import { distance } from '../src/city/world.js'
import { markObject } from './fixtures/stories/touch.js'
import { runtime } from '../stories/runtime.js'
import { registerStories, registerStory } from '../stories/engine.js'
import { settleOnce } from '../stories/store.js'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { reed, clay } from './fixtures/stories/play.js'
import { createQuestFight, FIGHTS } from '../src/arena/arena.js'
import { heroAt, dice } from './arena-sim.js'

const specs = registerStories([reed, clay])
const raw = s => JSON.stringify(saveFile(s))
function game(s = fresh()) {
  const root = new Group()
  const files = new Map([['tab', raw(s)]])
  const store = { getItem: k => files.get(k) ?? null, setItem: (k, v) => files.set(k, v) }
  const p = { ...reed.places.stall }
  return {
    s, p, files, store, root, mapExtras: [],
    view: { rootAt: () => root, renderer: { domElement: { clientWidth: 390 } } },
    source: () => ({ store, key: 'tab', raw: files.get('tab') }),
    save: () => files.set('tab', raw(s)),
    hud() {}, notify() {}, close() {}, stop() {}, btn: t => t, actions: a => a, display() {},
    travel(to) { Object.assign(p, { x: to.x, z: to.z }); to.arrival() },
  }
}

test('both street contacts, one strip, a played and a skipped scene, object, reload, choice and fees', async () => {
  let host = game()
  const first = host.files.get('tab')
  const coins = host.s.gold
  let r = runtime(host, specs)
  for (const spec of [reed, clay]) {
    assert.equal(r.goal, null)
    const pin = catalogue({ state: host.s, extras: host.mapExtras }).find(e => e.act === 'storyContact ' + spec.id)
    assert.equal(pin.name, spec.actors.maker.name)
    assert.ok(r.contact(spec.id))
    assert.equal(r.line, null)
    assert.ok(r.start(spec.id))
    await r.ready
    if (spec === reed) assert.equal(host.files.get('tab.before-stories'), first)
    assert.deepEqual(r.line, [spec.name, spec.actions[0].goal.text, 'Discuss'])
    r.advance()
    assert.equal(r.line[2], 'Skip')
    assert.ok(r.shot)
    if (spec === reed) {
      r.frame(3)
      assert.equal(r.line[0], 'Lucius')
      r.frame(3)
    } else r.advance()
    await r.ready
    assert.equal(r.shot.fov, 40)
    assert.equal(r.line[2], 'Hint')
    r.advance()
    assert.equal(r.line[2], 'Hint')
    assert.ok(r.said[0] && r.said[1], 'the Journal names the story he follows')
    markObject(r, host.view)
    await r.ready
    const copy = restore(host.files.get('tab'), null)
    assert.equal(copy.receipts.stories.slots[spec.id].data.mark, spec.actions[1].needs.object)
    r.dispose()
    assert.equal(host.root.children.length, 0)
    host = game(copy)
    Object.assign(host.p, spec.places.stall)
    r = runtime(host, specs)
    await r.ready
    assert.equal(r.line[2], 'Colour')
    r.advance()
    r.choice('blue')
    await r.ready
    r.choice('red')
    assert.equal(r.line[2], 'Tell')
    r.advance()
    await r.ready
    assert.equal(r.line[2], 'Leave')
    r.advance()
    assert.equal(host.s.quests['st-' + spec.id].flags.colour, 'blue')
    assert.ok(host.s.quests['st-' + spec.id].done)
  }
  assert.equal(r.goal, null)
  assert.equal(host.s.gold, coins + 7)
  assert.equal(host.s.focus, undefined)
  r.dispose()
})

test('a failed backup refuses the contact without a game save', () => {
  const host = game()
  host.store.setItem = () => {}
  host.save = () => assert.fail('unexpected save')
  const r = runtime(host, specs)
  assert.equal(r.start('reed'), false)
  assert.equal(r.line, null)
  assert.equal(host.s.receipts, undefined)
  r.dispose()
})

test('late imports, retained prompts and a cancelled arena cannot complete the wrong action', async () => {
  let mounts = 0, stale, close, leaving, ended = []
  const spec = registerStory({ ...reed, id: 'guest', files: ['stories/guest/story.js'], world: async () => ({
    mount(ctx) {
      mounts++
      assert.throws(() => { ctx.s.xp.Scribing++ })
      stale = () => ctx.act('ask')
      ctx.prompt('Talk', () => ctx.fight('vault-thief', { onEnd: status => ended.push(status) }))
      return { leave() { leaving = ctx.checkpoint({ abandoned: true }) }, dispose() {} }
    },
  }) })
  const host = game()
  host.startArena = (def, { onEnd }) => { close = onEnd; return () => {} }
  let r = runtime(host, [spec])
  r.start('guest')
  const ready = r.ready
  r.dispose()
  await ready
  assert.equal(mounts, 0)
  r = runtime(host, [spec])
  await r.ready
  r.advance()
  r.dispose()
  close('won')
  assert.deepEqual(ended, ['left'])
  assert.equal(leaving, false)
  assert.deepEqual(host.s.receipts.stories.slots.guest.data, { followed: true })
  assert.ok(stale().stale)
  assert.equal(host.s.quests['st-guest'].at, 0)
})

test('the street arena restarts at the reached threshold, with later moves', () => {
  const def = Object.values(FIGHTS).find(d => d.phases?.[0].moves)
  const q = createQuestFight(def, { centre: { x: 0, z: 0 }, hero: heroAt(20), strike: dice, phase: 1 })
  assert.equal(q.phase, 1)
  assert.deepEqual(q.foes[0].moves, def.phases[0].moves)
  assert.equal(q.foes[0].hp, Math.floor(q.foes[0].max * def.phases[0].at))
})

test('Dignitas is integral, once only and inside the live reader limit', () => {
  const s = fresh()
  for (const dignitas of [-1, 0.5, '2']) assert.equal(settleOnce(s, 'reed:invalid', { dignitas }).paid, false)
  assert.ok(settleOnce(s, 'reed:honour', { dignitas: 1000 }).paid)
  assert.ok(settleOnce(s, 'reed:honour', { dignitas: 1 }).before)
  assert.equal(settleOnce(s, 'clay:extra', { dignitas: 1 }).paid, true)
  assert.equal(restore(raw(s), null).dignitas, 1000)
})

test('a Post exit publishes graduation and the next position together', async () => {
  const spec = registerStory({
    ...reed, id: 'post', files: ['stories/post/story.js'],
    actions: reed.actions.map(a => a.id === 'ask' ? { ...a, exitOpening: true } : a),
    world: async () => ({ mount: () => ({ dispose() {} }) }),
  })
  const host = game({ ...fresh(), intro: 3 })
  let exits = 0
  host.exitOpening = () => { exits++; assert.equal(host.s.intro, undefined) }
  const r = runtime(host, [spec])
  r.start('post')
  await r.ready
  assert.equal(restore(host.files.get('tab'), null).intro, 3)
  r.advance()
  await r.ready
  assert.equal(exits, 1)
  const s = restore(host.files.get('tab'), null)
  assert.equal(s.intro, undefined)
  assert.equal(s.quests['st-post'].at, 10)
  r.dispose()
})

test('only a followed story resumes in either order, even beside the other contact', async () => {
  for (const [here, there] of [[reed, clay], [clay, reed]]) {
    const host = game()
    Object.assign(host.p, here.places.stall)
    const reversed = here === reed ? [...specs].reverse() : specs
    let r = runtime(host, reversed)
    assert.equal(r.line, null)
    assert.ok(r.start(here.id))
    await r.ready
    r.dispose()
    Object.assign(host.p, there.places.stall)
    r = runtime(host, reversed)
    await r.ready
    assert.equal(r.goal.name, here.places.stall.name)
    assert.equal(r.line[2], 'Go')
    host.travel = to => {
      const end = journey(host.p, to).at(-1)
      assert.ok(distance(end, to) > 0 && distance(end, to) <= to.radius)
      Object.assign(host.p, end)
      to.arrival()
    }
    r.advance()
    assert.equal(r.line[2], 'Discuss')
    r.dispose()
  }
})

test('a veteran keeps the old quest, two open stories switch and untrack across reloads', async () => {
  const old = { at: 3, flags: { hide: 'oil' } }
  let host = game({ ...fresh(), focus: 'q:doors', quests: { doors: old } })
  let r = runtime(host, specs)
  const reload = async () => {
    const save = restore(host.files.get('tab'), null)
    assert.equal(save.focus, 'q:doors')
    assert.deepEqual(save.quests.doors, old)
    r.dispose()
    assert.equal(host.mapExtras.length, 0)
    host = game(save)
    r = runtime(host, specs)
    await r.ready
  }
  assert.equal(r.advance(), false)
  assert.equal(r.goal, null)
  assert.equal(host.mapExtras.length, 2)
  host.view.screen = () => [42, 43, 0.5]
  let title
  host.display = (_, text) => { title = text }
  assert.ok(r.tap(42, 43))
  assert.equal(title, reed.name)
  assert.equal(host.s.receipts, undefined)
  assert.ok(r.start('reed'))
  await r.ready
  r.advance()
  r.advance()
  await r.ready
  assert.equal(r.line[2], 'Hint')
  r.pause() // safe tracking preference even on an unsafe step
  await reload()
  assert.equal(r.line, null)
  assert.ok(r.start('reed'))
  await r.ready
  markObject(r, host.view)
  await r.ready
  await reload()
  assert.equal(r.line[2], 'Colour')
  assert.ok(r.contact('clay'))
  assert.ok(r.start('clay'))
  await r.ready
  await reload()
  const { slots } = host.s.receipts.stories
  assert.equal(slots.clay.data.followed, true)
  assert.deepEqual(host.mapExtras.map(pin => pin.act), ['storyContact reed'])
  assert.deepEqual(slots.reed.data, { mark: 'basket' })
  assert.equal(r.line[0], clay.name)
  assert.ok(r.start('reed'))
  await r.ready
  await reload()
  assert.equal(r.line[2], 'Colour')
  assert.equal(host.s.receipts.stories.slots.clay.data.followed, undefined)
  r.pause()
  await reload()
  assert.equal(r.goal, null)
  assert.equal(host.mapExtras.length, 2)
  r.dispose()
})

test('manager route hits the held object and real practice rig, then skips after both fees', async t => {
  const previous = globalThis.window
  globalThis.window = {}
  t.after(() => { if (previous) globalThis.window = previous; else delete globalThis.window })
  for (const story of [reed, clay]) {
    const host = game()
    Object.assign(host.p, story.places.stall)
    const r = runtime(host, specs)
    assert.ok(r.start(story.id))
    await r.ready
    r.advance()
    r.advance()
    await r.ready
    r.frame(.1)
    assert.equal(r.line[2], 'Hint')
    assert.equal(r.presentation, 'hands')
    const start = { ...host.p }
    host.p.x += 12
    r.frame(.1)
    assert.equal(r.presentation, '')
    Object.assign(host.p, start)
    r.frame(.1)
    assert.equal(r.presentation, 'hands')
    assert.equal(window.companionDistances().length, 2)
    markObject(r, host.view)
    assert.equal(r.presentation, 'ring')
    window.trialDefeat = true
    markObject(r, host.view)
    assert.equal(r.presentation, 'retry')
    assert.equal(host.s.quests['st-' + story.id].at, 10)
    r.advance()
    assert.equal(r.presentation, 'ring')
    markObject(r, host.view)
    for (let i = 0; i < 100 && r.ring; i++) r.frame(.1)
    await r.ready
    assert.equal(r.line[2], 'Colour')
    r.advance()
    r.choice('blue')
    await r.ready
    r.advance()
    await r.ready
    const gold = host.s.gold
    assert.ok(r.skipStory(story.id, 4))
    assert.equal(host.s.gold, gold)
    assert.equal(host.s.bag.clay, 1)
    assert.equal(host.s.bag.grain, undefined)
    r.dispose()
  }
})

test('the manager’s street trial begins over a live shop offer', async () => {
  const { marketClay } = await import('./fixtures/stories/play.js')
  const { shopAt } = await import('../src/city/world.js')
  assert.ok(shopAt(marketClay.places.stall)?.item)
})

test('a scene that needs its audience gets a full house, and leaves an ordinary one', async () => {
  const host = game(), log = [], spec = specs.find(q => q.id === 'reed')
  const key = 'reed:stall', places = { ...spec.places, [key]: { ...spec.places[key], house: ['theatre', .7] } }
  host.view.fillSeats = (...a) => log.push(a)
  const r = runtime(host, [{ ...spec, places }])
  assert.deepEqual(log, [])
  assert.ok(r.start('reed'))
  await r.ready
  assert.deepEqual(log, [['theatre', .7]])
  r.dispose()
  assert.deepEqual(log, [['theatre', .7], ['theatre']])
})

test('he walks every metre to the next scene himself: no jump, however far', async () => {
  const spec = { ...specs.find(q => q.id === 'reed'), cuts: { [reed.actions[0].id]: 'A line of its own' } }, host = game(), log = []
  host.travel = to => { log.push(Math.round(distance(host.p, to))); Object.assign(host.p, { x: to.x, z: to.z }); to.arrival() }
  host.cut = async () => assert.fail('a jump')
  const r = runtime(host, [spec])
  assert.ok(r.start(spec.id))
  await r.ready
  Object.assign(host.p, { x: r.goal.x + 300, z: r.goal.z })
  r.frame(.1)
  r.advance()
  assert.deepEqual(log, [300])
  assert.ok(r.atGoal)
  r.dispose()
})

test('a step that is only a way there ends when he gets there on foot, without a button', async () => {
  const [first, ...rest] = reed.actions, { evidence, ...plain } = first
  const spec = registerStory({ ...reed, id: 'way', files: ['stories/way/story.js'], actions: [{ ...plain, type: 'reach' }, ...rest],
    world: async () => ({ mount: () => ({ dispose() {} }) }) }), host = game()
  const r = runtime(host, [spec])
  assert.ok(r.start(spec.id))
  await r.ready
  const at = { ...r.goal }, was = r.line[1]
  Object.assign(host.p, { x: at.x + 40, z: at.z })
  r.frame(.1)
  assert.ok(!r.atGoal)
  Object.assign(host.p, { x: at.x + 1, z: at.z })
  r.frame(.1)
  for (let i = 0; i < 9; i++) await new Promise(done => setImmediate(done))
  assert.notEqual(r.line?.[1], was)
  r.dispose()
})
