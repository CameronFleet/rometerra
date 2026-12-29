import test from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { Group } from 'three'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { regions } from '../src/map/regions.js'
import { runtime } from '../stories/runtime.js'
import { follow, registerStory, skip } from '../stories/engine.js'
import { reed } from './fixtures/stories/play.js'

const spec = registerStory({ ...reed, revisit: { place: 'stall', load: () => load() } })
let load
const flush = () => new Promise(resolve => setImmediate(resolve))
const home = reed.places.stall
function host() {
  const s = fresh(), root = new Group()
  assert.ok(follow(s, 'reed', { key: 'tab', raw: null }))
  assert.ok(skip(s, 'reed', 0).ok)
  return { root, s, p: { ...home }, view: { rootAt: () => root, floor: () => 2 },
    save() {}, hud() {}, close() {}, notify() {} }
}

test('a finished street returns once per visit, and waits through fights, travel and a reloaded replay', async () => {
  const h = host(), switches = { reed: true }
  const before = structuredClone(h.s)
  let count = 0, gone = 0, ctx, fighting = false
  h.inFight = () => fighting
  load = async () => ({ revisit(c) {
    ctx = c
    count++
    return { dispose() { gone++ } }
  } })
  h.p.x += 17
  let city = runtime(h, [spec], switches)
  const walk = async d => {
    h.p.x = home.x + d
    city.frame(.1)
    city.frame(.1)
    await flush()
  }
  await walk(17)
  assert.equal(count, 0)
  for (let i = 1; i <= 20; i++) {
    await walk(16)
    await walk(23)
    assert.equal(count, i)
    assert.equal(ctx.scene.parent.parent, h.root)
    assert.equal(ctx.floor(home.x, home.z), 2)
    assert.ok(Object.isFrozen(ctx.s.quests['st-reed']))
    await walk(24)
    assert.equal(gone, i)
    assert.equal(ctx.scene.parent, null)
  }
  await walk(0)
  fighting = true
  await walk(0)
  assert.equal(gone, 21)
  fighting = false
  await walk(0)
  switches.reed = false
  await walk(0)
  assert.equal(gone, 22)
  switches.reed = true
  await walk(0)
  city.depart()
  assert.equal(gone, 23)
  h.view.region = regions.ostia
  city.arrive()
  await walk(0)
  assert.equal(count, 23)
  city.depart()
  h.view.region = null
  city.arrive()
  await flush()
  assert.equal(count, 24)
  assert.deepEqual(h.s, before)
  assert.ok(city.replayStory('reed', h.s.receipts.stories.slots.reed.token))
  assert.equal(gone, 24)
  await city.ready
  city.dispose()
  const reload = () => {
    h.s = restore(JSON.stringify(saveFile(h.s)), null)
    return runtime(h, [spec], switches)
  }
  city = reload()
  await city.ready
  await walk(0)
  assert.ok(city.goal)
  assert.equal(count, 24)
  city.pause()
  await walk(0)
  assert.equal(count, 25)
  city.dispose()
  city = reload()
  await walk(0)
  assert.equal(count, 26)
  city.dispose()
  assert.equal(gone, count)
  assert.equal(h.root.children.length, 0)
})

test('late imports and failed scenery stay out of the city loop', async t => {
  const h = host()
  const errors = t.mock.method(console, 'warn', () => {})
  let resolve, mounts = 0
  load = () => new Promise(done => { resolve = done })
  const city = runtime(h, [spec])
  city.depart()
  resolve({ revisit() { mounts++ } })
  await flush()
  assert.equal(mounts, 0)
  for (const issue of ['load', 'mount', 'dispose']) {
    load = async () => {
      if (issue === 'load') throw Error(issue)
      return { revisit() {
        if (issue === 'mount') throw Error(issue)
        return { dispose() { throw Error(issue) } }
      } }
    }
    city.arrive()
    for (let n = 0; n < 5; n++) {
      city.frame(.05)
      await flush()
    }
    city.depart()
  }
  assert.deepEqual(errors.mock.calls.map(c => c.arguments[0].message), ['load', 'mount', 'dispose'])
  city.dispose()
})

test('the real changing room returns with the recorded list, without touching the old errand',
  { skip: !process.env.BATHS_GAME }, async () => {
    const { story } = await import(pathToFileURL(resolve(process.env.BATHS_GAME, 'stories/baths/story.js')))
    const world = await story.world()
    const baths = registerStory({ ...story, revisit: { place: 'pegs', load: () => world } })
    for (const step of [4, 5]) {
      const h = host()
      h.s = fresh()
      h.s.bath.step = step
      assert.ok(follow(h.s, 'baths', { key: 'tab', raw: null }))
      const before = structuredClone(h.s)
      h.p = { ...story.places.pegs }
      const city = runtime(h, [baths])
      await flush()
      assert.ok(h.root.getObjectByName('fuller'))
      h.p.x += 25
      city.frame(.1)
      assert.equal(h.root.getObjectByName('fuller'), undefined)
      city.dispose()
      assert.deepEqual(h.s, before)
    }
  })
