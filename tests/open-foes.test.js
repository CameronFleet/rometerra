// On the bigger map nobody who waits for a fight stands inside something, and each can be walked to from his quarter.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
test('every opponent stands on open ground near his own place', () => {
  const list = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
    const { turf, zones, walkable, route } = await import('./src/city/world.js')
    process.stdout.write(JSON.stringify(turf.map((e) => { const z = zones[Math.floor(e.key / 2)]; return [e.name, e.x, e.z, walkable(e.x, e.z), Math.hypot(e.x - z.x, e.z - z.z), route({ x: z.x, z: z.z + 7 }, e).length] }))); process.exit()`], { env: { ...process.env, ROME_MAP: '2' }, cwd: new URL('..', import.meta.url), encoding: 'utf8', maxBuffer: 1e8 }))
  assert.ok(list.length >= 24)
  for (const [name, x, z, open, far, way] of list) assert.ok(open && far < 12 && way > 1, [name, x, z, open, far, way].join(' '))
})
