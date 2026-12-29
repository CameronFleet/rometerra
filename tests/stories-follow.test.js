import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { person } from '../art.js'
import { companions } from '../stories/follow.js'
import { runtime } from '../stories/runtime.js'
import { registerStory } from '../stories/engine.js'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { stairs, pointOn, slopeAt } from '../src/terrain/stairs.js'
import { nearest, distance, route } from '../src/city/world.js'
import { reed } from './fixtures/stories/play.js'

function walk(group, hero, from, to, frames) {
  for (let i = 1; i <= frames; i++) {
    hero.x = from.x + (to.x - from.x) * i / frames
    hero.z = from.z + (to.z - from.z) * i / frames
    group.tick(.05)
  }
}

test('two companions file around the actual corner, wait, catch up, change floors and stop', () => {
  const hero = { x: 0, z: 0, yaw: -Math.PI / 2 }
  let floorY = 0
  const floor = (x, z) => x < 4.99 && z > .01 ? null : floorY + Math.max(0, z * .4)
  const ctx = { hero, scene: new Group(), floor }
  const group = companions(ctx)
  const a = new Group(), b = new Group()
  const stop = group.follow(a, { gap: 1 })
  group.follow(b, { gap: 1 })
  assert.ok(distance(a.position, b.position) > 1)
  walk(group, hero, { x: 0, z: 0 }, { x: 5, z: 0 }, 12)
  for (let i = 1; i <= 20; i++) {
    hero.z = i * .25
    group.tick(.05)
    for (const { position: p } of [a, b]) {
      assert.ok(p.x === 5 || Math.abs(p.z) < .001)
      assert.equal(p.y, floor(p.x, p.z))
    }
  }
  for (let i = 0; i < 20; i++) group.tick(.05)
  assert.ok(Math.abs(a.position.z - 4) < .001)
  assert.ok(Math.abs(b.position.z - 2.75) < .001)
  const at = a.position.clone()
  group.tick(.2)
  assert.deepEqual(a.position, at)
  floorY = 8
  group.tick(.05)
  assert.ok(a.position.y >= 8)
  hero.x = 200
  group.tick(.05)
  assert.ok(distance(a.position, hero) <= 1.01)
  assert.ok(distance(b.position, hero) <= 2.26)
  stop()
  const left = a.position.clone()
  hero.x = 210
  group.tick(.05)
  assert.deepEqual(a.position, left)
  assert.ok(distance(b.position, hero) < 3)
})

test('parent transforms, following a person and a whole flight of the city stairs', () => {
  const hero = { x: 0, z: 0 }
  const floor = (x, z) => slopeAt(x, z)?.y ?? 0
  const parent = new Group()
  parent.position.set(12, 3, 8)
  parent.rotation.y = .36
  const group = companions({ hero, scene: parent, floor })
  const a = { g: new Group() }, b = new Group()
  group.follow(a, { gap: 1 })
  group.follow(b, { of: a, gap: 1 })
  const stair = stairs.find(s => s.len > 8)
  const length = stair?.len || 14
  for (let d = 0; d < length; d += .12) {
    Object.assign(hero, stair ? pointOn(stair, d) : { x: 0, z: -d })
    group.tick(.04)
    for (const g of [a.g, b]) {
      const pos = g.getWorldPosition(new Vector3())
      assert.ok(distance(hero, pos) < 2.5)
      assert.ok(Math.abs(pos.y - floor(pos.x, pos.z)) < .001)
    }
  }
})

test('real city walk and a reload remount both rigs near Lucius without writing another save', async () => {
  let pair, count = 0, old
  const spec = registerStory({ ...reed, id: 'walkers', files: ['stories/walkers/story.js'],
    world: async () => ({ mount(ctx) {
      old = ctx
      pair = [person('runner'), person('porter')]
      for (const a of pair) ctx.follow(a)
      return { dispose() { for (const a of pair) a.g.traverse(m => m.geometry?.dispose()) } }
    } }),
  })
  const p = { ...reed.places.stall }
  let save
  const host = {
    s: fresh(), p, view: { rootAt: () => new Group(), faces: 0 },
    source: () => ({ key: 'tab', raw: null }), hud() {}, notify() {}, close() {},
    save() { count++; save = JSON.stringify(saveFile({ ...host.s, x: p.x, z: p.z })) },
  }
  let r = runtime(host, [spec])
  assert.ok(r.start('walkers'))
  await r.ready
  const steps = route(p, nearest({ x: p.x + 16, z: p.z - 17 }))
  assert.ok(steps.length > 4)
  for (const step of steps) {
    const from = { ...p }
    for (let i = 1; i <= 5; i++) {
      p.x = from.x + (step.x - from.x) * i / 5
      p.z = from.z + (step.z - from.z) * i / 5
      r.frame(.05)
    }
    for (const a of pair) assert.ok(distance(a.g.position, p) < 5)
  }
  host.save()
  r.dispose()
  assert.equal(old.follow(new Group()), false)
  host.s = restore(save, null)
  Object.assign(p, { x: host.s.x, z: host.s.z })
  r = runtime(host, [spec])
  await r.ready
  r.frame(.05)
  for (const a of pair) {
    assert.ok(distance(a.g.position, p) < 3)
    const world = a.g.getWorldPosition(new Vector3())
    assert.equal(world.y, old.floor(world.x, world.z))
  }
  assert.equal(count, 2)
  r.dispose()
})
