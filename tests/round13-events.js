// Round 13 street events: every mini-game opens from Settings → Testing →
// Street events and is played to a win through the UI, at iPhone size in
// WebKit (touch) and at desktop size in Chromium (mouse and keys). Checks the
// panel keeps clear of the HUD, the fail screen offers a retry and the
// smaller award, rewards save, and an old save loads. Screenshots go to OUT.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
import { episodes } from '../src/city/civic.js'
import { playToWin, snap } from './mgplay.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { chromium, webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || 'screenshots/round13-events'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const only = process.env.ONLY?.split(',').map(Number)
let slot = 0
// A save from before Round 13 (no new fields), mid-game.
const save = { ...fresh(), track: 'main', tips: 255, helped: 2, gold: 40 }

async function run(browser, name, context, phone) {
  const page = await browser.newPage(context)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(20000)
  slot++
  await page.addInitScript(
    ([k, d, i]) => {
      if (location.search === '?slot=' + i) localStorage.setItem(k, JSON.stringify(d))
    },
    [saveKey, save, slot],
  )
  await page.goto(url + '/?slot=' + slot)
  await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
  await page.waitForTimeout(1200)
  const hit = (sel) => (phone ? page.tap(sel) : page.click(sel))
  const act = (k) => hit('[data-act="' + k + '"]')
  const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  const shot = (n) => page.screenshot({ path: out + '/' + name + '-' + n + '.png' })
  const open = async (i) => {
    await page.keyboard.press('Escape').catch(() => {})
    await page.evaluate(() => document.querySelector('[data-act="close"]')?.click())
    await hit('[data-open="Settings"]:visible')
    await page.click('#testing summary')
    await act('eventTest')
    await act('eventPlay ' + i)
  }
  const hudClear = async () => {
    const panel = await page.locator('#veil section').boundingBox()
    for (const sel of ['#profile', '#radar', '#health']) {
      const el = page.locator(sel).first()
      if (!(await el.count()) || !(await el.isVisible())) continue
      const b = await el.boundingBox()
      if (!b || b.width === 0) continue
      assert.ok(b.y + b.height <= panel.y + 1 || b.x + b.width <= panel.x || b.x >= panel.x + panel.width, name + ': panel overlaps ' + sel)
    }
    assert.ok(panel.y + panel.height <= (await page.evaluate(() => innerHeight)) + 1, 'panel fits the screen')
  }
  const results = []
  for (const [i, e] of episodes.entries()) {
    if (only && !only.includes(i)) continue
    if (!phone && ![0, 2, 3, 6, 7].includes(i) && !only) continue // desktop: a spread of mouse, keys and timing
    await open(i)
    await page.waitForSelector('[data-act="mgStart"]')
    if (i === 0) await shot('intro-' + e[7])
    const before = await state()
    await act('mgStart')
    await page.waitForSelector('.mgCanvas')
    await page.waitForTimeout(phone ? 900 : 600)
    await hudClear()
    await shot(e[7])
    const t0 = Date.now()
    const status = await playToWin(page, { phone })
    assert.equal(status, 'won', name + ' ' + e[7] + ' was ' + status)
    await page.waitForSelector('[data-act="decide 1"]')
    if (i === 7 || (!phone && i === 2)) await shot('won-' + e[7])
    await act('decide 1')
    await page.waitForTimeout(300)
    const after = await state()
    assert.equal(after.helped, before.helped + 1, 'helped counted')
    assert.ok(after.xp[e[3]] >= before.xp[e[3]] + 24, 'XP for ' + e[3])
    results.push(e[7] + ' ' + ((Date.now() - t0) / 1000).toFixed(1) + 's')
  }
  // Fail state: let the clock run down on the scales (no input), then retry and settle.
  if (phone || !only) {
    await open(7)
    await act('mgStart')
    await page.waitForSelector('.mgCanvas')
    await page.evaluate(() => (document.querySelector('.mgCanvas').mg.time = 0.2))
    await page.waitForSelector('[data-act="mgSettle"]')
    await shot('lost-libra')
    await act('mgStart')
    await page.waitForSelector('.mgCanvas')
    assert.equal((await snap(page)).st.status, 'play', 'retry starts a fresh game')
    await page.evaluate(() => (document.querySelector('.mgCanvas').mg.time = 0.2))
    await page.waitForSelector('[data-act="mgSettle"]')
    const before = await state()
    await act('mgSettle')
    await page.waitForTimeout(300)
    const after = await state()
    assert.equal(after.xp.Medicine, before.xp.Medicine + 6)
    assert.equal(after.helped, before.helped)
  }
  // Keys don't walk Lucius off mid-game.
  if (!phone) {
    await open(6)
    await act('mgStart')
    await page.waitForSelector('.mgCanvas')
    const a = await state()
    await page.keyboard.down('w')
    await page.waitForTimeout(500)
    await page.keyboard.up('w')
    assert.ok(await page.locator('.mgCanvas').isVisible(), 'W herds instead of closing the panel')
    const st = (await snap(page)).st
    assert.ok(st.herder.y < 0.9, 'W moved the herder')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(300)
    assert.ok(!(await page.locator('.mgCanvas').isVisible()), 'Escape leaves')
    const t = (await snap(page)).st.t
    await page.waitForTimeout(500)
    assert.equal((await snap(page)).st.t, t, 'the closed game stops')
    const b = await state()
    assert.equal(Math.hypot(b.x - a.x, b.z - a.z), 0, 'Lucius stayed put')
  }
  const final = await state()
  assert.ok(final.test, 'testing hook marks a test save')
  assert.deepEqual(errors, [], name + ' page errors')
  console.log(name, 'won:', results.join(', '))
  await page.close()
}

const wk = await webkit.launch()
try {
  if (process.env.SKIP !== 'iphone')
  await run(wk, 'iphone', { ...devices['iPhone 13'], viewport: { width: 390, height: 844 } }, true)
} finally {
  await wk.close()
}
const cr = await chromium.launch({ channel: process.env.CHANNEL || 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  await run(cr, 'desktop', { viewport: { width: 1440, height: 900 } }, false)
} finally {
  await cr.close()
  server.close()
}
console.log('Round 13 events passed')
