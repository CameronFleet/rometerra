// A great building's doors open for whoever comes to them, however many others stand around: until its rooms are here they
// stay shut, and somebody led through it would wait there for good (the Basilica Julia on the First Day, once the Forum was full).
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
if (process.env.GREAT_DOORS) {
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
  globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), fonts: { load: async () => {}, add() {} } }
  globalThis.fetch = async (url) => ({ ok: true, text: () => readFile(url, 'utf8') })
  const T = await import('three'), { greats, without, shut } = await import('../src/landmarks/great.js'), view = await import('../src/landmarks/great-view.js')
  view.buildGreats(new T.Scene(), [], [], () => ({}))
  const waits = []
  let most = 0
  // (Every great building there is, so that a new one is looked at by itself.) From the farthest to the Forum and back, so that everything near is held already when he comes to the next door.
  const doors = greats.filter((o) => !o.arch && o.gate).map((o) => ({ o, at: without(o, ...(o.steps?.[0] || o.arrive || [0, o.mid + o.d / 2 + 3])) })).sort((a, b) => Math.hypot(b.at.x, b.at.z) - Math.hypot(a.at.x, a.at.z))
  for (const { o, at } of [...doors, ...doors.toReversed()]) {
    const eye = { x: at.x, y: o.base + 6, z: at.z }
    let still = 0
    for (let i = 0; i < 4000 && still < 40; i++) {
      const was = view.greatState().held
      view.updateGreats(eye, at, 0.03)
      await new Promise((r) => setTimeout(r, 0))
      const s = view.greatState()
      still = s.held === was && !s.jobs ? still + 1 : 0
      most = Math.max(most, s.held)
    }
    if (shut.has(o.id)) waits.push(o.id)
  }
  console.log('DOORS ' + JSON.stringify({ doors: doors.length, waits: [...new Set(waits)], most: +(most / 1048576).toFixed(2), limit: view.greatState().limit / 1048576 }))
  process.exit(0)
}
test('the doors of every great building open for whoever stands before them', () => {
  const out = execFileSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ROME_MAP: '2', GREAT_DOORS: '1', NODE_TEST_CONTEXT: '' }, maxBuffer: 1e8 }).toString()
  const { doors, waits, most, limit } = JSON.parse(out.match(/DOORS (.*)/)[1])
  assert.ok(doors > 25, doors + ' looked at')
  assert.deepEqual(waits, [], 'shut for good')
  // (Their numbers, not the pictures. The allowance is great-view.js HELD, read from there. 4 MB more, because the building at whose
  // door he stands gets all it asks for, whatever is left: the same bound as in great-room.test.js.)
  assert.ok(most < limit + 4, most + ' MB held of ' + limit)
})
