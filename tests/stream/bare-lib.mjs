import { sourcePath } from '../../tools/source.js'
// Shared by the diet's measuring scripts. ROOT = game folder.
import { once } from 'node:events'
import { execFileSync } from 'node:child_process'
export const ROOT = process.env.ROOT || new URL('../..', import.meta.url).pathname.replace(/\/$/, '')
process.chdir(ROOT); process.env.PORT = '0'; process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { fresh, saveKey } = await import(ROOT + '/' + sourcePath('game.js', ROOT))
export const { webkit, chromium, devices } = await import(ROOT + '/node_modules/playwright/index.mjs')
const { glMeter, sceneBytes, before, started } = await import('../m3-meter.js')
const { guideOff } = await import('../guide-off.js')
export const server = (await import(ROOT + '/server.js')).default
if (!server.listening) await once(server, 'listening')
export const base = 'http://127.0.0.1:' + server.address().port
export const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const U = { KB: 1 / 1024, MB: 1, GB: 1024 }
export function foot(pid) {
  let t = ''
  try { t = execFileSync('footprint', ['-p', String(pid)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }) } catch { return { mb: NaN, kinds: {} } }
  const m = t.match(/Footprint:\s*([\d.]+)\s*(KB|MB|GB)/i), peak = t.match(/phys_footprint_peak:\s*([\d.]+)\s*(KB|MB|GB)/i)
  const kinds = {}
  for (const l of t.split('\n')) { const q = l.match(/^\s*([\d.]+) (KB|MB|GB)\s.*?\s{2,}\d+\s+(.+)$/); if (q && q[1] * U[q[2]] > 3 && !/TOTAL/.test(q[3])) kinds[q[3].trim()] = Math.round(q[1] * U[q[2]]) }
  return { mb: Math.round(m[1] * U[m[2].toUpperCase()]), peak: peak && Math.round(peak[1] * U[peak[2].toUpperCase()]), kinds }
}
export const load1 = () => execFileSync('uptime', { encoding: 'utf8' }).match(/averages?: ([\d.]+)/)[1]
export async function launch(o) { // others start browsers too: try again if it is not clear which processes are ours
  for (let i = 0; i < 4; i++) { const g = await launchOnce(o); await wait(1500); const k = started(g.old).map((p) => p.kind).sort().join(); if (k === 'gpu,page' || k === 'page') { g.fix(); return g } console.log('# again:', k); await g.close(); await wait(4000 * (i + 1)) }
  throw Error('cannot tell which processes are ours')
}
async function launchOnce({ meter = true, save = true, at = { x: 0, z: 12 }, extra = '', init, html, route } = {}) {
  const old = before(), b = await webkit.launch(process.env.XENV ? { env: { ...process.env, ...JSON.parse(process.env.XENV) } } : {})
  const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  const page = await ctx.newPage(), errors = []
  page.on('pageerror', (e) => errors.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join('|')))
  page.on('console', (m) => { if (m.text().startsWith('#')) console.log(m.text()); else if (['error', 'warning'].includes(m.type()) && !/Failed to load|WebSocket|GPU stall/.test(m.text())) errors.push(m.text().slice(0, 300)) })
  if (meter) await page.addInitScript(glMeter)
  await page.addInitScript(guideOff)
  if (init) await page.addInitScript(init)
  const s = Object.assign(fresh(), { x: at.x, z: at.z, tips: 255, graduate: true }); delete s.intro
  if (save) await page.addInitScript(([k, d]) => localStorage.setItem(k, JSON.stringify(d)), [saveKey, s])
  await page.route('**/main.js*', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()) + '\nwindow.__t={travel,cross,film,stop,p,s,get view(){return view}}' }) })
  if (html) await page.route('**/probe.html', (r) => r.fulfill({ contentType: 'text/html', body: html }))
  if (route) await route(page)
  const t0 = Date.now()
  await page.goto(base + (html ? '/probe.html' : '/?dev=1&hour=11' + extra), { waitUntil: 'commit' })
  let own = []
  const find = () => { own = started(old) }
  const mem = () => { if (own.length < 2) find(); const p = own.filter((q) => q.kind === 'page'), g = own.filter((q) => q.kind === 'gpu'); if (p.length > 1 || g.length > 1) console.log('# AMBIGUOUS', p.length, g.length); return { page: p[0] ? foot(p[0].pid) : {}, gpu: g[0] ? foot(g[0].pid) : {} } }
  find()
  const settle = async (n = 2) => { for (let i = 0; i < n; i++) { await page.requestGC(); await wait(1200) } }
  const say = async (name, { gc = true, kinds = false } = {}) => {
    const raw = mem(); if (gc) await settle(); const m = mem()
    const q = await page.evaluate((f) => ({ gl: window.__gl?.(), arrays: window.__t?.view ? (0, eval)('(' + f + ')')(__t.view) : undefined }), sceneBytes.toString()).catch(() => ({}))
    console.log(name.padEnd(26), 'page', m.page.mb, 'gpu', m.gpu.mb, 'both', (m.page.mb || 0) + (m.gpu.mb || 0), `(before GC ${raw.page.mb}+${raw.gpu.mb}, peak ${m.page.peak}+${m.gpu.peak})`, q.arrays !== undefined ? 'arrays ' + q.arrays : '', q.gl ? `buf ${q.gl.bufferMB} tex ${q.gl.textureMB} rb ${q.gl.renderbufferMB} prog ${q.gl.programs} nbuf ${q.gl.buffers}` : '')
    if (kinds) console.log('   page', JSON.stringify(m.page.kinds), '\n   gpu', JSON.stringify(m.gpu.kinds))
    return { ...m, ...q }
  }
  const ready = async () => { await page.waitForFunction(() => window.__t?.view, null, { timeout: 120000 }); return Date.now() - t0 }
  const begin = async () => { await page.tap('#begin'); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))) }
  return { old, fix: () => { own = started(old) }, b, page, errors, mem, say, settle, ready, begin, own: () => own, close: async () => { await b.close() } }
}
export const STOPS = [[-90, -430], [-20, -200], [0, 12], [150, -60], [330, 60], [360, 330]].map((q) => q.map((n) => n * (process.env.ROME_MAP === '2' ? 1.25 : 1)))
export async function sprint(page, back, pace = 34) {
  await page.evaluate(async (stops) => {
    if (window.__line) return
    const { route, nearest, walkable } = await import('/world.js'), { smooth } = await import('/movement.js'), pts = []
    for (let i = 0; i + 1 < stops.length; i++) { const a = nearest({ x: stops[i][0], z: stops[i][1] }), b = nearest({ x: stops[i + 1][0], z: stops[i + 1][1] }); pts.push({ x: a.x, z: a.z }, ...smooth(a, route(a, b), walkable)) }
    let s = 0
    window.__line = pts.map((q, i) => ((s += i ? Math.hypot(q.x - pts[i - 1].x, q.z - pts[i - 1].z) : 0), { x: q.x, z: q.z, s }))
  }, STOPS)
  await page.evaluate(([back, pace]) => new Promise((ok) => {
    const line = __line, total = line.at(-1).s, t0 = performance.now(); let i = 0, yaw = null
    const step = () => {
      const s = Math.min(total, ((performance.now() - t0) / 1000) * pace), at = back ? total - s : s
      i = line.findIndex((q) => q.s >= at)
      const b = line[Math.max(1, i)], a = line[Math.max(1, i) - 1], k = (at - a.s) / (b.s - a.s || 1)
      __t.p.x = a.x + (b.x - a.x) * k; __t.p.z = a.z + (b.z - a.z) * k
      const want = Math.atan2(a.x - b.x, a.z - b.z) + (back ? Math.PI : 0)
      yaw = yaw === null ? want : yaw + Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)) * 0.05
      __cam(yaw, 0.3, 25); if (s < total) requestAnimationFrame(step); else ok()
    }
    requestAnimationFrame(step)
  }), [back, pace])
}
export const done = () => { server.close(); process.exit(0) }

// What ANGLE's Metal back end must rewrite into a second buffer: attributes at an offset or stride that is not a multiple of 4,
// or whole numbers handed over as floats without normalising. (VertexArrayMtl.mm needConversion)
export const convMeter = () => {
  const G = WebGL2RenderingContext.prototype, o = G.vertexAttribPointer, bb = G.bindBuffer, bd = G.bufferData, size = new Map(); let cur = null
  const seen = (window.__conv = new Map())
  G.bindBuffer = function (t, b) { if (t === 34962) cur = b; return bb.call(this, t, b) }
  G.bufferData = function (t, d, ...r) { if (t === 34962 && cur) size.set(cur, typeof d === 'number' ? d : d?.byteLength || 0); return bd.call(this, t, d, ...r) }
  G.vertexAttribPointer = function (i, n, type, norm, stride, off) {
    const b = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5126: 4 }[type] || 4, whole = type !== 5126 && !norm
    if (cur && (off % 4 || (stride || n * b) % 4 || whole)) { let m = seen.get(cur); if (!m) seen.set(cur, (m = {})); m[type + (norm ? 'n' : 'w') + n + '@' + off + '/' + stride] = (size.get(cur) || 0) / (stride || n * b) * n * (whole ? 4 : b) }
    return o.apply(this, arguments)
  }
  window.__convSum = () => { const by = {}; for (const m of seen.values()) for (const [k, v] of Object.entries(m)) { by[k] ??= [0, 0]; by[k][0]++; by[k][1] += v / 1048576 } return by }
}

// Every frame of the game's loop: the gap since the last, time in it, and what was new. (after tests/stream/lib.js)
export const frameMeter = () => {
  window.__f = { iv: [], js: [] }; window.__long = []; window.__epoch = Date.now() - performance.now()
  const R = requestAnimationFrame.bind(window), G = WebGL2RenderingContext.prototype; let last = 0, was = 0, sent = 0, made = { programs: 0, buffers: 0, textures: 0 }
  window.requestAnimationFrame = (f) => f.name !== 'loop' ? R(f) : R((t) => {
    const a = performance.now(); f(t); const b = performance.now(), gap = a - last
    if (last) { __f.iv.push(gap); __f.js.push(b - a); if (Math.max(gap, b - a) > 50) __long.push({ t: Math.round(a), gap: Math.round(gap), js: Math.round(b - a), before: Math.round(was), KB: Math.round(sent / 1024), ...made, x: Math.round(window.__t?.p.x), z: Math.round(window.__t?.p.z) }) }
    sent = 0; made = { programs: 0, buffers: 0, textures: 0 }; was = b - a; last = a
  })
  for (const [n, k] of [['linkProgram', 'programs'], ['createBuffer', 'buffers'], ['createTexture', 'textures']]) { const o = G[n]; G[n] = function (...a) { made[k]++; return o.apply(this, a) } }
  for (const [n, i] of [['bufferData', 1], ['bufferSubData', 2]]) { const o = G[n]; G[n] = function (...a) { sent += a[i]?.byteLength || 0; return o.apply(this, a) } }
}
export const frameSum = (page) => page.evaluate(() => { const q = (l, p) => +([...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * p))] || 0).toFixed(1), f = window.__f, o = { n: f.iv.length, med: q(f.iv, 0.5), p99: q(f.iv, 0.99), worst: q(f.iv, 1), jsMed: q(f.js, 0.5), jsP99: q(f.js, 0.99), jsWorst: q(f.js, 1), over50: f.iv.filter((v) => v > 50).length, long: window.__long }; window.__f = { iv: [], js: [] }; window.__long = []; return o })
