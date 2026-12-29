// The two sliders of Settings (detail.js): the middle is the game as it was; every step holds together; what is remembered.
import test from 'node:test'
import assert from 'node:assert/strict'
import { at, change, remembered, reachOf, sight, brim, STEPS, MIDDLE, NAMES, KEY, net, TRYING, STEADY } from '../src/graphics/detail.js'
import { CAPS, traffic } from '../src/city/traffic.js'
import { Town } from '../src/buildings/town-batch.js'
import { crowdPool, POOL } from '../src/people/crowd-pool.js'

const shelf = (had) => { const m = new Map(had === undefined ? [] : [[KEY, had]]); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m } }
const all = [...Array(STEPS).keys()], set = (draw, quality) => change({ draw, quality }, shelf())

test('nobody has touched them: every number is the one the game had before there were sliders', () => {
  assert.deepEqual({ ...at(MIDDLE, MIDDLE) }, {
    draw: 2, quality: 2, small: false,
    clear: 26, haze: 265, reach: 221, depth: 382, airNear: 170, airFar: 440, out: 440,
    ground: 330, groundLoad: 460, groundGone: 750, paving: 150, pavingLoad: 420, pavingGone: 700, folk: 1,
    pixels: 1.8, pixelsPhone: 1.45, across: 2300, shadow: 2048, shade: 1, spread: 1, full: 1, most: 1, greats: 80, crowd: 1, pages: 1, shelf: 1,
  })
  assert.deepEqual({ ...at(MIDDLE, MIDDLE, true), small: false }, at(MIDDLE, MIDDLE), 'and the same on a phone')
  assert.deepEqual([sight.draw, sight.quality, brim.value], [MIDDLE, MIDDLE, 0])
  for (const o of [{ w: 6, d: 9 }, { w: 600, d: 120 }, {}]) assert.equal(reachOf(o), 221)
})

test('each step to the right shows or allows more, never less', () => {
  for (const small of [false, true]) for (const i of all.slice(1)) for (const j of all) {
    for (const [a, b] of [[at(i - 1, j, small), at(i, j, small)], [at(j, i - 1, small), at(j, i, small)]])
      for (const k in a) if (typeof a[k] === 'number' && !['spread', 'depth'].includes(k)) assert.ok(b[k] >= a[k], `${k} at ${i}`)
  }
  for (const k in NAMES) assert.equal(new Set(NAMES[k]).size, STEPS)
})

test('the haze hides every edge: nothing ends, and nothing is still to come, short of it', () => {
  for (const i of all) {
    const q = at(i, MIDDLE)
    assert.equal(q.depth, i === MIDDLE ? 382 : 0, 'the lens sees to the end of the haze (view.js)')
    assert.ok(q.clear < q.haze && q.airNear < q.airFar && q.airFar >= q.haze)
    assert.ok(q.groundLoad > q.airFar && q.groundLoad > q.haze, 'the ground is there before it comes out of the haze, from a lookout too')
    assert.ok(q.ground < q.groundLoad && q.groundLoad + 80 < q.groundGone && q.paving < q.pavingLoad && q.pavingLoad + 80 < q.pavingGone)
    assert.ok(q.out >= q.airFar || q.out === 440)
    assert.ok(q.reach + 200 + 25 > q.airFar - 25, 'buildings to the end of the clear air from a lookout')
    assert.ok(82 * q.folk < 122, 'people are walked about as far as they are drawn')
  }
})

test('a phone holds no more at the highest steps than it does today', () => {
  const now = at(MIDDLE, MIDDLE, true), most = at(4, 4, true)
  for (const k of ['shadow', 'spread', 'greats', 'pages', 'shelf']) assert.equal(most[k], now[k], k)
  assert.ok(at(4, 4).greats > now.greats)
})

test('a long building stays while he stands at its end, however short the view', () => {
  set(0, 2)
  assert.equal(reachOf({ w: 10, d: 10 }), sight.reach + 5)
  assert.equal(reachOf({ w: 600, d: 120 }), 221)
  assert.equal(brim.value, 1)
  set(4, 2)
  assert.equal(reachOf({ w: 600, d: 120 }), sight.reach)
  set(MIDDLE, MIDDLE)
  assert.equal(brim.value, 0)
})

test('remembered on this device, and a broken memory is the middle', () => {
  const s = shelf(), was = sight.turn
  change({ draw: 4 }, s)
  change({ quality: 0 }, s)
  assert.equal(sight.turn, was + 2)
  assert.deepEqual(remembered(s), { draw: 4, quality: 0 })
  change({ quality: 0 }, s)
  assert.equal(sight.turn, was + 2, 'nothing moved, nothing is made anew')
  const middle = { draw: MIDDLE, quality: MIDDLE }
  for (const bad of ['', '{', 'null', '7', '"far"', '[]', '{"draw":9,"quality":-1}', '{"draw":"4","quality":1.5}']) assert.deepEqual(remembered(shelf(bad)), middle, bad)
  assert.deepEqual(remembered(shelf('{"draw":3}')), { draw: 3, quality: MIDDLE }, 'half of it is good')
  assert.deepEqual(remembered({ getItem() { throw Error('blocked') } }), middle)
  assert.doesNotThrow(() => change({ draw: 1 }, { setItem() { throw Error('full') } }))
  assert.equal(sight.draw, 1, 'and it holds all the same')
  set(MIDDLE, MIDDLE)
})

const seeded = () => { let n = 7; return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296 }
test('people: as many as asked for, and at once fewer when the slider goes down', () => {
  const street = { key: 's', cls: 'artery', half: 4, segs: Array.from({ length: 5 }, (_, i) => ({ x: 900, z: 900 + i * 50, dx: 0, dz: 1, l: 0 })) }
  for (const s of street.segs) Object.assign(s, { x: 1000, l: 50 })
  const wide = Array.from({ length: 6 }, (_, i) => ({ ...street, key: 's' + i, segs: street.segs.map((s) => ({ ...s, x: 960 + i * 16 })) }))
  const pool = crowdPool({ viae: wide, open: () => true, random: seeded() }), p = { x: 1000, z: 1000 }, run = (n) => { for (let i = 0; i < n; i++) pool.update(p, 0.05); return pool.active }
  assert.equal(run(3), POOL)
  set(MIDDLE, 0)
  assert.equal(run(1), Math.round(POOL * sight.crowd))
  set(MIDDLE, 4)
  assert.ok(run(2000) > POOL)
  set(MIDDLE, MIDDLE)
  assert.equal(run(1), POOL)
})

test('carts and walkers go by the slider, under what the game allows itself when frames run long', () => {
  const sim = traffic({ caps: CAPS.phone, rand: seeded() }), p = { x: 0, z: 12 }, count = () => { for (let i = 0; i < 40; i++) sim.step(0.05, p, { hour: 11 }); return sim.agents.length }
  const now = count()
  set(MIDDLE, 0)
  const few = count()
  assert.ok(few < now * 0.6 && few > 0, few + ' of ' + now)
  for (let i = 0; i < 600; i++) sim.gov.frame(60)
  assert.ok(sim.gov.scale < 1)
  assert.ok(count() < few, 'a slow phone goes below the slider')
  set(MIDDLE, MIDDLE)
})

test('houses and plants: in full as far as ever in the middle, nearer or farther with the slider, and within its triangles', () => {
  const nothing = { setFromProjectionMatrix() {}, multiplyMatrices() {}, intersectsSphere: () => true }, camera = { position: { x: 0, y: 0, z: 0 } }
  const levels = (budget = 1e9) => {
    const list = Array.from({ length: 200 }, (_, i) => ({ x: i * 3, y: 0, z: 0, lift: 0, r: 0, want: 0, cost: [100, 200, 1000], ball: { center: { y: 0 } } }))
    Town.prototype.choose.call({ frustum: nothing, m4: nothing, sight: [], list, near: { most: 30, reach: 150 }, mid: { reach: 300 }, budget, ready: 2, sights: true }, camera)
    return { full: list.filter((o) => o.want === 2).length, middle: list.filter((o) => o.want === 1).length, cost: list.reduce((n, o) => n + (o.want === 2 ? 1000 : 0), 0) }
  }
  assert.deepEqual(levels(), { full: 30, middle: 70, cost: 30000 }, '30 at most, the rest of 300 m in the middle version')
  assert.ok(levels(12000).cost <= 12000)
  set(MIDDLE, 0)
  assert.deepEqual(levels(), { full: 14, middle: 46, cost: 14000 })
  set(MIDDLE, 4)
  assert.deepEqual(levels(), { full: 57, middle: 93, cost: 57000 })
  set(MIDDLE, MIDDLE)
})

// One start of the page: the same store as before, a page and a window of its own.
const start = (store, above = () => { const q = remembered(store); return q.draw > MIDDLE || q.quality > MIDDLE }) => {
  const page = Object.assign(new EventTarget(), { hidden: false }), frame = new EventTarget(), n = net(above, { store, page, frame })
  n.arm()
  return { ...n, away() { page.hidden = true; page.dispatchEvent(new Event('visibilitychange')) }, back() { page.hidden = false; page.dispatchEvent(new Event('visibilitychange')) }, leave: () => frame.dispatchEvent(new Event('pagehide')) }
}
const high = '{"draw":4,"quality":3}', kept = { draw: 4, quality: 3 }, middle = { draw: MIDDLE, quality: MIDDLE }

test('the net: a page that died above the middle comes back in the middle, and says so once', () => {
  const s = shelf(high)
  assert.equal(start(s).fell, false)
  assert.ok(s.m.has(TRYING), 'marked before anything heavy')
  assert.equal(start(s).fell, true)
  assert.deepEqual(remembered(s), middle)
  assert.ok(!s.m.has(TRYING))
  assert.equal(start(s).fell, false, 'only once')
})
test('the net: a normal leave, a minute of play, or being thrown away out of sight keeps the choice', () => {
  for (const end of [(q) => q.leave(), (q) => { for (let i = 0; i < STEADY; i++) q.second() }, (q) => q.away()]) {
    const s = shelf(high)
    end(start(s))
    assert.ok(!s.m.has(TRYING))
    assert.equal(start(s).fell, false)
    assert.deepEqual(remembered(s), kept)
  }
  const s = shelf(high), q = start(s)
  for (let i = 0; i < STEADY - 1; i++) q.second()
  assert.ok(s.m.has(TRYING), 'not a second too early')
  q.away()
  q.back()
  assert.ok(s.m.has(TRYING), 'in sight again: another minute')
  for (let i = 0; i < STEADY - 1; i++) q.second()
  assert.ok(s.m.has(TRYING))
  q.second()
  assert.ok(!s.m.has(TRYING))
})
test('the net: at the middle or below there is never a mark, and the slider sets and clears it while he plays', () => {
  for (const [draw, quality] of [[2, 2], [0, 0], [1, 2]]) {
    const s = shelf(JSON.stringify({ draw, quality })), q = start(s)
    q.away()
    q.back()
    assert.ok(!s.m.has(TRYING))
  }
  let up = false
  const s = shelf(), q = start(s, () => up)
  up = true
  q.arm()
  assert.ok(s.m.has(TRYING))
  up = false
  q.arm()
  assert.ok(!s.m.has(TRYING))
})
test('the net: where nothing can be stored the game starts as ever', () => {
  const no = () => { throw Error('blocked') }, q = start({ getItem: no, setItem: no, removeItem: no }, () => true)
  assert.equal(q.fell, false)
  assert.doesNotThrow(() => (q.second(), q.away(), q.back(), q.leave()))
})
