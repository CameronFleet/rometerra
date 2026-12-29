import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { newJourney } from '../src/game/tutorial.js'
import { saveFile } from '../src/map/mapsave.js'
import { restore } from '../src/game/game.js'
import { walkable, venues } from '../src/city/world.js'
import { runtime } from '../stories/runtime.js'
import { on } from '../stories/switch.js'
import { playable } from '../stories/old.js'
import { registerStories, begin, act, current } from '../stories/engine.js'
import { actions } from '../stories/post/rules.js'
import { script } from '../stories/post/street.js'

const only = { ...Object.fromEntries(Object.keys(on).map(k => [k, false])), post: true }
const specs = await playable(only)
const stories = registerStories(specs)
const source = { key: 'tab', raw: null }
const reload = s => restore(JSON.stringify(saveFile(s)))
const fresh = () => {
  const s = newJourney()
  assert.ok(begin(s, 'post', source))
  assert.ok(s.receipts.stories.slots.post)
  return s
}
// What the old stage hands the engine for each step.
const evidence = a => ({ worked: true, ...(a.id === 'snatch' && { status: 'won', phase: 1, dodged: true, checkpoint: { post: { hurt: true, ate: false } } }),
  ...(a.options && { choice: a.options[0] }) })
function upTo(at, pick = 0) {
  const s = fresh()
  for (let a; (a = current(s, 'post')) && a.at < at;) {
    const proof = evidence(a)
    if (a.options) proof.choice = a.options[a.id === 'meal' ? 1 : pick]
    const r = act(s, 'post', a.id, s.receipts.stories.slots.post.token, proof)
    assert.ok(r.ok, a.id)
  }
  return s
}

async function play(s, { choice = 0, win = true, stop = Infinity } = {}) {
  const root = new Group(), p = { x: s.x ?? 9, z: s.z ?? 9 }, notes = [], said = [], seen = []
  const ended = []
  let ask = null, asked = null, fights = 0, held = 0, runs
  const host = {
    s, p, hud() {}, save() {}, close() {}, stop() {}, sound() {}, display() {}, btn: () => '', actions: () => '',
    notify: text => notes.push(text), source: () => source,
    travel(to) { p.x = to.x; p.z = to.z; to.arrival?.() },
    speech(rows, { buttons, done }) { said.push(...rows); asked = buttons; ask = done; runs.asks(done) },
    finale: (spec, paid) => { ended.push(paid) },
    work({ done }) { seen.push('work'); done() },
    startArena(def, o) {
      fights++
      assert.equal(def.foes.length, 1)
      assert.equal(o.spots.length, 1)
      queueMicrotask(() => o.onEnd(win || fights > 1 ? 'won' : 'lost', {}, { foes: [{ x: p.x + 1, z: p.z, yaw: 0 }], stats: { taken: 1 }, phase: 0 }))
      return () => {}
    },
    view: { faces: 0, rootAt: () => root, renderer: { domElement: { clientWidth: 390 } }, screen: () => [0, 0, 2],
      storyClearing: () => held++, storyCast() {} },
  }
  runs = runtime(host, stories, only)
  if (!runs.goal) assert.ok(runs.start('post', true))
  let turns = 0
  while (current(s, 'post') && current(s, 'post').at < stop) {
    assert.ok(turns++ < 120, 'stuck at ' + current(s, 'post')?.id + ' ' + notes.at(-1))
    for (let i = 0; i < 20; i++) runs.people(.05)
    runs.frame(.05)
    // The bars, the stick and the camera are the city's at every moment.
    assert.equal(runs.presentation, '')
    assert.equal(runs.shot, null)
    assert.equal(runs.filming, false)
    assert.equal(runs.holdNotices, false)
    assert.ok(runs.goal && Number.isFinite(runs.goal.x), 'a place to go')
    assert.ok(runs.line[1])
    seen.push(runs.line[1])
    runs.advance()
    await new Promise(r => setTimeout(r))
    for (let n = 0; ask && n < 5; n++) {
      const key = asked[Math.min(choice, asked.length - 1)][1]
      ask = null
      runs.choice(key)
      await new Promise(r => setTimeout(r))
    }
  }
  assert.equal(held, 0)
  return { s, ended, runs, notes, said, seen, fights, p }
}

test('the whole story can be played in the street, with either answer, and pays the same', async () => {
  for (const choice of [0, 1]) {
    const { s, seen, fights, runs, ended } = await play(fresh(), { choice })
    assert.deepEqual([ended.length, ended[0].gold, ended[0].xp.Streetwise], [1, 10, 154]) // the page of the finished quest
    assert.ok(s.quests['st-post'].done)
    assert.equal(s.intro, undefined)
    assert.equal(fights, 1)
    assert.equal(s.receipts.stories.paid['post:wage'], 1)
    assert.equal(s.receipts.stories.paid['post:light'], choice ? undefined : 1)
    assert.ok(new Set(seen).size <= 19, 'few things to do: ' + new Set(seen).size)
    runs.dispose()
  }
})

test('a save from the old stage goes on in the street at every step, and one from the street on the old stage', async () => {
  for (const a of actions) for (const pick of [0, 1]) {
    const old = reload(upTo(a.at, pick)), at = current(old, 'post').at
    assert.equal(at, a.at)
    const paid = { ...old.receipts.stories.paid }
    const { s, runs } = await play(old, { choice: pick })
    assert.ok(s.quests['st-post'].done, 'from ' + a.id)
    for (const k of Object.keys(paid)) assert.equal(s.receipts.stories.paid[k], 1)
    assert.equal(s.receipts.stories.paid['post:wage'], 1)
    runs.dispose()
  }
  // The other way: whatever the street leaves in the save is a step the old stage knows, with the same evidence still good for it.
  for (const beat of script.beats) {
    const at = actions.find(a => a.id === beat.steps[0]).at
    const { s, runs } = await play(fresh(), { stop: at + 1 })
    runs.dispose()
    const back = reload(s)
    for (let a; (a = current(back, 'post'));) {
      const proof = evidence(a)
      if (a.id === 'meal') proof.choice = 'save'
      assert.ok(act(back, 'post', a.id, back.receipts.stories.slots.post.token, proof).ok, beat.steps[0] + ' → ' + a.id)
    }
    assert.ok(back.quests['st-post'].done)
  }
})

test('it does not matter where he begins: at the Porta Fontinalis the pin leads him to the Forum and nothing starts before', async () => {
  const s = fresh()
  Object.assign(s, { x: -110, z: -200 })
  const { notes, runs } = await play(s, { stop: 0 })
  assert.deepEqual(notes, [])
  runs.dispose()
  assert.ok((await play(s)).s.quests['st-post'].done)
})

test('losing puts him back just before the fight and keeps everything', async () => {
  const { s, fights, notes } = await play(fresh(), { win: false })
  assert.equal(fights, 2)
  assert.ok(notes.some(n => n.includes('Get your breath back')))
  assert.ok(s.quests['st-post'].done)
})

test('every step has one place in the street, and everybody stands on open ground', () => {
  const steps = script.beats.flatMap(b => b.steps)
  assert.deepEqual(steps, actions.map(a => a.id))
  const stand = []
  for (const q of Object.values(script.people)) if (!q.city) for (const at of [0, 100, 200, 300, 320]) for (const witness of ['heir', 'keeper']) {
    const spot = q.stays(at, { witness })
    if (spot && typeof spot === 'object') stand.push(spot)
  }
  for (const { at } of Object.values(script.things)) stand.push(at)
  for (const { x, z } of [script.start, ...stand]) assert.ok(walkable(Math.round(x), Math.round(z)), x + ',' + z)
  // Inside the baths and the basilica, not at the door.
  const { lamp } = script.things
  assert.ok(lamp.at.z < venues.baths.door - 5)
})

test('what he carries follows the step, also in a save from the middle, and is used on what it is for', async () => {
  const names = s => Object.keys(script.items).filter(k => { const q = script.items[k], at = current(s, 'post').at; return at >= q.from && at < q.until })
  for (const a of actions) {
    const { runs, s } = await play(reload(upTo(a.at)), { stop: 0 })
    assert.deepEqual(runs.items.map(q => q.key), names(s), a.id)
    runs.dispose()
  }
  // The jug in his hand at the fountain; the letter does nothing there and nothing is lost by trying.
  const { runs, s, p, notes } = await play(reload(upTo(90)), { stop: 0 })
  Object.assign(p, { x: -6, z: 4 })
  assert.equal(runs.hold('letter'), 'letter')
  runs.advance()
  assert.match(notes.at(-1), /Not the letter/)
  assert.equal(current(s, 'post').id, 'jug')
  assert.equal(runs.hold('jug'), 'jug')
  runs.advance()
  assert.equal(current(s, 'post').id, 'wheat')
  // The city's own work at the place of the step counts; anywhere else it doesn't.
  assert.equal(runs.did({ x: 40, z: 40 }), false)
  assert.equal(runs.did(script.things.field.at), true)
  assert.equal(current(s, 'post').id, 'bake')
  runs.dispose()
})
