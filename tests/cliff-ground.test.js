// Behind a cliff's foot the drawn ground is bare rock, and nowhere else.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
test('the bank behind every cliff is rock, the ground before it is not', () => {
  const q = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
    await import('./src/city/world.js')
    const { cliffAt } = await import('./src/terrain/ground.js'), { walls } = await import('./src/terrain/retaining.js')
    const at = (s, back) => { const t = s.l / 2; return cliffAt(s.x + s.dx * t + s.dz * back, s.z + s.dz * t - s.dx * back) }
    const all = walls.filter((w) => w.rock).flatMap((w) => w.segs)
    process.stdout.write(JSON.stringify({ all: all.length, bank: all.filter((s) => at(s, 1.5)).length, lawn: cliffAt(1200, 900) })); process.exit()`], { env: { ...process.env, ROME_MAP: '2' }, cwd: new URL('..', import.meta.url), encoding: 'utf8', maxBuffer: 1e8 }))
  assert.ok(q.all > 50)
  assert.equal(q.bank, q.all)
  assert.equal(q.lawn, false)
})
test('no level strip lies over the last rock of a cliff, which falls away to the ground', () => {
  const q = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
    globalThis.document ??= { createElement: () => ({ getContext: () => null, style: {} }) }
    const { wallThings } = await import('./src/buildings/hill-kit.js'), { banks, things } = wallThings()
    const ends = things.flatMap((o) => o.parts.filter((p) => p.k === 'cliffEnd')), over = []
    for (const b of banks) {
      const x = b.reduce((n, p) => n + p[0], 0) / 4, z = b.reduce((n, p) => n + p[1], 0) / 4
      for (const p of ends) {
        const c = Math.cos(p.yaw), s = Math.sin(p.yaw), u = (x - p.x) * c - (z - p.z) * s, v = (x - p.x) * s + (z - p.z) * c
        // (another line that comes in at an angle has rocks of its own there)
        if (Math.abs(((b[1][0] - b[0][0]) * s + (b[1][1] - b[0][1]) * c)) > 0.1 * Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1])) continue
        // (its high side is its neighbour's: it falls towards its own right, or its left when it is turned about)
        if (u * Math.sign(p.sx) > -Math.abs(p.sx) && Math.abs(u) < 3 * Math.abs(p.sx) && v < 1 && v > -4 && Math.abs(b[0][2] - p.y - 9.7 * p.sy) < 1.5) over.push([x, z].map(Math.round).join())
      }
    }
    process.stdout.write(JSON.stringify({ ends: ends.length, banks: banks.length, over })); process.exit()`], { env: { ...process.env, ROME_MAP: '2' }, cwd: new URL('..', import.meta.url), encoding: 'utf8', maxBuffer: 1e8 }))
  assert.ok(q.ends > 20 && q.banks > 1000)
  assert.deepEqual(q.over, [])
})
