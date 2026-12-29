// The street-name card (Round 14; one line since the clarity round of 21 Dec 2026): stepping onto a
// named street shows its name on one line at the top, clear of Lucius; a tap opens its fact; the
// fact closes on a tap, its × or Escape (which opens nothing else); left alone the name goes by
// itself. iPhone 15 and desktop, both in WebKit (it used to need desktop Chrome).
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
import { nearest } from '../src/city/world.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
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
const save = () => ({ ...fresh(), track: 'main', tips: 255, ...nearest({ x: 41, z: -2 }) }) // on the Sacra Via, never walked
const card = (page) => page.locator('#viaCard')
async function name(page) {
  await page.waitForSelector('#viaCard.more:not([hidden])', { timeout: 15000 })
}
for (const [size, opts] of [
  ['iphone15', { ...devices['iPhone 15'] }],
  ['desktop', { viewport: { width: 1440, height: 900 } }],
]) {
  const browser = await webkit.launch()
  const press = (page, sel) => (size === 'desktop' ? page.click(sel) : page.tap(sel))
  async function factCard(page) {
    await name(page)
    await press(page, '#viaCard button')
    await page.waitForSelector('#viaCard.fact:not([hidden])')
  }
  // 1. One line at the top; a tap opens the fact, a tap on it closes it.
  let { ctx, page } = await start(browser, opts, save())
  await name(page)
  await page.screenshot({ path: `${out}/${size}-name.png` })
  const box = await card(page).boundingBox()
  assert.ok(box.height <= 46, 'one line (' + box.height + ' px)')
  assert.ok(box.y + box.height < opts.viewport.height * 0.4, 'at the top, clear of Lucius')
  assert.equal(await page.locator('#viaCard p').count(), 0, 'no fact until asked')
  await press(page, '#viaCard button')
  await page.waitForSelector('#viaCard.fact')
  await page.screenshot({ path: `${out}/${size}-card.png` })
  assert.ok(await page.locator('#viaCard .close').isVisible(), 'a close button')
  assert.match(await page.locator('#viaCard em').textContent(), size === 'desktop' ? /Esc/ : /Tap to close/)
  await press(page, '#viaCard p')
  await page.waitForTimeout(150)
  assert.ok(await card(page).isHidden(), 'tap closes it')
  await page.screenshot({ path: `${out}/${size}-closed.png` })
  assert.equal(await page.locator('#panel:not([hidden]) h2').count(), 0, 'no panel opened behind it')
  await ctx.close()
  // 2. The × button.
  ;({ ctx, page } = await start(browser, opts, save()))
  await factCard(page)
  await press(page, '#viaCard .close')
  await page.waitForTimeout(150)
  assert.ok(await card(page).isHidden(), '× closes it')
  await ctx.close()
  // 3. Escape (desktop): closes the card only, not opening Settings as well.
  if (size === 'desktop') {
    ;({ ctx, page } = await start(browser, opts, save()))
    await factCard(page)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)
    assert.ok(await card(page).isHidden(), 'Escape closes it')
    const settings = await page.evaluate(() => [...document.querySelectorAll('h2')].some((h) => h.offsetParent && /Settings/.test(h.textContent)))
    assert.ok(!settings, 'Escape did not also open Settings')
    await ctx.close()
  }
  // 4. Left alone the name goes after a few seconds.
  ;({ ctx, page } = await start(browser, opts, save()))
  await name(page)
  await card(page).waitFor({ state: 'hidden', timeout: 12000 })
  await ctx.close()
  await browser.close()
  console.log('card ok', size)
}
server.close()
assert.deepEqual(errors, [], 'no page errors')
console.log('round14 card done:', out)
