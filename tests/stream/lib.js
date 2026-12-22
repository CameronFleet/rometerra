// Streaming spike: opens the game in headless WebKit at iPhone size with everything counted from outside.
import { once } from 'node:events'
import { glMeter, sceneBytes, before, started, processes } from '../m3-meter.js'
import { guideOff } from '../guide-off.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
// GAME=/folder measures the game in another folder, only reading it.
const from = process.env.GAME ? 'file://' + process.env.GAME.replace(/\/?$/, '/') : '../../'
const { fresh, saveKey } = await import(from + 'game.js')
const { webkit, devices } = await import('playwright')
const server = (await import(from + 'server.js')).default
if (!server.listening) await once(server, 'listening')
export const base = 'http://127.0.0.1:' + server.address().port
export const wait = (ms) => new Promise((r) => setTimeout(r, ms))
export const pct = (list, q) => [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * q))]
// Frame meter: iv = time between frames, js = time in the game's frame, up = bytes sent to the GPU in it.
const meter = () => {
  window.__f = { iv: [], js: [], up: [], big: 0, bigAt: '' }
  const R = requestAnimationFrame.bind(window)
  let last = 0, sent = 0
  window.requestAnimationFrame = (f) => {
    if (f.name !== 'loop') return R(f)
    return R((t) => {
      const a = performance.now()
      sent = 0
      f(t)
      const b = performance.now()
      if (last) window.__f.iv.push(a - last), window.__f.js.push(b - a), window.__f.up.push(sent)
      // Each long frame: when, where, whether the time went in the game's own frame or outside it, and what was new.
      const made = window.__made, st = window.__stream?.stats
      if (last && Math.max(a - last, b - a) > 50) (window.__long ??= []).push({ t: Math.round(a), gap: Math.round(a - last), js: Math.round(b - a), before: Math.round(window.__was || 0), upKB: Math.round(sent / 1024), x: Math.round(window.__t?.p.x), z: Math.round(window.__t?.p.z), programs: made.programs, buffers: made.buffers, stream: st && +st.frameMs.toFixed(1) })
      window.__was = b - a
      window.__made = { programs: 0, buffers: 0 }
      last = a
    })
  }
  const g = WebGL2RenderingContext.prototype
  const size = (d, o, n) => (typeof d === 'number' ? 0 : d ? (n ? n * d.BYTES_PER_ELEMENT : d.byteLength) : 0)
  const note = (n, w) => {
    sent += n
    if (n > window.__f.big) (window.__f.big = n), (window.__f.bigAt = w)
  }
  const bd = g.bufferData, bs = g.bufferSubData, ts = g.texSubImage2D
  g.bufferData = function (...a) { note(size(a[1]), 'bufferData'); return bd.apply(this, a) }
  g.bufferSubData = function (...a) { note(size(a[2], a[3], a[4]), 'bufferSubData'); return bs.apply(this, a) }
  g.texSubImage2D = function (...a) { note(size(a.at(-1)?.byteLength ? a.at(-1) : null), 'texSubImage2D'); return ts.apply(this, a) }
  window.__made = { programs: 0, buffers: 0 }
  for (const [n, k] of [['linkProgram', 'programs'], ['createBuffer', 'buffers']]) { const o = g[n]; g[n] = function (...a) { window.__made[k]++; return o.apply(this, a) } }
  window.__vaos = 0
  for (const [n, d] of [['createVertexArray', 1], ['deleteVertexArray', -1]]) { const o = g[n]; g[n] = function (...a) { window.__vaos += d; return o.apply(this, a) } }
  window.__draws = { calls: 0, tris: 0 }
  for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
    const o = g[n]
    g[n] = function (...a) {
      window.__draws.calls++
      window.__draws.tris += ((n.startsWith('drawArrays') ? a[2] : a[1]) / 3) * (n.endsWith('Instanced') ? a.at(-1) : 1)
      return o.apply(this, a)
    }
  }
}
const TAIL = '\nwindow.__t={travel,cross,film,stop,get path(){return path},p,s,get view(){return view}}'
// BARE=1: no inspector (bare.js).
async function openBare({ stream, at, extra, begin = true }) {
  const { bare } = await import('./bare.js')
  const s = Object.assign(fresh(), { x: at.x, z: at.z, tips: 255, graduate: true })
  delete s.intro
  const old = before(), t0 = Date.now()
  const b = await bare({ target: base, tail: TAIL, query: 'dev=1&hour=11' + (stream ? '&stream=1' : '') + extra, scripts: [glMeter, meter, guideOff, `localStorage.setItem(${JSON.stringify(saveKey)}, ${JSON.stringify(JSON.stringify(s))})`] })
  const { page } = b
  await page.waitForFunction(() => window.__t?.view)
  const loaded = Date.now() - t0
  if (begin) await page.tap('#begin'), await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  const playable = Date.now() - t0
  // It may keep a spare empty page process: the game's is the biggest.
  const size = (p) => processes([p])[p.kind], all = started(old)
  const own = ['page', 'gpu'].map((k) => all.filter((p) => p.kind === k).sort((a, b) => size(b) - size(a))[0]).filter(Boolean)
  const mem = () => processes(own), errors = []
  const read = async () => { errors.splice(0, 99, ...(await page.evaluate('window.__errors'))); return { ...(await page.evaluate(`({ gl: window.__gl?.(), arrays: (${sceneBytes})(__t.view), vaos: window.__vaos, stream: window.__stream?.state?.() })`)), mem: mem() } }
  return { page, errors, loaded, playable, mem, read, sure: true, own, close: b.close }
}
export async function open({ stream = false, at = { x: 0, z: 12 }, extra = '', video = null, begin = true, init, routes, gl = true, hold = false } = {}) {
  if (process.env.BARE) return openBare({ stream, at, extra, begin })
  const browser = await webkit.launch()
  const errors = []
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2, ...(video && { recordVideo: { dir: video, size: { width: 393, height: 659 } } }) })
  const old = before()
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => (m.type() === 'log' && m.text().startsWith('#') ? console.log(m.text()) : ['error', 'warning'].includes(m.type()) && !/Failed to load|WebSocket|GPU stall/.test(m.text()) && errors.push(m.text().slice(0, 300))))
  if (gl) await page.addInitScript(glMeter)
  await page.addInitScript(meter)
  await page.addInitScript(guideOff)
  if (init) await page.addInitScript(init)
  const s = Object.assign(fresh(), { x: at.x, z: at.z, tips: 255, graduate: true })
  delete s.intro
  await page.addInitScript(([k, d]) => localStorage.setItem(k, JSON.stringify(d)), [saveKey, s])
  await page.route('**/main.js*', async (r) => {
    const a = await r.fetch()
    await r.fulfill({ response: a, body: (await a.text()) + TAIL })
  })
  if (routes) await routes(page)
  const t0 = Date.now()
  await page.goto(base + '/?dev=1&hour=11' + (stream ? '&stream=1' : '') + extra, { waitUntil: 'commit' })
  const own = started(old).filter((p) => p.kind === 'page')
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 120000 })
  own.push(...started(old).filter((p) => p.kind === 'gpu'))
  const loaded = Date.now() - t0
  if (begin) {
    await page.tap('#begin')
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  }
  const playable = Date.now() - t0
  const sure = own.map((p) => p.kind).sort().join() === 'gpu,page'
  const mem = () => (sure ? processes(own) : { page: NaN, gpu: NaN })
  const read = async () => ({ ...(await page.evaluate((f) => ({ gl: window.__gl?.(), arrays: (0, eval)('(' + f + ')')(__t.view), vaos: window.__vaos, stream: window.__stream?.state?.() }), sceneBytes.toString())), mem: mem() })
  return { browser, ctx, page, errors, loaded, playable, mem, read, sure, own, close: async () => { await ctx.close(); await browser.close() } }
}
export const reset = (page) => page.evaluate(() => { Object.assign(__f, { iv: [], js: [], up: [], big: 0, bigAt: '' }); Object.assign(__draws, { calls: 0, tris: 0 }) })
export async function frames(page) {
  const f = await page.evaluate(() => ({ ...__f, draws: { ...__draws } }))
  return summary(f)
}
export function summary(f) {
  const r = (n) => +n.toFixed(1), n = f.iv.length || 1
  return {
    n: f.iv.length, med: r(pct(f.iv, 0.5)), p95: r(pct(f.iv, 0.95)), p99: r(pct(f.iv, 0.99)), worst: r(Math.max(...f.iv)), over50: f.iv.filter((v) => v > 50).length,
    jsMed: r(pct(f.js, 0.5)), jsP95: r(pct(f.js, 0.95)), jsP99: r(pct(f.js, 0.99)), jsWorst: r(Math.max(...f.js)), js50: f.js.filter((v) => v > 50).length, js20: f.js.filter((v) => v > 20).length,
    upMaxKB: Math.round(Math.max(...f.up) / 1024), draws: Math.round(f.draws.calls / n), ktris: Math.round(f.draws.tris / n / 1000),
  }
}
export const done = () => { server.close(); process.exit(0) }
