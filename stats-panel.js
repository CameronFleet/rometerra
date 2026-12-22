// ?stats=1: a small readout for a test on a real phone (22 Dec 2026). main.js fetches this file only when asked, so it costs
// nothing otherwise. A tap folds it up. What the phone does not tell a web page (its own memory figure, in Safari) it says
// it cannot know.
const KEY = 'rometerra.stats'
const MB = (n) => (n / 1048576).toFixed(n < 10485760 ? 1 : 0)

// Counts the bytes sent to the GPU and still there. Before the game makes its WebGL context.
const live = { bytes: new Map(), sum: 0, most: 0, textures: new Set(), arrays: new Set() }
export function meter(G = globalThis.WebGL2RenderingContext?.prototype) {
  if (!G) return live
  const bound = new Map()
  const wrap = (name, fn) => {
    const old = G[name]
    G[name] = function (...a) {
      const r = old.apply(this, a)
      fn(a, r)
      return r
    }
  }
  const put = (b, n) => {
    live.sum += n - (live.bytes.get(b) || 0)
    live.bytes.set(b, n)
    live.most = Math.max(live.most, live.sum)
  }
  wrap('createBuffer', (_, b) => put(b, 0))
  wrap('deleteBuffer', ([b]) => live.bytes.has(b) && (put(b, 0), live.bytes.delete(b)))
  wrap('bindBuffer', ([t, b]) => bound.set(t, b))
  wrap('bufferData', ([t, d]) => bound.get(t) && put(bound.get(t), typeof d === 'number' ? d : d?.byteLength || 0))
  wrap('createTexture', (_, b) => live.textures.add(b))
  wrap('deleteTexture', ([b]) => live.textures.delete(b))
  wrap('createVertexArray', (_, b) => live.arrays.add(b))
  wrap('deleteVertexArray', ([b]) => live.arrays.delete(b))
  return live
}
// Vertex data held in JavaScript, each array once.
export function arrayBytes(scene) {
  const seen = new Set()
  let n = 0
  const see = (a) => {
    const b = (a?.data?.array || a?.array)?.buffer
    if (b && !seen.has(b)) seen.add(b), (n += b.byteLength)
  }
  scene.traverse((o) => {
    if (o.geometry) {
      for (const k in o.geometry.attributes) see(o.geometry.attributes[k])
      see(o.geometry.index)
    }
    see(o.instanceMatrix)
  })
  return n
}
// Was the last page in this tab taken away by the phone? It writes down every two seconds that it is alive, and says
// goodbye when it is left or reloaded in the ordinary way. `last`: what the page before wrote.
export function heartbeat(last, now) {
  const log = Array.isArray(last?.log) ? last.log.slice(-5) : []
  if (last && !last.bye) log.push({ at: last.at, played: last.played, hidden: !!last.hidden, x: last.x, z: last.z, away: Math.round((now - last.at) / 1000) })
  return log
}
export const lineFor = (q) =>
  `Reloaded by the phone${q.hidden ? ' in the background' : ' WHILE PLAYING'} at ${new Date(q.at).toTimeString().slice(0, 5)}, after ${q.played.toFixed(1)} min, at ${q.x}, ${q.z}`
// The browser's own figure, where there is one: Chrome's JavaScript heap. Safari and Firefox have none.
export const ownFigure = (perf = performance) => (perf.memory?.usedJSHeapSize ? `${MB(perf.memory.usedJSHeapSize)} MB JavaScript heap (Chrome's figure)` : 'this browser tells a page nothing')

export function panel({ view, p }) {
  const el = document.createElement('pre')
  el.id = 'stats'
  el.style.cssText =
    'position:fixed;left:calc(env(safe-area-inset-left) + 6px);top:calc(env(safe-area-inset-top) + 96px);z-index:9999;margin:0;padding:6px 8px;max-width:66vw;white-space:pre-wrap;background:#000b;color:#dfe;font:10px/1.35 ui-monospace,Menlo,monospace;border-radius:6px;user-select:none;-webkit-user-select:none'
  document.body.append(el)
  let open = true
  el.addEventListener('click', () => ((open = !open), show()))
  let before = null
  try {
    before = JSON.parse(sessionStorage.getItem(KEY))
  } catch {}
  const log = heartbeat(before, Date.now()),
    canvas = view.renderer.domElement,
    lost = { n: 0, back: 0 }
  canvas.addEventListener('webglcontextlost', () => lost.n++)
  canvas.addEventListener('webglcontextrestored', () => lost.back++)
  let start = performance.now(), // of play in view: time in the background does not count
    played = 0,
    arrays = 0,
    counted = -Infinity
  const frames = [] // [when, gap]
  let last = 0
  const tick = (t) => {
    if (last && !document.hidden) frames.push([t, t - last])
    last = document.hidden ? 0 : t
    while (frames.length && t - frames[0][0] > 10000) frames.shift()
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  const minutes = () => (played + (document.hidden ? 0 : performance.now() - start)) / 60000
  const beat = (bye) => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), played: +minutes().toFixed(2), hidden: document.hidden, x: Math.round(p.x), z: Math.round(p.z), bye, log }))
    } catch {}
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) played += performance.now() - start
    else (start = performance.now()), (last = 0)
    beat(false)
  })
  addEventListener('pagehide', () => beat(true))
  addEventListener('pageshow', () => beat(false))
  function show() {
    const now = performance.now(),
      recent = frames.filter(([t]) => now - t < 1000).length,
      worst = Math.max(0, ...frames.map((f) => f[1]))
    if (!open) return void (el.textContent = `${recent} fps`)
    if (now - counted > 15000) (arrays = arrayBytes(view.scene)), (counted = now)
    const m = view.renderer.info.memory
    el.textContent = [
      `${recent} fps, worst frame in 10 s: ${Math.round(worst)} ms`,
      `at ${Math.round(p.x)}, ${Math.round(p.z)}, ${minutes().toFixed(1)} min played`,
      `arrays ${MB(arrays)} MB (our count)`,
      `GPU buffers ${MB(live.sum)} MB, most ${MB(live.most)} (our count)`,
      `${live.bytes.size} buffers, ${live.arrays.size} vertex arrays`,
      `${live.textures.size} textures, ${m.geometries} geometries`,
      `WebGL context lost ${lost.n}, back ${lost.back}`,
      `memory: ${ownFigure()}`,
      ...(log.length ? log.map(lineFor) : ['not reloaded by the phone in this tab']),
    ].join('\n')
  }
  beat(false)
  show()
  setInterval(show, 1000)
  setInterval(() => beat(false), 2000)
}
