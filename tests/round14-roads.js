// Round 14 (roads and traffic): screenshots and frame-time numbers at named
// streets, in WebKit at iPhone 15 size and Chrome at 1440x900.
// LABEL=before|after picks the file prefix; OUT the folder. Run the same file
// on main (before) and on the round 14 branch (after).
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
import { nearest } from '../src/city/world.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { chromium, webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || 'screenshots/round14-roads'
const label = process.env.LABEL || 'after'
const quick = !!process.env.QUICK
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const errors = []
// Spots on named streets: [file name, x, z, camera yaw]
const spots = [
  // On the footway of each street, the camera looking down it (from viae.js; fixed here so main can run it too).
  ['via-sacra', 32, 8.2, -2.05],
  ['argiletum', 140.5, -119.4, -1.3],
  ['vicus-tuscus', -73.8, 141.7, 2.63],
  ['subura', 135.1, -80.6, -1.21],
  ['via-appia-outside', 449.8, 700.9, -2.43],
  ['via-flaminia', -275.4, -665.8, -2.83],
]
let slot = 0
async function start(browser, opts, data, hour) {
  const ctx = await browser.newContext(opts)
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/main.js', async (r) => {
    const response = await r.fetch()
    await r.fulfill({
      response,
      body: (await response.text()) + '\nwindow.__t={travel,get path(){return path},p,s,get view(){return view}}',
    })
  })
  slot++
  // Time every animation-frame callback (the game's whole frame of JavaScript).
  await page.addInitScript(() => {
    window.__cpu = []
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (cb) =>
      raf((t) => {
        const t0 = performance.now()
        cb(t)
        if (window.__cpu.length < 5000) window.__cpu.push(performance.now() - t0)
      })
  })
  await page.addInitScript(
    ([k, d, i]) => {
      if (location.search.startsWith('?slot=' + i) && d && !sessionStorage.getItem('seeded')) {
        localStorage.setItem(k, JSON.stringify(d))
        sessionStorage.setItem('seeded', '1')
      }
    },
    [saveKey, data, slot],
  )
  await page.goto(url + '/?slot=' + slot + (hour != null ? '&hour=' + hour : ''))
  await page.click('#begin')
  await page.waitForTimeout(1500)
  // Skip any flyover that opens the day.
  for (let i = 0; i < 4 && (await page.locator('#film:not([hidden]) button').count()); i++) {
    await page.click('#film button')
    await page.waitForTimeout(600)
  }
  return { ctx, page }
}
// Median and 95th percentile frame interval over a few seconds of play, plus
// draw calls and triangles of the last frame.
async function measure(page, ms) {
  return page.evaluate(async (ms) => {
    const d = []
    window.__cpu.length = 0
    let last = performance.now()
    await new Promise((res) => {
      const end = last + ms
      function f(t) {
        d.push(t - last)
        last = t
        if (t < end) requestAnimationFrame(f)
        else res()
      }
      requestAnimationFrame(f)
    })
    d.sort((a, b) => a - b)
    const cpu = window.__cpu.slice().sort((a, b) => a - b)
    const info = window.__t.view.renderer.info.render
    const tr = window.__traffic?.stats?.() || null
    return {
      median: +d[Math.floor(d.length / 2)].toFixed(1),
      p95: +d[Math.floor(d.length * 0.95)].toFixed(1),
      frames: d.length,
      cpu: +cpu[Math.floor(cpu.length / 2)].toFixed(2),
      cpu95: +cpu[Math.floor(cpu.length * 0.95)].toFixed(2),
      calls: info.calls,
      triangles: info.triangles,
      traffic: tr,
    }
  }, ms)
}
const results = {}
async function tour(browser, name, opts, hour) {
  results[name] = {}
  for (const [spot, x, z, yaw] of quick ? spots.slice(0, 2) : spots) {
    const { ctx, page } = await start(browser, opts, { ...fresh(), track: 'main', tips: 255, ...nearest({ x, z }) }, hour)
    await page.evaluate((yaw) => window.__t.view.orbit((0.14 - yaw) / 0.006, 0), yaw)
    await page.waitForTimeout(2500)
    const m = await measure(page, quick ? 2000 : 4000)
    results[name][spot] = m
    await page.screenshot({ path: `${out}/${label}-${name}-${spot}.png` })
    console.log(label, name, spot, JSON.stringify(m))
    await ctx.close()
  }
}
const phone = await webkit.launch()
await tour(phone, 'iphone15', { ...devices['iPhone 15'] }, process.env.HOUR)
await phone.close()
if (!process.env.PHONE_ONLY) {
  const chrome = await chromium.launch({ channel: process.env.CHANNEL || 'chrome', args: ['--enable-unsafe-swiftshader'] })
  await tour(chrome, 'desktop', { viewport: { width: 1440, height: 900 } }, process.env.HOUR)
  await chrome.close()
}
await writeFile(`${out}/${label}-perf.json`, JSON.stringify(results, null, 1))
server.close()
assert.deepEqual(errors, [], 'no page errors')
console.log('round14 roads tour done:', out)
