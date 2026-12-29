import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Group } from 'three'
import { storyNotices } from '../src/ui/notices.js'
import { runtime } from '../stories/runtime.js'
import { registerStory } from '../stories/engine.js'
import { fresh } from '../src/game/game.js'
import { reed } from './fixtures/stories/play.js'

for (const mode of ['scene', 'ring', 'street', 'hands']) test(mode + ' holds cards, level, new quest and chat until the city returns', async () => {
  let ctx, end
  const id = 'present-' + mode
  const story = registerStory({ ...reed, id, files: ['stories/' + id + '/story.js'],
    world: async () => ({ mount(c) { ctx = c; return { dispose() {} } } }),
  })
  const p = { ...reed.places.stall }
  const r = runtime({
    s: fresh(), p, view: { rootAt: () => new Group() },
    source: () => ({ key: 'tab', raw: null }), save() {}, hud() {}, close() {}, stop() {},
    startArena(_, opts) { end = opts.onEnd; return () => {} },
  }, [story])
  assert.equal(r.atGoal, false)
  r.start(id)
  await r.ready
  assert.equal(r.atGoal, true)
  p.x += 40
  assert.equal(r.atGoal, false)
  p.x -= 40
  const seen = [], queue = storyNotices(() => r.presentation)
  const onEnd = () => {}
  if (mode === 'scene') ctx.play({ seconds: 2, lines: [], run() {} }, { onEnd })
  else if (mode === 'hands') { ctx.act('ask'); await r.ready }
  else ctx.fight('vault-thief', { onEnd, mount: mode === 'ring' ? (_, opts) => {
    end = opts.onEnd
    return { dispose() {} }
  } : undefined })
  assert.equal(r.presentation, mode)
  const css = readFileSync(new URL('../styles/quests.css', import.meta.url), 'utf8')
  const hidden = css.slice(css.indexOf('body:is([data-story=scene]'), css.indexOf('display: none !important;', css.indexOf('body:is([data-story=scene]')))
  assert.ok(hidden.includes('[data-story=' + mode + ']'))
  for (const name of ['#notice', '#stamp', '#questCard', '#trail', '#mpLog', '#radar', '#stick', 'nav', '#dock'])
    assert.ok(!hidden.includes(name), name + ' cannot be an exception')
  const show = name => () => seen.push(name)
  for (const id of ['contract']) queue.push({ id, show: show(id), hide() {}, secs: 1 })
  for (const id of ['level', 'new quest', 'title', 'level', 'multiplayer', 'multiplayer']) assert.ok(queue.defer(show(id)))
  for (let i = 0; i < 30; i++) queue.tick(1)
  assert.deepEqual(seen, [])
  if (mode === 'scene') r.frame(2)
  else if (mode === 'hands') r.pause()
  else end('left')
  assert.equal(r.presentation, '')
  for (let i = 0; i < 30; i++) queue.tick(1)
  assert.deepEqual(seen, ['contract', 'level', 'new quest', 'title', 'level', 'multiplayer', 'multiplayer'])
  assert.equal(queue.defer(show('outside')), false)
  assert.equal(queue.current, null)
  assert.deepEqual(queue.waiting, [])
  r.dispose()
})

import { coveredBy } from '../stories/ctx.js'
import { PerspectiveCamera, Vector3 } from 'three'

test('hands guards the target on both phone layouts and desktop until leaving the place or pausing', async t => {
  const prior = globalThis.document
  t.after(() => { if (prior) globalThis.document = prior; else delete globalThis.document })
  const p = { ...reed.places.stall }, s = fresh()
  const view = { rootAt: () => new Group() }
  for (const kind of ['object', 'count', 'choose', 'follow', 'requested']) {
    let ctx
    const id = 'hands-' + kind
    const a = { ...reed.actions[1], type: ['follow', 'requested'].includes(kind) ? 'reach' : kind, at: 0, options: ['red', 'blue'] }
    const spec = registerStory({ ...reed, id, files: ['stories/' + id + '/story.js'], actions: [a],
      world: async () => ({ mount(c) {
        ctx = c
        if (kind === 'follow') c.follow(new Group())
        return { hands: kind === 'requested', dispose() {} }
      } }),
    })
    const r = runtime({ s, p, view, source: () => ({ key: 'tab', raw: null }), save() {}, hud() {}, close() {} }, [spec])
    assert.ok(r.start(id))
    assert.equal(r.presentation, '')
    await r.ready
    assert.equal(r.presentation, 'hands')
    for (const [width, height] of [[390, 844], [844, 390], [1280, 800]]) {
      view.renderer = { domElement: { clientWidth: width, clientHeight: height } }
      const lens = view.drawnCamera = new PerspectiveCamera(40, width / height, .1, 100)
      lens.position.z = 3
      lens.updateMatrixWorld()
      globalThis.document = {
        elementFromPoint: (x, y) => x === width / 2 && y === height / 2 ? { id: 'world' } : { id: 'dock' },
        querySelector: () => ({ getBoundingClientRect: () => ({ top: 8, bottom: 72, left: 20, right: width - 20 }) }),
      }
      assert.equal(ctx.coveredBy(new Vector3()), null)
      assert.equal(ctx.coveredBy(new Vector3(0, 0, 5)), 'offscreen')
      assert.equal(coveredBy([width / 2, 40]), '#storyCaption')
      assert.equal(coveredBy({ x: 2, y: height - 1 }), '#dock')
    }
    p.z += 15
    r.frame(.1)
    assert.equal(r.presentation, '')
    p.z -= 15
    r.frame(.1)
    assert.equal(r.presentation, 'hands')
    r.pause()
    assert.equal(r.presentation, '')
    assert.equal(s.quests['st-' + id].at, 0)
    r.dispose()
  }
})

test('speech during mount and the film before a touch stay in the hands bar', async () => {
  const id = 'preface', seen = []
  let ctx, r
  const spec = registerStory({ ...reed, id, files: ['stories/' + id + '/story.js'],
    actions: [{ ...reed.actions[1], at: 0 }],
    world: async () => ({ mount(c) {
      ctx = c
      c.say('Maker', 'I made this.')
      return { dispose() {} }
    } }),
  })
  r = runtime({
    s: fresh(), p: { ...reed.places.stall }, view: { rootAt: () => new Group() },
    source: () => ({ key: 'tab', raw: null }), save() {}, stop() {}, close() {},
    notify() { seen.push('street') }, hud() { if (r.line?.[1] !== spec.actions[0].goal.text) seen.push(r.presentation) },
  }, [spec])
  assert.ok(r.start(id))
  await r.ready
  assert.equal(r.line[1], 'I made this.')
  ctx.play({ seconds: 2, lines: [{ at: 0, who: 'Maker', text: 'Look at the rim.' }], run() {} },
    { onEnd: () => ctx.prompt('Hint', null, { text: 'Tap the rim.' }) })
  assert.equal(r.filming, true)
  assert.equal(r.line[1], 'Look at the rim.')
  r.frame(2)
  assert.equal(r.filming, false)
  assert.equal(r.line[1], 'Tap the rim.')
  assert.deepEqual([...new Set(seen)], ['hands'])
  r.dispose()
})

test('quest waits through the last touch, silent film, next mount and the first stride', async () => {
  const id = 'dust-walk', p = { ...reed.places.stall }
  const other = { ...p, x: p.x + 20 }
  let ctx
  const spec = registerStory({ ...reed, id, files: ['stories/' + id + '/story.js'],
    places: { ...reed.places, other },
    actions: [{ ...reed.actions[1], at: 0 }, { ...reed.actions[1], id: 'dust', at: 20 },
      { ...reed.actions[0], at: 30, goal: { ...reed.actions[0].goal, place: 'other' } }],
    world: async () => ({ mount(c) { ctx = c; return { dispose() {} } } }),
  })
  const r = runtime({
    s: fresh(), p, view: { rootAt: () => new Group() }, notify: assert.fail,
    source: () => ({ key: 'tab', raw: null }), save() {}, stop() {}, close() {}, hud() {},
  }, [spec])
  const seen = [], queue = storyNotices(() => r.holdNotices)
  function hold(message) {
    assert.ok(queue.defer(() => seen.push(message)))
    queue.tick(2)
    assert.deepEqual(seen, [])
  }
  assert.ok(r.start(id))
  await r.ready
  hold('last touch')
  assert.ok(ctx.act('mark', { object: 'basket' }).ok)
  hold('loading')
  await r.ready
  assert.equal(r.presentation, 'hands')
  assert.ok(ctx.commit('dust', { object: 'basket' }, { seconds: 2, lines: [], run() {} }).ok)
  hold('film')
  r.frame(2)
  await r.ready
  r.frame(.1)
  assert.equal(r.presentation, '')
  assert.equal(r.line[2], 'Go')
  hold('still here')
  p.x += .5
  r.frame(.1)
  assert.equal(r.holdNotices, false)
  for (let i = 0; i < 20; i++) queue.tick(1)
  assert.deepEqual(seen, ['last touch', 'loading', 'film', 'still here'])
  r.dispose()
})
test('levels wait until a story’s talk is over, and none of several is lost, nor by the page of the finished story', () => {
  let held = false, talk = false, up = ''
  const seen = [], q = storyNotices(() => held, () => talk), show = (n) => () => (seen.push(n), (up = n)), hide = () => (up = '')
  held = true
  assert.ok(q.defer(show('first'), hide, 2.8, show('first again')))
  held = false
  q.push({ id: 'level b', secs: 2.8, show: show('b'), hide, cover: hide })
  q.tick(0.1)
  q.tick(0.3)
  assert.equal(up, 'first')
  talk = true // the panel opens over it
  q.tick(0.1)
  assert.equal(up, '')
  q.push({ id: 'level c', secs: 2.8, show: show('c'), hide, cover: hide })
  for (let i = 0; i < 100; i++) q.tick(0.1)
  assert.equal(up, '', 'nothing over the faces')
  talk = false
  for (let i = 0; i < 200; i++) q.tick(0.1)
  assert.deepEqual(seen, ['first', 'first again', 'b', 'c'])
  assert.equal(q.current, null)
})
