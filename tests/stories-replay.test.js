import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { credits, prepare } from '../stories/old.js'
import { goods, section } from '../stories/store.js'
import { act, begin, checkpoint, current, finished, follow, playing, registerStory, replay, skip } from '../stories/engine.js'
import { reed, clay } from './fixtures/stories/play.js'

const reload = s => restore(JSON.stringify(saveFile(s)), null)
const source = { key: 'tab', raw: null }
const book = s => s.receipts.stories
const slot = s => book(s).slots.reed
const first = reed.actions[0]
const spec = registerStory({ ...reed, replaces: ['kiln'],
  actions: [first, { ...reed.actions[2], options: ['flavia', 'rufus'],
    awards: [{ key: 'fee', denarii: 45, title: 'scriba', kit: ['scribaring'], dignitas: 3 },
      { key: 'private', choice: 'rufus', denarii: 30 }] },
  { ...first, id: 'report', at: 30, award: { key: 'last', denarii: 6, items: { bread: 1 } } }],
})
const claySpec = registerStory(clay)
registerStory({ ...reed, id: 'post', files: ['stories/post/story.js'] })
function seed(done) {
  const s = fresh()
  s.quests.kiln = { at: 3, flags: { answer: 'original' } }
  assert.ok(follow(s, 'reed', source))
  assert.ok(act(s, 'reed', 'ask', 0).ok)
  assert.ok(act(s, 'reed', 'colour', 1, { choice: 'flavia' }).ok)
  assert.ok(checkpoint(s, 'reed', { mark: 'first' }))
  if (done) assert.ok(act(s, 'reed', 'report', 2).ok)
  return reload(s)
}

for (const done of [false, true]) test('separate choices, receipts and checkpoints through reload, done=' + done, () => {
  let s = seed(done)
  const expected = structuredClone(s), token = slot(s).token, original = s.quests['st-reed']
  assert.equal(replay(s, 'reed', token - 1), false)
  assert.deepEqual(s, expected)
  assert.ok(replay(s, 'reed', token))
  assert.equal(s.quests['st-reed'], original)
  book(expected).paid['reed:private'] = 1
  assert.deepEqual(book(s).paid, book(expected).paid)
  assert.equal(credits(s).has('kiln'), done)
  assert.equal(finished(s, 'reed'), done)
  assert.equal(skip(s, 'reed', token).ok, false)
  assert.equal(act(s, 'reed', 'ask', token).stale, true)
  assert.ok(checkpoint(s, 'reed', { mark: 'again' }))
  s = reload(s)
  assert.equal(current(s, 'reed').id, 'ask')
  assert.equal(slot(playing(s, 'reed')).data.mark, 'again')
  assert.equal(slot(s).data.mark, 'first')
  assert.ok(act(s, 'reed', 'ask', token + 1).ok)
  const result = act(s, 'reed', 'colour', token + 2, { choice: 'rufus' })
  assert.deepEqual(result.awards, [])
  assert.equal(s.quests['st-reed'].flags.colour, 'flavia')
  if (done) {
    assert.equal(playing(s, 'reed').quests['st-reed'].flags.colour, 'rufus')
    assert.ok(act(s, 'reed', 'report', token + 3).ok)
  } else {
    assert.ok(result.rejoined)
    assert.equal(result.next.id, 'report')
    assert.equal(book(s).paid['reed:last'], undefined)
    assert.deepEqual(s, expected)
    for (const live of [s, expected]) assert.ok(act(live, 'reed', 'report', token).ok)
    assert.equal(s.gold, fresh().gold + 51)
    assert.equal(s.bag.bread, 1)
  }
  assert.deepEqual(s, expected)
  assert.deepEqual(reload(s), expected)
})

test('abandon, disable and switch preserve the real run, including its previous tracking preference', async () => {
  for (const leave of ['pause', 'off', 'switch']) {
    const s = seed(false), expected = structuredClone(s)
    assert.ok(replay(s, 'reed', 2))
    assert.ok(act(s, 'reed', 'ask', 3).ok)
    book(expected).paid['reed:private'] = 1
    if (leave === 'pause') assert.ok(follow(s, null))
    if (leave === 'off') {
      await prepare(s, { reed: false })
      await prepare(s, { reed: true })
    }
    if (leave === 'switch') for (const live of [s, expected]) assert.ok(follow(live, 'clay', source))
    assert.deepEqual(s, expected)
  }
})

test('no free supplies, no repeated gift and no replay of the opening or corrupt data', () => {
  const s = seed(true), g = goods(s)
  assert.ok(begin(s, 'post'))
  assert.equal(replay(s, 'post', 0), false)
  assert.ok(replay(s, 'reed', 3))
  assert.equal(replay(s, 'reed', 3), false)
  const before = structuredClone(s)
  assert.equal(act(s, 'reed', 'ask', 4, { effects: [g.take('bread', 2)] }).ok, false)
  assert.deepEqual(s, before)
  assert.ok(act(s, 'reed', 'ask', 4, { effects: [g.take('bread'), g.give('clay')] }).ok)
  assert.deepEqual(s.bag, {})
  s.receipts.storyReplay.quest.flags.list = []
  assert.equal(section(s), null)
  assert.equal(follow(s, null), false)
})

import { Group } from 'three'
import { runtime } from '../stories/runtime.js'
function street(s, stories = [spec], backup = source) {
  const root = new Group(), saved = [], messages = []
  const host = {
    s, p: { ...reed.places.stall }, view: { rootAt: () => root }, mapExtras: [],
    source: () => backup, save: () => saved.push(reload(s)),
    hud() {}, notify(line) { messages.push(line) }, close() {}, stop() {},
    btn: (t, a) => t + '[' + a + ']', actions: a => a,
    display(_, title, body) { host.body = body },
  }
  return { host, r: runtime(host, stories), saved, messages }
}

const line = (r, id = 'reed') => r.rows().find(q => q.id === 'st-' + id)
const acts = q => [q?.act, ...(q?.more || []).map(m => m[1])].join(' ')
test('a tap in the Quests page follows a story not yet begun: pin and metres, not a step walked, and nothing begun', async () => {
  const { host, r } = street(reload(fresh()), [spec])
  assert.deepEqual([line(r).status, line(r).now, line(r).act], ['ready', false, 'storyTrack reed'])
  const before = reload(host.s), from = { ...host.p }
  Object.assign(host.p, { x: host.p.x + 60 })
  assert.equal(r.goal, null)
  assert.ok(r.track('reed'))
  assert.deepEqual([r.goal.x, r.goal.z], [line(r).at.x, line(r).at.z])
  assert.equal(host.p.x, from.x + 60)
  assert.ok(line(r).now && line(r).status === 'ready')
  assert.deepEqual([r.line[2], r.presentation, r.atGoal, r.skipId], ['Go', '', false, null])
  const { aim, ...rest } = reload(host.s)
  assert.equal(aim, 'reed')
  assert.deepEqual(rest, before)
  const again = street(reload(host.s), [spec])
  assert.ok(again.r.goal, 'still followed after a reload')
  again.r.pause()
  assert.equal(again.r.goal, null)
  assert.deepEqual(again.host.s, before)
  again.r.dispose()
  Object.assign(host.p, from)
  r.frame(.1)
  assert.equal(r.line[2], 'Talk')
  assert.ok(r.advance())
  assert.match(host.body, /Talk\[storyStart reed\]/)
  assert.ok(r.start('reed'))
  await r.ready
  assert.ok(line(r).now && line(r).status === 'active' && !('aim' in host.s))
})

test('Journal confirmation, finished contact on reload, world view, Leave and return to the prior tracker', async () => {
  let s = seed(true)
  assert.ok(follow(s, 'clay', source))
  const expected = structuredClone(s)
  book(expected).paid['reed:private'] = 1
  const specs = [spec, claySpec]
  const { host, r, saved } = street(s, specs)
  await r.ready
  assert.equal(host.mapExtras.length, 0)
  assert.deepEqual([line(r).status, line(r).act], ['done', 'storyReplay reed'])
  assert.ok(r.replayStory('reed'))
  assert.match(host.body, /Play it again from the start\? You keep everything you've earned\./)
  assert.match(host.body, /storyReplay reed 3/)
  assert.equal(saved.length, 0)
  assert.ok(r.replayStory('reed', '3'))
  assert.equal(r.replayStory('reed', '3'), false)
  await r.ready
  assert.equal(saved.length, 1)
  assert.equal(r.line[0], spec.name)
  assert.equal(r.skipId, null)
  assert.match(acts(line(r)), /storyLeave/)
  assert.ok(r.advance())
  assert.ok(r.advance())
  await r.ready
  assert.equal(r.line[2], 'Colour')
  assert.equal(s.receipts.storyReplay.slot.data.mark, 'basket')
  r.dispose()
  s = saved.at(-1)
  const back = street(s, specs)
  await back.r.ready
  assert.equal(back.r.line[2], 'Colour')
  back.r.pause()
  await back.r.ready
  assert.equal(back.r.line[0], claySpec.name)
  assert.equal(back.host.mapExtras.length, 0)
  assert.deepEqual(s, expected)
  back.r.dispose()
})

test('a legacy invitation remains until taken up, protected conversion runs once, then real work resumes', async () => {
  let conversions = 0, reconciliations = 0
  const name = 'porter', q = 'st-' + name
  const hooks = registerStory({ ...reed, id: name, files: ['stories/porter/story.js'],
    replaces: ['main', 'story0', 'nia', 'kiln'],
    convert() { conversions++; return { at: 20, flags: { original: true }, recap: 'First run' } },
    wages: { legacyRegistry: (_, r) => r, reconcile() { reconciliations++; return true } },
    world: async () => ({ mount(ctx) {
      const step = ctx.s.quests[q]
      ctx.prompt('Talk', () => ctx.act(step.at === 0 ? 'ask' : 'mark', { object: 'basket' }))
      return { dispose() {} }
    } }),
  })
  const note = r => line(r, name).old && line(r, name).status === 'done' && line(r, name).act === 'storyReplay ' + name
  for (const extra of [{}, { step: 7, choice: 'flavia' }, { side: { nia: 2 } }, { tales: [3, 0, 0] }]) {
    const { r } = street({ ...fresh(), ...extra }, [hooks])
    assert.equal(note(r), !!Object.keys(extra).length)
    r.dispose()
  }
  const s = fresh()
  s.quests.kiln = { at: 3, done: true }
  const before = structuredClone(s)
  const { r, saved } = street(s, [hooks])
  assert.ok(note(r))
  assert.ok(r.replayStory(name))
  // A refused backup leaves the invitation and the original save intact.
  const blocked = street(s, [hooks], null)
  assert.equal(blocked.r.replayStory(name, '-1'), false)
  assert.ok(note(blocked.r))
  blocked.r.dispose()
  assert.deepEqual(s, before)
  assert.ok(r.replayStory(name, '-1'))
  await r.ready
  assert.equal(saved.length, 1)
  assert.ok(!note(r))
  r.advance()
  await r.ready
  r.dispose()
  const back = street(saved.at(-1), [hooks])
  await back.r.ready
  assert.equal(conversions, 1)
  assert.equal(reconciliations, 1)
  assert.equal(back.r.line[1], hooks.actions[1].goal.text)
  back.r.advance()
  await back.r.ready
  assert.equal(back.r.line[1], hooks.actions[2].goal.text)
  assert.deepEqual(back.messages, ["From here it's new"])
  assert.equal(reconciliations, 2)
  assert.equal(note(back.r), false)
  assert.deepEqual(back.host.s.quests[q], { at: 20, flags: { original: true } })
  back.r.dispose()
})

import { PerspectiveCamera } from 'three'
import { treasury, convertedTreasury } from './fixtures/stories/play.js'
import { doorsSave } from './m2-doors-fixture.js'
import { quests } from '../quests/index.js'

test('three old treasury quests, Leave and a second replay through a reload and the final seal', async () => {
  const spec = registerStory(treasury)
  let s = doorsSave()
  for (const id of treasury.replaces) s.quests[id] = { at: quests[id].steps.length, done: true }
  assert.ok(follow(s, 'clay', source))
  assert.ok(follow(s, null))
  s = reload(s)
  const expected = convertedTreasury(s)
  function open() {
    const visit = street(s, [spec])
    Object.assign(visit.host.p, treasury.places.stall)
    return visit
  }
  for (const token of [-1, 0]) {
    const { r } = open()
    assert.equal(line(r, 'treasury').old, token < 0)
    assert.ok(r.replayStory('treasury'))
    assert.ok(r.replayStory('treasury', token))
    await r.ready
    assert.equal(r.line[2], 'Discuss')
    assert.ok(r.advance())
    await r.ready
    assert.equal(r.presentation, 'hands')
    assert.equal(s.receipts.storyReplay.quest.at, 10)
    if (token < 0) {
      r.pause()
      assert.deepEqual(s, expected)
    }
    r.dispose()
    s = reload(s)
  }
  const { r, host } = open()
  await r.ready
  assert.equal(r.presentation, 'hands')
  assert.equal(r.line[1], 'This was the last seal.')
  r.frame(2)
  assert.equal(r.presentation, 'hands')
  assert.equal(r.line[1], 'Tap the seal.')
  const lens = host.view.camera = new PerspectiveCamera(40, 390 / 844, .1, 30)
  lens.position.set(...r.shot.eye)
  lens.lookAt(...r.shot.aim)
  lens.updateMatrixWorld()
  host.view.renderer = { domElement: { clientWidth: 390, clientHeight: 844 } }
  assert.ok(r.tap(195, 422))
  assert.equal(r.presentation, 'scene')
  assert.deepEqual(r.line, ['', '', ''])
  assert.deepEqual(s, expected)
  r.frame(2)
  assert.equal(r.presentation, '')
  assert.deepEqual(s, expected)
  assert.deepEqual(reload(s), expected)
  r.dispose()
})

test('the Quests page: a teaser on a new story, its next step once begun and left, and under done when finished', async () => {
  const teased = { ...spec, start: { ...spec.start, tease: 'Two reeds, one knot.' } }
  const anew = street(reload(fresh()), [teased])
  assert.equal(line(anew.r).step, 'Two reeds, one knot.')
  assert.equal(line(anew.r).status, 'ready')
  anew.r.dispose()
  const s = seed(false)
  assert.ok(follow(s, null))
  const left = street(s, [teased])
  assert.equal(line(left.r).step, current(s, 'reed').goal.text)
  assert.match(acts(line(left.r)), /storyTrack reed.*storyReplay reed/)
  assert.ok(left.r.track('reed'))
  assert.ok(line(left.r).now)
  left.r.dispose()
  const over = street(seed(true), [spec])
  assert.deepEqual([line(over.r).status, line(over.r).act], ['done', 'storyReplay reed'])
  over.r.dispose()
})
