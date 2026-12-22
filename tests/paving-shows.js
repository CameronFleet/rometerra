// Is the ground ever drawn over a street? The triangles as they are drawn, looked at from straight above every street of
// the new city: the paving alone, then the paving with the ground. Any of it that goes missing is ground showing through.
//   ROME_MAP=2 node tests/paving-shows.js [picture.png]     exit code 1 if any does
import { once } from 'node:events'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const { fresh, saveKey } = await import('../game.js')
const { webkit, devices } = await import('playwright')
const { PLAN } = await import('../city-plan.js')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const SQUARE = 64
const squares = new Set()
for (const r of PLAN.roads) for (let i = 1; i < r.pts.length; i++) {
  const [a, b] = r.pts[i - 1], [p, q] = r.pts[i], l = Math.hypot(p - a, q - b)
  for (let t = 0; t <= l; t += 8) for (const [u, v] of [[0, 0], [6, 6], [-6, 6], [6, -6], [-6, -6]]) squares.add(Math.floor((a + ((p - a) * t) / (l || 1) + u) / SQUARE) + ',' + Math.floor((b + ((q - b) * t) / (l || 1) + v) / SQUARE))
}
const browser = await webkit.launch()
let bad = 0
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 } })
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message))
  const s = fresh()
  delete s.intro
  await page.route('**/main.js*', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={get view(){return view}}' }) })
  await page.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11&map=2')
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  const found = await page.evaluate(async ([list, SQUARE]) => {
    const T = await import('three'), { renderer: r, scene } = window.__t.view, SIZE = 512
    scene.updateMatrixWorld(true)
    const ground = new T.Scene(), paving = new T.Scene()
    const white = new T.MeshBasicMaterial({ color: 0xffffff, side: 2 }), black = new T.MeshBasicMaterial({ color: 0, side: 2 })
    const rigid = black.clone() // (walls and cliffs stand at their own heights: their tops may not cover a street either)
    rigid.defines = { RIGID_BODY: 1 }
    let triangles = 0
    const take = (o, to, m) => { const c = new T.Mesh(o.geometry, m); c.matrixAutoUpdate = false; c.matrix.copy(o.matrixWorld); c.matrixWorld.copy(o.matrixWorld); to.add(c); return c }
    scene.traverse((o) => {
      if (!o.isMesh) return
      if (o.name === 'ground') take(o, ground, black), (triangles += o.geometry.index.count / 3)
      else if (o.name === 'terrace') take(o, ground, rigid)
      else { let q = o; while (q && q.name !== 'paving') q = q.parent; if (q && o.geometry.type !== 'PlaneGeometry') take(o, paving, white) }
    })
    const cam = new T.OrthographicCamera(-SQUARE / 2, SQUARE / 2, SQUARE / 2, -SQUARE / 2, 1, 120), target = new T.WebGLRenderTarget(SIZE, SIZE)
    const a = new Uint8Array(SIZE * SIZE * 4), b = new Uint8Array(SIZE * SIZE * 4), out = []
    const was = r.autoClear, tone = r.toneMapping
    r.autoClear = false
    r.setRenderTarget(target)
    let shown = 0
    for (const k of list) {
      const [i, j] = k.split(',').map(Number), x = (i + 0.5) * SQUARE, z = (j + 0.5) * SQUARE
      cam.position.set(x, 80, z)
      cam.up.set(0, 0, -1)
      cam.lookAt(x, 0, z)
      cam.updateMatrixWorld()
      r.setClearColor(0, 1)
      r.clear()
      r.render(paving, cam)
      r.readRenderTargetPixels(target, 0, 0, SIZE, SIZE, a)
      r.clear()
      r.render(ground, cam)
      r.render(paving, cam)
      r.readRenderTargetPixels(target, 0, 0, SIZE, SIZE, b)
      let lost = 0, px = 0, pz = 0
      for (let n = 0; n < a.length; n += 4) { if (a[n] > 128) { shown++; if (b[n] < 128) lost++, (px += (n / 4) % SIZE), (pz += Math.floor(n / 4 / SIZE)) } }
      if (lost > 3) out.push([Math.round(x - SQUARE / 2 + ((px / lost) * SQUARE) / SIZE), Math.round(z + SQUARE / 2 - ((pz / lost) * SQUARE) / SIZE), +((lost * (SQUARE / SIZE) ** 2).toFixed(2))])
    }
    r.setRenderTarget(null)
    r.autoClear = was
    return { triangles, shown: Math.round(shown * (SQUARE / SIZE) ** 2), out: out.sort((p, q) => q[2] - p[2]) }
  }, [[...squares], SQUARE])
  bad = found.out.length
  console.log('streets seen from above in', squares.size, 'squares:', found.shown, 'sq m of paving; ground', found.triangles, 'triangles')
  console.log(bad ? 'ground over the paving in ' + bad + ' squares, ' + found.out.reduce((n, q) => n + q[2], 0).toFixed(0) + ' sq m in all; the worst (x, z, sq m): ' + found.out.slice(0, 30).map((q) => q.join(' ')).join(' | ') : 'no ground shows through anywhere')
} finally {
  await browser.close()
  server.close()
}
process.exit(bad ? 1 : 0)
