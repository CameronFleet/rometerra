// Everyone in a shop's room is drawn whole while he is in it: keeper and guest, the first room of a kind and its copies,
// with the big shapes streamed as in the game (stream-baked/), whatever the first of them was doing when he was copied.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
process.env.ROME_MAP = '2'
const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any })
globalThis.innerWidth ??= 393
globalThis.innerHeight ??= 659
globalThis.document ??= { createElement: () => ({ getContext: () => any, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
const text = await readFile(new URL('../stream-baked/index.json', import.meta.url), 'utf8').catch(() => null)
test('everyone in a room has head, body, arms and legs', { skip: !text && 'nothing baked here' }, async () => {
  const T = await import('three'), { city } = await import('../art.js'), { updateHouses } = await import('../src/buildings/houses-view.js'), { shops } = await import('../src/city/world.js'), { toWorld } = await import('../src/city/streetplan.js')
  const was = globalThis.fetch
  globalThis.fetch = async (u) => new Response(await readFile(new URL(u)))
  const { loadBaked, pieces } = await import('../src/streaming/stream-baked.js')
  await loadBaked()
  globalThis.fetch = was
  assert.ok(pieces().length > 20)
  const scene = new T.Scene(), { cut, life } = city(scene), lens = new T.PerspectiveCamera(34, 0.6, 0.085, 382)
  const turn = (at, inside) => (lens.position.set(at.x, 3, at.z), lens.updateMatrixWorld(), updateHouses(lens, 1, 0.03, 0, inside, true), scene.updateMatrixWorld(true), life.update(at, 1, 0.03, false, false, () => false, null)) // (as each frame does)
  const peopleOf = (s) => { const all = []; for (const o of cut) if (o.k === 'taberna' && o.shell && o.x === s.x && o.z === s.z) o.g.traverse((m) => m.userData.person && all.push(m)); return all }
  const whole = (s, note) => {
    const people = peopleOf(s), id = `${s.name} ${s.w} x ${s.d} at ${s.x}, ${s.z} ${note}`
    assert.equal(people.length, ['Tavern', 'Insula'].includes(s.name) ? 2 : 1, id + ': ' + people.map((m) => m.userData.person + ' ' + m.position.toArray().join()))
    for (const m of people) {
      for (let o = m; o; o = o.parent) assert.ok(o.visible, id + ': not shown')
      const box = new T.Box3().setFromObject(m)
      assert.ok(box.max.y - box.min.y > 2, `${id}: ${(box.max.y - box.min.y).toFixed(2)} m tall`)
      const drawn = []
      m.traverse((o) => { if (!o.isMesh || o.userData.depthTwin) return; assert.ok(o.material.opacity > 0.99, id + ': faded'); for (let q = o; q !== m; q = q.parent) if (!q.visible) return; drawn.push((o.geometry.index || o.geometry.attributes.position).count / 3) })
      assert.equal(drawn.length, 5, `${id}: ${drawn.length} parts`)
      assert.ok(drawn.every((n) => n > 20) && Math.max(...drawn) > 200, `${id}: ${drawn}`)
      const [x, , z] = m.position.toArray()
      assert.ok([[-2.15, -3.46], [1.42, -1.72], [-2.36, 0.64]].some(([a, b]) => Math.hypot(x - a, z - b) < 0.01), `${id}: stands at ${x}, ${z}`)
    }
  }
  const idOf = (s) => [s.name, s.w, s.d, s.bay || 0].join(), first = new Map()
  let onePiece = 0
  for (const o of cut) if (o.k === 'taberna' && o.shell) { const s = shops.find((q) => q.x === o.x && q.z === o.z); first.set(idOf(s), s) }
  assert.ok(first.size >= 30)
  for (const s of first.values()) {
    turn(s, s)
    whole(s, '(the first)')
    { // He walks up to the counter, the lens behind him: whoever is beyond him stays, however near the picture's edge.
      const [x, z] = toWorld(s, 0, 2), [X, Z] = toWorld(s, 0, 6)
      lens.position.set(X, 3, Z)
      for (let i = 0; i < 40; i++) life.update({ x, z }, 1, 0.03, false, false, () => true, lens)
      whole(s, '(the first, before the counter)')
    }
    turn(s, null)
    for (const m of peopleOf(s)) assert.ok(!m.visible || !m.parent.visible || m.position.z > 0, `${s.name}: still there after he left`)
    // Seen from 60 m down the street he stands at his counter's front, drawn in one piece, and half faded: just then the next room is made.
    const [clerk] = peopleOf(s)
    clerk.home ??= clerk.position.clone()
    clerk.position.set(0, 0.1, 3)
    clerk.visible = clerk.parent.visible = true
    scene.updateMatrixWorld(true)
    for (let i = 0; i < 400 && clerk.children.length < 4; i++) life.update({ x: s.x + 60, z: s.z }, 1, 0.03, false, false, () => false, null)
    if (clerk.children.length === 4) onePiece++
    const mat = clerk.getObjectByName('hand1').material
    clerk.fadeMaterial = mat.clone()
    clerk.traverse((q) => q.material === mat && (q.material = clerk.fadeMaterial))
    clerk.fadeMaterial.opacity = 0.3
    const rest = shops.filter((q) => q !== s && idOf(q) === idOf(s))
    for (const next of new Set([rest[0], rest.at(-1)].filter(Boolean))) {
      turn(next, next)
      whole(next, '(a copy)')
      turn(next, null)
    }
    clerk.parent.visible = false
  }
  assert.ok(onePiece > 20, onePiece + ' were drawn in one piece')
})
