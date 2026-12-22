// What is sent to the GPU each frame while he stands still and while he walks: bytes by the object they belong to.
// GAME's own arrays are found by size and by who asked (three.js draws them in turn). EXTRA='&stream=1'  (a browser: heavy.sh)
import { open, wait, done } from './lib.js'
const g = await open({ extra: process.env.EXTRA || '' }), { page } = g
await wait(6000)
const out = await page.evaluate(async () => {
  const names = new Map()
  __t.view.scene.traverse((o) => { const n = (k) => (o.name || o.parent?.name || o.type) + (o.isInstancedMesh ? ' instances ' + o.instanceMatrix.count : '') + ' ' + k; if (o.instanceMatrix) names.set(o.instanceMatrix.array, n('matrices')); if (o.geometry) { for (const [k, a] of Object.entries(o.geometry.attributes)) names.set(a.data?.array || a.array, n(k)); if (o.geometry.index) names.set(o.geometry.index.array, n('index')) } })
  const G = WebGL2RenderingContext.prototype, by = new Map(); let frames = 0, on = true
  const note = (d, n, w) => { if (!on) return; const k = w + ' ' + (names.get(d) || 'other ' + (d?.byteLength || 0)), q = by.get(k) || [0, 0]; q[0]++; q[1] += n; by.set(k, q) }
  const bs = G.bufferSubData, bd = G.bufferData, ts = G.texSubImage2D
  G.bufferSubData = function (t, o, d, s, n) { note(d, n ? n * d.BYTES_PER_ELEMENT : d.byteLength, 'sub'); return bs.apply(this, arguments) }
  G.bufferData = function (t, d) { note(d, d?.byteLength || 0, 'new'); return bd.apply(this, arguments) }
  G.texSubImage2D = function (...a) { note(a.at(-1), a.at(-1)?.byteLength || 0, 'texture'); return ts.apply(this, a) }
  await new Promise((ok) => { const f = () => (++frames < 180 ? requestAnimationFrame(f) : ok()); requestAnimationFrame(f) })
  on = false
  const list = [...by].sort((a, b) => b[1][1] - a[1][1])
  return { frames, KB: Math.round(list.reduce((n, [, q]) => n + q[1], 0) / frames / 1024), calls: Math.round(list.reduce((n, [, q]) => n + q[0], 0) / frames), top: list.slice(0, 25).map(([k, [n, b]]) => k + ': ' + (n / frames).toFixed(1) + ' x, ' + (b / frames / 1024).toFixed(1) + ' KB') }
})
console.log(JSON.stringify(out, null, 1), g.errors.slice(0, 2)); await g.close(); done()
