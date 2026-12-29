import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { abroad } from '../src/ostia/abroad.js'
import { canRide, QUAYS } from '../src/ostia/barge.js'
import { coins, fresh, money, restore, salePrice } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { newJourney } from '../src/game/tutorial.js'
import { registerStory } from '../stories/engine.js'
import { runtime } from '../stories/runtime.js'
import { reed } from './fixtures/stories/play.js'

test('the clerk shares the live market tally, refreshes and refuses stale or locked sales', t => {
  const element = () => ({ setAttribute() {}, querySelector: () => ({}), addEventListener() {} })
  const previous = { window: globalThis.window, document: globalThis.document }
  t.after(() => {
    for (const [key, value] of Object.entries(previous))
      if (value === undefined) delete globalThis[key]
      else globalThis[key] = value
  })
  globalThis.document = { createElement: element, body: { append() {} } }
  globalThis.window = element()
  const id = 'ostia-clerk', s = fresh(), saved = []
  s.bag = { fish: 2, grain: 0 }
  s.sales = { fish: [19, Date.now()] }
  let page, html, talks = 0
  const port = abroad({
    s, p: QUAYS.ostia, view: {}, row: (...a) => a.join(' '), actions: a => a, btn: (label, key) => label + ' ' + key,
    display(k, name, body) { page = k; html = body },
    speak() { talks++ },
    change(fn) {
      assert.ok(fn())
      saved.push(restore(JSON.stringify(saveFile(s)), null))
      return true
    },
  })
  const sell = (item = 'fish') => port.handle('sellPort', item, page)
  assert.ok(port.handle('spot', id))
  assert.equal(talks, 1)
  sell()
  s.unlocks.push('water-buyer')
  page = 'ostia-metal'
  sell()
  port.handle('spot', id)
  assert.equal(page, id)
  assert.equal(talks, 1)
  assert.ok(!html.includes('sellPort grain'))
  sell('cloak')
  sell('toString')
  assert.equal(saved.length, 0)
  const price = salePrice(s, 'fish'), purse = money(s)
  assert.ok(price > 1 && html.includes('Sell · ' + coins(price) + ' sellPort fish'))
  sell()
  assert.equal(saved[0].bag.fish, 1)
  assert.equal(saved[0].sales.fish[0], 20)
  assert.equal(money(saved[0]), purse + price)
  assert.match(html, /× 1 .*Sell · 1 as sellPort fish/)
  sell()
  assert.equal(money(saved[1]), purse + price + 1)
  assert.match(html, /Your bag is empty/)
  sell()
  assert.equal(saved.length, 2)
})

test('after the lessons the barge may still require the prologue', async () => {
  const s = newJourney(), messages = []
  delete s.intro
  const story = registerStory({ ...reed, canStart: canRide })
  const r = runtime({ s, p: { ...reed.places.stall }, view: { rootAt: () => new Group() },
    close() {}, hud() {}, save() {}, notify: msg => messages.push(msg), source: () => ({ key: 'tab', raw: null }) }, [story])
  const before = structuredClone(s)
  assert.equal(r.start(story.id), false)
  assert.deepEqual(s, before)
  assert.deepEqual(messages, ['Finish the First Day to open the barge route.'])
  s.quests.prologue = { at: 1, done: true }
  assert.ok(r.start(story.id))
  await r.ready
  assert.ok(r.goal)
  assert.equal(messages.length, 1)
  r.dispose()
})
