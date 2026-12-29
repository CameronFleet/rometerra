// The bigger city: a plain great building stands level on its floor, whatever the hill does under its edges, and a stone base
// closes what is open below it. (Once each corner of a wall stood on the ground beneath it: the walls hung in shreds.)
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const node = (code) => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', code], { env: { ...process.env, ROME_MAP: '2' }, cwd: new URL('..', import.meta.url), encoding: 'utf8', maxBuffer: 1e8 }))
test('under every edge that hangs over lower ground there is a base, down into the ground', () => {
  const { bare, steep } = node(`
    const { objects } = await import('./src/city/world.js'), { elevation } = await import('./src/map/geography.js'), { basesOf } = await import('./src/terrain/level-base.js')
    const bare = [], steep = []
    for (const o of objects.filter((o) => o.style && !o.landmark)) {
      const list = basesOf(o, elevation), top = elevation(o.x, o.z), c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0)
      let drop = 0
      for (const [du, dv] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) for (let t = -0.5; t <= 0.5; t += 0.01) {
        const u = du ? (du * o.w) / 2 : t * o.w, v = dv ? (dv * o.d) / 2 : t * o.d, x = o.x + u * c + v * s, z = o.z - u * s + v * c, h = elevation(x, z)
        drop = Math.max(drop, top - h)
        if (top - h < 0.3) continue
        const on = list.some((q) => { const l = Math.hypot(q.X - q.x, q.Z - q.z), a = ((x - q.x) * (q.X - q.x) + (z - q.z) * (q.Z - q.z)) / l, off = Math.abs((x - q.x) * q.nx + (z - q.z) * q.nz); return a > -0.3 && a < l + 0.3 && off < 0.5 && Math.min(q.low, q.LOW) < h })
        if (!on) bare.push([o.kind, +x.toFixed(1), +z.toFixed(1), +(top - h).toFixed(1)])
      }
      if (drop > 2) steep.push([o.kind, +drop.toFixed(1)])
    }
    process.stdout.write(JSON.stringify({ bare, steep })); process.exit()`)
  assert.deepEqual(bare, [])
  assert.ok(steep.length > 5, 'the plan has such buildings')
  console.log(steep.sort((a, b) => b[1] - a[1]).map((q) => q.join(' ')).join(', '))
})
test('their walls are set by the ground under their middle', () => {
  const art = readFileSync(new URL('../art.js', import.meta.url), 'utf8'), land = readFileSync(new URL('../src/terrain/landscape.js', import.meta.url), 'utf8')
  assert.match(art, /batch\(g, 0, 0, 0, PLAN \? levelled : material\)/)
  assert.match(art, /levelled\.defines=\{[^}]*LEVEL_BODY:1/)
  assert.match(land, /#ifdef LEVEL_BODY\\nvec2 ownPlace=survey\.xz;survey\.xz=modelMatrix\[3\]\.xz;/)
})
test('a building that fades keeps standing level', async () => {
  const { levelled } = await import('../art.js')
  const copy = levelled.clone()
  assert.equal(copy.defines.LEVEL_BODY, 1)
  copy.transparent = true
  assert.equal(copy.clone().defines.LEVEL_BODY, 1)
  assert.equal(levelled.transparent, false)
})
test('where a cliff stands before a base, the base lies behind all its folds', () => {
  const { behind, before } = node(`
    const { objects } = await import('./src/city/world.js'), { elevation } = await import('./src/map/geography.js'), { basesOf } = await import('./src/terrain/level-base.js'), { rockBefore } = await import('./src/buildings/hill-kit.js')
    const list = objects.filter((o) => o.style && !o.landmark).flatMap((o) => basesOf(o, elevation, rockBefore)), at = (q) => rockBefore((q.x + q.X) / 2, (q.z + q.Z) / 2, q.nx, q.nz)
    process.stdout.write(JSON.stringify({ behind: list.filter((q) => at(q) !== null).length, before: list.filter((q) => at(q) !== null && q.deep + at(q) < 6).length })); process.exit()`)
  assert.ok(behind > 100)
  assert.equal(before, 0)
})
