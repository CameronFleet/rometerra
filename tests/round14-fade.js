// Round 14: occlusion fade by line of sight only. Lucius beside real city walls, the camera swung all round:
// records which buildings fade and whether any vanish, and screenshots a wall with the camera on the open side
// and a building between camera and Lucius. Desktop Chrome 1280x800 and iPhone 13 (WebKit, 390x844).
//   TAG=after node tests/round14-fade.js        (TAG=before from a checkout of round 13 for comparison)
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { homedir } from 'node:os'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { chromium, webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const tag = process.env.TAG || 'after'
const out = process.env.OUT || homedir() + '/tiro/assets/rome-game/round14/fade'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const errors = []
// Spots beside walls (round 13's list): north of an oil shop, east of it, an insula, a temple shop.
const walls = [
  [41, -28, 'shop'],
  [49, -21, 'shopside'],
  [-45, 43, 'insula'],
  [0, 79, 'temple'],
]
const steps = 12
async function start(browser, opts) {
  const ctx = await browser.newContext(opts)
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/main.js', async (r) => {
    const response = await r.fetch()
    await r.fulfill({ response, body: (await response.text()) + '\nwindow.__t={travel,p,s,get view(){return view}}' })
  })
  const s = { ...fresh(), track: 'main', tips: 255, x: walls[0][0], z: walls[0][1] }
  await page.addInitScript(([k, d]) => sessionStorage.getItem('seeded') || (localStorage.setItem(k, JSON.stringify(d)), sessionStorage.setItem('seeded', '1')), [saveKey, s])
  await page.goto(url + '/')
  await page.click('#begin')
  await page.waitForTimeout(1500)
  return { ctx, page }
}
const lens = (page) => page.evaluate(() => window.__t.view.lens)
async function sweep(page, device) {
  const rows = []
  for (const [x, z, name] of walls) {
    await page.evaluate(([x, z]) => {
      window.__t.travel(null)
      Object.assign(window.__t.p, { x, z })
      window.__t.view.reset()
    }, [x, z])
    await page.waitForTimeout(900)
    for (let i = 0; i < steps; i++) {
      // A twelfth of a turn each step (yaw -= dx * 0.006).
      await page.evaluate((d) => window.__t.view.orbit(d), (Math.PI * 2) / steps / 0.006)
      await page.waitForTimeout(800)
      const l = await lens(page)
      rows.push({ device, name, i, faded: l.faded, hidden: l.hidden, minGhost: +l.minGhost.toFixed(2), ghosts: l.ghosts, keys: l.fadedKeys })
      await page.screenshot({ path: `${out}/${tag}-${device}-${name}-${i}.png` })
    }
  }
  return rows
}
let a, b
const rows = []
try {
  // ENGINE=webkit: both sizes in WebKit, no Chrome needed.
  a = process.env.ENGINE === 'webkit' ? await webkit.launch() : await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  const d = await start(a, { viewport: { width: 1280, height: 800 } })
  rows.push(...(await sweep(d.page, 'desktop')))
  b = await webkit.launch()
  const p = await start(b, { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  rows.push(...(await sweep(p.page, 'iphone')))
} finally {
  await a?.close()
  await b?.close()
  server.close()
}
await writeFile(`${out}/${tag}-sweep.json`, JSON.stringify({ rows, errors }, null, 1))
const sum = (k) => rows.reduce((n, r) => n + (r[k] > 0 ? 1 : 0), 0)
console.log(tag, 'views', rows.length, 'with a fade', sum('faded'), 'with a vanished building', sum('hidden'), 'lowest opacity', Math.min(...rows.map((r) => r.minGhost)), 'errors', errors.length)
