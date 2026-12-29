// Pictures of Ostia at phone and desktop size, by day, dusk and night, with what each view costs.
//   OUT=dir  ONLY=quay,forum  SIZE=phone|desktop|both  LIGHTS=day,dusk,night  node tests/ostia-shots.js
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { wait } from './m1-helpers.js'
import { guideOff } from './guide-off.js'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || '.playtest/ostia'
await mkdir(out, { recursive: true })
// name: x (from the crossing), z, yaw, pitch, zoom, lights
export const VIEWS = {
  landing: [-26, -106, 0.35, 0.3, 25], quay: [40, -103, 1.2, 0.3, 26], 'quay-west': [10, -100, -1.1, 0.3, 28], river: [60, -100, 3.0, 0.32, 34],
  office: [90, -96, 3.4, 0.28, 27], warehouse: [27, -98, 2.9, 0.3, 30], temples: [89, -24, 0.12, 0.3, 27], forum: [-6, 4, 0.5, 0.32, 30], 'forum-west': [8, 2, 1.3, 0.3, 28],
  decumanus: [62, 0, -1.45, 0.24, 24], tavern: [74, 1, 3.5, 0.28, 24], 'porta-romana': [200, 0, 1.45, 0.26, 26], 'gate-inside': [168, 0, -1.4, 0.26, 24], cardo: [-6, -60, 0.2, 0.3, 26],
  hercules: [-68, -66, -1.2, 0.3, 30], 'sea-gate': [-184, 52, -1.3, 0.28, 28], beach: [-202, 64, -0.3, 0.26, 26], 'beach-walk': [-203, 118, 2.7, 0.28, 30], cove: [-147, 226, 0.9, 0.34, 34],
  marsh: [221, 60, -0.8, 0.3, 32], lane: [92, 62, 0.7, 0.32, 25], fullers: [-60, 77, 2.8, 0.34, 27], laurentina: [34, 126, 0.15, 0.28, 28], boatyard: [-126, -56, 0.6, 0.34, 28],
  ships: [52, -108, 0.9, 0.2, 17], barge: [-26, -108, 0.3, 0.25, 14], domus: [-32, 10, 3.1, 0.3, 26], smithy: [38, 67, 0.4, 0.3, 24], bakery: [64, 42, -1.4, 0.3, 24], kiln: [74, 160, -1.3, 0.3, 26], pines: [-50, 204, 0.6, 0.3, 30], stores: [144, -3, 0.1, 0.3, 27],
  'road-east': [284, -8, -1.65, 0.24, 30], 'road-south': [63, 279, 3.05, 0.24, 30],
  above: [-6, -20, 0.2, 0.9, 144], 'above-quay': [60, -80, 2.9, 0.75, 120], 'above-west': [-120, 60, -0.8, 0.8, 144],
}
const only = process.env.ONLY?.split(','),
  lights = (process.env.LIGHTS || 'day').split(','),
  sizes = process.env.SIZE === 'both' ? ['phone', 'desktop'] : [process.env.SIZE || 'phone']
const browser = await webkit.launch()
const rows = [],
  errors = []
try {
  for (const size of sizes) {
    const ctx = await browser.newContext(size === 'phone' ? { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 } : { viewport: { width: 1440, height: 900 } })
    const page = await ctx.newPage()
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(m.text().slice(0, 600)))
    await page.addInitScript(guideOff)
    await page.addInitScript(([k, d]) => localStorage.getItem(k) || localStorage.setItem(k, JSON.stringify(d)), [saveKey, { ...fresh(), track: 'orders', tips: 255, x: -150, z: 90 }])
    await page.route('**/main.js', async (r) => {
      const a = await r.fetch()
      await r.fulfill({ response: a, body: (await a.text()) + '\nwindow.__t={travel,cross,get path(){return path},p,s,get view(){return view}}' })
    })
    await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11', { waitUntil: 'commit' })
    await page.waitForFunction(() => window.__t?.view)
    await page.click('#begin')
    await wait(1200)
    for (let i = 0; i < 4 && (await page.locator('#film:not([hidden]) button').count()); i++) (await page.click('#film button')), await wait(400)
    await wait(800)
    const first = await page.evaluate(async () => {
      const t = performance.now(), ok = await __t.cross('ostia')
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      return [ok, Math.round(performance.now() - t)]
    })
    console.log(size, 'first crossing', first)
    if (!process.env.UI) await page.addStyleTag({ content: 'body>*:not(:has(canvas)):not(canvas){opacity:0!important}' })
    for (const light of lights) {
      await page.evaluate((l) => __t.view.light(l), light)
      await wait(1500)
      for (const [name, [x, z, yaw, pitch, zoom]] of Object.entries(VIEWS)) {
        if (only && !only.includes(name)) continue
        await page.evaluate(([x, z, a, b, c]) => (Object.assign(__t.p, { x, z }), __cam(a, b, c)), [2350 + x, z, yaw, pitch, zoom])
        await wait(1500)
        const r = await page.evaluate(async () => {
          const i = __t.view.renderer.info.render, d = []
          let last = performance.now()
          while (d.length < 30) {
            await new Promise(requestAnimationFrame)
            const n = performance.now()
            d.push(n - last)
            last = n
          }
          const parts = {}
          __t.view.scene.traverseVisible((o) => {
            if (!o.geometry || !(o.isMesh || o.isPoints)) return
            let n = o.isBatchedMesh ? o._multiDrawCounts.subarray(0, o._multiDrawCount).reduce((a, b) => a + b, 0) : Math.min(o.geometry.drawRange.count, (o.geometry.index || o.geometry.attributes.position).count) * (o.isInstancedMesh ? o.count : 1)
            const k = o.name || (o.isInstancedMesh ? 'inst' + o.geometry.drawRange.start : o.type)
            parts[k] = (parts[k] || 0) + Math.round(n / 3)
          })
          return { parts: Object.entries(parts).sort((a, b) => b[1] - a[1]).slice(0, 9).map((v) => v.join(':')).join(' '), calls: i.calls, triangles: i.triangles, ms: Math.round(d.sort((a, b) => a - b)[15] * 10) / 10 }
        })
        rows.push({ size, light, name, ...r })
        console.log(size, light, name.padEnd(13), r.calls, 'calls', r.triangles, 'triangles', r.ms, 'ms', process.env.PARTS ? r.parts : '')
        await page.screenshot({ path: `${out}/${size}-${light}-${name}.png` })
      }
    }
    await ctx.close()
  }
} finally {
  await browser.close().catch(() => {})
  server.close()
}
await writeFile(out + '/views.json', JSON.stringify(rows, null, 1))
console.log('most', Math.max(...rows.map((r) => r.calls)), 'calls', Math.max(...rows.map((r) => r.triangles)), 'triangles')
if (errors.length) console.log('ERRORS', [...new Set(errors)].slice(0, 8))
