// The bigger city's streets, stairs and loose things, checked on what is really laid (tools/new-city/paving-check.mjs).
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
const cwd = new URL('..', import.meta.url).pathname
const run = (...args) => execFileSync(process.execPath, args, { cwd, env: { ...process.env, ROME_MAP: '2' }, encoding: 'utf8', maxBuffer: 1 << 26 })
test('paving: no ground over it, no gap between two streets, and some at both ends of every stair', () => {
  const said = run('tools/new-city/paving-check.mjs')
  assert.match(said, /; covered 0\.0 sq m/)
  assert.match(said, /cracks between pieces of roadway: 0 spots/)
  assert.match(said, /stair ends with bare ground before them: none/)
})
test('stalls, crates and trees in tubs stand on level ground, and never on a stair or at its ends', () => {
  const said = run('--input-type=module', '-e', `
    const { objects, sites } = await import('./world.js'), { even } = await import('./geography.js'), { nearStair } = await import('./stairs.js')
    const loose = objects.filter((o) => ['stall', 'pot', 'cypress', 'crates', 'standard', 'statue', 'pine'].includes(o.kind) && !sites[o.kind])
    console.log(JSON.stringify([loose.length, loose.filter((o) => !even(o.x, o.z, o.width ?? o.w, o.depth ?? o.d, 0.3) || nearStair(o.x, o.z)).map((o) => [o.kind, o.x, o.z])]))`)
  const [all, wrong] = JSON.parse(said.trim().split('\n').at(-1))
  assert.ok(all > 40, all + ' loose things')
  assert.deepEqual(wrong, [])
})
test('every street, lane and stair can be walked from end to end', () => {
  const said = run('--input-type=module', '-e', `
    const { walkable } = await import('./world.js'), { PLAN } = await import('./city-plan.js')
    const shut = []
    for (const r of PLAN.roads) {
      const cells = new Set(), R = r.half + 1, key = (x, z) => x * 8192 + z
      for (let i = 1; i < r.pts.length; i++) {
        const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], l = (bx - ax) ** 2 + (bz - az) ** 2 || 1
        for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.max(ax, bx) + R; x++) for (let z = Math.floor(Math.min(az, bz) - R); z <= Math.max(az, bz) + R; z++) {
          const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l))
          if (Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)) <= R && walkable(x, z)) cells.add(key(x, z))
        }
      }
      const by = ([a, b]) => { const out = []; for (let x = Math.floor(a - R); x <= a + R; x++) for (let z = Math.floor(b - R); z <= b + R; z++) if (Math.hypot(x - a, z - b) <= R && cells.has(key(x, z))) out.push(key(x, z)); return out }
      const seen = new Set(by(r.pts[0])), now = [...seen]
      for (const k of now) for (const i of [-8192, 0, 8192]) for (const j of [-1, 0, 1]) if (cells.has(k + i + j) && !seen.has(k + i + j)) seen.add(k + i + j), now.push(k + i + j)
      if (!by(r.pts.at(-1)).some((k) => seen.has(k))) shut.push(r.key)
    }
    console.log(JSON.stringify(shut))`)
  // Known on plan v3.1, each to be taken out of this list once it is open: the first goes through the Forum of Nerva, which
  // has no way through until the forum itself is built; a house stands on each of the others, or the ground is too steep.
  const known = ['argiletum-foot', 'lane-via-praenestina-2-2a1-159', 'lane-via-campana-2b4-238', 'lane-via-aurelia-nova-5b2-277', 'lane-via-flaminia-urbs-4b3-467']
  assert.deepEqual(JSON.parse(said.trim().split('\n').at(-1)), known)
})
test('every house door is within a step of the ground before it', () => {
  const said = run('--input-type=module', '-e', `
    const { objects } = await import('./world.js'), { elevation, frontOf } = await import('./geography.js')
    const lots = objects.filter((o) => o.plot)
    console.log(JSON.stringify([lots.length, lots.map((o) => [o.x, o.z, +(elevation(o.x, o.z) - elevation(...frontOf(o))).toFixed(2)]).filter((q) => Math.abs(q[2]) > 0.2)]))`)
  const [all, off] = JSON.parse(said.trim().split('\n').at(-1))
  assert.ok(all > 6000, all + ' houses')
  // Known on plan v3.1: one stands at the very edge of a rock face, whose ground is not to be levelled.
  assert.deepEqual(off.map(([x, z]) => [Math.round(x), Math.round(z)]), [[367, 234]])
})
