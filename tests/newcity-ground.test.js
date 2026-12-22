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
