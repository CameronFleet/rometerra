// The film about the baths says that the giant ones are centuries away: in the bigger city it flies over a bath house, not over those.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { flights, frame } = await import('../src/audio/flyovers.js')
const { PLAN } = await import('../src/city/city-plan.js')
const { great } = await import('../src/landmarks/great.js')
const { objects } = await import('../src/city/world.js')
const { elevation } = await import('../src/map/geography.js')
const film = flights.find((f) => f.id === 'baths')
test('the baths film flies over a private bath house, and none of the giant baths is near', () => {
  const lot = PLAN.plots.find((q) => Math.hypot(q.x - film.x, q.z - film.z) < 1)
  assert.match(lot?.model || 'no house there', /^baths\//)
  for (const o of [great.caracalla, great.diocletian, ...PLAN.landmarks.filter((q) => /^Baths of/.test(q.name))]) assert.ok(Math.hypot(o.x - film.x, o.z - film.z) > Math.hypot(o.w, o.d) / 2 + 100, o.name)
})
test('nothing stands between the lens and the bath house', () => {
  for (let t = 0; t <= 1; t += 0.05) {
    const { eye, aim } = frame(film, t, false)
    for (let k = 0; k < 0.7; k += 0.02) {
      const [x, y, z] = eye.map((v, i) => v + (aim[i] - v) * k)
      for (const o of objects) {
        const w = o.w ?? o.width, d = o.d ?? o.depth
        if (!w || !d || Math.hypot(o.x - film.x, o.z - film.z) < 1 || Math.hypot(o.x - x, o.z - z) > Math.hypot(w, d) / 2) continue
        const c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0), u = (x - o.x) * c - (z - o.z) * s, v = (x - o.x) * s + (z - o.z) * c
        assert.ok(Math.abs(u) > w / 2 || Math.abs(v) > d / 2 || y > elevation(o.x, o.z) + (o.h ?? 14), `${o.name || o.kind} at ${o.x},${o.z} (t ${t.toFixed(2)}, height ${y.toFixed(1)})`)
      }
    }
  }
})
