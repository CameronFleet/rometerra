import { sourcePath } from '../tools/source.js'
// The yards from the written answers (written.js, as build.js fills it) against the yards worked out: every piece, path and cell the same, and the
// ground they leave. On a ground that is not the one they were written for, all of it is worked out.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const at = (f) => fileURLToPath(new URL(f, import.meta.url))
const env = { ...process.env, ROME_MAP: '2' }, big = { env, maxBuffer: 1 << 26 }
const yards = JSON.parse(execFileSync(process.execPath, [at('../tools/yard-answers.js')], big))
const { groundFile } = await import('../tools/ground-file.js'), ground = groundFile(readFileSync(at('../src/terrain/ground-cells.js'), 'utf8')) // (a finished page reads its ground as well)
const written = readFileSync(at('../src/city/written.js'), 'utf8').replace('export const ANSWERS = null', () => 'export const ANSWERS = ' + JSON.stringify({ yards }))
// A page of its own, with or without the written answers. files: what it runs before the yards.
const page = (answers, files, ground = '') => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
  import { registerHooks } from 'node:module'
  import { createHash } from 'node:crypto'
  import { readFileSync } from 'node:fs'
  const [text, ground] = JSON.parse(readFileSync(0, 'utf8')), said = []
  console.warn = (s) => said.push(s)
  if (text) registerHooks({ load: (url, c, next) => (url.endsWith('/written.js') ? { format: 'module', source: text, shortCircuit: true } : url.endsWith('/ground-cells.js') && ground ? { format: 'module', source: ground, shortCircuit: true } : next(url, c)) })
  for (const f of ${JSON.stringify(files)}) await import(f)
  const Y = await import(${JSON.stringify(at('../src/buildings/yards.js'))}), W = await import(${JSON.stringify(at('../src/city/world.js'))})
  const [x0, , z0] = W.bounds, [wide, deep] = W.groundSize, h = createHash('sha256'), row = new Uint8Array(wide)
  for (let z = z0; z < z0 + deep; z++) { for (let x = 0; x < wide; x++) row[x] = W.walkable(x0 + x, z) ? 1 : 0; h.update(row) }
  const all = JSON.stringify([Y.yards, Y.emptied, Y.paths, [...Y.yardCells], [...W.vacated]])
  process.stdout.write(JSON.stringify({ n: Y.yards.length, all: createHash('sha256').update(all).digest('hex'), ground: h.digest('hex'), mark: W.groundMark(), said }))
`], { ...big, input: JSON.stringify([answers, ground]) }))
test('the same yards, paths and ground from the written answers', () => {
  const a = page('', []), b = page(written, [], ground)
  assert.ok(a.n > 5000)
  assert.deepEqual(b, a) // (nor does it complain)
  assert.deepEqual(page(written, []), a)
  assert.deepEqual(page(written, ['small-gardens', 'compita', 'kit-temples', 'quest-places'].map((f) => at('../' + sourcePath(f + '.js')))), a, 'whatever ran first')
})
test('on another ground they are worked out', () => {
  const other = ['data:text/javascript,' + encodeURIComponent(`import { blockProp } from ${JSON.stringify(new URL('../src/city/world.js', import.meta.url).href)}; for (let x = -500; x < 700; x += 40) for (let z = -500; z < 500; z += 40) blockProp(x, z, 6, 6)`)]
  const a = page('', other), b = page(written, other)
  assert.equal(b.all, a.all); assert.equal(b.ground, a.ground)
  assert.notEqual(a.all, page('', []).all)
  assert.match(b.said.join(), /do not fit this ground/)
})
