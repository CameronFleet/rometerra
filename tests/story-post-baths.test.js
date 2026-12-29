import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { balneum, city, vaults } from '../art.js'
import { baths } from '../src/city/baths.js'
import { bathOrigin } from '../src/city/world.js'
import { bathOut, bathWalls } from '../src/buildings/kit-view.js'
import { newJourney } from '../src/game/tutorial.js'
import { saveFile } from '../src/map/mapsave.js'
import { restore } from '../src/game/game.js'
import { runtime } from '../stories/runtime.js'
import { registerStory, current, follow } from '../stories/engine.js'
import { registered } from '../stories/index.js'
import { playable } from '../stories/old.js'

// Run the view's actual held-camera path without constructing a GPU context.
// Observe the scene submitted to the renderer, including the real city shell.
function heldView(bindings) {
  const source = readFileSync(new URL('../view.js', import.meta.url), 'utf8')
  const code = source.slice(source.indexOf('  const lens=new T.PerspectiveCamera'), source.indexOf('  // M2-W10: cutscene cameras'))
  const noop = () => {}
  const scope = {
    T, bathWalls, bathOut, region: null, unseen: 0, watch: new T.Vector3(), camera: { aspect: innerWidth / innerHeight },
    hero: { g: { position: new T.Vector3() } }, shadow: {}, halo: {}, border: {}, goal: {}, hover: {}, dots: [], rig: { reset: noop },
    roadway: { showAll: noop }, stream: { update: noop }, lights: { tick: noop },
    updateLandmarks: noop, updateGreats: noop, updateHouses: noop, updateHills: noop, openTo: noop,
    warm: { step: noop }, keep: { again: noop }, bake: noop, ...bindings,
  }
  return Function(...Object.keys(scope), code + '\nreturn sweep')(...Object.values(scope))
}

test('held bath shots draw the hall at 150–180 on a reduced-motion 3x phone, including reload and Leave', async () => {
  globalThis.innerWidth = 390
  globalThis.innerHeight = 844
  globalThis.devicePixelRatio = 3
  globalThis.matchMedia = q => ({ matches: q.includes('prefers-reduced-motion') })
  const any = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : any, set: () => true, apply: () => any })
  globalThis.document = { createElement: () => ({ getContext: () => any, style: {} }),
    body: { classList: { contains: k => k === 'still', toggle() {} }, append() {} }, fonts: { load: async () => {}, add() {} } }
  const scene = new T.Scene(), root = new T.Group(), rooms = new T.Group()
  scene.add(root)
  scene.fog = new T.Fog(0, 1, 470)
  const { life, cut } = city(root)
  root.add(rooms)
  rooms.position.set(bathOrigin.x, .07, bathOrigin.z)
  rooms.scale.set(2.9, 1.55, 1)
  balneum(rooms)
  const vault = vaults(root)
  const [post] = await playable({ post: true })
  const spec = registered.find(q => q.id === 'post') ?? registerStory(post)
  let s = newJourney()
  assert.ok(follow(s, 'post', { key: 'tab', raw: null }))
  s.receipts.stories.slots.post.data.at = 150
  const p = { x: bathOrigin.x, z: bathOrigin.z + 7 }
  const seen = new Set()
  const renderer = {
    shadowMap: {}, domElement: { clientWidth: 390, clientHeight: 844, width: 1170, height: 2532 },
    render(scene, lens) {
      scene.updateMatrixWorld()
      view.drawnCamera = lens
      const at = root.getObjectByName('post:visit').userData.at
      assert.ok(s.bath.inside)
      assert.ok(rooms.visible && rooms.children[0].visible, 'mosaic at ' + at)
      for (const { mesh } of vault.bays) assert.ok(mesh.visible && mesh.parent.visible, 'vault at ' + at)
      for (const o of cut) if (o.indoor && o.k === 'baths') assert.ok(o.g.visible, 'walls at ' + at)
      seen.add(at)
    },
  }
  const view = { renderer, rootAt: () => root, storyClearing() {} }
  let r, bath, sweep
  async function load() {
    bath = baths(s, p, { btn: () => '' })
    sweep = heldView({ scene, rooms, vault, life, cut, renderer, state: s })
    r = runtime({ s, p, view, notify() {}, stop() {}, sound() {}, hud() {}, save() {} }, [spec])
    await r.ready
  }
  function street() {
    bathWalls(false)
    rooms.visible = !bathOut()
    for (const m of rooms.children) m.visible = rooms.visible
    vault(0, false)
  }
  function draw() {
    bath.sync()
    r.frame(.05)
    if (r.shot) sweep(r.shot)
  }
  await load()
  street()
  draw()
  assert.ok(!s.bath.inside && !r.shot)
  // A single walking frame reaches both the doorway and the marker.
  p.z = bathOrigin.z + 1
  draw()
  assert.ok(seen.has(150))
  const taps = []
  for (let i = 0; i < 300 && current(s, 'post').at <= 180; i++) {
    await r.ready
    draw()
    if (r.presentation === 'scene' || r.line?.[2] === 'Continue') {
      r.advance()
      continue
    }
    const at = current(s, 'post').at
    const visit = root.getObjectByName('post:visit')
    let target
    visit?.traverseVisible(o => {
      if (o.name.startsWith('touch:') && !['touch:Sun', 'touch:Cross', 'touch:Keeper'].includes(o.name)) target = o
    })
    if (!target || taps.includes(target.name)) continue
    if (at === 160 && !taps.includes('touch:Tip the flask')) {
      r.dispose()
      s = restore(JSON.stringify(saveFile(s)), null)
      street()
      await load()
      draw()
    }
    if (at === 170 && target.name === 'touch:Eel') {
      r.pause()
      assert.ok(!r.shot)
      p.z += 8
      bath.sync()
      street()
      assert.ok(follow(s, 'post'))
      r.depart()
      r.arrive()
      await r.ready
      p.z -= 8
      draw()
    }
    const spot = root.getObjectByName(target.name)
    const pt = spot.getWorldPosition(new T.Vector3()).project(view.drawnCamera)
    const x = Math.round((1 + pt.x) * 195), y = Math.round((1 - pt.y) * 422)
    const press = r.press(x, y)
    assert.ok(press?.(x, y, false, .1), [at, target.name, x, y].join(' '))
    taps.push(target.name)
  }
  assert.deepEqual([...seen], [150,160,170,180])
  assert.equal(current(s, 'post').at, 190, taps.join(', '))
  r.dispose()
})
