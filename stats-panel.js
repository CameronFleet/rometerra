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
// The start, for a report he can copy: when each part of it was done, and how long the picture stood still. In milliseconds
// since the page was opened.
const marks = [], gaps = [], begun = { at: 0, seen: 0, turns: 0 }
export function mark(name) {
  marks.push([name, Math.round(performance.now())])
  if (marks.length > 1) return
  let last = 0
  const look = (t) => {
    const now = performance.now()
    if (last && !document.hidden) gaps.push([now, now - last])
    last = document.hidden ? 0 : now
    if (begun.at && ++begun.turns === 2) begun.seen = now // (the second turn after the tap: the first picture of the city is drawn by then)
    if (!begun.at || now < begun.at + 20000) requestAnimationFrame(look)
  }
  requestAnimationFrame(look)
  addEventListener('click', (e) => e.target?.id === 'begin' && (begun.at ||= performance.now()), true)
}
// What the browser tells of the device. Safari names neither the model of an iPhone nor its connection; the size of the screen narrows the model down.
export function device(G = globalThis) {
  const { userAgent: ua = '', connection: c } = G.navigator, ios = /OS (\d+[_\d]*) like Mac/.exec(ua)?.[1].replaceAll('_', '.'), safari = /Version\/([\d.]+)/.exec(ua)?.[1]
  const kind = /iPhone|iPad/.exec(ua)?.[0] || /Android|Macintosh|Windows/.exec(ua)?.[0] || 'device unknown'
  return [
    `build ${G.rome?.build}`,
    `${kind}${ios ? `, says iOS ${ios}` : ''}${safari ? `, Safari ${safari}` : ''}`,
    `screen ${G.screen?.width} x ${G.screen?.height} at ${G.devicePixelRatio}, window ${G.innerWidth} x ${G.innerHeight}`,
    `connection: ${c ? [c.type, c.effectiveType, c.downlink && c.downlink + ' Mbit/s'].filter(Boolean).join(', ') : 'this browser does not say'}`,
  ].join('\n')
}
// files: performance.getEntriesByType('resource'). What came out of the browser's own store was not sent (transferSize 0).
export function report({ marks, gaps, begun = 0, seen = 0, files = [], city = 0, sound, lines = [], about = '' }) {
  const long = gaps.filter(([t, ms]) => begun && t >= begun && t < begun + 20000 && ms > 50).sort((a, b) => b[1] - a[1]).slice(0, 6).sort((a, b) => a[0] - b[0])
  const sent = files.filter((f) => f.transferSize > 0), sum = (l, k) => l.reduce((n, f) => n + (f[k] || 0), 0), ready = marks.at(-1)?.[1] || 0
  const before = (l) => l.filter((f) => f.startTime < ready), still = (a, b) => { const l = gaps.filter(([t]) => t >= a && t < b).map((g) => g[1]); return `longest ${Math.round(Math.max(0, ...l))} ms, ${l.filter((g) => g > 50).length} over 50 ms` }
  return [
    'Rometerra start report', about,
    ...marks.map(([name, t]) => `${(t / 1000).toFixed(1)} s  ${name}`),
    ...(city ? [`city numbers alone: ${(city / 1000).toFixed(1)} s`] : []),
    `files until ready: ${before(files).length}, sent ${MB(sum(before(sent), 'transferSize'))} MB; in all ${files.length}, sent ${MB(sum(sent, 'transferSize'))} MB`,
    sent.length < files.length / 2 ? 'NOT a first visit: most files were already on the device' : 'first visit: files came over the network',
    `pictures while loading: ${still(0, ready)}`,
    ...(begun ? [`tap on Begin at ${(begun / 1000).toFixed(1)} s, the city drawn ${Math.round(seen - begun)} ms later`] : []),
    begun ? `first 5 s after the tap: ${still(begun, begun + 5000)}` : 'not begun yet',
    ...(begun ? [`5 to 20 s after the tap: ${still(begun + 5000, begun + 20000)}`] : []),
    ...(long.length ? ['the longest after the tap: ' + long.map(([t, ms]) => `${Math.round(ms)} ms at ${((t - begun) / 1000).toFixed(1)} s`).join(', ')] : []),
    ...(sound === undefined ? [] : [`opening the sound: ${sound} ms`]),
    ...lines,
  ].filter(Boolean).join('\n')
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
  mark('ready')
  const copy = document.createElement('button')
  copy.id = 'statsCopy'
  copy.textContent = 'Copy report'
  copy.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 44px);z-index:9999;padding:12px 20px;border:0;border-radius:10px;background:#8c1f14;color:#fff;font:600 16px system-ui'
  copy.onclick = async () => {
    const [a, b] = ['rome:city', 'rome:city done'].map((n) => performance.getEntriesByName(n)[0]?.startTime || 0)
    const text = report({
      marks, gaps, begun: begun.at, seen: begun.seen, city: b - a, sound: globalThis.rome?.sound, files: performance.getEntriesByType('resource'), lines: el.textContent.split('\n').filter((l) => !/^at |^Reloaded/.test(l)).concat(log.length ? [`reloaded by the phone in this tab: ${log.length} times`] : []),
      about: device(),
    })
    let ok = true
    await navigator.clipboard.writeText(text).catch(() => (ok = false))
    if (!ok) { // (no leave to copy: it is laid out to be marked by hand)
      const box = document.createElement('textarea')
      box.value = text
      box.style.cssText = 'position:fixed;inset:15% 5%;z-index:10000;font:14px ui-monospace,monospace'
      box.onblur = () => box.remove()
      document.body.append(box)
      box.select()
    }
    copy.textContent = ok ? 'Copied' : 'Mark and copy'
    setTimeout(() => (copy.textContent = 'Copy report'), 2500)
  }
  document.body.append(copy)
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
