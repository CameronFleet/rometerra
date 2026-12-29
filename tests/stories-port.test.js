import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { markObject } from './fixtures/stories/touch.js'
import { runtime } from '../stories/runtime.js'
import { registerStories } from '../stories/engine.js'
import { doorsSave } from './m2-doors-fixture.js'
import { quayReed, harbourClay } from './fixtures/stories/play.js'
import { saveFile } from '../src/map/mapsave.js'
import { restore } from '../src/game/game.js'
import { catalogue, chartOf } from '../src/map/map.js'
import { regionOf, regions } from '../src/map/regions.js'
import { leg, QUAYS, canRide } from '../src/ostia/barge.js'
import { journey } from '../src/map/roads.js'
import { distance } from '../src/city/world.js'

let last
const specs = registerStories([{ ...quayReed, world: async () => {
  const { mount } = await quayReed.world()
  return { mount(ctx) { last = ctx; return mount(ctx) } }
} }, harbourClay])

test('Rome and Ostia share a goal, never a live scene or a stale crossing callback', async () => {
  const start = quayReed.places.stall
  const port = quayReed.places.landing
  const rome = new Group(), ostia = new Group()
  const p = { ...start }
  const s = doorsSave({ x: p.x, z: p.z })
  assert.ok(canRide(s))
  assert.equal(regionOf(start), null)
  assert.equal(regionOf(port), regions.ostia)
  const files = new Map()
  const store = { getItem: k => files.get(k) ?? null, setItem: (k,v) => files.set(k,v) }
  let destination, crossing = false
  const host = {
    s, p, mapExtras: [], view: { region: null, rootAt: () => host.view.region ? ostia : rome },
    save: () => files.set('save', JSON.stringify(saveFile({ ...s, x:p.x, z:p.z }))),
    source: () => ({ store, key: 'save' }), crossing: () => crossing,
    travel(to) { destination = to },
    close() {}, stop() {}, hud() {}, notify() {}, display() {}, btn() {}, actions() {},
  }
  host.save()
  const r = runtime(host, specs)
  const pins = () => catalogue({ chart: chartOf(p), state:s, extras:host.mapExtras }).filter(e => e.key.startsWith('extra:story:'))
  async function sail(to) {
    crossing = true
    r.depart()
    assert.equal(rome.children.length + ostia.children.length, 0)
    r.arrive()
    assert.equal(r.goal, null)
    Object.assign(p, { x:QUAYS[to].x, z:QUAYS[to].z })
    host.view.region = regionOf(p)
    crossing = false
    r.arrive()
    await r.ready
    assert.equal(rome.children.length + ostia.children.length, 1)
  }
  assert.equal(pins()[0].act, 'storyContact reed')
  assert.ok(r.start('reed'))
  await r.ready
  assert.equal(last.floor(port.x,port.z), null)
  r.advance()
  assert.ok(r.shot)
  await sail('ostia') // leaving while the dialogue was playing
  assert.equal(r.shot, null)
  assert.equal(leg(p,r.goal).id,'barge-ostia')
  assert.equal(pins()[0].act,'storyContact clay')
  assert.equal(last.hero.at(start.x,start.z), false)
  assert.ok(last.act('ask').stale)
  assert.equal(s.quests['st-reed'].at, 0)
  await sail('rome')
  Object.assign(p, start)
  r.advance()
  r.advance()
  assert.equal(s.quests['st-reed'].at, 10)
  assert.equal(r.line[2],'Go')
  assert.equal(leg(p,r.goal).id,'barge-rome')
  r.advance()
  assert.equal(destination.name, port.name)
  await sail('ostia')
  const path = journey(p,destination)
  assert.ok(path)
  Object.assign(p,path.at(-1))
  destination.arrival()
  assert.equal(leg(p,r.goal), null)
  assert.equal(r.line[2], 'Hint')
  assert.ok(last.scene.parent && last.scene.children.length)
  assert.ok(Number.isFinite(last.floor(port.x,port.z)))
  r.frame(.1)
  markObject(r, host.view)
  await r.ready
  const before = restore(files.get('save'), null)
  assert.equal(before.receipts.stories.slots.reed.data.mark, 'basket')
  const held = last
  await sail('rome')
  assert.equal(held.scene.parent,null)
  assert.ok(held.act('colour',{choice:'red'}).stale)
  assert.equal(r.line[2], 'Go')
  await sail('ostia')
  Object.assign(p, port)
  assert.equal(r.line[2],'Colour')
  assert.deepEqual(last.data,{mark:'basket'})
  r.advance()
  r.choice('blue')
  await r.ready
  r.advance()
  await r.ready
  r.advance()
  assert.ok(s.quests['st-reed'].done)
  assert.equal(r.line,null)
  assert.ok(r.contact('clay'))
  const walk = journey(p,destination)
  assert.ok(walk)
  Object.assign(p,walk.at(-1))
  assert.ok(distance(p,harbourClay.places.stall) <= 3)
  destination.arrival()
  assert.ok(r.start('clay'))
  await r.ready
  assert.equal(r.line[2],'Discuss')
  r.dispose()
  assert.equal(ostia.children.length,0)
  assert.equal(host.mapExtras.length,0)
})
