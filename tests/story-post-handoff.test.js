import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { newJourney } from '../src/game/tutorial.js'
import { elevation } from '../src/map/geography.js'
import { deck } from '../src/landmarks/landmarks.js'
import { story } from '../stories/post/story.js'
import { mount } from '../stories/post/world.js'
import { post, guide } from '../tools/feel/drivers.mjs'

// Keep the previous draw until the next frame, just as view.sweep does.
// An import resolving between frames must not advertise a new target yet.
function visit(at, width, height) {
  globalThis.innerWidth = width
  globalThis.innerHeight = height
  globalThis.window = { __feel: {} }
  const step = story.actions.find(a => a.at === at)
  const scene = new T.Group(), s = newJourney()
  const hero = { ...story.places[step.goal.place] }
  const lens = new T.PerspectiveCamera(43, width / height, 1, 470)
  lens.position.set(hero.x - 7, 5, hero.z + 4)
  lens.lookAt(hero.x - 7, 1, hero.z)
  lens.updateMatrixWorld()
  s.quests['st-post'] = { at, flags: { witness: 'heir' } }
  let next, result
  const ctx = {
    hero, scene, s, data: { at }, floor: (x,z) => elevation(x,z) + deck(x,z),
    clearing(at, r) {
      const circle = v.circle = { ...at, r }
      return () => { if (v.circle === circle) v.circle = null }
    }, sound() {},
    camera: {
      hold(eye, aim, _, { fov }) { v.shot = { eye: eye.toArray(), aim: aim.toArray(), fov } },
      release() { v.shot = null },
    },
    prompt(_, fn) { next = fn },
    commit(id, proof) {
      result = { id, proof }
      return { ok: true }
    },
  }
  function cast(x, y) {
    const ray = new T.Raycaster()
    ray.setFromCamera(new T.Vector2(x * 2 / width - 1, 1 - y * 2 / height), lens)
    return { hit: ray.intersectObject(scene).find(({ object }) => object.visible) }
  }
  const v = { step, ctx, view: { drawnCamera: lens }, cast }
  const world = mount(ctx)
  function draw() {
    world.tick(.05)
    if (!v.shot) return
    lens.position.fromArray(v.shot.eye)
    lens.lookAt(...v.shot.aim)
    lens.fov = v.shot.fov
    lens.updateProjectionMatrix()
    lens.updateMatrixWorld()
    scene.updateMatrixWorld(true)
  }
  function decide(second = false) {
    return post.decide(world, v, second, guide(v, second, T))
  }
  function tap({ x, y }) {
    assert.ok(x > 0 && x < width && y > 80 && y < height - 60, [at, x, y].join('/'))
    const { hit } = cast(Math.round(x), Math.round(y))
    assert.ok(hit)
    assert.ok(world.tap(hit))
    for (let i = 0; i < 100 && !result; i++) draw()
    assert.equal(result?.id, step.id)
    return result.proof
  }
  return { draw, decide, tap, lens, scene, hero, v, world, speak: () => next() }
}

for (const [w,h] of [[390,844],[844,390],[1280,800]]) {
  for (const at of [20,30]) test('street handoff ' + at + ' at ' + w, () => {
    const t = visit(at,w,h)
    assert.equal(t.decide().kind, 'wait')
    assert.ok(!t.v.shot && !t.scene.getObjectByName('post:forum'))
    t.hero.x += 6
    t.draw()
    assert.ok(!t.v.shot && !t.scene.getObjectByName('post:forum'))
    t.hero.x -= 6
    t.draw()
    const d = t.decide()
    assert.equal(d.key, at === 20 ? 'street' : 'Talk to Flavia')
    const root = t.scene.getObjectByName('post:forum')
    const hero = root.children.find(o => o.userData.postActor === 'hero')
    const p = hero.localToWorld(new T.Vector3(0, 1.3, 0)).project(t.lens)
    assert.ok(Math.abs(p.x) < .95 && Math.abs(p.y) < .85 && Math.abs(p.z) < 1)
    if (at === 30) {
      const target = root.getObjectByName('touch:Talk to Flavia')
      const body = root.getObjectByName('flavia').localToWorld(new T.Vector3(0, 1.3, 0))
      assert.ok(target.getWorldPosition(new T.Vector3()).distanceTo(body) < .01)
    }
    t.tap(d.point)
    t.world.dispose()
  })

  test('shield and Flavia appear together on the first Forum draw at ' + w, () => {
    const t = visit(50,w,h)
    assert.equal(t.decide().kind, 'wait')
    assert.ok(!t.v.shot && !t.scene.getObjectByName('post:forum'))
    for (let frame = 0; frame < 4; frame++) {
      t.draw()
      const d = t.decide()
      assert.equal(d.key, 'Lift the painted shield')
      const { x,y } = d.point
      assert.ok(x >= 22 && x <= w-22 && y > 82 && y < h-82)
      const head = t.scene.getObjectByName('flavia').localToWorld(new T.Vector3(0,1.8,0)).project(t.lens)
      assert.ok(Math.abs(head.x) < .9 && Math.abs(head.y) < .8 && Math.abs(head.z) <= 1)
      const hit = t.v.cast(Math.round(x), Math.round(y)).hit
      assert.equal(hit?.object.name, 'touch:Lift the painted shield')
    }
    t.world.dispose()
  })

  for (const at of [100,110,130,140,220,230,240]) test('clear through the camera at step ' + at + ' on ' + w, () => {
    const t = visit(at,w,h)
    t.draw()
    function check() {
      const { x,z,r } = t.v.circle
      const eye = t.lens.position
      assert.ok(r >= Math.hypot(eye.x - x, eye.z - z) + 1, [at,w,r].join('/'))
    }
    check()
    globalThis.innerWidth = 390
    globalThis.innerHeight = 844
    t.draw()
    check()
    t.world.dispose()
    assert.equal(t.v.circle, null)
  })

  test('both lamp choices at ' + w, () => {
    for (const second of [false,true]) {
      const t = visit(270,w,h)
      t.draw()
      t.speak()
      t.draw()
      const d = t.decide(second)
      assert.deepEqual(Object.keys(d.targets), ['Lamp','Boys'])
      const lamp = t.scene.getObjectByName('muster lamp')
      assert.ok(lamp.material.defines.RIGID_BODY)
      const wick = lamp.localToWorld(new T.Vector3(0, .26, 0))
      const choice = t.scene.getObjectByName('touch:Lamp')
      assert.ok(choice.getWorldPosition(new T.Vector3()).distanceTo(wick) < .01)
      for (const [name, point] of Object.entries(d.targets)) {
        const ball = t.scene.getObjectByName('touch:' + name)
        const rim = ball.children.find(o => o.geometry.type === 'RingGeometry')
        assert.ok(rim.visible && rim.material.opacity > .5 && !rim.material.depthTest)
        const bounds = new T.Box2(), verts = rim.geometry.attributes.position
        for (let i = 0; i < verts.count; i++) {
          const p = rim.localToWorld(new T.Vector3().fromBufferAttribute(verts,i))
          // The city's terrain shader lifts every non-rigid material.
          if (!rim.material.defines?.RIGID_BODY) p.y += elevation(p.x,p.z)
          p.project(t.lens)
          assert.ok(Math.abs(p.z) < 1)
          bounds.expandByPoint(new T.Vector2((1+p.x)*w/2, (1-p.y)*h/2))
        }
        const size = bounds.getSize(new T.Vector2())
        if (!second) console.log(w, name, 'ring px', Math.round(size.x), Math.round(size.y))
        assert.ok(size.x >= 44 && size.y >= 44, name + ' ' + size.toArray())
        assert.ok(bounds.min.x > 0 && bounds.max.x < w && bounds.min.y > 80 && bounds.max.y < h-60)
        assert.ok(bounds.getCenter(new T.Vector2()).distanceTo(point) < 1)
      }
      assert.equal(t.tap(d.point).choice, second ? 'pass' : 'light')
      t.world.dispose()
    }
  })
}
