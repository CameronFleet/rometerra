// Clarity fixes after the blind test of 21 December 2026 (the Node half; the browser half is
// tests/fix-clarity.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { residents, sites } from '../world.js'

test('every resident has a name, whole-number coordinates, a job and a line; no key twice', () => {
  for (const [id, r] of Object.entries(residents)) {
    assert.ok(Array.isArray(r) && r.length === 5, id + ' has name, x, z, job, line')
    const [name, x, z, job, line] = r
    for (const [what, v] of [['name', name], ['job', job], ['line', line]]) assert.ok(typeof v === 'string' && v.trim().length > 1, id + ' ' + what + ': ' + v)
    assert.match(name, /^\p{Lu}/u, id + ' name')
    assert.ok(Number.isInteger(x) && Number.isInteger(z), id + ' coordinates ' + x + ', ' + z)
    assert.equal(sites[id].name, name)
    assert.equal(sites[id].job, job)
  }
  // An object literal hides a repeated key (the last one wins), so read the source.
  const src = readFileSync(new URL('../world.js', import.meta.url), 'utf8')
  const block = src.slice(src.indexOf('export const residents = {'), src.indexOf('for (const [id, [name, x, z, job]] of Object.entries(residents))'))
  const keys = [...block.matchAll(/^ {2}(\w+):/gm)].map((m) => m[1])
  assert.equal(keys.length, Object.keys(residents).length, 'repeated: ' + keys.filter((k, i) => keys.indexOf(k) !== i).join(', '))
})
test('the board over a rival district names the place, not the enemy', () => {
  const src = readFileSync(new URL('../art.js', import.meta.url), 'utf8')
  assert.doesNotMatch(src, /sign\(g, [^\n]*zone\.role/)
})
