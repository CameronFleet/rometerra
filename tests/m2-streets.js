// M2-W11 (streets): before/after pictures of the places where roads used to run through buildings,
// in WebKit at iPhone size (393x659 @2x) and Chrome at 1280x800, plus the full-screen map at each spot.
//   LABEL=before|after (file prefix), OUT (folder; default ~/tiro/assets/rome-game/m2/streets/<LABEL>)
//   ONLY=name,name (a subset of spots), NO_DESKTOP=1, NO_MAP=1
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { homedir } from 'node:os'
import { fresh, saveKey } from '../src/game/game.js'
import { nearest } from '../src/city/world.js'
import { named } from '../src/map/viae.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { chromium, webkit } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const label = process.env.LABEL || 'after'
const out = process.env.OUT || homedir() + '/tiro/assets/rome-game/m2/streets/' + label
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const errors = []
// [name, where Lucius stands (x, z), camera yaw, pitch, distance]: pulled up and out so the street and the
// buildings beside it are both in the picture.
const spots = [
  ['forum-regia', 52, 4, 2.5, 1.15, 90],
  ['forum-castor-vesta', 26, 40, -2.6, 1.15, 90],
  ['baths-via-sacra', 100, 10, 2.2, 1.15, 90],
  ['argiletum-aemilia', 52, -38, 2.7, 1.15, 90],
  ['subura-peace', 120, -76, 2.4, 1.15, 90],
  ['circus-vicus-tuscus', -78, 222, -2.4, 1.15, 110],
]
const only = process.env.ONLY?.split(',')
let slot = 0
async function start(browser, opts, x, z) {
  const ctx = await browser.newContext(opts)
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/main.js', async (r) => {
    const response = await r.fetch()
    await r.fulfill({ response, body: (await response.text()) + '\nwindow.__t={p,s,get view(){return view}}' })
  })
  slot++
  // Every street already walked, so no street card covers the picture.
  const save = { ...fresh(), track: 'main', tips: 255, intro: 99, viae: [...new Set(named.map((v) => v.key))], ...nearest({ x, z }) }
  await page.addInitScript(
    ([k, d, i]) => {
      if (location.search.startsWith('?slot=' + i) && !sessionStorage.getItem('seeded')) {
        localStorage.setItem(k, JSON.stringify(d))
        sessionStorage.setItem('seeded', '1')
      }
    },
    [saveKey, save, slot],
  )
  await page.goto(url + '/?slot=' + slot + '&hour=11')
  await page.click('#begin')
  await page.waitForTimeout(1500)
  for (let i = 0; i < 4 && (await page.locator('#film:not([hidden]) button').count()); i++) {
    await page.click('#film button')
    await page.waitForTimeout(600)
  }
  for (let i = 0; i < 3 && (await page.locator('#questCard:not([hidden]) button').count()); i++) {
    await page.click('#questCard button')
    await page.waitForTimeout(400)
  }
  return { ctx, page }
}
async function tour(browser, tag, opts, phone) {
  for (const [name, x, z, yaw, pitch, dist] of spots) {
    if (only && !only.includes(name)) continue
    const { ctx, page } = await start(browser, opts, x, z)
    await page.evaluate(
      ([yaw, pitch, dist]) => {
        const v = window.__t.view
        v.reset()
        v.orbit((0.14 - yaw) / 0.006, (pitch - 0.275) / 0.004)
        v.zoom(dist - 25)
      },
      [yaw, pitch, dist],
    )
    await page.waitForTimeout(2600)
    await page.screenshot({ path: `${out}/${label}-${tag}-${name}.png` })
    if (!process.env.NO_MAP) {
      if (phone) await page.locator('#expand').first().tap()
      else await page.keyboard.press('m')
      await page.waitForSelector('#city')
      await page.waitForTimeout(700)
      // The phone's map opens closer in than the desktop's; zoom it in to the street.
      for (let i = 0; i < (phone ? 2 : 0); i++) {
        await page.evaluate(() => document.querySelector('#city').dispatchEvent(new WheelEvent('wheel', { deltaY: -160, bubbles: true, cancelable: true, clientX: 190, clientY: 300 })))
        await page.waitForTimeout(450)
      }
      await page.screenshot({ path: `${out}/${label}-${tag}-map-${name}.png` })
    }
    console.log(label, tag, name)
    await ctx.close()
  }
}
const phone = await webkit.launch()
await tour(phone, 'iphone', { viewport: { width: 393, height: 659 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, true)
await phone.close()
if (!process.env.NO_DESKTOP) {
  const chrome = await chromium.launch({ channel: process.env.CHANNEL || 'chrome', args: ['--enable-unsafe-swiftshader'] })
  await tour(chrome, 'desktop', { viewport: { width: 1280, height: 800 } }, false)
  await chrome.close()
}
server.close()
assert.deepEqual(errors, [], 'no page errors')
console.log('m2 streets pictures:', out)
