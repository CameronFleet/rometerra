// The six tombs outside the walls (kit-tombs.js): nothing solid on ground he walks on, the mausoleum's rooms still there, each drawn once.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
const T = await import('three')
const { city } = await import('../art.js'), { objects, walkable, nearest } = await import('../src/city/world.js')
const { on, GATES, PYRAMID, places: all, people } = await import('../src/buildings/kit-tombs.js'), { within } = await import('../src/buildings/kit-bigbaths.js'), { bigWalls } = await import('../src/buildings/kit-view.js')
const { plan } = await import('../models/kit-tombs-far.js'), near = (await import('../models/kit-tombs-near.js')).take(), far = (await import('../models/kit-tombs-far.js')).take()
const { room } = await import('../src/buildings/town-mesh.js')
const { elevation } = await import('../src/map/geography.js')
const kit = room(plan)
kit.fill('far', far.far), kit.fill('mid', near.mid), kit.fill('near', near.near)
const scene = new T.Scene(), out = city(scene), ids = Object.keys(GATES), { PLAN } = await import('../src/city/city-plan.js')
scene.updateMatrixWorld(true)
const of = (id) => objects.find((o) => o.kind === id)
const places = () => all(Object.keys(on).filter((id) => !(id in GATES)).map((id) => { const o = id === 'mark106' ? { x: PYRAMID[0], z: PYRAMID[1] } : of(id); return { id, x: o.x, z: o.z, yaw: o.yaw || 0 } }))
test('each stands once where it always did, can be tapped and can fade, and the mausoleum keeps its rooms', () => {
  assert.equal(places().length, 6)
  for (const o of places()) {
    const taps = out.picks.filter((m) => m.name === o.id && m.userData.kit), old = out.cut.filter((q) => q.k === o.id), p = new T.Vector3()
    assert.equal(taps.length, 1, o.id)
    assert.ok(out.cut.terraces.some((q) => q.k === o.id && q.kit), o.id)
    assert.equal(old.length, o.id in GATES ? 2 : 0, o.id)
    for (const q of old) assert.ok(q.indoor && !q.g.visible && !q.shade.visible, o.id)
    assert.ok(PLAN.landmarks.some((q) => q.id === o.id) || o.id === 'mark106')
  }
})
test('nothing solid between his feet and his head stands where he can walk', () => {
  for (const o of places()) {
    const g = GATES[o.id], c = Math.cos(o.yaw), s = Math.sin(o.yaw), hit = new Set()
    for (const { k } of o.parts) for (const level of ['near', 'mid', 'far']) {
      const [from, n] = kit.models[k][level], u = kit.models[k].u, at = (i) => { const j = kit.index[from + i] * 4; return [kit.pos[j] * u, kit.pos[j + 1] * u, kit.pos[j + 2] * u] }
      for (let i = 0; i < n; i += 3) {
        const p = [at(i), at(i + 1), at(i + 2)], low = Math.min(...p.map((q) => q[1])), high = Math.max(...p.map((q) => q[1]))
        if (high < -15 || low > 2.4) continue
        const long = Math.max(...[0, 1, 2].map((e) => Math.hypot(...p[e].map((q, h) => q - p[(e + 1) % 3][h])))), m = Math.min(200, Math.ceil(long / 0.25))
        for (let a = 0; a <= m; a++) for (let b = 0; a + b <= m; b++) {
          const [x, y, z] = [0, 1, 2].map((h) => p[0][h] + ((p[1][h] - p[0][h]) * a + (p[2][h] - p[0][h]) * b) / (m || 1))
          // (inside the walls the old rooms are drawn, not this)
          if (g && !(z > g.z + 0.22 || (Math.abs(x) < g.r - 0.25 && z > g.z - 1.6) || Math.hypot(x, z) > g.round - 0.9)) continue
          const X = o.x + x * c + z * s, Z = o.z - x * s + z * c, ax = Math.round(X), az = Math.round(Z)
          const up = y + elevation(o.x, o.z) - elevation(ax, az)
          if (up > 0.35 && up < 2.1 && Math.hypot(X - ax, Z - az) < 0.3 && walkable(ax, az)) hit.add(`${level} ${x.toFixed(1)}, ${z.toFixed(1)}`)
        }
      }
    }
    assert.deepEqual([...hit].slice(0, 12), [], o.id)
  }
})
test('its boxes leave the gate and the hall behind it free', () => {
  for (const o of places().filter((o) => o.id in GATES)) { const g = GATES[o.id]
    for (const [x, z, w, d, from] of o.boxes) if (from < 2.4) for (let u = -g.r + 0.3; u < g.r; u += 0.4) for (let v = g.z - g.D + 0.5; v < g.z + 3; v += 0.5) assert.ok(Math.abs(u - x) >= w / 2 || Math.abs(v - z) >= d / 2, `${o.id} ${u} ${v}`)
  }
})
test('the change-over: he walks in with the lens behind him, stops, turns round and walks out, and each way it changes once', () => {
  for (const id of ids) {
    const { width: w, depth: d } = of(id), g = GATES[id], see = []
    let was = false
    const look = (v, boom, jitter = 0) => { was = within({ w, d }, g, 0, v, 0, v + boom + jitter, was); see.push(was); return was }
    for (let v = g.z + 6; v > g.z - 30; v -= 0.2) { const got = look(v, 8.6); if (got) assert.ok(v + 8.6 < g.z, `${id}: the rooms while the lens is outside`) }
    assert.equal(see.filter((q, i) => i && q !== see[i - 1]).length, 1, id)
    for (let i = 0; i < 40; i++) assert.equal(look(g.z - 30 + 21.4 - 1.5, 8.6, i % 2 ? 0.3 : -0.3), true, id)
    see.length = 0
    for (let v = g.z - 12; v < g.z + 6; v += 0.2) look(v, 8.6)
    assert.ok(see.filter((q, i) => i && q !== see[i - 1]).length <= 1, id)
    assert.equal(within({ w, d }, g, 0, d / 2 + 1, 0, 0, true), false, id + ': never the rooms from the street')
    was = false; see.length = 0
    const edge = g.z - 1.2 - 8.6
    for (let i = 0; i < 60; i++) look(edge, 8.6, i % 2 ? 0.45 : -0.45)
    assert.ok(see.filter((q, i) => i && q !== see[i - 1]).length <= 1, id + ' flickers')
  }
})
test('seen from the street and from the rooms, one of the two is drawn', () => {
  for (const id of ids) {
    const o = of(id), g = GATES[id], c = Math.cos(o.yaw), s = Math.sin(o.yaw), at = (v) => ({ x: o.x + v * s, z: o.z + v * c }), old = out.cut.filter((q) => q.k === id), tap = out.picks.find((m) => m.name === id && m.userData.kit)
    const ray = new T.Raycaster()
    bigWalls(at(o.depth / 2 + 5), at(o.depth / 2 + 20))
    assert.ok(old.every((q) => !q.g.visible) && tap.layers.test(ray.layers), id)
    assert.equal(bigWalls(at(g.z - 20), at(g.z - 12)), true, id)
    assert.ok(old.every((q) => q.g.visible) && !tap.layers.test(ray.layers), id)
    assert.equal(bigWalls(at(g.z - 21), at(g.z - 13)), false, id)
    assert.equal(bigWalls(at(o.depth / 2 + 5), at(o.depth / 2 + 20)), true, id)
    assert.ok(old.every((q) => !q.g.visible), id)
  }
})
test('the places for people are where nobody can walk, and near ground somebody can', async () => {
  assert.equal(new Set(people.map((q) => q.id)).size, people.length)
  for (const o of places()) for (const q of people.filter((q) => q.building === o.id)) {
    const c = Math.cos(o.yaw), s = Math.sin(o.yaw), X = o.x + q.x * c + q.z * s, Z = o.z - q.x * s + q.z * c, ax = Math.round(X), az = Math.round(Z)
    assert.ok(Math.hypot(X - ax, Z - az) > 0.35 || !walkable(ax, az), `${o.id} ${q.does} ${q.x}, ${q.z}`)
    assert.ok((q.with || []).every((id) => people.some((k) => k.id === id)))
    assert.ok([q.x, q.y, q.z, q.yaw].every(Number.isFinite) && typeof q.does === 'string')
  }
})
test('the pyramid cannot be walked through, and a save parked inside the old one comes out beside it', async () => {
  const [X, Z] = PYRAMID
  for (let x = X - 6; x <= X + 6; x++) for (let z = Z - 6; z <= Z + 6; z++) {
    assert.ok(!walkable(x, z), `${x}, ${z}`)
    const p = nearest({ x, z })
    assert.ok(walkable(p.x, p.z) && Math.hypot(p.x - x, p.z - z) < 9, `${x}, ${z}`)
  }
  const { shrines } = await import('../src/landmarks/monuments.js'), { arrive } = shrines.find((m) => m.id === 'mark106')
  assert.ok(walkable(arrive.x, arrive.z) && Math.hypot(arrive.x - X, arrive.z - Z) < 11)
})
