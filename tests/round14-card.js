// Round 14 fix: the first-walk street card can be closed (tap or click it or
// its ×, Escape on a keyboard), else it goes by itself after 7 s, and the
// short name-only card never takes a tap. iPhone 15 WebKit and desktop Chrome.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../game.js'
import { nearest } from '../world.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { chromium, webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || 'screenshots/round14-card'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const errors = []
let slot = 0
async function start(browser, opts, data) {
  const ctx = await browser.newContext(opts)
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  slot++
  await page.addInitScript(
    ([k, d, i]) => {
      if (location.search.startsWith('?slot=' + i) && !sessionStorage.getItem('seeded')) {
        localStorage.setItem(k, JSON.stringify(d))
        sessionStorage.setItem('seeded', '1')
      }
    },
    [saveKey, data, slot],
  )
  await page.goto(url + '/?slot=' + slot)
  await page.click('#begin')
  await page.waitForTimeout(1200)
  for (let i = 0; i < 4 && (await page.locator('#film:not([hidden]) button').count()); i++) {
    await page.click('#film button')
    await page.waitForTimeout(600)
  }
  return { ctx, page }
}
const save = () => ({ ...fresh(), track: 'main', tips: 255, ...nearest({ x: 32, z: 8.2 }) }) // on the Sacra Via, never walked
const card = (page) => page.locator('#viaCard')
async function factCard(page) {
  await page.waitForSelector('#viaCard.fact:not([hidden])', { timeout: 8000 })
}
for (const [name, type, opts] of [
  ['iphone15', webkit, { ...devices['iPhone 15'] }],
  ['desktop', chromium, { viewport: { width: 1440, height: 900 } }],
]) {
  const browser = await type.launch(type === chromium ? { channel: process.env.CHANNEL || 'chrome' } : {})
  // 1. Tap the card itself.
  let { ctx, page } = await start(browser, opts, save())
  await factCard(page)
  await page.screenshot({ path: `${out}/${name}-card.png` })
  assert.ok(await page.locator('#viaCard .close').isVisible(), 'a close button')
  const hint = await page.locator('#viaCard em').textContent()
  assert.match(hint, name === 'desktop' ? /Esc/ : /Tap to close/)
  if (name === 'desktop') await page.click('#viaCard p')
  else await page.tap('#viaCard p')
  await page.waitForTimeout(150)
  assert.ok(await card(page).isHidden(), 'tap closes it')
  await page.screenshot({ path: `${out}/${name}-closed.png` })
  assert.equal(await page.locator('#panel:not([hidden]) h2').count(), 0, 'no panel opened behind it')
  await ctx.close()
  // 2. The × button.
  ;({ ctx, page } = await start(browser, opts, save()))
  await factCard(page)
  if (name === 'desktop') await page.click('#viaCard .close')
  else await page.tap('#viaCard .close')
  await page.waitForTimeout(150)
  assert.ok(await card(page).isHidden(), '× closes it')
  await ctx.close()
  // 3. Escape (desktop): closes the card only, not opening Settings as well.
  if (name === 'desktop') {
    ;({ ctx, page } = await start(browser, opts, save()))
    await factCard(page)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)
    assert.ok(await card(page).isHidden(), 'Escape closes it')
    const settings = await page.evaluate(() => [...document.querySelectorAll('h2')].some((h) => h.offsetParent && /Settings/.test(h.textContent)))
    assert.ok(!settings, 'Escape did not also open Settings')
    await ctx.close()
  }
  // 4. Left alone it goes after about 7 s.
  ;({ ctx, page } = await start(browser, opts, save()))
  await factCard(page)
  await page.waitForTimeout(7600)
  assert.ok(await card(page).isHidden(), 'gone after 7 s')
  await ctx.close()
  await browser.close()
  console.log('card ok', name)
}
server.close()
assert.deepEqual(errors, [], 'no page errors')
console.log('round14 card done:', out)
