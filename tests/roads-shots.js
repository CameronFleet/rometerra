// Before/after road shots at iPhone size (20 Dec feedback): bends, the Forum, the Subura, street ends.
// node tests/roads-shots.js <outdir>   (BASE=https://rometerra.tirothepa.com for the live site)
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
let url = process.env.BASE,
  server = null
if (!url) {
  process.env.PORT = '0'
  server = (await import('../server.js')).default
  if (!server.listening) await once(server, 'listening')
  url = 'http://127.0.0.1:' + server.address().port
}
const out = process.argv[2] || '.playtest/roads'
await mkdir(out, { recursive: true })
const spots = (process.env.SPOTS ? JSON.parse(process.env.SPOTS) : null) || {
  'forum-via-sacra-bend': [-22, -8],
  'forum-via-sacra-bend-2': [-29, -33],
  'argiletum-bend': [67, -36],
  'trans-tiberim-bend': [-349, 98],
  'vicus-tuscus-circus-end': [-59, 240],
  'clivus-capitolinus-end': [-84, -29],
  'subura': [150, -125],
}
const browser = await webkit.launch()
try {
  for (const [name, [x, z]] of Object.entries(spots)) {
    const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
    const s = fresh()
    Object.assign(s, { x, z, tips: 31 })
    // LV12=1: a mid-game save like Cameron's (Lv 12, 406 d, the opening quests done).
    if (process.env.LV12) {
      for (const k of Object.keys(s.xp)) s.xp[k] = 1400
      s.gold = 406
      s.quests = { ...s.quests, prologue: { done: true, at: 9 } }
    }
    delete s.intro
    s.graduate = true
    await page.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
    await page.goto(url + '/')
    await page.click('#begin')
    await page.waitForTimeout(4500)
    if (await page.locator('#viaCard:visible').count()) await page.keyboard.press('Escape')
    await page.evaluate(() => document.querySelectorAll('#viaCard, #viaCard *').forEach((e) => e.click?.()))
    if (!process.env.NOCAM) await page.evaluate((c) => globalThis.__cam(...(c || [0.5, 0.85, 60])), process.env.CAM ? JSON.parse(process.env.CAM) : null)
    await page.waitForTimeout(2500)
    await page.screenshot({ path: out + '/' + name + '.png' })
    await page.close()
  }
} finally {
  await browser.close()
  server?.close()
}
console.log('shots in', out)
