// The answers that build.js writes down (written.js): they come back as they were, a page that has them grows the same plants as one that works
// them out, and more or fewer questions than answers do no harm.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { registerHooks } from 'node:module'
process.env.ROME_MAP = '2'
const { answers, packAnswers, readAnswers } = await import('../src/city/written.js')
test('written and read again: the same numbers', () => {
  let seed = 3
  const roll = (n) => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 9) % n
  for (const list of [[], [0], [15], Array(100000).fill(0), Array.from({ length: 5000 }, () => (roll(9) ? 0 : roll(16)))]) assert.deepEqual([...readAnswers(packAnswers(list))], list)
  assert.throws(() => readAnswers({ ...packAnswers([1, 1, 2]), n: 4 }), /cut short/)
})
test('what is written is not asked; what comes after it is worked out', () => {
  const said = [], warn = console.warn
  const a = answers('x', { x: packAnswers([1, 0, 1]) }, null)
  assert.deepEqual([1, 2, 3, 4].map((v) => a.next(() => (said.push(v), 7))), [1, 0, 1, 7]); assert.deepEqual(said, [4])
  const none = answers('x', null, null); assert.equal(none.next(() => true), 1)
  let told = ''
  console.warn = (t) => (told = t)
  try { a.end(); const b = answers('x', { x: packAnswers([1, 0]) }, null); b.next(); b.next(); assert.match(told, /do not fit: x, 4 asked, 3 written/); told = ''; b.end(); assert.equal(told, '') } finally { console.warn = warn }
})
test('the same plants, spot for spot, worked out or read', async () => {
  const keep = (globalThis.romeAnswers = {}), A = (await import('../src/buildings/hill-kit.js')).plantThings()
  delete globalThis.romeAnswers
  const source = (await readFile(new URL('../src/city/written.js', import.meta.url), 'utf8')).replace('export const ANSWERS = null', 'export const ANSWERS = ' + JSON.stringify(Object.fromEntries(Object.entries(keep).map(([k, l]) => [k, packAnswers(l)]))))
  let asked = 0
  registerHooks({
    resolve: (to, at, next) => (at.parentURL?.includes('hill-kit.js?written') && to === '../city/written.js' ? { url: new URL('../src/city/written.js?written', import.meta.url).href, shortCircuit: true, format: 'module' } : next(to, at)),
    load: (url, at, next) => (url.endsWith('written.js?written') ? (asked++, { format: 'module', source, shortCircuit: true }) : next(url, at)),
  })
  const B = (await import('../src/buildings/hill-kit.js?written')).plantThings()
  assert.equal(asked, 1); assert.ok(A.length > 1000 && keep.plants.length > 1e5 && keep.weeds.length > 1e5)
  assert.deepEqual(B, A)
})
