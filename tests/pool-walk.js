// The bigger city's walkers (crowd-pool.js), watched frame by frame in WebKit at iPhone size: does anybody appear or go in sight?
//   ROME_MAP=2 node tests/pool-walk.js <outdir>
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const out = resolve(process.argv[2])
const { fresh, saveKey } = await import('../src/game/game.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
// from, to (he walks, if there is one), camera [yaw, pitch, zoom], seconds
const TRIPS = {
  subura: [[400, -212], [252, -139], [0.95, 0.2, 25], 45], // two busy streets, end to end
  argiletum: [[190, -80], [328, -214], [-2, 0.2, 25], 45],
  hilltop: [[-160, 40], null, [0.56, 0.32, 60], 20],
  colosseum: [null, null, [0.6, 0.25, 60], 20],
}
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
let bad = 0
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message)))
  const s = fresh()
  Object.assign(s, { tips: 31, graduate: true, calendar: 7, denarii: 500 })
  delete s.intro
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view}}' })
  })
  await page.addInitScript(([k, s]) => {
    localStorage.setItem(k, JSON.stringify(s))
    localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
  }, [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11&map=2')
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.click('#begin')
  await page.waitForTimeout(6000)
  await page.addStyleTag({ content: '#viaCard,#questCard,#callout,#labels,#film,body>*:not(canvas):not(main):not(script){display:none!important}' })
  for (const [name, [from, to, cam, seconds]] of Object.entries(TRIPS)) {
    const at = from || (await page.evaluate(async () => {
      // The highest place anybody can stand in the Colosseum.
      const { greats, floorAt } = await import('./great.js'), { walkable } = await import('./world.js')
      const o = greats.find((q) => q.id === 'colosseum')
      if (!o) return null
      let best = null
      for (let u = -95; u <= 95; u += 2) for (let v = -80; v <= 80; v += 2) {
        const c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0), x = Math.round(o.x + u * c + v * s), z = Math.round(o.z - u * s + v * c), h = floorAt(o, u, v)
        if (h !== null && walkable(x, z) && (!best || h > best[2])) best = [x, z, h]
      }
      return best
    }))
    if (!at) { console.log(name, 'no such place'); continue }
    await page.evaluate(([x, z]) => { window.__t.travel(null); Object.assign(window.__t.p, { x, z }); window.__t.view.light('day') }, at)
    await page.waitForTimeout(3000)
    await page.evaluate((c) => globalThis.__cam(...c), cam)
    if (to) await page.evaluate(([x, z]) => window.__t.travel({ x, z }), to)
    await page.waitForTimeout(1500)
    const shots = (async () => { for (let i = 0; i < 4; i++) { await page.screenshot({ path: `${out}/${name}-${i}.jpg`, type: 'jpeg', quality: 86 }); await page.waitForTimeout((seconds * 1000) / 4) } })()
    const seen = await page.evaluate(async (seconds) => {
      const { p, view } = window.__t, T = await import('three'), { elevation } = await import('./geography.js')
      const was = new Map(view.pool.list.map((q) => [q, q.active])), v = new T.Vector3(), out = { began: 0, went: 0, inPicture: 0, tallest: 0, most: 0 }
      // How tall he is on the screen, in the picture's own points, if he is in it (houses in the way are not counted).
      const tall = (q) => {
        const d = Math.hypot(q.px - p.x, q.pz - p.z), k = Math.min(1, Math.max(0, (d - 69) / 13)), size = q.height * (1 - k * k * (3 - 2 * k)) * 2.2, y = elevation(q.px, q.pz)
        const a = v.set(q.px, y, q.pz).project(view.camera).clone(), b = v.set(q.px, y + size, q.pz).project(view.camera)
        return d < 82 && Math.abs(a.x) < 1 && Math.abs(a.y) < 1 && a.z < 1 ? Math.abs(b.y - a.y) * innerHeight / 2 : 0
      }
      const end = performance.now() + seconds * 1000
      while (performance.now() < end) {
        await new Promise(requestAnimationFrame)
        let n = 0
        for (const q of view.pool.list) {
          if (q.active) n++
          if (q.active !== was.get(q)) {
            q.active ? out.began++ : out.went++
            const h = tall(q)
            if (h) out.inPicture++, (out.tallest = Math.max(out.tallest, +h.toFixed(1)))
          }
          was.set(q, q.active)
        }
        out.most = Math.max(out.most, n)
      }
      return out
    }, seconds)
    await shots
    console.log(name, at.map(Math.round).join(), JSON.stringify(seen))
  }
  // The dearest there could be: every one of them close by and in the picture.
  await page.evaluate(() => { Object.assign(window.__t.p, { x: 14, z: 12 }); window.__t.travel(null) })
  await page.waitForTimeout(3000)
  await page.evaluate(() => globalThis.__cam(0.75, 0.42, 48))
  await page.waitForTimeout(1500)
  console.log('worst', JSON.stringify(await page.evaluate(async () => {
    const { p, view } = window.__t, info = async () => {
      const t = []; let last = performance.now(), tri = 0
      for (let i = 0; i < 120; i++) { const now = await new Promise(requestAnimationFrame); t.push(now - last); last = now; tri = Math.max(tri, view.renderer.info.render.triangles) }
      t.sort((a, b) => a - b)
      return { triangles: tri, ms: +t[60].toFixed(1), longest: +t[119].toFixed(1) }
    }
    const usual = await info(), dir = view.camera.position.clone().sub({ x: p.x, y: 0, z: p.z }), l = Math.hypot(dir.x, dir.z), a = -dir.x / l, b = -dir.z / l
    view.pool.list.forEach((q, i) => { const f = 2 + Math.floor(i / 12) * 2, w = (i % 12) - 5.5, x = p.x + a * f - b * w, z = p.z + b * f + a * w; Object.assign(q, { active: true, x, z, X: x, Z: z, px: x, pz: z, walk: 1e6, progress: 0, at: { x, z, line: null } }) })
    return { usual, all96: await info() }
  })))
  await page.screenshot({ path: `${out}/worst.jpg`, type: 'jpeg', quality: 86 })
} finally {
  await browser.close()
  server.close()
}
console.log('done', out, 'errors', bad)
process.exit(bad ? 1 : 0)
