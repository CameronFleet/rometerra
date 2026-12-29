// Round 12 "before" captures at laptop and desktop sizes (Chrome).
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || 'screenshots/round12'
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
const url = 'http://127.0.0.1:' + server.address().port
for (const [w, h] of [[1440, 900], [1920, 1080]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } })
  await page.addInitScript(([k, d]) => localStorage.getItem(k) || localStorage.setItem(k, JSON.stringify(d)), [saveKey, { ...fresh(), track: 'main', tips: 31 }])
  await page.goto(url)
  await page.click('#begin')
  await page.waitForTimeout(1500)
  await page.screenshot({ path: `${out}/before-${w}-hud.png` })
  await page.keyboard.press('i')
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${out}/before-${w}-inventory.png` })
  await page.close()
}
await browser.close()
server.close()
