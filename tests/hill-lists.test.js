// The quick look-ups of the stairs and outlines (stairs.js flightsBy, hill-kit.js) answer as a look at every one of them does.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
test('on a stair, near a stair: by squares as by asking every stretch', () => {
  const out = execFileSync(process.execPath, ['--input-type=module', '-e', `
    const { stairs, onStair, nearStair } = await import('./src/terrain/stairs.js')
    const all = (x, z, more) => { let best = null; for (const o of stairs) for (const q of o.segs) {
      const t = (x - q.x) * q.dx + (z - q.z) * q.dz; if (t < -o.half || t > q.l + o.half) continue
      const at = Math.max(0, Math.min(q.l, t)), off = Math.hypot(x - q.x - at * q.dx, z - q.z - at * q.dz)
      if ((q.s === 0 && t < 0) || (q === o.segs.at(-1) && t > q.l)) continue
      if (off <= o.half + more && (!best || off < best.off)) best = { o, s: q.s + at, off } } return best }
    const near = (x, z, more) => stairs.some((o) => o.segs.some((q) => { const t = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz)); return Math.hypot(x - q.x - t * q.dx, z - q.z - t * q.dz) < o.half + more }))
    let n = 0, on = 0, bad = 0
    for (const o of stairs) for (const q of o.segs) for (let i = 0; i < 60; i++) for (const more of [0, 0.45, 2, 5, 9]) {
      const x = q.x + q.dx * q.l * (i % 7) / 6 + ((i * 37) % 23 - 11) * 1.3, z = q.z + q.dz * q.l * (i % 5) / 4 + ((i * 53) % 29 - 14) * 1.1
      const a = onStair(x, z, more), b = all(x, z, more); n++; if (b) on++
      if (a?.o !== b?.o || a?.s !== b?.s || a?.off !== b?.off || nearStair(x, z, more) !== near(x, z, more)) bad++ }
    console.log(JSON.stringify({ n, on, bad }))`], { encoding: 'utf8', env: { ...process.env, ROME_MAP: '2' } })
  const { n, on, bad } = JSON.parse(out.trim().split('\n').at(-1))
  assert.ok(n > 1000 && on > 100, out)
  assert.equal(bad, 0)
})
