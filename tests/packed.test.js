// The large models are read as text (packed.js): every one of them must give just what its module gives.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
const root = new URL('../', import.meta.url), { modelOf } = await import('../packed.js')
test('each large model read as text is the one its module hands over', async () => {
  const real = globalThis.fetch, asked = []
  globalThis.fetch = async (u) => (asked.push(String(u)), { ok: true, text: async () => readFileSync(new URL(u), 'utf8') })
  try {
    const wanted = ['kit-view.js', 'hill-view.js', 'garden-view.js', 'house-kit.js', 'landmark-view.js'].flatMap((f) => [...readFileSync(new URL(f, root), 'utf8').matchAll(/modelOf\('\.\/([\w-]+\.js)'(?:, '(\w+)')?\)/g)].map((m) => [m[1], m[2]]))
    assert.deepEqual(wanted.map(([f]) => f).sort(), readdirSync(new URL('models/', root)).filter((f) => /-near(-\w+)?\.js$/.test(f)).sort(), 'every one, and no other')
    for (const [f, name] of wanted) {
      const m = await modelOf('./' + f, name)
      assert.deepEqual(m.take(), (await import('../models/' + f)).take(), f)
      assert.equal(m.take(), null, f + ' is handed over once')
    }
  } finally { globalThis.fetch = real }
})
