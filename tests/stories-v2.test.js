import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Mesh, BoxGeometry, PerspectiveCamera } from 'three'
import { runtime } from '../stories/runtime.js'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { registerStory, begin, act } from '../stories/engine.js'
import { reed } from './fixtures/stories/play.js'

const spec = (id, step, extra) => ({
  ...reed, id, files: ['stories/' + id + '/story.js'],
  actions: [{ ...reed.actions[0], ...step }], ...extra,
})
const fee = { key: 'fee', denarii: 2 }
const honour = { key: 'honour', dignitas: 1 }
const loaf = { key: 'loaf', items: { bread: 1 } }
const reload = s => restore(JSON.stringify(saveFile(s)), null)

test('single and plural grants share a namespace, a draft and the receipt book', () => {
  for (const awards of [null, {}, [null], [fee], [loaf, loaf], [{ key: 'x', asses: -1 }]])
    assert.throws(() => registerStory(spec('fees', { award: fee, awards })), /award/)
  registerStory(spec('fees', { award: fee, awards: [loaf, honour] }, { convert: () => ({ paid: ['loaf'] }) }))
  const s = fresh(), gold = s.gold, bread = s.bag.bread
  assert.ok(begin(s, 'fees'))
  s.dignitas = -1
  const before = structuredClone(s)
  assert.equal(act(s, 'fees', 'ask', 0).ok, false)
  assert.deepEqual(s, before)
  s.dignitas = 999
  const result = act(s, 'fees', 'ask', 0)
  assert.deepEqual(result.award, fee)
  assert.deepEqual(result.awards, [fee, honour])
  assert.ok(result.repeat)
  const copy = reload(s)
  assert.ok(act(copy, 'fees', 'ask', 0).stale)
  assert.equal(copy.gold, gold + 2)
  assert.equal(copy.dignitas, 1000)
  assert.equal(copy.bag.bread, bread)
  assert.deepEqual(copy.receipts.stories.paid, { 'fees:fee': 1, 'fees:loaf': 1, 'fees:honour': 1 })
})

function street(story, s = fresh()) {
  const writes = [], root = new Group()
  const host = {
    s, writes, p: { ...reed.places.stall }, view: { rootAt: () => root },
    source: () => ({ store: {}, key: 'new', raw: null }), save: () => writes.push(reload(s)),
    hud() {}, notify() {}, close() {}, stop() {}, btn: (_, a) => a, actions: a => a,
    display(_, title, body) { host.body = body },
  }
  const r = runtime(host, [story])
  assert.ok(r.start(story.id))
  writes.length = 0
  return { host, r, s, writes }
}

test('Post skip and played exit each write one complete save even after partial payment', async () => {
  let ctx
  const story = registerStory(spec('post', {}, {
    actions: [{ ...reed.actions[0], award: fee }, { ...reed.actions[1], exitOpening: true, awards: [loaf, honour] }],
    skip(state) {
      assert.deepEqual(state.paid, ['fee'])
      return { state: { at: 10, flags: { skipped: true } }, grants: [fee, loaf, honour] }
    },
    world: async () => ({ mount(c) { ctx = c; return { dispose() {} } } }),
  }))
  for (const skipped of [false, true]) {
    const { r, s, writes, host } = street(story, { ...fresh(), intro: 2, dignitas: -1 })
    const gold = s.gold
    await r.ready
    assert.ok(ctx.act('ask').ok)
    await r.ready
    assert.equal(writes.shift().intro, 2)
    assert.equal(r.skipId, 'post')
    assert.ok(r.skipStory('post'))
    assert.match(host.body, /storySkip post 1/)
    assert.equal(r.skipStory('post', 0), false)
    const finish = () => skipped ? r.skipStory('post', 1) : ctx.act('mark', { object: 'basket' }).ok
    assert.equal(finish(), false)
    assert.equal(s.intro, 2)
    assert.equal(s.bag.bread, undefined)
    assert.equal(writes.length, 0)
    s.dignitas = 999
    if (skipped) {
      r.pause()
      writes.length = 0
      assert.match(JSON.stringify(r.rows()), /storySkip post/)
    }
    assert.ok(finish())
    assert.equal(finish(), false)
    assert.equal(writes.length, 1)
    const [saved] = writes
    assert.equal(saved.intro, undefined)
    assert.equal(saved.quests['st-post'].done, true)
    assert.equal(saved.quests['st-post'].at, 10)
    assert.equal(saved.gold, gold + 2)
    assert.equal(saved.bag.bread, 1)
    assert.equal(saved.dignitas, 1000)
    assert.ok(r.rows().every(q => q.id !== 'st-post' || q.status === 'done'))
    assert.equal(r.skipId, null)
    r.dispose()
  }
})

test('purse, inventory, meal and equipment use the live game and roll back with the award', async () => {
  let ctx
  const story = registerStory(spec('goods', { award: honour, needs: { touched: true } }, {
    world: async () => ({ mount(c) { ctx = c; return { dispose() {} } } }),
  }))
  const { r, s, writes } = street(story)
  s.kit.owned.push('parma')
  s.bag.oil = 2
  await r.ready
  const effects = [ctx.pay(17), ctx.take('oil', 2), ctx.give('bread'), ctx.eat(), ctx.equip('parma')]
  const gold = s.gold
  assert.ok(ctx.has('oil', 2))
  assert.equal(ctx.has('fake'), false)
  assert.equal(ctx.has('bread'), false)
  const attempt = (effects, touched = true) => ctx.act('ask', { touched, effects })
  for (const bad of [ctx.pay(-2), ctx.pay(1.5), ctx.pay(999999), ctx.take('oil'), ctx.give('fake'),
    ctx.give('grain', -1), ctx.eat(), ctx.equip('cap'), null, { op: 'fake' }]) {
    const before = structuredClone(s)
    assert.equal(attempt([...effects, bad]).ok, false)
    assert.deepEqual(s, before)
  }
  assert.equal(attempt(effects, false).ok, false)
  s.dignitas = -1
  const before = structuredClone(s)
  assert.equal(attempt(effects).ok, false)
  assert.deepEqual(s, before)
  s.dignitas = 999
  assert.ok(attempt(effects).ok)
  assert.ok(attempt(effects).stale)
  assert.equal(writes.length, 1)
  const [saved] = writes
  assert.equal(saved.gold, gold - 2)
  assert.equal(saved.asses, 15)
  assert.equal(saved.kit.shield, 'parma')
  assert.ok(saved.meal > 0)
  assert.deepEqual(saved.bag, {})
  assert.equal(ctx.has('oil'), false)
  r.dispose()
})

test('hint never performs the gesture, held and dragged picks follow the displayed lens', async () => {
  const seen = []
  let actions = 0
  const story = registerStory(spec('touch', { type: 'object' }, {
    world: async () => ({ mount(ctx) {
      ctx.prompt('Bake', () => actions++, { who: 'Baker', text: 'Touch the dough' })
      ctx.camera.hold([0, 2, 4], [0, 0, 0], 3, { hideHero: true, fov: 30 })
      const mesh = new Mesh(new BoxGeometry())
      ctx.scene.add(mesh)
      ctx.tap = hit => seen.push(hit)
      return { dispose() { mesh.geometry.dispose(); mesh.material.dispose() } }
    } }),
  }))
  const { host, r } = street(story)
  await r.ready
  assert.deepEqual(r.line, ['Baker', 'Touch the dough', 'Hint'])
  r.advance()
  assert.equal(actions, 0)
  for (const [width, height] of [[390, 844], [1280, 800]]) {
    const { eye, aim, fov } = r.shot
    const camera = host.view.drawnCamera = new PerspectiveCamera(fov, width / height, 1, 470)
    host.view.camera = new PerspectiveCamera()
    host.view.renderer = { domElement: { clientWidth: width, clientHeight: height } }
    camera.position.fromArray(eye)
    camera.lookAt(...aim)
    camera.updateMatrixWorld()
    const x = width / 2, y = height / 2
    assert.ok(r.press(x, y)(x + 20, y, true, .7))
    const drag = seen.pop()
    assert.equal(drag.held, .7)
    assert.equal(drag.object, drag.dragObject)
    assert.ok(drag.point.x > drag.dragFrom.x)
    assert.ok(r.press(x, y)(width - 1, height - 1, true, .2))
    const miss = seen.pop()
    assert.equal(miss.object, null)
    assert.equal(miss.dragObject, drag.dragObject)
    assert.ok(miss.point.distanceTo(miss.dragFrom) > .5)
    const projected = miss.point.clone().project(camera)
    assert.ok(projected.x > .98 && projected.y < -.98)
    assert.ok(r.tap(x, y))
    assert.equal(seen.pop().held, undefined)
  }
  const late = r.press(640, 400)
  r.frame(4)
  assert.equal(r.shot, null)
  r.dispose()
  late(640, 400, false, .1)
  assert.equal(seen.length, 0)
})

test('custom street ring owns taps and clock, reports once, leaves no scenery on retry or exit', async () => {
  const { questTick, questSend, FOES } = await import('../src/arena/arena.js')
  const outcomes = []
  let ctx, q, ticks = 0, freed = 0, stale
  const story = registerStory(spec('ring', { type: 'fight' }, {
    world: async () => ({ mount(c) {
      ctx = c
      return { tick() { ticks++ }, dispose() {} }
    } }),
  }))
  const { host, r } = street(story)
  await r.ready
  const camera = host.view.drawnCamera = new PerspectiveCamera(49, 1, 1, 470)
  camera.position.set(0, 1, 4)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  host.view.renderer = { domElement: { clientWidth: 400, clientHeight: 400 } }
  const def = { foes: [{ ...FOES.thief, max: 1, moves: [], hit: 0 }] }
  let entered
  function mount(c, { create, onEnd, phase }) {
    entered = phase
    stale = onEnd
    c.camera.hold([0, 1, 4], [0, 0, 0], 0)
    const me = { x: 0, z: 0 }
    q = create({ centre: me, spots: [{ x: 0, z: 1 }], random: () => .1 })
    const mesh = new Mesh(new BoxGeometry())
    c.scene.add(mesh)
    return {
      tap({ object }) { assert.equal(object, mesh); questSend(q, { t: 'fight', k: q.foes[0].id }) },
      tick(dt) {
        questTick(q, dt * 1000, me)
        if (q.status !== 'play') onEnd(q.status)
      },
      leave() { onEnd('lost') },
      dispose() { freed++; mesh.geometry.dispose(); mesh.material.dispose() },
    }
  }
  const start = () => ctx.fight(def, { mount, onEnd: (status, stats) => outcomes.push([status, stats]) })
  assert.ok(start())
  assert.equal(start(), false)
  assert.equal(r.line[2], 'Leave')
  assert.equal(r.presentation, 'ring')
  assert.match(r.health, /1 \/ 1$/)
  assert.ok(r.shot)
  r.frame(.1)
  assert.equal(q.t, 100)
  assert.equal(ticks, 0)
  assert.ok(r.tap(200, 200))
  for (let i = 0; r.ring && i < 200; i++) r.frame(.1)
  assert.ok(q.stats.taken > 0) // A successful strike always lands at least one damage.
  assert.deepEqual(outcomes, [['won', { phase: 0, dodged: false, hurt: true, ate: false }]])
  assert.equal(r.shot, null)
  assert.equal(r.presentation, '')
  assert.equal(ctx.scene.children.length, 0)
  const first = stale
  assert.ok(start())
  first('won')
  stale('lost', { phase: 1, hurt: true, ate: true, dodged: true })
  assert.deepEqual(outcomes[1], ['lost', { phase: 1, hurt: true, ate: true, dodged: true }])
  assert.equal(r.presentation, 'retry')
  assert.equal(r.line[2], 'Retry')
  assert.equal(r.skipId, null)
  assert.ok(r.advance())
  assert.equal(r.presentation, 'ring')
  assert.equal(entered, 1)
  r.advance()
  assert.ok(start())
  r.dispose()
  stale('won')
  assert.deepEqual(outcomes.map(([status]) => status), ['won', 'lost', 'left', 'left'])
  assert.equal(freed, 4)
})

test('unknown sounds stay quiet, callback faults retire only their visit and log once', async () => {
  const log = [], played = [], warn = console.warn
  console.warn = e => log.push(e)
  try {
    for (const key of ['sound', 'say', 'tick', 'onEnd']) {
      let ctx
      const story = registerStory(spec('fault-' + key, {}, {
        world: async () => ({ mount(c) {
          ctx = c
          return { tick() { throw Error(key) }, dispose() { throw Error('cleanup') } }
        } }),
      }))
      const { host, r, writes } = street(story)
      host.sound = value => played.push(value)
      host.notify = () => { throw Error('say') }
      await r.ready
      ctx.sound(['hit', 'miss', 'snap', 'tap', 'coin', 'door', 'water', 'fire', 'other'])
      assert.equal(played.splice(0).length, 8)
      if (key === 'sound') {
        host.sound = () => { throw Error(key) }
        ctx.sound('snap')
      }
      if (key === 'say') ctx.say('', key)
      if (key === 'onEnd') ctx.play({ seconds: 0, run() {}, lines: [] }, { onEnd() { throw Error(key) } })
      r.frame(.1)
      r.frame(.1)
      assert.equal(r.goal, null)
      assert.deepEqual(log.splice(0).map(e => e.message), [key])
      assert.equal(writes.length, 0)
      r.dispose()
    }
  } finally { console.warn = warn }
})

test('a clearing faces passers inwards on open ground and expires with the visit', async () => {
  let ctx, active
  const story = registerStory(spec('space', {}, {
    world: async () => ({ mount(c) { ctx = c; return { dispose() {} } } }),
  }))
  const { host, r } = street(story)
  host.view.storyClearing = c => active = c
  await r.ready
  const at = { x: 0, z: 8 }
  const stop = ctx.clearing(at, 3)
  ctx.clearing(at, 4)
  stop()
  assert.equal(active.r, 4)
  const walker = {}
  assert.equal(active.watch(walker, 8, 8), null)
  const edge = active.watch(walker, 1, 8)
  assert.ok(Math.hypot(edge.x, edge.z - 8) > 4)
  assert.ok(Math.abs(edge.x + 4.45 * Math.sin(edge.yaw)) < .01)
  assert.equal(active.watch(walker, 2, 9), edge)
  r.dispose()
  assert.equal(active, null)
  assert.equal(ctx.clearing(at, 3), false)
})

import { flag } from '../src/quests/quests.js'
import { titleOf } from '../stories/old.js'

test('title and fee share the step save and neither old nor new work demotes a scriba', async () => {
  const post = { key: 'post', title: 'junior-scriba' }
  assert.throws(() => registerStory(spec('bad-title', { award: { ...post, title: 'emperor' } })), /award/)
  let ctx
  const story = registerStory(spec('clerk', { awards: [post, honour] }, {
    world: async () => ({ mount(c) { ctx = c; return { dispose() {} } } }),
  }))
  for (const higher of [false, true]) {
    const { r, s, writes } = street(story)
    await r.ready
    if (higher) flag(s, 'title', 'scriba')
    s.dignitas = -1
    const first = structuredClone(s)
    assert.equal(ctx.act('ask').ok, false)
    assert.deepEqual(s, first)
    s.dignitas = 999
    assert.ok(ctx.act('ask').ok)
    assert.equal(writes.length, 1)
    const [saved] = writes
    assert.equal(titleOf(saved), higher ? 'scriba' : 'junior-scriba')
    assert.ok(saved.quests['st-clerk'].done)
    assert.equal(saved.receipts.stories.paid['clerk:post'], 1)
    flag(saved, 'title', 'scriba')
    flag(saved, 'title', 'junior-scriba')
    assert.equal(titleOf(reload(saved)), 'scriba')
    r.dispose()
  }
})

for (const kind of ['fight', 'object']) test(kind + ' is banked before the first closing frame, even on reload', async () => {
  let ctx, end, last
  const id = 'closing-' + kind
  const story = registerStory(spec(id, {}, {
    actions: [{ ...reed.actions[0], type: kind, award: fee }, { ...reed.actions[3], award: undefined }],
    world: async () => ({ mount(c) { ctx = c; return { dispose() {} } } }),
  }))
  const { host, r, writes, s } = street(story)
  const gold = s.gold
  await r.ready
  const first = ctx
  const after = { seconds: 4, lines: [{ at: 0, who: 'Maker', text: 'Paid.' }], run(c, t) {
    assert.equal(writes.length, 1)
    c.camera.hold([1, 2, 3], [0, 0, 0], 3)
    last = t
  } }
  if (kind === 'fight') {
    ctx.fight({}, { mount(_, options) { end = options.onEnd; return { dispose() {} } },
      after, onEnd(status, _, result) { assert.equal(status, 'won'); assert.ok(result.ok) } })
    end('won')
  } else assert.ok(ctx.commit('ask', {}, after).ok)
  assert.equal(last, 0)
  assert.equal(r.presentation, 'scene')
  assert.equal(r.line[1], 'Paid.')
  assert.ok(r.shot)
  assert.equal(first.act('ask').ok, false)
  const saved = writes[0]
  assert.equal(saved.gold, gold + 2)
  assert.equal(saved.quests['st-' + id].at, 30)
  const resumed = runtime({ ...host, s: saved }, [story])
  await resumed.ready
  assert.equal(resumed.presentation, '')
  assert.equal(resumed.line[2], 'Tell')
  resumed.dispose()
  r.advance()
  await r.ready
  assert.equal(r.line[2], 'Tell')
  assert.equal(writes.length, 1)
  r.dispose()
})

test('the common fee always pays, the private fee needs the recorded choice', async () => {
  const common = { key: 'common', denarii: 45 }
  const privateFee = { key: 'private', denarii: 30, choice: 'rufus' }
  const both = { key: 'word', xp: { Oratory: 20 }, choice: ['flavia', 'rufus'] }
  const step = { type: 'choose', options: ['flavia', 'rufus'], award: common, awards: [privateFee, both] }
  for (const choice of [[], ['rufus', 'rufus'], null, 'wrong'])
    assert.throws(() => registerStory(spec('ledger', { ...step, awards: [{ ...privateFee, choice }] })), /award choice/)
  let ctx
  const story = registerStory(spec('ledger', step, {
    world: async () => ({ mount(c) { ctx = c; return { dispose() {} } } }),
    skip: () => ({ at: 0, choice: 'flavia', awards: [common, privateFee, both] }),
  }))
  for (const choice of ['flavia', 'rufus', 'skip']) {
    const { s, r, writes } = street(story)
    await r.ready
    const gold = s.gold, xp = s.xp.Oratory
    const result = choice === 'skip' ? r.skipStory('ledger', 0) : ctx.act('ask', { choice }).ok
    assert.ok(result)
    assert.equal(writes.length, 1)
    const [saved] = writes
    assert.equal(saved.gold, gold + (choice === 'rufus' ? 75 : 45))
    assert.equal(saved.xp.Oratory, xp + 20)
    assert.equal(saved.receipts.stories.paid['ledger:private'], choice === 'rufus' ? 1 : undefined)
    r.dispose()
  }
})

test('contact line is plain text and a loss uses the story retry or leaves without a skip', async () => {
  let ctx, end, retried = 0
  const story = registerStory(spec('again', {}, {
    start: { ...reed.start, line: 'Ask <Marcus> for help.' },
    world: async () => ({ mount(c) { ctx = c; return { dispose() {} } } }),
  }))
  const { r, host } = street(story)
  await r.ready
  assert.ok(r.contact('again'))
  assert.match(host.body, /Ask &lt;Marcus&gt; for help/)
  let phase
  host.startArena = (_, opts) => { phase = opts.phase; end = opts.onEnd; return () => {} }
  ctx.fight({}, { onEnd() {} })
  end('lost', { phase: 1 })
  assert.equal(r.presentation, 'retry')
  r.advance()
  assert.equal(phase, 1)
  end('left')
  const fight = () => ctx.fight({}, { onEnd() {
    ctx.prompt('Try again', () => { retried++ }, { kind: 'speech' })
  } })
  fight()
  end('lost')
  assert.equal(r.presentation, 'retry')
  assert.equal(r.skipId, null)
  assert.equal(r.skipStory('again'), false)
  r.advance()
  assert.equal(retried, 1)
  fight()
  end('lost')
  r.pause()
  assert.equal(r.presentation, '')
  assert.equal(r.goal, null)
  r.dispose()
})
