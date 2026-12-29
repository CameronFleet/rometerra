// The ground from the file (ground-cells.js, as build.js writes it) against the ground worked out: the same metre by metre, the same ways,
// also when things are set down before the streets are linked, and when somebody asks for a way in the middle of it.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { registerHooks } from 'node:module'
process.env.ROME_MAP = '2'
const { groundFile } = await import('../tools/ground-file.js'), A = await import('../src/city/world.js')
const written = await groundFile(await readFile(new URL('../src/terrain/ground-cells.js', import.meta.url), 'utf8'))
registerHooks({
  resolve: (to, at, next) => (at.parentURL?.includes('world.js?written') && to === '../terrain/ground-cells.js' ? { url: new URL('../src/terrain/ground-cells.js?written', import.meta.url).href, shortCircuit: true, format: 'module' } : next(to, at)),
  load: (url, at, next) => (url.endsWith('ground-cells.js?written') ? { format: 'module', source: written, shortCircuit: true } : next(url, at)),
})
const B = await import('../src/city/world.js?written')
const [wide, deep] = A.groundSize, [x0, , z0] = A.bounds
const differ = () => { let n = 0; for (let z = z0; z < z0 + deep; z++) for (let x = x0; x < x0 + wide; x++) if (A.walkable(x, z) !== B.walkable(x, z) || A.landmarkCells.has(x, z) !== B.landmarkCells.has(x, z)) n++; return n }
let seed = 7
const roll = (n) => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 8) % n
test('the same ground, before and after things are set down', () => {
  assert.equal(differ(), 0)
  for (let i = 0; i < 300; i++) { const q = [x0 + 60 + roll(wide - 120), z0 + 60 + roll(deep - 120), 1 + roll(9), 1 + roll(9), roll(628) / 100]; assert.deepEqual(A.blockProp(...q), B.blockProp(...q)) }
  assert.deepEqual(A.seal(), B.seal())
  assert.equal(differ(), 0)
})
test('the file is only ever made of the bare city', () => assert.throws(() => A.groundCells(), /stands on the ground already/))
test('the same ways through it, asked for while the streets are only half linked', () => {
  const steps = B.linkSteps()
  for (let i = 0; i < 9; i++) assert.equal(steps.next().value, 'pause')
  const near = (W, x, z) => W.nearest({ x, z })
  for (let i = 0; i < 400; i++) {
    const [a, b, c, d] = [x0 + roll(wide), z0 + roll(deep), x0 + roll(wide), z0 + roll(deep)], p = near(A, a, b), q = near(A, c, d)
    assert.deepEqual(near(B, a, b), p); assert.deepEqual(near(B, c, d), q)
    assert.deepEqual(B.route(p, q), A.route(p, q))
  }
  assert.ok([...steps].length <= 1)
  assert.equal(differ(), 0)
  assert.deepEqual(B.cutOff(), A.cutOff())
})
