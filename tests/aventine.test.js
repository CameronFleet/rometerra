// The Aventine: a stepped mound on today's map, the hill itself on the bigger one, with everything asked of the name.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
const ask = (map) =>
  JSON.parse(
    execFileSync(process.execPath, ['--input-type=module', '-e', `
      const w = await import('./src/city/world.js'), s = w.sites.aventine
      const path = w.route({ x: 0, z: 30 }, s), end = path?.at(-1)
      console.log(JSON.stringify({ name: s.name, job: s.job, type: s.type, radius: s.radius, mounds: w.objects.filter((o) => o.kind === 'aventine').length, away: end && Math.hypot(end.x - s.x, end.z - s.z), free: w.walkable(s.x, s.z) }))`], { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, ROME_MAP: map }, encoding: 'utf8' }),
  )
test('today’s map keeps the mound; the bigger one has none, and the walk there ends on the spot', () => {
  const [now, then] = [ask('1'), ask('2')]
  assert.equal(now.mounds, 1)
  assert.equal(now.free, false)
  assert.equal(then.mounds, 0)
  assert.ok(then.free && then.radius > 0 && then.away < 3, JSON.stringify(then))
  assert.ok(now.away < 20)
  for (const k of ['name', 'job', 'type']) assert.equal(then[k], now[k])
})
