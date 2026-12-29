import { sourcePath } from '../tools/source.js'
// Litters for hire (litters.js), without a browser: who may ride, what it costs, that it is paid once, and where they set him down.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MAP } from '../src/map/extent.js'
import { fresh, money, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { newJourney } from '../src/game/tutorial.js'
import { distance, nearest, sites, walkable, zones } from '../src/city/world.js'
import { regionOf } from '../src/map/regions.js'
import { journey } from '../src/map/roads.js'
import { QUAYS } from '../src/ostia/barge.js'
import { PLACES } from '../src/ostia/ostia.js'
import { quests } from '../quests/index.js'
import { slots } from '../stories/index.js'
import { rewardRows } from '../src/ui/done-view.js'
import { publicFiles } from '../files.js'
import { STANDS, STOPS, ON_FOOT, bark, litterFare, litterStage, offers, refusal, standLine } from '../src/people/litters.js'

const big = { skip: MAP.version !== 2 && 'the places are the bigger map’s' }
const open = (gold = 10) => Object.assign(fresh(), { unlocks: ['litters'], gold, asses: 0 })
function stage({ s = open(), at = STANDS.palatine, ...over } = {}) {
  const log = { hops: [], said: [], pages: [], saves: 0 },
    p = { x: at.x, z: at.z },
    now = { step: null, trip: null, busy: false }
  const l = litterStage({
    s, p, view: {}, save: () => log.saves++, hud() {}, sound() {}, display() {}, close() {}, panel: {},
    notify: (t) => log.said.push(t), btn: (label, act) => '[' + label + '|' + act + ']',
    speak: (_, lines, who, title, buttons) => log.pages.push({ line: lines[0], who, buttons }),
    step: () => now.step, trip: () => now.trip, busy: () => now.busy,
    hop: async (to) => (log.hops.push(to), Object.assign(p, to), true), ...over,
  })
  return { ...l, s, p, log, now }
}

test('locked: a line and nothing to buy; unlocked: every place with its price', () => {
  const s = open(), shut = Object.assign(fresh(), { unlocks: [], gold: 10 })
  for (const [i, o] of Object.values(STANDS).entries()) {
    const a = stage({ s: shut, at: o }), b = stage({ s, at: o })
    a.spots[i].open()
    b.spots[i].open()
    assert.ok(a.log.pages[0].line && !a.log.pages[0].buttons.includes('litter '))
    assert.equal(b.log.pages[0].buttons.match(/\|litter /g).length, 5)
    assert.match(b.log.pages[0].buttons, /denari/)
  }
  assert.equal(standLine(s), 'Litters for hire')
  assert.doesNotMatch(standLine(shut), /hire/)
  assert.ok(rewardRows({ unlocks: ['litters'] }, s).some((r) => r.more === 'Litters for hire'))
})
test('locked, no ride even with the right action', async () => {
  const a = stage({ s: Object.assign(fresh(), { unlocks: [], gold: 10 }) })
  assert.equal(await a.ride('forum'), false)
  assert.deepEqual([a.log.hops.length, money(a.s)], [0, 160])
})
test('the price: one denarius, two past 800 m', big, () => {
  assert.deepEqual([500, 800, 801].map(litterFare), [1, 1, 2])
  assert.deepEqual(offers(STANDS.palatine).map((o) => [o.id, o.fare]), [['forum', 1], ['circus', 1], ['campus', 2], ['harbour', 1], ['tiber', 1]])
  assert.deepEqual(offers(STANDS.tiber).map((o) => [o.id, o.fare]), [['forum', 1], ['circus', 1], ['campus', 2], ['harbour', 1], ['palatine', 1]])
})
test('paid once, also on a double tap; the save goes round with nothing new in it', async () => {
  const a = stage(), keys = Object.keys(saveFile(a.s)).sort()
  assert.deepEqual(await Promise.all([a.ride('campus'), a.ride('campus')]), [true, false])
  assert.equal(a.log.hops.length, 1)
  assert.equal(money(a.s), 160 - offers(STANDS.palatine).find((o) => o.id === 'campus').fare * 16)
  assert.deepEqual([a.p.x, a.p.z], [STOPS.campus.x, STOPS.campus.z])
  assert.ok(a.log.saves && a.log.said.length === 1)
  assert.equal(await a.ride('forum'), false, 'there is no stand here')
  assert.deepEqual(Object.keys(saveFile(a.s)).sort(), keys)
  assert.equal(money(restore(JSON.stringify(saveFile(a.s)), null)), money(a.s))
})
test('too little money, or a ride that comes to nothing, costs nothing', async () => {
  const s = Object.assign(open(0), { asses: 15 }), a = stage({ s })
  assert.equal(await a.ride('forum'), false)
  assert.deepEqual([money(s), a.log.hops.length, a.log.said.length], [15, 0, 1])
  s.gold = 1
  s.asses = 0
  assert.equal(await a.ride('forum'), true)
  assert.equal(money(s), 0)
  const b = stage({ hop: async () => false })
  assert.equal(await b.ride('forum'), false)
  assert.equal(money(b.s), 160)
  const c = stage({ hop: async () => { throw Error('no city') } })
  await assert.rejects(c.ride('forum'))
  assert.equal(money(c.s), 160)
  assert.equal(await c.ride('nowhere'), false)
})
test('no ride in a fight, in the baths, in Ostia, on the First Day, or with his hands full', async () => {
  const s = open(), p = STANDS.palatine
  assert.equal(refusal(s, p), '')
  assert.equal(refusal(s, p, { busy: true }), 'busy')
  assert.equal(refusal({ ...s, bath: { ...s.bath, inside: true } }, p), 'busy')
  assert.equal(refusal(s, { x: PLACES.forum.x, z: PLACES.forum.z }), 'away')
  assert.equal(refusal({ ...newJourney(), unlocks: ['litters'] }, p), 'day')
  const jar = quests.vesta.steps.find((q) => q.carry), hall = quests['morning-call'].steps.find((q) => q.walkIn)
  for (const step of [jar, hall]) assert.equal(refusal(s, p, { step }), 'hands')
  assert.equal(refusal(s, p, { trip: { story: 'jupiter', step: 'arch' } }), 'hands')
  assert.equal(refusal(s, p, { trip: { story: 'jupiter', step: 'roast' } }), '')
  assert.equal(refusal(s, p, { trip: { story: 'jupiter', step: 'roast', led: true } }), 'hands')
  for (const now of [{ busy: true }, { step: jar }, { trip: { story: 'baths', step: 'chase' } }]) {
    const a = stage()
    a.spots[0].open()
    Object.assign(a.now, now) // (it began while the page was open)
    assert.equal(await a.ride('forum'), false)
    assert.deepEqual([a.log.hops.length, money(a.s)], [0, 160])
  }
  const day = stage({ s: newJourney() })
  assert.ok(day.spots.every((q) => q.hidden()))
})
test('the steps on foot are real, and none of the stories’ own walks and carries is missing', async () => {
  for (const [id, story] of Object.entries(slots)) {
    const steps = story.actions.map((q) => q.id)
    for (const k of ON_FOOT[id] || []) assert.ok(steps.includes(k), id + ':' + k)
    const rules = await import('../stories/' + id + '/rules.js')
    for (const k of [...Object.keys(rules.roads || {}), ...(rules.carries || [])]) assert.ok(ON_FOOT[id]?.includes(k), id + ':' + k)
  }
  assert.deepEqual(Object.keys(ON_FOOT).filter((id) => !slots[id]), [])
})
test('every place and both stands: open ground, a way there, clear of stories and fights', big, () => {
  const scenes = Object.entries(slots).flatMap(([id, q]) => Object.entries(q.places).map(([k, o]) => [id + ':' + k, o]))
  const home = nearest(sites.flavia)
  for (const [id, o] of Object.entries(STOPS)) {
    assert.ok(!regionOf(o) && walkable(o.x, o.z), id)
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) assert.ok(i * i + j * j > 9 || id === 'palatine' || walkable(o.x + i, o.z + j), id + ' has room')
    const way = journey(home, { x: o.x, z: o.z }, 0)
    assert.ok(way?.length && distance(way.at(-1), o) < 1, id + ' can be walked to')
    assert.ok(journey(o, { ...home }, 0)?.length, id + ' can be left')
    for (const [k, at] of scenes) assert.ok(distance(o, at) >= 25, id + ' ' + k + ' ' + distance(o, at))
    for (const z of zones) assert.ok(distance(o, z) >= 20, id + ' ' + z.name)
    assert.ok(distance(o, QUAYS.rome) > 25)
  }
})
test('he is not offered the place he is at, nor anything of the quest he follows', () => {
  for (const [id, o] of Object.entries(STOPS)) assert.ok(!offers(o).some((q) => q.id === id), id)
  const a = stage(), before = a.log.pages
  a.spots[0].open()
  Object.assign(a.s, { focus: 'q:auction', quests: { ...a.s.quests, auction: { at: 1 } } })
  a.spots[0].open()
  assert.equal(before[0].buttons, before[1].buttons)
  assert.doesNotMatch(readFileSync(new URL('../src/people/litters.js', import.meta.url), 'utf8'), /questGoal|currentGoal|realGoal|placeOf/)
})
test('the words: three denarii are never counted out on a short ride', () => {
  for (let i = 0; i < 400; i++) assert.doesNotMatch(bark(1), /Three denarii|undefined/)
  assert.ok(publicFiles.has('litters.js'))
})
test('main.js: the quay stays first, and a ride is a cut, not a walk', () => {
  const read = (f) => readFileSync(new URL('../' + sourcePath(f), import.meta.url), 'utf8')
  assert.match(read('abroad.js'), /rome: \[quaySpot\('rome'\), \.\.\.more\]/)
  assert.match(read('main.js'), /hop: \(at, name, line\) => cross\('rome', at/)
  assert.doesNotMatch(read('quests-view.js'), /litter/i)
})
