// He walks up and down stairs of the bigger map: his height goes with the steps, without a jump at the first or the last,
// and a tap on a stair lands where the finger is. WebKit at iPhone size.   ROME_MAP=2 node tests/stair-steps.js <outdir>
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const out = resolve(process.argv[2])
const { fresh, saveKey } = await import('../src/game/game.js')
const { stairs, pointOn } = await import('../src/terrain/stairs.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
let bad = 0
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message)))
  const s = fresh()
  Object.assign(s, { tips: 31, graduate: true, calendar: 7, denarii: 500 })
  delete s.intro
  await page.route('**/main.js*', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view}}' }) })
  await page.addInitScript(([k, s]) => { localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11&map=2')
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.click('#begin')
  await page.waitForTimeout(6000)
  await page.addStyleTag({ content: '#viaCard,#questCard,#callout,#labels,#film,body>*:not(canvas):not(main):not(script){display:none!important}' })
  for (const key of ['steps-asylum', 'steps-asylum-2', 'clivus-capitolinus-2', 'steps-palatine']) {
    const o = stairs.find((q) => q.key === key), a = pointOn(o, 0), b = pointOn(o, o.len), M = 2.5
    const foot = [a.x - a.dx * M, a.z - a.dz * M], head = [b.x + b.dx * M, b.z + b.dz * M]
    for (const [way, from, to, dir] of [['up', foot, head, 1], ['down', head, foot, -1]]) {
      const yaw = Math.atan2(-a.dx * dir, -a.dz * dir)
      const r = await page.evaluate(async ([from, to, yaw, shotAt]) => {
        const { p, travel, view } = window.__t
        travel(null)
        Object.assign(p, { x: from[0], z: from[1] })
        globalThis.__cam(yaw, 0.28, 24)
        await new Promise((r) => setTimeout(r, 1500))
        travel({ x: to[0], z: to[1] })
        let last = null, jump = 0, at = null, slack = 0
        const end = performance.now() + 25000
        while (performance.now() < end && Math.hypot(p.x - to[0], p.z - to[1]) > 1) {
          await new Promise(requestAnimationFrame)
          const f = view.stood.feet
          if (last && Math.hypot(p.x - last.x, p.z - last.z) < 1 && Math.abs(f - last.f) > jump) (jump = Math.abs(f - last.f)), (at = [p.x.toFixed(1), p.z.toFixed(1)])
          last = { x: p.x, z: p.z, f }
          slack = Math.hypot(p.x - to[0], p.z - to[1])
        }
        return { jump: +jump.toFixed(2), at, left: +slack.toFixed(1) }
      }, [from, to, yaw])
      // Then half way, a tap 3 m up the steps from him. It must lead to the very
      // spot under the finger: where a nearer step hides the one aimed at, that is the nearer step.
      const m = pointOn(o, o.len / 2), high = o.runs[0].y0 < o.runs.at(-1).y1 ? 1 : -1
      const tap = await page.evaluate(async ([x, z, yaw, tx, tz]) => {
        const { p, travel, view } = window.__t
        travel(null)
        Object.assign(p, { x, z })
        globalThis.__cam(yaw, 0.28, 24)
        await new Promise((r) => setTimeout(r, 2500))
        const [sx, sy] = view.screen({ x: tx, z: tz }), hit = view.pick(sx, sy)
        if (!hit || typeof hit.x !== 'number') return ['nothing']
        const [u, v] = view.screen(hit)
        return [+Math.hypot(hit.x - tx, hit.z - tz).toFixed(2), Math.round(Math.hypot(u - sx, v - sy)), hit.name || '']
      }, [m.x, m.z, yaw, m.x + m.dx * 3 * high, m.z + m.dz * 3 * high])
      await page.screenshot({ path: `${out}/${key}-${way}.jpg`, type: 'jpeg', quality: 86 })
      const ok = r.jump <= 0.45 && r.left <= 2 && tap[1] <= 6 && !tap[2]
      if (!ok) bad++
      console.log(ok ? 'good' : 'BAD ', key, way, 'highest step in one frame', r.jump, 'm at', r.at?.join(), '| left to go', r.left, '| the tap: metres off, pixels off, what', tap.join())
    }
  }
  // Taps in the streets: the shop he touches, the paving at his feet, open ground further off.
  const { homes } = await import('../src/buildings/houses.js'), { walkable } = await import('../src/city/world.js')
  for (const h of homes.filter((h) => h.shop && Math.hypot(h.x - 446, h.z + 268) < 120).slice(0, 5)) {
    const c = Math.cos(h.yaw), n = Math.sin(h.yaw), at = [h.x + n * (h.d / 2 + 6), h.z + c * (h.d / 2 + 6)]
    if (!walkable(Math.round(at[0]), Math.round(at[1]))) continue
    const r = await page.evaluate(async ([x, z, yaw, hx, hz, fx, fz]) => {
      const { p, travel, view } = window.__t
      travel(null)
      Object.assign(p, { x, z })
      globalThis.__cam(yaw, 0.3, 22)
      await new Promise((r) => setTimeout(r, 2000))
      const shop = view.pick(...view.screen({ x: fx, z: fz }, 2.2)), feet = view.pick(...view.screen({ x: x + 0.5, z: z + 0.5 }))
      return { shop: shop ? +Math.hypot(shop.x - hx, shop.z - hz).toFixed(2) : 'nothing', named: shop?.name, feet: feet ? +Math.hypot(feet.x - x - 0.5, feet.z - z - 0.5).toFixed(2) : 'nothing' }
    }, [...at, h.yaw, h.shop.x, h.shop.z, h.x + n * h.d * 0.38, h.z + c * h.d * 0.38])
    const ok = r.shop === 0 && r.feet !== 'nothing' && r.feet < 0.6
    if (!ok) bad++
    console.log(ok ? 'good' : 'BAD ', 'tap on a shop at', Math.round(h.x), Math.round(h.z), JSON.stringify(r))
  }
} finally {
  await browser.close()
  server.close()
}
console.log('done, bad', bad)
process.exit(bad ? 1 : 0)
