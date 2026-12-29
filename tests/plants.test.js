import { sourcePath } from '../tools/source.js'
// The new plants (plants.js, sprouts.js): every piece they ask for is baked, and the small ones are whole.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { plan } from '../models/hills-far.js'
import { sprout, SPROUTS } from '../src/terrain/sprouts.js'
import { publicFiles } from '../files.js'
import { execFileSync } from 'node:child_process'
const read = (f) => readFileSync(new URL('../' + sourcePath(f), import.meta.url), 'utf8')

test('every plant the city asks for is in the greenery kit', () => {
  const asked = new Set()
  for (const f of ['art.js', 'campus.js', 'castra.js', 'east.js', 'north.js', 'west.js', 'thermae.js', 'landscape.js', 'plants.js'])
    for (const [, k] of read(f).matchAll(/\b(?:grow|plant|put)\('(\w+)'/g)) asked.add(k)
  for (const [, k] of read('art.js').match(/^const NEW = .*$/m)[0].matchAll(/\['(\w+)'/g)) asked.add(k)
  for (const line of read('plants.js').match(/^const (?:TALL|GROVES) = .*$/gm)) for (const [k] of line.matchAll(/\b(?:pine|cypress|olive|holm|plane|fig|pomegranate)\w*/g)) asked.add(k)
  assert.ok(asked.size > 20)
  for (const k of asked) assert.ok(plan[k], k)
})
test('the small plants are whole, stand on the ground and stay small', () => {
  for (const k of SPROUTS) {
    let n = 0
    sprout(k, 40, 0, -7, 1, 0.4, (...a) => {
      n++
      for (const [x, y, z] of a.slice(0, 3)) assert.ok(Math.abs(x - 40) < 2.6 && Math.abs(z + 7) < 2.6 && y > -0.2 && y < 1.4, k)
    })
    assert.ok(n > 20 && n < 60, k + ' ' + n)
  }
  for (const f of ['plants.js', 'sprouts.js']) assert.ok(publicFiles.has(f), f)
})

// ---- No old plant is left. The old ones were many-sided stones in a leaf's green (a crown, a bush, a tuft, a bed's leaves).
const leafy = ({ r, g, b }) => g > r * 1.08 && g > b * 1.5
// What may stay: things that are not plants, or that have been picked. One line each, with the place that draws it.
const PICKED = { 'games.js': 'fruit and leaves on a dining table', 'west.js': 'tubs of olives at the press', 'south.js': 'baskets and tubs of greens for sale', 'east.js': 'greens on a stall, sacks of olives', 'north.js': 'tubs at the mill' }
if (process.env.PLANTS_CITY) {
  // The bigger city is built whole, in a process of its own (which map it is, is settled on loading).
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
  globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
  globalThis.location = { search: '?stream=1', href: 'http://x/?stream=1' }
  const T = await import('three'), art = await import('../art.js'), c = new T.Color(), found = {}
  let shapes = 0
  art.seen.shape = (id, x, y, z, w, h, d, color) => {
    shapes++
    if (id !== 'rock' || Math.max(w, h, d) < 0.2 || !leafy(c.set(color))) return
    const stack = new Error().stack
    if (/\bfigure\b/.test(stack)) return // a green sash or cloak on somebody
    const from = stack.split('\n').slice(3).map((q) => q.match(/([\w-]+\.js):(\d+)/)).filter((q) => q && q[1] !== 'art.js' && q[1] !== 'test.js')[0]
    const key = from ? from[1] : 'art.js'
    const q = (found[key] ??= { n: 0, big: 0 })
    q.n++, (q.big = Math.max(q.big, w, h, d))
  }
  const { planted } = await import('../src/terrain/plants.js'), grown = [] // (hill-view.js empties the list once it has drawn it)
  planted.push = (...a) => (grown.push(...a), Array.prototype.push.apply(planted, a))
  const open = art.city(new T.Scene()).watch.stream?.plan ?? [] // (no street of the old kind is left to be built as he comes near)
  let trees = 0, clumps = 0
  for (const a of open) { trees += a.trees.length; for (let i = 0; i < a.ops.length; i += 13) if ((a.ops[i] === 3 && !a.ops[i + 11] && a.ops[i + 4] === 0.4 && a.ops[i + 6] === 0.55) || a.ops[i] === 2) clumps++ }
  const { plantThings } = await import('../src/buildings/hill-kit.js'), { onFlags } = await import('../src/map/geography.js')
  const flagged = [...grown, ...plantThings().flatMap((l) => l.parts)].filter((p) => /^(grass|flowers|shrub|myrtle|acanthus|broom|bramble)(_|$)/.test(p.k) && onFlags(p.x, p.z)).map((p) => p.k + ' ' + Math.round(p.x) + ',' + Math.round(p.z))
  console.log('FOUND ' + JSON.stringify({ shapes, trees, clumps, found, flagged, grown: grown.length }))
  process.exit(0)
}
test('Rome: no old tree, bush, tuft, bed or quest plant is drawn', () => {
  const out = execFileSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ROME_MAP: '2', PLANTS_CITY: '1', NODE_TEST_CONTEXT: '' }, maxBuffer: 1e8 }).toString()
  const { shapes, trees, clumps, found, flagged, grown } = JSON.parse(out.match(/FOUND (.*)/)[1])
  assert.ok(grown > 1000), assert.deepEqual(flagged, [], 'nothing wild grows out of the Forum’s flags')
  assert.ok(shapes > 10000, 'the city was built') // (or the look-out in art.js is gone)
  assert.equal(trees, 0), assert.equal(clumps, 0)
  for (const [file, { n, big }] of Object.entries(found)) {
    assert.ok(PICKED[file] && big < 0.85, `${file} draws ${n} old leaves, up to ${big} m`)
  }
})
test('Houses, landmarks and Ostia: no round green ball is left in a model', async () => {
  const T = await import('three'), { bench } = await import('../tools/street/kit/parts.js')
  assert.match(read('tools/landmarks/great.mjs'), /import \{ bench \} from '\.\.\/street\/kit\/parts\.js'/)
  const b0 = bench(T, 7, true)
  assert.match(b0.blob.toString(), /isLeaf/), assert.match(b0.lathe.toString(), /isLeaf/) // every model draws through these
  for (const level of [1, 2]) {
    const b = bench(T, 7, level === 2)
    b.level = level
    b.blob(0, 1, 0, 1, 1, 1, 0x5f8a3a, 8)
    const bush = b.pos.length / 9
    b.lathe([[0.35, 0], [0.37, 0.66], [0.17, 0.86]], 7, 0x7f8c3a) // a green tunic stays one
    assert.equal(bush, level === 2 ? 33 : 10), assert.equal(b.pos.length / 9 - bush, 28)
  }
  const { bench: harbour } = await import('../tools/ostia/parts.mjs')
  assert.match(harbour(T, 7, true).blob.toString(), /isLeaf/)
  const ostia = read('tools/ostia/models.mjs')
  for (const k of ['pine', 'cypress', 'fig', 'vine']) assert.match(ostia, new RegExp(`const ${k} = kitPart\\('`), k)
})
test('Scenes abroad and films: no ball for a tree', () => {
  // (The one green ball left is the Capitol's hill, far behind the parade ground.)
  for (const f of ['legion-view.js', 'cutscene-set.js', 'arrival-film-view.js', 'barge-view.js', 'ink2-view.js', 'hearth-view.js', 'lemures-view.js'])
    for (const [n, line] of read(f).split('\n').entries())
      for (const [, hex] of line.matchAll(/(?:Sphere|Dodecahedron|Octahedron)Geometry\([^)]*\), 0x([0-9a-f]{6})/g)) {
        const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
        assert.ok(hex === '7e8d4c' || !(g > r * 1.08 && g > b * 1.15), `${f}:${n + 1}`)
      }
})
