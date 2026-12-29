import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { sites, walkable, route } from '../src/city/world.js'
import { places, locate, station } from '../stories/post/places.js'
import { companions } from '../stories/follow.js'
import { localWorld as mount } from '../stories/post/world.js'
import { nearby } from '../stories/post/escort.js'
import { free } from '../stories/post/props.js'
import { act, current } from '../stories/post/rules.js'
import { convert } from '../stories/post/convert.js'
import { newJourney } from '../src/game/tutorial.js'

test('route to every actual station and venue on the city map', () => {
  let from = { x: 0, z: 3 }
  for (const id of ['flavia', 'rostra', 'aemilia', 'water', 'grain', 'oven', 'titus', 'baths', 'gaius', 'kiln', 'loom', 'capitol', 'nia']) {
    const path = route(from, sites[id])
    assert.ok(path?.length, id)
    const to = path.at(-1)
    const stop = ({ flavia: 'forum', aemilia: 'basilica', nia: 'quay' })[id] || id
    assert.ok(walkable(to.x, to.z))
    assert.ok(nearby({ hero: to, places }, stop), id)
    from = to
  }
})

test('a host supplies the exact place and floor without creating any stage scenery', () => {
  for (const id of Object.keys(places)) {
    const ctx = {
      scene: new T.Group(), floor: (x, z) => x === 56 && z === 88 ? 9 : null,
      places: { [id]: { x: 12, z: 6, approach: { x: 56, z: 88 } } },
      dress() { assert.fail('city requested stage scenery') },
    }
    assert.equal(locate(ctx, id).x, 12)
    const { root } = station(ctx, id)
    assert.deepEqual(root.position.toArray(), [56, 9, 88])
    assert.equal(root.children.length, 0)
    free(root)
    assert.equal(ctx.scene.children.length, 0)
  }
})

test('park on the city road, jump to a new floor, regroup and arrive together', () => {
  const scene = new T.Group(), hero = { x: 10, z: 35, yaw: .71 }
  const data = { ...convert(), at: 260, flags: { witness: 'keeper', rescued: true } }
  let shown
  const parked = structuredClone(data)
  const ctx = {
    scene, hero, camera: { release() {} }, data, s: newJourney(),
    places: { capitol: { x: 155, z: 93 } }, floor: x => x > 50 ? 7 : 3,
    act: (id, evidence) => act(data, id, evidence),
    ui(v) { shown = v },
  }
  const party = companions(ctx)
  ctx.follow = party.follow
  const first = mount(ctx)
  first.tick(.01)
  first.leave()
  assert.deepEqual(parked, data)
  assert.equal(scene.children.length, 0)
  const second = mount({ ...ctx, data: parked })
  for (const x of [12, 16, 19, 76, 77, 78, 79, 80, 90, 91]) {
    const dt = Math.abs(hero.x - x) / 4
    hero.x = x
    second.tick(dt)
    party.tick(dt)
    for (const name of ['tenant', 'witness', 'felix']) {
      const { position: p } = scene.getObjectByName(name)
      assert.ok(Math.hypot(hero.x - p.x, hero.z - p.z) <= 4)
      assert.equal(p.y, ctx.floor(p.x, p.z))
    }
  }
  assert.equal(shown, undefined)
  Object.assign(hero, ctx.places.capitol)
  second.tick(.05)
  assert.match(shown.goal, /muster/)
  assert.deepEqual(scene.getObjectByName('post:capitol').position.toArray(), [155, 7, 93])
  second.dispose()
  assert.equal(scene.children.length, 0)
})

test('use a supplied approach, follow a detour and reject the abandoned prompt', () => {
  const scene = new T.Group(), hero = { x: 0, z: 0 }
  const approach = { x: 18, z: 24 }
  let height = 6, actions = 0
  const ctx = {
    scene, hero, camera: { release() {} }, s: newJourney(),
    data: { ...convert(), at: 260, flags: { rescued: true, witness: 'heir' } },
    places: { capitol: { x: 10, z: 12, approach } },
    floor: (x, z) => x === 10 && z === 12 ? null : height,
    ui() {},
    act(id, evidence) {
      actions++
      const r = act(ctx.data, id, evidence)
      ctx.data = r.state
      return r
    },
  }
  const party = companions(ctx)
  ctx.follow = party.follow
  const a = mount(ctx)
  assert.equal(locate(ctx, 'capitol').approach, approach)
  Object.assign(hero, approach)
  a.tick(.05)
  const stale = scene.getObjectByName('touch:Catch the boys at the muster')
  assert.ok(stale)
  assert.deepEqual(scene.getObjectByName('post:capitol').position.toArray(), [18, 6, 24])
  hero.x += 9
  a.tick(.05)
  assert.ok(scene.getObjectByName('post:escort'))
  assert.equal(scene.getObjectByName('post:capitol'), undefined)
  a.tap({ object: stale })
  for (let i = 0; i < 20; i++) {
    hero.x += .29
    a.tick(.05)
  }
  height = 12
  a.tick(.05)
  party.tick(.05)
  for (const id of ['felix', 'tenant', 'witness']) {
    const p = scene.getObjectByName(id).position
    assert.equal(p.y, height)
    assert.ok(Math.hypot(hero.x - p.x, hero.z - p.z) <= 2.51)
  }
  assert.equal(actions, 0)
  Object.assign(hero, approach)
  a.tick(.05)
  for (const name of ['Catch the boys at the muster', 'Show them the tablet']) {
    a.tap({ object: scene.getObjectByName('touch:' + name) })
    for (let i = 0; i < 30; i++) a.tick(.05)
  }
  assert.equal(ctx.data.at, 270)
  assert.equal(actions, 1)
  a.dispose()
  assert.equal(scene.children.length, 0)
})

test('a host using action results and real city routes can finish without the stage', () => {
  const scene = new T.Group(), hero = { x: 0, z: 3 }
  const stops = [], accepted = []
  let hud, film, battle
  const ctx = {
    scene, hero, preview: false, camera: { hold() {}, release() {} },
    s: newJourney(), data: convert(), places,
    floor: (x, z) => walkable(Math.round(x), Math.round(z)) ? 0 : null,
    dress() { assert.fail('stage requested') },
    walk(goal) {
      const path = route(hero, goal)
      assert.ok(path?.length, JSON.stringify(goal))
      Object.assign(hero, path.at(-1))
      stops.push(Object.keys(places).find(id => places[id] === goal))
    },
    ui(view) { hud = view },
    play(scene, { onEnd }) { film = () => { scene.run(ctx, scene.seconds); onEnd() } },
    fight(def, { onEnd }) {
      assert.equal(def.at, places.forum)
      battle = () => onEnd('won', { hurt: true, phase: 1, dodged: true })
    },
    act(id, evidence) {
      const result = act(ctx.data, id, evidence)
      assert.ok(result.ok, id)
      accepted.push(id)
      ctx.data = result.state
      return result
    },
  }
  const party = companions(ctx)
  ctx.follow = party.follow
  const a = mount(ctx)
  for (let n = 0; n < 180 && !ctx.data.done; n++) {
    const step = current(ctx.data)
    if (!nearby(ctx, step.goal.place)) ctx.walk(places[step.goal.place])
    else if (step.id === 'walk') a.tap({ point: new T.Vector3(.91, 0, -.42) })
    else if (film) { const play = film; film = null; play() }
    else if (battle) { const win = battle; battle = null; win() }
    else if (hud.actions[0]) hud.actions[0][1]()
    else {
      const targets = []
      scene.traverseVisible(m => { if (m.name.startsWith('touch:')) targets.push(m) })
      a.tap({ object: targets.find(m => ['touch:Eel', 'touch:Blue tail'].includes(m.name)) || targets[0] })
    }
    for (let i = 0; i < 65; i++) a.tick(.05)
  }
  assert.equal(ctx.data.done, true, JSON.stringify([ctx.data, hud]))
  assert.equal(accepted.length, 33)
  assert.deepEqual(stops, ['forum', 'rostra', 'basilica', 'water', 'grain', 'oven', 'titus', 'baths', 'gaius', 'kiln', 'loom', 'capitol', 'quay'])
  assert.equal(ctx.data.flags.witness, 'heir')
  assert.equal(ctx.data.flags.rescued, true)
  a.dispose()
  assert.equal(scene.children.length, 0)
})

test('Felix runs ahead on the actual street and points at the next bend', async () => {
  const { escort } = await import('../stories/post/escort.js')
  const hero = { x: -2, z: 1 }, scene = new T.Group()
  const guide = escort({ hero, scene, places, floor: (x,z) => walkable(Math.round(x), Math.round(z)) ? 0 : null }, 'grain', { at: 110, flags: {} })
  const path = route(hero, { x: places.grain.x, z: places.grain.z })
  for (let i = 0; i < 14; i++) guide.tick(i * .05, .05)
  const boy = scene.getObjectByName('felix')
  assert.deepEqual([boy.position.x, boy.position.z], [path[1].x, path[1].z])
  for (const pt of path) {
    Object.assign(hero, pt)
    if (guide.tick(1, .05)) break
    assert.ok(Math.hypot(boy.position.x - hero.x, boy.position.z - hero.z) <= 4)
    assert.ok(walkable(Math.round(boy.position.x), Math.round(boy.position.z)))
  }
  guide.dispose()
  assert.equal(scene.children.length, 0)
})

test('the rented room and the shelter line up with doors from the city plan', async () => {
  const { homes } = await import('../src/buildings/houses.js')
  const { toWorld } = await import('../src/city/streetplan.js')
  const { thresholds } = await import('../stories/post/thresholds.js')
  const { story } = await import('../stories/post/story.js')
  for (const [place, entry] of Object.entries(thresholds)) {
    assert.ok(entry && walkable(entry.x, entry.z))
    const { front, door } = entry
    const home = homes.find(h => {
      const [x,z] = toWorld(h, ...h.door)
      return Math.hypot(x - door.x, z - door.z) < .01
    })
    assert.ok(home)
    const room = place === 'forum'
    const [x,z] = toWorld(front, room ? -.86 : 0, room ? -1.12 : -2.43)
    assert.ok(Math.hypot(x - door.x, z - door.z) < .01)
    assert.equal(story.places[place].x, entry.x)
    assert.equal(story.places[place].z, entry.z)
    console.log(place, JSON.stringify(entry))
  }
})

test('quay lens turns round a pole instead of looking through it', async () => {
  const { clearShot } = await import('../stories/post/city.js')
  const world = new T.Group(), own = new T.Group()
  const pole = new T.Mesh(new T.BoxGeometry(1.3, 7, 1), new T.MeshBasicMaterial())
  world.add(pole, own)
  pole.position.set(0, 1, 4)
  world.updateMatrixWorld()
  const eye = new T.Vector3(0, 3, 8), aim = new T.Vector3(0, 1, 0)
  const targets = [-.9, 0, .9].map(x => new T.Vector3(x, 1, 0))
  const turn = clearShot(world, own, aim, eye, targets)
  assert.ok(Math.abs(turn.x) > 1)
  for (const point of targets) {
    const from = turn.clone().add(aim)
    const ray = new T.Raycaster(from, point.clone().sub(from).normalize())
    assert.equal(ray.intersectObject(pole).length, 0)
  }
  free(world)
})

test('all ten denarii pass from the wrist above the tabletop to the tray', async () => {
  const { family } = await import('../stories/post/scenes/family.js')
  const ctx = { scene: new T.Group(), s: newJourney(), data: {}, preview: true, places }
  const { root, cast, render } = family(ctx, 'quay', { witness: 'keeper' })
  for (let n = 0; n <= 10; n++) {
    render('pay', n / 2, .05, n / 10)
    const hand = root.getObjectByName('Flavia’s palm')
    const wrist = cast.flavia.joints[2].localToWorld(new T.Vector3(0, -.29, 0))
    assert.ok(wrist.distanceTo(hand.position) < .17, String(wrist.distanceTo(hand.position)))
    assert.ok(root.getObjectByName('pay slip').visible)
    for (let i = 1; i <= 10; i++) {
      const coin = root.getObjectByName('denarius ' + i)
      assert.ok(coin.visible && coin.position.y > 1.04)
      assert.equal(coin.position.x < -.9, i <= n)
    }
  }
  free(root)
})
