import { sourcePath } from '../tools/source.js'
// The large models are read as text (packed.js): every one of them must give just what its module gives.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
const root = new URL('../', import.meta.url), { modelOf, piecesOf } = await import('../src/streaming/packed.js')
test('each large model read as text is the one its module hands over', async () => {
  const real = globalThis.fetch, asked = []
  globalThis.fetch = async (u) => (asked.push(String(u)), { ok: true, text: async () => readFileSync(new URL(u), 'utf8') })
  try {
    const wanted = ['kit-view.js', 'hill-view.js', 'garden-view.js', 'house-kit.js', 'landmark-view.js'].flatMap((f) => [...readFileSync(new URL(sourcePath(f), root), 'utf8').matchAll(/(?:modelOf|piecesOf)\('\.\/([\w-]+\.js)'(?:, '(\w+)')?(?:, ids)?\)/g)].map((m) => [m[1], m[2]]))
    assert.deepEqual(wanted.map(([f]) => f).sort(), readdirSync(new URL('models/', root)).filter((f) => /-near(-\w+)?\.js$/.test(f)).sort(), 'every one, and no other')
    for (const [f, name] of wanted) {
      const m = await modelOf('./' + f, name)
      assert.deepEqual(m.take(), (await import('../models/' + f)).take(), f)
      assert.equal(m.take(), null, f + ' is handed over once')
    }
  } finally { globalThis.fetch = real }
})
test('a few pieces read out of a kit are those the whole file holds', async () => {
  const real = globalThis.fetch
  globalThis.fetch = async (u) => ({ ok: true, text: async () => readFileSync(new URL(u), 'utf8') })
  try {
    const kits = readdirSync(new URL('models/', root)).filter((f) => /^kit-.*-near\.js$/.test(f))
    assert.ok(kits.length > 10)
    for (const f of kits) {
      const all = await (await modelOf('./' + f)).take(), want = Object.fromEntries(['mid', 'near'].map((v) => [v, Object.keys(all[v])]))
      assert.deepEqual(await piecesOf('./' + f, want), { mid: all.mid, near: all.near }, f)
      const last = want.near.at(-1)
      assert.deepEqual(await piecesOf('./' + f, { mid: [], near: [last] }), { mid: {}, near: { [last]: all.near[last] } }, f)
      await assert.rejects(piecesOf('./' + f, { mid: [], near: ['nothing'] }))
    }
  } finally { globalThis.fetch = real }
})
