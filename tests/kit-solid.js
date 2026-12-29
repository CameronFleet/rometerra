// Shared by the tests of the arches, theatres and one-offs: each drawn once, nothing solid where one walks, its line switches it off.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
process.env.ROME_MAP = '2'
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
export async function solid(name, tall = 2.1) {
  const T = await import('three'), { city, archSites } = await import('../art.js'), { objects, walkable } = await import('../src/city/world.js'), { shrines } = await import('../src/landmarks/monuments.js'), { elevation } = await import('../src/map/geography.js'), { room } = await import('../src/buildings/town-mesh.js')
  const table = await import(`../src/buildings/kit-${name}.js`), farFile = await import(`../models/kit-${name}-far.js`), near = (await import(`../models/kit-${name}-near.js`)).take(), far = farFile.take(), kit = room(farFile.plan)
  kit.fill('far', far.far), kit.fill('mid', near.mid), kit.fill('near', near.near)
  const out = city(new T.Scene()), ids = Object.keys(table.on), of = (id) => archSites.get(id) || objects.find((o) => o.kind === id) || shrines.find((o) => o.id === id)
  const places = table.places(ids.map((id) => { const o = of(id); return { id, x: o.x, z: o.z, yaw: o.yaw || 0 } })), spot = (o, x, z) => { const c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0); return [o.x + x * c + z * s, o.z - x * s + z * c] }
  test('each stands once, can be tapped and fades, and the old drawing is gone', () => {
    for (const id of ids) {
      const mine = places.filter((o) => o.name === id && o.boxes)
      assert.ok(mine.length, id)
      assert.equal(out.picks.filter((m) => m.name === id && m.userData.kit).length, mine.length, id)
      for (const o of mine) assert.ok(out.cut.terraces.some((q) => q.k === o.id && q.kit), o.id)
      assert.ok(!out.cut.some((q) => q.k === id), id + ': the old drawing is still there')
    }
  })
  test('nothing solid between his feet and his head stands where he can walk', () => {
    for (const o of places) {
      const hit = new Set()
      for (const { k } of o.parts) for (const level of ['near', 'mid', 'far']) {
        const [from, n] = kit.models[k][level], u = kit.models[k].u, at = (i) => { const j = kit.index[from + i] * 4; return [kit.pos[j] * u, kit.pos[j + 1] * u, kit.pos[j + 2] * u] }
        for (let i = 0; i < n; i += 3) {
          const p = [at(i), at(i + 1), at(i + 2)]
          if (Math.min(...p.map((q) => q[1])) > tall) continue
          const long = Math.max(...[0, 1, 2].map((e) => Math.hypot(...p[e].map((q, h) => q - p[(e + 1) % 3][h])))), m = Math.min(200, Math.ceil(long / 0.25))
          for (let a = 0; a <= m; a++) for (let b = 0; a + b <= m; b++) {
            const [x, y, z] = [0, 1, 2].map((h) => p[0][h] + ((p[1][h] - p[0][h]) * a + (p[2][h] - p[0][h]) * b) / (m || 1)), [X, Z] = spot(o, x, z), ax = Math.round(X), az = Math.round(Z), up = y + (o.y || 0) + elevation(o.x, o.z) - elevation(ax, az)
            if (up > 0.35 && up < tall && Math.hypot(X - ax, Z - az) < 0.3 && walkable(ax, az)) hit.add(`${level} ${x.toFixed(1)}, ${z.toFixed(1)}`)
          }
        }
      }
      assert.deepEqual([...hit].slice(0, 12), [], o.id)
    }
  })
  test('the places for people are where nobody can walk', () => {
    const people = table.people || []
    assert.equal(new Set(people.map((q) => q.id)).size, people.length)
    for (const q of people) {
      const [X, Z] = spot(of(q.building), q.x, q.z), ax = Math.round(X), az = Math.round(Z)
      assert.ok(ids.includes(q.building) && (Math.hypot(X - ax, Z - az) > 0.35 || !walkable(ax, az)), `${q.id} ${q.x}, ${q.z}`)
      assert.ok((q.with || []).every((id) => people.some((k) => k.id === id)) && [q.x, q.y, q.z, q.yaw].every(Number.isFinite))
    }
  })
  test('its line switches it off', () => {
    const say = execFileSync(process.execPath, ['--input-type=module', '-e', `const t = await import('./src/buildings/kit-${name}.js'); const was = Object.keys(t.on).map((id) => !!t.takes({ id })); for (const k in t.on) t.on[k] = false; console.log(was.every(Boolean), Object.keys(t.on).some((id) => t.takes({ id })))`], { cwd: new URL('..', import.meta.url), env: { ...process.env, ROME_MAP: '2' }, encoding: 'utf8' })
    assert.equal(say.trim(), 'true false')
  })
  return { places, ids }
}
