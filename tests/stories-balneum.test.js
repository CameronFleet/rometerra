import test from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { bathOrigin } from '../src/city/world.js'
import { baths, bathStep } from '../src/city/baths.js'
import { errands } from '../src/quests/errands.js'
import { trackedExtra } from '../src/quests/stories.js'
import { storyStarts } from '../src/map/map.js'
import { bind, resting } from '../stories/old.js'
import { act, current, follow, registerStory, skip } from '../stories/engine.js'

const switches = { baths: true }
const source = { key: 'tab', raw: null }
const pay = ({ gold, asses, xp, bag, papers, dignitas }) => ({ gold, asses, xp, bag, papers, dignitas })
const reload = s => restore(JSON.stringify(saveFile(s)), null)
const noop = () => {}
function room(s) {
  const el = {}, calls = []
  const old = globalThis.document
  globalThis.document = { createElement: () => el, body: { append: noop, classList: { toggle: noop } } }
  const p = { ...bathOrigin }
  const api = baths(s, p, { travel: n => calls.push(n), display: (_, title, text) => calls.push(text),
    close: noop, save: noop, hud: noop, sound: noop, btn: text => text, actions: text => text })
  return { ...api, calls, p, el, close: () => { globalThis.document = old } }
}
function trace(s, end) {
  const r = room(s)
  try {
    while (s.bath.step < 3) assert.ok(r.handle('trace', s.bath.step + 1))
    assert.ok(r.handle('trace', end))
    assert.equal(s.bath.step, end)
    assert.equal(r.handle('trace', end), false)
  } finally { r.close() }
}

test('the Balneum keeps its rooms and exit but retires the clue, pin, tracker and stale actions', () => {
  bind({ id: 'baths', replaces: ['bath'] }, { trails: { bath: [null, null, null, 'toll'] } }, switches)
  const s = fresh()
  s.receipts = {}
  s.focus = 'bath'
  const r = room(s)
  try {
    for (const step of [0, 1, 2, 3]) {
      s.bath.step = step
      r.p.z = bathOrigin.z - step * 7
      for (const active of [false, true, false, true]) {
        switches.baths = active
        r.sync()
        const paused = active && (!step || !!s.receipts.stories)
        assert.equal(s.bath.inside, true)
        assert.equal(s.bath.z, r.p.z - bathOrigin.z)
        assert.match(r.el.innerHTML, /Street/)
        assert.equal(r.el.innerHTML.includes('clueRange'), !paused)
        assert.equal(!!trackedExtra(s), !paused)
        assert.equal(errands(s).some(e => e.id === 'bath'), !paused)
        assert.equal(storyStarts(s).has('baths'), !step && !paused)
        if (paused) {
          assert.doesNotMatch(r.el.innerHTML, /Search|Inspect|Soften|Find|Follow|Read tally/)
          r.search()
          r.show()
          assert.equal(r.handle('search'), false)
          assert.equal(r.handle('trace', 4), false)
          assert.equal(s.bath.step, step)
          assert.deepEqual(r.calls, [])
        }
      }
      if (step === 1) s.receipts.stories = { v: 1, slots: { baths: {} }, paid: {} }
    }
    assert.ok(r.handle('leave'))
  } finally { r.close() }
})

test('both old endings honour a paid toll even when the switch is off', () => {
  switches.baths = false
  for (const end of [4, 5]) {
    const s = fresh(), before = structuredClone(pay(s))
    s.receipts = { stories: { v: 1, slots: {}, paid: { 'baths:toll': 1 } } }
    trace(s, end)
    assert.deepEqual(pay(s), before)
  }
})

test('real Double Toll conversion, play and Skip across withdrawal and an opposite old ending',
  { skip: !process.env.BATHS_GAME }, async () => {
    const load = f => import(pathToFileURL(resolve(process.env.BATHS_GAME, 'stories/baths', f + '.js')))
    const { story } = await load('story')
    const { paths, roads } = await load('rules')
    bind(registerStory(story), story.wages, switches)
    for (const end of [4, 5]) {
      switches.baths = false
      const expected = fresh()
      trace(expected, end)
      for (const order of ['old', 'paused', 'new', 'skip']) {
        if (order === 'skip' && end === 5) continue
        let s = fresh()
        s.bath.step = 2
        switches.baths = true
        assert.equal(resting(s, 'bath'), false)
        if (order !== 'old') {
          assert.ok(follow(s, 'baths', source))
          assert.equal(resting(s, 'bath'), true)
          assert.equal(current(s, 'baths').at, 20)
        }
        if (order === 'old' || order === 'paused') {
          switches.baths = false
          trace(s, end)
          s = reload(s)
          switches.baths = true
          assert.ok(follow(s, 'baths', source))
        } else {
          const token = () => s.receipts.stories.slots.baths.token
          if (order === 'skip') assert.ok(skip(s, 'baths', token()).ok)
          else while (current(s, 'baths')) {
            const { id, type } = current(s, 'baths')
            const choice = id === 'list' ? (end === 4 ? 'warn' : 'sell') : undefined
            const evidence = type === 'fight' ? { status: 'won', dodged: true } :
              roads[id] ? { found: roads[id], carried: id === 'home' } :
              { touched: true, path: (paths[id] + (choice ? ' ' + choice : '')).split(' '), choice }
            assert.ok(act(s, 'baths', id, token(), evidence).ok, id)
          }
          assert.equal(s.bath.step, 2)
          assert.equal(bathStep(s), end)
          switches.baths = false
          s = reload(s)
          assert.equal(bathStep(s), 2)
          trace(s, 9 - end)
          assert.equal(bathStep(s), 9 - end)
          switches.baths = true
        }
        s = reload(s)
        assert.equal(s.quests['st-baths'].done, true)
        assert.equal(s.receipts.stories.paid['baths:toll'], 1)
        assert.equal(bathStep(s), end)
        const r = room(s)
        try {
          assert.match(r.el.innerHTML, /Read tally/)
          r.search()
          assert.match(r.calls[0], end === 4 ? /neighbours/ : /furnace/)
        } finally { r.close() }
        assert.deepEqual(pay(s), pay(expected))
      }
    }
  })
