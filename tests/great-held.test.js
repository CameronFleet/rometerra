// A race may begin when all of the Circus is here but its spectators: it waits for them, and does not begin without.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
if (process.env.GREAT_HELD) {
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}) })
  globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), fonts: { load: async () => {}, add() {} } }
  let gate = null, lost = false
  globalThis.fetch = async (url) => { if (/circus-crowd/.test('' + url)) { await gate; if (lost) throw Error('no connection') } return { ok: true, text: () => readFile(url, 'utf8') } }
  const T = await import('three'), { great, without } = await import('../src/landmarks/great.js'), { elevation } = await import('../src/map/geography.js'), view = await import('../src/landmarks/great-view.js')
  view.buildGreats(new T.Scene(), [], [], () => ({}))
  const at = without(great.circus, -20, 14), out = {}, circus = () => view.greatState().buildings.find((b) => b.id === 'circus'), tick = () => new Promise((r) => setTimeout(r, 2))
  let open
  gate = new Promise((r) => (open = r))
  for (let n = 0, was = -1, still = 0; n < 6000 && still < 200; n++) { view.updateGreats({ x: at.x + 4, y: elevation(at.x, at.z) + 8, z: at.z + 6 }, at, 0.05); await tick(); const k = circus().near.length; still = k === was ? still + 1 : 0; was = k }
  out.before = circus().near.includes('crowd'); out.pieces = circus().near.length
  gate = new Promise((r) => (open = r))
  view.holdGreat('circus', (k) => k.startsWith('under'))
  let share = 0
  for (let n = 0; n < 300 && share < 1; n++) share = view.heldGreat(10), await tick()
  out.without = share
  open()
  for (let n = 0; n < 3000 && share < 1; n++) share = view.heldGreat(10), await tick()
  out.with = share; out.after = circus().near.includes('crowd')
  // Once more: they never come, or the file fails. After some seconds it goes on without them; they come when it is over.
  for (const how of ['never', 'fails']) {
    view.holdGreat(null); lost = how === 'fails'; gate = lost ? null : new Promise((r) => (open = r))
    view.holdGreat('circus', (k) => k.startsWith('under') || k === 'crowd'); view.holdGreat('circus', (k) => k.startsWith('under'))
    share = 0
    const t0 = performance.now()
    while (share < 1 && performance.now() - t0 < 20000) share = view.heldGreat(10), await tick()
    out[how] = [share, Math.round(performance.now() - t0), circus().near.includes('crowd')]
    view.crowdMoves(1, 0.5, 100, { at: [0, 0], jump: 1 }); view.clearMen([[0, 0]])()
    lost = false; if (how === 'never') open()
    view.holdGreat(null)
    for (let n = 0; n < 6000 && !circus().near.includes('crowd'); n++) { view.updateGreats({ x: at.x + 4, y: elevation(at.x, at.z) + 8, z: at.z + 6 }, at, 0.05); await tick() }
    out[how].push(circus().near.includes('crowd'))
  }
  console.log('HELD ' + JSON.stringify(out))
  process.exit(0)
}
test('a race waits for the spectators, however much of the Circus is here already', () => {
  const text = execFileSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, GREAT_HELD: '1', NODE_TEST_CONTEXT: '' }, encoding: 'utf8', maxBuffer: 1 << 26 }), r = JSON.parse(text.match(/^HELD (.*)$/m)[1])
  assert.ok(r.pieces > 5 && !r.before, 'all but the spectators is here: ' + JSON.stringify(r))
  assert.ok(r.without < 1, 'nothing begins without them')
  assert.equal(r.with, 1); assert.ok(r.after)
  for (const how of ['never', 'fails']) { const [share, ms, there, later] = r[how]; assert.ok(share === 1 && ms > 4000 && ms < 9000 && !there && later, how + ': ' + r[how]) }
})
