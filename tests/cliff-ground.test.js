// Behind a cliff's foot the drawn ground is bare rock, and nowhere else.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
test('the bank behind every cliff is rock, the ground before it is not', () => {
  const q = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
    await import('./world.js')
    const { cliffAt } = await import('./ground.js'), { walls } = await import('./retaining.js')
    const at = (s, back) => { const t = s.l / 2; return cliffAt(s.x + s.dx * t + s.dz * back, s.z + s.dz * t - s.dx * back) }
    const all = walls.filter((w) => w.rock).flatMap((w) => w.segs)
    process.stdout.write(JSON.stringify({ all: all.length, bank: all.filter((s) => at(s, 1.5)).length, lawn: cliffAt(1200, 900) })); process.exit()`], { env: { ...process.env, ROME_MAP: '2' }, cwd: new URL('..', import.meta.url), encoding: 'utf8', maxBuffer: 1e8 }))
  assert.ok(q.all > 50)
  assert.equal(q.bank, q.all)
  assert.equal(q.lawn, false)
})
