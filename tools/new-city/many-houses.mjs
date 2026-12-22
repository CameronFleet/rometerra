// What thousands of houses cost, before the city is built with them: every plot of the plan as one of today's houses, on flat
// ground, through town-batch.js, at phone size in WebKit. Nothing else is drawn.
//   PLAN=dir (plan/v1.1)  OUT=dir  node tools/new-city/many-houses.mjs
import { createServer } from 'node:http'
import { mkdir, readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const root = fileURLToPath(new URL('../../', import.meta.url)), out = process.env.OUT
if (!process.env.PLAN) throw new Error('PLAN=the plan’s folder')
const plots = JSON.parse(await readFile(join(process.env.PLAN, 'plots.json')))
if (out) await mkdir(out, { recursive: true })
const page0 = `<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>body{margin:0}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script><canvas id=c></canvas><script type=module src="/many.js"></script>`
const many = `
import * as T from 'three'
import { Town } from '/town-batch.js'
import { room } from '/town-mesh.js'
import { plan, take } from '/houses-far.js'
import { take as takeNear } from '/houses-near.js'
import { models as MODELS } from '/houses.js'
const plots = await (await fetch('/plots.json')).json()
// The plan's models -> the nearest of today's seven.
const as = (q) => { const [t, v] = q.model.split('/'); if (MODELS[v]) return v; if (v === 'low' || v === 'modest' || t === 'domus' && q.w > 11) return 'balconyLow'; return q.w > 11.5 ? 'balcony' : v === 'old' ? 'cottage' : 'upright' }
const trade = { PANIS: 'bread', OLEVM: 'oil', PISCES: 'fish', HERBAE: 'herbs', CAUPONA: 'tavern', INSVLA: 'insula', DOMVS: 'domus', AEDES: 'shrine' }
const things = plots.map((q, i) => {
  const k = as(q), m = MODELS[k], sx = q.w / m.lot[0], sz = q.d / m.lot[1], front = plan[k].front * sz
  const at = (v) => ({ x: q.x + Math.sin(q.yaw) * v, z: q.z + Math.cos(q.yaw) * v, y: 0, yaw: q.yaw, sx, sy: 1, sz })
  const parts = [{ k, ...at(0) }, { k: trade[q.trade], ...at(front) }]
  if (q.trade !== 'DOMVS') parts.push({ k: m.awning, ...at(front) })
  const h = plan[k].box[4]
  return { x: q.x, z: q.z, y: h / 2, r: Math.hypot(q.w * .55, q.d * .55, h / 2 + 1.5), parts, tint: [[0xe6c08c, 0xd99a7a, 0xf0dcb4, 0xdba858][i % 4], 0xffffff, [0xb5402c, 0x2f7f8c, 0xc9922f][i % 3]] }
})
const r = new T.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance' })
r.setPixelRatio(2); r.setSize(innerWidth, innerHeight); r.toneMapping = T.ACESFilmicToneMapping
const scene = new T.Scene(); scene.background = new T.Color(0x9fd0de); scene.fog = new T.Fog(0xf3dfc4, 60, 300)
const sun = new T.DirectionalLight(0xfff0d4, 2.95); sun.position.set(-172, 285, 130)
scene.add(sun, new T.HemisphereLight(0xcfe4ff, 0xf6c8a6, 1.28))
const ground = new T.Mesh(new T.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xcaa878 })); ground.position.y = -.05; scene.add(ground)
const camera = new T.PerspectiveCamera(34, innerWidth / innerHeight, 0.085, 382)
const t0 = performance.now()
const kit = room(plan), first = take(); kit.fill('far', first.far); kit.fill('mid', first.mid)
const town = new Town({ root: scene, kit, things })
const made = performance.now() - t0
town.fill('near', takeNear())
const bytes = (a) => a.reduce((n, q) => n + q.byteLength, 0) / 1048576
const gl = r.getContext(), px = new Uint8Array(4)
const mid = (q) => { q.sort((a, b) => a - b); return +q[q.length >> 1].toFixed(2) }
// what a cull by squares would leave the town to look at
const CELL = 60, squares = new Map(); for (const o of things) { const k = Math.floor(o.x / CELL) + ',' + Math.floor(o.z / CELL); (squares.get(k) || squares.set(k, []).get(k)).push(o) }
const every = town.things
window.many = {
  info: { plots: plots.length, instances: town.batch._instanceInfo.length, buildMs: Math.round(made), kitMB: +bytes([kit.pos, kit.normal, kit.tint, kit.index]).toFixed(2), looksMB: +(town.shared.looks.value.image.data.byteLength / 1048576).toFixed(2), matricesMB: +(town.batch._matricesTexture.image.data.byteLength / 1048576).toFixed(2) },
  async look([x, z, yaw, pitch, dist], { reach = 0, turn = 0 } = {}) {
    camera.position.set(x + Math.sin(yaw) * Math.cos(pitch) * dist, 1.5 + Math.sin(pitch) * dist, z + Math.cos(yaw) * Math.cos(pitch) * dist)
    camera.lookAt(x, 1.5, z); camera.updateMatrixWorld()
    scene.fog.near = dist + 26; scene.fog.far = dist + 265
    const js = [], whole = [], gaps = []; let last = performance.now()
    let list = every
    for (let i = 0; i < 70; i++) {
      await new Promise(requestAnimationFrame)
      const a = performance.now(); gaps.push(a - last); last = a
      if (turn) { camera.rotation.order = 'YXZ'; camera.rotation.y += turn; camera.updateMatrixWorld() }
      if (reach) {
        const far = dist + 265, next = []
        for (const [k, q] of squares) { const [i, j] = k.split(',').map(Number), dx = Math.max(i * CELL - camera.position.x, 0, camera.position.x - (i + 1) * CELL), dz = Math.max(j * CELL - camera.position.z, 0, camera.position.z - (j + 1) * CELL); if (dx * dx + dz * dz < far * far) for (const o of q) next.push(o) }
        if (!i) for (const o of every) for (const p of o.parts) town.batch.setVisibleAt(p.id, false), (o.on = false)
        town.things = next
      }
      town.update(camera, i / 60, 1 / 60, 0)
      const b = performance.now()
      r.render(scene, camera)
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
      js.push(b - a); whole.push(performance.now() - a)
    }
    const looked = town.things.length
    if (reach) { town.things = every; for (const o of every) for (const p of o.parts) town.batch.setVisibleAt(p.id, false), (o.on = false) }
    if (reach) { town.things = every.filter((o) => Math.hypot(o.x - camera.position.x, o.z - camera.position.z) < dist + 265 + 45) }
    // The clock only counts whole milliseconds here, so many are timed together.
    let a = performance.now(); for (let i = 0; i < 300; i++) town.choose(camera)
    const choose = (performance.now() - a) / 300
    a = performance.now(); for (let i = 0; i < 100; i++) town.update(camera, 3 + i / 60, 1 / 60, 0)
    const update = (performance.now() - a) / 100
    a = performance.now(); for (let i = 0; i < 40; i++) { town.batch._visibilityChanged = true; r.render(scene, camera) } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
    const draw = (performance.now() - a) / 40
    if (reach) town.things = every
    const two = (n) => +n.toFixed(2)
    const { triangles, near, mid: m, far, changing } = town.drawn
    return { chooseMs: two(choose), updateMs: two(update), drawMs: two(draw), gapMs: mid(gaps.slice(20)), draws: r.info.render.calls, sceneTriangles: r.info.render.triangles, triangles, near, mid: m, far, changing, looked }
  },
}
window.ready = true`
const types = { '.js': 'text/javascript', '.json': 'application/json', '.html': 'text/html' }
const server = createServer(async (q, a) => {
  const path = new URL(q.url, 'http://x').pathname
  try {
    const body = path === '/' ? page0 : path === '/many.js' ? many : path === '/plots.json' ? JSON.stringify(plots) : await readFile(join(root, normalize(path)))
    a.writeHead(200, { 'content-type': types[extname(path)] || (path === '/' ? 'text/html' : 'application/octet-stream') }).end(body)
  } catch { a.writeHead(404).end() }
}).listen(0, '127.0.0.1')
await new Promise((ok) => server.once('listening', ok))
const browser = await webkit.launch()
let bad = 0
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  page.on('pageerror', (e) => (bad++, console.log('page', e.message)))
  page.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && (bad++, console.log('console', m.text().slice(0, 500))))
  await page.goto(`http://127.0.0.1:${server.address().port}/?map=2`)
  await page.waitForFunction(() => window.ready, null, { timeout: 60000 })
  console.log(JSON.stringify(await page.evaluate(() => window.many.info)))
  // The densest place for each distance, on a point free of houses, looking eight ways.
  const near = (x, z, r) => plots.filter((q) => Math.hypot(q.x - x, q.z - z) < r)
  const crowd = (r) => plots.reduce((a, q) => { const n = near(q.x, q.z, r).length; return n > a.n ? { n, q } : a }, { n: 0 })
  const spots = { 'within 60 m': crowd(60), 'within 150 m': crowd(150) }
  const free = ({ x, z }) => { for (let r = 0; r < 60; r += 2) for (let a = 0; a < 6.28; a += 0.4) { const u = x + Math.cos(a) * r, v = z + Math.sin(a) * r; if (!near(u, v, 9.5).length) return [u, v] } return [x, z] }
  for (const [name, { n, q }] of Object.entries(spots)) {
    const [x, z] = free(q)
    for (const [view, pitch, dist] of [['street', 0.275, 25], ['zoomed out', 0.275, 60], ['from above', 0.9, 144], ['hilltop, level', 0.12, 144]]) {
      let worst = null
      for (let k = 0; k < 8; k += 4) {
        const got = await page.evaluate(([s, o]) => window.many.look(s, o), [[x, z, (k * Math.PI) / 4, pitch, dist], {}])
        if (!worst || got.triangles > worst.triangles) worst = { ...got, k }
      }
      const cut = await page.evaluate(([s, o]) => window.many.look(s, o), [[x, z, (worst.k * Math.PI) / 4, pitch, dist], { reach: 1 }])
      console.log(name, `(${n} houses)`, view, '\n   all   ', JSON.stringify(worst), '\n   culled', JSON.stringify(cut))
      if (out) await page.screenshot({ path: `${out}/${name.replace(/\W+/g, '-')}-${view.replace(/\W+/g, '-')}.jpg`, type: 'jpeg', quality: 85 })
    }
  }
} finally {
  await browser.close()
  server.close()
}
console.log('errors', bad)
process.exit(bad ? 1 : 0)
