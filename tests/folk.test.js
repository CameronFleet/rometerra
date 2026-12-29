// The people of the streets and shops (folk-*.js): whole, light enough for a phone, and no two alike side by side.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { STREET, KEEPERS, GUESTS, SHARE } = await import('../src/people/folk-street.js'), { DESIGNS, ROLES, roleOf, folk } = await import('../src/people/folk.js')
const { passerShape, keeperLook, castShops, manyOf, sequence } = await import('../src/people/folk-crowd.js'), { shops } = await import('../src/city/world.js')
const all = [...Object.entries(STREET), ...[KEEPERS, GUESTS].flatMap((q) => Object.entries(q).flatMap(([k, v]) => v.map((d, i) => [k + i, d])))]
test('every figure is whole, stands on the ground and is light enough', () => {
  for (const [name, d] of all) {
    const g = passerShape(d), p = g.attributes.position, n = g.index.count / 3
    assert.ok(p.array.every(Number.isFinite), name)
    assert.ok(n < (name === 'porter' ? 2060 : 1900) && n > 800, name + ': ' + n + ' triangles')
    assert.deepEqual([...new Set(Array.from({ length: p.count }, (_, i) => g.attributes.part.getX(i)))].sort(), [0, 1, 2, 3, 4], name)
    g.computeBoundingBox()
    assert.ok(Math.abs(g.boundingBox.min.y) < 0.35, name + " stands at " + g.boundingBox.min.y)
    for (const L of d.looks || []) assert.equal(L.length, 4, name)
  }
})
test('every trade in the city has keepers of its own', () => {
  for (const n of new Set(shops.map((s) => s.name))) assert.ok(KEEPERS[n], n)
  for (const n of ['Tavern', 'Insula']) assert.ok(GUESTS[n])
  const a = keeperLook('Bakery', false, 0), b = keeperLook('Bakery', false, 3)
  assert.equal(a.shapes.length, 5)
  assert.ok(a.key !== b.key && a.shapes[0].attributes.position === b.shapes[0].attributes.position, 'other colours, the same shape in memory')
})
test('no keeper has his double in the next shop of the trade', () => {
  const cast = castShops(shops)
  let doubles = 0
  for (const s of shops) if (manyOf(s.name) > 1 && shops.some((q) => q !== s && q.name === s.name && Math.hypot(q.x - s.x, q.z - s.z) < 25 && cast.get(q) === cast.get(s))) doubles++
  assert.equal(doubles, 0)
})
test('the passers-by come well mixed', () => {
  const list = sequence()
  assert.equal(new Set(list.map((q) => q.kind)).size, Object.keys(SHARE).length)
  assert.ok(new Set(list.map((q) => q.kind + q.look)).size > 100)
  for (let i = 0; i < list.length; i++) for (let j = 1; j <= 8; j++) { const o = list[(i + j) % list.length]; assert.ok(o.kind !== list[i].kind || o.look !== list[i].look, list[i].kind) }
})
test('a part in a story falls back on the old figure when the old people are asked for', () => {
  for (const k in ROLES) assert.ok(DESIGNS[k], k), assert.equal(roleOf(k), k)
  const was = folk.on
  folk.on = null
  for (const k in ROLES) assert.equal(roleOf(k), ROLES[k].as)
  folk.on = was
})

test('every part a story asks for has a look, and falls back on a figure that exists', async () => {
  const { readdirSync, readFileSync, statSync } = await import('node:fs'), root = new URL('../', import.meta.url).pathname, files = []
  const walk = (d) => { for (const n of readdirSync(d)) { const p = d + '/' + n; statSync(p).isDirectory() ? walk(p) : /\.js$/.test(n) && files.push(p) } }
  walk(root + 'stories'); for (const n of ['src/quests/cutscene-set.js', 'src/arena/arena.js']) files.push(root + n)
  await import('../src/people/folk-cast.js'); await import('../src/people/folk-roles.js')
  const old = [...Object.keys(DESIGNS), 'knot'].join('|'), asked = new Set()
  for (const p of files) for (const [, id] of readFileSync(p, 'utf8').replace(/\bsorted\([^)]*\)/g, '').matchAll(new RegExp(`'((?:${old}):[a-z]+)'`, 'g'))) asked.add(id)
  assert.ok(asked.size > 50, asked.size + ' found')
  assert.deepEqual([...asked].filter((id) => !ROLES[id]), [])
})
test('the workers in the buildings: one mesh for all of them, and next to each other never the same head', async () => {
  const pen = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 1 : pen), apply: () => pen, set: () => true })
  globalThis.document ??= { createElement: () => ({ getContext: () => pen, width: 1, height: 1 }) }
  const { peopleView } = await import('../src/people/routines-view.js'), T = await import('three'), root = new T.Group(), folk = peopleView(root)
  const list = Array.from({ length: 12 }, (_, i) => ({ id: 'somewhere-stand-' + i, x: i, z: 0, y: 0, yaw: 0, does: 'wait', stays: true, look: { dress: 'tunic' } }))
  folk.add({ id: 'somewhere', list, reach: 30, open: () => true, floor: () => 0 }); folk.update({ x: 5, z: 0 }, 0, 0.01)
  const m = root.children.find((o) => o.name === 'people tunic'), s = m.geometry.attributes.style.array
  assert.equal(m.count, 12)
  const at = new T.Matrix4(), row = Array.from({ length: 12 }, (_, i) => { m.getMatrixAt(i, at); return [at.elements[12], [0, 1, 2].map((k) => s[i * 4 + k]).join()] }).sort((a, b) => a[0] - b[0])
  for (let i = 1; i < 12; i++) assert.notEqual(row[i][1], row[i - 1][1], 'places ' + (i - 1) + ' and ' + i)
})
test('the workers in every building: all of them drawn, in a dress that has a head, a trunk, arms and legs', async () => {
  globalThis.innerWidth ??= 393; globalThis.innerHeight ??= 659
  const { peopleView } = await import('../src/people/routines-view.js'), { living } = await import('../src/activities/living.js'), T = await import('three'), whole = new Set()
  let all = 0
  for (const { id, list } of living) {
    const here = list.filter((q) => q.id); if (!here.length) continue
    const root = new T.Group(), folk = peopleView(root); Object.assign(folk.limits, { all: 900, near: 0 })
    folk.add({ id, list: here, reach: 90, open: () => true, floor: () => 0 }); folk.update({ x: 0, z: 0 }, 0, 0.01)
    let drawn = 0
    root.traverse((m) => {
      if (!m.isInstancedMesh || !m.geometry.attributes.style || !m.count) return
      drawn += m.count
      if (whole.has(m.name)) return
      whole.add(m.name)
      const { part, position } = m.geometry.attributes, n = Array(11).fill(0); let top = 0
      for (let i = 0; i < part.count; i++) n[part.getX(i)]++, (top = Math.max(top, position.getY(i)))
      // (0 trunk, 1 to 4 arms, 5 to 8 legs, 9 head)
      for (let k = 0; k < 10; k++) assert.ok(n[k] >= 9, `${m.name}: part ${k} has ${n[k]} corners`)
      assert.ok(top > 1.9, m.name + ' is ' + top + ' high')
    })
    all += drawn
    assert.ok(drawn > 0, id + ': nobody drawn') // (some are too far off or away for the moment; whoever is drawn is one shape, so he is whole)
  }
  assert.ok(all > 200, all + ' workers')
  console.log(all, 'workers drawn, dresses:', [...whole].join(', '))
})
