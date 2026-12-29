// The Basilica of Constantine in the bigger city: in at the porch and at the vestibule, every room and quest spot reached,
// its doors shut until the hall is there, a light load everywhere, and old saves on its ground come out free.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
process.env.ROME_MAP = '2'
if (process.env.CONSTANTINE_DOORS) {
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
  globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), fonts: { load: async () => {}, add() {} } }
  const { readFile: read } = await import('node:fs/promises')
  globalThis.fetch = async (url) => ({ ok: true, text: () => read(url, 'utf8') })
  const T = await import('three'), { great, without, shut } = await import('../src/landmarks/great.js'), view = await import('../src/landmarks/great-view.js'), o = great.basilicaconstantine
  const scene = new T.Scene(), out = []
  view.buildGreats(scene, [], [], () => ({}))
  const lot = scene.children.find((g) => g.name === o.id)
  for (const [u, v] of [[0, 300], [-0.6, 48], [-0.6, 21], [-0.6, 14.1], [-9, -2.2], [22.4, -2.2], [30, -2.2], [0, 48], [0, 300]]) {
    const at = without(o, u, v), eye = { x: at.x, y: 6, z: at.z }
    for (let i = 0, still = 0; i < 4000 && still < 60; i++) { const was = view.greatState().held; view.updateGreats(eye, at, 0.05); await new Promise((r) => setTimeout(r, 0)); const s = view.greatState(); still = s.held === was && !s.jobs ? still + 1 : 0 }
    const q = view.greatState().buildings.find((b) => b.id === o.id), seen = (n) => lot.children.filter((m) => m.isMesh && m.visible).length
    out.push({ at: [u, v], shut: shut.has(o.id), triangles: Math.round(q.triangles), draws: seen(), near: q.near.length })
  }
  console.log('BASILICA ' + JSON.stringify(out))
  process.exit(0)
}
const { great, without, shut, barred, doorstep } = await import('../src/landmarks/great.js')
const { walkable, route } = await import('../src/city/world.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const o = great.basilicaconstantine, zc = o.plan.size.zc
const near = (u, v, r = 1.5) => { const p = without(o, u, v); let best = null; for (let x = Math.floor(p.x - r); x <= p.x + r; x++) for (let z = Math.floor(p.z - r); z <= p.z + r; z++) { const d = Math.hypot(x - p.x, z - p.z); if (walkable(x, z) && d <= r && (!best || d < best.d)) best = { x, z, d } } return best && { x: best.x, z: best.z } }
const way = (a, b) => { const q = route(a, b)?.at(-1); return !!q && q.x === b.x && q.z === b.z }
const start = near(-0.6, 25, 3)
test('the porch looks on the Sacred Way and the vestibule on the Forum; both are walked straight in', () => {
  const p = without(o, -0.6, 17.4), q = without(o, 27.4, zc)
  assert.ok(Math.hypot(p.x - 168.88, p.z - 3.1) < 0.05 && Math.hypot(q.x - 135.32, q.z - 9.61) < 0.05)
  for (const [name, a, b, most] of [['porch', [-0.6, 21], [-0.6, 6], 24], ['vestibule', [30, zc], [16, zc], 24], ['side door', [22.4, zc - 10], [16, zc - 10], 12]]) {
    const s = near(...a, 2), e = near(...b, 2), path = s && e && route(s, e)
    assert.ok(path?.length && path.at(-1).x === e.x && path.at(-1).z === e.z && path.length < most, `${name}: ${JSON.stringify([s, e, path?.length])}`)
  }
})
test('every room, view, person and quest spot is reached from the road', () => {
  const rooms = o.plan.size.bays.flatMap((x) => [1, -1].map((s) => ['side room', [x, zc + s * 9]]))
  for (const [name, [u, v]] of [...rooms, ...o.plan.inside.views.map((q) => [q.name, q.at]), ...o.plan.inside.quests.map((q) => [q.name, q.at]), ...o.people.map((q) => ['somebody', q])]) { const p = near(u, v, 1.6); assert.ok(p && way(start, p), `${name} ${u},${v}`) }
})
test('while the hall is not here its doors are shut, and whoever saved inside stands on a step outside', () => {
  shut.add(o.id)
  for (const at of o.steps) assert.ok(!o.gate(...at) && near(...at), String(at))
  assert.ok(barred(without(o, -0.6, 13.5), without(o, -0.6, 11.4)) && barred(without(o, 22, zc), without(o, 20.4, zc)))
  const p = doorstep(without(o, -9, zc))
  assert.ok(p && walkable(p.x, p.z), JSON.stringify(p))
  shut.delete(o.id)
})
test('a save made anywhere on the old ground comes out free', () => {
  for (let u = -27; u <= 27; u += 3) for (let v = -17; v <= 17; v += 2) {
    const p = without(o, u, v), s = Object.assign(fresh(), { x: Math.round(p.x), z: Math.round(p.z) }), back = restore(JSON.stringify(saveFile(s)))
    assert.ok(back && walkable(back.x, back.z) && Math.hypot(back.x - p.x, back.z - p.z) < 20 && way({ x: back.x, z: back.z }, start), `${u},${v} -> ${back?.x},${back?.z}`)
  }
})
test('the hall is there for whoever comes to a door, and gone from the street; never more than 25,000 triangles', () => {
  const out = JSON.parse(execFileSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, CONSTANTINE_DOORS: '1', NODE_TEST_CONTEXT: '' }, maxBuffer: 1e8 }).toString().match(/BASILICA (.*)/)[1])
  for (const q of out) console.log(JSON.stringify(q))
  for (const q of out.slice(2, 7)) assert.ok(!q.shut, 'shut at ' + q.at)
  for (const q of out) assert.ok(q.triangles < 25000, JSON.stringify(q))
  assert.ok(out[1].triangles < 9000 && out[0].triangles < 1000 && out.at(-1).triangles < 1000, 'the inside is drawn from the street')
})
