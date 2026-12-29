// The Baths of Caracalla in the bigger city: every gate and door can be walked, every part reached, nothing drawn that is
// too much for a phone, and nobody who saved among the old baths' walls is left standing in a new one.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
process.env.ROME_MAP = '2'
if (process.env.BATHS_DOORS) {
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
  globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), fonts: { load: async () => {}, add() {} } }
  const { readFile: read } = await import('node:fs/promises')
  globalThis.fetch = async (url) => ({ ok: true, text: () => read(url, 'utf8') })
  const T = await import('three'), { great, without, shut } = await import('../src/landmarks/great.js'), view = await import('../src/landmarks/great-view.js'), o = great.caracalla
  const scene = new T.Scene(), out = []
  view.buildGreats(scene, [], [], () => ({}))
  const lot = scene.children.find((g) => g.name === 'caracalla')
  for (const [u, v] of [[0, -200], ...o.steps, [0, -29.4], [57, -60.4], [25.6, -61], [86.7, 105], [0, 60], [0, -200]]) {
    const at = without(o, u, v), eye = { x: at.x, y: 6, z: at.z }
    for (let i = 0, still = 0; i < 4000 && still < 60; i++) { const was = view.greatState().held; view.updateGreats(eye, at, 0.05); await new Promise((r) => setTimeout(r, 0)); const s = view.greatState(); still = s.held === was && !s.jobs ? still + 1 : 0 }
    const s = view.greatState(), q = s.buildings.find((b) => b.id === 'caracalla')
    out.push({ at: [u, v], shut: shut.has('caracalla'), triangles: Math.round(q.triangles), held: +(s.held / 1048576).toFixed(1), near: q.near.length })
  }
  console.log('BATHS ' + JSON.stringify(out))
  process.exit(0)
}
const { great, within, without, shut, barred } = await import('../src/landmarks/great.js')
const { walkable, route } = await import('../src/city/world.js')
const { far } = await import('../models/great-far.js')
const { readFile } = await import('node:fs/promises')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { D, doorsOut } = await import('../tools/street/plan/caracalla.js')
const o = great.caracalla
const near = (u, v, r = 1.5) => { const p = without(o, u, v); let best = null; for (let x = Math.floor(p.x - r); x <= p.x + r; x++) for (let z = Math.floor(p.z - r); z <= p.z + r; z++) { const d = Math.hypot(x - p.x, z - p.z); if (walkable(x, z) && d <= r && (!best || d < best.d)) best = { x, z, d } } return best && { x: best.x, z: best.z } }
const way = (a, b) => { const q = route(a, b)?.at(-1); return !!q && q.x === b.x && q.z === b.z }
const start = near(0, -121, 3)
test('every gate and every door is walked straight through', () => {
  const gates = o.plan.ways.map((w) => { const [u, v] = w.at, k = Math.abs(u) > 100 ? [Math.sign(u), 0] : [0, Math.sign(v)]; return [w.name, [u + k[0] * 4, v + k[1] * 4], [u - k[0] * 16, v - k[1] * 16], 40] })
  const doors = [1, -1].flatMap((e) => doorsOut.map(([a, c, s]) => [`door ${e * a},${c}`, [e * a, c + s * 5], [e * a, c - s * 4], 18])).concat([['library', [D.library.door, 92.4], [D.library.door, 102], 16]])
  for (const [name, a, b, most] of [...gates, ...doors]) {
    const p = near(...a, 2.5), q = near(...b, 2.5), path = p && q && route(p, q)
    assert.ok(path?.length && path.at(-1).x === q.x && path.at(-1).z === q.z && path.length < most, `${name}: ${JSON.stringify([p, q, path?.length])}`)
  }
})
test('every room, view and quest spot is reached from the street', () => {
  const spots = [...o.plan.inside.views.map((q) => [q.name, q.at]), ...o.plan.inside.quests.map((q) => [q.name, q.at]), ...o.people.map((q) => ['somebody', q]), ['pool', [0, -48.6]], ['hot', [0, 15]], ['sweat', [58, 5]], ['sweat', [-58, 5]], ['care', [28, 6]], ['care', [-28, 6]]]
  for (const [name, [u, v]] of spots) { const p = near(u, v, 2.2); assert.ok(p && way(start, p), `${name} ${u},${v}`) }
})
test('while a room is not here its door is shut, and the step outside is free', () => {
  shut.add('caracalla')
  for (const at of o.steps) assert.ok(!o.gate(...at) && near(...at), String(at))
  for (const [a, c, s] of doorsOut) assert.ok(barred(without(o, a, c + s * 4), without(o, a, c - s * 1)))
  shut.delete('caracalla')
})
const NAMES = ['block', 'range', 'garden', 'back', 'pool', 'cold', 'yards', 'hot', 'library', 'shut', 'shutlib']
const count = async (k) => { const t = await readFile(new URL(`../models/great-caracalla-${k}.js`, import.meta.url), 'utf8'), a = t.indexOf('let parts = ') + 12; return JSON.parse(t.slice(a, t.indexOf('\n', a))).reduce((n, p) => n + p.count / 3, 0) }
test('wherever he stands on the lot, less than 95,000 triangles are there to draw', async () => {
  const full = Object.fromEntries(await Promise.all(NAMES.map(async (k) => [k, await count(k)]))), low = Object.fromEntries(Object.entries(far.caracalla.far).map(([k, l]) => [k, l.reduce((n, p) => n + p.count / 3, 0)]))
  let most = 0, at = null
  for (let u = -130; u <= 130; u += 2) for (let v = -160; v <= 125; v += 2) {
    let n = 0
    for (const k of NAMES) if (k in o.draw) n += o.sees(k, u, v) ? full[k] : low[k] || 0
    n += (o.sees('bath', u, v) ? 0 : full.shut) + (o.sees('library', u, v) ? 0 : full.shutlib)
    if (n > most) (most = n), (at = [u, v])
  }
  console.log('most triangles', Math.round(most), 'at', at)
  assert.ok(most < 95000, Math.round(most) + ' at ' + at)
})
test('a save made anywhere among the old baths comes out on free ground, inside or beside the lot', () => {
  for (let u = -118; u <= 118; u += 9) for (let v = -114; v <= 114; v += 9) {
    const p = without(o, u, v), s = Object.assign(fresh(), { x: Math.round(p.x), z: Math.round(p.z) }), back = restore(JSON.stringify(saveFile(s)))
    assert.ok(back && walkable(back.x, back.z) && Math.hypot(back.x - p.x, back.z - p.z) < 25, `${u},${v} -> ${back?.x},${back?.z}`)
    assert.ok(way({ x: back.x, z: back.z }, start), `${u},${v} is shut in`)
  }
})
test('its doors open for whoever stands before them, and never more is drawn than a phone can take', () => {
  const out = JSON.parse(execFileSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, BATHS_DOORS: '1', NODE_TEST_CONTEXT: '' }, maxBuffer: 1e8 }).toString().match(/BATHS (.*)/)[1])
  for (const q of out) console.log(JSON.stringify(q))
  for (const q of out.slice(1, -1)) assert.ok(!q.shut, 'shut for good at ' + q.at)
  for (const q of out) assert.ok(q.triangles < 95000 && q.held < 45, JSON.stringify(q))
})
