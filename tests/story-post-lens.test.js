import test from 'node:test'
import * as T from 'three'
import { city, balneum, person, vaults } from '../art.js'
import { bathOrigin, sites } from '../src/city/world.js'
import { updateHouses } from '../src/buildings/houses-view.js'
import assert from 'node:assert/strict'
import { story } from '../stories/post/story.js'
import { mount } from '../stories/post/world.js'
import { neighbourhood, obstruction } from '../stories/post/sight.js'
import { newJourney } from '../src/game/tutorial.js'
import { elevation } from '../src/map/geography.js'
import { deck } from '../src/landmarks/landmarks.js'
import { slopeAt } from '../src/terrain/stairs.js'
import { PLAN } from '../src/city/city-plan.js'
import { bathOut, bathWalls, updateKits } from '../src/buildings/kit-view.js'
import { clearing } from '../stories/runtime.js'
import { ring } from '../stories/ring.js'

// Same footing as view.floor. The Rostra and Capitol stand above the hill.
function floor(x, z) {
  const ground = elevation(x, z), up = deck(x, z), stair = PLAN && !up && slopeAt(x, z)
  return stair ? Math.max(ground, stair.y) : ground + up
}

test('lines of sight in Rome at every stop, both phone orientations and desktop', async () => {
  const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any })
  globalThis.innerWidth = 390
  globalThis.innerHeight = 844
  globalThis.document = { createElement: () => ({ getContext: () => any, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
  const root = new T.Group()
  const { life, cut } = city(root)
  const bath = new T.Group()
  bath.position.set(bathOrigin.x, .07, bathOrigin.z)
  bath.scale.set(2.9, 1.55, 1)
  root.add(bath)
  balneum(bath)
  const vault = vaults(root)
  const c = new T.PerspectiveCamera(49, .46, 1, 470)
  c.position.set(-32,10,70)
  c.lookAt(-32,0,60)
  c.updateMatrixWorld()
  function drawCity() {
    updateHouses(c, 1, .05, 0, null, true)
    updateKits(c, 1, .05, 0, true)
    root.updateMatrixWorld(true)
  }
  drawCity()
  await new Promise(resolve => setTimeout(resolve, 550))
  const visits = new T.Group(), errors = []
  root.add(visits)
  // The runtime leaves the contact standing at the marker during a visit.
  const { g: contact } = person('flavia')
  const forum = story.places[story.start.place]
  contact.updateMatrix = T.Object3D.prototype.updateMatrix
  contact.position.set(forum.x, floor(forum.x, forum.z), forum.z)
  visits.add(contact)
  for (const [w, h] of [[390, 844], [844, 390], [1280, 800]]) {
    globalThis.innerWidth = w
    globalThis.innerHeight = h
    c.aspect = w / h
    let checks = 0, worst = 0
    // Compose against either previous frame. The held draw itself always
    // has the mosaic and vaults, even straight from the street.
    const baths = story.actions.filter(a => a.goal.place === 'baths')
    for (const { at, goal, outside } of [...story.actions, ...baths.map(a => ({ ...a, outside: true }))]) {
      const hero = story.places[goal.place], { x, z } = hero
      const hall = goal.place === 'baths'
      const inside = hall && !outside
      bathWalls(inside)
      bath.visible = hall && (inside || !bathOut()) // the first map always draws the furnishings
      vault(0, inside, () => false)
      c.position.set(x, elevation(x,z) + 5, z + 12)
      c.lookAt(x, elevation(x,z), z)
      c.updateProjectionMatrix()
      c.updateMatrixWorld()
      life.update(hero, 0, .016, false, false, () => false)
      drawCity()
      const scene = new T.Group(), aim = new T.Vector3(), s = newJourney()
      visits.add(scene)
      s.quests['st-post'] = { at, flags: { hurt: true, witness: at > 180 ? 'heir' : undefined } }
      let next, film, duel, committed
      const ctx = {
        scene, hero, s, data: { at }, floor,
        camera: {
          hold(eye, look, _, { fov }) {
            aim.copy(look)
            c.fov = fov
            c.position.copy(eye)
            c.lookAt(look)
            c.updateProjectionMatrix()
            c.updateMatrixWorld()
          },
          release() {},
        },
        play(shot) { film = shot; shot.run(ctx, 0); return true },
        fight(def, opts) { duel = ring(ctx, def, opts); return true },
        prompt(_, fn) { next = fn },
        clearing(at, r) {
          life.gathering = clearing(at, r)
          return () => { life.gathering = null }
        },
        checkpoint() { return true }, sound() {}, equip() {}, give() {}, eat() {},
        commit(_, proof, shot) {
          committed = true
          film = shot
          return { ok: true }
        },
      }
      const world = mount(ctx)
      world.tick(.05)
      const station = duel?.scene.children[0] || scene.children[0]
      life.whole()
      if (hall) {
        bathWalls(bath.visible = true)
        vault(0, true, () => false)
      }
      for (const o of cut) if (!o.indoor) o.g.visible = o.shade.visible = Math.hypot(o.x - aim.x, o.z - aim.z) < 260
      drawCity()
      if (goal.place === 'baths') {
        const z = station.worldToLocal(c.position.clone()).z
        assert.ok(z > 0 && z < 5, 'keep the camera between the rail and the outside board')
      }
      const blocked = neighbourhood(root, scene, station.position)
      function pixels(group) {
        const bounds = new T.Box2(), p = new T.Vector3()
        group.updateWorldMatrix(true, true)
        group.traverseVisible(m => {
          if (!m.isMesh) return
          const points = m.geometry.attributes.position
          for (let i = 0; i < points.count; i++) {
            p.fromBufferAttribute(points, i).applyMatrix4(m.matrixWorld).project(c)
            bounds.expandByPoint(new T.Vector2((1+p.x)*w/2, (1-p.y)*h/2))
          }
        })
        return bounds
      }
      function check(label) {
        if (at === 0) {
          const marker = contact.localToWorld(new T.Vector3(0, 1.3, 0)).project(c)
          assert.ok(Math.abs(marker.x) > 1.05 || Math.abs(marker.z) > 1, 'second Flavia in the doorway ' + [w, label, marker.x])
        }
        const targets = [], names = []
        station.traverseVisible(o => {
          const id = o.userData.postActor
          if (o.name.startsWith('touch:') || o.name === 'satchel' && duel) {
            targets.push(o.getWorldPosition(new T.Vector3()))
            names.push(o.name)
            if (at === 50 || at === 270 || hall || goal.place === 'loom') {
              const bounds = pixels(o.children[0])
              const size = bounds.getSize(new T.Vector2())
              assert.ok(size.x >= 44 && size.y >= 44, o.name)
              assert.ok(bounds.min.x >= 4 && bounds.max.x <= w-4 && bounds.min.y > 80 && bounds.max.y < h-60, o.name + ' ' + JSON.stringify(bounds))
              if (hall && w === 390) {
                const lucius = pixels(station.getObjectByName('hero'))
                assert.ok(lucius.max.x < w/2, 'Lucius beside ' + o.name)
                assert.ok(!lucius.intersectsBox(bounds), 'Lucius clear of ' + o.name + ' ' + JSON.stringify([lucius,bounds]))
              }
            }
          } else if (id === 'hero' || id === 'fuller' && duel || o.userData.speaking) {
            targets.push(o.localToWorld(new T.Vector3(0,1.3,0)))
            names.push(o.name || id)
          }
        })
        if (hall && w === 390 && label.startsWith('touch:')) {
          for (const actor of ['hero', 'prima', 'keeper', 'felix']) {
            const bounds = pixels(station.getObjectByName(actor))
            assert.ok(bounds.min.x > 0 && bounds.max.x < w && bounds.min.y > 80 && bounds.max.y < h-60, label + ' ' + actor + ' ' + JSON.stringify(bounds))
          }
        }
        if (goal.place === 'loom' && at <= 240) {
          const front = station.worldToLocal(c.position.clone())
          assert.ok(front.z > 0 && Math.abs(front.x) < front.z * .35, 'stair faces the camera ' + front.toArray())
          const loom = new T.Vector3(sites.loom.x, station.position.y + 2.7, sites.loom.z)
          const cloth = station.worldToLocal(loom.clone())
          assert.ok(cloth.x + 1.18 < -.76 && cloth.z < -1, 'stairs clear of the city loom')
          targets.push(loom)
          names.push('loom')
          for (const name of ['hero','dama','felix','tenant']) {
            const actor = station.getObjectByName(name)
            const face = actor.localToWorld(new T.Vector3(0, name === 'felix' ? 1.64 : 1.82, 0))
            targets.push(face)
            names.push(name)
            const ray = new T.Raycaster(c.position, face.clone().sub(c.position).normalize(), 0, c.position.distanceTo(face)-.12)
            for (const other of station.children) {
              if (other === actor || !other.visible || !(other.userData.postActor || other.name === 'rescue stair')) continue
              const hit = ray.intersectObject(other).find(({ object }) => object.visible)
              assert.ok(!hit, [w,at,label,name,'behind',other.name].join(' '))
            }
          }
          if (at !== 240 && !film) {
            const flame = station.getObjectByName('burning cloth')
            assert.ok(flame.visible && flame.getWorldPosition(new T.Vector3()).distanceTo(loom) < .85)
            assert.ok(station.getObjectByName('water bucket').visible)
          }
          const shortcut = station.getObjectByName('touch:Too far')
          if (shortcut) assert.ok(shortcut.children[0].material.opacity < station.getObjectByName('touch:Next tread').children[0].material.opacity)
          if (at === 230 && film) assert.equal(station.getObjectByName('burning cloth').visible, false)
        }
        if (at === 50) {
          targets.push(station.getObjectByName('flavia').localToWorld(new T.Vector3(0, 1.82, 0)))
          names.push('Flavia')
        }
        if ([100,110,130,140].includes(at)) {
          const { x,z,r } = scene.userData.clearing
          assert.ok(r > Math.hypot(c.position.x - x, c.position.z - z) + 1, 'crowd clear at ' + at)
        }
        if (at === 20) targets.push(station.localToWorld(new T.Vector3(.91,0,-.42)))
        assert.ok(targets.length, String(at))
        const score = obstruction(c, aim, station.position.y, targets, blocked)
        worst = Math.max(worst, score)
        if (score > 10) {
          const hits = targets.map((t,i) => {
            const p = t.clone().project(c)
            return blocked(c.position,t) || Math.abs(p.x) > .96 || Math.abs(p.y) > .89 || Math.abs(p.z) > 1 ? names[i] : ''
          }).filter(Boolean)
          errors.push([w,at,outside ? 'outside' : 'city',label,score,hits.join(','), c.position.clone().sub(station.position).toArray().map(n=>n.toFixed(1))])
        }
        checks++
      }
      check('arrival')
      if (duel) {
        const foe = station.children.find(o => o.userData.postActor === 'fuller')
        duel.tap({ object: foe })
        for (let i = 0; i < 60 && !station.userData.landing; i++) duel.tick(.05)
        assert.ok(station.userData.landing)
        check('throw')
      }
      while (next) { next(); world.tick(.05); check('speech') }
      // The jug, stylus, stairs and other tasks move the next target.
      // Look again at every handoff, then at the speaker after the commit.
      if (at >= 30 && !film) {
        for (let tick = 0; tick < 190 && !committed; tick++) {
          const spots = []
          station.traverseVisible(o => { if (o.name.startsWith('touch:')) spots.push(o) })
          const object = spots.find(o => ['touch:Eel', 'touch:Blue tail', 'touch:Prima'].includes(o.name)) || spots[0]
          if (object) {
            check(object.name)
            world.tap({ object, point: object.getWorldPosition(new T.Vector3()) })
          }
          world.tick(.1)
        }
        assert.ok(committed, 'did not finish ' + at)
      }
      if (film) for (const line of film.lines) {
        film.run(ctx, line.at + 1)
        check(line.who)
      }
      duel?.leave()
      world.dispose()
      scene.removeFromParent()
    }
    console.log(w, checks, worst, JSON.stringify(errors.filter(e=>e[0]===w)))
  }
  assert.deepEqual(errors, [])
})
