// rome.home({ x, z, name }): the way home for somebody who came through a door from elsewhere (index.html, main.js, way-home.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { source } from '../tools/source.js'
import { Group } from 'three'
const ctx = () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : (...a) => (k === 'measureText' ? { width: 9 } : /Gradient/.test(k) ? { addColorStop() {} } : /ImageData/.test(k) ? { data: new Uint8ClampedArray(4 * (a.at(-2) || 1) * (a.at(-1) || 1)) } : undefined)), set: (o, k, v) => ((o[k] = v), true) })
const canvas = (more) => ({ width: 0, height: 0, dataset: {}, getContext() { return (this.c ||= Object.assign(ctx(), { canvas: this })) }, ...more })
const calm = new Set()
globalThis.document = { createElement: () => canvas(), body: { classList: { contains: (k) => calm.has(k) } } }
globalThis.Path2D ??= class { constructor() { return ctx() } }
const { wayHome, homeAt, glowing, GLOW, OVER } = await import('../src/map/way-home.js')
const { mapExtras, catalogue, draw, mapTarget } = await import('../src/map/map.js')
const { bounds, elevation } = await import('../src/map/geography.js'), { fresh } = await import('../src/game/game.js')
const read = (f) => source(f).toString()
const page = read('index.html'), main = read('main.js')

const A = { x: -88.41, z: -161.35, name: 'Back to the Threejsverse' }, B = { x: 120, z: 40, name: 'Another arch' }
const mine = () => mapExtras.filter((o) => o.id === 'home')
function stage() {
  mapExtras.splice(0)
  const root = new Group(), p = { x: 0, z: 0 }
  return { root, p, home: wayHome({ view: { add: (o) => root.add(o) }, p, mapExtras }) }
}
test('without a call there is nothing: no pin, no light, no file', () => {
  const { root } = stage()
  assert.equal(mine().length + root.children.length, 0)
  assert.ok(!catalogue({ state: fresh() }).some((e) => e.key === 'extra:home'))
  assert.doesNotMatch(main, /from '\.\/way-home\.js'/)
})
test('one call: a pin with its name and a light above the place; a second moves them, null takes them away', () => {
  const { root, home } = stage(), kept = fresh(), before = JSON.stringify(kept)
  for (const at of [A, B]) {
    home.set(at)
    assert.equal(root.children.length, 1)
    assert.equal(mine().length, 1)
    const { x, y, z } = root.children[0].position, e = catalogue({ state: kept }).find((q) => q.key === 'extra:home')
    assert.deepEqual([x, z], [at.x, at.z])
    assert.ok(Math.abs(y - elevation(x, z) - GLOW.up) < 1e-9)
    assert.deepEqual([e.name, e.x, e.z, e.f, e.act, e.tier], [at.name, at.x, at.z, 'landmark', 'waypoint', 0])
  }
  home.set(null)
  assert.equal(mine().length + root.children.length, 0)
  home.set(null)
  home.set(A)
  assert.equal(root.children.length, 1)
  home.set(null)
  assert.equal(JSON.stringify(kept), before, 'the save knows nothing of it')
})
test('wrong input changes nothing and throws nothing', () => {
  const { root, home } = stage(), wrong = [undefined, 3, 'gate', {}, [], { x: 1 }, { x: '1', z: 2 }, { x: NaN, z: 0 }, { x: Infinity, z: 0 }, { x: bounds[1] + 1, z: 0 }, { x: 0, z: bounds[2] - 1 }]
  for (const q of wrong) home.set(q)
  assert.equal(mine().length + root.children.length, 0)
  home.set(A)
  for (const q of wrong) home.set(q)
  assert.deepEqual([mine()[0].x, mine()[0].z, root.children[0].position.x], [A.x, A.z, A.x])
  assert.equal(homeAt({ x: 1, z: 2 }).name, 'The way home')
  assert.equal(homeAt({ x: 1, z: 2, name: ' <img onerror="x">  Home ' }).name, 'img onerror=x Home')
  assert.equal(homeAt({ x: 1, z: 2, name: 'n'.repeat(99) }).name.length, 40)
  home.set(null)
})
test('the light: clear of a gate and of whoever stands by it, calm, and still with less motion', () => {
  assert.ok(GLOW.up - GLOW.wide / 2 > 12.5, 'its lower edge is above the arch')
  assert.equal(glowing(5, 20, 0), 0) // he stands below it
  assert.equal(glowing(60, 6, 0), 0) // the lens comes close
  assert.equal(glowing(400, 385, 0), 0)
  assert.ok(glowing(100, 100, 0) > 0.85)
  let most = 0
  for (let t = 0; t < 20; t += 1 / 60) most = Math.max(most, Math.abs(glowing(100, 100, t + 1 / 60) - glowing(100, 100, t)))
  assert.ok(most < 0.002, 'no flicker: ' + most)
  const { root, home, p } = stage()
  home.set(A)
  const o = root.children[0], see = () => (o.onBeforeRender(null, null, { position: o.position.clone().setX(A.x + 90) }), o.material.opacity)
  p.x = A.x + 80
  p.z = A.z
  calm.add('still')
  assert.equal(see(), 0.92)
  calm.clear()
  p.x = A.x + 3
  assert.equal(see(), 0)
  home.set(null)
})
test('on the small map it is a pin one can tap', () => {
  const { home } = stage(), mini = canvas({ width: 320, height: 320, id: 'radar', getBoundingClientRect: () => ({ left: 0, top: 0, width: 320, height: 320 }) }), him = { x: A.x + 10, z: A.z }
  const pin = () => (draw(mini, him, 0, null, [], false, fresh()), mini.pins.find((q) => q.n.name === A.name))
  assert.equal(pin(), undefined)
  home.set(A)
  const q = pin()
  assert.ok(q)
  assert.equal(q.n.mark, 'home') // (its own pin, not a sight's)
  assert.equal(mapTarget(mini, { clientX: q.x, clientY: q.y }).x, A.x)
  assert.equal(mapTarget(mini, { clientX: q.x, clientY: q.y }).id, undefined) // (a place, not somebody to talk to)
  home.set(null)
  assert.equal(pin(), undefined)
})

// The page's part and main.js's, as they stand there.
const parts = () => {
  const [, body] = page.match(/( {8}homes: \[\],\n {8}home\(at\) \{[\s\S]*?\n {8}\},)/), rome = {}
  Object.assign(rome, new Function('rome', 'return {' + body + '}')(rome))
  const code = main.match(/if \(globalThis\.rome\) \{\n {2}let home = null[\s\S]*?\n\}/)[0].replace("import('./way-home.js')", 'load()').replace('globalThis.rome', 'rome')
  const got = { loads: 0, set: [] }
  const load = async () => (got.loads++, { wayHome: () => ({ set: (q) => got.set.push(q) }) })
  return { rome, got, start: (more = {}) => { const all = { rome, load, PLAN: null, view: {}, p: null, mapExtras: [], ...more }; new Function(...Object.keys(all), code)(...Object.values(all)) } }
}
const later = () => new Promise((r) => setImmediate(r))
test('calls before the city stands wait for it, in their order; the file is only fetched for a place', async () => {
  const early = parts()
  early.rome.home(A), early.rome.home('nonsense'), early.rome.home(B)
  early.start()
  await later()
  assert.deepEqual(early.got, { loads: 1, set: [A, B] })
  early.rome.home(null)
  await later()
  assert.deepEqual(early.got, { loads: 1, set: [A, B, null] })
  const none = parts()
  none.start()
  for (const q of [null, undefined, 'x', {}, { x: NaN, z: 1 }]) none.rome.home(q)
  await later()
  assert.deepEqual(none.got, { loads: 0, set: [] })
})
test('the gate opens and shuts at the call itself, and he is brought out of it on the city’s side', async () => {
  const gate = await import('../src/city/home-gate.js'), { walkable, nearest } = await import('../src/city/world.js'), here = { x: gate.homeGate.x, z: gate.homeGate.z }
  for (const early of [false, true]) {
    const { rome, start } = parts(), p = { ...gate.without(2, 9) }, shown = [], path = []
    let stops = 0
    if (early) rome.home(here)
    start({ PLAN: {}, homeGate: gate, view: { homeGate: (on) => shown.push(on) }, p, path, stop: () => { stops++, (path.length = 0) }, regionOf: () => null, walkable, nearest })
    if (!early) rome.home(here)
    assert.ok(gate.isOpen())
    const at = { ...p }
    path.push(gate.farSide(here))
    rome.home(null)
    assert.ok(!gate.isOpen() && stops === 1 && p.x === at.x && p.z === at.z) // (on his way in: he only stops)
    rome.home(here)
    Object.assign(p, gate.without(2, -2))
    rome.home(null)
    const [u, v] = gate.within(p.x, p.z)
    assert.ok(v > 2 && v < 5 && Math.abs(u - 2) < 1.5 && walkable(p.x, p.z), `${u} ${v}`)
    rome.home(here), rome.home({ ...here, x: here.x - 20 })
    assert.ok(!gate.isOpen())
    assert.deepEqual(shown, [true, false, true, false, true, false])
  }
})
test('over the gate it lies before the wall, clear of the opening, and is there from afar and from right below', async () => {
  const { homeGate, D, within } = await import('../src/city/home-gate.js'), { root, home, p } = stage(), there = { x: homeGate.x + 1, z: homeGate.z - 1 }
  home.set(A)
  home.set(there)
  assert.equal(root.children.length, 1)
  const o = root.children[0], [u, v] = within(o.position.x, o.position.z)
  assert.ok(Math.abs(u) < 1e-6 && v > D.z1 + 0.3, 'in the middle, before the cornice')
  assert.ok(o.position.y - o.scale.y / 2 >= D.spring + D.rise + 0.5, 'half a metre clear of the opening')
  assert.ok(o.position.y - o.scale.y / 2 < homeGate.h, 'on the wall, not high above it')
  for (const [him, lens] of [[1, 16], [12, 25], [37, 50], [120, 130]]) assert.ok(glowing(him, lens, 0, OVER) > 0.85, `${him} ${lens}`)
  assert.equal(glowing(12, 4, 0, OVER), 0) // (never before the lens)
  Object.assign(p, there)
  calm.add('still')
  o.onBeforeRender(null, null, { position: o.position.clone().setY(30) })
  calm.clear()
  assert.equal(o.material.opacity, 0.92)
  home.set(A)
  assert.ok(root.children.length === 1 && root.children[0].isSprite)
  home.set(null)
  assert.equal(root.children.length, 0)
})
