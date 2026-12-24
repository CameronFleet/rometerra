// Every baked piece (stream-baked/) against the city as it is built now: the same number, the same count of corners.
// build.js looks only at the plan and the names of the great buildings: a figure more or less moves every number after it, and it can't see that.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
process.env.ROME_MAP = '2'
const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any })
globalThis.innerWidth ??= 393
globalThis.innerHeight ??= 659
globalThis.document ??= { createElement: () => ({ getContext: () => any, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
const root = process.env.GAME ? 'file://' + process.env.GAME + '/' : new URL('..', import.meta.url).href
const text = await readFile(new URL('stream-baked/index.json', root), 'utf8').catch(() => null)
test('every baked piece is still the one that is built under its number', { skip: !text && 'nothing baked here' }, async () => {
  const T = await import(root + 'node_modules/three/build/three.module.js'), { city, freed = [] } = await import(root + 'art.js'), scene = new T.Scene(), got = new Map(), { pieces } = JSON.parse(text)
  city(scene)
  scene.traverse((m) => m.userData.piece !== undefined && got.set(m.userData.piece, m.userData.built))
  // (a building that a kit draws now isn't built any more: its baked piece lies unused, as long as nothing else has its number)
  const { kitOf } = await import(root + 'kit-view.js'), kits = pieces.filter((p) => !got.has(p.n) && kitOf({ id: p.name }))
  // (nor are the standing figures that a building's living people took the place of: art.js keeps their numbers free, and nothing else may have one)
  const gone = pieces.filter((p) => freed.some(([a, b]) => p.n >= a && p.n < b) && !got.has(p.n))
  const off = pieces.filter((p) => !kits.includes(p) && !gone.includes(p) && got.get(p.n) !== p.built).map((p) => `${p.n}: ${p.built} corners baked, ${got.get(p.n)} built`)
  console.log(got.size, 'pieces built,', pieces.length, 'baked,', kits.length, 'of them drawn by kits now,', gone.length, 'figures gone', JSON.stringify(freed), '—', off.length, 'do not fit')
  assert.deepEqual(off, [])
})
