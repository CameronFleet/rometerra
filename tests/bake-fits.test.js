import { fileURLToPath } from 'node:url'
import { sourcePath } from '../tools/source.js'
// Every baked piece (stream-baked/) against the city as it is built now: the same number, the same count of corners.
// build.js looks only at the plan and the names of the great buildings: a figure more or less moves every number after it, and it can't see that.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
process.env.ROME_MAP = '2'
const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any })
globalThis.innerWidth ??= 393
globalThis.innerHeight ??= 659
globalThis.document ??= { createElement: () => ({ getContext: () => any, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
const root = process.env.GAME ? 'file://' + process.env.GAME + '/' : new URL('..', import.meta.url).href
const text = await readFile(new URL('stream-baked/index.json', root), 'utf8').catch(() => null)
let built = null
const town = async () => built ||= (async () => { const T = await import(root + 'node_modules/three/build/three.module.js'), art = await import(root + 'art.js'), scene = new T.Scene(), out = art.city(scene); return { T, scene, out, freed: art.freed || [] } })()
test('every baked piece is still the one that is built under its number', { skip: !text && 'nothing baked here' }, async () => {
  const { scene, freed } = await town(), got = new Map(), { pieces } = JSON.parse(text)
  scene.traverse((m) => m.userData.piece !== undefined && got.set(m.userData.piece, m.userData.built))
  // (a building that a kit draws now isn't built any more: its baked piece lies unused, as long as nothing else has its number)
  const { kitOf } = await import(root + sourcePath('kit-view.js', fileURLToPath(root))), kits = pieces.filter((p) => !got.has(p.n) && kitOf({ id: p.name }))
  // (nor are the standing figures that a building's living people took the place of: art.js keeps their numbers free, and nothing else may have one)
  const gone = pieces.filter((p) => freed.some(([a, b]) => p.n >= a && p.n < b) && !got.has(p.n))
  const off = pieces.filter((p) => !kits.includes(p) && !gone.includes(p) && got.get(p.n) !== p.built).map((p) => `${p.n}: ${p.built} corners baked, ${got.get(p.n)} built`)
  console.log(got.size, 'pieces built,', pieces.length, 'baked,', kits.length, 'of them drawn by kits now,', gone.length, 'figures gone', '—', off.length, 'do not fit')
  assert.deepEqual(off, [])
})

// Whoever stands about in the city: with a head, a trunk, arms and legs, and no part of him packed as if he were a big building
// (tools/stream-bake.js: such a part is empty from afar, and a shop's people are clones, who never get the full one: there were tavern keepers without a body).
test('everybody who stands in the city is whole, and nobody is packed with the big buildings', async () => {
  const { T, scene } = await town(), packed = new Set(text ? JSON.parse(text).pieces.map((p) => p.n) : []), box = new T.Box3(), all = [], bad = new Set()
  scene.updateMatrixWorld(true)
  scene.traverse((o) => o.userData.figure && all.push(o))
  for (const g of all) {
    const parts = [], who = `${g.userData.person || g.userData.look || 'somebody'} at ${Math.round(g.matrixWorld.elements[12])}, ${Math.round(g.matrixWorld.elements[14])}`
    g.traverse((m) => m.isMesh && parts.push(m))
    const size = (m) => (m.geometry.index || m.geometry.attributes.position)?.count || 0
    if (parts.length < 5 || parts.some((m) => size(m) < 24)) bad.add(who + ': a part is missing')
    if (parts.some((m) => packed.has(m.userData.piece))) bad.add(who + ': packed as a building')
    if (parts.some((m) => !m.visible || m.material.visible === false)) bad.add(who + ': a part is hidden')
    const trunk = parts.reduce((a, m) => (size(m) > size(a) ? m : a)), scale = g.getWorldScale(new T.Vector3()).y
    trunk.geometry.computeBoundingBox(); box.copy(trunk.geometry.boundingBox)
    if ((box.max.y - box.min.y) * scale < 0.9) bad.add(who + ': only ' + ((box.max.y - box.min.y) * scale).toFixed(2) + ' m of head and trunk')
  }
  console.log(all.length, 'people stand about,', bad.size, 'not whole')
  assert.ok(all.length > 400)
  assert.deepEqual([...bad].slice(0, 20), [])
})

// The quests' people who always stand in the same place, and those who come for one step: nobody has a double within sight. Two people are the same
// here when their heads are the same shape; colours and clothes don't count (two bearers with the same face wore a green and a brown shawl). Most of
// them are merged into one mesh (hearth-view.js figure), so they are counted where they are placed.
const SIGHT = 35 // metres
const SAME = [['aquila-saturn', 'aquila-saturn'], ['priest', 'priest'], ['runner', 'runner']] // one man drawn in two places, by turns: Aquila on the treasury steps, the augur, Corax
test('no quest person has a double within sight', async () => {
  const { scene } = await town(), load = (f) => import(root + sourcePath(f, fileURLToPath(root)))
  const { DESIGNS, ROLES } = await load('folk.js'), { bench } = await load('folk-bench.js'), { castOf } = await load('folk-crowd.js'), { hearthStage, stood } = await load('hearth-view.js'), { ink2Stage } = await load('ink2-view.js'), { spots, castSpot } = await load('quest-cast.js'), { standIn } = await load('cutscene-set.js')
  const heads = new Map(), design = (who) => ROLES[who] || DESIGNS[who]
  const head = (d) => {
    if (!heads.has(d)) {
      const v = []; d.head(bench((...p) => p.slice(0, 3).forEach((q) => v.push(...q))))
      const mid = [0, 1, 2].map((k) => v.reduce((a, x, i) => (i % 3 === k ? a + x : a), 0) / (v.length / 3))
      heads.set(d, v.map((x, i) => Math.round((x - mid[i % 3]) * 200)).join())
    }
    return heads.get(d)
  }
  const shops = [], quests = []
  scene.updateMatrixWorld(true)
  scene.traverse((o) => {
    if (!o.userData.figure) return
    const { look, who } = o.userData, e = o.matrixWorld.elements, [room, guest, i] = (look || '').split(','), d = look ? castOf(room, !!guest)[+i] : design(who)
    if (d) (look ? shops : quests).push({ who: look || who, d, x: e[12], z: e[14] })
  })
  const placed = (f, at) => { const n = stood.length; f(); for (const q of stood.slice(n)) if (design(q.who)) quests.push({ who: q.who, d: design(q.who), x: at?.x ?? q.x, z: at?.z ?? q.z }); return stood.length - n }
  const s = { quests: {}, kit: {}, gear: [], xp: {}, bag: {} }, view = { add() {} }
  const was = document.querySelector; document.querySelector = () => null; document.addEventListener ??= () => {}
  assert.ok(placed(() => hearthStage(s, view, { p: {}, m1: {} })) >= 10); assert.ok(placed(() => { try { ink2Stage(s, view, { p: {}, m1: {} }) } catch {} }) >= 11)
  for (const at in spots) for (const key in spots[at]) { const q = castSpot(at, key); if (q?.look && !q.near) placed(() => standIn(q.look), q) }
  document.querySelector = was
  const twins = []
  quests.forEach((a, i) => { for (const b of [...quests.slice(i + 1), ...shops]) if (Math.hypot(a.x - b.x, a.z - b.z) < SIGHT && head(a.d) === head(b.d) && !SAME.some(([p, q]) => a.who === p && b.who === q)) twins.push(`${a.who} at ${Math.round(a.x)}, ${Math.round(a.z)} and ${b.who} at ${Math.round(b.x)}, ${Math.round(b.z)}`) })
  console.log(quests.length, 'quest people,', shops.length, 'in shops and halls,', twins.length, 'doubles')
  assert.ok(quests.length > 50 && shops.length > 400)
  assert.deepEqual(twins, [])
})
test('Aquila stands on the treasury steps or by the temple, never both', async () => {
  const { hearthStage } = await import(root + sourcePath('hearth-view.js', fileURLToPath(root))), { quests } = await import(root + 'quests/index.js'), { hiddenNodes } = await import(root + sourcePath('map.js', fileURLToPath(root))), { hearthPlaces } = await import(root + 'quests/hearth.js')
  const was = document.querySelector; document.querySelector = () => null
  const s = { quests: {}, kit: {}, gear: [], xp: {}, bag: {} }, at = hearthPlaces['treasury-steps'], p = { x: at.x, z: at.z }
  let temple = null
  const stage = hearthStage(s, { add() {}, showActor: (id, on) => id === 'aquila-saturn' && (temple = on) }, { p, m1: {} })
  document.querySelector = was
  const where = () => { stage.cast(); assert.equal(stage.meshes[1].visible, !temple, 'one of him'); assert.equal(hiddenNodes.has('aquila-saturn'), !temple); return temple ? 'temple' : 'steps' }
  const follow = (id, step) => { s.quests[id] = { at: quests[id].steps.findIndex((q) => q.id === step), flags: {} }; s.focus = 'q:' + id }
  assert.equal(where(), 'temple')
  follow('birds', 'brief'); assert.equal(where(), 'steps', 'he waits for Lucius')
  follow('birds', 'climb'); assert.equal(where(), 'steps', 'he does not vanish before Lucius’ eyes')
  p.x += 60; assert.equal(where(), 'temple', 'back once Lucius has gone')
  p.x -= 60; assert.equal(where(), 'temple')
  follow('birds', 'brief'); assert.equal(where(), 'steps')
  follow('seven-copies', 'brief'); assert.equal(where(), 'temple', 'another quest calls for him there')
})
