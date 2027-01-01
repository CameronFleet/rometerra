import './old-stage.js'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import { kit } from '../art.js'
import { runtime } from '../stories/runtime.js'
import { registerStory, current, finished, follow } from '../stories/engine.js'
import { registered } from '../stories/index.js'
import { playable } from '../stories/old.js'
import { mount } from '../stories/post/world.js'
import { newJourney, advanceLesson, lessons, beginner } from '../src/game/tutorial.js'
import { saveFile } from '../src/map/mapsave.js'
import { restore } from '../src/game/game.js'
import { journey } from '../src/map/roads.js'
import { seeded } from '../src/arena/foes.js'
import { sidestep } from '../stories/post/stage.js'

const [story] = await playable({ post: true })
let active, ctx, arena
const spec = { ...(registered.find(q => q.id === 'post') ?? registerStory(story)), world: async () => ({ mount(c) {
  ctx = c
  arena = null
  active = mount({ ...c, fight(def, options) {
    return c.fight(def, { ...options, mount(host, opts) {
      return arena = options.mount(host, opts)
    } })
  } })
  return active
} }) }

const routes = [[0,390], [0,844], [0,1280], [4,1280], [9,1280], [11,1280], [0,390,true], [0,844,true], [0,1280,true]]
for (const [old, width, feel] of routes) test('real runtime, walking, projected shots and receipts · lesson ' + old + ' at ' + width + (feel ? ' · feel' : ''), async t => {
  // The same dice every time: about once in fifty runs the test's own Lucius lost the first fight.
  t.mock.method(Math, 'random', seeded(7 + old + width))
  globalThis.innerWidth = width
  const height = globalThis.innerHeight = width === 390 ? 844 : width === 844 ? 390 : 800
  const camera = new T.PerspectiveCamera(34, width / height, .085, 382)
  camera.position.set(10, 8, 12)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  const source = newJourney()
  if (old) for (const [key] of lessons.slice(0, old)) {
    if (key !== 'quay') assert.ok(advanceLesson(source, key))
  }
  const raw = JSON.stringify(saveFile(source))
  const s = restore(raw, null)
  assert.ok(s)
  const money = s.gold
  const root = new T.Group()
  const p = { x: s.x, z: s.z }
  const files = new Map([['tab', raw]])
  const store = { getItem: k => files.get(k) ?? null, setItem: (k,v) => files.set(k,v) }
  const save = () => files.set('tab', JSON.stringify(saveFile(s)))
  let walked = 0, hint, circle
  const sounds = []
  const host = {
    s, p, save, source: () => ({ store, key: 'tab', raw: files.get('tab') }),
    view: { storyClearing(c) { circle = c }, rootAt: () => root, drawnCamera: camera, renderer: { domElement: { clientWidth: width, clientHeight: height } }, screen: () => [0,0,-1] },
    hud() {}, notify(text) { hint = text }, close() {}, stop() {}, sound(cue) { sounds.push(cue) },
    exitOpening() { assert.equal(s.intro, undefined) },
    travel(to) {
      const legs = journey(p, to)
      assert.ok(legs?.length, JSON.stringify(to))
      for (const end of legs) {
        const d = Math.hypot(end.x - p.x, end.z - p.z)
        const from = { ...p }
        walked += d
        for (let i = 1; i <= Math.ceil(d); i++) {
          const k = Math.min(1, i / d)
          p.x = from.x + k * (end.x - from.x)
          p.z = from.z + k * (end.z - from.z)
          r.frame(.05)
        }
      }
      to.arrival()
    },
  }
  assert.ok(follow(s, 'post', host.source()))
  const r = runtime(host, [spec])
  const tick = n => { for (let i = 0; i < n; i++) r.frame(.05) }
  function aimCamera() {
    camera.position.fromArray(r.shot.eye)
    camera.lookAt(...r.shot.aim)
    camera.fov = r.shot.fov
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function tap(v) {
    assert.ok(r.shot, JSON.stringify(r.line))
    assert.ok(circle && circle.r >= 4, 'crowd held during ' + r.line[1])
    assert.equal(root.getObjectByName('post:visit'), ctx.scene)
    aimCamera()
    const at = current(s, 'post').at
    const visible = (point, id) => {
      const p = point.project(camera)
      assert.ok(Math.abs(p.x) < 1 && Math.abs(p.y) < .96 && Math.abs(p.z) < 1, [at, id, ...p.toArray()].join(' '))
    }
    ctx.scene.traverseVisible(o => {
      if (o.name.startsWith('touch:')) visible(o.getWorldPosition(new T.Vector3()), o.name)
      if (o.userData.postActor === 'hero') visible(o.localToWorld(new T.Vector3(0, 1.26, 0)), 'Lucius')
    })
    const pt = v.project(camera)
    assert.ok(Math.abs(pt.x) < 1 && Math.abs(pt.y) < .95, [pt.toArray(), hint].join(' '))
    const x = Math.round((1 + pt.x) * width / 2), y = Math.round((1 - pt.y) * height / 2)
    const press = r.press(x, y)
    assert.ok(press, JSON.stringify(r.line))
    assert.ok(press(x + 1, y + 2, current(s, 'post').at === 200, .5), hint)
  }
  // The feel adapter is serialised into the test page. Use its actual
  // decision function and lens here with the mounted story as the anchors.
  let decide
  if (feel) {
    const { guide, post } = await import('../tools/feel/drivers.mjs')
    const win = globalThis.window, doc = globalThis.document
    globalThis.window = { __feel: {} }
    globalThis.document = { body: { classList: { contains: () => false } }, querySelector: () => ({ textContent: r.line?.[1] || '' }) }
    t.after(() => { globalThis.window = win; globalThis.document = doc })
    const cast = (x, y) => {
      ctx.scene.updateMatrixWorld(true)
      const ray = new T.Raycaster()
      ray.setFromCamera(new T.Vector2(2*x/width-1, 1-2*y/height), camera)
      return { hit: ray.intersectObject(ctx.scene)[0] }
    }
    let walks = 0
    decide = step => {
      const v = { step, ctx, ring: r.ring, view: host.view, shot: r.shot, cast }
      const g = guide(v, width !== 390, T)
      if (step.at === 20 && !walks) {
        assert.equal(post.decide(active, v, false, g).kind, 'wait', 'wait for the first street draw')
      }
      if (!r.shot) return
      aimCamera()
      const d = post.decide(active, v, width !== 390, g)
      if (d.kind === 'wait') return
      const { x, y, clipped } = d.point || d
      assert.ok(!clipped && x > 0 && x < width && y > 0 && y < height, JSON.stringify([step.id, d]))
      const press = r.press(Math.round(x), Math.round(y))
      assert.ok(press, JSON.stringify([step.id, d]))
      if (step.at === 20) {
        assert.equal(++walks, 1)
        assert.equal(post.decide(active, v, false, g).kind, 'wait')
      }
      press(Math.round(x), Math.round(y), false, 0)
    }
  }
  const live = new Map(), checked = new Set(), listeners = new Set()
  const originals = ['addEventListener', 'removeEventListener'].map(k => [k, globalThis[k]])
  globalThis.addEventListener = (_, fn) => listeners.add(fn)
  globalThis.removeEventListener = (_, fn) => listeners.delete(fn)
  t.after(() => {
    for (const [name, fn] of originals) {
      if (fn) globalThis[name] = fn
      else delete globalThis[name]
    }
  })
  let tracking, count = 0
  function observe(resource) {
    if (live.has(resource)) return
    live.set(resource, resource.type)
    count++
    resource.addEventListener('dispose', function released() {
      live.delete(resource)
      resource.removeEventListener('dispose', released)
    })
  }
  function resources(step) {
    if (tracking !== step) {
      if (tracking !== undefined) {
        assert.equal(live.size, 0, tracking + ' leaked ' + [...live.values()].join(','))
        assert.equal(listeners.size, 0, 'listener at ' + tracking)
        checked.add(tracking)
      }
      tracking = step
    }
    if (step == null) return
    ctx.scene.traverse(o => {
      if (o.geometry) observe(o.geometry)
      for (const m of [o.material].flat()) {
        if (!m || m === kit.rigid || m === kit.material) continue
        observe(m)
        for (const value of Object.values(m)) if (value?.isTexture) observe(value)
      }
    })
  }
  const touched = new Set()
  let lastTele, battle, lost = false, ate = false
  const closing = new Set()
  for (let i = 0; i < 1800 && (!finished(s, 'post') || r.presentation === 'scene'); i++) {
    await r.ready
    const a = current(s, 'post')
    // The receipt advances first. This visit still owns its models until
    // the last line ends, including after the final coin has been saved.
    const mounted = ctx.data.at ?? ctx.s.quests['st-post'].at
    if (r.presentation === 'scene' && mounted !== a?.at) {
      resources(mounted)
      const saved = restore(files.get('tab'), null)
      assert.equal(current(saved, 'post')?.at, a?.at)
      assert.equal(finished(saved, 'post'), !a)
      assert.ok(live.size && ctx.scene.parent && r.shot)
      closing.add(mounted)
      const scene = ctx.scene
      if (mounted === 320) r.frame(10)
      else assert.ok(r.advance())
      assert.equal(scene.parent, null)
      assert.equal(live.size, 0, 'resources after closing ' + mounted)
      continue
    }
    resources(a?.at)
    const verb = r.line?.[2]
    if (!a || ['Talk', 'Go', 'Continue', 'Retry'].includes(verb)) {
      if (verb === 'Retry') {
        assert.equal(r.presentation, 'retry')
        assert.ok(r.shot && ctx.scene.getObjectByName('satchel'), 'hold the defeated pair until Retry')
        assert.equal(lost, false)
        lost = true
      }
      r.advance()
      continue
    }
    assert.ok(active)
    const at = a.at
    touched.add(at)
    if (verb === 'Skip') {
      if (at === 310) { r.frame(7); resources(at) }
      r.frame(19)
      continue
    }
    const b = r.ring && arena.b
    if (b) {
      if (b !== battle) {
        battle = b
        b.q.random = seeded(23)
        assert.equal(b.loan, lost)
      }
      assert.ok(circle.r >= 5 && r.health)
      const station = r.ring.scene.children[0]
      const pos = station.position
      const t = b.foe.tele
      aimCamera()
      const project = (p, y = 0, pad = 0) => {
        const pt = station.localToWorld(new T.Vector3(p.x, y, p.z)).project(camera)
        const x = width * (1 + pt.x) / 2, screenY = height * (1 - pt.y) / 2
        assert.ok(x >= pad && x <= width - pad && screenY >= pad && screenY + pad < height - 100 &&
          Math.abs(pt.z) < 1, [width, b.phase, b.elapsed, x, screenY, pad].join(' '))
        return x
      }
      for (const p of [b.me, b.foe]) {
        project(p)
        project(p, 2.54)
      }
      if (!t && !b.dropping) assert.ok(Math.abs(project(b.me, 1.3) - project(b.foe, 1.3)) > 45)
      if (t) {
        const lane = station.getObjectByName('throw lane')
        for (const edge of [-t.w/2,t.w/2]) for (const end of [0,t.r])
          project(new T.Vector3(edge,0,end).applyQuaternion(lane.quaternion).add(lane.position))
        if (station.userData.landing) project(station.userData.landing, 0, 22)
      }
      if (feel) {
        decide(a)
        ate ||= b.ate
      } else if (!lost) {
        if (!b.begun) tap(new T.Vector3(b.foe.x, 1.15, b.foe.z).add(pos))
      } else if (t && t !== lastTele && sidestep(b)) {
        const p = sidestep(b)
        if (lastTele) tap(new T.Vector3(p.x, 0, p.z).add(pos))
        lastTele = t
      } else if (!t && b.hungry) {
        tap(ctx.scene.getObjectByName('touch:Bread').getWorldPosition(new T.Vector3()))
        ate = b.ate
      } else if (!t && !b.dropping && b.q.you.fight < 0) tap(new T.Vector3(b.foe.x, 1.15, b.foe.z).add(pos))
      tick(5)
      continue
    }
    tick(1)
    if (current(s, 'post') !== a) continue
    if (feel) {
      decide(a)
      tick(4)
      continue
    }
    const targets = []
    ctx.scene.traverseVisible(m => { if (m.name.startsWith('touch:')) targets.push(m) })
    const target = targets.find(m => ['touch:Eel', 'touch:Blue tail', old ? 'touch:Keeper' : 'touch:Prima'].includes(m.name)) || targets[0]
    if (target) {
      if (target.name.includes('Lift the golden')) tick(42)
      tap(target.getWorldPosition(new T.Vector3()))
    } else if (at === 20) tap(new T.Vector3(.91, 0, -.42).add(ctx.scene.children[0].position))
    tick(9)
  }
  assert.ok(finished(s,'post'), JSON.stringify([r.line, hint, [...touched], p, s.receipts]))
  assert.ok(closing.has(old === 11 ? 290 : old === 9 ? 190 : old === 4 ? 40 : 30) && closing.has(320))
  resources(null)
  if (!old) assert.equal(checked.size, 33)
  console.log('Resources released', count, 'in', checked.size, 'steps')
  const quay = story.places.quay
  const direct = Math.hypot(quay.x - source.x, quay.z - source.z)
  assert.ok(walked >= direct - 2.4, 'walked at least the straight-line distance to the new door')
  assert.ok(Math.hypot(quay.x - p.x, quay.z - p.z) <= 2.4)
  if (old !== 11) assert.ok(walked > 300)
  assert.ok(touched.has(old === 11 ? 290 : old === 9 ? 190 : old === 4 ? 40 : 0))
  assert.equal(files.get('tab.before-stories'), raw)
  assert.equal(s.gold, money + 10)
  assert.equal(s.intro, undefined)
  assert.ok(s.graduate && s.issued)
  assert.equal(s.kit.owned.filter(k => k === 'parma').length, 1)
  assert.equal(s.receipts.stories.paid['post:wage'], 1)
  const back = restore(files.get('tab'), null)
  assert.ok(back && finished(back, 'post'))
  assert.ok(back.unlocks.includes('grain'))
  assert.equal(beginner(back), false)
  assert.equal(back.quests['st-post'].done, true)
  if (old === 4) assert.equal(back.quests['st-post'].flags.sign, 'keeper')
  else if (old) assert.equal(back.receipts.stories.slots.post.data.post.witness, 'keeper')
  else {
    assert.equal(back.quests['st-post'].flags.sign, feel && width !== 390 ? 'keeper' : 'heir')
    assert.ok(sounds.includes('tap') && sounds.every(v => typeof v === 'string'))
    if (!feel) assert.ok(ate && lost)
  }
  r.dispose()
  assert.equal(root.children.length, 0)
  console.log('Walked', Math.round(walked), 'm, reached', [...touched].join(' '))
})

test('the enabled slot packages without shipping a test driver or stage', async () => {
  const { publicFiles } = await import('../files.js')
  const { storyFiles } = await import('../tools/story-files.js')
  const list = storyFiles([spec], publicFiles)
  assert.ok(list.includes('stories/post/city.js'))
  assert.ok(!list.some(f => /stage|check|preview/.test(f)))
})

test('strip and journal skip use the current token, one save and the same receipts', async () => {
  const s = newJourney()
  let saves = 0, exits = 0, choice
  const root = new T.Group()
  const host = {
    s, p: { x: s.x, z: s.z }, view: { rootAt: () => root, renderer: { domElement: { clientWidth: 390 } } },
    save() { saves++ }, exitOpening() { exits++ }, hud() {}, notify() {}, close() {}, stop() {},
    display(name, title, html) { choice = html }, btn: (_, cmd) => cmd, actions: html => html,
  }
  assert.ok(follow(s, 'post', { key: 'tab', raw: null }))
  const r = runtime(host, [spec])
  await r.ready
  assert.equal(saves, 1) // tracked resume reconciles once
  saves = 0
  assert.equal(r.skipId, 'post')
  assert.ok(r.skipStory('post'))
  assert.match(choice, /storySkip post 0/)
  assert.equal(saves, 0)
  r.pause()
  assert.match(JSON.stringify(r.rows()), /storySkip post/)
  saves = 0
  assert.equal(r.skipStory('post', 1), false)
  assert.ok(r.skipStory('post', 0))
  assert.equal(r.skipStory('post', 0), false)
  assert.equal(saves, 1)
  assert.equal(exits, 1)
  assert.ok(finished(s, 'post'))
  assert.deepEqual(s.receipts.stories.paid, { 'post:starter': 1, 'post:wage': 1, 'post:rome': 1 })
  r.dispose()
})

for (const [width, height] of [[390, 844], [844, 390], [1280, 800]]) test('both fighters fill the held shot at ' + width, async () => {
  const { duelCamera } = await import('../stories/post/fights/view.js')
  const { bout } = await import('../stories/post/fights/first.js')
  globalThis.innerWidth = width
  globalThis.innerHeight = height
  const b = bout(newJourney())
  const camera = { hold(eye, aim, _, { fov, hideHero }) {
    assert.ok(hideHero)
    const c = new T.PerspectiveCamera(fov, width / height, 1, 470)
    c.position.copy(eye)
    c.lookAt(aim)
    c.updateMatrixWorld()
    const at = p => new T.Vector3(p.x, 1.25, p.z).project(c).x
    assert.ok(Math.abs(at(b.foe) - at(b.me)) * width / 2 > Math.min(width, height) * .34)
    for (const p of [b.foe, b.me]) {
      const feet = new T.Vector3(p.x, 0, p.z).project(c)
      const head = new T.Vector3(p.x, 2.52, p.z).project(c)
      assert.ok(Math.abs(feet.x) < .9 && Math.abs(head.x) < .9 && head.y < 1 && feet.y > -.82)
      assert.ok((head.y - feet.y) / 2 > .36, String(head.y - feet.y))
    }
  } }
  duelCamera({ camera }, new T.Group(), b)
})

for (const paused of [true, false]) test('First Day finishes before ' + (paused ? 'paused skip' : 'first contact'), async () => {
  const s = newJourney(), gold = s.gold, root = new T.Group()
  const mapExtras = [], saved = [], messages = []
  if (paused) {
    assert.ok(follow(s, 'post', { key: 'tab', raw: null }))
    assert.ok(follow(s, null))
  }
  for (const [key] of lessons) if (key !== 'quay') assert.ok(advanceLesson(s, key))
  const host = {
    s, p: { ...story.places[story.start.place] }, mapExtras, view: { rootAt: () => root },
    hud() {}, close() {}, notify(text) { messages.push(text) },
    save() { saved.push(structuredClone(s)) }, source: () => ({ key: 'tab', raw: null }),
  }
  const r = runtime(host, [spec])
  assert.ok(paused ? r.skipStory('post', 0) : r.start('post'))
  assert.deepEqual(messages, [])
  assert.equal(saved.length, 1)
  assert.equal(saved[0].gold, gold + 10)
  assert.equal(saved[0].bag.bread, 2)
  assert.ok(finished(saved[0], 'post'))
  assert.equal(mapExtras.length, 0)
  assert.equal(r.goal, null)
  assert.equal(r.start('post'), false)
  assert.equal(r.skipStory('post', 0), false)
  assert.equal(s.gold, gold + 10)
  r.dispose()
})


// Exercise the shipped HUD branch with the normal street strip unavailable.
test('the room yields to speech, hands and the walk back out, then returns on Leave', () => {
  const main = readFileSync(new URL('../main.js', import.meta.url), 'utf8')
  const draw = Function('document', '$', 'stories', 's', 'view',
    main.slice(main.indexOf("  document.body.toggleAttribute('data-story-here'"), main.indexOf("  $('#storySkip').hidden")))
  const nodes = {}, $ = id => nodes[id] ??= { style: {}, dataset: {} }
  const body = { dataset: {}, toggleAttribute() {} }
  for (const [inside, place] of [[true, ''], [false, 'Basilica']]) {
    const story = { goal: {}, atGoal: true, line: ['Prima', 'I can sign.', 'Continue'] }
    const paint = () => draw({ body }, $, story, { bath: { inside } }, { place })
    const first = $('#storyCaption button'), leave = $('#storyCaption button:last-child')
    paint()
    assert.equal(body.dataset.story, 'hands')
    assert.equal(first.textContent, 'Continue')
    assert.equal(first.dataset.act, 'advance')
    assert.equal(leave.style.display, 'block')
    story.presentation = 'hands'
    paint()
    assert.equal(first.dataset.act, 'storyLeave')
    assert.equal(leave.style.display, '')
    story.presentation = ''
    story.atGoal = false
    story.line[2] = 'Go'
    paint()
    if (inside) {
      assert.equal(first.hidden, false)
      assert.equal(first.textContent, 'Go')
      assert.equal(first.dataset.act, 'advance')
    }
    story.goal = null
    paint()
    assert.equal(body.dataset.story, '')
    assert.equal(leave.style.display, '')
  }
})

test('the live auction clears the foreground, including a stall set up mid-shot', () => {
  const main = readFileSync(new URL('../main.js', import.meta.url), 'utf8')
  const install = Function('view', 'stories', 'mapExtras', 'episodes',
    'let streetOffer\n' + main.slice(main.indexOf('const stageEvent = view.stage'), main.indexOf('const feud = campaign')) +
    '\nreturn () => streetOffer?.()')
  const story = { atGoal: false }, pins = [], at = { x: 54, z: 10 }
  let drawn
  const view = { stage(place) { drawn = place } }
  const refresh = install(view, story, pins, [['Public auction']])
  view.stage(at, 0)
  assert.equal(drawn, at)
  story.atGoal = true
  refresh()
  assert.equal(drawn, null)
  view.stage(at, 0)
  assert.equal(drawn, null)
  assert.equal(pins[0].name, 'Public auction')
  story.atGoal = false
  refresh()
  assert.equal(drawn, at)
  view.stage(null)
  refresh()
  assert.equal(drawn, null)
  assert.equal(pins.length, 0)
})
